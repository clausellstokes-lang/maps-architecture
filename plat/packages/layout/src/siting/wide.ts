// Courses searched over twelve directions (§4.3 *Routes*; C-0604; M0-c-01). On the lattice's six a road at an angle between two of
// them is a staircase, and where the land's grain lies between them every mix of the two costs the same, so that the lattice
// shows in long legs along its axes. Here a course may also take a LONG STEP: to the second neighbour between two neighbouring
// directions, about 43 m, across the short edge between the two nodes it passes. It exists only where the four short edges beside it
// are open and take no deck, so neither water nor a reservation can meet it, and none is asked about.
//   THE COURSE IS KEPT AS SHORT STEPS: a long step is written as two, through its MIDDLE NODE, the one of the two it passes whose
// way is cheaper by the lattice's bare weights, chosen once when the lattice is built. So every reader of a route finds lattice
// neighbours, T's road set is whole, and two courses meet at a node or not at all.
//   THE STEPS OF A NODE are numbered 0 … 5 for its neighbours in the lattice's order and 6 + d for the long step between the
// directions d and d + 1. A factor on the short steps holds for a long one when all four beside it are open: the mean of the two
// it is written as. A lattice without long steps is searched over its six.
//   `straighten` lays the middle nodes of the committed courses onto their steps' lines.
// The field T, the pick contour, the deck rule's re-solve and S4's ladder keep the six directions.
import { BinaryHeap, type LatticePoint } from '@plat/kernel';
import { latticeAt, quot, type XY } from './geom.js';
import { edgeCost } from './lattice.js';
import type { GateRoute, Lattice, LongSteps } from './types.js';

/** The factor on the lattice's own cost of the short edge `e` from `u` to `v`; +∞ closed. */
export type StepFactor = (e: number, u: number, v: number) => number;

/** A course: lattice neighbours one after the other, those of them that are the middle nodes of its long steps, and its cost. */
export interface Course {
  readonly nodes: number[];
  readonly middles: number[];
  readonly cost: number;
}

/** The area (cm²) under which `straighten` lets no triangle of the lattice fall (a regular one has 270 m²). */
export const LEAST_TRIANGLE_CM2 = 500_000;

/**
 * The long steps of a lattice: `cost(u, z)` prices the straight segment, `deck(u, v)` says whether the open short edge from u to v takes one.
 * Each step is made once, from the lower of its three upward directions, and holds both ways; of two middle nodes as cheap the one
 * in the lower direction there is taken.
 */
export function longSteps(points: readonly LatticePoint[], adjacency: Int32Array, slot: Int32Array, weights: ArrayLike<number>, cost: (u: number, z: number) => number, deck: (u: number, v: number) => boolean): LongSteps {
  const n = points.length;
  const to = new Int32Array(6 * n).fill(-1);
  const middle = new Int32Array(6 * n).fill(-1);
  const weight = new Float64Array(6 * n).fill(Infinity);
  let minCostPerCm = Infinity;
  /** The cost of the open, dry short edge from `u` in direction `d`, else +∞. */
  const open = (u: number, d: number): number => {
    const e = slot[6 * u + d];
    return e === -1 || !(weights[e] < Infinity) || deck(u, adjacency[6 * u + d]) ? Infinity : weights[e];
  };
  for (let u = 0; u < n; u += 1) {
    for (let d = 0; d < 3; d += 1) {
      const a = adjacency[6 * u + d];
      const b = adjacency[6 * u + d + 1];
      if (a === -1 || b === -1) continue;
      const z = adjacency[6 * a + d + 1];
      if (z === -1) continue;
      const byA = open(u, d) + open(a, d + 1);
      const byB = open(u, d + 1) + open(b, d);
      if (!(byA + byB < Infinity)) continue;
      const w = cost(u, z);
      for (const q of [6 * u + d, 6 * z + d + 3]) {
        to[q] = q === 6 * u + d ? z : u;
        weight[q] = w;
        middle[q] = byA <= byB ? a : b;
      }
      minCostPerCm = Math.min(minCostPerCm, quot(w, distance(points[u], points[z]), 'length', 'cost per cm'));
    }
  }
  return { to, weight, middle, minCostPerCm };
}

/** The straight distance between two points (cm). */
export function distance(a: XY, b: XY): number {
  return Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
}

/** The direction (0 … 5) in which `v` neighbours `u` on the lattice, −1 where it does not. */
export function directionOf(lattice: Lattice, u: number, v: number): number {
  for (let d = 0; d < 6; d += 1) if (lattice.adjacency[6 * u + d] === v) return d;
  return -1;
}

