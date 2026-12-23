// Necks of a region closed as the insertion closes them (M0-a-09, hardening round S24, line 2; J824, J827, J848). A
// by-path, kernel-internal module: `arr/index.ts` and the package barrel do not re-export it, and no caller outside its
// tests reads it yet.
//
// WHY. The exact region (exactPlain.ts) keeps a passage however narrow it is. Laid by the insertion, a vertex within
// `attractCm` of an edge is drawn onto it, so a passage narrower than that is closed and the one face becomes two. A
// reader that has to foresee what the insertion will leave takes `closeNecks` of the region; the region itself is as it
// was.
//
// THE RULES. All lengths are exact on the lattice; A is `attractCm`, 26 cm.
//   (1) Only an outer ring (positive area) is cut, and only one of six vertices or more. Holes pass through.
//   (2) A NECK is a vertex p = r[i] and a stretch r[j] → r[j + 1] of the same ring that does not end in p, p strictly left
//       of the stretch (the region's inside lies between them), the distance from p to its foot on the stretch (clamped
//       to the stretch) at most A, A included.
//   (3) THE CUT at (i, j): q is the foot, each coordinate rounded to the lattice from its exact quotient, a half away from
//       zero. Part one is r[i] … r[j], then q unless q equals r[j] or r[i]; part two is r[i], r[j + 1] … r[i − 1], where
//       r[j + 1] is left out if it equals q. So q belongs to part one alone, and the sliver r[i], q, r[j + 1] is given up.
//       WHERE THE SLIVER IS NOT FREE — another vertex of the ring, or a hole, stands in it, so that part two's new edge
//       would cross the ring or leave a hole outside both parts — nothing is given up: q belongs to both parts. So it does
//       WHERE THE SLIVER DOES NOT TURN LEFT, which can be only where q is r[j + 1] itself: the sliver is then r[i], q,
//       r[j + 2], and where the ring bends at q away from r[i] it lies outside part two; the stretch runs into it from q
//       and would cross the new edge r[i] → r[j + 2], or end under it. (Where r[i], q, r[j + 2] are in line there is
//       nothing to give up, and q stays as a point of part two.) A pair (i, j) is no neck where even so a new edge would
//       meet the ring or a hole off its own ends, or where a part would not have fewer points than the ring; nor where a
//       new edge of a part that is no crumb would cross another ring of the region as it then stands (q, rounded, may stand
//       up to 0.7 cm off its stretch, on a neighbour's ground).
//   (4) A neck counts only if both parts (with the sliver given up, and as they are cut) are WIDE: three vertices or more,
//       positive area, and twice the area more than A times the longer side of the part's box. (Else the vertex merely
//       stands near a corner of its own ring.)
//   (5) The neck of least exact squared distance is cut first; on a tie the lowest i, then the lowest j, counted from the
//       ring's canonical start.
//   (6) Both parts go through the rules again until no neck is left. It ends: each part has fewer points than the ring
//       (by rule (3); where the sliver is given up it is so by itself: the two have at most two points more than the
//       ring, and each at least three). Where anything was cut or dropped, all the rings go through once more, till nothing
//       is: a neighbour that stood in a new edge's way may be gone.
//   (7) A CRUMB is dropped before it is searched: an outer ring of area at most 4 A² (2 704 cm²), or of area under 2 m²
//       with twice the area at most A times its box's longer side. A hole of a crumb goes with it: without the ring round
//       it, it would bound nothing.
//   (8) The result is canonical rings in the kernel's ring order; where nothing is cut or dropped, it is the input itself.
// `closed` counts the cuts, `dropped` the crumbs. `towardsHole` counts, on the result, the pairs of an outer ring and a
// hole of it whose least distance is at most A: a passage between a ring and its hole is reported, not closed (closing it
// would open the hole to the outside, one ring where there were two). A hole is of the outer ring of least area that
// holds it.
import { insideOrOnRing, onLatticeSegment, segmentsMeet } from '../num/exact.js';
import { area2, LATTICE, orient2d } from '../num/index.js';
import type { LatticePoint } from '../types/index.js';
import { roundedAlong } from './exactPlain.js';
import { canonicalRing, compareRings, type Ring } from './winding.js';

