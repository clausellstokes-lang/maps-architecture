// The one exact pass (§3.7 *Decision*; §3.2 (1), (3), (8); Hobby's snap rounding; Guibas and Marimont's hot pixels).
// M0-a-08, hardening rounds S6 (Q222, Q133's sub-class A) and S7 (Q260, Q83, Q133).
//
// THE ONE REGION ENGINE. `cutRegion` gives the region the operands' winding numbers select as lattice rings, with no
// arena, no attraction and no insertion: every input segment is cut in one pass on integers. `booleans`, `buffer`,
// `offsetFace` and `insetRing` read it through `regionOf` (one reader, one ring set), `tileRings` with one reader a ring,
// and kerb.ts's `exactRegion` with the reader 'inside the rings and inside no part'.
//
// WHAT A RESULT IS. A set of lattice rings — outer rings counter-clockwise, holes clockwise, each simple, no two of them
// crossing or sharing an edge — that is exact within the hot pixel: every boundary point stands within one unit cell of
// the exact region's boundary. It MAY HOLD AN EDGE SHORTER THAN `minEdge`: attraction, placement, `minEdge` and
// clearance are `insertChain`'s, and what enters an arena goes through it.
//
// THE STEPS. (a) Every segment of every ring, a repeated point dropped, with its operand; two copies of one segment are
// one, their windings summed. (b) The HOT CELLS: the unit cells round every input vertex and round every proper crossing
// of two segments, the crossing rounded once to its nearest lattice point as `snap` rounds (a half away from zero).
// (c) Every segment led through the centres of the hot cells it meets, in order along it. (d) Equal pieces merged, their
// windings summed per operand, a piece no operand winds along dropped. (e) The next edge round each vertex by exact
// angular order; per connected part one ray gives its outer cycle's winding numbers, and stepping across the edges gives
// every other cycle's. (f) Per reader, the kept side's boundary traced, cut where it meets a vertex twice, its
// straight-through vertices dropped but those the rule names, rings of no area removed, and each ring put in its
// canonical start and the rings in their canonical order (winding.ts's own functions, one copy of each).
//
// NO DECISION READS THE INPUT'S ORDER. The segments are sorted by their two points before anything is decided, the hot
// cells by their centres and the pieces by their ends: the operands' rings permuted, or started at another vertex, give
// the same bytes.
//
// WHY THE PIECES MEET ONLY AT THEIR ENDS. No hot centre lies inside a piece. Let a segment S meet the cells of h₁ and
// then h₂ at p₁ and p₂ and be led from h₁ straight to h₂, and let the hot centre h = (1 − λ)h₁ + λh₂, 0 < λ < 1, lie on
// that piece. The point p = (1 − λ)p₁ + λp₂ is on S between p₁ and p₂, and p − h = (1 − λ)(p₁ − h₁) + λ(p₂ − h₂): a mean
// of two offsets, each within a unit cell about 0, so p is in the closed cell of h; on a side of it only where both
// offsets are on that side, and then h₁ and h₂ — whose cells own that side — stand on one side of the axis, so h does
// and its cell owns the side too. So S meets h's cell between h₁'s and h₂'s, and would have been led through h. Two
// pieces along one line therefore share a whole piece or at most an end; that two pieces never cross elsewhere is the
// snap-rounding theorem (each crossing of two segments has its hot cell, and a segment moves within the cells only).
//
// THE CHECKS, in every build (hardening round S7). The theorem is checked, not trusted: `piecesCross` reads the pieces
// before any walk, for a trace of pieces that cross gives a wrong region without a word. The two walks are bounded: a
// face's cycle takes at most one step a piece, for the two sides of a piece have different windings (a piece no operand
// winds along is dropped), and a boundary walk, the turns round its vertices counted, at most four steps a half-edge.
// A check that fails is a defect of this engine, never the input's: `cutRegion` returns it E_INVARIANT with the check's
// text (`ENGINE_REFUSALS`) and never throws it.
import { distinctRing, halfPlaneOf } from '../num/exact.js';
import { area2, err, ok, orient2d, ratio, type KernelResult } from '../num/index.js';
import { offLattice } from '../geom/common.js';
import { check } from '../tx/state.js';
import type { Cm, LatticePoint } from '../types/index.js';
import { canonicalRing, compareRings, dropStraight, simpleLoops, type Ring } from './winding.js';

