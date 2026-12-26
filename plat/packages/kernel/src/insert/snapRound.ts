// Iterated snap rounding and the router (§3.6 *Attraction*, steps 3 – 4; *The placement rule*; *Existing geometry
// wins*; §3.10's minEdge, clearance, one-vertex-per-lattice-point, no-two-edges-cross and face-corner rows). M0-a-05.
//
// `snapRound` routes one chain segment between two arena vertices of level ≤ n. Step 3 first: the segment's first
// contact — a vertex it passes within `attractCm`, a shared stretch, a collapsed stretch's contact point — splits it into
// two segments routed in turn; then step 4: its first exact crossing is placed by the placement rule (or resolved at an
// acute corner by wedge routing) and the segment is re-routed through the placed vertex. A placed crossing bends the
// segment by under a centimetre; the bent piece before it is re-checked, and a bent piece that meets something new is
// the next pass of the iterated snap rounding (≤ 3 passes; a segment still re-routing after the third commits — every
// pass is planar, because every edge is checked before it is written — and reports W_SNAP_PASSES). When no contact
// and no crossing is left, the segment is written as one new edge of the batch's level, after the hard rows it must keep
// are checked (no crossing, no overlap, `minEdge`, clearance) and the kept-content rule (finer geometry is an obstacle,
// §3.3; E_KEPT), with the face corners it makes (below `minFaceAngle`: W_ACUTE_CORNER for a mandatory chain,
// E_BELOW_MIN_ANGLE for an optional one, §3.6 *Chain classes*). A segment between two vertices a level-n route piece
// already joins is that piece, shared (its edges gain the chain's rows, W_STRETCH_SHARED). A vertex that stands closer
// than `minEdge` to another vertex it is not joined to — possible only inside an acute corner, where clearance's one-ring
// lets two vertices sharing their neighbours come that close — takes no new edge (any edge there would break clearance):
// the chain leaves or reaches it along an existing edge (C-0177 (7)). The readings insertChain's `routeOne` tries in
// order are this router's: the design route; the strict route (`ctx.strict`, C-0177 (13)); the route along existing
// edges (`routeAlongExisting` here); the endpoint route (`ctx.endpointCrossings`: every crossing on the placement's
// endpoint fallback, W_PLACED, C-0202 (1)); the route across a sliver (`ctx.acrossSlivers`: crossings.ts `placeAcross`,
// W_PLACED, C-0209); and from the second pass the anchored route (`ctx.anchor`: step 3's contacts only within reach of
// the chain's input segment, C-0215); in the third and fourth passes every route reads `ctx.strip` (a crossing whose
// placement falls back beyond the fidelity bound of the input placed across a thin strip, within the bound on the run,
// or on the nearest in-bound vertex; a wedge corner beyond the bound not taken, C-0217). Every route is judged by
// §3.10's clearance whole and the fidelity bound before it commits (insertChain). A mandatory chain is wedge-routed only
// where the move is at most 2 · √2 · `attractCm` (`wedgeOutcome`, C-0202 (3)). A route never re-enters a vertex
// already on its path: a landing or an attraction that would lead it back through one cuts the path back to that vertex
// and routes on from it (§3.6 step 4, item 130 (d); `ctx.path`). Each vertex the route comes to is tagged with why
// (`ctx.provenance`), for the class a refusal names. The port route's own half stands at the end of the file (round S18):
// the band of an input segment read as ports and arcs (`portSearch`), and a path of them written (`writePorts`); insertChain
// judges it and asks for the next. Readings: C-0177 (1), (2), (5) – (7), (13); C-0202; C-0209;
// C-0215; C-0217; C-0423.
import {
  addRole,
  allocEdgePair,
  edgeLevel,
  freeEdgePair,
  removeRoleRow,
  faceWalk,
  handleOf,
  isVertexLive,
  outgoing,
  pointOf,
  roleIdOf,
  rowsOn,
  type HalfEdgeId,
  type Plat,
  type RoleRow,
  type VertexId,
} from '../arena/index.js';
import { HOT_PIXEL_CM, indexAdd, ITEM_EDGE, query, routeRun } from '../index/index.js';
import { belowMinEdge, err, LATTICE, ok, orient2d, ratio, type KernelResult, type Warning } from '../num/index.js';
import type { LatticePoint, Level } from '../types/index.js';
import { charge, check, classOutcome, INSERT_ATTRACT_QUERIES, INSERT_PLACEMENT_CANDIDATES, passOn, warn, workLimitHit } from './classes.js';
import { segmentsMeet } from './decimate.js';
import { HOT_PIXEL_SQ, segmentCloserThan, splitEndsBreachClearance } from './placement.js';
import { acrossApplies, placeAcross, placeOnRun, resolveCrossings, sliverPartner, stripPartner, subEdgeOf, type ExactCrossing } from './crossings.js';
import {
  applyLanding,
  attractStretch,
  beyondFifth,
  COS_MIN_ANGLE,
  endStretchAt,
  FIDELITY_SQ,
  inInputBound,
  landingPoint,
  nearestVertexWithin,
  nearerVertex,
  onRouteOfLevel,
  pieceFrom,
  placeFree,
  planLanding,
  promote,
  routeBetween,
  segmentBox,
  segmentDistance,
  SIN_MIN_ANGLE,
  subEdgeHolding,
  tag,
  withinSegment,
  type ChainCtx,
  type Landing,
} from './stretch.js';
import { TX_FACES_WALKED, WALK_REACH_CM } from './rewalk.js';
import { cornerMove, wedgeOutcome } from './wedge.js';
import { setHalfEdgesNext, setHalfEdgesPrev, setVerticesOut } from '../arena/write.js';

/** §3.6's bound on the iterated snap rounding's passes. */
export const MAX_PASSES = 3;

const MIN_EDGE = LATTICE.minEdgeCm;
const MIN_EDGE_SQ = LATTICE.minEdgeCm * LATTICE.minEdgeCm;
const ATTRACT = LATTICE.attractCm;
/** A guard on the router's recursion: far beyond any real chain, it turns a routing loop into a programming error. */
const MAX_DEPTH = 4096;
/**
 * The same guard in the third and fourth passes (C-0217), tighter: their in-bound landings can send a segment back and
 * forth across one strip, and the guard must end that as a refusal of the route ('the router does not converge',
 * E_INVARIANT) well before the recursion exhausts the stack.
 */
const MAX_DEPTH_THIRD = 512;

// ---- the arena's rotations --------------------------------------------------------------------------------------------

function quadrant(dx: number, dy: number): number {
  if (dx > 0 && dy >= 0) return 0;
  if (dx <= 0 && dy > 0) return 1;
  if (dx < 0 && dy <= 0) return 2;
  return 3;
}

/** Is direction a strictly before direction b counter-clockwise from the +x axis? Exact on integer directions. */
function ccwBefore(ax: number, ay: number, bx: number, by: number): boolean {
  const qa = quadrant(ax, ay);
  const qb = quadrant(bx, by);
  if (qa !== qb) return qa < qb;
  return orient2d(0, 0, ax, ay, bx, by) > 0;
}

/** Links the outgoing half-edge x into the rotation at its origin v by exact angle (§2.2's next / prev; §3.9's rule). */
function attach(p: Plat, x: HalfEdgeId, v: VertexId): void {
  const T = p.halfEdges;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const first = p.vertices.out[v];
  if (first === -1) {
    setHalfEdgesNext(p, x ^ 1, x);
    setHalfEdgesPrev(p, x, x ^ 1);
    setVerticesOut(p, v, x);
    return;
  }
  const dir = (h: HalfEdgeId): [number, number] => [X[T.origin[h ^ 1]] - X[v], Y[T.origin[h ^ 1]] - Y[v]];
  const [xx, xy] = dir(x);
  // The outgoing edges clockwise: c → next[c ^ 1]. x goes between c and its clockwise successor d where, counter-
  // clockwise, d < x < c (cyclically).
  let c = first;
  let guard = 0;
  for (;;) {
    const d = T.next[c ^ 1];
    if (d === c) break; // one edge: anywhere
    const [cx, cy] = dir(c);
    const [dx, dy] = dir(d);
    const inside = ccwBefore(dx, dy, cx, cy)
      ? ccwBefore(dx, dy, xx, xy) && ccwBefore(xx, xy, cx, cy)
      : ccwBefore(dx, dy, xx, xy) || ccwBefore(xx, xy, cx, cy);
    if (inside) break;
    c = d;
    check(++guard <= T.origin.length && c !== first, `no rotation slot for a new edge at vertex ${v}`);
  }
  const d = T.next[c ^ 1];
  setHalfEdgesNext(p, c ^ 1, x);
  setHalfEdgesPrev(p, x, c ^ 1);
  setHalfEdgesNext(p, x ^ 1, d);
  setHalfEdgesPrev(p, d, x ^ 1);
}

/** A new edge pair a → b of `level` linked into both rotations; returns its half-edge from a. */
export function linkEdge(p: Plat, a: VertexId, b: VertexId, level: number): HalfEdgeId {
  const h = allocEdgePair(p, a, b, level as 0 | 1 | 2 | 3 | 4);
  attach(p, h, a);
  attach(p, h ^ 1, b);
  return h;
}

// ---- rows ---------------------------------------------------------------------------------------------------------------

/** Does the edge pair of `h` carry the row's key? */
function edgeCarries(p: Plat, h: HalfEdgeId, row: RoleRow): boolean {
  const ent = handleOf(p, row.entity);
  if (ent < 0) return false;
  const role = roleIdOf(row.role);
  const ordinal = row.ordinal ?? 0;
  const R = p.roles;
  for (const r of rowsOn(p, 'edge', h)) if (R.kind[r] === role && R.entity[r] === ent && R.ordinal[r] === ordinal) return true;
  return false;
}

/**
 * The chain's rows onto an edge pair at the batch's level — each once: never a duplicate, never an overwrite (§3.6) —, and
 * the pair into the chain's route with the entities that gained a row on it (`ChainCtx.route`).
 */
function addRows(ctx: ChainCtx, h: HalfEdgeId): void {
  const p = ctx.p;
  const gained: string[] = [];
  for (const row of ctx.rows) {
    if (edgeCarries(p, h, row)) continue;
    const r = addRole(p, h, row, ctx.n);
    ctx.undo.push(() => removeRoleRow(p, r));
    gained.push(row.entity);
  }
  const route = ctx.route;
  if (route === undefined) return;
  const e = h >> 1;
  const before = route.get(e);
  if (before !== undefined && gained.length === 0) return;
  route.set(e, new Set([...(before ?? []), ...gained]));
  ctx.undo.push(() => {
    if (before === undefined) route.delete(e);
    else route.set(e, before);
  });
}

/** Unlinks the outgoing half-edge x from the rotation at its origin (the inverse of `attach`). */
function detach(p: Plat, x: HalfEdgeId): void {
  const T = p.halfEdges;
  const o = T.origin[x];
  const c1 = T.prev[x]; // c ^ 1, the incoming half-edge before x
  const d = T.next[x ^ 1];
  if (d === x) {
    setVerticesOut(p, o, -1);
    return;
  }
  setHalfEdgesNext(p, c1, d);
  setHalfEdgesPrev(p, d, c1);
  if (p.vertices.out[o] === x) setVerticesOut(p, o, d);
}

/** Shares a level-≤ n route piece (its physical half-edges, in order): its edges gain the chain's rows (W_STRETCH_SHARED). */
export function share(ctx: ChainCtx, path: readonly HalfEdgeId[]): void {
  for (const g of path) {
    addRows(ctx, g);
    ctx.journal.sharedPairs.push(g >> 1);
  }
  warn(ctx.tx, ctx.warnings, 'W_STRETCH_SHARED', pointOf(ctx.p, ctx.p.halfEdges.origin[path[0]]));
}

// ---- checks of a new edge -------------------------------------------------------------------------------------------------

/** The neighbours of v (every level). */
function neighbours(p: Plat, v: VertexId): Set<VertexId> {
  const O = p.halfEdges.origin;
  return new Set(outgoing(p, v).map((h) => O[h ^ 1]));
}

