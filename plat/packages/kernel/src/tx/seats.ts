// §3.10's clearance row at the commit, and what a removal does with a stranger the row finds (§3.6; M0-a-06 round S15).
//
// A removal straightens an edge by up to two hot pixels, or takes away the chain that alone joined a vertex to an edge
// beside it. A vertex of ANOTHER level can then stand within `minEdge` of that edge. The coarser of the two stays as it
// is — a level's content never depends on whether a finer one is there (§3.3) — and the finer one goes where §3.6 would
// have laid it beside the coarser: a finer vertex onto the edge's end, where its foot lies within `attractCm` of one,
// else onto the edge at a placement point of its foot (step 2); a finer edge's own end onto the coarser vertex, where that
// stands by it, else the edge through the vertex (step 3). Two of one level: the row refuses, as it does for any batch.
//
// Q303's half: a vertex that split restoration makes finer can be left more than two hot pixels off its route by the
// neighbours that leave with it; it is seated again on it.
//
// `seatFiner` runs once, at the commit, when every op has been applied and before the expectations and rows are read, so it
// reads what the ops left and not their order. To seat: make a vertex where the seat is on the edge (`applySplitPlan`), lay
// a short edge between the vertex that goes and the one that stays, walk again the faces this divides (`rewalk`), finest
// level first, and draw the short edge together to a point (`fuse`). A seat is planned whole before it is written: nothing
// lies between the two, and nothing it moves comes within `minEdge` of anything else. The finer vertices on the edges it
// moves are seated on them again after it (`follow`), or the seat is undone.
import {
  addRoleRow,
  compareVertices,
  dest,
  faceHoles,
  faceKey,
  faceWalk,
  freeEdgePair,
  freeFace,
  freeVertex,
  idOf,
  isFaceLive,
  isHalfEdgeLive,
  isVertexLive,
  outgoing,
  removeRoleRow,
  roleIdOf,
  roleInfo,
  rowsOn,
  setFaceHoles,
  VERTEX_PINNED,
  VERTEX_SPLIT,
  type FaceId,
  type HalfEdgeId,
  type Plat,
  type VertexId,
} from '../arena/index.js';
import { homeOf, indexAdd, indexChange, indexDelete, ITEM_EDGE, ITEM_FACE, ITEM_VERTEX, query, routeHandlePair, routeRun, type ItemRef } from '../index/index.js';
import { insideRing, opSave, rollback } from '../faces/common.js';
import { addWarning, applySplitPlan, chainJournal, INSERT_PLACEMENT_CANDIDATES, rewalk, type InsertTx } from '../insert/index.js';
import { HOT_PIXEL_SQ, nearestLatticePoint, placementCandidates } from '../insert/placement.js';
import { linkEdge } from '../insert/snapRound.js';
import { WALK_REACH_CM } from '../insert/rewalk.js';
import { carriesRow, footOnSegment } from '../insert/splitThrough.js';
import { segmentCloserThan, segmentsMeet } from '../num/exact.js';
import { err, LATTICE, orient2d } from '../num/index.js';
import type { Cm, Level } from '../types/index.js';
import { setFacesOuter, setFacesParent, setHalfEdgesNext, setHalfEdgesOrigin, setHalfEdgesPrev, setVerticesFlags, setVerticesOut, setVerticesX, setVerticesY } from '../arena/write.js';
import { nearSegment, recordLeftOf, viewEnd } from './relevel.js';
import { chargeTx, check, noteRow, type OpenTx } from './state.js';

const LV: readonly Level[] = [0, 1, 2, 3, 4];
const MIN = LATTICE.minEdgeCm;
const ATTRACT = LATTICE.attractCm;

/** One breach of the clearance row: the vertex, and the edge it stands within `minEdge` of, by the half-edge the row's text names it by. */
export interface Breach {
  readonly v: VertexId;
  readonly h: HalfEdgeId;
  /** Found from the vertex (the vertex was touched), or from the edge. */
  readonly from: 'vertex' | 'edge';
}

const ringOf = (p: Plat, v: VertexId): Set<VertexId> => new Set(outgoing(p, v).map((h) => p.halfEdges.origin[h ^ 1]));

/**
 * The breaches among what the batch's removals and moves touched: a removal ends one-rings — a vertex beside an edge it
 * was joined to through a deleted edge is no longer exempt — and a dissolution straightens a run by up to two hot pixels,
 * so every vertex they touched stands at least `minEdge` from every edge outside its one-ring, and every edge they changed
 * from every vertex outside its ends' one-rings (C-0185 (4)). The insertion keeps the row for what it writes (M0-a-05).
 */
export function clearanceBreaches(t: OpenTx): Breach[] {
  const p = t.plat;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  const out: Breach[] = [];
  const vs = [...new Set([...t.log.vertices, ...t.log.demotedVertices])].filter((v) => isVertexLive(p, v));
  for (const v of vs) {
    const nv = ringOf(p, v);
    const box = { minX: X[v] - MIN, minY: Y[v] - MIN, maxX: X[v] + MIN, maxY: Y[v] + MIN };
    for (const h of query(p, t.key, 4, box, { edges: true }).edges) {
      const a = O[h];
      const b = O[h ^ 1];
      if (a === v || b === v || nv.has(a) || nv.has(b)) continue;
      if (segmentCloserThan(X[v], Y[v], X[a], Y[a], X[b], Y[b], MIN)) out.push({ v, h, from: 'vertex' });
    }
  }
  for (const e of [...new Set(t.log.pairs)]) {
    if (!isHalfEdgeLive(p, 2 * e)) continue;
    const a = O[2 * e];
    const b = O[2 * e + 1];
    const na = ringOf(p, a);
    const nb = ringOf(p, b);
    const box = { minX: Math.min(X[a], X[b]) - MIN, minY: Math.min(Y[a], Y[b]) - MIN, maxX: Math.max(X[a], X[b]) + MIN, maxY: Math.max(Y[a], Y[b]) + MIN };
    for (const v of query(p, t.key, 4, box, { vertices: true }).vertices) {
      if (v === a || v === b || na.has(v) || nb.has(v)) continue;
      if (segmentCloserThan(X[v], Y[v], X[a], Y[a], X[b], Y[b], MIN)) out.push({ v, h: 2 * e, from: 'edge' });
    }
  }
  return out;
}

