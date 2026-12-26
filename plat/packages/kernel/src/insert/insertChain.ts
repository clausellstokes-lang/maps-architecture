// insertChain(tx, points, roles, cls, opts) → ChainInsert (§3.4; §3.6 *Attraction* steps 1 – 5; §3.4 *The doors*;
// §2.2 rule 5's knots). M0-a-05.
//
// The door for chains (§3.4, §3.6 steps 1 – 5), the one door for new edges in a plat. Step 1 snaps and decimates the
// chain and splits it into simple runs (`decimate`, M0-a-04; this op reports its merges' W_ATTRACTED when the chain goes
// on, C-0170 (2)). Then run by run — the part already inserted counting as existing geometry for its later parts —
// step 2 lands each vertex: the nearest vertex within `attractCm`, the nearest edge's endpoint, a split at the placement
// point, or (candidate (b)) a finer vertex on that route, promoted; a vertex attraction brought within `minEdge` of the
// previous one merges into it (W_ATTRACTED); a vertex both of whose segments cross one existing edge within `minEdge` of
// each other — the chain's own acute corner — moves onto that edge (wedge routing, W_WEDGE_ROUTED). Each segment is
// routed by steps 3 – 4 (`snapRound`) under the readings in order — the design route, the strict routes, the route along
// existing edges, the endpoint route, the route across a sliver, the anchored route (`routeOne`), the split route — each
// judged whole against §3.10's clearance and the fidelity bound: within 2 · √2 · `attractCm` of the input segment,
// Hausdorff both ways (`FIDELITY_SQ`, `inFidelity`). A segment no reading keeps is refused E_INVARIANT — or, for an
// optional chain whose routes keep clearance only beyond the bound, E_BELOW_MIN_EDGE naming the bound — counted by
// B-FUZZ against its caps; before an E_INVARIANT stands, an end that is a free vertex the op just placed is re-landed
// onto an existing vertex within √2 · `attractCm` (W_PLACED, C-0209). Step 5 re-walks the faces incident to the new
// edges (`rewalk`). The knot rows (`opts.knots`) go onto the vertices their points became — a knot that attraction
// lands on an existing vertex is carried to it (§3.4) — and every new and shared edge carries the chain's rows at the
// batch's level.
//
// `ChainInsert.placed` names, per input point in input order, the vertex it became after snapping, attraction and
// sharing (§3.4); valid until the next commit. A mandatory chain never fails for a precision reason: only §3.1's
// non-precision codes reject it — E_DEGENERATE `empty` (step 1), E_KEPT (finer geometry is kept content, C-0177 (4)),
// E_LEVEL, E_OUT_OF_RANGE, E_WORK_LIMIT — beside the counted E_INVARIANT; an acute corner commits with its warning, and
// a wedge route beyond the wedge cap is not taken (its crossings are placed in turn, C-0202 (3)). An optional chain is
// also refused E_BELOW_MIN_EDGE (step 1's collapse, a collapse by attraction, a wedge route beyond `attractCm`, a route
// beyond the bound) and E_BELOW_MIN_ANGLE (§3.6 *Chain classes*).
//
// The passes (`insertChain`): the first is the router; a chain it refuses E_INVARIANT is tried again with the anchored
// and split readings; a chain the second pass refuses for the bound gets the third and fourth passes, whose in-bound
// landings keep a far endpoint fallback within the bound (`ctx.strip`; the fourth tries step 2's free spot first). The
// first pass's refusal other than E_INVARIANT, and the second pass's other than one for the bound, are final; otherwise
// only a later pass's commit replaces the refusal before it, so a chain the third and fourth passes refuse too keeps the
// second pass's code. A chain still refused for the bound then gets the fifth pass (round S14: every reading held to the
// bound of the segment's own input), whose last reading of a segment is the port route (round S18, `portRoute`): a search
// over the vertices, the seats and the ends' landings within the bound (an end step 2 puts onto a standing vertex: that
// vertex alone, round S22), seats nearer than `minEdge` to another run placed
// together with their neighbours on it. A chain above L0 with a point farther than the bound outside every L0 face is
// refused E_LEVEL instead (`beyondL0`; §2.2 rule 2). A refusal for the bound names its class (§13.1 (3): the provenance of the design route's
// farthest vertex, `refusalClass`; KI-1's residual, notBuilt #2 at M4), and an optional chain's names the class's
// precision rules that stopped the in-bound passes. A route never re-enters a vertex already on its path (item 130
// (d): cut back there, snapRound.ts); a later segment whose route retraces an edge of the chain's path before it is cut
// back to a vertex of that path near its start's input point (`cutBack`, the passes watching the path; C-0423 (1)),
// and a chain no cut back routes is routed as before (notBuilt #3, M4: every retrace of the chain's own path the cut
// back does not route; round S12 builds its forms (3) – (5) and form (1) within the corner bound, its residual two forms
// in C-0424 (3) as C-0456 amends it). A ring's seam is walked again from another point (`walk`, SEAM); an open chain's
// END whose placement falls back beyond the bound stays on the edge it meets where a vertex can stand there within it
// (`endLanding`; Q104, N-63 (2)). A chain given again under a key of one chain
// per entity whose run the arena carries is that run (item 130 (e): its points land on the run's vertices within √2 ·
// `attractCm`, its segments follow the run, `ownWalk`).
//
// The op is atomic and never throws on a geometric input: every write it makes is undone on a refusal — the arena, the
// index, the journals and the transaction's warnings as they were (C-0170 (2), C-0177 (8)) — and an invariant check's
// throw inside it is refused E_INVARIANT with the check's message. The work-limit check reads `tx.workLimit`. A closed
// overlay — the transaction of a batch that committed, was rejected or threw, kept past it — is a programming error:
// the op throws at its entry, before it reads or writes anything (as `splitThrough`, C-0294). A vertex the op makes by
// splitting the chain's OWN edge — a chain point that folds back over the chain, or a step-3 join, leave or contact
// point where a later segment shares an earlier one (§3.11's collinear overlap) — is the chain's own vertex and carries
// no `split` flag (§2.2 rule 3; `ownShapeVertex`).
//
// A point of the chain that stands on ANOTHER chain's run is both: a split of that run, which keeps the flag, and the
// chain's own point. The op's last act marks it with the kernel-internal vertex row `(shape, entity)` (§2.2 rule 3, item
// 997; `writeShapeRows`), so that the other chain's removal dissolves no point of a chain that still stands; tx keeps
// and strips the row (M0-a-06). No caller writes one: `opts.knots` refuses the role.
//
// Readings: C-0177, C-0202, C-0209, C-0215, C-0217, C-0221, C-0302, C-0423.
// Rulings: N-37 – N-46, N-53, N-55, N-61 (checks/M0-spec-notes.md).
import {
  addRole,
  compareVertices,
  handleOf,
  isHalfEdgeLive,
  isVertexLive,
  MAX_ORDINAL,
  outgoing,
  pointOf,
  roleIdOf,
  roleInfo,
  rowsOfKey,
  rowsOn,
  VERTEX_SPLIT,
  type HalfEdgeId,
  type Plat,
  type RoleRow,
  type VertexId,
} from '../arena/index.js';
import { beginIndexBatch, endIndexBatch, HOT_PIXEL_CM, indexChange, indexDelete, indexOf, isItemLive, query } from '../index/index.js';
import { belowMinEdge, err, LATTICE, ok, ratio, type KernelResult, type Warning } from '../num/index.js';
import type { LatticePoint, Level } from '../types/index.js';
import { applyAttraction, planAttraction } from './attractVertex.js';
import { charge, check, classOutcome, classRefusal, cloneWarnings, foldWarnings, INSERT_ATTRACT_QUERIES, INSERT_PLACEMENT_CANDIDATES, passOn, warn, workLimitHit, type ChainClass, type InsertTx } from './classes.js';
import { placeOnRun } from './crossings.js';
import { segmentCloserThan } from './placement.js';
import { decimate, segmentsMeet, type Knot } from './decimate.js';
import { carriesRow } from './splitThrough.js';
import { outsideDetail, rewalk, TX_FACES_WALKED } from './rewalk.js';
import { clearanceBreach, crowded, portSearch, portsSpent, OVER_LIMIT, recordHolding, RETRACE_DETAIL, routeAlongExisting, share, snapRound, writeEdge, writePorts, type ClearanceBreach, type Port, type PortSearch } from './snapRound.js';
import {
  applyLanding,
  carriesOwnKey,
  chainJournal,
  FIDELITY_SQ,
  inInputBound,
  footOnSegment,
  nearestVertexWithin,
  landingPoint,
  lattice,
  onRouteOfLevel,
  ownRunOf,
  ownShapeVertex,
  pieceFrom,
  pieceOf,
  placeFree,
  planLanding,
  recordSplit,
  routeBetween,
  segmentBox,
  segmentDistance,
  squareWithin,
  withinSegment,
  type ChainCtx,
  type Piece,
  type Landing,
  type Provenance,
} from './stretch.js';
import { chainCorner, wedgeOutcome } from './wedge.js';

const ATTRACT = LATTICE.attractCm;
const ATTRACT_SQ = LATTICE.attractCm * LATTICE.attractCm;
/** The kernel's three assertion prefixes (insert's `check`, the arena's, the index's): a throw carrying one inside the op becomes E_INVARIANT, C-0215. */
const INVARIANT_THROW = /^(insert|arena|index): /;

/** §3.4's `insertChain` options: `closed`, `pinned` (decimation exemptions) and `knots` (the chain's vertex role rows). */
export interface InsertChainOpts {
  readonly closed?: boolean;
  /** Chain indices exempt from decimation (§3.6 step 1) — not the kernel's pinned flag, which only `pinVertices` sets. */
  readonly pinned?: readonly number[];
  /** Every vertex role row the chain's own vertices take, never a `shape` row; `entity` defaults to the chain's own (its first row's). */
  readonly knots?: readonly Knot[];
}

/** §3.4's `ChainInsert`. */
export interface ChainInsert {
  /** Per input point, in input order: the vertex it became after snapping, attraction and sharing; valid until the next commit. */
  readonly placed: VertexId[];
}

/** The chain's rows checked (§3.4: edge roles at the batch's level; an indexed row carries its ordinal). A programming error otherwise. */
function checkRows(roles: readonly RoleRow[]): void {
  for (const r of roles) {
    const id = roleIdOf(r.role);
    check(id >= 0, `no role named ${r.role}`);
    const info = roleInfo(id);
    check(info.kind === 'edge', `${r.role} is a vertex role: insertChain's roles are the chain's edge rows (§3.4; vertex rows are opts.knots)`);
    check(typeof r.entity === 'string' && r.entity.length > 0, 'a row names its entity by a non-empty address id');
    if (info.indexed) check(r.ordinal !== undefined, `an indexed row (${r.role}) carries its ordinal`);
    if (r.ordinal !== undefined) {
      check(Number.isInteger(r.ordinal) && r.ordinal >= 0 && r.ordinal <= MAX_ORDINAL, 'an ordinal is a u16');
      check(info.indexed || r.ordinal === 0, `role ${r.role} is not indexed: its ordinal is 0 (§2.2 rule 7)`);
    }
  }
}


/**
 * Step 2 for one chain vertex at the lattice point `pt` (see the module comment): its landing planned — vertex
 * attraction (M0-a-04's `planAttraction`), candidate (b) where that lands beside a finer vertex, the chain's own corner
 * for a free vertex, the kept-content test of a free vertex — then the merge rule against the previous vertex, then
 * written. Returns the vertex and whether it merged.
 */
export function land(ctx: ChainCtx, pt: LatticePoint, prev: VertexId, prevPt: LatticePoint | null, nextPt: LatticePoint | null): KernelResult<{ vertex: VertexId; merged: boolean }> {
  const { tx, p, n } = ctx;
  const merges = (target: LatticePoint): boolean => prev >= 0 && belowMinEdge(p.vertices.x[prev], p.vertices.y[prev], target.x, target.y);
  const merged = (): KernelResult<{ vertex: VertexId; merged: boolean }> => {
    warn(tx, ctx.warnings, 'W_ATTRACTED', pt);
    return ok({ vertex: prev, merged: true });
  };
  // The third and fourth passes (C-0217): an in-bound landing in place of a far fallback (W_PLACED, W_ATTRACTED).
  const landInBound = (l: InBoundLanding): KernelResult<{ vertex: VertexId; merged: boolean }> => {
    if (merges(l.kind === 'free' ? l.at : landingPoint(p, l))) return merged();
    let v: VertexId;
    if (l.kind === 'free') {
      v = placeFree(ctx, l.at);
      warn(tx, ctx.warnings, 'W_PLACED', l.at);
    } else v = applyLanding(ctx, l);
    warn(tx, ctx.warnings, 'W_ATTRACTED', pt);
    return ok({ vertex: v, merged: false });
  };
  // A chain given again under a key that already carries a run (item 130 (e)): a point within √2 · attractCm of a vertex
  // of that run lands on it — the bound its first insertion moved it by.
  if (ctx.own != null) {
    const o = nearestOwn(ctx, pt);
    if (!o.ok) return passOn(o);
    if (o.value >= 0) {
      if (o.value === prev || merges(pointOf(p, o.value))) return merged();
      if (p.vertices.x[o.value] !== pt.x || p.vertices.y[o.value] !== pt.y) warn(tx, ctx.warnings, 'W_ATTRACTED', pt);
      return ok({ vertex: o.value, merged: false });
    }
  }
  const plan = planAttraction(tx, pt);
  if (!plan.ok) {
    if (plan.code !== 'E_LEVEL') return passOn(plan);
    // Candidate (b): the vertex lands on a route beside a finer vertex (C-0169 (5), (6) left it here).
    const l = landBesideFiner(ctx, pt);
    if (!l.ok) return passOn(l);
    if (l.value.kind === 'vertex' && l.value.onto === 'fallback') {
      const inBound = stepTwoStrip(ctx, pt, l.value.vertex, prevPt, nextPt);
      if (!inBound.ok) return passOn(inBound);
      if (inBound.value !== null) return landInBound(inBound.value);
    }
    if (merges(landingPoint(p, l.value))) return merged();
    const v = applyLanding(ctx, l.value);
    if (p.vertices.x[v] !== pt.x || p.vertices.y[v] !== pt.y) warn(tx, ctx.warnings, 'W_ATTRACTED', pt);
    return ok({ vertex: v, merged: false });
  }
  const pl = plan.value;
  // A split's sub-edge keeps clearance at its own ends by the placement rule's (iii) (C-0284): a sub-edge that cannot
  // gives the endpoint fallback, a split onto an existing vertex — which the third and fourth passes keep in bound.
  if (pl.kind === 'split' && pl.split.kind === 'existing') {
    const inBound = stepTwoStrip(ctx, pt, pl.split.vertex, prevPt, nextPt);
    if (!inBound.ok) return passOn(inBound);
    if (inBound.value !== null) return landInBound(inBound.value);
  }
  if (pl.kind !== 'free') {
    if (merges(pl.at)) return merged();
    const a = applyAttraction(tx, pl);
    if (!a.ok) return passOn(a);
    if (pl.kind === 'split' && pl.split.kind === 'new') {
      recordSplit(ctx, pl.split.sub, a.value.kind === 'free' ? -1 : a.value.vertex);
      if (a.value.kind !== 'free') ownShapeVertex(ctx, pl.split.sub, a.value.vertex);
    }
    foldWarnings(ctx.warnings, a.warnings);
    check(a.value.kind !== 'free', 'an attraction plan that is not free lands on a vertex');
    return ok({ vertex: a.value.vertex, merged: false });
  }
  // A free vertex: the chain's own acute corner over an existing edge first (step 4's second case).
  if (prevPt !== null && nextPt !== null) {
    const cc = chainCorner(ctx, prevPt, pt, nextPt);
    if (!cc.ok) return passOn(cc);
    if (cc.value !== null) {
      const l = planLanding(tx, cc.value.piece, cc.value.foot.x, cc.value.foot.y);
      if (!l.ok) return passOn(l);
      const at = landingPoint(p, l.value);
      const move = Math.sqrt((at.x - pt.x) * (at.x - pt.x) + (at.y - pt.y) * (at.y - pt.y));
      const w = wedgeOutcome(ctx, move, at);
      if (!w.ok) return passOn(w);
      if (w.value) {
        if (merges(at)) return merged();
        return ok({ vertex: applyLanding(ctx, l.value), merged: false });
      }
      // Beyond 2 · √2 · attractCm a mandatory chain's corner stays where it is: the router places its crossings in turn
      // (C-0202 (3)).
    }
  }
  // Kept content round a free vertex (§3.3): a finer vertex on a route of level ≤ n within attractCm is candidate (b);
  // any other finer geometry within attractCm, or a finer face record round it, refuses E_KEPT.
  const kept = finerNear(ctx, pt);
  if (!kept.ok) return passOn(kept);
  if (kept.value !== null) {
    if (merges(pointOf(p, kept.value))) return merged();
    applyLanding(ctx, { kind: 'vertex', vertex: kept.value, onto: 'finer', warnings: [] });
    warn(tx, ctx.warnings, 'W_ATTRACTED', pt);
    return ok({ vertex: kept.value, merged: false });
  }
  return ok({ vertex: placeFree(ctx, pt), merged: false });
}

/**
 * The vertex of the chain's own run (`ctx.own`, item 130 (e)) nearest the point within √2 · `attractCm` of it (ties y then
 * x), still live and of level ≤ n; −1 when none. One index query (`insert.attractQueries`).
 */
function nearestOwn(ctx: ChainCtx, pt: LatticePoint): KernelResult<VertexId> {
  const { tx, p, n } = ctx;
  const own = ctx.own;
  if (own == null) return ok(-1);
  const X = p.vertices.x;
  const Y = p.vertices.y;
  if (!charge(tx, INSERT_ATTRACT_QUERIES, 1)) return workLimitHit(INSERT_ATTRACT_QUERIES);
  let best = -1;
  let bestD = Infinity;
  for (const v of query(p, tx.key, n, segmentBox(pt.x, pt.y, pt.x, pt.y, Math.ceil(Math.sqrt(RELAND_SQ))), { vertices: true }).vertices) {
    if (!own.vertices.has(v) || p.vertices.level[v] > n) continue;
    const d = (X[v] - pt.x) * (X[v] - pt.x) + (Y[v] - pt.y) * (Y[v] - pt.y);
    if (d > RELAND_SQ) continue;
    if (d < bestD || (d === bestD && (Y[v] < Y[best] || (Y[v] === Y[best] && X[v] < X[best])))) {
      best = v;
      bestD = d;
    }
  }
  return ok(best);
}

