// A gate beside a shore (§4.2 S3 (7), (9); C-0601; hardening round S7). The insertion lays a wall vertex that stands within
// the attraction distance (26 cm) of the shore on the shore itself (§3.6 step 2), so the trace refused a slice whose gate
// stood there (relief-60 `coarse` seed 239: `trace: gate gate:2 is not on the committed trace at its point`, 24.7 cm). The
// slice now moves such a gate along its own route edge to the nearest point farther than 27 cm from every shore, the
// outline's vertex, the gate site and the destination with it; where no point of the edge holds, the route is solved again
// with the edge shut. The sites are laid by hand: a thin pond in the triangle beside a gate's edge, meeting no edge of the
// lattice, so the routes, T, the selection and the other gates are the dry site's own.
import type { LatticePoint } from '@plat/kernel';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { buildLattice, commitOuterRing, commitS3Slice, insideRing, levelSet, ringIsSimple, s3Slice, siteCosts, type Gate, type Lattice, type S3Slice, type Site, type SliceOptions } from '../../src/index.js';
import { clearPoint } from '../../src/siting/gates.js';
import { crossingPoint } from '../../src/siting/levelset.js';
import { handBuildWater, kernelFor, ringDist, verticesWith } from '../enceinte/support.js';
import { digestOf, EVEN, P, smallSite as onLand, tablesWith, vertexIndex } from './support.js';

/** §3.6's attraction distance (26 cm) and the lattice's centimetre: a gate stands farther than this from a shore. */
const CLEAR_CM = 27;

type Ring = LatticePoint[];

/** The point `along` cm from the gate towards the edge's outside node and `left` cm to the left of that way. */
function beside(s: S3Slice, g: Gate, along: number, left: number): LatticePoint {
  const [u, v] = g.edge.map((i) => s.lattice.points[i]);
  const l = Math.hypot(v.x - u.x, v.y - u.y);
  const ex = (v.x - u.x) / l;
  const ey = (v.y - u.y) / l;
  return P(Math.round(g.at.x + along * ex - left * ey), Math.round(g.at.y + along * ey + left * ex));
}

/** A thin pond beside the gate's edge: its near shore `off` cm from the edge between `from` and `to`, its tip half as far off as it is long. */
function pondBeside(s: S3Slice, g: Gate, from: number, to: number, off: number): Ring {
  const tip = Math.sign(off) * (Math.abs(off) + (to - from) * 0.4);
  const ring = [beside(s, g, from, off), beside(s, g, to, off), beside(s, g, (from + to) / 2, tip)];
  return off > 0 ? ring : ring.reverse();
}

/** The pond along the whole of the gate's edge: every point between the edge's nodes stands within 27 cm of it. */
function pondAlong(s: S3Slice, g: Gate, off: number): Ring {
  const [u, v] = g.edge.map((i) => s.lattice.points[i]);
  return pondBeside(s, g, 17 - Math.hypot(g.at.x - u.x, g.at.y - u.y), Math.hypot(g.at.x - v.x, g.at.y - v.y) - 17, off);
}

/** The small sites of this file are level ground with no land on it: a pond beside a gate then moves no road. */
const smallSite = (seed: number, opts: Parameters<typeof onLand>[1] = {}): Site => onLand(seed, { tables: EVEN, ...opts });
const gateOf = (s: S3Slice, ordinal: number): Gate => s.gates.find((g) => g.ordinal === ordinal) as Gate;
const wet = (seed: number, faces: Ring[]): Site => smallSite(seed, { water: { faces, decks: [] } });
const isClear = (p: LatticePoint, faces: readonly Ring[]): boolean => faces.every((f) => ringDist(p, f) > CLEAR_CM && !insideRing(f, p, true));

/** The outline with the vertex at `from` standing at `to`. */
const swapped = (outline: readonly LatticePoint[], from: LatticePoint, to: LatticePoint): LatticePoint[] => outline.map((q) => (q.x === from.x && q.y === from.y ? to : q));

/** Do the dry site's nodes beside the contour stay on their sides of `outline`, the ring simple? */
function outlineHolds(s: S3Slice, outline: readonly LatticePoint[]): boolean {
  if (!ringIsSimple(outline)) return false;
  return s.levelSet.contourEdges.every(([u, v]) => insideRing(outline, s.lattice.points[u]) && !insideRing(outline, s.lattice.points[v], true));
}

