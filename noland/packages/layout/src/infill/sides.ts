// The bent-cut planner's sides and boundary geometry (M0-b-02; §4.6 *Sides* (GEO-22), §3.4 `sideRuns`). The planner
// reads a face's kerb rings — the outer ring, then its holes, as `kerb` returns them (§3.7) — through these helpers:
// the rings in a canonical order (so nothing depends on a ring's first vertex or the order of its holes: the
// planner's inputs are rings and streams, never slots, §13.2's renumbering identity), the face's runs from the
// kernel's `sideRuns(face, turnTolCdeg, { arcMaxCm })` (the fillet arc of a crossing street replaced by its virtual
// corner when the caller gives its kerb's corner scale, C-0159 (4); M0-a-10's check note N-1), a side's direction at a
// point — its chord, or on a curved run the tangent over a ± 5 m window (§4.6 *Sides*) — and the line, ray and segment
// tests the recipe's steps 3–7 run on the rings. Values are doubles in centimetres; every division is `ratio()`'s, the
// kernel's rule (§3.2 (8)), taken through `quotient` below; no trigonometric call is made here. Readings: C-0222.
//
// The loops over ring edges and line segments run on scalars (hardening round S4): a district plans thousands of faces
// and each question reads every edge, so no loop makes an object. The operations and their order are those of the vector
// helpers (`sub`, `dot`, `cross`, `along`), so every double is the one they give.
import { orient, RATIO_FLOOR, runTangent, sideRuns, type LatticePoint, type Run } from '@plat/kernel';

/** A point or a direction in doubles (cm), never an arena coordinate. */
export interface XY {
  readonly x: number;
  readonly y: number;
}

/** A face's sides: its canonical rings and their runs. */
export interface FaceSides {
  /** The outer ring counter-clockwise, then the holes clockwise, each from its lowest-leftmost vertex. */
  readonly rings: readonly (readonly LatticePoint[])[];
  /** `sideRuns(rings, turnTolCdeg, { arcMaxCm })`: per ring in order, each ring's runs in boundary order. */
  readonly runs: readonly Run[];
  /** The tangent window of a curved run (cm; §4.6 *Sides*: ± 5 m). */
  readonly windowCm: number;
}

/** A crossing of a line or a ray with a ring edge. */
export interface Crossing {
  /** The parameter along the line (cm from its origin, the direction a unit vector). */
  readonly t: number;
  /** The ring (0 the outer ring) and the edge index (edge i joins vertex i and i + 1). */
  readonly ring: number;
  readonly edge: number;
  readonly point: XY;
}

function same(a: LatticePoint, b: LatticePoint): boolean {
  return a.x === b.x && a.y === b.y;
}

/** Below in (y, x) order: the lowest, then the leftmost. */
function lowerYX(a: LatticePoint, b: LatticePoint): boolean {
  return a.y < b.y || (a.y === b.y && a.x < b.x);
}

/**
 * The ring without consecutive repeats (the closing repeat included), turned to the wanted orientation (+1
 * counter-clockwise, −1 clockwise) and started at its lowest-leftmost vertex; null when fewer than 3 distinct points
 * remain or the ring has no area.
 */
function canonicalRing(ring: readonly LatticePoint[], want: 1 | -1): LatticePoint[] | null {
  const pts: LatticePoint[] = [];
  for (const p of ring) {
    const q = pts[pts.length - 1];
    if (q === undefined || !same(p, q)) pts.push(p);
  }
  while (pts.length > 1 && same(pts[0], pts[pts.length - 1])) pts.pop();
  if (pts.length < 3) return null;
  const o = orient(pts);
  if (o === 0) return null;
  if (o !== want) pts.reverse();
  let s = 0;
  for (let i = 1; i < pts.length; i += 1) if (lowerYX(pts[i], pts[s])) s = i;
  return pts.slice(s).concat(pts.slice(0, s));
}