/** What `closeNecks` gives: the rings, the necks cut, the crumbs dropped, the passages to a hole it only reports. */
export interface NecksClosed {
  readonly rings: readonly Ring[];
  readonly closed: number;
  readonly dropped: number;
  readonly towardsHole: number;
}

/** A: the insertion's reach. */
const A = LATTICE.attractCm;
/** A crumb by size alone, as twice an area: 2 · 4 A². */
const CRUMB = 8 * A * A;
/** The area under which a thin ring is a crumb, twice: 2 · 2 m². */
const THIN = 40_000;

/** An exact squared distance num ÷ den. */
interface Squared {
  readonly num: bigint;
  readonly den: bigint;
}

/** The squared distance from p to the closed segment a–b, or null where it is more than A² (exact on lattice points). */
function withinReach(p: LatticePoint, a: LatticePoint, b: LatticePoint): Squared | null {
  if (Math.min(a.x, b.x) > p.x + A || Math.max(a.x, b.x) < p.x - A || Math.min(a.y, b.y) > p.y + A || Math.max(a.y, b.y) < p.y - A) return null;
  const ux = b.x - a.x;
  const uy = b.y - a.y;
  const l2 = ux * ux + uy * uy;
  const t = (p.x - a.x) * ux + (p.y - a.y) * uy;
  let sq: Squared;
  if (t <= 0 || t >= l2) {
    const e = t <= 0 ? a : b;
    sq = { num: BigInt((p.x - e.x) * (p.x - e.x) + (p.y - e.y) * (p.y - e.y)), den: 1n };
  } else {
    const o = BigInt(orient2d(a.x, a.y, b.x, b.y, p.x, p.y));
    sq = { num: o * o, den: BigInt(l2) };
  }
  return sq.num <= BigInt(A * A) * sq.den ? sq : null;
}

/** p's foot on the closed segment a–b, rounded to the lattice (rule (3)). */
function footOn(p: LatticePoint, a: LatticePoint, b: LatticePoint): LatticePoint {
  const ux = b.x - a.x;
  const uy = b.y - a.y;
  const l2 = ux * ux + uy * uy;
  const t = (p.x - a.x) * ux + (p.y - a.y) * uy;
  if (t <= 0) return a;
  if (t >= l2) return b;
  return { x: roundedAlong(a.x, ux, t, l2), y: roundedAlong(a.y, uy, t, l2) } as LatticePoint;
}

function samePoint(a: LatticePoint, b: LatticePoint): boolean {
  return a.x === b.x && a.y === b.y;
}

/**
 * Does the new edge a–b keep clear of the ring u: does no edge of u meet it, but at an end the two share (and there they
 * do not run along each other)? The edge `gone` of u (−1: none) is the one the cut takes away.
 */
function clear(a: LatticePoint, b: LatticePoint, u: Ring, gone: number): boolean {
  if (samePoint(a, b)) return true;
  const x0 = Math.min(a.x, b.x);
  const x1 = Math.max(a.x, b.x);
  const y0 = Math.min(a.y, b.y);
  const y1 = Math.max(a.y, b.y);
  const inside = (q: LatticePoint, s: LatticePoint, t: LatticePoint): boolean => !samePoint(q, s) && !samePoint(q, t) && onLatticeSegment(s.x, s.y, t.x, t.y, q.x, q.y);
  for (let k = 0; k < u.length; k += 1) {
    if (k === gone) continue;
    const c = u[k];
    const d = u[k + 1 === u.length ? 0 : k + 1];
    if ((c.x < x0 && d.x < x0) || (c.x > x1 && d.x > x1) || (c.y < y0 && d.y < y0) || (c.y > y1 && d.y > y1)) continue;
    if (samePoint(c, a) || samePoint(c, b) || samePoint(d, a) || samePoint(d, b)) {
      if (inside(c, a, b) || inside(d, a, b) || inside(a, c, d) || inside(b, c, d)) return false;
    } else if (segmentsMeet(a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y)) return false;
  }
  return true;
}

