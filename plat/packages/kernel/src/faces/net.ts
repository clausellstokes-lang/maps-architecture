// A set of faces read once into plain arrays, and cut there without a transaction (§3.4 `splitFace`, `connectHole`;
// §3.6 *`splitFace` contact semantics*). M0-a-07, hardening round S3 (the plan-first form: a planner reads the arena
// once, tries its cuts on the copy and hands the finished cuts back).
//
// * `readNet(p, level, faces)` reads the faces of one level: their rings, every edge that leaves a vertex of a ring, the
//   vertices and edges of the arena near the rings that belong to none of these, the vertices the faces hold on no ring,
//   each pair's rows of the level and coarser, the arena's face on the far side of the outline. It writes nothing and
//   opens no transaction. A face with content finer than its level is refused by an assertion: a cut at the level would
//   be refused E_KEPT there (§3.3), so a caller names the finer faces instead.
// * `cutNet(net, face, cut, rows)` splits a face in two, or joins a hole to its outer ring, on the net alone: the landing
//   and the judgement are netLand.ts's, the arrays are changed here. A refusal is a typed result and leaves the net as
//   it was. `undoCut(net, cut)` takes the last cut back exactly.
// * `recordOf(net, vertexRows)` gives everything cut since the reading as loadSubdivision.ts's `SubdivisionRecord`, which
//   that module proves and splices into the arena in one write.
//
// NUMBERS, NOT SLOTS (§3.3). Vertices are numbered by lattice position (y, then x), pairs by the positions of their two
// ends, faces by their canonical keys, a pair's rows by §2.2 rule 7's order; a pair's even half-edge leaves its lower
// end, a ring starts at its lowest vertex. So two arenas of the same content give the same net but for the `Ref` fields,
// which name arena slots and are never compared. What a cut adds is numbered after what was read.
//
// LEVELS. A vertex and a pair keep the level the arena gives them: a pair coarser than the reading is one piece of a
// longer straight run, and the placement rule places a vertex on that run's own route (§3.6 (i)), so the pair keeps the
// run's two ends (`runA`, `runB`), through every split of it.
//
// THE REACH. What stands near the rings is read within `NET_REACH_CM`, twice `attractCm` and two centimetres: an end
// `attractCm` outside the outline is still drawn onto it, unless a vertex or an edge of another face within `attractCm`
// of the end is nearer, and that one stands up to 2 · `attractCm` from the outline. The placement and the clearance tests
// read less (`minEdge` and a hot pixel).
import {
  compareRoleRank,
  compareVertices,
  dest,
  faceWalk,
  idOf,
  isFaceLive,
  outgoing,
  roleIdOf,
  roleInfo,
  rowsOn,
  type FaceId,
  type HalfEdgeId,
  type Plat,
  type RoleRow,
  type VertexId,
} from '../arena/index.js';
import { query, routePieces, routeRun } from '../index/index.js';
import { onRouteOfLevel, segmentBox, withinSegment } from '../insert/stretch.js';
import { crossingStep, lp } from '../num/exact.js';
import { LATTICE, ok, orient2d, type KernelResult } from '../num/index.js';
import { check } from '../tx/state.js';
import type { Id, LatticePoint, Level } from '../types/index.js';
import { compareFaceKeys, comparePairs, comparePoints, refuse, segmentsTouch } from './common.js';
import type { OutlineEdge, PlannedFace, SubdivisionRecord } from './loadSubdivision.js';
import { clearOn, judge, landAgain, OUTSIDE_JOIN, outsideJoin, type NetLanding } from './netLand.js';

/** How far from the rings the vertices and edges of other faces are read (see the module comment). */
export const NET_REACH_CM = 2 * LATTICE.attractCm + 2;

/** A role row of a pair as the net holds it: its key and its level. */
export interface NetRow {
  readonly role: RoleRow['role'];
  readonly entity: Id;
  readonly ordinal: number;
  readonly level: Level;
}

/** A face of the net: a half-edge of its outer ring and one of each hole's, the vertices it holds on no ring. */
export interface NetFace {
  readonly outer: number;
  readonly holes: readonly number[];
  /** The vertices inside the face on none of its rings (no edge leaves them): a cut may not pass near one (C-0214). */
  readonly loose: readonly number[];
  /** The face read that it is a part of: its index among `faceRef`. */
  readonly of: number;
}

/** A split of a pair by a cut's end: the pair keeps the part at its even origin, `added` is the part beyond `vertex`. */
export interface NetSplit {
  readonly pair: number;
  readonly added: number;
  readonly vertex: number;
}

