// Row rewrites and their consequences (§2.2 rule 3 *Dissolution*, *Levels follow the rows — demotion (a) – (c)*, split
// restoration; §3.3 *No item changes in place*; §3.6 step 5's re-walk, here for removals). M0-a-06.
//
// `removeEdges`, `clearFiner` and `retypeEdges` (§3.4) all end the same way: rows are added and stripped, edges left
// with no row are deleted, and then — rule 3 — (a) an edge whose remaining rows are all above its birth level takes the
// lowest of them; (b) a `split` vertex keeps its flag only while a run it split survives the batch, and a vertex
// stripped of its last vertex role row other than knot and `shape` rows loses its kernel pin; then the vertices' `shape`
// rows are settled (`settleShapeRows`); (c) in canonical order (y, then x), a vertex with no incident edge and no vertex
// row of its level or coarser takes the lowest level among its edges and rows (with neither it is freed); then the
// dissolution rule and split restoration, vertex by vertex, for those of the batch's level or finer. `rewriteRows` is
// that sequence, with the face records and the index kept as §2.2 rule 2 and §3.3 state:
//
// * the faces a deleted or demoted edge no longer bounds are re-walked at each level it vanished from: the old records
//   beside it (found before any write) give the new cycles; a cycle of positive exact area is a face's outer ring, every
//   other one a hole of the smallest such face holding it; each new face keeps the record of its old regions with the
//   smallest canonical key (§3.3's face key, read on lattice positions — never a slot), the others freed and their
//   children re-parented to it; a level-l face left with no level-l edge on its rings and no surviving child is its
//   parent's own child again and keeps no record (rule 2) — C-0185 (3); the rule climbs: a coarser own child (no edge of
//   its level on its rings, so no vanishing edge gathers it) whose every child the pass frees is freed too, up to L1,
//   listed among the batch's removed records and its index item tombstoned (C-0219);
// * a dissolved vertex's two edges become one: the edge pair at the run's start end is kept (the run's handle never
//   changes, §3.3), and every record that stored the dropped pair's half-edges stores the kept pair's;
// * the index is written only where an item changed (§3.3's "no item changes in place", §3.10's freshness row): a
//   vertex whose level changed or which was freed, a route edge whose run lost or gained a vertex of its level (its
//   handle, level or ends differ) — a Steiner vertex leaving a coarser run leaves that run's item alone, as one joining
//   it does (§3.3) — and a face whose own-level ring changed.
//
// Every list this module orders is ordered by lattice positions or canonical keys; slots are only lookup keys. A vertex's
// rotation is read with the arena's `outgoing`, only between whole writes — a pair's deletion relinks both its ends before
// it frees the pair, a dissolution's merge relinks the far vertex before the next merge, and the face pass writes face
// records only — so every read finds a live vertex with a closed rotation, and `outgoing`'s assertion is the fail-safe of
// a corrupted arena (§3.11's assertion class). The exact tests are the kernel's shared ones: num/exact.ts's
// `insideDoubledRing` and `comparePoints`, insert/placement.ts's `HOT_PIXEL_SQ` (C-0314).
import {
  addRoleRow,
  allocFace,
  compareVertices,
  dest,
  faceHoles,
  faceKey,
  faceWalk,
  freeEdgePair,
  freeFace,
  freeVertex,
  idOf,
  intern,
  isFaceLive,
  isHalfEdgeLive,
  isVertexLive,
  outgoing,
  removeRoleRow,
  roleInfo,
  rowElement,
  rowsOn,
  setFaceHoles,
  setFaceOwner,
  walkRing,
  VERTEX_PINNED,
  VERTEX_SPLIT,
  VERTEX_STEINER,
  type FaceId,
  type Five,
  type HalfEdgeId,
  type Plat,
  type VertexId,
} from '../arena/index.js';
import {
  homeOf,
  indexAdd,
  indexChange,
  indexDelete,
  indexRelevel,
  ITEM_EDGE,
  ITEM_FACE,
  ITEM_VERTEX,
  query,
  routeRun,
  type Box,
  type ItemRef,
} from '../index/index.js';
import { setHome } from '../index/items.js';
import { TX_FACES_WALKED } from '../insert/index.js';
import { HOT_PIXEL_SQ, segmentCloserThan } from '../insert/placement.js';
import { WALK_REACH_CM } from '../insert/rewalk.js';
import { comparePoints, insideDoubledRing } from '../num/exact.js';
import { area2, LATTICE, orient2d } from '../num/index.js';
import type { Cm, LatticePoint, Level } from '../types/index.js';
import { chargeTx, check, noteRow, type OpenTx } from './state.js';
import { setFacesOuter, setFacesParent, setFacesStage, setHalfEdgesLevel, setHalfEdgesNext, setHalfEdgesOrigin, setHalfEdgesPrev, setVerticesFlags, setVerticesLevel, setVerticesOut } from '../arena/write.js';

const LV: readonly Level[] = [0, 1, 2, 3, 4];

/** A row a rewrite adds: on a half-edge's pair (an edge role) or a vertex (a vertex role), at a level. */
export interface AddRow {
  readonly element: number;
  readonly role: number;
  readonly entity: string;
  readonly ordinal: number;
  readonly level: Level;
}

/** One rewrite: rows added, rows stripped, extra vertices to re-level, and records to clear whatever their rings. */
export interface Rewrite {
  readonly strip: readonly number[];
  readonly add: readonly AddRow[];
  readonly vertices?: readonly VertexId[];
  /** clearFiner's cleared records per level: freed (or, where a face must keep a record, emptied of their owner). */
  readonly clear?: Five<ReadonlySet<FaceId>>;
}

// ---- small helpers --------------------------------------------------------------------------------------------------

/**
 * The box a half-edge a–b asks the index with for the record whose walk holds it: `WALK_REACH_CM` past its ends (session
 * round S7, C-0349's form): the index reads a level-m record on its level-m route, while the half-edge may join two
 * Steiner vertices up to a hot pixel per level finer off that route, outside a tighter box.
 */
function box(p: Plat, a: VertexId, b: VertexId): Box {
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const r = WALK_REACH_CM;
  return { minX: Math.min(X[a], X[b]) - r, minY: Math.min(Y[a], Y[b]) - r, maxX: Math.max(X[a], X[b]) + r, maxY: Math.max(Y[a], Y[b]) + r };
}

function ringBox(p: Plat, rings: readonly (readonly HalfEdgeId[])[]): Box {
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const ring of rings) {
    for (const h of ring) {
      const v = O[h];
      minX = Math.min(minX, X[v]);
      minY = Math.min(minY, Y[v]);
      maxX = Math.max(maxX, X[v]);
      maxY = Math.max(maxY, Y[v]);
    }
  }
  return { minX: minX - 1, minY: minY - 1, maxX: maxX + 1, maxY: maxY + 1 };
}

/** A row's text with its level: identical row sets compare equal. */
function rowText(p: Plat, r: number): string {
  const R = p.roles;
  return `${R.kind[r]}/${R.entity[r]}/${R.ordinal[r]}/${R.level[r]}`;
}

/** The rows of a pair (by its half-edge), as texts, restricted to rows of level ≤ `upTo` (all when 4). */
function pairRows(p: Plat, h: HalfEdgeId, upTo: number = 4): string[] {
  return rowsOn(p, 'edge', h).filter((r) => p.roles.level[r] <= upTo).map((r) => rowText(p, r));
}

function sameList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

/**
 * The face record at `level` whose ring holds half-edge h on its left — a record storing a half-edge of that ring — or
 * −1 where the level holds no record there (its parent is its own child, or L0's unbounded outside). Walks one ring,
 * charged to `tx.facesWalked`; the candidates come from the index, which must be current for the level's faces.
 */
export function recordLeftOf(t: OpenTx, level: Level, h: HalfEdgeId): FaceId {
  const p = t.plat;
  const ring = new Set<HalfEdgeId>(walkRing(p, level, h));
  chargeTx(t, TX_FACES_WALKED, 1);
  const O = p.halfEdges.origin;
  const F = p.faces[level];
  for (const f of query(p, t.key, level, box(p, O[h], O[h ^ 1]), { faces: true }).faces) {
    if (ring.has(F.outer[f])) return f;
    for (const g of faceHoles(p, level, f)) if (ring.has(g)) return f;
  }
  return -1;
}

function pointsOf(p: Plat, ring: readonly HalfEdgeId[]): LatticePoint[] {
  const O = p.halfEdges.origin;
  return ring.map((h) => ({ x: p.vertices.x[O[h]] as Cm, y: p.vertices.y[O[h]] as Cm }));
}

/** The half-edge of a cycle leaving its lowest (y, x) vertex: the stored half-edge a re-walked record takes (slot-free). */
function lowestHalf(p: Plat, cycle: readonly HalfEdgeId[]): HalfEdgeId {
  const O = p.halfEdges.origin;
  let best = cycle[0];
  for (const h of cycle) {
    const c = compareVertices(p, O[h], O[best]);
    if (c < 0 || (c === 0 && compareVertices(p, dest(p, h), dest(p, best)) < 0)) best = h;
  }
  return best;
}

/** The far end of h in the level-l view: along its run, past every vertex finer than l, to the first of level l or coarser. */
export function viewEnd(p: Plat, h: HalfEdgeId, l: number): VertexId {
  const T = p.halfEdges;
  let g = h;
  for (let guard = 0; ; guard++) {
    check(guard <= T.origin.length, `the run along half-edge ${h} does not end`);
    const u = dest(p, g);
    if (p.vertices.level[u] <= l) return u;
    const on = outgoing(p, u).filter((x) => x !== (g ^ 1) && T.level[x >> 1] <= l);
    if (on.length !== 1) return u;
    g = on[0];
  }
}

