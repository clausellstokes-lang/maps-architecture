// Where a cut's end lands on a net (net.ts), and whether the cut is one the insertion would keep: §3.6 *Attraction*
// step 2, *The placement rule* and *`splitFace` contact semantics* on plain arrays, without a transaction. M0-a-07,
// hardening round S3.
//
// ONE RULE, TWO TEXTS. The insertion decides on the arena, through its index (insert/attractVertex.ts
// `planAttraction`, insert/splitThrough.ts `planSplitThrough`, insert/placement.ts `placePoint`, common.ts `landEnd`
// and `planCut`); this file decides on the net. What reads no arena is CALLED, never copied: the candidates and the
// swept wedge (`placementCandidates`, `inSweptWedge`), the foot (`footOnSegment`), the exact segment tests
// (`segmentCloserThan`, `segmentsMeet`, `passesWithin`, `withinSegment`, `nearParallel`), the crossing rule. Only the
// walk over a vertex's neighbours, a pair's surroundings and a face's rings is new. test/faces/netLand.test.ts holds the
// two texts together: the same cuts on the arena and on the net, the same refusal or the same rings.
//
// The parts, in the order `cutNet` runs them:
// (a) `attractOn`: a point takes the nearest vertex within `attractCm` of the WHOLE net — not of the face alone: an end
//     beside another face's edge lands there, and the cut is refused —, else the nearest edge;
// (b) on an edge, the endpoint rule and then the placement rule (`placeOn`): the candidates round the exact position on
//     the edge's own-level route, `splitEndsBreach` first, and where none qualifies the nearer end;
// (d) `judge`: the ends landed, the points thinned below `minEdge` as `planCut` thins them, `planCut`'s contact rules on
//     the face's rings and on the vertices off them;
// (c) and THEN `landAgain`, on the points the thinning kept: two consecutive ones within `attractCm` refuse the cut, for
//     the insertion lands the points one after another and draws the later onto the earlier, which `splitFace` answers
//     as a bent cut (C-0214). It comes last because `splitFace` judges before it inserts, and it measures from where the
//     earlier point landed: an end placed on a slanted edge is up to 0.71 cm beside it, so the insertion's own landing,
//     on the arena its earlier points changed, can move it.
// `landAgain` therefore lands every judged point a second time, on the net as the cut has made it so far, and `clearOn`
// asks of each segment, between the vertices it got, what the router asks before it writes one straight edge.
//
// WHAT IS REFUSED HERE AND NOT, OR NOT SO, BY THE INSERTION: four rare cuts, each with a detail of its own; the net takes
// no cut the insertion refuses.
// (1) `OFF_RINGS`: an end nearest an edge that leaves the outline is refused as soon as that edge is the nearest. The
//     arena goes on to place the end on it; where the edge leaves at an acute angle and no place on it is clear, it sends
//     the end along the edge, metres if need be, onto the outline's vertex, or refuses it E_LEVEL at a finer vertex.
// (2) `ACROSS_TIP`: two ends a few decimetres apart on the two arms of an acute corner. Once the first is placed, the
//     second has no place clear of the first arm's new part, and the insertion's first pass sends it to its edge's far
//     end, beyond the fidelity bound; only a later pass (`stepTwoStrip`) seats it across the tip. The net runs the first
//     pass alone, so a cut some 30 cm long beside a tip is lost.
// (3) `SHORT_END`: the last point lands, up to 0.71 cm nearer the one before it, 25 to 26 cm from it, both vertices new to
//     the arena and not both put into an edge. The insertion writes it, for it asks only `minEdge` of a landing;
//     `proveSubdivision` refuses two consecutive new points of one line within `attractCm` unless both are landings, so
//     such a cut could be made on the net and not be loaded.
// (4) `OUTSIDE_JOIN`: a part of a split edge stands within `minEdge` of a vertex of the outline that an edge OUTSIDE the
//     faces cut joins to one of its ends. The kernel's clearance row reads past a vertex's one-ring and lets it stand; a
//     record holds the edges of its sources alone, so the proof sees two things that do not meet and refuses them.
import { HOT_PIXEL_SQ, inSweptWedge, placementCandidates, segmentCloserThan } from '../insert/placement.js';
import { FIDELITY_SQ, footOnSegment, nearParallel, passesWithin, withinSegment } from '../insert/stretch.js';
import { comparePoints, lp, segmentsMeet } from '../num/exact.js';
import { belowMinEdge, dist2, LATTICE, ok, orient2d, ratio, snap, withinAttract, type KernelError, type KernelResult } from '../num/index.js';
import { check } from '../tx/state.js';
import type { LatticePoint } from '../types/index.js';
import { ATTRACT, MIN_EDGE_SQ, refuse } from './common.js';
import { insideNetRing, pointAt, ringsOfNet, type FaceNet } from './net.js';

