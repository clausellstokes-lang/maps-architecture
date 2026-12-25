// The exact region of an outline less its spines' buffers, FROM A PLAIN RECORD: no arena is read, and the arrangement is
// on flat number arrays (M0-a-09, hardening round S24, line 1; J824, J827, J848). A by-path, kernel-internal module:
// `arr/index.ts` and the package barrel do not re-export it, and no caller outside its tests reads it yet.
//
// WHAT IT GIVES. `exactRegionOfRecord(r)` is the `region` of `exactRegionOfRead(read, true)` (the module beside this one
// that holds §3.7's exact construction; its module comment is the definition), point for point and refusal for refusal,
// where r holds what that function reads of a face and no more:
//   * `rings`: the outline's rings, the outer one first, each in the reader's order and from the reader's start (THE
//     RING RULE walks from that start, so another start may keep other straight-through vertices);
//   * `spines`: the spines along the outline's edges, in any order — each its key, its declared ends and its runs, a run
//     its points, the half-width at each, whether it is closed and its two junction flags;
//   * `through`: the spines that meet the outline at a vertex only, in key order; one takes part where its buffer
//     reaches into the region the edge spines leave.
// A key names one spine: no key stands twice in a record.
//
// THE EVALUATION ORDER is that definition's: (1) each edge spine's parts (its runs without their straight-through
// vertices, the strips, joins and ends of `bufferParts`, the ends at a junction flat); (2) where a `through` spine
// stands in the record, the region of the edge spines alone, and the `through` spines that reach it, their parts added;
// (3) THE RING RULE: a run of straight-through outline vertices one part holds is left out; (4) the arrangement of the
// rings left and every part. Step (4) reads the parts as a SET (its hot pixels, pieces and windings depend on no order
// and on no part's start), so where (3) leaves nothing out and no `through` spine reaches, the region of step (2) is the
// answer already and is returned.
//
// WHAT IS WRITTEN AGAIN HERE. The kernel's word rule (tools/lint/kernel-boundary.mjs) keeps a new file from importing
// the two older modules by name, so the small readers they share stand here a second time: `boxOf`, `spineParts`,
// `capped`, `unspiked`, `straightRun`, `reaches`, `coveredBy`, `ownRings` and the ring rule. The pin
// (test/arr/bands/exactPlain.test.ts) runs both forms over the same reads and guards against their drifting apart; when
// the older construction is switched over, one of the two copies goes.
//
// THE ARRANGEMENT (`arrange`): one pass of snap rounding (J. D. Hobby, "Practical segment intersection with finite
// precision output", 1999) over every original segment, the rings' and the parts' at once.
//   * A HOT PIXEL is an input vertex or the rounded proper crossing of two original segments (each coordinate the exact
//     rational rounded half away from zero, §3.2); its square is the set of points that round to it, so the squares
//     partition the plane. They are kept sorted by x, then y, and a pixel's rank in that order is its id.
//   * Every original segment goes through the centre of every hot pixel it meets, in its own order. The squares it meets
//     are met monotonely in both coordinates, so the centres' projections on it are strictly increasing in that order: the
//     projection sorts them. NO OTHER HOT CENTRE LIES ON A ROUNDED PIECE, so none is asked for (the older form asks):
//     a line meets a square where the centre's offset from it is at most a bound that depends on the line's direction
//     alone, the bound itself included by the signs of the centre's coordinates. A centre c strictly between two met ones a
//     and b, on the straight piece a–b, has an offset between theirs; where it is the bound, a's and b's are too, and c's
//     coordinates have the signs a's and b's share. So the segment meets c's square as well, between a's and b's.
//   * Coincident pieces are one, their windings summed (counted from the end of lower y, then x); a piece whose two
//     windings are 0 is dropped.
//   * Each face cycle's left windings: an exact ray for the first cycle of each connected part (the half-open rule: a
//     point at a vertex's height reads as just above it), then across the edges. Every edge is then read once more: the
//     windings on its two sides must differ by its own, else the arrangement is not planar and a `check` fails.
//   * The kept region (inside the rings, in no part) is traced from its half-edges in lattice order, cut into simple
//     loops, straight-through vertices dropped but where the boundary meets itself, each ring canonical and without
//     spikes, in the kernel's ring order.
// Two rounded pieces never cross off a hot centre (Hobby's theorem: every vertex and every crossing of the originals is a
// hot pixel), so the older form's repeated passes, for a crossing left over, are not carried here; its test for one is
// (`planar`), and a crossing found is a failed `check`, never a traced region.
//
// EXACTNESS. Coordinates are integers below 2²³ in size: every difference is below 2²⁴, every product of two below 2⁴⁸,
// every `orient2d` below 2⁴⁹ and, on doubled coordinates, below 2⁵¹; a point's key is below 2⁴⁸. All of them are exact.
// The one rational is a crossing's coordinate: a double within 1e-8 of it decides where it stands farther than 1e-6 from
// a half, and BigInt decides elsewhere (`roundedAlong`).
import { HOT_PIXEL_CM } from '../index/index.js';
import { divScaled, halfPlaneOf, segmentsMeet } from '../num/exact.js';
import { area2, ok, orient2d, type KernelResult } from '../num/index.js';
import { roundHalfAway } from '../num/lattice.js';
import { check } from '../tx/state.js';
import type { LatticePoint } from '../types/index.js';
import { bufferParts, SAGITTA_CM } from './buffer.js';
import { canonicalRing, compareRings, dropStraight, simpleLoops, type Ring } from './winding.js';

