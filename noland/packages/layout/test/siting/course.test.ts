// A street that doubles back on itself is laid again with a price on its turn-backs (§4.2 S3 (7); C-0603; src/siting/course.ts;
// M0-c-01): on ground steeper than 10 % a least-cost course climbs in zigzags of one or two lattice steps; the course S4 commits
// keeps its legs `primary`'s 40 m apart where the ground allows it. T, the boundary and the gates stay those of the routes as
// solved (`solvedRoutes`), and a course that needs nothing stands as it is.
import { astar } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import {
  buildLattice,
  edgeBetween,
  fieldT,
  flatFixture,
  gatesOnBoundary,
  levelSet,
  plazaTree,
  s3Slice,
  siteCosts,
  stageA,
  type GatePick,
  type GateRoute,
  type Lattice,
  type S3Slice,
  type Site,
} from '../../src/index.js';
import { bendsOf, calmCourse, meetAgain, turnCourse } from '../../src/siting/course.js';
import { meetsWater } from '../../src/siting/lattice.js';
import { digestOf, EVEN, onGround, P, smallSite, tilted } from './support.js';

const NEAR_CM = 4_000;

/** A small town on the top of a cone that falls `grade` (rise over run) every way from the nucleus. */
const cone = (seed: number, grade: number, opts: Parameters<typeof smallSite>[1] = {}): Site => onGround(smallSite(seed, { tables: EVEN, ...opts }), (x, y) => 500_000 - grade * Math.hypot(x, y));
/** Rolling ground: two waves, `amp` cm high and about 6 × `wave` cm long. */
const rough = (seed: number, amp: number, wave: number): Site =>
  onGround(smallSite(seed, { tables: EVEN }), (x, y) => 500_000 + amp * (Math.sin(x / wave + seed) * Math.cos((y / wave) * 1.3 + 2 * seed) + 0.5 * Math.sin(((x + y) / wave) * 2.1 + seed * 3)));

const SLICES = new Map<string, S3Slice>();
function on(grade: number, seed: number): S3Slice {
  const key = `${String(grade)}/${String(seed)}`;
  const s = SLICES.get(key) ?? s3Slice(cone(seed, grade));
  SLICES.set(key, s);
  return s;
}

