// Plane helpers of the trace strategy (M0-c-02): distances, crossings, containment, rings' orientation, the
// self-touch test F-WALL's detection reads and the clip of a line by regions the strips stop at. Values in cm (doubles
// or lattice points); every division by a variable goes through `ratio` (§3.2 (8), C-0044), every real function other
// than + − × ÷ and √ through the kernel's dmath (§6.5 (2)). No arena is read here.
import { LATTICE, orient2d, snap, type LatticePoint } from '@plat/kernel';
import { insideRing, quot, segmentsMeet } from '../siting/geom.js';
import type { XY } from './types.js';

/**
 * Two segments closer than this touch: the insertion's attraction distance (`LATTICE.attractCm`, 26 cm; a vertex within
 * it of an edge would be attracted onto that edge, §3.6). Not the infill planner's half-unit `TOUCH_CM` (0.5 cm), a
 * different quantity under the same name.
 */
export const TOUCH_CM = LATTICE.attractCm;

/** The lattice point nearest (x, y); RangeError off the lattice's range (the kernel's one door, §3.2 (7)). */
export function lat(p: XY): LatticePoint {
  const s = snap(p.x, p.y);
  if (!s.ok) throw new RangeError(`enceinte: (${String(p.x)}, ${String(p.y)}) lies off the lattice's range`);
  return s.value;
}

/** Squared length of b − a. */
export function d2(a: XY, b: XY): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return dx * dx + dy * dy;
}

/** The distance of a and b. */
export function dist(a: XY, b: XY): number {
  return Math.sqrt(d2(a, b));
}

/** The unit vector of v, or null when it is shorter than a centimetre. */
export function unitOf(v: XY): XY | null {
  const l = Math.sqrt(v.x * v.x + v.y * v.y);
  if (l < 1) return null;
  return { x: quot(v.x, l, 'length', 'unit'), y: quot(v.y, l, 'length', 'unit') };
}

/** Twice the signed area of a ring (counter-clockwise positive). */
export function area2(ring: readonly XY[]): number {
  let s = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[i + 1 === ring.length ? 0 : i + 1];
    s += a.x * b.y - b.x * a.y;
  }
  return s;
}

/** The ring counter-clockwise (a copy; reversed when it was clockwise). */
export function ccw<T extends XY>(ring: readonly T[]): T[] {
  return area2(ring) < 0 ? [...ring].reverse() : [...ring];
}

/** The ring without a closing repeat of its first point and without consecutive repeats. */
export function openRing<T extends XY>(ring: readonly T[]): T[] {
  const out: T[] = [];
  for (const p of ring) {
    const last = out[out.length - 1];
    if (last === undefined || last.x !== p.x || last.y !== p.y) out.push(p);
  }
  while (out.length > 1 && out[0].x === out[out.length - 1].x && out[0].y === out[out.length - 1].y) out.pop();
  return out;
}

/** The point of segment ab nearest p, with its parameter t ∈ [0, 1] and squared distance. */
export function footOn(p: XY, a: XY, b: XY): { at: XY; t: number; d2: number } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  let t = l2 < 1 ? 0 : quot((p.x - a.x) * dx + (p.y - a.y) * dy, l2, 'area', 'segment foot');
  if (t < 0) t = 0;
  if (t > 1) t = 1;
  const at = { x: a.x + t * dx, y: a.y + t * dy };
  return { at, t, d2: d2(p, at) };
}

/** The squared distance of segments ab and cd (0 when they meet). */
export function segD2(a: XY, b: XY, c: XY, d: XY): number {
  if (segmentsMeet(a, b, c, d)) return 0;
  return Math.min(footOn(a, c, d).d2, footOn(b, c, d).d2, footOn(c, a, b).d2, footOn(d, a, b).d2);
}

/**
 * Do the closed segments ab and cd meet (touch or cross)? The package's one exact test, `siting/geom.ts`'s `segmentsMeet`
 * (orient2d's signs), under the name this module has always exported.
 */
export { segmentsMeet as segmentsCross };

/**
 * The parameters (t on ab, u on cd) where segment ab properly crosses the line of segment cd within both segments, or
 * null (parallel, or meeting outside either). Doubles; the caller rounds the point it keeps.
 */
