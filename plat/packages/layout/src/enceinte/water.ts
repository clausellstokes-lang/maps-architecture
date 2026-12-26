// The basic water gate (C-0087; §4.2 S3 (7) "where the river crosses the boundary, water gates are added (not counted
// in N)", §4.4 *Water and the waterfront*, §2.2 rule 7, §2.7 `Gate.banks`; M0-c-02).
//
// Where the boundary crosses a water face, the trace crosses the water there, along the boundary's crossing: the two
// points where the boundary leaves the land and reaches it again become the trace's bank vertices — L1 Steiner vertices
// on the L0 shores, or L0 shore vertices where the insertion attracts them (§3.6) — carrying ('gate_end', gate, 0 | 1),
// and between them the trace is one straight edge across the water (the wall's edge between the banks lies across the
// water, §2.2 rule 7) wherever that chord keeps inside the water; where it would not, or where a main gate stands in the
// water between them (C-0204 (2)'s bridgehead gate), the crossing keeps the boundary's own course between the banks
// (C-0226 (7)) and is no clear chord — the strategy lays only clear chords and refuses the rest (below).
// The bank points are pinned through the pull, the smoothing and the simplify, so the pull keeps each crossing where
// the boundary crosses (C-0087). Each crossing writes a `Gate` of kind `water` with `way` null and `banks` set, not
// counted in N and carrying no route.
// The one-chord rule (C-0300 (3); N-54 (1)): a water gate's wet side is ONE edge between its two bank pins. The
// insertion routes a segment through every existing vertex it passes within `attractCm` (§3.6 step 3), so a shore
// vertex standing that close to a chord near its bank would split it into a short shore edge and a wet side ending on
// one pin only (the registered replay test/enceinte/fixtures/relief60-s9-stage2.json holds such a bank).
// Each chord's banks are therefore SETTLED on the arena's vertices before anything is pinned: where the chord between
// the banks' landing vertices passes an existing vertex, the bank nearer it moves onto it when it is a shore vertex
// (an L0 shore vertex where the trace attracted, as C-0087 allows), until the chord passes none (`clear`); a chord
// still passing a vertex that is not on a shore, or leaving the water once settled, is not clear, and the strategy
// refuses it (C-0300). A chord keeps inside the water when no side of the water's rings, its islands' among them, meets it
// farther than a centimetre from its ends and its middle lies in the water (`chordInWater`, exact; N-10).
// The band hand-in (C-0324): the strategy hands in its band of the committed boundary, and a crossing whose straight
// chord would leave the water — a river bend between the banks, which is lawful input (C-0324) — is ROUTED ALONG ITS
// BANKS: the trace follows the shore from each bank point (on a shore the trace is attracted onto the outline, §4.4 S5a
// *Trace* (3); the graze's rule, C-0226 (7)) to a pair of shore points whose chord keeps inside the water — every walked
// side and the chord proved within the band of the boundary as given (§4.2 S3 (9); `sideHolds`, C-0232 (2)) — and
// crosses there as one chord, so the gate keeps §2.2 rule 7's form: one wall edge across the water between its two
// `gate_end` vertices. Of the pairs that hold, the one with the least shore walked is taken (ties: the entry's walk
// forward along the ring first, then the shorter entry walk, then the exit's in the same order). A crossing no pair
// clears stays refused, typed. Without a band (`waterGates`, a reader of a committed trace) nothing is routed.
// Two repairs of the ring this splice hands on (C-0567), both under a band alone:
// * A bank settled on the wrong side. The settling moves the bank NEARER the vertex the chord passes, whichever bank
//   that vertex belongs to: past the tip of a spit it can move the far bank back onto the near one, and the wall's next
//   side then runs over open water with no gate. So the land side beside each bank that moved is looked at (the side
//   before the entry, the side after the exit); where it lies over the water the settling is undone and the crossing is
//   routed along its banks as above, over the pairs whose chord also passes no existing vertex, so nothing is left to
//   settle. The wall then runs straight from its last land point to the bank the route reached where that side is dry,
//   within the band and drops no pin (no spur of walked shore is left); where no pair holds, the crossing stands as it
//   was made and is not clear, so the strategy refuses it.
// * A walk back over shore the ring already follows. A route that starts beside a graze can walk back along the points
//   the graze laid, and the wall goes out and comes back on one line. The walk is cut back to the farthest of its points
//   the ring already holds on that side of the crossing (§3.6 step 4's rule for a route that re-enters its own path).
// The short way (C-0900): the laid course (course.ts), and it alone, turns a chord longer than `SLANT_RATIO` times the river's width about a
// point of itself until it is short enough, the wall walking the banks on land before and after it (`squareCrossing`). `crossWater` and
// `waterGates` know nothing of it: the plain trace keeps the crossings its boundary has.
import { dmath, LATTICE, orient2d, type Kernel, type LatticePoint, type PlatKey, type Polygon } from '@plat/kernel';
import { generatedLifecycle, type Id, type Lifecycle, type WaterSet } from '@plat/model';
import { GROUND_KEY } from '@plat/site';
import { area2, bandLimit, ccw, crossParams, d2, dist, distToRing, footOn, inside, lat, loopOf, openRing, pointOn, roundOf, sideDeparture, sideHolds, thereAndBack, TOUCH_CM } from './plane.js';
import { quot } from '../siting/geom.js';
import type { WaterGate, XY } from './types.js';
import { WET_TOL_CM, wetSides, type WetSides } from './wet.js';

/** A water face's outer ring with its body, and its holes (islands; none when absent). */
export interface WaterRing {
  readonly body: Id;
  readonly ring: readonly LatticePoint[];
  readonly holes?: readonly (readonly LatticePoint[])[];
}

/** One crossing of the boundary over water, in boundary order. */
export interface WaterCrossing {
  readonly body: Id;
  /** Where the boundary leaves the land (bank 0) and reaches it again (bank 1). */
  readonly entry: LatticePoint;
  readonly exit: LatticePoint;
  /** True when the trace crosses as one straight edge between the banks. */
  readonly chord: boolean;
  /**
   * The crossing's course on the ring, entry to exit: the two banks for a chord, else the banks with the boundary's own
   * points kept between them. Only a chord's course (its one side) may lie over the water (N-54 (1), strict; C-0300).
   */
  readonly course: readonly LatticePoint[];
  /**
   * True when the chord passes no existing vertex but its banks' own (settled, see the module comment): the insertion
   * lays it as one edge between the two bank pins. False for a course (no chord) and for a chord no settling cleared.
   */
  readonly clear: boolean;
  /**
   * True when the boundary's straight chord left the water and the crossing was routed along its banks (C-0324): the
   * banks are shore points the trace walked to, `course` their chord.
   */
  readonly routed?: boolean;
}

/** The band a crossing may be routed within (C-0324): the boundary as given and the search band (cm). */
export interface BankRouteBand {
  readonly ring: readonly XY[];
  readonly bandCm: number;
}

/** The arena's existing vertices in a box (cm, inclusive), the ones the insertion's attraction reads (§3.6). */
export type VerticesIn = (box: { minX: number; minY: number; maxX: number; maxY: number }) => readonly XY[];

/** The vertices of level ≤ 1 in a box of the arena `key`, through the façade's index (§3.3 *Queries*). */
export function arenaVertices(k: Kernel, key: PlatKey): VerticesIn {
  return (box) => {
    const q = k.index.query(key, 1, box, { vertices: true });
    const p = k.plat(key);
    return q.vertices.map((v) => ({ x: p.vertices.x[v], y: p.vertices.y[v] }));
  };
}

/** The water rings' own vertices in a box (the source when no arena is given). */
function ringVertices(waters: readonly WaterRing[]): VerticesIn {
  return (box) => {
    const out: XY[] = [];
    for (const w of waters) for (const ring of [w.ring, ...(w.holes ?? [])]) for (const q of ring) if (q.x >= box.minX && q.x <= box.maxX && q.y >= box.minY && q.y <= box.maxY) out.push(q);
    return out;
  };
}

/** How many times a chord's banks may move before the chord is judged not clear. */
export const SETTLE_ROUNDS = 8;