/** Reads one side's winding numbers, one per operand: is it in the region? The unbounded outside (all 0) never is. */
export type WindingReader = (w: ArrayLike<number>) => boolean;

const CYCLE_OPEN = 'cutRegion: a face cycle that does not close';
const BOUNDARY_OPEN = 'cutRegion: the kept boundary does not close';
const PIECES_CROSS = 'cutRegion: two pieces cross at no vertex';

/** The engine's own checks, verbatim: the detail of its E_INVARIANT (the module comment). */
export const ENGINE_REFUSALS: readonly string[] = Object.freeze([CYCLE_OPEN, BOUNDARY_OPEN, PIECES_CROSS]);

/**
 * Which straight-through vertices stay: `boundary` — those where the kept boundary meets itself, so every ring through
 * the point has it (C-0206 (1); the booleans, the buffers and the offsets) —; `thirdEdge` — those where any third edge
 * of the cut meets, so rings that share a side share it vertex for vertex (C-0212; tiles).
 */
export type StraightRule = 'boundary' | 'thirdEdge';

/** How near a crossing's coordinate may stand to a half before its rounding is decided in BigInt (the bound: `roundAt`). */
const NEAR_HALF = 1e-6;

/**
 * The integer nearest base + step · num ÷ den, a half away from zero (`snap`'s rule), for 0 < num < den < 2⁴⁹ and
 * |base| < 2²³, |step| < 2²⁴, all integers. In doubles the quotient is within 2⁻⁵³ and its product with the step within
 * 2⁻²⁸ of the exact offset: farther than `NEAR_HALF` from a half they decide; nearer, 2 · num · step (< 2⁷⁴) is compared
 * with (2f + 1) · den (< 2⁷⁴) in BigInt, f the offset's floor, and an exact half goes by the sign of base + f + ½.
 */
function roundAt(base: number, step: number, num: number, den: number): number {
  const t = ratio(num, den, 'area');
  const v = (t.ok ? t.value : 0) * step;
  const f = Math.floor(v);
  const part = v - f;
  if (Math.abs(part - 0.5) > NEAR_HALF) return base + (part < 0.5 ? f : f + 1);
  const twice = 2n * BigInt(num) * BigInt(step);
  const half = BigInt(2 * f + 1) * BigInt(den);
  if (twice !== half) return base + (twice > half ? f + 1 : f);
  return base + (base + f >= 0 ? f + 1 : f);
}

/**
 * The proper crossing of a–b and c–d — each one's ends strictly on opposite sides of the other — rounded to its nearest
 * lattice point, or null where they do not cross so. Every orientation is a difference of two products below 2⁴⁸, so
 * below 2⁴⁹ and exact. The point is on both segments, so its rounding is on the lattice and both meet its cell.
 */
export function roundedCrossing(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): LatticePoint | null {
  const o1 = orient2d(ax, ay, bx, by, cx, cy);
  const o2 = orient2d(ax, ay, bx, by, dx, dy);
  if (!((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0))) return null;
  const o3 = orient2d(cx, cy, dx, dy, ax, ay);
  const o4 = orient2d(cx, cy, dx, dy, bx, by);
  if (!((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))) return null;
  // along a → b the signed distance from c–d runs from o3 to o4: it is 0 at o3 ÷ (o3 − o4), and |o3 − o4| = |b − a × d − c| < 2⁴⁹
  const num = Math.abs(o3);
  const den = Math.abs(o3 - o4);
  return { x: roundAt(ax, bx - ax, num, den) as Cm, y: roundAt(ay, by - ay, num, den) as Cm };
}