const MIN_EDGE = LATTICE.minEdgeCm;
const NOT_TWO = 'E_NOT_TWO_CROSSINGS' as const;

/** Where a point lands on the net: on a vertex, on a pair it splits at `at`, or on neither. */
export type NetLanding =
  | { readonly kind: 'vertex'; readonly at: LatticePoint; readonly vertex: number; readonly rings: readonly number[] }
  | { readonly kind: 'split'; readonly at: LatticePoint; readonly pair: number; readonly rings: readonly number[] }
  | { readonly kind: 'free'; readonly at: LatticePoint; readonly rings: readonly number[] };

/** A judged cut: its points (each at least `minEdge` from the one before), its two landings, the face's rings. */
export interface NetCutPlan {
  readonly points: readonly LatticePoint[];
  readonly from: NetLanding;
  readonly to: NetLanding;
  readonly rings: readonly (readonly number[])[];
}

type Refused = Extract<KernelResult<never>, { ok: false }>;

function no(code: KernelError, detail: string): Refused {
  const r = refuse<never>(code, detail);
  check(!r.ok, 'a refusal is one');
  return r;
}

const NO_RINGS: readonly number[] = [];

// ---- (b) the placement rule ------------------------------------------------------------------------------------------------

/** `splitEndsBreachClearance` (placement.ts) on the net: once s and t are no longer joined, does each clear the edges at the other? */
function splitEndsBreach(net: FaceNet, s: number, t: number): boolean {
  const { x: X, y: Y, origin: O, out } = net;
  for (const [a, b] of [[s, t], [t, s]] as const) {
    for (const h of out[b]) {
      const w = O[h ^ 1];
      if (w === a || !segmentCloserThan(X[a], Y[a], X[b], Y[b], X[w], Y[w], MIN_EDGE)) continue;
      if (!out[a].some((g) => O[g ^ 1] === w)) return true;
    }
  }
  return false;
}

/** The nearer of two vertices to a point, ties y then x (`nearerVertex`'s order). */
function nearerOf(net: FaceNet, a: number, b: number, x: number, y: number): number {
  const da = (net.x[a] - x) * (net.x[a] - x) + (net.y[a] - y) * (net.y[a] - y);
  const db = (net.x[b] - x) * (net.x[b] - x) + (net.y[b] - y) * (net.y[b] - y);
  if (da !== db) return da < db ? a : b;
  return comparePoints(pointAt(net, a), pointAt(net, b)) <= 0 ? a : b;
}

/**
 * The placement rule (§3.6, `placePoint` without a crossing) for the point q on pair e: the lattice point that splits it,
 * or the vertex where none qualifies. The exact position is q's foot on the run's own route; a candidate qualifies under
 * (i) – (iii) on this pair alone: every other pair of the run lies past an end that is farther than `attractCm` from the
 * foot, so a candidate there would stand closer than `minEdge` to that end or out of reach.
 */
