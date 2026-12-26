// The oracles of the `shape` row (§2.2 rule 3, item 997; M0-a-05's hardening round S21, C-0711): a chain's own point that
// stands on another chain's run is a split vertex, and carries the row `(shape, entity)`, which keeps it when the other
// chain goes. Written from the rule's text, with an arithmetic of its own and none of the code under test:
//
//   THE MISSING ROW — a landed point of a chain, or a bend of its path, that is due a row and has none. A vertex's state
//     does not tell whether it is due one (a chain given again, or one that met its other chain only later, is due nothing),
//     so the oracle keeps a LEDGER an arena: at each insertion it reads the edges before and after and notes the points
//     that are due a row (point, entity, level); whenever it is asked, it first takes off the points whose row the rules of
//     a removal have ended — M1 the entity on fewer than two of the vertex's edges, M2 the flag gone, M3 the entity alone
//     there, each in the row's level view — and only then asks for the row. A point of the ledger that is no vertex any
//     more, its chain still running there, is reported too.
//   A ROW TOO MANY — a row that is not in the ledger. Asked only while the ledger is EXACT: no entity inserted over its own
//     older run, no rekey, no warp, no `clearFiner` so far. A rekey renames (`renamed`, which says where it ends a row);
//     after a warp step or a `clearFiner` the ledger starts anew from the rows that stand (`restarted`).
//   THE IDLE ROW — a row that guards nothing: on a vertex without the flag, or whose entity is on fewer than two of its
//     edges, or alone at a vertex of two. Read from the arena alone.
//
// `ins` and `dissolvableProblems` here are support.ts's with the ledger and the three oracles in them, so that every
// test of this folder that asks for dissolvable vertices asks for the rows as well. A test that calls `insertChain` through a
// transaction of its own notes the insertion itself (`watchInsertion`).
//
// WHAT THE LEDGER LEAVES OUT (never a false report): where an entity is inserted over its own older run, the path between
// two landed points may run over older edges that this insertion did not change, and from outside nobody can tell which:
// a bend is noted only on a stretch of the path that is new from one certain end to the other.
import { idOf, isHalfEdgeLive, isVertexLive, outgoing, roleIdOf, roleInfo, rowsOn, VERTEX_SPLIT, type HalfEdgeId, type Plat, type VertexId } from '../../../src/arena/index.js';
import type { InsertTx } from '../../../src/insert/classes.js';
import type { ChainInsert, InsertChainOpts } from '../../../src/insert/insertChain.js';
import type { KernelResult } from '../../../src/num/index.js';
import type { Level } from '../../../src/types/index.js';
import * as support from './support.js';

type XY = readonly [number, number];
interface Row {
  readonly role: string;
  readonly entity: string;
  readonly ordinal?: number;
}

/** A point that is due a row. */
interface Due {
  readonly x: number;
  readonly y: number;
  readonly entity: string;
  readonly level: number;
}

interface Ledger {
  due: Map<string, Due>;
  exact: boolean;
}

const LEDGERS = new WeakMap<Plat, Ledger>();
const keyOf = (d: Due): string => `${d.entity}@${d.x},${d.y}`;
const textOf = (d: Due): string => `${d.entity} at (${d.x}, ${d.y}) L${d.level}`;

/** Every `shape` row of the arena, with its vertex. */
function standing(p: Plat): (Due & { readonly v: VertexId })[] {
  const out: (Due & { readonly v: VertexId })[] = [];
  const R = p.roles;
  for (let v = 0; v < p.slots.vertex.top; v++) {
    if (!isVertexLive(p, v)) continue;
    for (const r of rowsOn(p, 'vertex', v)) {
      if (roleInfo(R.kind[r]).name === 'shape') out.push({ v, x: p.vertices.x[v], y: p.vertices.y[v], entity: idOf(p, R.entity[r]), level: R.level[r] });
    }
  }
  return out;
}

/** The `shape` rows of the arena as texts, sorted: what the pins compare. */
export function shapeRows(p: Plat): string[] {
  return standing(p).map((d) => `${d.entity}@${d.x},${d.y}/L${d.level}`).sort();
}

function ledgerOf(p: Plat): Ledger {
  let l = LEDGERS.get(p);
  if (l === undefined) {
    l = { due: new Map(standing(p).map((d) => [keyOf(d), d])), exact: true };
    LEDGERS.set(p, l);
  }
  return l;
}