export function crossParams(a: XY, b: XY, c: XY, d: XY): { t: number; u: number } | null {
  const rx = b.x - a.x;
  const ry = b.y - a.y;
  const sx = d.x - c.x;
  const sy = d.y - c.y;
  const den = rx * sy - ry * sx;
  if (Math.abs(den) < 1) return null;
  const qx = c.x - a.x;
  const qy = c.y - a.y;
  const t = quot(qx * sy - qy * sx, den, 'area', 'crossing');
  const u = quot(qx * ry - qy * rx, den, 'area', 'crossing');
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return { t, u };
}

/** Is q strictly inside the ring (even–odd; on the ring counts as outside)? */
export function inside(ring: readonly XY[], q: XY): boolean {
  return insideRing(ring, q, false);
}

/** The distance of p from the closed ring's line. */
export function distToRing(p: XY, ring: readonly XY[]): number {
  let best = Infinity;
  for (let i = 0; i < ring.length; i += 1) {
    const f = footOn(p, ring[i], ring[i + 1 === ring.length ? 0 : i + 1]);
    if (f.d2 < best) best = f.d2;
  }
  return Math.sqrt(best);
}

/** The tolerance of `departure` (cm): it reads the largest distance at most this much below the exact one (N-7). */
export const DEPARTURE_TOL_CM = 0.5;

/**
 * The largest distance of the closed line `line` from the closed ring `ring` (S3 (9)'s test: "the trace departs from the
 * boundary by ≤ 40 m everywhere"), to within `DEPARTURE_TOL_CM` below the exact value (N-7): a distance from a set moves
 * by at most the distance moved, so a stretch of half-length h about a point at distance d holds nothing farther than
 * d + h; each side's stretches are halved, from its two ends and its middle, until none can hold a point farther than
 * the largest distance found plus the tolerance. Never above the exact value.
 */
export function departure(line: readonly XY[], ring: readonly XY[]): number {
  let worst = 0;
  for (let i = 0; i < line.length; i += 1) worst = sideDeparture(line[i], line[i + 1 === line.length ? 0 : i + 1], ring, worst);
  return worst;
}

/**
 * The largest distance of segment ab from the closed ring `ring`, or `floor` when that is larger, to within
 * `DEPARTURE_TOL_CM` below the exact value (the halving of `departure`).
 */