/**
 * Does the segment a–b meet the unit cell round the lattice point h? The cell holds the points `snap` rounds to h: a
 * coordinate c > 0 owns its low side (c − ½ rounds to c), c < 0 its high side, 0 neither. a, b and h are lattice
 * points and h within the segment's box (the caller's scan). Doubled, the cell's corner (±1, ±1) stands on the side
 * 2 · orient2d(a, b, h) ± |Δx| ± |Δy| of the line, below 2⁵¹: strictly between the extreme corners the line passes through
 * the cell's inside, and with h in the box so does the segment; at an extreme corner it touches that corner alone, which
 * the cell holds only where it owns both sides through it.
 */
export function meetsCell(ax: number, ay: number, bx: number, by: number, hx: number, hy: number): boolean {
  const dx = bx - ax;
  const dy = by - ay;
  const s = 2 * orient2d(ax, ay, bx, by, hx, hy);
  const reach = Math.abs(dx) + Math.abs(dy);
  if (s >= reach || s <= -reach) {
    if (s !== reach && s !== -reach) return false;
    if (reach === 0) return true; // a point: h itself, the box has no other
    // the corner (ex, ey) the line passes: Δx · ey − Δy · ex = −s, so ey runs against Δx and ex with Δy where s > 0
    const up = s > 0 ? 1 : -1;
    const ex = dy > 0 ? up : -up;
    const ey = dx > 0 ? -up : up;
    return ex * hx < 0 && ey * hy < 0;
  }
  return true;
}

/** The cut: its vertices (the hot centres, by x and then y) and its pieces, each from its lower vertex number to its higher. */
interface Cut {
  readonly k: number;
  readonly x: Float64Array;
  readonly y: Float64Array;
  readonly from: Int32Array;
  readonly to: Int32Array;
  /** Per piece e and operand j at e · k + j: the operand's traversals from → to less those back. */
  readonly net: Int32Array;
}

/** The input's distinct segments, each from its lower point (x, then y) to its higher, sorted by both, with their windings. */
function segmentsOf(operands: readonly (readonly (readonly LatticePoint[])[])[]): { n: number; xy: Float64Array; net: Int32Array } {
  const k = operands.length;
  const raw: number[] = []; // five numbers a segment: its two points and its operand, signed (1-based, − where it is turned)
  for (let j = 0; j < k; j += 1) {
    for (const ringIn of operands[j]) {
      const ring = distinctRing(ringIn);
      const n = ring.length;
      if (n < 2) continue;
      for (let i = 0; i < n; i += 1) {
        const a = ring[i];
        const b = ring[i + 1 === n ? 0 : i + 1];
        if (a.x < b.x || (a.x === b.x && a.y < b.y)) raw.push(a.x, a.y, b.x, b.y, j + 1);
        else raw.push(b.x, b.y, a.x, a.y, -(j + 1));
      }
    }
  }
  const order: number[] = [];
  for (let at = 0; at < raw.length; at += 5) order.push(at);
  const byPoints = (p: number, q: number): number => raw[p] - raw[q] || raw[p + 1] - raw[q + 1] || raw[p + 2] - raw[q + 2] || raw[p + 3] - raw[q + 3];
  order.sort(byPoints);
  const xy = new Float64Array(4 * order.length);
  const net = new Int32Array(k * order.length);
  let n = 0;
  for (let i = 0; i < order.length; i += 1) {
    const at = order[i];
    if (i === 0 || byPoints(order[i - 1], at) !== 0) {
      for (let c = 0; c < 4; c += 1) xy[4 * n + c] = raw[at + c];
      n += 1;
    }
    const j = raw[at + 4];
    net[(n - 1) * k + Math.abs(j) - 1] += j > 0 ? 1 : -1;
  }
  return { n, xy, net };
}

