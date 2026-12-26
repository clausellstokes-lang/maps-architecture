// Courses over twelve directions (§4.3 *Routes*; C-0604; src/siting/wide.ts; M0-c-01): the long steps of a lattice and what they
// cost, a course between two of the lattice's axes straight and no staircase, and the middle nodes of the committed courses laid
// onto their steps' lines, with the lattice the slice hands on.
import { astar } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import { buildLattice, edgeBetween, flatFixture, levelSet, RIVER_BLUEPRINT, s3Slice, siteCosts, type GatePick, type Lattice, type S3Slice, type Site } from '../../src/index.js';
import type { XY } from '../../src/siting/geom.js';
import { turnCourse } from '../../src/siting/course.js';
import { edgeCost, meetsWater } from '../../src/siting/lattice.js';
import { resolveOffDecks } from '../../src/siting/routes.js';
import { leastCourse, leastPerCm, stepCost, straighten, type StepFactor } from '../../src/siting/wide.js';
import { derived, EVEN, P, priced, RELIEF_60, searched, smallSite, solvedField, tablesWith, twelve, unbounded, unlaid } from './support.js';

const REGULAR = tablesWith({ 'lattice/route/jitterM': 0 }, EVEN);
const latticeOf = (site: Site): Lattice => buildLattice(site, siteCosts(site));
const nearest = (L: Lattice, x: number, y: number): number => L.points.reduce((best, p, i) => (Math.hypot(p.x - x, p.y - y) < Math.hypot(L.points[best].x - x, L.points[best].y - y) ? i : best), 0);
/** The farthest any node of a course stands from the line between its ends, its middle nodes on their steps' lines. */
function offLine(L: Lattice, nodes: readonly number[], middles: readonly number[]): number {
  const [a, b] = [L.points[nodes[0]], L.points[nodes[nodes.length - 1]]];
  const l = Math.hypot(b.x - a.x, b.y - a.y);
  return Math.max(...nodes.filter((v) => !middles.includes(v)).map((v) => Math.abs((b.x - a.x) * (L.points[v].y - a.y) - (b.y - a.y) * (L.points[v].x - a.x)) / l));
}

