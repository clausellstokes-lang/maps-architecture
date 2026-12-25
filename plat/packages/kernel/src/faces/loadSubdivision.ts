// loadSubdivision(tx, record) and proveSubdivision(record): a planned sub-division of whole faces of the batch's level,
// proved and spliced into the arena in one write. M0-a-07, hardening round S2. Readings: C-0557.
//
// A planner that cuts faces on a plain net knows every vertex, edge, link and face of its result. Handing the result over
// line by line makes the insertion find all of it again; the splice writes it as it is — vertices, edge pairs, links, role
// rows, face records, index items and the journal, exactly what `insertChain`, `splitFace`, `connectHole` and
// `splitThrough` leave for the same lines (the tests' oracle, test/faces/loadSubdivision.test.ts). Among the role rows are
// the kernel-internal vertex rows `(shape, entity)` that the insertion puts on a line's own points on split vertices (§2.2
// rule 3): no record names one, `writeShapeRows` reads them off the lines. For that a row set of the record is ONE line, the
// sets stand in the order the lines are drawn, and a line meets an earlier edge at its two ends alone, as a cut of one face does.
//
// §3.4 *The doors* names `insertChain` the one door for new edges; this is a second (C-0557), and it makes none of the
// insertion's tests. So the record is PROVED before a word is written, in two parts:
// * `proveSubdivision` reads the record alone, on integers: its arrays are whole and no line meets an earlier edge between
//   its ends (`shape`), a vertex put into a standing edge stands on it (`bend`), no half-edge lies on two rings (`twice`),
//   outer rings turn left and holes do not (`sign`), the faces of a source add up to its outline (`area`), no side is left
//   over (`open`) or crosses into another source (`source`), no two edges meet but at a shared vertex (`meet`),
//   consecutive new points of one line lie farther apart than `attractCm` (`attract`), nothing new stands within `minEdge`
//   of what it does not meet (`clearance`), the links turn round each vertex in its clockwise order (`rotation`), and each
//   hole lies in its own face (`nesting`). One class of `clearance` is the door's: a standing vertex beside an end part of
//   a split standing edge, for an edge outside the sources, which the record does not hold, may join the two.
// * the door reads the arena: the outline stands as it was read (`outline`), a vertex put into a coarser edge keeps
//   within the hot pixel of its route and no vertex put into an edge passes an edge that leaves the edge's end (`bend`),
//   a vertex the proof left is joined to its part by an edge that stays whole (`clearance`), no finer record lies in a
//   source (E_KEPT, as the insertion refuses it), each vertex row can be written (`row`), and the far side of each split
//   outline edge is the one the record names (`far`) — a face by walking the ring beyond the edge, no face (−1) by one
//   `recordLeftOf`, the door's only index query, which needs the index current for the level's faces.
// Every other refusal is E_INVARIANT with the detail `subdivision <tag>: …` and the edge it names; the arena is untouched.
//
// Charged: `insert.points` per new vertex, `tx.facesWalked` per ring walked (E_WORK_LIMIT before the first write).
// Not seen here, and the planner's to read: what stands outside the sources beside the outline (a split vertex takes its
// place by §3.6's placement rule, which reads the arena), and a vertex on none of the rings inside a source (C-0214's
// isolated point). What stands within `minEdge` of a split outline edge the commit's clearance row judges (E_INVARIANT
// `clearance: …`, no `subdivision` tag), because the splice notes the edge's ends, new vertices and pieces in the batch's
// log, which that row reads; an edge at the split edge's own end, which the row excuses, the door judges (`bend`).
import {
  addRole,
  addRoleRow,
  allocEdgePair,
  allocFace,
  allocVertex,
  edgeLevel,
  faceHoles,
  faceWalk,
  handleOf,
  isFaceLive,
  isHalfEdgeLive,
  isVertexLive,
  LEVELS,
  MAX_ORDINAL,
  outgoing,
  roleIdOf,
  roleInfo,
  rowsOn,
  setFaceHoles,
  VERTEX_SPLIT,
  VERTEX_STEINER,
  walkRing,
  type FaceId,
  type HalfEdgeId,
  type Plat,
  type RoleRow,
  type VertexId,
} from '../arena/index.js';
import { setFacesOuter, setHalfEdgesNext, setHalfEdgesOrigin, setHalfEdgesPrev, setVerticesOut } from '../arena/write.js';
import { homeOf, indexAdd, indexChange, indexDelete, ITEM_EDGE, ITEM_FACE, ITEM_VERTEX, routeHandlePair, routeRun, type ItemRef } from '../index/index.js';
import { chainJournal, INSERT_POINTS, promote, TX_FACES_WALKED } from '../insert/index.js';
import { HOT_PIXEL_SQ, inSweptWedge } from '../insert/placement.js';
import { WALK_REACH_CM } from '../insert/rewalk.js';
import { carriesRow } from '../insert/splitThrough.js';
import { crossingStep, isLatticeCoord, lp, segmentCloserThan, segmentsMeet } from '../num/exact.js';
import { err, LATTICE, ok, type KernelResult } from '../num/index.js';
import { recordLeftOf } from '../tx/relevel.js';
import { chargeTx, doomed, enterWriter, overLimit, type OpenTx } from '../tx/state.js';
import type { Overlay } from '../tx/types.js';
import type { Level } from '../types/index.js';

/** One standing edge of the outline — an edge pair on a ring of a source — and what the plan made of it. */
export interface OutlineEdge {
  /** The arena half-edge the pieces run along. */
  readonly edge: HalfEdgeId;
  /** Its record edges in order along `edge`, each directed as `edge` (record half 2e along it): one where it is not split. */
  readonly pieces: readonly number[];
  /** The source on the left of `edge`, and on the left of its twin (indices into `sources`); −1 where no source lies there. */
  readonly sides: readonly [number, number];
  /** Read where the edge is split and one side is −1: the face record beyond it at the batch's level, or −1 where none stands. */
  readonly far: FaceId;
}

/** One face of the plan. */
export interface PlannedFace {
  /** The source it is a part of. */
  readonly source: number;
  /** Does it keep the source's record (exactly one part of each source does); the others take new ones that inherit from it. */
  readonly keeps: boolean;
  /** A record half-edge of its outer ring, and one of each hole ring (the face on the left). */
  readonly outer: number;
  readonly holes: readonly number[];
}

/**
 * A sub-division of whole faces of the batch's level as plain arrays (numbers, strings and arrays of them only: it can
 * cross a thread). Record edges are numbered 0 …; edge e has the half-edges 2e and 2e + 1, as the arena's pairs do.
 */