/** The hot centres: every segment's ends and every proper crossing rounded, sorted by x and then y, each once. */
function hotCentres(n: number, xy: Float64Array): { x: Float64Array; y: Float64Array } {
  const pts: number[] = [];
  for (let i = 0; i < 2 * n; i += 1) pts.push(xy[2 * i], xy[2 * i + 1]);
  // the segments stand by their lower x: a sweep over x keeps those the next one can still meet
  let open: number[] = [];
  for (let s = 0; s < n; s += 1) {
    const ax = xy[4 * s];
    const ay = xy[4 * s + 1];
    const bx = xy[4 * s + 2];
    const by = xy[4 * s + 3];
    const lo = Math.min(ay, by);
    const hi = Math.max(ay, by);
    const still: number[] = [];
    for (const t of open) {
      if (xy[4 * t + 2] < ax) continue;
      still.push(t);
      const cy = xy[4 * t + 1];
      const dy = xy[4 * t + 3];
      if (Math.max(cy, dy) < lo || Math.min(cy, dy) > hi) continue;
      const q = roundedCrossing(ax, ay, bx, by, xy[4 * t], cy, xy[4 * t + 2], dy);
      if (q !== null) pts.push(q.x, q.y);
    }
    still.push(s);
    open = still;
  }
  const order: number[] = [];
  for (let at = 0; at < pts.length; at += 2) order.push(at);
  order.sort((p, q) => pts[p] - pts[q] || pts[p + 1] - pts[q + 1]);
  const x: number[] = [];
  const y: number[] = [];
  for (const at of order) {
    const m = x.length;
    if (m > 0 && x[m - 1] === pts[at] && y[m - 1] === pts[at + 1]) continue;
    x.push(pts[at]);
    y.push(pts[at + 1]);
  }
  return { x: Float64Array.from(x), y: Float64Array.from(y) };
}