/** One run of a spine: its points, the half-width at each, whether it is a ring, and which of an open run's two ends stand on another line (no cap there). */
export interface RegionRun {
  readonly points: readonly LatticePoint[];
  readonly hw: readonly number[];
  readonly closed: boolean;
  readonly junction: readonly [boolean, boolean];
}

/** One spine: its key (its place in the order the spines are read in), its declared ends and its runs. */
export interface RegionSpine {
  readonly key: string;
  readonly ends: 'round' | 'square';
  readonly runs: readonly RegionRun[];
}

/** What the exact region is made of (see the module comment). */
export interface RegionRecord {
  readonly rings: readonly (readonly LatticePoint[])[];
  readonly spines: readonly RegionSpine[];
  readonly through: readonly RegionSpine[];
}

// ---- the parts of a spine ----------------------------------------------------------------------------------------------

interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

function boxOf(rings: readonly (readonly LatticePoint[])[]): Box {
  const b: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const r of rings) {
    for (const q of r) {
      if (q.x < b.x0) b.x0 = q.x;
      if (q.y < b.y0) b.y0 = q.y;
      if (q.x > b.x1) b.x1 = q.x;
      if (q.y > b.y1) b.y1 = q.y;
    }
  }
  return b;
}

/** Does q stand straight-through on the line a–b: within the hot pixel of it, its foot strictly between a and b? */
function between(a: LatticePoint, q: LatticePoint, b: LatticePoint): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  if (!(l2 > 0)) return false;
  const o = orient2d(a.x, a.y, b.x, b.y, q.x, q.y);
  if (o * o > HOT_PIXEL_CM * HOT_PIXEL_CM * l2) return false;
  const dot = (q.x - a.x) * dx + (q.y - a.y) * dy;
  return dot > 0 && dot < l2;
}

/** Where q's foot stands on a–b, as a share of its length from a (0 where a and b are one point). */
function footShare(a: LatticePoint, q: LatticePoint, b: LatticePoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  return l2 > 0 ? (divScaled((q.x - a.x) * dx + (q.y - a.y) * dy, l2, 'length') ?? 0) : 0;
}

/**
 * A run without its straight-through vertices: a vertex within the hot pixel of the line between the kept vertices
 * round it, strictly between them, whose half-width is the line's own there. Greedy from each kept vertex; an open run
 * keeps its two ends, a closed one is walked from its first vertex that turns; a closed run that would keep fewer than
 * three is kept whole.
 */
function straightRun(run: RegionRun): RegionRun {
  const n = run.points.length;
  if (n < 3) return run;
  const straight = (a: number, i: number, b: number): boolean => {
    const [p, q, r] = [run.points[a], run.points[i], run.points[b]];
    return between(p, q, r) && Math.abs(run.hw[a] + footShare(p, q, r) * (run.hw[b] - run.hw[a]) - run.hw[i]) <= HOT_PIXEL_CM;
  };
  let turn = 0;
  if (run.closed) {
    while (turn < n && straight((turn + n - 1) % n, turn, (turn + 1) % n)) turn += 1;
    if (turn === n) return run;
  }
  const kept: number[] = [turn];
  const last = run.closed ? n : n - 1;
  let i = 0;
  while (i < last) {
    let j = i + 1;
    for (let k = i + 2; k <= last; k += 1) {
      let all = true;
      for (let m = i + 1; m < k && all; m += 1) all = straight((turn + i) % n, (turn + m) % n, (turn + k) % n);
      if (!all) break;
      j = k;
    }
    if (j < n) kept.push((turn + j) % n);
    i = j;
  }
  if (kept.length === n || (run.closed && kept.length < 3)) return run;
  return { points: kept.map((k) => run.points[k]), hw: kept.map((k) => run.hw[k]), closed: run.closed, junction: run.junction };
}

