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
  RIVER_BLUEPRINT,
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
import { derived, digestOf, EVEN, onGround, P, priced, searched, smallSite, tilted, twelve, unlaid } from './support.js';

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
/** The directions of a course's steps in twelfths of a circle (C-0604): a long step one step, by its middle node, the rest edge by edge. */
function headings(l: Lattice, nodes: readonly number[], middles: readonly number[]): number[] {
  const out: number[] = [];
  for (let i = 0; i + 1 < nodes.length; i += 1) {
    const d = direction(l, nodes[i], nodes[i + 1]);
    const next = middles.includes(nodes[i + 1]) && i + 2 < nodes.length ? direction(l, nodes[i + 1], nodes[i + 2]) : d;
    if (next === d) out.push(2 * d);
    else {
      out.push((2 * d + ((next - d + 6) % 6 === 1 ? 1 : 11)) % 12);
      i += 1;
    }
  }
  return out;
}
/** How many turns of 0, 30 … 180 degrees lie between those steps. */
function bendsBy30(steps: readonly number[]): number[] {
  const out = [0, 0, 0, 0, 0, 0, 0];
  steps.slice(1).forEach((h, i) => {
    const t = Math.abs(h - steps[i]);
    out[Math.min(t, 12 - t)] += 1;
  });
  return out;
}
const lengthOf = (l: Lattice, nodes: readonly number[]): number => nodes.slice(1).reduce((a, v, i) => a + l.length[edgeBetween(l, nodes[i], v)], 0);
const costOf = (l: Lattice, nodes: readonly number[]): number => nodes.slice(1).reduce((a, v, i) => a + l.graph.weights[edgeBetween(l, nodes[i], v)], 0);
/** The steepest edge of a course (rise over run), read back from the edges' cost: length × (1 + 100 · slope²). */
const steepest = (l: Lattice, nodes: readonly number[]): number => Math.max(...nodes.slice(1).map((v, i) => Math.sqrt(Math.max(0, l.graph.weights[edgeBetween(l, nodes[i], v)] / l.length[edgeBetween(l, nodes[i], v)] - 1) / 100)));
/** How many nodes of a route come before it leaves the selection, less one. */
const leaves = (s: S3Slice, r: GateRoute): number => r.nodes.findIndex((v) => s.levelSet.selected[v] === 0) - 1;

/** Does a node stand beside the boundary: has it a neighbour on the other side? */
const beside = (s: S3Slice, u: number): boolean => [0, 1, 2, 3, 4, 5].some((d) => s.lattice.adjacency[6 * u + d] !== -1 && s.levelSet.selected[s.lattice.adjacency[6 * u + d]] !== s.levelSet.selected[u]);

/** What holds for every slice, laid again or not. */
function lawful(s: S3Slice): void {
  const l = s.lattice;
  const before = unlaid(s);
  expect(s.routes.map((r) => r.ordinal)).toEqual(s.solvedRoutes.map((r) => r.ordinal));
  s.gates.forEach((g, i) => {
    const r = s.routes[i];
    const was = s.solvedRoutes[i];
    // It crosses the edge once, at its gate, on the lattice edge it had; a simple path between the ends it had.
    expect(leaves(s, r)).toBe(g.routeIndex);
    expect(r.nodes.slice(g.routeIndex + 1).every((v) => s.levelSet.selected[v] === 0)).toBe(true);
    expect([r.nodes[g.routeIndex], r.nodes[g.routeIndex + 1]]).toEqual(g.edge);
    expect(new Set(r.nodes).size).toBe(r.nodes.length);
    // It keeps its ends where it joins no other street (C-0604), and ends at the attach point it names and at the frame.
    expect(r.nodes[0]).toBe(l.attachNodes[0][r.attachIndex]);
    expect(l.rim[r.nodes[r.nodes.length - 1]]).toBe(1);
    expect(s.solvedRoutes.map((q) => q.nodes[0])).toContain(r.nodes[0]);
    expect(s.solvedRoutes.map((q) => q.nodes[q.nodes.length - 1])).toContain(r.nodes[r.nodes.length - 1]);
    expect(r.bearingCdeg).toBe(was.bearingCdeg);
    // Its cost is the lattice's own along it, its pick's place where it still passes the pick.
    expect(r.cost).toBeCloseTo(costOf(l, r.nodes), 2);
    const pick = (s.picks.find((p) => p.ordinal === r.ordinal) as GatePick).node;
    if (r.nodes.join() === was.nodes.join()) expect(r.pickAt).toBe(was.pickAt);
    else if (r.nodes.includes(pick)) expect(r.pickAt).toBe(r.nodes.indexOf(pick));
    else expect(r.pickAt).toBeLessThanOrEqual(g.routeIndex);
    // What stands near is counted, over the whole route.
    expect(s.report.nearCm[i]).toBe(Math.round(bends(l, r.nodes).near));
    // No edge over water no first course took.
    const wet = (nodes: readonly number[]): string[] => nodes.slice(1).flatMap((v, k) => (meetsWater(before, before.points[nodes[k]], before.points[v]) ? [[nodes[k], v].sort((a, b) => a - b).join()] : []));
    const had = new Set(s.solvedRoutes.flatMap((q) => wet(q.nodes)));
    expect(wet(r.nodes).filter((e) => !had.has(e))).toEqual([]);
  });
  // T, the threshold, the gates' points and edges and the outline are those of the routes as solved.
  const T = fieldT(before, s.solvedRoutes, stageA(s.site));
  expect(Buffer.from(T.T.buffer).equals(Buffer.from(s.field.T.buffer))).toBe(true);
  const round = { reachCm: 15_000, first: true };
  const set = levelSet(T, s.threshold.t, { keepClear: [s.plaza.ring], round });
  expect(set.selected).toEqual(s.levelSet.selected);
  expect(gatesOnBoundary(s.solvedRoutes, s.threshold.t, set).map((g) => [g?.ordinal, g?.at, g?.edge])).toEqual(s.gates.map((g) => [g.ordinal, g.at, g.edge]));
  expect(levelSet(T, s.threshold.t, { keepClear: [s.plaza.ring], round, pins: s.gates.map((g) => g.at) }).outline).toEqual(s.levelSet.outline);
}