function placeOn(net: FaceNet, e: number, q: LatticePoint): { readonly at: LatticePoint } | { readonly vertex: number } {
  const { x: X, y: Y, origin: O, out } = net;
  const A = net.runA[e];
  const B = net.runB[e];
  const ux = X[B] - X[A];
  const uy = Y[B] - Y[A];
  const len2 = ux * ux + uy * uy;
  const along = (x: number, y: number): number => (x - X[A]) * ux + (y - Y[A]) * uy;
  // The pair's ends in the run's direction.
  const [s, t] = along(X[O[2 * e]], Y[O[2 * e]]) <= along(X[O[2 * e + 1]], Y[O[2 * e + 1]]) ? [O[2 * e], O[2 * e + 1]] : [O[2 * e + 1], O[2 * e]];
  // `planSplitThrough`'s endpoint rule, its foot taken in the run's direction.
  const f = footOnSegment(X[s], Y[s], X[t], Y[t], q.x, q.y);
  const nearS = withinAttract(f.x, f.y, X[s], Y[s]);
  const nearT = withinAttract(f.x, f.y, X[t], Y[t]);
  if (nearS || nearT) return { vertex: nearS && nearT ? nearerOf(net, s, t, f.x, f.y) : nearS ? s : t };
  const exact = footOnSegment(X[A], Y[A], X[B], Y[B], q.x, q.y);
  if (splitEndsBreach(net, s, t)) return { vertex: nearerOf(net, s, t, exact.x, exact.y) };
  // What stands round the pair.
  const minX = Math.min(X[s], X[t]) - 2 * ATTRACT;
  const minY = Math.min(Y[s], Y[t]) - 2 * ATTRACT;
  const maxX = Math.max(X[s], X[t]) + 2 * ATTRACT;
  const maxY = Math.max(Y[s], Y[t]) + 2 * ATTRACT;
  const verts: number[] = [];
  for (let v = 0; v < X.length; v++) if (v !== s && v !== t && X[v] >= minX && X[v] <= maxX && Y[v] >= minY && Y[v] <= maxY) verts.push(v);
  const pairs: (readonly [number, number])[] = [];
  for (let k = 0; k < net.pairLevel.length; k++) {
    if (k === e) continue;
    const a = O[2 * k];
    const b = O[2 * k + 1];
    if (Math.max(X[a], X[b]) < minX || Math.min(X[a], X[b]) > maxX || Math.max(Y[a], Y[b]) < minY || Math.min(Y[a], Y[b]) > maxY) continue;
    pairs.push([a, b]);
  }
  const joined = (v: number, w: number): boolean => out[v].some((h) => O[h ^ 1] === w);
  const qualifies = (qx: number, qy: number): boolean => {
    const tq = along(qx, qy);
    if (tq <= 0 || tq >= len2) return false;
    const o = orient2d(X[A], Y[A], X[B], Y[B], qx, qy);
    if (o * o > HOT_PIXEL_SQ * len2) return false; // (i)
    if (tq < along(X[s], Y[s]) || tq >= along(X[t], Y[t])) return false;
    // (ii), and every vertex at least minEdge from the new one …
    if (belowMinEdge(qx, qy, X[s], Y[s]) || belowMinEdge(qx, qy, X[t], Y[t])) return false;
    for (const v of verts) if (belowMinEdge(qx, qy, X[v], Y[v])) return false;
    // … the new vertex at least minEdge from every edge outside its one-ring …
    for (const [a, b] of pairs) {
      if (a === s || a === t || b === s || b === t) continue;
      if (segmentCloserThan(qx, qy, X[a], Y[a], X[b], Y[b], MIN_EDGE)) return false;
    }
    // … every vertex at least minEdge from each new edge outside its one-ring, and no new edge meeting an edge.
    for (const z of [s, t]) {
      for (const v of verts) if (!joined(z, v) && segmentCloserThan(X[v], Y[v], qx, qy, X[z], Y[z], MIN_EDGE)) return false;
      for (const [a, b] of pairs) {
        if (a === z || b === z) {
          const w = a === z ? b : a;
          if (orient2d(X[z], Y[z], qx, qy, X[w], Y[w]) === 0 && (X[w] - X[z]) * (qx - X[z]) + (Y[w] - Y[z]) * (qy - Y[z]) > 0) return false;
        } else if (segmentsMeet(qx, qy, X[z], Y[z], X[a], Y[a], X[b], Y[b])) return false;
      }
    }
    // No edge in the wedge the pair sweeps at its ends.
    for (const [a, b] of [[s, t], [t, s]] as const) {
      for (const h of out[a]) {
        const w = O[h ^ 1];
        if (w !== b && inSweptWedge(X[b] - X[a], Y[b] - Y[a], qx - X[a], qy - Y[a], X[w] - X[a], Y[w] - Y[a])) return false;
      }
    }
    return true;
  };
  for (const c of placementCandidates(exact, { a: { x: X[A], y: Y[A] }, b: { x: X[B], y: Y[B] } }, ATTRACT)) {
    if (qualifies(c.x, c.y)) return { at: lp(c.x, c.y) };
  }
  return { vertex: nearerOf(net, s, t, exact.x, exact.y) };
}

// ---- (a) where a point lands -----------------------------------------------------------------------------------------------

