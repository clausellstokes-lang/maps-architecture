// The ladder's judgements on scalars and flat arrays (§4.6 step 8, *The deep-interior rule*; M0-b-03, hardening round S11):
// the largest inscribed circle, the short side of the smallest box, `judge` of a cut and the needle's pre-test. Each is
// its original in ladder.ts, deepInterior.ts or the kernel's `obb`, statement for statement in the same order of
// operations and without an object an edge, so every double is the same (judge.test.ts, bench/test/plan-first/). No
// answer hangs on an earlier call.
//
// WHAT MAY BE LEFT OUT WITHOUT CHANGING A DOUBLE. The original rounds the points of the two children to the lattice; a
// chain is on the lattice already (`snapChain`), so the rounding is the identity and is left out. The circle's search
// asks each cell only about the edges that can be nearest to a point of it (`circleOf`).
//
// ONE CHANGE, BY AN ARGUMENT (`onLeft`; queue row Q290). A face walks a slit lane, or an antenna, twice: once along each
// side. The original takes the first nearest edge of the ring, so a cut that lands there from the other side is read with
// its two children swapped across that lane. With `onLeft` the landing takes the walk that has the cut on its left; at a
// vertex the ring visits more than once, the visit whose corner holds the cut (`landingOnLeft`).
import { BinaryHeap, dmath, LATTICE, orient2d, type LatticePoint, type Stream } from '@plat/kernel';
import { DEEP_TREATMENTS, localThickness, pickWeighted, REACHES, THICKNESS_PRECISION_CM, type DeepInterior, type InteriorRow } from '../deepInterior.js';
import type { BlockFloor, Judgement } from '../ladder.js';
import { RAD_PER_CDEG } from '../planner.js';
import { DIR_SCALE, insideFace, quotient, segmentClear, unitClamp, type XY } from '../sides.js';

type Rings = readonly (readonly LatticePoint[])[];

// ---- the largest inscribed circle ---------------------------------------------------------------------------------------------

/** √2 to the double nearest it. */
const SQRT2 = 1.4142135623730951;
/** deepInterior.ts's budget of cells: past it the best centre found stands. */
const MAX_CELLS = 4_000;
/** A hair (cm) over the rounding of a distance: an edge is left out of a cell only where it is farther than this from being the nearest. */
const HAIR = 1e-3;

/**
 * The search's work space, made once and written over by every search: no search starts inside another, and none reads a
 * number another left. The edges of the face: each its start, its vector and the vector's square. The cells: each its centre,
 * half its side, its centre's signed distance, its bound, and the stretch of `NEAR` that holds the edges it is asked about.
 */
let room = 256;
let EX = new Float64Array(room);
let EY = new Float64Array(room);
let EDX = new Float64Array(room);
let EDY = new Float64Array(room);
let EL2 = new Float64Array(room);
let edges = 0;
let NEAR = new Int32Array(1 << 14);
/** A search adds at most four cells to its budget, and one row of squares over the box before it. */
const CELL_ROOM = 2 * MAX_CELLS;
const CX = new Float64Array(CELL_ROOM);
const CY = new Float64Array(CELL_ROOM);
const HALF_SIDE = new Float64Array(CELL_ROOM);
const DIST = new Float64Array(CELL_ROOM);
const BOUND = new Float64Array(CELL_ROOM);
const FROM = new Int32Array(CELL_ROOM);
const TO = new Int32Array(CELL_ROOM);
const HEAP = new BinaryHeap(256);