export function sideDeparture(a: XY, b: XY, ring: readonly XY[], floor = 0): number {
  let worst = floor;
  const n = ring.length;
  // The squared distance of the point at t from each side of the ring; the point's distance is the least of them.
  const sides = (t: number): Float64Array => {
    const p = { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
    const out = new Float64Array(n);
    for (let i = 0; i < n; i += 1) out[i] = footOn(p, ring[i], ring[i + 1 === n ? 0 : i + 1]).d2;
    return out;
  };
  const least = (d: Float64Array): number => {
    let m = Infinity;
    for (let i = 0; i < n; i += 1) if (d[i] < m) m = d[i];
    return Math.sqrt(m);
  };
  // A bound on the stretch between two points: the distance from one side of the ring is convex along a segment, so on
  // the stretch it is at most the larger of its two ends; the ring's distance is at most that for every side (perf).
  const bound = (d0: Float64Array, d1: Float64Array): number => {
    let m = Infinity;
    for (let i = 0; i < n; i += 1) {
      const v = d0[i] > d1[i] ? d0[i] : d1[i];
      if (v < m) m = v;
    }
    return Math.sqrt(m);
  };
  const s0 = sides(0);
  const da = least(s0);
  if (da > worst) worst = da;
  const l = dist(a, b);
  if (l === 0 || n === 0) return worst;
  const s1 = sides(1);
  const db = least(s1);
  if (db > worst) worst = db;
  const stack: [number, Float64Array, number, Float64Array][] = [[0, s0, 1, s1]];
  while (stack.length > 0) {
    const [t0, d0, t1, d1] = stack.pop() as [number, Float64Array, number, Float64Array];
    if (bound(d0, d1) <= worst + DEPARTURE_TOL_CM) continue;
    const tm = (t0 + t1) * 0.5;
    const dmS = sides(tm);
    const dm = least(dmS);
    if (dm > worst) worst = dm;
    const half = l * (t1 - t0) * 0.5;
    if (dm + half <= worst + DEPARTURE_TOL_CM) continue;
    stack.push([t0, d0, tm, dmS], [tm, dmS, t1, d1]);
  }
  return worst;
}

/**
 * An open line as a closed ring that runs there and back over it: `sideDeparture` and `sideHolds` read closed rings, and
 * the chord between the line's two ends is no part of it.
 */
export function thereAndBack<T extends XY>(line: readonly T[]): T[] {
  return [...line, ...line.slice(1, -1).reverse()];
}

/**
 * An upper bound on the largest distance from the closed ring `ring` of the points of segment ab: the distance at
 * samples no more than `stepCm` apart (both ends among them), plus half their spacing — a distance from a set changes
 * by at most the distance moved, so no point of the segment lies farther than that (C-0232 (2)).
 */
export function segmentDepartureBound(a: XY, b: XY, ring: readonly XY[], stepCm: number): number {
  const l = dist(a, b);
  const n = Math.max(1, Math.ceil(quot(l, stepCm, 'length', 'departure step')));
  let worst = 0;
  for (let s = 0; s <= n; s += 1) {
    const t = quot(s, n, 'count', 'departure sample');
    const d = distToRing({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }, ring);
    if (d > worst) worst = d;
  }
  return worst + quot(l, 2 * n, 'length', 'departure spacing');
}

/**
 * The limit a trace's side is held to: the band less one lattice unit, so a point rounded to the lattice afterwards
 * (at most √½ cm) still lies within the band (C-0232 (2)).
 */
export function bandLimit(bandCm: number): number {
  return bandCm - LATTICE.unitCm;
}

/** The coarse and fine sample spacings of the band check (cm): a side is resampled finely only near the limit. */
export const BAND_STEP_COARSE_CM = 100;
export const BAND_STEP_FINE_CM = 10;

/**
 * Does segment ab provably keep within `limitCm` of the ring? Its bound at 1 m first; where that is above the limit, its
 * bound at 10 cm (C-0232 (2)). False means "not proved", never "proved outside".
 */
export function sideHolds(a: XY, b: XY, ring: readonly XY[], limitCm: number): boolean {
  if (segmentDepartureBound(a, b, ring, BAND_STEP_COARSE_CM) <= limitCm) return true;
  return segmentDepartureBound(a, b, ring, BAND_STEP_FINE_CM) <= limitCm;
}

/** The sides i (from line[i] to line[i + 1], the closed line wrapping) not proved to keep within `limitCm` of the ring. */
export function bandBreaches(line: readonly XY[], ring: readonly XY[], limitCm: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < line.length; i += 1) {
    if (!sideHolds(line[i], line[i + 1 === line.length ? 0 : i + 1], ring, limitCm)) out.push(i);
  }
  return out;
}

/**
 * Does the closed line touch itself — two non-adjacent sides within `touchCm` (or crossing), or two adjacent sides
 * folding back over each other? F-WALL's detection "the trace self-intersects" (§5.2), with the attraction distance as
 * the touch (a side that close would be attracted onto the other at insertion, §3.6).
 */
export function selfTouches(line: readonly XY[], touchCm = TOUCH_CM): boolean {
  const n = line.length;
  if (n < 3) return true;
  const t2 = touchCm * touchCm;
  const box = (i: number): [number, number, number, number] => {
    const a = line[i];
    const b = line[i + 1 === n ? 0 : i + 1];
    return [Math.min(a.x, b.x) - touchCm, Math.min(a.y, b.y) - touchCm, Math.max(a.x, b.x) + touchCm, Math.max(a.y, b.y) + touchCm];
  };
  const boxes = Array.from({ length: n }, (_, i) => box(i));
  for (let i = 0; i < n; i += 1) {
    const a = line[i];
    const b = line[i + 1 === n ? 0 : i + 1];
    if (a.x === b.x && a.y === b.y) return true;
    const bi = boxes[i];
    for (let j = i + 1; j < n; j += 1) {
      const adjacent = j === i + 1 || (i === 0 && j === n - 1);
      const c = line[j];
      const d = line[j + 1 === n ? 0 : j + 1];
      if (adjacent) {
        const shared = j === i + 1 ? b : a;
        const p = j === i + 1 ? a : b;
        const q = j === i + 1 ? d : c;
        // A fold back: the two sides leave the shared vertex within a hair of one direction.
        const o = orient2d(p.x, p.y, shared.x, shared.y, q.x, q.y);
        const dot = (q.x - shared.x) * (p.x - shared.x) + (q.y - shared.y) * (p.y - shared.y);
        if (dot > 0 && Math.abs(o) * Math.abs(o) <= t2 * Math.min(d2(shared, p), d2(shared, q))) return true;
        continue;
      }
      const bj = boxes[j];
      if (bi[2] < bj[0] || bj[2] < bi[0] || bi[3] < bj[1] || bj[3] < bi[1]) continue;
      if (segD2(a, b, c, d) <= t2) return true;
    }
  }
  return false;
}