describe('the long steps of a lattice (C-0604)', () => {
  it('one between every two neighbouring directions whose four short edges are open and take no deck, at the cost of its own straight segment', () => {
    // A river with a deck and the plaza: closed edges, and wet ones that pass; over the narrow river an edge spans it whole, and all
    // four beside a step can be open. On a plane, so that slopes count too.
    for (const half of [2_000, 300]) {
      const band = [P(-half, -60_000), P(half, -60_000), P(half, 60_000), P(-half, 60_000)];
      const site = smallSite(9, { frameAreaHa: 100, water: { faces: [band], decks: [{ id: 'bridge:0', a: P(-half, 1_000), b: P(half, 1_000) }] }, tables: EVEN });
      const t = site.terrain;
      for (let j = 0; j < t.rows; j += 1) for (let i = 0; i < t.cols; i += 1) t.heightCm[j * t.cols + i] = Math.round(0.08 * (t.originX + (i + 0.5) * t.cellCm));
      const ring = [P(20_000, 20_000), P(26_000, 20_000), P(26_000, 26_000), P(20_000, 26_000)];
      const L = buildLattice(site, siteCosts(site, [{ id: 'plaza:0', ring, attach: [P(19_000, 19_000)] }]));
      const { long } = L;
      if (long === undefined) throw new Error('no long steps');
      const height = (p: XY): number => 0.08 * p.x;
      const [counts, seen]: [number[], { closed: number; deck: number }] = [[0, 0], { closed: 0, deck: 0 }];
      let least = Infinity;
      for (let u = 0; u < L.points.length; u += 1) {
        for (let d = 0; d < 6; d += 1) {
          const e = (d + 1) % 6;
          const [a, b] = [L.adjacency[6 * u + d], L.adjacency[6 * u + e]];
          const z = a === -1 ? -1 : L.adjacency[6 * a + e];
          const sides = a === -1 || b === -1 || z === -1 ? [] : [[u, a], [a, z], [u, b], [b, z]];
          const open = sides.length > 0 && sides.every(([p, q]) => L.graph.weights[edgeBetween(L, p, q)] < Infinity);
          const dry = sides.every(([p, q]) => !meetsWater(L, L.points[p], L.points[q]));
          if (sides.length > 0 && !open) seen.closed += 1;
          if (open && !dry) seen.deck += 1;
          const q = 6 * u + d;
          counts[open && dry ? 1 : 0] += 1;
          expect(long.to[q]).toBe(open && dry ? z : -1);
          if (!open || !dry) {
            expect(long.weight[q]).toBe(Infinity);
            continue;
          }
          const len = Math.sqrt((L.points[z].x - L.points[u].x) ** 2 + (L.points[z].y - L.points[u].y) ** 2);
          // The terrain is sampled between raster cells: the plane's own rise to a few millimetres.
          expect(Math.abs(long.weight[q] / (len * (1 + 100 * ((height(L.points[z]) - height(L.points[u])) / len) ** 2)) - 1)).toBeLessThan(0.01);
          least = Math.min(least, long.weight[q] / len);
          // Written through the cheaper of the two nodes, the same one the other way.
          const way = (m: number): number => L.graph.weights[edgeBetween(L, u, m)] + L.graph.weights[edgeBetween(L, m, z)];
          expect(way(long.middle[q])).toBe(Math.min(way(a), way(b)));
          const back = [0, 1, 2, 3, 4, 5].filter((c) => long.to[6 * z + c] === u);
          expect(back).toEqual([(d + 3) % 6]);
          expect([long.weight[6 * z + back[0]], long.middle[6 * z + back[0]]]).toEqual([long.weight[q], long.middle[q]]);
        }
      }
      expect(counts[1]).toBeGreaterThan(5_000);
      expect(seen.closed).toBeGreaterThan(200);
      if (half === 300) expect(seen.deck).toBeGreaterThan(0);
      expect(long.minCostPerCm).toBe(least);
      expect(leastPerCm(L)).toBe(Math.min(L.minCostPerCm, least));
    }
  });

  it('of two middle nodes as cheap the one in the lower of its three upward directions is taken, both ways', () => {
    const L = latticeOf(smallSite(2, { frameAreaHa: 100, tables: REGULAR }));
    const u = nearest(L, 0, 0);
    for (const d of [0, 1, 2]) {
      const [a, z] = [L.adjacency[6 * u + d], L.long?.to[6 * u + d] ?? -1];
      expect(L.long?.middle[6 * u + d]).toBe(a);
      expect(L.long?.middle[6 * z + d + 3]).toBe(a);
    }
  });

  it('a factor on the short steps holds for a long one: the mean of the two it is written as, closed when a node beside it is', () => {
    const L = latticeOf(smallSite(4, { frameAreaHa: 100, tables: EVEN }));
    const u = nearest(L, 10_000, 10_000);
    for (const d of [0, 1, 2, 3, 4, 5]) {
      const [a, b, z] = [L.adjacency[6 * u + d], L.adjacency[6 * u + ((d + 1) % 6)], L.long?.to[6 * u + d] ?? -1];
      const m = L.long?.middle[6 * u + d] ?? -1;
      const w = L.long?.weight[6 * u + d] ?? NaN;
      const cost = (f: (p: number, q: number) => number): number => stepCost(L, (_e, p, q) => f(p, q), u, 6 + d);
      expect(cost(() => 1)).toBe(w);
      // Either node beside it closed, the one it is written through or the other.
      for (const shut of [a, b]) expect(cost((p, q) => (p === shut || q === shut ? Infinity : 1))).toBe(Infinity);
      // Its factor is that of the two steps it is written as: 3 into the middle node, 1 from there; the other way round counts nothing.
      expect(cost((_p, q) => (q === m ? 3 : 1))).toBeCloseTo(2 * w, 6);
      expect(cost((p, q) => (p !== m && q !== m ? 9 : 1))).toBeCloseTo(w, 6);
      expect(z).not.toBe(-1);
    }
    const by = (u: number, v: number): number => (L.points[u].y > 5_000 && L.points[v].y > 5_000 ? 0.7 : 1) * (L.points[v].x > 0 ? 1.5 : 1);
    const shut = new Set(L.points.map((_, i) => i).filter((i) => Math.hypot(L.points[i].x - 12_000, L.points[i].y + 4_000) < 7_000));
    const factor: StepFactor = (_e, u, v) => (shut.has(u) || shut.has(v) ? Infinity : by(u, v));
    const test = (u: number, v: number): number => factor(0, u, v);
    const cost = (c: ReturnType<typeof leastCourse>, l: Lattice): number => (c === null ? NaN : searched(l, c.nodes, c.middles));
    const l = priced(L, test);
    for (const [x, y, x1, y1] of [[-30_000, -20_000, 40_000, 5_000], [35_000, 30_000, -10_000, -40_000], [0, 40_000, 30_000, -35_000]]) {
      const [from, to] = [nearest(L, x, y), nearest(L, x1, y1)];
      const least = astar(twelve(L, test), from, [to]);
      const found = leastCourse(L, [from], [to], () => 0, factor);
      expect(least.ok ? least.value.cost : NaN).toBeCloseTo(found?.cost ?? NaN, 3);
      expect(cost(found, l)).toBeCloseTo(found?.cost ?? NaN, 3);
      expect(found?.nodes.some((v) => shut.has(v))).toBe(false);
    }
  });
});