/** The first index whose x is at least v, over the ascending x. */
function firstAt(x: Float64Array, v: number): number {
  let lo = 0;
  let hi = x.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (x[mid] < v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * Every segment led through the hot cells it meets (steps (b) to (d)). Two cells the segment meets are apart in x or
 * in y, and it runs one way in both, so by x and then along its own way in y is the order in which it meets them.
 */
function cut(operands: readonly (readonly (readonly LatticePoint[])[])[]): Cut {
  const k = operands.length;
  const { n, xy, net: segNet } = segmentsOf(operands);
  const { x, y } = hotCentres(n, xy);
  const m = x.length;
  const low: number[] = []; // a piece's lower vertex number, its higher one and its segment, 1-based, − where the segment runs high to low
  const high: number[] = [];
  const seg: number[] = [];
  for (let s = 0; s < n; s += 1) {
    const ax = xy[4 * s];
    const ay = xy[4 * s + 1];
    const bx = xy[4 * s + 2];
    const by = xy[4 * s + 3];
    const lo = Math.min(ay, by);
    const hi = Math.max(ay, by);
    const met: number[] = [];
    let column = 0; // where the current x's run of `met` begins: turned round for a segment that runs down
    const turn = (): void => {
      if (by < ay) for (let i = column, j = met.length - 1; i < j; i += 1, j -= 1) [met[i], met[j]] = [met[j], met[i]];
      column = met.length;
    };
    for (let h = firstAt(x, ax); h < m && x[h] <= bx; h += 1) {
      if (y[h] < lo || y[h] > hi || !meetsCell(ax, ay, bx, by, x[h], y[h])) continue;
      if (met.length > column && x[met[column]] !== x[h]) turn();
      met.push(h);
    }
    turn();
    for (let i = 1; i < met.length; i += 1) {
      const u = met[i - 1];
      const v = met[i];
      low.push(Math.min(u, v));
      high.push(Math.max(u, v));
      seg.push(u < v ? s + 1 : -(s + 1));
    }
  }
  const order = seg.map((_, i) => i).sort((p, q) => low[p] - low[q] || high[p] - high[q]);
  const from: number[] = [];
  const to: number[] = [];
  const net: number[] = [];
  const sum = new Int32Array(k);
  for (let i = 0; i < order.length; ) {
    const u = low[order[i]];
    const v = high[order[i]];
    sum.fill(0);
    for (; i < order.length && low[order[i]] === u && high[order[i]] === v; i += 1) {
      const s = seg[order[i]];
      for (let j = 0; j < k; j += 1) sum[j] += s > 0 ? segNet[(s - 1) * k + j] : -segNet[(-s - 1) * k + j];
    }
    if (sum.every((w) => w === 0)) continue;
    from.push(u);
    to.push(v);
    for (let j = 0; j < k; j += 1) net.push(sum[j]);
  }
  return { k, x, y, from: Int32Array.from(from), to: Int32Array.from(to), net: Int32Array.from(net) };
}

/**
 * Do two pieces cross properly — at a point inside both? None does, by the snap-rounding theorem (the module comment). A
 * touch and a shared end are no crossing. The pieces stand by their lower vertex and the vertices by x, so a sweep over x
 * keeps the pieces the next one can still meet. Exported for its test.
 */
export function piecesCross(c: Pick<Cut, 'x' | 'y' | 'from' | 'to'>): boolean {
  const { x, y, from, to } = c;
  const open = new Int32Array(from.length);
  let kept = 0;
  for (let e = 0; e < from.length; e += 1) {
    const a = from[e];
    const b = to[e];
    const ax = x[a];
    const ay = y[a];
    const bx = x[b];
    const by = y[b];
    const lo = ay < by ? ay : by;
    const hi = ay < by ? by : ay;
    let n = 0;
    for (let i = 0; i < kept; i += 1) {
      const t = open[i];
      const d = to[t];
      if (x[d] <= ax) continue; // it ends where e begins or before
      open[n] = t;
      n += 1;
      const cy = y[from[t]];
      const dy = y[d];
      if ((cy <= lo && dy <= lo) || (cy >= hi && dy >= hi)) continue;
      const o1 = orient2d(ax, ay, bx, by, x[from[t]], cy);
      const o2 = orient2d(ax, ay, bx, by, x[d], dy);
      if (!((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0))) continue;
      const o3 = orient2d(x[from[t]], cy, x[d], dy, ax, ay);
      const o4 = orient2d(x[from[t]], cy, x[d], dy, bx, by);
      if ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0)) return true;
    }
    open[n] = e;
    kept = n + 1;
  }
  return false;
}

/** The cut's cycles: half-edge 2e runs from → to along piece e and 2e + 1 back; each has one cycle on its left. */
interface Cycles {
  /** Per half-edge: the next one round the side on its left. */
  readonly next: Int32Array;
  readonly cycleOf: Int32Array;
  /** Per cycle: the winding numbers of the side it bounds, one per operand. */
  readonly sides: readonly Int32Array[];
  /** Per vertex: how many pieces meet there. */
  readonly degree: Int32Array;
}