/**
 * A vertex standing closer than `minEdge` to v without an edge to it (an acute corner's other tip), or −1. Clearance
 * lets two such vertices exist only where they share every neighbour (C-0177 (7)).
 */
export function twinOf(ctx: ChainCtx, v: VertexId): VertexId {
  const { tx, p } = ctx;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const box = segmentBox(X[v], Y[v], X[v], Y[v], MIN_EDGE);
  const nb = neighbours(p, v);
  for (const w of query(p, tx.key, 4, box, { vertices: true }).vertices) {
    if (w === v || nb.has(w)) continue;
    if ((X[w] - X[v]) * (X[w] - X[v]) + (Y[w] - Y[v]) * (Y[w] - Y[v]) < MIN_EDGE_SQ) return w;
  }
  return -1;
}

/**
 * The route neighbour of v (the next vertex of level ≤ n along an edge of level ≤ n at v) nearest the point (x, y), ties
 * y then x; −1 when v has no edge of level ≤ n.
 */
export function exitTowards(ctx: ChainCtx, v: VertexId, x: number, y: number): VertexId {
  const { p, n } = ctx;
  let best = -1;
  for (const h of outgoing(p, v)) {
    if (edgeLevel(p, h) > n) continue;
    const { w } = pieceFrom(p, h, n);
    best = best < 0 ? w : nearerVertex(p, best, w, x, y);
  }
  return best;
}

/** Is the doubled point (qx2, qy2) strictly inside the ring of vertices (doubled coordinates; crossing number, exact)? */
function insideDoubled(p: Plat, ring: readonly VertexId[], qx2: number, qy2: number): boolean {
  const X = p.vertices.x;
  const Y = p.vertices.y;
  let inside = false;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const ay = 2 * Y[a];
    const by = 2 * Y[b];
    if ((ay > qy2) !== (by > qy2)) {
      const o = orient2d(2 * X[a], ay, 2 * X[b], by, qx2, qy2);
      if (by > ay ? o > 0 : o < 0) inside = !inside;
    }
  }
  return inside;
}

/** recordHolding's answer when the walk passed the work limit (E_WORK_LIMIT for the caller). */
export const OVER_LIMIT = -2;

/**
 * The face record of `level` whose region strictly holds the doubled point, or −1 (an index query, then the rings);
 * OVER_LIMIT when the rings walked pass the transaction's work limit (`tx.facesWalked`). The candidates are asked
 * `WALK_REACH_CM` past the point: the index reads a record on its route, the test below its walk through every finer
 * Steiner vertex, and the two differ by up to a hot pixel per finer level (the S8 survey of Q53's mismatch, C-0349 (3)).
 */
export function recordHolding(ctx: ChainCtx, level: number, qx2: number, qy2: number): number {
  const { tx, p } = ctx;
  const lv = level as 0 | 1 | 2 | 3 | 4;
  const x0 = Math.floor(qx2 / 2);
  const y0 = Math.floor(qy2 / 2);
  const O = p.halfEdges.origin;
  const r = WALK_REACH_CM;
  for (const f of query(p, tx.key, lv, { minX: x0 - r, minY: y0 - r, maxX: x0 + 1 + r, maxY: y0 + 1 + r }, { faces: true }).faces) {
    if (!charge(tx, TX_FACES_WALKED, 1)) return OVER_LIMIT;
    const rings = faceWalk(p, lv, f).map((r) => r.map((h) => O[h]));
    if (!insideDoubled(p, rings[0], qx2, qy2)) continue;
    let inHole = false;
    for (let i = 1; i < rings.length; i++) if (insideDoubled(p, rings[i], qx2, qy2)) inHole = true;
    if (!inHole) return f;
  }
  return -1;
}

/** Why a planned edge cannot be written: a refusal for the chain, or a gap in the router (a programming error). */
type EdgeCheck = { readonly ok: true; readonly acute: number } | { readonly ok: false; readonly code: 'E_KEPT' | 'E_BELOW_MIN_ANGLE' | 'E_WORK_LIMIT'; readonly detail: string };

/** `EdgeCheck`, or a hard row the planned edge breaks (`edgeVerdict`: the router's gap, or a port path not to be written). */
type EdgeVerdict = EdgeCheck | { readonly ok: false; readonly code: 'broken'; readonly detail: string };

/**
 * The checks of a new edge a → b of the batch's level before it is written: `minEdge`; no edge crossing or overlapping
 * it but at a shared end; clearance (every vertex outside its one-ring at least `minEdge` from it); finer geometry kept
 * (no finer edge meeting it or within `attractCm` but at its own ends, no finer vertex off the routes of level ≤ n within
 * `attractCm`, no finer face record round it — E_KEPT, §3.3); its face corners (the count below `minFaceAngle`, or
 * E_BELOW_MIN_ANGLE for an optional chain). A failed hard row is a gap in the router and throws.
 */
function checkEdge(ctx: ChainCtx, a: VertexId, b: VertexId): EdgeCheck {
  const v = edgeVerdict(ctx, a, b);
  if (!v.ok && v.code === 'broken') check(false, v.detail);
  return v as EdgeCheck;
}

/** `checkEdge`'s rows in its order, a failed hard row given as 'broken' instead of thrown (the port route's paths are tried, not planned). */
function edgeVerdict(ctx: ChainCtx, a: VertexId, b: VertexId): EdgeVerdict {
  const broken = (detail: string): EdgeVerdict => ({ ok: false, code: 'broken', detail });
  const { tx, p, n } = ctx;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const L = p.vertices.level;
  const O = p.halfEdges.origin;
  const ax = X[a];
  const ay = Y[a];
  const bx = X[b];
  const by = Y[b];
  if ((bx - ax) * (bx - ax) + (by - ay) * (by - ay) < MIN_EDGE_SQ) return broken(`the router planned an edge (${ax}, ${ay})–(${bx}, ${by}) shorter than minEdge`);
  if (!charge(tx, INSERT_ATTRACT_QUERIES, 1)) return { ok: false, code: 'E_WORK_LIMIT', detail: INSERT_ATTRACT_QUERIES };
  const near = query(p, tx.key, 4, segmentBox(ax, ay, bx, by, ATTRACT), { vertices: true, edges: true });
  const na = neighbours(p, a);
  const nbb = neighbours(p, b);
  for (const h of near.edges) {
    const u = O[h];
    const w = O[h ^ 1];
    const finer = edgeLevel(p, h) > n;
    const shared = [u, w].filter((v) => v === a || v === b).length;
    if (shared === 2) {
      if (!finer) return broken('the router planned an edge that already exists');
      return { ok: false, code: 'E_KEPT', detail: `the chain would share a finer edge at (${ax}, ${ay})–(${bx}, ${by}) (kept content)` };
    }
    if (shared === 1) {
      const s = u === a || u === b ? u : w;
      const t = s === u ? w : u;
      const o = s === a ? b : a;
      const overlap = orient2d(X[s], Y[s], X[o], Y[o], X[t], Y[t]) === 0 && (X[o] - X[s]) * (X[t] - X[s]) + (Y[o] - Y[s]) * (Y[t] - Y[s]) > 0;
      if (overlap) {
        if (!finer) return broken(`the router planned an edge overlapping an edge at (${X[s]}, ${Y[s]})`);
        return { ok: false, code: 'E_KEPT', detail: `the chain would run along a finer edge at (${X[s]}, ${Y[s]}) (kept content)` };
      }
      continue;
    }
    if (segmentsMeet(ax, ay, bx, by, X[u], Y[u], X[w], Y[w])) {
      if (!finer) return broken(`the router planned an edge (${ax}, ${ay})–(${bx}, ${by}) crossing (${X[u]}, ${Y[u]})–(${X[w]}, ${Y[w]})`);
      return { ok: false, code: 'E_KEPT', detail: `the chain would cross a finer edge at (${X[u]}, ${Y[u]})–(${X[w]}, ${Y[w]}) (kept content)` };
    }
    if (finer && (withinSegment(X[u], Y[u], ax, ay, bx, by, ATTRACT) || withinSegment(X[w], Y[w], ax, ay, bx, by, ATTRACT)
      || withinSegment(ax, ay, X[u], Y[u], X[w], Y[w], ATTRACT) || withinSegment(bx, by, X[u], Y[u], X[w], Y[w], ATTRACT))) {
      return { ok: false, code: 'E_KEPT', detail: `the chain comes within attractCm of a finer edge at (${X[u]}, ${Y[u]})–(${X[w]}, ${Y[w]}) (kept content)` };
    }
  }
  for (const v of near.vertices) {
    if (v === a || v === b) continue;
    const finerOff = L[v] > n && !onRouteOfLevel(p, v, n);
    if (finerOff && withinSegment(X[v], Y[v], ax, ay, bx, by, ATTRACT)) {
      return { ok: false, code: 'E_KEPT', detail: `the chain comes within attractCm of a finer vertex at (${X[v]}, ${Y[v]}) (kept content)` };
    }
    // Clearance against vertices of level ≤ n is checked on each route and once the chain's edges are all written
    // (insertChain's `wholeProblem`, a refusal, C-0215): a vertex the router is about to join to this edge's end may
    // stand closer meanwhile (C-0177 (7)).
    if (L[v] > n && !na.has(v) && !nbb.has(v) && segmentCloserThan(X[v], Y[v], ax, ay, bx, by, MIN_EDGE)) {
      return { ok: false, code: 'E_KEPT', detail: `the chain comes within minEdge of a finer vertex at (${X[v]}, ${Y[v]}) (kept content)` };
    }
  }
  // No finer face record round the new edge (§3.3 kept content): finer records tile their parent where they exist, so
  // one at level n + 1 round the edge's midpoint is the test.
  const held = n < 4 ? recordHolding(ctx, n + 1, ax + bx, ay + by) : -1;
  if (held === OVER_LIMIT) return { ok: false, code: 'E_WORK_LIMIT', detail: TX_FACES_WALKED };
  if (held >= 0) {
    return { ok: false, code: 'E_KEPT', detail: `the chain would split a finer face at (${(ax + bx) / 2}, ${(ay + by) / 2}) (kept content)` };
  }
  // Face corners at both ends: an existing edge within minFaceAngle of the new one, on the same side.
  let acute = 0;
  for (const [v, ux, uy] of [[a, bx - ax, by - ay], [b, ax - bx, ay - by]] as const) {
    for (const h of outgoing(p, v)) {
      const w = O[h ^ 1];
      const vx = X[w] - X[v];
      const vy = Y[w] - Y[v];
      const dot = ux * vx + uy * vy;
      if (dot > 0 && Math.abs(ux * vy - uy * vx) * COS_MIN_ANGLE < SIN_MIN_ANGLE * dot) acute += 1;
    }
  }
  if (acute > 0) {
    const o = classOutcome(ctx.cls, 'acuteCorner');
    if ('refuse' in o) return { ok: false, code: 'E_BELOW_MIN_ANGLE', detail: `${o.detail} at (${ax}, ${ay})–(${bx}, ${by})` };
  }
  return { ok: true, acute };
}

/**
 * §3.10's clearance row over what a chain wrote, read on the arena as it stands: every vertex at least `minEdge` from
 * every new edge outside its one-ring, and every end of a new edge and of a split at least `minEdge` from every edge
 * outside its one-ring. The first problem found, or null.
 */
export function clearanceProblem(ctx: ChainCtx, pairs: readonly number[], splitEnds: readonly VertexId[]): string | null {
  return clearanceBreach(ctx, pairs, splitEnds)?.text ?? null;
}

/** A breach of §3.10's clearance row: the vertex, the edge it stands within `minEdge` of, and the text. */
export interface ClearanceBreach {
  readonly vertex: VertexId;
  readonly edge: readonly [VertexId, VertexId];
  readonly text: string;
}