function takeEdges(rings: Rings): void {
  let n = 0;
  for (const r of rings) n += r.length;
  if (n > room) {
    room = 2 * n;
    EX = new Float64Array(room);
    EY = new Float64Array(room);
    EDX = new Float64Array(room);
    EDY = new Float64Array(room);
    EL2 = new Float64Array(room);
  }
  edges = 0;
  for (const r of rings) {
    for (let i = 0; i < r.length; i += 1) {
      const a = r[i];
      const b = r[i + 1 === r.length ? 0 : i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      EX[edges] = a.x;
      EY[edges] = a.y;
      EDX[edges] = dx;
      EDY[edges] = dy;
      EL2[edges] = dx * dx + dy * dy;
      edges += 1;
    }
  }
}

/** The squared distance from a point to edge k (sides.ts `nearestOnSegment`'s `d2`). */
function far2(k: number, px: number, py: number): number {
  const ax = EX[k];
  const ay = EY[k];
  const dx = EDX[k];
  const dy = EDY[k];
  const t = unitClamp(quotient((px - ax) * dx + (py - ay) * dy, EL2[k], 0));
  const ex = px - (ax + dx * t);
  const ey = py - (ay + dy * t);
  return ex * ex + ey * ey;
}

/** The signed distance from a point to the boundary, positive inside. */
function signedTo(px: number, py: number): number {
  let d2 = Infinity;
  let inside = false;
  for (let k = 0; k < edges; k += 1) {
    const d = far2(k, px, py);
    if (d < d2) d2 = d;
    const ay = EY[k];
    const by = ay + EDY[k];
    if (by > py !== ay > py) {
      const bx = EX[k] + EDX[k];
      if (px < bx + (EX[k] - bx) * quotient(py - by, ay - by, 0)) inside = !inside;
    }
  }
  const d = Math.sqrt(d2);
  return inside ? d : -d;
}

/** deepInterior.ts `localThickness`: twice the radius of the largest circle in a face, to 5 cm, and its centre. */
export function circleOf(rings: Rings): { thicknessCm: number; centre: XY } {
  const outer = rings[0];
  if (outer === undefined || outer.length < 3) return { thicknessCm: 0, centre: { x: 0, y: 0 } };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of outer) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  const size = Math.min(maxX - minX, maxY - minY);
  if (!(size > 0)) return { thicknessCm: 0, centre: { x: minX, y: minY } };
  // A box thinner than one part in the budget is one row of more squares than there is room for: the original's own search.
  if (maxX - minX + maxY - minY > MAX_CELLS * size) return localThickness(rings);
  takeEdges(rings);
  if (NEAR.length < 2 * edges) NEAR = new Int32Array(4 * edges);
  for (let k = 0; k < edges; k += 1) NEAR[k] = k;
  let near = edges;
  let cells = 0;
  HEAP.clear();
  const push = (x: number, y: number, h: number, d: number, s: number, e: number): void => {
    const bound = d + h * SQRT2;
    CX[cells] = x;
    CY[cells] = y;
    HALF_SIDE[cells] = h;
    DIST[cells] = d;
    BOUND[cells] = bound;
    FROM[cells] = s;
    TO[cells] = e;
    HEAP.push(cells, -bound);
    cells += 1;
  };
  const half0 = size / 2;
  for (let x = minX; x < maxX; x += size) for (let y = minY; y < maxY; y += size) push(x + half0, y + half0, half0, signedTo(x + half0, y + half0), 0, edges);
  let bx = (minX + maxX) / 2;
  let by = (minY + maxY) / 2;
  let bd = signedTo(bx, by);
  while (HEAP.size > 0 && cells < MAX_CELLS) {
    const i = HEAP.pop();
    const d = DIST[i];
    const x = CX[i];
    const y = CY[i];
    if (d > bd) {
      bd = d;
      bx = x;
      by = y;
    }
    if (BOUND[i] - bd <= THICKNESS_PRECISION_CM) continue;
    const q = HALF_SIDE[i] / 2;
    // The centres of the cell's descendants lie within 2 · q · √2 of its own (`step` the next four's distance), and each
    // is at most |d| + that far from its nearest edge: an edge beyond |d| + 4 · step from this centre is nearest to none.
    const step = q * SQRT2;
    const reach = Math.abs(d) + 4 * step + HAIR;
    const reach2 = reach * reach;
    const s = near;
    if (near + TO[i] - FROM[i] > NEAR.length) {
      const wider = new Int32Array(2 * NEAR.length + edges);
      wider.set(NEAR);
      NEAR = wider;
    }
    for (let k = FROM[i], end = TO[i]; k < end; k += 1) {
      const c = NEAR[k];
      if (far2(c, x, y) <= reach2) {
        NEAR[near] = c;
        near += 1;
      }
    }
    const e = near;
    // Where the boundary is farther than a step, the four next centres lie on this one's side of it.
    const sameSide = Math.abs(d) > step + HAIR;
    for (let c = 0; c < 4; c += 1) {
      const cx = c === 1 || c === 3 ? x + q : x - q;
      const cy = c >= 2 ? y + q : y - q;
      let v: number;
      if (sameSide) {
        let d2 = Infinity;
        for (let k = s; k < e; k += 1) {
          const z = far2(NEAR[k], cx, cy);
          if (z < d2) d2 = z;
        }
        v = d < 0 ? -Math.sqrt(d2) : Math.sqrt(d2);
      } else v = signedTo(cx, cy);
      push(cx, cy, q, v, s, e);
    }
  }
  return { thicknessCm: bd > 0 ? 2 * bd : 0, centre: { x: bx, y: by } };
}