/** What step 2 of the insertion draws a point onto, on the whole net; `offRing` for an edge on no ring of the net. */
type Attracted =
  | { readonly kind: 'vertex'; readonly vertex: number; readonly near2: number }
  | { readonly kind: 'split'; readonly pair: number; readonly at: LatticePoint }
  | { readonly kind: 'offRing' }
  | { readonly kind: 'free' };

/**
 * `planAttraction` on the net: the nearest vertex of the level or coarser within `attractCm` of q (ties y, then x), else
 * the nearest route piece within it whose interior holds q's foot (ties by the pieces' ends) — onto its nearer end where the foot lies within
 * `attractCm` of one, else placed on it. The vertices numbered from `skipFrom` on are passed over (the cut's own, which
 * `judge` and `landAgain` compare with each other).
 */
function attractOn(net: FaceNet, q: LatticePoint, skipFrom: number): Attracted {
  const { x: X, y: Y } = net;
  let best = -1;
  let bestD = Infinity;
  for (let v = 0; v < X.length && v < skipFrom; v++) {
    if (net.vertexLevel[v] > net.level) continue;
    const d = dist2(q.x, q.y, X[v], Y[v]);
    if (d > ATTRACT * ATTRACT || d > bestD || (d === bestD && comparePoints(pointAt(net, v), pointAt(net, best)) > 0)) continue;
    best = v;
    bestD = d;
  }
  if (best >= 0) return { kind: 'vertex', vertex: best, near2: bestD };
  let e = -1;
  for (let k = 0; k < net.pairLevel.length; k++) {
    const a = net.pieceA[k];
    const b = net.pieceB[k];
    if (a < 0) continue;
    const ux = X[b] - X[a];
    const uy = Y[b] - Y[a];
    const len2 = ux * ux + uy * uy;
    const dot = (q.x - X[a]) * ux + (q.y - Y[a]) * uy;
    if (!(dot > 0 && dot < len2)) continue;
    const o = orient2d(X[a], Y[a], X[b], Y[b], q.x, q.y);
    if (o * o > ATTRACT * ATTRACT * len2) continue;
    const d = ratio(o * o, len2, 'area');
    check(d.ok, 'an edge spans at least minEdge');
    if (d.value > bestD) continue;
    if (d.value === bestD && (comparePoints(pointAt(net, a), pointAt(net, net.pieceA[e])) || comparePoints(pointAt(net, b), pointAt(net, net.pieceB[e]))) >= 0) continue;
    e = k;
    bestD = d.value;
  }
  if (e < 0) return { kind: 'free' };
  const a = net.pieceA[e];
  const b = net.pieceB[e];
  const f = footOnSegment(X[a], Y[a], X[b], Y[b], q.x, q.y);
  const da = (f.x - X[a]) * (f.x - X[a]) + (f.y - Y[a]) * (f.y - Y[a]);
  const db = (f.x - X[b]) * (f.x - X[b]) + (f.y - Y[b]) * (f.y - Y[b]);
  if (da <= ATTRACT * ATTRACT || db <= ATTRACT * ATTRACT) return { kind: 'vertex', vertex: da <= db ? a : b, near2: Infinity };
  if (net.runA[e] < 0) return { kind: 'offRing' };
  const p = placeOn(net, e, q);
  return 'vertex' in p ? { kind: 'vertex', vertex: p.vertex, near2: Infinity } : { kind: 'split', pair: e, at: p.at };
}

/** The detail of an end whose nearest edge is on no ring of the net (see the module comment). */
export const OFF_RINGS = 'a cut end lies nearest an edge on none of the rings that were read (§3.6 (1))';

/** `landEnd` on the net: a cut's end on a ring of the face, or the refusal. */
function landOn(net: FaceNet, q: LatticePoint, ringOf: ReadonlyMap<number, number>, vertexRings: ReadonlyMap<number, readonly number[]>): KernelResult<NetLanding> {
  const a = attractOn(net, q, Infinity);
  if (a.kind === 'free') return no(NOT_TWO, `a cut end at (${q.x}, ${q.y}) lies on no boundary of the face (§3.6 (1))`);
  if (a.kind === 'offRing') return no(NOT_TWO, OFF_RINGS);
  if (a.kind === 'vertex') {
    const rings = vertexRings.get(a.vertex);
    if (rings === undefined) return no(NOT_TWO, `a cut end at (${q.x}, ${q.y}) lands on a vertex on no ring of the face (§3.6 (1); C-0214)`);
    return ok({ kind: 'vertex', at: pointAt(net, a.vertex), vertex: a.vertex, rings });
  }
  const rings: number[] = [];
  for (const h of [2 * a.pair, 2 * a.pair + 1]) {
    const r = ringOf.get(h);
    if (r !== undefined && !rings.includes(r)) rings.push(r);
  }
  if (rings.length === 0) return no(NOT_TWO, `a cut end at (${q.x}, ${q.y}) lands on an edge of another face (§3.6 (1))`);
  return ok({ kind: 'split', at: a.at, pair: a.pair, rings });
}