/** v's two neighbours along its edges ha, hb of one level, in the pair's level view (v's own, where v is finer than they are). */
function neighboursOn(p: Plat, v: VertexId, ha: HalfEdgeId, hb: HalfEdgeId): [VertexId, VertexId] {
  const l = Math.max(p.halfEdges.level[ha >> 1], p.vertices.level[v]);
  return [viewEnd(p, ha, l), viewEnd(p, hb, l)];
}

/**
 * Does v lie on the run its two incident edges ha, hb form — within the hot pixel (0.71 cm, §3.6's placement bound) of
 * that run's own-level route: for a vertex finer than the edges, the route between the run's ends of their level; for
 * one of their level or coarser, the segment joining its two neighbours in their level view? A chain's own corner that a
 * split vertex carries (a chain landing on another's edge) has two edges with identical rows but splits no run of its
 * own; this is what tells the two apart (C-0185 (4)). Exact: integer orientation and dot products against 0.71².
 */
function onRun(p: Plat, v: VertexId, ha: HalfEdgeId, hb: HalfEdgeId): boolean {
  if (p.vertices.level[v] <= p.halfEdges.level[ha >> 1]) return nearSegment(p, v, ...neighboursOn(p, v, ha, hb));
  const run = routeRun(p, ha).halfEdges;
  return nearSegment(p, v, p.halfEdges.origin[run[0]], dest(p, run[run.length - 1]));
}

/** Is v within `times` hot pixels of the segment a–b, its projection on it? Exact: integer orientation and dot products. */
export function nearSegment(p: Plat, v: VertexId, a: VertexId, b: VertexId, times: 1 | 2 = 1): boolean {
  const X = p.vertices.x;
  const Y = p.vertices.y;
  if (a === b) return false;
  const dx = X[b] - X[a];
  const dy = Y[b] - Y[a];
  const l2 = dx * dx + dy * dy;
  const dot = (X[v] - X[a]) * dx + (Y[v] - Y[a]) * dy;
  if (dot < 0 || dot > l2) return false;
  const o = orient2d(X[a], Y[a], X[b], Y[b], X[v], Y[v]);
  return o * o <= times * times * HOT_PIXEL_SQ * l2;
}

/**
 * Do the rows say that v split a run its edges ha, hb of one level m form (§2.2 rule 3; hardening round S13, Q228) — a
 * run of an entity e with a level-m row on both, on exactly two of v's edges, where v carries no `(shape, e)` row and
 * stands within twice the hot pixel (1.42 cm) of the segment between its two neighbours? `insertChain` marks every own
 * point and every bend of e's chain on a split vertex with that row, so a split vertex without it is one e's edge was cut
 * at — also where the piece it was placed on is long gone, which no segment of the standing arena can show. The bound
 * holds what no writer marks: a chain can come to bend at v by a join, a warp, or the removal of its entity's second
 * chain. Everything is read in the level-m view, as `settleShapeRows` reads it.
 */
function splitByRows(p: Plat, v: VertexId, ha: HalfEdgeId, hb: HalfEdgeId): boolean {
  if (!nearSegment(p, v, ...neighboursOn(p, v, ha, hb), 2)) return false;
  const R = p.roles;
  const m = p.halfEdges.level[ha >> 1];
  const other = levelRows(p, hb, m);
  const shared = rowsOn(p, 'edge', ha).filter((r) => R.level[r] === m && other.includes(rowText(p, r))).map((r) => R.entity[r]);
  const own = rowsOn(p, 'vertex', v).filter((r) => isShape(R.kind[r]) && R.level[r] <= m).map((r) => R.entity[r]);
  const round = entitiesRound(p, v, m);
  return shared.some((e) => !own.includes(e) && round.filter((es) => es.includes(e)).length === 2);
}

/** Is a vertex role the kernel-internal `shape` (§2.2 rule 3; registry version 2)? */
function isShape(role: number): boolean {
  return roleInfo(role).name === 'shape';
}

/** Does a vertex row name a feature (§2.2 rule 3 (b)'s pin rule): every vertex role but the knot roles and `shape`? */
function namesFeature(role: number): boolean {
  return !roleInfo(role).knot && !isShape(role);
}

/** v's incident edges in the level-m view (§2.2: level m or coarser), each as the entities of its rows of that view. */
function entitiesRound(p: Plat, v: VertexId, m: number): number[][] {
  const R = p.roles;
  return outgoing(p, v)
    .filter((h) => p.halfEdges.level[h >> 1] <= m)
    .map((h) => rowsOn(p, 'edge', h).filter((r) => R.level[r] <= m).map((r) => R.entity[r]));
}

/** Rule M1 of `settleShapeRows` for the `shape` row r on v: its entity's edge rows lie on fewer than two of v's edges. */
function passesNoMore(p: Plat, v: VertexId, r: number): boolean {
  const e = p.roles.entity[r];
  return entitiesRound(p, v, p.roles.level[r]).filter((es) => es.includes(e)).length < 2;
}

/**
 * Settles v's `shape` rows — a chain's own point on another chain's run it passes through (§2.2 rule 3; amendment ab item
 * 997) — by the one rule of every writer (hardening round S10, C-0538). An entity e's row, read on the arena as it stands
 * after the flags' step, one decision for all of v's rows:
 *   (M1) e's edge rows on fewer than two of v's edges (e ends here or is gone) — stripped;
 *   (M2) else v without the split flag — stripped;
 *   (M3) else v of degree 2 with no other entity's row on either edge — stripped AND the flag cleared: v is e's own
 *        shape vertex, as if e had been inserted alone;
 *   (M4) else kept: another entity still along a side, or another chain meeting v, or e on a third edge.
 * A row of level m is read in the level-m view — v's edges and their rows of level m or coarser: what a finer level put
 * there decides nothing, so a level's content never depends on whether a finer one was derived, and a finer batch never
 * settles a coarser row (§3.3: no finer batch moves a coarser level's digest). Returns whether it stripped a row.
 */
export function settleShapeRows(t: OpenTx, v: VertexId): boolean {
  const p = t.plat;
  const R = p.roles;
  const rows = rowsOn(p, 'vertex', v).filter((r) => isShape(R.kind[r]));
  if (rows.length === 0) return false;
  const split = (p.vertices.flags[v] & VERTEX_SPLIT) !== 0;
  const strip: number[] = [];
  let own = false;
  for (const r of rows) {
    if (passesNoMore(p, v, r) || !split) {
      strip.push(r);
      continue;
    }
    const round = entitiesRound(p, v, R.level[r]);
    if (round.length !== 2 || round.some((es) => es.some((x) => x !== R.entity[r]))) continue;
    strip.push(r);
    own = true;
  }
  for (const r of strip) {
    noteRow(t, R.kind[r], R.entity[r], R.ordinal[r]);
    removeRoleRow(p, r);
  }
  if (own) {
    setVerticesFlags(p, v, p.vertices.flags[v] & ~VERTEX_SPLIT);
    t.log.unflagged.push(v);
  }
  return strip.length > 0;
}

/**
 * The commit's settlement: every vertex whose split flag the batch cleared, by any writer — the log's `unflagged`, and its
 * `moved` where the flag is gone (a warp step clears a moved free vertex's flag and lists it there alone) — has its
 * `shape` rows settled. A vertex a rewrite settled already holds nothing more to strip.
 */
export function settleUnflagged(t: OpenTx): void {
  const p = t.plat;
  const vs = new Set<VertexId>(t.log.unflagged);
  for (const v of t.log.moved) if (isVertexLive(p, v) && (p.vertices.flags[v] & VERTEX_SPLIT) === 0) vs.add(v);
  const live = [...vs].filter((v) => isVertexLive(p, v)).sort((a, b) => compareVertices(p, a, b));
  for (const v of live) if (settleShapeRows(t, v)) t.log.vertices.push(v);
}

/** Removes an edge pair (no row left on it) from both endpoints' rotations and frees it (§2.2's half-edge links). */
function deletePair(p: Plat, e: number): void {
  const T = p.halfEdges;
  const h = 2 * e;
  const g = h + 1;
  const a = T.origin[h];
  const b = T.origin[g];
  // At a: x → h becomes x → next(g); at b: x' → g becomes x' → next(h).
  const x = T.prev[h];
  const y = T.next[g];
  const x2 = T.prev[g];
  const y2 = T.next[h];
  if (x !== g) {
    setHalfEdgesNext(p, x, y);
    setHalfEdgesPrev(p, y, x);
  }
  if (x2 !== h) {
    setHalfEdgesNext(p, x2, y2);
    setHalfEdgesPrev(p, y2, x2);
  }
  if (p.vertices.out[a] === h) setVerticesOut(p, a, x === g ? -1 : y);
  if (p.vertices.out[b] === g) setVerticesOut(p, b, x2 === h ? -1 : y2);
  freeEdgePair(p, h);
}

// ---- the saved state -------------------------------------------------------------------------------------------------

/** An old record at a level, saved before any write: its rings, key points, attributes, children and index home. */
interface OldRecord {
  readonly f: FaceId;
  readonly level: Level;
  readonly rings: HalfEdgeId[][];
  readonly ringPoints: LatticePoint[][];
  readonly key: [LatticePoint, LatticePoint];
  readonly children: FaceId[];
}

/** A route edge's identity before the rewrite (§3.3: its level, its handle pair, its two ends) and its pairs. */
interface OldRun {
  readonly level: Level;
  readonly handle: number;
  readonly a: VertexId;
  readonly b: VertexId;
  readonly pairs: number[];
  readonly home: number;
}

function runOf(p: Plat, e: number): { level: Level; handle: number; a: VertexId; b: VertexId; pairs: number[] } {
  const run = routeRun(p, 2 * e);
  const hs = run.halfEdges;
  return { level: run.level, handle: hs[0] >> 1, a: p.halfEdges.origin[hs[0]], b: dest(p, hs[hs.length - 1]), pairs: hs.map((h) => h >> 1) };
}

