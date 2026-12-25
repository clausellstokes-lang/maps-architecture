// Streets that have met stay one (§4.2 S3 (7); C-0604; src/siting/join.ts; M0-c-01): made pairs of courses on a regular lattice, and
// what holds of the courses of whole towns.
import { describe, expect, it } from 'vitest';
import { buildLattice, flatFixture, RIVER_BLUEPRINT, s3Slice, siteCosts, type BaseBlueprint, type Gate, type GateRoute, type Lattice, type S3Slice } from '../../src/index.js';
import { meetAgain } from '../../src/siting/course.js';
import { joinCourses } from '../../src/siting/join.js';
import { costAlong } from '../../src/siting/wide.js';
import { derived, EVEN, P, smallSite, tablesWith, unlaid } from './support.js';

// Directions of the lattice: 0 east, 1 north-east, 2 north-west, 3 west, 4 south-west, 5 south-east. A row lies 21.65 m above the next.
const site = smallSite(2, { frameAreaHa: 2_500, tables: tablesWith({ 'lattice/route/jitterM': 0 }, EVEN) });
const L = buildLattice(site, siteCosts(site));
const nearest = (x: number, y: number): number => L.points.reduce((best, p, i) => (Math.hypot(p.x - x, p.y - y) < Math.hypot(L.points[best].x - x, L.points[best].y - y) ? i : best), 0);
const HUB = nearest(0, 0);
/** The nodes from `from` along runs of steps, each [direction, how many]. */
function walk(from: number, ...runs: readonly (readonly [number, number])[]): number[] {
  const out = [from];
  for (const [d, n] of runs) for (let k = 0; k < n; k += 1) out.push(L.adjacency[6 * out[out.length - 1] + d]);
  expect(out).not.toContain(-1);
  return out;
}
/** On to the frame's edge in direction `d`. */
function toRim(nodes: readonly number[], d: number): number[] {
  const out = [...nodes];
  while (L.rim[out[out.length - 1]] !== 1) out.push(L.adjacency[6 * out[out.length - 1] + d]);
  return out;
}
/** The nodes within `metres` of the hub: the town. */
const within = (metres: number, l: Lattice = L): Uint8Array => Uint8Array.from(l.points, (p) => (Math.hypot(p.x - l.points[HUB].x, p.y - l.points[HUB].y) <= metres * 100 ? 1 : 0));

/** Courses joined, gate k by the k-th list; each must cross the town's edge once. */
function join(lists: readonly (readonly number[])[], town: Uint8Array, opts: { l?: Lattice; joinCm?: number; order?: readonly number[] } = {}): { nodes: number[]; gate: Gate; route: GateRoute }[] {
  const l = opts.l ?? L;
  const routes = lists.map((nodes, ordinal): GateRoute => ({ ordinal, attach: P(ordinal, 0), attachIndex: ordinal, nodes: [...nodes], middles: [], pickAt: 1, bearingCdeg: 100 * ordinal, cost: 0, charged: 7 }));
  const gates = routes.map((r): Gate => {
    const k = r.nodes.findIndex((v) => town[v] === 0) - 1;
    expect(r.nodes.slice(k + 1).every((v) => town[v] === 0)).toBe(true);
    return { ordinal: r.ordinal, at: l.points[r.nodes[k]], edge: [r.nodes[k], r.nodes[k + 1]], routeIndex: k, bearingCdeg: r.bearingCdeg };
  });
  const order = opts.order ?? routes.map((_, k) => k);
  const out = joinCourses(l, order.map((k) => routes[k]), [...order].reverse().map((k) => gates[k]), { selected: town, picks: [], joinCm: opts.joinCm ?? 6_000 });
  return routes.map((r) => {
    const route = out.routes.find((q) => q.ordinal === r.ordinal) as GateRoute;
    const gate = out.gates.find((g) => g.ordinal === r.ordinal) as Gate;
    // Whatever joins: a simple path of lattice neighbours that crosses the edge once, at its gate, on the edge it had.
    expect(new Set(route.nodes).size).toBe(route.nodes.length);
    for (let k = 1; k < route.nodes.length; k += 1) expect(l.adjacency.subarray(6 * route.nodes[k - 1], 6 * route.nodes[k - 1] + 6)).toContain(route.nodes[k]);
    expect(route.nodes.filter((v, k) => k > 0 && town[v] !== town[route.nodes[k - 1]])).toHaveLength(1);
    expect([route.nodes[gate.routeIndex], route.nodes[gate.routeIndex + 1]]).toEqual(gate.edge);
    expect(gate).toEqual({ ...gates[r.ordinal], routeIndex: gate.routeIndex });
    expect([route.bearingCdeg, route.charged]).toEqual([r.bearingCdeg, 7]);
    if (route.nodes.join() !== r.nodes.join()) expect(route.cost).toBeCloseTo(costAlong(l, route.nodes), 6);
    return { nodes: route.nodes, gate, route };
  });
}
/** The nodes two courses share, as runs along the first. */
const runs = (a: readonly number[], b: readonly number[]): number[][] => a.reduce<number[][]>((out, v, i) => (!b.includes(v) ? out : i > 0 && b.includes(a[i - 1]) && out.length > 0 ? [...out.slice(0, -1), [...out[out.length - 1], v]] : [...out, [v]]), []);
const inner = (c: { nodes: number[]; gate: Gate }): number[] => c.nodes.slice(0, c.gate.routeIndex + 1);
const outer = (c: { nodes: number[]; gate: Gate }): number[] => c.nodes.slice(c.gate.routeIndex + 1);