// ---- (c), (d) the judgement -------------------------------------------------------------------------------------------------

/** Do the closed segments a–b and a–d share a point other than a: collinear, one ray? */
function sameRay(a: LatticePoint, b: LatticePoint, dx: number, dy: number): boolean {
  return orient2d(a.x, a.y, b.x, b.y, dx, dy) === 0 && (b.x - a.x) * (dx - a.x) + (b.y - a.y) * (dy - a.y) > 0;
}

/** Does here → there leave along the direction toward (zx, zy): the same ray, or within `minFaceAngle` of it? */
function leavesAlong(here: LatticePoint, there: LatticePoint, zx: number, zy: number): boolean {
  if (sameRay(here, there, zx, zy)) return true;
  const ux = there.x - here.x;
  const uy = there.y - here.y;
  const vx = zx - here.x;
  const vy = zy - here.y;
  return (vx !== 0 || vy !== 0) && ux * vx + uy * vy > 0 && nearParallel(ux, uy, vx, vy);
}

/**
 * `planCut` on the net (see the module comment): the cut snapped, its ends landed, its points thinned, every
 * contact rule read on the face's rings. Writes nothing.
 */
export function judge(net: FaceNet, face: number, cutIn: readonly { readonly x: number; readonly y: number }[]): KernelResult<NetCutPlan> {
  const { x: X, y: Y, origin: O } = net;
  const pts: LatticePoint[] = [];
  for (const c of cutIn) {
    const s = snap(c.x, c.y);
    if (!s.ok) return no(s.code, s.detail);
    const last = pts[pts.length - 1];
    if (last === undefined || last.x !== s.value.x || last.y !== s.value.y) pts.push(s.value);
  }
  if (pts.length < 2) return no(NOT_TWO, 'a cut of one point (§3.6 (2), §3.11)');
  const rings = ringsOfNet(net, face);
  const ringOf = new Map<number, number>();
  const vertexRings = new Map<number, number[]>();
  const pairs = new Set<number>();
  rings.forEach((ring, i) => {
    for (const h of ring) {
      ringOf.set(h, i);
      pairs.add(h >> 1);
      const list = vertexRings.get(O[h]);
      if (list === undefined) vertexRings.set(O[h], [i]);
      else if (!list.includes(i)) list.push(i);
    }
  });
  const a = landOn(net, pts[0], ringOf, vertexRings);
  if (!a.ok) return no(a.code, a.detail);
  const b = landOn(net, pts[pts.length - 1], ringOf, vertexRings);
  if (!b.ok) return no(b.code, b.detail);
  const from = a.value;
  const to = b.value;
  if (from.at.x === to.at.x && from.at.y === to.at.y) return no(NOT_TWO, 'the cut\'s two ends land on one vertex (§3.6 (2))');
  // The points thinned below minEdge: the later dropped, the last end kept.
  const near = (u: LatticePoint, v: LatticePoint): boolean => dist2(u.x, u.y, v.x, v.y) < MIN_EDGE_SQ;
  const q: LatticePoint[] = [from.at];
  for (let i = 1; i < pts.length - 1; i++) if (!near(pts[i], q[q.length - 1])) q.push(pts[i]);
  while (q.length > 1 && near(to.at, q[q.length - 1])) q.pop();
  if (q.length === 1 && near(to.at, from.at)) return no(NOT_TWO, 'the cut\'s two ends land within minEdge of each other (§3.6 (2))');
  q.push(to.at);
  const k = q.length;
  // (d), as `planCut` reads it before anything is inserted.
  if (k === 2 && from.kind === 'split' && to.kind === 'split' && from.pair === to.pair) return no(NOT_TWO, 'the cut runs along the boundary edge both its ends land on (§3.6 (2))');
  const inside = (qx2: number, qy2: number): boolean => rings.every((ring, i) => insideNetRing(net, ring, qx2, qy2) === (i === 0));
  for (let i = 1; i < k - 1; i++) {
    const c = q[i];
    if (!inside(2 * c.x, 2 * c.y)) return no(NOT_TWO, `the cut's point (${c.x}, ${c.y}) lies outside the face (§3.6 (2))`);
    for (const e of pairs) {
      if (withinSegment(c.x, c.y, X[O[2 * e]], Y[O[2 * e]], X[O[2 * e + 1]], Y[O[2 * e + 1]], ATTRACT)) return no(NOT_TWO, `the cut's point (${c.x}, ${c.y}) lies within attractCm of the boundary (§3.6 (2))`);
    }
  }
  const on = (l: NetLanding | null, v: number): boolean => l !== null && l.kind === 'vertex' && l.vertex === v;
  for (let i = 0; i < k - 1; i++) {
    const s0 = q[i];
    const s1 = q[i + 1];
    const atStart = i === 0 ? from : null;
    const atEnd = i === k - 2 ? to : null;
    if (!inside(s0.x + s1.x, s0.y + s1.y)) return no(NOT_TWO, 'a cut segment runs outside the face (§3.6 (2))');
    // The vertices on the face's rings, and — a degenerate antenna (C-0214) — those on none of them.
    for (let v = 0; v < X.length; v++) {
      if (on(atStart, v) || on(atEnd, v)) continue;
      const ringed = vertexRings.has(v);
      if (!ringed && net.drawn[v] === 0) continue;
      if (passesWithin(X[v], Y[v], s0.x, s0.y, s1.x, s1.y, ATTRACT)
        || (!ringed && withinSegment(X[v], Y[v], s0.x, s0.y, s1.x, s1.y, ATTRACT) && inside(2 * X[v], 2 * Y[v]))) {
        return no(NOT_TWO, `the cut passes through or within attractCm of the ${ringed ? 'boundary vertex' : 'point'} (${X[v]}, ${Y[v]}) (§3.6 (2); C-0214)`);
      }
    }
    for (const e of pairs) {
      const u = O[2 * e];
      const w = O[2 * e + 1];
      let arrives = false;
      for (const [l, here, there] of [[atStart, s0, s1], [atEnd, s1, s0]] as const) {
        if (l === null || l.kind === 'free' || (l.kind === 'split' ? l.pair !== e : u !== l.vertex && w !== l.vertex)) continue;
        arrives = true;
        for (const z of l.kind === 'split' ? [u, w] : [u === l.vertex ? w : u]) {
          if (leavesAlong(here, there, X[z], Y[z])) return no(NOT_TWO, 'the cut runs along the boundary edge it arrives on (§3.6 (2))');
        }
      }
      if (!arrives && segmentsMeet(s0.x, s0.y, s1.x, s1.y, X[u], Y[u], X[w], Y[w])) {
        return no(NOT_TWO, `the cut touches or crosses the boundary edge (${X[u]}, ${Y[u]})–(${X[w]}, ${Y[w]}) (§3.6 (2), (3))`);
      }
    }
  }
  // The cut itself: simple, and no vertex of it within attractCm of another of its segments.
  for (let i = 0; i < k - 1; i++) {
    for (let j = 0; j < k; j++) {
      if (j !== i && j !== i + 1 && passesWithin(q[j].x, q[j].y, q[i].x, q[i].y, q[i + 1].x, q[i + 1].y, ATTRACT)) return no(NOT_TWO, 'the cut doubles back within attractCm of itself (§3.6 (2))');
    }
    if (i + 2 < k && leavesAlong(q[i + 1], q[i + 2], q[i].x, q[i].y)) return no(NOT_TWO, 'the cut folds back on itself (§3.6 (2))');
    for (let j = i + 2; j < k - 1; j++) {
      if (segmentsMeet(q[i].x, q[i].y, q[i + 1].x, q[i + 1].y, q[j].x, q[j].y, q[j + 1].x, q[j + 1].y)) return no(NOT_TWO, 'the cut crosses itself (§3.6 (2))');
    }
  }
  if (!from.rings.some((i) => to.rings.includes(i)) && !from.rings.includes(0) && !to.rings.includes(0)) return no('E_HOLE_CONTACT', 'the cut joins two holes of the face (§3.6 (4))');
  return ok({ points: q, from, to, rings });
}