/** An open run's parts with its declared ends, less the cap of an end that stands on another line. */
function capped(points: readonly LatticePoint[], hw: readonly number[], ends: 'round' | 'square', flatStart: boolean, flatEnd: boolean): KernelResult<Ring[]> {
  // (the declared parts first, also where neither cap is kept: a cap off the lattice is a refusal either way)
  const declared = bufferParts([points], hw, 'round', ends);
  if (!declared.ok || (!flatStart && !flatEnd)) return declared;
  const flat = bufferParts([points], hw, 'round', 'flat');
  if (!flat.ok || (flatStart && flatEnd)) return flat;
  // the declared parts are [the start's cap?, …the flat ones, the end's cap?]
  const d = declared.value;
  const f = flat.value;
  const extra = d.length - f.length;
  const same = extra > 0 && f.length > 0 && d[0].length === f[0].length && d[0].every((q, i) => q.x === f[0][i].x && q.y === f[0][i].y);
  const atStart = extra > 0 && !same;
  const out = f.slice();
  if (!flatStart && atStart) out.unshift(d[0]);
  if (!flatEnd && extra - (atStart ? 1 : 0) > 0) out.push(d[d.length - 1]);
  return ok(out);
}

/** Every part of a spine's buffer that can reach the box, appended to `out`: each run's stretches near it, buffered; null, or the refusal. */
function spineParts(s: RegionSpine, box: Box, out: Ring[]): Extract<KernelResult<Ring[]>, { ok: false }> | null {
  for (const given of s.runs) {
    const run = straightRun(given);
    const n = run.points.length;
    const segs = run.closed ? n : n - 1;
    if (segs < 1) continue;
    const near: boolean[] = [];
    for (let k = 0; k < segs; k += 1) {
      const a = run.points[k];
      const b = run.points[(k + 1) % n];
      const reach = 2 * Math.max(run.hw[k], run.hw[(k + 1) % n]) + SAGITTA_CM + 4;
      near.push(Math.max(a.x, b.x) >= box.x0 - reach && Math.min(a.x, b.x) <= box.x1 + reach && Math.max(a.y, b.y) >= box.y0 - reach && Math.min(a.y, b.y) <= box.y1 + reach);
    }
    const stretches: number[][] = [];
    const whole = run.closed && near.every(Boolean);
    if (whole) {
      // a ring: once round and on over its first segment again, with flat ends, so every vertex is a join
      stretches.push([...run.points.map((_, i) => i), 0, n > 1 ? 1 : 0]);
    } else {
      const start = run.closed ? (near.indexOf(false) + 1) % segs : 0;
      let cur: number[] | null = null;
      for (let j = 0; j < segs; j += 1) {
        const k = (start + j) % segs;
        if (near[k]) {
          if (cur === null) {
            cur = [k];
            stretches.push(cur);
          }
          cur.push((k + 1) % n);
        } else cur = null;
      }
    }
    for (const at of stretches) {
      const points = at.map((i) => run.points[i]);
      const hw = at.map((i) => run.hw[i]);
      const parts = run.closed
        ? bufferParts([points], hw, 'round', whole ? 'flat' : 'round')
        : capped(points, hw, s.ends, at[0] === 0 && run.junction[0], at[at.length - 1] === n - 1 && run.junction[1]);
      if (!parts.ok) return parts;
      for (const q of parts.value) out.push(q);
    }
  }
  return null;
}

// ---- which spines reach, and the ring rule -----------------------------------------------------------------------------

/** Does p stand nearer than √r2 to the segment a–b (the foot in doubles, as the older form reads it)? */
function nearer(p: LatticePoint, a: LatticePoint, b: LatticePoint, r2: number): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, footShare(a, p, b)));
  const ex = p.x - (a.x + t * dx);
  const ey = p.y - (a.y + t * dy);
  return ex * ex + ey * ey < r2;
}

/**
 * Does the spine's buffer reach into the region: does a segment of it meet a ring's edge, or come nearer to one than its
 * larger end half-width (half as much again at an open run's end declared square)?
 */
function reaches(s: RegionSpine, rings: readonly Ring[]): boolean {
  if (rings.length === 0) return false;
  const box = boxOf(rings);
  for (const run of s.runs) {
    const n = run.points.length;
    const segs = run.closed ? n : n - 1;
    for (let k = 0; k < segs; k += 1) {
      const a = run.points[k];
      const b = run.points[(k + 1) % n];
      const atEnd = !run.closed && (k === 0 || k === segs - 1);
      const r = Math.max(run.hw[k], run.hw[(k + 1) % n]) * (atEnd && s.ends === 'square' ? 1.5 : 1);
      if (!(r > 0)) continue;
      if (Math.max(a.x, b.x) < box.x0 - r || Math.min(a.x, b.x) > box.x1 + r || Math.max(a.y, b.y) < box.y0 - r || Math.min(a.y, b.y) > box.y1 + r) continue;
      const r2 = r * r;
      // an edge more than a centimetre beyond the reach neither meets the segment nor is near it
      const x0 = Math.min(a.x, b.x) - r - 1;
      const x1 = Math.max(a.x, b.x) + r + 1;
      const y0 = Math.min(a.y, b.y) - r - 1;
      const y1 = Math.max(a.y, b.y) + r + 1;
      for (const ring of rings) {
        for (let i = 0; i < ring.length; i += 1) {
          const c = ring[i];
          const d = ring[i + 1 === ring.length ? 0 : i + 1];
          if ((c.x < x0 && d.x < x0) || (c.x > x1 && d.x > x1) || (c.y < y0 && d.y < y0) || (c.y > y1 && d.y > y1)) continue;
          if (segmentsMeet(a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y)) return true;
          if (nearer(c, a, b, r2) || nearer(d, a, b, r2) || nearer(a, c, d, r2) || nearer(b, c, d, r2)) return true;
        }
      }
    }
  }
  return false;
}