export interface SubdivisionRecord {
  /** The face records it sub-divides. */
  readonly sources: readonly FaceId[];
  /** The arena vertices of the outline as read: record vertex i < standing.length is standing[i], every other is new. */
  readonly standing: ArrayLike<VertexId>;
  /** Every record vertex's lattice point. */
  readonly x: ArrayLike<number>;
  readonly y: ArrayLike<number>;
  /** Per new vertex: 1 where it was put into an earlier line of the plan (§2.2 rule 3's split flag). One in a standing edge always takes it. */
  readonly split: ArrayLike<number>;
  /** The vertex role rows, on new and standing vertices: an indexed role's row carries its ordinal. */
  readonly vertexRows: readonly { readonly vertex: number; readonly row: RoleRow }[];
  /** The origin of each record half-edge (a record vertex). */
  readonly origin: ArrayLike<number>;
  /** The half-edge after each one round the face on its left; −1 on the far side of the outline. */
  readonly next: ArrayLike<number>;
  /** Per record edge: its line, as the place of the line's row set; −1 on a piece of a standing edge, which keeps that edge's rows. */
  readonly rows: ArrayLike<number>;
  /**
   * The rows of each line of the plan, one set a line, in the order the lines are drawn. A line meets a standing edge or an
   * earlier line at its ends alone (the vertices on one of its edges); a later line may end anywhere on it.
   */
  readonly rowSets: readonly (readonly RoleRow[])[];
  readonly outline: readonly OutlineEdge[];
  readonly faces: readonly PlannedFace[];
}

/** Where the record stands in the arena (valid within the batch): per record vertex, per record half-edge, per planned face. */
export interface SubdivisionLoaded {
  readonly vertices: readonly VertexId[];
  readonly halfEdges: readonly HalfEdgeId[];
  readonly faces: readonly FaceId[];
}

/** The proof's refusals, each its own detail tag. */
export type SubdivisionFault =
  | 'shape' | 'bend' | 'twice' | 'sign' | 'area' | 'open' | 'source' | 'meet' | 'attract' | 'clearance' | 'rotation' | 'nesting' | 'outline' | 'row' | 'far';

const MIN_EDGE = LATTICE.minEdgeCm;
const MIN_EDGE_SQ = MIN_EDGE * MIN_EDGE;
const ATTRACT_SQ = LATTICE.attractCm * LATTICE.attractCm;
const REACH_SQ = WALK_REACH_CM * WALK_REACH_CM;
/** The kernel-internal vertex role that marks a line's own point on a split vertex (§2.2 rule 3, item 997). */
const SHAPE = 'shape';
/** 2⁵²: a partial sum is flushed there, so every addition of doubled areas is exact (num's `area2`). */
const FLUSH = 4_503_599_627_370_496;

/** A refusal of the proof: the tag, what is wrong, and the record edge it names (−1 where the record has none to name). */
function fault<T>(r: SubdivisionRecord, tag: SubdivisionFault, e: number, what: string): KernelResult<T> {
  const O = r.origin;
  const at = (v: number): string => `(${r.x[v]}, ${r.y[v]})`;
  const named = e >= 0 && 2 * e + 1 < O.length ? ` at the edge ${at(O[2 * e])}–${at(O[2 * e + 1])}` : '';
  return err<T>('E_INVARIANT', `subdivision ${tag}: ${what}${named}`);
}

/** A record edge at record vertex v (a refusal's edge to name), or −1. */
function edgeAt(r: SubdivisionRecord, v: number): number {
  for (let h = 0; h < r.origin.length; h++) if (r.origin[h] === v) return h >> 1;
  return -1;
}

// ---- the proof on the record alone ---------------------------------------------------------------------------------------

function isIndex(v: number, below: number): boolean {
  return Number.isInteger(v) && v >= 0 && v < below;
}

/** The record's arrays are whole: every index in range, every edge a line's or one standing edge's piece, every piece in its place. */
function shapeFault(r: SubdivisionRecord): KernelResult<never> | null {
  const bad = (e: number, what: string): KernelResult<never> => fault(r, 'shape', e, what);
  const O = r.origin;
  const nV = r.x.length;
  const nS = r.standing.length;
  const nE = r.rows.length;
  if (r.y.length !== nV || nS > nV || r.split.length !== nV - nS || O.length !== 2 * nE || r.next.length !== 2 * nE) return bad(-1, 'the arrays do not agree in length');
  if (r.sources.length === 0 || new Set(r.sources).size !== r.sources.length) return bad(-1, 'the sources are not one or more distinct faces');
  if (new Set(Array.from(r.standing)).size !== nS) return bad(-1, 'a standing vertex is listed twice');
  for (let v = 0; v < nV; v++) if (!isLatticeCoord(r.x[v]) || !isLatticeCoord(r.y[v])) return bad(-1, `vertex ${v} stands on no lattice point`);
  const met = new Uint8Array(nV);
  for (let h = 0; h < 2 * nE; h++) {
    if (!isIndex(O[h], nV)) return bad(-1, `half-edge ${h} has no origin`);
    met[O[h]] = 1;
  }
  for (let v = 0; v < nV; v++) if (met[v] === 0) return bad(-1, `vertex ${v} at (${r.x[v]}, ${r.y[v]}) has no edge`);
  const inOutline = new Uint8Array(nE);
  for (const q of r.outline) {
    if (q.pieces.length === 0 || !q.pieces.every((e) => isIndex(e, nE))) return bad(-1, `the standing edge ${q.edge} has no pieces`);
    const [left, right] = q.sides;
    const none = (s: number): boolean => s === -1;
    if (!(none(left) || isIndex(left, r.sources.length)) || !(none(right) || isIndex(right, r.sources.length)) || (none(left) && none(right))) return bad(q.pieces[0], 'a standing edge bounds no source');
    for (let i = 0; i < q.pieces.length; i++) {
      const e = q.pieces[i];
      if (inOutline[e] !== 0 || r.rows[e] !== -1) return bad(e, 'a piece belongs to two edges');
      inOutline[e] = 1;
      if ((r.next[2 * e] < 0) !== none(left) || (r.next[2 * e + 1] < 0) !== none(right)) return bad(e, 'a piece\'s links do not agree with its sides');
      if (i > 0 ? O[2 * e] !== O[2 * q.pieces[i - 1] + 1] || O[2 * e] < nS : O[2 * e] >= nS) return bad(e, 'a standing edge\'s pieces are not in order');
    }
    if (O[2 * q.pieces[q.pieces.length - 1] + 1] >= nS) return bad(q.pieces[0], 'a standing edge\'s pieces are not in order');
  }
  for (let e = 0; e < nE; e++) {
    if (O[2 * e] === O[2 * e + 1]) return bad(e, 'an edge joins a vertex to itself');
    if (inOutline[e] !== 0) continue;
    if (!isIndex(r.rows[e], r.rowSets.length)) return bad(e, 'an edge is no line\'s and no standing edge\'s');
    if (r.next[2 * e] < 0 || r.next[2 * e + 1] < 0) return bad(e, 'a new edge has a side in no face');
  }
  for (const set of r.rowSets) {
    const keys = new Set(set.map(rowKeyText));
    if (set.length === 0 || keys.size !== set.length || !set.every((w) => rowFits(w, 'edge'))) return bad(-1, 'a row set holds no row, one twice, or one no edge can take');
  }
  const across = lineAcross(r);
  if (across >= 0) return bad(across, 'a line meets an earlier edge between its ends');
  for (let h = 0; h < 2 * nE; h++) if (r.next[h] !== -1 && (!isIndex(r.next[h], 2 * nE) || O[r.next[h]] !== O[h ^ 1])) return bad(h >> 1, 'a link does not leave the vertex its edge reaches');
  const keepers = r.sources.map(() => 0);
  for (const f of r.faces) {
    if (!isIndex(f.source, r.sources.length)) return bad(-1, 'a face names no source');
    if (![f.outer, ...f.holes].every((h) => isIndex(h, 2 * nE) && r.next[h] >= 0)) return bad(-1, 'a face names no ring');
    if (f.keeps) keepers[f.source] += 1;
  }
  if (!keepers.every((k) => k === 1)) return bad(-1, 'a source\'s record is not kept by exactly one of its parts');
  return null;
}