/**
 * The walk along the chain's own run from a to b (item 130 (e): "its segments follow the run between two landings"): the
 * shortest path by length over level-≤ n route pieces carrying one of the chain's keys, through vertices within the
 * fidelity bound of the input segment pa → pb (ties by the vertex's lattice position, y then x), as its pieces in order;
 * null when the run joins them by no such path. Each vertex expanded is charged to `insert.attractQueries`. Nothing
 * written.
 */
function ownWalk(ctx: ChainCtx, a: VertexId, b: VertexId, pa: LatticePoint, pb: LatticePoint): KernelResult<HalfEdgeId[][] | null> {
  const { tx, p, n } = ctx;
  const own = ctx.own;
  if (own == null) return ok(null);
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const dist = new Map<VertexId, number>([[a, 0]]);
  const via = new Map<VertexId, { readonly from: VertexId; readonly path: HalfEdgeId[] }>();
  const done = new Set<VertexId>();
  for (;;) {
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
    for (const h of outgoing(p, u)) {
      if (p.halfEdges.level[h >> 1] > n || !carriesOwnKey(p, own, h)) continue;
      const pc = pieceFrom(p, h, n);
      const w = pc.w;
      if (done.has(w) || !inInputBound(pa, pb, X[w], Y[w])) continue;
      const dw = du + Math.sqrt((X[w] - X[u]) * (X[w] - X[u]) + (Y[w] - Y[u]) * (Y[w] - Y[u]));
      const known = dist.get(w);
      if (known === undefined || dw < known) {
        dist.set(w, dw);
        via.set(w, { from: u, path: pc.path });
      }
    }
  }
  if (!dist.has(b) || a === b) return ok(null);
  const pieces: HalfEdgeId[][] = [];
  for (let v = b; v !== a; ) {
    const step = via.get(v);
    check(step !== undefined, 'a walk along the own run reaches back to its start');
    pieces.push(step.path);
    v = step.from;
  }
  return ok(pieces.reverse());
}

/**
 * Step 2's edge attraction where the foot stands beside a finer vertex (candidate (b)): the nearest level-n route piece
 * within `attractCm` (its foot inside it; ties by the query's canonical order), then its landing (`planLanding`: the
 * endpoint rule, the finer vertex promoted, or the placement). Nothing written.
 */
function landBesideFiner(ctx: ChainCtx, pt: LatticePoint): KernelResult<Landing> {
  const best = nearestPiece(ctx, pt);
  if (!best.ok) return passOn(best);
  check(best.value !== null, 'a landing refused E_LEVEL stands within attractCm of a route piece');
  const pc = best.value;
  const X = ctx.p.vertices.x;
  const Y = ctx.p.vertices.y;
  // The vertex's foot on the piece: the endpoint rule reads it (§3.6 step 2); planLanding re-projects it on the run's
  // own-level route for the placement.
  const foot = footOnSegment(X[pc.a], Y[pc.a], X[pc.b], Y[pc.b], pt.x, pt.y);
  return planLanding(ctx.tx, pc, foot.x, foot.y);
}

/**
 * The nearest level-n route piece within `attractCm` of the point, its foot strictly inside it, or null: a piece a–b at
 * orientation o from the point replaces the best so far, c–d at o', when o² · |cd|² < o'² · |ab|² — exact, cross-
 * multiplied, strict, so of two equally near the first in the query's canonical order. One index query (`insert.attractQueries`). attractVertex.ts's `nearestRoutePiece` reads the same
 * pieces but ranks by the rounded quotient o² ÷ |ab|², which can differ on near-ties and past 2⁵³, so step 2's landing
 * beside a finer vertex keeps this comparison (C-0321 (5)).
 */
export function nearestPiece(ctx: ChainCtx, pt: LatticePoint): KernelResult<Piece | null> {
  const { tx, p, n } = ctx;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  if (!charge(tx, INSERT_ATTRACT_QUERIES, 1)) return workLimitHit(INSERT_ATTRACT_QUERIES);
  const box = { minX: pt.x - ATTRACT, minY: pt.y - ATTRACT, maxX: pt.x + ATTRACT, maxY: pt.y + ATTRACT };
  let best: ReturnType<typeof pieceOf> | null = null;
  let bestO2 = 0;
  let bestL2 = 1;
  for (const h of query(p, tx.key, n, box, { edges: true }).edges) {
    const pc = pieceOf(p, h, n);
    const ux = X[pc.b] - X[pc.a];
    const uy = Y[pc.b] - Y[pc.a];
    const l2 = ux * ux + uy * uy;
    const dot = (pt.x - X[pc.a]) * ux + (pt.y - Y[pc.a]) * uy;
    if (!(dot > 0 && dot < l2)) continue;
    const o = ux * (pt.y - Y[pc.a]) - uy * (pt.x - X[pc.a]);
    if (o * o > ATTRACT_SQ * l2) continue;
    if (best === null || o * o * bestL2 < bestO2 * l2) {
      best = pc;
      bestO2 = o * o;
      bestL2 = l2;
    }
  }
  return ok(best);
}

/** The 16 directions `freeSpot` searches along (integer vectors, every 22.5° to within a degree). */
const FREE_DIRS: readonly (readonly [number, number])[] = [
  [1, 0], [12, 5], [1, 1], [5, 12], [0, 1], [-5, 12], [-1, 1], [-12, 5], [-1, 0], [-12, -5], [-1, -1], [-5, -12], [0, -1], [5, -12], [1, -1], [12, -5],
];

/** The third pass's step-2 landing: an existing vertex or a split (`Landing`), or a free vertex of the chain's own at `at`. */
type InBoundLanding = Landing | { readonly kind: 'free'; readonly at: LatticePoint };

/**
 * The free spot for a chain point at `pt` (C-0217): the lattice point nearest `pt` within the fidelity bound (ties y then
 * x) where a free vertex of the chain's own keeps §3.10's clearance — at least `minEdge` from every vertex and every edge
 * — and the kept-content rule (no finer vertex or edge within `attractCm`, no finer face record holding it); null when
 * none does. One index query (`insert.attractQueries`), each point tried charged to `insert.placementCandidates`.
 * Nothing written.
 */
export function freeSpot(ctx: ChainCtx, pt: LatticePoint): KernelResult<LatticePoint | null> {
  // The points tried: pt itself, then along 16 directions every centimetre out to the bound — nearest first (ties y then
  // x), each once — so a spot just beyond a strip's far side is found without testing every lattice point of the disc.
  const spots = freeSpots(ctx, pt, raysFrom(pt), 1);
  if (!spots.ok) return passOn(spots);
  return ok(spots.value.length > 0 ? spots.value[0] : null);
}

/** The lattice points along FREE_DIRS from pt, every centimetre out to the bound, nearest first (ties y then x), each once. */
function raysFrom(pt: LatticePoint): readonly LatticePoint[] {
  const seen = new Set<string>();
  const pts: { x: number; y: number; d: number }[] = [];
  for (let k = 0; k <= Math.floor(BOUND); k++) {
    for (const [ux, uy] of FREE_DIRS) {
      const len = Math.sqrt(ux * ux + uy * uy);
      const sx = ratio(k * ux, len, 'length');
      const sy = ratio(k * uy, len, 'length');
      check(sx.ok && sy.ok, 'a search direction has a length of at least 1');
      const x = pt.x + Math.floor(sx.value + 0.5);
      const y = pt.y + Math.floor(sy.value + 0.5);
      const d = (x - pt.x) * (x - pt.x) + (y - pt.y) * (y - pt.y);
      const key = `${x},${y}`;
      if (d > FIDELITY_SQ || seen.has(key)) continue;
      seen.add(key);
      pts.push({ x, y, d });
    }
  }
  pts.sort((u, w) => u.d - w.d || u.y - w.y || u.x - w.x);
  return pts.map((q) => lattice(q.x, q.y));
}

/**
 * `freeSpot`'s test over a list of points round `pt` (within the bound of it), in its order: the first `most` where a free
 * vertex of the chain's own keeps clearance and the kept-content rule; with `thin`, none stands `crowded` by those before it
 * (the port route's landings, thinner away from pt).
 */
function freeSpots(ctx: ChainCtx, pt: LatticePoint, pts: readonly LatticePoint[], most: number, thin = false): KernelResult<LatticePoint[]> {
  const { tx, p, n } = ctx;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const L = p.vertices.level;
  const O = p.halfEdges.origin;
  const r = Math.floor(BOUND);
  if (!charge(tx, INSERT_ATTRACT_QUERIES, 1)) return workLimitHit(INSERT_ATTRACT_QUERIES);
  const near = query(p, tx.key, 4, segmentBox(pt.x, pt.y, pt.x, pt.y, r + ATTRACT), { vertices: true, edges: true });
  const edges = near.edges.map((h) => [O[h], O[h ^ 1], p.halfEdges.level[h >> 1]] as const);
  const out: LatticePoint[] = [];
  for (const q of pts) {
    if (out.length >= most) break;
    if (thin && crowded(out, q, Math.sqrt((q.x - pt.x) * (q.x - pt.x) + (q.y - pt.y) * (q.y - pt.y)))) continue;
    if (!charge(tx, INSERT_PLACEMENT_CANDIDATES, 1)) return workLimitHit(INSERT_PLACEMENT_CANDIDATES);
    let fine = true;
    for (const v of near.vertices) {
      const d = (X[v] - q.x) * (X[v] - q.x) + (Y[v] - q.y) * (Y[v] - q.y);
      if (belowMinEdge(X[v], Y[v], q.x, q.y) || (L[v] > n && d <= ATTRACT_SQ)) {
        fine = false;
        break;
      }
    }
    if (!fine) continue;
    for (const [u, w, m] of edges) {
      if (m > n ? withinSegment(q.x, q.y, X[u], Y[u], X[w], Y[w], ATTRACT) : segmentCloserThan(q.x, q.y, X[u], Y[u], X[w], Y[w], LATTICE.minEdgeCm)) {
        fine = false;
        break;
      }
    }
    if (!fine) continue;
    if (n < 4) {
      const held = recordHolding(ctx, n + 1, 2 * q.x, 2 * q.y);
      if (held === OVER_LIMIT) return workLimitHit(TX_FACES_WALKED);
      if (held >= 0) continue;
    }
    out.push(lattice(q.x, q.y));
  }
  return ok(out);
}

/** The reach of the third pass's in-bound placements: the fidelity bound, 2 · √2 · `attractCm`. */
const BOUND = Math.sqrt(FIDELITY_SQ);

/**
 * The third and fourth passes for step 2 (C-0217; `ctx.strip`): a chain vertex at `pt` whose landing is the placement
 * rule's endpoint fallback `v` beyond the fidelity bound of `pt` — no route through `v` can keep the bound — lands within
 * the bound instead,
 * by the first of these that finds a place (the first reading in this order, the second with the free spot first):
 * across the thin strip — on a level-n route piece within the bound of `pt` (nearest first), the far side's sub-edge left
 * out of (iii): an edge the chain's segment from `prevPt` or to `nextPt` crosses there, which the router then joins to
 * the new vertex (`placeOnRun`, within `attractCm`, then within the bound); the nearer to `pt` of the nearest piece's
 * nearest qualifying point within the bound and the nearest existing vertex of level ≤ n within it; a free spot
 * (`freeSpot`). Every one reports W_PLACED. Null outside the third pass, when `v` is within the bound, or when nothing
 * qualifies. Nothing written; refuses only E_WORK_LIMIT.
 */
function stepTwoStrip(ctx: ChainCtx, pt: LatticePoint, v: VertexId, prevPt: LatticePoint | null, nextPt: LatticePoint | null): KernelResult<InBoundLanding | null> {
  // The third and fourth passes (`ctx.strip`), and the fifth (`ctx.fifth`, round S14) in the third's order.
  if ((ctx.strip ?? ctx.fifth ?? null) === null) return ok(null);
  const { tx, p, n } = ctx;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  if ((X[v] - pt.x) * (X[v] - pt.x) + (Y[v] - pt.y) * (Y[v] - pt.y) <= FIDELITY_SQ) return ok(null);
  const admit = (qx: number, qy: number): boolean => (qx - pt.x) * (qx - pt.x) + (qy - pt.y) * (qy - pt.y) <= FIDELITY_SQ;
  // The edges round pt (every level: clearance reads them all) and the level-n route pieces within the bound of pt.
  if (!charge(tx, INSERT_ATTRACT_QUERIES, 2)) return workLimitHit(INSERT_ATTRACT_QUERIES);
  const box = segmentBox(pt.x, pt.y, pt.x, pt.y, Math.ceil(BOUND));
  const pieces: { pc: Piece; d: number }[] = [];
  for (const h of query(p, tx.key, n, box, { edges: true }).edges) {
    const pc = pieceOf(p, h, n);
    const d = segmentDistance(pt.x, pt.y, X[pc.a], Y[pc.a], X[pc.b], Y[pc.b]);
    if (d * d <= FIDELITY_SQ) pieces.push({ pc, d });
  }
  pieces.sort((u, w) => u.d - w.d || Y[u.pc.a] - Y[w.pc.a] || X[u.pc.a] - X[w.pc.a] || Y[u.pc.b] - Y[w.pc.b] || X[u.pc.b] - X[w.pc.b]);
  // The edges a chain segment at pt crosses within the bound of pt, nearest pt first: a strip's far side.
  const crossed: { e: [VertexId, VertexId]; d: number }[] = [];
  for (const h of query(p, tx.key, 4, box, { edges: true }).edges) {
    const u = O[h];
    const w = O[h ^ 1];
    for (const q of [prevPt, nextPt]) {
      if (q === null || !segmentsMeet(pt.x, pt.y, q.x, q.y, X[u], Y[u], X[w], Y[w])) continue;
      crossed.push({ e: [u, w], d: segmentDistance(pt.x, pt.y, X[u], Y[u], X[w], Y[w]) });
      break;
    }
  }
  crossed.sort((u, w) => u.d - w.d);
  // Across the strip: the vertex on a piece near pt, the far side's sub-edge — an edge the chain crosses there, not of
  // the piece's own route — left out of (iii); the nearest piece first, within attractCm and then the bound.
  const across = (): KernelResult<Landing | null> => {
    for (const { pc } of pieces) {
      const route = routeBetween(p, pc.a, pc.b, n);
      const own = new Set<number>((route ?? []).map((h) => h >> 1));
      const partner = crossed.find((c) => {
        for (const h of outgoing(p, c.e[0])) if (O[h ^ 1] === c.e[1]) return !own.has(h >> 1);
        return false;
      });
      if (partner === undefined) continue;
      const foot = footOnSegment(X[pc.a], Y[pc.a], X[pc.b], Y[pc.b], pt.x, pt.y);
      for (const reach of [ATTRACT, BOUND]) {
        const r = placeOnRun(ctx, pc.edge, foot, { a: -1, b: -1, partner: partner.e, reach, passOver: true, admit });
        if (!r.ok) return passOn(r);
        if (r.value !== null) return ok(r.value);
      }
    }
    return ok(null);
  };
  // The nearer to pt of the nearest piece's nearest qualifying point within the bound and the nearest existing vertex of
  // level ≤ n within it (the endpoint fallback's own kind of landing, on the nearest vertex instead of the sub-edge's far
  // end).
  const nearest = (): KernelResult<Landing | null> => {
    let placed: Landing | null = null;
    if (pieces.length > 0) {
      const pc = pieces[0].pc;
      const foot = footOnSegment(X[pc.a], Y[pc.a], X[pc.b], Y[pc.b], pt.x, pt.y);
      const r = placeOnRun(ctx, pc.edge, foot, { a: -1, b: -1, partner: null, reach: BOUND, passOver: true, admit });
      if (!r.ok) return passOn(r);
      placed = r.value;
    }
    const w = nearestVertexWithin(ctx, pt, (u) => u === v);
    if (!w.ok) return passOn(w);
    if (w.value < 0) return ok(placed);
    const wd = (X[w.value] - pt.x) * (X[w.value] - pt.x) + (Y[w.value] - pt.y) * (Y[w.value] - pt.y);
    if (placed !== null) {
      const at = landingPoint(p, placed);
      if ((at.x - pt.x) * (at.x - pt.x) + (at.y - pt.y) * (at.y - pt.y) <= wd) return ok(placed);
    }
    return ok({ kind: 'vertex', vertex: w.value, onto: 'fallback', warnings: [{ code: 'W_PLACED', count: 1, at: pointOf(p, w.value) }] });
  };
  const free = (): KernelResult<InBoundLanding | null> => {
    const f = freeSpot(ctx, pt);
    if (!f.ok) return passOn(f);
    return ok(f.value === null ? null : { kind: 'free', at: f.value });
  };
  // Q104 (N-63 (2)): an END of an open chain (`ctx.chainEnd`) stays on the edge it meets — the piece step 2 attracts it
  // to, its nearest qualifying point within the bound (`edgeWithin`), or a vertex on that piece within it — before a free
  // spot, where the chain would end on a dangling tip off that edge (a kerb piece's contact, N-57 (2)).
  const onEdge = (): KernelResult<Landing | null> => {
    if (ctx.chainEnd !== true || ctx.endRules === false) return ok(null);
    const e = endLanding(ctx, pt, v, true);
    if (e.ok && e.value !== null) ctx.endRuled = true;
    return e;
  };
  // The first reading tries the strip, then the nearest landing, then a free spot; the second (a chain the first refused)
  // the free spot first. An end's edge landing (`onEdge`) comes before the free spot in each (C-0456 (1)): the first
  // reading's strip and nearest landings stand as before the round — taken first, an edge landing there moved ends the
  // reading had seated nearer and later chains were refused round them (round S12's own bands measure, seed 4).
  // The fifth pass (round S14, LINE 2, class E): every in-bound landing — the strip's far side, the nearest piece's
  // qualifying point, the end's edge landing, each existing vertex of level ≤ n within the bound, a free spot — nearest
  // first (ties y then x), at most RELAND_MAX; step 2 takes the one `ctx.fifthPick` names and records how many there
  // are, and insertChain's walk routes the segment from each in turn.
  if (ctx.fifth != null && ctx.strip == null) {
    const all: { l: InBoundLanding; at: LatticePoint; d: number }[] = [];
    const seen = new Set<string>();
    const add = (l: InBoundLanding | null): void => {
      if (l === null) return;
      const at = l.kind === 'free' ? l.at : landingPoint(p, l);
      const d = (at.x - pt.x) * (at.x - pt.x) + (at.y - pt.y) * (at.y - pt.y);
      const key = `${at.x},${at.y}`;
      if (d > FIDELITY_SQ || seen.has(key)) return;
      seen.add(key);
      all.push({ l, at, d });
    };
    for (const f of [across, nearest, onEdge, free]) {
      const r = f();
      if (!r.ok) return passOn(r);
      add(r.value);
    }
    const ws = verticesWithin(ctx, pt, (u) => u === v);
    if (!ws.ok) return passOn(ws);
    for (const w of ws.value) add({ kind: 'vertex', vertex: w, onto: 'fallback', warnings: [{ code: 'W_PLACED', count: 1, at: pointOf(p, w) }] });
    all.sort((u, w) => u.d - w.d || u.at.y - w.at.y || u.at.x - w.at.x);
    const list = all.slice(0, RELAND_MAX);
    const pick = ctx.fifthPick ?? null;
    if (pick !== null) pick.count = list.length;
    const k = pick === null ? 0 : pick.k;
    return ok(k < list.length ? list[k].l : null);
  }
  const order = ctx.strip?.variant === 1 ? [onEdge, free, nearest, across] : [across, nearest, onEdge, free];
  for (const f of order) {
    const r = f();
    if (!r.ok) return passOn(r);
    if (r.value !== null) return ok(r.value);
  }
  return ok(null);
}