/** Do the segments cross properly: each one's ends strictly either side of the other's line (exact)? */
function crossProperly(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): boolean {
  const o1 = orient2d(ax, ay, bx, by, cx, cy);
  const o2 = orient2d(ax, ay, bx, by, dx, dy);
  if (!((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0))) return false;
  const o3 = orient2d(cx, cy, dx, dy, ax, ay);
  const o4 = orient2d(cx, cy, dx, dy, bx, by);
  return (o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0);
}

/** Is q in the part or on its boundary? */
function inOrOn(part: Ring, q: LatticePoint): boolean {
  let w = 0;
  for (let k = 0; k < part.length; k += 1) {
    const a = part[k];
    const b = part[k + 1 === part.length ? 0 : k + 1];
    const o = orient2d(a.x, a.y, b.x, b.y, q.x, q.y);
    if (o === 0 && q.x >= Math.min(a.x, b.x) && q.x <= Math.max(a.x, b.x) && q.y >= Math.min(a.y, b.y) && q.y <= Math.max(a.y, b.y)) return true;
    if (a.y <= q.y) {
      if (b.y > q.y && o > 0) w += 1;
    } else if (b.y <= q.y && o < 0) w -= 1;
  }
  return w !== 0;
}

/** Does one of the parts hold the closed chain: every vertex in it or on it, no edge crossing one of its edges properly? */
function coveredBy(parts: readonly Ring[], chain: readonly LatticePoint[]): boolean {
  const n = chain.length;
  return parts.some((part) => {
    if (part.length < 3 || !chain.every((q) => inOrOn(part, q))) return false;
    for (let i = 0; i < n; i += 1) {
      const a = chain[i];
      const b = chain[i + 1 === n ? 0 : i + 1];
      for (let k = 0; k < part.length; k += 1) {
        const c = part[k];
        const d = part[k + 1 === part.length ? 0 : k + 1];
        if (crossProperly(a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y)) return false;
      }
    }
    return true;
  });
}

/**
 * THE RING RULE: the ring without each maximal run of consecutive vertices that stand straight-through between the kept
 * vertices round it and whose polygon with them one part holds. Greedy from the ring's first vertex that cannot go
 * alone; a ring that would keep fewer than three, or whose every vertex could go alone, is kept whole. The ring itself
 * where nothing goes.
 */
function ringRule(ring: readonly LatticePoint[], parts: readonly Ring[]): readonly LatticePoint[] {
  const n = ring.length;
  if (n < 4 || parts.length === 0) return ring;
  const goes = (a: number, span: number): boolean => {
    const b = (a + span) % n;
    for (let s = 1; s < span; s += 1) if (!between(ring[a], ring[(a + s) % n], ring[b])) return false;
    const chain: LatticePoint[] = [];
    for (let s = 0; s <= span; s += 1) chain.push(ring[(a + s) % n]);
    return coveredBy(parts, chain);
  };
  let start = 0;
  while (start < n && goes((start + n - 1) % n, 2)) start += 1;
  if (start === n) return ring;
  const keeps = new Uint8Array(n);
  let count = 0;
  let at = 0;
  while (at < n) {
    keeps[(start + at) % n] = 1;
    count += 1;
    let j = at + 1;
    for (let k = at + 2; k <= n && goes((start + at) % n, k - at); k += 1) j = k;
    at = j;
  }
  if (count < 3 || count === n) return ring;
  return ring.filter((_, i) => keeps[i] === 1);
}

// ---- the arrangement ---------------------------------------------------------------------------------------------------

/** 2²³: a lattice coordinate's bound. */
const SPAN = 8_388_608;
/** 2²⁴: a point key's stride (a coordinate plus 2²³ lies in [0, 2²⁴)). */
const STRIDE = 16_777_216;

/** A lattice point's key, in the order x, then y. */
function keyOf(x: number, y: number): number {
  return (x + SPAN) * STRIDE + (y + SPAN);
}

/** Two numbers in their order. */
function ascending(a: number, b: number): number {
  return a - b;
}

/**
 * c + d · num ÷ den rounded to the nearest integer, a half away from zero (§3.2), exactly: for integers with |c|, |d|
 * below 2²⁴, 0 ≤ num ÷ den ≤ 1 and |num|, |den| below 2⁵¹. The double lies within 1e-8 of the exact value, so it decides
 * wherever it stands farther than 1e-6 from a half; there the half itself is asked in BigInt.
 */