describe('inside: two streets that have met are one to the plaza', () => {
  const town = within(500);

  it('a pair that crosses twice inside is one from the first meeting on its way in, its attach point the earlier one\'s', () => {
    // The first goes due east; the second leaves north of it, dips across it twice and goes out to the north-east.
    const a = toRim(walk(HUB, [0, 30]), 0);
    const start = L.adjacency[6 * HUB + 1];
    const b = toRim(walk(start, [0, 2], [5, 2], [0, 2], [1, 2], [0, 2], [5, 1], [0, 1], [1, 12]), 1);
    expect(runs(b, a).length).toBeGreaterThanOrEqual(2);
    const [first, second] = join([a, b], town);
    expect(first.nodes).toEqual(a);
    expect(runs(inner(second), inner(first))).toHaveLength(1);
    // From the outermost node they share it is the first one's way, back to its attach point.
    const lastOn = (nodes: readonly number[]): number => nodes.reduce((k, v, i) => (a.includes(v) ? i : k), -1);
    const last = lastOn(inner(second));
    expect(second.nodes.slice(0, last + 1)).toEqual(a.slice(0, last + 1));
    expect(b.indexOf(second.nodes[last])).toBe(lastOn(b));
    expect([second.route.attachIndex, second.route.attach]).toEqual([0, P(0, 0)]);
    expect(first.route.attachIndex).toBe(0);
  });

  it('a pair that runs on neighbouring rows for 300 m is one from there; one that comes within a row in the last 100 m before the plaza stays two', () => {
    const a = toRim(walk(HUB, [0, 40]), 0);
    // One row above it from 100 m on, then away to the north-east: 12 steps beside it, up to 300 m from the plaza.
    const above = L.adjacency[6 * HUB + 2];
    const long = toRim(walk(above, [0, 13], [1, 12]), 1);
    const [first, second] = join([a, long], town);
    expect(first.nodes).toEqual(a);
    expect(runs(inner(second), a)).toHaveLength(1);
    // It leaves its own way at the first node on its way in that stands beside the other, by the step that lies nearest the plaza.
    const at = 13;
    expect(second.nodes.slice(-long.slice(at).length)).toEqual(long.slice(at));
    const link = second.nodes[second.nodes.length - long.slice(at).length - 1];
    expect(a.indexOf(link)).toBe(Math.min(...[0, 1, 2, 3, 4, 5].map((d) => a.indexOf(L.adjacency[6 * long[at] + d])).filter((k) => k !== -1)));
    expect(second.route.attachIndex).toBe(0);
    // Beside it over the first four nodes alone.
    const short = toRim(walk(above, [0, 3], [1, 16]), 1);
    const [, apart] = join([a, short], town);
    expect(apart.nodes).toEqual(short);
    expect(apart.route.attachIndex).toBe(1);
  });

  it('beside another within six nodes of its own gate it goes on; on a common node it joins there too', () => {
    const a = toRim(walk(HUB, [0, 40]), 0);
    // It comes down beside the first two nodes before its gate, and goes out beside it no more.
    const start = L.adjacency[6 * L.adjacency[6 * HUB + 2] + 1];
    const k = a.findIndex((v) => town[v] === 0) - 1;
    const near = walk(start, [2, 3], [0, k - 2], [5, 4], [0, 1], [1, 1]);
    const beside = near.filter((v) => town[v] === 1 && !a.includes(v) && [0, 1, 2, 3, 4, 5].some((d) => a.includes(L.adjacency[6 * v + d])));
    expect(beside.length).toBeGreaterThan(0);
    expect(near.some((v) => a.includes(v) && town[v] === 1)).toBe(false);
    const [, second] = join([a, toRim(near, 1)], town, { joinCm: 0 });
    expect(inner(second)[0]).toBe(start);
  });

  it('of several earlier streets met at one node the one of the lowest ordinal is taken; the order of the lists changes nothing', () => {
    const a = toRim(walk(HUB, [0, 40]), 0);
    const b = toRim(walk(L.adjacency[6 * HUB + 4], [0, 8], [1, 1], [0, 2], [5, 14]), 5);
    const c = toRim(walk(L.adjacency[6 * HUB + 2], [2, 2], [0, 10], [5, 3], [1, 14]), 1);
    const plain = join([a, b, c], town).map((r) => r.nodes);
    for (const order of [[2, 1, 0], [1, 2, 0]]) expect(join([a, b, c], town, { order }).map((r) => r.nodes)).toEqual(plain);
    expect(plain[0]).toEqual(a);
    expect(join([a, b, c], town)[2].route.attachIndex).toBe(0);
  });
});

