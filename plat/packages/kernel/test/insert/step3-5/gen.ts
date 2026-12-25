// Random and constructive chains for M0-a-05's B-FUZZ (§13.1's two families): random chains anywhere in the frame, and
// the constructive classes §13.1 names for insertion — chains along existing chains (coincident typed chains, jittered
// within attractCm), collinear overlaps of 1 cm to the whole edge in the same and the opposite direction (lattice points
// exactly on the edge's line by gcd stepping), shallow crossings below minFaceAngle, segments grazing a vertex at 0,
// ±1 cm and 24 – 28 cm, rings (closed chains), self-touching and self-crossing zig-zags, duplicated and sub-minEdge
// points, a vertex beside an edge near its endpoint (the endpoint rule), and sharp V corners over an edge (the chain's own
// wedge). Written from the classes' definitions, never with the code under test. Round S21's kind `own-point`
// (`genOwnPoint`, at the end) is a sequence, not a chain: chains with points of their own on each other's runs, and then
// what takes them away again; genChain's draws are as before it.
import { idOf, isHalfEdgeLive, isVertexLive, roleInfo, rowsOn, VERTEX_SPLIT, type Plat } from '../../../src/arena/index.js';
import type { Level } from '../../../src/types/index.js';
import { intIn } from './support.js';

/** One chain to insert. */
export interface GenChain {
  readonly kind: string;
  readonly level: Level;
  readonly points: [number, number][];
  readonly closed: boolean;
  readonly cls: 'mandatory' | 'optional';
  readonly pinned?: number[];
}

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

/** A random live edge's two ends as points, or null. */
function someEdge(p: Plat, rnd: () => number): [[number, number], [number, number]] | null {
  const pairs: number[] = [];
  for (let e = 0; e < p.slots.pair.top; e++) if (isHalfEdgeLive(p, 2 * e)) pairs.push(e);
  if (pairs.length === 0) return null;
  const e = pairs[intIn(rnd, 0, pairs.length - 1)];
  const O = p.halfEdges.origin;
  const a = O[2 * e];
  const b = O[2 * e + 1];
  return [[p.vertices.x[a], p.vertices.y[a]], [p.vertices.x[b], p.vertices.y[b]]];
}

const clampIn = (v: number, side: number): number => Math.max(30, Math.min(side - 30, Math.round(v)));

