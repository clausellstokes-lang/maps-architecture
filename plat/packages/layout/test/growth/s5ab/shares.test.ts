// How the roads that leave the last wall share the land outside (M0-c-04 hardening round S15, lines 1 and 2; §4.4 S5a *Boundary*):
// ranked, each with the land of the one before it times one number a town, a road whose part would be too small with none; and
// each ends at a reach of its own from its gate. The rule by itself, on a made round town on even ground, and in a stage of a small
// flat town whose numbers are written by hand. The towns are outside-towns.test.ts's.
import { describe, expect, it } from 'vitest';
import type { Stream } from '@plat/kernel';
import { flatFixture, growthStart, mainRoadsStep, mainRoadStream, type Field, type GrowthState } from '../../../src/index.js';
import { HA_CM2, landOf, ribbonField, roadOrder, roadSources, roadWeights, stageBoundary, suburbReach, type StageBoundary } from '../../../src/growth/boundary.js';
import { sharedField } from './checks.js';
import { crossRoads, ground, nodeAt, walk, type Ground } from './made.js';
import { baseRun, EVEN_SHARES, gateLawWith, insideRing } from './support.js';

/** The reaches of the shipped cell (cm). */
const REACH = [60_000, 120_000] as const;

interface Shared {
  readonly b: StageBoundary;
  /** Per road its land (ha), and how far from its gate's first node its land lies (m). */
  readonly ha: number[];
  readonly far: number[];
}
/** `ha` of land about the made town along `roads`, weighted, with the reaches of the weights or with none. */
function shared(g: Ground, roads: readonly (readonly number[])[], ha: number, weights: readonly number[], reaches = false): Shared {
  const T: Field = { lattice: g.lattice, T: new Float64Array(g.lattice.points.length), road: new Uint8Array(g.lattice.graph.targets.length), a: 1.3 };
  const list = roads.map((nodes) => ({ nodes }));
  const reach = reaches ? weights.map((w) => suburbReach(w, REACH)) : undefined;
  const field = ribbonField(T, g.town, list, 4, weights, reach);
  const anew = sharedField(g.lattice, g.town, list, 4, weights, reach);
  expect([...field.T]).toEqual([...anew.T]);
  expect([...field.from]).toEqual([...anew.from]);
  const b = stageBoundary(field, 2, { stagesHa: [landOf(T, g.town) / HA_CM2, ha] }, { enclosure: g.town, spanReachCm: 15_000 });
  expect(b.source).toBe(field);
  const X = g.lattice.points;
  const out: Shared = { b, ha: roads.map(() => 0), far: roads.map(() => 0) };
  const gates = roads.map((r) => X[r.find((v) => g.town[v] !== 1) as number]);
  field.from.forEach((i, u) => {
    if (i < 0 || b.set.selected[u] !== 1) return;
    out.ha[i] += g.lattice.cellAreaCm2 / HA_CM2;
    out.far[i] = Math.max(out.far[i], Math.hypot(X[u].x - gates[i].x, X[u].y - gates[i].y) / 100);
  });
  return out;
}