describe('outside: a road that meets another twice parts from it once', () => {
  const town = within(300);
  it('it takes the earlier one\'s way between the first and the last node they share, and may part from it after', () => {
    // Two gates side by side on the east. The second road comes onto the first one just beyond its gate, swings 108 m north of it and
    // comes back to it: a small island of land lies between them.
    const a = toRim(walk(HUB, [0, 60]), 0);
    const start = L.adjacency[6 * HUB + 1];
    const k = walk(start, [0, 40]).findIndex((v) => town[v] === 0);
    const b = toRim(walk(start, [0, k], [5, 1], [1, 5], [0, 3], [5, 5], [1, 4]), 1);
    const shared = runs(b, a);
    expect(shared).toHaveLength(2);
    const [first, second] = join([a, b], town);
    expect(first.nodes).toEqual(a);
    const own = b.slice(b.findIndex((v) => town[v] === 0), b.indexOf(shared[0][0]));
    expect(own.length).toBeLessThan(4);
    expect(outer(second)).toEqual([...own, ...a.slice(a.indexOf(shared[0][0]))]);
    expect(second.gate.edge).toEqual([b[b.findIndex((v) => town[v] === 0) - 1], b[b.findIndex((v) => town[v] === 0)]]);
  });

  it('two roads that share their first nodes beyond the gates and part, and nothing after, stay as they are', () => {
    // The one common node is the first beyond the gate, and the fifth stands 87 m off: before the land's rule starts.
    const a = toRim(walk(HUB, [0, 60]), 0);
    const start = L.adjacency[6 * HUB + 1];
    const k = walk(start, [0, 40]).findIndex((v) => town[v] === 0);
    const b = toRim(walk(start, [0, k], [5, 1], [1, 40]), 1);
    expect(runs(b, a)).toHaveLength(1);
    expect(a).toContain(b[k + 1]);
    const [, second] = join([a, b], town);
    expect(outer(second)).toEqual(b.slice(b.findIndex((v) => town[v] === 0)));
  });
});