/** The edges of each line — a row set — in the order of the lines. */
function linesOf(r: SubdivisionRecord): number[][] {
  const lines = r.rowSets.map((): number[] => []);
  for (let e = 0; e < r.rows.length; e++) if (r.rows[e] >= 0) lines[r.rows[e]].push(e);
  return lines;
}

/**
 * An edge of a line that meets a standing edge or an earlier line at a vertex on two or more of the line's own edges, or −1.
 * The record cannot tell whether a line was given a point there or merely crosses, and the insertion marks its given points
 * alone (`writeShapeRows`). A cut lies inside one face, so no planner's record holds one (netLand.ts `judge`).
 */
function lineAcross(r: SubdivisionRecord): number {
  const O = r.origin;
  const met = new Uint8Array(r.x.length); // the vertices of the standing edges and of the lines so far
  const own = new Int32Array(r.x.length); // the edges of the line in hand at each vertex
  for (let e = 0; e < r.rows.length; e++) if (r.rows[e] < 0) met[O[2 * e]] = met[O[2 * e + 1]] = 1;
  for (const line of linesOf(r)) {
    for (const e of line) for (const v of [O[2 * e], O[2 * e + 1]]) own[v] += 1;
    for (const e of line) for (const v of [O[2 * e], O[2 * e + 1]]) if (own[v] > 1 && met[v] !== 0) return e;
    for (const e of line) for (const v of [O[2 * e], O[2 * e + 1]]) [own[v], met[v]] = [0, 1];
  }
  return -1;
}

/** A row's key as text (role, ordinal, entity). */
function rowKeyText(w: RoleRow): string {
  return `${w.role}/${w.ordinal ?? 0}/${w.entity}`;
}

/** Can a row of this kind be written as it is given (its role in the registry, its entity named, its ordinal a u16 where the role has one)? */
function rowFits(w: RoleRow, kind: 'edge' | 'vertex'): boolean {
  const id = roleIdOf(w.role);
  if (id < 0 || typeof w.entity !== 'string' || w.entity.length === 0) return false;
  const info = roleInfo(id);
  if (info.kind !== kind || info.name === SHAPE) return false; // `shape` is the kernel's own (§2.2 rule 3): no caller names it
  if (w.ordinal === undefined) return !info.indexed;
  return Number.isInteger(w.ordinal) && w.ordinal >= 0 && w.ordinal <= MAX_ORDINAL && (info.indexed || w.ordinal === 0);
}

/** Every vertex put into a standing edge within the insertion's reach of it (`WALK_REACH_CM`), each farther along it than the one before. */
function bendFault(r: SubdivisionRecord): KernelResult<never> | null {
  const O = r.origin;
  for (const q of r.outline) {
    const a = O[2 * q.pieces[0]];
    const b = O[2 * q.pieces[q.pieces.length - 1] + 1];
    const ux = r.x[b] - r.x[a];
    const uy = r.y[b] - r.y[a];
    const l2 = ux * ux + uy * uy;
    let along = 0;
    for (let i = 1; i < q.pieces.length; i++) {
      const v = O[2 * q.pieces[i]];
      const vx = r.x[v] - r.x[a];
      const vy = r.y[v] - r.y[a];
      const off = ux * vy - uy * vx;
      const t = ux * vx + uy * vy;
      if (off * off > REACH_SQ * l2 || t <= along || t >= l2) return fault(r, 'bend', q.pieces[i], 'a vertex put into a standing edge does not stand on it in its order');
      along = t;
    }
  }
  return null;
}

/** The net's rings: per half-edge, its planned face (−1 on none); the outer ring's half-edges and the holes' of each face. */
interface Rings {
  readonly faceOf: Int32Array;
  readonly rings: number[][][];
}

/** Twice the exact signed area under a run of record half-edges, relative to (x0, y0): the shoelace terms summed without rounding. */
function areaUnder(r: SubdivisionRecord, halves: Iterable<number>, x0: number, y0: number): bigint {
  const O = r.origin;
  let s = 0;
  let acc = 0n;
  for (const h of halves) {
    const a = O[h];
    const b = O[h ^ 1];
    s += (r.x[a] - x0) * (r.y[b] - y0) - (r.x[b] - x0) * (r.y[a] - y0);
    if (s >= FLUSH || s <= -FLUSH) {
      acc += BigInt(s);
      s = 0;
    }
  }
  return acc + BigInt(s);
}

/** Walks every ring (`twice`, `sign`), sums each source against its outline (`area`), and reads the sides (`open`, `source`). */
function ringFault(r: SubdivisionRecord, out: Rings): KernelResult<never> | null {
  const { faceOf, rings } = out;
  const x0 = r.x[0];
  const y0 = r.y[0];
  const inFaces = r.sources.map(() => 0n);
  for (let i = 0; i < r.faces.length; i++) {
    const f = r.faces[i];
    const mine: number[][] = [];
    for (const start of [f.outer, ...f.holes]) {
      const ring: number[] = [];
      let h = start;
      do {
        if (h < 0) return fault(r, 'open', ring[ring.length - 1] >> 1, 'a ring leaves the plan');
        if (faceOf[h] >= 0) return fault(r, 'twice', h >> 1, 'a half-edge lies on two rings');
        faceOf[h] = i;
        ring.push(h);
        h = r.next[h];
      } while (h !== start);
      const a = areaUnder(r, ring, x0, y0);
      if (mine.length === 0 ? a <= 0n : a > 0n) return fault(r, 'sign', start >> 1, mine.length === 0 ? 'an outer ring does not turn left' : 'a hole ring turns left');
      inFaces[f.source] += a;
      mine.push(ring);
    }
    rings.push(mine);
  }
  // Each source's outline, by its standing edges' sides (never by the faces' own boundary, whose sum is theirs by itself).
  const under = r.sources.map((): number[] => []);
  for (const q of r.outline) for (const s of [0, 1] as const) if (q.sides[s] >= 0) for (const e of q.pieces) under[q.sides[s]].push(2 * e + s);
  for (let k = 0; k < r.sources.length; k++) {
    if (areaUnder(r, under[k], x0, y0) !== inFaces[k]) return fault(r, 'area', under[k].length > 0 ? under[k][0] >> 1 : -1, `the faces of source ${k} do not add up to its outline`);
  }
  const sourceOf = (h: number): number => r.faces[faceOf[h]].source;
  for (let h = 0; h < r.next.length; h++) if (r.next[h] >= 0 && faceOf[h] < 0) return fault(r, 'open', h >> 1, 'a side lies on no ring');
  for (const q of r.outline) for (const s of [0, 1] as const) for (const e of q.pieces) if (q.sides[s] >= 0 && sourceOf(2 * e + s) !== q.sides[s]) return fault(r, 'source', e, 'an outline edge bounds a face of another source');
  for (let e = 0; e < r.rows.length; e++) if (r.rows[e] >= 0 && sourceOf(2 * e) !== sourceOf(2 * e + 1)) return fault(r, 'source', e, 'a new edge lies between faces of two sources');
  return null;
}