/** `clearanceProblem`'s first problem as the vertex and the edge it names (the port route gives up the port behind it). */
export function clearanceBreach(ctx: ChainCtx, pairs: readonly number[], splitEnds: readonly VertexId[]): ClearanceBreach | null {
  const { tx, p } = ctx;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  const at = new Set<VertexId>(splitEnds);
  for (const e of pairs) {
    const a = O[2 * e];
    const b = O[2 * e + 1];
    at.add(a);
    at.add(b);
    const na = neighbours(p, a);
    const nb = neighbours(p, b);
    for (const v of query(p, tx.key, 4, segmentBox(X[a], Y[a], X[b], Y[b], MIN_EDGE), { vertices: true }).vertices) {
      if (v === a || v === b || na.has(v) || nb.has(v)) continue;
      if (segmentCloserThan(X[v], Y[v], X[a], Y[a], X[b], Y[b], MIN_EDGE)) return { vertex: v, edge: [a, b], text: `the chain's edge (${X[a]}, ${Y[a]})–(${X[b]}, ${Y[b]}) stands within minEdge of the vertex (${X[v]}, ${Y[v]})` };
    }
  }
  for (const v of at) {
    const nv = neighbours(p, v);
    for (const h of query(p, tx.key, 4, segmentBox(X[v], Y[v], X[v], Y[v], MIN_EDGE), { edges: true }).edges) {
      const u = O[h];
      const w = O[h ^ 1];
      if (u === v || w === v || nv.has(u) || nv.has(w)) continue;
      if (segmentCloserThan(X[v], Y[v], X[u], Y[u], X[w], Y[w], MIN_EDGE)) return { vertex: v, edge: [u, w], text: `the vertex (${X[v]}, ${Y[v]}) stands within minEdge of the edge (${X[u]}, ${Y[u]})–(${X[w]}, ${Y[w]})` };
    }
  }
  return null;
}

/** Writes the new edge a → b (checked): linked, the chain's rows, its route-edge item, the journal. */
export function writeEdge(ctx: ChainCtx, a: VertexId, b: VertexId, acute: number): void {
  const p = ctx.p;
  const h = linkEdge(p, a, b, ctx.n);
  ctx.undo.push(() => {
    detach(p, h);
    detach(p, h ^ 1);
    freeEdgePair(p, h);
  });
  addRows(ctx, h);
  indexAdd(p, { kind: ITEM_EDGE, level: ctx.n, slot: h >> 1 });
  ctx.journal.newPairs.push(h >> 1);
  for (let i = 0; i < acute; i++) warn(ctx.tx, ctx.warnings, 'W_ACUTE_CORNER', pointOf(p, a));
}

// ---- the router -------------------------------------------------------------------------------------------------------------

/** The most cuts one segment's route makes before its reading is refused (item 130 (d)): behind `cutTo`'s memory of the states met. */
const MAX_CUTS = 256;

/**
 * The start of the detail of a route refused for re-entering its own path (item 130 (d)): a vertex it can neither be cut
 * back to (a vertex the route placed would be left off it) nor avoid, a cut that comes back to a state it has met, or
 * more than MAX_CUTS cuts. insertChain reads such a refusal as a route that keeps nothing (the next reading runs).
 */
export const RETRACE_DETAIL = 'insert: the route re-enters its own path';

/**
 * `snapRound`: routes the chain from vertex a to vertex b (both of level ≤ n) through steps 3 – 4 and writes the new
 * edges (see the module comment). Refuses E_KEPT, E_BELOW_MIN_ANGLE and E_BELOW_MIN_EDGE (the classes, §3.6), E_LEVEL
 * from a landing, E_WORK_LIMIT; a refusal leaves the edges written before it for the transaction to roll back (C-0169
 * (6), C-0177 (8)).
 */
export function snapRound(ctx: ChainCtx, a: VertexId, b: VertexId): KernelResult<null> {
  let r = route(ctx, a, b, 1, new Set(), 0);
  // A cut (item 130 (d)) unwinds to here, and the route goes on from the vertex it went back to, the vertices it cut off
  // excluded from step 3 — in a loop, not deeper on the stack. The cuts are capped: past MAX_CUTS the reading is refused
  // as one that keeps nothing.
  const trail = ctx.path ?? null;
  while (r.ok && trail !== null && trail.restart !== null) {
    const { from, pass, exclude } = trail.restart;
    trail.restart = null;
    if (trail.cuts > MAX_CUTS) return err('E_INVARIANT', `${RETRACE_DETAIL} more than ${MAX_CUTS} times, the last at (${ctx.p.vertices.x[from]}, ${ctx.p.vertices.y[from]})`);
    r = route(ctx, from, trail.end, pass, exclude, 0);
  }
  if (!r.ok) return r;
  if (ctx.maxPass > ctx.journal.passes) ctx.journal.passes = ctx.maxPass;
  return ok(null);
}

/** How far from the segment the route along existing edges may reach (4 · attractCm), and how many vertices it may expand. */
const ALONG_REACH = 4 * LATTICE.attractCm;
const ALONG_MAX = 256;

/** The vertices of level ≤ n joined to v by one level-≤ n route piece (through finer vertices), each with the piece's half-edges. */
function pieceNeighbours(p: Plat, v: VertexId, n: Level): { readonly w: VertexId; readonly path: HalfEdgeId[] }[] {
  const out: { readonly w: VertexId; readonly path: HalfEdgeId[] }[] = [];
  for (const h of outgoing(p, v)) if (edgeLevel(p, h) <= n) out.push(pieceFrom(p, h, n));
  return out;
}

/**
 * The router's last fallback for a segment whose design route and strict route both leave clearance broken (C-0177 (13)):
 * the chain follows existing geometry — the shortest path from a to b along level-≤ n route pieces whose vertices stand
 * within 4 · `attractCm` of the segment (Dijkstra by length; ties by the vertex's lattice position, y then x; at most 256
 * vertices expanded, each charged to `insert.attractQueries`) — its pieces shared (W_STRETCH_SHARED). Sharing writes no
 * geometry, so it keeps every row of §3.10. An optional chain the path moves more than `attractCm` from its segment is
 * refused, as a wedge route is (E_BELOW_MIN_EDGE). ok(false) when no such path exists; nothing written then.
 */
export function routeAlongExisting(ctx: ChainCtx, a: VertexId, b: VertexId): KernelResult<boolean> {
  const { tx, p, n } = ctx;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const ax = X[a];
  const ay = Y[a];
  const bx = X[b];
  const by = Y[b];
  const dist = new Map<VertexId, number>([[a, 0]]);
  const via = new Map<VertexId, { readonly from: VertexId; readonly path: HalfEdgeId[] }>();
  const done = new Set<VertexId>();
  for (let expanded = 0; expanded < ALONG_MAX; expanded++) {
    let u = -1;
    let du = 0;
    for (const [v, d] of dist) {
      if (done.has(v)) continue;
      if (u < 0 || d < du || (d === du && (Y[v] < Y[u] || (Y[v] === Y[u] && X[v] < X[u])))) {
        u = v;
        du = d;
      }
    }
    if (u < 0 || u === b) break;
    done.add(u);
    if (!charge(tx, INSERT_ATTRACT_QUERIES, 1)) return workLimitHit(INSERT_ATTRACT_QUERIES);
    for (const { w, path } of pieceNeighbours(p, u, n)) {
      if (done.has(w) || segmentDistance(X[w], Y[w], ax, ay, bx, by) > ALONG_REACH) continue;
      const dw = du + Math.sqrt((X[w] - X[u]) * (X[w] - X[u]) + (Y[w] - Y[u]) * (Y[w] - Y[u]));
      const known = dist.get(w);
      if (known === undefined || dw < known) {
        dist.set(w, dw);
        via.set(w, { from: u, path });
      }
    }
  }
  if (!dist.has(b)) return ok(false);
  const pieces: HalfEdgeId[][] = [];
  let move = 0;
  for (let v = b; v !== a; ) {
    const step = via.get(v);
    check(step !== undefined, 'a route along existing edges reaches back to its start');
    pieces.push(step.path);
    move = Math.max(move, segmentDistance(X[v], Y[v], ax, ay, bx, by));
    v = step.from;
  }
  if (move > ATTRACT) {
    const o = classOutcome(ctx.cls, 'wedgeBeyondAttract');
    if ('refuse' in o) return err('E_BELOW_MIN_EDGE', `a route along existing edges would move it more than attractCm (${move.toFixed(1)} cm)`);
  }
  for (let i = pieces.length - 1; i >= 0; i--) share(ctx, pieces[i]);
  return ok(true);
}