/** Two old records by their canonical keys (§3.3's face key: two lattice points, each y then x). */
function keyCmp(a: OldRecord, b: OldRecord): number {
  return comparePoints(a.key[0], b.key[0]) || comparePoints(a.key[1], b.key[1]);
}

/** The records round a split vertex at each level, found before any write (the dissolution's and restoration's faces). */
interface Around {
  readonly level: Level;
  readonly f: FaceId;
}

/**
 * Applies a rewrite on the open transaction and every consequence of §2.2 rule 3 (see the module comment). The caller
 * has decided every refusal; this writes and does not refuse (a broken precondition throws). Every read of the index
 * happens before the first write and every index write after the last arena write, so no query ever sees the arena
 * half-written. Returns false when the batch's work limit is now exceeded (the batch is doomed and will reject).
 */
export function rewriteRows(t: OpenTx, w: Rewrite): boolean {
  const p = t.plat;
  const T = p.halfEdges;
  const R = p.roles;
  const L = p.vertices.level;
  const strip = new Set<number>(w.strip);
  const clear = w.clear;

  // ---- the plan: what loses rows, what is deleted, what is demoted (a) ----
  const touchedPairs = new Set<number>();
  const vertexRowsLost = new Map<VertexId, number[]>();
  for (const r of strip) {
    const el = rowElement(p, r);
    if (roleInfo(R.kind[r]).kind === 'edge') touchedPairs.add(el);
    else {
      const list = vertexRowsLost.get(el) ?? [];
      list.push(r);
      vertexRowsLost.set(el, list);
    }
  }
  const addsOn = new Map<number, AddRow[]>();
  for (const a of w.add) {
    if (roleInfo(a.role).kind === 'edge') {
      const e = a.element >> 1;
      touchedPairs.add(e);
      const list = addsOn.get(e) ?? [];
      list.push(a);
      addsOn.set(e, list);
    }
  }
  const deleted = new Set<number>();
  const demoted = new Map<number, Level>();
  for (const e of touchedPairs) {
    let lowest = 5;
    for (const r of rowsOn(p, 'edge', 2 * e)) if (!strip.has(r)) lowest = Math.min(lowest, R.level[r]);
    for (const a of addsOn.get(e) ?? []) lowest = Math.min(lowest, a.level);
    if (lowest === 5) deleted.add(e);
    else if (lowest > T.level[e]) demoted.set(e, lowest as Level);
    else check(lowest === T.level[e], `an edge's birth level is the lowest level among its rows (pair ${e})`);
  }
  const vstar = new Set<VertexId>();
  for (const e of touchedPairs) {
    vstar.add(T.origin[2 * e]);
    vstar.add(T.origin[2 * e + 1]);
  }
  for (const v of vertexRowsLost.keys()) vstar.add(v);
  for (const v of w.vertices ?? []) if (isVertexLive(p, v)) vstar.add(v);
  for (const a of w.add) if (roleInfo(a.role).kind === 'vertex') vstar.add(a.element);

  // ---- the before-image of what the consequences read (every index read is here) ----
  // The runs each split vertex split (C-0185 (4), C-0223; hardening round S13): every pair of its incident edges of one
  // level, whatever that level, that survives the batch at one level and that the vertex lies on — by the segment between
  // its neighbours (`onRun`) or by the rows (`splitByRows`). Decided for every split vertex on the arena as the batch found
  // it: rule 3 (b), dissolution and split restoration read these pairs (followed through the batch's earlier merges), never
  // the geometry after a merge — dissolving one crossing of a run moves the far end of the next.
  const levelAfter = (e: number): Level => demoted.get(e) ?? (T.level[e] as Level);
  /**
   * Every vertex near the run a pair of v's edges may become: of the run's level or coarser, in the box of the stretch
   * the batch may join through v, grown by minEdge — on each side on to the first vertex that is no split of the run
   * (unflagged, pinned, or not between two edges of it once the batch's edges are gone).
   */
  const nearStretch = (v: VertexId, ha: HalfEdgeId, hb: HalfEdgeId): readonly VertexId[] => {
    const m = levelAfter(ha >> 1);
    const box: { minX: number; minY: number; maxX: number; maxY: number } = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    const take = (u: VertexId): void => {
      box.minX = Math.min(box.minX, p.vertices.x[u] - LATTICE.minEdgeCm);
      box.minY = Math.min(box.minY, p.vertices.y[u] - LATTICE.minEdgeCm);
      box.maxX = Math.max(box.maxX, p.vertices.x[u] + LATTICE.minEdgeCm);
      box.maxY = Math.max(box.maxY, p.vertices.y[u] + LATTICE.minEdgeCm);
    };
    take(v);
    for (const h0 of [ha, hb]) {
      let h = h0;
      for (let guard = 0; dest(p, h) !== v; guard++) {
        check(guard <= T.origin.length, `the stretch through vertex ${v} does not end`);
        const u = dest(p, h);
        take(u);
        const flags = p.vertices.flags[u];
        if (L[u] <= m && ((flags & VERTEX_SPLIT) === 0 || (flags & VERTEX_PINNED) !== 0)) break;
        const on = outgoing(p, u).filter((g) => g !== (h ^ 1) && !deleted.has(g >> 1) && levelAfter(g >> 1) <= m);
        if (on.length !== 1) break;
        h = on[0];
      }
    }
    return query(p, t.key, m, box, { vertices: true }).vertices;
  };
  /** A run of a split vertex: its two pairs, and — where the rows alone say so — the vertices near the stretch. */
  interface SplitRun {
    readonly x: number;
    readonly y: number;
    readonly near: readonly VertexId[] | null;
  }
  const runsOf = new Map<VertexId, SplitRun[]>();
  for (const v of vstar) {
    if ((p.vertices.flags[v] & VERTEX_SPLIT) === 0) continue;
    const inc = outgoing(p, v).filter((h) => !deleted.has(h >> 1));
    const runs: SplitRun[] = [];
    inc.forEach((ha, i) => {
      for (const hb of inc.slice(i + 1)) {
        const x = ha >> 1;
        const y = hb >> 1;
        if (T.level[x] !== T.level[y] || levelAfter(x) !== levelAfter(y)) continue;
        if (onRun(p, v, ha, hb)) runs.push({ x, y, near: null });
        else if (splitByRows(p, v, ha, hb)) runs.push({ x, y, near: nearStretch(v, ha, hb) });
      }
    });
    runsOf.set(v, runs);
  }
  // The records beside every edge that vanishes from a level's view, and the cleared records.
  const old: Map<FaceId, OldRecord>[] = LV.map(() => new Map());
  const saveRecord = (level: Level, f: FaceId, into: Map<FaceId, OldRecord>[] = old, walked?: HalfEdgeId[][]): void => {
    if (f < 0 || into[level].has(f)) return;
    const rings = walked ?? faceWalk(p, level, f);
    if (walked === undefined) chargeTx(t, TX_FACES_WALKED, rings.length);
    const k = faceKey(p, level, f);
    const children: FaceId[] = [];
    if (level < 4) {
      const up = (level + 1) as Level;
      const Fu = p.faces[up];
      for (const c of query(p, t.key, up, ringBox(p, rings), { faces: true }).faces) if (Fu.parent[c] === f) children.push(c);
    }
    into[level].set(f, {
      f,
      level,
      rings,
      ringPoints: rings.map((r) => pointsOf(p, r)),
      key: [{ x: p.vertices.x[k[0]] as Cm, y: p.vertices.y[k[0]] as Cm }, { x: p.vertices.x[k[1]] as Cm, y: p.vertices.y[k[1]] as Cm }],
      children,
    });
  };
  // A side with no record at the level is its parent's own child there: its rings at the level (the coarser record's,
  // walked at this level) seed the re-walk too, so the face it merges into gets every ring it brings (C-0185 (3)).
  const seeds: HalfEdgeId[][][] = LV.map(() => []);
  // The records beside an edge demoted past their level: the face each joins still holds that (finer) edge, so it keeps a
  // record — the parent of the own children the edge's new level needs (rule 2; C-0189 (1)).
  const holdsDemoted: Set<FaceId>[] = LV.map(() => new Set());
  const sideAt = (l: Level, h: HalfEdgeId, demotedSide = false): void => {
    const f = recordLeftOf(t, l, h);
    if (f >= 0) {
      saveRecord(l, f);
      if (demotedSide) holdsDemoted[l].add(f);
      return;
    }
    seeds[l].push(walkRing(p, l, h));
    for (let m = l - 1; m >= 0; m--) {
      const g = recordLeftOf(t, m as Level, h);
      if (g < 0) continue;
      const Fm = p.faces[m];
      for (const s of [Fm.outer[g], ...faceHoles(p, m as Level, g)]) seeds[l].push(walkRing(p, l, s));
      chargeTx(t, TX_FACES_WALKED, 1);
      break;
    }
  };
  for (const l of LV) {
    for (const e of deleted) if (T.level[e] <= l) for (const h of [2 * e, 2 * e + 1]) sideAt(l, h);
    for (const [e, nl] of demoted) if (T.level[e] <= l && l < nl) for (const h of [2 * e, 2 * e + 1]) sideAt(l, h, true);
    if (clear !== undefined) for (const f of clear[l]) saveRecord(l, f);
  }
  // The records round every split vertex (the ones the dissolution and split restoration may change).
  const aroundV = new Map<VertexId, Around[]>();
  for (const v of vstar) {
    if ((p.vertices.flags[v] & VERTEX_SPLIT) === 0) continue;
    const inc = outgoing(p, v);
    const list: Around[] = [];
    for (const l of LV) {
      for (const h of inc) {
        if (T.level[h >> 1] > l) continue;
        const f = recordLeftOf(t, l, h);
        if (f >= 0 && !list.some((x) => x.level === l && x.f === f)) list.push({ level: l, f });
      }
    }
    aroundV.set(v, list);
  }
  // The route edges whose runs may change, and the vertices whose items may.
  const oldRuns = new Map<number, OldRun>();
  const saveRun = (e: number): void => {
    if (!isHalfEdgeLive(p, 2 * e)) return;
    const r = runOf(p, e);
    if (oldRuns.has(r.handle)) return;
    oldRuns.set(r.handle, { ...r, home: homeOf(p, { kind: ITEM_EDGE, level: r.level, slot: r.handle }) });
  };
  for (const e of touchedPairs) saveRun(e);
  for (const v of vstar) for (const h of outgoing(p, v)) saveRun(h >> 1);
  const oldVertex = new Map<VertexId, { level: Level; home: number }>();
  for (const v of vstar) oldVertex.set(v, { level: L[v] as Level, home: p.indexHome.vertex[v] });
  const faceHome = new Map<string, number>();
  const noteHome = (level: Level, f: FaceId): void => {
    const k = `${level}:${f}`;
    if (!faceHome.has(k)) faceHome.set(k, homeOf(p, { kind: ITEM_FACE, level, slot: f }));
  };
  // A demoted edge is an edge of its new level: where that level holds no record beside it, its own children are
  // materialised down to that level (§2.2 rule 2; C-0185 (3)). The record they hang from is found after the face pass
  // (materialise); noted now, finest first, are the record that holds the side at the edge's old level and that record's
  // ancestors (rule 2's parents), which the gathering of the own-child ancestors below leaves alone.
  const materialisePlan: MaterialisePlan[] = [];
  for (const [e, nl] of demoted) {
    for (const h of [2 * e, 2 * e + 1]) {
      if (recordLeftOf(t, nl, h) >= 0) continue;
      const bases: { level: Level; f: FaceId }[] = [];
      const m0 = T.level[e] as Level;
      const f0 = recordLeftOf(t, m0, h);
      const top = f0 >= 0 ? f0 : -1;
      if (top >= 0) bases.push({ level: m0, f: top });
      for (let l = m0 - 1, g = top >= 0 ? p.faces[m0].parent[top] : -1; l >= 0 && g >= 0; g = p.faces[l].parent[g], l--) bases.push({ level: l as Level, f: g });
      if (top < 0) {
        for (let l = m0 - 1; l >= 0; l--) {
          const g = recordLeftOf(t, l as Level, h);
          if (g < 0) continue;
          bases.push({ level: l as Level, f: g });
          for (let k = l - 1, q = p.faces[l].parent[g]; k >= 0 && q >= 0; q = p.faces[k].parent[q], k--) bases.push({ level: k as Level, f: q });
          break;
        }
      }
      materialisePlan.push({ h, level: nl, old: m0, bases });
    }
  }
  // The own-child ancestors of every saved record (rule 2, C-0185 (3)'s keep rule, C-0219): a record coarser than the
  // vanishing edges with no edge of its own level on its rings has no edge the rewrite deletes or demotes, so no side
  // gathers it — yet where the face pass frees its every child it is its parent's own child again and keeps no record.
  // Gathered now, before any write (its children by the index): each saved record's parent chain, finest first, up to
  // L1, while the parent is an own child: a parent with an edge of its level keeps its record whatever, and so does one
  // with an edge this rewrite demotes to that level (hardening round S14). A coarser record a demoted edge's own children
  // will hang from (a materialise base) is never a candidate.
  const ancestors: Map<FaceId, OldRecord>[] = LV.map(() => new Map());
  const based = new Set<string>();
  for (const plan of materialisePlan) for (const b of plan.bases) based.add(`${b.level}:${b.f}`);
  const ownLevelEdge = new Set<string>();
  for (let l = 4; l >= 2; l--) {
    const up = (l - 1) as Level;
    const F = p.faces[l];
    for (const f of [...old[l].keys(), ...ancestors[l].keys()]) {
      const q = F.parent[f];
      if (q < 0) continue;
      const k = `${up}:${q}`;
      if (old[up].has(q) || ancestors[up].has(q) || ownLevelEdge.has(k) || based.has(k)) continue;
      check(isFaceLive(p, up, q), `an L${l} record's parent is a live L${up} record`);
      const rings = faceWalk(p, up, q);
      chargeTx(t, TX_FACES_WALKED, rings.length);
      if (rings.some((ring) => ring.some((h) => (demoted.get(h >> 1) ?? T.level[h >> 1]) === up))) {
        ownLevelEdge.add(k);
        continue;
      }
      saveRecord(up, q, ancestors, rings);
    }
  }
  for (const l of LV) for (const f of ancestors[l].keys()) noteHome(l, f);
  for (const l of LV) for (const f of old[l].keys()) noteHome(l, f);
  for (const list of aroundV.values()) for (const a of list) noteHome(a.level, a.f);
  if (t.work.total > t.workLimit) return false;

  // Which vertices lose a vertex row that names a feature (read before the strip, which frees the rows).
  const featureLost = new Map<VertexId, boolean>();
  for (const [v, lost] of vertexRowsLost) featureLost.set(v, lost.some((r) => namesFeature(R.kind[r])));

  // ---- writes: rows ----
  for (const a of w.add) {
    const r = addRoleRow(p, a.element, a.role, intern(p, a.entity), a.level, a.ordinal);
    noteRow(t, a.role, R.entity[r], a.ordinal);
  }
  for (const r of strip) {
    noteRow(t, R.kind[r], R.entity[r], R.ordinal[r]);
    removeRoleRow(p, r);
  }
  // (b), the pin: a vertex from which the batch strips its last vertex row other than knot rows and `shape` rows loses its
  // kernel pin — a row that names a feature stripped and none left; stripping only knot or `shape` rows keeps it, and a
  // `shape` row left keeps none alive (C-0189 (3); amendment ab item 998).
  for (const [v, lostFeature] of featureLost) {
    if ((p.vertices.flags[v] & VERTEX_PINNED) === 0) continue;
    const left = rowsOn(p, 'vertex', v).some((r) => namesFeature(R.kind[r]));
    if (lostFeature && !left) {
      setVerticesFlags(p, v, p.vertices.flags[v] & ~VERTEX_PINNED);
      t.log.unflagged.push(v);
    }
  }
  // (a) edges, then the deletions.
  for (const [e, nl] of demoted) {
    setHalfEdgesLevel(p, e, nl);
    const a = T.origin[2 * e];
    const b = T.origin[2 * e + 1];
    t.log.demotedEdges.push(compareVertices(p, a, b) <= 0 ? 2 * e : 2 * e + 1);
  }
  const ends = (e: number): [VertexId, VertexId] => {
    const a = T.origin[2 * e];
    const b = T.origin[2 * e + 1];
    return compareVertices(p, a, b) <= 0 ? [a, b] : [b, a];
  };
  const deletedSorted = [...deleted].sort((x, y) => {
    const ax = ends(x);
    const ay = ends(y);
    return compareVertices(p, ax[0], ay[0]) || compareVertices(p, ax[1], ay[1]);
  });
  for (const e of deletedSorted) {
    deletePair(p, e);
    t.log.edgesRemoved += 1;
  }

  // ---- the faces the deleted and demoted edges no longer bound (C-0185 (3)) ----
  const pass = facePass(t, old, seeds, clear, holdsDemoted, ancestors);
  const faceWrites = pass.writes;
  faceWrites.push(...materialise(t, materialisePlan, pass.coveredBy));

  const canonical = (vs: Iterable<VertexId>): VertexId[] => [...vs].filter((v) => isVertexLive(p, v)).sort((a, b) => compareVertices(p, a, b));
  // (b) flags: a split vertex keeps its flag while a run it split survives (hardening round S13, Q181): two of its edges of
  // one level, on such a run, still carry a row of their level in common — whatever else rides along on either side, begins
  // or ends at the vertex, and at whatever level the run is.
  for (const v of canonical(vstar)) {
    if ((p.vertices.flags[v] & VERTEX_SPLIT) === 0) continue;
    const survives = (runsOf.get(v) ?? []).some(({ x, y }) => {
      const other = levelRows(p, 2 * y, T.level[y]);
      return levelRows(p, 2 * x, T.level[x]).some((r) => other.includes(r));
    });
    if (!survives) {
      setVerticesFlags(p, v, p.vertices.flags[v] & ~VERTEX_SPLIT);
      t.log.unflagged.push(v);
    }
  }
  // The `shape` rows, on the flags as (b) left them and before (c), which keeps a vertex live while a row is on it.
  for (const v of canonical(vstar)) settleShapeRows(t, v);
  // (c) vertices, in canonical order.
  for (const v of canonical(vstar)) {
    const lv = L[v];
    const inc = outgoing(p, v);
    const vr = rowsOn(p, 'vertex', v);
    const coarse = inc.some((h) => T.level[h >> 1] <= lv) || vr.some((r) => R.level[r] <= lv);
    if (coarse) {
      // A vertex finer than an incident edge stands inside that edge's run — exactly two coarser edges, of one level,
      // with identical rows of it (§3.10's level consistency). A removal that leaves it an END of a coarser run (a Steiner
      // vertex on a run whose one side the batch deleted, the other demoted) makes it that run's own vertex: it takes the
      // lowest level among its edges and rows, as a promotion, listed (C-0189).
      const under = inc.filter((h) => T.level[h >> 1] < lv);
      if (under.length === 0) continue;
      const m = T.level[under[0] >> 1];
      // The run is single at every level the vertex stands inside — each r from the edges' level m up to the vertex's own
      // (exclusive): the two edges carry identical rows of level r (of level ≤ 1 at r = 1, as the routes chunk reads
      // them), so every level's rows stay constant along the level-r run through it (§3.10's level consistency read at
      // every level between; the encoder's `runRows`; session round S7).
      let single = under.length === 2 && T.level[under[1] >> 1] === m;
      for (let r = m; single && r < lv; r++) single = sameList(runLevelRows(p, under[0], r), runLevelRows(p, under[1], r));
      if (single) continue;
      let lowest = lv;
      for (const h of inc) lowest = Math.min(lowest, T.level[h >> 1]);
      for (const r of vr) lowest = Math.min(lowest, R.level[r]);
      setVerticesLevel(p, v, lowest);
      setVerticesFlags(p, v, p.vertices.flags[v] & ~VERTEX_STEINER);
      if ((p.vertices.flags[v] & VERTEX_SPLIT) !== 0) {
        setVerticesFlags(p, v, p.vertices.flags[v] & ~VERTEX_SPLIT);
        t.log.unflagged.push(v);
      }
      t.log.promoted.push(v);
      continue;
    }
    let lowest = 5;
    for (const h of inc) lowest = Math.min(lowest, T.level[h >> 1]);
    for (const r of vr) lowest = Math.min(lowest, R.level[r]);
    if (lowest === 5) {
      freeVertex(p, v);
      continue;
    }
    setVerticesLevel(p, v, lowest);
    t.log.demotedVertices.push(v);
  }
  // The dissolution rule, then split restoration.
  const moved = new Map<HalfEdgeId, HalfEdgeId>(); // a dropped half-edge → the kept one that replaces it
  const follow = (h: HalfEdgeId): HalfEdgeId => {
    let g = h;
    for (let guard = 0; moved.has(g); guard++) {
      check(guard <= moved.size, 'the replacement chain of dissolved half-edges does not end');
      g = moved.get(g) as HalfEdgeId;
    }
    return g;
  };
  // May v leave the run its edges ha, hb form now? Only where that run is one it split (runsOf's, each edge followed
  // through the merges made since: an edge a dissolution extended is the kept pair of the one v had). Where the rows alone
  // say so, only within the same bound of the edge restored, and only where that edge comes within minEdge of no vertex of
  // its level or coarser but its own two ends: the clearance row would refuse the batch. Otherwise v stays, flag and all,
  // and a later removal asks again. A FINER vertex in the way is not read — a coarse level never depends on whether a finer
  // one is there (§2.2 rule 2) — so there the row refuses, as it does for any restored edge.
  const mayLeave = (v: VertexId, ha: HalfEdgeId, hb: HalfEdgeId): boolean => {
    const run = (runsOf.get(v) ?? []).find(({ x, y }) => {
      const cx = follow(2 * x) >> 1;
      const cy = follow(2 * y) >> 1;
      return (cx === ha >> 1 && cy === hb >> 1) || (cx === hb >> 1 && cy === ha >> 1);
    });
    if (run === undefined || run.near === null) return run !== undefined;
    const [a, b] = neighboursOn(p, v, ha, hb);
    if (!nearSegment(p, v, a, b, 2)) return false;
    const X = p.vertices.x;
    const Y = p.vertices.y;
    return !run.near.some((w) => w !== v && w !== a && w !== b && isVertexLive(p, w) && L[w] <= T.level[ha >> 1]
      && segmentCloserThan(X[w], Y[w], X[a], Y[a], X[b], Y[b], LATTICE.minEdgeCm));
  };
  const changedFaces: Around[] = [];
  for (const v of canonical(vstar)) {
    dissolve(t, v, aroundV.get(v) ?? [], moved, changedFaces, mayLeave);
    restoreSplit(t, v, aroundV.get(v) ?? [], changedFaces, mayLeave);
  }
  // Every record that stored a dropped half-edge stores the kept one (the chain of replacements followed).
  if (moved.size > 0) {
    const fixed = new Set<string>();
    const fix = (level: Level, f: FaceId): void => {
      const k = `${level}:${f}`;
      if (fixed.has(k) || !isFaceLive(p, level, f)) return;
      fixed.add(k);
      const F = p.faces[level];
      setFacesOuter(p, level, f, follow(F.outer[f]));
      const hs = faceHoles(p, level, f);
      if (hs.some((h) => moved.has(h))) setFaceHoles(p, level, f, hs.map(follow));
    };
    for (const list of aroundV.values()) for (const a of list) fix(a.level, a.f);
    for (const fw of faceWrites) if (fw.keep) fix(fw.level, fw.f);
  }

  // ---- the index: only the items that changed, written now that the arena is whole again ----
  for (const [v, was] of oldVertex) {
    const item: ItemRef = { kind: ITEM_VERTEX, level: was.level, slot: v };
    if (!isVertexLive(p, v)) {
      indexDelete(p, item);
      t.journal.changed.push({ item, homeBefore: was.home, successor: null });
    } else if (L[v] !== was.level) {
      const now: ItemRef = { kind: ITEM_VERTEX, level: L[v] as Level, slot: v };
      indexRelevel(p, now, was.level);
      t.journal.changed.push({ item, homeBefore: was.home, successor: now });
    }
  }
  const newRuns = new Map<number, ReturnType<typeof runOf>>();
  for (const r of oldRuns.values()) {
    for (const e of r.pairs) {
      if (!isHalfEdgeLive(p, 2 * e)) continue;
      const n = runOf(p, e);
      if (!newRuns.has(n.handle)) newRuns.set(n.handle, n);
    }
  }
  const same = (o: OldRun, n: ReturnType<typeof runOf>): boolean => o.level === n.level && o.a === n.a && o.b === n.b;
  for (const o of oldRuns.values()) {
    const n = newRuns.get(o.handle);
    if (n !== undefined && same(o, n)) continue;
    const item: ItemRef = { kind: ITEM_EDGE, level: o.level, slot: o.handle };
    indexDelete(p, item);
    t.journal.changed.push({ item, homeBefore: o.home, successor: null });
  }
  for (const n of newRuns.values()) {
    const o = oldRuns.get(n.handle);
    if (o !== undefined && same(o, n)) continue;
    indexAdd(p, { kind: ITEM_EDGE, level: n.level, slot: n.handle });
  }
  const written = new Set<string>();
  const homeAt = (level: Level, f: FaceId): number => faceHome.get(`${level}:${f}`) ?? homeOf(p, { kind: ITEM_FACE, level, slot: f });
  for (const fw of faceWrites) {
    const k = `${fw.level}:${fw.f}`;
    if (written.has(k)) continue;
    written.add(k);
    const item: ItemRef = { kind: ITEM_FACE, level: fw.level, slot: fw.f };
    // A record the rewrite freed whose slot it handed out again (materialise, the face pass) had its home entry reset by
    // the allocation, its static copy still untombstoned: the entry noted before the first write is put back, so the
    // write below tombstones that copy (an arena whose index was rebuilt, as after a load, holds every record in a
    // partition; session round S7). Nothing else writes the index during the rewrite, so a noted home the entry no
    // longer names was reset by such an allocation.
    const noted = faceHome.get(k);
    if (noted !== undefined && noted !== -1 && homeOf(p, item) === -1) setHome(p, item, noted);
    // The slot's state at the end decides: a record the face pass freed whose slot materialise re-used is live again.
    if (isFaceLive(p, fw.level, fw.f)) {
      indexChange(p, item);
      t.journal.changed.push({ item, homeBefore: homeAt(fw.level, fw.f), successor: item });
    } else {
      indexDelete(p, item);
      t.journal.changed.push({ item, homeBefore: homeAt(fw.level, fw.f), successor: null });
    }
  }
  for (const a of changedFaces) {
    const k = `${a.level}:${a.f}`;
    if (written.has(k) || !isFaceLive(p, a.level, a.f)) continue;
    written.add(k);
    const item: ItemRef = { kind: ITEM_FACE, level: a.level, slot: a.f };
    indexChange(p, item);
    t.journal.changed.push({ item, homeBefore: homeAt(a.level, a.f), successor: item });
    t.log.faces[a.level].changed.push(a.f);
    noteOwner(t, a.level, a.f);
  }
  for (const v of vstar) t.log.vertices.push(v);
  for (const e of touchedPairs) t.log.pairs.push(e);
  return t.work.total <= t.workLimit;
}

