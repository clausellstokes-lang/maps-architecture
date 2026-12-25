// The base's count of the setback line that bounds no strip (M0-c-02 hardening round S8, line 9; row Q280, C-0567): one
// W_SETBACK_LOOSE a run longer than the outer strip is wide (15 m at the default era row), in S3's report for the first
// wall and in S5's for every later one. On a town with one later wall, the strip stand-in mocked so that every wall
// returns three runs, two of them over the bound: a count, and the town stands.
import { describe, expect, it, vi } from 'vitest';
import { STAGES } from '@plat/kernel';

vi.mock('../../../src/enceinte/strips.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/enceinte/strips.js')>();
  return {
    ...real,
    layStrips: (...args: Parameters<typeof real.layStrips>) => {
      const r = real.layStrips(...args);
      return r.ok ? { ...r, value: { ...r.value, loose: [1600, 1400, 3000].map((lengthCm) => ({ edges: [], lengthCm })) } } : r;
    },
  };
});

const { baseArena, createRegistry, FLAT_BLUEPRINT, registerBase, run } = await import('../../../src/index.js');

const BP = { ...FLAT_BLUEPRINT, size: { ...FLAT_BLUEPRINT.size, areaHa: 900 }, walledHa: 30 };

describe('W_SETBACK_LOOSE (Q280; C-0567)', () => {
  it('runs of 16, 14 and 30 m on each of two walls: 2 counted in S3, 2 in S5', { timeout: 900_000 }, () => {
    const registry = createRegistry();
    registerBase(registry);
    const stages = registry.products.get('base')?.stages ?? [];
    stages.splice(0, stages.length, ...stages.filter((s) => (s.id as number) <= (STAGES.S5 as number)));
    const r = run(registry, { ...BP, seed: 1 } as never, { kind: 'all' }, { arenas: () => [baseArena(BP)] });
    expect(r.report.bugs).toEqual([]);
    expect(r.model.data.get('enceintes')).toHaveLength(2);
    const counted = Object.fromEntries(r.report.stages.filter((s) => 'W_SETBACK_LOOSE' in s.warnings).map((s) => [s.name, s.warnings.W_SETBACK_LOOSE]));
    expect(counted).toEqual({ S3: 2, S5: 2 });
  });
});