/** The faces as plain arrays (see the module comment). Half-edges 2e and 2e + 1 are the two sides of pair e. */
export interface FaceNet {
  readonly level: Level;
  // Per vertex.
  readonly x: number[];
  readonly y: number[];
  readonly vertexLevel: number[];
  /** 1 where insertion may draw a cut onto it: of level ≤ the net's, or finer on a route of level ≤ it. */
  readonly drawn: number[];
  /** The half-edges leaving it: all of them for a vertex of a ring, those read for any other. */
  readonly out: number[][];
  /** The arena's vertex, −1 for one a cut made. */
  readonly vertexRef: VertexId[];
  // Per half-edge.
  readonly origin: number[];
  /** Along the ring of the face on its left; −1 where that face is not in the net. */
  readonly next: number[];
  readonly prev: number[];
  /** The net's face on its left, or −1. */
  readonly side: number[];
  /** On the outline of what was read: the arena's face of the level on its left, −1 where there is none or `side` is a face. */
  readonly far: FaceId[];
  // Per pair.
  readonly pairLevel: number[];
  readonly rows: (readonly NetRow[])[];
  /** The arena's half-edge that is the pair's even one, −1 for a pair a cut made. */
  readonly pairRef: HalfEdgeId[];
  /** The two ends of the run a pair on a ring is a part of, from its lower end; −1 off the rings. */
  readonly runA: number[];
  readonly runB: number[];
  /** The two ends of the level's route piece the pair lies on, the lower first; −1 where the pair is finer than the level. */
  readonly pieceA: number[];
  readonly pieceB: number[];
  // Per face.
  readonly faces: NetFace[];
  /** The arena's faces read, by their canonical keys. */
  readonly faceRef: readonly FaceId[];
  /** How many vertices and pairs were read: what is numbered from there on, cuts made. */
  readonly readVertices: number;
  readonly readPairs: number;
  /** The splits of pairs since the reading, in order. */
  readonly splits: NetSplit[];
  /** The cuts since the reading, in order: `undoCut` takes the last. */
  readonly cuts: NetCut[];
}

/** A cut made: the two parts of a split, or the face whose hole a join took away. */
export interface NetCut {
  readonly kind: 'split' | 'join';
  /** The face left of the directed cut (§3.6 (5)); the joined face for both of a join. */
  readonly left: number;
  readonly right: number;
  /** The cut's vertices in its direction: where each point landed. */
  readonly vertices: readonly number[];
  /** The cut's half-edges in its direction. */
  readonly halfEdges: readonly number[];
  /** What it takes to undo it. */
  readonly undo: NetMark;
}

/** Where the arrays stood before a cut, and each number it overwrote, in order. */
export interface NetMark {
  readonly vertices: number;
  readonly pairs: number;
  readonly faces: number;
  readonly splits: number;
  readonly was: (readonly [list: number[], at: number, value: number])[];
  /** The lists of leaving half-edges it made longer. */
  readonly grown: number[];
  /** The face it cut, as it stood. */
  readonly face: number;
  readonly faceWas: NetFace;
}

// ---- small readings of a net -------------------------------------------------------------------------------------------

/** A vertex's lattice point. */
export function pointAt(net: FaceNet, v: number): LatticePoint {
  return lp(net.x[v], net.y[v]);
}

/** The ring of half-edges from h, the face on their left. */
export function ringFrom(net: FaceNet, h: number): number[] {
  const out: number[] = [];
  let g = h;
  do {
    out.push(g);
    check(g >= 0 && out.length <= net.origin.length, `the net's ring from half-edge ${h} does not close`);
    g = net.next[g];
  } while (g !== h);
  return out;
}

/** The rings of a face of the net, the outer one first. */
export function ringsOfNet(net: FaceNet, face: number): number[][] {
  const f = net.faces[face];
  return [f.outer, ...f.holes].map((h) => ringFrom(net, h));
}

/** Is the doubled point inside the ring, by the parity of its crossings (common.ts `insideRing`'s reading)? */
export function insideNetRing(net: FaceNet, ring: readonly number[], qx2: number, qy2: number): boolean {
  let inside = false;
  for (const h of ring) {
    const a = net.origin[h];
    const b = net.origin[h ^ 1];
    if (crossingStep(2 * net.x[a], 2 * net.y[a], 2 * net.x[b], 2 * net.y[b], qx2, qy2) !== 0) inside = !inside;
  }
  return inside;
}

/** Twice the ring's signed area (exact: taken from its first vertex). */
function ringArea2(net: FaceNet, ring: readonly number[]): number {
  const x0 = net.x[net.origin[ring[0]]];
  const y0 = net.y[net.origin[ring[0]]];
  let s = 0;
  for (const h of ring) s += orient2d(x0, y0, net.x[net.origin[h]], net.y[net.origin[h]], net.x[net.origin[h ^ 1]], net.y[net.origin[h ^ 1]]);
  return s;
}

/** A ring's canonical key (§3.3): its lowest vertex and the next one along it (the smaller next where it stands there twice). */
function ringKey(net: FaceNet, ring: readonly number[]): [LatticePoint, LatticePoint] {
  let key: [LatticePoint, LatticePoint] | null = null;
  for (const h of ring) {
    const k: [LatticePoint, LatticePoint] = [pointAt(net, net.origin[h]), pointAt(net, net.origin[h ^ 1])];
    if (key === null || (comparePoints(k[0], key[0]) || comparePoints(k[1], key[1])) < 0) key = k;
  }
  check(key !== null, 'a ring has an edge');
  return key;
}

/** Two rows in §2.2 rule 7's order: the role's rank, the entity's address id by code units, the ordinal. */
export function compareRows(a: NetRow, b: NetRow): number {
  const r = compareRoleRank(roleIdOf(a.role), roleIdOf(b.role));
  if (r !== 0) return r;
  if (a.entity !== b.entity) return a.entity < b.entity ? -1 : 1;
  return a.ordinal - b.ordinal;
}