describe('the rank and the weights', () => {
  it('the old roads come first whatever their numbers, then the larger number, then the earlier in the list', () => {
    const u = [0.1, 0.9, 0.5, 0.99, 0.2, 0.99];
    expect(roadOrder([0, 1, 2, 3, 4, 5], 3, u)).toEqual([1, 2, 0, 3, 5, 4]);
    expect(roadOrder([5, 4, 3, 2, 0], 3, u)).toEqual([2, 0, 3, 5, 4]);
    // One road more at the end of the list moves no other's number, so none of the others changes places.
    for (const more of [0, 0.6, 1]) expect(roadOrder([0, 1, 2, 3, 4, 5, 6], 3, [...u, more]).filter((i) => i !== 6)).toEqual([1, 2, 0, 3, 5, 4]);
  });

  it('eight roads, each half the one before, 30 ha and a floor of 3: five have none, and three share 17.1, 8.6 and 4.3 ha', () => {
    const w = roadWeights(8, 0.5, 30 * HA_CM2, 3 * HA_CM2);
    expect(w).toEqual([1, 0.5, 0.25, 0, 0, 0, 0, 0]);
    expect(w.slice(0, 3).map((x) => ((30 * x) / 1.75).toFixed(1))).toEqual(['17.1', '8.6', '4.3']);
    // Its part goes to the others, and the floor is read again: the third of 22 ha would have 2.93 with the fourth's lost, and has 3.14.
    expect(roadWeights(4, 0.5, 22 * HA_CM2, 3 * HA_CM2)).toEqual([1, 0.5, 0.25, 0]);
  });

  it('land under the floor goes to one road, and one road alone keeps what there is', () => {
    expect(roadWeights(8, 0.75, 2.9 * HA_CM2, 3 * HA_CM2)).toEqual([1, 0, 0, 0, 0, 0, 0, 0]);
    expect(roadWeights(1, 0.75, 0, 3 * HA_CM2)).toEqual([1]);
    expect(roadWeights(0, 0.75, 9 * HA_CM2, 3 * HA_CM2)).toEqual([]);
  });

  it('a node two roads share belongs to the earlier one, and a road left with none of its own does not leave', { timeout: 60_000 }, () => {
    const g = ground();
    const east = walk(g.lattice, nodeAt(g.lattice, 0, 0), [0]);
    const [west, twice] = [walk(g.lattice, nodeAt(g.lattice, 0, 0), [3]), walk(g.lattice, nodeAt(g.lattice, -200_000, 0), [0])];
    const at = east.findIndex((v) => g.town[v] !== 1);
    // From the middle east with the first, then aside behind the gate they share.
    const beside = [...east.slice(0, at + 1), ...walk(g.lattice, east[at], [1]).slice(1)];
    const list = [east, beside, west].map((nodes) => ({ nodes }));
    expect([...roadSources(g.town, list).values()]).toEqual([0, 2]);
    // Its edges are a road's all the same; and a road that leaves twice has both its nodes, the first along it first.
    const [w, e] = [...roadSources(g.town, [{ nodes: twice }]).keys()].map((v) => g.lattice.points[v].x);
    expect([w < 0, e > 0]).toEqual([true, true]);
  });
});