// ---- what a level sees ------------------------------------------------------------------------------------------------
//
// A seat of a level-l vertex or edge is chosen in the level-l view: what is finer decides nothing of where it goes, so a
// level's content is the same whether or not a finer one is there (§3.3). Only then is the arena as it stands asked
// whether the seat can be written.

/** The far ends of v's edges in the level-l view. */
const around = (p: Plat, v: VertexId, l: Level): Set<VertexId> => new Set(outgoing(p, v).filter((h) => p.halfEdges.level[h >> 1] <= l).map((h) => viewEnd(p, h, l)));

/** A breach in a level's view: the vertex, and the piece of a route it stands within `minEdge` of, by the half-edge leaving `a` toward `b`. */
interface ViewBreach {
  readonly v: VertexId;
  readonly h: HalfEdgeId;
  readonly a: VertexId;
  readonly b: VertexId;
}

/**
 * The breaches of the level-l view whose finer party is of level l, among what the batch touched: a vertex restored to a
 * finer level straightens its route in the view although its edges stay as they are. By the vertex's lattice position (y,
 * then x), then the piece's ends'.
 */
function viewBreaches(t: OpenTx, l: Level): ViewBreach[] {
  const p = t.plat;
  const { x: X, y: Y, level: L } = p.vertices;
  const O = p.halfEdges.origin;
  const found = new Map<string, ViewBreach>();
  const ask = (v: VertexId, h: HalfEdgeId): void => {
    const [a, b] = [O[h], viewEnd(p, h, l)];
    if (Math.max(L[v], p.halfEdges.level[h >> 1]) !== l || L[v] === p.halfEdges.level[h >> 1] || v === a || v === b) return;
    if (!segmentCloserThan(X[v], Y[v], X[a], Y[a], X[b], Y[b], MIN)) return;
    const nv = around(p, v, l);
    if (nv.has(a) || nv.has(b)) return;
    found.set(`${v}:${Math.min(a, b)}:${Math.max(a, b)}`, compareVertices(p, a, b) <= 0 ? { v, h, a, b } : { v, h: back(p, h, l), a: b, b: a });
  };
  const vs = [...new Set([...t.log.vertices, ...t.log.demotedVertices])].filter((v) => isVertexLive(p, v));
  const hs = new Set<HalfEdgeId>();
  const piece = (h: HalfEdgeId): void => {
    if (p.halfEdges.level[h >> 1] <= l) hs.add(back(p, h ^ 1, l));
  };
  for (const e of t.log.pairs) if (isHalfEdgeLive(p, 2 * e)) piece(2 * e);
  for (const v of vs) {
    for (const h of outgoing(p, v)) if (L[v] > l) piece(h);
    if (L[v] > l) continue;
    for (const h of query(p, t.key, l, { minX: X[v] - MIN, minY: Y[v] - MIN, maxX: X[v] + MIN, maxY: Y[v] + MIN }, { edges: true }).edges) ask(v, h);
  }
  for (const h of hs) {
    const [a, b] = [O[h], viewEnd(p, h, l)];
    const box = { minX: Math.min(X[a], X[b]) - MIN, minY: Math.min(Y[a], Y[b]) - MIN, maxX: Math.max(X[a], X[b]) + MIN, maxY: Math.max(Y[a], Y[b]) + MIN };
    for (const v of query(p, t.key, l, box, { vertices: true }).vertices) ask(v, h);
  }
  return [...found.values()].sort((x, y) => compareVertices(p, x.v, y.v) || compareVertices(p, x.a, y.a) || compareVertices(p, x.b, y.b));
}

/** The half-edge after h along its level-l piece: h's far end stands inside the piece, on two edges of the view. */
function onward(p: Plat, h: HalfEdgeId, l: Level): HalfEdgeId {
  const on = outgoing(p, dest(p, h)).find((k) => k !== (h ^ 1) && p.halfEdges.level[k >> 1] <= l);
  check(on !== undefined, 'a vertex inside a piece of a route has two edges of the view');
  return on;
}

/** The half-edge that leaves the far end of h's level-l piece toward h's origin. */
function back(p: Plat, h: HalfEdgeId, l: Level): HalfEdgeId {
  const end = viewEnd(p, h, l);
  let g = h;
  while (dest(p, g) !== end) g = onward(p, g, l);
  return g ^ 1;
}

// ---- where a stranger goes ----------------------------------------------------------------------------------------------

/** A planned seat: `gone` goes to the vertex `keep`, or (`split`) to a new vertex at (x, y) on the edge of `split`. */
interface Seat {
  readonly gone: VertexId | null;
  readonly keep: VertexId | null;
  readonly split: HalfEdgeId;
  /** Where the new vertex is made on `split`. */
  readonly x: number;
  readonly y: number;
}

/** The squared distance of two points, exact on lattice points. */
const dist2 = (ax: number, ay: number, bx: number, by: number): number => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);

/** Does v stand inside a run coarser than itself (a Steiner vertex)? Then it is that run's, and stays on it. */
const inCoarserRun = (p: Plat, v: VertexId): boolean => outgoing(p, v).some((h) => p.halfEdges.level[h >> 1] < p.vertices.level[v]);

/**
 * May the edges to the vertices `to` leave the point `from` for (x, y), read in the level-l view? Yes where (1) every new
 * edge spans `minEdge`; (2) no vertex lies in a triangle an edge sweeps and nothing crosses the way `from` – (x, y), so the
 * arrangement keeps its order; (3) every new edge and the point itself keep `minEdge` from every vertex and edge outside
 * their one-rings as they will be (`ring`: the point's). `skip`: the vertices that move or meet at (x, y); a – b: the edge
 * the seat is on.
 */