// ---- the reading ---------------------------------------------------------------------------------------------------------

/** The ring from its lowest vertex (y, then x), the smaller next vertex where the ring stands there twice. */
function canonicalRing(p: Plat, ring: readonly HalfEdgeId[]): HalfEdgeId[] {
  const O = p.halfEdges.origin;
  let k = 0;
  for (let i = 1; i < ring.length; i++) {
    const c = compareVertices(p, O[ring[i]], O[ring[k]]) || compareVertices(p, dest(p, ring[i]), dest(p, ring[k]));
    if (c < 0) k = i;
  }
  return [...ring.slice(k), ...ring.slice(0, k)];
}

/** Is the doubled point inside the rings read from the arena: inside the first and in none of the others? */
function insideRead(p: Plat, rings: readonly (readonly HalfEdgeId[])[], qx2: number, qy2: number): boolean {
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  return rings.every((ring, i) => {
    let inside = false;
    for (const h of ring) if (crossingStep(2 * X[O[h]], 2 * Y[O[h]], 2 * X[O[h ^ 1]], 2 * Y[O[h ^ 1]], qx2, qy2) !== 0) inside = !inside;
    return inside === (i === 0);
  });
}

/** The box round a ring's vertices. */
function boxOf(p: Plat, ring: readonly HalfEdgeId[]): { minX: number; minY: number; maxX: number; maxY: number } {
  const b = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const h of ring) {
    const v = p.halfEdges.origin[h];
    b.minX = Math.min(b.minX, p.vertices.x[v]);
    b.minY = Math.min(b.minY, p.vertices.y[v]);
    b.maxX = Math.max(b.maxX, p.vertices.x[v]);
    b.maxY = Math.max(b.maxY, p.vertices.y[v]);
  }
  return b;
}

/**
 * The faces `faces` of `level` as a net (see the module comment); each face once, in any order. Asserts what a caller
 * must hold: live faces of the level, at least one, none twice, and none with content finer than the level — a finer
 * vertex on a ring or inside, a finer edge inside, a finer face record it is the parent of. Writes nothing.
 */