// ---- the second landing -------------------------------------------------------------------------------------------------------

const BENT = 'the insertion would bend the judged cut (§3.6 (2); C-0214)';
/** The detail of the one cut the insertion takes and the net does not (see the module comment). */
export const ACROSS_TIP = 'the cut joins the two arms of an acute corner beside its tip: only a later pass of the insertion would place its end there';

/** The detail of the cut the insertion takes and the loader's proof does not (see the module comment). */
export const SHORT_END = 'the cut ends within attractCm of the point before it, both of them new and one no landing: the proof of a sub-division refuses such a line';

/**
 * Where the insertion puts a judged point: its own step 2, on the net as the cut has changed it. `judged` is an end's
 * landing (null for an interior point, which must stay free), `count` how many points the cut has, `prev` the vertex the
 * point before it became (−1 for the first); the cut's own vertices are numbered from `first` on.
 */
export function landAgain(net: FaceNet, q: LatticePoint, judged: NetLanding | null, count: number, prev: number, first: number): KernelResult<NetLanding> {
  // A cut of two points drawn into one is a chain of one vertex to the insertion, a longer one a bent cut.
  const drawn = (): Refused => (count === 2 ? no('E_DEGENERATE', 'empty') : no(NOT_TWO, 'two consecutive points of the cut lie within attractCm: the insertion would join them (§3.6 step 2; C-0214)'));
  const a = attractOn(net, q, first);
  // (c): the point before it, unless another vertex is nearer.
  if (prev >= 0) {
    const d = dist2(q.x, q.y, net.x[prev], net.y[prev]);
    if (d <= ATTRACT * ATTRACT && !(a.kind === 'vertex' && a.near2 < d)) return drawn();
  }
  let l: NetLanding;
  if (judged === null) {
    if (a.kind !== 'free') return no(NOT_TWO, BENT);
    l = { kind: 'free', at: q, rings: NO_RINGS };
  } else if (judged.kind === 'vertex') {
    if (a.kind !== 'vertex' || a.vertex !== judged.vertex) return no(NOT_TWO, BENT);
    l = judged;
  } else if (a.kind === 'vertex') {
    if (dist2(q.x, q.y, net.x[a.vertex], net.y[a.vertex]) > FIDELITY_SQ) return no(NOT_TWO, ACROSS_TIP);
    l = { kind: 'vertex', at: pointAt(net, a.vertex), vertex: a.vertex, rings: judged.rings };
  } else if (a.kind === 'split') l = { kind: 'split', at: a.at, pair: a.pair, rings: judged.rings };
  else return no(NOT_TWO, BENT);
  if (prev >= 0 && belowMinEdge(net.x[prev], net.y[prev], l.at.x, l.at.y)) return drawn();
  if (prev >= net.readVertices && withinAttract(net.x[prev], net.y[prev], l.at.x, l.at.y)) {
    const onEdge = (v: number): boolean => net.splits.some((s) => s.vertex === v);
    const read = l.kind === 'vertex' && l.vertex < net.readVertices;
    const landing = l.kind === 'split' || (l.kind === 'vertex' && onEdge(l.vertex));
    if (!read && !(landing && onEdge(prev))) return no(NOT_TWO, SHORT_END);
  }
  return ok(l);
}