/** The rows of a pair of exactly one level, as texts (the rows a run's identity reads, rule 3 (b)). */
function levelRows(p: Plat, h: HalfEdgeId, level: number): string[] {
  return rowsOn(p, 'edge', h).filter((r) => p.roles.level[r] === level).map((r) => rowText(p, r));
}

/** The rows a level-r run reads as one along its edges: those of level r, and at r = 1 those of level ≤ 1. */
function runLevelRows(p: Plat, h: HalfEdgeId, r: number): string[] {
  return r === 1 ? pairRows(p, h, 1) : levelRows(p, h, r);
}

// ---- the face pass ----------------------------------------------------------------------------------------------------

/** A face record the face pass wrote: kept (its rings re-walked) or freed. */
interface FaceWrite {
  readonly level: Level;
  readonly f: FaceId;
  readonly keep: boolean;
}

interface NewFace {
  readonly outer: HalfEdgeId[];
  readonly holes: HalfEdgeId[][];
  readonly recs: OldRecord[];
}

/**
 * Re-walks, at every level, the faces round the old records (see the module comment): new cycles from the records'
 * surviving half-edges, faces by exact area and containment, each old record mapped to the face its region joined;
 * then, finest level first, which faces must keep a record (an edge of their level on a ring, or a surviving child),
 * an own-child ancestor of the re-walked records keeping its record only while a child survives (C-0219); then, coarsest
 * first, the records written: the survivor by canonical key, the others freed, children re-parented.
 * Writes the arena's face tables only; returns the records whose index items the caller writes.
 */