export function readNet(p: Plat, level: Level, faces: readonly FaceId[]): FaceNet {
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const L = p.vertices.level;
  const O = p.halfEdges.origin;
  const PL = p.halfEdges.level;
  check(faces.length > 0 && new Set(faces).size === faces.length, 'a net is read from at least one face, each named once');
  for (const f of faces) check(isFaceLive(p, level, f), `face ${f} is not live at L${level}`);
  const refs = [...faces].sort((a, b) => compareFaceKeys(p, level, a, b));
  const finer = (f: FaceId, what: string): string => `face ${f} holds content finer than L${level} (${what}): read its finer faces`;

  // The rings, and what they are made of.
  const sideOf = new Map<HalfEdgeId, number>();
  const nextOf = new Map<HalfEdgeId, HalfEdgeId>();
  const onRing = new Set<VertexId>();
  const ringPairs = new Set<number>();
  const rings = refs.map((f, i) => {
    const walks = faceWalk(p, level, f).map((r) => canonicalRing(p, r));
    const holes = walks.slice(1).sort((a, b) => compareVertices(p, O[a[0]], O[b[0]]) || compareVertices(p, dest(p, a[0]), dest(p, b[0])));
    const all = [walks[0], ...holes];
    for (const ring of all) {
      ring.forEach((h, k) => {
        check(L[O[h]] <= level, finer(f, `the vertex (${X[O[h]]}, ${Y[O[h]]}) on a ring`));
        sideOf.set(h, i);
        nextOf.set(h, ring[(k + 1) % ring.length]);
        onRing.add(O[h]);
        ringPairs.add(h >> 1);
      });
    }
    return all;
  });

  // Every edge that leaves a vertex of a ring; what stands near a ring; what the faces hold on none.
  const vertices = new Set<VertexId>(onRing);
  const pairs = new Set<number>(ringPairs);
  const takePair = (e: number): void => {
    pairs.add(e);
    vertices.add(O[2 * e]);
    vertices.add(O[2 * e + 1]);
  };
  for (const v of onRing) for (const h of outgoing(p, v)) takePair(h >> 1);
  for (const e of ringPairs) {
    const [ax, ay, bx, by] = [X[O[2 * e]], Y[O[2 * e]], X[O[2 * e + 1]], Y[O[2 * e + 1]]];
    const near = query(p, p.key, 4, segmentBox(ax, ay, bx, by, NET_REACH_CM), { vertices: true, edges: true });
    for (const v of near.vertices) if (withinSegment(X[v], Y[v], ax, ay, bx, by, NET_REACH_CM)) vertices.add(v);
    for (const h of near.edges) {
      if (pairs.has(h >> 1)) continue;
      const [cx, cy, dx, dy] = [X[O[h]], Y[O[h]], X[O[h ^ 1]], Y[O[h ^ 1]]];
      if (withinSegment(cx, cy, ax, ay, bx, by, NET_REACH_CM) || withinSegment(dx, dy, ax, ay, bx, by, NET_REACH_CM)
        || withinSegment(ax, ay, cx, cy, dx, dy, NET_REACH_CM) || withinSegment(bx, by, cx, cy, dx, dy, NET_REACH_CM)
        || segmentsTouch(ax, ay, bx, by, cx, cy, dx, dy)) takePair(h >> 1);
    }
  }
  const loose = refs.map((f, i) => {
    const box = boxOf(p, rings[i][0]);
    const held: VertexId[] = [];
    for (const v of query(p, p.key, 4, box, { vertices: true }).vertices) {
      if (onRing.has(v) || !insideRead(p, rings[i], 2 * X[v], 2 * Y[v])) continue;
      check(L[v] <= level && outgoing(p, v).length === 0, finer(f, `at the vertex (${X[v]}, ${Y[v]}) inside it`));
      held.push(v);
      vertices.add(v);
    }
    for (const ring of rings[i]) {
      for (const r of ring) {
        for (const h of outgoing(p, O[r])) {
          if (PL[h >> 1] > level) check(!insideRead(p, rings[i], X[O[h]] + X[O[h ^ 1]], Y[O[h]] + Y[O[h ^ 1]]), finer(f, `an edge from (${X[O[h]]}, ${Y[O[h]]})`));
        }
      }
    }
    if (level < 4) {
      const below = (level + 1) as Level;
      for (const g of query(p, p.key, below, box, { faces: true }).faces) check(p.faces[below].parent[g] !== f, finer(f, `the L${below} face ${g}`));
    }
    return held;
  });

  // The run each ring pair is a part of, and the level's route piece of every pair not finer than it.
  const runs = new Map<number, readonly [VertexId, VertexId]>();
  const pieces = new Map<number, readonly [VertexId, VertexId]>();
  const lowFirst = (a: VertexId, b: VertexId): readonly [VertexId, VertexId] => (compareVertices(p, a, b) <= 0 ? [a, b] : [b, a]);
  for (const e of pairs) {
    if (PL[e] > level) continue;
    const a = O[2 * e];
    const b = O[2 * e + 1];
    const whole = PL[e] === level && L[a] <= level && L[b] <= level;
    if (whole) {
      pieces.set(e, lowFirst(a, b));
      if (ringPairs.has(e)) runs.set(e, lowFirst(a, b));
      continue;
    }
    const run = routeRun(p, 2 * e);
    if (ringPairs.has(e)) runs.set(e, [O[run.halfEdges[0]], dest(p, run.halfEdges[run.halfEdges.length - 1])]);
    if (L[a] <= level && L[b] <= level) {
      pieces.set(e, lowFirst(a, b));
      continue;
    }
    // The piece is the run cut at its vertices of the level: the last cut before the pair and the first one after it.
    const at = run.halfEdges.findIndex((h) => h >> 1 === e);
    let i = at;
    while (L[O[run.halfEdges[i]]] > level) i -= 1;
    let j = at;
    while (L[dest(p, run.halfEdges[j])] > level) j += 1;
    pieces.set(e, lowFirst(O[run.halfEdges[i]], dest(p, run.halfEdges[j])));
  }
  for (const [a, b] of [...runs.values(), ...pieces.values()]) {
    vertices.add(a);
    vertices.add(b);
  }

  // The numbers, by the kernel's canonical orders.
  const vs = [...vertices].sort((a, b) => compareVertices(p, a, b));
  const ps = [...pairs].sort((a, b) => comparePairs(p, a, b));
  const vn = new Map<VertexId, number>(vs.map((v, i) => [v, i]));
  const hn = new Map<HalfEdgeId, number>();
  const evens = ps.map((e, i) => {
    const h = compareVertices(p, O[2 * e], O[2 * e + 1]) <= 0 ? 2 * e : 2 * e + 1;
    hn.set(h, 2 * i);
    hn.set(h ^ 1, 2 * i + 1);
    return h;
  });
  const V = (v: VertexId): number => vn.get(v) as number;
  const H = (h: HalfEdgeId): number => hn.get(h) as number;

  // The arena's face left of a half-edge on the outline: the faces near it walked once each.
  const farOf = new Map<HalfEdgeId, FaceId>();
  const walked = new Set<FaceId>(refs);
  const leftOf = (h: HalfEdgeId): FaceId => {
    const known = farOf.get(h);
    if (known !== undefined) return known;
    for (const f of query(p, p.key, level, segmentBox(X[O[h]], Y[O[h]], X[O[h ^ 1]], Y[O[h ^ 1]], 1), { faces: true }).faces) {
      if (walked.has(f)) continue;
      walked.add(f);
      for (const ring of faceWalk(p, level, f)) for (const g of ring) farOf.set(g, f);
    }
    return farOf.get(h) ?? -1;
  };

  const net: FaceNet = {
    level,
    x: vs.map((v) => X[v]),
    y: vs.map((v) => Y[v]),
    vertexLevel: vs.map((v) => L[v]),
    drawn: vs.map((v) => (L[v] <= level || onRouteOfLevel(p, v, level) ? 1 : 0)),
    out: vs.map(() => []),
    vertexRef: vs,
    origin: evens.flatMap((h) => [V(O[h]), V(O[h ^ 1])]),
    next: [],
    prev: evens.flatMap(() => [-1, -1]),
    side: [],
    far: [],
    pairLevel: ps.map((e) => PL[e]),
    rows: ps.map((e) => rowsOf(p, level, 2 * e)),
    pairRef: evens,
    runA: [],
    runB: [],
    pieceA: [],
    pieceB: [],
    faces: rings.map((r, i) => ({ outer: H(r[0][0]), holes: r.slice(1).map((q) => H(q[0])), loose: loose[i].map(V), of: i })),
    faceRef: refs,
    readVertices: vs.length,
    readPairs: ps.length,
    splits: [],
    cuts: [],
  };
  evens.forEach((h0, i) => {
    for (const h of [h0, h0 ^ 1]) {
      net.out[V(O[h])].push(H(h));
      const nx = nextOf.get(h);
      net.next.push(nx === undefined ? -1 : H(nx));
      net.side.push(sideOf.get(h) ?? -1);
      net.far.push(ringPairs.has(h >> 1) && !sideOf.has(h) ? leftOf(h) : -1);
    }
    const run = runs.get(ps[i]);
    net.runA.push(run === undefined ? -1 : V(run[0]));
    net.runB.push(run === undefined ? -1 : V(run[1]));
    const piece = pieces.get(ps[i]);
    net.pieceA.push(piece === undefined ? -1 : V(piece[0]));
    net.pieceB.push(piece === undefined ? -1 : V(piece[1]));
  });
  net.next.forEach((g, h) => {
    if (g >= 0) net.prev[g] = h;
  });
  return net;
}