describe('a course at 30 degrees to an axis is straight (C-0604)', () => {
  // Due north is midway between two of the lattice's directions; 30 and 90 degrees from it lie the others.
  for (const [name, tables, within] of [
    ['without jitter', REGULAR, 100],
    ["on the fixture's lattice, whose nodes are moved by up to 5 m", EVEN, 1_000],
  ] as const) {
    it(`${name}: within ${String(within / 100)} m of its line over 1 km, by the least-cost search and by the one with a price on its turns`, () => {
      const L = latticeOf(smallSite(3, { tables }));
      for (const degrees of [30, 90, 150]) {
        const [dx, dy] = [Math.cos((degrees * Math.PI) / 180) * 52_000, Math.sin((degrees * Math.PI) / 180) * 52_000];
        const [from, to] = [nearest(L, -dx, -dy), nearest(L, dx, dy)];
        expect(Math.hypot(L.points[to].x - L.points[from].x, L.points[to].y - L.points[from].y)).toBeGreaterThan(100_000);
        const least = leastCourse(L, [from], [to], () => 0);
        const priced_ = turnCourse(L, { weight: (e) => L.graph.weights[e], from, fromDir: -1, to, toDir: -1, price: 15_000, limit: Infinity });
        for (const { nodes, middles } of [least ?? { nodes: [], middles: [] }, { nodes: priced_.nodes ?? [], middles: priced_.middles }]) {
          expect(nodes.length).toBeGreaterThan(40);
          expect(offLine(L, nodes, middles)).toBeLessThan(within);
        }
        // Over the six directions alone it is a staircase or two long legs.
        const six = leastCourse({ ...L, long: undefined }, [from], [to], () => 0);
        expect(offLine(L, six?.nodes ?? [], [])).toBeGreaterThan(within);
      }
    });
  }

  it('the deck rule\'s re-solve keeps the six directions: no middle node in its course', () => {
    // The first of the small sites, two looked at, whose first road has more than five of them.
    const s = s3Slice(smallSite(2));
    const L = unlaid(s);
    const pick = s.picks[0] as GatePick;
    const off = resolveOffDecks(L, pick, new Uint8Array(L.points.length));
    expect(off.routes[0].middles).toEqual([]);
    expect(s.solvedRoutes[0].middles.length).toBeGreaterThan(5);
  });
});

