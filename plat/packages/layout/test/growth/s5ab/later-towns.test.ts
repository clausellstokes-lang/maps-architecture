// Whole towns whose later stages went wrong in one of the ways M0-c-04's hardening round S9 mends, each derived through S1,
// S3 and S4 of the base registration and then S5a and S5b of its later stages (2 – 20 s each): the second wall that ran in
// mid-river, the last edge that ran up the river (a ribbon along the gate roads since S10), the gates that stood in a bunch, the town that fills its frame.
import { describe, expect, it } from 'vitest';
import { FLAT_BLUEPRINT, mainRoadsStep, mainRoadStream, RIVER_BLUEPRINT, traceStep, type BaseBlueprint, type GrowthState } from '../../../src/index.js';
import { gapOf } from './checks.js';
import { deriveToS5, insideOf, letOver, RELIEF_3000, RELIEF_60, roundBreaks } from './sitefix.js';
import { ringDist, roleEdges, segDist, verticesWith } from './support.js';

/** S5a and S5b of the stages 2 … `last`, from the state S4 leaves or what `from` makes of it; a refusal throws. */
function grown(bp: BaseBlueprint, seed: number, config: 'default' | 'coarse' = 'default', last = 3, from = (g: GrowthState): GrowthState => g): GrowthState {
  const state = from(deriveToS5(bp, seed, config));
  const stream = mainRoadStream(state.slice);
  for (let k = 2; k <= last; k += 1) {
    for (const r of [mainRoadsStep(state, k, stream), traceStep(state, k)]) if (!r.ok) throw new Error(`later-towns.test: stage ${String(k)}: ${r.code} ${r.detail}`);
  }
  return state;
}

/** The second wall's gates and the smallest distance between two of them (cm). */
function gatesOf(state: GrowthState): { count: number; near: number } {
  const at = state.stages[1].gates.filter((g) => g.kind === 'main').map((g) => verticesWith(state.kernel.plat(state.key), 'gate', g.id)[0]);
  return { count: at.length, near: Math.min(...at.flatMap((a, i) => at.slice(0, i).map((b) => Math.hypot(a.x - b.x, a.y - b.y)))) };
}

const HILL_200: BaseBlueprint = { ...RELIEF_3000, site: { ...RELIEF_3000.site, primitives: [{ kind: 'hill', at: { x: 0 as never, y: 0 as never }, radiusM: 1200, heightM: 200 }] } };
const TWO_WALLS = { walls: 2, growth: 1.6 } as unknown as BaseBlueprint['rings'];

describe('later stages of whole towns (M0-c-04 S9)', () => {
  it('relief-60 coarse 242 at CITY: the second wall, whose first runs along the river, builds on its course, its edge round the first', { timeout: 300_000 }, () => {
    const g = grown(RELIEF_60, 242, 'coarse', 2);
    expect(roundBreaks(g)).toEqual([]);
    expect(g.stages[1].trace?.traced.report.course).toMatchObject({ laid: true, why: null });
  });

  it('river CITY 9: the last edge stands more than 200 m beyond the last wall along the main roads alone, and not up the river (603 m once), nor where S3 saw a road and none was laid', { timeout: 300_000 }, () => {
    const g = grown(RIVER_BLUEPRINT, 9);
    const wall = g.stages[1].wall ?? [];
    const edge = g.stages[2].boundary?.set.outline ?? [];
    expect(edge.length).toBeGreaterThan(100);
    const own = new Set(g.stages[2].roads.map((r) => r.way.id));
    const roads = [...roleEdges(g.kernel.plat(g.key), 'way')].filter(([id]) => !own.has(id)).flatMap(([, e]) => e);
    const far = edge.filter((p) => !insideOf(wall, p) && ringDist(p, wall) > 20_000);
    expect(far.length).toBeGreaterThan(100);
    // 265 m: a suburb that ends at its reach takes in width what it does not get in length (S15).
    expect(Math.max(...far.map((p) => Math.min(...roads.map(([a, b]) => segDist(p, a, b)))))).toBeLessThanOrEqual(30_000);
  });

  it('river CITY 16 with two walls, the second 1.6 times the first and let over the river: eight gates (one was lost to a place only a bridge led on from)', { timeout: 300_000 }, () => {
    const g = grown({ ...RIVER_BLUEPRINT, rings: TWO_WALLS }, 16, 'default', 2, letOver);
    expect(g.stages[1].unserved).toEqual([]);
    expect(gatesOf(g).count).toBe(8);
  });

  it('relief-3000 CITY 1: every gate of the second wall this stage spawned keeps the floor, 22.5 degrees, from every other (three stood within 3 degrees of a road)', { timeout: 300_000 }, () => {
    const s = grown(RELIEF_3000, 1, 'default', 2).stages[1];
    expect([s.count.n, s.crossings.length + s.roads.length]).toEqual([8, 8]);
    expect(s.roads.length).toBeGreaterThan(2);
    const all = [...s.crossings.map((x) => x.bearingCdeg), ...s.roads.map((r) => r.pick.bearingCdeg)];
    s.roads.forEach((_r, i) => {
      const at = s.crossings.length + i;
      for (let j = 0; j < all.length; j += 1) if (j !== at) expect(gapOf(all[j], all[at])).toBeGreaterThanOrEqual(2_250);
    });
  });

  for (const [name, bp, seed] of [['the hill of 200 m, seed 3', HILL_200, 3], ['relief-60 CITY 9', RELIEF_60, 9]] as const) {
    it(`${name}, its rings drawn: no two gates of the second wall nearer than 60 m`, { timeout: 300_000 }, () => {
      const g = grown({ ...bp, rings: 'drawn' }, seed, 'default', 2);
      expect(gatesOf(g).count).toBeGreaterThanOrEqual(g.stages[1].count.n);
      expect(gatesOf(g).near).toBeGreaterThanOrEqual(6_000);
    });
  }

  for (const from of [1, 6, 11]) {
    it(`relief-3000 CITY ${String(from)} to ${String(from + 4)}: no two roads of the last stage leave one vertex of a standing road, and none of them is unserved`, { timeout: 900_000 }, () => {
      for (let seed = from; seed < from + 5; seed += 1) {
        const [, , last] = grown(RELIEF_3000, seed).stages;
        const at = last.roads.map((r) => `${String(r.from.at.x)},${String(r.from.at.y)}`);
        expect(new Set(at).size, `seed ${String(seed)}`).toBe(at.length);
        expect(last.unserved, `seed ${String(seed)}`).toEqual([]);
      }
    });
  }

  it('the flat town that fills its frame (240 ha, 220 ha walled), seeds 1 to 30: none is refused, every wall inside the next edge', { timeout: 600_000 }, () => {
    const bp: BaseBlueprint = { ...FLAT_BLUEPRINT, size: { ...FLAT_BLUEPRINT.size, areaHa: 240 } };
    for (let seed = 1; seed <= 30; seed += 1) expect(roundBreaks(grown(bp, seed)), `seed ${String(seed)}`).toEqual([]);
  });
});