export function roundedAlong(c: number, d: number, num: number, den: number): number {
  const t = divScaled(num, den, 'area');
  check(t !== null, 'exactRegionOfRecord: a point along a segment of no length');
  const v = c + d * t;
  const size = Math.abs(v);
  const floor = Math.floor(size);
  if (Math.abs(size - floor - 0.5) > 1e-6) return roundHalfAway(v);
  // |c·den + d·num| ⁄ |den| ≥ floor + ½ ?
  const exact = BigInt(c) * BigInt(den) + BigInt(d) * BigInt(num);
  const top = 2n * (exact < 0n ? -exact : exact);
  const bottom = BigInt(Math.abs(den));
  const k = top >= (2n * BigInt(floor) + 1n) * bottom ? floor + 1 : floor;
  return (v < 0 ? -k : k) + 0;
}

/**
 * Does the segment a–b meet the hot pixel of the lattice point c: the square of the points that round half away to it,
 * per axis [c − ½, c + ½) for c > 0, (c − ½, c + ½] for c < 0 and (−½, ½) for 0? The segment's parameter interval inside
 * it, on doubled coordinates (exact: integers below 2²⁶, products below 2⁵²).
 */
function meetsPixel(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): boolean {
  let ln = 0;
  let ld = 1;
  let lIn = true;
  let hn = 1;
  let hd = 1;
  let hIn = true;
  for (let axis = 0; axis < 2; axis += 1) {
    const A = 2 * (axis === 0 ? ax : ay);
    const B = 2 * (axis === 0 ? bx : by);
    const C = 2 * (axis === 0 ? cx : cy);
    const lowIn = C > 0;
    const highIn = C < 0;
    const d = B - A;
    if (d === 0) {
      if (!((lowIn ? C - 1 <= A : C - 1 < A) && (highIn ? A <= C + 1 : A < C + 1))) return false;
      continue;
    }
    const den = Math.abs(d);
    const enter = d > 0 ? C - 1 - A : A - C - 1;
    const leave = d > 0 ? C + 1 - A : A - C + 1;
    const enterIn = d > 0 ? lowIn : highIn;
    const leaveIn = d > 0 ? highIn : lowIn;
    const later = enter * ld - ln * den;
    if (later > 0 || (later === 0 && !enterIn)) {
      ln = enter;
      ld = den;
      lIn = enterIn;
    }
    const sooner = leave * hd - hn * den;
    if (sooner < 0 || (sooner === 0 && !leaveIn)) {
      hn = leave;
      hd = den;
      hIn = leaveIn;
    }
  }
  const span = ln * hd - hn * ld;
  return span < 0 || (span === 0 && lIn && hIn);
}

/** The segments' order in a sweep by x: their indices by their lower x. */
function sweepOrder(n: number, x0: (i: number) => number): Int32Array {
  const keys = new Float64Array(n);
  for (let i = 0; i < n; i += 1) keys[i] = (x0(i) + SPAN) * STRIDE + i;
  keys.sort(ascending);
  const order = new Int32Array(n);
  for (let k = 0; k < n; k += 1) order[k] = keys[k] % STRIDE;
  return order;
}

/** Do no two of the m pieces (their ends' ids, the pixels sorted by x) cross properly? */
function planar(m: number, from: Int32Array, to: Int32Array, hx: Float64Array, hy: Float64Array): boolean {
  const order = sweepOrder(m, (e) => Math.min(hx[from[e]], hx[to[e]]));
  for (let k = 0; k < m; k += 1) {
    const ax = hx[from[order[k]]];
    const ay = hy[from[order[k]]];
    const bx = hx[to[order[k]]];
    const by = hy[to[order[k]]];
    const x1 = Math.max(ax, bx);
    // a piece's lower-y end comes first (`from`)
    for (let j = k + 1; j < m; j += 1) {
      const p = from[order[j]];
      const q = to[order[j]];
      if (hx[p] >= x1 && hx[q] >= x1) break;
      if (hy[q] <= ay || hy[p] >= by) continue;
      if (crossProperly(ax, ay, bx, by, hx[p], hy[p], hx[q], hy[q])) return false;
    }
  }
  return true;
}

/** A ring without its zero-width spikes: a vertex where it turns back exactly along itself is dropped, again until none is left. */
function unspiked(ring: Ring): Ring {
  const pts = ring.slice();
  let i = 0;
  while (pts.length >= 3 && i < pts.length) {
    const n = pts.length;
    const a = pts[(i + n - 1) % n];
    const v = pts[i];
    const b = pts[(i + 1) % n];
    if (orient2d(a.x, a.y, v.x, v.y, b.x, b.y) === 0 && (v.x - a.x) * (b.x - v.x) + (v.y - a.y) * (b.y - v.y) < 0) {
      pts.splice(i, 1);
      i = 0;
    } else i += 1;
  }
  return canonicalRing(pts);
}