/** The half-edges leaving each vertex: those of vertex v are list[start[v]] … list[start[v + 1] − 1]. */
interface Spokes {
  readonly start: Int32Array;
  readonly list: Int32Array;
}

function spokesOf(r: SubdivisionRecord): Spokes {
  const nV = r.x.length;
  const O = r.origin;
  const start = new Int32Array(nV + 1);
  for (let h = 0; h < O.length; h++) start[O[h] + 1] += 1;
  for (let v = 0; v < nV; v++) start[v + 1] += start[v];
  const at = start.slice(0, nV);
  const list = new Int32Array(O.length);
  for (let h = 0; h < O.length; h++) list[at[O[h]]++] = h;
  return { start, list };
}

/**
 * What the insertion would not have kept: two edges that meet off a shared vertex (`meet`), two consecutive new points of
 * one line within `attractCm`, inclusive (`attract`: the insertion draws them together), and a new vertex or edge nearer
 * than `minEdge` to an edge or vertex it does not meet, or a new edge shorter than it (`clearance`, §3.10). Standing edges the
 * plan left whole are not judged against each other. An edge with an end put into another edge — a landing — the insertion
 * keeps from `minEdge` on, so `attract` passes it, whichever end that is: the record does not hold the order the line was
 * drawn in. `left` takes each standing vertex beside an end part of a split standing edge that no edge of the record joins
 * to it. Every decision is exact (num/exact.ts); a uniform grid over the net only names the candidates.
 */
function spacingFault(r: SubdivisionRecord, spokes: Spokes, left: number[]): KernelResult<never> | null {
  const X = r.x;
  const Y = r.y;
  const O = r.origin;
  const nV = X.length;
  const nS = r.standing.length;
  const nE = r.rows.length;
  // The edges the plan left as they stood.
  const whole = new Uint8Array(nE);
  for (const q of r.outline) if (q.pieces.length === 1) whole[q.pieces[0]] = 1;
  // The vertices put into an edge that was there before them: a line's landings.
  const landed = new Uint8Array(nV);
  for (let v = nS; v < nV; v++) if (r.split[v - nS] !== 0) landed[v] = 1;
  for (const q of r.outline) for (let i = 1; i < q.pieces.length; i++) landed[O[2 * q.pieces[i]]] = 1;
  for (let e = 0; e < nE; e++) {
    if (whole[e] !== 0) continue;
    const a = O[2 * e];
    const b = O[2 * e + 1];
    const d2 = (X[b] - X[a]) * (X[b] - X[a]) + (Y[b] - Y[a]) * (Y[b] - Y[a]);
    const set = r.rows[e];
    // Two points of a line's own within attractCm: the insertion draws them together. A landing it places on its edge and
    // keeps from minEdge on (Q284: the end of a cut 25 to 26 cm from the point before it).
    const drawn = landed[a] === 0 && landed[b] === 0;
    if (set >= 0 && a >= nS && b >= nS && d2 <= ATTRACT_SQ && drawn) return fault(r, 'attract', e, 'two consecutive new points of one line stand within attractCm');
    if (d2 < MIN_EDGE_SQ) return fault(r, 'clearance', e, 'an edge is shorter than minEdge');
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let v = 0; v < nV; v++) {
    minX = Math.min(minX, X[v]);
    maxX = Math.max(maxX, X[v]);
    minY = Math.min(minY, Y[v]);
    maxY = Math.max(maxY, Y[v]);
  }
  minX -= MIN_EDGE;
  minY -= MIN_EDGE;
  maxX += MIN_EDGE;
  maxY += MIN_EDGE;
  const w = maxX - minX;
  const d = maxY - minY;
  // Cells 2^k cm wide (every offset is a whole number below 2²⁵), the least k from 32 cm up that gives about two cells an edge.
  let k = 5;
  while (((w >> k) + 1) * ((d >> k) + 1) > 2 * nE + 16) k += 1;
  const nx = (w >> k) + 1;
  const ny = (d >> k) + 1;
  const cx = (x: number): number => (x - minX) >> k;
  const cy = (y: number): number => (y - minY) >> k;
  // Each edge in every cell its box, grown by minEdge, meets.
  const lowX = (e: number): number => Math.min(X[O[2 * e]], X[O[2 * e + 1]]) - MIN_EDGE;
  const lowY = (e: number): number => Math.min(Y[O[2 * e]], Y[O[2 * e + 1]]) - MIN_EDGE;
  const highX = (e: number): number => Math.max(X[O[2 * e]], X[O[2 * e + 1]]) + MIN_EDGE;
  const highY = (e: number): number => Math.max(Y[O[2 * e]], Y[O[2 * e + 1]]) + MIN_EDGE;
  const start = new Int32Array(nx * ny + 1);
  const each = (e: number, put: (c: number) => void): void => {
    const i1 = cx(highX(e));
    const j1 = cy(highY(e));
    for (let j = cy(lowY(e)); j <= j1; j++) for (let i = cx(lowX(e)); i <= i1; i++) put(j * nx + i);
  };
  for (let e = 0; e < nE; e++) each(e, (c) => { start[c + 1] += 1; });
  for (let c = 0; c < nx * ny; c++) start[c + 1] += start[c];
  const at = start.slice(0, nx * ny);
  const held = new Int32Array(start[nx * ny]);
  for (let e = 0; e < nE; e++) each(e, (c) => { held[at[c]++] = e; });
  for (let c = 0; c < nx * ny; c++) {
    for (let i = start[c]; i < start[c + 1]; i++) {
      const e = held[i];
      const a = O[2 * e];
      const b = O[2 * e + 1];
      for (let j = i + 1; j < start[c + 1]; j++) {
        const g = held[j];
        if (whole[e] !== 0 && whole[g] !== 0) continue;
        const x = Math.max(lowX(e), lowX(g));
        const y = Math.max(lowY(e), lowY(g));
        // Boxes that do not meet; or a pair another cell judges (the one holding the lower corner of their common box).
        if (x > Math.min(highX(e), highX(g)) || y > Math.min(highY(e), highY(g)) || cy(y) * nx + cx(x) !== c) continue;
        const u = O[2 * g];
        const v = O[2 * g + 1];
        const s = a === u || a === v ? a : b === u || b === v ? b : -1;
        if (s < 0) {
          if (segmentsMeet(X[a], Y[a], X[b], Y[b], X[u], Y[u], X[v], Y[v])) return fault(r, 'meet', e, 'two edges meet off a shared vertex');
          continue;
        }
        // A shared vertex: they share more only where both leave it one way.
        const p = a === s ? b : a;
        const q = u === s ? v : u;
        const ux = X[p] - X[s];
        const uy = Y[p] - Y[s];
        const vx = X[q] - X[s];
        const vy = Y[q] - Y[s];
        if (ux * vy - uy * vx === 0 && ux * vx + uy * vy > 0) return fault(r, 'meet', e, 'two edges run along each other');
      }
    }
  }
  for (let v = 0; v < nV; v++) {
    const c = cy(Y[v]) * nx + cx(X[v]);
    for (let i = start[c]; i < start[c + 1]; i++) {
      const e = held[i];
      const a = O[2 * e];
      const b = O[2 * e + 1];
      if (v === a || v === b || (whole[e] !== 0 && v < nS)) continue;
      if (!segmentCloserThan(X[v], Y[v], X[a], Y[a], X[b], Y[b], MIN_EDGE)) continue;
      // §3.10's clearance row reads past the one-ring: an edge at a neighbour of v is a corner's, not a gap's.
      let near = false;
      for (let j = spokes.start[v]; j < spokes.start[v + 1]; j++) {
        const z = O[spokes.list[j] ^ 1];
        if (z === a || z === b) near = true;
      }
      if (near) continue;
      // A standing vertex beside an end part of a split standing edge: an edge outside the sources may join it to that
      // part's standing end, as §3.10's row reads it. The record holds no such edge; the door reads the arena (`joinFault`).
      if (v < nS && r.rows[e] === -1 && (a < nS || b < nS)) left.push(v, e);
      else return fault(r, 'clearance', e, `the vertex (${X[v]}, ${Y[v]}) stands within minEdge of an edge it does not meet`);
    }
  }
  return null;
}