/**
 * The face's rings in canonical form (C-0222 (1)): the outer ring counter-clockwise, the holes clockwise (the face on
 * the left of every edge), each started at its lowest-leftmost vertex, the holes sorted by that vertex; a ring of
 * fewer than 3 distinct points or of no area dropped (a dropped outer ring leaves no face: []).
 */
export function canonicalRings(rings: readonly (readonly LatticePoint[])[]): LatticePoint[][] {
  if (rings.length === 0) return [];
  const outer = canonicalRing(rings[0], 1);
  if (outer === null) return [];
  const holes: LatticePoint[][] = [];
  for (let i = 1; i < rings.length; i += 1) {
    const h = canonicalRing(rings[i], -1);
    if (h !== null) holes.push(h);
  }
  holes.sort((a, b) => (lowerYX(a[0], b[0]) ? -1 : lowerYX(b[0], a[0]) ? 1 : 0));
  return [outer, ...holes];
}

/**
 * The face's sides (§4.6 *Sides*): the canonical rings and `sideRuns` over them at the turning tolerance, with the
 * caller's corner scale as `arcMaxCm` (0 collapses no arc).
 */
export function faceSides(rings: readonly (readonly LatticePoint[])[], turnTolCdeg: number, arcMaxCm: number, windowCm: number): FaceSides {
  return sidesOf(canonicalRings(rings), turnTolCdeg, arcMaxCm, windowCm);
}

/**
 * `faceSides` over rings that are canonical already (`canonicalRings`' own result, which it leaves as they are).
 * Exported for infill's files to import by path.
 */
export function sidesOf(canon: readonly (readonly LatticePoint[])[], turnTolCdeg: number, arcMaxCm: number, windowCm: number): FaceSides {
  return { rings: canon, runs: sideRuns(canon, turnTolCdeg, { arcMaxCm }), windowCm };
}

/** a · b. */
export function dot(a: XY, b: XY): number {
  return a.x * b.x + a.y * b.y;
}

/** The z of a × b. */
export function cross(a: XY, b: XY): number {
  return a.x * b.y - a.y * b.x;
}

/** b − a. */
export function sub(b: XY, a: XY): XY {
  return { x: b.x - a.x, y: b.y - a.y };
}

/** a + d · s. */
export function along(a: XY, d: XY, s: number): XY {
  return { x: a.x + d.x * s, y: a.y + d.y * s };
}

/** |v|. */
export function len(v: XY): number {
  return Math.sqrt(v.x * v.x + v.y * v.y);
}

/** `ratio()`'s floor for a length (cm) and for an area (cm²), which are one number (§3.2 (8)). */
const FLOOR = RATIO_FLOOR.length;

/**
 * n ÷ d as `ratio()` gives it for a length or an area (§3.2 (8)), or `below` where |d| is under its floor: the same test
 * and the same quotient with no result object, for the loops over edges. Exported for infill's files to import by path.
 */
export function quotient(n: number, d: number, below: number): number {
  // eslint-disable-next-line plat/ratio-division -- ratio()'s own division under ratio()'s own floor test (a NaN divisor fails both comparisons), without its result object
  return d >= FLOOR || d <= -FLOOR ? n / d : below;
}

/** 2²⁰: a vector is scaled by it before normalising (exact), so ratio()'s 1 cm floor reads any length ≥ 2⁻²⁰. */
export const DIR_SCALE = 1_048_576;

/**
 * The unit vector along v — v ÷ |v| to the bit, the division through ratio() on v scaled by 2²⁰ (as the kernel's
 * directions are, M0-a-10) — or null for a vector shorter than 2⁻²⁰ or not finite.
 */
export function unit(v: XY): XY | null {
  const x = v.x * DIR_SCALE;
  const y = v.y * DIR_SCALE;
  const l = Math.sqrt(x * x + y * y);
  if (!(l >= FLOOR && l < Infinity)) return null;
  return { x: quotient(x, l, 0), y: quotient(y, l, 0) };
}