/** The measure by this test's own reading: the metres (cm) of a course near another leg of it, and its turn-backs. */
function bends(l: Lattice, nodes: readonly number[]): { near: number; backs: number[] } {
  const p = nodes.map((i) => l.points[i]);
  const along = p.map(() => 0);
  for (let i = 1; i < p.length; i += 1) along[i] = along[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
  let near = 0;
  const backs: number[] = [];
  for (let i = 1; i < p.length; i += 1) {
    if (p.some((q, j) => Math.abs(along[j] - along[i]) > 10_000 && Math.hypot(q.x - p[i].x, q.y - p[i].y) < NEAR_CM)) near += along[i] - along[i - 1];
    if (i + 1 === p.length) continue;
    const turn = Math.abs(Math.atan2(p[i + 1].y - p[i].y, p[i + 1].x - p[i].x) - Math.atan2(p[i].y - p[i - 1].y, p[i].x - p[i - 1].x));
    if (Math.min(turn, 2 * Math.PI - turn) > (99.8 * Math.PI) / 180) backs.push(i);
  }
  return { near, backs };
}
const direction = (l: Lattice, u: number, v: number): number => [0, 1, 2, 3, 4, 5].find((d) => l.adjacency[6 * u + d] === v) ?? -1;
/** The turns of a course by sixths of a circle: how many of 0, 60, 120 and 180 degrees. */
function turns(l: Lattice, nodes: readonly number[]): number[] {
  const out = [0, 0, 0, 0];
  for (let i = 2; i < nodes.length; i += 1) {
    const t = Math.abs(direction(l, nodes[i - 2], nodes[i - 1]) - direction(l, nodes[i - 1], nodes[i]));
    out[Math.min(t, 6 - t)] += 1;
  }
  return out;
}
const lengthOf = (l: Lattice, nodes: readonly number[]): number => nodes.slice(1).reduce((a, v, i) => a + l.length[edgeBetween(l, nodes[i], v)], 0);
const costOf = (l: Lattice, nodes: readonly number[]): number => nodes.slice(1).reduce((a, v, i) => a + l.graph.weights[edgeBetween(l, nodes[i], v)], 0);
/** The steepest edge of a course (rise over run), read back from the edges' cost: length × (1 + 100 · slope²). */
const steepest = (l: Lattice, nodes: readonly number[]): number => Math.max(...nodes.slice(1).map((v, i) => Math.sqrt(Math.max(0, l.graph.weights[edgeBetween(l, nodes[i], v)] / l.length[edgeBetween(l, nodes[i], v)] - 1) / 100)));
/** How many nodes of a route come before it leaves the selection, less one. */
const leaves = (s: S3Slice, r: GateRoute): number => r.nodes.findIndex((v) => s.levelSet.selected[v] === 0) - 1;

/** What holds for every slice, laid again or not. */
function lawful(s: S3Slice): void {
  const l = s.lattice;
  expect(s.routes.map((r) => r.ordinal)).toEqual(s.solvedRoutes.map((r) => r.ordinal));
  s.gates.forEach((g, i) => {
    const r = s.routes[i];
    const was = s.solvedRoutes[i];
    // It crosses the edge once, at its gate, on the lattice edge it had; a simple path between the ends it had.
    expect(leaves(s, r)).toBe(g.routeIndex);
    expect(r.nodes.slice(g.routeIndex + 1).every((v) => s.levelSet.selected[v] === 0)).toBe(true);
    expect([r.nodes[g.routeIndex], r.nodes[g.routeIndex + 1]]).toEqual(g.edge);
    expect(new Set(r.nodes).size).toBe(r.nodes.length);
    expect([r.nodes[0], r.nodes[r.nodes.length - 1]]).toEqual([was.nodes[0], was.nodes[was.nodes.length - 1]]);
    expect(r.bearingCdeg).toBe(was.bearingCdeg);
    // Its cost is the lattice's own along it, its pick's place where it still passes the pick.
    expect(r.cost).toBeCloseTo(costOf(l, r.nodes), 2);
    const pick = (s.picks.find((p) => p.ordinal === r.ordinal) as GatePick).node;
    if (r.nodes.join() !== was.nodes.join()) expect(r.pickAt).toBe(r.nodes.includes(pick) ? r.nodes.indexOf(pick) : Math.min(was.pickAt, g.routeIndex));
    else expect(r.pickAt).toBe(was.pickAt);
    // What stands near is counted, over the whole route.
    expect(s.report.nearCm[i]).toBe(Math.round(bends(l, r.nodes).near));
    // No edge over water its first course did not take.
    const wet = (nodes: readonly number[]): string[] => nodes.slice(1).flatMap((v, k) => (meetsWater(l, l.points[nodes[k]], l.points[v]) ? [[nodes[k], v].sort((a, b) => a - b).join()] : []));
    const had = new Set(wet(was.nodes));
    expect(wet(r.nodes).filter((e) => !had.has(e))).toEqual([]);
  });
  // T, the threshold, the gates' points and edges and the outline are those of the routes as solved.
  const T = fieldT(l, s.solvedRoutes, stageA(s.site));
  expect(Buffer.from(T.T.buffer).equals(Buffer.from(s.field.T.buffer))).toBe(true);
  const round = { reachCm: 15_000, first: true };
  const set = levelSet(T, s.threshold.t, { keepClear: [s.plaza.ring], round });
  expect(set.selected).toEqual(s.levelSet.selected);
  expect(gatesOnBoundary(s.solvedRoutes, s.threshold.t, set).map((g) => [g?.ordinal, g?.at, g?.edge])).toEqual(s.gates.map((g) => [g.ordinal, g.at, g.edge]));
  expect(levelSet(T, s.threshold.t, { keepClear: [s.plaza.ring], round, pins: s.gates.map((g) => g.at) }).outline).toEqual(s.levelSet.outline);
}

describe('a street on a made slope (C-0603)', () => {
  // The seeds at which a course as solved comes within 40 m of another leg of itself.
  for (const [grade, seeds] of [[0.3, [2, 10]], [0.6, [1, 4, 6, 10, 12]]] as const) {
    it(`${String(grade * 100)} %, the plaza at the top: today's legs stand under 40 m apart, the new ones do not`, () => {
      for (const seed of seeds) {
        const s = on(grade, seed);
        const l = s.lattice;
        lawful(s);
        expect(Math.max(...s.solvedRoutes.map((r) => bends(l, r.nodes).near))).toBeGreaterThan(NEAR_CM);
        expect(s.report.nearCm).toEqual(s.gates.map(() => 0));
        // Longer legs, not a street straight up the hill: the town's steepest edge against today's.
        if (grade === 0.3) expect(Math.max(...s.routes.map((r) => steepest(l, r.nodes)))).toBeLessThanOrEqual(1.3 * Math.max(...s.solvedRoutes.map((r) => steepest(l, r.nodes))));
        s.routes.forEach((r, i) => {
          const was = s.solvedRoutes[i].nodes;
          expect(bends(l, was).backs.length).toBeGreaterThan(30);
          expect(bends(l, r.nodes).backs.length).toBeLessThanOrEqual(2);
        });
      }
    });
  }

  it('on a plane a street winds in bends and does not wriggle: 60 degrees no more often than twice its turn-backs and once every 100 m', () => {
    // Not on a cone, where a street round the hill turns with it, and not on level ground, where one between two directions of the
    // lattice steps from one to the other.
    let laid = 0;
    for (const [grade, seeds] of [[0.6, [1, 2, 3, 4]], [0.3, [1, 2, 4]]] as const) {
      for (const seed of seeds) {
        const s = s3Slice(tilted(smallSite(seed, { tables: EVEN }), 0, grade));
        laid += s.routes.filter((r, i) => r.nodes.join() !== s.solvedRoutes[i].nodes.join()).length;
        for (const { nodes } of s.routes) expect(turns(s.lattice, nodes)[1]).toBeLessThanOrEqual(2 * bends(s.lattice, nodes).backs.length + lengthOf(s.lattice, nodes) / 10_000);
        lawful(s);
      }
    }
    expect(laid).toBeGreaterThan(3);
  });

  it('where the first price leaves legs near, the dearer ones part them, and the best of all is kept', () => {
    // Seed 3 at 200 %: 82 m near at 150 and at 300 m a turn-back, none at 600 m.
    for (const [grade, seed] of [[1, 3], [2, 3], [2, 9]] as const) {
      const s = on(grade, seed);
      lawful(s);
      expect(s.report.nearCm).toEqual([0, 0, 0]);
    }
  });

  it('what no price parts is counted by gate, and refuses nothing', () => {
    const s = on(1, 6);
    lawful(s);
    expect(s.report.nearCm.some((cm) => cm > 0)).toBe(true);
    expect(s.report.unserved).toEqual([]);
    expect(s.gates).toHaveLength(s.n);
    s.routes.forEach((r, i) => {
      expect(bends(s.lattice, r.nodes).near).toBeLessThanOrEqual(bends(s.lattice, s.solvedRoutes[i].nodes).near);
    });
  });

  it("a course whose first leg outside turns back at the gate's edge gets one that does not", () => {
    let sharp = 0;
    for (const seed of [1, 2, 3, 4]) {
      const s = on(0.3, seed);
      s.routes.forEach((r, i) => {
        const was = s.solvedRoutes[i];
        const at = leaves(s, was);
        if (bends(s.lattice, was.nodes).backs.includes(at + 1)) sharp += 1;
        const backs = bends(s.lattice, r.nodes).backs;
        expect(backs.includes(s.gates[i].routeIndex)).toBe(false);
        expect(backs.includes(s.gates[i].routeIndex + 1)).toBe(false);
      });
    }
    expect(sharp).toBeGreaterThan(3);
  });

  it('a road laid again goes round the stage, though straight through it would be shorter', { timeout: 60_000 }, () => {
    // Level ground and one road, its pick east of the stage and its bearing west by south: re-routed outside, it starts with a
    // turn-back at its gate and is laid again. About 0.7 km from the plaza to the edge, the way round is half as long again.
    const site = flatFixture(1, { tables: EVEN, frameAreaHa: 900 });
    const { points } = s3Slice(site).lattice;
    const off = (i: number): number => Math.hypot(points[i].x - 90_000, points[i].y - 20_000);
    const node = points.map((_, i) => i).sort((a, b) => off(a) - off(b))[0];
    const s = s3Slice(site, { requestedN: 1, picks: [{ ordinal: 0, node, at: points[node], ranked: [node], forced: false, requestedBearingCdeg: 25_500 }] });
    expect(s.report.gateRungs.map((r) => [r.rung, r.to === r.from])).toEqual([['reroute', true], ['reroute', true]]);
    expect(s.routes[0].nodes).not.toEqual(s.solvedRoutes[0].nodes);
    lawful(s);
  });

  it("the streets are laid in the gates' order, whatever the order of the picks", () => {
    for (const seed of [4, 5]) {
      const s = on(0.3, seed);
      expect(s.report.gateRungs).toEqual([]);
      const back = s3Slice(cone(seed, 0.3), { picks: [...s.picks].reverse() });
      const byOrdinal = (rs: readonly GateRoute[]): GateRoute[] => [...rs].sort((a, b) => a.ordinal - b.ordinal);
      expect(byOrdinal(back.routes)).toEqual(s.routes);
      expect([...back.gates].reverse()).toEqual(s.gates);
      expect([...back.report.nearCm].reverse()).toEqual(s.report.nearCm);
    }
  });

  it('beside a river no street takes a crossing it did not have', () => {
    // A river 20 m wide at x 150 m with two decks, a cone at 40 % this side of it: were the water edges open, one street of seed 8
    // would cross once more than it did.
    for (const [grade, x0, decks, seed] of [[0.4, 15_000, [-10_000, 10_000], 8]] as const) {
      const band = [P(x0, -100_000), P(x0 + 2_000, -100_000), P(x0 + 2_000, 100_000), P(x0, 100_000)];
      const water = { faces: [band], decks: decks.map((y, i) => ({ id: `bridge:${String(i)}`, a: P(x0, y), b: P(x0 + 2_000, y) })) };
      const s = s3Slice(onGround(smallSite(seed, { tables: EVEN, water }), (x, y) => 500_000 - grade * Math.hypot(Math.min(x, x0), y)), { requestedN: 5 });
      expect(s.routes.some((r, i) => r.nodes.join() !== s.solvedRoutes[i].nodes.join())).toBe(true);
      lawful(s);
    }
  });

  it('on tilted CITY ground, a road re-routed outside among them, the same holds', { timeout: 60_000 }, () => {
    const s = s3Slice(tilted(flatFixture(11, { tables: EVEN }), 0.2, 0.05));
    expect(s.report.gateRungs.map((r) => r.rung)).toEqual(['reroute']);
    expect(s.routes.filter((r, i) => r.nodes.join() !== s.solvedRoutes[i].nodes.join()).length).toBeGreaterThan(2);
    lawful(s);
    // route.nodes: the tree, then every search of every route, those of its course among them.
    expect(s.report.work['route.nodes']).toBe(plazaTree(s.lattice).settled + s.routes.reduce((a, r) => a + r.charged, 0));
    expect(s.routes.reduce((a, r) => a + r.charged, 0)).toBeGreaterThan(s.solvedRoutes.reduce((a, r) => a + r.charged, 0));
  });
});

describe('a course that needs nothing stands as it is (C-0603)', () => {
  it('flat towns: every route as solved, nothing searched, nothing near', { timeout: 60_000 }, () => {
    for (const s of [s3Slice(flatFixture(1, { tables: EVEN })), ...[1, 2, 3].map((seed) => s3Slice(smallSite(seed, { tables: EVEN })))]) {
      expect(s.routes).toEqual(s.solvedRoutes);
      expect(s.report.nearCm).toEqual(s.gates.map(() => 0));
      expect(s.report.work['route.nodes']).toBe(plazaTree(s.lattice).settled + s.solvedRoutes.reduce((a, r) => a + r.charged, 0));
      lawful(s);
    }
  });
});

describe('the search over directions and the choice (src/siting/course.ts; C-0603)', () => {
  const L = buildLattice(rough(2, 6_000, 2_500), siteCosts(rough(2, 6_000, 2_500)));
  const middle = L.points.map((_, i) => i).filter((i) => Math.hypot(L.points[i].x, L.points[i].y) < 50_000);
  /** Pairs of nodes, spread by a fixed step through the middle of the site. */
  const pairs = Array.from({ length: 60 }, (_, k) => [middle[(k * 7_919) % middle.length], middle[(k * 104_729 + 577) % middle.length]] as const).filter(([a, b]) => a !== b);
  const own = (e: number): number => L.graph.weights[e];
  const sum = (nodes: readonly number[], weight: (e: number) => number): number => nodes.slice(1).reduce((a, v, i) => a + weight(edgeBetween(L, nodes[i], v)), 0);
  const free = { fromDir: -1, toDir: -1, limit: Infinity };

  it('sixty degrees are free and 120 cost their price: the course found is never dearer than the cheapest path at its own turns', () => {
    for (const [from, to] of pairs) {
      const least = astar(L.graph, from, [to]);
      if (!least.ok) throw new Error(least.detail);
      const price = 40_000;
      const { nodes } = turnCourse(L, { weight: own, from, to, price, ...free });
      expect(nodes).not.toBeNull();
      if (nodes === null) continue;
      expect([nodes[0], nodes[nodes.length - 1]]).toEqual([from, to]);
      const [, , sharp, back] = turns(L, nodes);
      expect(back).toBe(0);
      const paid = sum(nodes, own) + price * sharp;
      expect(paid).toBeLessThanOrEqual(least.value.cost + price * turns(L, least.value.nodes)[2] + 1e-3);
      // Where the cheapest path turns by 60 degrees alone, it is as cheap as the course.
      if (turns(L, least.value.nodes)[2] === 0) expect(paid).toBeCloseTo(least.value.cost, 3);
    }
  });

  it('a street that already stands costs 0.7: the bound allows for it, and the course is the least-cost one', () => {
    // Every third row of nodes a standing street.
    const standing = (e: number, u: number, v: number): number => L.graph.weights[e] * (Math.floor((L.points[u].y + 100_000) / 6_500) === Math.floor((L.points[v].y + 100_000) / 6_500) && Math.floor((L.points[u].y + 100_000) / 6_500) % 3 === 0 ? 0.7 : 1);
    const weights = Float64Array.from(L.graph.weights);
    for (let u = 0; u < L.graph.n; u += 1) for (let e = L.graph.offsets[u]; e < L.graph.offsets[u + 1]; e += 1) weights[e] = standing(e, u, L.graph.targets[e]);
    // Level ground, where the bound is tight.
    const flat = { ...L, minCostPerCm: 1, graph: { ...L.graph, weights: Float64Array.from(L.length) } };
    const flatWeights = weights.map((w, e) => (w / L.graph.weights[e]) * L.length[e]);
    for (const [from, to] of pairs) {
      const least = astar({ ...L.graph, weights: flatWeights }, from, [to]);
      if (!least.ok) throw new Error(least.detail);
      const { nodes } = turnCourse(flat, { weight: (e) => flatWeights[e], from, to, price: 0, ...free });
      expect(nodes === null ? NaN : sum(nodes, (e) => flatWeights[e])).toBeCloseTo(least.value.cost, 3);
    }
  });

  it('the directions the course arrives and leaves with count as turns of it', () => {
    // From a node reached by a step east, a way west starts with a turn-back it must pay, or goes round.
    const [from] = middle;
    const row = [from];
    for (let k = 0; k < 6; k += 1) row.push(L.adjacency[6 * row[k] + 3]);
    const to = row[6];
    const at = (fromDir: number): number[] => turnCourse(L, { weight: own, from, to, price: 1, fromDir, toDir: -1, limit: Infinity }).nodes ?? [];
    expect(direction(L, from, at(3)[1])).not.toBe(0);
    expect(direction(L, from, at(0)[1])).not.toBe(3);
  });

  it('a course that visits a node twice is no candidate: the next price is tried, and the best simple one kept, else the one given', () => {
    // On rolling ground a loop back over its own way can be cheaper than a turn-back. Each made course goes out to a node and back.
    for (const [seed, from, out, to, loops] of [[16, 4453, 2587, 4615, 1], [18, 3564, 2928, 3726, 2], [1, 2500, 4203, 2661, 3]] as const) {
      const site = rough(seed, 6_000, 4_000);
      const l = buildLattice(site, siteCosts(site));
      const g = l.graph;
      const there = astar(g, from, [out]);
      if (!there.ok) throw new Error(there.detail);
      const taken = new Set(there.value.nodes.slice(0, -1));
      const weights = Float64Array.from(g.weights);
      for (let u = 0; u < g.n; u += 1) for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) if (taken.has(u) || taken.has(g.targets[e])) weights[e] = Infinity;
      const back = astar({ ...g, weights }, out, [to]);
      if (!back.ok) throw new Error(back.detail);
      const part = [...there.value.nodes, ...back.value.nodes.slice(1)];
      const [before, after] = [l.adjacency[6 * from + 3], l.adjacency[6 * to + 3]];
      const weight = (e: number): number => g.weights[e];
      const price = (15_000 * costOf(l, part)) / lengthOf(l, part);
      for (let k = 0; k < 3; k += 1) {
        const { nodes } = turnCourse(l, { weight, from, to, fromDir: direction(l, before, from), toDir: direction(l, to, after), price: price * 2 ** k, limit: Infinity });
        expect(nodes !== null && new Set(nodes).size === nodes.length).toBe(k >= loops);
      }
      const kept = calmCourse(l, weight, part, { nearCm: NEAR_CM, before, after });
      expect(new Set(kept.nodes).size).toBe(kept.nodes.length);
      // Where every price gives such a course, the one given stands, however long its near length.
      if (loops === 3) expect(kept.nodes).toEqual(part);
      else expect(kept.bends).toEqual({ nearCm: 0, turnBacks: 0 });
    }
  });

  it('at the limit there is no course, the given one stands, and the states settled are counted', () => {
    const s = on(0.3, 2);
    const part = s.solvedRoutes[0].nodes;
    const weight = (e: number): number => s.lattice.graph.weights[e];
    const cut = calmCourse(s.lattice, weight, part, { nearCm: NEAR_CM, limit: 50 });
    expect(cut.nodes).toEqual(part);
    expect(cut.settled).toBe(50);
    const whole = calmCourse(s.lattice, weight, part, { nearCm: NEAR_CM });
    expect(whole.nodes).not.toEqual(part);
    expect(whole.settled).toBeGreaterThan(50);
    expect(whole.bends).toEqual(bendsOf(whole.nodes.map((i) => s.lattice.points[i]), NEAR_CM));
  });
});