const ATTRACT_SQ = LATTICE.attractCm * LATTICE.attractCm;
/** The box of segment ab grown by r, whole centimetres within the lattice's range. */
function boxAround(a: XY, b: XY, r: number): { minX: number; minY: number; maxX: number; maxY: number } {
  return { minX: Math.floor(Math.min(a.x, b.x)) - r, minY: Math.floor(Math.min(a.y, b.y)) - r, maxX: Math.ceil(Math.max(a.x, b.x)) + r, maxY: Math.ceil(Math.max(a.y, b.y)) + r };
}

/** Where the insertion lands a chain point (§3.6 step 2): the nearest existing vertex within `attractCm`, else itself. */
function landing(p: LatticePoint, near: VerticesIn): XY {
  let best: XY = p;
  let bd = Infinity;
  for (const q of near(boxAround(p, p, TOUCH_CM))) {
    const d = d2(p, q);
    if (d <= ATTRACT_SQ && (d < bd || (d === bd && (q.y < best.y || (q.y === best.y && q.x < best.x))))) {
      best = q;
      bd = d;
    }
  }
  return best;
}

/**
 * The existing vertex the segment ab passes within `attractCm` with its foot strictly inside (§3.6 step 3's contact),
 * nearest (along ab) to either end, with which end it is nearer; null when it passes none.
 */
function contactOn(a: XY, b: XY, near: VerticesIn): { v: XY; nearA: boolean } | null {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  let best: { v: XY; nearA: boolean } | null = null;
  let bs = Infinity;
  for (const v of near(boxAround(a, b, TOUCH_CM))) {
    if ((v.x === a.x && v.y === a.y) || (v.x === b.x && v.y === b.y)) continue;
    const dot = (v.x - a.x) * dx + (v.y - a.y) * dy;
    if (dot <= 0 || dot >= l2) continue;
    const o = orient2d(a.x, a.y, b.x, b.y, v.x, v.y);
    if (o * o > ATTRACT_SQ * l2) continue;
    const s = Math.min(dot, l2 - dot);
    if (s < bs || (s === bs && best !== null && (v.y < best.v.y || (v.y === best.v.y && v.x < best.v.x)))) {
      bs = s;
      best = { v, nearA: dot <= l2 - dot };
    }
  }
  return best;
}

/**
 * Does the chord ab keep inside the water (N-10, exact): its middle in the water (inside the outer ring, in no hole),
 * and, cut at every point where it meets a side of the water's rings — its outer ring and its holes (the islands) — each
 * piece of it wholly in the water or wholly out of it (no side meets it inside); a piece out of the water (its middle
 * outside the outer ring or inside a hole) leaves the water when a point of it lies farther than `WET_TOL_CM` from the
 * shore — the side test's own tolerance (wet.ts: the shore crossings are lattice roundings, up to √½ cm off the shore),
 * found to a quarter centimetre by halving. So a chord across a spit, over an island or along a shore is no chord in the
 * water, while one cutting a shore's corner by a rounding's depth, or touching it at a vertex, is.
 */