describe('in the land: two roads that come together are one from there to the frame', () => {
  const town = within(300);
  /** The first road due east; the second leaves two rows of `rows` north of it, comes to `to` rows above it 600 m beyond the gates and runs on beside it. */
  const pair = (rows: number, to: number): [number[], number[]] => {
    const a = toRim(walk(HUB, [0, 80]), 0);
    let start = HUB;
    for (let k = 0; k < rows; k += 1) start = L.adjacency[6 * start + (k % 2 === 0 ? 1 : 2)];
    const run = walk(start, [0, 32]);
    const end = run[run.length - 1];
    return [a, toRim([...run, ...walk(end, ...Array.from({ length: rows - to }, (_, k) => [k % 2 === 0 ? 5 : 4, 1] as const)).slice(1)], 0)];
  };

  it('a pair that comes within 50 m of one another 600 m beyond the gates has the same nodes from there to the frame', () => {
    const [a, b] = pair(8, 2);
    expect(runs(b, a)).toEqual([]);
    const [first, second] = join([a, b], town);
    expect(first.nodes).toEqual(a);
    // Two rows, 43 m: the first node of its own that reaches the other by two steps is its last but the one between.
    const met = second.nodes.findIndex((v) => a.includes(v));
    expect(second.nodes.slice(met)).toEqual(a.slice(a.indexOf(second.nodes[met])));
    const own = second.nodes.slice(0, met - 1);
    expect(b.slice(0, own.length)).toEqual(own);
    expect(L.points[own[own.length - 1]].y - L.points[HUB].y).toBe(2 * (L.points[L.adjacency[6 * HUB + 1]].y - L.points[HUB].y));
    // The farthest along of the nodes in reach, by the lowest direction between.
    const reach = (v: number): number[] => a.flatMap((w, k) => (Math.hypot(L.points[w].x - L.points[v].x, L.points[w].y - L.points[v].y) <= 6_000 && [0, 1, 2, 3, 4, 5].some((d) => L.adjacency.subarray(6 * L.adjacency[6 * v + d], 6 * L.adjacency[6 * v + d] + 6).includes(w)) ? [k] : []));
    expect(a.indexOf(second.nodes[met])).toBe(Math.max(...reach(own[own.length - 1])));
    expect(reach(own[own.length - 2])).toEqual([]);
    // Its gate keeps its own bearing, though the road ends at the other's end.
    expect([second.route.bearingCdeg, second.gate.bearingCdeg]).toEqual([100, 100]);
  });

  it('a pair that stays 80 m apart keeps two roads, and so does one 50 m apart where the table says 40', () => {
    for (const [to, joinCm] of [[4, 6_000], [2, 4_000]] as const) {
      const [a, b] = pair(8, to);
      expect(join([a, b], town, { joinCm })[1].nodes).toEqual(b);
    }
  });

  it('a pair within 60 m over the first four nodes beyond the gates alone keeps two, unless it comes near again', () => {
    const a = toRim(walk(HUB, [0, 80]), 0);
    const start = L.adjacency[6 * L.adjacency[6 * HUB + 1] + 2];
    const k = walk(start, [0, 20]).findIndex((v) => town[v] === 0);
    const away = walk(start, [0, k + 2], [1, 9]);
    const near = away.slice(k).map((v) => L.points[v].y - L.points[HUB].y).filter((y) => y < 6_000);
    expect(near.length).toBeGreaterThan(2);
    expect(near.length).toBeLessThanOrEqual(4);
    const b = toRim([...away, ...walk(away[away.length - 1], [0, 10]).slice(1)], 0);
    expect(join([a, b], town)[1].nodes).toEqual(b);
    // Again near, 300 m on.
    const back = toRim([...away, ...walk(away[away.length - 1], [5, 9]).slice(1)], 0);
    const [, second] = join([a, back], town);
    expect(second.nodes[second.nodes.length - 1]).toBe(a[a.length - 1]);
    expect(second.nodes.slice(0, away.length)).toEqual(away);
  });

  it('a join that would come to a node twice is not taken', () => {
    // The first road goes 550 m east, turns back four rows up and leaves to the north-west. The second meets its way back just beyond its
    // own gate and then its way out, from which the first one leads through that place again.
    const a = toRim(walk(HUB, [0, 22], [1, 1], [2, 3], [3, 8]), 2);
    const start = walk(HUB, [1, 3], [2, 2]).slice(-1)[0];
    const out = walk(start, [0, 40]).findIndex((v) => town[v] === 0);
    const b = toRim(walk(start, [0, out + 1], [5, 1]), 5);
    const [shared] = runs(b, a);
    expect(runs(b, a)).toHaveLength(2);
    expect(a.indexOf(shared[0])).toBeGreaterThan(a.indexOf(runs(b, a)[1][0]));
    expect(join([a, b], town)[1].nodes).toEqual(b);
  });

  it('a pair with water between the two is not joined, a deck over it or not', () => {
    const [a, b] = pair(8, 2);
    const row = L.points[HUB].y;
    const band = [P(-300_000, row + 2_300), P(300_000, row + 2_300), P(300_000, row + 4_100), P(-300_000, row + 4_100)];
    for (const decks of [[], [{ id: 'bridge:0', a: P(120_000, row + 2_300), b: P(121_000, row + 4_100) }]]) {
      const wet = smallSite(2, { frameAreaHa: 2_500, tables: tablesWith({ 'lattice/route/jitterM': 0 }, EVEN), water: { faces: [band], decks } });
      const l = buildLattice(wet, siteCosts(wet));
      expect(l.points).toEqual(L.points);
      // The deck carries an edge between the two rows: a crossing no road took.
      const over = b.filter((v) => l.points[v].y > row + 4_100 && l.points[v].y < row + 5_000).flatMap((v) => [4, 5].filter((d) => l.graph.weights[l.slot[6 * v + d]] < Infinity));
      expect(over.length > 0).toBe(decks.length > 0);
      expect(join([a, b], town, { l })[1].nodes).toEqual(b);
    }
    expect(join([a, b], town)[1].nodes).not.toEqual(b);
  });
});