/** Every pair of a slice's committed roads that cross where they have no node in common. */
function crossings(s: S3Slice): string[] {
  const P0 = s.lattice.points;
  const sides = new Map<string, [number, number]>();
  for (const { nodes } of s.routes) nodes.slice(1).forEach((v, i) => sides.set([nodes[i], v].sort((a, b) => a - b).join(), [nodes[i], v]));
  const cells = new Map<string, [number, number][]>();
  const cell = (v: number): [number, number] => [Math.floor(P0[v].x / 6_000), Math.floor(P0[v].y / 6_000)];
  for (const e of sides.values()) cells.set(cell(e[0]).join(), [...(cells.get(cell(e[0]).join()) ?? []), e]);
  const side = (a: number, b: number, c: number): number => Math.sign((P0[b].x - P0[a].x) * (P0[c].y - P0[a].y) - (P0[b].y - P0[a].y) * (P0[c].x - P0[a].x));
  const out: string[] = [];
  for (const [a, b] of sides.values()) {
    const [i, j] = cell(a);
    for (const di of [-1, 0, 1]) {
      for (const dj of [-1, 0, 1]) {
        for (const [c, d] of cells.get(`${String(i + di)},${String(j + dj)}`) ?? []) {
          if (new Set([a, b, c, d]).size === 4 && side(a, b, c) * side(a, b, d) <= 0 && side(c, d, a) * side(c, d, b) <= 0) out.push(`${String(a)}-${String(b)} ${String(c)}-${String(d)}`);
        }
      }
    }
  }
  return out;
}