/** v's edges of level m or coarser, each with the entities of its rows of level m or coarser. */
function roundOf(p: Plat, v: VertexId, m: number): { readonly h: HalfEdgeId; readonly entities: Set<string> }[] {
  const R = p.roles;
  return outgoing(p, v)
    .filter((h) => p.halfEdges.level[h >> 1] <= m)
    .map((h) => ({ h, entities: new Set(rowsOn(p, 'edge', h).filter((r) => R.level[r] <= m).map((r) => idOf(p, R.entity[r]))) }));
}

/** Why a row of `entity` and level m on v would guard nothing, or null (§2.2 rule 3; M2, M1, M3). */
function ended(p: Plat, v: VertexId, entity: string, m: number): string | null {
  if ((p.vertices.flags[v] & VERTEX_SPLIT) === 0) return 'the vertex carries no split flag';
  const round = roundOf(p, v, m);
  const own = round.filter((x) => x.entities.has(entity)).length;
  if (own < 2) return `its entity is on ${own} of the vertex's edges`;
  if (round.length === 2 && round.every((x) => x.entities.size === 1)) return 'its entity is alone at the vertex';
  return null;
}

/** The squared distance of q from the segment a – b, as a double (coordinates below 2²⁴: well inside 1 cm² where it is asked). */
function dist2(q: XY, a: XY, b: XY): number {
  const d = support.segDist(q[0], q[1], a[0], a[1], b[0], b[1]);
  return d * d;
}

/**
 * Is q farther from the segment a – b than r is (> 0), nearer (< 0) or as far (0)? Exact: both squared distances as fractions
 * of whole numbers. `null` for r stands for a distance of 0.71 cm.
 */
function fartherThan(q: XY, r: XY | null, a: XY, b: XY): number {
  const frac = (w: XY): readonly [bigint, bigint] => {
    const [ux, uy, vx, vy] = [b[0] - a[0], b[1] - a[1], w[0] - a[0], w[1] - a[1]].map(BigInt);
    const len = ux * ux + uy * uy;
    const dot = ux * vx + uy * vy;
    if (len === 0n || dot <= 0n) return [vx * vx + vy * vy, 1n];
    if (dot >= len) return [(vx - ux) ** 2n + (vy - uy) ** 2n, 1n];
    return [(vx * vx + vy * vy) * len - dot * dot, len]; // |w|² − (w · u)² / |u|²
  };
  const [n1, d1] = frac(q);
  const [n2, d2] = r === null ? [5041n, 10_000n] : frac(r);
  const s = n1 * d2 - n2 * d1;
  return s > 0n ? 1 : s < 0n ? -1 : 0;
}

/** The bends of a path between two own points, as indices into it: the farthest point off its chord beyond 0.71 cm, then each half. */
function bendsOf(path: readonly XY[], lo = 0, hi = path.length - 1): number[] {
  let best = -1;
  for (let k = lo + 1; k < hi; k++) {
    if (best < 0) {
      best = k;
      continue;
    }
    const c = fartherThan(path[k], path[best], path[lo], path[hi]);
    const lower = path[k][1] < path[best][1] || (path[k][1] === path[best][1] && path[k][0] < path[best][0]);
    if (c > 0 || (c === 0 && lower)) best = k;
  }
  if (best < 0 || fartherThan(path[best], null, path[lo], path[hi]) <= 0) return [];
  return [...bendsOf(path, lo, best), best, ...bendsOf(path, best, hi)];
}

/**
 * Notes one insertion: called before it with the chain's level and rows, it reads the arena and gives the function to call
 * once the insertion stands (never after a refusal) with the vertices its points became, before any later commit.
 */