describe('the courses of whole towns (C-0604)', () => {
  /** Of the committed roads: pairs that meet, part and meet again inside, and outside; roads that ran on their own as solved and share their end now. */
  function pairs(s: S3Slice): { inside: number; outside: number } {
    const of = (part: (nodes: readonly number[], at: number) => number[]): number => meetAgain(s.gates.map((g) => ({ nodes: part(s.routes.find((r) => r.ordinal === g.ordinal)?.nodes ?? [], g.routeIndex) })));
    return { inside: of((nodes, at) => nodes.slice(0, at + 1)), outside: of((nodes, at) => nodes.slice(at + 1)) };
  }

  it('flat CITY 1 to 10 and small sites: no two streets meet, part and meet again, inside or outside; the middle nodes go with the joined way', { timeout: 120_000 }, () => {
    for (const s of [...Array.from({ length: 10 }, (_, k) => s3Slice(flatFixture(k + 1))), ...[1, 2, 3, 4, 5, 6].map((seed) => s3Slice(smallSite(seed), { requestedN: 5 }))]) {
      expect(pairs(s)).toEqual({ inside: 0, outside: 0 });
      const { long } = unlaid(s);
      for (const r of s.routes) {
        for (const v of r.middles) {
          const i = r.nodes.indexOf(v);
          expect([0, 1, 2, 3, 4, 5].some((d) => long?.to[6 * r.nodes[i - 1] + d] === r.nodes[i + 1] && long.middle[6 * r.nodes[i - 1] + d] === v)).toBe(true);
        }
        // A street that shares its way with another has the same middle nodes there, but where a long step of its own overlaps the other's.
        for (const q of s.routes.filter((x) => x.ordinal < r.ordinal)) {
          for (const v of q.middles) {
            const [i, j] = [r.nodes.indexOf(v), q.nodes.indexOf(v)];
            if (i < 1 || r.nodes[i - 1] !== q.nodes[j - 1] || r.nodes[i + 1] !== q.nodes[j + 1]) continue;
            if (!r.middles.includes(r.nodes[i - 1]) && !r.middles.includes(r.nodes[i + 1])) expect(r.middles).toContain(v);
          }
        }
      }
    }
  });

  const relief3000: BaseBlueprint = { ...RIVER_BLUEPRINT, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: P(0, 0), radiusM: 1_200, heightM: 3_000 }], river: RIVER_BLUEPRINT.site.river ?? null }, terrain: 'base' };
  for (const seed of [1, 2, 3]) {
    it(`relief-3000 at CITY, seed ${String(seed)}: no such pair inside`, { timeout: 600_000 }, () => {
      const { bugs, slice } = derived(relief3000, seed);
      expect(bugs).toEqual([]);
      expect(pairs(slice as S3Slice)).toEqual({ inside: 0, outside: 0 });
    });
  }
});