/** The detail of the other cut the insertion takes and the loader's proof does not (see the module comment). */
export const OUTSIDE_JOIN = 'a part of a split edge stands within minEdge of a vertex that only an edge outside the faces cut joins to it: the proof of a sub-division refuses it';

/**
 * Once a cut of `face` stands on the net: does a part of a read edge come within `minEdge` of a read vertex that no edge
 * of the faces cut joins to one of its ends? Asked of all of them, for a cut brings the vertices of its face into the
 * record. Every other new nearness is refused before it stands (`placeOn`, `clearOn`).
 */
export function outsideJoin(net: FaceNet, face: number): boolean {
  const { x: X, y: Y, origin: O, out, side, faces } = net;
  const parts = new Set<number>();
  for (const s of net.splits) if (s.pair < net.readPairs || parts.has(s.pair)) parts.add(s.pair).add(s.added);
  if (parts.size === 0) return false;
  const cut = new Set<number>([faces[face].of]);
  for (const c of net.cuts) cut.add(faces[c.left].of);
  const held = (h: number): boolean => (side[h] >= 0 && cut.has(faces[side[h]].of)) || (side[h ^ 1] >= 0 && cut.has(faces[side[h ^ 1]].of));
  for (const e of parts) {
    if (!held(2 * e)) continue;
    const a = O[2 * e];
    const b = O[2 * e + 1];
    const minX = Math.min(X[a], X[b]) - MIN_EDGE;
    const minY = Math.min(Y[a], Y[b]) - MIN_EDGE;
    const maxX = Math.max(X[a], X[b]) + MIN_EDGE;
    const maxY = Math.max(Y[a], Y[b]) + MIN_EDGE;
    for (let v = 0; v < net.readVertices; v++) {
      if (v === a || v === b || X[v] < minX || X[v] > maxX || Y[v] < minY || Y[v] > maxY) continue;
      if (!segmentCloserThan(X[v], Y[v], X[a], Y[a], X[b], Y[b], MIN_EDGE)) continue;
      const own = out[v].filter(held);
      if (own.length > 0 && !own.some((h) => O[h ^ 1] === a || O[h ^ 1] === b)) return true;
    }
  }
  return false;
}