/** The graph edge of a short step of a course. */
export function stepEdge(lattice: Lattice, u: number, v: number): number {
  const d = directionOf(lattice, u, v);
  const e = d === -1 ? -1 : lattice.slot[6 * u + d];
  if (e === -1) throw new RangeError(`course: nodes ${String(u)} and ${String(v)} are not lattice neighbours`);
  return e;
}

/** The lattice's own cost along a course's short steps. */
export function costAlong(lattice: Lattice, nodes: readonly number[]): number {
  let cost = 0;
  for (let k = 1; k < nodes.length; k += 1) cost += lattice.graph.weights[stepEdge(lattice, nodes[k - 1], nodes[k])];
  return cost;
}

/** The least any step, short or long, costs per cm: the factor of a search's straight-line bound. */
export function leastPerCm(lattice: Lattice): number {
  return Math.min(lattice.minCostPerCm, lattice.long?.minCostPerCm ?? Infinity);
}

/** How many steps leave a node: twelve, or six on a lattice without long ones. */
export function stepsOf(lattice: Lattice): number {
  return lattice.long === undefined ? 6 : 12;
}

/** The node step `k` leads to from `u`, −1 for none. */
export function stepEnd(lattice: Lattice, u: number, k: number): number {
  return k < 6 ? lattice.adjacency[6 * u + k] : (lattice.long as LongSteps).to[6 * u + k - 6];
}

/** The cost of step `k` from `u` under `factor`; +∞ where there is none or it is closed. */
export function stepCost(lattice: Lattice, factor: StepFactor, u: number, k: number): number {
  const { slot, adjacency, graph } = lattice;
  if (k < 6) {
    const e = slot[6 * u + k];
    return e === -1 || !(graph.weights[e] < Infinity) ? Infinity : graph.weights[e] * factor(e, u, adjacency[6 * u + k]);
  }
  const long = lattice.long as LongSteps;
  const d = k - 6;
  const z = long.to[6 * u + d];
  if (z === -1) return Infinity;
  const c = d === 5 ? 0 : d + 1;
  const a = adjacency[6 * u + d];
  const b = adjacency[6 * u + c];
  const byA = factor(slot[6 * u + d], u, a) + factor(slot[6 * a + c], a, z);
  const byB = factor(slot[6 * u + c], u, b) + factor(slot[6 * b + d], b, z);
  return byA + byB < Infinity ? long.weight[6 * u + d] * 0.5 * (long.middle[6 * u + d] === a ? byA : byB) : Infinity;
}

const FREE: StepFactor = () => 1;

/** The factor that closes every node marked in `closed`. */
export function shutAt(closed: Uint8Array): StepFactor {
  return (_e, u, v) => (closed[u] === 1 || closed[v] === 1 ? Infinity : 1);
}

/** The course that takes `steps` (from node, step number) to `end`, written as short steps; it may come to a node twice. */
export function written(lattice: Lattice, steps: readonly (readonly [number, number])[], end: number, cost: number): Course {
  const nodes: number[] = [];
  const middles: number[] = [];
  for (const [u, k] of steps) {
    nodes.push(u);
    if (k < 6) continue;
    const m = (lattice.long as LongSteps).middle[6 * u + k - 6];
    nodes.push(m);
    middles.push(m);
  }
  nodes.push(end);
  return { nodes, middles, cost };
}

/**
 * The course with every loop left out: on steep ground a least-cost course can come back over the middle node of one of its own long
 * steps. A route is a simple path.
 */
function withoutLoops(c: Course): Course {
  if (new Set(c.nodes).size === c.nodes.length) return c;
  const nodes: number[] = [];
  const middles = new Set(c.middles);
  for (const v of c.nodes) {
    const p = nodes.indexOf(v);
    if (p === -1) nodes.push(v);
    else {
      nodes.length = p + 1;
      middles.delete(v);
    }
  }
  return { nodes, middles: nodes.filter((v) => middles.has(v)), cost: c.cost };
}

/**
 * The least-cost course from any of `from` to any of `to`, by heap A* with the consistent bound `h`, which is asked once for each
 * label (route.nodes' count) and may throw. Ties go by node index, steps in their own order. A simple path; null: no way.
 */