/** The share of the length of roads whose direction, read over 110 m, lies within 7.5 degrees of one of the lattice's axes: [near, all]. */
function alongAxes(points: readonly XY[]): [number, number] {
  const s = [0];
  points.slice(1).forEach((p, i) => s.push(s[i] + Math.hypot(p.x - points[i].x, p.y - points[i].y)));
  const at = (t: number): XY => {
    let k = 1;
    while (k + 1 < points.length && s[k] < t) k += 1;
    const f = (t - s[k - 1]) / (s[k] - s[k - 1]);
    return { x: points[k - 1].x + f * (points[k].x - points[k - 1].x), y: points[k - 1].y + f * (points[k].y - points[k - 1].y) };
  };
  let [near, all] = [0, 0];
  for (let t = 0; t + 11_000 <= s[s.length - 1]; t += 1_000) {
    const [a, b] = [at(t), at(t + 11_000)];
    const degrees = (((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI) % 60 + 60) % 60;
    all += 1;
    if (Math.min(degrees, 60 - degrees) <= 7.5) near += 1;
  }
  return [near, all];
}

/** What holds of the lattice a slice hands on and of the courses on it. */
function sound(s: S3Slice): void {
  const L = s.lattice;
  // One lattice in every field, never the selection of the one before the move.
  expect(s.field.lattice).toBe(L);
  // Where a river bounds the town (bank.ts) its stage 1 has its own view of that lattice: the same points, the river shut.
  if (s.bank === null) expect(s.levelSet.field).toBe(s.field);
  const own = s.levelSet.field.lattice;
  expect([own.points, own.length]).toEqual([L.points, L.length]);
  expect(own.points).toBe(L.points);
  expect(s.pickSet.field.lattice).toBe(own);
  s.picks.forEach((p) => expect(p.at).toEqual(L.points[p.node]));
  let least = Infinity;
  let [longLeast, folded, wrong] = [Infinity, 0, 0];
  const dist = (u: number, v: number): number => Math.sqrt((L.points[v].x - L.points[u].x) * (L.points[v].x - L.points[u].x) + (L.points[v].y - L.points[u].y) * (L.points[v].y - L.points[u].y));
  for (let u = 0; u < L.points.length; u += 1) {
    expect([L.graph.xy?.[2 * u], L.graph.xy?.[2 * u + 1]]).toEqual([L.points[u].x, L.points[u].y]);
    for (let d = 0; d < 6; d += 1) {
      const [v, w] = [L.adjacency[6 * u + d], L.adjacency[6 * u + ((d + 1) % 6)]];
      if (v === -1) continue;
      const e = L.slot[6 * u + d];
      if (L.length[e] !== dist(u, v)) wrong += 1;
      least = Math.min(least, L.graph.weights[e] / L.length[e]);
      const z = L.long?.to[6 * u + d] ?? -1;
      if (z !== -1) longLeast = Math.min(longLeast, (L.long?.weight[6 * u + d] ?? 0) / dist(u, z));
      const [a, b, c] = [L.points[u], L.points[v], L.points[w]];
      if (w !== -1 && (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 1_000_000) folded += 1;
    }
  }
  expect([wrong, folded]).toEqual([0, 0]);
  expect(L.minCostPerCm).toBeLessThanOrEqual(least);
  expect(L.long?.minCostPerCm).toBeLessThanOrEqual(longLeast);
  for (const r of s.routes) for (let k = 1; k < r.nodes.length; k += 1) expect(edgeBetween(L, r.nodes[k - 1], r.nodes[k])).not.toBe(-1);
  expect(crossings(s)).toEqual([]);
}

describe('the lattice the roads lie on (C-0604)', () => {
  it('a middle node is laid on the middle of its long step, but where another course passes it otherwise or ends at it, beside the edge, at the map\'s rim, and where a triangle would get too small', { timeout: 120_000 }, () => {
    const seen = { moved: 0, shared: 0, edge: 0, rim: 0 };
    // At flat CITY 5 two roads pass a middle node by other steps.
    for (const s of [s3Slice(smallSite(1)), s3Slice(smallSite(12)), s3Slice(flatFixture(3)), s3Slice(flatFixture(4, { rings: { walls: 2, growth: 3 } })), s3Slice(flatFixture(5))]) {
      const before = unlaid(s);
      const [L, sel] = [s.lattice, s.levelSet.selected];
      const crossed = (v: number): boolean => [0, 1, 2, 3, 4, 5].some((d) => L.adjacency[6 * v + d] !== -1 && sel[L.adjacency[6 * v + d]] !== sel[v]);
      const ways = new Map<number, Set<string>>();
      for (const { nodes } of s.routes) nodes.forEach((v, i) => ways.set(v, (ways.get(v) ?? new Set()).add([nodes[i - 1] ?? -1, nodes[i + 1] ?? -1].sort((a, b) => a - b).join())));
      const may = new Map<number, [number, number]>();
      for (const { nodes, middles } of s.routes) {
        for (const v of middles) {
          const i = nodes.indexOf(v);
          expect(before.long?.middle.subarray(6 * nodes[i - 1], 6 * nodes[i - 1] + 6)).toContain(v);
          if ((ways.get(v)?.size ?? 0) > 1) seen.shared += 1;
          else if (crossed(v) || [0, 1, 2, 3, 4, 5].some((d) => crossed(L.adjacency[6 * v + d]))) seen.edge += 1;
          else if ([0, 1, 2, 3, 4, 5].some((d) => L.adjacency[6 * v + d] === -1)) seen.rim += 1;
          else may.set(v, [nodes[i - 1], nodes[i + 1]]);
        }
      }
      let stay = 0;
      L.points.forEach((p, v) => {
        const [was, ends] = [before.points[v], may.get(v)];
        if (ends === undefined) return expect(p).toEqual(was);
        const [a, b] = ends.map((u) => L.points[u]);
        if (Math.hypot(p.x - (a.x + b.x) / 2, p.y - (a.y + b.y) / 2) < 0.8) seen.moved += 1;
        else {
          stay += 1;
          expect(p).toEqual(was);
        }
      });
      // Only a triangle keeps one that may move: a few in a hundred at most.
      expect(stay).toBeLessThanOrEqual(0.03 * may.size);
      // The line was read before: the slice's own is the level set of the lattice the routes were solved on.
      const set = levelSet(solvedField(s), s.threshold.t, { keepClear: [s.plaza.ring], round: { reachCm: 15_000, first: true }, pins: s.gates.map((g) => g.at) });
      expect([set.selected, set.contour, set.outline]).toEqual([s.levelSet.selected, s.levelSet.contour, s.levelSet.outline]);
      sound(s);
    }
    expect(seen.moved).toBeGreaterThan(500);
    expect(seen.shared).toBeGreaterThan(0);
    expect(seen.edge).toBeGreaterThan(3);
    expect(seen.rim).toBeGreaterThan(0);
  });

  it('a triangle that would fold or fall under 50 square metres keeps the node, one that would not lets it move', () => {
    const L0 = latticeOf(smallSite(2, { frameAreaHa: 100, tables: REGULAR }));
    const u = nearest(L0, 0, 0);
    const [v, z] = [L0.long?.middle[6 * u] ?? -1, L0.long?.to[6 * u] ?? -1];
    const route = { ordinal: 0, nodes: [L0.adjacency[6 * u + 3], u, v, z, L0.adjacency[6 * z]], middles: [v] };
    const none = new Uint8Array(L0.points.length);
    const mid = { x: (L0.points[u].x + L0.points[z].x) / 2, y: (L0.points[u].y + L0.points[z].y) / 2 };
    // The neighbour across the step drawn to `gap` cm from its line: the triangle of the two ends' side and it is 43.3 m × gap ÷ 4.
    const across = [0, 1, 2, 3, 4, 5].map((d) => L0.adjacency[6 * v + d]).find((w) => w !== u && w !== z && [0, 1, 2, 3, 4, 5].some((d) => L0.adjacency[6 * w + d] === u) && [0, 1, 2, 3, 4, 5].some((d) => L0.adjacency[6 * w + d] === z)) ?? -1;
    const [dx, dy] = [L0.points[across].x - mid.x, L0.points[across].y - mid.y];
    const at = (gap: number): Lattice => ({ ...L0, points: L0.points.map((p, i) => (i === across ? P(Math.round(mid.x + (dx * gap) / Math.hypot(dx, dy)), Math.round(mid.y + (dy * gap) / Math.hypot(dx, dy))) : p)) });
    for (const [gap, moves] of [[1_250, true], [500, true], [440, false], [-200, false]] as const) {
      const L = at(gap);
      const laid = straighten(L, [route], none);
      if (moves) expect(Math.hypot(laid.points[v].x - mid.x, laid.points[v].y - mid.y)).toBeLessThan(1);
      else expect(laid).toBe(L);
    }
    // The lattice given is not written, and the bound falls to what the shorter edges cost.
    const laid = straighten(L0, [route], none);
    expect(L0.points[v]).not.toEqual(laid.points[v]);
    expect(laid.minCostPerCm).toBeLessThanOrEqual(L0.minCostPerCm);
    expect(laid.length[edgeBetween(laid, u, v)]).toBeCloseTo(Math.hypot(L0.points[z].x - L0.points[u].x, L0.points[z].y - L0.points[u].y) / 2, 0);
    // Another course that passes the node by other steps, or ends there, keeps it.
    const other = (nodes: number[]): Lattice => straighten(L0, [route, { ordinal: 1, nodes, middles: [] }], none);
    expect(other([across, v, L0.adjacency[6 * v + 1]])).toBe(L0);
    expect(other([across, v])).toBe(L0);
    expect(other([z, v, u])).not.toBe(L0);
  });

  it('a middle node stays where an open edge would then meet water off a deck, or a reservation (Q349); a closed one does not hold it, nor a deck\'s own', () => {
    const L0 = latticeOf(smallSite(2, { frameAreaHa: 100, tables: REGULAR }));
    const u = nearest(L0, 0, 0);
    const [v, z] = [L0.long?.middle[6 * u] ?? -1, L0.long?.to[6 * u] ?? -1];
    const route = { ordinal: 0, nodes: [L0.adjacency[6 * u + 3], u, v, z, L0.adjacency[6 * z]], middles: [v] };
    const none = new Uint8Array(L0.points.length);
    const mid = { x: (L0.points[u].x + L0.points[z].x) / 2, y: (L0.points[u].y + L0.points[z].y) / 2 };
    const moved = (l: Lattice): boolean => l !== straighten(l, [route], none);
    expect(moved(L0)).toBe(true);
    // A metre of water on the way from the middle's new place, five metres from it, to the neighbour across the old one from z; off every edge as it was.
    const behind = L0.adjacency[6 * v + ([0, 1, 2, 3, 4, 5].find((d) => L0.adjacency[6 * v + d] === z) ?? 0) + 3 - ([3, 4, 5].some((d) => L0.adjacency[6 * v + d] === z) ? 6 : 0)];
    const [dx, dy] = [L0.points[behind].x - mid.x, L0.points[behind].y - mid.y];
    const f = 500 / Math.hypot(dx, dy);
    const corner = P(Math.round(mid.x + dx * f), Math.round(mid.y + dy * f));
    const spot = [P(corner.x - 50, corner.y - 50), P(corner.x + 50, corner.y - 50), P(corner.x + 50, corner.y + 50), P(corner.x - 50, corner.y + 50)];
    const open = (l: Lattice, at: (i: number) => XY): number => [0, 1, 2, 3, 4, 5].filter((d) => edgeCost(l.costs, at(v), at(L0.adjacency[6 * v + d]), 0, 0, l.spacingCm) < Infinity).length;
    const wet: Lattice = { ...L0, costs: { ...L0.costs, water: { faces: [spot], decks: [] } } };
    const kept: Lattice = { ...L0, costs: { ...L0.costs, reservations: [{ id: 'plaza:0', ring: spot, attach: [] }] } };
    for (const l of [wet, kept]) {
      expect([open(l, (i) => L0.points[i]), open(l, (i) => (i === v ? mid : L0.points[i]))]).toEqual([6, 5]);
      expect(straighten(l, [route], none)).toBe(l);
    }
    // The edge closed by its weight, both ways: it may lie where it will.
    const weights = L0.graph.weights.slice();
    for (const e of [edgeBetween(L0, v, behind), edgeBetween(L0, behind, v)]) weights[e] = Infinity;
    for (const l of [wet, kept]) expect(moved({ ...l, graph: { ...l.graph, weights } })).toBe(true);
    // A deck along it: the edge would be the deck's.
    const over: Lattice = { ...wet, costs: { ...wet.costs, water: { faces: [spot], decks: [{ id: 'bridge:0', a: P(Math.round(mid.x), Math.round(mid.y)), b: L0.points[behind] }] } } };
    expect(moved(over)).toBe(true);
    // The neighbour is read where it lies by then: laid onto its own road's line before, its edge meets water that it did not.
    const at = [0, 1, 2, 3, 4, 5].flatMap((d) => L0.points.flatMap((_, a) => (L0.long?.middle[6 * a + d] === behind ? [[a, L0.long.to[6 * a + d]]] : []))).find(([a, b]) => ![u, v, z].includes(a) && ![u, v, z].includes(b)) ?? [-1, -1];
    const first = { ordinal: 0, nodes: [at[0], behind, at[1]], middles: [behind] };
    const second = { ...route, ordinal: 1 };
    const there = { x: (L0.points[at[0]].x + L0.points[at[1]].x) / 2, y: (L0.points[at[0]].y + L0.points[at[1]].y) / 2 };
    const laid = (l: Lattice): boolean => Math.hypot(l.points[behind].x - there.x, l.points[behind].y - there.y) < 1;
    expect(laid(straighten(L0, [first, second], none))).toBe(true);
    const place = (i: number): XY => (i === v ? mid : i === behind ? there : L0.points[i]);
    const nine = P(Math.round(mid.x + 0.6 * (there.x - mid.x)), Math.round(mid.y + 0.6 * (there.y - mid.y)));
    const by: Lattice = { ...L0, costs: { ...L0.costs, water: { faces: [[P(nine.x - 50, nine.y - 50), P(nine.x + 50, nine.y - 50), P(nine.x + 50, nine.y + 50), P(nine.x - 50, nine.y + 50)]], decks: [] } } };
    expect(open(by, (i) => (i === v ? mid : L0.points[i]))).toBe(6);
    expect(open(by, place)).toBe(5);
    const both = straighten(by, [first, second], none);
    expect(laid(both)).toBe(true);
    expect(both.points[v]).toBe(L0.points[v]);
  });

  it('no open edge of a slice\'s lattice meets water off a deck, or the plaza: river CITY 11, 18, 25 and 59, relief-60 CITY 9, 11, 15, 34, 64 and 88, small river towns', { timeout: 600_000 }, () => {
    // Red before the rule in river 11, 25 and 59, relief-60 11, 15, 34 and 64 and the test size's 2 and 72, an edge or two each.
    const size = (areaHa: number, walledHa: number): typeof RIVER_BLUEPRINT => ({ ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, areaHa }, walledHa });
    for (const [bp, seeds] of [[RIVER_BLUEPRINT, [11, 18, 25, 59]], [RELIEF_60, [9, 11, 15, 34, 64, 88]], [size(400, 30), [2, 72, 130]], [size(30, 6), [631]]] as const) {
      for (const seed of seeds) {
        const { lattice: L, routes } = derived(bp, seed, { site: unbounded }).slice as S3Slice;
        expect(routes.some((r) => r.middles.length > 0)).toBe(true);
        for (const v of new Set(routes.flatMap((r) => r.middles))) {
          for (let e = L.graph.offsets[v]; e < L.graph.offsets[v + 1]; e += 1) {
            if (L.graph.weights[e] < Infinity) expect(edgeCost(L.costs, L.points[v], L.points[L.graph.targets[e]], 0, 0, L.spacingCm), `${String(seed)}: ${String(v)}`).toBeLessThan(Infinity);
          }
        }
      }
    }
  });

  it('flat CITY 1 to 20: the slice\'s lattice sound, no two roads across one another but at a node, the axes no longer seen', { timeout: 300_000 }, () => {
    const [country, streets] = [[0, 0], [0, 0]];
    for (let seed = 1; seed <= 20; seed += 1) {
      const s = s3Slice(flatFixture(seed));
      sound(s);
      s.gates.forEach((g) => {
        const nodes = s.routes.find((r) => r.ordinal === g.ordinal)?.nodes ?? [];
        for (const [sum, part] of [[streets, nodes.slice(0, g.routeIndex + 1)], [country, nodes.slice(g.routeIndex + 1)]] as const) {
          const [near, all] = alongAxes(part.map((v) => s.lattice.points[v]));
          sum[0] += near;
          sum[1] += all;
        }
      });
    }
    expect(country[0] / country[1]).toBeLessThanOrEqual(0.36);
    expect(streets[0] / streets[1]).toBeLessThanOrEqual(0.36);
  });

  it('river CITY 1 to 20: the same lattice and no road across another', { timeout: 900_000 }, () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const { bugs, slice } = derived(RIVER_BLUEPRINT, seed);
      expect(bugs).toEqual([]);
      sound(slice as S3Slice);
    }
  });
});