/** A chain of one of the classes, inside the frame [0, side]². */
export function genChain(p: Plat, rnd: () => number, side: number, level: Level): GenChain {
  const cls = rnd() < 0.5 ? 'mandatory' : 'optional';
  const r = rnd();
  const any = (): [number, number] => [intIn(rnd, 40, side - 40), intIn(rnd, 40, side - 40)];
  const e = someEdge(p, rnd);
  if (r < 0.3 || e === null) {
    const k = intIn(rnd, 2, 6);
    const pts: [number, number][] = [];
    for (let i = 0; i < k; i++) pts.push(any());
    return { kind: 'random', level, points: pts, closed: k >= 3 && rnd() < 0.25, cls };
  }
  const [[ax, ay], [bx, by]] = e;
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy);
  if (r < 0.42) {
    // A collinear overlap: lattice points exactly on the edge's line (gcd stepping), from 1 cm to the whole edge,
    // either direction, possibly continuing past an end.
    const g = gcd(dx, dy);
    const sx = dx / g;
    const sy = dy / g;
    const s0 = intIn(rnd, -Math.min(g, 40), g + Math.min(g, 40));
    const s1 = intIn(rnd, -Math.min(g, 40), g + Math.min(g, 40));
    const pts: [number, number][] = [[ax + s0 * sx, ay + s0 * sy], [ax + s1 * sx, ay + s1 * sy]];
    if (rnd() < 0.5) pts.reverse();
    if (rnd() < 0.4) pts.push(any());
    return { kind: 'collinear', level, points: pts.map(([x, y]) => [clampIn(x, side), clampIn(y, side)]), closed: false, cls };
  }
  if (r < 0.52) {
    // Along an existing edge, jittered within attractCm (a coincident typed chain).
    const j = (): number => intIn(rnd, -30, 30);
    const pts: [number, number][] = [[ax + j(), ay + j()], [bx + j(), by + j()]];
    if (rnd() < 0.5) pts.push(any());
    return { kind: 'coincident', level, points: pts.map(([x, y]) => [clampIn(x, side), clampIn(y, side)]), closed: false, cls };
  }
  if (r < 0.62) {
    // A shallow crossing: through a point of the edge at 0.5° – 9°.
    const t = rnd();
    const mx = ax + t * dx;
    const my = ay + t * dy;
    const ang = Math.atan2(dy, dx) + ((rnd() < 0.5 ? 1 : -1) * (0.5 + 8.5 * rnd()) * Math.PI) / 180;
    const half = 100 + rnd() * 1500;
    return {
      kind: 'shallow', level,
      points: [[clampIn(mx - half * Math.cos(ang), side), clampIn(my - half * Math.sin(ang), side)], [clampIn(mx + half * Math.cos(ang), side), clampIn(my + half * Math.sin(ang), side)]],
      closed: false, cls,
    };
  }
  if (r < 0.72) {
    // Grazing a vertex (the edge's first end): perpendicular offsets 0, ±1, 24 – 28 cm.
    const offs = [0, 1, -1, 24, 25, 26, 27, 28, -25, -26];
    const off = offs[intIn(rnd, 0, offs.length - 1)];
    const nx = len === 0 ? 0 : -dy / len;
    const ny = len === 0 ? 0 : dx / len;
    const tx = rnd() * 2 - 1;
    const ty = rnd() * 2 - 1;
    const tl = Math.hypot(tx, ty) || 1;
    const ux = tx / tl;
    const uy = ty / tl;
    const half = 80 + rnd() * 900;
    const cx = ax + nx * off;
    const cy = ay + ny * off;
    return { kind: 'graze', level, points: [[clampIn(cx - half * ux, side), clampIn(cy - half * uy, side)], [clampIn(cx + half * ux, side), clampIn(cy + half * uy, side)]], closed: false, cls };
  }
  if (r < 0.8) {
    // A ring, sometimes small, sometimes round an existing vertex.
    const k = intIn(rnd, 3, 6);
    const cx = rnd() < 0.5 ? ax : intIn(rnd, 200, side - 200);
    const cy = rnd() < 0.5 ? ay : intIn(rnd, 200, side - 200);
    const rad = 30 + rnd() * 600;
    const pts: [number, number][] = [];
    for (let i = 0; i < k; i++) {
      const a = (2 * Math.PI * i) / k + rnd() * 0.5;
      pts.push([clampIn(cx + rad * Math.cos(a), side), clampIn(cy + rad * Math.sin(a), side)]);
    }
    return { kind: 'ring', level, points: pts, closed: true, cls };
  }
  if (r < 0.86) {
    // A self-touching or self-crossing zig-zag, with duplicated and sub-minEdge points.
    const pts: [number, number][] = [];
    const k = intIn(rnd, 4, 8);
    const c = any();
    for (let i = 0; i < k; i++) {
      const q: [number, number] = [clampIn(c[0] + intIn(rnd, -400, 400), side), clampIn(c[1] + intIn(rnd, -400, 400), side)];
      pts.push(q);
      if (rnd() < 0.2) pts.push([q[0], q[1]]);
      if (rnd() < 0.2) pts.push([clampIn(q[0] + intIn(rnd, -20, 20), side), clampIn(q[1] + intIn(rnd, -20, 20), side)]);
    }
    if (rnd() < 0.3) pts.push(pts[1]);
    return { kind: 'zigzag', level, points: pts, closed: rnd() < 0.2, cls, pinned: rnd() < 0.3 ? [0, pts.length - 1] : undefined };
  }
  if (r < 0.93) {
    // A vertex beside the edge near its endpoint (step 2's endpoint rule), and a crossing next to it.
    const t = (rnd() * 40) / Math.max(1, len);
    const off = intIn(rnd, -30, 30);
    const nx = len === 0 ? 0 : -dy / len;
    const ny = len === 0 ? 0 : dx / len;
    const q: [number, number] = [clampIn(ax + t * dx + nx * off, side), clampIn(ay + t * dy + ny * off, side)];
    return { kind: 'endpoint', level, points: [q, any()], closed: false, cls };
  }
  // A sharp V over the edge: the chain's own acute corner, its two segments crossing the edge close together.
  const t = 0.2 + 0.6 * rnd();
  const mx = ax + t * dx;
  const my = ay + t * dy;
  const nx = len === 0 ? 0 : -dy / len;
  const ny = len === 0 ? 0 : dx / len;
  const depth = 27 + rnd() * 140;
  const spread = 3 + rnd() * 25;
  const far = 150 + rnd() * 500;
  const ex = len === 0 ? 1 : dx / len;
  const ey = len === 0 ? 0 : dy / len;
  const tip: [number, number] = [clampIn(mx + nx * depth, side), clampIn(my + ny * depth, side)];
  const a1: [number, number] = [clampIn(mx - nx * far - ex * spread, side), clampIn(my - ny * far - ey * spread, side)];
  const a2: [number, number] = [clampIn(mx - nx * far + ex * spread, side), clampIn(my - ny * far + ey * spread, side)];
  return { kind: 'vee', level, points: [a1, tip, a2], closed: false, cls };
}

// ---- the kind `own-point` (round S21, LINE 4) ------------------------------------------------------------------------------