/** The nearest holding points of the dry gate's edge, by a walk of this test's own, centimetre by centimetre both ways. */
function nearest(dry: S3Slice, g: Gate, faces: readonly Ring[], holds: (p: LatticePoint) => boolean = () => true): { cm: number; at: LatticePoint[] } {
  const [inward, outward] = g.edge.map((i) => Math.hypot(g.at.x - dry.lattice.points[i].x, g.at.y - dry.lattice.points[i].y));
  for (let cm = 1; cm < Math.max(inward, outward); cm += 1) {
    const at = [...(cm < inward ? [beside(dry, g, -cm, 0)] : []), ...(cm < outward ? [beside(dry, g, cm, 0)] : [])].filter((p) => isClear(p, faces) && holds(p));
    if (at.length > 0) return { cm, at };
  }
  return { cm: -1, at: [] };
}

/** The slice's gates at one point each in the gates, the gate sites, the destinations and the outline, every one clear. */
function expectOnePointEach(s: S3Slice, faces: readonly Ring[]): void {
  for (const [i, g] of s.gates.entries()) {
    expect(isClear(g.at, faces), `gate ${String(g.ordinal)}`).toBe(true);
    expect(vertexIndex(s.levelSet.outline, g.at)).toBeGreaterThanOrEqual(0);
    expect(s.gateSites[i]).toMatchObject({ ordinal: g.ordinal, at: g.at });
    expect(s.destinations.find((d) => d.id === `gate:${String(g.ordinal)}`)?.at).toEqual(g.at);
  }
  expect(s.gateSites.length).toBe(s.gates.length);
}

/** Commits the slice on its hand-built ponds and expects each gate's vertex at its point. */
function expectCommits(s: S3Slice, faces: readonly Ring[]): void {
  const { plat, k } = kernelFor(s.site);
  expect(commitOuterRing(s.site, k).ok).toBe(true);
  const sets = faces.map((f, i) => handBuildWater(k, f, `pond:${String(i + 1)}`));
  const r = commitS3Slice(s, k, { outerRing: 'present', water: { bodies: sets.flatMap((w) => w.bodies), bridges: [] } });
  expect(r.ok ? 'committed' : `${r.code} ${r.detail}`).toBe('committed');
  for (const g of s.gates) expect(verticesWith(plat, 'gate', `gate:${String(g.ordinal)}`)).toEqual([g.at]);
}

/** The slice with one gate moved is the dry slice but for that gate's point. */
function expectOnlyMoved(dry: S3Slice, s: S3Slice, g: Gate): void {
  const to = gateOf(s, g.ordinal).at;
  expect(s.routes).toEqual(dry.routes);
  expect(s.field.T).toEqual(dry.field.T);
  expect(s.levelSet.selected).toEqual(dry.levelSet.selected);
  expect(s.levelSet.contour).toEqual(dry.levelSet.contour);
  expect(s.report).toEqual(dry.report);
  expect(s.gates).toEqual(dry.gates.map((q) => (q.ordinal === g.ordinal ? { ...q, at: to } : q)));
  expect(s.levelSet.outline).toEqual(swapped(dry.levelSet.outline, g.at, to));
}

