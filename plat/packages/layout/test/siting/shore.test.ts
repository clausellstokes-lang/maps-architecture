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
import { commitOuterRing, commitS3Slice, insideRing, levelSet, ringIsSimple, s3Slice, type Gate, type S3Slice, type Site, type SliceOptions } from '../../src/index.js';
import { handBuildWater, kernelFor, ringDist, verticesWith } from '../enceinte/support.js';
import { digestOf, P, smallSite, vertexIndex } from './support.js';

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
  const [u, v] = g.edge.map((i) => dry.lattice.points[i]);
  const l = Math.hypot(v.x - u.x, v.y - u.y);
  for (let cm = 1; cm < l / 2 - 1; cm += 1) {
    const at = [beside(dry, g, -cm, 0), beside(dry, g, cm, 0)].filter((p) => isClear(p, faces) && holds(p));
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
  // Each gate of the small site at seed 2, a pond's corner 20 – 24 cm beside it, its shore leaving the road on the side
  // named: the nearest clear point lies that way. Before the round the trace refused all three (two with seed 239's own
  // message, one with F-WALL's).
  for (const [ordinal, side] of [
    [0, 1],
    [1, 1],
    [2, 1],
    [0, -1],
  ] as const) {
    it(`gate ${String(ordinal)}, the pond's shore leaving the road ${side === 1 ? 'outwards' : 'inwards'}: the nearest clear point, one point in every record, committed there`, { timeout: 120_000 }, () => {
      const dry = s3Slice(smallSite(2));
      const g = gateOf(dry, ordinal);
      const pond = [beside(dry, g, side * -500, 20), beside(dry, g, side * 300, 24), beside(dry, g, side * 500, 800), beside(dry, g, side * -400, 700)];
      if (side === -1) pond.reverse();
      expect(ringDist(g.at, pond)).toBeLessThan(24);
      const s = s3Slice(wet(2, [pond]));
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
    const dry = s3Slice(smallSite(2));
    const ponds = dry.gates.map((g) => pondBeside(dry, g, -500, 300, 20));
    const s = s3Slice(wet(2, ponds));
    expect(s.gates.map((g) => g.at)).toEqual(dry.gates.map((g) => nearest(dry, g, ponds).at[0]));
    expect(s.levelSet.outline).toEqual(dry.gates.reduce((o, g) => swapped(o, g.at, gateOf(s, g.ordinal).at), dry.levelSet.outline));
    expectOnePointEach(s, ponds);
    expectCommits(s, ponds);
  });

  it('a gate 26.x cm from the shore moves; one a centimetre past 27 cm stands', () => {
    const dry = s3Slice(smallSite(2));
    const g = gateOf(dry, 0);
    const at = (off: number): { d: number; s: S3Slice } => {
      const pond = pondBeside(dry, g, -300, 200, off);
      return { d: ringDist(g.at, pond), s: s3Slice(wet(2, [pond])) };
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
    // picks.test.ts's dry deck-edge gate (small site 4, N 3), the river's west bank drawn in to 20 cm past the gate.
    const x0 = 24_722;
    const band = [P(x0, -100_000), P(x0 + 4_000, -100_000), P(x0 + 4_000, 100_000), P(x0, 100_000)];
    const s = s3Slice(smallSite(4, { water: { faces: [band], decks: [{ id: 'bridge:0', a: P(x0, 5_000), b: P(x0 + 4_000, 5_000) }] } }), { requestedN: 3 });
    const g = gateOf(s, 0);
    const [u, v] = g.edge.map((i) => s.lattice.points[i]);
    expect(P(Math.round((u.x + v.x) / 2), Math.round((u.y + v.y) / 2))).toEqual(P(24_702, 6_545));
    expect(insideRing(band, v, true)).toBe(true);
    expect(g.at.x).toBe(x0 - 28);
    expectOnePointEach(s, [band]);
  });

  it('the same gate with a second shore along the dry part of its edge: never set in the water, its route solved again off the edge', () => {
    const x0 = 24_722;
    const band = [P(x0, -100_000), P(x0 + 4_000, -100_000), P(x0 + 4_000, 100_000), P(x0, 100_000)];
    const site = (faces: Ring[]): Site => smallSite(4, { water: { faces, decks: [{ id: 'bridge:0', a: P(x0, 5_000), b: P(x0 + 4_000, 5_000) }] } });
    const one = s3Slice(site([band]), { requestedN: 3 });
    const g = gateOf(one, 0);
    const u = one.lattice.points[g.edge[0]];
    const pond = pondBeside(one, g, 17 - Math.hypot(g.at.x - u.x, g.at.y - u.y), -4, 20);
    const s = s3Slice(site([band, pond]), { requestedN: 3 });
    expect(gateOf(s, 0).edge).not.toEqual(g.edge);
    expect(s.gates.length).toBe(3);
    expectOnePointEach(s, [band, pond]);
  });
});

describe("the outline keeps every node on its side with the gate moved (levelset.ts `keepsSides`; C-0601)", () => {
  it('small site 7, gate 1: the nearest clear point would carry a node across the outline, so the gate takes the next that holds', { timeout: 120_000 }, () => {
    const dry = s3Slice(smallSite(7));
    const g = gateOf(dry, 1);
    const pond = pondBeside(dry, g, -300, 600, 20);
    const first = nearest(dry, g, [pond]);
    expect(first.at.length).toBe(1);
    expect(outlineHolds(dry, swapped(dry.levelSet.outline, g.at, first.at[0]))).toBe(false);
    const want = nearest(dry, g, [pond], (p) => outlineHolds(dry, swapped(dry.levelSet.outline, g.at, p)));
    expect(want.cm).toBeGreaterThan(first.cm);
    const s = s3Slice(wet(7, [pond]));
    expect(want.at).toContainEqual(gateOf(s, 1).at);
    expectOnlyMoved(dry, s, g);
    expectOnePointEach(s, [pond]);
    expectCommits(s, [pond]);
  });

  it('small site 7, gate 1: with clear points on that side alone, none holds and the route leaves by another edge', () => {
    const dry = s3Slice(smallSite(7));
    const g = gateOf(dry, 1);
    const pond = pondBeside(dry, g, -300, Math.floor(gapToOutside(dry, g)) - 17, 20);
    expect(nearest(dry, g, [pond]).at.length).toBe(1);
    expect(nearest(dry, g, [pond], (p) => outlineHolds(dry, swapped(dry.levelSet.outline, g.at, p))).at).toEqual([]);
    const s = s3Slice(wet(7, [pond]));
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
  it('small site 2, gate 0: the gate stands on another edge, no gate is lost, T and the boundary keep the route as (5) solved it', { timeout: 120_000 }, () => {
    const dry = s3Slice(smallSite(2));
    const g = gateOf(dry, 0);
    const pond = pondAlong(dry, g, 20);
    expect(nearest(dry, g, [pond]).at).toEqual([]);
    const s = s3Slice(wet(2, [pond]));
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
    const dry = s3Slice(smallSite(2));
    const ponds: Ring[] = [];
    const edges = new Set<string>();
    let s = dry;
    for (let k = 0; k < 4; k += 1) {
      const g = gateOf(s, 0);
      edges.add(g.edge.join());
      // The side of the edge no other pond stands on.
      const sides = [20, -20].map((off) => pondAlong(s, g, off)).filter((p) => ponds.every((q) => !p.some((x) => insideRing(q, x, true)) && !q.some((x) => insideRing(p, x, true))));
      ponds.push(sides[0]);
      s = s3Slice(wet(2, ponds));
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
  it('stands clear of the shore, strictly between the nodes of its own edge, at one point in every record', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 2_000_000 }), fc.nat(20), fc.integer({ min: -900, max: 300 }), fc.integer({ min: 60, max: 900 }), fc.integer({ min: 1, max: 30 }), fc.boolean(), (seed, pick, from, length, off, left) => {
        const dry = s3Slice(smallSite(seed));
        const g = dry.gates[pick % dry.gates.length];
        const pond = pondBeside(dry, g, from, from + length, left ? off : -off);
        const s = s3Slice(wet(seed, [pond]));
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

// ---- the slices with no gate beside a shore, as they were ------------------------------------------------------------

const river = (x0: number, width: number, deckY: number): Site['water'] => ({
  faces: [[P(x0, -100_000), P(x0 + width, -100_000), P(x0 + width, 100_000), P(x0, 100_000)]],
  decks: [{ id: 'bridge:0', a: P(x0, deckY), b: P(x0 + width, deckY) }],
});
const SMALL = { frameAreaHa: 30, walledHa: 6 };

/** The folder's small-site slices, dry and on a river, with their digests before this round (recorded on its base). */
const AS_BEFORE: readonly { name: string; site: () => Site; opts?: SliceOptions; digest: string }[] = [
  ...([[1, '13c317ef503aef1a'], [2, '113c2bb1ed8b2594'], [3, '043d6fcad497858c'], [7, 'df66e4e289ca1e62'], [11, '44334c15eeec1991'], [13, '4d306799133f5e63']] as const).map(([seed, digest]) => ({ name: `small site ${String(seed)}`, site: () => smallSite(seed), digest })),
  { name: 'the capped site 4', site: () => smallSite(4, { frameAreaHa: 100, walledHa: 220 }), opts: { requestedN: 3 }, digest: '33b69a354771c7bf' },
  ...([[81, '69f5fc22a55a3b96'], [136, '23ad422cfda77cf9'], [1229, 'f4935345b85bb7cf'], [1484, 'c408bc246bc13e93'], [1902, 'd994017b087dade3'], [2402, '4c016bb6091a1455'], [2466, 'cced3c68d2e61fe2'], [2643, 'af5fa181176428e7'], [3529, '1557d3aaafbbacb6'], [3716, '07c5bb6c1dd4d06b'], [19818, 'cbf027749fd83aea']] as const).map(([seed, digest]) => ({ name: `small flat frame ${String(seed)}`, site: () => smallSite(seed, SMALL), digest })),
  { name: 'river site 3', site: () => smallSite(3, { water: river(20_000, 2_000, 10_000) }), opts: { requestedN: 6 }, digest: '1f09f5efc5ca5b2c' },
  { name: 'river site 4', site: () => smallSite(4, { water: river(25_000, 4_000, 5_000) }), opts: { requestedN: 3 }, digest: '46da96ec034d03c8' },
  { name: 'river site 21, deck at 0', site: () => smallSite(21, { water: river(10_000, 4_000, 0) }), opts: { requestedN: 3 }, digest: 'dbad16c71b68fd50' },
  { name: 'river site 21, deck at 200 m', site: () => smallSite(21, { water: river(10_000, 4_000, 20_000) }), opts: { requestedN: 3 }, digest: '8afc140a1a87b3c6' },
  { name: 'river site 25', site: () => smallSite(25, { water: river(20_000, 4_000, 0) }), opts: { requestedN: 3 }, digest: '6ec6c570d5ebaa71' },
];

describe('a slice with no gate beside a shore is the slice it was, byte for byte (C-0601)', () => {
  for (const { name, site, opts, digest } of AS_BEFORE) {
    it(name, () => {
      expect(digestOf(s3Slice(site(), opts))).toBe(digest);
    });
  }
});