export function watchInsertion(p: Plat, level: Level, rows: readonly Row[]): (placed: readonly VertexId[]) => void {
  const ledger = ledgerOf(p);
  const R = p.roles;
  const at = (v: VertexId): XY => [p.vertices.x[v], p.vertices.y[v]];
  const keys = rows.map((r) => `${r.role}/${r.entity}/${r.ordinal ?? 0}`);
  const keysOn = (h: HalfEdgeId): Set<string> => new Set(rowsOn(p, 'edge', h).map((r) => `${roleInfo(R.kind[r]).name}/${idOf(p, R.entity[r])}/${R.ordinal[r]}`));
  // The older run: the edges that carry one of the chain's rows already.
  const older: { readonly a: XY; readonly b: XY; readonly keys: Set<string> }[] = [];
  const entities = new Set(rows.map((r) => r.entity));
  let again = false;
  for (let e = 0; e < p.slots.pair.top; e++) {
    if (!isHalfEdgeLive(p, 2 * e)) continue;
    const on = keysOn(2 * e);
    if (keys.some((k) => on.has(k))) older.push({ a: at(p.halfEdges.origin[2 * e]), b: at(p.halfEdges.origin[2 * e + 1]), keys: on });
    again ||= [...entities].some((x) => rowsOn(p, 'edge', 2 * e).some((r) => idOf(p, R.entity[r]) === x));
  }
  return (placed) => {
    if (again) ledger.exact = false;
    const O = p.halfEdges.origin;
    const L = p.vertices.level;
    /** Did this insertion lay the edge or give it a row of the entity? Half of an older edge is that edge: its ends stand within 4 cm of it. */
    const gained = (h: HalfEdgeId, entity: string): boolean => {
      const [a, b] = [at(O[h]), at(O[h ^ 1])];
      const was = older.find((o) => dist2(a, o.a, o.b) <= 16 && dist2(b, o.a, o.b) <= 16);
      const on = keysOn(h);
      return rows.some((r, i) => r.entity === entity && on.has(keys[i]) && was?.keys.has(keys[i]) !== true);
    };
    // The chain's edges: those of the batch's level or coarser with all of its rows; the new ones among them.
    const chain = new Map<VertexId, HalfEdgeId[]>();
    const fresh = new Map<VertexId, HalfEdgeId[]>();
    for (let e = 0; e < p.slots.pair.top; e++) {
      if (!isHalfEdgeLive(p, 2 * e) || p.halfEdges.level[e] > level) continue;
      const on = keysOn(2 * e);
      if (!keys.every((k) => on.has(k))) continue;
      const isNew = older.length === 0 || [...entities].some((x) => gained(2 * e, x));
      for (const h of [2 * e, 2 * e + 1]) {
        chain.set(O[h], [...(chain.get(O[h]) ?? []), h]);
        if (isNew) fresh.set(O[h], [...(fresh.get(O[h]) ?? []), h]);
      }
    }
    // The own points: the landed ones, and the bends of every new stretch of the path between two ends that are certain —
    // a landed point, or a vertex the new edges alone make the path pass more than once.
    const landed = new Set(placed);
    const own = new Set(placed);
    const end = (v: VertexId): boolean => landed.has(v) || (fresh.get(v) ?? []).length > 2;
    for (const [v0, hs] of fresh) {
      if (!end(v0)) continue;
      for (const h0 of hs) {
        const path = [v0];
        let h = h0;
        let v = O[h ^ 1];
        while (!end(v) && chain.get(v)?.length === 2 && fresh.get(v)?.length === 2) {
          if (L[v] <= level) path.push(v);
          h = (fresh.get(v) as HalfEdgeId[]).find((g) => g !== (h ^ 1)) as HalfEdgeId;
          v = O[h ^ 1];
        }
        if (!end(v)) continue;
        path.push(v);
        for (const k of bendsOf(path.map(at))) own.add(path[k]);
      }
    }
    for (const v of own) {
      if (L[v] > level || (p.vertices.flags[v] & VERTEX_SPLIT) === 0) continue;
      const round = roundOf(p, v, level);
      for (const entity of new Set(rows.filter((r) => !roleInfo(roleIdOf(r.role)).indexed).map((r) => r.entity))) {
        const mine = round.filter((x) => x.entities.has(entity));
        if (mine.length !== 2 || !mine.some((x) => gained(x.h, entity))) continue;
        if (!round.some((x) => [...x.entities].some((o) => o !== entity))) continue;
        const [x, y] = at(v);
        const key = keyOf({ x, y, entity, level });
        if (!ledger.due.has(key)) ledger.due.set(key, { x, y, entity, level });
      }
    }
  };
}

/** Is one of the point's entity's roles on two of its vertex's edges, in the point's level view? True where the point is no vertex: `missingRows` judges that. */
function passesInOneRole(p: Plat, d: Due): boolean {
  const R = p.roles;
  for (let v = 0; v < p.slots.vertex.top; v++) {
    if (!isVertexLive(p, v) || p.vertices.x[v] !== d.x || p.vertices.y[v] !== d.y) continue;
    const roles = outgoing(p, v)
      .filter((h) => p.halfEdges.level[h >> 1] <= d.level)
      .flatMap((h) => [...new Set(rowsOn(p, 'edge', h).filter((r) => R.level[r] <= d.level && idOf(p, R.entity[r]) === d.entity).map((r) => R.kind[r]))]);
    return new Set(roles).size < roles.length;
  }
  return true;
}