function route(ctx: ChainCtx, a: VertexId, b: VertexId, pass: number, exclude: ReadonlySet<VertexId>, depth: number): KernelResult<null> {
  check(depth <= ((ctx.strip ?? ctx.fifth ?? null) !== null ? MAX_DEPTH_THIRD : MAX_DEPTH), 'the router does not converge');
  if (a === b) return ok(null);
  const { tx, p, n } = ctx;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const L = p.vertices.level;
  // The segment's route so far (item 130 (d)): every call starts where the route stands, so a is its last vertex.
  const trail = ctx.path ?? null;
  if (trail !== null && !trail.marks.has(a)) {
    trail.marks.set(a, trail.mark());
    trail.order.push(a);
  }
  /**
   * A route never re-enters a vertex already on its path (§3.6 step 4, item 130 (d)): where a landing or an attraction
   * would lead the segment back through x, the path is cut back to x — everything written since the route first stood
   * there undone — and routed on from x to the segment's end, the vertices cut off excluded from step 3: every route call
   * the cut returns through stops (`cutInside`), as what it planned to route next may have been undone with the rest,
   * and `snapRound` routes on from x (`SegmentPath.restart`). A function of the arena and the input; it moves nothing. Where a vertex cut off was placed by the route before
   * it first stood at x (the route chose it, then reached it through x), going back would leave that vertex off the
   * route: the route goes on from where it stands instead, x excluded from step 3, and a second such re-entry of x
   * refuses the route (`RETRACE_DETAIL`).
   *
   * What follows a cut back to x is a function of the arena at x's mark, the vertices left out and what the reading knows
   * of its own vertices (`ctx.provenance`, which only grows, first reasons kept); the pass is counted, never read. So the
   * same two at the same mark a second time are the same state, met for ever — the route places a vertex, cuts it
   * off with the undo that kills it, and places it again —, and the reading is refused there (round S24, Q328).
   */
  const reenters = (x: VertexId): boolean => trail !== null && x !== a && trail.marks.has(x);
  const cutsAtEntry = trail === null ? 0 : trail.cuts;
  const cutInside = (): boolean => trail !== null && trail.cuts !== cutsAtEntry;
  const cutTo = (x: VertexId): KernelResult<null> => {
    const t = trail as NonNullable<typeof trail>;
    const mx = t.marks.get(x);
    if (t.order.slice(t.order.indexOf(x) + 1).some((v) => t.placedBefore(v, mx))) {
      if (exclude.has(x)) return err('E_INVARIANT', `${RETRACE_DETAIL} at (${X[x]}, ${Y[x]}), and cutting it back would leave a vertex it placed`);
      return route(ctx, a, b, pass, withAll(exclude, x), depth + 1);
    }
    const cut = t.order.splice(t.order.indexOf(x) + 1);
    for (const v of cut) t.marks.delete(v);
    t.back(t.marks.get(x));
    t.cuts += 1;
    const without = withAll(exclude, ...cut.filter((v) => isVertexLive(p, v)));
    const key = `${ctx.provenance?.size ?? 0}:${[...without].sort((u, w) => u - w).join(',')}`;
    const tried = t.tried.get(mx) ?? new Set<string>();
    if (tried.has(key)) return err('E_INVARIANT', `${RETRACE_DETAIL} for ever, at (${X[x]}, ${Y[x]})`);
    t.tried.set(mx, tried.add(key));
    t.restart = { from: x, pass, exclude: without };
    return ok(null);
  };
  const path = routeBetween(p, a, b, n);
  if (path !== null) {
    share(ctx, path);
    return ok(null);
  }
  const via = (x: VertexId, nextPass: number): KernelResult<null> => {
    if (reenters(x)) return cutTo(x);
    const r1 = route(ctx, a, x, nextPass, withAll(exclude, b), depth + 1);
    if (!r1.ok || cutInside()) return r1;
    return route(ctx, x, b, pass, withAll(exclude, a), depth + 1);
  };
  // A vertex inside an acute corner with its twin beside it takes no new edge: leave or reach it along an existing one.
  if (twinOf(ctx, a) >= 0) {
    const z = fifthExit(ctx, a, X[b], Y[b]);
    if (z < 0) return passOn({ code: 'E_KEPT', detail: `the vertex at (${X[a]}, ${Y[a]}) can be left only along finer edges (kept content)` });
    tag(ctx, z, 'exit');
    return via(z, pass);
  }
  if (twinOf(ctx, b) >= 0) {
    const z = fifthExit(ctx, b, X[a], Y[a]);
    if (z < 0) return passOn({ code: 'E_KEPT', detail: `the vertex at (${X[b]}, ${Y[b]}) can be reached only along finer edges (kept content)` });
    tag(ctx, z, 'exit');
    return via(z, pass);
  }
  // Step 3. A contact or stretch whose landing would put the chain back on its own path (a vertex the router has
  // already placed round this segment) is no contact for this segment: its piece is skipped (C-0177 (7)).
  const onPath = (v: VertexId): boolean => v === a || v === b || exclude.has(v);
  const skip = new Set<HalfEdgeId>();
  for (;;) {
    const s3 = attractStretch(ctx, a, b, exclude, skip);
    if (!s3.ok) return passOn(s3);
    const ob = s3.value;
    if (ob === null) break;
    if (pass > ctx.maxPass) ctx.maxPass = pass;
    if (ob.kind === 'vertex') {
      if (L[ob.vertex] > n) promote(tx, ob.vertex, n, ctx.warnings, ctx.undo);
      warn(tx, ctx.warnings, 'W_ATTRACTED', pointOf(p, ob.vertex));
      tag(ctx, ob.vertex, 'contact');
      return via(ob.vertex, pass);
    }
    if (ob.kind === 'contact') {
      const l = planLanding(tx, ob.piece, ob.at.x, ob.at.y);
      if (!l.ok) return passOn(l);
      if (l.value.kind === 'vertex' && onPath(l.value.vertex)) {
        skip.add(ob.piece.edge);
        continue;
      }
      // The fifth pass (round S14, LINE 4 D): a contact landing beyond the bound of the input segment is no contact.
      const lp = landingPoint(p, l.value);
      if (beyondFifth(ctx, lp.x, lp.y)) {
        skip.add(ob.piece.edge);
        continue;
      }
      const m = applyLanding(ctx, l.value);
      warn(tx, ctx.warnings, 'W_ATTRACTED', pointOf(p, m));
      tag(ctx, m, 'contact');
      return via(m, pass);
    }
    // A shared stretch: join, follow, leave.
    const jl = planLanding(tx, ob.piece, ob.join.x, ob.join.y);
    if (!jl.ok) return passOn(jl);
    const kl0 = planLanding(tx, ob.piece, ob.leave.x, ob.leave.y);
    if (!kl0.ok) return passOn(kl0);
    // Under the cut back's routes a stretch may leave at the routed segment's own end b, or join at its own start a
    // (`ChainCtx.cutStretch`, round S12).
    // … and so may pass 5's reading r8 (`ctx.endStretch`, round S14, LINE 3) at the segment's own ends and at an end on
    // the endpoint fallback.
    const leavesAtEnd = ((ctx.cutStretch === 'end' && b === (trail?.end ?? -1)) || endStretchAt(ctx, b, null)) && kl0.value.kind === 'vertex' && kl0.value.vertex === b;
    const joinsAtStart = ((ctx.cutStretch === 'start' && a === (trail?.order[0] ?? -1)) || endStretchAt(ctx, a, null)) && jl.value.kind === 'vertex' && jl.value.vertex === a;
    if ((jl.value.kind === 'vertex' && onPath(jl.value.vertex) && !joinsAtStart) || (kl0.value.kind === 'vertex' && onPath(kl0.value.vertex) && !leavesAtEnd)) {
      skip.add(ob.piece.edge);
      continue;
    }
    // The fifth pass (LINE 4 D): a stretch whose join or leave lands beyond the bound of the input segment is no stretch.
    const jp = landingPoint(p, jl.value);
    const kp = landingPoint(p, kl0.value);
    if (beyondFifth(ctx, jp.x, jp.y) || beyondFifth(ctx, kp.x, kp.y)) {
      skip.add(ob.piece.edge);
      continue;
    }
    const j = applyLanding(ctx, jl.value);
    warn(tx, ctx.warnings, 'W_ATTRACTED', pointOf(p, j));
    tag(ctx, j, 'stretch');
    if (reenters(j)) return cutTo(j);
    const kl = planLandingAfter(ctx, ob.piece, j, ob.leave.x, ob.leave.y);
    if (!kl.ok) return passOn(kl);
    const k = kl.value;
    // The leave landed after the join (r8's 'start' form among them) stays within the bound in the fifth pass. k may be
    // a vertex the landing just allocated, so its point is read from the tables as they stand now (C-0286 (4)'s re-read
    // rule: X / Y above are dead copies once a landing grows the vertex table; round S16).
    const kx = p.vertices.x[k];
    const ky = p.vertices.y[k];
    if (beyondFifth(ctx, kx, ky)) return err('E_INVARIANT', `a stretch's leave at (${kx}, ${ky}) lands beyond the fidelity bound`);
    tag(ctx, k, 'stretch');
    const r1 = route(ctx, a, j, pass, withAll(exclude, b), depth + 1);
    if (!r1.ok || cutInside()) return r1;
    if (k !== j) {
      // The route to j may have split or promoted a vertex between j and k: then the run is walked from j to k, and only
      // where that walk is impossible is j → k routed as any segment (C-0202 (2)).
      const along = routeBetween(p, j, k, n) ?? walkRun(ctx, ob.piece, j, k);
      if (along !== null) share(ctx, along);
      else {
        const r2 = route(ctx, j, k, pass, withAll(exclude, a, b), depth + 1);
        if (!r2.ok || cutInside()) return r2;
      }
    }
    return route(ctx, k, b, pass, withAll(exclude, a, j), depth + 1);
  }
  // Step 4.
  const s4 = resolveCrossings(ctx, a, b);
  if (!s4.ok) return passOn(s4);
  const fc = s4.value;
  if (fc !== null) {
    if (pass > ctx.maxPass) ctx.maxPass = pass;
    if (fc.kind === 'wedge') {
      const k = fc.corner;
      const w = wedgeOutcome(ctx, cornerMove(ctx, a, b, k), pointOf(p, k));
      if (!w.ok) return passOn(w);
      // The third, fourth and fifth passes (C-0217; round S14): a corner beyond the fidelity bound of the chain's input
      // segment is not taken.
      const st = ctx.strip ?? ctx.fifth ?? null;
      if (w.value && (st === null || st.a === null || st.b === null || inInputBound(st.a, st.b, X[k], Y[k]))) {
        if (L[k] > n) promote(tx, k, n, ctx.warnings, ctx.undo);
        tag(ctx, k, 'corner');
        return via(k, pass);
      }
      // Beyond 2 · √2 · attractCm a mandatory chain is not wedge-routed: its crossings are placed in turn, the first here
      // (C-0202 (3)).
    }
    const c = fc.kind === 'wedge' ? fc.first : fc.crossing;
    if (ctx.endpointCrossings === true) {
      // The endpoint route (C-0202 (1)): the crossing lands on the placement's endpoint fallback, never a split.
      const e = fallbackEnd(ctx, c.piece, c.x, c.y, onPath);
      if (e < 0) return err('E_INVARIANT', `a crossing at (${c.x.toFixed(1)}, ${c.y.toFixed(1)}) has both sub-edge ends on the chain's path`);
      const v = applyLanding(ctx, { kind: 'vertex', vertex: e, onto: 'fallback', warnings: [{ code: 'W_PLACED', count: 1, at: pointOf(p, e) }] });
      tag(ctx, v, 'fallback');
      return via(v, pass + 1);
    }
    const l = planLanding(tx, c.piece, c.x, c.y, { c: pointOf(p, a), d: pointOf(p, b) });
    if (!l.ok) return passOn(l);
    let landing = l.value;
    if (ctx.acrossSlivers === true && acrossApplies(landing)) {
      // The route across a sliver (C-0209): a crossing the placement can only send to its endpoint fallback, on the near
      // side of a sliver, is placed across it; the far side's crossing is placed in its turn, at least minEdge away.
      const partner = sliverPartner(ctx, a, b, c);
      if (!partner.ok) return passOn(partner);
      if (partner.value !== null) {
        const across = placeAcross(ctx, a, b, c, partner.value);
        if (!across.ok) return passOn(across);
        if (across.value !== null) landing = across.value;
      }
    }
    // The fifth pass (round S14, LINE 4 P) reads every crossing's landing beyond the bound of the input segment — a
    // placed one, an edge's end within attractCm — as the third reads a fallback beyond it.
    if ((ctx.strip ?? ctx.fifth ?? null) !== null && (acrossApplies(landing) || ctx.fifth != null)) {
      // The third and fourth passes (C-0217): a fallback beyond the fidelity bound of the chain's input — the step across
      // the strip, else the nearest in-bound point of the run.
      const inBound = stripLanding(ctx, a, b, c, landing, onPath);
      if (!inBound.ok) return passOn(inBound);
      landing = inBound.value;
    }
    if (landing.kind === 'vertex' && onPath(landing.vertex)) {
      // The placement's fallback (or an end within attractCm) would send the segment back onto its own path: the other
      // end of the sub-edge the crossing falls on takes it (C-0177 (7)).
      const alt = otherEnd(ctx, c.piece, c.x, c.y, landing.vertex);
      if (alt >= 0 && !onPath(alt)) landing = { kind: 'vertex', vertex: alt, onto: 'fallback', warnings: [{ code: 'W_PLACED', count: 1, at: pointOf(p, alt) }] };
    }
    const v = applyLanding(ctx, landing);
    tag(ctx, v, landing.kind === 'split' ? 'placed' : landing.onto === 'fallback' ? 'fallback' : 'endpoint');
    return via(v, pass + 1);
  }
  // Nothing left between a and b: one new edge — unless an edge of level ≤ n already runs from a (or b) along it, ending
  // at a vertex on it that the path's exclusion hid from step 3 (a wedge route back over the segment's own start, C-0210):
  // step 3 routes the segment through that vertex, sharing the edge.
  const along = alongEdge(ctx, a, b);
  if (along >= 0) {
    if (L[along] > n) promote(tx, along, n, ctx.warnings, ctx.undo);
    warn(tx, ctx.warnings, 'W_ATTRACTED', pointOf(p, along));
    tag(ctx, along, 'contact');
    return via(along, pass);
  }
  const ce = checkEdge(ctx, a, b);
  if (!ce.ok) return passOn(ce);
  writeEdge(ctx, a, b, ce.acute);
  return ok(null);
}

/**
 * A stretch's leave point, landed after its join point j was written on the same route piece: the piece now ends at j
 * on one side, so the leave point lands on the sub-piece of the run that holds it (the endpoint rule then reads j too).
 */
function planLandingAfter(ctx: ChainCtx, piece: { readonly a: VertexId; readonly b: VertexId; readonly runA: VertexId; readonly runB: VertexId; readonly edge: HalfEdgeId }, j: VertexId, x: number, y: number): KernelResult<VertexId> {
  const p = ctx.p;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  // Which side of j along the piece holds (x, y)? Projections along a → b.
  const ux = X[piece.b] - X[piece.a];
  const uy = Y[piece.b] - Y[piece.a];
  const tj = (X[j] - X[piece.a]) * ux + (Y[j] - Y[piece.a]) * uy;
  const tq = (x - X[piece.a]) * ux + (y - Y[piece.a]) * uy;
  let lo = piece.a;
  let hi = piece.b;
  if (j !== piece.a && j !== piece.b) {
    if (tq <= tj) hi = j;
    else lo = j;
  }
  const path = routeBetween(p, lo, hi, ctx.n);
  check(path !== null, 'a piece split at its join point still joins its ends');
  const sub = { a: lo, b: hi, edge: path[0], runA: piece.runA, runB: piece.runB };
  const l = planLanding(ctx.tx, sub, x, y);
  if (!l.ok) return passOn(l);
  return ok(applyLanding(ctx, l.value));
}