/** The rows of an arena pair of level ≤ `level`, in the set's own order (§2.2 rule 7). */
function rowsOf(p: Plat, level: Level, h: HalfEdgeId): NetRow[] {
  const R = p.roles;
  return rowsOn(p, 'edge', h)
    .filter((r) => R.level[r] <= level)
    .map((r) => ({ role: roleInfo(R.kind[r]).name as RoleRow['role'], entity: idOf(p, R.entity[r]), ordinal: R.ordinal[r], level: R.level[r] as Level }));
}

// ---- the writes of a cut ---------------------------------------------------------------------------------------------------

/** Overwrites one number, the old one kept for the undo. */
function put(m: NetMark, list: number[], at: number, value: number): void {
  if (list[at] === value) return;
  m.was.push([list, at, list[at]]);
  list[at] = value;
}

/** One more half-edge leaving v. */
function leave(net: FaceNet, m: NetMark, v: number, h: number): void {
  net.out[v].push(h);
  m.grown.push(v);
}

/** A vertex of the net's level, no edge at it yet. */
function addVertex(net: FaceNet, at: LatticePoint): number {
  net.x.push(at.x);
  net.y.push(at.y);
  net.vertexLevel.push(net.level);
  net.drawn.push(1);
  net.out.push([]);
  net.vertexRef.push(-1);
  return net.x.length - 1;
}

/** A pair a → b, linked nowhere yet; its even half-edge. */
function addPair(net: FaceNet, m: NetMark, a: number, b: number, level: number, rows: readonly NetRow[]): number {
  const h = net.origin.length;
  net.origin.push(a, b);
  net.next.push(-1, -1);
  net.prev.push(-1, -1);
  net.side.push(-1, -1);
  net.far.push(-1, -1);
  net.pairLevel.push(level);
  net.rows.push(rows);
  net.pairRef.push(-1);
  const [lo, hi] = lowEnd(net, a, b);
  net.runA.push(lo);
  net.runB.push(hi);
  net.pieceA.push(lo);
  net.pieceB.push(hi);
  leave(net, m, a, h);
  leave(net, m, b, h + 1);
  return h;
}

/** The two vertices, the lower (y, then x) first. */
function lowEnd(net: FaceNet, a: number, b: number): readonly [number, number] {
  return comparePoints(pointAt(net, a), pointAt(net, b)) <= 0 ? [a, b] : [b, a];
}

function link(net: FaceNet, m: NetMark, g: number, h: number): void {
  put(m, net.next, g, h);
  put(m, net.prev, h, g);
}

/**
 * Splits pair e (s → t) at a new vertex: e keeps the part s → v, a new pair takes v → t with the same rows, level and
 * sides, both rings through e gain v. A pair of the net's level is a run of its own, and so are its two parts; a coarser
 * one's parts stay on its run (`splitThrough`, §2.2 rule 3).
 */
function splitPair(net: FaceNet, m: NetMark, e: number, at: LatticePoint): number {
  const v = addVertex(net, at);
  const a0 = 2 * e;
  const a1 = a0 + 1;
  const s = net.origin[a0];
  const t = net.origin[a1];
  const b0 = addPair(net, m, v, t, net.pairLevel[e], net.rows[e]);
  const b1 = b0 + 1;
  // t's half-edge toward s is the new pair's; the old one leaves v.
  const list = net.out[t];
  list.pop();
  m.grown.pop();
  put(m, list, list.indexOf(a1), b1);
  leave(net, m, v, a1);
  put(m, net.origin, a1, v);
  if (net.side[a0] >= 0) {
    const after = net.next[a0];
    link(net, m, b0, after === a1 ? b1 : after);
    link(net, m, a0, b0);
  }
  if (net.side[a1] >= 0) {
    const before = net.prev[a1];
    link(net, m, before === a0 ? b0 : before, b1);
    link(net, m, b1, a1);
  }
  net.side[b0] = net.side[a0];
  net.side[b1] = net.side[a1];
  net.far[b0] = net.far[a0];
  net.far[b1] = net.far[a1];
  if (net.pairLevel[e] < net.level) {
    net.runA[b0 >> 1] = net.runA[e];
    net.runB[b0 >> 1] = net.runB[e];
  } else {
    const [lo, hi] = lowEnd(net, s, v);
    put(m, net.runA, e, lo);
    put(m, net.runB, e, hi);
  }
  const [lo, hi] = lowEnd(net, s, v);
  put(m, net.pieceA, e, lo);
  put(m, net.pieceB, e, hi);
  net.splits.push({ pair: e, added: b0 >> 1, vertex: v });
  return v;
}