/**
 * What the router asks before it writes the segment between two vertices as one straight edge (insert/stretch.ts
 * `attractStretch`, insert/snapRound.ts `checkEdge`): nothing finer within `attractCm` of it (kept content, E_KEPT); no
 * vertex it passes within `attractCm`, no edge it meets or runs along, no vertex closer than `minEdge` to one of its ends
 * that no edge joins to it (the insertion leaves such an end along an edge). A finer vertex it passes is refused first, a
 * bend next, as the router comes to them. Null where the segment would be written.
 */
export function clearOn(net: FaceNet, a: number, b: number): Refused | null {
  const { x: X, y: Y, origin: O, out } = net;
  const [ax, ay, bx, by] = [X[a], Y[a], X[b], Y[b]];
  const minX = Math.min(ax, bx) - ATTRACT;
  const minY = Math.min(ay, by) - ATTRACT;
  const maxX = Math.max(ax, bx) + ATTRACT;
  const maxY = Math.max(ay, by) + ATTRACT;
  const joined = (v: number, w: number): boolean => out[v].some((h) => O[h ^ 1] === w);
  let bent = joined(a, b);
  let kept: Refused | null = null;
  for (let v = 0; v < X.length; v++) {
    if (v === a || v === b || X[v] < minX || X[v] > maxX || Y[v] < minY || Y[v] > maxY) continue;
    const passed = passesWithin(X[v], Y[v], ax, ay, bx, by, ATTRACT);
    if (net.drawn[v] === 0 && (passed || withinSegment(X[v], Y[v], ax, ay, bx, by, ATTRACT))) {
      kept ??= no('E_KEPT', `the cut comes within attractCm of a finer vertex at (${X[v]}, ${Y[v]}) (kept content)`);
      if (passed) return kept;
    } else if (passed || (belowMinEdge(X[v], Y[v], ax, ay) && !joined(a, v)) || (belowMinEdge(X[v], Y[v], bx, by) && !joined(b, v))) bent = true;
  }
  for (let e = 0; e < net.pairLevel.length; e++) {
    const u = O[2 * e];
    const w = O[2 * e + 1];
    if (Math.max(X[u], X[w]) < minX || Math.min(X[u], X[w]) > maxX || Math.max(Y[u], Y[w]) < minY || Math.min(Y[u], Y[w]) > maxY) continue;
    const finer = net.pairLevel[e] > net.level;
    const s = u === a || w === a ? a : u === b || w === b ? b : -1;
    let meets: boolean;
    if (s >= 0) {
      const z = u === s ? w : u;
      const far = s === a ? b : a;
      meets = z !== far && sameRay(pointAt(net, s), pointAt(net, far), X[z], Y[z]);
    } else {
      meets = segmentsMeet(ax, ay, bx, by, X[u], Y[u], X[w], Y[w])
        || (finer && (withinSegment(X[u], Y[u], ax, ay, bx, by, ATTRACT) || withinSegment(X[w], Y[w], ax, ay, bx, by, ATTRACT)
          || withinSegment(ax, ay, X[u], Y[u], X[w], Y[w], ATTRACT) || withinSegment(bx, by, X[u], Y[u], X[w], Y[w], ATTRACT)));
    }
    if (!meets) continue;
    if (finer) kept ??= no('E_KEPT', `the cut comes within attractCm of a finer edge at (${X[u]}, ${Y[u]})–(${X[w]}, ${Y[w]}) (kept content)`);
    else bent = true;
  }
  return bent ? no(NOT_TWO, BENT) : kept;
}