/** Does direction g come before direction n in the clockwise turn from direction f (three distinct directions)? */
function turnsBefore(fx: number, fy: number, gx: number, gy: number, nx: number, ny: number): boolean {
  const half = (x: number, y: number): number => {
    const o = fx * y - fy * x;
    return o < 0 ? 0 : o === 0 ? 1 : 2;
  };
  const a = half(gx, gy);
  const b = half(nx, ny);
  if (a !== b) return a < b;
  return gx * ny - gy * nx < 0;
}

/**
 * Each link is the walk's (arena/walk.ts: the outgoing edge after the twin, clockwise): no edge of the net leaves the
 * vertex between them. On the outline the arena's edges outside the sources stand on far sides only, which hold no link.
 */
function rotationFault(r: SubdivisionRecord, spokes: Spokes): KernelResult<never> | null {
  const O = r.origin;
  const X = r.x;
  const Y = r.y;
  for (let h = 0; h < O.length; h++) {
    const n = r.next[h];
    if (n < 0) continue;
    const back = h ^ 1;
    const v = O[back];
    const lo = spokes.start[v];
    const hi = spokes.start[v + 1];
    if (n === back) {
      if (hi - lo > 1) return fault(r, 'rotation', h >> 1, 'a link turns back at a vertex with other edges');
      continue;
    }
    const dx = (g: number): number => X[O[g ^ 1]] - X[v];
    const dy = (g: number): number => Y[O[g ^ 1]] - Y[v];
    for (let i = lo; i < hi; i++) {
      const g = spokes.list[i];
      if (g === back || g === n) continue;
      if (turnsBefore(dx(back), dy(back), dx(g), dy(g), dx(n), dy(n))) return fault(r, 'rotation', h >> 1, 'a link passes an edge that leaves its vertex before the next one');
    }
  }
  return null;
}

/** Each hole ring lies inside its face's outer ring and inside no other hole of the face (one vertex each: the rings are disjoint). */
function nestingFault(r: SubdivisionRecord, rings: readonly number[][][]): KernelResult<never> | null {
  const O = r.origin;
  const inside = (ring: readonly number[], v: number): boolean => {
    let odd = false;
    for (const h of ring) {
      const a = O[h];
      const b = O[h ^ 1];
      if (crossingStep(r.x[a], r.y[a], r.x[b], r.y[b], r.x[v], r.y[v]) !== 0) odd = !odd;
    }
    return odd;
  };
  for (const mine of rings) {
    for (let i = 1; i < mine.length; i++) {
      const v = O[mine[i][0]];
      for (let k = 0; k < mine.length; k++) if (k !== i && inside(mine[k], v) !== (k === 0)) return fault(r, 'nesting', mine[i][0] >> 1, 'a hole does not lie in its face');
    }
  }
  return null;
}

/**
 * Proves a planned sub-division on the record alone (see the module comment): pure, exact, nothing of the arena read — so
 * the one class of `clearance` that an edge outside the sources decides passes here and is the door's. Null
 * inside the result where it holds; E_INVARIANT with the detail `subdivision <tag>: …` at the first fault, in the module
 * comment's order.
 */
export function proveSubdivision(record: SubdivisionRecord): KernelResult<null> {
  return prove(record, []);
}

/** The proof; `left` takes what the record alone cannot decide: pairs (standing vertex, end part of a split standing edge) within minEdge. */
function prove(record: SubdivisionRecord, left: number[]): KernelResult<null> {
  const shape = shapeFault(record) ?? bendFault(record);
  if (shape !== null) return shape;
  const net: Rings = { faceOf: new Int32Array(record.next.length).fill(-1), rings: [] };
  const spokes = spokesOf(record);
  return ringFault(record, net) ?? spacingFault(record, spokes, left) ?? rotationFault(record, spokes) ?? nestingFault(record, net.rings) ?? ok(null);
}

// ---- the proof against the arena ----------------------------------------------------------------------------------------

/** What the door read before its first write: the faces beyond split outline edges, per level from the batch's. */
interface Beyond {
  readonly faces: readonly { readonly level: Level; readonly face: FaceId }[];
}