/**
 * The live vertices of level ≤ n within the fidelity bound of the point, but those `skip` names, nearest first (ties y
 * then x), at most RELAND_MAX (the fifth pass's step-2 landings, round S14, LINE 2). One index query
 * (`insert.attractQueries`).
 */
function verticesWithin(ctx: ChainCtx, pt: LatticePoint, skip: (v: VertexId) => boolean): KernelResult<VertexId[]> {
  const { tx, p, n } = ctx;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  if (!charge(tx, INSERT_ATTRACT_QUERIES, 1)) return workLimitHit(INSERT_ATTRACT_QUERIES);
  const found: { v: VertexId; d: number }[] = [];
  for (const w of query(p, tx.key, n, segmentBox(pt.x, pt.y, pt.x, pt.y, Math.ceil(BOUND)), { vertices: true }).vertices) {
    if (skip(w) || p.vertices.level[w] > n) continue;
    const d = (X[w] - pt.x) * (X[w] - pt.x) + (Y[w] - pt.y) * (Y[w] - pt.y);
    if (d <= FIDELITY_SQ) found.push({ v: w, d });
  }
  found.sort((u, w) => u.d - w.d || Y[u.v] - Y[w.v] || X[u.v] - X[w.v]);
  return ok(found.slice(0, RELAND_MAX).map((f) => f.v));
}

/**
 * The landing of a chain point at `pt` on the level-n route piece step 2 attracts it to (`nearestPiece`: within
 * `attractCm`, its foot inside the piece) at the piece's nearest qualifying point within the fidelity bound of `pt` —
 * the placement rule's tests (`placeOnRun`, a candidate whose sub-edge cannot be split with clearance kept passed over;
 * W_PLACED) — or null when no point of the piece within the bound qualifies, or no piece is near (Q104, N-63 (2)).
 * Nothing written; refuses only E_WORK_LIMIT.
 */
function edgeWithin(ctx: ChainCtx, pt: LatticePoint): KernelResult<Landing | null> {
  const X = ctx.p.vertices.x;
  const Y = ctx.p.vertices.y;
  const near = nearestPiece(ctx, pt);
  if (!near.ok) return passOn(near);
  if (near.value === null) return ok(null);
  const pc = near.value;
  const foot = footOnSegment(X[pc.a], Y[pc.a], X[pc.b], Y[pc.b], pt.x, pt.y);
  const admit = (qx: number, qy: number): boolean => (qx - pt.x) * (qx - pt.x) + (qy - pt.y) * (qy - pt.y) <= FIDELITY_SQ;
  return placeOnRun(ctx, pc.edge, foot, { a: -1, b: -1, partner: null, reach: BOUND, passOver: true, admit });
}

/**
 * An END of an open chain whose placement falls back onto `v` beyond the fidelity bound (Q104, N-63 (2)): the nearer to
 * `pt` of the piece's landing within the bound (`edgeWithin`) and the nearest existing vertex of level ≤ n within it
 * other than `v` (`nearestVertexWithin`, W_PLACED) — the in-bound landing `stepTwoStrip`'s nearest reading makes, read
 * on the piece the end attracts to; null when neither exists. With `onEdge` (the end rule W's own landing, `stepTwoStrip`'s
 * `onEdge`) only a vertex ON that piece's route counts (`onPiece`): the end stays on the edge it meets, and a vertex off
 * it is left to the in-bound readings after it, as before the round (round S12's own census, C-0456 (1): the widened
 * bands family at 20261011 — a dead end's kerb part landed on the antenna's tip vertex 67.6 cm off, and the dry-run kept
 * it too deep). Nothing written; refuses only E_WORK_LIMIT.
 */
function endLanding(ctx: ChainCtx, pt: LatticePoint, v: VertexId, onEdge = false): KernelResult<Landing | null> {
  const { p } = ctx;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const e = edgeWithin(ctx, pt);
  if (!e.ok) return passOn(e);
  // The piece's landing counts only where it stands within the bound itself (a placement sent onto a sub-edge's end
  // within attractCm of its candidate may stand beyond it).
  const at = e.value === null ? null : landingPoint(p, e.value);
  const ed = at === null ? Infinity : (at.x - pt.x) * (at.x - pt.x) + (at.y - pt.y) * (at.y - pt.y);
  const edge = ed <= FIDELITY_SQ ? e.value : null;
  let piece: Piece | null = null;
  if (onEdge) {
    const near = nearestPiece(ctx, pt);
    if (!near.ok) return passOn(near);
    if (near.value === null) return ok(edge);
    piece = near.value;
  }
  const on = piece;
  const w = nearestVertexWithin(ctx, pt, (u) => u === v || (on !== null && !onPiece(p, u, on, ctx.n)));
  if (!w.ok) return passOn(w);
  if (w.value < 0) return ok(edge);
  const wd = (X[w.value] - pt.x) * (X[w.value] - pt.x) + (Y[w.value] - pt.y) * (Y[w.value] - pt.y);
  if (edge !== null && ed <= wd) return ok(edge);
  return ok({ kind: 'vertex', vertex: w.value, onto: 'fallback', warnings: [{ code: 'W_PLACED', count: 1, at: pointOf(p, w.value) }] });
}

/** Does vertex v lie on the route of the level-n piece pc — one of its ends, or a vertex of level ≤ n that splits it? */
function onPiece(p: Plat, v: VertexId, pc: Piece, n: Level): boolean {
  if (v === pc.a || v === pc.b) return true;
  return routeBetween(p, pc.a, v, n) !== null && routeBetween(p, v, pc.b, n) !== null;
}

/**
 * The finer geometry round a free vertex: the nearest finer vertex on a route of level ≤ n within `attractCm` (candidate
 * (b)), or null; E_KEPT where a finer vertex off those routes or a finer edge stands within `attractCm`, or a finer face
 * record holds the point.
 */
function finerNear(ctx: ChainCtx, pt: LatticePoint): KernelResult<VertexId | null> {
  const { tx, p, n } = ctx;
  if (n === 4) return ok(null);
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const L = p.vertices.level;
  const O = p.halfEdges.origin;
  if (!charge(tx, INSERT_ATTRACT_QUERIES, 1)) return workLimitHit(INSERT_ATTRACT_QUERIES);
  const near = query(p, tx.key, 4, segmentBox(pt.x, pt.y, pt.x, pt.y, ATTRACT), { vertices: true, edges: true });
  let best = -1;
  let bestD = Infinity;
  for (const v of near.vertices) {
    if (L[v] <= n) continue;
    const d = (X[v] - pt.x) * (X[v] - pt.x) + (Y[v] - pt.y) * (Y[v] - pt.y);
    if (d > ATTRACT_SQ) continue;
    if (!onRouteOfLevel(p, v, n)) return passOn({ code: 'E_KEPT', detail: `a chain vertex within attractCm of a finer vertex at (${X[v]}, ${Y[v]}) (kept content)` });
    if (d < bestD || (d === bestD && (Y[v] < Y[best] || (Y[v] === Y[best] && X[v] < X[best])))) {
      best = v;
      bestD = d;
    }
  }
  if (best >= 0) return ok(best);
  for (const h of near.edges) {
    if (p.halfEdges.level[h >> 1] <= n) continue;
    if (withinSegment(pt.x, pt.y, X[O[h]], Y[O[h]], X[O[h ^ 1]], Y[O[h ^ 1]], ATTRACT)) {
      return passOn({ code: 'E_KEPT', detail: `a chain vertex within attractCm of a finer edge at (${X[O[h]]}, ${Y[O[h]]}) (kept content)` });
    }
  }
  const held = recordHolding(ctx, n + 1, 2 * pt.x, 2 * pt.y);
  if (held === OVER_LIMIT) return workLimitHit(TX_FACES_WALKED);
  if (held >= 0) return passOn({ code: 'E_KEPT', detail: `a chain vertex inside a finer face at (${pt.x}, ${pt.y}) (kept content)` });
  return ok(null);
}

// ---- the shortcut over clear ground (round S22, LINE 2) -----------------------------------------------------------------

/** Is the shortcut taken? The tests turn it off, as the long way (steps 2 – 4) is their oracle; no index exports this. */
let shortcut = true;
export function setShortcut(on: boolean): void {
  shortcut = on;
}

/**
 * The index queries steps 2 – 4 charge (`insert.attractQueries`) a point on clear ground and the segment to it: one for
 * its attraction, two for step 3, one for the crossings, one for the edge's check; one more for the chain's own corner
 * at a point with a next one, and one more for finer geometry in a batch above L4.
 */
function clearCharge(n: Level, hasNext: boolean): number {
  return 5 + (hasNext ? 1 : 0) + (n < 4 ? 1 : 0);
}

/** Has the arena never held a face record finer than level n (so no walk of one is charged)? */
function nothingFiner(p: Plat, n: Level): boolean {
  for (let l = n + 1; l <= 4; l++) if (p.slots.face[l as Level].top > 0) return false;
  return true;
}

/**
 * Is the ground from prev to `q` clear, so that steps 2 – 4 would place `q` where it lies and join it to prev by one edge?
 * The step and the chain's last edge (pprev – prev, the only edge at prev) are at least 2 · `attractCm` long, the turn
 * between them is at most a right angle, and no other vertex or edge stands within `attractCm` and a centimetre of the
 * step. One index query, not charged: the caller charges what the long way does. Nothing written.
 */
function clearGround(ctx: ChainCtx, pprev: VertexId, prev: VertexId, q: LatticePoint): boolean {
  const { p, tx, n } = ctx;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  const ax = X[prev];
  const ay = Y[prev];
  const ux = X[pprev] - ax;
  const uy = Y[pprev] - ay;
  const dx = q.x - ax;
  const dy = q.y - ay;
  if (dx * dx + dy * dy < 4 * ATTRACT_SQ || ux * ux + uy * uy < 4 * ATTRACT_SQ || ux * dx + uy * dy > 0) return false;
  const h0 = p.vertices.out[prev];
  if (h0 < 0 || O[h0 ^ 1] !== pprev || p.halfEdges.next[h0 ^ 1] !== h0) return false;
  const reach = ATTRACT + 1;
  const near = query(p, tx.key, 4, segmentBox(ax, ay, q.x, q.y, reach), { vertices: true, edges: true });
  for (const v of near.vertices) {
    if (p.vertices.level[v] > n) return false;
    if (v !== prev && v !== pprev && segmentDistance(X[v], Y[v], ax, ay, q.x, q.y) <= reach) return false;
  }
  for (const h of near.edges) {
    if (h >> 1 === h0 >> 1) continue;
    const a = O[h];
    const b = O[h ^ 1];
    if (p.halfEdges.level[h >> 1] > n || segmentsMeet(ax, ay, q.x, q.y, X[a], Y[a], X[b], Y[b])) return false;
    if (segmentDistance(ax, ay, X[a], Y[a], X[b], Y[b]) <= reach || segmentDistance(q.x, q.y, X[a], Y[a], X[b], Y[b]) <= reach) return false;
    if (segmentDistance(X[a], Y[a], ax, ay, q.x, q.y) <= reach || segmentDistance(X[b], Y[b], ax, ay, q.x, q.y) <= reach) return false;
  }
  return true;
}

/** How far a free chain vertex may be re-landed (C-0209): §3.6's attracted bound √2 · attractCm, squared (exact). */
const RELAND_SQ = 2 * ATTRACT_SQ;
/** How many times a segment no route keeps in bound is halved at most (the split route, C-0215: up to four pieces). */
const SPLIT_DEPTH = 2;
/** A refusal as a callee gives it. */
type Refusal = { readonly code: Parameters<typeof passOn>[0]['code']; readonly detail: string };
/**
 * The end of the detail an optional chain's refusal for the fidelity bound carries (`routeOne`, C-0221). A message text
 * the registers and tests pin, kept as written.
 */
const BOUND_DETAIL = 'leaves the fidelity bound (N-43)';

/**
 * Is the refusal one the fidelity bound caused (C-0221)? E_INVARIANT — no route keeps §3.10 within the bound — or an
 * optional chain's E_BELOW_MIN_EDGE whose every route keeping clearance leaves the bound. The split route and the third
 * and fourth passes serve both alike, and a refusal keeps the code it was given when none of them commits. B-FUZZ's
 * `countedRefusal` (caps.ts) states the same predicate independently.
 */
export function boundRefusal(r: Refusal): boolean {
  return r.code === 'E_INVARIANT' || (r.code === 'E_BELOW_MIN_EDGE' && r.detail.includes(BOUND_DETAIL));
}
/** How many re-landing candidates one free end tries (nearest first), bounding a last resort's work. */
const RELAND_MAX = 8;
/** The port route's caps (round S18, LINE 1): an end's free landings, the paths written and judged. */
const PORT_SPOTS = 96;
const PORT_PATHS = 60;

/**
 * The re-landing candidates (C-0209) for a free chain vertex at the input point `pt` that no route reaches with clearance kept: the
 * live vertices of level ≤ n within √2 · `attractCm` of `pt` — the bound §3.6 gives an incoming vertex moved onto an
 * edge's endpoint — other than `other` (the segment's other end, −1 for none), and none standing closer than `minEdge`
 * to it without a route piece joining them (no edge could join them); nearest first, ties y then x, at most 8. One index
 * query (`insert.attractQueries`).
 */
export function relandCandidates(ctx: ChainCtx, pt: LatticePoint, other: VertexId): KernelResult<VertexId[]> {
  const { tx, p, n } = ctx;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  if (!charge(tx, INSERT_ATTRACT_QUERIES, 1)) return workLimitHit(INSERT_ATTRACT_QUERIES);
  const reach = Math.ceil(Math.sqrt(RELAND_SQ));
  const found: { v: VertexId; d: number }[] = [];
  for (const v of query(p, tx.key, 4, segmentBox(pt.x, pt.y, pt.x, pt.y, reach), { vertices: true }).vertices) {
    if (p.vertices.level[v] > n || v === other) continue;
    const d = (X[v] - pt.x) * (X[v] - pt.x) + (Y[v] - pt.y) * (Y[v] - pt.y);
    if (d > RELAND_SQ) continue;
    if (other >= 0 && belowMinEdge(X[v], Y[v], X[other], Y[other]) && routeBetween(p, other, v, n) === null) continue;
    found.push({ v, d });
  }
  found.sort((u, w) => u.d - w.d || Y[u.v] - Y[w.v] || X[u.v] - X[w.v]);
  return ok(found.slice(0, RELAND_MAX).map((f) => f.v));
}

/** Did the op place v free since the mark — a new vertex of its own with no edge yet (the re-landing reads it, C-0209)? */
export function freeSince(ctx: ChainCtx, m: Pick<Mark, 'vertices'>, v: VertexId): boolean {
  return ctx.p.vertices.out[v] === -1 && ctx.tx.journal.vertices.slice(m.vertices).includes(v);
}

/** Where a chain's writes stand: the undo log, the journals, the index log, the warnings — what `rollback` returns to. */
export interface Mark {
  readonly undo: number;
  readonly vertices: number;
  readonly pairs: number;
  readonly split: number;
  readonly changed: number;
  readonly steiner: number;
  readonly newPairs: number;
  readonly shared: number;
  readonly promoted: number;
  readonly materialised: number;
  readonly faces: readonly (readonly [number, number, number])[];
  readonly log: number;
  readonly txWarnings: readonly Warning[];
  readonly own: readonly Warning[];
  readonly maxPass: number;
  readonly passes: number;
  /** `ChainCtx.reentry` then: a retrace noted by a reading undone since is no longer noted. */
  readonly reentry: boolean;
}

type IndexLog = NonNullable<ReturnType<typeof indexOf>['log']>;

function markOf(ctx: ChainCtx, log: IndexLog): Mark {
  const J = ctx.tx.journal;
  const C = ctx.journal;
  return {
    undo: ctx.undo.length, vertices: J.vertices.length, pairs: J.pairs.length, split: J.split.length, changed: J.changed.length, steiner: J.steiner,
    newPairs: C.newPairs.length, shared: C.sharedPairs.length, promoted: C.promoted.length, materialised: C.materialised.length,
    faces: C.faces.map((f) => [f.created.length, f.changed.length, f.removed.length] as const),
    log: log.writes.length, txWarnings: cloneWarnings(ctx.tx.warnings), own: cloneWarnings(ctx.warnings), maxPass: ctx.maxPass, passes: C.passes,
    reentry: ctx.reentry === true,
  };
}

/**
 * Undoes every write since the mark, last first; then re-enters every index item written since as the arena now stands
 * (its static copy tombstoned, the item in its level's grid, or deleted), so the index answers as at the mark (§3.3),
 * and the writes of the items that do not live leave the batch's index log; the journals and both warning lists go back to
 * the mark (C-0177 (8)).
 */