export function chordInWater(w: Pick<WaterRing, 'ring' | 'holes'>, a: XY, b: XY): boolean {
  const l = dist(a, b);
  if (l < 1) return false;
  const x0 = Math.min(a.x, b.x);
  const x1 = Math.max(a.x, b.x);
  const y0 = Math.min(a.y, b.y);
  const y1 = Math.max(a.y, b.y);
  const holes = w.holes ?? [];
  const rings = [w.ring, ...holes];
  const cuts: number[] = [0, 1];
  for (const ring of rings) {
    const n = ring.length;
    for (let i = 0; i < n; i += 1) {
      const c = ring[i];
      const d = ring[i + 1 === n ? 0 : i + 1];
      if (Math.max(c.x, d.x) < x0 || Math.min(c.x, d.x) > x1 || Math.max(c.y, d.y) < y0 || Math.min(c.y, d.y) > y1) continue;
      const m = crossParams(a, b, c, d);
      if (m !== null) cuts.push(m.t);
    }
  }
  cuts.sort((p, q) => p - q);
  const at = (t: number): XY => ({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
  const middle = at(0.5);
  if (!inside(w.ring, middle) || holes.some((h) => inside(h, middle))) return false;
  const shore = (q: XY): number => {
    let best = Infinity;
    for (const ring of rings) best = Math.min(best, distToRing(q, ring));
    return best;
  };
  for (let i = 0; i + 1 < cuts.length; i += 1) {
    const t0 = cuts[i];
    const t1 = cuts[i + 1];
    if (t1 - t0 <= 0) continue;
    const mid = at((t0 + t1) * 0.5);
    if (inside(w.ring, mid) && !holes.some((h) => inside(h, mid))) continue;
    // Out of the water: farther than the tolerance from the shore anywhere along it?
    const stack: number[] = [t0, t1];
    while (stack.length > 0) {
      const s1 = stack.pop() as number;
      const s0 = stack.pop() as number;
      const sm = (s0 + s1) * 0.5;
      const dm = shore(at(sm));
      if (dm > WET_TOL_CM) return false;
      const half = (s1 - s0) * l * 0.5;
      if (dm + half <= WET_TOL_CM || half < 0.25) continue;
      stack.push(s0, sm, sm, s1);
    }
  }
  return true;
}

/**
 * The shore walked from `start` (a point on side j of the water ring) in ring order (`dir` 1) or against it (−1): its
 * vertices in walking order with the shore length walked to each, the walk stopping at the first side not proved within
 * `limit` of the boundary `band` (C-0232 (2)) or once round the ring.
 */
function shoreWalk(ring: readonly LatticePoint[], start: XY, j: number, dir: 1 | -1, band: readonly XY[], limit: number): { pts: LatticePoint[]; len: number[] } {
  const n = ring.length;
  const pts: LatticePoint[] = [];
  const len: number[] = [];
  let prev: XY = start;
  let total = 0;
  let k = dir > 0 ? (j + 1 === n ? 0 : j + 1) : j;
  for (let s = 0; s < n; s += 1) {
    const v = ring[k];
    if (v.x !== prev.x || v.y !== prev.y) {
      if (!sideHolds(prev, v, band, limit)) break;
      total += dist(prev, v);
      pts.push(v);
      len.push(total);
      prev = v;
    }
    k = dir > 0 ? (k + 1 === n ? 0 : k + 1) : k === 0 ? n - 1 : k - 1;
  }
  return { pts, len };
}


/**
 * A crossing routed along its banks (see the module comment; C-0324): the entry (on side `ja` of the water ring) and
 * the exit (on side `jb`), each walked along the shore both ways within the band; of the pairs of walked points (each
 * end's own point among them) whose chord is clear and within the band, with no shore point walked from both ends, the
 * pair with the least shore walked. Returns the shore points walked from the entry (in trace order, the last the
 * crossing's bank 0) and from the exit (in walking order, the last its bank 1), or null when no pair holds. `free`, when
 * given, is one condition more on a pair: its chord passes no existing vertex (C-0567).
 */
function bankRoute(water: WaterRing, entry: LatticePoint, ja: number, exit: LatticePoint, jb: number, band: BankRouteBand, free?: (a: LatticePoint, b: LatticePoint) => boolean): { into: LatticePoint[]; from: LatticePoint[] } | null {
  const ring = water.ring;
  const limit = bandLimit(band.bandCm);
  type End = { walk: LatticePoint[]; count: number; len: number };
  const endsOf = (p: LatticePoint, j: number): End[] => {
    const out: End[] = [{ walk: [], count: 0, len: 0 }];
    for (const dir of [1, -1] as const) {
      const w = shoreWalk(ring, p, j, dir, band.ring, limit);
      w.pts.forEach((_q, i) => out.push({ walk: w.pts, count: i + 1, len: w.len[i] }));
    }
    return out;
  };
  const A = endsOf(entry, ja);
  const B = endsOf(exit, jb);
  const pairs: { ia: number; ib: number; len: number }[] = [];
  for (let ia = 0; ia < A.length; ia += 1) for (let ib = 0; ib < B.length; ib += 1) pairs.push({ ia, ib, len: A[ia].len + B[ib].len });
  pairs.sort((p, q) => p.len - q.len || p.ia - q.ia || p.ib - q.ib);
  const k = (q: XY): string => `${String(q.x)},${String(q.y)}`;
  for (const pr of pairs) {
    const ea = A[pr.ia];
    const eb = B[pr.ib];
    const a = ea.count === 0 ? entry : ea.walk[ea.count - 1];
    const b = eb.count === 0 ? exit : eb.walk[eb.count - 1];
    if (a.x === b.x && a.y === b.y) continue;
    const walked = new Set<string>([k(entry)]);
    for (let i = 0; i < ea.count; i += 1) walked.add(k(ea.walk[i]));
    let shared = walked.has(k(exit));
    for (let i = 0; i < eb.count && !shared; i += 1) shared = walked.has(k(eb.walk[i]));
    if (shared) continue;
    if (!sideHolds(a, b, band.ring, limit) || !chordInWater(water, a, b)) continue;
    if (free !== undefined && !free(a, b)) continue;
    return { into: ea.walk.slice(0, ea.count), from: eb.walk.slice(0, eb.count) };
  }
  return null;
}

/**
 * A chord's banks settled on the existing vertices (see the module comment): each round the chord between the banks'
 * landings is tested for a contact; a contact on a shore (`shore`, the water rings' vertex keys) takes the nearer bank,
 * any other contact, a chord leaving the water or SETTLE_ROUNDS rounds leave it not clear.
 */
export function settleChord(entry: LatticePoint, exit: LatticePoint, water: WaterRing, shore: ReadonlySet<string>, near: VerticesIn): { entry: LatticePoint; exit: LatticePoint; clear: boolean } {
  let e = entry;
  let x = exit;
  for (let round = 0; round <= SETTLE_ROUNDS; round += 1) {
    const c = contactOn(landing(e, near), landing(x, near), near);
    if (c === null) return { entry: e, exit: x, clear: true };
    if (round === SETTLE_ROUNDS || !shore.has(`${String(c.v.x)},${String(c.v.y)}`)) break;
    const v = lat(c.v);
    if (c.nearA) e = v;
    else x = v;
    if ((e.x === x.x && e.y === x.y) || !chordInWater(water, e, x)) break;
  }
  return { entry: e, exit: x, clear: false };
}

/**
 * A stretch over water whose two ends lie on one water ring with the shorter way along the shore between them at most
 * this many times the chord is a graze, not a crossing (C-0226 (7)): a river crossed bank to bank has its ends a whole
 * shore round apart.
 */
export const GRAZE_RATIO = 2;

/**
 * The shorter way along a ring between two points on its sides (side ja at parameter ua, side jb at ub): its length and
 * the ring's vertices strictly between, in walking order.
 */
export function shoreArc(ring: readonly LatticePoint[], ja: number, ua: number, jb: number, ub: number): { lengthCm: number; vertices: LatticePoint[] } {
  const n = ring.length;
  const at = (j: number, u: number): XY => {
    const a = ring[j];
    const b = ring[j + 1 === n ? 0 : j + 1];
    return { x: a.x + u * (b.x - a.x), y: a.y + u * (b.y - a.y) };
  };
  const pa = at(ja, ua);
  const pb = at(jb, ub);
  // Forward (in ring order) from a to b.
  const fwd: LatticePoint[] = [];
  let lf = 0;
  if (ja === jb && ub >= ua) lf = dist(pa, pb);
  else {
    let prev: XY = pa;
    let j = ja;
    do {
      j = j + 1 === n ? 0 : j + 1;
      fwd.push(ring[j]);
      lf += dist(prev, ring[j]);
      prev = ring[j];
    } while (j !== jb);
    lf += dist(prev, pb);
  }
  // Backward from a to b.
  const bwd: LatticePoint[] = [];
  let lb = 0;
  if (ja === jb && ub <= ua) lb = dist(pa, pb);
  else {
    let prev: XY = pa;
    let j = ja;
    for (;;) {
      bwd.push(ring[j]);
      lb += dist(prev, ring[j]);
      prev = ring[j];
      if (j === (jb + 1 === n ? 0 : jb + 1)) break;
      j = j === 0 ? n - 1 : j - 1;
    }
    lb += dist(prev, pb);
  }
  return lf <= lb ? { lengthCm: lf, vertices: fwd } : { lengthCm: lb, vertices: bwd };
}

/**
 * The ground arena's key: @plat/site's `GROUND_KEY`, the same frozen `{ layer: 'ground', part: 0 }`. The kernel finds an
 * arena by its layer and part, never by the key object (arena/plat.ts `sameKey`; the façade's arena map by that text).
 */
export const GROUND: PlatKey = GROUND_KEY;

/**
 * The generated lifecycle (§2.8) at `epoch`: @plat/model's one builder, `generatedLifecycle` (Q87; C-0474) — a fresh
 * object per call, an epoch that is not a whole number ≥ 0 refused with its RangeError.
 */
export function generated(epoch: number): Lifecycle {
  return generatedLifecycle(epoch);
}

/** Each water body's L0 faces' outer rings, read through the façade (§3.4 `resolve`, the level view). */
export function waterRings(water: WaterSet, k: Kernel, key: PlatKey = GROUND): WaterRing[] {
  const out: WaterRing[] = [];
  for (const body of water.bodies) {
    const r = k.resolve(body.face, key);
    if (r.view !== 'faces') continue;
    const view = k.view(key, body.face.level);
    for (const f of r.faces) {
      const rings = view.rings(f);
      out.push(rings.length > 1 ? { body: body.id, ring: rings[0], holes: rings.slice(1) } : { body: body.id, ring: rings[0] });
    }
  }
  return out;
}

const keyOf = (q: XY): string => `${String(q.x)},${String(q.y)}`;

/** One bank's walk on the ring `out`: the bank's index, the step from it back along the walk (−1 the entry's, 1 the exit's). */
interface BankWalk {
  /** The points walked, the boundary's own shore point first, the bank last. */
  readonly pts: readonly LatticePoint[];
  readonly step: 1 | -1;
}

/** Where the chord bank → other stands on the closed ring `out` (`other` the vertex after the bank, away from its walk): the bank's index, or −1. */
function bankAt(out: readonly LatticePoint[], bank: XY, other: XY, step: 1 | -1): number {
  const m = out.length;
  return out.findIndex((v, i) => v.x === bank.x && v.y === bank.y && keyOf(out[(i - step + m) % m]) === keyOf(other));
}

/** The ring `out` without the vertices at `drop`, and without the keys of the points that stand on it no more in `keep`. */
function dropAt(out: LatticePoint[], drop: readonly number[], keep: Set<string>): void {
  const gone = new Set(drop);
  const left = out.filter((_v, i) => !gone.has(i));
  const still = new Set(left.map(keyOf));
  for (const i of drop) if (!still.has(keyOf(out[i]))) keep.delete(keyOf(out[i]));
  out.splice(0, out.length, ...left);
}

/**
 * A walk back over shore the ring already follows, cut back in place (C-0567; the module comment): the farthest walked
 * point that stands on the ring a second time on the walk's land side — looked for as far as the neighbouring crossing's
 * bank (`banks`) — and everything between its two places leaves the ring. A loop that holds a pin is left as it is.
 */
function cutBack(out: LatticePoint[], walk: BankWalk, other: XY, banks: ReadonlySet<string>, pins: ReadonlySet<string>, keep: Set<string>): void {
  const { pts, step } = walk;
  const last = pts.length - 1;
  const m = out.length;
  const bank = bankAt(out, pts[last], other, step);
  if (bank < 0) return;
  const at = (d: number): number => (((bank + step * d) % m) + m) % m;
  for (let q = last; q >= 0; q -= 1) {
    const from = last - q;
    const drop = [at(from)];
    for (let d = from + 1; d < m; d += 1) {
      const v = keyOf(out[at(d)]);
      if (v === keyOf(pts[q])) {
        if (!drop.some((i) => pins.has(keyOf(out[i])))) dropAt(out, drop, keep);
        return;
      }
      if (banks.has(v) && v !== keyOf(pts[last])) break;
      drop.push(at(d));
    }
  }
}

/**
 * The walked points of a route made because its settled chord left the wall over the water, dropped where the wall can run
 * straight from its last land point to the bank (C-0567): that side dry (`wet`), proved within the band, no pin dropped.
 */
function runStraight(out: LatticePoint[], walk: BankWalk, other: XY, pins: ReadonlySet<string>, keep: Set<string>, wet: WetSides, band: BankRouteBand): void {
  const { pts, step } = walk;
  const m = out.length;
  const bank = bankAt(out, pts[pts.length - 1], other, step);
  if (bank < 0 || m <= pts.length + 1) return;
  const at = (d: number): number => (((bank + step * d) % m) + m) % m;
  // The walk as it was laid (a walk cut back is no spur: it stands on the shore the ring follows).
  if (pts.some((q, i) => keyOf(out[at(pts.length - 1 - i)]) !== keyOf(q))) return;
  const land = out[at(pts.length)];
  const drop = pts.slice(1).map((_q, i) => at(i + 1));
  if (drop.some((i) => pins.has(keyOf(out[i]))) || wet.over(land, out[bank]) || !sideHolds(land, out[bank], band.ring, bandLimit(band.bandCm))) return;
  dropAt(out, drop, keep);
}

/**
 * The boundary with its water crossings made (see the module comment): `ring` counter-clockwise lattice points, `pins`
 * the "x,y" keys of the points that must not move (a main gate in the water among them), `near` the arena's existing
 * vertices each chord's banks are settled on (the water rings' own vertices when absent), `band` the boundary and band a
 * crossing whose chord would leave the water may be routed along its banks within (C-0324; none routed when absent).
 * Returns the new ring, the crossings in boundary order and the keys of every point the trace must keep (the bank
 * points, the shore points a routed crossing walks and any boundary point kept in the water). Without a band the land sides
 * beside a settled bank are not looked at and nothing is routed or cut back: `waterGates` alone calls so, and it reads a
 * trace that is committed already. `shores` is each graze's stretch of bank, in boundary order (C-0700): the points from
 * where the boundary meets the bank to where it leaves it. A crossing gives none, neither its chord nor a walk along a bank.
 */
export function crossWater(ring: readonly LatticePoint[], pins: ReadonlySet<string>, waters: readonly WaterRing[], near?: VerticesIn, band?: BankRouteBand): { ring: LatticePoint[]; crossings: WaterCrossing[]; keep: Set<string>; shores: LatticePoint[][] } {
  // The crossings to be routed whatever their chord (C-0567), named by their first cut; each round adds one or more.
  const along = new Set<number>();
  for (;;) {
    const r = crossOnce(ring, pins, waters, near ?? ringVertices(waters), band, along);
    if (r.again.length === 0) return { ring: r.ring, crossings: r.crossings, keep: r.keep, shores: r.shores };
    for (const i of r.again) along.add(i);
  }
}

/** One round of `crossWater`: `along` the crossings (by their cut) routed whatever their chord; `again` those it asks to add. */
function crossOnce(ring: readonly LatticePoint[], pins: ReadonlySet<string>, waters: readonly WaterRing[], src: VerticesIn, band: BankRouteBand | undefined, along: ReadonlySet<number>): { ring: LatticePoint[]; crossings: WaterCrossing[]; keep: Set<string>; shores: LatticePoint[][]; again: readonly number[] } {
  const n = ring.length;
  const keep = new Set<string>();
  const cuts: { s: number; t: number; w: number; j: number; u: number }[] = [];
  for (let s = 0; s < n; s += 1) {
    const a = ring[s];
    const b = ring[s + 1 === n ? 0 : s + 1];
    waters.forEach((w, wi) => {
      for (let j = 0; j < w.ring.length; j += 1) {
        const x = crossParams(a, b, w.ring[j], w.ring[j + 1 === w.ring.length ? 0 : j + 1]);
        if (x !== null) cuts.push({ s, t: x.t, w: wi, j, u: x.u });
      }
    });
  }
  if (cuts.length === 0) return { ring: [...ring], crossings: [], keep, shores: [], again: [] };
  cuts.sort((p, q) => p.s - q.s || p.t - q.t || p.w - q.w || p.j - q.j);
  const pointAt = (c: { s: number; t: number }): XY => {
    const a = ring[c.s];
    const b = ring[c.s + 1 === n ? 0 : c.s + 1];
    return { x: a.x + c.t * (b.x - a.x), y: a.y + c.t * (b.y - a.y) };
  };
  const waterAt = (p: XY): WaterRing | null => {
    for (const w of waters) if (inside(w.ring, p) && !(w.holes ?? []).some((h) => inside(h, p))) return w;
    return null;
  };
  const out: LatticePoint[] = [];
  const crossings: WaterCrossing[] = [];
  const shores: LatticePoint[][] = [];
  const ringOf: WaterRing[] = [];
  // Per crossing: the cut it starts at, and the two walks of a routed one (null otherwise).
  const cutOf: number[] = [];
  const walks: ({ into: BankWalk; from: BankWalk } | null)[] = [];
  const free = (p: LatticePoint, q: LatticePoint): boolean => contactOn(landing(p, src), landing(q, src), src) === null;
  const push = (p: LatticePoint): void => {
    const last = out[out.length - 1];
    if (last === undefined || last.x !== p.x || last.y !== p.y) out.push(p);
  };
  const first = lat(pointAt(cuts[0]));
  push(first);
  for (let i = 0; i < cuts.length; i += 1) {
    const a = cuts[i];
    const b = cuts[(i + 1) % cuts.length];
    // Only the last cut wraps round to the first: two cuts at one point (a side through a shore vertex meets both of its
    // shore sides there) are a stretch of no length, never the whole ring again (C-0282 (7)).
    const wrap = i + 1 === cuts.length;
    // The boundary's vertices strictly between the two cuts.
    const between: LatticePoint[] = [];
    if (a.s !== b.s || wrap) {
      let s = a.s;
      do {
        s = s + 1 === n ? 0 : s + 1;
        between.push(ring[s]);
      } while (s !== b.s);
    }
    const pa = pointAt(a);
    const pb = pointAt(b);
    const end = i + 1 === cuts.length ? first : lat(pb);
    // The stretch's middle: the middle of its longest side.
    const pts: XY[] = [pa, ...between, pb];
    let at = 0;
    let best = -1;
    for (let q = 0; q + 1 < pts.length; q += 1) {
      const l = d2(pts[q], pts[q + 1]);
      if (l > best) {
        best = l;
        at = q;
      }
    }
    const mid = { x: (pts[at].x + pts[at + 1].x) * 0.5, y: (pts[at].y + pts[at + 1].y) * 0.5 };
    const w = best < 1 ? null : waterAt(mid);
    if (w === null) {
      for (const v of between) push(v);
      push(end);
      continue;
    }
    // A stretch over water. A graze — both ends on one water ring, the shorter way along its shore between them at
    // most GRAZE_RATIO times the chord — is the boundary running along a bank: the trace follows the shore there,
    // every point of that stretch kept (§4.4 *Trace* (3): "on a shore or bank the trace is attracted onto the outline";
    // C-0226 (7)). Otherwise a crossing from the bank point at `a` to the one at `b`.
    const entry = out[out.length - 1];
    if (a.w === b.w) {
      const arc = shoreArc(waters[a.w].ring, a.j, a.u, b.j, b.u);
      if (arc.lengthCm <= GRAZE_RATIO * dist(pa, pb)) {
        keep.add(`${String(entry.x)},${String(entry.y)}`);
        for (const v of arc.vertices) {
          push(v);
          keep.add(`${String(v.x)},${String(v.y)}`);
        }
        push(end);
        keep.add(`${String(end.x)},${String(end.y)}`);
        shores.push([entry, ...arc.vertices, end]);
        continue;
      }
    }
    const pinnedInside = between.some((v) => pins.has(`${String(v.x)},${String(v.y)}`));
    const chord = !pinnedInside && chordInWater(w, entry, end);
    // A chord leaving the water, no main gate between the banks: routed along its banks within the band (C-0324).
    // So is one whose settled bank left the wall over the water, to a chord with nothing left to settle (C-0567).
    if ((!chord || along.has(i)) && !pinnedInside && band !== undefined && waters[a.w] === w && waters[b.w] === w && (entry.x !== end.x || entry.y !== end.y)) {
      const route = bankRoute(w, entry, a.j, end, b.j, band, along.has(i) ? free : undefined);
      if (route !== null) {
        const kept = [entry, ...route.into, ...[...route.from].reverse(), end];
        for (const v of kept) keep.add(`${String(v.x)},${String(v.y)}`);
        for (const v of route.into) push(v);
        for (let q = route.from.length - 1; q >= 0; q -= 1) push(route.from[q]);
        push(end);
        const bank0 = route.into.length === 0 ? entry : route.into[route.into.length - 1];
        const bank1 = route.from.length === 0 ? end : route.from[route.from.length - 1];
        crossings.push({ body: w.body, entry: bank0, exit: bank1, chord: true, course: [bank0, bank1], clear: false, routed: true });
        ringOf.push(w);
        cutOf.push(i);
        walks.push({ into: { pts: [entry, ...route.into], step: -1 }, from: { pts: [end, ...route.from], step: 1 } });
        continue;
      }
    }
    const from = out.length - 1;
    if (!chord) {
      for (const v of between) {
        push(v);
        keep.add(`${String(v.x)},${String(v.y)}`);
      }
    }
    push(end);
    if (entry.x === end.x && entry.y === end.y) continue;
    keep.add(`${String(entry.x)},${String(entry.y)}`);
    keep.add(`${String(end.x)},${String(end.y)}`);
    // The last crossing's exit is the ring's first point (pushed at the start, not again).
    const course = out.slice(from);
    if (course[course.length - 1].x !== end.x || course[course.length - 1].y !== end.y) course.push(end);
    crossings.push({ body: w.body, entry, exit: end, chord, course, clear: false });
    ringOf.push(w);
    cutOf.push(i);
    walks.push(null);
  }
  while (out.length > 1 && keyOf(out[0]) === keyOf(out[out.length - 1])) out.pop();
  if (band !== undefined) {
    const banks = new Set(crossings.flatMap((c) => [keyOf(c.entry), keyOf(c.exit)]));
    const wet = along.size === 0 ? null : wetSides(waters.map((w) => w.ring), waters.length, crossings.map((c) => c.course));
    walks.forEach((w, i) => {
      if (w === null) return;
      const { entry, exit } = crossings[i];
      for (const [walk, other] of [[w.into, exit], [w.from, entry]] as const) {
        if (walk.pts.length < 2) continue;
        cutBack(out, walk, other, banks, pins, keep);
        if (wet !== null && along.has(cutOf[i])) runStraight(out, walk, other, pins, keep, wet, band);
      }
    });
  }
  // Each chord's banks settled on the existing vertices, so the insertion lays it as one edge between them (N-54 (1)).
  const shore = new Set<string>();
  for (const w of waters) for (const ring of [w.ring, ...(w.holes ?? [])]) for (const q of ring) shore.add(`${String(q.x)},${String(q.y)}`);
  const settled = crossings.map((c, i): WaterCrossing => {
    if (!c.chord) return c;
    const s = settleChord(c.entry, c.exit, ringOf[i], shore, src);
    return { body: c.body, entry: s.entry, exit: s.exit, chord: true, course: [s.entry, s.exit], clear: s.clear, ...(c.routed === true ? { routed: true } : {}) };
  });
  // The land side beside a bank the settling moved, over the water: the settling undone, the crossing routed along its
  // banks in the next round, or — where that round found no route for it — left as it was made and not clear (C-0567).
  const placed = swapped(out, crossings, settled);
  if (band !== undefined && settled.some((c, i) => c.entry !== crossings[i].entry || c.exit !== crossings[i].exit)) {
    const wet = wetSides(waters.map((w) => w.ring), waters.length, settled.map((c) => c.course));
    const again: number[] = [];
    settled.forEach((c, i) => {
      const m = placed.length;
      const e = c.entry === crossings[i].entry ? -1 : bankAt(placed, c.entry, c.exit, -1);
      const x = c.exit === crossings[i].exit ? -1 : bankAt(placed, c.exit, c.entry, 1);
      if (!(e >= 0 && wet.over(placed[(e + m - 1) % m], c.entry)) && !(x >= 0 && wet.over(c.exit, placed[(x + 1) % m]))) return;
      again.push(cutOf[i]);
      settled[i] = { ...crossings[i], clear: false };
    });
    if (again.some((i) => !along.has(i))) return { ring: placed, crossings: settled, keep, shores, again };
    if (again.length > 0) return { ring: swapped(out, crossings, settled), crossings: settled, keep: keptOf(keep, crossings, settled), shores, again: [] };
  }
  return { ring: placed, crossings: settled, keep: keptOf(keep, crossings, settled), shores, again: [] };
}

/** A crossing is at most this many times as long as the river is wide at it: our own choice, no source gives it (C-0900). */
export const SLANT_RATIO = 1.5;
/** The river's width at a crossing is read through these shares of its chord, in so many directions round a half circle. */
const WIDTH_SHARES = [0.25, 0.5, 0.75] as const;
const WIDTH_DIRECTIONS = 60;
const DIRECTIONS: readonly XY[] = Array.from({ length: WIDTH_DIRECTIONS }, (_, i) => {
  const a = quot(i * 3.141592653589793, WIDTH_DIRECTIONS, 'count', 'width direction');
  return { x: dmath.cos(a), y: dmath.sin(a) };
});
/** The points a long chord may be turned about, as shares of it from its entry, in the order they are tried. */
export const TURN_ABOUT = [0.5, 0.25, 0.75] as const;
/** The turning's step, how far it goes, and the halvings of its last step; the chord found is this much under the limit (cm), for its ends may take a corner of the shore. */
const TURN_STEP_DEG = 1;
const TURN_MOST_DEG = 90;
const TURN_HALVINGS = 20;
const TURN_SPARE_CM = 100;
/** An end this near a corner of the shore takes the corner (cm), as a slid one does. */
const SHORE_CORNER_CM = 50;
/** An end walks at most so many times the chord as found along its bank. */
const WALK_REACH = 2;
/** The walk stands so far off its bank where the water lies on the wall's inside, and where it lies outside (cm). */
const WALK_INNER_CM = 800;
const WALK_OUTER_CM = 1500;
/** The wall leaves the edge at most so far back from the crossing, and at most this share of the edge's length; the steps the place is looked for by, and the last step's halvings. */
const LEAVE_REACH_CM = 15_000;
const LEAVE_REACH_SHARE = 0.25;
const LEAVE_STEP_CM = 100;
const LEAVE_HALVINGS = 12;
/** It leaves the edge before it comes so near to a gate's place or another crossing's bank (cm). */
const STOP_CLEAR_CM = 500;
/** The walk's points: how far apart along the bank, the stretch of bank their normal is read over to either side (cm), and the shares of the distance tried where there is no room. */
const WALK_STEP_CM = 200;
const WALK_NORMAL_CM = 500;
const ROOM_SHARES = [1, 0.75, 0.5, 0.25, 0.05] as const;
/** Such a point stands off every part of the bank by at least this share of what is asked: in a bend the bank comes round to it. */
const ROOM_KEPT = 0.6;
/** Drawn taut the walk comes no nearer to the bank than this share of the least distance it had there. */
const TAUT_KEPT = 0.85;
/** The edge stands for so much of the wall's way before a walked bank (cm). */
const LEAD_CM = 10_000;

/**
 * How wide the river is where the chord ab crosses it (cm): the least of the shortest chords from bank to bank through ab's quarter, middle
 * and three-quarter points. Only the face's outer ring is read: an island is no bank, and beside an island's tip a square crossing would
 * pass for a slant. Infinity where none of the three lies in the water, or no chord through one ends within ab's length of ab's box.
 */
export function riverWidth(face: Pick<WaterRing, 'ring'>, a: XY, b: XY): number {
  const { ring } = face;
  const l = dist(a, b);
  const x0 = Math.min(a.x, b.x) - l;
  const x1 = Math.max(a.x, b.x) + l;
  const y0 = Math.min(a.y, b.y) - l;
  const y1 = Math.max(a.y, b.y) + l;
  // A chord through a point of ab that is shorter than ab ends within that box.
  const sides: [XY, XY][] = [];
  ring.forEach((c, i) => {
    const d = ring[i + 1 === ring.length ? 0 : i + 1];
    if (Math.max(c.x, d.x) >= x0 && Math.min(c.x, d.x) <= x1 && Math.max(c.y, d.y) >= y0 && Math.min(c.y, d.y) <= y1) sides.push([c, d]);
  });
  let least = Infinity;
  for (const share of WIDTH_SHARES) {
    const p = pointOn(a, b, share);
    if (!inside(ring, p)) continue;
    for (const u of DIRECTIONS) {
      let ahead = Infinity;
      let behind = Infinity;
      for (const [c, d] of sides) {
        const oc = u.x * (c.y - p.y) - u.y * (c.x - p.x);
        const od = u.x * (d.y - p.y) - u.y * (d.x - p.x);
        if ((oc > 0) === (od > 0)) continue;
        // A side that runs along the direction within a centimetre is cut at its first point.
        const q = pointOn(c, d, Math.abs(oc - od) < 1 ? 0 : quot(oc, oc - od, 'area', 'width cut'));
        if (q.x < x0 || q.x > x1 || q.y < y0 || q.y > y1) continue;
        const at = u.x * (q.x - p.x) + u.y * (q.y - p.y);
        if (at >= 0) ahead = Math.min(ahead, at);
        else behind = Math.min(behind, -at);
      }
      least = Math.min(least, ahead + behind);
    }
  }
  return least;
}

/** The water face a crossing lies on: of its body's, the one whose bank its entry stands on (settled within 26 cm, and rounded). */
export function faceOf(waters: readonly WaterRing[], c: Pick<WaterCrossing, 'body' | 'entry'>): WaterRing {
  const own = waters.filter((o) => o.body === c.body);
  return own.find((o) => distToRing(c.entry, o.ring) < 30) ?? own[0];
}

/** Is the crossing a chord longer than `SLANT_RATIO` times the river's width at it? A course is no chord and never long. */
export function isLong(waters: readonly WaterRing[], c: WaterCrossing): boolean {
  return c.chord && dist(c.entry, c.exit) > SLANT_RATIO * riverWidth(faceOf(waters, c), c.entry, c.exit);
}

/** What a crossing is squared by, besides the line and the water. */
export interface SquareInput {
  /** The edge as given and its band (cm). */
  readonly edge: readonly XY[];
  readonly bandCm: number;
  /** The arena's existing vertices in a box: the banks are settled on them. */
  readonly near: VerticesIn;
  /** The gates' places on the edge and the other crossings' banks: the wall leaves the edge between the crossing and the first of them. */
  readonly stops: readonly XY[];
  /** The laws of a side besides the water and the band: the standing ways, the core, the wall before. */
  lawful(a: XY, b: XY): boolean;
  /** Does p keep the frame's clearance? */
  framed(p: XY): boolean;
}

/** One end's walk along its bank. */
export interface ShoreWalk {
  /** The stretch of bank walked, from the end as found to the end now. */
  readonly bank: readonly LatticePoint[];
  /** What stands for the edge in the band there: the 100 m of the line before the bank, and that stretch. */
  readonly line: LatticePoint[];
  /** How far off the bank the wall keeps where there is room (cm). */
  readonly offCm: number;
  /** The corners it walks by, neither the place it leaves the line at nor the crossing's end among them. */
  readonly corners: readonly LatticePoint[];
}

/** The line with one crossing squared. */
export interface Squared {
  readonly ring: LatticePoint[];
  readonly crossing: WaterCrossing;
  readonly walks: ShoreWalk[];
}

/**
 * A long crossing (`isLong`) taken the short way: its chord is turned about its point at the share `about` until it is at most `SLANT_RATIO`
 * times the river's width, the lesser turn first, then the other. The wall leaves the line where that stands off the bank, walks the
 * bank on land to the chord's end, drawn taut, and does the same on the far side. Returns the line so made, which stands in the
 * edge's place; null where neither turn holds. The chord is turned, not picked from pairs of shore points: a pick jumps by metres when the
 * edge moves by a centimetre.
 */
export function squareCrossing(line: readonly LatticePoint[], c: WaterCrossing, waters: readonly WaterRing[], s: SquareInput, about: number): Squared | null {
  const i0 = line.findIndex((p, i) => keyOf(p) === keyOf(c.entry) && keyOf(line[i + 1 === line.length ? 0 : i + 1]) === keyOf(c.exit));
  if (i0 < 0) return null;
  const w = faceOf(waters, c);
  const bank = loopOf(w.ring);
  const at = loopOf(line);
  const limit = bandLimit(s.bandCm);
  const long = dist(c.entry, c.exit);
  const entryAt = at.along[i0];
  const exitAt = entryAt + long;
  const foundEntry = bank.of(c.entry);
  const foundExit = bank.of(c.exit);
  const water = wetSides(waters.map((o) => o.ring), waters.length);
  const corners = [w.ring, ...(w.holes ?? [])].flat();
  const shore = new Set(waters.flatMap((o) => [o.ring, ...(o.holes ?? [])].flat().map(keyOf)));
  const banks = w.ring.map((p, i): readonly [XY, XY] => [p, w.ring[i + 1 === w.ring.length ? 0 : i + 1]]);
  // Along the bank with its ring the water lies to the left where the ring is counter-clockwise.
  const waterLeft = area2(w.ring) > 0;

  const angle = dmath.atan2(c.exit.y - c.entry.y, c.exit.x - c.entry.x);
  /** The first shore met from m on the direction `turn` radians, within twice the chord as found. */
  const shoreFrom = (m: XY, turn: number, way: 1 | -1): XY | null => {
    const z = { x: m.x + way * 2 * long * dmath.cos(turn), y: m.y + way * 2 * long * dmath.sin(turn) };
    let first = Infinity;
    for (const [p, q] of banks) {
      if (Math.max(p.x, q.x) < Math.min(m.x, z.x) || Math.min(p.x, q.x) > Math.max(m.x, z.x) || Math.max(p.y, q.y) < Math.min(m.y, z.y) || Math.min(p.y, q.y) > Math.max(m.y, z.y)) continue;
      const x = crossParams(m, z, p, q);
      if (x !== null && x.t < first) first = x.t;
    }
    return first === Infinity ? null : pointOn(m, z, first);
  };
  /** The chord through m turned by so many degrees, where it is short enough. */
  const shortAt = (m: XY, deg: number): readonly [XY, XY] | null => {
    const turn = angle + quot(deg * 3.141592653589793, 180, 'count', 'turned chord');
    const a = shoreFrom(m, turn, -1);
    const b = shoreFrom(m, turn, 1);
    return a !== null && b !== null && dist(a, b) <= SLANT_RATIO * riverWidth(w, a, b) - TURN_SPARE_CM ? [a, b] : null;
  };
  /** The short chords after the least turn to the one side and to the other, the lesser turn first. */
  const turned = (m: XY): (readonly [XY, XY])[] => {
    const out: { readonly deg: number; readonly chord: readonly [XY, XY] }[] = [];
    for (const way of [1, -1]) {
      let hi = TURN_STEP_DEG;
      let chord = shortAt(m, way * hi);
      while (chord === null && hi < TURN_MOST_DEG) {
        hi += TURN_STEP_DEG;
        chord = shortAt(m, way * hi);
      }
      if (chord === null) continue;
      let lo = hi - TURN_STEP_DEG;
      for (let h = 0; h < TURN_HALVINGS; h += 1) {
        const mid = (lo + hi) * 0.5;
        const nearer = shortAt(m, way * mid);
        if (nearer === null) lo = mid;
        else {
          hi = mid;
          chord = nearer;
        }
      }
      out.push({ deg: hi, chord });
    }
    return out.sort((p, q) => p.deg - q.deg).map((o) => o.chord);
  };
  const cornered = (p: LatticePoint): LatticePoint => {
    let best = p;
    let far = SHORE_CORNER_CM;
    for (const q of corners) {
      const d = dist(p, q);
      if (d < far) {
        far = d;
        best = lat(q);
      }
    }
    return best;
  };

  /** How far back from the place `from` of the line the wall leaves it, for the distance `off` from the bank: at the place itself, so that it stands still when the edge moves by a centimetre. */
  const leaves = (from: number, way: 1 | -1, off: number): number => {
    const most = Math.min(LEAVE_REACH_CM, at.length * LEAVE_REACH_SHARE);
    const clear = (go: number): boolean => {
      const p = at.at(from + way * go);
      return distToRing(p, w.ring) >= off && !inside(w.ring, p);
    };
    let go = 0;
    while (go < most) {
      const next = Math.min(go + LEAVE_STEP_CM, most);
      const q = at.at(from + way * next);
      if (s.stops.some((z) => dist(z, q) < STOP_CLEAR_CM)) return go;
      if (clear(next)) {
        let lo = go;
        let hi = next;
        for (let h = 0; h < LEAVE_HALVINGS; h += 1) {
          const mid = (lo + hi) * 0.5;
          if (clear(mid)) hi = mid;
          else lo = mid;
        }
        return hi;
      }
      go = next;
    }
    return go;
  };
  /** The way of an end along its bank, the shorter one round: with the ring (1) or against it, and how far. */
  const walkOf = (from: number, p: XY): { readonly way: 1 | -1; readonly go: number } => {
    const go = roundOf(bank.of(p) - from, bank.length);
    return go <= bank.length * 0.5 ? { way: 1, go } : { way: -1, go: bank.length - go };
  };
  const stretchOf = (from: number, way: 1 | -1, cm: number): LatticePoint[] => {
    const on = w.ring
      .map((p, i) => ({ p, go: roundOf(way * (bank.along[i] - from), bank.length) }))
      .filter(({ go }) => go > 0 && go < cm)
      .sort((p, q) => p.go - q.go);
    return withoutRepeats([lat(bank.at(from)), ...on.map(({ p }) => p), lat(bank.at(from + way * cm))]);
  };
  /** The line's last 100 m before the place `from`, coming to it. */
  const leadOf = (from: number, way: 1 | -1): LatticePoint[] => {
    const on = line
      .map((p, i) => ({ p, go: roundOf(way * (at.along[i] - from), at.length) }))
      .filter(({ go }) => go > 0 && go < LEAD_CM)
      .sort((p, q) => q.go - p.go);
    return [lat(at.at(from + way * LEAD_CM)), ...on.map(({ p }) => p)];
  };
  /** One end's walk, from the place `first` of the line to the crossing's end `end`, which stands at `to` along the bank; without that end, and null where a side of it does not hold. */
  const walkIn = (first: XY, way: 1 | -1, off: number, to: number, end: LatticePoint, bands: readonly (readonly XY[])[]): LatticePoint[] | null => {
    const holds = (a: XY, b: XY): boolean => (!s.framed(a) || s.framed(b)) && !water.over(a, b) && s.lawful(a, b) && bands.some((l) => sideDeparture(a, b, l, limit) <= limit);
    const fromBank = (p: XY): number => distToRing(p, w.ring);
    const from = bank.of(first);
    const cm = roundOf(way * (to - from), bank.length);
    const out = [lat(first)];
    // Where the line's place lies beyond the crossing's end already, the wall goes straight to the end.
    if (cm < bank.length * 0.5) {
      const land = (way > 0) === waterLeft ? 1 : -1;
      const n = Math.max(0, Math.ceil(quot(cm - off, WALK_STEP_CM, 'length', 'walk points')));
      for (let j = 1; j <= n; j += 1) {
        const u = from + way * quot(j * (cm - off), n, 'count', 'walk point');
        const p = bank.at(u);
        const a = bank.at(u - way * WALK_NORMAL_CM);
        const b = bank.at(u + way * WALK_NORMAL_CM);
        const l = dist(a, b);
        if (l < 1) continue;
        const nx = land * quot(b.y - a.y, l, 'length', 'walk normal');
        const ny = -land * quot(b.x - a.x, l, 'length', 'walk normal');
        const last = out[out.length - 1];
        for (const share of ROOM_SHARES) {
          const q = lat({ x: p.x + share * off * nx, y: p.y + share * off * ny });
          // On along the bank, by a metre or more: a walk that comes back on itself is none.
          const on = dist(q, last) > 100 && (q.x - last.x) * (b.x - a.x) + (q.y - last.y) * (b.y - a.y) > 0;
          if (!on || fromBank(q) < ROOM_KEPT * share * off || !holds(last, q)) continue;
          out.push(q);
          break;
        }
      }
    }
    // The points nearest the end fall out until the wall comes to it straight.
    while (!holds(out[out.length - 1], end)) {
      if (out.length === 1) return null;
      out.pop();
    }
    // Drawn taut; the distance kept is the least of the points between and of the two ends.
    const taut = [out[0]];
    for (let i = 0; i < out.length - 1; ) {
      let j = out.length - 1;
      for (; j > i + 1; j -= 1) {
        const least = Math.min(...out.slice(i, j + 1).map(fromBank));
        const n = Math.ceil(quot(dist(out[i], out[j]), WALK_STEP_CM, 'length', 'taut samples'));
        const [p, q] = [out[i], out[j]];
        if (holds(p, q) && Array.from({ length: n }, (_, k) => pointOn(p, q, quot(k, n, 'count', 'taut sample'))).every((z) => fromBank(z) >= TAUT_KEPT * least)) break;
      }
      taut.push(out[j]);
      i = j;
    }
    return taut;
  };

  const m = pointOn(c.entry, c.exit, about);
  if (!inside(w.ring, m)) return null;
  for (const [p, q] of turned(m)) {
    const { entry, exit, clear } = settleChord(cornered(lat(p)), cornered(lat(q)), w, shore, s.near);
    if (!clear || !chordInWater(w, entry, exit) || dist(entry, exit) > SLANT_RATIO * riverWidth(w, entry, exit)) continue;
    if (sideDeparture(entry, exit, s.edge, limit) > limit || !s.lawful(entry, exit) || (s.framed(c.entry) && !s.framed(entry)) || (s.framed(c.exit) && !s.framed(exit))) continue;
    const a = walkOf(foundEntry, entry);
    const b = walkOf(foundExit, exit);
    if (a.go > WALK_REACH * long || b.go > WALK_REACH * long) continue;
    const walked = [stretchOf(foundEntry, a.way, a.go), stretchOf(foundExit, b.way, b.go)];
    const lines = [withoutRepeats([...leadOf(entryAt, -1), ...walked[0]]), withoutRepeats([...leadOf(exitAt, 1), ...walked[1]])];
    const bands = [s.edge, ...lines.filter((_, i) => walked[i].length > 1).map(thereAndBack)];
    // The wall goes the entry's way and against the exit's; the town lies on its left.
    const offA = (a.way > 0) === waterLeft ? WALK_INNER_CM : WALK_OUTER_CM;
    const offB = (b.way > 0) === waterLeft ? WALK_OUTER_CM : WALK_INNER_CM;
    const leftAt = entryAt - leaves(entryAt, -1, offA);
    const metAt = exitAt + leaves(exitAt, 1, offB);
    const into = walkIn(at.at(leftAt), a.way, offA, foundEntry + a.way * a.go, entry, bands);
    if (into === null) continue;
    const from = walkIn(at.at(metAt), b.way, offB, foundExit + b.way * b.go, exit, bands);
    if (from === null) continue;
    const rest = line
      .map((z, i) => ({ z, go: roundOf(at.along[i] - metAt, at.length) }))
      .filter(({ go }) => go > TOUCH_CM && go < at.length - (metAt - leftAt) - TOUCH_CM)
      .sort((y, z) => y.go - z.go)
      .map(({ z }) => z);
    // The ring opens where the line did, where that point still stands.
    const start = Math.max(0, rest.indexOf(line[0]));
    const ring = openRing([...rest.slice(start), ...into, entry, exit, ...[...from].reverse(), ...rest.slice(0, start)]);
    const walks: ShoreWalk[] = [into, from].map((o, i) => ({ bank: walked[i], line: lines[i], offCm: i === 0 ? offA : offB, corners: o.slice(1) }));
    return { ring, crossing: { ...c, entry, exit, chord: true, clear: true, course: [entry, exit] }, walks: walks.filter((o) => o.bank.length > 1) };
  }
  return null;
}

/** An open line without a point twice in a row. */
function withoutRepeats(pts: readonly LatticePoint[]): LatticePoint[] {
  return pts.filter((p, i) => i === 0 || keyOf(p) !== keyOf(pts[i - 1]));
}

/** Where each bank the settling moved stands now, by the key of its place before. */
function movedBanks(before: readonly WaterCrossing[], after: readonly WaterCrossing[]): Map<string, LatticePoint> {
  const moved = new Map<string, LatticePoint>();
  before.forEach((c, i) => {
    if (after[i].entry !== c.entry) moved.set(keyOf(c.entry), after[i].entry);
    if (after[i].exit !== c.exit) moved.set(keyOf(c.exit), after[i].exit);
  });
  return moved;
}

/** The ring with its settled banks at their places. */
function swapped(out: readonly LatticePoint[], before: readonly WaterCrossing[], after: readonly WaterCrossing[]): LatticePoint[] {
  const moved = movedBanks(before, after);
  return openRing(out.map((q) => moved.get(keyOf(q)) ?? q));
}

/** The kept points' keys with the settled banks' places in them. */
function keptOf(keep: ReadonlySet<string>, before: readonly WaterCrossing[], after: readonly WaterCrossing[]): Set<string> {
  const moved = movedBanks(before, after);
  const kept = new Set<string>();
  for (const q of keep) {
    const m = moved.get(q);
    kept.add(m === undefined ? q : keyOf(m));
  }
  return kept;
}

/**
 * The least land beyond a river that the wall goes over it for (J896, J898): so much (cm²), some of it so far from the river (cm). Our own numbers, both; so is the
 * tenth: on a small frame siting gives a town of 6 ha both banks, and there a tenth of the walled land is enough.
 */
const FAR_LAND_CM2 = 7e8;
const FAR_DEEP_CM = 10_000;
const FAR_SHARE = 0.1;

/** The boundary with its crossings, as `crossWater` gives them. */
type Crossed = Pick<ReturnType<typeof crossWater>, 'ring' | 'crossings' | 'shores'>;

/** A piece of land beyond a river that the boundary takes between crossing `from` and the next: its area (cm²), the way along the plaza's bank in its place, and the ring without it. */
export interface FarPiece {
  readonly from: number;
  readonly cm2: number;
  /** The longer of its two crossings (cm). */
  readonly overCm: number;
  /** The walk on the town's own bank, from the first crossing's entry to the second's exit. */
  readonly bank: readonly LatticePoint[];
  readonly ring: LatticePoint[];
}

/** Where p stands on the ring: its side and the share of it. */
function sideOn(ring: readonly LatticePoint[], p: XY): { j: number; u: number; d2: number } {
  let best = { j: 0, u: 0, d2: Infinity };
  ring.forEach((a, j) => {
    const f = footOn(p, a, ring[j + 1 === ring.length ? 0 : j + 1]);
    if (f.d2 < best.d2) best = { j, u: f.t, d2: f.d2 };
  });
  return best;
}

/**
 * The pieces of far bank too small for a wall (J898): between two crossings of one water face that follow each other the boundary goes over
 * and comes back, and what it takes there is under `FAR_LAND_CM2` or nowhere `FAR_DEEP_CM` from the water, and under `FAR_SHARE` of the walled
 * land. The least first. The land that holds `home` is never such a piece.
 */
export function smallPieces({ ring, crossings }: Crossed, waters: readonly WaterRing[], home: XY | null): FarPiece[] {
  const n = crossings.length;
  const whole = Math.abs(area2(ring)) * 0.5;
  const out: FarPiece[] = [];
  for (let i = 0; i < n && n >= 2; i += 1) {
    const a = crossings[i];
    const b = crossings[i + 1 === n ? 0 : i + 1];
    const face = faceOf(waters, a);
    if (a.body !== b.body || faceOf(waters, b) !== face || !a.chord || !b.chord) continue;
    const [i0, i1] = [bankAt(ring, a.exit, a.entry, 1), bankAt(ring, b.entry, b.exit, -1)];
    if (i0 < 0 || i1 < 0) continue;
    const run = (from: number, to: number): LatticePoint[] => {
      const pts = [ring[from]];
      for (let k = from; k !== to; ) {
        k = k + 1 === ring.length ? 0 : k + 1;
        pts.push(ring[k]);
      }
      return pts;
    };
    const arc = (p: XY, q: XY): LatticePoint[] => {
      const [s, t] = [sideOn(face.ring, p), sideOn(face.ring, q)];
      return shoreArc(face.ring, s.j, s.u, t.j, t.u).vertices;
    };
    const piece = run(i0, i1);
    const land = ccwLand([...piece, ...arc(b.entry, a.exit)]);
    if (land === null || (home !== null && inside(land, home))) continue;
    const cm2 = Math.abs(area2(land)) * 0.5;
    const deep = (): boolean => piece.some((p, k) => k > 0 && sideDeparture(piece[k - 1], p, face.ring) >= FAR_DEEP_CM);
    if (cm2 >= FAR_SHARE * whole || (cm2 >= FAR_LAND_CM2 && deep())) continue;
    const bank = [a.entry, ...arc(a.entry, b.exit), b.exit].filter((p, k, l) => k === 0 || p.x !== l[k - 1].x || p.y !== l[k - 1].y);
    // The rest of the ring runs from the second crossing's exit round to the first one's entry.
    const next = i1 + 1 === ring.length ? 0 : i1 + 1;
    const last = i0 === 0 ? ring.length - 1 : i0 - 1;
    const rest = run(next, last);
    out.push({ from: i, cm2, overCm: Math.max(dist(a.entry, a.exit), dist(b.entry, b.exit)), bank, ring: [...rest, ...bank.slice(1, -1)] });
  }
  return out.sort((p, q) => p.cm2 - q.cm2 || p.from - q.from);
}

/** The ring where it runs counter-clockwise, land inside it; null where it does not: a bay of the wall, no land beyond the river. */
function ccwLand(ring: readonly LatticePoint[]): readonly LatticePoint[] | null {
  return area2(ring) > 0 ? ring : null;
}

/** The boundary kept on the town's own bank in place of `piece`. */
export function withoutPiece(made: Crossed, piece: FarPiece): Crossed {
  const n = made.crossings.length;
  return { ring: piece.ring, crossings: made.crossings.filter((_, i) => i !== piece.from && i !== (piece.from + 1) % n), shores: [...made.shores, [...piece.bank]] };
}

/** The water gate record of crossing `i` (C-0087): kind `water`, way null, its banks the two `gate_end` vertices. */
export function waterGateOf(i: number, c: WaterCrossing, enceinte: Id, epoch: number): WaterGate {
  const id = `gate:w${String(i)}`;
  return {
    id,
    enceinte,
    // The gate's own address (C-0226 (8)): the junction S4 would name is no water gate's — no way passes it.
    junction: id,
    way: null,
    kind: 'water',
    banks: [
      { role: 'gate_end', entity: id, ordinal: 0 },
      { role: 'gate_end', entity: id, ordinal: 1 },
    ],
    lifecycle: generated(epoch),
    bankAt: [c.entry, c.exit],
    body: c.body,
  };
}

/**
 * §4.12's `waterGates(trace, water, k)` (C-0087): the water gates of a closed trace over the water set's faces (read
 * through the façade) — one per stretch of the trace over water, in trace order, each with its two bank points.
 */
export function waterGates(trace: Polygon, water: WaterSet, k: Kernel, opts: { key?: PlatKey; enceinte?: Id; epoch?: number } = {}): WaterGate[] {
  const ring = ccw(openRing(trace.map((p) => lat(p))));
  const r = crossWater(ring, new Set(), waterRings(water, k, opts.key ?? GROUND), arenaVertices(k, opts.key ?? GROUND));
  return r.crossings.map((c, i) => waterGateOf(i, c, opts.enceinte ?? 'enceinte:1', opts.epoch ?? 0));
}