describe('a street on a made slope (C-0603)', () => {
  // Towns with the walls their own key draws (Q293): at every seed of these cones the courses as solved come within 40 m of other
  // legs of themselves, and of 24 looked at at each grade these are the first, 10 and 12 beside them, whose streets all turn back
  // over 30 times as solved and whose legs all part. At the seeds left out a leg or two stays near, which is counted (below).
  for (const [grade, seeds] of [[0.3, [3, 10]], [0.6, [5, 6, 7, 10, 12]]] as const) {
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

  it('on a plane a street winds in bends and does not wriggle: 60 degrees or more no oftener than twice its turn-backs and once every 100 m', () => {
    // Not on a cone, where a street round the hill turns with it, and not on level ground, where one between two directions of the
    // lattice steps from one to the other.
    let laid = 0;
    for (const [grade, seeds] of [[0.6, [1, 2, 3, 4]], [0.3, [1, 2, 4]]] as const) {
      for (const seed of seeds) {
        const s = s3Slice(tilted(smallSite(seed, { tables: EVEN }), 0, grade));
        laid += s.routes.filter((r, i) => r.nodes.join() !== s.solvedRoutes[i].nodes.join()).length;
        for (const { nodes, middles } of s.routes) expect(bendsBy30(headings(s.lattice, nodes, middles)).slice(2, 4).reduce((a, n) => a + n)).toBeLessThanOrEqual(2 * bends(s.lattice, nodes).backs.length + lengthOf(s.lattice, nodes) / 10_000);
        lawful(s);
      }
    }
    expect(laid).toBeGreaterThan(3);
  });

  it('on ground of 100 and 200 % the legs part too', () => {
    // The first seeds of 24 at each grade at which no leg stays near. At the others no price parts them all, or a search reaches the
    // limit of route.nodes and the best course so far stands (C-0603 (3)), as at 100 % seed 6.
    for (const [grade, seed] of [[1, 7], [2, 5], [2, 7]] as const) {
      const s = on(grade, seed);
      for (const r of s.solvedRoutes) expect(bends(s.lattice, r.nodes).near).toBeGreaterThan(NEAR_CM);
      lawful(s);
      expect(s.gates).toHaveLength(s.n);
      expect(s.report.nearCm).toEqual(s.gates.map(() => 0));
    }
  });

  it('what no price parts is counted by gate, and refuses nothing', () => {
    const s = on(1, 3);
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
        // At both ends of the gate's edge the steps turn by 90 degrees at most.
        const g = s.gates[i];
        const edge = 2 * direction(s.lattice, ...g.edge);
        const [inward, outward] = [r.nodes.slice(0, g.routeIndex + 1), r.nodes.slice(g.routeIndex + 1)];
        const about = [headings(s.lattice, inward, r.middles).slice(-1), [edge], headings(s.lattice, outward, r.middles).slice(0, 1)].flat();
        expect(bendsBy30(about).slice(4)).toEqual([0, 0, 0]);
      });
    }
    expect(sharp).toBeGreaterThan(2);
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
      // One wall, for the first of two would hold no real piece of land beyond the river and stop at it (Q339).
      const s = s3Slice(onGround(smallSite(seed, { tables: EVEN, water, rings: { walls: 1 } }), (x, y) => 500_000 - grade * Math.hypot(Math.min(x, x0), y)), { requestedN: 5 });
      expect(s.routes.some((r, i) => r.nodes.join() !== s.solvedRoutes[i].nodes.join())).toBe(true);
      lawful(s);
    }
  });

  it('on tilted CITY ground, a road re-routed outside among them, the same holds', { timeout: 60_000 }, () => {
    // The first of the flat towns, eight looked at, where on this plane one road alone is re-routed.
    const s = s3Slice(tilted(flatFixture(8, { tables: EVEN }), 0.2, 0.05));
    expect(s.report.gateRungs.map((r) => r.rung)).toEqual(['reroute']);
    expect(s.routes.filter((r, i) => r.nodes.join() !== s.solvedRoutes[i].nodes.join()).length).toBeGreaterThan(2);
    lawful(s);
    // route.nodes: the tree, then every search of every route, those of its course among them.
    expect(s.report.work['route.nodes']).toBe(plazaTree(unlaid(s)).settled + s.routes.reduce((a, r) => a + r.charged, 0));
    expect(s.routes.reduce((a, r) => a + r.charged, 0)).toBeGreaterThan(s.solvedRoutes.reduce((a, r) => a + r.charged, 0));
  });
});