describe('beside two earlier courses at one node (the lowest ordinal wins)', () => {
  it('a street that comes in between two earlier ones, beside both at its first meeting node, takes the way of the lower ordinal', () => {
    const town = within(500);
    // a: east 12 along row 0, then away south-east; b: two rows above, east 12, then away north-east; c: the row between, due east.
    const a = toRim(walk(HUB, [0, 12], [5, 3]), 5);
    const b = toRim(walk(L.adjacency[6 * L.adjacency[6 * HUB + 2] + 1], [0, 12], [1, 3]), 1);
    const c = toRim(walk(L.adjacency[6 * HUB + 1], [0, 30]), 0);
    const besides = (v: number, q: readonly number[]): boolean => [0, 1, 2, 3, 4, 5].some((d) => q.includes(L.adjacency[6 * v + d]));
    // The premise: walked in from its gate, the first node of c beside either stands beside both, six nodes or more from the gate.
    const k = c.findIndex((v) => town[v] === 0) - 1;
    const first = [...c.keys()].filter((i) => i <= k && (besides(c[i], a) || besides(c[i], b))).pop() as number;
    expect(besides(c[first], a) && besides(c[first], b)).toBe(true);
    expect(k - first).toBeGreaterThanOrEqual(6);
    expect(c.some((v) => a.includes(v) || b.includes(v))).toBe(false);
    const [one, two, three] = join([a, b, c], town);
    expect(one.nodes).toEqual(a);
    expect(two.nodes).toEqual(b);
    expect(three.route.attachIndex).toBe(0);
    expect(three.nodes[0]).toBe(HUB);
    expect(three.nodes.slice(-(c.length - first))).toEqual(c.slice(first));
    for (const order of [[2, 1, 0], [1, 2, 0]]) expect(join([a, b, c], town, { order })[2].nodes).toEqual(three.nodes);
  });
});

describe('in the land the node between two roads stands outside the edge', () => {
  it('two roads two rows apart with a tongue of the town between them are one only beyond the tongue, and neither comes back inside', () => {
    // The town: 500 m about the hub and a tongue one node wide along the row between the two roads, out to 825 m.
    const town = within(500);
    const tongue = walk(L.adjacency[6 * HUB + 1], [0, 32]).slice(15);
    for (const v of tongue) town[v] = 1;
    const a = toRim(walk(HUB, [0, 40]), 0);
    const c = toRim(walk(L.adjacency[6 * L.adjacency[6 * HUB + 2] + 1], [0, 40]), 0);
    const [first, second] = join([a, c], town);
    expect(first.nodes).toEqual(a);
    // It joins, by a node between that is not the town's, and ends as the first does.
    expect(second.nodes).not.toEqual(c);
    expect(second.nodes[second.nodes.length - 1]).toBe(a[a.length - 1]);
    expect(second.nodes.slice(second.gate.routeIndex + 1).some((v) => town[v] === 1)).toBe(false);
    const own = second.nodes.filter((v) => c.includes(v));
    expect(L.points[own[own.length - 1]].x).toBeGreaterThan(L.points[tongue[tongue.length - 1]].x - 2_500);
  });
});