function fits(t: OpenTx, l: Level, from: { x: number; y: number }, to: ReadonlySet<VertexId>, x: number, y: number, ring: ReadonlySet<VertexId>, skip: ReadonlySet<VertexId>, a: VertexId, b: VertexId): boolean {
  const p = t.plat;
  const { x: X, y: Y } = p.vertices;
  const O = p.halfEdges.origin;
  let [minX, minY, maxX, maxY] = [Math.min(from.x, x), Math.min(from.y, y), Math.max(from.x, x), Math.max(from.y, y)];
  for (const u of to) {
    if (dist2(X[u], Y[u], x, y) < MIN * MIN) return false;
    [minX, minY, maxX, maxY] = [Math.min(minX, X[u]), Math.min(minY, Y[u]), Math.max(maxX, X[u]), Math.max(maxY, Y[u])];
  }
  const near = query(p, t.key, l, { minX: minX - MIN, minY: minY - MIN, maxX: maxX + MIN, maxY: maxY + MIN }, { vertices: true, edges: true });
  for (const w of near.vertices) {
    if (skip.has(w)) continue;
    for (const u of to) {
      if (w === u) continue;
      if (within(p, w, from.x, from.y, x, y, X[u], Y[u])) return false;
      if (!ring.has(w) && !around(p, u, l).has(w) && segmentCloserThan(X[w], Y[w], x, y, X[u], Y[u], MIN)) return false;
    }
  }
  for (const h of near.edges) {
    const [c, d] = [O[h], viewEnd(p, h, l)];
    if ((c === a && d === b) || (c === b && d === a) || skip.has(c) || skip.has(d)) continue;
    if (segmentsMeet(from.x, from.y, x, y, X[c], Y[c], X[d], Y[d])) return false;
    if (!ring.has(c) && !ring.has(d) && segmentCloserThan(x, y, X[c], Y[c], X[d], Y[d], MIN)) return false;
  }
  return true;
}

/** Does w lie in the closed triangle of three points? */
function within(p: Plat, w: VertexId, ax: number, ay: number, bx: number, by: number, cx: number, cy: number): boolean {
  const [x, y] = [p.vertices.x[w], p.vertices.y[w]];
  const s = [orient2d(ax, ay, bx, by, x, y), orient2d(bx, by, cx, cy, x, y), orient2d(cx, cy, ax, ay, x, y)];
  return s.every((o) => o >= 0) || s.every((o) => o <= 0);
}

/**
 * May the edge a – b be led through (x, y), a point beside it, and be split there (level-l view; v: the vertex the seat
 * is for, whose edges move)? Yes where (1) the two parts meet no other edge and no vertex lies between them and the edge:
 * in a wedge of a degree or two at one of its ends the next edge can pass within the point's own rounding; (2) neither end
 * stands within `minEdge` of another edge at the other end that the edge alone exempts: split, it leaves them in each
 * other's one-ring no longer.
 */
function bends(t: OpenTx, l: Level, a: VertexId, b: VertexId, x: number, y: number, v: VertexId): boolean {
  const p = t.plat;
  const { x: X, y: Y } = p.vertices;
  const O = p.halfEdges.origin;
  const near = query(p, t.key, l, { minX: Math.min(X[a], X[b], x), minY: Math.min(Y[a], Y[b], y), maxX: Math.max(X[a], X[b], x), maxY: Math.max(Y[a], Y[b], y) }, { vertices: true, edges: true });
  if (near.vertices.some((w) => w !== a && w !== b && w !== v && within(p, w, X[a], Y[a], x, y, X[b], Y[b]))) return false;
  for (const h of near.edges) {
    const e = [O[h], viewEnd(p, h, l)];
    if (e.includes(v) || (e.includes(a) && e.includes(b))) continue;
    if ([a, b].some((u) => !e.includes(u) && segmentsMeet(X[u], Y[u], x, y, X[e[0]], Y[e[0]], X[e[1]], Y[e[1]]))) return false;
  }
  return ([[a, b], [b, a]] as const).every(([u, w]) => {
    const ring = around(p, u, l);
    return ![...around(p, w, l)].some((z) => z !== u && !ring.has(z) && segmentCloserThan(X[u], Y[u], X[w], Y[w], X[z], Y[z], MIN));
  });
}

/** Do the two parts of the edge a – b, split at (x, y), span `minEdge` and keep clear of every vertex the whole edge kept clear of (level-l view)? */
function splits(t: OpenTx, l: Level, a: VertexId, b: VertexId, x: number, y: number, ring: ReadonlySet<VertexId>, v: VertexId): boolean {
  const p = t.plat;
  const { x: X, y: Y } = p.vertices;
  if ([a, b].some((u) => dist2(X[u], Y[u], x, y) < MIN * MIN)) return false;
  if (!bends(t, l, a, b, x, y, v)) return false;
  const box = { minX: Math.min(X[a], X[b]) - MIN, minY: Math.min(Y[a], Y[b]) - MIN, maxX: Math.max(X[a], X[b]) + MIN, maxY: Math.max(Y[a], Y[b]) + MIN };
  return !query(p, t.key, l, box, { vertices: true }).vertices.some((w) => !ring.has(w) && !segmentCloserThan(X[w], Y[w], X[a], Y[a], X[b], Y[b], MIN)
    && [a, b].some((u) => !around(p, u, l).has(w) && segmentCloserThan(X[w], Y[w], X[u], Y[u], x, y, MIN)));
}