/** Does the segment a–b cross an edge of the ring u, each properly (at no end of either)? */
function crosses(a: LatticePoint, b: LatticePoint, u: Ring): boolean {
  return u.some((c, k) => {
    const d = u[k + 1 === u.length ? 0 : k + 1];
    if (Math.max(c.x, d.x) <= Math.min(a.x, b.x) || Math.min(c.x, d.x) >= Math.max(a.x, b.x) || Math.max(c.y, d.y) <= Math.min(a.y, b.y) || Math.min(c.y, d.y) >= Math.max(a.y, b.y)) return false;
    const sc = orient2d(a.x, a.y, b.x, b.y, c.x, c.y);
    const sd = orient2d(a.x, a.y, b.x, b.y, d.x, d.y);
    if (!((sc > 0 && sd < 0) || (sc < 0 && sd > 0))) return false;
    const sa = orient2d(c.x, c.y, d.x, d.y, a.x, a.y);
    const sb = orient2d(c.x, c.y, d.x, d.y, b.x, b.y);
    return (sa > 0 && sb < 0) || (sa < 0 && sb > 0);
  });
}

/** Is q strictly inside the triangle a, b, c (counter-clockwise)? */
function inTriangle(q: LatticePoint, a: LatticePoint, b: LatticePoint, c: LatticePoint): boolean {
  return orient2d(a.x, a.y, b.x, b.y, q.x, q.y) > 0 && orient2d(b.x, b.y, c.x, c.y, q.x, q.y) > 0 && orient2d(c.x, c.y, a.x, a.y, q.x, q.y) > 0;
}

/** The longer side of a ring's box. */
function sideOf(r: Ring): number {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const q of r) {
    x0 = Math.min(x0, q.x);
    y0 = Math.min(y0, q.y);
    x1 = Math.max(x1, q.x);
    y1 = Math.max(y1, q.y);
  }
  return Math.max(x1 - x0, y1 - y0);
}

/** Rule (4). */
function wide(r: Ring): boolean {
  if (r.length < 3) return false;
  const twice = area2(r);
  return twice > 0 && twice > A * sideOf(r);
}

/** Rule (7), for a ring of positive area. */
function crumb(r: Ring, twice: number): boolean {
  return twice <= CRUMB || (twice < THIN && twice <= A * sideOf(r));
}

/** The two parts of the cut at vertex i and stretch j (rule (3)), or null where the pair is no neck; `others`: the other outer rings. */
function cutAt(r: Ring, i: number, j: number, holes: readonly Ring[], others: readonly Ring[]): [Ring, Ring] | null {
  const n = r.length;
  const p = r[i];
  const q = footOn(p, r[j], r[(j + 1) % n]);
  const one: Ring = [];
  for (let k = i; k !== (j + 1) % n; k = (k + 1) % n) one.push(r[k]);
  if (!samePoint(q, r[j]) && !samePoint(q, p)) one.push(q);
  const atEnd = samePoint(q, r[(j + 1) % n]);
  const rest: Ring = [];
  for (let k = (j + (atEnd ? 2 : 1)) % n; k !== i; k = (k + 1) % n) rest.push(r[k]);
  const two: Ring = [p, ...rest];
  if (!wide(one) || !wide(two)) return null;
  const free = (a: LatticePoint, b: LatticePoint, gone: number): boolean => clear(a, b, r, gone) && holes.every((h) => clear(a, b, h, -1));
  if (!free(p, q, j) || !free(r[j], q, j)) return null;
  // (q is rounded: the two new edges at q may stand on another ring's ground. A part that is a crumb is dropped, they with it)
  const offOthers = (part: Ring, a: LatticePoint): boolean => crumb(part, area2(part)) || !others.some((u) => crosses(p, q, u) || crosses(a, q, u));
  if (!offOthers(one, r[j])) return null;
  // the sliver p, q, rest[0]. Where q is the stretch's end, the stretch stays whole in part one: the new edge is asked
  // against it as against every other, and the sliver has to turn left (else it is outside part two)
  const sliverFree = atEnd ? orient2d(p.x, p.y, q.x, q.y, rest[0].x, rest[0].y) > 0 && free(p, rest[0], -1) : free(p, rest[0], j);
  if (sliverFree && !holes.some((h) => h.some((v) => inTriangle(v, p, q, rest[0])))) return [one, two];
  const whole: Ring = [p, q, ...rest];
  return !samePoint(q, p) && (atEnd || free(q, rest[0], j)) && one.length < n && whole.length < n && wide(whole) && offOthers(whole, rest[0]) ? [one, whole] : null;
}