/** bentCutFabric.ts `seedOf`: the circle's centre on the lattice, null for a face without area or thinner than `floorCm`. */
export function poleOf(rings: Rings, floorCm = 0): LatticePoint | null {
  if (rings.length === 0) return null;
  const { thicknessCm, centre } = circleOf(rings);
  if (!(thicknessCm > 0) || thicknessCm < floorCm) return null;
  return { x: Math.round(centre.x), y: Math.round(centre.y) } as LatticePoint;
}

/**
 * The least share of the class floor a child's largest circle spans (`underFloor`). A box is as wide as a bent sliver's bend; the
 * circle is as wide as the sliver. The share is below 2 − √2 = 0.586, the least a triangle's circle spans of the short side of the
 * box `obb` gives (half a square, its box on its legs), so no triangle that passes by its box is refused for its circle.
 */
const LEAST_CIRCLE = 0.58;

/**
 * Is a child of a cut under the class floor: by the short side of its smallest box, as the arena's ladder asks, or, with `ground`
 * (ladder.ts), by the largest circle of the land between its rings?
 */
export function underFloor(rings: Rings, minWidthCm: number, ground: boolean): boolean {
  return !(shortSide(rings[0]) >= minWidthCm) || (ground && circleOf(rings).thicknessCm < LEAST_CIRCLE * minWidthCm);
}

/** deepInterior.ts `deepInterior` on `circleOf`: the rule, its one pair of draws, the same verdict. */
export function interiorOf(rings: Rings, row: InteriorRow, stream: Stream): DeepInterior {
  const { thicknessCm, centre } = circleOf(rings);
  if (!(thicknessCm > row.deepFactor * row.plotDepthCm)) return { depthClass: 'standard', interior: 'plots', reach: 'open', thicknessCm, centre, uniforms: null };
  const u1 = stream.float01();
  const u2 = stream.float01();
  const t = pickWeighted(row.shares, u1);
  const interior = t < 0 ? 'court' : DEEP_TREATMENTS[t];
  const r = pickWeighted(row.reach, u2);
  const reach = interior === 'back_lane' || interior === 'through_alley' || r < 0 ? 'open' : REACHES[r];
  return { depthClass: 'deep', interior, reach, thicknessCm, centre, uniforms: [u1, u2] };
}

// ---- the smallest box ------------------------------------------------------------------------------------------------------------

/** 2²³ and 2²⁴: a lattice point as one whole number under 2⁴⁸, in the order of x, then y. */
const HALF = 8_388_608;
const SPAN = 16_777_216;
const PER_SPAN = 1 / SPAN;