/** The outline stands in the arena as the record read it: the vertices, the edges, and the sources' rings, half-edge for half-edge. */
function outlineFault(t: OpenTx, r: SubdivisionRecord): KernelResult<never> | null {
  const p = t.plat;
  const n = t.level;
  const O = p.halfEdges.origin;
  const stale = (e: number, what: string): KernelResult<never> => fault(r, 'outline', e, `${what}: the outline no longer stands as it was read`);
  for (let v = 0; v < r.standing.length; v++) {
    const s = r.standing[v];
    if (!isVertexLive(p, s) || p.vertices.x[s] !== r.x[v] || p.vertices.y[s] !== r.y[v]) return stale(edgeAt(r, v), 'a vertex has moved or gone');
  }
  const sideOf = new Map<HalfEdgeId, number>(); // each side of a source: arena half-edge → the source, dropped as the walk meets it
  const edgeOf = new Map<HalfEdgeId, number>();
  for (const q of r.outline) {
    const a = r.standing[r.origin[2 * q.pieces[0]]];
    const b = r.standing[r.origin[2 * q.pieces[q.pieces.length - 1] + 1]];
    if (!isHalfEdgeLive(p, q.edge) || edgeLevel(p, q.edge) > n || O[q.edge] !== a || O[q.edge ^ 1] !== b || edgeOf.has(q.edge)) return stale(q.pieces[0], 'an edge has changed');
    // A vertex put into a coarser edge keeps to its run's own-level route (§3.6's placement rule (i)): no coarser item changes.
    if (q.pieces.length > 1 && edgeLevel(p, q.edge) < n) {
      const run = routeRun(p, q.edge).halfEdges;
      const [A, B] = [O[run[0]], O[run[run.length - 1] ^ 1]];
      const [ax, ay] = [p.vertices.x[A], p.vertices.y[A]];
      const [ux, uy] = [p.vertices.x[B] - ax, p.vertices.y[B] - ay];
      for (let i = 1; i < q.pieces.length; i++) {
        const v = r.origin[2 * q.pieces[i]];
        const off = ux * (r.y[v] - ay) - uy * (r.x[v] - ax);
        if (off * off > HOT_PIXEL_SQ * (ux * ux + uy * uy)) return fault(r, 'bend', q.pieces[i], 'a vertex put into a coarser edge stands off its route');
      }
    }
    // No edge in the wedge the split edge sweeps at its ends (§3.6's placement rule), read in the arena: the record holds no
    // edge outside its sources, and the commit's clearance row excuses an edge at a neighbour.
    if (q.pieces.length > 1) {
      const X = p.vertices.x;
      const Y = p.vertices.y;
      for (const [end, far, e] of [[a, b, q.pieces[1]], [b, a, q.pieces[q.pieces.length - 1]]] as const) {
        const v = r.origin[2 * e];
        for (const g of outgoing(p, end)) {
          const c = O[g ^ 1];
          if (g >> 1 !== q.edge >> 1 && inSweptWedge(X[far] - X[end], Y[far] - Y[end], r.x[v] - X[end], r.y[v] - Y[end], X[c] - X[end], Y[c] - Y[end])) return fault(r, 'bend', e, 'a vertex put into a standing edge passes an edge that leaves its end');
        }
      }
    }
    for (const s of [0, 1] as const) {
      edgeOf.set(q.edge ^ s, q.pieces[0]);
      if (q.sides[s] >= 0) sideOf.set(q.edge ^ s, q.sides[s]);
    }
  }
  for (let k = 0; k < r.sources.length; k++) {
    if (!isFaceLive(p, n, r.sources[k])) return stale(-1, `source ${k} is no face of L${n}`);
    const rings = faceWalk(p, n, r.sources[k]);
    chargeTx(t, TX_FACES_WALKED, rings.length);
    for (const ring of rings) {
      for (const h of ring) {
        if (sideOf.get(h) !== k) {
          const at = (v: VertexId): string => `(${p.vertices.x[v]}, ${p.vertices.y[v]})`;
          return stale(-1, `the edge ${at(O[h])}–${at(O[h ^ 1])} on a ring of source ${k} is not one the record gives it`);
        }
        sideOf.delete(h);
      }
    }
  }
  const [left] = sideOf.keys();
  return left === undefined ? null : stale(edgeOf.get(left) as number, 'an edge is on no ring of its source');
}

/**
 * The far side of each split outline edge is the one the record names (`far`): a face where the ring beyond the edge — walked
 * once — holds one of its stored half-edges, −1 where `recordLeftOf` finds none. Gives the faces whose rings gain a vertex: those,
 * and the finer records under them on the same edges (walked from their own rings), as `splitThrough` re-indexes them.
 */
function readBeyond(t: OpenTx, r: SubdivisionRecord): KernelResult<Beyond> {
  const p = t.plat;
  const n = t.level;
  const ringOf = new Map<HalfEdgeId, FaceId>(); // a half-edge of a walked far ring → the face proved there (−1: none)
  const faces: { level: Level; face: FaceId }[] = [];
  const listed = new Set<FaceId>();
  const cut = new Set<HalfEdgeId>();
  for (const q of r.outline) {
    if (q.pieces.length < 2 || (q.sides[0] >= 0 && q.sides[1] >= 0)) continue;
    const h = q.sides[0] < 0 ? q.edge : q.edge ^ 1;
    cut.add(h);
    let there = ringOf.get(h);
    if (there === undefined) {
      const ring = walkRing(p, n, h);
      chargeTx(t, TX_FACES_WALKED, 1);
      const on = new Set(ring);
      there = q.far;
      const holds = q.far !== -1 && isFaceLive(p, n, q.far) && [p.faces[n].outer[q.far], ...faceHoles(p, n, q.far)].some((g) => on.has(g));
      if (q.far === -1 ? recordLeftOf(t, n, h) !== -1 : !holds) return fault(r, 'far', q.pieces[0], `the face beyond a split edge is not ${q.far === -1 ? 'missing' : `the face ${q.far}`}`);
      for (const g of ring) ringOf.set(g, there);
    }
    if (there !== q.far) return fault(r, 'far', q.pieces[0], `the face beyond a split edge is not ${q.far === -1 ? 'missing' : `the face ${q.far}`}`);
    if (there >= 0 && !listed.has(there)) {
      listed.add(there);
      faces.push({ level: n, face: there });
    }
  }
  // The finer records: none may lie in a source (kept content); those beyond the outline whose rings hold a split edge.
  const sources = new Set(r.sources);
  let above = listed;
  for (const l of LEVELS) {
    if (l <= n || p.slots.face[l].live === 0) continue;
    const under = new Set<FaceId>();
    for (let f = 0; f < p.slots.face[l].top; f++) {
      if (!isFaceLive(p, l, f)) continue;
      const parent = p.faces[l].parent[f];
      if (l === n + 1 && sources.has(parent)) return err('E_KEPT', `subdivision: an L${l} face lies in the source face ${parent} (kept content)`);
      if (!above.has(parent)) continue;
      under.add(f);
      const rings = faceWalk(p, l, f);
      chargeTx(t, TX_FACES_WALKED, rings.length);
      if (rings.some((ring) => ring.some((h) => cut.has(h)))) faces.push({ level: l, face: f });
    }
    above = under;
  }
  return ok({ faces });
}

/** Each vertex row can be written: a vertex role's, its vertex in the record, its key on the vertex neither already nor twice. */
function rowFault(t: OpenTx, r: SubdivisionRecord): KernelResult<never> | null {
  const p = t.plat;
  const seen = new Set<string>();
  for (const { vertex, row } of r.vertexRows) {
    if (!isIndex(vertex, r.x.length) || !rowFits(row, 'vertex')) return fault(r, 'row', edgeAt(r, vertex), `the row (${row.role}, ${row.entity}) fits no vertex of the record`);
    const key = `${vertex}/${rowKeyText(row)}`;
    const known = handleOf(p, row.entity);
    if (seen.has(key) || (vertex < r.standing.length && known >= 0 && carriesRow(p, r.standing[vertex], roleIdOf(row.role), known, row.ordinal ?? 0))) {
      return fault(r, 'row', edgeAt(r, vertex), `the vertex (${r.x[vertex]}, ${r.y[vertex]}) carries (${row.role}, ${row.entity}) already`);
    }
    seen.add(key);
  }
  return null;
}

/**
 * Each pair the proof left: an edge of the arena that the plan does not split joins the vertex to a standing end of the
 * part, or the two stand too near (`clearance`).
 */
