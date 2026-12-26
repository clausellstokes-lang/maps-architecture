// M0-c-05 (M0-c-04 S10): a ribbon, the last stage outside a wall, is laid over a field of its own (the cost along the gate
// roads). Its top-up grows it over that field, not over T, and the boundary it makes anew still says that it is a ribbon: S6
// lays no strip round one. Every other stage's top-up reads T as the stage's own roads left it, on the lattice its boundary was laid
// on (M0-c-04 S14, S20: a stage behind a river's wall has one of its own), and its boundary says nothing.
import { describe, expect, it, vi } from 'vitest';
import type { StageBoundary } from '../../../src/growth/boundary.js';
import type { Field } from '../../../src/index.js';

const asked: Field[] = [];
vi.mock('../../../src/growth/boundary.js', async (original) => {
  const real = await original<typeof import('../../../src/growth/boundary.js')>();
  return { ...real, stageBoundary: (...args: Parameters<typeof real.stageBoundary>) => (asked.push(args[0]), real.stageBoundary(...args)) };
});
const { flatFixture } = await import('../../../src/index.js');
const { capacityCheck, capacityStep } = await import('../../../src/growth/capacity.js');
const { growthStreams } = await import('../../../src/growth/proposals.js');
const { grownRun } = await import('./support.js');

describe("S5d's top-up reads the field its stage was laid by, and keeps what the boundary says of itself", () => {
  for (const ribbon of [true, false]) {
    it(ribbon ? "a ribbon: its own field; the grown boundary is a ribbon's" : 'any other unwalled stage: T, on the lattice the stage was laid on; no ribbon', { timeout: 120_000 }, () => {
      const { state } = grownRun(flatFixture(1, { frameAreaHa: 400, walledHa: 60 })).run;
      const k = state.stages.length;
      const laid = state.stages[k - 1].boundary as StageBoundary;
      expect(laid.ribbon).toBe(true);
      const { ribbon: _own, ...plain } = laid;
      const b: StageBoundary = ribbon ? laid : plain;
      state.stages[k - 1].boundary = b;
      const need = capacityCheck({ state, k }).landByBand.map((l) => l * 1.3);
      asked.length = 0;
      const r = capacityStep(state, k, growthStreams(state.slice), { demand: { bandsCm2: need } });
      if (!r.ok) throw new Error(r.detail);
      expect(r.value.topUp).toBe('grown');
      expect(asked.length).toBe(1);
      expect(b.source).not.toBe(state.field);
      if (ribbon) expect(asked[0]).toBe(b.source);
      else for (const [of, from] of [['T', state.field], ['road', state.field], ['a', state.field], ['lattice', b.source]] as const) expect(asked[0][of], of).toBe(from[of]);
      for (const grown of [r.value.boundary, state.stages[k - 1].boundary]) {
        expect(grown?.ribbon).toBe(ribbon ? true : undefined);
        expect(grown !== null && 'ribbon' in grown).toBe(ribbon);
        expect(grown?.landCm2).toBeGreaterThan(b.landCm2);
      }
    });
  }
});