/**
 * A rekey of the entity `from` to `to`, once it stands: the points due a row are the new entity's. A rekey moves one role at a
 * time; where the entity's roles only meet at the vertex, none of them on two of its edges, each step leaves either entity
 * on one edge, and M1 ends the row on the way. Such a point is taken off the ledger unless its row stands. The vertex is safe
 * without it: its edges carry different roles, and rule 3 dissolves no such vertex.
 */
export function renamed(p: Plat, from: string, to: string): void {
  const ledger = ledgerOf(p);
  ledger.exact = false;
  const rows = new Set(standing(p).map(keyOf));
  const due = [...ledger.due.values()].flatMap((d) => {
    if (d.entity !== from) return [d];
    const next = { ...d, entity: to };
    return rows.has(keyOf(next)) || passesInOneRole(p, next) ? [next] : [];
  });
  ledger.due = new Map(due.map((d) => [keyOf(d), d]));
}

/** A warp step or a `clearFiner`: the ledger starts anew from the rows that stand. */
export function restarted(p: Plat): void {
  LEDGERS.set(p, { due: new Map(standing(p).map((d) => [keyOf(d), d])), exact: false });
}

/** The rows that guard nothing, read from the arena alone. */
export function idleRows(p: Plat): string[] {
  return standing(p).flatMap((d) => {
    const why = ended(p, d.v, d.entity, d.level);
    return why === null ? [] : [`an idle shape row: ${textOf(d)}: ${why}`];
  });
}

/** The points of the ledger without their row, by name; the points whose row a removal has ended are taken off first. */
export function missingRows(p: Plat): string[] {
  const ledger = ledgerOf(p);
  const out: string[] = [];
  if (ledger.due.size === 0) return out;
  const vertices = new Map<string, VertexId>();
  for (let v = 0; v < p.slots.vertex.top; v++) if (isVertexLive(p, v)) vertices.set(`${p.vertices.x[v]},${p.vertices.y[v]}`, v);
  const rows = new Set(standing(p).map(keyOf));
  for (const [key, d] of [...ledger.due]) {
    const v = vertices.get(`${d.x},${d.y}`);
    if (v === undefined) {
      ledger.due.delete(key);
      if (passes(p, d)) out.push(`an own point is gone: ${textOf(d)}, and its entity still runs there`);
      continue;
    }
    if (ended(p, v, d.entity, d.level) !== null) ledger.due.delete(key);
    else if (!rows.has(key)) out.push(`a missing shape row: ${textOf(d)}`);
  }
  return out;
}

/** Does an edge of the point's entity pass within 1.42 cm of the point (twice the hot pixel) in its level view? */
function passes(p: Plat, d: Due): boolean {
  const O = p.halfEdges.origin;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  for (let e = 0; e < p.slots.pair.top; e++) {
    if (!isHalfEdgeLive(p, 2 * e) || p.halfEdges.level[e] > d.level) continue;
    if (!rowsOn(p, 'edge', 2 * e).some((r) => idOf(p, p.roles.entity[r]) === d.entity)) continue;
    const [a, b] = [O[2 * e], O[2 * e + 1]];
    if (dist2([d.x, d.y], [X[a], Y[a]], [X[b], Y[b]]) <= 1.42 * 1.42) return true;
  }
  return false;
}

/** The rows that no insertion was due, while the ledger is exact. Asked after `missingRows`, which settles the ledger. */
export function extraRows(p: Plat): string[] {
  const ledger = ledgerOf(p);
  if (!ledger.exact) return [];
  return standing(p).filter((d) => !ledger.due.has(keyOf(d))).map((d) => `one shape row too many: ${textOf(d)}`);
}

/** The three oracles together. */
export function shapeProblems(p: Plat): string[] {
  return [...idleRows(p), ...missingRows(p), ...extraRows(p)];
}

/** support.ts's `ins`, noted in the ledger. */
export function ins(t: InsertTx, pts: readonly XY[], roles: { role: string; entity: string; ordinal?: number }[], cls: 'mandatory' | 'optional' = 'mandatory', opts: InsertChainOpts = {}): KernelResult<ChainInsert> {
  const note = watchInsertion(t.plat, t.level, roles);
  const r = support.ins(t, pts, roles, cls, opts);
  if (r.ok) note(r.value.placed);
  return r;
}

/** support.ts's `dissolvableProblems` and, beside it, the three oracles of the `shape` row. */
export function dissolvableProblems(p: Plat): string[] {
  return [...support.dissolvableProblems(p), ...shapeProblems(p)];
}