function joinFault(t: OpenTx, r: SubdivisionRecord, left: readonly number[]): KernelResult<never> | null {
  if (left.length === 0) return null;
  const O = t.plat.halfEdges.origin;
  const split = new Set<number>();
  for (const q of r.outline) if (q.pieces.length > 1) split.add(q.edge >> 1);
  for (let i = 0; i < left.length; i += 2) {
    const v = left[i];
    const e = left[i + 1];
    const ends = [r.origin[2 * e], r.origin[2 * e + 1]].filter((z) => z < r.standing.length).map((z) => r.standing[z]);
    if (!outgoing(t.plat, r.standing[v]).some((h) => !split.has(h >> 1) && ends.includes(O[h ^ 1]))) return fault(r, 'clearance', e, `the vertex (${r.x[v]}, ${r.y[v]}) stands within minEdge of an edge it does not meet`);
  }
  return null;
}

// ---- the splice -----------------------------------------------------------------------------------------------------------

/**
 * Splices the proved record into the arena (see the module comment). Refuses, writing nothing: E_INVARIANT with the proof's
 * tag, E_KEPT where a finer record lies in a source, E_WORK_LIMIT. The sources' records go to the parts that keep them; the other
 * parts take new records with their source's kind, owner, stage rank and parent, as a split face's parts do (§2.2 rule 4).
 */
export function loadSubdivision(o: Overlay, record: SubdivisionRecord): KernelResult<SubdivisionLoaded> {
  const { t, refused } = enterWriter<SubdivisionLoaded>(o);
  if (refused !== null) return refused;
  const left: number[] = [];
  const proof = prove(record, left);
  if (!proof.ok) return err(proof.code, proof.detail);
  if (!chargeTx(t, INSERT_POINTS, record.x.length - record.standing.length)) return doomed<SubdivisionLoaded>(t) as KernelResult<SubdivisionLoaded>;
  const against = outlineFault(t, record) ?? joinFault(t, record, left) ?? rowFault(t, record);
  if (against !== null) return against;
  const beyond = readBeyond(t, record);
  if (!beyond.ok) return err(beyond.code, beyond.detail);
  if (t.work.total > t.workLimit) return overLimit(t);
  return ok(splice(t, record, beyond.value));
}

/** Does the ring through record half-edge h run along a new edge? */
function ringTakes(r: SubdivisionRecord, start: number): boolean {
  let h = start;
  do {
    if (r.rows[h >> 1] >= 0) return true;
    h = r.next[h];
  } while (h !== start);
  return false;
}

/**
 * The `shape` rows the insertion writes for the plan's lines drawn one after another (insert/insertChain.ts, the function of
 * this name). Of a line's own points only its two ends can stand where another entity's edge does (`lineAcross`). At an end
 * whose vertex carries the split flag, each entity of the line's rows that are not indexed takes the row, unless the vertex
 * has it, where it lies on exactly two of the vertex's edges and another entity is on any of them. The edges are those of
 * the batch's level or coarser that stand by then: a later line's are left out. The insertion asks besides that it laid one
 * of the two or gave it the entity; here one of them is always the line's own.
 */
function writeShapeRows(p: Plat, n: Level, r: SubdivisionRecord, V: readonly VertexId[], along: Int32Array): void {
  const O = r.origin;
  const R = p.roles;
  const lineOf = new Map<number, number>(); // a new edge's arena pair → its line
  for (let e = 0; e < r.rows.length; e++) if (r.rows[e] >= 0) lineOf.set(along[e] >> 1, r.rows[e]);
  const own = new Int32Array(r.x.length);
  linesOf(r).forEach((line, k) => {
    for (const e of line) for (const i of [O[2 * e], O[2 * e + 1]]) own[i] += 1;
    const entities = new Set(r.rowSets[k].filter((w) => !roleInfo(roleIdOf(w.role)).indexed).map((w) => w.entity));
    for (const i of line.flatMap((e) => [O[2 * e], O[2 * e + 1]])) {
      const v = V[i];
      if (own[i] !== 1 || (p.vertices.flags[v] & VERTEX_SPLIT) === 0) continue;
      const round = outgoing(p, v)
        .filter((h) => edgeLevel(p, h) <= n && (lineOf.get(h >> 1) ?? -1) <= k)
        .map((h) => rowsOn(p, 'edge', h).filter((w) => R.level[w] <= n).map((w) => R.entity[w]));
      for (const entity of entities) {
        const e = handleOf(p, entity);
        if (round.filter((on) => on.includes(e)).length !== 2 || !round.some((on) => on.some((f) => f !== e))) continue;
        if (!carriesRow(p, v, roleIdOf(SHAPE), e, 0)) addRole(p, v, { role: SHAPE, entity }, n);
      }
    }
    for (const e of line) own[O[2 * e]] = own[O[2 * e + 1]] = 0;
  });
}

