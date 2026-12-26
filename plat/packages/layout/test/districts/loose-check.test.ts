// The base's soft check reads S6's loose rings as it reads its last boundary (M0-e-04 hardening round S8; x-04 note 8;
// C-0443 (4)): land in one that no owner holds after S6 is counted, one W_LAND_UNCLAIMED a face. The base hands S6 no loose
// ring yet, so S6's stage is wrapped: once S6 has run, its input is given rings in the open ground — which this file's
// mock leaves to S1's land component, for S6 gives every such face to the hinterland — and the count is read.
import { stageText, type LatticePoint } from '@plat/kernel';
import { describe, expect, it, vi } from 'vitest';
import type { S6Input } from '../../src/index.js';

const ask = vi.hoisted(() => ({ loose: undefined as readonly (readonly { x: number; y: number }[])[] | undefined }));

vi.mock('../../src/districts/faces.js', async (original) => {
  const real = await original<typeof import('../../src/districts/faces.js')>();
  return { ...real, s6Takes: (f: Parameters<typeof real.s6Takes>[0], side: 'inside' | 'outside') => side === 'inside' && real.s6Takes(f, side) };
});
vi.mock('../../src/districts/stage.js', async (original) => {
  const real = await original<typeof import('../../src/districts/stage.js')>();
  return {
    ...real,
    s6Stage: (...args: Parameters<typeof real.s6Stage>) => {
      const st = real.s6Stage(...args);
      return Object.freeze({
        ...st,
        run(input: S6Input, ctx: never) {
          const r = st.run(input, ctx);
          if (ask.loose !== undefined) (input as { loose?: S6Input['loose'] }).loose = ask.loose as readonly (readonly LatticePoint[])[];
          return r;
        },
      });
    },
  };
});
const { baseArena, createRegistry, FLAT_BLUEPRINT, registerBase, run, W_LAND_UNCLAIMED } = await import('../../src/index.js');

describe('land in a loose ring that S6 left unclaimed is counted like land under the boundary', () => {
  it('no ring, a ring off the map, a ring round the whole frame: 0, 0, every face of the open ground', { timeout: 300_000 }, () => {
    const bp = { ...FLAT_BLUEPRINT, size: { ...FLAT_BLUEPRINT.size, areaHa: 900 }, walledHa: 30 };
    const counted = (loose: typeof ask.loose): number => {
      ask.loose = loose;
      const registry = createRegistry();
      registerBase(registry);
      const stages = registry.products.get('base')?.stages ?? [];
      stages.splice(stages.findIndex((s) => stageText(s.id) === 'S8'), 1);
      const r = run(registry, { ...bp, seed: 1 } as never, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
      expect(r.report.bugs).toEqual([]);
      return r.report.stages.find((s) => s.name === 'S6')?.warnings[W_LAND_UNCLAIMED] ?? 0;
    };
    // 3 km square round the origin holds the whole frame, 100 km off it none of it
    const square = (x: number): { x: number; y: number }[] => [{ x: x - 150_000, y: -150_000 }, { x: x + 150_000, y: -150_000 }, { x: x + 150_000, y: 150_000 }, { x: x - 150_000, y: 150_000 }];
    expect(counted(undefined)).toBe(0);
    expect(counted([square(10_000_000)])).toBe(0);
    // Four faces: the scraps between the last edge and the wall are the town's since M0-c-04 S20, and open ground no more.
    expect(counted([square(0)])).toBeGreaterThanOrEqual(4);
    expect(counted([square(10_000_000), square(0)])).toBeGreaterThanOrEqual(4);
  });
});