describe('a course that needs nothing stands as it is, but for its way through the gate (C-0603, C-0604)', () => {
  it('flat towns: every route as solved but within four steps of its gate, nothing searched, nothing near', { timeout: 60_000 }, () => {
    let through = 0;
    for (const s of [s3Slice(flatFixture(1, { tables: EVEN })), ...[1, 2, 3].map((seed) => s3Slice(smallSite(seed, { tables: EVEN })))]) {
      s.routes.forEach((r, i) => {
        const [was, at] = [s.solvedRoutes[i].nodes, s.gates[i].routeIndex];
        expect(r.nodes).toHaveLength(was.length);
        const other = r.nodes.flatMap((v, k) => (v === was[k] ? [] : [k]));
        for (const k of other) expect(k < at ? at - k : k - at - 1).toBeLessThanOrEqual(4);
        if (other.length > 0) through += 1;
      });
      expect(s.report.nearCm).toEqual(s.gates.map(() => 0));
      expect(s.report.work['route.nodes']).toBe(plazaTree(unlaid(s)).settled + s.solvedRoutes.reduce((a, r) => a + r.charged, 0));
      lawful(s);
    }
    expect(through).toBeGreaterThan(3);
  });

  it('a road runs straight through its gate: where it goes the way of the gate\'s edge again within four steps, it does so first', () => {
    let bent = 0;
    let kept = 0;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const s = s3Slice(smallSite(seed));
      s.routes.forEach((r, i) => {
        const [g, was] = [s.gates[i], s.solvedRoutes[i].nodes];
        const steps = (nodes: readonly number[]): number[] => nodes.slice(1).map((v, k) => direction(s.lattice, nodes[k], v));
        const d = direction(s.lattice, ...g.edge);
        const at = leaves(s, s.solvedRoutes[i]);
        // One that joins another street goes that one's way.
        if (r.nodes.length !== was.length || r.nodes.some((v, k) => v !== was[k] && Math.abs(k - at) > 5)) return;
        for (const [inside, mine, solved] of [
          [false, steps(r.nodes.slice(g.routeIndex + 1)), steps(was.slice(at + 1))],
          [true, steps(r.nodes.slice(0, g.routeIndex + 1)).reverse(), steps(was.slice(0, at + 1)).reverse()],
        ] as const) {
          const again = solved.slice(0, 4).indexOf(d);
          // The same steps in another order, the gate's way first; a course that bends for good, or sharply, stands.
          if (again < 1 || solved.slice(0, again).some((x) => ![1, 5].includes(Math.abs(x - d)))) continue;
          // Inside, not onto more nodes beside the boundary, where the wall's own line may run.
          const along = (turn: readonly number[]): number => turn.reduce(({ v, n }, x) => ({ v: s.lattice.adjacency[6 * v + ((x + 3) % 6)], n: n + (beside(s, s.lattice.adjacency[6 * v + ((x + 3) % 6)]) ? 1 : 0) }), { v: g.edge[0], n: 0 }).n;
          if (inside && along([d, ...solved.slice(0, again)]) > along(solved.slice(0, again + 1))) {
            kept += 1;
            expect(mine.slice(0, again + 1)).toEqual(solved.slice(0, again + 1));
            continue;
          }
          bent += 1;
          expect(mine.slice(0, again + 1)).toEqual([d, ...solved.slice(0, again)]);
        }
      });
    }
    expect(bent).toBeGreaterThan(5);
    expect(kept).toBeGreaterThan(0);
  });
});