/** Does the closed line cross or touch any core ring, or leave a core ring's point outside itself? */
export function crossesCore(line: readonly XY[], core: readonly (readonly XY[])[]): boolean {
  for (const ring of core) {
    if (ring.length === 0) continue;
    if (!inside(line, ring[0])) return true;
    for (let i = 0; i < line.length; i += 1) {
      const a = line[i];
      const b = line[i + 1 === line.length ? 0 : i + 1];
      for (let j = 0; j < ring.length; j += 1) {
        if (segmentsMeet(a, b, ring[j], ring[j + 1 === ring.length ? 0 : j + 1])) return true;
      }
    }
  }
  return false;
}

/** A piece of a line between two places it meets a region's boundary (or its own ends). */
export interface Piece {
  readonly points: XY[];
  /** The region index each end lies on (−1: the line's own end, or a closed line with no crossing). */
  readonly startOn: number;
  readonly endOn: number;
}

/**
 * The parts of a line lying outside every region — a region one ring, or several read even–odd (a ring with holes) —
 * split where the line crosses a region's boundary: the crossing points exact in doubles, the pieces in line order,
 * each end naming the region it lies on. A closed line with no crossing outside every region is one piece (both ends
 * −1, its first point repeated last); one wholly inside a region gives none.
 */
export function clipOutside(line: readonly XY[], closed: boolean, regions: readonly (readonly (readonly XY[])[])[]): Piece[] {
  const n = line.length;
  const segs = closed ? n : n - 1;
  // Every crossing: (segment, t, region).
  const cuts: { s: number; t: number; r: number }[] = [];
  for (let s = 0; s < segs; s += 1) {
    const a = line[s];
    const b = line[s + 1 === n ? 0 : s + 1];
    regions.forEach((rings, r) => {
      for (const ring of rings) {
        for (let j = 0; j < ring.length; j += 1) {
          const x = crossParams(a, b, ring[j], ring[j + 1 === ring.length ? 0 : j + 1]);
          if (x !== null) cuts.push({ s, t: x.t, r });
        }
      }
    });
  }
  cuts.sort((p, q) => p.s - q.s || p.t - q.t || p.r - q.r);
  const pointAt = (s: number, t: number): XY => {
    const a = line[s];
    const b = line[s + 1 === n ? 0 : s + 1];
    return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
  };
  const within = (rings: readonly (readonly XY[])[], p: XY): boolean => {
    let odd = false;
    for (const ring of rings) if (inside(ring, p)) odd = !odd;
    return odd;
  };
  const outside = (p: XY): boolean => regions.every((rings) => !within(rings, p));
  const long = (pts: readonly XY[]): boolean => {
    let l = 0;
    for (let i = 0; i + 1 < pts.length; i += 1) l += dist(pts[i], pts[i + 1]);
    return l >= 1;
  };
  if (cuts.length === 0) {
    if (!outside(line[0])) return [];
    const pts = line.map((p) => ({ x: p.x, y: p.y }));
    if (closed) pts.push({ x: line[0].x, y: line[0].y });
    return [{ points: pts, startOn: -1, endOn: -1 }];
  }
  // Walk from cut to cut (a closed line wraps); keep the stretches whose middle lies outside every region.
  const pieces: Piece[] = [];
  // The stretch from one cut to the next: the cut point, the line's vertices after its segment up to the next cut's
  // segment (all the way round when the next cut is the same one or lies behind it on the same segment), the cut point.
  const stretch = (from: { s: number; t: number }, to: { s: number; t: number }, wrap: boolean): XY[] => {
    const pts: XY[] = [pointAt(from.s, from.t)];
    if (from.s !== to.s || wrap) {
      let s = from.s;
      do {
        s = s + 1 === n ? 0 : s + 1;
        pts.push({ x: line[s].x, y: line[s].y });
      } while (s !== to.s);
    }
    pts.push(pointAt(to.s, to.t));
    return pts;
  };
  const mid = (pts: readonly XY[]): XY => {
    // A point well inside the stretch: the middle of its longest side.
    let best = 0;
    let at = 0;
    for (let i = 0; i + 1 < pts.length; i += 1) {
      const l = d2(pts[i], pts[i + 1]);
      if (l > best) {
        best = l;
        at = i;
      }
    }
    return { x: (pts[at].x + pts[at + 1].x) * 0.5, y: (pts[at].y + pts[at + 1].y) * 0.5 };
  };
  if (!closed) {
    const first = { s: 0, t: 0 };
    const last = { s: segs - 1, t: 1 };
    const bounds = [{ ...first, r: -1 }, ...cuts, { ...last, r: -1 }];
    for (let i = 0; i + 1 < bounds.length; i += 1) {
      const a = bounds[i];
      const b = bounds[i + 1];
      const pts = stretch(a, b, false);
      if (long(pts) && outside(mid(pts))) pieces.push({ points: pts, startOn: a.r, endOn: b.r });
    }
    return pieces;
  }
  for (let i = 0; i < cuts.length; i += 1) {
    const a = cuts[i];
    const b = cuts[(i + 1) % cuts.length];
    // Only the last cut wraps round to the first: two cuts at one point (two regions' boundaries crossing the line
    // there — a gate corridor's flat cap lying on the map border) are a stretch of no length, never the whole line
    // again (C-0282 (7); pinned by the registered fixture test/enceinte/fixtures/ep20-496296019.json).
    const wrap = i + 1 === cuts.length;
    const pts = stretch(a, b, wrap);
    if (long(pts) && outside(mid(pts))) pieces.push({ points: pts, startOn: a.r, endOn: b.r });
  }
  return pieces;
}

