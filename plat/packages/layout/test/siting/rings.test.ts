// The town's walls (Q293; §1.1's CITY row; C-0016): one wall in one town of three, else two between which the walled land
// grew two to five times. The option gives them; `drawn`, the default, draws them by the town's key.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { CONCERNS, createRng, entityKey, seedKey, STAGES } from '@plat/kernel';
import { GROUND_KEY } from '@plat/site';
import { rungProfile } from '@plat/tables';
import { drawRings, ringStages, type Rings } from '../../src/fixtures/flat.js';
import { baseArena, createRegistry, FLAT_BLUEPRINT, flatFixture, registerBase, run, type S3Slice, type Site } from '../../src/index.js';

const ROWS = rungProfile('CITY').stageRows;
const keyOf = (seed: number) => entityKey(seedKey(seed), [0, 0], GROUND_KEY);

describe('the walls of a town by the option', () => {
  it('without it the walls are drawn; two walls and a growth of 1.6 give the split of the CITY row', () => {
    expect(flatFixture(1, { rings: { walls: 2, growth: 1.6 } }).land).toMatchObject({ walledHa: 220, stagesHa: [137.5, 82.5, 30], regimes: ['dense_core', 'walled_rings', 'ribbon'] });
    for (const walledHa of [6, 30, 40, 58, 60, 100, 220, 333.3]) {
      const { stagesHa } = flatFixture(1, { walledHa, rings: { walls: 2, growth: 1.6 } }).land;
      [...ROWS.walledShares, ROWS.ribbonShare].forEach((share, i) => expect(stagesHa[i]).toBeCloseTo((share * walledHa) / 0.88, 5));
      for (const seed of [1, 2, 3]) expect(flatFixture(seed, { walledHa }).land).toEqual(flatFixture(seed, { walledHa, rings: 'drawn' }).land);
    }
  });

  it('one wall: the core is all the walled land and the ribbon follows it', () => {
    expect(flatFixture(1, { rings: { walls: 1 } }).land).toMatchObject({ walledHa: 220, stagesHa: [220, 30], regimes: ['dense_core', 'ribbon'] });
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

  it('the share outside the last wall: even over its range, the walls where they were, the walled land untouched', { timeout: 60_000 }, () => {
    const N = 10_000;
    const sum = [0, 0];
    const n = [0, 0];
    for (let seed = 1; seed <= N; seed += 1) {
      const r = drawRings(keyOf(seed), ROWS);
      const s = r.outside as number;
      expect(s >= 0.25 && s < 0.45).toBe(true);
      sum[r.walls - 1] += (s - 0.25) / 0.2;
      n[r.walls - 1] += 1;
    }
    // One range whatever the walls: each half of the towns has its middle at the middle of it.
    for (const k of [0, 1]) expect(Math.abs(sum[k] / n[k] - 0.5)).toBeLessThan(0.02);
    for (const rings of [{ walls: 1 }, { walls: 2, growth: 3 }] as Rings[]) for (const outside of [0.12, 0.25, 0.45]) {
      const drawn = ringStages({ ...rings, outside }, 220, 250, ROWS).stagesHa;
      const plain = ringStages(rings, 220, 250, ROWS).stagesHa;
      expect(drawn.slice(0, -1)).toEqual(plain.slice(0, -1));
      expect(drawn[drawn.length - 1]).toBeCloseTo((220 * outside) / (1 - outside), 5);
    }
    for (const outside of [0, 1, -0.1, Number.NaN]) expect(() => ringStages({ walls: 1, outside }, 220, 250, ROWS)).toThrow(/lies between 0 and 1/);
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

  it('the limit from which a river stops the walls, and whether town stands between two walls there: a fourth and a fifth number (Q339)', { timeout: 60_000 }, () => {
    const RANGE = [15, 40] as const;
    expect(flatFixture(1).tables.table('walls').pair('gateLaw', 'riverLimitM')).toEqual(RANGE);
    const N = 3_000;
    let [low, between] = [0, 0];
    for (let seed = 1; seed <= N; seed += 1) {
      const r = drawRings(keyOf(seed), ROWS, RANGE);
      const limit = r.riverLimitM as number;
      expect(limit >= 15 && limit < 40).toBe(true);
      if (limit <= 17.8) low += 1;
      if (r.between === true) between += 1;
      // Without the range no limit; every other number is the same.
      const { riverLimitM: _limit, ...rest } = r;
      expect(drawRings(keyOf(seed), ROWS)).toEqual(rest);
    }
    // A third of the towns by the law lie under 15 + 25 / 9 m.
    expect(low / N).toBeGreaterThan(0.29);
    expect(low / N).toBeLessThan(0.37);
    expect(between / N).toBeGreaterThan(0.29);
    expect(between / N).toBeLessThan(0.37);
    // The fourth and the fifth of the stream's own numbers, whatever the walls.
    for (let seed = 1; seed <= 60; seed += 1) {
      const s = createRng().stream(keyOf(seed), STAGES.S2, CONCERNS['stages.rings'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
      const [one, growth, outside, u, v] = [0, 0, 0, 0, 0].map(() => s.float01());
      const wall = one < (ROWS.oneWallShare as number);
      expect(drawRings(keyOf(seed), ROWS, RANGE)).toEqual({ ...(wall ? { walls: 1 } : { walls: 2, growth: 2 + 3 * growth }), outside: 0.25 + (0.45 - 0.25) * outside, riverLimitM: 15 + 25 * u * u, between: v < 1 / 3 });
    }
  });

  it('the older three numbers are those of the towns before it, to the last bit', () => {
    const digest = createHash('sha256');
    for (let seed = 1; seed <= 60; seed += 1) {
      const { riverLimitM: _limit, between: _between, ...older } = drawRings(keyOf(seed), ROWS, [15, 40]);
      digest.update(JSON.stringify(older));
    }
    expect(digest.digest('hex').slice(0, 16)).toBe('60afd903a6173823');
  });

  it('walls given by hand keep the town\'s own limit and its own draw for the town between, but where they name them', () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const own = drawRings(keyOf(seed), ROWS, [15, 40]);
      const land = (rings: Rings): Site['land'] => flatFixture(seed, { rings }).land;
      for (const rings of [{ walls: 1 }, { walls: 2, growth: 3 }] as Rings[]) {
        expect(land(rings)).toMatchObject({ riverLimitM: own.riverLimitM, between: own.between });
        expect(land({ ...rings, riverLimitM: 20 })).toMatchObject({ riverLimitM: 20, between: own.between });
        expect(land({ ...rings, between: !(own.between as boolean) })).toMatchObject({ riverLimitM: own.riverLimitM, between: !(own.between as boolean) });
      }
      expect(flatFixture(seed).land).toMatchObject({ riverLimitM: own.riverLimitM, between: own.between });
    }
  });

  it('a rung whose row has no draw refuses it', () => {
    expect(() => drawRings(keyOf(1), rungProfile('TOWN').stageRows)).toThrow(/draws no walls/);
  });
});