const NO_EDGE = -1;
const NO_CORNER = -2;

/**
 * The half-edge leaving v on a ring of the face, in whose corner the direction toward (x, y) lies: the corner runs
 * counter-clockwise from that half-edge to the one arriving before it, the face inside it. NO_EDGE for a vertex with no
 * edge, NO_CORNER where every corner of the face at v looks another way.
 */
function cornerAt(net: FaceNet, face: number, v: number, x: number, y: number): number {
  const X = net.x;
  const Y = net.y;
  const px = X[v];
  const py = Y[v];
  if (net.out[v].length === 0) return NO_EDGE;
  for (const g of net.out[v]) {
    if (net.side[g] !== face) continue;
    const a = net.origin[g ^ 1];
    const b = net.origin[net.prev[g]];
    if (a === b) return g; // the one edge at v: every direction
    const ab = orient2d(px, py, X[a], Y[a], X[b], Y[b]);
    const aq = orient2d(px, py, X[a], Y[a], x, y);
    const qb = orient2d(px, py, x, y, X[b], Y[b]);
    const straight = ab === 0 && (X[a] - px) * (X[b] - px) + (Y[a] - py) * (Y[b] - py) < 0;
    if (ab > 0 ? aq > 0 && qb > 0 : straight ? aq > 0 : aq > 0 || qb > 0) return g;
  }
  return NO_CORNER;
}

/** The cut's pair a → b inside the face, linked at both ends into its rings; its half-edge from a, or −1 where it would leave the face. */
function cutPair(net: FaceNet, m: NetMark, face: number, a: number, b: number, rows: readonly NetRow[]): number {
  const ga = cornerAt(net, face, a, net.x[b], net.y[b]);
  const gb = cornerAt(net, face, b, net.x[a], net.y[a]);
  if (ga === NO_CORNER || gb === NO_CORNER) return -1;
  const h = addPair(net, m, a, b, net.level, rows);
  net.side[h] = face;
  net.side[h + 1] = face;
  if (gb === NO_EDGE) link(net, m, h, h + 1);
  else {
    link(net, m, net.prev[gb], h + 1);
    link(net, m, h, gb);
  }
  if (ga === NO_EDGE) link(net, m, h + 1, h);
  else {
    link(net, m, net.prev[ga], h);
    link(net, m, h + 1, ga);
  }
  return h;
}

// ---- the cut and its undo ----------------------------------------------------------------------------------------------------

/** The caller's rows as the cut's pairs hold them: at the net's level, each key once, in rule 7's order. */
function cutRowsOf(net: FaceNet, rows: readonly RoleRow[]): NetRow[] {
  check(rows.length > 0, 'a cut of a net names the rows its pairs take');
  const out: NetRow[] = [];
  for (const r of rows) {
    const id = roleIdOf(r.role);
    check(id >= 0 && roleInfo(id).kind === 'edge', `${r.role} is no edge role`);
    const row: NetRow = { role: r.role, entity: r.entity, ordinal: r.ordinal ?? 0, level: net.level };
    if (!out.some((o) => compareRows(o, row) === 0)) out.push(row);
  }
  return out.sort(compareRows);
}

/** Puts every array back to the mark. */
function back(net: FaceNet, m: NetMark): void {
  for (let i = m.was.length - 1; i >= 0; i--) {
    const [list, at, value] = m.was[i];
    list[at] = value;
  }
  for (const v of m.grown) net.out[v].pop();
  for (const list of [net.x, net.y, net.vertexLevel, net.drawn, net.out, net.vertexRef]) list.length = m.vertices;
  for (const list of [net.origin, net.next, net.prev, net.side, net.far]) list.length = 2 * m.pairs;
  for (const list of [net.pairLevel, net.rows, net.pairRef, net.runA, net.runB, net.pieceA, net.pieceB]) list.length = m.pairs;
  net.faces.length = m.faces;
  net.faces[m.face] = m.faceWas;
  net.splits.length = m.splits;
}