/** How far off its run's own-level route a vertex the stretch walk steps onto may stand: J-K32's ≈ 1.49 cm, rounded up. */
const WALK_OFF_CM = 2;
const WALK_BAND_CM = WALK_OFF_CM;

/**
 * The stretch walk (C-0202 (2)) along a stretch's run from its join point j to its leave point k, for when the route to j has split or
 * promoted a vertex between them, so that no one route piece joins them: the physical half-edges of the run's level from
 * j, each step to the neighbour that lies on towards k along the run's own-level route (of several, the one nearest that
 * line; it must stand within 2 cm of it), until k. Null when the walk cannot reach k. Nothing written.
 */
export function walkRun(ctx: ChainCtx, piece: { readonly runA: VertexId; readonly runB: VertexId; readonly edge: HalfEdgeId }, j: VertexId, k: VertexId): HalfEdgeId[] | null {
  const p = ctx.p;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  const m = p.halfEdges.level[piece.edge >> 1];
  const ax = X[piece.runA];
  const ay = Y[piece.runA];
  const bx = X[piece.runB];
  const by = Y[piece.runB];
  const ux = bx - ax;
  const uy = by - ay;
  const band2 = WALK_BAND_CM * WALK_BAND_CM * (ux * ux + uy * uy);
  const tOf = (v: VertexId): number => (X[v] - ax) * ux + (Y[v] - ay) * uy;
  const tk = tOf(k);
  const dir = tk > tOf(j) ? 1 : -1;
  const path: HalfEdgeId[] = [];
  let u = j;
  for (let guard = 0; u !== k; guard++) {
    if (guard > p.slots.pair.top) return null;
    const tu = tOf(u);
    let step = -1;
    let stepOff = 0;
    for (const h of outgoing(p, u)) {
      if (edgeLevel(p, h) !== m) continue;
      const w = O[h ^ 1];
      const tw = tOf(w);
      if (dir * (tw - tu) <= 0 || dir * (tw - tk) > 0) continue;
      const o = orient2d(ax, ay, bx, by, X[w], Y[w]);
      if (o * o > band2) continue;
      if (step < 0 || o * o < stepOff) {
        step = h;
        stepOff = o * o;
      }
    }
    if (step < 0) return null;
    path.push(step);
    u = O[step ^ 1];
  }
  return path.length > 0 ? path : null;
}

/**
 * The endpoint route's landing (C-0202 (1)) for a crossing at the exact position (x, y) on the route piece: the nearer
 * end of the physical sub-edge holding it (`subEdgeHolding`; ties y then x — the placement rule's fallback, §3.6), or its
 * other end when that one is already on the chain's path (C-0177 (7)); −1 when both are.
 */
function fallbackEnd(ctx: ChainCtx, piece: { readonly a: VertexId; readonly b: VertexId }, x: number, y: number, onPath: (v: VertexId) => boolean): VertexId {
  const sub = subEdgeHolding(ctx, piece, x, y);
  check(sub !== null, 'a piece joins its two ends');
  const near = nearerVertex(ctx.p, sub[0], sub[1], x, y);
  const far = near === sub[0] ? sub[1] : sub[0];
  if (!onPath(near)) return near;
  return onPath(far) ? -1 : far;
}

/**
 * A vertex strictly inside the segment a → b that an edge of level ≤ n joins to a or to b along the segment itself (the
 * edge and the segment collinear, the same way), or −1. On a valid arena only a vertex the router excluded from step 3 —
 * one already on the chain's path — can stand there (C-0210); the segment is routed through it, never written over the
 * edge (an overlap §3.10 forbids).
 */
function alongEdge(ctx: ChainCtx, a: VertexId, b: VertexId): VertexId {
  const { p, n } = ctx;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  for (const [s, o] of [[a, b], [b, a]] as const) {
    const ox = X[o] - X[s];
    const oy = Y[o] - Y[s];
    const l2 = ox * ox + oy * oy;
    for (const h of outgoing(p, s)) {
      if (edgeLevel(p, h) > n) continue;
      const t = O[h ^ 1];
      const tx = X[t] - X[s];
      const ty = Y[t] - Y[s];
      const dot = tx * ox + ty * oy;
      if (orient2d(X[s], Y[s], X[o], Y[o], X[t], Y[t]) === 0 && dot > 0 && dot < l2) return t;
    }
  }
  return -1;
}

/** 2 · √2 · `attractCm`, the reach of the third pass's in-bound placements (the fidelity bound). */
const BOUND = Math.sqrt(FIDELITY_SQ);

/**
 * The third and fourth passes (C-0217; `ctx.strip`) for a crossing c of the segment a → b whose placement fell back on a vertex beyond
 * the bound of the chain's input segment: placed across the thin strip it crosses — the far side's sub-edge (a sliver's
 * partner, C-0209, or `stripPartner`'s) left out of (iii), first within `attractCm`, then within the bound — or, with
 * no strip, at the nearest point of the run within the bound that qualifies (`placeOnRun`, W_PLACED); the landing as
 * given when nothing qualifies. Nothing written; refuses only E_WORK_LIMIT.
 */
function stripLanding(ctx: ChainCtx, a: VertexId, b: VertexId, c: ExactCrossing, l: Landing, onPath: (v: VertexId) => boolean): KernelResult<Landing> {
  const st = ctx.strip ?? ctx.fifth ?? null;
  // A placed crossing (a split) is read in the fifth pass only (round S14, LINE 4 P).
  if (st === null || st.a === null || st.b === null || (l.kind !== 'vertex' && ctx.fifth == null)) return ok(l);
  // (In the fifth pass every landing beyond the bound is read so: a fallback, an edge's end within attractCm, a split.)
  const { a: ia, b: ib } = st;
  const P = ctx.p.vertices;
  const lp = landingPoint(ctx.p, l);
  if (inInputBound(ia, ib, lp.x, lp.y)) return ok(l);
  const lv = l.kind === 'vertex' ? l.vertex : -1;
  const admit = (qx: number, qy: number): boolean => inInputBound(ia, ib, qx, qy);
  let partner: readonly [VertexId, VertexId] | null = null;
  const sp = sliverPartner(ctx, a, b, c);
  if (!sp.ok) return passOn(sp);
  if (sp.value !== null) partner = subEdgeOf(ctx, sp.value);
  if (partner === null) {
    const tp = stripPartner(ctx, a, b, c);
    if (!tp.ok) return passOn(tp);
    partner = tp.value;
  }
  if (partner !== null) {
    for (const reach of [ATTRACT, BOUND]) {
      const r = placeOnRun(ctx, c.piece.edge, c, { a, b, partner, reach, passOver: true, admit });
      if (!r.ok) return passOn(r);
      if (r.value !== null) return ok(r.value);
    }
  }
  const r = placeOnRun(ctx, c.piece.edge, c, { a, b, partner: null, reach: BOUND, passOver: true, admit });
  if (!r.ok) return passOn(r);
  if (r.value !== null) return ok(r.value);
  // Nothing on the run: the nearest existing vertex within the bound of the crossing and of the input segment, other
  // than the segment's own ends (the endpoint fallback's own kind of landing, on the nearest vertex).
  const w = nearestVertexWithin(ctx, c, (u) => u === lv || onPath(u) || !inInputBound(ia, ib, P.x[u], P.y[u]));
  if (!w.ok) return passOn(w);
  const v = w.value;
  if (v < 0 || onPath(v) || !inInputBound(ia, ib, P.x[v], P.y[v])) return ok(l);
  return ok({ kind: 'vertex', vertex: v, onto: 'fallback', warnings: [{ code: 'W_PLACED', count: 1, at: pointOf(ctx.p, v) }] });
}

/**
 * The exit of a vertex inside an acute corner with its twin beside it (`exitTowards`); in the fifth pass (round S14,
 * LINE 4 W) only an exit within the bound of the input segment, the nearest the target among them (ties y then x), or
 * −1.
 */
function fifthExit(ctx: ChainCtx, v: VertexId, x: number, y: number): VertexId {
  const z = exitTowards(ctx, v, x, y);
  if (z < 0 || !beyondFifth(ctx, ctx.p.vertices.x[z], ctx.p.vertices.y[z])) return z;
  const { p, n } = ctx;
  let best = -1;
  for (const h of outgoing(p, v)) {
    if (edgeLevel(p, h) > n) continue;
    const { w } = pieceFrom(p, h, n);
    if (beyondFifth(ctx, p.vertices.x[w], p.vertices.y[w])) continue;
    best = best < 0 ? w : nearerVertex(p, best, w, x, y);
  }
  return best;
}

/** A set with more members. */
function withAll(s: ReadonlySet<VertexId>, ...vs: VertexId[]): Set<VertexId> {
  const out = new Set(s);
  for (const v of vs) out.add(v);
  return out;
}

/**
 * The vertex beside `v` along the route piece on the side of the exact position (x, y): the other end of the sub-edge
 * the position falls on when v is one of its ends; −1 when v is not on the piece. It steps from v by comparing the two
 * projections, not by `subEdgeHolding`'s walk: a position projecting exactly onto v takes the vertex before v, where the
 * walk would take the sub-edge after it.
 */
export function otherEnd(ctx: ChainCtx, piece: { readonly a: VertexId; readonly b: VertexId }, x: number, y: number, v: VertexId): VertexId {
  const p = ctx.p;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  const path = routeBetween(p, piece.a, piece.b, ctx.n);
  if (path === null) return -1;
  const vs = path.map((h) => O[h]);
  vs.push(O[path[path.length - 1] ^ 1]);
  const i = vs.indexOf(v);
  if (i < 0) return -1;
  const ux = X[piece.b] - X[piece.a];
  const uy = Y[piece.b] - Y[piece.a];
  const tq = (x - X[piece.a]) * ux + (y - Y[piece.a]) * uy;
  const tv = (X[v] - X[piece.a]) * ux + (Y[v] - Y[piece.a]) * uy;
  const j = tq > tv ? i + 1 : i - 1;
  return j >= 0 && j < vs.length ? vs[j] : -1;
}

// ---- the port route (round S18, LINE 1) ---------------------------------------------------------------------------------

/**
 * A port of an input segment's band — a GATE in the round's notes and tests (this package names no town thing) —: a point
 * within the fidelity bound where a route may meet what stands there, or end. Kinds: a vertex of level ≤ n, or a finer
 * one on a route of level ≤ n (`vertex` ≥ 0); a seat — a lattice point of a run of level ≤ n that keeps the placement
 * rule, `host` the physical sub-edge s – t it splits; a free landing of an end (neither). `needs`: the edges of the band
 * (their places in its list) nearer than `minEdge` to a seat, which §3.10's one-ring exempts only at a route neighbour:
 * the seat is entered or left through a port on each.
 */
export interface Port {
  readonly x: number;
  readonly y: number;
  readonly vertex: VertexId;
  readonly host: readonly [VertexId, VertexId] | null;
  /** The host's place in the band's edges, −1 for a vertex or a free landing. */
  readonly on: number;
  readonly needs: readonly number[];
  /** The distance to the input segment, cm (the order of the search). */
  readonly off: number;
}

/** The band of one input segment: its ports, and the search for the next path between its ends. */
export interface PortSearch {
  /** The next path, its ports from the start to the end; null when none is left, or a cap or the work limit is reached. */
  readonly next: () => readonly Port[] | null;
  /** The place in the last path of the middle point's landing (a pair of segments, `PortEnds.mid`), else −1. */
  readonly midAt: () => number;
  /** The fans of the band (`PortEnds.fan`), along the segment and each one's nearest the input first, at most FANS; none for a pair. */
  readonly fans: () => readonly (readonly Port[])[];
  /** Gives up a port (never used again), or a host (never split again) — the one a refused path is charged to. */
  readonly giveUp: (g: Port, host: boolean) => void;
}

/** What the port route reads: the input segment, its two ends — a vertex already joined, or −1 and the end's free landings —, and the chain's own path, never shared, split or met again. */
export interface PortEnds {
  readonly pa: LatticePoint;
  readonly pb: LatticePoint;
  readonly a: VertexId;
  readonly b: VertexId;
  readonly aFree: readonly LatticePoint[];
  readonly bFree: readonly LatticePoint[];
  /** THE PAIR (round S24): the input point between two segments pa → mid → pb routed together, and the points its free landings are chosen from, nearest first. */
  readonly mid?: { readonly at: LatticePoint; readonly free: readonly LatticePoint[] };
  /** THE FAN (round S24, `PortSearch.fans`): three seats, their hosts split nowhere else. */
  readonly fan?: readonly Port[];
  readonly ownPairs: ReadonlySet<number>;
  readonly ownVertices: ReadonlySet<VertexId>;
}