function facePass(
  t: OpenTx,
  old: Map<FaceId, OldRecord>[],
  seeds: readonly HalfEdgeId[][][],
  clear: Five<ReadonlySet<FaceId>> | undefined,
  holdsDemoted: readonly ReadonlySet<FaceId>[],
  ancestors: readonly ReadonlyMap<FaceId, OldRecord>[],
): { writes: FaceWrite[]; coveredBy: Map<HalfEdgeId, FaceId>[] } {
  const p = t.plat;
  const T = p.halfEdges;
  const O = T.origin;
  const writes: FaceWrite[] = [];
  const coveredBy: Map<HalfEdgeId, FaceId>[] = LV.map(() => new Map()); // per level: a kept record's new rings → it
  const perLevel: NewFace[][] = LV.map(() => []);
  const dropped: OldRecord[][] = LV.map(() => []);
  for (const l of LV) {
    const recs = [...old[l].values()];
    if (recs.length === 0) continue;
    const cycleOf = new Map<HalfEdgeId, number>();
    const cycles: HalfEdgeId[][] = [];
    for (const ring of [...recs.flatMap((rec) => rec.rings), ...seeds[l]]) {
      for (const h of ring) {
        if (cycleOf.has(h) || !isHalfEdgeLive(p, h) || T.level[h >> 1] > l) continue;
        const c = walkRing(p, l, h);
        for (const g of c) cycleOf.set(g, cycles.length);
        cycles.push(c);
      }
    }
    chargeTx(t, TX_FACES_WALKED, cycles.length);
    const pts = cycles.map((c) => pointsOf(p, c));
    const area = pts.map((x) => area2(x));
    const outers: number[] = [];
    const holeOf = new Map<number, number>(); // hole cycle → outer cycle
    for (let i = 0; i < cycles.length; i++) if (area[i] > 0) outers.push(i);
    for (let i = 0; i < cycles.length; i++) {
      if (area[i] > 0) continue;
      let best = -1;
      for (const o of outers) {
        if (best >= 0 && area[o] >= area[best]) continue;
        const on = new Set<VertexId>(cycles[o].map((h) => O[h]));
        const v = cycles[i].map((h) => O[h]).find((x) => !on.has(x));
        if (v === undefined) continue;
        if (insideDoubledRing(pts[o], 2 * p.vertices.x[v], 2 * p.vertices.y[v])) best = o;
      }
      if (best >= 0) holeOf.set(i, best);
      else check(l === 0, `an L${l} hole cycle lies in no face of the re-walked region`);
    }
    const faceAt = new Map<number, number>(); // cycle → new face index
    const faces: { outer: number; holes: number[]; recs: OldRecord[] }[] = [];
    for (const o of outers) {
      faceAt.set(o, faces.length);
      faces.push({ outer: o, holes: [], recs: [] });
    }
    for (const [hc, o] of holeOf) {
      const fi = faceAt.get(o) as number;
      faces[fi].holes.push(hc);
      faceAt.set(hc, fi);
    }
    for (const rec of recs) {
      // The face on the left of the first surviving half-edge of its old rings (outer first) holds its old region.
      let fi: number | undefined;
      let found = false;
      for (const ring of rec.rings) {
        for (const h of ring) {
          if (!isHalfEdgeLive(p, h) || T.level[h >> 1] > l) continue;
          fi = faceAt.get(cycleOf.get(h) as number);
          found = true;
          break;
        }
        if (found) break;
      }
      if (fi === undefined) {
        // No boundary of the region survives in a bounded face: the face that now holds a point of its old interior —
        // the doubled midpoint of an old edge of it — by containment.
        const ring = rec.ringPoints[0];
        const a = ring[0];
        const b = ring[1 % ring.length];
        const qx2 = a.x + b.x;
        const qy2 = a.y + b.y;
        let best = -1;
        for (let k = 0; k < faces.length; k++) {
          const f = faces[k];
          if (!insideDoubledRing(pts[f.outer], qx2, qy2)) continue;
          if (f.holes.some((hc) => insideDoubledRing(pts[hc], qx2, qy2))) continue;
          if (best < 0 || area[f.outer] < area[faces[best].outer]) best = k;
        }
        if (best >= 0) fi = best;
      }
      if (fi === undefined) {
        check(l === 0, `an L${l} record's region lies in no face after the rewrite`);
        dropped[l].push(rec);
      } else {
        faces[fi].recs.push(rec);
      }
    }
    perLevel[l] = faces
      .filter((f) => f.recs.length > 0)
      .map((f) => ({ outer: cycles[f.outer], holes: f.holes.map((hc) => cycles[hc]), recs: f.recs.slice().sort(keyCmp) }));
  }

  // Finest level first: does each new face keep a record?
  const keeps: boolean[][] = LV.map((l) => perLevel[l].map(() => true));
  const survives: Map<FaceId, boolean>[] = LV.map(() => new Map()); // old record → survives as a record
  const survivorRec = (l: number, fi: number): OldRecord => {
    const recs = perLevel[l][fi].recs;
    const kept = clear === undefined ? recs : recs.filter((r) => !clear[l as Level].has(r.f));
    return kept.length > 0 ? kept[0] : recs[0];
  };
  for (let l = 4; l >= 0; l--) {
    perLevel[l].forEach((f, fi) => {
      let keep = true;
      if (l > 0) {
        const hasEdge = [f.outer, ...f.holes].some((c) => c.some((h) => T.level[h >> 1] === l));
        let hasChild = false;
        if (!hasEdge && l < 4) {
          const up = (l + 1) as Level;
          for (const r of f.recs) {
            for (const c of r.children) {
              // A child survives unless the pass frees it (a record outside the re-walk always does).
              if (!isFaceLive(p, up, c) || survives[up].get(c) === false) continue;
              hasChild = true;
              break;
            }
            if (hasChild) break;
          }
        }
        // A face beside an edge demoted past this level still holds that edge, now finer: its own children there need it.
        const holds = !hasEdge && f.recs.some((r) => holdsDemoted[l].has(r.f));
        keep = hasEdge || hasChild || holds;
      }
      keeps[l][fi] = keep;
      const sv = keep ? survivorRec(l, fi) : null;
      for (const r of f.recs) survives[l].set(r.f, sv !== null && r.f === sv.f);
    });
    // An own-child ancestor keeps its record only while a child survives, C-0219: its rings are unchanged and hold no
    // edge of its level.
    if (l > 0 && l < 4) {
      const up = (l + 1) as Level;
      for (const r of ancestors[l].values()) {
        const child = r.children.some((c) => isFaceLive(p, up, c) && survives[up].get(c) !== false);
        survives[l].set(r.f, child);
      }
    }
  }

  // Coarsest level first: write the records.
  for (const l of LV) {
    // The own-child ancestors left with no child: freed, listed and tombstoned like any freed record (C-0219), in key order.
    for (const r of [...ancestors[l].values()].sort(keyCmp)) {
      if (survives[l].get(r.f) !== false) continue;
      noteOwner(t, l, r.f);
      t.log.removedKeys.set(`${l}:${r.f}`, r.key);
      freeFace(p, l, r.f);
      t.log.faces[l].removed.push(r.f);
      writes.push({ level: l, f: r.f, keep: false });
    }
    for (const r of dropped[l]) {
      noteOwner(t, l, r.f);
      t.log.removedKeys.set(`${l}:${r.f}`, r.key);
      freeFace(p, l, r.f);
      t.log.faces[l].removed.push(r.f);
      writes.push({ level: l, f: r.f, keep: false });
    }
    perLevel[l].forEach((f, fi) => {
      const sv = keeps[l][fi] ? survivorRec(l, fi) : null;
      for (const r of f.recs) {
        noteOwner(t, l, r.f);
        if (sv !== null && r.f === sv.f) continue;
        if (sv !== null && l < 4) {
          const up = (l + 1) as Level;
          const Fu = p.faces[up];
          for (const c of r.children) {
            if (!isFaceLive(p, up, c) || Fu.parent[c] !== r.f) continue;
            setFacesParent(p, up, c, sv.f);
            t.log.faces[up].changed.push(c); // listed as the insertion's re-walk lists its own (§3.6 step 5)
          }
        }
        t.log.removedKeys.set(`${l}:${r.f}`, r.key);
        freeFace(p, l, r.f);
        t.log.faces[l].removed.push(r.f);
        writes.push({ level: l, f: r.f, keep: false });
      }
      if (sv === null) return;
      setFacesOuter(p, l, sv.f, lowestHalf(p, f.outer));
      setFaceHoles(p, l, sv.f, f.holes.map((c) => lowestHalf(p, c)));
      for (const c of [f.outer, ...f.holes]) for (const g of c) coveredBy[l].set(g, sv.f);
      if (clear !== undefined && clear[l].has(sv.f)) {
        // A cleared record a face must keep (kept finer content beside it): emptied of its owner and re-ranked to the
        // batch's stage (C-0185 (10)).
        setFaceOwner(p, l, sv.f, -1);
        setFacesStage(p, l, sv.f, t.stageRank);
      }
      t.log.faces[l].changed.push(sv.f);
      noteOwner(t, l, sv.f);
      writes.push({ level: l, f: sv.f, keep: true });
    });
  }
  return { writes, coveredBy };
}