/** v turned 90° counter-clockwise: a boundary direction's inward normal (the face lies on the left). */
export function leftOf(v: XY): XY {
  return { x: -v.y, y: v.x };
}

/** Is the run curved — do its edge directions spread at all (C-0222 (2))? A straight run is read by its chord. */
export function isCurved(run: Run): boolean {
  return run.spreadCdeg > 0;
}

/**
 * The run's direction at a point of it (§4.6 *Sides*): its chord's, or on a curved run the tangent over the ± window
 * at the point (`runTangent`), in boundary order (the face on the left).
 */
export function sideDir(sides: FaceSides, run: Run, at: XY): XY {
  return isCurved(run) ? runTangent(run, at, sides.windowCm) : run.dir;
}

/** t clamped to [0, 1], a segment's parameters. Exported for infill's files to import by path. */
export function unitClamp(t: number): number {
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

/** The nearest point of segment a–b to q, with its parameter and squared distance. */
export function nearestOnSegment(q: XY, a: XY, b: XY): { p: XY; t: number; d2: number } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = unitClamp(quotient((q.x - a.x) * dx + (q.y - a.y) * dy, dx * dx + dy * dy, 0));
  const x = a.x + dx * t;
  const y = a.y + dy * t;
  const ex = q.x - x;
  const ey = q.y - y;
  return { p: { x, y }, t, d2: ex * ex + ey * ey };
}

/**
 * The run of ring `ring` nearest to a boundary point (C-0222 (2)): least distance to its vertices' polyline, ties to
 * the earlier run in boundary order — a point on an arc piece the virtual corner replaced goes to the nearer of the
 * two runs beside it. −1 when the ring has no run.
 */