/** The most arcs one segment's port route tests (each charged to `insert.attractQueries`): past it the reading keeps nothing. */
export const PORT_ARCS = 262_144;
/** The most arcs the searches of the fifth pass's third attempt test together (round S24); the tests lower it, no index exports this. */
let pairArcs = PORT_ARCS;
export function setPairArcs(most: number): void {
  pairArcs = most;
}
/** Has the third attempt tested its arcs? No search of it goes on, and the attempt ends. */
export function portsSpent(ctx: ChainCtx): boolean {
  return ctx.fifth?.pairs === true && (ctx.fifth.arcs ?? 0) >= pairArcs;
}
/** The most ports a band holds: a band with more keeps nothing. */
const PORT_MAX = 2_048;
/** How far apart the ports of one kind stand, by how far off they are (cm): PORT_APART near the input, wider away from it. */
const PORT_APART = 1;
const PORT_WIDEN = 0.5;

/** Does a port already taken stand nearer to q, itself `off` cm off the input, than the ports' spacing there? */
export function crowded(taken: readonly { readonly x: number; readonly y: number }[], q: { readonly x: number; readonly y: number }, off: number): boolean {
  const apart = PORT_APART + off * PORT_WIDEN;
  return taken.some((w) => (w.x - q.x) * (w.x - q.x) + (w.y - q.y) * (w.y - q.y) < apart * apart);
}
/** The most fans of one segment the port route tries (round S24). */
const FANS = 8;
/** The rings round an end's input point its landing is looked for in, in turn: the point itself, √2 · `attractCm`, the bound (squared). */
const PORT_RINGS: readonly number[] = [0, 2 * LATTICE.attractCm * LATTICE.attractCm, FIDELITY_SQ];

/**
 * The band of the input segment pa → pb read off the arena as it stands (round S18, LINE 1; C-0217's in-bound landings
 * taken together): its ports and the arcs between them, for insertChain's port route.
 *
 * Ports (`Port`): every vertex within the bound a chain of level n may route through; every seat within it — (i) within
 * the hot pixel of the run's own-level route, (ii) at least `minEdge` from the sub-edge's ends, on no sub-edge a split
 * leaves in breach of clearance (`splitEndsBreachClearance`), (iii) at least `minEdge` from every other vertex, and from
 * every edge outside its one-ring but at most two, its `needs`; the ends' free landings (the caller's lists). An arc
 * joins two ports along a level-≤ n sub-edge both stand on, or by a new edge that keeps §3.10 and §3.3's kept content
 * read on the arena before the route (`openArc`). `next` searches breadth-first by edge count from the start's ports to
 * the end's, the ports in the order of their distance from the input segment, then y, then x; an end step 2 puts onto a
 * standing vertex (`seatOf`) is looked for on that vertex alone, any other's landings ring by
 * ring (PORT_RINGS), the start's ring outermost, the end's nearest its input point taken first, each pair of rings given
 * its share of PORT_ARCS beside what the pairs before it left. A path is a proposal: what
 * the arcs cannot see — a split that ends an exemption, two seats of one path beside one another — the caller judges on
 * the written route, and gives up the port behind it (`giveUp`). Refuses only E_WORK_LIMIT; null when the band holds
 * more ports than PORT_MAX, or the third attempt has tested its arcs (`portsSpent`). Nothing written.
 *
 * A PAIR (`ends.mid`, round S24): the bands of pa → mid and mid → pb together. A path stays in the first band until it
 * lands the middle point and in the second from there; that landing is the vertex step 2 puts the point on (`seatOf`),
 * else any port near enough — a seat, or a free point at least `minEdge` from every vertex and from every edge but at most
 * two, its `needs` as a seat's. The three landings widen their rings together.
 */