/** The two parts of a canonical ring's narrowest neck, or null where it has none (rules (2), (4), (5)). */
function narrowest(r: Ring, holes: readonly Ring[], others: readonly Ring[]): [Ring, Ring] | null {
  const n = r.length;
  let best: Squared | null = null;
  let parts: [Ring, Ring] | null = null;
  for (let i = 0; i < n; i += 1) {
    const p = r[i];
    for (let j = 0; j < n; j += 1) {
      const k = j + 1 === n ? 0 : j + 1;
      if (j === i || k === i) continue;
      const sq = withinReach(p, r[j], r[k]);
      if (sq === null || orient2d(r[j].x, r[j].y, r[k].x, r[k].y, p.x, p.y) <= 0) continue;
      if (best !== null && sq.num * best.den >= best.num * sq.den) continue;
      const cut = cutAt(r, i, j, holes, others);
      if (cut === null) continue;
      best = sq;
      parts = cut;
    }
  }
  return parts;
}

/** Is the least distance between two rings that do not cross at most A? (It is met at a vertex of one of them.) */
function nearRings(a: Ring, b: Ring): boolean {
  const toward = (s: Ring, t: Ring): boolean => s.some((p) => t.some((q, k) => withinReach(p, q, t[k + 1 === t.length ? 0 : k + 1]) !== null));
  return toward(a, b) || toward(b, a);
}

/** The region's rings with every neck closed (see the module comment): canonical rings in, canonical rings out. */
export function closeNecks(rings: readonly Ring[]): NecksClosed {
  let last = pass(rings);
  let closed = last.closed;
  let dropped = last.dropped;
  while (last.closed > 0 || last.dropped > 0) {
    last = pass(last.rings);
    closed += last.closed;
    dropped += last.dropped;
  }
  return { rings: last.rings, closed, dropped, towardsHole: last.towardsHole };
}

/** Every ring once through the rules, and its parts. */
function pass(rings: readonly Ring[]): NecksClosed {
  const holes: Ring[] = [];
  const outer: { ring: Ring; twice: number; stays: boolean }[] = [];
  let closed = 0;
  let dropped = 0;
  const todo: Ring[] = [];
  for (const r of rings) {
    if (area2(r) > 0) todo.push(r);
    else holes.push(r);
  }
  while (todo.length > 0) {
    const ring = canonicalRing(todo.pop() as Ring);
    const twice = area2(ring);
    if (crumb(ring, twice)) {
      dropped += 1;
      outer.push({ ring, twice, stays: false });
      continue;
    }
    const cut = ring.length >= 6 ? narrowest(ring, holes, [...todo, ...outer.filter((o) => o.stays).map((o) => o.ring)]) : null;
    if (cut === null) {
      outer.push({ ring, twice, stays: true });
      continue;
    }
    closed += 1;
    todo.push(cut[0], cut[1]);
  }
  // each hole with the least outer ring that holds it
  const left: Ring[] = [];
  let towardsHole = 0;
  for (const h of holes) {
    let of: (typeof outer)[number] | null = null;
    for (const o of outer) if ((of === null || o.twice < of.twice) && h.every((q) => insideOrOnRing(o.ring, q.x, q.y, 'nonZero'))) of = o;
    if (of !== null && !of.stays) continue;
    left.push(h);
    if (of !== null && nearRings(of.ring, h)) towardsHole += 1;
  }
  if (closed === 0 && dropped === 0) return { rings, closed, dropped, towardsHole };
  for (const o of outer) if (o.stays) left.push(o.ring);
  return { rings: left.map(canonicalRing).sort(compareRings), closed, dropped, towardsHole };
}