export function runAt(sides: FaceSides, ring: number, at: XY): number {
  let best = -1;
  let bestD = Infinity;
  for (let i = 0; i < sides.runs.length; i += 1) {
    const run = sides.runs[i];
    if (run.ring !== ring) continue;
    const pts = run.points;
    for (let k = 0; k + 1 < pts.length; k += 1) {
      const a = pts[k];
      const b = pts[k + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const t = unitClamp(quotient((at.x - a.x) * dx + (at.y - a.y) * dy, dx * dx + dy * dy, 0));
      const ex = at.x - (a.x + dx * t);
      const ey = at.y - (a.y + dy * t);
      const d = ex * ex + ey * ey;
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
  }
  return best;
}

/**
 * Every crossing of the line origin + t · dir (dir a unit vector) with the rings' edges, by the half-open rule (an
 * edge crosses when its ends lie strictly on opposite sides, a vertex on the line counted with the side below it), so
 * a line through a vertex is counted once and each ring gives an even count. Sorted by t, then ring, then edge.
 */
export function lineCrossings(rings: readonly (readonly LatticePoint[])[], origin: XY, dir: XY): Crossing[] {
  // The line's left normal (`leftOf(dir)`), and each vertex's height over the line on it.
  const nx = -dir.y;
  const ny = dir.x;
  const out: Crossing[] = [];
  for (let r = 0; r < rings.length; r += 1) {
    const ring = rings[r];
    const m = ring.length;
    if (m === 0) continue;
    let p = ring[0];
    let sp = (p.x - origin.x) * nx + (p.y - origin.y) * ny;
    for (let i = 0; i < m; i += 1) {
      const q = ring[i + 1 === m ? 0 : i + 1];
      const sq = (q.x - origin.x) * nx + (q.y - origin.y) * ny;
      if (sp > 0 !== sq > 0) {
        // An edge within 1 cm of the line along its whole length: its midpoint (ratio()'s floor, §3.2 (8)).
        const k = quotient(sp, sp - sq, 0.5);
        const x = p.x + (q.x - p.x) * k;
        const y = p.y + (q.y - p.y) * k;
        out.push({ t: (x - origin.x) * dir.x + (y - origin.y) * dir.y, ring: r, edge: i, point: { x, y } });
      }
      p = q;
      sp = sq;
    }
  }
  out.sort((a, b) => a.t - b.t || a.ring - b.ring || a.edge - b.edge);
  return out;
}

/** 2²⁵ cm: longer than any distance on the lattice (|x|, |y| < 2²³, §3.2 (1)). */
const RAY_CM = 33_554_432;

/**
 * The first boundary hit of the ray origin + t · dir beyond `minT` (cm), or null when the ray leaves no ring. Every
 * ring edge is tested; ties in t go to the lower ring, then edge.
 */
export function rayHit(rings: readonly (readonly LatticePoint[])[], origin: XY, dir: XY, minT: number, maxT = Infinity): Crossing | null {
  // The ray as a segment longer than any lattice distance, so a near-parallel edge still gives a determinant far above
  // ratio()'s floor: its vector is the far end less the origin.
  const dx = origin.x + dir.x * RAY_CM - origin.x;
  const dy = origin.y + dir.y * RAY_CM - origin.y;
  let bestT = Infinity;
  let bestRing = -1;
  let bestEdge = -1;
  for (let r = 0; r < rings.length; r += 1) {
    const ring = rings[r];
    const m = ring.length;
    for (let i = 0; i < m; i += 1) {
      const a = ring[i];
      const b = ring[i + 1 === m ? 0 : i + 1];
      const ex = b.x - a.x;
      const ey = b.y - a.y;
      const den = dx * ey - dy * ex;
      const wx = a.x - origin.x;
      const wy = a.y - origin.y;
      // The crossing's parameter along the edge; NaN, no crossing, for a parallel edge or nearly so (under the floor).
      const u = quotient(wx * dy - wy * dx, den, NaN);
      if (!(u >= 0 && u <= 1)) continue;
      const t = quotient(wx * ey - wy * ex, den, NaN) * RAY_CM;
      if (!(t > minT) || !(t <= maxT)) continue;
      if (bestRing < 0 || t < bestT) {
        bestT = t;
        bestRing = r;
        bestEdge = i;
      }
    }
  }
  return bestRing < 0 ? null : { t: bestT, ring: bestRing, edge: bestEdge, point: along(origin, dir, bestT) };
}

/** Is p inside the face (even–odd over every ring; a point on the boundary may read either way)? */
export function insideFace(rings: readonly (readonly LatticePoint[])[], p: XY): boolean {
  let inside = false;
  for (const ring of rings) {
    const m = ring.length;
    for (let i = 0, j = m - 1; i < m; j = i, i += 1) {
      const a = ring[i];
      const b = ring[j];
      if (a.y > p.y !== b.y > p.y) {
        const x = a.x + (b.x - a.x) * quotient(p.y - a.y, b.y - a.y, 0);
        if (p.x < x) inside = !inside;
      }
    }
  }
  return inside;
}

/**
 * Does segment p–q pass the boundary cleanly — no proper crossing with any ring edge farther than `tolCm` from both of
 * its ends? (A segment that starts or ends on the boundary touches it there; that touch is not a crossing.)
 */
export function segmentClear(rings: readonly (readonly LatticePoint[])[], p: XY, q: XY, tolCm: number): boolean {
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  const l = Math.sqrt(dx * dx + dy * dy);
  if (!(l > 2 * tolCm)) return true;
  for (const ring of rings) {
    const m = ring.length;
    for (let i = 0; i < m; i += 1) {
      const a = ring[i];
      const b = ring[i + 1 === m ? 0 : i + 1];
      const ex = b.x - a.x;
      const ey = b.y - a.y;
      const den = dx * ey - dy * ex;
      const wx = a.x - p.x;
      const wy = a.y - p.y;
      const u = quotient(wx * dy - wy * dx, den, NaN);
      if (!(u >= 0 && u <= 1)) continue; // parallel, or nearly so, or past an end of the edge
      const at = quotient(wx * ey - wy * ex, den, NaN) * l;
      if (at > tolCm && at < l - tolCm) return false;
    }
  }
  return true;
}

/** A polyline's point at arc length s (clamped to its ends) and the direction of the segment there. */
export function pointAtLength(line: readonly XY[], s: number): { p: XY; dir: XY; seg: number } | null {
  let acc = 0;
  for (let i = 0; i + 1 < line.length; i += 1) {
    const a = line[i];
    const b = line[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l = Math.sqrt(dx * dx + dy * dy);
    // `unit`'s floor: a segment with no direction holds no point and adds no length.
    if (!(l * DIR_SCALE >= FLOOR)) continue;
    if (s <= acc + l || i + 2 === line.length) {
      const u = unit({ x: dx, y: dy });
      if (u === null) continue;
      const k = s - acc < 0 ? 0 : s - acc > l ? l : s - acc;
      return { p: { x: a.x + u.x * k, y: a.y + u.y * k }, dir: u, seg: i };
    }
    acc += l;
  }
  return null;
}

/** A polyline's length. */
export function lineLength(line: readonly XY[]): number {
  let acc = 0;
  for (let i = 0; i + 1 < line.length; i += 1) {
    const dx = line[i + 1].x - line[i].x;
    const dy = line[i + 1].y - line[i].y;
    acc += Math.sqrt(dx * dx + dy * dy);
  }
  return acc;
}

/** The arc length along a polyline of the point of it nearest to q (ties to the earlier segment). */
export function lengthAt(line: readonly XY[], q: XY): number {
  let acc = 0;
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i + 1 < line.length; i += 1) {
    const a = line[i];
    const b = line[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l2 = dx * dx + dy * dy;
    const t = unitClamp(quotient((q.x - a.x) * dx + (q.y - a.y) * dy, l2, 0));
    const ex = q.x - (a.x + dx * t);
    const ey = q.y - (a.y + dy * t);
    const d = ex * ex + ey * ey;
    const l = Math.sqrt(l2);
    if (d < bestD) {
      bestD = d;
      best = acc + t * l;
    }
    acc += l;
  }
  return best;
}

/** 2²³ cm: every lattice coordinate lies strictly within ± this (§3.2 (1)). */
const LATTICE_CM = 8_388_608;

/** The lengths `lengthAtKept` holds: per line, by identity, the arc length of each lattice point asked of it. */
const KEPT = new WeakMap<readonly XY[], Map<number, number>>();

/**
 * `lengthAt` for a point asked of the same line again and again — a portal on its street (§4.6 step 7), read by every
 * end of every face the street bounds. The answer is kept per `line` ARRAY, by identity: a line is never edited in
 * place (`readonly`), and a street that is split gets a new array, which has kept nothing. So nothing has to be
 * dropped, and nothing about the line — its ends, its length, its count of points — may stand for the array: a split
 * leaves the ends where they were and moves the arc lengths. A point off the lattice is measured afresh.
 */
export function lengthAtKept(line: readonly XY[], q: XY): number {
  if (!(Number.isInteger(q.x) && Number.isInteger(q.y) && Math.abs(q.x) < LATTICE_CM && Math.abs(q.y) < LATTICE_CM)) return lengthAt(line, q);
  let kept = KEPT.get(line);
  if (kept === undefined) {
    kept = new Map();
    KEPT.set(line, kept);
  }
  // Two 24-bit halves: one whole number per lattice point, under 2⁴⁸.
  const key = (q.x + LATTICE_CM) * (2 * LATTICE_CM) + (q.y + LATTICE_CM);
  let s = kept.get(key);
  if (s === undefined) {
    s = lengthAt(line, q);
    kept.set(key, s);
  }
  return s;
}