describe('a gate within 27 cm of a shore moves along its own edge (§4.2 S3 (7), (9); C-0601)', () => {
  // Each gate of the small site at seed 16 (a pond meets no other gate and closes no step its road takes), a pond's corner 20 – 24 cm
  // beside it, its shore leaving the road on the side named: the nearest clear point lies that way. Before the round the trace refused all three (two with seed 239's own
  // message, one with F-WALL's).
  for (const [ordinal, side] of [
    [0, 1],
    [1, 1],
    [2, 1],
    [1, -1],
  ] as const) {
    it(`gate ${String(ordinal)}, the pond's shore leaving the road ${side === 1 ? 'outwards' : 'inwards'}: the nearest clear point, one point in every record, committed there`, { timeout: 120_000 }, () => {
      const dry = s3Slice(smallSite(16));
      const g = gateOf(dry, ordinal);
      const pond = [beside(dry, g, side * -500, 20), beside(dry, g, side * 300, 24), beside(dry, g, side * 500, 800), beside(dry, g, side * -400, 700)];
      if (side === -1) pond.reverse();
      expect(ringDist(g.at, pond)).toBeLessThan(24);
      const s = s3Slice(wet(16, [pond]));
      expectCommits(s, [pond]);
      const want = nearest(dry, g, [pond]);
      expect(want.at.length).toBe(1);
      expect(gateOf(s, ordinal).at).toEqual(want.at[0]);
      const [u] = g.edge.map((i) => dry.lattice.points[i]);
      expect(Math.sign(Math.hypot(want.at[0].x - u.x, want.at[0].y - u.y) - Math.hypot(g.at.x - u.x, g.at.y - u.y))).toBe(side);
      expectOnlyMoved(dry, s, g);
      expectOnePointEach(s, [pond]);
    });
  }

  it('every gate of the site beside a pond of its own: each moves, and the outline holds them all', { timeout: 120_000 }, () => {
    const dry = s3Slice(smallSite(100));
    const ponds = dry.gates.map((g) => pondBeside(dry, g, -500, 300, 20));
    const s = s3Slice(wet(100, ponds));
    expect(s.gates.map((g) => g.at)).toEqual(dry.gates.map((g) => nearest(dry, g, ponds).at[0]));
    expect(s.levelSet.outline).toEqual(dry.gates.reduce((o, g) => swapped(o, g.at, gateOf(s, g.ordinal).at), dry.levelSet.outline));
    expectOnePointEach(s, ponds);
    expectCommits(s, ponds);
  });

  it('a gate 26.x cm from the shore moves; one a centimetre past 27 cm stands', () => {
    const dry = s3Slice(smallSite(100));
    const g = gateOf(dry, 0);
    const at = (off: number): { d: number; s: S3Slice } => {
      const pond = pondBeside(dry, g, -300, 200, off);
      return { d: ringDist(g.at, pond), s: s3Slice(wet(100, [pond])) };
    };
    const near = at(26);
    expect(near.d).toBeGreaterThan(25);
    expect(near.d).toBeLessThanOrEqual(CLEAR_CM);
    expect(gateOf(near.s, 0).at).not.toEqual(g.at);
    const far = at(29);
    expect(far.d).toBeGreaterThan(CLEAR_CM);
    expect(far.d).toBeLessThan(30);
    expect(far.s.gates).toEqual(dry.gates);
    expect(far.s.levelSet.outline).toEqual(dry.levelSet.outline);
  });

  it('a dry gate on a deck edge, 20 cm short of the bank, moves away from the water, never across it', () => {
    // picks.test.ts's dry deck-edge gate (small site 4, N 3), the river's west bank drawn in until it stands 20 cm past the gate.
    const x0 = 24_132;
    const band = [P(x0, -100_000), P(x0 + 4_000, -100_000), P(x0 + 4_000, 100_000), P(x0, 100_000)];
    const s = s3Slice(smallSite(4, { water: { faces: [band], decks: [{ id: 'bridge:0', a: P(x0, 5_000), b: P(x0 + 4_000, 5_000) }] } }), { requestedN: 3 });
    const g = gateOf(s, 1);
    expect(crossingPoint(s.lattice.points, g.edge[0], g.edge[1], s.levelSet.rounded)).toEqual(P(24_112, 4_445));
    expect(insideRing(band, s.lattice.points[g.edge[1]], true)).toBe(true);
    expect(g.at.x).toBe(x0 - 28);
    expectOnePointEach(s, [band]);
  });

  it('the same gate with a second shore along the dry part of its edge: never set in the water, its route solved again off the edge', () => {
    const x0 = 24_132;
    const band = [P(x0, -100_000), P(x0 + 4_000, -100_000), P(x0 + 4_000, 100_000), P(x0, 100_000)];
    const site = (faces: Ring[]): Site => smallSite(4, { water: { faces, decks: [{ id: 'bridge:0', a: P(x0, 5_000), b: P(x0 + 4_000, 5_000) }] } });
    const one = s3Slice(site([band]), { requestedN: 3 });
    const g = gateOf(one, 1);
    const u = one.lattice.points[g.edge[0]];
    const pond = pondBeside(one, g, 17 - Math.hypot(g.at.x - u.x, g.at.y - u.y), -4, 20);
    const s = s3Slice(site([band, pond]), { requestedN: 3 });
    expect(gateOf(s, 1).edge).not.toEqual(g.edge);
    expect(s.gates.length).toBe(3);
    expectOnePointEach(s, [band, pond]);
  });
});