describe('a round town on even ground, four roads a quarter turn apart, each with half the land of the one before', () => {
  it('30 ha: 16, 8, 4 and 2 ha, the first two within a tenth and the last two within a fifth, at two turns of the cross', { timeout: 60_000 }, () => {
    const g = ground();
    for (const turn of [0, 1]) {
      const { b, ha } = shared(g, crossRoads(g.lattice, turn), 30, roadWeights(4, 0.5, 30 * HA_CM2, HA_CM2));
      [16, 8, 4, 2].forEach((want, i) => {
        expect(Math.abs(ha[i] - want) / want, `road ${String(i)}: ${ha[i].toFixed(1)} ha`).toBeLessThanOrEqual(i < 2 ? 0.1 : 0.2);
      });
      expect([b.capped, b.set.rings]).toEqual([false, 1]);
    }
  });

  it('a road of weight 0 has a bare gate, and its edges stay cheap for the others', { timeout: 60_000 }, () => {
    const g = ground();
    const roads = crossRoads(g.lattice);
    const { ha } = shared(g, roads, 30, [1, 0, 1, 0]);
    expect([ha[1], ha[3]]).toEqual([0, 0]);
    expect(Math.abs(ha[0] - ha[2])).toBeLessThan(0.5);
    // The third turns aside from the first a little way out: it has no weight, and the first one's land runs along it.
    const east = walk(g.lattice, nodeAt(g.lattice, 0, 0), [0]);
    const turn = east.findIndex((v) => g.town[v] !== 1) + 4;
    const aside = [...east.slice(0, turn + 1), ...walk(g.lattice, east[turn], [1]).slice(1)];
    const north = (list: readonly (readonly number[])[], w: readonly number[]): number => {
      const { b } = shared(g, list, 30, w);
      return g.lattice.points.filter((p, u) => b.set.selected[u] === 1 && g.town[u] !== 1 && p.y > 25_000).length;
    };
    expect([north([east], [1]), north([east, aside], [1, 0]) > 40]).toEqual([0, true]);
  });

  it('with reaches and 30 ha asked no road comes near its own: the same threshold, selection and outline as without', { timeout: 60_000 }, () => {
    const g = ground();
    const w = roadWeights(4, 0.5, 30 * HA_CM2, HA_CM2);
    const [without, capped] = [false, true].map((r) => shared(g, crossRoads(g.lattice), 30, w, r).b);
    expect(capped.threshold).toEqual(without.threshold);
    expect([...capped.set.selected]).toEqual([...without.set.selected]);
    expect(capped.set.outline).toEqual(without.set.outline);
  });

  it('with 200 ha asked each road ends at its reach, 1 200, 1 024, 900 and 812 m, and takes in width what it lost in length', { timeout: 60_000 }, () => {
    const g = ground();
    const w = roadWeights(4, 0.5, 200 * HA_CM2, HA_CM2);
    const reach = w.map((x) => suburbReach(x, REACH) / 100);
    expect(reach.map(Math.round)).toEqual([1200, 1024, 900, 812]);
    const cell = g.lattice.cellAreaCm2;
    const width = (s: Shared): number => Math.max(...g.lattice.points.filter((p, u) => s.b.set.selected[u] === 1 && p.x > 120_000 && Math.abs(p.y) < 80_000).map((p) => p.y));
    const [open, capped] = [false, true].map((r) => shared(g, crossRoads(g.lattice), 200, w, r));
    expect(open.far[0]).toBeGreaterThan(1_300);
    capped.far.forEach((far, i) => { expect(far, `road ${String(i)}`).toBeLessThanOrEqual(reach[i]); });
    for (const i of [0, 1, 2]) expect(capped.far[i], `road ${String(i)}`).toBeGreaterThan(reach[i] - 50);
    expect(Math.abs(capped.b.landCm2 - capped.b.askedCm2)).toBeLessThanOrEqual(cell);
    expect(width(capped)).toBeGreaterThan(width(open));
    // The enclosure keeps its 0, and a node beyond the reach the road it was settled from.
    expect(g.town.every((x, u) => x !== 1 || capped.b.source.T[u] === 0)).toBe(true);
    expect(capped.b.source.T.some((t, u) => t === Infinity && (capped.b.source.from?.[u] ?? -1) >= 0)).toBe(true);
    // The fourth, whose land comes near its own reach at 320 ha alone.
    const full = shared(g, crossRoads(g.lattice), 320, w, true);
    expect(full.far[3]).toBeGreaterThan(reach[3] - 50);
    expect(full.far[3]).toBeLessThanOrEqual(reach[3]);
  });

  it('an island the reach leaves apart from the town is no part of the edge', { timeout: 60_000 }, () => {
    // A road that goes out 1 250 m, a little beyond its reach, and comes back in a loop 430 m to the north.
    const g = ground();
    const out = walk(g.lattice, nodeAt(g.lattice, 0, 0), [0], 84);
    const aside = [...out, ...walk(g.lattice, out[out.length - 1], [1], 20).slice(1)];
    const road = [...aside, ...walk(g.lattice, aside[aside.length - 1], [3], 30).slice(1)];
    const { b } = shared(g, [road], 105, [1], true);
    expect(b.set.rings).toBe(2);
    const island = g.lattice.points.filter((p, u) => b.set.selected[u] === 1 && !insideRing(b.set.outline, p));
    expect(island.length).toBeGreaterThan(10);
    for (const p of island) expect(p.y).toBeGreaterThan(35_000);
    expect(insideRing(b.set.outline, { x: 0, y: 0 })).toBe(true);
  });

  it('one road alone and more land asked than its reach holds: capped, no throw', { timeout: 60_000 }, () => {
    const g = ground();
    const { b, far } = shared(g, [crossRoads(g.lattice)[0]], 600, [1], true);
    expect([b.capped, b.folded]).toEqual([true, false]);
    expect(b.shortfallCm2).toBeGreaterThan(100 * HA_CM2);
    expect(far[0]).toBeGreaterThan(1_150);
    expect(far[0]).toBeLessThanOrEqual(1_200);
  });
});