describe('streets that meet, part and meet again are counted (C-0603)', () => {
  it('pairs whose shared nodes make two runs or more', () => {
    const of = (...lists: number[][]): number => meetAgain(lists.map((nodes) => ({ nodes })));
    expect(of([1, 2, 3, 4], [1, 2, 5, 6])).toBe(0);
    expect(of([1, 2, 3, 4], [1, 5, 3, 6])).toBe(1);
    // Both ends of a step of one, joined by a detour of the other.
    expect(of([1, 2, 3], [1, 2, 9, 3])).toBe(1);
    expect(of([1, 2, 3, 4, 5], [7, 2, 8, 4, 9], [5, 6])).toBe(1);
    expect(of([1, 2, 3], [4, 5])).toBe(0);
    // Along a shared stretch the other way round.
    expect(of([1, 2, 3, 4], [9, 3, 2, 8])).toBe(0);
  });

  it('the slice reports them, of its routes as laid', () => {
    const s = on(0.3, 4);
    expect(s.report.meetAgain).toBe(meetAgain(s.routes));
    expect(s.report.meetAgain).toBe(1);
    expect(on(0.3, 2).report.meetAgain).toBe(0);
  });
});

describe('the courses as recorded (round S15)', () => {
  // What a street pays beside the town's edge, saves on another street and turns at is read here to the node.
  for (const [grade, seed, digest] of [[0.3, 2, '48ca295d88476ef0'], [0.3, 7, '40f69a15385ef334'], [0.6, 6, 'e785d53d2d88e135']] as const) {
    it(`the cone at ${String(grade * 100)} %, seed ${String(seed)}`, () => {
      expect(digestOf(on(grade, seed))).toBe(digest);
    });
  }
});