export function portSearch(ctx: ChainCtx, ends: PortEnds): KernelResult<PortSearch | null> {
  const { tx, p, n } = ctx;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const L = p.vertices.level;
  const O = p.halfEdges.origin;
  const { pa, pb } = ends;
  if (portsSpent(ctx)) return ok(null);
  if (!charge(tx, INSERT_ATTRACT_QUERIES, 1)) return workLimitHit(INSERT_ATTRACT_QUERIES);
  // Everything within `attractCm` of the band: what a port or an arc inside it is judged against.
  const pm = ends.mid?.at ?? null;
  // The box of the input points.
  const [bx0, bx1] = [Math.min(pa.x, pb.x, pm?.x ?? pa.x), Math.max(pa.x, pb.x, pm?.x ?? pa.x)];
  const [by0, by1] = [Math.min(pa.y, pb.y, pm?.y ?? pa.y), Math.max(pa.y, pb.y, pm?.y ?? pa.y)];
  const near = query(p, tx.key, 4, segmentBox(bx0, by0, bx1, by1, Math.ceil(BOUND) + ATTRACT), { vertices: true, edges: true });
  /** Which of the segments' bands hold the point: bit 0 the first's, bit 1 the second's (a single segment is both). */
  const bandsOf = (x: number, y: number): number => (pm === null ? (inInputBound(pa, pb, x, y) ? 3 : 0) : (inInputBound(pa, pm, x, y) ? 1 : 0) | (inInputBound(pm, pb, x, y) ? 2 : 0));
  const offInput = (x: number, y: number): number => (pm === null ? segmentDistance(x, y, pa.x, pa.y, pb.x, pb.y) : Math.min(segmentDistance(x, y, pa.x, pa.y, pm.x, pm.y), segmentDistance(x, y, pm.x, pm.y, pb.x, pb.y)));
  const inputMeets = (s: VertexId, t: VertexId): boolean => (pm === null ? segmentsMeet(pa.x, pa.y, pb.x, pb.y, X[s], Y[s], X[t], Y[t])
    : segmentsMeet(pa.x, pa.y, pm.x, pm.y, X[s], Y[s], X[t], Y[t]) || segmentsMeet(pm.x, pm.y, pb.x, pb.y, X[s], Y[s], X[t], Y[t]));
  const verts = near.vertices;
  const usable = new Set<VertexId>(verts.filter((v) => L[v] <= n || onRouteOfLevel(p, v, n)));
  const edges = near.edges.map((h) => {
    const s = O[h];
    const t = O[h ^ 1];
    return { h, s, t, level: edgeLevel(p, h), own: ends.ownPairs.has(h >> 1), x0: Math.min(X[s], X[t]), x1: Math.max(X[s], X[t]), y0: Math.min(Y[s], Y[t]), y1: Math.max(Y[s], Y[t]) };
  });
  const nbs = new Map<VertexId, Set<VertexId>>();
  const nb = (v: VertexId): Set<VertexId> => {
    let set = nbs.get(v);
    if (set === undefined) {
      set = neighbours(p, v);
      nbs.set(v, set);
    }
    return set;
  };
  const ports: Port[] = [];
  const add = (g: Omit<Port, 'off'>): void => {
    ports.push({ ...g, off: offInput(g.x, g.y) });
  };
  for (const v of verts) {
    if (v !== ends.a && v !== ends.b && (!usable.has(v) || ends.ownVertices.has(v) || bandsOf(X[v], Y[v]) === 0)) continue;
    add({ x: X[v], y: Y[v], vertex: v, host: null, on: -1, needs: [] });
  }
  // Every seat of a host the input segment crosses, before the thinning (`fans` reads them; the third attempt alone).
  const all = new Map<number, Omit<Port, 'off'>[]>();
  for (let e = 0; e < edges.length; e++) {
    const { h, s, t, level, own } = edges[e];
    const forced = ends.fan?.find((g) => g.host !== null && ((g.host[0] === s && g.host[1] === t) || (g.host[0] === t && g.host[1] === s)));
    if (forced !== undefined) {
      add({ x: forced.x, y: forced.y, vertex: -1, host: [s, t], on: e, needs: [] });
      continue;
    }
    if (level > n || own || splitEndsBreachClearance(p, s, t)) continue;
    // The run's own-level route A – B, and the hot-pixel band's lattice points between s and t, along its major axis.
    const run = routeRun(p, h).halfEdges;
    const ax = X[O[run[0]]];
    const ay = Y[O[run[0]]];
    const ux = X[O[run[run.length - 1] ^ 1]] - ax;
    const uy = Y[O[run[run.length - 1] ^ 1]] - ay;
    const len2 = ux * ux + uy * uy;
    const ts = (X[s] - ax) * ux + (Y[s] - ay) * uy;
    const tt = (X[t] - ax) * ux + (Y[t] - ay) * uy;
    const shallow = Math.abs(ux) >= Math.abs(uy);
    const slope = ratio(shallow ? uy : ux, shallow ? ux : uy, 'length');
    const half = ratio(HOT_PIXEL_CM * Math.sqrt(len2), Math.abs(shallow ? ux : uy), 'length');
    check(slope.ok && half.ok, 'an edge spans at least minEdge');
    const r = Math.ceil(BOUND);
    const lo = shallow ? Math.max(edges[e].x0, bx0 - r) : Math.max(edges[e].y0, by0 - r);
    const hi = shallow ? Math.min(edges[e].x1, bx1 + r) : Math.min(edges[e].y1, by1 + r);
    const seats: Omit<Port, 'off'>[] = [];
    for (let i = Math.ceil(lo); i <= Math.floor(hi); i++) {
      const mid = (shallow ? ay : ax) + (i - (shallow ? ax : ay)) * slope.value;
      for (let j = Math.ceil(mid - half.value); j <= Math.floor(mid + half.value); j++) {
        const qx = (shallow ? i : j) + 0;
        const qy = (shallow ? j : i) + 0;
        if (bandsOf(qx, qy) === 0) continue;
        const tq = (qx - ax) * ux + (qy - ay) * uy;
        if (tq <= Math.min(ts, tt) || tq >= Math.max(ts, tt)) continue;
        const o = orient2d(ax, ay, ax + ux, ay + uy, qx, qy);
        if (o * o > HOT_PIXEL_SQ * len2) continue; // (i)
        if (belowMinEdge(qx, qy, X[s], Y[s]) || belowMinEdge(qx, qy, X[t], Y[t])) continue; // (ii)
        if (!charge(tx, INSERT_PLACEMENT_CANDIDATES, 1)) return workLimitHit(INSERT_PLACEMENT_CANDIDATES);
        // (iii): every other vertex, and every edge outside its one-ring but its needs — an edge at the host's own end
        // among them where the input segment crosses it too, as the route then splits it.
        if (verts.some((v) => v !== s && v !== t && belowMinEdge(qx, qy, X[v], Y[v]))) continue;
        const needs: number[] = [];
        let open = true;
        for (let k = 0; k < edges.length && open; k++) {
          const f = edges[k];
          if (k === e || f.x0 > qx + MIN_EDGE || f.x1 < qx - MIN_EDGE || f.y0 > qy + MIN_EDGE || f.y1 < qy - MIN_EDGE) continue;
          if (!segmentCloserThan(qx, qy, X[f.s], Y[f.s], X[f.t], Y[f.t], MIN_EDGE)) continue;
          if (f.s === s || f.s === t || f.t === s || f.t === t) {
            if (f.level <= n && inputMeets(f.s, f.t)) needs.push(k);
          } else if (f.level > n) open = false;
          else needs.push(k);
          if (needs.length > 2) open = false;
        }
        if (!open) continue;
        seats.push({ x: qx, y: qy, vertex: -1, host: [s, t], on: e, needs });
      }
    }
    if (ctx.fifth?.pairs === true && pm === null && inputMeets(s, t)) all.set(e, seats);
    // Of the seats with the same needs, the nearest the input segment first and the rest thinned out away from it.
    const offOf = (q: { readonly x: number; readonly y: number }): number => offInput(q.x, q.y);
    const order = seats.map((g) => ({ g, off: offOf(g) })).sort((u, w) => u.off - w.off || u.g.y - w.g.y || u.g.x - w.g.x);
    const taken = new Map<string, Omit<Port, 'off'>[]>();
    for (const { g, off } of order) {
      const key = g.needs.join(',');
      const like = taken.get(key) ?? [];
      if (crowded(like, g, off)) continue;
      like.push(g);
      taken.set(key, like);
      add(g);
    }
  }
  if (ends.a < 0) for (const q of ends.aFree) add({ x: q.x, y: q.y, vertex: -1, host: null, on: -1, needs: [] });
  if (ends.b < 0) for (const q of ends.bFree) if (ends.a >= 0 || !ends.aFree.some((w) => w.x === q.x && w.y === q.y)) add({ x: q.x, y: q.y, vertex: -1, host: null, on: -1, needs: [] });
  // The middle point's free landings: minEdge from every vertex, and from every edge but at most two, its `needs` — the way
  // into it or on from it goes through an end of each.
  const landings = new Map<string, LatticePoint[]>();
  for (const q of ends.mid === undefined ? [] : ends.mid.free) {
    if (!charge(tx, INSERT_PLACEMENT_CANDIDATES, 1)) return workLimitHit(INSERT_PLACEMENT_CANDIDATES);
    if (verts.some((v) => belowMinEdge(q.x, q.y, X[v], Y[v]))) continue;
    const needs: number[] = [];
    for (let k = 0; k < edges.length && needs.length < 3; k++) if (segmentCloserThan(q.x, q.y, X[edges[k].s], Y[edges[k].s], X[edges[k].t], Y[edges[k].t], MIN_EDGE)) needs.push(k);
    if (needs.length > 2 || needs.some((k) => edges[k].level > n)) continue;
    // Thinned out away from the input point, as the seats are.
    const key = needs.join(',');
    const like = landings.get(key) ?? [];
    const { x: mx, y: my } = pm as LatticePoint;
    if (crowded(like, q, Math.sqrt((q.x - mx) * (q.x - mx) + (q.y - my) * (q.y - my)))) continue;
    like.push(q);
    landings.set(key, like);
    if (!ports.some((g) => g.host === null && g.x === q.x && g.y === q.y)) add({ x: q.x, y: q.y, vertex: -1, host: null, on: -1, needs });
  }
  if (ports.length > PORT_MAX) return ok(null);
  // Two seats at one lattice point keep the order of their hosts, the query's: by the hosts' end coordinates (index/query.ts).
  ports.sort((u, w) => u.off - w.off || u.y - w.y || u.x - w.x);
  const bands = ports.map((g) => bandsOf(g.x, g.y) | (g.vertex >= 0 && g.vertex === ends.a ? 1 : 0) | (g.vertex >= 0 && g.vertex === ends.b ? 2 : 0));

  const onEdge = (g: Port, k: number): boolean => g.on === k || (g.vertex >= 0 && (edges[k].s === g.vertex || edges[k].t === g.vertex));
  /** The arc along an existing level-≤ n sub-edge both ports stand on, never the chain's own (null: they stand on no common edge). */
  const along = (u: Port, w: Port): boolean | null => {
    for (let k = 0; k < edges.length; k++) {
      if (!onEdge(u, k) || !onEdge(w, k)) continue;
      return edges[k].level <= n && !edges[k].own && !belowMinEdge(u.x, u.y, w.x, w.y);
    }
    return null;
  };
  const optional = 'refuse' in classOutcome(ctx.cls, 'acuteCorner');
  const acute = (ux: number, uy: number, vx: number, vy: number): boolean => {
    const dot = ux * vx + uy * vy;
    return dot > 0 && Math.abs(ux * vy - uy * vx) * COS_MIN_ANGLE < SIN_MIN_ANGLE * dot;
  };
  let over = false;
  /**
   * A new edge u → w on the arena before the route: at least `minEdge` long; crossing and overlapping no edge; every vertex
   * outside the one-ring of its ends at least `minEdge` from it; no finer edge or vertex off the coarser routes within
   * `attractCm`; no finer record round it, and an L0 record round it above L0; for an optional chain no corner below
   * `minFaceAngle` with an edge it meets.
   */
  const openArc = (u: Port, w: Port): boolean => {
    if (belowMinEdge(u.x, u.y, w.x, w.y)) return false;
    const x0 = Math.min(u.x, w.x) - ATTRACT;
    const x1 = Math.max(u.x, w.x) + ATTRACT;
    const y0 = Math.min(u.y, w.y) - ATTRACT;
    const y1 = Math.max(u.y, w.y) + ATTRACT;
    for (let k = 0; k < edges.length; k++) {
      const f = edges[k];
      if (f.x0 > x1 || f.x1 < x0 || f.y0 > y1 || f.y1 < y0) continue;
      const atU = onEdge(u, k);
      if (atU || onEdge(w, k)) {
        const g = atU ? u : w;
        const far = atU ? w : u;
        for (const v of g.vertex < 0 ? [f.s, f.t] : [f.s === g.vertex ? f.t : f.s]) {
          const ex = X[v] - g.x;
          const ey = Y[v] - g.y;
          const dx = far.x - g.x;
          const dy = far.y - g.y;
          if (ex * dx + ey * dy > 0 && ex * dy - ey * dx === 0) return false;
          if (optional && acute(ex, ey, dx, dy)) return false;
        }
        continue;
      }
      if (segmentsMeet(u.x, u.y, w.x, w.y, X[f.s], Y[f.s], X[f.t], Y[f.t])) return false;
      if (f.level > n && (withinSegment(X[f.s], Y[f.s], u.x, u.y, w.x, w.y, ATTRACT) || withinSegment(X[f.t], Y[f.t], u.x, u.y, w.x, w.y, ATTRACT)
        || withinSegment(u.x, u.y, X[f.s], Y[f.s], X[f.t], Y[f.t], ATTRACT) || withinSegment(w.x, w.y, X[f.s], Y[f.s], X[f.t], Y[f.t], ATTRACT))) return false;
    }
    const inRing = (g: Port, v: VertexId): boolean => (g.vertex >= 0 ? g.vertex === v || nb(g.vertex).has(v) : g.host !== null && (g.host[0] === v || g.host[1] === v));
    for (const v of verts) {
      if (X[v] < x0 || X[v] > x1 || Y[v] < y0 || Y[v] > y1 || v === u.vertex || v === w.vertex) continue;
      if (!usable.has(v)) {
        if (withinSegment(X[v], Y[v], u.x, u.y, w.x, w.y, ATTRACT)) return false;
      } else if (!inRing(u, v) && !inRing(w, v) && segmentCloserThan(X[v], Y[v], u.x, u.y, w.x, w.y, MIN_EDGE)) return false;
    }
    if (n < 4) {
      const held = recordHolding(ctx, n + 1, u.x + w.x, u.y + w.y);
      if (held === OVER_LIMIT) over = true;
      if (held >= 0) return false;
    }
    if (n > 0) {
      const held = recordHolding(ctx, 0, u.x + w.x, u.y + w.y);
      if (held === OVER_LIMIT) over = true;
      if (held < 0) return false;
    }
    return true;
  };
  // Each pair of ports is tested once: 0 untested, 1 joined, 2 not.
  const N = ports.length;
  const tested = new Uint8Array(N * N);
  let arcs = 0;
  // The pairs of rings searched so far, this one among them, of how many: together they may test that share of the arcs.
  let ring = 1;
  let rings = 1;
  /** One arc more: charged, and counted against the third attempt's arcs; false, and the search over, where either is spent. */
  const spend = (): boolean => {
    if (portsSpent(ctx) || !charge(tx, INSERT_ATTRACT_QUERIES, 1)) {
      over = true;
      return false;
    }
    if (ctx.fifth?.pairs === true) ctx.fifth.arcs = (ctx.fifth.arcs ?? 0) + 1;
    return true;
  };
  const joined = (i: number, j: number): boolean => {
    const at = i < j ? i * N + j : j * N + i;
    if (tested[at] === 0) {
      if (arcs * rings >= PORT_ARCS * ring) return false;
      arcs += 1;
      if (!spend()) return false;
      tested[at] = (along(ports[i], ports[j]) ?? openArc(ports[i], ports[j])) ? 1 : 2;
    }
    return tested[at] === 1;
  };
  const lost = new Uint8Array(N);
  const giveUp = (g: Port, host: boolean): void => {
    for (let i = 0; i < N; i++) if (ports[i] === g || (host && g.on >= 0 && ports[i].on === g.on)) lost[i] = 1;
  };
  const d2 = (g: Port, q: LatticePoint): number => (g.x - q.x) * (g.x - q.x) + (g.y - q.y) * (g.y - q.y);
  /**
   * §3.6 step 2 for an end not joined yet (round S22, LINE 5): the port of the standing vertex nearest its input point
   * within `attractCm` (inclusive; ties the lower y, then x), one of level ≤ n before a finer one on a route of level ≤ n
   * (candidate (b)). The end is looked for on it and nowhere else, given up or not: a vertex given up opens no ring again.
   * The vertex the other end is joined at is never it (the next nearest is). Null: no such vertex, the end keeps its rings.
   */
  const seatOf = (q: LatticePoint): Port | null => {
    const near = ports.filter((g) => g.vertex >= 0 && g.vertex !== ends.a && g.vertex !== ends.b && d2(g, q) <= ATTRACT * ATTRACT);
    const finer = (g: Port): number => (L[g.vertex] <= n ? 0 : 1);
    return near.sort((u, w) => finer(u) - finer(w) || d2(u, q) - d2(w, q) || u.y - w.y || u.x - w.x)[0] ?? null;
  };
  const seatA = ends.a >= 0 ? null : seatOf(pa);
  const seatB = ends.b >= 0 ? null : seatOf(pb);
  const seatM = pm === null ? null : seatOf(pm);
  let middle = -1;
  const next = (): readonly Port[] | null => {
    const ringsOf = (joined: boolean, seat: Port | null): readonly number[] => (joined ? [-1] : seat !== null ? [0] : PORT_RINGS);
    // A pair's three landings widen their rings together, else every two rings are tried (the start's outermost).
    const pairs: (readonly [number, number, number])[] = pm === null
      ? ringsOf(ends.a >= 0, seatA).flatMap((ra) => ringsOf(ends.b >= 0, seatB).map((rb) => [ra, rb, -1] as const))
      : PORT_RINGS.map((r) => [ends.a >= 0 ? -1 : r, ends.b >= 0 ? -1 : r, r] as const);
    rings = pairs.length;
    ring = 0;
    for (const [ra, rb, rm] of pairs) {
      ring += 1;
      const isStart = (g: Port): boolean => (ra < 0 ? g.vertex === ends.a : seatA !== null ? g === seatA : d2(g, pa) <= ra && (ends.b < 0 || g.vertex !== ends.b));
      const isEnd = (g: Port): boolean => (rb < 0 ? g.vertex === ends.b : seatB !== null ? g === seatB : d2(g, pb) <= rb && (ends.a < 0 || g.vertex !== ends.a));
      const isMid = (g: Port): boolean => pm !== null && (g.vertex < 0 || (g.vertex !== ends.a && g.vertex !== ends.b)) && (seatM !== null ? g === seatM : d2(g, pm) <= rm);
      // A state is a port, which of its needs the port before it covers, and whether the middle point is landed (bit 2;
      // a single segment's states all have it); each state is reached once.
      const from = new Int32Array(8 * N).fill(-2);
      const queue: number[] = [];
      let target = false;
      for (let i = 0; i < N; i++) {
        if (lost[i] !== 0) continue;
        if (isStart(ports[i])) queue.push(8 * i + (pm === null ? 4 : 0));
        if (isEnd(ports[i])) target = true;
      }
      if (!target) continue;
      queue.sort((i, j) => d2(ports[i >> 3], pa) - d2(ports[j >> 3], pa) || i - j);
      for (const q of queue) from[q] = -1;
      for (let head = 0; head < queue.length; head++) {
        const at = queue[head];
        const i = at >> 3;
        const u = ports[i];
        const landed = at & 4;
        // The state before that stands at another port (the middle point's landing is a state after its own port's).
        let back = from[at];
        if (back >= 0 && back >> 3 === i) back = from[back];
        const before = back >= 0 ? ports[back >> 3] : null;
        let best = -1;
        for (let j = 0; j < N; j++) {
          if (j === i || lost[j] !== 0) continue;
          if ((bands[j] & (landed === 0 ? 1 : 2)) === 0) continue;
          const w = ports[j];
          let mask = landed;
          for (let k = 0; k < w.needs.length; k++) if (onEdge(u, w.needs[k])) mask |= 1 << k;
          const to = 8 * j + mask;
          if (from[to] !== -2) continue;
          if (u.needs.some((k, b) => (at & (1 << b)) === 0 && !onEdge(w, k))) continue;
          if (optional && before !== null && acute(before.x - u.x, before.y - u.y, w.x - u.x, w.y - u.y)) continue;
          if (!joined(i, j)) {
            if (over) return null;
            continue;
          }
          let met = false;
          for (let q = from[at]; q >= 0 && !met; q = from[q]) met = q >> 3 === j;
          if (met) continue;
          from[to] = at;
          if (landed !== 0 && isEnd(w) && (mask & 3) === (1 << w.needs.length) - 1) {
            if (best < 0 || d2(w, pb) < d2(ports[best >> 3], pb)) best = to;
          }
          queue.push(to);
          if (landed === 0 && isMid(w) && from[to | 4] === -2) {
            from[to | 4] = to;
            queue.push(to | 4);
          }
        }
        if (best >= 0) {
          const path: Port[] = [];
          middle = -1;
          for (let q = best; q >= 0; q = from[q]) {
            if (from[q] >= 0 && from[q] >> 3 === q >> 3) middle = path.length;
            else path.push(ports[q >> 3]);
          }
          if (middle >= 0) middle = path.length - 1 - middle;
          return path.reverse();
        }
      }
    }
    return null;
  };
  /**
   * THE FAN (round S24): where the input segment crosses three hosts within 2 · `minEdge` of its length, one seat on each,
   * a – b – c. The outer two are joined to b and not to one another, so each must clear the pieces of the other's host as
   * split (but a piece that ends at an end of its own host, its neighbour); few pairs do, and `next`, which reaches a seat
   * once, by the first way to it, may never meet one. Every pair of the outer hosts' seats is read, the nearest the input
   * first, and for each that stands the nearest seat of the middle host that an arc joins to both.
   */
  const fans = (): readonly (readonly Port[])[] => {
    const [dx, dy] = [pb.x - pa.x, pb.y - pa.y];
    const len2 = dx * dx + dy * dy;
    const byOff = (u: Port, w: Port): number => u.off - w.off || u.y - w.y || u.x - w.x;
    const crossed = [...all].filter(([, seats]) => seats.length > 0).map(([e, seats]) => {
      const { s, t } = edges[e];
      const along = (v: VertexId): number => (X[v] - pa.x) * dx + (Y[v] - pa.y) * dy;
      const os = orient2d(pa.x, pa.y, pb.x, pb.y, X[s], Y[s]);
      const k = ratio(os, os - orient2d(pa.x, pa.y, pb.x, pb.y, X[t], Y[t]), 'length');
      return { e, at: along(s) + (k.ok ? (along(t) - along(s)) * k.value : 0), seats: seats.map((g) => ({ ...g, off: offInput(g.x, g.y) })).sort(byOff) };
    });
    crossed.sort((u, w) => u.at - w.at);
    /** Does q, a seat of edge `own`, keep `minEdge` from the two pieces the seat r leaves of edge `host`? */
    const clears = (q: Port, own: number, r: Port, host: number): boolean => [edges[host].s, edges[host].t].every((z) => z === edges[own].s || z === edges[own].t || !segmentCloserThan(q.x, q.y, r.x, r.y, X[z], Y[z], MIN_EDGE));
    const out: Port[][] = [];
    for (let i = 0; i + 2 < crossed.length; i++) {
      const [A, B, C] = [crossed[i], crossed[i + 1], crossed[i + 2]];
      if ((C.at - A.at) * (C.at - A.at) > 4 * MIN_EDGE_SQ * len2) continue;
      // A seat whose needs lie outside the fan is none: its hosts are split nowhere else.
      const fits = (g: Port): boolean => g.needs.every((k) => k === A.e || k === B.e || k === C.e);
      const [as, bs, cs] = [A.seats.filter(fits), B.seats.filter(fits), C.seats.filter(fits)];
      const pairs: { readonly a: number; readonly c: number; readonly off: number }[] = [];
      as.forEach((a, ia) => {
        cs.forEach((c, ic) => {
          if (!belowMinEdge(a.x, a.y, c.x, c.y) && clears(a, A.e, c, C.e) && clears(c, C.e, a, A.e)) pairs.push({ a: ia, c: ic, off: a.off + c.off });
        });
      });
      if (!charge(tx, INSERT_ATTRACT_QUERIES, pairs.length + 1)) return [];
      pairs.sort((u, w) => u.off - w.off || byOff(as[u.a], as[w.a]) || byOff(cs[u.c], cs[w.c]));
      // Each arc from an outer seat to a middle one is tested once: 0 untested, 1 joined, 2 not.
      const joins = (outer: readonly Port[]): ((io: number, ib: number) => boolean) => {
        const seen = new Uint8Array(outer.length * bs.length);
        return (io, ib) => {
          const at = io * bs.length + ib;
          if (seen[at] === 0) {
            if (!spend()) return false;
            seen[at] = openArc(outer[io], bs[ib]) ? 1 : 2;
          }
          return seen[at] === 1;
        };
      };
      const [fromA, fromC] = [joins(as), joins(cs)];
      for (const { a, c } of pairs) {
        const b = bs.findIndex((_, ib) => fromA(a, ib) && fromC(c, ib));
        if (over) return [];
        if (b >= 0 && out.push([as[a], bs[b], cs[c]]) >= FANS) return out;
      }
    }
    return out;
  };
  return ok({ next, giveUp, midAt: () => middle, fans });
}