/** The half-edge at v of level l or coarser whose left holds the direction (dx, dy): the first clockwise from it; −1 where v has none. */
function towards(p: Plat, v: VertexId, dx: number, dy: number, l: number): HalfEdgeId {
  const { x: X, y: Y } = p.vertices;
  // Clockwise from (dx, dy): the half turn on its right first, each half in turn by the sign of the cross product.
  const half = (x: number, y: number): number => {
    const c = orient2d(0, 0, dx, dy, x, y);
    return c < 0 || (c === 0 && dx * x + dy * y > 0) ? 0 : 1;
  };
  let best = -1;
  let [bx, by] = [0, 0];
  for (const h of outgoing(p, v)) {
    if (p.halfEdges.level[h >> 1] > l) continue;
    const [x, y] = [X[dest(p, h)] - X[v], Y[dest(p, h)] - Y[v]];
    if (best === -1 || half(x, y) < half(bx, by) || (half(x, y) === half(bx, by) && orient2d(0, 0, bx, by, x, y) > 0)) [best, bx, by] = [h, x, y];
  }
  return best;
}

/** The placement rule's points for `foot` on the route a – b that pass its test (i), each charged; ends when the batch's work limit does. */
function* pointsOn(t: OpenTx, foot: { x: number; y: number }, a: VertexId, b: VertexId): Generator<{ x: number; y: number }> {
  const { x: X, y: Y } = t.plat.vertices;
  const l2 = dist2(X[a], Y[a], X[b], Y[b]);
  for (const c of placementCandidates(foot, { a: { x: X[a], y: Y[a] }, b: { x: X[b], y: Y[b] } }, ATTRACT)) {
    if (!chargeTx(t, INSERT_PLACEMENT_CANDIDATES, 1)) return;
    const o = orient2d(X[a], Y[a], X[b], Y[b], c.x, c.y);
    if (o * o <= HOT_PIXEL_SQ * l2) yield { x: c.x, y: c.y };
  }
}

/** Do two sets of half-edges carry one edge role's key both (rows of level l or coarser)? A chain never meets itself through a seat. */
function shareKey(p: Plat, a: readonly HalfEdgeId[], b: readonly HalfEdgeId[], l: Level): boolean {
  const R = p.roles;
  const keys = (hs: readonly HalfEdgeId[]): Set<string> => new Set(hs.flatMap((h) => rowsOn(p, 'edge', h).filter((r) => R.level[r] <= l).map((r) => `${R.kind[r]}/${R.entity[r]}/${R.ordinal[r]}`)));
  const kb = keys(b);
  return [...keys(a)].some((k) => kb.has(k));
}

/** The seat of the level-l vertex `gone` onto the standing vertex `keep` of its level or coarser, an end of the edge a – b or the vertex beside it: null where it does not fit in the level-l view, `blocked` where only what is finer is in its way. The caller's foot lies within `attractCm` of the end and the two parties within `minEdge` of each other, so it moves at most √2 · `attractCm` (§3.6). */
function ontoVertex(t: OpenTx, l: Level, gone: VertexId, keep: VertexId, a: VertexId, b: VertexId): Seat | 'blocked' | null {
  const p = t.plat;
  const { x: X, y: Y } = p.vertices;
  if (inCoarserRun(p, gone)) return null;
  const at = (m: Level): boolean => {
    const to = around(p, gone, m);
    const on = around(p, keep, m);
    if ([...to].some((u) => u === keep || on.has(u)) || shareKey(p, outgoing(p, gone), outgoing(p, keep), m)) return false;
    return fits(t, m, { x: X[gone], y: Y[gone] }, to, X[keep], Y[keep], new Set([...to, ...on, keep, gone]), new Set([gone, keep]), a, b);
  };
  if (!at(l)) return null;
  if (!at(4)) return 'blocked';
  return { gone, keep, split: -1, x: X[keep], y: Y[keep] };
}

/** The sub-edge of the piece from h to b that the point (x, y), its foot on it, falls on, by the half-edge toward b. */
function subEdge(p: Plat, h: HalfEdgeId, a: VertexId, b: VertexId, l: Level, x: number, y: number): HalfEdgeId {
  const { x: X, y: Y } = p.vertices;
  const [dx, dy] = [X[b] - X[a], Y[b] - Y[a]];
  const s = (x - X[a]) * dx + (y - Y[a]) * dy;
  let g = h;
  while (dest(p, g) !== b && (X[dest(p, g)] - X[a]) * dx + (Y[dest(p, g)] - Y[a]) * dy <= s) {
    g = onward(p, g, l);
  }
  return g;
}

/** The first seat §3.6 gives a breach of the level-l view: null where none fits in that view, `blocked` where only what is finer is in its way. Reads only. */
function seatOf(t: OpenTx, { v, h, a, b }: ViewBreach, l: Level): Seat | 'blocked' | null {
  const p = t.plat;
  const { x: X, y: Y, level: L } = p.vertices;
  const O = p.halfEdges.origin;
  const finerEdge = L[v] < p.halfEdges.level[h >> 1];
  const foot = footOnSegment(X[a], Y[a], X[b], Y[b], X[v], Y[v]);
  const [da, db] = [dist2(X[a], Y[a], foot.x, foot.y), dist2(X[b], Y[b], foot.x, foot.y)];
  const end = da <= db ? a : b; // a is the lower of the two
  const byEnd = Math.min(da, db) <= ATTRACT * ATTRACT;
  // A vertex that stood within a hot pixel or two of the edge can lie across it once the edge is straight: no side to come from.
  if ([...around(p, v, l)].some((u) => segmentsMeet(X[v], Y[v], X[u], Y[u], X[a], Y[a], X[b], Y[b]))) return null;
  if (finerEdge) {
    // A finer edge beside a coarser vertex: its end onto the vertex where the vertex's foot lies by that end and the end
    // is of the edge's own level; else the edge itself through the vertex. An end coarser than the edge is another chain's
    // point and stays: a finer chain moves nothing coarser than itself.
    if (byEnd && L[end] === l) return ontoVertex(t, l, end, v, a, b);
    const at = nearestLatticePoint(foot.x, foot.y);
    if (at.x === X[v] && at.y === Y[v]) return null; // the vertex's own place, as below (an end's own place `fits` turns down)
    const g = subEdge(p, h, a, b, l, at.x, at.y);
    const through = (m: Level, c: VertexId, d: VertexId): boolean => {
      const on = around(p, v, m);
      return !on.has(c) && !on.has(d) && !shareKey(p, [g], outgoing(p, v), m) && bends(t, m, c, d, at.x, at.y, v) && fits(t, m, at, new Set([c, d]), X[v], Y[v], new Set([...on, v, c, d]), new Set([v]), c, d);
    };
    if (!through(l, a, b)) return null;
    if (!through(4, O[g], dest(p, g))) return 'blocked';
    return { gone: null, keep: v, split: g, x: at.x, y: at.y };
  }
  if (inCoarserRun(p, v)) return null;
  if (byEnd) {
    const s = ontoVertex(t, l, v, end, a, b);
    if (s !== null) return s;
  }
  // The placement rule's points on the edge's own-level route (§3.6 (i)), (ii) and (iii) read on what the seat leaves.
  const run = routeRun(p, h).halfEdges;
  const onto = (m: Level, c: VertexId, d: VertexId, g: HalfEdgeId, q: { x: number; y: number }): boolean => {
    const to = around(p, v, m);
    const ring = new Set([...to, v, c, d]);
    return !to.has(c) && !to.has(d) && !shareKey(p, outgoing(p, v), [g], m) && splits(t, m, c, d, q.x, q.y, ring, v) && fits(t, m, { x: X[v], y: Y[v] }, to, q.x, q.y, ring, new Set([v]), c, d);
  };
  for (const q of pointsOn(t, foot, O[run[0]], dest(p, run[run.length - 1]))) {
    if (!onto(l, a, b, h, q)) continue;
    if (q.x === X[v] && q.y === Y[v]) return null; // the vertex's own place: no edge of length nought is laid
    const g = subEdge(p, h, a, b, l, q.x, q.y);
    if (!onto(4, O[g], dest(p, g), g, q)) return 'blocked';
    return { gone: v, keep: null, split: g, x: q.x, y: q.y };
  }
  return null;
}