/** The short side of the smallest box round some lattice points: the kernel's `obb(…).minorCm`, or 0 where it has none. */
export function shortSide(points: readonly LatticePoint[]): number {
  const n = points.length;
  if (n < 3) return 0;
  const key = new Float64Array(n);
  for (let i = 0; i < n; i += 1) {
    // A child's ring has some ten to thirty points: each put in its place among those before it.
    const at = (points[i].x + HALF) * SPAN + (points[i].y + HALF);
    let k = i;
    if (n <= 64) for (; k > 0 && key[k - 1] > at; k -= 1) key[k] = key[k - 1];
    key[k] = at;
  }
  if (n > 64) key.sort((a, b) => a - b);
  // The hull, counter-clockwise from its lowest x (Andrew's chains; geom/hull.ts), collinear points dropped.
  const hx = new Float64Array(n + 2);
  const hy = new Float64Array(n + 2);
  let m = 0;
  const take = (k: number, floor: number): void => {
    const low = k % SPAN;
    const x = (k - low) * PER_SPAN - HALF;
    const y = low - HALF;
    while (m > floor && orient2d(hx[m - 2], hy[m - 2], hx[m - 1], hy[m - 1], x, y) <= 0) m -= 1;
    hx[m] = x;
    hy[m] = y;
    m += 1;
  };
  for (let i = 0; i < n; i += 1) if (i === 0 || key[i] !== key[i - 1]) take(key[i], 1);
  const lower = m;
  for (let i = n - 2; i >= 0; i -= 1) if (key[i] !== key[i + 1]) take(key[i], lower);
  m -= 1;
  if (m < 3) return 0;
  // The calipers (geom/obb.ts `boxOfHull`), from the hull's lowest, then leftmost corner.
  let s = 0;
  for (let i = 1; i < m; i += 1) if (hy[i] < hy[s] || (hy[i] === hy[s] && hx[i] < hx[s])) s = i;
  const X = (i: number): number => hx[(s + i) % m];
  const Y = (i: number): number => hy[(s + i) % m];
  let j = 1;
  let k = 1;
  let l = 1;
  let best = -1;
  let bestNum = Infinity;
  let bestLen2 = 1;
  let bDl = 0;
  let bDj = 0;
  let bCk = 0;
  for (let i = 0; i < m; i += 1) {
    const ex = X(i + 1) - X(i);
    const ey = Y(i + 1) - Y(i);
    if (j < i + 1) j = i + 1;
    while (ex * (X(j + 1) - X(j)) + ey * (Y(j + 1) - Y(j)) > 0) j += 1;
    if (k < j) k = j;
    while (ex * (Y(k + 1) - Y(k)) - ey * (X(k + 1) - X(k)) > 0) k += 1;
    if (l < k) l = k;
    while (ex * (X(l + 1) - X(l)) + ey * (Y(l + 1) - Y(l)) < 0) l += 1;
    const dj = ex * (X(j) - X(i)) + ey * (Y(j) - Y(i));
    const dl = ex * (X(l) - X(i)) + ey * (Y(l) - Y(i));
    const ck = ex * (Y(k) - Y(i)) - ey * (X(k) - X(i));
    const len2 = ex * ex + ey * ey;
    const num = (dj - dl) * ck;
    if (best === -1 || num * bestLen2 < bestNum * len2) {
      bestNum = num;
      bestLen2 = len2;
      best = i;
      bDl = dl;
      bDj = dj;
      bCk = ck;
    }
  }
  const ex = X(best + 1) - X(best);
  const ey = Y(best + 1) - Y(best);
  const length = Math.sqrt(ex * ex + ey * ey);
  const width = quotient(bDj, length, 0) - quotient(bDl, length, 0);
  const h = quotient(bCk, length, 0);
  return width >= h ? h : width;
}

// ---- the judgement ------------------------------------------------------------------------------------------------------------------

/** Where a point lies on a set of rings: the ring, the edge it lies nearest, how far, and the foot on it. */
interface Landing {
  readonly ring: number;
  readonly edge: number;
  readonly d: number;
  readonly foot: XY;
}