/** A port path not written (its port and the refusal), or the two ends' vertices as written and every port's vertex. */
export type PortWrite = { readonly ok: true; readonly vertices: readonly VertexId[] } | { readonly ok: false; readonly at: number; readonly refusal: { readonly code: 'E_KEPT' | 'E_BELOW_MIN_ANGLE' | 'E_WORK_LIMIT' | 'E_INVARIANT'; readonly detail: string } };

/**
 * Writes a port path with the op's own writers (round S18, LINE 1): its start landed (a vertex promoted when finer, a seat
 * split off its host as it stands now, a free vertex of the chain's own) and `started` called, then port by port each
 * landed and joined to the one before — along the level-≤ n sub-edge between them, shared (consecutive ones one stretch,
 * W_STRETCH_SHARED), or by a new edge under the hard rows of `checkEdge`. A finer vertex the path only passes along one
 * run is shared through, not promoted. Every seat, free landing and vertex landed on reports W_PLACED. A port it cannot
 * write stops it, the writes so far left for the caller to undo.
 */
export function writePorts(ctx: ChainCtx, path: readonly Port[], a: VertexId, b: VertexId, started: () => void): PortWrite {
  const p = ctx.p;
  const n = ctx.n;
  const refuse = (at: number, code: 'E_KEPT' | 'E_BELOW_MIN_ANGLE' | 'E_WORK_LIMIT' | 'E_INVARIANT', detail: string): PortWrite => ({ ok: false, at, refusal: { code, detail } });
  const direct = (u: VertexId, w: VertexId): HalfEdgeId => outgoing(p, u).find((h) => p.halfEdges.origin[h ^ 1] === w) ?? -1;
  // A finer vertex between two ports it shares an edge of one run with: passed through.
  const passes = (i: number): boolean => {
    const g = path[i];
    if (g.vertex < 0 || p.vertices.level[g.vertex] <= n || i === 0 || i === path.length - 1) return false;
    return path[i - 1].vertex >= 0 && path[i + 1].vertex >= 0 && [path[i - 1], path[i + 1]].every((q) => {
      const h = direct(g.vertex, q.vertex);
      return h >= 0 && edgeLevel(p, h) <= n;
    });
  };
  const landPort = (i: number): VertexId => {
    const g = path[i];
    const at = { x: g.x, y: g.y } as LatticePoint;
    const warnings: Warning[] = [{ code: 'W_PLACED', count: 1, at }];
    if (g.vertex >= 0) return applyLanding(ctx, { kind: 'vertex', vertex: g.vertex, onto: 'fallback', warnings });
    if (g.host === null) {
      const v = placeFree(ctx, at);
      warn(ctx.tx, ctx.warnings, 'W_PLACED', at);
      return v;
    }
    const sub = subEdgeAt(ctx, g);
    return sub < 0 ? -1 : applyLanding(ctx, { kind: 'split', plan: { kind: 'new', at, sub, row: null, warnings }, warnings });
  };
  const vertices: VertexId[] = [a >= 0 ? a : landPort(0)];
  if (vertices[0] < 0) return refuse(0, 'E_INVARIANT', 'insert: no sub-edge holds the seat');
  started();
  let stretch: HalfEdgeId[] = [];
  const flush = (): void => {
    if (stretch.length > 0) share(ctx, stretch);
    stretch = [];
  };
  for (let i = 1; i < path.length; i++) {
    const v = i === path.length - 1 && b >= 0 ? b : passes(i) ? path[i].vertex : landPort(i);
    if (v < 0) return refuse(i, 'E_INVARIANT', 'insert: no sub-edge holds the seat');
    const u = vertices[i - 1];
    vertices.push(v);
    const h = direct(u, v);
    if (h >= 0) {
      if (edgeLevel(p, h) > n) return refuse(i, 'E_KEPT', 'the chain would share a finer edge (kept content)');
      stretch.push(h);
      continue;
    }
    flush();
    const c = edgeVerdict(ctx, u, v);
    if (!c.ok) return refuse(i, c.code === 'broken' ? 'E_INVARIANT' : c.code, c.detail);
    writeEdge(ctx, u, v, c.acute);
  }
  flush();
  return { ok: true, vertices };
}

/** The sub-edge of a seat's host s – t that holds the seat as the arena stands now (an earlier seat of the path may have split it), or −1. */
function subEdgeAt(ctx: ChainCtx, g: Port): HalfEdgeId {
  const p = ctx.p;
  const [s, t] = g.host as readonly [VertexId, VertexId];
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  const ux = X[t] - X[s];
  const uy = Y[t] - Y[s];
  const tq = (g.x - X[s]) * ux + (g.y - Y[s]) * uy;
  const l2 = ux * ux + uy * uy;
  let best = -1;
  let bestO = 0;
  for (const h of query(p, ctx.tx.key, 4, segmentBox(g.x, g.y, g.x, g.y, WALK_OFF_CM), { edges: true }).edges) {
    if (edgeLevel(p, h) > ctx.n) continue;
    let off = 0;
    let holds = true;
    for (const v of [O[h], O[h ^ 1]]) {
      const o = orient2d(X[s], Y[s], X[t], Y[t], X[v], Y[v]);
      const tv = (X[v] - X[s]) * ux + (Y[v] - Y[s]) * uy;
      if (o * o > WALK_OFF_CM * WALK_OFF_CM * l2 || tv < 0 || tv > l2) holds = false;
      off = Math.max(off, o * o);
    }
    const t0 = (X[O[h]] - X[s]) * ux + (Y[O[h]] - Y[s]) * uy;
    const t1 = (X[O[h ^ 1]] - X[s]) * ux + (Y[O[h ^ 1]] - Y[s]) * uy;
    if (!holds || tq <= Math.min(t0, t1) || tq >= Math.max(t0, t1)) continue;
    if (belowMinEdge(g.x, g.y, X[O[h]], Y[O[h]]) || belowMinEdge(g.x, g.y, X[O[h ^ 1]], Y[O[h ^ 1]])) return -1;
    if (best < 0 || off < bestO) {
      best = h;
      bestO = off;
    }
  }
  if (best < 0) return -1;
  // Directed along its run from the run's handle end (the split plan's own reading).
  const run = routeRun(p, best).halfEdges;
  return run.includes(best) ? best : best ^ 1;
}