/** Notes a face's owner (if any) among the entities whose faces changed. */
function noteOwner(t: OpenTx, level: Level, f: FaceId): void {
  const p = t.plat;
  const o = p.faces[level].owner[f];
  if (o >= 0) t.log.owners.add(idOf(p, o));
}


// ---- materialising own children for a demoted edge ---------------------------------------------------------------------

/** A demoted edge's side with no record at its new level. */
interface MaterialisePlan {
  readonly h: HalfEdgeId;
  readonly level: Level;
  /** The edge's old level: from it up to `level`, exclusive, the edge has left the level's view. */
  readonly old: Level;
  /** The record that held the side at the old level, then the records below it, finest first (rewriteRows' `based`). */
  readonly bases: readonly { readonly level: Level; readonly f: FaceId }[];
}

/** A cycle of a level's view as the containment test reads it: its half-edges, points and `area2`, and its box doubled. */
interface Outline {
  readonly ring: readonly HalfEdgeId[];
  readonly points: readonly LatticePoint[];
  readonly area: number;
  readonly box2: Box;
}

function outlineOf(p: Plat, ring: readonly HalfEdgeId[]): Outline {
  const points = pointsOf(p, ring);
  const box2 = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const q of points) {
    box2.minX = Math.min(box2.minX, 2 * q.x);
    box2.minY = Math.min(box2.minY, 2 * q.y);
    box2.maxX = Math.max(box2.maxX, 2 * q.x);
    box2.maxY = Math.max(box2.maxY, 2 * q.y);
  }
  return { ring, points, area: area2(points), box2 };
}