/** One step of an `own-point` sequence; `what` names the class it was drawn from. */
export type OwnStep =
  | { readonly op: 'insert'; readonly what: string; readonly entity: string; readonly role: string; readonly level: Level; readonly points: [number, number][] }
  | { readonly op: 'remove'; readonly what: string; readonly entity: string }
  | { readonly op: 'stretch'; readonly what: string; readonly entity: string; readonly from: [number, number]; readonly to: [number, number] }
  | { readonly op: 'rekey'; readonly what: string; readonly entity: string; readonly to: string }
  | { readonly op: 'warp'; readonly what: string; readonly at: [number, number]; readonly reach: number; readonly by: [number, number] }
  | { readonly op: 'clearFiner'; readonly what: string };

/** What the sequence has put in so far: its live chains in order of insertion, each at the one level its key has. */
export interface OwnChain {
  entity: string;
  readonly roles: Set<string>;
  readonly level: Level;
}

/** A sequence's state: `next` numbers its entities, `then` holds a step drawn with the one before it. */
export interface OwnSequence {
  readonly chains: OwnChain[];
  readonly then: OwnStep[];
  next: number;
}

/** The live vertices that satisfy `want`, as points. */
function verticesWhere(p: Plat, want: (v: number) => boolean): [number, number][] {
  const out: [number, number][] = [];
  for (let v = 0; v < p.slots.vertex.top; v++) if (isVertexLive(p, v) && want(v)) out.push([p.vertices.x[v], p.vertices.y[v]]);
  return out;
}

/** The live edges with a row of the entity (any entity but the frame's when null), as point pairs. */
function edgesOf(p: Plat, entity: string | null): [[number, number], [number, number]][] {
  const O = p.halfEdges.origin;
  const at = (v: number): [number, number] => [p.vertices.x[v], p.vertices.y[v]];
  const out: [[number, number], [number, number]][] = [];
  for (let e = 0; e < p.slots.pair.top; e++) {
    if (!isHalfEdgeLive(p, 2 * e)) continue;
    const on = rowsOn(p, 'edge', 2 * e).map((r) => idOf(p, p.roles.entity[r]));
    if (entity === null ? on.some((x) => x.startsWith('own:')) : on.includes(entity)) out.push([at(O[2 * e]), at(O[2 * e + 1])]);
  }
  return out;
}

/**
 * The next step of an `own-point` sequence inside [30, side − 30]². First a base chain; second a chain with one to four
 * points of its own on it — along it, across it, touching it at one point, or bent onto its vertices from 1 to 26 cm away;
 * then, in random order: a third chain that ends at such a point (removed again at once half of the time), one that crosses
 * there, a rider up to it on one side, another chain with own points, a chain gone — the base chain most often —, a stretch
 * taken out through or up to a point, a rekey, a warp step round a point, `clearFiner`. One entity in five is inserted a second
 * time, at the level it already has, under its own role or a second one.
 */