/**
 * Cuts the net's face `face` along `cut` (its points in order, landed and judged as `splitFace` lands and judges them,
 * netLand.ts), its pairs given `rows`: a split into two faces where both ends land on one ring — the left one of the
 * directed cut first (§3.6 (5)) —, a join of a hole to the outer ring where they land on the two (`connectHole`). The part
 * that keeps the index `face` is the one whose canonical key is the smaller, as the arena keeps the record. Refuses,
 * leaving the net as it was, with the codes of the two operations: E_NOT_TWO_CROSSINGS, E_HOLE_CONTACT (a cut joining two
 * holes), E_DEGENERATE (a cut of two points the insertion would draw into one), E_KEPT, E_OUT_OF_RANGE; never
 * E_WORK_LIMIT, which a transaction counts. `rows` name a key no chain of
 * the arena carries yet: a chain given again under its key follows its own run (§3.6, item 130 (e)), which a net does
 * not hold.
 */
export function cutNet(net: FaceNet, face: number, cut: readonly LatticePoint[], rows: readonly RoleRow[]): KernelResult<NetCut> {
  check(face >= 0 && face < net.faces.length, `the net has no face ${face}`);
  const own = cutRowsOf(net, rows);
  const judged = judge(net, face, cut);
  if (!judged.ok) return refuse(judged.code, judged.detail);
  const { points, from, to, rings } = judged.value;
  const whole = net.faces[face];
  const m: NetMark = {
    vertices: net.x.length, pairs: net.pairLevel.length, faces: net.faces.length, splits: net.splits.length, was: [], grown: [], face, faceWas: whole,
  };
  // The points one after another, as the insertion lands them: each on the net as the cut has made it so far.
  const vertices: number[] = [];
  const halfEdges: number[] = [];
  const k = points.length;
  const first = net.x.length;
  for (let i = 0; i < k; i++) {
    const prev = i === 0 ? -1 : vertices[i - 1];
    const judgedAt: NetLanding | null = i === 0 ? from : i === k - 1 ? to : null;
    const l = landAgain(net, points[i], judgedAt, k, prev, first);
    if (!l.ok) {
      back(net, m);
      return refuse(l.code, l.detail);
    }
    const at = l.value;
    const v = at.kind === 'vertex' ? at.vertex : at.kind === 'split' ? splitPair(net, m, at.pair, at.at) : addVertex(net, at.at);
    vertices.push(v);
    if (i === 0) continue;
    const c = clearOn(net, prev, v);
    if (c !== null) {
      back(net, m);
      return c;
    }
    const h = cutPair(net, m, face, prev, v, own);
    if (h < 0) {
      back(net, m);
      return refuse('E_NOT_TWO_CROSSINGS', 'a cut segment leaves the face where its end landed (§3.6 (2))');
    }
    halfEdges.push(h);
  }
  if (outsideJoin(net, face)) {
    back(net, m);
    return refuse('E_NOT_TWO_CROSSINGS', OUTSIDE_JOIN);
  }
  const left = ringFrom(net, halfEdges[0]);
  if (left.includes(halfEdges[0] ^ 1)) {
    // A slit: the outer ring and the hole are one ring now.
    const outer = ringFrom(net, whole.outer);
    const holes = whole.holes.filter((h) => !outer.includes(h));
    net.faces[face] = { outer: whole.outer, holes, loose: whole.loose, of: whole.of };
    const done: NetCut = { kind: 'join', left: face, right: face, vertices, halfEdges, undo: m };
    net.cuts.push(done);
    return ok(done);
  }
  const right = ringFrom(net, halfEdges[0] ^ 1);
  // The ring both ends lie on is two rings now: two outer ones, or — a hole's — the pocket's outer one and what is left
  // of the hole. Every other hole and every loose vertex goes to the part that holds it.
  const shared = from.rings.find((r) => to.rings.includes(r)) as number;
  const others = rings.slice(1).filter((_, i) => i + 1 !== shared).map((r) => r[0]);
  const held = (ring: readonly number[], v: number): boolean => insideNetRing(net, ring, 2 * net.x[v], 2 * net.y[v]);
  const part = (ring: readonly number[]): NetFace => ({
    outer: ring[0], holes: others.filter((h) => held(ring, net.origin[h])), loose: whole.loose.filter((v) => held(ring, v)), of: whole.of,
  });
  const rest = (pocket: readonly number[], hole: readonly number[]): NetFace => ({
    outer: whole.outer, holes: [...others.filter((h) => !held(pocket, net.origin[h])), hole[0]], loose: whole.loose.filter((v) => !held(pocket, v)), of: whole.of,
  });
  const a = ringArea2(net, left) > 0 ? part(left) : rest(right, left);
  const b = ringArea2(net, right) > 0 ? part(right) : rest(left, right);
  const ka = ringKey(net, ringFrom(net, a.outer));
  const kb = ringKey(net, ringFrom(net, b.outer));
  const keeps = (comparePoints(ka[0], kb[0]) || comparePoints(ka[1], kb[1])) < 0;
  const added = net.faces.length;
  net.faces[face] = keeps ? a : b;
  net.faces.push(keeps ? b : a);
  for (const h of [net.faces[added].outer, ...net.faces[added].holes]) for (const g of ringFrom(net, h)) put(m, net.side, g, added);
  const done: NetCut = { kind: 'split', left: keeps ? face : added, right: keeps ? added : face, vertices, halfEdges, undo: m };
  net.cuts.push(done);
  return ok(done);
}