// ---- writing a seat -------------------------------------------------------------------------------------------------------

/** A face record by its level and slot. */
interface FaceItem {
  readonly level: Level;
  readonly f: FaceId;
}

/** The transaction as the insertion's writers read it at a finer level: the same arena, journal and work count. */
function atLevel(t: OpenTx, level: Level): InsertTx {
  return { plat: t.plat, key: t.key, level, workLimit: t.workLimit, work: t.work, warnings: t.warnings, journal: t.journal };
}

/** Walks again, at every level whose record holds the strip (`holds`), the faces a new edge pair divides: the finest first, so no record straddles its parent's parts. */
function walkAgain(t: OpenTx, h: HalfEdgeId, n: Level, holds: readonly FaceItem[]): boolean {
  const p = t.plat;
  for (const { level: l, f: divided } of holds) {
    const loose = takeOut(t, l, divided);
    const shell = atLevel(t, l);
    const r = rewalk(shell, { pairs: [h >> 1] });
    const J = chainJournal(shell).faces;
    for (let k = 0; k <= 4; k++) {
      t.log.faces[k].created.push(...J[k].created);
      t.log.faces[k].changed.push(...J[k].changed);
    }
    if (!r.ok) {
      check(r.code === 'E_WORK_LIMIT', `a seat's faces are walked again: ${r.detail}`);
      return false;
    }
    const parts = [...new Set([divided, ...J[l].created, ...J[l].changed])].filter((f) => isFaceLive(p, l, f));
    if (!putBack(t, l, divided, parts, loose)) return false;
    if (l === n) continue;
    // A part left with no edge of its level and no child is its parent's own child and keeps no record (§2.2 rule 2).
    const F = p.faces[l];
    for (const f of parts) {
      const rings = faceWalk(p, l, f);
      if (rings.some((ring) => ring.some((g) => p.halfEdges.level[g >> 1] === l))) continue;
      if (l < 4 && childrenOf(t, (l + 1) as Level, f, rings).length > 0) continue;
      const k = faceKey(p, l, f);
      const at = (v: VertexId): { x: Cm; y: Cm } => ({ x: p.vertices.x[v] as Cm, y: p.vertices.y[v] as Cm });
      t.log.removedKeys.set(`${l}:${f}`, [at(k[0]), at(k[1])]);
      if (F.owner[f] >= 0) t.log.owners.add(idOf(p, F.owner[f]));
      const item: ItemRef = { kind: ITEM_FACE, level: l, slot: f };
      const homeBefore = homeOf(p, item);
      indexDelete(p, item);
      t.journal.changed.push({ item, homeBefore, successor: null });
      freeFace(p, l, f);
      t.log.faces[l].removed.push(f);
    }
  }
  return true;
}

/** The level-`up` records whose parent is f, by the index over f's rings. */
function childrenOf(t: OpenTx, up: Level, f: FaceId, rings: readonly (readonly HalfEdgeId[])[]): FaceId[] {
  const p = t.plat;
  const xs = rings.flat().map((g) => p.vertices.x[p.halfEdges.origin[g]]);
  const ys = rings.flat().map((g) => p.vertices.y[p.halfEdges.origin[g]]);
  const box = { minX: Math.min(...xs) - 1, minY: Math.min(...ys) - 1, maxX: Math.max(...xs) + 1, maxY: Math.max(...ys) + 1 };
  return query(p, t.key, up, box, { faces: true }).faces.filter((c) => p.faces[up].parent[c] === f);
}

/**
 * The level-(l + 1) records under f whose outer ring holds no edge of level l or coarser, taken from under it (parent −1)
 * while `rewalk` divides f. It asks one VERTEX of such a ring for the part it lies in, and where a finer chain turns on a
 * coarser one that vertex can stand on the boundary of two parts, in neither by its test or in the wrong one.
 */
function takeOut(t: OpenTx, l: Level, f: FaceId): FaceId[] {
  if (l === 4) return [];
  const p = t.plat;
  const up = (l + 1) as Level;
  const loose = childrenOf(t, up, f, faceWalk(p, l, f)).filter((c) => faceWalk(p, up, c)[0].every((g) => p.halfEdges.level[g >> 1] > l));
  for (const c of loose) setFacesParent(p, up, c, -1);
  return loose;
}