/** The write: nothing here refuses. */
function splice(t: OpenTx, r: SubdivisionRecord, beyond: Beyond): SubdivisionLoaded {
  const p = t.plat;
  const n = t.level;
  const J = t.journal;
  const C = chainJournal(t);
  const O = r.origin;
  const nS = r.standing.length;
  const nE = r.rows.length;
  const splitEdges = r.outline.filter((q) => q.pieces.length > 1);
  // A finer vertex the plan puts an edge or a row on joins the batch's level first, as a chain's landing promotes it (§3.6 (b)).
  const V: VertexId[] = Array.from(r.standing);
  const reached = new Set<number>(r.vertexRows.map((w) => w.vertex));
  for (let e = 0; e < nE; e++) if (r.rows[e] >= 0) reached.add(O[2 * e]).add(O[2 * e + 1]);
  for (let v = 0; v < nS; v++) if (p.vertices.level[V[v]] > n && reached.has(v)) promote(t, V[v], n);

  // Each split edge as it stood: its neighbours in the walks, the piece that keeps its pair (the one at its run's handle
  // end, §3.3), and — where it is of the batch's level — its run's index item.
  const T0 = p.halfEdges;
  const stood = splitEdges.map((q) => {
    const run = routeRun(p, q.edge);
    return { q, level: run.level, keeps: run.halfEdges.includes(q.edge) ? 0 : q.pieces.length - 1, prev: [T0.prev[q.edge], T0.prev[q.edge ^ 1]], next: [T0.next[q.edge], T0.next[q.edge ^ 1]], handle: run.halfEdges[0] >> 1 };
  });
  const runs = new Map<number, number>(); // a run's old handle pair → its home before the batch
  for (const s of stood) if (s.level === n) runs.set(s.handle, homeOf(p, { kind: ITEM_EDGE, level: n, slot: s.handle }));

  // The vertices, one put into a standing or an earlier planned edge flagged `split`, into a coarser one `steiner` too.
  const flags = new Int32Array(r.x.length);
  for (let v = nS; v < flags.length; v++) flags[v] = r.split[v - nS] !== 0 ? VERTEX_SPLIT : 0;
  for (const { q, level } of stood) {
    for (const e of q.pieces.slice(1)) flags[O[2 * e]] = VERTEX_SPLIT | (level < n ? VERTEX_STEINER : 0);
    if (level < n) J.steiner += q.pieces.length - 1;
  }
  for (let v = nS; v < r.x.length; v++) {
    V.push(allocVertex(p, lp(r.x[v], r.y[v]), n, flags[v]));
    J.vertices.push(V[v]);
  }
  // The edges: per record edge, the arena half-edge that runs along its half 2e. A split edge's new pairs carry its rows.
  const along = new Int32Array(nE).fill(-1);
  for (const q of r.outline) if (q.pieces.length === 1) along[q.pieces[0]] = q.edge;
  for (const { q, level, keeps } of stood) {
    along[q.pieces[keeps]] = q.edge;
    const rows = rowsOn(p, 'edge', q.edge);
    q.pieces.forEach((e, i) => {
      if (i === keeps) return;
      const h = allocEdgePair(p, V[O[2 * e]], V[O[2 * e + 1]], level);
      along[e] = h;
      const R = p.roles;
      for (const w of rows) addRoleRow(p, h, R.kind[w], R.entity[w], R.level[w] as Level, R.ordinal[w]);
      J.pairs.push(h >> 1);
      J.split.push(q.edge);
    });
  }
  const added: number[] = [];
  for (let e = 0; e < nE; e++) {
    if (along[e] >= 0) continue;
    const h = allocEdgePair(p, V[O[2 * e]], V[O[2 * e + 1]], n);
    along[e] = h;
    for (const w of r.rowSets[r.rows[e]]) addRole(p, h, w, n);
    added.push(h >> 1);
    C.newPairs.push(h >> 1);
  }
  const H = (h: number): HalfEdgeId => along[h >> 1] ^ (h & 1);
  // A split outline edge ends one-rings and stands anew beside what the record does not hold: the commit's clearance row
  // (§3.10) judges its ends, the vertices put into it and its pieces, as it judges what the batch's removals changed.
  for (const { q } of stood) {
    t.log.vertices.push(V[O[2 * q.pieces[0]]]);
    for (const e of q.pieces) {
      t.log.vertices.push(V[O[2 * e + 1]]);
      t.log.pairs.push(along[e] >> 1);
    }
  }
  for (const { q, keeps } of stood) {
    const e = q.pieces[keeps];
    setHalfEdgesOrigin(p, q.edge, V[O[2 * e]]);
    setHalfEdgesOrigin(p, q.edge ^ 1, V[O[2 * e + 1]]);
  }

  // The links: the plan's own, then the far side of each split edge, between the pieces its old neighbours became.
  const link = (a: HalfEdgeId, b: HalfEdgeId): void => {
    if (p.halfEdges.next[a] !== b) setHalfEdgesNext(p, a, b);
    if (p.halfEdges.prev[b] !== a) setHalfEdgesPrev(p, b, a);
  };
  for (let h = 0; h < 2 * nE; h++) if (r.next[h] >= 0) link(H(h), H(r.next[h]));
  const leaves = new Map<HalfEdgeId, HalfEdgeId>(); // a split half-edge → the piece that leaves its origin
  const reaches = new Map<HalfEdgeId, HalfEdgeId>(); // … and the one that reaches its end
  for (const { q } of stood) {
    const first = H(2 * q.pieces[0]);
    const last = H(2 * q.pieces[q.pieces.length - 1]);
    leaves.set(q.edge, first).set(q.edge ^ 1, last ^ 1);
    reaches.set(q.edge, last).set(q.edge ^ 1, first ^ 1);
  }
  for (const { q, prev, next } of stood) {
    for (const s of [0, 1] as const) {
      if (q.sides[s] >= 0) continue;
      const path = q.pieces.map((e) => H(2 * e + s));
      if (s === 1) path.reverse();
      link(reaches.get(prev[s]) ?? prev[s], path[0]);
      for (let i = 1; i < path.length; i++) link(path[i - 1], path[i]);
      link(path[path.length - 1], leaves.get(next[s]) ?? next[s]);
    }
  }
  for (let h = 0; h < 2 * nE; h++) {
    const v = V[O[h]];
    const g = p.vertices.out[v];
    if (g < 0 || p.halfEdges.origin[g] !== v) setVerticesOut(p, v, H(h));
  }
  for (const w of r.vertexRows) addRole(p, V[w.vertex], w.row, n);
  writeShapeRows(p, n, r, V, along);

  // The face records. A source the plan drew nothing in and put no vertex on (a record of rows alone) stays as it is.
  const touched = new Set<number>();
  for (const f of r.faces) if (!f.keeps) touched.add(f.source);
  for (const { q } of stood) touched.add(q.sides[0]).add(q.sides[1]);
  for (const f of r.faces) if (f.keeps && !touched.has(f.source) && [f.outer, ...f.holes].some((h) => ringTakes(r, h))) touched.add(f.source);
  const F: FaceId[] = [];
  for (const f of r.faces) {
    const base = r.sources[f.source];
    const outer = H(f.outer);
    const holes = f.holes.map(H);
    const K = p.faces[n];
    if (f.keeps) {
      F.push(base);
      if (!touched.has(f.source)) continue;
      setFacesOuter(p, n, base, outer);
      setFaceHoles(p, n, base, holes);
      C.faces[n].changed.push(base);
    } else {
      const g = allocFace(p, n, { outer, kind: K.kind[base], owner: K.owner[base], stage: K.stage[base], parent: K.parent[base] });
      if (holes.length > 0) setFaceHoles(p, n, g, holes);
      F.push(g);
      C.faces[n].created.push(g);
    }
  }

  // The index, each item once as it now is (§3.3 "No item changes in place").
  const changed = (item: ItemRef): void => {
    J.changed.push({ item, homeBefore: homeOf(p, item), successor: item });
    indexChange(p, item);
  };
  for (let v = nS; v < V.length; v++) indexAdd(p, { kind: ITEM_VERTEX, level: n, slot: V[v] });
  for (const e of added) indexAdd(p, { kind: ITEM_EDGE, level: n, slot: e });
  const handles = new Set<number>();
  for (const { q, level } of stood) if (level === n) for (const e of q.pieces) handles.add(routeHandlePair(p, H(2 * e)));
  for (const [slot, homeBefore] of runs) {
    const item: ItemRef = { kind: ITEM_EDGE, level: n, slot };
    if (handles.delete(slot)) changed(item);
    else {
      indexDelete(p, item);
      J.changed.push({ item, homeBefore, successor: null });
    }
  }
  for (const slot of handles) indexAdd(p, { kind: ITEM_EDGE, level: n, slot });
  r.faces.forEach((f, i) => {
    const item: ItemRef = { kind: ITEM_FACE, level: n, slot: F[i] };
    if (!f.keeps) indexAdd(p, item);
    else if (touched.has(f.source)) changed(item);
  });
  for (const { level, face } of beyond.faces) changed({ kind: ITEM_FACE, level, slot: face });
  const halfEdges: HalfEdgeId[] = [];
  for (let h = 0; h < 2 * nE; h++) halfEdges.push(H(h));
  return { vertices: V, halfEdges, faces: F };
}