/** ladder.ts `locateOnRings`: the first nearest edge. */
function landingOf(rings: Rings, px: number, py: number): Landing {
  let ring = -1;
  let edge = -1;
  let best = Infinity;
  let fx = px;
  let fy = py;
  for (let r = 0; r < rings.length; r += 1) {
    const g = rings[r];
    const m = g.length;
    for (let i = 0; i < m; i += 1) {
      const a = g[i];
      const b = g[i + 1 === m ? 0 : i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const t = unitClamp(quotient((px - a.x) * dx + (py - a.y) * dy, dx * dx + dy * dy, 0));
      const x = a.x + dx * t;
      const y = a.y + dy * t;
      const ex = px - x;
      const ey = py - y;
      const d = Math.sqrt(ex * ex + ey * ey);
      if (d < best) {
        best = d;
        ring = r;
        edge = i;
        fx = x;
        fy = y;
      }
    }
  }
  return { ring, edge, d: best, foot: { x: fx, y: fy } };
}

/** Does the corner a ring turns at v, from `before` through v to `after` (the face on its left), hold the direction to q? */
function cornerHolds(before: XY, v: XY, after: XY, q: XY): boolean {
  const straight = orient2d(v.x, v.y, after.x, after.y, before.x, before.y);
  const pastAfter = orient2d(v.x, v.y, after.x, after.y, q.x, q.y) > 0;
  const shortOfBefore = orient2d(v.x, v.y, q.x, q.y, before.x, before.y) > 0;
  if (straight > 0) return pastAfter && shortOfBefore;
  // A corner of a half turn or more; a spike (both neighbours one way) holds every direction but its own.
  if (straight === 0 && (after.x - v.x) * (before.x - v.x) + (after.y - v.y) * (before.y - v.y) > 0) return true;
  return pastAfter || shortOfBefore;
}

/**
 * A landing on a part of the ring the face walks twice, on the walk that has the cut on its left (queue row Q290): `q`
 * is the cut's next point. Where the insertion draws the end onto a vertex (the nearest within `attractCm`) that the
 * ring visits more than once, the visit whose corner holds the cut, named by the edge that arrives there; else, on an
 * edge whose two end points the ring also has the other way round, the one of the two the cut leaves to the left.
 * Every other landing is returned as it is. The two walks are known by their end points, not by two distances.
 */
export function landingOnLeft(ring: readonly LatticePoint[], at: Landing, end: LatticePoint, q: XY): Landing {
  const m = ring.length;
  let v = -1;
  let v2 = LATTICE.attractCm * LATTICE.attractCm;
  for (let i = 0; i < m; i += 1) {
    const d2 = (ring[i].x - end.x) * (ring[i].x - end.x) + (ring[i].y - end.y) * (ring[i].y - end.y);
    if (d2 < v2 || (v < 0 && d2 === v2)) {
      v = i;
      v2 = d2;
    }
  }
  const same = (a: LatticePoint, b: LatticePoint): boolean => a.x === b.x && a.y === b.y;
  if (v >= 0) {
    let visits = 0;
    let holds = -1;
    for (let i = 0; i < m; i += 1) {
      if (!same(ring[i], ring[v])) continue;
      visits += 1;
      if (holds < 0 && cornerHolds(ring[(i + m - 1) % m], ring[i], ring[(i + 1) % m], q)) holds = i;
    }
    if (visits > 1) return holds < 0 ? at : { ...at, edge: (holds + m - 1) % m, foot: ring[holds] };
  }
  const a = ring[at.edge];
  const b = ring[(at.edge + 1) % m];
  if (!(orient2d(a.x, a.y, b.x, b.y, q.x, q.y) < 0)) return at;
  for (let i = 0; i < m; i += 1) if (same(ring[i], b) && same(ring[(i + 1) % m], a)) return { ...at, edge: i };
  return at;
}

/** Is the corner a–b–c, the face on its left, sharper than the floor (ladder.ts `cornerBelow`)? */
function cornerBelow(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, floorCos: number): boolean {
  let x = (ax - bx) * DIR_SCALE;
  let y = (ay - by) * DIR_SCALE;
  let l = Math.sqrt(x * x + y * y);
  if (!(l >= 1 && l < Infinity)) return true;
  const ux = quotient(x, l, 0);
  const uy = quotient(y, l, 0);
  x = (cx - bx) * DIR_SCALE;
  y = (cy - by) * DIR_SCALE;
  l = Math.sqrt(x * x + y * y);
  if (!(l >= 1 && l < Infinity)) return true;
  const vx = quotient(x, l, 0);
  const vy = quotient(y, l, 0);
  return vx * uy - vy * ux >= 0 && ux * vx + uy * vy > floorCos;
}

/**
 * ladder.ts `judge`: a chain against a face's L1 rings before any cut — both ends on the rings, no boundary crossed and no
 * vertex of it within `attractCm` of the chain, two children no narrower than the floor plus `extraCm`, no corner of the
 * cut below it. `onLeft`: the module comment.
 */
export function judgeCut(rings: Rings, chain: readonly LatticePoint[], floor: BlockFloor, extraCm: number, onLeft: boolean): Judgement {
  const n = chain.length;
  const c0 = chain[0];
  const cn = chain[n - 1];
  let a = landingOf(rings, c0.x, c0.y);
  let b = landingOf(rings, cn.x, cn.y);
  const att = LATTICE.attractCm;
  if (!(a.d <= att) || !(b.d <= att)) return { ok: false, why: 'landing' };
  for (let i = 1; i + 1 < n; i += 1) {
    if (!insideFace(rings, chain[i])) return { ok: false, why: 'crossing' };
    if (landingOf(rings, chain[i].x, chain[i].y).d <= att) return { ok: false, why: 'contact' };
  }
  for (let i = 0; i + 1 < n; i += 1) {
    const p = chain[i];
    const q = chain[i + 1];
    if (!segmentClear(rings, p, q, att)) return { ok: false, why: 'crossing' };
    if (!insideFace(rings, { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 })) return { ok: false, why: 'crossing' };
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const l2 = dx * dx + dy * dy;
    for (const ring of rings) {
      for (const v of ring) {
        const t = unitClamp(quotient((v.x - p.x) * dx + (v.y - p.y) * dy, l2, 0));
        const ex = v.x - (p.x + dx * t);
        const ey = v.y - (p.y + dy * t);
        if (!(ex * ex + ey * ey <= att * att)) continue;
        // One of the chain's own landings?
        if (Math.sqrt((v.x - c0.x) * (v.x - c0.x) + (v.y - c0.y) * (v.y - c0.y)) <= att) continue;
        if (Math.sqrt((v.x - cn.x) * (v.x - cn.x) + (v.y - cn.y) * (v.y - cn.y)) <= att) continue;
        return { ok: false, why: 'contact' };
      }
    }
  }
  if (a.ring !== 0 && b.ring !== 0) return { ok: false, why: 'holes' };
  if (a.ring !== 0 || b.ring !== 0) return { ok: true, kind: 'slit' };
  const outer = rings[0];
  const m = outer.length;
  if (onLeft) {
    a = landingOnLeft(outer, a, c0, chain[1]);
    b = landingOnLeft(outer, b, cn, chain[n - 2]);
  }
  // Each child: the chain, then the ring from its last landing forward to its first.
  const child = (points: readonly LatticePoint[], from: Landing, to: Landing): number => {
    const out: LatticePoint[] = [];
    const put = (p: LatticePoint): void => {
      const z = out[out.length - 1];
      if (z === undefined || z.x !== p.x || z.y !== p.y) out.push(p);
    };
    for (const p of points) put(p);
    let whole = true;
    if (from.edge === to.edge) {
      const e0 = outer[from.edge];
      const toX = to.foot.x - e0.x;
      const toY = to.foot.y - e0.y;
      const fromX = from.foot.x - e0.x;
      const fromY = from.foot.y - e0.y;
      if (Math.sqrt(toX * toX + toY * toY) > Math.sqrt(fromX * fromX + fromY * fromY)) whole = false;
    }
    if (whole) {
      let i = (from.edge + 1) % m;
      for (let guard = 0; guard <= m; guard += 1) {
        put(outer[i]);
        if (i === to.edge) break;
        i = (i + 1) % m;
      }
    }
    return shortSide(out);
  };
  const left = child(chain, b, a);
  if (!(left > 0) || !(left >= floor.minWidthCm + extraCm)) return { ok: false, why: 'width' };
  const right = child(chain.slice().reverse(), a, b);
  if (!(right > 0) || !(right >= floor.minWidthCm + extraCm)) return { ok: false, why: 'width' };
  const floorCos = dmath.cos(floor.minAngleCdeg * RAD_PER_CDEG);
  const landingBelow = (e: LatticePoint, q: LatticePoint, edge: number): boolean => {
    for (let i = 0; i < m; i += 1) {
      const v = outer[i];
      if (v.x !== e.x || v.y !== e.y) continue;
      const u = outer[(i + m - 1) % m];
      const w = outer[(i + 1) % m];
      // On an antenna's tip: the cut against the antenna's edge, on both sides.
      if (u.x === w.x && u.y === w.y) return cornerBelow(u.x, u.y, e.x, e.y, q.x, q.y, floorCos) || cornerBelow(q.x, q.y, e.x, e.y, u.x, u.y, floorCos);
    }
    const s = outer[edge];
    const t = outer[(edge + 1) % m];
    const x = (t.x - s.x) * DIR_SCALE;
    const y = (t.y - s.y) * DIR_SCALE;
    const l = Math.sqrt(x * x + y * y);
    const ok = l >= 1 && l < Infinity;
    const dx = ok ? quotient(x, l, 0) : 1;
    const dy = ok ? quotient(y, l, 0) : 0;
    return cornerBelow(e.x + dx * -100, e.y + dy * -100, e.x, e.y, q.x, q.y, floorCos) || cornerBelow(q.x, q.y, e.x, e.y, e.x + dx * 100, e.y + dy * 100, floorCos);
  };
  if (landingBelow(c0, chain[1], a.edge) || landingBelow(cn, chain[n - 2], b.edge)) return { ok: false, why: 'angle' };
  for (let i = 1; i + 1 < n; i += 1) {
    const p = chain[i - 1];
    const v = chain[i];
    const q = chain[i + 1];
    if (cornerBelow(p.x, p.y, v.x, v.y, q.x, q.y, floorCos) || cornerBelow(q.x, q.y, v.x, v.y, p.x, p.y, floorCos)) return { ok: false, why: 'angle' };
  }
  return { ok: true, kind: 'split', widths: [left, right] };
}

// ---- the needle's pre-test --------------------------------------------------------------------------------------------------------------

/** ladder.ts's bound: two segments nearer parallel than 15° may make a needle. */
const SUSPECT_SIN = dmath.sin(1500 * RAD_PER_CDEG);
const SUSPECT_SIN2 = SUSPECT_SIN * SUSPECT_SIN;

/** ladder.ts `needleSuspect`: may the cut's band and another street's make a needle of a child's kerb? */
export function needleSuspected(rings: Rings, chain: readonly XY[], reachCm: number): boolean {
  const n = chain.length;
  const r2 = reachCm * reachCm;
  const far2 = (q: XY, a: XY, b: XY): number => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const t = unitClamp(quotient((q.x - a.x) * dx + (q.y - a.y) * dy, dx * dx + dy * dy, 0));
    const ex = q.x - (a.x + dx * t);
    const ey = q.y - (a.y + dy * t);
    return ex * ex + ey * ey;
  };
  const onChain = (v: XY): boolean => {
    for (let j = 0; j + 1 < n; j += 1) if (far2(v, chain[j], chain[j + 1]) <= 4) return true;
    return false;
  };
  // No edge outside the chain's box, `reachCm` wider, comes within reach of the chain.
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const c of chain) {
    if (c.x < minX) minX = c.x;
    if (c.x > maxX) maxX = c.x;
    if (c.y < minY) minY = c.y;
    if (c.y > maxY) maxY = c.y;
  }
  minX -= reachCm + 1;
  minY -= reachCm + 1;
  maxX += reachCm + 1;
  maxY += reachCm + 1;
  // The chain's directions, the segments without one left out.
  const dirs: { readonly p: XY; readonly q: XY; readonly x: number; readonly y: number }[] = [];
  for (let j = 0; j + 1 < n; j += 1) {
    const p = chain[j];
    const q = chain[j + 1];
    const x = (q.x - p.x) * DIR_SCALE;
    const y = (q.y - p.y) * DIR_SCALE;
    const l = Math.sqrt(x * x + y * y);
    if (l >= 1 && l < Infinity) dirs.push({ p, q, x: quotient(x, l, 0), y: quotient(y, l, 0) });
  }
  for (const ring of rings) {
    const m = ring.length;
    for (let i = 0; i < m; i += 1) {
      const a = ring[i];
      const b = ring[i + 1 === m ? 0 : i + 1];
      if ((a.x < minX && b.x < minX) || (a.x > maxX && b.x > maxX) || (a.y < minY && b.y < minY) || (a.y > maxY && b.y > maxY)) continue;
      const x = (b.x - a.x) * DIR_SCALE;
      const y = (b.y - a.y) * DIR_SCALE;
      const l = Math.sqrt(x * x + y * y);
      if (!(l >= 1 && l < Infinity)) continue;
      const ex = quotient(x, l, 0);
      const ey = quotient(y, l, 0);
      for (const { p, q, x: cx, y: cy } of dirs) {
        const sn = ex * cy - ey * cx;
        if (!(sn * sn < SUSPECT_SIN2)) continue;
        const d1 = orient2d(a.x, a.y, b.x, b.y, p.x, p.y);
        const d2 = orient2d(a.x, a.y, b.x, b.y, q.x, q.y);
        const d3 = orient2d(p.x, p.y, q.x, q.y, a.x, a.y);
        const d4 = orient2d(p.x, p.y, q.x, q.y, b.x, b.y);
        const meet = ((d1 >= 0 && d2 <= 0) || (d1 <= 0 && d2 >= 0)) && ((d3 >= 0 && d4 <= 0) || (d3 <= 0 && d4 >= 0));
        if (!(meet || far2(a, p, q) < r2 || far2(b, p, q) < r2 || far2(p, a, b) < r2 || far2(q, a, b) < r2)) continue;
        if (onChain(a) && onChain(b)) break; // one of the cut's own edges
        return true;
      }
    }
  }
  return false;
}