function rollback(ctx: ChainCtx, log: IndexLog, m: Mark): void {
  const p = ctx.p;
  for (let i = ctx.undo.length - 1; i >= m.undo; i--) ctx.undo[i]();
  ctx.undo.length = m.undo;
  const seen = new Set<string>();
  for (const w of log.writes.slice(m.log)) {
    const key = `${w.kind}:${w.level}:${w.slot}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const item = { kind: w.kind, level: w.level, slot: w.slot };
    if (isItemLive(p, item)) indexChange(p, item);
    else indexDelete(p, item);
  }
  // An item that does not live now did not live at the mark either (the undo gives back whatever did), so its writes cancel
  // out and leave the log: a coarser record the undone writes had made is no write of the batch (§3.10's index levels
  // row; round S22, LINE 4). The live items' writes stay, in their order: a batch's undo takes the log back write by write.
  const kept = log.writes.slice(m.log).filter((w) => isItemLive(p, { kind: w.kind, level: w.level, slot: w.slot }));
  log.writes.length = m.log;
  for (const w of kept) log.writes.push(w);
  const J = ctx.tx.journal;
  J.vertices.length = m.vertices;
  J.pairs.length = m.pairs;
  J.split.length = m.split;
  J.changed.length = m.changed;
  J.steiner = m.steiner;
  const C = ctx.journal;
  C.newPairs.length = m.newPairs;
  C.sharedPairs.length = m.shared;
  C.promoted.length = m.promoted;
  C.materialised.length = m.materialised;
  C.faces.forEach((f, l) => {
    f.created.length = m.faces[l][0];
    f.changed.length = m.faces[l][1];
    f.removed.length = m.faces[l][2];
  });
  C.passes = m.passes;
  ctx.maxPass = m.maxPass;
  ctx.reentry = m.reentry;
  ctx.tx.warnings.length = 0;
  for (const w of cloneWarnings(m.txWarnings)) ctx.tx.warnings.push(w);
  ctx.warnings.length = 0;
  for (const w of cloneWarnings(m.own)) ctx.warnings.push(w);
}

/**
 * §3.10's clearance over everything written since the mark, whole (C-0209, C-0215): every new edge and every edge at a
 * new vertex — the two sub-edges of each split among them — against the vertices round it, and every new vertex and its
 * neighbours (and `also`) against the edges round them; read on the arena as it stands. A split takes its sub-edge's
 * ends out of each other's one-ring, so a third vertex beside the split edge (its one-ring reached the far end through a
 * neighbour) is judged too, not only the chain's own new edges. The first problem found, or null.
 */
function wholeProblem(ctx: ChainCtx, m: Mark, also: readonly VertexId[] = [], clear?: ReadonlySet<VertexId>): string | null {
  return wholeBreach(ctx, m, also, clear)?.text ?? null;
}

/** `wholeProblem`'s problem as the vertex and the edge it names. */
function wholeBreach(ctx: ChainCtx, m: Mark, also: readonly VertexId[] = [], clear: ReadonlySet<VertexId> = new Set()): ClearanceBreach | null {
  const p = ctx.p;
  // `clear` (round S22): the vertices laid on clear ground, each the later end of its edge. Nothing stood near them when
  // they were laid, and what came nearer since is judged itself: a new vertex and its edges, a split's halves.
  const pairs = new Set<number>(ctx.journal.newPairs.slice(m.newPairs).filter((e) => !clear.has(p.halfEdges.origin[2 * e + 1])));
  const ends: VertexId[] = [...also];
  for (const v of ctx.tx.journal.vertices.slice(m.vertices)) {
    if (!isVertexLive(p, v)) continue;
    if (clear.has(v) && outgoing(p, v).length === 2 && outgoing(p, v).every((h) => clear.has(p.halfEdges.origin[h ^ 1]))) continue;
    ends.push(v);
    for (const h of outgoing(p, v)) {
      pairs.add(h >> 1);
      ends.push(p.halfEdges.origin[h ^ 1]);
    }
  }
  return clearanceBreach(ctx, [...pairs], ends);
}

export { FIDELITY_SQ };
const FIDELITY = Math.sqrt(FIDELITY_SQ);
/** How many distance evaluations the segment-to-route half of the bound may take before it judges the route out of it. */
const FIDELITY_EVALS = 4096;

/**
 * The fidelity bound (C-0215): does the route written since the mark — the segment's new and shared edges, every stretch join
 * and leave point and every finer vertex of a shared piece among their ends — stay within 2 · √2 · `attractCm` of the
 * input segment pa → pb, as a Hausdorff distance both ways? Route to segment: the distance to a segment is convex along
 * an edge, so the route's vertices decide it (exactly, on lattice points: every squared distance and dot product here
 * is an integer below 2⁵³, and the cross term's square against the bound is `squareWithin`'s, exact past 2⁵³ too —
 * Q77, round S14). Segment to route: the route is one connected path from a to b whose vertices all stand
 * within the bound, so every point of the segment whose foot lies between the route's two extreme feet has a route point
 * on its perpendicular, within the bound by the first half; the two end pieces beyond those feet are bisected on the
 * distance to the route (1-Lipschitz along the segment: an interval [t₀, t₁] is within the bound when (d₀ + d₁ + its
 * length) / 2 is), at most 4 096 evaluations, after which the route is judged out of the bound — never committed on a
 * guess (C-0215).
 */
export function inFidelity(ctx: ChainCtx, m: Pick<Mark, 'newPairs' | 'shared'>, pa: LatticePoint, pb: LatticePoint): boolean {
  const p = ctx.p;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  const pairs = [...ctx.journal.newPairs.slice(m.newPairs), ...ctx.journal.sharedPairs.slice(m.shared)];
  const dx = pb.x - pa.x;
  const dy = pb.y - pa.y;
  const l2 = dx * dx + dy * dy;
  let tMin = Infinity;
  let tMax = -Infinity;
  for (const e of pairs) {
    for (const v of [O[2 * e], O[2 * e + 1]]) {
      const vx = X[v] - pa.x;
      const vy = Y[v] - pa.y;
      const dot = vx * dx + vy * dy;
      let d2: number;
      if (dot <= 0 || l2 === 0) d2 = vx * vx + vy * vy;
      else if (dot >= l2) d2 = (X[v] - pb.x) * (X[v] - pb.x) + (Y[v] - pb.y) * (Y[v] - pb.y);
      else {
        const o = vx * dy - vy * dx;
        if (!squareWithin(o, FIDELITY_SQ, l2)) return false;
        d2 = 0;
      }
      if (d2 > FIDELITY_SQ) return false;
      if (dot < tMin) tMin = dot;
      if (dot > tMax) tMax = dot;
    }
  }
  if (pairs.length === 0) return false;
  if (l2 === 0) return true;
  const len = Math.sqrt(l2);
  const dist = (t: number): number => {
    const qx = pa.x + t * dx;
    const qy = pa.y + t * dy;
    let best = Infinity;
    for (const e of pairs) {
      const d = segmentDistance(qx, qy, X[O[2 * e]], Y[O[2 * e]], X[O[2 * e + 1]], Y[O[2 * e + 1]]);
      if (d < best) best = d;
    }
    return best;
  };
  let evals = 0;
  const covered = (t0: number, t1: number): boolean => {
    const stack: [number, number, number, number][] = [[t0, dist(t0), t1, dist(t1)]];
    evals += 2;
    while (stack.length > 0) {
      const [u0, d0, u1, d1] = stack.pop() as [number, number, number, number];
      if (d0 > FIDELITY || d1 > FIDELITY) return false;
      if (d0 + d1 + (u1 - u0) * len <= 2 * FIDELITY) continue;
      if (evals >= FIDELITY_EVALS) return false;
      const um = 0.5 * (u0 + u1);
      const dm = dist(um);
      evals += 1;
      stack.push([u0, d0, um, dm], [um, dm, u1, d1]);
    }
    return true;
  };
  // The fifth pass (round S14, LINE 4 V): the segment-to-route half decided exactly, with no evaluation budget.
  if (ctx.fifth != null) return exactlyCovered(p, pairs, pa, pb);
  const lo = ratio(tMin, l2, 'area');
  const hi = ratio(tMax, l2, 'area');
  if (!lo.ok || !hi.ok) return false;
  if (tMin > 0 && !covered(0, Math.min(1, lo.value))) return false;
  if (tMax < l2 && !covered(Math.max(0, hi.value), 1)) return false;
  return true;
}

/**
 * Is the point pa + t · (pb − pa) of the input segment, t a double in [0, 1] (a dyadic rational m / 2ᵏ, read exactly), within
 * the fidelity bound of the edge u–w (u, w lattice points)? Exact: every quantity scaled by 2ᵏ and compared in BigInt
 * against FIDELITY² = 5 408 (round S14, LINE 4 V).
 */
export function exactlyWithin(pa: LatticePoint, pb: LatticePoint, t: number, ux: number, uy: number, wx: number, wy: number): boolean {
  let m = t;
  let k = 0n;
  while (!Number.isInteger(m)) {
    m *= 2;
    k += 1n;
  }
  const s = 1n << k;
  const M = BigInt(m);
  const qx = BigInt(pa.x - ux) * s + M * BigInt(pb.x - pa.x);
  const qy = BigInt(pa.y - uy) * s + M * BigInt(pb.y - pa.y);
  const ex = BigInt(wx - ux);
  const ey = BigInt(wy - uy);
  const r2 = BigInt(FIDELITY_SQ) * s * s;
  const le2 = ex * ex + ey * ey;
  const dot = qx * ex + qy * ey;
  if (le2 === 0n || dot <= 0n) return qx * qx + qy * qy <= r2;
  if (dot >= le2 * s) {
    const rx = qx - ex * s;
    const ry = qy - ey * s;
    return rx * rx + ry * ry <= r2;
  }
  const cr = qx * ey - qy * ex;
  return cr * cr <= r2 * le2;
}

/**
 * The segment-to-route half of the fidelity bound decided exactly (the fifth pass, round S14, LINE 4 V): the input
 * segment pa → pb is covered by the route's edges `pairs` grown by the bound. The points within the bound of one edge
 * form one interval of t (the distance is convex along the segment); each edge's interval is found in doubles — its
 * nearest point by a ternary search, its two ends by bisection to adjacent doubles — and every end kept is a double
 * the exact test (`exactlyWithin`) admits, so the interval between two admitted ends is within the bound exactly
 * (convexity). The union of the admitted intervals must cover [0, 1], closed intervals meeting at a point covering it:
 * a breakpoint where the distance equals the bound at a double (a dyadic rational) holds; one at a point no double
 * names (an irrational, or a rational with another denominator) leaves a gap between two adjacent doubles and is
 * refused, fail-safe. No evaluation budget; never a guess.
 */
function exactlyCovered(p: Plat, pairs: readonly number[], pa: LatticePoint, pb: LatticePoint): boolean {
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  const dx = pb.x - pa.x;
  const dy = pb.y - pa.y;
  const spans: [number, number][] = [];
  for (const e of pairs) {
    const ux = X[O[2 * e]];
    const uy = Y[O[2 * e]];
    const wx = X[O[2 * e + 1]];
    const wy = Y[O[2 * e + 1]];
    const f = (t: number): number => segmentDistance(pa.x + t * dx, pa.y + t * dy, ux, uy, wx, wy);
    const within = (t: number): boolean => exactlyWithin(pa, pb, t, ux, uy, wx, wy);
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 200 && hi - lo > 0; i++) {
      const m1 = lo + (hi - lo) / 3;
      const m2 = hi - (hi - lo) / 3;
      if (m1 === lo || m2 === hi) break;
      if (f(m1) <= f(m2)) hi = m2;
      else lo = m1;
    }
    let tm = -1;
    for (const t of [0.5 * (lo + hi), lo, hi]) {
      if (within(t)) {
        tm = t;
        break;
      }
    }
    if (tm < 0) continue;
    // The ends: the smallest admitted double at or below tm, the largest at or above it (adjacent doubles at the end).
    const edge = (inside: number, outside: number): number => {
      let i0 = inside;
      let o0 = outside;
      for (;;) {
        const mid = 0.5 * (i0 + o0);
        if (mid === i0 || mid === o0) return i0;
        if (within(mid)) i0 = mid;
        else o0 = mid;
      }
    };
    const l = within(0) ? 0 : edge(tm, 0);
    const r = within(1) ? 1 : edge(tm, 1);
    spans.push([l, r]);
  }
  spans.sort((u, w) => u[0] - w[0] || u[1] - w[1]);
  let reach = 0;
  let started = false;
  for (const [l, r] of spans) {
    if (!started) {
      if (l > 0) return false;
      started = true;
    } else if (l > reach) return false;
    if (r > reach) reach = r;
  }
  return started && reach >= 1;
}

/**
 * One chain segment a → b, from the input segment pa → pb, routed and checked (`routeOne`). In the third and fourth
 * passes `ctx.strip` carries pa → pb for the segment's in-bound landings (C-0217), restored after, as the segment's
 * routes may nest.
 */
function routeSegment(ctx: ChainCtx, log: IndexLog, a: VertexId, b: VertexId, pa: LatticePoint, pb: LatticePoint): KernelResult<null> {
  const fifth = ctx.fifth ?? null;
  if (fifth !== null) {
    // The fifth pass (round S14): the field object stays set for the whole pass; its input segment is this segment's,
    // restored after, as the segment's routes may nest.
    const was = { a: fifth.a, b: fifth.b };
    fifth.a = pa;
    fifth.b = pb;
    const r = routeOne(ctx, log, a, b, pa, pb);
    fifth.a = was.a;
    fifth.b = was.b;
    return r;
  }
  const st = ctx.strip ?? null;
  if (st === null) return routeOne(ctx, log, a, b, pa, pb);
  ctx.strip = { variant: st.variant, a: pa, b: pb };
  const r = routeOne(ctx, log, a, b, pa, pb);
  ctx.strip = st;
  return r;
}

/**
 * The readings of one segment a → b (input pa → pb), tried in order until one is kept — §3.10's clearance whole
 * (`wholeProblem`) and the fidelity bound (`inFidelity`) — each undone before the next:
 *
 *   r0  the walk along the chain's own run, between two landings on it (`ownWalk`)    every pass       item 130 (e)
 *   r1  the design route (steps 3 – 4, `snapRound`)                                    every pass       C-0177
 *   r2  the strict route (step 3 only through vertices within `minEdge`, `ctx.strict`) every pass     C-0177 (13)
 *   r2b the strict route passing over the neighbours of the segment's own ends
 *       (`ctx.strictEnds`)                                                           every pass       C-0423
 *   r3  the route along existing edges (`routeAlongExisting`)                        every pass       C-0177 (13)
 *   r4  the endpoint route (every crossing on its endpoint fallback, `ctx.endpointCrossings`; §3.6: "each such
 *       re-route lands on an existing vertex, so the loop ends"; a commit reports W_PLACED)  every pass  C-0202 (1)
 *   r5  the route across a sliver (`ctx.acrossSlivers`, `placeAcross`; W_PLACED)        every pass       C-0209
 *   r6  the anchored route, reach `attractCm` (`ctx.anchor`)                          from pass 2      C-0215
 *   r7  the anchored route, reach the fidelity bound                                  from pass 2      C-0215
 *   r8  the design route, a near-parallel piece at its ends shared (`ctx.endStretch`) pass 5          C-0527
 *
 * Pass 5's last reading of a segment, the port route (`portRoute` in insertChain, round S18), is not one of these: it
 * lands the segment's ends itself, after `turns`, the re-landing and the split route have kept nothing.
 *
 * In the third and fourth passes every reading also reads `ctx.strip`, and the segment's two ends are judged with it (a
 * vertex step 2 placed across a strip keeps clearance only once a route joins it to the strip's far side). A refusal of
 * r1, of r3, or of r2 when r3 keeps nothing, is the segment's; so is a refusal of r4 other than E_INVARIANT when r5 – r7
 * keep nothing. A segment no reading keeps is refused E_INVARIANT — or, from the second pass, for an optional chain whose
 * routes kept clearance only beyond the bound, E_BELOW_MIN_EDGE naming it — never thrown; insertChain then re-lands a
 * free end (C-0209) or splits the segment (C-0215).
 */
function routeOne(ctx: ChainCtx, log: IndexLog, a: VertexId, b: VertexId, pa: LatticePoint, pb: LatticePoint): KernelResult<null> {
  const outer = ctx.path ?? null;
  const prov = ctx.provenance ?? null;
  const r = readings(ctx, log, a, b, pa, pb);
  ctx.path = outer;
  ctx.provenance = prov;
  return r;
}

/**
 * The chain's path before the segment a → b (item 130 (d) on the chain's path): the ends of every new and shared edge the run
 * has written since its start (`ChainCtx.runStart`) — its landed points among them — but a and b. Read on the journal as
 * it stands, so a reading, a re-landing or a split half undone is no longer part of it.
 */
function priorPath(ctx: ChainCtx, a: VertexId, b: VertexId): Set<VertexId> {
  const prior = new Set<VertexId>();
  const rs = ctx.runStart ?? null;
  if (rs === null) return prior;
  const p = ctx.p;
  const O = p.halfEdges.origin;
  for (const e of [...ctx.journal.newPairs.slice(rs.newPairs), ...ctx.journal.sharedPairs.slice(rs.shared)]) {
    if (!isHalfEdgeLive(p, 2 * e)) continue;
    for (const v of [O[2 * e], O[2 * e + 1]]) if (v !== a && v !== b) prior.add(v);
  }
  return prior;
}

/** The pairs of the run's committed route so far (`ChainCtx.runStart`): its new and shared edges. */
function priorPairs(ctx: ChainCtx): Set<number> {
  const rs = ctx.runStart ?? null;
  return rs === null ? new Set() : new Set([...ctx.journal.newPairs.slice(rs.newPairs), ...ctx.journal.sharedPairs.slice(rs.shared)]);
}

/**
 * Is the run just walked, from vertex `a` to vertex `b`, anything but a simple path — a simple ring for a closed one (§3.6
 * step 4: a route never re-enters a vertex already on the chain's path)? Read on the edges it wrote and shared
 * (`priorPairs`): its two ends on one edge of it each, every other vertex on two. A vertex met twice stands on four, an
 * end on the run's own path on three, a spur walked out and back leaves a tip on one. An edge of the run that a later
 * landing of it split is named by one half alone, and the vertex it was split at stands on one edge too many all the same.
 */
function runRetraces(ctx: ChainCtx, a: VertexId, b: VertexId, closed: boolean): boolean {
  const O = ctx.p.halfEdges.origin;
  const degree = new Map<VertexId, number>();
  for (const e of priorPairs(ctx)) for (const v of [O[2 * e], O[2 * e + 1]]) degree.set(v, (degree.get(v) ?? 0) + 1);
  for (const [v, d] of degree) if (d !== (!closed && (v === a || v === b) ? 1 : 2)) return true;
  return false;
}

/** The router (`snapRound`) on a → b with a fresh path (item 130 (d): the route never re-enters a vertex of it). */
function routed(ctx: ChainCtx, log: IndexLog, a: VertexId, b: VertexId): KernelResult<null> {
  const J = ctx.tx.journal;
  const C = ctx.journal;
  const v0 = J.vertices.length;
  const p0 = C.promoted.length;
  const placedBefore = (v: VertexId, m: unknown): boolean => {
    const i = J.vertices.indexOf(v, v0);
    const k = C.promoted.indexOf(v, p0);
    return (i >= 0 && i < (m as Mark).vertices) || (k >= 0 && k < (m as Mark).promoted);
  };
  ctx.path = { order: [], marks: new Map(), mark: () => markOf(ctx, log), back: (m) => rollback(ctx, log, m as Mark), placedBefore, end: b, cuts: 0, tried: new Map(), restart: null };
  ctx.provenance = new Map();
  return snapRound(ctx, a, b);
}

/**
 * The refusal a pass gives in place of a commit whose route retraced the chain's own path before a segment (item 130 (d)
 * on the chain's path; `ChainCtx.chainPath`): read by insertChain's passes, never returned by the op.
 */
const REENTRY_DETAIL = 'insert: the chain re-enters its own path';

/** The port that answers for a port path refused, by its place on the path; `host`: its whole host does. */
interface Blame {
  readonly port: number;
  readonly host: boolean;
}

/** What a written port path comes to (`firstPath`): kept, refused with the port behind it, or cut short by the work limit. */
type PathVerdict<T> = { readonly kind: 'kept'; readonly value: T } | { readonly kind: 'refused'; readonly blame: Blame | null } | { readonly kind: 'limit' };

/** A ring's walk whose back-pass closing segment retraced the run's path (`run`'s `walk`; form (3) of notBuilt #3). */
const SEAM = 'seam';

/** Has a kept reading of this pass retraced an edge of the chain's path (`ChainCtx.reentry`)? */
function retracedNow(ctx: ChainCtx): boolean {
  return ctx.reentry === true;
}

/** Is r a pass's refusal for a retrace of the chain's own path (`REENTRY_DETAIL`)? */
function reentered(r: KernelResult<unknown>): boolean {
  return !r.ok && r.code === 'E_INVARIANT' && r.detail === REENTRY_DETAIL;
}

/** A route refused for a re-entry of its own path it could neither cut nor avoid (item 130 (d)): a route that keeps nothing. */
function retraced(r: KernelResult<null>): boolean {
  return !r.ok && r.code === 'E_INVARIANT' && r.detail.startsWith(RETRACE_DETAIL);
}

/**
 * Does a new edge written since the mark lie outside every L0 face (a batch above L0; its midpoint in no L0 record, as the
 * re-walk reads it: §2.2 rule 2)? The fifth pass keeps no such reading: the re-walk would refuse the whole chain E_LEVEL
 * once it is routed, so no commit of the pass is lost by it, and the segment goes on to its next reading (round S18).
 * A walk past the work limit answers yes (the charge that follows ends the op).
 */
function outsideL0(ctx: ChainCtx, m: Pick<Mark, 'newPairs'>): boolean {
  if (ctx.n === 0) return false;
  const p = ctx.p;
  for (const e of ctx.journal.newPairs.slice(m.newPairs)) {
    const a = p.halfEdges.origin[2 * e];
    const b = p.halfEdges.origin[2 * e + 1];
    if (recordHolding(ctx, 0, p.vertices.x[a] + p.vertices.x[b], p.vertices.y[a] + p.vertices.y[b]) < 0) return true;
  }
  return false;
}

/** `routeOne`'s readings in order (see there). */
function readings(ctx: ChainCtx, log: IndexLog, a: VertexId, b: VertexId, pa: LatticePoint, pb: LatticePoint): KernelResult<null> {
  const m = markOf(ctx, log);
  // Whether some route kept §3.10 but left the fidelity bound: an optional chain is then refused for precision.
  let outOfBound = false;
  // The third, fourth and fifth passes judge the segment's two ends too (C-0217; round S14).
  const ends: readonly VertexId[] = (ctx.strip ?? ctx.fifth ?? null) !== null ? [a, b] : [];
  let problem: string | null = null;
  // The chain's path before the segment (item 130 (d) on the chain's path, `ChainCtx.chainPath`): a kept reading whose
  // route shares an edge of it again — a retraced edge — is noted (`ChainCtx.reentry`); the run loop cuts it back.
  const done: ReadonlySet<number> = ctx.chainPath != null ? priorPairs(ctx) : new Set();
  const retraces = (): boolean => {
    if (done.size === 0) return false;
    for (let i = m.shared; i < ctx.journal.sharedPairs.length; i++) if (done.has(ctx.journal.sharedPairs[i])) return true;
    return false;
  };
  const kept = (): boolean => {
    problem = wholeProblem(ctx, m, ends);
    if (problem !== null) return false;
    if (ctx.fifth != null && outsideL0(ctx, m)) return false;
    if (inFidelity(ctx, m, pa, pb)) {
      if (retraces()) ctx.reentry = true;
      return true;
    }
    outOfBound = true;
    return false;
  };
  // r0: a segment between two landings on the chain's own run follows the run (item 130 (e)).
  if (ctx.own != null && ctx.own.vertices.has(a) && ctx.own.vertices.has(b)) {
    const w = ownWalk(ctx, a, b, pa, pb);
    if (!w.ok) return passOn(w);
    if (w.value !== null) {
      for (const piece of w.value) share(ctx, piece);
      if (kept()) return ok(null);
      rollback(ctx, log, m);
    }
  }
  const r1 = routed(ctx, log, a, b);
  if (!r1.ok && !retraced(r1)) return r1;
  if (r1.ok && kept()) return r1;
  // The class of a refusal (§13.1 (3): its cause, the provenance of the failing route's farthest vertex) is read on the
  // design route, before it is undone.
  const cause = refusalClass(ctx, m, a, b, pa, pb, problem);
  rollback(ctx, log, m);
  ctx.strict = true;
  const r2 = routed(ctx, log, a, b);
  ctx.strict = false;
  if (r2.ok && kept()) return r2;
  rollback(ctx, log, m);
  // r2b: the strict route passing over the neighbours of the segment's own ends (C-0423), after r2, so a segment r2
  // keeps routes as before; its refusal is never the segment's (r2's is, below).
  ctx.strict = true;
  ctx.strictEnds = true;
  const r2b = routed(ctx, log, a, b);
  ctx.strict = false;
  ctx.strictEnds = false;
  if (r2b.ok && kept()) return r2b;
  rollback(ctx, log, m);
  const r3 = routeAlongExisting(ctx, a, b);
  if (!r3.ok) return passOn(r3);
  if (r3.value) {
    if (kept()) return ok(null);
    rollback(ctx, log, m);
  }
  if (!r2.ok && !retraced(r2)) return r2;
  // r4: without a crossing the endpoint route is the design route, which failed above, so a commit here always reports
  // W_PLACED.
  ctx.endpointCrossings = true;
  const r4 = routed(ctx, log, a, b);
  ctx.endpointCrossings = false;
  if (r4.ok && kept()) return r4;
  rollback(ctx, log, m);
  // r5: a sliver's near crossing, which the placement can only send to its endpoint fallback — however far along the
  // edge — is placed across the sliver; without such a crossing this route is the design route, so a commit reports
  // W_PLACED.
  ctx.acrossSlivers = true;
  const r5 = routed(ctx, log, a, b);
  ctx.acrossSlivers = false;
  if (r5.ok && kept()) return r5;
  rollback(ctx, log, m);
  // r6, r7: the design route anchored to the input segment — step 3's contacts only where they also lie within reach of
  // pa → pb, so a run of contacts along a near-parallel chain cannot carry the route beyond the bound.
  if (ctx.extended === true) {
    ctx.anchor = { a: pa, b: pb, reach: ATTRACT };
    const r6 = routed(ctx, log, a, b);
    ctx.anchor = null;
    if (r6.ok && kept()) return r6;
    rollback(ctx, log, m);
    ctx.anchor = { a: pa, b: pb, reach: FIDELITY };
    const r7 = routed(ctx, log, a, b);
    ctx.anchor = null;
    if (r7.ok && kept()) return r7;
    rollback(ctx, log, m);
  }
  // r8 (the fifth pass alone, round S14, LINE 3; J697): the design route with a near-parallel piece at the segment's
  // own ends, or at an end on the endpoint fallback, shared as the cut back shares it (`ctx.endStretch`). It is anchored to
  // the input segment as it stands: in the fifth pass step 3 passes over every contact beyond the bound of that segment
  // (stretch.ts `beyondFifth`), the very test an anchor of the bound's reach makes (round S18, LINE 5: S14's second,
  // anchored reading was this one again, and is gone).
  if (ctx.fifth != null) {
    ctx.endStretch = true;
    const r8 = routed(ctx, log, a, b);
    ctx.endStretch = false;
    if (r8.ok && kept()) return r8;
    rollback(ctx, log, m);
    if (!r8.ok && r8.code === 'E_WORK_LIMIT') return r8;
  }
  if (!r4.ok && r4.code !== 'E_INVARIANT') return r4;
  const X = ctx.p.vertices.x;
  const Y = ctx.p.vertices.y;
  if (outOfBound && ctx.extended === true) {
    // An optional chain's route beyond the bound is a precision refusal, as a wedge route beyond attractCm (§3.6
    // *Chain classes*, C-0221); a mandatory chain's is E_INVARIANT, counted (C-0215). Both detail texts are pinned.
    const o = classOutcome(ctx.cls, 'wedgeBeyondAttract');
    if ('refuse' in o) return err('E_BELOW_MIN_EDGE', `every route from (${X[a]}, ${Y[a]}) to (${X[b]}, ${Y[b]}) keeping clearance ${BOUND_DETAIL}; ${cause}`);
  }
  return err('E_INVARIANT', `insert: no route from (${X[a]}, ${Y[a]}) to (${X[b]}, ${Y[b]}) keeps clearance (§3.10) within the fidelity bound (N-43); ${cause}`);
}

/**
 * The residual classes of the router's refusal for the bound (§13.1 (3), by the provenance of the failing route's
 * farthest vertex; C-0221's KI-1, named as notBuilt #2, milestone M4, in this item's notes): S — a crossing on the
 * placement rule's endpoint fallback, no point of the crossed run near it keeping clearance (a sliver or fan of edges
 * closer than `minEdge`); D — a step-3 contact (a vertex, a contact point, a stretch's end) carrying the route off; W — a
 * wedge corner or a corner's exit; P — a crossing placed on its run; A — a vertex of an existing piece the route shares;
 * E — the segment's own end, landed off its input segment; V — every vertex within the bound, the segment not covered
 * (the segment-to-route half of the bound); C — the design route breaks §3.10's clearance.
 */
const CLASS_OF: Readonly<Record<Provenance | 'arena', string>> = {
  fallback: 'S', contact: 'D', stretch: 'D', corner: 'W', exit: 'W', placed: 'P', endpoint: 'P', arena: 'A',
};

/**
 * The class of a segment's refusal for the bound, read on its design route (written since the mark): `class C: <the
 * clearance problem>` where the route breaks §3.10, else `class X: the design route's farthest vertex (x, y), d cm off`
 * by that vertex's provenance (`CLASS_OF`). Text only; deterministic on the arena and the input.
 */
function refusalClass(ctx: ChainCtx, m: Pick<Mark, 'newPairs' | 'shared'>, a: VertexId, b: VertexId, pa: LatticePoint, pb: LatticePoint, problem: string | null): string {
  if (problem !== null) return `class C (notBuilt #2, M4): the design route breaks clearance — ${problem}`;
  const p = ctx.p;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  let far = -1;
  let farD = -1;
  for (const e of [...ctx.journal.newPairs.slice(m.newPairs), ...ctx.journal.sharedPairs.slice(m.shared)]) {
    for (const v of [O[2 * e], O[2 * e + 1]]) {
      const d = segmentDistance(X[v], Y[v], pa.x, pa.y, pb.x, pb.y);
      if (d > farD || (d === farD && (Y[v] < Y[far] || (Y[v] === Y[far] && X[v] < X[far])))) {
        far = v;
        farD = d;
      }
    }
  }
  if (far < 0) return 'class A (notBuilt #2, M4): the design route writes nothing';
  const k = farD <= FIDELITY ? 'V' : far === a || far === b ? 'E' : CLASS_OF[ctx.provenance?.get(far) ?? 'arena'];
  return `class ${k} (notBuilt #2, M4): the design route's farthest vertex (${X[far]}, ${Y[far]}), ${farD.toFixed(1)} cm off`;
}

// ---- a chain's own points on another chain's run (§2.2 rule 3, the `shape` row) -----------------------------------------

/** The kernel-internal vertex role that marks a chain's own point on a split vertex (§2.2 rule 3, item 997). */
const SHAPE = 'shape';

/** The hot pixel, 0.71 cm, in whole hundredths of a centimetre, squared: a bend (`addBends`) is judged in integers. */
const HOT_PIXEL_CENTI_SQ = BigInt(Math.round(100 * HOT_PIXEL_CM) * Math.round(100 * HOT_PIXEL_CM));

/** The squared distance of the vertex v from the closed segment a – b times that segment's squared length (1 for a point): an exact integer. */
function offSegment(p: Plat, v: VertexId, a: VertexId, b: VertexId): bigint {
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const dx = X[b] - X[a];
  const dy = Y[b] - Y[a];
  const ex = X[v] - X[a];
  const ey = Y[v] - Y[a];
  const len2 = dx * dx + dy * dy;
  const along = ex * dx + ey * dy;
  if (along > 0 && along < len2) {
    const across = BigInt(dx * ey - dy * ex);
    return across * across;
  }
  const end2 = along <= 0 ? ex * ex + ey * ey : (ex - dx) * (ex - dx) + (ey - dy) * (ey - dy);
  return BigInt(end2) * BigInt(len2 === 0 ? 1 : len2);
}

/**
 * Adds to `own` the vertices at which the path — the chain's route from one of its own points to the next — bends: the
 * vertex farthest from the segment between the path's two ends, ties to the lower lattice point (y, then x), where it
 * stands farther than the hot pixel (0.71 cm) from it; then the same of the two halves. A vertex within the hot pixel is
 * one the segment was split at, not one it was led through.
 */
function addBends(p: Plat, path: readonly VertexId[], own: Set<VertexId>): void {
  const spans: [number, number][] = [[0, path.length - 1]];
  for (let span = spans.pop(); span !== undefined; span = spans.pop()) {
    const [i, j] = span;
    let far = -1;
    let off = 0n;
    for (let k = i + 1; k < j; k++) {
      const q = offSegment(p, path[k], path[i], path[j]);
      if (q < off || (q === off && far >= 0 && compareVertices(p, path[k], path[far]) > 0)) continue;
      far = k;
      off = q;
    }
    if (far < 0) continue;
    const dx = p.vertices.x[path[j]] - p.vertices.x[path[i]];
    const dy = p.vertices.y[path[j]] - p.vertices.y[path[i]];
    if (off * 10_000n <= HOT_PIXEL_CENTI_SQ * BigInt(Math.max(1, dx * dx + dy * dy))) continue;
    own.add(path[far]);
    spans.push([i, far], [far, j]);
  }
}

/**
 * The vertices that are the chain's own (§2.2 rule 3): those its points became, and those its path bends at (`addBends`)
 * between two consecutive ones of them — or between one and a vertex the route visits more than once, where the path
 * divides. The path is the route of THIS insertion (`ChainCtx.route`), never the entity's older run beside it, read in
 * the batch's level view: a finer vertex on it is passed over.
 */
function ownVertices(ctx: ChainCtx, route: ReadonlyMap<number, unknown>, placed: readonly VertexId[]): Set<VertexId> {
  const { p, n } = ctx;
  const O = p.halfEdges.origin;
  const onRoute = (v: VertexId): HalfEdgeId[] => outgoing(p, v).filter((h) => route.has(h >> 1));
  const stops = new Set(placed);
  for (const e of route.keys()) for (const v of [O[2 * e], O[2 * e + 1]]) if (onRoute(v).length !== 2) stops.add(v);
  const own = new Set(placed);
  const walked = new Set<number>();
  for (const from of stops) {
    for (const first of onRoute(from)) {
      if (walked.has(first >> 1)) continue;
      const path = [from];
      let h = first;
      let v = O[h ^ 1];
      walked.add(h >> 1);
      while (!stops.has(v)) {
        if (p.vertices.level[v] <= n) path.push(v);
        const [g0, g1] = onRoute(v);
        h = g0 === (h ^ 1) ? g1 : g0;
        v = O[h ^ 1];
        walked.add(h >> 1);
      }
      path.push(v);
      addBends(p, path, own);
    }
  }
  return own;
}

/**
 * §2.2 rule 3's `shape` rows, the op's last write (item 997): for each entity e of the chain's rows that are not indexed
 * and each vertex v of the batch's level or coarser that is the chain's own (`ownVertices`), `(shape, e)` at the batch's
 * level, unless v carries it, where v carries the split flag; e's rows lie on exactly two of v's edges; another entity
 * has a row on an edge of v; and at least one of e's two edges gained a row of e in this insertion. The last condition
 * makes a chain given again the run it already is (§3.6, item 130 (e): no row more); half of a run e already had gained
 * nothing. Edges and rows are read in the batch's level view — level n or coarser — as tx settles the row
 * (`settleShapeRows`): what a finer level put there decides nothing. A chain that passes no split vertex returns first.
 */
function writeShapeRows(ctx: ChainCtx, placed: readonly VertexId[]): void {
  const { p, n, route } = ctx;
  check(route !== undefined, 'the op keeps its route');
  const O = p.halfEdges.origin;
  const R = p.roles;
  const split = (v: VertexId): boolean => (p.vertices.flags[v] & VERTEX_SPLIT) !== 0;
  let any = false;
  for (const e of route.keys()) any ||= split(O[2 * e]) || split(O[2 * e + 1]);
  if (!any) return;
  const entities = new Set(ctx.rows.filter((r) => !roleInfo(roleIdOf(r.role)).indexed).map((r) => r.entity));
  const due: (readonly [VertexId, string])[] = [];
  for (const v of ownVertices(ctx, route, placed)) {
    if (!split(v) || p.vertices.level[v] > n) continue;
    const round = outgoing(p, v)
      .filter((h) => p.halfEdges.level[h >> 1] <= n)
      .map((h) => ({ pair: h >> 1, on: rowsOn(p, 'edge', h).filter((r) => R.level[r] <= n).map((r) => R.entity[r]) }));
    for (const entity of entities) {
      const e = handleOf(p, entity);
      const own = round.filter((x) => x.on.includes(e));
      if (own.length !== 2 || !own.some((x) => route.get(x.pair)?.has(entity) === true)) continue;
      if (!round.some((x) => x.on.some((f) => f !== e))) continue;
      if (!carriesRow(p, v, roleIdOf(SHAPE), e, 0)) due.push([v, entity]);
    }
  }
  for (const [v, entity] of due) addRole(p, v, { role: SHAPE, entity }, n);
}

/**
 * A key stands at one level (§3.4; round S24, Q297): a chain whose key — role, entity, ordinal — already stands at another
 * level than the batch's is unlawful input, refused by name before anything is read, charged or written. Its row would
 * leave a coarser and a finer run of one key on one edge or end to end, which neither §3.10's level row, a rekey nor a
 * removal can read. The key's rows are read by their chain, no index query. The first such row's text, or null.
 */
function secondLevel(p: Plat, roles: readonly RoleRow[], n: Level): string | null {
  for (const r of roles) {
    const h = handleOf(p, r.entity);
    if (h < 0) continue;
    for (const row of rowsOfKey(p, roleIdOf(r.role), h, r.ordinal ?? 0)) {
      const m = p.roles.level[row];
      if (m !== n) return `(${r.role}, ${r.entity}) stands at L${m}: an L${n} batch gives no key a second level (§3.4)`;
    }
  }
  return null;
}

/**
 * §3.4's `insertChain(tx, points, roles, cls, opts)` (see the module comment). `roles` are the chain's edge rows, every
 * new and shared edge gaining each at the batch's level; `opts.knots` its vertex rows.
 */
export function insertChain(tx: InsertTx, points: readonly { readonly x: number; readonly y: number }[], roles: readonly RoleRow[], cls: ChainClass, opts: InsertChainOpts = {}): KernelResult<ChainInsert> {
  // A stale overlay (its batch committed, rejected or rolled back by a throw) is a programming error: thrown here, before
  // anything is read, charged or written — never a silent write outside a transaction (C-0294 (1), C-0302).
  check(tx.closed !== true, 'the transaction is closed (committed or rejected)');
  const p = tx.plat;
  const n = tx.level;
  checkRows(roles);
  for (const k of opts.knots ?? []) {
    const id = roleIdOf(k.role);
    check(id >= 0 && roleInfo(id).kind === 'vertex', `a knot row's role (${k.role}) is a vertex role`);
    check(k.role !== SHAPE, 'a knot row is no shape row: the role is kernel-internal (§2.2 rule 3)');
    check(k.entity !== undefined || roles.length > 0, 'a knot row without an entity takes the chain\'s own, which its first row names');
  }
  const two = secondLevel(p, roles, n);
  if (two !== null) return err('E_LEVEL', two);
  const d = decimate(tx, points, cls, opts);
  if (!d.ok) return passOn(d);
  const dec = d.value;
  const journal = chainJournal(tx);
  const pairsFrom = journal.newPairs.length;
  const ctx: ChainCtx = { tx, p, n, cls, rows: roles, route: new Map(), warnings: [], journal, pairsFrom, txPairsFrom: tx.journal.pairs.length, maxPass: 0, strict: false, undo: [], own: ownRunOf(p, roles, n) };
  const landed = new Array<VertexId>(dec.points.length).fill(-1);

  // The index writes this op makes are read from the batch's log (the transaction's when open, else one opened here).
  const idx = indexOf(p);
  const openedLog = idx.log === null;
  if (openedLog) beginIndexBatch(p, n);
  const log = idx.log as NonNullable<typeof idx.log>;
  const start = markOf(ctx, log);
  const refuse = (r: Refusal): KernelResult<ChainInsert> => {
    // Atomic: everything back to the op's start (C-0177 (8)).
    rollback(ctx, log, start);
    return passOn(r);
  };

  // The op itself (steps 2 – 5). An invariant check's throw inside it — a gap in the router or in a structure it reads —
  // becomes the op's E_INVARIANT refusal with the check's message, everything undone (C-0215); any other throw (a staged
  // branch's notBuilt, a programming error) is not caught.
  const run = (): KernelResult<ChainInsert> => {
    /** The vertices laid on clear ground (`clearGround`), of this pass alone: a pass undone gives their slots away. */
    const clear = new Set<VertexId>();
    /**
     * The re-landing (C-0209): the segment from `a` (input index `aIdx`) to the vertex of input index `bIdx` keeps clearance on no route,
     * and an end of it is a free vertex this op just placed (its mark before that landing given): that end is re-landed
     * onto an existing vertex within √2 · `attractCm` of its input point — the far end first, then the near one (with the
     * far end landed again after it) — nearest first, each reported W_PLACED (and W_ATTRACTED at the input point), the
     * first whose segment routes with clearance kept taken; a candidate refused for any other reason is passed
     * over (E_WORK_LIMIT ends the op). Returns the segment's two ends as they stand; the failure as it was when no
     * candidate routes (everything back to the marks).
     */
    const reland = (a: VertexId, aIdx: number, aMark: Mark | null, bIdx: number, bMark: Mark | null, nextPt: LatticePoint | null, failure: { readonly code: Parameters<typeof passOn>[0]['code']; readonly detail: string }): KernelResult<{ a: VertexId; b: VertexId }> => {
      const tryEnds = (from: VertexId): KernelResult<VertexId | null> => {
        const m0 = markOf(ctx, log);
        const cs = relandCandidates(ctx, dec.points[bIdx], from);
        if (!cs.ok) return passOn(cs);
        for (const x of cs.value) {
          warn(tx, ctx.warnings, 'W_PLACED', pointOf(p, x));
          warn(tx, ctx.warnings, 'W_ATTRACTED', dec.points[bIdx]);
          const r = routeSegment(ctx, log, from, x, dec.points[aIdx], dec.points[bIdx]);
          if (r.ok) return ok(x);
          rollback(ctx, log, m0);
          if (r.code === 'E_WORK_LIMIT') return passOn(r);
        }
        return ok(null);
      };
      if (bMark !== null) {
        rollback(ctx, log, bMark);
        const x = tryEnds(a);
        if (!x.ok) return passOn(x);
        if (x.value !== null) {
          landed[bIdx] = x.value;
          return ok({ a, b: x.value });
        }
      }
      if (aMark !== null && p.vertices.out[a] === -1) {
        rollback(ctx, log, aMark);
        const cs = relandCandidates(ctx, dec.points[aIdx], -1);
        if (!cs.ok) return passOn(cs);
        for (const y of cs.value) {
          const m1 = markOf(ctx, log);
          warn(tx, ctx.warnings, 'W_PLACED', pointOf(p, y));
          warn(tx, ctx.warnings, 'W_ATTRACTED', dec.points[aIdx]);
          const l = land(ctx, dec.points[bIdx], y, pointOf(p, y), nextPt);
          if (!l.ok) {
            rollback(ctx, log, m1);
            if (l.code === 'E_WORK_LIMIT') return passOn(l);
            continue;
          }
          const bv = l.value.vertex;
          if (l.value.merged || bv === y) {
            landed[aIdx] = y;
            landed[bIdx] = y;
            return ok({ a: y, b: y });
          }
          const r = routeSegment(ctx, log, y, bv, dec.points[aIdx], dec.points[bIdx]);
          if (r.ok) {
            landed[aIdx] = y;
            landed[bIdx] = bv;
            return ok({ a: y, b: bv });
          }
          if (r.code === 'E_WORK_LIMIT') return passOn(r);
          if (r.code === 'E_INVARIANT' && freeSince(ctx, m1, bv)) {
            // b's own landing undone (and y's reports with it), then b's candidates from y.
            rollback(ctx, log, m1);
            warn(tx, ctx.warnings, 'W_PLACED', pointOf(p, y));
            warn(tx, ctx.warnings, 'W_ATTRACTED', dec.points[aIdx]);
            const x = tryEnds(y);
            if (!x.ok) return passOn(x);
            if (x.value !== null) {
              landed[aIdx] = y;
              landed[bIdx] = x.value;
              return ok({ a: y, b: x.value });
            }
          }
          rollback(ctx, log, m1);
        }
      }
      return passOn(failure);
    };

    /**
     * The split route (C-0215; the fidelity bound's "the segment split at the obstruction"): the segment a → b (input
     * pa → pb), which no route
     * keeps in bound, split at its input midpoint — the midpoint landed as a chain point is (step 2: attraction, the
     * chain's own corner, kept content), reported W_PLACED — and each half routed in turn, a half that fails split again,
     * down to SPLIT_DEPTH levels; the whole is judged against pa → pb (§3.10's clearance whole, the fidelity bound) before
     * it stands. Returns ok, E_WORK_LIMIT, or the failure as given (everything back to the mark then).
     */
    const splitRoute = (a: VertexId, pa: LatticePoint, b: VertexId, pb: LatticePoint, depth: number, failure: Refusal): KernelResult<null> => {
      if (depth === 0) return passOn(failure);
      const mid = lattice(Math.floor((pa.x + pb.x) / 2 + 0.5), Math.floor((pa.y + pb.y) / 2 + 0.5));
      if (belowMinEdge(mid.x, mid.y, pa.x, pa.y) || belowMinEdge(mid.x, mid.y, pb.x, pb.y)) return passOn(failure);
      const m0 = markOf(ctx, log);
      const back = (r: Refusal): KernelResult<null> => {
        rollback(ctx, log, m0);
        return passOn(r.code === 'E_WORK_LIMIT' ? r : failure);
      };
      const l = land(ctx, mid, a, pointOf(p, a), pb);
      if (!l.ok) return back(l);
      const vm = l.value.vertex;
      if (l.value.merged || vm === a || vm === b) return back(failure);
      warn(tx, ctx.warnings, 'W_PLACED', pointOf(p, vm));
      const halves: readonly (readonly [VertexId, LatticePoint, VertexId, LatticePoint])[] = [[a, pa, vm, mid], [vm, mid, b, pb]];
      for (const [u, pu, w, pw] of halves) {
        const r = routeSegment(ctx, log, u, w, pu, pw);
        if (r.ok) continue;
        if (!boundRefusal(r)) return back(r);
        const h = splitRoute(u, pu, w, pw, depth - 1, r);
        if (!h.ok) return back(h);
      }
      if (wholeProblem(ctx, m0) !== null || !inFidelity(ctx, m0, pa, pb)) return back(failure);
      return ok(null);
    };

    /**
     * The cut back across segments (item 130 (d) on the chain's path, C-0423 (1)): the segment from prev (input index
     * `prevIdx`, reached from pprev) to the vertex of input index `idx` was routed back over an edge of the run's path
     * before it — attracted through a vertex an earlier segment routed through, the edge between them retraced and prev
     * left at the end of a spur. The path is cut back to a vertex x of it within √2 · `attractCm` of prev's input point
     * — the bound attraction moves an incoming vertex by: prev's point lands on x — or else within the corner bound
     * 2 · √2 · `attractCm` (§3.6 *Existing geometry wins*; form (1) of notBuilt #3, round S12, at any corner since round
     * S13, C-0455), and routed on from x: everything since prev's own landing undone (`prevLand`), pprev → x routed — arriving
     * along an edge it meets at x within `minFaceAngle` (`ChainCtx.cutStretch`, form (4)) — the point of `idx` landed
     * again after x and x → it routed, leaving x along such an edge too, neither route retracing the path again. Candidates nearest first (ties y then x),
     * at most 8 per bound, pprev itself never (its segment would vanish); each reports W_ATTRACTED at prev's input point.
     * A candidate the undo removed — a crossing or wedge vertex the chain's own earlier segment placed — is landed again
     * at its position (form (5)); one finer than the batch is passed over; E_WORK_LIMIT ends the op. Returns x, the
     * vertex of `idx` and the mark before its landing; the failure as given when no candidate routes (the pass then
     * refuses, everything undone).
     */
    const cutBack = (prev: VertexId, pp: VertexId, ppIdx: number, prevIdx: number, prevLand: Mark, idx: number, nextPt: LatticePoint | null, failure: Refusal): KernelResult<{ x: VertexId; v: VertexId; landMark: Mark }> => {
      const X = p.vertices.x;
      const Y = p.vertices.y;
      const at = dec.points[prevIdx];
      const found: { x: VertexId; d: number }[] = [];
      for (const x of priorPath(ctx, prev, -1)) {
        const d = (X[x] - at.x) * (X[x] - at.x) + (Y[x] - at.y) * (Y[x] - at.y);
        if (x !== pp && d <= FIDELITY_SQ) found.push({ x, d });
      }
      found.sort((u, w) => u.d - w.d || Y[u.x] - Y[w.x] || X[u.x] - X[w.x]);
      // Each candidate's position, read before the undo: a vertex the chain's own earlier segment placed there (a crossing
      // or wedge vertex) is removed by it, and is landed again at that position (form (5) of notBuilt #3, round S12).
      // The candidates within √2 · attractCm first; then those within the corner bound 2 · √2 · attractCm (§3.6
      // *Existing geometry wins*: "or by the corner bound of step 4 at an acute tip") — form (1) of notBuilt #3 built
      // (round S12), at every corner (round S13, C-0455: the design names an acute tip; an obtuse corner re-enters such
      // a vertex too — its second arm brought there by step 3's stretch and the wedge routing, form (1″) — and the
      // fidelity bound still holds every placed vertex).
      const near = found.filter((f) => f.d <= RELAND_SQ).slice(0, RELAND_MAX).map(({ x }) => ({ x, at: pointOf(p, x) }));
      const far = found.filter((f) => f.d > RELAND_SQ).slice(0, RELAND_MAX).map(({ x }) => ({ x, at: pointOf(p, x) }));
      rollback(ctx, log, prevLand);
      const first = tryCuts(pp, ppIdx, at, idx, nextPt, near, RELAND_SQ);
      if (first !== null) return first;
      return tryCuts(pp, ppIdx, at, idx, nextPt, far, FIDELITY_SQ) ?? passOn(failure);
    };

    /**
     * The cut back's candidates tried in turn (`cutBack`), the state at prev's own landing undone: a candidate the undo
     * removed landed again at its position (within `bound2` of prev's input point, cm²), pp → x routed, the next point
     * landed again after x and x → it routed, neither retracing the path; the first that routes, E_WORK_LIMIT, or null
     * when none routes (everything back as it was).
     */
    const tryCuts = (pp: VertexId, ppIdx: number, at: LatticePoint, idx: number, nextPt: LatticePoint | null, tried: readonly { x: VertexId; at: LatticePoint }[], bound2: number): KernelResult<{ x: VertexId; v: VertexId; landMark: Mark }> | null => {
      // Every column read is `p.vertices`' as it stands: `land` may allocate, and an allocation that grows the vertex table
      // replaces it (C-0286 (4)'s re-read rule; round S18, LINE 7 (b)).
      for (const { x: x0, at: was } of tried) {
        const m1 = markOf(ctx, log);
        let x = x0;
        if (!isVertexLive(p, x0) || p.vertices.x[x0] !== was.x || p.vertices.y[x0] !== was.y) {
          const rl = land(ctx, was, pp, pointOf(p, pp), at);
          if (!rl.ok && rl.code === 'E_WORK_LIMIT') return passOn(rl);
          const ok1 = rl.ok && !rl.value.merged && rl.value.vertex !== pp && (p.vertices.x[rl.value.vertex] - at.x) * (p.vertices.x[rl.value.vertex] - at.x) + (p.vertices.y[rl.value.vertex] - at.y) * (p.vertices.y[rl.value.vertex] - at.y) <= bound2;
          if (!ok1) {
            rollback(ctx, log, m1);
            continue;
          }
          x = rl.value.vertex;
        }
        if (p.vertices.level[x] > n) {
          rollback(ctx, log, m1);
          continue;
        }
        warn(tx, ctx.warnings, 'W_ATTRACTED', at);
        // Form (4) of notBuilt #3 (round S12): the route to x arrives along an edge it meets at x within minFaceAngle
        // (`ChainCtx.cutStretch`), as the earlier segment's route reached x, not at a corner below it.
        ctx.cutStretch = 'end';
        const r1 = routeSegment(ctx, log, pp, x, dec.points[ppIdx], at);
        ctx.cutStretch = null;
        if (!r1.ok || retracedNow(ctx)) {
          rollback(ctx, log, m1);
          if (!r1.ok && r1.code === 'E_WORK_LIMIT') return passOn(r1);
          continue;
        }
        const landMark = markOf(ctx, log);
        ctx.chainEnd = idx === lastEnd;
        const l = land(ctx, dec.points[idx], x, pointOf(p, x), nextPt);
        ctx.chainEnd = false;
        if (!l.ok) {
          rollback(ctx, log, m1);
          if (l.code === 'E_WORK_LIMIT') return passOn(l);
          continue;
        }
        const bv = l.value.vertex;
        if (l.value.merged || bv === x) {
          rollback(ctx, log, m1);
          continue;
        }
        // … and the route on from x leaves along an edge it meets there within minFaceAngle (form (4)).
        ctx.cutStretch = 'start';
        const r = routeSegment(ctx, log, x, bv, at, dec.points[idx]);
        ctx.cutStretch = null;
        if (r.ok && !retracedNow(ctx)) return ok({ x, v: bv, landMark });
        rollback(ctx, log, m1);
        if (!r.ok && r.code === 'E_WORK_LIMIT') return passOn(r);
      }
      return null;
    };

    /**
     * The fifth pass's landings in turn (round S14, LINE 2, class E): everything back to `from` (the mark before the end's
     * own landing, or before the start's when `joint`), then for each of the start's landings k0 < `starts` (the
     * start, of input index `aIdx`, landed again, `ctx.fifthPick`) and each of the end's k1, the end landed again and the segment routed (the
     * split route after it, as the walk routes); the pair (0, 0) — the walk's own — is skipped. The first that routes,
     * with the start, the end and the mark before the end's landing; E_WORK_LIMIT; or null when none routes.
     */
    const turns = (from: Mark, joint: boolean, starts: number, aIdx: number, a0: VertexId, idx: number, nextPt: LatticePoint | null, picks0: number): KernelResult<{ a: VertexId; b: VertexId; landMark: Mark }> | null => {
      const pointAt = (i: number): LatticePoint => dec.points[i];
      for (let k0 = 0; k0 < Math.min(starts, RELAND_MAX); k0++) {
        let count = k0 === 0 ? picks0 : 1;
        for (let k1 = 0; k1 < Math.min(count, RELAND_MAX); k1++) {
          if (k0 === 0 && k1 === 0) continue;
          rollback(ctx, log, from);
          let a = a0;
          if (joint) {
            ctx.chainEnd = aIdx === firstEnd || aIdx === lastEnd;
            ctx.fifthPick = { k: k0, count: 0 };
            const la = land(ctx, pointAt(aIdx), -1, null, pointAt(idx));
            ctx.fifthPick = null;
            ctx.chainEnd = false;
            if (!la.ok) {
              if (la.code === 'E_WORK_LIMIT') return passOn(la);
              break;
            }
            a = la.value.vertex;
          }
          const vb = markOf(ctx, log);
          ctx.chainEnd = idx === firstEnd || idx === lastEnd;
          const pick = { k: k1, count: 0 };
          ctx.fifthPick = pick;
          const lb = land(ctx, pointAt(idx), a, pointOf(p, a), nextPt);
          count = pick.count;
          ctx.fifthPick = null;
          ctx.chainEnd = false;
          if (!lb.ok) {
            if (lb.code === 'E_WORK_LIMIT') return passOn(lb);
            continue;
          }
          const b = lb.value.vertex;
          if (lb.value.merged || b === a) continue;
          const pa = pointAt(aIdx);
          const r0 = routeSegment(ctx, log, a, b, pa, pointAt(idx));
          const r = r0.ok || !boundRefusal(r0) ? r0 : splitRoute(a, pa, b, pointAt(idx), SPLIT_DEPTH, r0);
          if (r.ok) return ok({ a, b, landMark: vb });
          if (r.code === 'E_WORK_LIMIT') return passOn(r);
        }
      }
      return null;
    };

    /**
     * THE PORT ROUTE (round S18, LINE 1; the fifth pass's last reading, for a segment it is refusing): the segment from
     * the point of input index `aIdx` to that of `idx`, everything undone back to `from` first, routed through the ports
     * of its band (`portSearch`) — `a` the start's vertex, or −1 when it is landed again with the segment (the run's first
     * segment); `b` the end's, or −1; an end landed again beside a standing vertex step 2 puts it onto lands on that vertex
     * or the route keeps nothing (round S22). Each path the search gives is written (`writePorts`) and judged as every reading is
     * — §3.10's clearance whole with both ends, the fidelity bound with the exact half, no edge outside every L0 face —;
     * one refused is undone and the search goes on without the port behind the refusal (`portBehind`), at most PORT_PATHS
     * paths. Returns the two ends and the mark before the end's part of the segment, or null when it keeps nothing (a cap
     * or the work limit reached included), everything back to `from`: the pass's refusal then stands. In the pass's third
     * attempt (round S24) the route is asked once more through each fan of the band (`PortSearch.fans`).
     */
    const portRoute = (from: Mark, a: VertexId, aIdx: number, b: VertexId, idx: number): { a: VertexId; b: VertexId; landMark: Mark } | null => {
      rollback(ctx, log, from);
      const pa = dec.points[aIdx];
      const pb = dec.points[idx];
      const aFree = a >= 0 ? ok([]) : freeSpots(ctx, pa, raysFrom(pa), PORT_SPOTS, true);
      const bFree = b >= 0 ? ok([]) : freeSpots(ctx, pb, raysFrom(pb), PORT_SPOTS, true);
      if (!aFree.ok || !bFree.ok) return null;
      const ends = { pa, pb, a, b, aFree: aFree.value, bFree: bFree.value, ownPairs: priorPairs(ctx), ownVertices: priorPath(ctx, a, b) };
      const search = portSearch(ctx, ends);
      if (!search.ok || search.value === null) return null;
      const plain = portPaths(from, a, b, pa, pb, search.value);
      if (plain !== null) return plain;
      if (ctx.fifth?.pairs !== true) return null;
      for (const fan of search.value.fans()) {
        const through = portSearch(ctx, { ...ends, fan });
        if (!through.ok || through.value === null) return null;
        const g = portPaths(from, a, b, pa, pb, through.value);
        if (g !== null) return g;
      }
      return null;
    };
    /**
     * The paths of one search in turn (`portRoute`, `pairRoute`): each written and judged by `write`, which answers what the
     * path keeps, or the port behind its refusal (none known: null), or that the work limit is reached. A path refused is undone
     * and the search goes on without that port, at most PORT_PATHS paths; null when none stands, everything back to `from`.
     */
    const firstPath = <T>(from: Mark, a: VertexId, b: VertexId, search: PortSearch, write: (path: readonly Port[]) => PathVerdict<T>): T | null => {
      for (let tried = 0; tried < PORT_PATHS; tried++) {
        const path = search.next();
        if (path === null) return null;
        const w = write(path);
        if (w.kind === 'kept') return w.value;
        if (w.kind === 'limit') break;
        const { blame } = w;
        rollback(ctx, log, from);
        // A joined end is never given up: the nearest port to it is, or, on a path of joined ends alone, nothing is left.
        const free = (i: number): boolean => i >= 0 && i < path.length && !(i === 0 && a >= 0) && !(i === path.length - 1 && b >= 0);
        const start = blame === null ? path.length - 1 : blame.port;
        const port = [start, start - 1, start + 1, ...path.keys()].find(free);
        if (port === undefined) return null;
        search.giveUp(path[port], blame !== null && blame.host && port === blame.port);
      }
      rollback(ctx, log, from);
      return null;
    };
    /** `portRoute`'s paths of one search, each judged whole: the ends as written, and the mark before the end's part. */
    const portPaths = (from: Mark, a: VertexId, b: VertexId, pa: LatticePoint, pb: LatticePoint, search: PortSearch): { a: VertexId; b: VertexId; landMark: Mark } | null =>
      firstPath<{ a: VertexId; b: VertexId; landMark: Mark }>(from, a, b, search, (path) => {
        let landMark = from;
        const w = writePorts(ctx, path, a, b, () => {
          landMark = markOf(ctx, log);
        });
        if (!w.ok) return w.refusal.code === 'E_WORK_LIMIT' ? { kind: 'limit' } : { kind: 'refused', blame: { port: w.at, host: false } };
        const va = w.vertices[0];
        const vb = w.vertices[w.vertices.length - 1];
        const breach = wholeBreach(ctx, from, [va, vb]);
        if (breach !== null || outsideL0(ctx, from) || !inFidelity(ctx, from, pa, pb)) return { kind: 'refused', blame: breach === null ? null : portBehind(path, w.vertices, breach) };
        if (a < 0) warnMoved(pa, path[0]);
        if (b < 0) warnMoved(pb, path[path.length - 1]);
        if (ctx.fifth != null) ctx.fifth.viaPorts = true;
        return { kind: 'kept', value: { a: va, b: vb, landMark } };
      });
    /**
     * THE PAIR (round S24, LINE 1): two segments of the run, pa → pm → pb (of input index `aIdx`, `mIdx`, `idx`), routed
     * together through the ports of both bands, everything undone back to `from` first; pm's landing is a port chosen with
     * the way on from it — one that keeps clearance only once the second segment leaves it for the right neighbour, or
     * the one side of a fan the second segment can go on from. A path is written in two parts, each judged by the bound of
     * its own segment, the whole by clearance and the frame; else as `portRoute`. Returns the three vertices and the mark
     * before the second part.
     */
    const pairRoute = (from: Mark, a: VertexId, aIdx: number, mIdx: number, b: VertexId, idx: number): { a: VertexId; m: VertexId; b: VertexId; landMark: Mark } | null => {
      rollback(ctx, log, from);
      const [pa, pm, pb] = [dec.points[aIdx], dec.points[mIdx], dec.points[idx]];
      const aFree = a >= 0 ? ok([]) : freeSpots(ctx, pa, raysFrom(pa), PORT_SPOTS, true);
      const bFree = b >= 0 ? ok([]) : freeSpots(ctx, pb, raysFrom(pb), PORT_SPOTS, true);
      if (!aFree.ok || !bFree.ok) return null;
      const found = portSearch(ctx, { pa, pb, a, b, aFree: aFree.value, bFree: bFree.value, mid: { at: pm, free: raysFrom(pm) }, ownPairs: priorPairs(ctx), ownVertices: priorPath(ctx, a, b) });
      if (!found.ok || found.value === null) return null;
      const search = found.value;
      return firstPath<{ a: VertexId; m: VertexId; b: VertexId; landMark: Mark }>(from, a, b, search, (path) => {
        const mAt = search.midAt();
        const w1 = writePorts(ctx, path.slice(0, mAt + 1), a, -1, () => {});
        if (!w1.ok) return w1.refusal.code === 'E_WORK_LIMIT' ? { kind: 'limit' } : { kind: 'refused', blame: { port: w1.at, host: false } };
        const inA = inFidelity(ctx, from, pa, pm);
        const landMark = markOf(ctx, log);
        const w2 = writePorts(ctx, path.slice(mAt), w1.vertices[mAt], b, () => {});
        if (!w2.ok) return w2.refusal.code === 'E_WORK_LIMIT' ? { kind: 'limit' } : { kind: 'refused', blame: { port: mAt + w2.at, host: false } };
        const vertices = [...w1.vertices, ...w2.vertices.slice(1)];
        const [va, vm, vb] = [vertices[0], vertices[mAt], vertices[vertices.length - 1]];
        const breach = wholeBreach(ctx, from, [va, vm, vb]);
        if (breach !== null || !inA || outsideL0(ctx, from) || !inFidelity(ctx, landMark, pm, pb)) return { kind: 'refused', blame: breach === null ? null : portBehind(path, vertices, breach) };
        if (a < 0) warnMoved(pa, path[0]);
        warnMoved(pm, path[mAt]);
        if (b < 0) warnMoved(pb, path[path.length - 1]);
        if (ctx.fifth != null) ctx.fifth.viaPorts = true;
        return { kind: 'kept', value: { a: va, m: vm, b: vb, landMark } };
      });
    };
    /** W_ATTRACTED at an input point the port route landed elsewhere. */
    const warnMoved = (pt: LatticePoint, g: Port): void => {
      if (g.x !== pt.x || g.y !== pt.y) warn(tx, ctx.warnings, 'W_ATTRACTED', pt);
    };
    /**
     * The port that answers for a breach of a written path (`portRoute`): the breached vertex, if the path has it as a port; else
     * the later port of its edge; else — two standing geometries a split took out of each other's one-ring — the seat
     * whose host ends at the vertex, its host given up whole; else none.
     */
    const portBehind = (path: readonly Port[], vertices: readonly VertexId[], breach: ClearanceBreach): Blame | null => {
      const at = vertices.indexOf(breach.vertex);
      if (at >= 0) return { port: at, host: false };
      const ends = Math.max(vertices.indexOf(breach.edge[0]), vertices.indexOf(breach.edge[1]));
      if (ends >= 0) return { port: ends, host: false };
      const seat = path.findIndex((g) => g.host !== null && (g.host[0] === breach.vertex || g.host[1] === breach.vertex));
      return seat >= 0 ? { port: seat, host: true } : null;
    };

    // The chain's two ends (an open chain's first and last input points, as decimated): Q104's end rule reads them.
    const firstEnd = opts.closed === true ? -1 : dec.of[0];
    const lastEnd = opts.closed === true ? -1 : dec.of[dec.of.length - 1];
    /**
     * One run of the chain walked (steps 2 – 4 for each of its points and segments, item 130 (d)'s cut back across them):
     * `vs` its points in walking order. Returns null when walked, the refusal of the op otherwise, or SEAM when the back
     * pass's closing segment of a ring retraced the run's path (form (3) of notBuilt #3: the caller walks the ring again
     * from another seam).
     */
    const walk = (vs: readonly number[], closed: boolean): KernelResult<ChainInsert> | typeof SEAM | null => {
      const run = { closed };
      const k = vs.length;
      // The run's committed route so far is read from here (item 130 (d) on the chain's path, `priorPath`, `priorPairs`).
      ctx.runStart = { newPairs: journal.newPairs.length, shared: journal.sharedPairs.length };
      let prev = -1;
      let prevIdx = -1;
      // The mark before prev's own landing, when this op placed it free (the re-landing reads it).
      let prevMark: Mark | null = null;
      // The vertex before prev on the run, its input index, and the mark before prev's own landing in this pass (the cut
      // back across segments reads them; null where prev was not landed by this loop or a re-landing moved the marks).
      let pprev = -1;
      let pprevIdx = -1;
      let prevLand: Mark | null = null;
      // The fifth pass (round S14, LINE 2): how many in-bound landings step 2 found for prev (`ctx.fifthPick`).
      let prevPicks = 0;
      /**
       * The segment into the run's point `j` by the port route (`portRoute`; the fifth pass alone), and the walk moved on
       * to it: from the mark before the end's own landing (`end` −1: landed again) or before the segment (its end joined
       * already, `end`), the start landed again too where this loop landed it and no segment has reached it (the run's
       * first). Null when the route keeps nothing.
       */
      const byPorts = (j: number, from: Mark, end: VertexId): true | null => {
        const idx = vs[j];
        const joint = pprev < 0 && prevLand !== null;
        const onPrev = vs.slice(0, j).filter((i) => landed[i] === prev);
        const g = portRoute(joint ? (prevLand as Mark) : from, joint ? -1 : prev, prevIdx, end, idx);
        if (g === null) return null;
        for (const i of onPrev) landed[i] = g.a;
        landed[idx] = g.b;
        pprev = g.a;
        pprevIdx = prevIdx;
        prevLand = end < 0 ? g.landMark : null;
        prevPicks = 0;
        prev = g.b;
        prevIdx = idx;
        prevMark = null;
        return true;
      };
      /**
       * The last reading of the fifth pass's third attempt (round S24, LINE 1): the segment into the run's point `j` that
       * nothing routes — the closing segment for j = k —, as a pair (`pairRoute`) with the segment after it (`from` and `end`
       * as `byPorts` reads them; the end still to land), else with the one before it, whose end this loop landed. The walk
       * is moved on to the pair's end; returns how many points past `j` that is (1 or 0), or null when neither pair keeps a route.
       */
      const byPair = (j: number, from: Mark, end: VertexId): 0 | 1 | null => {
        if (ctx.fifth?.pairs !== true) return null;
        const after = j + 1 < k ? j + 1 : j + 1 === k && run.closed ? 0 : -1;
        if (after >= 0 && end < 0) {
          const joint = pprev < 0 && prevLand !== null;
          const onPrev = vs.slice(0, j).filter((i) => landed[i] === prev);
          const last = landed[vs[after]];
          if (!(after === 0 && joint)) {
            const g = pairRoute(joint ? (prevLand as Mark) : from, joint ? -1 : prev, prevIdx, vs[j], last, vs[after]);
            if (g !== null) {
              for (const i of onPrev) landed[i] = g.a;
              landed[vs[j]] = g.m;
              landed[vs[after]] = g.b;
              pprev = g.m;
              pprevIdx = vs[j];
              prevLand = last < 0 ? g.landMark : null;
              prevPicks = 0;
              prev = g.b;
              prevIdx = vs[after];
              prevMark = null;
              return 1;
            }
          }
        }
        if (pprev < 0 || prevLand === null) return null;
        const b = j < k ? end : landed[vs[0]];
        const idx = j < k ? vs[j] : vs[0];
        const onPrev = vs.slice(0, j).filter((i) => landed[i] === prev);
        const g = pairRoute(prevLand, pprev, pprevIdx, prevIdx, b, idx);
        if (g === null) return null;
        for (const i of onPrev) landed[i] = g.m;
        landed[idx] = g.b;
        pprev = g.m;
        pprevIdx = prevIdx;
        prevLand = b < 0 ? g.landMark : null;
        prevPicks = 0;
        prev = g.b;
        prevIdx = idx;
        prevMark = null;
        return 0;
      };
      // The shortcut over clear ground: the first pass alone, no run of its own to follow, no finer record to walk.
      const short = shortcut && ctx.chainPath === 'watch' && ctx.extended !== true && ctx.own == null && nothingFiner(p, n);
      for (let j = 0; j < k; j++) {
        const idx = vs[j];
        let v = landed[idx];
        let mark: Mark | null = null;
        let landMark: Mark | null = null;
        const landedNow = v < 0;
        let picks = 0;
        const nextIdx = j + 1 < k ? vs[j + 1] : run.closed ? vs[0] : -1;
        // Clear ground (round S22, LINE 2): the point is placed where it lies and joined, as steps 2 – 4 would, by the same
        // writes in the same order and for the same charge. Where the charge would pass the work limit steps 2 – 4 are
        // walked instead: the refusal, its counter and its total are theirs.
        const spent = clearCharge(n, nextIdx >= 0);
        if (v < 0 && short && prev >= 0 && pprev >= 0 && tx.work.total + spent <= tx.workLimit && clearGround(ctx, pprev, prev, dec.points[idx])) {
          v = placeFree(ctx, dec.points[idx]);
          writeEdge(ctx, prev, v, 0);
          charge(tx, INSERT_ATTRACT_QUERIES, spent);
          clear.add(v);
          landed[idx] = v;
          pprev = prev;
          pprevIdx = prevIdx;
          prevLand = null;
          prevPicks = 0;
          prev = v;
          prevIdx = idx;
          prevMark = null;
          continue;
        }
        const nextPt = nextIdx >= 0 ? (landed[nextIdx] >= 0 ? pointOf(p, landed[nextIdx]) : dec.points[nextIdx]) : null;
        // The fifth pass's second reading (round S18): every segment by the port route first.
        if (ctx.fifth?.ports === true && prev >= 0 && v !== prev) {
          const joint = pprev < 0 && prevLand !== null;
          if (byPorts(j, markOf(ctx, log), v) !== null) continue;
          // The start landed again with the segment is undone with it: nothing stands to route on from.
          if (joint) {
            const by = byPair(j, prevLand as Mark, v);
            if (by === null) return refuse({ code: 'E_INVARIANT', detail: 'insert: no port route from the run\'s first point' });
            j += by;
            continue;
          }
          // The third attempt ends with its arcs (round S24).
          if (portsSpent(ctx)) return refuse({ code: 'E_INVARIANT', detail: 'insert: the port route has tested its arcs' });
        }
        if (v < 0) {
          const pt = dec.points[idx];
          const prevPt = prev >= 0 ? pointOf(p, prev) : null;
          const before = markOf(ctx, log);
          ctx.chainEnd = idx === firstEnd || idx === lastEnd;
          if (ctx.fifth != null) ctx.fifthPick = { k: 0, count: 0 };
          const l = land(ctx, pt, prev, prevPt, nextPt);
          picks = ctx.fifthPick?.count ?? 0;
          ctx.fifthPick = null;
          ctx.chainEnd = false;
          if (!l.ok) {
            const g = ctx.fifth != null && prev >= 0 && l.code !== 'E_WORK_LIMIT' ? byPorts(j, before, -1) : null;
            if (g === null) {
              const by = ctx.fifth != null && prev >= 0 && l.code !== 'E_WORK_LIMIT' ? byPair(j, before, -1) : null;
              if (by === null) return refuse(l);
              j += by;
            }
            continue;
          }
          v = l.value.vertex;
          landed[idx] = v;
          if (l.value.merged) continue;
          landMark = before;
          if (freeSince(ctx, before, v)) mark = before;
        }
        if (prev >= 0 && v !== prev) {
          const segMark = markOf(ctx, log);
          const r0 = routeSegment(ctx, log, prev, v, dec.points[prevIdx], dec.points[idx]);
          let r = r0.ok || !boundRefusal(r0) || ctx.extended !== true ? r0 : splitRoute(prev, dec.points[prevIdx], v, dec.points[idx], SPLIT_DEPTH, r0);
          // The fifth pass (round S14, LINE 2, class E): an end step 2 landed on one of several in-bound landings routes
          // from each in turn — the run's first segment from each pair of its two ends' landings (a two-point chain's ends
          // jointly). None routing, the pass refuses (its refusal is discarded).
          const joint = pprev < 0 && prevLand !== null && prevPicks > 1;
          if (!r.ok && ctx.fifth != null && boundRefusal(r) && landedNow && landMark !== null && (picks > 1 || joint)) {
            const onPrev = vs.slice(0, j).filter((i) => landed[i] === prev);
            const t = turns(joint ? (prevLand as Mark) : landMark, joint, joint ? prevPicks : 1, prevIdx, prev, idx, nextPt, picks);
            if (t === null) {
              if (byPorts(j, landMark, -1) === null) {
                const by = byPair(j, landMark, -1);
                if (by === null) return refuse(r);
                j += by;
              }
              continue;
            }
            if (!t.ok) return refuse(t);
            for (const i of onPrev) landed[i] = t.value.a;
            prev = t.value.a;
            v = t.value.b;
            landed[idx] = v;
            landMark = t.value.landMark;
            mark = freeSince(ctx, t.value.landMark, v) ? t.value.landMark : null;
            r = ok(null);
          }
          if (!r.ok) {
            // The re-landing serves E_INVARIANT alone; an optional chain's refusal for the bound goes to the split route
            // and the later passes (C-0221).
            const re = r.code !== 'E_INVARIANT' || !landedNow || (mark === null && prevMark === null) ? passOn<{ a: VertexId; b: VertexId }>(r) : reland(prev, prevIdx, prevMark, idx, mark, nextPt, r);
            if (!re.ok) {
              // The fifth pass's last reading (round S18, LINE 1): the port route of the segment it is refusing.
              if (ctx.fifth == null || re.code === 'E_WORK_LIMIT') return refuse(re);
              if (byPorts(j, landMark ?? segMark, landMark === null ? v : -1) === null) {
                const by = byPair(j, landMark ?? segMark, landMark === null ? v : -1);
                if (by === null) return refuse(re);
                j += by;
              }
              continue;
            }
            v = re.value.b;
            landMark = null;
          } else if (ctx.chainPath === 'back' && retracedNow(ctx) && !segMark.reentry) {
            // Item 130 (d) on the chain's path: the segment's route retraced an edge of the run's path before it. The path
            // is cut back to a vertex of it near prev's input point and routed on from there (`cutBack`); where none
            // routes, the pass refuses and insertChain routes the chain as before (notBuilt #3).
            if (!landedNow || prevLand === null || pprev < 0) return refuse({ code: 'E_INVARIANT', detail: REENTRY_DETAIL });
            // The run's points that became prev (prev's own and those merged into it) follow it onto x.
            const onPrev = vs.slice(vs.indexOf(prevIdx), j).filter((i) => landed[i] === prev);
            const cb = cutBack(prev, pprev, pprevIdx, prevIdx, prevLand, idx, nextPt, { code: 'E_INVARIANT', detail: REENTRY_DETAIL });
            if (!cb.ok) return refuse(cb);
            for (const i of onPrev) landed[i] = cb.value.x;
            landed[idx] = cb.value.v;
            v = cb.value.v;
            prev = cb.value.x;
            landMark = cb.value.landMark;
            mark = null;
          }
        }
        pprev = prev;
        pprevIdx = prevIdx;
        prevLand = landMark;
        prevPicks = picks;
        prev = v;
        prevIdx = idx;
        // Re-landable later only while still free: the run's first vertex, before its first segment.
        prevMark = mark !== null && p.vertices.out[v] === -1 ? mark : null;
      }
      // The closing segment: where the back pass's closing segment retraces the run's path (the seam's corner beside a
      // vertex its first segment routed through, form (3) of notBuilt #3 as round S12 builds it), the caller walks the
      // ring again from the seam's previous point, so the corner's two segments are cut back as any other (`SEAM`).
      if (run.closed && prev >= 0 && prev !== landed[vs[0]]) {
        const closeMark = markOf(ctx, log);
        const r0 = routeSegment(ctx, log, prev, landed[vs[0]], dec.points[prevIdx], dec.points[vs[0]]);
        const r = r0.ok || !boundRefusal(r0) || ctx.extended !== true ? r0 : splitRoute(prev, dec.points[prevIdx], landed[vs[0]], dec.points[vs[0]], SPLIT_DEPTH, r0);
        if (!r.ok && (ctx.fifth == null || r.code === 'E_WORK_LIMIT' || (portRoute(closeMark, prev, prevIdx, landed[vs[0]], vs[0]) === null && byPair(k, closeMark, landed[vs[0]]) === null))) return refuse(r);
        if (ctx.chainPath === 'back' && retracedNow(ctx) && !closeMark.reentry) return SEAM;
      }
      // Read for the port route's rule below: is the run a simple path or ring?
      if (ctx.fifth != null && prev >= 0 && runRetraces(ctx, landed[vs[0]], prev, run.closed)) ctx.fifth.twisted = true;
      return null;
    };
    for (const run of dec.runs) {
      const vs = run.vertices;
      if (!run.closed || ctx.chainPath !== 'back') {
        const w = walk(vs, run.closed);
        if (w !== null && w !== SEAM) return w;
        continue;
      }
      // Form (3) of notBuilt #3 built (round S12): a ring whose back pass retraced its path at the seam — the seam's
      // corner its first point (the closing segment returning through the vertex its first segment left by) or its last
      // (the closing segment leaving by the vertex its last segment came through) — is walked again from its last point,
      // then from the point before it, so that corner stands second and the cut back reaches it as any other; where
      // every walk retraces at its own seam, the pass refuses (the chain routed as before).
      const m0 = markOf(ctx, log);
      const before = vs.map((i) => landed[i]);
      const n0 = vs.length;
      let w = walk(vs, true);
      for (let turn = 1; w === SEAM && turn <= Math.min(2, n0 - 1); turn += 1) {
        rollback(ctx, log, m0);
        vs.forEach((i, j) => {
          landed[i] = before[j];
        });
        w = walk([...vs.slice(n0 - turn), ...vs.slice(0, n0 - turn)], true);
      }
      if (w === SEAM) return refuse({ code: 'E_INVARIANT', detail: REENTRY_DETAIL });
      if (w !== null) return w;
    }
    ctx.runStart = null;
    // The port route commits no chain with a run that is not a simple path or ring (round S18): a retrace the readings
    // before it left unseen — an edge of the path walked, split and walked again — ends the pass as any other.
    if (ctx.fifth?.viaPorts === true && ctx.fifth.twisted === true) return refuse({ code: 'E_INVARIANT', detail: REENTRY_DETAIL });
    const placed = dec.of.map((i) => landed[i]);
    // A chain that attraction collapsed onto one vertex is left with fewer than two distinct points: the class's code, as
    // step 1's (C-0177 (12)) — nothing written.
    if (placed.every((v) => v === placed[0])) {
      const c = classRefusal<ChainInsert>(cls, 'belowOneEdge');
      check(c !== null, 'a chain below one edge is refused by both classes');
      return refuse(c);
    }
    // §3.10's clearance on the final arena round everything the chain wrote, whole: a gap no route closed is refused
    // E_INVARIANT, never committed and never thrown (C-0215).
    const problem = wholeProblem(ctx, start, [], clear);
    if (problem !== null) return refuse({ code: 'E_INVARIANT', detail: `insert: ${problem}` });
    const rw = rewalk(tx, { pairs: journal.newPairs.slice(pairsFrom) }, ctx.undo);
    if (!rw.ok) return refuse(rw);
    // A chain whose route retraced its own path (item 130 (d) on the chain's path) and was not cut back is not committed
    // by a watching pass: insertChain reads the refusal and routes it again with the cut back, or as before (`passes`).
    if (ctx.chainPath != null && ctx.reentry === true) return refuse({ code: 'E_INVARIANT', detail: REENTRY_DETAIL });
    if (ctx.maxPass > 3) warn(tx, ctx.warnings, 'W_SNAP_PASSES', pointOf(p, placed[0]));
    // The knot rows onto the vertices their points became (carried by attraction, §3.4).
    const own = roles.length > 0 ? roles[0].entity : '';
    for (const kn of dec.knots) {
      const v = landed[kn.index];
      const entity = kn.entity ?? own;
      // Never a second row of one key on a vertex (an entity with no handle yet carries none).
      const h = handleOf(p, entity);
      if (h >= 0 && carriesRow(p, v, roleIdOf(kn.role), h, kn.ordinal)) continue;
      addRole(p, v, { role: kn.role, entity, ordinal: kn.ordinal }, n);
    }
    // Last, after every check that can refuse: an ok pass is never rolled back, so the rows need no inverse.
    writeShapeRows(ctx, placed);
    return ok({ placed }, ctx.warnings);
  };
  // One pass of the op from its start: step 1's merges go on with the chain (C-0170 (2)), then `run`.
  const attempt = (extended: boolean, strip: 0 | 1 | null = null, fifth = false, ports = false, pairs = false): KernelResult<ChainInsert> => {
    ctx.extended = extended;
    // Every pass starts from §3.6's own readings (a throw caught below may have left a route's reading set).
    ctx.strict = false;
    ctx.strictEnds = false;
    ctx.endpointCrossings = false;
    ctx.acrossSlivers = false;
    ctx.anchor = null;
    ctx.runStart = null;
    ctx.reentry = false;
    ctx.chainEnd = false;
    ctx.endRuled = false;
    ctx.cutStretch = null;
    ctx.strip = strip === null ? null : { variant: strip, a: null, b: null };
    // The fifth pass's field (round S14): set by its attempt alone, reset by every other.
    ctx.fifth = fifth ? { a: null, b: null, ports, pairs, viaPorts: false, twisted: false } : null;
    ctx.endStretch = false;
    ctx.fifthPick = null;
    landed.fill(-1);
    foldWarnings(tx.warnings, d.warnings);
    foldWarnings(ctx.warnings, d.warnings);
    try {
      return run();
    } catch (e) {
      if (e instanceof Error && INVARIANT_THROW.test(e.message)) return refuse({ code: 'E_INVARIANT', detail: e.message });
      throw e;
    }
  };
  /**
   * Does a point of the chain (step 1's) of a batch above L0 stand farther than the fidelity bound outside every L0 face —
   * in no L0 record and farther than the bound from every L0 edge (round S18, LINE 2)? Every route of the chain passes
   * within the bound of that point, so an edge of it lies outside every L0 face and no commit is lawful (§2.2 rule 2).
   * One index query per point outside the records, charged; past the work limit the answer is no.
   */
  const beyondL0 = (): boolean => {
    if (n === 0) return false;
    for (const q of dec.points) {
      const held = recordHolding(ctx, 0, 2 * q.x, 2 * q.y);
      if (held === OVER_LIMIT) return false;
      if (held >= 0) continue;
      if (!charge(tx, INSERT_ATTRACT_QUERIES, 1)) return false;
      const near = query(p, tx.key, 0, segmentBox(q.x, q.y, q.x, q.y, Math.ceil(FIDELITY)), { edges: true }).edges;
      const inBound = near.some((h) => {
        const pc = pieceOf(p, h, 0);
        return inInputBound(pointOf(p, pc.a), pointOf(p, pc.b), q.x, q.y);
      });
      if (!inBound) return true;
    }
    return false;
  };
  // The passes. Pass 1: the router, every route judged by §3.10 whole and the fidelity bound. Pass 2: the anchored and
  // split readings, for a chain pass 1 refused E_INVARIANT (C-0215). Passes 3 and 4: the in-bound landings (`ctx.strip`,
  // reading 0, then reading 1 with step 2's free spot first), for a chain pass 2 refused for the bound — E_INVARIANT, or
  // an optional chain's E_BELOW_MIN_EDGE naming the bound (C-0217, C-0221). A commit stands as soon as a pass makes it;
  // a refusal keeps pass 2's refusal and its code, counted — a later pass never turns a refusal into another code. A pass
  // that would commit a route retracing the chain's own path (`REENTRY_DETAIL`, `mode` 'watch' or 'back') ends the
  // passes at once.
  // The third or fourth pass (`strip` its reading), the end rule read first (Q104); a pass it led to a refusal is run
  // again without it, as before the round, so a chain those passes committed before is never refused now.
  const inBound = (strip: 0 | 1): KernelResult<ChainInsert> => {
    ctx.endRules = true;
    const r = attempt(true, strip);
    if (r.ok || reentered(r) || ctx.endRuled !== true) return r;
    ctx.endRules = false;
    const again = attempt(true, strip);
    ctx.endRules = true;
    return again;
  };
  const passes = (mode: 'watch' | 'back' | null): KernelResult<ChainInsert> => {
    ctx.chainPath = mode;
    let result = attempt(false);
    if (reentered(result)) return result;
    if (!result.ok && result.code === 'E_INVARIANT') {
      result = attempt(true);
      if (reentered(result)) return result;
    }
    if (!result.ok && boundRefusal(result)) {
      const third = inBound(0);
      if (reentered(third) || third.ok) return third;
      const fourth = inBound(1);
      if (reentered(fourth) || fourth.ok) return fourth;
      if (result.code === 'E_BELOW_MIN_EDGE') {
        // An optional chain's refusal for the bound keeps its code and the bound's key; where the in-bound passes were
        // stopped by the class's own precision rules (§3.6 *Chain classes*: a wedge beyond attractCm, a corner below
        // minFaceAngle), their reasons follow, so the cause is read, never hidden (the KI-1 cause table).
        const stops = [third, fourth].filter((r) => !boundRefusal(r)).map((r) => `${r.code} ${r.detail}`);
        if (stops.length > 0) result = err('E_BELOW_MIN_EDGE', `${result.detail}; the in-bound passes stop at the class's precision rules: ${stops.join(' | ')}`);
      }
    }
    return result;
  };
  // Item 130 (d) on the chain's path (C-0423 (1)): the passes watch the chain's path; a chain whose route retraces it — a
  // later segment attracted back through a vertex an earlier one routed through, sharing the edge between them again,
  // the earlier corner left a dead end and the vertex a branch in the chain's own rows — is routed again with each such
  // segment cut back to a vertex of the path near its start's input point (`cutBack`). Where no cut back routes, the
  // chain is routed as before: nothing a chain committed before is refused now. That residual is notBuilt #3 (M4): every
  // retrace of the chain's own path that the cut back does not route (C-0424 (3) as C-0456 amends it). Round S12 builds
  // its forms (3) a ring's seam (walked again from another point), (4) a cut back refused by an optional chain's
  // precision rules (its route arriving along the edge at x), (5) a re-entered vertex the chain's own earlier segment
  // placed (landed again at its position) and (1) within the corner bound (the cut back within 2 · √2 · attractCm; at
  // every corner since round S13, C-0455 — an obtuse one too, form (1″)). Its residual forms: (1′) a corner beyond the
  // corner bound of every vertex of the path it re-enters (committed with a branch, refused 'branches' under a linear
  // key); (2) a first arm shorter than √2 · attractCm folded back over by the second, only pprev near (a re-ordered
  // simple run, committed under every key).
  // Keeping the corner with the path left out of step 3 measured a census rise (C-0456), so both wait for M4's thin-face
  // handling (reentry.test.ts pins each form).
  let result = passes('watch');
  if (reentered(result)) {
    const back = passes('back');
    result = back.ok ? back : passes(null);
  }
  // THE FIFTH PASS (round S14, LINE 1; the session's ruling on its place): at most once per chain, after the whole watch /
  // back / null sequence has ended — never inside `passes` — and only when its final result is a refusal for the bound
  // (`boundRefusal`) that is no retrace. It runs as the cut back's pass ('back'), with the second pass's readings and the
  // end rule read first as in the third (`ctx.endRules`), and `ctx.fifth` set for its whole run: step 2's in-bound
  // landings, the ends judged, the wedge corner's bound and a crossing's in-bound landing read it where the third and
  // fourth passes read `ctx.strip`, and its own readings of notBuilt #2's classes run (`fifthReadings`). Only its CLEAN
  // COMMIT replaces the refusal (ok — a retrace is never one); any other end — a refusal, E_WORK_LIMIT, a retrace — is
  // discarded, its writes undone, and the base's refusal is returned with its code and full detail as they were. The work
  // it charged stays charged (insert/classes.ts `charge`; a named shift source of the round). A chain the base commits
  // never reaches it.
  //
  // Round S18: the pass's last reading of a segment it is refusing is THE PORT ROUTE (`portRoute`); a pass that ends on a
  // segment all the same is run once more with the port route first on every segment (`ctx.fifth.ports`), as the route
  // of an earlier segment may be what closes the refused one in. A pass that ends at a retrace no port route has part in
  // is not run again. Before it, a chain above L0 with a point farther than the bound outside every L0 face is refused
  // E_LEVEL (`beyondL0`): no route of it can be lawful, and its refusal names the rule, not the bound (LINE 2).
  //
  // Round S24: where the second attempt has ended as the first did, a third is made as it, with two readings behind the
  // port route: the fan (`PortSearch.fans`) and the pair (`byPair`). Neither is asked before, so a chain an earlier
  // attempt commits meets none of them; its searches test PORT_ARCS arcs together, and past that the attempt ends.
  if (!result.ok && boundRefusal(result) && !reentered(result) && beyondL0()) result = err('E_LEVEL', outsideDetail(n));
  if (!result.ok && boundRefusal(result) && !reentered(result)) {
    ctx.chainPath = 'back';
    ctx.endRules = true;
    let fifth = attempt(true, null, true);
    const again = (): boolean => !fifth.ok && (!reentered(fifth) || ctx.fifth?.viaPorts === true) && fifth.code !== 'E_WORK_LIMIT';
    if (again()) fifth = attempt(true, null, true, true);
    if (again()) fifth = attempt(true, null, true, true, true);
    ctx.fifth = null;
    ctx.chainPath = null;
    if (fifth.ok) result = fifth;
  }
  ctx.chainPath = null;
  if (openedLog) endIndexBatch(p);
  return result;
}