describe('a course keeps off the boundary (C-0604)', () => {
  // The land's grain leads a road along the edge for a few hundred metres, where the wall's strips lie: §4.2 S3 (9) gives a road
  // its gate's corridor through them and no more.
  it('flat CITY 57, 65, 149, 237 and 298: beyond the fifth node from its gate no course has a node beside the boundary, though one of each town had as solved', { timeout: 60_000 }, () => {
    // With the walls a town's key draws (Q293) few courses as solved run on beside the edge: these are the first five of 298 towns.
    for (const seed of [57, 65, 149, 237, 298]) {
      const s = s3Slice(flatFixture(seed));
      const far = (nodes: readonly number[], at: number): number => [...nodes.slice(0, Math.max(0, at - 4)), ...nodes.slice(at + 6)].filter((v) => beside(s, v)).length;
      expect(s.solvedRoutes.reduce((a, r) => a + far(r.nodes, leaves(s, r)), 0)).toBeGreaterThan(2);
      s.gates.forEach((g, i) => expect(far(s.routes[i].nodes, g.routeIndex)).toBe(0));
    }
  });

  it('the road outside is made straight through the gate, beside the boundary or not: the small river towns 400 and 690 build (S3)', { timeout: 60_000 }, () => {
    // A road that bends inside the outer strip closes the strip's line on the wrong side (`layStrips`).
    const small = { ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, areaHa: 30 }, walledHa: 6 };
    for (const seed of [400, 690]) expect(derived(small, seed).bugs).toEqual([]);
  });

  it('flat CITY 2 and 4: the street inside is not made straight along the wall', { timeout: 60_000 }, () => {
    // The first two of the flat towns at which a street goes its gate's way again within four steps, and a node of that way stands
    // beside the boundary; four looked at.
    for (const [seed, ordinal] of [[2, 4], [4, 5]]) {
      const s = s3Slice(flatFixture(seed));
      const g = s.gates[ordinal];
      const { nodes } = s.routes[ordinal];
      const d = direction(s.lattice, ...g.edge);
      const [u, v] = [nodes[g.routeIndex], nodes[g.routeIndex - 1]];
      const was = s.solvedRoutes[ordinal].nodes.slice(0, leaves(s, s.solvedRoutes[ordinal]) + 1).slice(-5);
      expect(was.slice(1).map((w, k) => direction(s.lattice, was[k], w))).toContain(d);
      // Straight on from the gate the next node would stand beside the boundary; the street's own does not.
      expect(beside(s, s.lattice.adjacency[6 * u + ((d + 3) % 6)])).toBe(true);
      expect(beside(s, v)).toBe(false);
    }
  });
});