/** The rings verbatim, where no part takes anything from them: the outer one, then the holes, each canonical. */
function ownRings(rings: readonly (readonly LatticePoint[])[]): Ring[] {
  return [canonicalRing(rings[0]), ...rings.slice(1).map(canonicalRing).sort(compareRings)];
}

/** The region inside `rings` (non-zero winding) and inside no part (the parts' windings summed 0), as canonical rings (see the module comment). */
function arrange(rings: readonly (readonly LatticePoint[])[], parts: readonly Ring[]): Ring[] {
  if (parts.length === 0) return ownRings(rings);

  // the original segments: a → b, and whether a part's
  let room = 0;
  for (const r of rings) room += r.length;
  for (const r of parts) room += r.length;
  const AX = new Float64Array(room);
  const AY = new Float64Array(room);
  const BX = new Float64Array(room);
  const BY = new Float64Array(room);
  const ofPart = new Uint8Array(room);
  let n = 0;
  const enter = (r: readonly LatticePoint[], part: number): void => {
    for (let i = 0; i < r.length; i += 1) {
      const a = r[i];
      const b = r[i + 1 === r.length ? 0 : i + 1];
      if (a.x === b.x && a.y === b.y) continue;
      AX[n] = a.x;
      AY[n] = a.y;
      BX[n] = b.x;
      BY[n] = b.y;
      ofPart[n] = part;
      n += 1;
    }
  };
  for (const r of rings) enter(r, 0);
  for (const r of parts) enter(r, 1);

  // the hot pixels: every vertex, every rounded proper crossing
  const hot: number[] = [];
  // (every ring is closed, so each segment's end is the next one's start)
  for (let s = 0; s < n; s += 1) hot.push(keyOf(AX[s], AY[s]));
  const order = sweepOrder(n, (s) => Math.min(AX[s], BX[s]));
  for (let k = 0; k < n; k += 1) {
    const s = order[k];
    const ax = AX[s];
    const ay = AY[s];
    const bx = BX[s];
    const by = BY[s];
    const x1 = Math.max(ax, bx);
    const y0 = Math.min(ay, by);
    const y1 = Math.max(ay, by);
    for (let j = k + 1; j < n; j += 1) {
      const u = order[j];
      const cx = AX[u];
      const dx = BX[u];
      if (cx > x1 && dx > x1) break;
      const cy = AY[u];
      const dy = BY[u];
      if ((cy < y0 && dy < y0) || (cy > y1 && dy > y1)) continue;
      if (!crossProperly(ax, ay, bx, by, cx, cy, dx, dy)) continue;
      const o3 = orient2d(cx, cy, dx, dy, ax, ay);
      const den = o3 - orient2d(cx, cy, dx, dy, bx, by);
      hot.push(keyOf(roundedAlong(ax, bx - ax, o3, den), roundedAlong(ay, by - ay, o3, den)));
    }
  }
  const sorted = Float64Array.from(hot).sort(ascending);
  let H = 0;
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] === sorted[i - 1]) continue;
    sorted[H] = sorted[i];
    H += 1;
  }
  const hx = new Float64Array(H);
  const hy = new Float64Array(H);
  for (let i = 0; i < H; i += 1) {
    const y = sorted[i] % STRIDE;
    hy[i] = y - SPAN;
    hx[i] = (sorted[i] - y) / STRIDE - SPAN;
  }
  /** The first pixel at or right of x. */
  const firstAt = (x: number): number => {
    let lo = 0;
    let hi = H;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (hx[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  /** Does pixel a stand before pixel b by y, then x? */
  const before = (a: number, b: number): boolean => hy[a] < hy[b] || (hy[a] === hy[b] && hx[a] < hx[b]);

  // the rounded pieces: each one's lower end, its other end, the traversals from the first to the second
  const rawFrom: number[] = [];
  const rawTo: number[] = [];
  const rawRing: number[] = [];
  const rawPart: number[] = [];
  const lay = (a: number, b: number, part: number): void => {
    const up = before(a, b);
    rawFrom.push(up ? a : b);
    rawTo.push(up ? b : a);
    const w = up ? 1 : -1;
    rawRing.push(part === 0 ? w : 0);
    rawPart.push(part === 0 ? 0 : w);
  };
  const met: number[] = [];
  const along: number[] = [];
  for (let s = 0; s < n; s += 1) {
    const ax = AX[s];
    const ay = AY[s];
    const bx = BX[s];
    const by = BY[s];
    const dx = bx - ax;
    const dy = by - ay;
    const x1 = Math.max(ax, bx) + 1;
    const y0 = Math.min(ay, by) - 1;
    const y1 = Math.max(ay, by) + 1;
    // a met pixel's centre is within √½ of the segment's line; ¾ leaves room for the doubles
    const bound = 0.75 * (dx * dx + dy * dy);
    met.length = 0;
    along.length = 0;
    for (let i = firstAt(Math.min(ax, bx) - 1); i < H && hx[i] <= x1; i += 1) {
      const y = hy[i];
      if (y < y0 || y > y1) continue;
      const o = dx * (y - ay) - dy * (hx[i] - ax);
      if (o * o > bound) continue;
      if (!meetsPixel(ax, ay, bx, by, hx[i], y)) continue;
      const t = hx[i] * dx + y * dy;
      let j = met.length;
      met.push(i);
      along.push(t);
      while (j > 0 && along[j - 1] > t) {
        met[j] = met[j - 1];
        along[j] = along[j - 1];
        j -= 1;
      }
      met[j] = i;
      along[j] = t;
    }
    for (let i = 0; i + 1 < met.length; i += 1) lay(met[i], met[i + 1], ofPart[s]);
  }

  // coincident pieces as one: bucketed by their lower end, matched by the other; those of no winding dropped
  const raw = rawFrom.length;
  const head = new Int32Array(H + 1);
  for (let e = 0; e < raw; e += 1) head[rawFrom[e] + 1] += 1;
  for (let v = 0; v < H; v += 1) head[v + 1] += head[v];
  const fill = head.slice();
  const from = new Int32Array(raw);
  const to = new Int32Array(raw);
  const w0 = new Int32Array(raw);
  const w1 = new Int32Array(raw);
  for (let e = 0; e < raw; e += 1) {
    const v = rawFrom[e];
    let i = head[v];
    while (i < fill[v] && to[i] !== rawTo[e]) i += 1;
    if (i === fill[v]) {
      from[i] = v;
      to[i] = rawTo[e];
      fill[v] += 1;
    }
    w0[i] += rawRing[e];
    w1[i] += rawPart[e];
  }
  let m = 0;
  for (let v = 0; v < H; v += 1) {
    for (let i = head[v]; i < fill[v]; i += 1) {
      if (w0[i] === 0 && w1[i] === 0) continue;
      from[m] = from[i];
      to[m] = to[i];
      w0[m] = w0[i];
      w1[m] = w1[i];
      m += 1;
    }
  }
  if (m === 0) return [];
  check(planar(m, from, to, hx, hy), 'exactRegionOfRecord: two rounded pieces cross off a hot pixel');

  // half-edge 2e runs from[e] → to[e], 2e + 1 back; each vertex's outgoing ones counter-clockwise
  const E = 2 * m;
  const org = new Int32Array(E);
  for (let e = 0; e < m; e += 1) {
    org[2 * e] = from[e];
    org[2 * e + 1] = to[e];
  }
  const first = new Int32Array(H + 1);
  for (let h = 0; h < E; h += 1) first[org[h] + 1] += 1;
  for (let v = 0; v < H; v += 1) first[v + 1] += first[v];
  const list = new Int32Array(E);
  const taken = first.slice();
  const precedes = (g: number, h: number): boolean => {
    const v = org[g];
    const gx = hx[org[g ^ 1]] - hx[v];
    const gy = hy[org[g ^ 1]] - hy[v];
    const kx = hx[org[h ^ 1]] - hx[v];
    const ky = hy[org[h ^ 1]] - hy[v];
    const side = halfPlaneOf(gx, gy) - halfPlaneOf(kx, ky);
    return side !== 0 ? side < 0 : gx * ky - gy * kx > 0;
  };
  for (let h = 0; h < E; h += 1) {
    const v = org[h];
    let j = taken[v];
    while (j > first[v] && precedes(h, list[j - 1])) {
      list[j] = list[j - 1];
      j -= 1;
    }
    list[j] = h;
    taken[v] += 1;
  }
  // next(h): at h's end, the outgoing half-edge clockwise after h's twin (the face on h's left goes on along it)
  const next = new Int32Array(E);
  for (let v = 0; v < H; v += 1) {
    const s = first[v];
    const t = first[v + 1];
    for (let i = s; i < t; i += 1) next[list[i] ^ 1] = list[i === s ? t - 1 : i - 1];
  }

  // the face cycles and their left windings
  const cycle = new Int32Array(E).fill(-1);
  const starts: number[] = [];
  for (let h0 = 0; h0 < E; h0 += 1) {
    if (cycle[h0] >= 0) continue;
    let h = h0;
    do {
      cycle[h] = starts.length;
      h = next[h];
    } while (h !== h0);
    starts.push(h0);
  }
  const C = starts.length;
  const inRing = new Int32Array(C);
  const inPart = new Int32Array(C);
  const read = new Uint8Array(C);
  const stack: number[] = [];
  for (let c = 0; c < C; c += 1) {
    if (read[c] === 1) continue;
    // a ray towards +x from the midpoint of the cycle's first half-edge (doubled coordinates): the lowest of its connected
    // part, so a piece's forward one
    const h = starts[c];
    const a = org[h];
    const b = org[h ^ 1];
    const mx = hx[a] + hx[b];
    const my = hy[a] + hy[b];
    let r0 = 0;
    let r1 = 0;
    for (let e = 0; e < m; e += 1) {
      // (a piece runs from its lower end: it crosses upward or, level, never)
      if (e === h >> 1 || 2 * hy[from[e]] > my || 2 * hy[to[e]] <= my) continue;
      if (orient2d(2 * hx[from[e]], 2 * hy[from[e]], 2 * hx[to[e]], 2 * hy[to[e]], mx, my) > 0) {
        r0 += w0[e];
        r1 += w1[e];
      }
    }
    // the piece itself, where it is not level: the ray leaves from its right side, and the winding asked is its left's
    if (hy[b] > hy[a]) {
      r0 += w0[h >> 1];
      r1 += w1[h >> 1];
    }
    inRing[c] = r0;
    inPart[c] = r1;
    read[c] = 1;
    stack.push(c);
    while (stack.length > 0) {
      const z = stack.pop() as number;
      let g = starts[z];
      do {
        const o = cycle[g ^ 1];
        const sign = (g & 1) === 0 ? 1 : -1;
        const o0 = inRing[z] - sign * w0[g >> 1];
        const o1 = inPart[z] - sign * w1[g >> 1];
        if (read[o] === 0) {
          inRing[o] = o0;
          inPart[o] = o1;
          read[o] = 1;
          stack.push(o);
        } else check(inRing[o] === o0 && inPart[o] === o1, 'exactRegionOfRecord: the windings either side of an edge do not differ by its own');
        g = next[g];
      } while (g !== starts[z]);
    }
  }

  // the kept region's boundary, from its half-edges in lattice order
  const kept = (h: number): boolean => inRing[cycle[h]] !== 0 && inPart[cycle[h]] === 0;
  const boundary = new Uint8Array(E);
  const B: number[] = [];
  const leaving = new Uint8Array(H);
  const touch = new Set<number>();
  for (let h = 0; h < E; h += 1) {
    if (!kept(h) || kept(h ^ 1)) continue;
    boundary[h] = 1;
    B.push(h);
    const v = org[h];
    if (leaving[v] === 1) touch.add(keyOf(hx[v], hy[v]));
    leaving[v] = 1;
  }
  const inOrder = (u: number, v: number): number => hy[u] - hy[v] || hx[u] - hx[v];
  B.sort((g, h) => inOrder(org[g], org[h]) || inOrder(org[g ^ 1], org[h ^ 1]));
  const done = new Uint8Array(E);
  const out: Ring[] = [];
  for (const h0 of B) {
    if (done[h0] === 1) continue;
    const vs: number[] = [];
    let h = h0;
    // (h leaves a kept side on its left and none on its right, so turning about its end from the kept side meets a
    // boundary half-edge before it comes back to h; no two arrive at one, so the walk closes)
    do {
      done[h] = 1;
      vs.push(org[h]);
      let g = next[h];
      while (boundary[g] === 0) g = next[g ^ 1];
      h = g;
    } while (h !== h0);
    for (const loop of simpleLoops(vs)) {
      const ring = dropStraight(
        loop.map((v) => ({ x: hx[v], y: hy[v] }) as LatticePoint),
        (q) => touch.has(keyOf(q.x, q.y)),
      );
      if (ring.length < 3 || area2(ring) === 0) continue;
      const plain = unspiked(canonicalRing(ring));
      if (plain.length >= 3 && area2(plain) !== 0) out.push(plain);
    }
  }
  return out.sort(compareRings);
}

// ---- the region of a record --------------------------------------------------------------------------------------------

/**
 * §3.7's exact region of a plain record (see the module comment): the rings less the buffers of the edge spines and of the
 * `through` spines that reach them, canonical; [] where nothing is left. Refuses only where `bufferParts` refuses, with
 * its code and detail (a part off the lattice: E_OUT_OF_RANGE `buffer`). Writes nothing and keeps nothing between calls.
 */
export function exactRegionOfRecord(r: RegionRecord): KernelResult<readonly Ring[]> {
  if (r.rings.length === 0) return ok([]);
  const box = boxOf(r.rings);
  const parts: Ring[] = [];
  const byKey = r.spines.slice().sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  for (const s of byKey) {
    const refused = spineParts(s, box, parts);
    if (refused !== null) return refused;
  }
  const alone = r.through.length === 0 ? null : arrange(r.rings, parts);
  let reached = false;
  if (alone !== null) {
    for (const s of r.through) {
      if (!reaches(s, alone)) continue;
      reached = true;
      const refused = spineParts(s, box, parts);
      if (refused !== null) return refused;
    }
  }
  const rings = r.rings.map((q) => ringRule(q, parts));
  if (alone !== null && !reached && rings.every((q, i) => q === r.rings[i])) return ok(alone);
  return ok(arrange(rings, parts));
}