/** Puts the records `loose`, taken from under f, under the one of its `parts` that holds the middle of one of their edges, which no coarser edge can cross or carry. False where none does: the seat is then undone. */
function putBack(t: OpenTx, l: Level, f: FaceId, parts: readonly FaceId[], loose: readonly FaceId[]): boolean {
  const p = t.plat;
  const { x: X, y: Y } = p.vertices;
  const up = (l + 1) as Level;
  const regions = loose.length === 0 ? [] : parts.map((part) => ({ part, rings: faceWalk(p, l, part) }));
  for (const c of loose) {
    const g = faceWalk(p, up, c)[0][0];
    const [a, b] = [p.halfEdges.origin[g], dest(p, g)];
    const inside = (ring: readonly HalfEdgeId[]): boolean => insideRing(p, ring, X[a] + X[b], Y[a] + Y[b]);
    const to = regions.find(({ rings }) => inside(rings[0]) && !rings.slice(1).some(inside));
    if (to === undefined) return false;
    setFacesParent(p, up, c, to.part);
    if (to.part !== f) t.log.faces[up].changed.push(c);
  }
  return true;
}

/** Draws the edge of h: gone → keep together to a point at `keep`'s place: gone's other edges and rows are keep's, gone and the pair are freed. */
function fuse(t: OpenTx, h: HalfEdgeId, faces: readonly FaceItem[]): void {
  const p = t.plat;
  const T = p.halfEdges;
  const R = p.roles;
  const k = h ^ 1;
  const gone = T.origin[h];
  const keep = T.origin[k];
  const others = outgoing(p, gone).filter((g) => g !== h);
  const [before, after, before2, after2] = [T.prev[h], T.next[h], T.prev[k], T.next[k]];
  check(after !== k && after2 !== h, 'both ends of a seat meet another edge');
  for (const { level, f } of faces) {
    const F = p.faces[level];
    // A record stores a half-edge of its level's walk: the next one of that level or coarser after the pair.
    const swap = (g: HalfEdgeId): HalfEdgeId => {
      let x = g;
      for (let i = 0; x >> 1 === h >> 1 || T.level[x >> 1] > level; i++) {
        check(i <= T.origin.length, 'a rotation at a seat does not close');
        x = T.level[x >> 1] > level ? T.next[x ^ 1] : T.next[x];
      }
      return x;
    };
    setFacesOuter(p, level, f, swap(F.outer[f]));
    const hs = faceHoles(p, level, f);
    if (hs.includes(h) || hs.includes(k)) setFaceHoles(p, level, f, hs.map(swap));
  }
  setHalfEdgesNext(p, before, after);
  setHalfEdgesPrev(p, after, before);
  setHalfEdgesNext(p, before2, after2);
  setHalfEdgesPrev(p, after2, before2);
  for (const g of others) setHalfEdgesOrigin(p, g, keep);
  if (p.vertices.out[keep] === k) setVerticesOut(p, keep, after);
  freeEdgePair(p, h);
  for (const r of rowsOn(p, 'vertex', gone)) {
    const row = [R.kind[r], R.entity[r], R.level[r] as Level, R.ordinal[r]] as const;
    noteRow(t, row[0], row[1], row[3]);
    removeRoleRow(p, r);
    if (!carriesRow(p, keep, row[0], row[1], row[3])) addRoleRow(p, keep, row[0], row[1], row[2], row[3]);
  }
  setVerticesFlags(p, keep, p.vertices.flags[keep] | (p.vertices.flags[gone] & VERTEX_PINNED));
  setVerticesOut(p, gone, -1);
  freeVertex(p, gone);
}

/** Gives v the `shape` row of every entity whose chain a seat led through it, where v is a split vertex (§2.2 rule 3: the chain bends there and split nothing). */
function markOwn(t: OpenTx, v: VertexId, moved: readonly HalfEdgeId[]): void {
  const p = t.plat;
  const R = p.roles;
  if ((p.vertices.flags[v] & VERTEX_SPLIT) === 0) return;
  const shape = roleIdOf('shape');
  const own = new Map<number, Level>();
  for (const h of moved) for (const r of rowsOn(p, 'edge', h)) if (!roleInfo(R.kind[r]).indexed) own.set(R.entity[r], Math.max(R.level[r], own.get(R.entity[r]) ?? 0) as Level);
  for (const [entity, level] of own) {
    const on = outgoing(p, v).filter((h) => rowsOn(p, 'edge', h).some((r) => R.entity[r] === entity && R.level[r] <= level));
    if (on.length < 2 || carriesRow(p, v, shape, entity, 0)) continue;
    addRoleRow(p, v, shape, entity, level, 0);
    noteRow(t, shape, entity, 0);
  }
}

/**
 * Runs `write`, which moves the vertices `moved` or draws two of `vs` together, and writes the index items it changes
 * (§3.3 "No item changes in place"): the moved vertices, the runs of the half-edges `moving`, and at every level of `vs` or
 * finer the face records with one of `vs` on a ring, which `write` is handed.
 */