describe('the search over directions and the choice (src/siting/course.ts; C-0603)', () => {
  const L = buildLattice(rough(2, 6_000, 2_500), siteCosts(rough(2, 6_000, 2_500)));
  const middle = L.points.map((_, i) => i).filter((i) => Math.hypot(L.points[i].x, L.points[i].y) < 50_000);
  /** Pairs of nodes, spread by a fixed step through the middle of the site. */
  const pairs = Array.from({ length: 60 }, (_, k) => [middle[(k * 7_919) % middle.length], middle[(k * 104_729 + 577) % middle.length]] as const).filter(([a, b]) => a !== b);
  const own = (e: number): number => L.graph.weights[e];
  const free = { fromDir: -1, toDir: -1, limit: Infinity };

  it('sixty degrees are free, 90 cost half the price and 120 the price, more is never taken: no course is cheaper by an exhaustive search over the same states', () => {
    // The oracle: Dijkstra by the kernel's own search over a graph of (node, direction of arrival) states of this test's making.
    const price = 40_000;
    const g = twelve(L);
    const headingOf = (u: number, v: number): number => {
      const d = direction(L, u, v);
      return d === -1 ? 2 * [0, 1, 2, 3, 4, 5].filter((c) => L.long?.to[6 * u + c] === v)[0] + 1 : 2 * d;
    };
    const heads = [...g.targets];
    for (let u = 0; u < g.n; u += 1) for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) heads[e] = headingOf(u, g.targets[e]);
    const cost = (a: number, b: number): number => [0, 0, 0, 0.5, 1, Infinity, Infinity][Math.min(Math.abs(a - b), 12 - Math.abs(a - b))] * price;
    const [offsets, targets, weights]: [number[], number[], number[]] = [[0], [], []];
    for (let u = 0; u < g.n; u += 1) {
      for (let h = 0; h < 12; h += 1) {
        for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) {
          targets.push(12 * g.targets[e] + heads[e]);
          weights.push(g.weights[e] + (cost(h, heads[e]) || 0));
        }
        offsets.push(targets.length);
      }
    }
    const states = { n: 12 * g.n, offsets: Int32Array.from(offsets), targets: Int32Array.from(targets), weights: Float64Array.from(weights) };
    const every = (v: number): number[] => Array.from({ length: 12 }, (_, h) => 12 * v + h);
    const seen = [0, 0, 0, 0, 0, 0, 0];
    for (const [from, to] of pairs) {
      const { nodes, middles } = turnCourse(L, { weight: own, from, to, price, ...free });
      expect(nodes).not.toBeNull();
      if (nodes === null) continue;
      expect([nodes[0], nodes[nodes.length - 1]]).toEqual([from, to]);
      const by = bendsBy30(headings(L, nodes, middles));
      by.forEach((n, t) => (seen[t] += n));
      expect(by.slice(5)).toEqual([0, 0]);
      const least = astar(states, every(from), every(to));
      expect(least.ok).toBe(true);
      if (least.ok) expect(searched(L, nodes, middles) + price * (by[4] + by[3] / 2)).toBeCloseTo(least.value.cost, 3);
    }
    // Every turn it may take is among them.
    for (const t of [0, 1, 2, 3, 4]) expect(seen[t], `${String(30 * t)} degrees`).toBeGreaterThan(0);
  });

  it('a street that already stands costs 0.7: the bound allows for it, and the course is the least-cost one', () => {
    // Every third row of nodes a standing street, on level ground, where a bound by the straight distance is tight.
    const level = smallSite(2, { tables: EVEN });
    const flat = buildLattice(level, siteCosts(level));
    const standing = (u: number, v: number): number => (Math.floor((L.points[u].y + 100_000) / 6_500) === Math.floor((L.points[v].y + 100_000) / 6_500) && Math.floor((L.points[u].y + 100_000) / 6_500) % 3 === 0 ? 0.7 : 1);
    const taken = priced(flat, standing);
    for (const [from, to] of pairs) {
      const least = astar(twelve(flat, standing), from, [to]);
      if (!least.ok) throw new Error(least.detail);
      const { nodes, middles } = turnCourse(flat, { weight: (e, u, v) => flat.graph.weights[e] * standing(u, v), from, to, price: 0, ...free });
      expect(nodes === null ? NaN : searched(taken, nodes, middles)).toBeCloseTo(least.value.cost, 3);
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
    for (const [seed, from, out, to, loops] of [[6, 1004, 3817, 1242, 1], [124, 2260, 2121, 2104, 2], [1, 5630, 1775, 5628, 3]] as const) {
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
      else {
        expect(kept.bends.turnBacks).toBe(0);
        expect(kept.bends.nearCm).toBeLessThan(bendsOf(part.map((v) => l.points[v]), NEAR_CM).nearCm / 2);
      }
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

  it('the slice reports them, of its routes as laid: whole routes, one that meets another inside and again in the land among them', () => {
    const s = on(0.3, 1);
    // The first of 24 such cones: two of its streets share nodes inside the wall and nodes in the land.
    const both = (side: number): boolean => s.routes[1].nodes.some((v) => s.levelSet.selected[v] === side && s.routes[0].nodes.includes(v));
    expect([both(1), both(0)]).toEqual([true, true]);
    expect(s.report.meetAgain).toBe(meetAgain(s.routes));
    expect(s.report.meetAgain).toBe(3);
    expect(s3Slice(smallSite(1, { tables: EVEN })).report.meetAgain).toBe(0);
  });
});

describe('the courses as recorded (round S11)', () => {
  // What a street pays beside the town's edge, saves on another street and turns at is read here to the node. Recorded on the towns
  // with the walls their key draws (Q293; ledger row L-1202): with two walls and a growth of 1.6 each has the digest of round S11.
  for (const [grade, seed, digest] of [[0.3, 2, '942ffb861477a69a'], [0.3, 7, 'd8007f27e7dc9428'], [0.6, 6, '62db440e3c99c7f2']] as const) {
    it(`the cone at ${String(grade * 100)} %, seed ${String(seed)}`, () => {
      expect(digestOf(on(grade, seed))).toBe(digest);
    });
  }
});