describe('the step of a gate along its edge (gates.ts `clearPoint`; C-0601)', () => {
  // A regular lattice: the edge from u due east to v is 2 500 cm long, and every point of it a whole centimetre.
  const site = onLand(2, { frameAreaHa: 100, tables: tablesWith({ 'lattice/route/jitterM': 0 }, EVEN) });
  const L = buildLattice(site, siteCosts(site));
  const u = L.points.reduce((best, p, i) => (Math.hypot(p.x, p.y) < Math.hypot(L.points[best].x, L.points[best].y) ? i : best), 0);
  const v = L.adjacency[6 * u];
  const [a, b] = [L.points[u], L.points[v]];
  const beside = (pond: Ring): Lattice => ({ ...L, costs: { ...L.costs, water: { faces: [pond], decks: [] } } });
  const gate = (edge: [number, number], x: number): Gate => ({ ordinal: 0, at: P(x, a.y), edge, routeIndex: 0, bearingCdeg: 0 });
  const any = (): boolean => true;

  it('a gate 10 cm short of either node, the nearest clear point of its line past that node: the point given lies between the two, and none is given where none does', () => {
    expect([b.x - a.x, b.y]).toEqual([2_500, a.y]);
    for (const [node, inwards] of [[b, 1], [a, -1]] as const) {
      const x = node.x - inwards * 10;
      // A sliver 10 cm north of the road, from 60 cm on the edge's side of the gate to 5 cm past the gate, short of the node.
      const [from, to] = [x - inwards * 60, x + inwards * 5].sort((p, q) => p - q);
      const l = beside([P(from, a.y + 10), P(to, a.y + 10), P((from + to) / 2, a.y + 200)]);
      const clear = (at: number): boolean => ringDist(P(at, a.y), l.costs.water.faces[0]) > CLEAR_CM;
      const steps = Array.from({ length: 300 }, (_, s) => s + 1);
      const [past, back] = [steps.find((s) => clear(x + inwards * s)) ?? NaN, steps.find((s) => clear(x - inwards * s)) ?? NaN];
      expect(past).toBeGreaterThan(10);
      expect(past).toBeLessThan(back);
      for (const edge of [[u, v], [v, u]] as [number, number][]) expect(clearPoint(l, gate(edge, x), any)).toEqual(P(x - inwards * back, a.y));
      // The whole edge along the shore: no point of it holds, though the line past either node does.
      const whole = beside([P(a.x - 5, a.y + 10), P(b.x + 5, a.y + 10), P(a.x + 1_250, a.y + 900)]);
      expect(ringDist(P(b.x + 40, a.y), whole.costs.water.faces[0])).toBeGreaterThan(CLEAR_CM);
      expect(clearPoint(whole, gate([u, v], x), any)).toBeNull();
    }
  });

  it('a pond whose corner stands abeam of the gate: of two clear points equally far the one towards the inside node', () => {
    for (const off of [15, 18, 20]) {
      const x = a.x + 1_200;
      const l = beside([P(x, a.y + off), P(x + 700, a.y + 900), P(x - 700, a.y + 900)]);
      const s = Array.from({ length: 300 }, (_, k) => k + 1).find((k) => ringDist(P(x + k, a.y), l.costs.water.faces[0]) > CLEAR_CM) ?? NaN;
      expect(ringDist(P(x - s, a.y), l.costs.water.faces[0])).toBeGreaterThan(CLEAR_CM);
      expect(clearPoint(l, gate([u, v], x), any)).toEqual(P(x - s, a.y));
      expect(clearPoint(l, gate([v, u], x), any)).toEqual(P(x + s, a.y));
    }
  });
});

describe("the outline keeps every node on its side with the gate moved (levelset.ts `keepsSides`; C-0601)", () => {
  it('small site 3, gate 1: the nearest clear point would carry a node across the outline, so the gate takes the next that holds', { timeout: 120_000 }, () => {
    const dry = s3Slice(smallSite(3));
    const g = gateOf(dry, 1);
    const pond = pondBeside(dry, g, -300, 600, 20);
    const first = nearest(dry, g, [pond]);
    expect(first.at.length).toBe(1);
    expect(outlineHolds(dry, swapped(dry.levelSet.outline, g.at, first.at[0]))).toBe(false);
    const want = nearest(dry, g, [pond], (p) => outlineHolds(dry, swapped(dry.levelSet.outline, g.at, p)));
    expect(want.cm).toBeGreaterThan(first.cm);
    const s = s3Slice(wet(3, [pond]));
    expect(want.at).toContainEqual(gateOf(s, 1).at);
    expectOnlyMoved(dry, s, g);
    expectOnePointEach(s, [pond]);
    expectCommits(s, [pond]);
  });

  it('small site 3, gate 1: with clear points on that side alone, none holds and the route leaves by another edge', () => {
    const dry = s3Slice(smallSite(3));
    const g = gateOf(dry, 1);
    const pond = pondBeside(dry, g, -300, Math.floor(gapToOutside(dry, g)) - 17, 20);
    expect(nearest(dry, g, [pond]).at.length).toBe(1);
    expect(nearest(dry, g, [pond], (p) => outlineHolds(dry, swapped(dry.levelSet.outline, g.at, p))).at).toEqual([]);
    const s = s3Slice(wet(3, [pond]));
    expect(s.gates.length).toBe(dry.gates.length);
    expect(gateOf(s, 1).edge).not.toEqual(g.edge);
    expectOnePointEach(s, [pond]);
  });
});

