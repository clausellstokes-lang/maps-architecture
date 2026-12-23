// The town's walls (Q293; §1.1's CITY row; C-0016): one wall in one town of three, else two between which the walled land
// grew two to five times. The option gives them, `drawn` draws them by the town's key, and without it the row stands.
import { describe, expect, it } from 'vitest';
import { entityKey, seedKey } from '@plat/kernel';
import { GROUND_KEY } from '@plat/site';
import { rungProfile } from '@plat/tables';
import { drawRings, ringStages, type Rings } from '../../src/fixtures/flat.js';
import { baseArena, createRegistry, FLAT_BLUEPRINT, flatFixture, registerBase, run, type S3Slice } from '../../src/index.js';

const ROWS = rungProfile('CITY').stageRows;
const keyOf = (seed: number) => entityKey(seedKey(seed), [0, 0], GROUND_KEY);

describe('the walls of a town by the option', () => {
  it("without it the CITY row stands to the last bit; two walls and a growth of 1.6 give the same land", () => {
    expect(flatFixture(1).land).toEqual({ walledHa: 220, stagesHa: [137.5, 82.5, 30], regimes: ['dense_core', 'walled_rings', 'ribbon'] });
    for (const walledHa of [6, 30, 40, 58, 60, 100, 220, 333.3]) {
      expect(flatFixture(1, { walledHa, rings: { walls: 2, growth: 1.6 } }).land).toEqual(flatFixture(1, { walledHa }).land);
    }
  });

  it('one wall: the core is all the walled land and the ribbon follows it', () => {
    expect(flatFixture(1, { rings: { walls: 1 } }).land).toEqual({ walledHa: 220, stagesHa: [220, 30], regimes: ['dense_core', 'ribbon'] });
  });

  it('the walled stages hold the walled land and all of them the whole, whatever the growth; a growth of 1 or less is refused', () => {
    for (const walledHa of [6, 30, 220]) {
      for (const rings of [{ walls: 1 }, ...[1.6, 2, 2.9, 3.7, 5].map((growth) => ({ walls: 2, growth }))] as Rings[]) {
        const { stagesHa, regimes } = flatFixture(1, { walledHa, rings }).land;
        expect(regimes).toHaveLength(stagesHa.length);
        const walled = stagesHa.slice(0, -1).reduce((a, b) => a + b, 0);
        expect(walled).toBeCloseTo(walledHa, 5);
        expect(walled + stagesHa[stagesHa.length - 1]).toBeCloseTo(walledHa / 0.88, 5);
        if (rings.walls === 2) expect(stagesHa[0]).toBeCloseTo(walledHa / rings.growth, 5);
      }
    }
    for (const growth of [1, 0.5, 0, -2, Number.NaN, Infinity]) expect(() => ringStages({ walls: 2, growth }, 220, 250, ROWS)).toThrow(/grows by a factor above 1/);
  });
});

describe("the walls drawn by the town's key", () => {
  it('one wall in one town of three, and the growth even over two to five', { timeout: 60_000 }, () => {
    const N = 10_000;
    let one = 0;
    const bins = new Array<number>(6).fill(0);
    for (let seed = 1; seed <= N; seed += 1) {
      const r = drawRings(keyOf(seed), ROWS);
      if (r.walls === 1) {
        one += 1;
        continue;
      }
      expect(r.growth >= 2 && r.growth < 5).toBe(true);
      bins[Math.floor((r.growth - 2) * 2)] += 1;
    }
    expect(one / N).toBeGreaterThan(0.32);
    expect(one / N).toBeLessThan(0.35);
    // Six bins of half a unit: each its sixth of the towns with two walls, within a tenth (over three standard deviations).
    for (const b of bins) expect(Math.abs(b / ((N - one) / 6) - 1)).toBeLessThan(0.1);
  });

  it('holds the first towns: the order of the two uniforms and the row they are read by', () => {
    const say = (r: Rings): string => (r.walls === 1 ? 'one' : r.growth.toFixed(4));
    expect([1, 2, 3, 4, 5, 6, 7, 8].map((s) => say(drawRings(keyOf(s), ROWS)))).toEqual(['2.0785', 'one', '4.0348', 'one', 'one', '4.1825', '4.0456', '2.1362']);
  });

  it("is the town's own whatever its size and its frame, and the run's as the bare fixture's", { timeout: 60_000 }, () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const r = drawRings(keyOf(seed), ROWS);
      for (const o of [{}, { walledHa: 30, frameAreaHa: 900 }, { walledHa: 6, frameAreaHa: 30 }]) expect(flatFixture(seed, { ...o, rings: 'drawn' }).land).toEqual(flatFixture(seed, { ...o, rings: r }).land);
      const registry = createRegistry();
      registerBase(registry);
      const stages = registry.products.get('base')?.stages ?? [];
      for (let i = 0; i < stages.length; i += 1) if (!(stages[i].outputs as readonly string[]).some((x) => x === 's3' || x === 's1')) stages[i] = { ...stages[i], inputsOf: () => null } as never;
      const bp = { ...FLAT_BLUEPRINT, size: { ...FLAT_BLUEPRINT.size, areaHa: 400 }, walledHa: 30, rings: 'drawn' as const, seed };
      const { model } = run(registry, bp as never, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
      expect((model.data.get('s3.slice') as S3Slice).site.land).toEqual(flatFixture(seed, { walledHa: 30, rings: 'drawn' }).land);
    }
  });

  it('a rung whose row has no draw refuses it', () => {
    expect(() => drawRings(keyOf(1), rungProfile('TOWN').stageRows)).toThrow(/draws no walls/);
  });
});