/** The point of the segment ab at the share t of its way. */
export const pointOn = (a: XY, b: XY, t: number): XY => ({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });

/** A closed line read by arc length. */
export interface Loop {
  readonly length: number;
  /** The arc length of each point. */
  readonly along: Float64Array;
  /** The point at arc length s, read round the line. */
  at(s: number): XY;
  /** The arc length of the line's point nearest p. */
  of(p: XY): number;
}

export function loopOf(pts: readonly XY[]): Loop {
  const n = pts.length;
  const along = new Float64Array(n + 1);
  for (let i = 0; i < n; i += 1) along[i + 1] = along[i] + dist(pts[i], pts[i + 1 === n ? 0 : i + 1]);
  const length = along[n];
  return {
    length,
    along,
    at: (s) => {
      const u = roundOf(s, length);
      let lo = 0;
      let hi = n;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (along[m] <= u) lo = m;
        else hi = m;
      }
      const l = along[lo + 1] - along[lo];
      return pointOn(pts[lo], pts[lo + 1 === n ? 0 : lo + 1], l < 1 ? 0 : quot(u - along[lo], l, 'length', 'course arc'));
    },
    of: (p) => {
      let best = Infinity;
      let s = 0;
      for (let i = 0; i < n; i += 1) {
        const f = footOn(p, pts[i], pts[i + 1 === n ? 0 : i + 1]);
        if (f.d2 < best) {
          best = f.d2;
          s = along[i] + f.t * (along[i + 1] - along[i]);
        }
      }
      return s;
    },
  };
}

/** s brought into [0, length). */
export function roundOf(s: number, length: number): number {
  const u = s % length;
  return u < 0 ? u + length : u;
}

/** A street's crossing of the wall counts as its gate's this near the gate's point (cm). */
export const OWN_CROSSING_CM = 60;

/** Where a street passes from one side of a closed line to the other, in its order. */
export function streetCrossings(street: readonly XY[], line: readonly XY[]): XY[] {
  // The places where the street meets the line, and between each two of them a point that says on which side it runs.
  const cuts: XY[] = [street[0]];
  for (let i = 0; i + 1 < street.length; i += 1) {
    const a = street[i];
    const b = street[i + 1];
    const met: number[] = [];
    line.forEach((c, j) => {
      const x = crossParams(a, b, c, line[j + 1 === line.length ? 0 : j + 1]);
      if (x !== null) met.push(x.t);
    });
    met.sort((p, q) => p - q);
    for (const t of [...met, 1]) cuts.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
  }
  const out: XY[] = [];
  let side: boolean | null = null;
  for (let i = 0; i + 1 < cuts.length; i += 1) {
    // A stretch of a centimetre says nothing: the line's vertex met on two of its sides.
    if (d2(cuts[i], cuts[i + 1]) < 1) continue;
    const now = inside(line, { x: (cuts[i].x + cuts[i + 1].x) * 0.5, y: (cuts[i].y + cuts[i + 1].y) * 0.5 });
    if (side !== null && now !== side) out.push(cuts[i]);
    side = now;
  }
  return out;
}