/** Steps (e): the rotation, the cycles and their winding numbers. */
function cyclesOf(c: Cut): Cycles {
  const { k, x, y, from, to, net } = c;
  const pieces = from.length;
  const half = 2 * pieces;
  const origin = (h: number): number => ((h & 1) === 0 ? from[h >> 1] : to[h >> 1]);
  const degree = new Int32Array(x.length);
  for (let h = 0; h < half; h += 1) degree[origin(h)] += 1;
  const start = new Int32Array(x.length + 1);
  for (let v = 0; v < x.length; v += 1) start[v + 1] = start[v] + degree[v];
  const fill = start.slice();
  const round = new Int32Array(half);
  for (let h = 0; h < half; h += 1) {
    const v = origin(h);
    round[fill[v]] = h;
    fill[v] += 1;
  }
  // Counter-clockwise from +x: the half of the circle, then the cross product of two directions — each below 2²⁴ in x and
  // y, so two products below 2⁴⁸ and a difference below 2⁴⁹. No two pieces leave a vertex one way (the module comment).
  const byAngle = (g: number, h: number): number => {
    const v = origin(g);
    const gx = x[origin(g ^ 1)] - x[v];
    const gy = y[origin(g ^ 1)] - y[v];
    const hx = x[origin(h ^ 1)] - x[v];
    const hy = y[origin(h ^ 1)] - y[v];
    return halfPlaneOf(gx, gy) - halfPlaneOf(hx, hy) || hx * gy - hy * gx;
  };
  const next = new Int32Array(half);
  for (let v = 0; v < x.length; v += 1) {
    if (degree[v] === 0) continue;
    const ring = round.subarray(start[v], start[v + 1]).sort(byAngle);
    // arriving at v along h, the side on h's left goes on along the piece just clockwise of the way back
    for (let i = 0; i < ring.length; i += 1) next[ring[i] ^ 1] = ring[i === 0 ? ring.length - 1 : i - 1];
  }
  const cycleOf = new Int32Array(half).fill(-1);
  const firstOf: number[] = [];
  for (let h0 = 0; h0 < half; h0 += 1) {
    if (cycleOf[h0] >= 0) continue;
    let h = h0;
    let steps = 0;
    do {
      steps += 1;
      check(steps <= pieces, CYCLE_OPEN);
      cycleOf[h] = firstOf.length;
      h = next[h];
    } while (h !== h0);
    firstOf.push(h0);
  }
  const count = firstOf.length;
  const winding = new Int32Array(count * k);
  const known = new Uint8Array(count);
  const seen = new Uint8Array(x.length);
  for (let v = 0; v < x.length; v += 1) {
    // the vertices stand by x and then y, so the first unseen one is its connected part's leftmost, its lowest there:
    // every piece at it leaves within (−90°, 90°], and the side just past the last of them is the part's outside
    if (degree[v] === 0 || seen[v] === 1) continue;
    let out = round[start[v]];
    for (let i = start[v] + 1; i < start[v + 1]; i += 1) {
      const h = round[i];
      const a = origin(out ^ 1);
      const b = origin(h ^ 1);
      if (orient2d(x[v], y[v], x[a], y[a], x[b], y[b]) > 0) out = h;
    }
    const outer = cycleOf[out];
    // The part's own pieces wind 0 times round its outside; the others' windings are read on the ray from v towards −x:
    // the pieces that begin left of v (the part has none there), counted half-open in y. v lies on none of them.
    for (let e = 0; e < pieces && x[from[e]] < x[v]; e += 1) {
      const ay = y[from[e]];
      const by = y[to[e]];
      const up = ay <= y[v] && by > y[v];
      if (!up && !(by <= y[v] && ay > y[v])) continue;
      const side = orient2d(x[from[e]], ay, x[to[e]], by, x[v], y[v]);
      if (up ? side < 0 : side > 0) for (let j = 0; j < k; j += 1) winding[outer * k + j] += up ? -net[e * k + j] : net[e * k + j];
    }
    known[outer] = 1;
    const queue: number[] = [outer];
    for (let q = 0; q < queue.length; q += 1) {
      const f = queue[q];
      const h0 = firstOf[f];
      let h = h0;
      let steps = 0;
      do {
        steps += 1;
        check(steps <= pieces, CYCLE_OPEN);
        seen[origin(h)] = 1;
        const g = cycleOf[h ^ 1];
        if (known[g] === 0) {
          known[g] = 1;
          const sign = (h & 1) === 0 ? 1 : -1;
          for (let j = 0; j < k; j += 1) winding[g * k + j] = winding[f * k + j] - sign * net[(h >> 1) * k + j];
          queue.push(g);
        }
        h = next[h];
      } while (h !== h0);
    }
  }
  return { next, cycleOf, sides: firstOf.map((_, f) => winding.subarray(f * k, (f + 1) * k)), degree };
}