export function leastCourse(lattice: Lattice, from: readonly number[], to: readonly number[], h: (v: number) => number, factor: StepFactor = FREE): Course | null {
  const n = lattice.points.length;
  const dist = new Float64Array(n).fill(Infinity);
  const prev = new Int32Array(n).fill(-1);
  const by = new Int8Array(n);
  const done = new Uint8Array(n);
  const target = new Uint8Array(n);
  for (const v of to) target[v] = 1;
  const heap = new BinaryHeap();
  for (const s of from) {
    if (dist[s] === 0) continue;
    dist[s] = 0;
    heap.push(s, h(s));
  }
  const count = stepsOf(lattice);
  while (heap.size > 0) {
    const u = heap.pop();
    if (done[u] === 1) continue;
    done[u] = 1;
    if (target[u] === 1) {
      const steps: [number, number][] = [];
      for (let v = u; prev[v] !== -1; v = prev[v]) steps.push([prev[v], by[v]]);
      return withoutLoops(written(lattice, steps.reverse(), u, dist[u]));
    }
    for (let k = 0; k < count; k += 1) {
      const v = stepEnd(lattice, u, k);
      if (v === -1 || done[v] === 1) continue;
      const c = dist[u] + stepCost(lattice, factor, u, k);
      if (!(c < dist[v])) continue;
      dist[v] = c;
      prev[v] = u;
      by[v] = k;
      heap.push(v, c + h(v));
    }
  }
  return null;
}

/**
 * What the way from each node to `to` costs over all steps under `factor`: the exact bound of a search from `from` that pays for its
 * turns too. A node past `BEYOND` times the way from `from` keeps that value; every value is +∞ where `from` has no way. `settled`: the
 * nodes settled; null where they reached `limit`.
 */
export function costToGo(lattice: Lattice, factor: StepFactor, from: number, to: number, limit: number): { cost: Float64Array | null; settled: number } {
  const n = lattice.points.length;
  const cost = new Float64Array(n).fill(Infinity);
  const done = new Uint8Array(n);
  const heap = new BinaryHeap();
  const count = stepsOf(lattice);
  cost[to] = 0;
  heap.push(to, 0);
  let settled = 0;
  let end = Infinity;
  while (heap.size > 0) {
    const v = heap.pop();
    if (done[v] === 1) continue;
    if (cost[v] > end) break;
    done[v] = 1;
    settled += 1;
    if (settled >= limit) return { cost: null, settled };
    if (v === from) end = cost[v] * BEYOND;
    for (let k = 0; k < count; k += 1) {
      const u = stepEnd(lattice, v, k);
      if (u === -1 || done[u] === 1) continue;
      // The step from u to v is the opposite one of the step from v to u.
      const c = cost[v] + stepCost(lattice, factor, u, k < 6 ? opposite(k) : 6 + opposite(k - 6));
      if (!(c < cost[u])) continue;
      cost[u] = c;
      heap.push(u, c);
    }
  }
  for (let u = 0; u < n; u += 1) if (done[u] === 0) cost[u] = end;
  return { cost, settled };
}

/** How far beyond the way of its start `costToGo` settles nodes. */
const BEYOND = 1.15;

export const opposite = (d: number): number => (d < 3 ? d + 3 : d - 3);

/** Is `v` the middle node of the lattice's long step from `u` to `z`? */
function isMiddle(lattice: Lattice, u: number, v: number, z: number): boolean {
  const { long } = lattice;
  if (long === undefined) return false;
  for (let q = 6 * u; q < 6 * u + 6; q += 1) if (long.to[q] === z && long.middle[q] === v) return true;
  return false;
}

/** Those of `middles` that still are middle nodes of long steps along `nodes`: a course cut or joined at one has none there. */
export function trueMiddles(lattice: Lattice, nodes: readonly number[], middles: Iterable<number>): number[] {
  const mid = new Set(middles);
  return nodes.filter((v, i) => mid.has(v) && i > 0 && i + 1 < nodes.length && isMiddle(lattice, nodes[i - 1], v, nodes[i + 1]));
}

/**
 * The points of a course as it will lie: each middle node of a long step on the middle of that step's line, whether or not
 * `straighten` has moved it yet.
 */
export function laidPoints(lattice: Lattice, nodes: readonly number[], middles: readonly number[]): XY[] {
  const { points } = lattice;
  const mid = new Set(middles);
  return nodes.map((v, i) => {
    if (i === 0 || i + 1 === nodes.length || !mid.has(v)) return points[v];
    const a = points[nodes[i - 1]];
    const b = points[nodes[i + 1]];
    return { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 };
  });
}