/**
 * Does the outline go round the midpoint of h, an edge the outline does not run along? Exact, on doubled coordinates: no
 * two edges of an arena meet but at a vertex, so the midpoint lies on none of the outline's.
 */
function goesRound(p: Plat, o: Outline, h: HalfEdgeId): boolean {
  const O = p.halfEdges.origin;
  const x2 = p.vertices.x[O[h]] + p.vertices.x[O[h ^ 1]];
  const y2 = p.vertices.y[O[h]] + p.vertices.y[O[h ^ 1]];
  if (x2 < o.box2.minX || y2 < o.box2.minY || x2 > o.box2.maxX || y2 > o.box2.maxY) return false;
  return insideDoubledRing(o.points, x2, y2);
}

/** A record's face: its outer ring, then its holes. */
interface Region {
  readonly level: Level;
  readonly f: FaceId;
  readonly outlines: readonly Outline[];
}

/** Does the region hold the midpoint of h, an edge on none of its rings: inside the outer ring, inside no hole? */
function regionHolds(p: Plat, r: Region, h: HalfEdgeId): boolean {
  return r.outlines.every((o, i) => goesRound(p, o, h) === (i === 0));
}

/**
 * The records a demoted edge needs at its new level (§2.2 rule 2: a level's records inside a parent face exist once an
 * edge of that level is there). For each side with no record there: its HOLDER is the finest record coarser than the new
 * level whose face holds the side; the holder's own children are made down to the level above, then, at the new level, the
 * face left of the side — a new record with the holder's kind, owner and stage, its parent the record one level up. A side
 * some record already covers (the face pass's, or one made for another side of its face) is skipped, so both sides, a
 * dangling edge and a merged coarser record are each served once (C-0189 (1)). Written to the face tables only; returns
 * the records for the caller's index writes.
 *
 * WHY CONTAINMENT (hardening round S14, Q230). At the levels an edge has left it lies on no ring, and where its whole
 * component left with it — an island — nothing of the side's old ring is on a standing ring either: only where the edge
 * LIES tells whose face it is in. Four statements carry the search, for a level m the edge has left (old ≤ m < new) and
 * the face G of m's view, as the rewrite leaves it, that holds the edge:
 *
 * * the record of G, if it has one, is among the face pass's kept ones or the ones made here. G is a union of old faces
 *   joined across edges that left m's view, this edge one of them; so each old face in it had such an edge on a ring, and
 *   the pass gathered every record beside such an edge (`sideAt`). No record outside its re-walk can be G's;
 * * at the old level G always has one: the edge was of that level, so each bounded face beside it had a record (rule 2),
 *   and the face pass keeps one where an edge demoted past the level lies (`holdsDemoted`). So the search needs nothing
 *   below the old level, and only a side in L0's unbounded outside finds no holder (no finer edge lies there, E_LEVEL);
 * * where G has no record, G is the whole face of its parent: an edge of level m anywhere in the parent's face would be on
 *   a ring of every face it is cut into, and rule 2 gives each of those a record. So an own child takes its parent's
 *   rings, and every side the parent held goes to it;
 * * at the new level, a face without a record has on its rings only coarser edges and sides demoted to that level now (an
 *   edge that stood there before would have left a record). A ring of coarser edges alone is one of the parent's rings; a
 *   demoted side in the parent's face is held by the parent. So the cycles through those (`cutOf`) hold every ring of
 *   every face still to be made.
 */
function materialise(t: OpenTx, plans: readonly MaterialisePlan[], coveredBy: readonly Map<HalfEdgeId, FaceId>[]): FaceWrite[] {
  const p = t.plat;
  const O = p.halfEdges.origin;
  const out: FaceWrite[] = [];
  // Per level: the half-edges on the rings of a record made at a demoted edge's new level (as the face pass's coveredBy).
  const madeOn: Set<HalfEdgeId>[] = LV.map(() => new Set());
  // Coarser targets first, so a finer side finds the records a coarser one made; then by the edge's ends and direction
  // (lattice positions, never a slot).
  const order = plans.slice().sort((a, b) => a.level - b.level
    || compareVertices(p, O[a.h & ~1], O[b.h & ~1]) || compareVertices(p, O[a.h | 1], O[b.h | 1]) || (a.h & 1) - (b.h & 1));

  // The kept records of a level as regions: each one's rings walked, and charged, once a pass.
  const kept: (readonly Region[] | undefined)[] = LV.map(() => undefined);
  const keptAt = (level: Level): readonly Region[] => {
    const regions = kept[level] ?? [...new Set(coveredBy[level].values())].map((f): Region => {
      const rings = faceWalk(p, level, f);
      chargeTx(t, TX_FACES_WALKED, rings.length);
      return { level, f, outlines: rings.map((ring) => outlineOf(p, ring)) };
    });
    kept[level] = regions;
    return regions;
  };

  // Each side's holder, found once; it moves only when a record is made inside the face that held the side.
  type Holder = Pick<Region, 'level' | 'f'>;
  const holderOf = new Map<MaterialisePlan, Holder>();
  const heldBy = new Map<string, Set<MaterialisePlan>>(); // `${level}:${record}` → the sides it holds
  const heldIn = (level: number, f: FaceId): MaterialisePlan[] => [...(heldBy.get(`${level}:${f}`) ?? [])];
  const give = (plan: MaterialisePlan, to: Holder): void => {
    const was = holderOf.get(plan);
    if (was !== undefined) heldBy.get(`${was.level}:${was.f}`)?.delete(plan);
    holderOf.set(plan, to);
    const k = `${to.level}:${to.f}`;
    const set = heldBy.get(k) ?? new Set();
    heldBy.set(k, set.add(plan));
  };
  for (const plan of order) {
    let holder: Holder | undefined;
    for (let m = plan.level - 1; m >= plan.old && holder === undefined; m--) holder = keptAt(m as Level).find((r) => regionHolds(p, r, plan.h));
    if (holder !== undefined) give(plan, holder);
    else check(plan.old === 0, `a side of an edge demoted from L${plan.old} to L${plan.level} lies in no record's face`);
  }

  // The faces of level lv a parent record's face is cut into, one level finer: the cycles there through its rings and
  // through every side of that level it holds (which leave the parent's list), walked and charged once for the parent; with
  // each cycle the outer ring of its face — itself, or the one a hole belongs to (none: undefined) — and with each outer
  // ring its holes. The smallest cycle round a hole decides — an outer ring before the outline of its own component, of the
  // same size: where that is an outer ring the hole is that face's; where it is another hole's outline the hole lies inside
  // it, in a face that has its record, and is no hole of the face round both.
  interface Cut {
    readonly cycles: readonly Outline[];
    readonly at: ReadonlyMap<HalfEdgeId, number>;
    readonly outerOf: readonly (number | undefined)[];
    readonly holesOf: readonly (readonly number[])[];
  }
  const cuts = new Map<string, Cut>();
  const cutOf = (lv: Level, parent: FaceId, rings: readonly HalfEdgeId[]): Cut => {
    const k = `${lv - 1}:${parent}`;
    const had = cuts.get(k);
    if (had !== undefined) return had;
    const cycles: Outline[] = [];
    const at = new Map<HalfEdgeId, number>();
    const sides = heldIn(lv - 1, parent).filter((q) => q.level === lv);
    for (const q of sides) heldBy.get(k)?.delete(q);
    for (const h of [...sides.map((q) => q.h), ...rings]) {
      if (at.has(h)) continue;
      const ring = walkRing(p, lv, h);
      for (const g of ring) at.set(g, cycles.length);
      cycles.push(outlineOf(p, ring));
    }
    chargeTx(t, TX_FACES_WALKED, cycles.length);
    // Cycle o round cycle i: its box round i's, then the midpoint of an edge of i that o does not run along (none: i is the
    // outline of the very ring o).
    const round = (o: number, i: number): boolean => {
      const a = cycles[i].box2;
      const b = cycles[o].box2;
      if (a.minX < b.minX || a.minY < b.minY || a.maxX > b.maxX || a.maxY > b.maxY) return false;
      const g = cycles[i].ring.find((h) => at.get(h ^ 1) !== o);
      return g !== undefined && goesRound(p, cycles[o], g);
    };
    const smaller = (a: Outline, b: Outline): boolean => Math.abs(a.area) < Math.abs(b.area) || (a.area === -b.area && a.area > 0);
    const holesOf: number[][] = cycles.map(() => []);
    const outerOf = cycles.map((c, i) => {
      if (c.area > 0) return i;
      let best: number | undefined;
      for (let o = 0; o < cycles.length; o++) if (o !== i && (best === undefined || smaller(cycles[o], cycles[best])) && round(o, i)) best = o;
      if (best === undefined || cycles[best].area <= 0) return undefined;
      holesOf[best].push(i);
      return best;
    });
    const cut: Cut = { cycles, at, outerOf, holesOf };
    cuts.set(k, cut);
    return cut;
  };

  for (const plan of order) {
    const lv = plan.level;
    if (coveredBy[lv].has(plan.h) || madeOn[lv].has(plan.h)) continue;
    const holder = holderOf.get(plan);
    if (holder === undefined) continue; // L0's outside: no level has a face there
    const F = p.faces[holder.level];
    const [kind, owner, stage] = [F.kind[holder.f], F.owner[holder.f], F.stage[holder.f]];
    const rings = [F.outer[holder.f], ...faceHoles(p, holder.level, holder.f)];
    const make = (level: Level, parent: FaceId, outer: HalfEdgeId, holes: readonly HalfEdgeId[]): FaceId => {
      const f = allocFace(p, level, { outer, kind, owner, stage, parent });
      if (holes.length > 0) setFaceHoles(p, level, f, holes);
      t.log.faces[level].created.push(f);
      out.push({ level, f, keep: true });
      return f;
    };
    let parent = holder.f;
    for (let m = holder.level + 1; m < lv; m++) {
      const f = make(m as Level, parent, rings[0], rings.slice(1));
      for (const q of heldIn(m - 1, parent)) give(q, { level: m as Level, f });
      parent = f;
    }
    const { cycles, at, outerOf, holesOf } = cutOf(lv, parent, rings);
    const outer = outerOf[at.get(plan.h) as number];
    check(outer !== undefined, `a side of an edge demoted to L${lv} lies in no face of the parent it was held by`);
    const outlines = [outer, ...holesOf[outer]].map((i) => cycles[i]);
    const [first, ...holes] = outlines.map((o) => lowestHalf(p, o.ring));
    const made: Region = { level: lv, f: make(lv, parent, first, holes), outlines };
    for (const o of outlines) for (const g of o.ring) madeOn[lv].add(g);
    for (const q of heldIn(lv - 1, parent)) if (regionHolds(p, made, q.h)) give(q, made);
  }
  return out;
}