export function genOwnPoint(p: Plat, rnd: () => number, side: number, seq: OwnSequence): OwnStep {
  const held = seq.then.shift();
  if (held !== undefined) return held;
  const pick = <T>(xs: readonly T[]): T => xs[intIn(rnd, 0, xs.length - 1)];
  const inside = ([x, y]: readonly [number, number]): [number, number] => [clampIn(x, side), clampIn(y, side)];
  const any = (): [number, number] => [intIn(rnd, 100, side - 100), intIn(rnd, 100, side - 100)];
  /** A point of the segment, rounded: on the edge's line by less than a lattice step. */
  const on = ([a, b]: readonly [readonly [number, number], readonly [number, number]], t: number): [number, number] => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
  /** A point at `cm` from q in a random direction. */
  const off = (q: readonly [number, number], cm: number): [number, number] => {
    const w = rnd() * 2 * Math.PI;
    return [q[0] + cm * Math.cos(w), q[1] + cm * Math.sin(w)];
  };
  const level = (): Level => pick([1, 2, 2, 2, 3]) as Level;
  const insert = (what: string, points: readonly (readonly [number, number])[], lv = level()): OwnStep => {
    // One entity in five a second time, at the level it already has: a key at two levels is no case of the kernel.
    const old = seq.chains.length > 0 && rnd() < 0.2 ? pick(seq.chains) : undefined;
    const drawn = points.map(inside);
    if (old !== undefined) {
      const role = rnd() < 0.7 ? [...old.roles][0] : 'kerb';
      return { op: 'insert', what: `${what}, again`, entity: old.entity, role, level: old.level, points: drawn };
    }
    return { op: 'insert', what, entity: `own:${seq.next++}`, role: 'invisible', level: lv, points: drawn };
  };

  if (seq.chains.length === 0) {
    const pts = [any(), any()];
    if (rnd() < 0.3) pts.push(any());
    return insert('base', pts, pick([1, 2]) as Level);
  }
  const base = seq.chains[0];
  const baseEdges = edgesOf(p, base.entity);
  /** A chain with own points on (or a bend at) an existing run. */
  const withOwnPoints = (): OwnStep => {
    const edges = baseEdges.length > 0 && rnd() < 0.7 ? baseEdges : edgesOf(p, null);
    if (edges.length === 0) return insert('base', [any(), any()]);
    const e = pick(edges);
    const r = rnd();
    if (r < 0.45) {
      // Along the edge, off it at random at either end.
      const ts = Array.from({ length: intIn(rnd, 1, 4) }, () => 0.05 + 0.9 * rnd()).sort((a, b) => a - b);
      const mid = ts.map((t) => on(e, t));
      return insert('along', [rnd() < 0.5 ? e[0] : any(), ...mid, rnd() < 0.5 ? e[1] : any()]);
    }
    if (r < 0.75) return insert('across', [any(), on(e, 0.05 + 0.9 * rnd()), any()]);
    // Bent: a segment that passes a split vertex 1 – 26 cm away, both ways far enough to be led through it.
    const vs = verticesWhere(p, (v) => (p.vertices.flags[v] & VERTEX_SPLIT) !== 0);
    const q = vs.length > 0 ? pick(vs) : on(e, 0.5);
    const w = rnd() * Math.PI;
    const d = intIn(rnd, 1, 26) * (rnd() < 0.5 ? 1 : -1);
    const m: [number, number] = [q[0] - d * Math.sin(w), q[1] + d * Math.cos(w)];
    const arm = (s: number): [number, number] => [m[0] + s * Math.cos(w), m[1] + s * Math.sin(w)];
    return insert('bent', [arm(-intIn(rnd, 80, 900)), arm(intIn(rnd, 80, 900))]);
  };
  if (seq.chains.length === 1 && seq.next === 1) return withOwnPoints();

  const marked = verticesWhere(p, (v) => rowsOn(p, 'vertex', v).some((r) => roleInfo(p.roles.kind[r]).name === 'shape'));
  const split = verticesWhere(p, (v) => (p.vertices.flags[v] & VERTEX_SPLIT) !== 0);
  const at = marked.length > 0 && rnd() < 0.8 ? pick(marked) : split.length > 0 ? pick(split) : any();
  const r = rnd();
  if (r < 0.14) {
    const s = insert('ends at a point', [off(at, intIn(rnd, 60, 900)), at]);
    if (s.op === 'insert' && !s.what.endsWith('again') && rnd() < 0.5) seq.then.push({ op: 'remove', what: 'the end chain gone', entity: s.entity });
    return s;
  }
  if (r < 0.24) {
    const w = rnd() * Math.PI;
    const arm = (s: number): [number, number] => [at[0] + s * Math.cos(w), at[1] + s * Math.sin(w)];
    return insert('crosses at a point', rnd() < 0.5 ? [arm(-600), arm(600)] : [arm(-600), at, arm(600)]);
  }
  if (r < 0.34) {
    // A rider: along one of the edges at the point, up to it, and away.
    const beside = edgesOf(p, null).filter(([a, b]) => (a[0] === at[0] && a[1] === at[1]) || (b[0] === at[0] && b[1] === at[1]));
    if (beside.length === 0) return withOwnPoints();
    const [a, b] = pick(beside);
    const far = a[0] === at[0] && a[1] === at[1] ? b : a;
    return insert('rider', rnd() < 0.5 ? [far, at] : [far, at, off(at, intIn(rnd, 60, 700))]);
  }
  if (r < 0.48) return withOwnPoints();
  if (r < 0.7) {
    const c = rnd() < 0.5 ? base : pick(seq.chains);
    return { op: 'remove', what: c === base ? 'the base gone' : 'a chain gone', entity: c.entity };
  }
  if (r < 0.82) {
    // Through a point or up to one: two vertices of a chain's run.
    const c = pick(seq.chains);
    const ends = edgesOf(p, c.entity).flat();
    if (ends.length === 0) return withOwnPoints();
    const mine = ends.filter((q) => marked.some((m) => m[0] === q[0] && m[1] === q[1]));
    const from = mine.length > 0 && rnd() < 0.5 ? pick(mine) : pick(ends);
    return { op: 'stretch', what: mine.includes(from) ? 'a stretch up to a point' : 'a stretch', entity: c.entity, from, to: pick(ends) };
  }
  if (r < 0.9) return { op: 'rekey', what: 'rekey', entity: pick(seq.chains).entity, to: `own:${seq.next++}` };
  if (r < 0.96) return { op: 'warp', what: 'warp', at, reach: intIn(rnd, 60, 600), by: [intIn(rnd, -40, 40), intIn(rnd, -40, 40)] };
  return { op: 'clearFiner', what: 'clearFiner' };
}