function rewrite(t: OpenTx, vs: readonly VertexId[], moving: readonly HalfEdgeId[], moved: readonly VertexId[], write: (faces: readonly FaceItem[]) => void): void {
  const p = t.plat;
  const { x: X, y: Y, level: L } = p.vertices;
  const xs = vs.map((v) => X[v]);
  const ys = vs.map((v) => Y[v]);
  const box = { minX: Math.min(...xs) - WALK_REACH_CM, minY: Math.min(...ys) - WALK_REACH_CM, maxX: Math.max(...xs) + WALK_REACH_CM, maxY: Math.max(...ys) + WALK_REACH_CM };
  const faces: (FaceItem & { readonly item: ItemRef; readonly home: number })[] = [];
  for (const level of LV) {
    if (level < Math.min(...vs.map((v) => L[v]))) continue;
    for (const f of query(p, t.key, level, box, { faces: true }).faces) {
      if (!faceWalk(p, level, f).some((ring) => ring.some((g) => vs.includes(p.halfEdges.origin[g])))) continue;
      const item: ItemRef = { kind: ITEM_FACE, level, slot: f };
      faces.push({ level, f, item, home: homeOf(p, item) });
    }
  }
  const runs = new Map<number, { readonly g: HalfEdgeId; readonly item: ItemRef; readonly home: number }>();
  for (const g of moving) {
    const item: ItemRef = { kind: ITEM_EDGE, level: p.halfEdges.level[g >> 1] as Level, slot: routeHandlePair(p, g) };
    if (!runs.has(item.slot)) runs.set(item.slot, { g, item, home: homeOf(p, item) });
  }
  const homes = moved.map((v) => homeOf(p, { kind: ITEM_VERTEX, level: L[v] as Level, slot: v }));
  write(faces);
  const change = (item: ItemRef, homeBefore: number): void => {
    indexChange(p, item);
    t.journal.changed.push({ item, homeBefore, successor: item });
  };
  moved.forEach((v, i) => change({ kind: ITEM_VERTEX, level: L[v] as Level, slot: v }, homes[i]));
  // A run whose lower end changed has another handle: the old items out before the new ones go in.
  const fresh: ItemRef[] = [];
  for (const { g, item, home } of runs.values()) {
    const slot = routeHandlePair(p, g);
    if (slot === item.slot) {
      change(item, home);
      continue;
    }
    indexDelete(p, item);
    t.journal.changed.push({ item, homeBefore: home, successor: null });
    fresh.push({ ...item, slot });
  }
  for (const item of fresh) indexAdd(p, item);
  for (const { level, f, item, home } of faces) {
    change(item, home);
    t.log.faces[level].changed.push(f);
    if (p.faces[level].owner[f] >= 0) t.log.owners.add(idOf(p, p.faces[level].owner[f]));
  }
}

/** Notes what a seat changed at v for the commit's rows and record; `rings`: the vertices whose one-rings changed with it. */
function noteSeat(t: OpenTx, v: VertexId, moved: boolean, rings: VertexId[]): void {
  const p = t.plat;
  if (moved) t.log.moved.push(v);
  t.log.vertices.push(v);
  for (const g of outgoing(p, v)) {
    rings.push(dest(p, g));
    t.log.pairs.push(g >> 1);
    for (const r of rowsOn(p, 'edge', g)) noteRow(t, p.roles.kind[r], p.roles.entity[r], p.roles.ordinal[r]);
  }
}

/** Writes a planned seat for a breach of the vertex v: the half-edges it moved, leaving the vertex that stays, or null when the batch's work limit is now exceeded or a finer face lies in no part: the seat is then to be undone. */
function writeSeat(t: OpenTx, s: Seat, v: VertexId, rings: VertexId[]): readonly HalfEdgeId[] | null {
  const p = t.plat;
  const onEdge = s.split >= 0;
  // The level of the finer of the two: the short edge's, and the coarsest whose faces it divides.
  const finer = s.gone ?? -1;
  const n = (finer >= 0 ? Math.min(...outgoing(p, finer).map((h) => p.halfEdges.level[h >> 1])) : p.halfEdges.level[s.split >> 1]) as Level;
  // The records that hold the strip between the two, finest first.
  const from = s.gone ?? v;
  const [ox, oy] = [s.x - p.vertices.x[from], s.y - p.vertices.y[from]];
  const holds = ([4, 3, 2, 1, 0] as const).filter((l) => l >= n).flatMap((level): FaceItem[] => {
    const g = towards(p, from, ox, oy, level);
    const f = g >= 0 ? recordLeftOf(t, level, g) : -1;
    return f >= 0 ? [{ level, f }] : [];
  });
  check(holds.some(({ level }) => level === n), `the strip beside a stranger lies in an L${n} record`);
  // The vertex on the edge.
  let made: VertexId = -1;
  if (onEdge) {
    const level = (finer >= 0 ? p.vertices.level[finer] : p.halfEdges.level[s.split >> 1]) as Level;
    const sub = routeRun(p, s.split).halfEdges.find((g) => g >> 1 === s.split >> 1) as HalfEdgeId;
    made = applySplitPlan(atLevel(t, level), { kind: 'new', at: { x: s.x as Cm, y: s.y as Cm }, sub, row: null, warnings: [] });
  }
  // The one that goes and the one that stays: a vertex seated on an edge keeps its own slot, the new one is freed.
  const [gone, keep] = finer >= 0 ? (onEdge ? [made, finer] : [finer, s.keep as VertexId]) : [made, s.keep as VertexId];
  addWarning(t.warnings, 'W_ATTRACTED', { x: p.vertices.x[finer >= 0 ? finer : v] as Cm, y: p.vertices.y[finer >= 0 ? finer : v] as Cm });
  const h = linkEdge(p, gone, keep, n);
  if (!walkAgain(t, h, n, holds)) return null;
  const L = p.vertices.level;
  const moving = (finer >= 0 && onEdge ? outgoing(p, keep) : outgoing(p, gone)).filter((g) => g >> 1 !== h >> 1);
  rewrite(t, [gone, keep], moving, finer >= 0 && onEdge ? [keep] : [], (faces) => {
    const goneItem: ItemRef = { kind: ITEM_VERTEX, level: L[gone] as Level, slot: gone };
    const goneHome = homeOf(p, goneItem);
    indexDelete(p, goneItem);
    t.journal.changed.push({ item: goneItem, homeBefore: goneHome, successor: null });
    if (finer >= 0 && onEdge) {
      setVerticesX(p, keep, p.vertices.x[gone]);
      setVerticesY(p, keep, p.vertices.y[gone]);
      setVerticesFlags(p, keep, p.vertices.flags[keep] | p.vertices.flags[gone]);
    }
    fuse(t, h, faces);
  });
  markOwn(t, keep, moving);
  noteSeat(t, keep, finer >= 0 && onEdge, rings);
  return moving;
}