/** The distance from the gate to its edge's outside node (cm). */
function gapToOutside(s: S3Slice, g: Gate): number {
  const v = s.lattice.points[g.edge[1]];
  return Math.hypot(g.at.x - v.x, g.at.y - v.y);
}

describe('an edge that hugs the shore from end to end is shut and the route solved again (C-0601)', () => {
  it('small site 16, gate 0: the gate stands on another edge, no gate is lost, T and the boundary keep the route as (5) solved it', { timeout: 120_000 }, () => {
    const dry = s3Slice(smallSite(16));
    const g = gateOf(dry, 0);
    const pond = pondAlong(dry, g, 20);
    expect(nearest(dry, g, [pond]).at).toEqual([]);
    const s = s3Slice(wet(16, [pond]));
    expect(s.gates.map((q) => q.ordinal)).toEqual(dry.gates.map((q) => q.ordinal));
    expect(s.report.unserved).toEqual([]);
    expect(s.report.gatesDropped).toBe(0);
    const h = gateOf(s, 0);
    expect(h.edge).not.toEqual(g.edge);
    const route = s.routes.find((r) => r.ordinal === 0)?.nodes ?? [];
    expect(route.some((n, i) => i > 0 && route[i - 1] === g.edge[0] && n === g.edge[1])).toBe(false);
    expect(s.gates.filter((q) => q.ordinal !== 0)).toEqual(dry.gates.filter((q) => q.ordinal !== 0));
    expect(s.field.T).toEqual(dry.field.T);
    expect(s.levelSet.selected).toEqual(dry.levelSet.selected);
    expect(s.report.work['route.nodes']).toBeGreaterThan(dry.report.work['route.nodes']);
    expectOnePointEach(s, [pond]);
    expectCommits(s, [pond]);
  });

  it('every edge shut for a route stays shut: hugging ponds laid beside each edge it turns to, up to the cap of three re-solves, then the route is unserved', () => {
    const dry = s3Slice(smallSite(16));
    const ponds: Ring[] = [];
    const edges = new Set<string>();
    let s = dry;
    for (let k = 0; k < 4; k += 1) {
      const g = gateOf(s, 0);
      edges.add(g.edge.join());
      // The side of the edge no other pond stands on.
      const sides = [20, -20].map((off) => pondAlong(s, g, off)).filter((p) => ponds.every((q) => !p.some((x) => insideRing(q, x, true)) && !q.some((x) => insideRing(p, x, true))));
      ponds.push(sides[0]);
      s = s3Slice(wet(16, ponds));
      if (k < 3) {
        expect(s.gates.length).toBe(dry.gates.length);
        expect(edges.has(gateOf(s, 0).edge.join())).toBe(false);
        expectOnePointEach(s, ponds);
      }
    }
    expect(s.report.unserved.map((r) => [r.ordinal, r.code])).toEqual([[0, 'unserved']]);
    expect(s.report.gatesDropped).toBe(1);
    expect(s.gates.map((q) => q.ordinal)).toEqual([1, 2]);
    expectOnePointEach(s, ponds);
  });
});