/** A street that comes back over the wall without having been farther from it than this (cm) only touches it: a gate's own crossing is looked for as far from its point. */
export const TOUCH_DEEP_CM = OWN_CROSSING_CM;

/** A place where a street cuts one of the sides between a line's bends: the side and the cut's share of it, the street's side `j` and the share `t` of that. */
export interface Cut {
  readonly p: XY;
  readonly side: number;
  readonly share: number;
  readonly j: number;
  readonly t: number;
}

/** Every cut of a street with the straight sides from bend to bend of an open line, side by side, along the street on each. */
export function cutsOf(street: readonly XY[], bends: readonly XY[]): Cut[] {
  const out: Cut[] = [];
  for (let side = 0; side + 1 < bends.length; side += 1) {
    for (let j = 0; j + 1 < street.length; j += 1) {
      const x = crossParams(street[j], street[j + 1], bends[side], bends[side + 1]);
      if (x !== null) out.push({ p: pointOn(street[j], street[j + 1], x.t), side, share: x.u, j, t: x.t });
    }
  }
  return out;
}

/**
 * Does the street only touch the line at `cut`, one of its `cuts`? Cuts less than a centimetre apart are one place: a street's own vertex on the line is
 * met by two of its sides. The street touches where it stays on one side of the line there, or has a point on it next; or where it goes to the next
 * place along it, either way, no farther than `TOUCH_DEEP_CM` from the line. Where it begins or ends at the place, only the second is asked.
 */
export function touchesAt(street: readonly XY[], bends: readonly XY[], cuts: readonly Cut[], cut: Cut): boolean {
  const order = cuts.slice().sort((p, q) => p.j - q.j || p.t - q.t);
  let lo = order.indexOf(cut);
  let hi = lo;
  while (lo > 0 && dist(order[lo - 1].p, order[lo].p) < 1) lo -= 1;
  while (hi + 1 < order.length && dist(order[hi].p, order[hi + 1].p) < 1) hi += 1;
  // The street's points before and after the place that do not lie on it.
  let from = order[lo].j;
  while (from >= 0 && dist(street[from], cut.p) < 1) from -= 1;
  let to = order[hi].j + 1;
  while (to < street.length && dist(street[to], cut.p) < 1) to += 1;
  if (from >= 0 && to < street.length) {
    const [c, d] = [bends[cut.side], bends[cut.side + 1]];
    const sideOf = (p: XY): number => (d.x - c.x) * (p.y - c.y) - (d.y - c.y) * (p.x - c.x);
    if (sideOf(street[from]) * sideOf(street[to]) >= 0) return true;
  }
  const line = thereAndBack(bends);
  const shallow = (a: Cut | undefined, b: Cut | undefined): boolean => {
    if (a === undefined || b === undefined) return false;
    const way = [a.p, ...street.slice(a.j + 1, b.j + 1), b.p];
    return way.every((p, i) => i === 0 || sideDeparture(way[i - 1], p, line, TOUCH_DEEP_CM) <= TOUCH_DEEP_CM);
  };
  return shallow(order[lo - 1], order[lo]) || shallow(order[hi], order[hi + 1]);
}

/** What a gate's place asks of a cut: `clear`, off the water; `reach`, near enough to the gate's old place to be taken where the nearest cut only touches. */
export interface GatePlace {
  clear(p: XY): boolean;
  reach(p: XY): boolean;
}

/**
 * The cut a gate stands at: of those with 2 % of their side left to either end that are `clear`, the nearest to the gate's old place. Where the street
 * only touches the line there (`touchesAt`), the nearest one it passes through at, if that is in `reach`; else the touch stays. Null where there is none.
 */
export function gateCut(street: readonly XY[], bends: readonly XY[], old: XY, at: GatePlace): Cut | null {
  const cuts = cutsOf(street, bends);
  const nearest = (of: readonly Cut[]): Cut | null => {
    let best: Cut | null = null;
    for (const c of of) {
      if (c.share < 0.02 || c.share > 0.98 || (best !== null && dist(c.p, old) >= dist(best.p, old)) || !at.clear(c.p)) continue;
      best = c;
    }
    return best;
  };
  const first = nearest(cuts);
  if (first === null || !touchesAt(street, bends, cuts, first)) return first;
  const through = nearest(cuts.filter((c) => !touchesAt(street, bends, cuts, c)));
  return through !== null && at.reach(through.p) ? through : first;
}