// ---- dissolution and split restoration -----------------------------------------------------------------------------

/**
 * The dissolution rule (§2.2 rule 3): a vertex left with degree 2 that carries the `split` flag, no vertex role row and
 * no pin, whose two edges carry identical role sets and one birth level, is removed and its two edges become one — the
 * edge it was created on, restored. The two edges must be a run it split, which it may leave (`mayLeave`). A vertex of a
 * level coarser than the batch's stays, flag and all (§3.3: a batch writes no coarser level): a finer chain's own point
 * that a coarser chain promoted may outlive that chain, and the next batch of its level that touches it asks again. The
 * pair at the run's start end is kept (for a vertex finer than the run, the pair first in the run's order; for one of the
 * run's level, the pair toward the lower (y, x) neighbour), so the run's handle and every coarser route stay as they
 * were; `moved` maps the dropped pair's half-edges to the kept ones, which every record that stored them takes (the
 * caller). `near` are the records round v found before any write.
 */
function dissolve(
  t: OpenTx,
  v: VertexId,
  near: readonly Around[],
  moved: Map<HalfEdgeId, HalfEdgeId>,
  changedFaces: Around[],
  mayLeave: (v: VertexId, ha: HalfEdgeId, hb: HalfEdgeId) => boolean,
): void {
  const p = t.plat;
  const T = p.halfEdges;
  if (!isVertexLive(p, v)) return;
  const flags = p.vertices.flags[v];
  if ((flags & VERTEX_SPLIT) === 0 || (flags & VERTEX_PINNED) !== 0 || p.vertices.level[v] < t.level) return;
  if (p.roles.vertexFirst[v] !== -1) return;
  const inc = outgoing(p, v);
  if (inc.length !== 2) return;
  const [ha, hb] = inc;
  const ea = ha >> 1;
  const eb = hb >> 1;
  if (ea === eb || T.level[ea] !== T.level[eb]) return;
  if (!sameList(pairRows(p, ha), pairRows(p, hb))) return;
  if (!mayLeave(v, ha, hb)) return;
  const ua = dest(p, ha);
  const ub = dest(p, hb);
  if (ua === ub) return;
  for (const h of outgoing(p, ua)) if (dest(p, h) === ub) return; // the restored edge would double an existing one
  const m = T.level[ea] as Level;
  const lv = p.vertices.level[v];
  let keepA: boolean;
  if (lv > m) {
    const run = routeRun(p, ha).halfEdges;
    const ia = run.findIndex((h) => h >> 1 === ea);
    const ib = run.findIndex((h) => h >> 1 === eb);
    keepA = ia < ib;
  } else {
    keepA = compareVertices(p, ua, ub) <= 0;
  }
  const k = (keepA ? ha : hb) ^ 1; // x → v on the kept pair
  const d = keepA ? hb : ha; // v → y on the dropped pair
  for (const a of near) if (a.level >= lv) changedFaces.push(a);
  // The merge (the inverse of splitThrough's writer): k: x → v and d: v → y become k: x → y.
  const y = T.origin[d ^ 1];
  const after = T.next[d];
  const before = T.prev[d ^ 1];
  if (after === (d ^ 1)) {
    setHalfEdgesNext(p, k, k ^ 1);
    setHalfEdgesPrev(p, k ^ 1, k);
  } else {
    setHalfEdgesNext(p, k, after);
    setHalfEdgesPrev(p, after, k);
    setHalfEdgesNext(p, before, k ^ 1);
    setHalfEdgesPrev(p, k ^ 1, before);
  }
  setHalfEdgesOrigin(p, k ^ 1, y);
  if (p.vertices.out[y] === (d ^ 1)) setVerticesOut(p, y, k ^ 1);
  moved.set(d, k);
  moved.set(d ^ 1, k ^ 1);
  for (const r of rowsOn(p, 'edge', k)) noteRow(t, p.roles.kind[r], p.roles.entity[r], p.roles.ordinal[r]);
  for (const r of rowsOn(p, 'edge', d)) removeRoleRow(p, r);
  freeEdgePair(p, d);
  setVerticesOut(p, v, -1);
  freeVertex(p, v);
  t.log.edgesRemoved += 1;
  if ((flags & VERTEX_STEINER) !== 0) t.log.steinerDissolved += 1;
  t.log.pairs.push(k >> 1);
}

/**
 * Split restoration (§2.2 rule 3 (c)'s last step): a `split` vertex whose incident edges of its level or coarser are
 * exactly two, of one level, with identical rows of its level or coarser, which carries no vertex row of its level or
 * coarser and no pin, but still meets finer edges or carries finer vertex rows, takes the lowest level among those —
 * the vertex dissolution would take but for that finer geometry — and keeps its flag (now a Steiner vertex of the run).
 * The run is one it split and may leave (`mayLeave`), read in the vertex's level view as `dissolve` reads it, and the
 * two are decided in one canonical pass: a level's route is the same whether or not finer geometry keeps the vertex. A
 * vertex of a level coarser than the batch's stays, as in `dissolve`. A finer chain that ENDS at the vertex along
 * the run — a row finer than the vertex on one of its two edges and not the other (a kerb along a way, ending at the
 * junction a removed way left) — is finer geometry it meets too: the level is at most that row's, so every level's rows
 * stay constant along the run the vertex now stands inside (§3.10's level consistency; the encoder's `runRows`) and the
 * chain's own-level route keeps its end (session round S6, C-0356). Such a chain also triggers restoration on its own,
 * with no finer edge or finer vertex row (session round S7).
 */
function restoreSplit(
  t: OpenTx,
  v: VertexId,
  near: readonly Around[],
  changedFaces: Around[],
  mayLeave: (v: VertexId, ha: HalfEdgeId, hb: HalfEdgeId) => boolean,
): void {
  const p = t.plat;
  const T = p.halfEdges;
  const R = p.roles;
  if (!isVertexLive(p, v)) return;
  const flags = p.vertices.flags[v];
  const lv = p.vertices.level[v];
  if ((flags & VERTEX_SPLIT) === 0 || (flags & VERTEX_PINNED) !== 0 || lv < t.level) return;
  const inc = outgoing(p, v);
  const coarse = inc.filter((h) => T.level[h >> 1] <= lv);
  if (coarse.length !== 2 || (coarse[0] >> 1) === (coarse[1] >> 1)) return;
  const m = T.level[coarse[0] >> 1];
  if (T.level[coarse[1] >> 1] !== m) return;
  if (!sameList(pairRows(p, coarse[0], lv), pairRows(p, coarse[1], lv))) return;
  if (!mayLeave(v, coarse[0], coarse[1])) return;
  const vr = rowsOn(p, 'vertex', v);
  if (vr.some((r) => R.level[r] <= lv)) return;
  let finer = 5;
  for (const h of inc) if (T.level[h >> 1] > lv) finer = Math.min(finer, T.level[h >> 1]);
  for (const r of vr) finer = Math.min(finer, R.level[r]);
  // The rows finer than the vertex that one of its two run edges carries and the other does not: a chain ending here. It
  // is finer geometry the vertex meets for the trigger too (session round S7): a vertex whose only finer geometry is such
  // an ending chain is restored to that chain's level, so the coarser route is restored exactly and the chain's later
  // removal (a batch of its level) dissolves a vertex of that level — never one of the coarser level it cannot write.
  const ra = pairRows(p, coarse[0]);
  const rb = pairRows(p, coarse[1]);
  for (const r of rowsOn(p, 'edge', coarse[0])) if (R.level[r] > lv && !rb.includes(rowText(p, r))) finer = Math.min(finer, R.level[r]);
  for (const r of rowsOn(p, 'edge', coarse[1])) if (R.level[r] > lv && !ra.includes(rowText(p, r))) finer = Math.min(finer, R.level[r]);
  if (finer === 5) return;
  for (const a of near) if (a.level >= lv && a.level < finer) changedFaces.push(a);
  setVerticesLevel(p, v, finer);
  if (finer > m) setVerticesFlags(p, v, p.vertices.flags[v] | VERTEX_STEINER);
  t.log.demotedVertices.push(v);
}