/** Takes the net's last cut back: every array as it stood before it (asserted to be the last). */
export function undoCut(net: FaceNet, cut: NetCut): void {
  check(net.cuts.length > 0 && net.cuts[net.cuts.length - 1] === cut, 'a net undoes its last cut first');
  back(net, cut.undo);
  net.cuts.pop();
}

// ---- the record of the cuts ------------------------------------------------------------------------------------------------

/**
 * Everything cut since the reading, as the record `proveSubdivision` proves and `loadSubdivision` writes: its sources are
 * the faces read that a cut went through; a face read and not cut stands beyond the outline, as a face never read does,
 * though a cut may have split an edge of it. `vertexRows` are the caller's rows on vertices of the net, each a corner of
 * a source or a vertex a cut made. One row set a cut, in the order of the cuts, so the record's lines are the cuts and a
 * line meets an earlier edge at its ends alone (netLand.ts `judge`), as `loadSubdivision` reads them for the insertion's
 * `shape` rows. A vertex by which a cut split a pair, read or cut before, takes the split flag (§2.2 rule 3). The part that
 * kept a face's index keeps its record. Asserts at least one cut. The net is unchanged and shares nothing with the record
 * but its frozen rows.
 */
export function recordOf(net: FaceNet, vertexRows: readonly { readonly v: number; readonly row: RoleRow }[]): SubdivisionRecord {
  check(net.cuts.length > 0, 'a record is of the cuts made: the net has none');
  const isSource = net.faceRef.map(() => false);
  for (const c of net.cuts) isSource[net.faces[c.left].of] = true;
  const sources: FaceId[] = [];
  const sourceOf = net.faceRef.map((f, i) => (isSource[i] ? sources.push(f) - 1 : -1));
  const sourceAt = (h: number): number => (net.side[h] < 0 ? -1 : sourceOf[net.faces[net.side[h]].of]);

  // The pairs with a source on a side, their vertices: those read first.
  const pairs = net.pairLevel.flatMap((_, e) => (sourceAt(2 * e) >= 0 || sourceAt(2 * e + 1) >= 0 ? [e] : []));
  const used = new Set<number>(pairs.flatMap((e) => [net.origin[2 * e], net.origin[2 * e + 1]]));
  const vertices = net.x.flatMap((_, v) => (used.has(v) ? [v] : []));
  const standing = vertices.filter((v) => v < net.readVertices);
  const vertexAt = new Map<number, number>(vertices.map((v, i) => [v, i]));
  const pairAt = new Map<number, number>(pairs.map((e, i) => [e, i]));
  const V = (v: number): number => {
    const i = vertexAt.get(v);
    check(i !== undefined, `the net's vertex ${v} stands on no edge of a face that was cut`);
    return i;
  };
  const H = (h: number): number => 2 * (pairAt.get(h >> 1) as number) + (h & 1);

  // Which cut drew each pair, −1 for a part of an edge read; the parts of each edge read, along it.
  const line = net.pairLevel.map(() => -1);
  net.cuts.forEach((c, i) => {
    for (const h of c.halfEdges) line[h >> 1] = i;
  });
  const parts = new Map<number, number[]>();
  const root = new Map<number, number>();
  const split = new Set<number>();
  for (const s of net.splits) {
    split.add(s.vertex);
    line[s.added] = line[s.pair];
    if (line[s.pair] >= 0) continue;
    const e = root.get(s.pair) ?? s.pair;
    root.set(s.added, e);
    const list = parts.get(e) ?? [e];
    list.splice(list.indexOf(s.pair) + 1, 0, s.added);
    parts.set(e, list);
  }
  const outline: OutlineEdge[] = [];
  for (const e of pairs) {
    if (e >= net.readPairs) continue;
    const sides = [sourceAt(2 * e), sourceAt(2 * e + 1)] as const;
    const out = sides[0] < 0 ? 2 * e : 2 * e + 1;
    const far = net.side[out] >= 0 ? net.faceRef[net.faces[net.side[out]].of] : net.far[out];
    outline.push({ edge: net.pairRef[e], pieces: (parts.get(e) ?? [e]).map((g) => pairAt.get(g) as number), sides, far: Math.min(...sides) < 0 ? far : -1 });
  }
  const faces: PlannedFace[] = net.faces.flatMap((f, i) => (isSource[f.of] ? [{ source: sourceOf[f.of], keeps: i === f.of, outer: H(f.outer), holes: f.holes.map(H) }] : []));
  return {
    sources,
    standing: standing.map((v) => net.vertexRef[v]),
    x: vertices.map((v) => net.x[v]),
    y: vertices.map((v) => net.y[v]),
    split: vertices.slice(standing.length).map((v) => (split.has(v) ? 1 : 0)),
    vertexRows: vertexRows.map(({ v, row }) => ({ vertex: V(v), row })),
    origin: pairs.flatMap((e) => [V(net.origin[2 * e]), V(net.origin[2 * e + 1])]),
    next: pairs.flatMap((e) => [2 * e, 2 * e + 1].map((h) => (sourceAt(h) < 0 ? -1 : H(net.next[h])))),
    rows: pairs.map((e) => line[e]),
    rowSets: net.cuts.map((c) => net.rows[c.halfEdges[0] >> 1].map(({ role, entity, ordinal }) => ({ role, entity, ordinal }))),
    outline,
    faces,
  };
}