/** Step (f) for one reader: the boundary of the sides it keeps, as rings. */
function ringsKept(c: Cut, cy: Cycles, keep: WindingReader, straight: StraightRule): Ring[] {
  const { x, y, from, to } = c;
  const { next, cycleOf, sides, degree } = cy;
  const half = cycleOf.length;
  const kept = Uint8Array.from(sides, (w) => (keep(w) ? 1 : 0));
  const boundary = (h: number): boolean => kept[cycleOf[h]] === 1 && kept[cycleOf[h ^ 1]] === 0;
  const origin = (h: number): number => ((h & 1) === 0 ? from[h >> 1] : to[h >> 1]);
  const leaving = new Int32Array(x.length);
  for (let h = 0; h < half; h += 1) if (boundary(h)) leaving[origin(h)] += 1;
  const stays = (v: number): boolean => (straight === 'boundary' ? leaving[v] > 1 : degree[v] > 2);
  const seen = new Uint8Array(half);
  const rings: Ring[] = [];
  for (let h0 = 0; h0 < half; h0 += 1) {
    if (seen[h0] === 1 || !boundary(h0)) continue;
    const walk: number[] = [];
    let h = h0;
    let steps = 0;
    do {
      steps += 1;
      seen[h] = 1;
      walk.push(origin(h));
      // round the head through the kept sides to the next piece with an unkept one beyond it: the piece h arrived on is one
      let g = next[h];
      while (!boundary(g)) {
        steps += 1;
        check(steps <= 4 * half, BOUNDARY_OPEN);
        g = next[g ^ 1];
      }
      check(steps <= 4 * half, BOUNDARY_OPEN);
      h = g;
    } while (h !== h0);
    for (const loop of simpleLoops(walk)) {
      const fixed = new Set<LatticePoint>();
      const pts = loop.map((v) => {
        const p: LatticePoint = { x: x[v] as Cm, y: y[v] as Cm };
        if (stays(v)) fixed.add(p);
        return p;
      });
      const ring = dropStraight(pts, (p) => fixed.has(p));
      if (ring.length < 3 || area2(ring) === 0) continue;
      rings.push(canonicalRing(ring));
    }
  }
  return rings.sort(compareRings);
}

/**
 * The regions `keeps` select from the operands (each a ring list, any ring: self-crossing, touching, run out and back), one
 * ring set per reader (the module comment). One operand or many, one reader or many: several readers of one call get what
 * one call each would give. An empty region is an empty set. The refusals are E_OUT_OF_RANGE, for a coordinate off the
 * lattice (§3.2 (1), (7)), the first in input order, and E_INVARIANT, a defect of this engine: one of its own checks
 * failed (`ENGINE_REFUSALS`, the detail). Any other throw — a reader's, a programming error's — propagates.
 */
export function cutRegion(operands: readonly (readonly (readonly LatticePoint[])[])[], keeps: readonly WindingReader[], straight: StraightRule = 'boundary'): KernelResult<Ring[][]> {
  for (const rings of operands) {
    for (const ring of rings) {
      const bad = offLattice<Ring[][]>(ring);
      if (bad !== null) return err(bad.code, bad.detail);
    }
  }
  try {
    const c = cut(operands);
    check(!piecesCross(c), PIECES_CROSS);
    const cy = cyclesOf(c);
    return ok(keeps.map((keep) => ringsKept(c, cy, keep, straight)), []);
  } catch (e) {
    const failed = ENGINE_REFUSALS.find((text) => e instanceof Error && e.message === `tx: ${text}`);
    if (failed === undefined) throw e;
    return err('E_INVARIANT', failed);
  }
}

/** The region one reader selects from the operands (`cutRegion`): the one door of the region operations, no warning ever. */
export function regionOf(operands: readonly (readonly (readonly LatticePoint[])[])[], keep: WindingReader): KernelResult<Ring[]> {
  const r = cutRegion(operands, [keep]);
  return r.ok ? ok(r.value[0], []) : err(r.code, r.detail);
}