describe('every gate of a small site with a random pond beside a gate (C-0601)', () => {
  it('stands clear of the shore, strictly between the nodes of its own edge, at one point in every record', { timeout: 120_000 }, () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 2_000_000 }), fc.nat(20), fc.integer({ min: -900, max: 300 }), fc.integer({ min: 60, max: 900 }), fc.integer({ min: 1, max: 30 }), fc.boolean(), (seed, pick, from, length, off, left) => {
        // With the land's grain and quality on, as every town has them.
        const dry = s3Slice(onLand(seed));
        const g = dry.gates[pick % dry.gates.length];
        const pond = pondBeside(dry, g, from, from + length, left ? off : -off);
        const s = s3Slice(onLand(seed, { water: { faces: [pond], decks: [] } }));
        expect(s.gates.length + s.report.unserved.length + s.report.gateRungs.filter((r) => r.rung === 'drop').length).toBe(s.n);
        expectOnePointEach(s, [pond]);
        expect(outlineHolds(s, s.levelSet.outline)).toBe(true);
        for (const h of s.gates) {
          const [u, v] = h.edge.map((i) => s.lattice.points[i]);
          const l = Math.hypot(v.x - u.x, v.y - u.y);
          const t = ((h.at.x - u.x) * (v.x - u.x) + (h.at.y - u.y) * (v.y - u.y)) / l;
          expect(t).toBeGreaterThan(0);
          expect(t).toBeLessThan(l);
          expect(Math.abs((h.at.x - u.x) * (v.y - u.y) - (h.at.y - u.y) * (v.x - u.x)) / l).toBeLessThan(2);
          expect([s.levelSet.selected[h.edge[0]], s.levelSet.selected[h.edge[1]]]).toEqual([1, 0]);
        }
      }),
      { numRuns: 30 },
    );
  });
});

// ---- the slices with no gate beside a shore ---------------------------------------------------------------------------

const river = (x0: number, width: number, deckY: number): Site['water'] => ({
  faces: [[P(x0, -100_000), P(x0 + width, -100_000), P(x0 + width, 100_000), P(x0, 100_000)]],
  decks: [{ id: 'bridge:0', a: P(x0, deckY), b: P(x0 + width, deckY) }],
});
const SMALL = { frameAreaHa: 30, walledHa: 6 };

/** The folder's small-site slices, dry and on a river, with their digests: recorded by round S11, whose land and courses moved every one (C-0604). */
const RECORDED: readonly { name: string; site: () => Site; opts?: SliceOptions; digest: string }[] = [
  ...([[1, 'b2cd2ddc70d495bc'], [2, '78dfdef8920b9122'], [3, '97686d730e85bdc0'], [7, '6d6cd00cbdede741'], [11, 'b631cdad7bd24b9a'], [13, 'a651ffe8689fda76']] as const).map(([seed, digest]) => ({ name: `small site ${String(seed)}`, site: () => onLand(seed), digest })),
  { name: 'the capped site 4', site: () => onLand(4, { frameAreaHa: 100, walledHa: 220 }), opts: { requestedN: 3 }, digest: '0b28ded31dfdef20' },
  ...([[81, '60379ac109874ee3'], [136, 'f0f7327047a72a89'], [1229, '5a349590a8550041'], [1484, '101c99c36e4dc1ec'], [1902, 'e981a536badba6d8'], [2402, '9be2a93cc15f7f0a'], [2466, '7dc82fe27869d207'], [2643, 'e3632e56582c3810'], [3529, '31a1a4ebde776efd'], [3716, 'e029ace8ee9b5fd7'], [19818, 'f2aa4347ddf84dbc']] as const).map(([seed, digest]) => ({ name: `small flat frame ${String(seed)}`, site: () => onLand(seed, SMALL), digest })),
  { name: 'river site 3', site: () => onLand(3, { water: river(20_000, 2_000, 10_000) }), opts: { requestedN: 6 }, digest: 'a6eb73c62ed0a599' },
  { name: 'river site 4', site: () => onLand(4, { water: river(25_000, 4_000, 5_000) }), opts: { requestedN: 3 }, digest: '5dc5b9edadfae135' },
  { name: 'river site 21, deck at 0', site: () => onLand(21, { water: river(10_000, 4_000, 0) }), opts: { requestedN: 3 }, digest: '641b4f0c009f5ccb' },
  { name: 'river site 21, deck at 200 m', site: () => onLand(21, { water: river(10_000, 4_000, 20_000) }), opts: { requestedN: 3 }, digest: '371b3d1b5b5a7202' },
  { name: 'river site 25', site: () => onLand(25, { water: river(20_000, 4_000, 0) }), opts: { requestedN: 3 }, digest: 'a6d4d03056e902d5' },
];

describe('a slice with no gate beside a shore: every gate where the line crosses its edge, the slice as recorded, byte for byte (C-0601, C-0602)', () => {
  for (const { name, site, opts, digest } of RECORDED) {
    it(name, () => {
      const s = s3Slice(site(), opts);
      for (const g of s.gates) expect(g.at).toEqual(crossingPoint(s.lattice.points, g.edge[0], g.edge[1], s.levelSet.rounded));
      expect(digestOf(s)).toBe(digest);
    });
  }
});