/**
 * Seats the vertex v, which stands inside a coarser run, again on that run's route: at the placement rule's first point for
 * its foot that fits in the view of v's own level, its other edges with it, and what stands on those after it (`follow`).
 * False where there is no such point or finer content is in the way of it; the batch is then to be put back.
 */
function reseat(t: OpenTx, v: VertexId, rings: VertexId[]): boolean {
  const p = t.plat;
  const { x: X, y: Y } = p.vertices;
  const l = p.vertices.level[v] as Level;
  const [a, b] = routeEnds(p, v);
  const finer = outgoing(p, v).filter((h) => p.halfEdges.level[h >> 1] >= l);
  const at = (m: Level, q: { x: number; y: number }): boolean => {
    const to = around(p, v, m);
    return fits(t, m, { x: X[v], y: Y[v] }, to, q.x, q.y, new Set([...to, v]), new Set([v]), a, b);
  };
  for (const q of pointsOn(t, footOnSegment(X[a], Y[a], X[b], Y[b], X[v], Y[v]), a, b)) {
    if (!at(l, q)) continue;
    if (!at(4, q)) return false;
    rewrite(t, [v], finer, [v], () => {
      setVerticesX(p, v, q.x);
      setVerticesY(p, v, q.y);
    });
    noteSeat(t, v, true, rings);
    return follow(t, finer, rings);
  }
  return false;
}

/** The two ends of the route of the coarser run v stands inside. */
function routeEnds(p: Plat, v: VertexId): [VertexId, VertexId] {
  const h = outgoing(p, v).find((g) => p.halfEdges.level[g >> 1] < p.vertices.level[v]);
  check(h !== undefined, 'a vertex seated again stands inside a coarser run');
  const run = routeRun(p, h).halfEdges;
  return [p.halfEdges.origin[run[0]], dest(p, run[run.length - 1])];
}

/**
 * After the origin of the half-edges `moved` moved, and those edges with it: every finer vertex inside a run one of them
 * begins and now more than 0.71 cm off its route is seated on it again (§3.6 *Re-seats*), coarsest first, then by lattice
 * position. The other runs that end there kept their routes, and what earlier changes left farther off them stays. False
 * where one cannot be seated.
 */
function follow(t: OpenTx, moved: readonly HalfEdgeId[], rings: VertexId[]): boolean {
  const p = t.plat;
  const on = new Set<VertexId>();
  for (const h of moved) {
    const l = p.halfEdges.level[h >> 1] as Level;
    const end = viewEnd(p, h, l);
    for (let g = h; dest(p, g) !== end; g = onward(p, g, l)) on.add(dest(p, g));
  }
  const order = [...on].sort((a, b) => p.vertices.level[a] - p.vertices.level[b] || compareVertices(p, a, b));
  return order.every((w) => nearSegment(p, w, ...routeEnds(p, w)) || reseat(t, w, rings));
}

/** Runs one seat whole or not at all: `write` false puts the batch, and `rings`, back to where they stood. Returns whether it stands. */
function whole(t: OpenTx, rings: VertexId[], write: () => boolean): boolean {
  const save = opSave(t);
  const [moved, noted] = [t.log.moved.length, rings.length];
  if (write()) return true;
  rollback(t, save, err('E_INVARIANT', 'a seat that does not fit'));
  t.log.moved.length = moved;
  rings.length = noted;
  return false;
}

/**
 * Seats again every vertex the batch's split restorations made finer, now of level l, that stands more than two hot pixels
 * (1.42 cm, two roundings: its own and its route's) off its route as the batch leaves it (§3.10's placement bound, Q303).
 * Several neighbours that leave in one batch can take the route that far from it. By lattice position (y, then x). One
 * that cannot be seated stays where it stands, and the suite's row names it.
 */
function seatRestored(t: OpenTx, l: Level, rings: VertexId[]): void {
  const p = t.plat;
  const vs = [...new Set(t.log.demotedVertices)].filter((v) => isVertexLive(p, v) && p.vertices.level[v] === l && inCoarserRun(p, v));
  for (const v of vs.sort((a, b) => compareVertices(p, a, b))) if (!nearSegment(p, v, ...routeEnds(p, v), 2)) whole(t, rings, () => reseat(t, v, rings));
}

/**
 * Seats the strangers whose finer party is of level l (see the module comment), one at a time, the first breach of the
 * level-l view first; the breaches are read again after each, so a stranger another seat has freed stays where it is. A
 * breach without a seat is left, and not asked again; the commit's clearance row refuses the batch where the arena breaks
 * it.
 */
function seatStrangers(t: OpenTx, l: Level, rings: VertexId[]): void {
  const passed = new Set<string>();
  for (;;) {
    const breach = viewBreaches(t, l).find(({ v, a, b }) => !passed.has(`${v}:${a}:${b}`));
    if (breach === undefined) return;
    const s = seatOf(t, breach, l);
    const done = s !== null && s !== 'blocked' && whole(t, rings, () => {
      const moved = writeSeat(t, s, breach.v, rings);
      return moved !== null && follow(t, moved, rings);
    });
    if (t.work.total > t.workLimit) return;
    if (!done) passed.add(`${breach.v}:${breach.a}:${breach.b}`);
  }
}

/** The commit's seats for finer content a removal left out of place (see the module comment): coarsest level first, at each the restored vertices, then the strangers. A batch that removed no edge and made no vertex finer (an insertion, a warp) has none. */
export function seatFiner(t: OpenTx): void {
  if (t.log.edgesRemoved === 0 && t.log.demotedVertices.length === 0) return;
  const rings: VertexId[] = [];
  for (const l of LV) {
    if (l < t.level) continue;
    seatRestored(t, l, rings);
    if (t.work.total <= t.workLimit) seatStrangers(t, l, rings);
    if (t.work.total > t.workLimit) return;
  }
  // After the last seat: the clearance row reads them, no seat's choice does (a finer neighbour would take part in it).
  t.log.vertices.push(...rings);
}