/**
 * The lattice with the middle nodes of the routes' long steps laid onto the middles of their lines, in the routes' ordinal order, each
 * test read on the points as moved so far. A node stays where another course passes it by other steps or ends at it, where it or
 * a neighbour stands beside the boundary of `selected`, where it has fewer than six neighbours, where a triangle of the lattice
 * would fold or fall under 50 m², and where one of its open edges would then meet water off a deck, or a reservation: the weight
 * would stay open, and a later road would run over it. The weights stay as priced, for the courses were chosen by them; the length of every edge at a
 * moved node is measured anew and the bounds per cm lowered to what the edges then cost. The lattice given is not written; it is
 * given back itself where nothing moves.
 */
export function straighten(lattice: Lattice, routes: readonly Pick<GateRoute, 'ordinal' | 'nodes' | 'middles'>[], selected: Uint8Array): Lattice {
  const { adjacency, interior, slot, graph } = lattice;
  const n = lattice.points.length;
  const edge = new Uint8Array(n);
  for (let u = 0; u < n; u += 1) for (let d = 0; d < 6; d += 1) if (adjacency[6 * u + d] !== -1 && selected[adjacency[6 * u + d]] !== selected[u]) edge[u] = 1;
  const besideEdge = (v: number): boolean => edge[v] === 1 || [0, 1, 2, 3, 4, 5].some((d) => edge[adjacency[6 * v + d]] === 1);
  // Per node, the one pair of neighbours the courses pass it by; null where they pass it by two, or one ends there.
  const pair = new Map<number, string | null>();
  for (const { nodes } of routes) {
    nodes.forEach((v, i) => {
      const by = i === 0 || i + 1 === nodes.length ? null : `${String(Math.min(nodes[i - 1], nodes[i + 1]))} ${String(Math.max(nodes[i - 1], nodes[i + 1]))}`;
      pair.set(v, pair.has(v) && pair.get(v) !== by ? null : by);
    });
  }
  const points = lattice.points.slice();
  const twiceArea = (a: XY, b: XY, c: XY): number => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const moved: number[] = [];
  const seen = new Set<number>();
  for (const { nodes, middles } of [...routes].sort((a, b) => a.ordinal - b.ordinal)) {
    const mid = new Set(trueMiddles(lattice, nodes, middles));
    for (let i = 1; i + 1 < nodes.length; i += 1) {
      const [u, v, z] = [nodes[i - 1], nodes[i], nodes[i + 1]];
      if (!mid.has(v) || seen.has(v) || pair.get(v) === null || interior[v] !== 1 || besideEdge(v)) continue;
      const at = latticeAt((points[u].x + points[z].x) * 0.5, (points[u].y + points[z].y) * 0.5);
      const holds = [0, 1, 2, 3, 4, 5].every((d) => twiceArea(at, points[adjacency[6 * v + d]], points[adjacency[6 * v + (d === 5 ? 0 : d + 1)]]) >= 2 * LEAST_TRIANGLE_CM2);
      if (!holds) continue;
      const crosses = [0, 1, 2, 3, 4, 5].some((d) => graph.weights[slot[6 * v + d]] < Infinity && edgeCost(lattice.costs, at, points[adjacency[6 * v + d]], 0, 0, lattice.spacingCm) === Infinity);
      if (crosses) continue;
      seen.add(v);
      points[v] = at;
      moved.push(v);
    }
  }
  if (moved.length === 0) return lattice;

  const length = lattice.length.slice();
  const xy = graph.xy?.slice();
  let { minCostPerCm } = lattice;
  let longPerCm = lattice.long?.minCostPerCm ?? Infinity;
  for (const v of moved) {
    if (xy !== undefined) [xy[2 * v], xy[2 * v + 1]] = [points[v].x, points[v].y];
    for (let d = 0; d < 6; d += 1) {
      const u = adjacency[6 * v + d];
      const cm = distance(points[v], points[u]);
      for (const e of [slot[6 * v + d], slot[6 * u + opposite(d)]]) {
        length[e] = cm;
        if (graph.weights[e] < Infinity) minCostPerCm = Math.min(minCostPerCm, quot(graph.weights[e], cm, 'length', 'cost per cm'));
      }
      const z = lattice.long?.to[6 * v + d] ?? -1;
      if (z !== -1) longPerCm = Math.min(longPerCm, quot((lattice.long as LongSteps).weight[6 * v + d], distance(points[v], points[z]), 'length', 'cost per cm'));
    }
  }
  return {
    ...lattice,
    points,
    length,
    minCostPerCm,
    graph: xy === undefined ? graph : { ...graph, xy },
    ...(lattice.long === undefined ? {} : { long: { ...lattice.long, minCostPerCm: longPerCm } }),
  };
}
