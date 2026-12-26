// Named towns of M0-c-04's hardening round S15: how unevenly the land outside is shared on flat CITY 2 and 3 (line 1), which rows of
// plots flat CITY 2, 3 and 5 have (line 3), and how far a suburb goes out on ten towns with nearly half of the town outside (line 2).
import { describe, expect, it } from 'vitest';
import { CONCERNS, createRng, STAGES, type StageId } from '@plat/kernel';
import { FLAT_BLUEPRINT, flatFixture, RIVER_BLUEPRINT, type BaseBlueprint, type GrowthState } from '../../../src/index.js';
import { drawRings } from '../../../src/fixtures/flat.js';
import { RELIEF_60 } from './sitefix.js';
import { earlierApart, gateNodes, lastEdge, lastWall, shared, throughS5 } from './towns.js';
import { insideRing } from './support.js';

/** Each road's part of the roads' land, the largest first. */
const parts = (s: GrowthState): number[] => {
  const ha = shared(s).roads.map((r) => r.landHa);
  const all = ha.reduce((a, b) => a + b, 0);
  return ha.map((x) => x / all).sort((a, b) => b - a);
};
const drawn = (bp: BaseBlueprint): BaseBlueprint => ({ ...bp, rings: 'drawn' });

describe('flat towns by name', () => {
  it('CITY 3: each road has 0.561 of the one before, the first number of a stream of its own; of eight two are bare, the largest holds 0.40', { timeout: 120_000 }, () => {
    const s = throughS5(drawn(FLAT_BLUEPRINT), 3, {});
    const out = shared(s);
    const key = s.slice.site.townKey;
    const first = createRng().stream(key, STAGES.S5 as StageId, CONCERNS['growth.weight'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 }).float01();
    expect(out.fall).toBe(0.4 + (0.75 - 0.4) * first);
    expect(out.fall.toFixed(3)).toBe('0.561');
    expect(out.roads.length).toBe(8);
    expect(out.roads.map((r) => r.weight === 0)).toEqual([false, false, false, false, false, false, true, true]);
    // S4's four roads first, then the second wall's.
    expect(out.roads.slice(0, 4).every((r) => r.place < 4)).toBe(true);
    expect(Math.abs(parts(s)[0] - 0.4)).toBeLessThanOrEqual(0.05);
    // One row, of 210 m (230 until round S17: a road of the second wall ends on a standing one, C-0960, and the land by it is cut otherwise).
    expect(out.rows.stretches.length).toBe(8);
    expect(out.rows.rows.map((r) => [r.dropped, Math.abs(r.lengthCm - 21_000) <= 1_000])).toEqual([[null, true]]);
  });

  it('CITY 2: three bare gates of eight, the largest road 0.47 of the land, and no row', { timeout: 120_000 }, () => {
    const s = throughS5(drawn(FLAT_BLUEPRINT), 2, {});
    const out = shared(s);
    expect([out.roads.length, out.roads.filter((r) => r.weight === 0).length]).toEqual([8, 3]);
    expect(Math.abs(parts(s)[0] - 0.47)).toBeLessThanOrEqual(0.05);
    expect(out.rows.rows).toEqual([]);
  });

  it('CITY 5: two rows, of 85 and 280 m', { timeout: 120_000 }, () => {
    const rows = shared(throughS5(drawn(FLAT_BLUEPRINT), 5, {})).rows.rows;
    expect(rows.map((r) => r.dropped)).toEqual([null, null]);
    [8_500, 28_000].forEach((cm, i) => { expect(Math.abs(rows[i].lengthCm - cm)).toBeLessThanOrEqual(1_000); });
  });
});

describe('a share of 0.45 outside, on ten towns', () => {
  const towns: [string, BaseBlueprint, number][] = [
    ...[2, 3, 10].map((seed): [string, BaseBlueprint, number] => ['flat', FLAT_BLUEPRINT, seed]),
    ...[1, 2, 4, 8].map((seed): [string, BaseBlueprint, number] => ['river', RIVER_BLUEPRINT, seed]),
    ...[3, 5, 7].map((seed): [string, BaseBlueprint, number] => ['relief-60', RELIEF_60, seed]),
  ];
  for (const [name, bp, seed] of towns) {
    it(`${name} ${String(seed)}: no land of a road farther out than 1 225 m, and none short`, { timeout: 240_000 }, () => {
      const site = flatFixture(seed);
      const town: BaseBlueprint = { ...bp, rings: { ...drawRings(site.townKey, site.rungProfile.stageRows), outside: 0.45 } };
      const s = throughS5(town, seed, { lotsChance: [0, 0], looseCount: [0, 0] });
      const without = throughS5(town, seed, { lotsChance: [0, 0], looseCount: [0, 0], suburbReachM: [90_000, 90_000] });
      const b = lastEdge(s);
      const gates = [...gateNodes(s).values()];
      const reach = (x: GrowthState): number => Math.max(...lastEdge(x).set.outline.filter((p) => !insideRing(lastWall(x), p)).map((p) => Math.min(...gates.map((g) => Math.hypot(p.x - g.x, p.y - g.y)))));
      expect(b.askedCm2 - b.enclosureCm2).toBeGreaterThan(178e8);
      expect(reach(s)).toBeLessThanOrEqual(122_500);
      expect(reach(without)).toBeGreaterThan(reach(s));
      expect([b.capped, b.shortfallCm2]).toEqual([false, 0]);
      expect(Math.abs(b.landCm2 - b.askedCm2)).toBeLessThanOrEqual(s.slice.lattice.cellAreaCm2);
      expect(earlierApart(s, without, 2)).toEqual([]);
      expect(shared(s).roads.map((r) => r.weight)).toEqual(shared(without).roads.map((r) => r.weight));
    });
  }
});
