// M0-c-05 (J868, J873; M0-c-04 S9 LINE 2): an unwalled stage's edge takes a river only between two chosen banks. Its
// top-up lays the edge anew, so it must ask for the water by the reach the stage's own boundary was laid with, or the
// strip up the river grows back.
import { describe, expect, it, vi } from 'vitest';
import type { StageBoundary, StageBoundaryOptions } from '../../../src/growth/boundary.js';

const asked: (StageBoundaryOptions | undefined)[] = [];
vi.mock('../../../src/growth/boundary.js', async (original) => {
  const real = await original<typeof import('../../../src/growth/boundary.js')>();
  return { ...real, stageBoundary: (...args: Parameters<typeof real.stageBoundary>) => (asked.push(args[3]), real.stageBoundary(...args)) };
});
const { flatFixture } = await import('../../../src/index.js');
const { capacityCheck, capacityStep } = await import('../../../src/growth/capacity.js');
const { growthStreams } = await import('../../../src/growth/proposals.js');
const { grownRun } = await import('./support.js');

describe("S5d's top-up lays the edge with its stage's reach over water", () => {
  it('hands on the reach the stage\'s boundary carries, and none where it carries none', { timeout: 120_000 }, () => {
    for (const reach of [undefined, 15_000]) {
      const g = grownRun(flatFixture(1, { frameAreaHa: 400, walledHa: 60 }));
      const state = g.run.state;
      const k = 3;
      const b = state.stages[k - 1].boundary as StageBoundary;
      const { spanReachCm: _own, ...rest } = b;
      state.stages[k - 1].boundary = reach === undefined ? rest : { ...rest, spanReachCm: reach };
      const need = capacityCheck({ state, k }).landByBand.map((l) => l * 1.3);
      asked.length = 0;
      const r = capacityStep(state, k, growthStreams(state.slice), { demand: { bandsCm2: need } });
      expect(r.ok && r.value.topUp).not.toBe('none');
      expect(asked.map((o) => o?.spanReachCm)).toEqual([reach]);
    }
  });
});