/** A stream that gives `list` in turn, then 0.5 for ever. */
function given(list: readonly number[]): Stream {
  let i = 0;
  return { float01: () => list[i++] ?? 0.5 } as unknown as Stream;
}

describe('the numbers in a stage', () => {
  const site = flatFixture(1, { frameAreaHa: 900, walledHa: 30, rings: { walls: 1, outside: 0.45 }, tables: gateLawWith({ lotsChance: [0, 0], looseCount: [0, 0] }) });
  const begun = (): GrowthState => {
    const b = baseRun(site);
    return growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
  };

  it('a road reads the number of its own place, also where the second of the list does not leave the town', { timeout: 120_000 }, () => {
    const state = begun();
    const [first, ...rest] = state.outward;
    // A road of the list that ends inside the wall.
    const within = { ordinal: 99, nodes: state.slice.routes[0].nodes.slice(0, 6) };
    const list = [first, within, ...rest];
    const at: GrowthState = { ...state, outward: list };
    expect(rest.length).toBeGreaterThanOrEqual(2);
    // By place 0, 2, 3 … the numbers rise, by rank among those that leave they would not.
    const u = [0.1, 0.95, 0.2, 0.9, ...list.slice(4).map((_, i) => 0.3 + 0.01 * i)];
    const m = mainRoadsStep(at, 2, mainRoadStream(state.slice), given([0, ...u]));
    if (!m.ok) throw new Error(m.detail);
    const places = list.map((_, i) => i).filter((i) => i !== 1);
    const want = [...places].sort((i, j) => u[j] - u[i]);
    expect(want[0]).toBe(3);
    expect(m.value.outside?.roads.map((r) => r.place)).toEqual(want);
    expect(m.value.outside?.fall).toBe(0.4);
    expect(m.value.outside?.roads.map((r) => r.rank)).toEqual(want.map((_, i) => i));
    for (const r of m.value.outside?.roads ?? []) {
      expect(r.landHa > 0, `place ${String(r.place)}`).toBe(r.weight > 0);
      expect(r.farthestCm).toBeLessThanOrEqual(r.reachCm);
    }
  });

  it('64 roads are the most a stage serves', { timeout: 120_000 }, () => {
    const state = begun();
    const many = (n: number): GrowthState => ({ ...state, outward: Array.from({ length: n }, (_, i) => state.outward[i % state.outward.length]) });
    expect(() => mainRoadsStep(many(65), 2, mainRoadStream(state.slice))).toThrow(RangeError);
    const m = mainRoadsStep(many(64), 2, mainRoadStream(state.slice));
    expect(m.ok).toBe(true);
    // The same road handed on again leaves by nodes that are taken: it does not count.
    expect(m.ok ? m.value.outside?.roads.length : 0).toBe(state.outward.length);
  });

  it('shared evenly, with no reach, no row and no cluster, it is the plain ribbon to the last bit', { timeout: 120_000 }, () => {
    const b = baseRun(flatFixture(1, { frameAreaHa: 900, walledHa: 30, rings: { walls: 1, outside: 0.45 }, tables: gateLawWith(EVEN_SHARES) }));
    const state = growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
    const enclosure = state.enclosure;
    const T = state.field;
    const m = mainRoadsStep(state, 2, mainRoadStream(b.slice));
    if (!m.ok) throw new Error(m.detail);
    const plain = stageBoundary(ribbonField(T, enclosure, state.outward, 4), 2, b.site.land, { enclosure, spanReachCm: 15_000 });
    const own = m.value.boundary as StageBoundary;
    expect([...own.source.T]).toEqual([...plain.source.T]);
    expect(own.threshold).toEqual(plain.threshold);
    expect(own.set.contour).toEqual(plain.set.contour);
    expect(['lanes', 'loose', 'looseCm2'].filter((x) => x in own)).toEqual([]);
  });
});
