// The course of a gate route laid again where it doubles back on itself (§4.2 S3 (7); C-0603; M0-c-01). An edge costs length ×
// (1 + 100 · slope²), so a slope is climbed cheapest at a grade of 10 %; on steeper ground every zigzag at that grade costs the
// same, however short its legs, and a least-cost path takes legs one or two lattice steps long. With a price on every turn-back it
// takes the fewest: long legs, and a hairpin where the ground asks for one. Only a course that needs it is laid again, so flat
// ground keeps (5)'s courses, and the field T, the boundary and the gates stay those of the routes as (5) to (7) solved them
// (`S3Slice.solvedRoutes`).
//   THE MEASURE (`bendsOf`): a course's NEAR length, the length of it within `nearCm` (`primary`'s separation, ways.json) of a
// point of the same course more than `NEAR_ARC_CM` away along it, and its TURN-BACKS, the points where it turns by more than
// about 100 degrees.
//   THE SEARCH (`turnCourse`): least cost over (node, direction of arrival), 60 degrees free, 120 at a price, 180 never.
//   THE CHOICE (`calmCourse`): the price is `TURN_PRICE_CM` of the course's own mean cost, then twice and four times that while
// legs stay near; the best of all, the course as given among them. What still stands nearer is counted (`S3Report.nearCm`).
//   THE STREETS (`layCourses`): every gate route in the gates' order, in two parts, each on its own side of the boundary; the
// gate's lattice edge stays, and its direction counts in the turn at both its ends.
import { BinaryHeap, type LatticePoint } from '@plat/kernel';
import { quot } from './geom.js';
import { meetsWater } from './lattice.js';
import type { Gate, GatePick, GateRoute, Lattice } from './types.js';

/** Two points of a course count as near one another only when they lie farther apart than this along it (cm). */
export const NEAR_ARC_CM = 10_000;
/** The first price of a turn-back: this length (cm) at the course's own mean cost. A price in flat metres is nothing on a slope. */
export const TURN_PRICE_CM = 15_000;
/** The prices tried, in turn, as multiples of the first. */
const PRICES = [1, 2, 4] as const;
/** A turn-back: the cosine of its turn is below this (about 100 degrees). */
const TURN_BACK_COS = -0.17;
/** What an edge costs that an earlier street already took: streets join and do not run side by side. */
const STANDING_SHARE = 0.7;
/** What an edge into a node costs by the node's lattice steps from the boundary: 1, 2 and 3 of them; farther off (0) nothing more. */
const BESIDE = [1, 4, 2.5, 2] as const;

/** A course's weights: the cost of the lattice's graph edge `e` from `u` to `v`, never below 0.7 times the lattice's own; +∞ closed. */
export type CourseWeight = (e: number, u: number, v: number) => number;

/** The near length (cm) and the turn-backs of a course. */
export interface Bends {
  readonly nearCm: number;
  readonly turnBacks: number;
}

/** The direction (0 … 5) in which `v` neighbours `u` on the lattice, −1 where it does not. */
function directionOf(lattice: Lattice, u: number, v: number): number {
  for (let d = 0; d < 6; d += 1) if (lattice.adjacency[6 * u + d] === v) return d;
  return -1;
}

/** The graph edge of a step of a course. */
function stepEdge(lattice: Lattice, u: number, v: number): number {
  const d = directionOf(lattice, u, v);
  const e = d === -1 ? -1 : lattice.slot[6 * u + d];
  if (e === -1) throw new RangeError(`course: nodes ${String(u)} and ${String(v)} are not lattice neighbours`);
  return e;
}

/** The measure of the course through `points`: each step counts as near when the point it ends at is. */
export function bendsOf(points: readonly LatticePoint[], nearCm: number): Bends {
  const n = points.length;
  const along = [0];
  for (let i = 1; i < n; i += 1) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    along.push(along[i - 1] + Math.sqrt(dx * dx + dy * dy));
  }
  let near = 0;
  for (let i = 1; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      if (Math.abs(along[i] - along[j]) <= NEAR_ARC_CM) continue;
      const dx = points[i].x - points[j].x;
      const dy = points[i].y - points[j].y;
      if (dx * dx + dy * dy < nearCm * nearCm) {
        near += along[i] - along[i - 1];
        break;
      }
    }
  }
  let turnBacks = 0;
  for (let i = 1; i + 1 < n; i += 1) {
    const ux = points[i].x - points[i - 1].x;
    const uy = points[i].y - points[i - 1].y;
    const vx = points[i + 1].x - points[i].x;
    const vy = points[i + 1].y - points[i].y;
    if (ux * vx + uy * vy < TURN_BACK_COS * Math.sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy))) turnBacks += 1;
  }
  return { nearCm: near, turnBacks };
}

/** What a search over (node, direction) states joins: its two ends, and the directions it arrives and leaves with (−1: free). */
export interface TurnSearch {
  readonly weight: CourseWeight;
  readonly from: number;
  readonly fromDir: number;
  readonly to: number;
  readonly toDir: number;
  /** The price of a turn of 120 degrees, in the weights' unit. */
  readonly price: number;
  /** The states the search may settle (route.nodes). */
  readonly limit: number;
}

/**
 * The least-cost course over (node, direction of arrival) states, by heap A* with the straight distance at the lattice's
 * `minCostPerCm`, scaled with the least a weight may give, as its bound. `nodes` is null where there is no course (`cut` false)
 * or the search reached its limit (`cut` true); a course so found may visit a node twice. `settled`: the states settled.
 */
export function turnCourse(lattice: Lattice, s: TurnSearch): { nodes: number[] | null; settled: number; cut: boolean } {
  if (s.from === s.to) return { nodes: [s.from], settled: 0, cut: false };
  const n = lattice.points.length;
  const dist = new Float64Array(6 * n).fill(Infinity);
  const prev = new Int32Array(6 * n).fill(-1);
  const done = new Uint8Array(6 * n);
  const heap = new BinaryHeap();
  const goal = lattice.points[s.to];
  const perCm = STANDING_SHARE * lattice.minCostPerCm;
  const bound = (v: number): number => {
    const p = lattice.points[v];
    return perCm * Math.sqrt((p.x - goal.x) * (p.x - goal.x) + (p.y - goal.y) * (p.y - goal.y));
  };
  const turnPrice = (a: number, b: number): number => {
    if (a === -1 || b === -1) return 0;
    const t = Math.abs(a - b);
    const sixths = t > 3 ? 6 - t : t;
    return sixths <= 1 ? 0 : sixths === 2 ? s.price : Infinity;
  };
  const relax = (u: number, dir: number, base: number, from: number): void => {
    for (let d = 0; d < 6; d += 1) {
      const e = lattice.slot[6 * u + d];
      if (e === -1) continue;
      const v = lattice.adjacency[6 * u + d];
      const c = base + turnPrice(dir, d) + s.weight(e, u, v);
      const q = 6 * v + d;
      if (!(c < dist[q])) continue;
      dist[q] = c;
      prev[q] = from;
      heap.push(q, c + bound(v));
    }
  };
  let settled = 0;
  let best = -1;
  let bestCost = Infinity;
  relax(s.from, s.fromDir, 0, -1);
  while (heap.size > 0) {
    const q = heap.pop();
    if (done[q] === 1) continue;
    const u = Math.floor(q / 6);
    // Nothing left can end cheaper than the course found.
    if (dist[q] + bound(u) >= bestCost) break;
    done[q] = 1;
    settled += 1;
    if (settled >= s.limit) return { nodes: null, settled, cut: true };
    const d = q - 6 * u;
    if (u === s.to) {
      const c = dist[q] + turnPrice(d, s.toDir);
      if (c < bestCost) {
        bestCost = c;
        best = q;
      }
      continue;
    }
    relax(u, d, dist[q], q);
  }
  if (best === -1) return { nodes: null, settled, cut: false };
  const nodes: number[] = [];
  for (let q = best; q !== -1; q = prev[q]) nodes.push(Math.floor(q / 6));
  nodes.push(s.from);
  return { nodes: nodes.reverse(), settled, cut: false };
}

/** How `calmCourse` measures and searches. */
export interface CalmOptions {
  /** The separation legs of one course should keep (cm): `primary`'s, ways.json. */
  readonly nearCm: number;
  /** The node the course arrives from and the one it goes on to, which stay (−1: none): the turns at its ends count. */
  readonly before?: number;
  readonly after?: number;
  /** The limit of route.nodes, for each search (default unbounded). */
  readonly limit?: number;
}

/**
 * The course `part` (lattice nodes) laid again under `weight` where it comes near itself or turns back, its ends kept: at a
 * price on every turn-back, dearer while legs stay near, the best of all kept — less near length, then fewer turn-backs, then
 * the earlier, `part` first of them. A course that visits a node twice is no candidate; a search that reaches the limit gives
 * none and ends the tries. A course with neither fault stands as it is, unsearched.
 */
export function calmCourse(lattice: Lattice, weight: CourseWeight, part: readonly number[], opts: CalmOptions): { nodes: readonly number[]; bends: Bends; settled: number } {
  const { nearCm, before = -1, after = -1, limit = Infinity } = opts;
  const measured = (nodes: readonly number[]): Bends => bendsOf([...(before === -1 ? [] : [before]), ...nodes, ...(after === -1 ? [] : [after])].map((i) => lattice.points[i]), nearCm);
  let best = { nodes: part, bends: measured(part), settled: 0 };
  if (part.length < 2 || (best.bends.nearCm === 0 && best.bends.turnBacks === 0)) return best;
  let cost = 0;
  let length = 0;
  for (let k = 1; k < part.length; k += 1) {
    const e = stepEdge(lattice, part[k - 1], part[k]);
    cost += lattice.graph.weights[e];
    length += lattice.length[e];
  }
  const first = part[0];
  const last = part[part.length - 1];
  const price = TURN_PRICE_CM * quot(cost, length, 'length', 'the mean cost of a course');
  let settled = 0;
  for (const times of PRICES) {
    const found = turnCourse(lattice, {
      weight,
      from: first,
      fromDir: before === -1 ? -1 : directionOf(lattice, before, first),
      to: last,
      toDir: after === -1 ? -1 : directionOf(lattice, last, after),
      price: times * price,
      limit,
    });
    settled += found.settled;
    if (found.cut) break;
    if (found.nodes === null || new Set(found.nodes).size !== found.nodes.length) continue;
    const bends = measured(found.nodes);
    if (bends.nearCm < best.bends.nearCm || (bends.nearCm === best.bends.nearCm && bends.turnBacks < best.bends.turnBacks)) best = { nodes: found.nodes, bends, settled: 0 };
    if (bends.nearCm === 0) break;
  }
  return { ...best, settled };
}

/** Per node, its lattice steps from the boundary on its own side, 1 … 3; 0 farther off. */
function besideBoundary(lattice: Lattice, selected: Uint8Array): Uint8Array {
  const steps = new Uint8Array(selected.length);
  let ring: number[] = [];
  for (let u = 0; u < selected.length; u += 1) {
    for (let d = 0; d < 6 && steps[u] === 0; d += 1) {
      const v = lattice.adjacency[6 * u + d];
      if (v !== -1 && selected[v] !== selected[u]) steps[u] = 1;
    }
    if (steps[u] === 1) ring.push(u);
  }
  for (let k = 2; k < BESIDE.length; k += 1) {
    const next: number[] = [];
    for (const u of ring) {
      for (let d = 0; d < 6; d += 1) {
        const v = lattice.adjacency[6 * u + d];
        if (v === -1 || steps[v] !== 0) continue;
        steps[v] = k;
        next.push(v);
      }
    }
    ring = next;
  }
  return steps;
}

/** What `layCourses` reads besides the routes: the selection, the picks, `primary`'s separation (cm) and route.nodes' limit. */
export interface LayOptions {
  readonly selected: Uint8Array;
  readonly picks: readonly GatePick[];
  readonly nearCm: number;
  readonly limit?: number;
}

/**
 * The gate routes in the courses S4 commits (§4.2 S3 (7)), and the gates with their places in them. Each route is laid in two
 * parts — attach node to the last node inside the boundary, first node outside to the rim — the inner part inside the selection,
 * the outer outside, by `calmCourse`; the gate's own edge stays. A course costs more beside the boundary, less where an earlier
 * street runs, and takes no water edge its part did not take before (C-0397). The routes keep their list's order and are laid by
 * their gates' ordinals. `nearCm`: per gate, in the gates' order, the near length of its whole route, whole cm. `settled`: the
 * states the searches settled, charged to their routes too.
 */
export function layCourses(lattice: Lattice, routes: readonly GateRoute[], gates: readonly Gate[], opts: LayOptions): { routes: GateRoute[]; gates: Gate[]; nearCm: number[]; settled: number } {
  const { selected, picks, nearCm, limit = Infinity } = opts;
  const g = lattice.graph;
  const steps = besideBoundary(lattice, selected);
  const standing = new Uint8Array(g.targets.length);
  const both = (nodes: readonly number[], see: (e: number) => void): void => {
    for (let k = 1; k < nodes.length; k += 1) {
      see(stepEdge(lattice, nodes[k - 1], nodes[k]));
      see(stepEdge(lattice, nodes[k], nodes[k - 1]));
    }
  };
  // Per graph edge, whether it meets water: asked once, when a search first reads it (0: not asked, 1: dry, 2: wet).
  const water = new Uint8Array(g.targets.length);
  const meets = (e: number, u: number, v: number): boolean => {
    if (water[e] === 0) water[e] = meetsWater(lattice, lattice.points[u], lattice.points[v]) ? 2 : 1;
    return water[e] === 2;
  };
  /** One part laid on side `side` of the boundary, off the nodes `closed`. */
  const lay = (part: readonly number[], side: number, closed: ReadonlySet<number>, before: number, after: number): { nodes: readonly number[]; settled: number } => {
    const own = new Set<number>();
    both(part, (e) => own.add(e));
    const weight: CourseWeight = (e, u, v) => {
      if (selected[v] !== side || closed.has(v) || !(g.weights[e] < Infinity) || (!own.has(e) && meets(e, u, v))) return Infinity;
      return g.weights[e] * BESIDE[steps[v]] * (standing[e] === 1 ? STANDING_SHARE : 1);
    };
    return calmCourse(lattice, weight, part, { nearCm, before, after, limit });
  };
  const laid = routes.slice();
  const placed = gates.slice();
  const near = new Array<number>(gates.length).fill(0);
  let settled = 0;
  const order = gates.map((gate, i) => ({ gate, i })).sort((a, b) => a.gate.ordinal - b.gate.ordinal);
  for (const { gate, i } of order) {
    const at = routes.findIndex((r) => r.ordinal === gate.ordinal);
    const r = routes[at];
    const [u, v] = gate.edge;
    const outside = r.nodes.slice(gate.routeIndex + 1);
    const inner = lay(r.nodes.slice(0, gate.routeIndex + 1), 1, new Set(outside), -1, v);
    const outer = lay(outside, 0, new Set(), u, -1);
    const nodes = [...inner.nodes, ...outer.nodes];
    both(nodes, (e) => {
      standing[e] = 1;
    });
    settled += inner.settled + outer.settled;
    const charged = r.charged + inner.settled + outer.settled;
    if (nodes.length === r.nodes.length && nodes.every((x, k) => x === r.nodes[k])) laid[at] = { ...r, charged };
    else {
      let cost = 0;
      for (let k = 1; k < nodes.length; k += 1) cost += g.weights[stepEdge(lattice, nodes[k - 1], nodes[k])];
      const routeIndex = inner.nodes.length - 1;
      const passes = nodes.indexOf(picks.find((p) => p.ordinal === r.ordinal)?.node ?? -1);
      laid[at] = { ...r, nodes, pickAt: passes === -1 ? Math.min(r.pickAt, routeIndex) : passes, cost, charged };
      placed[i] = { ...gate, routeIndex };
    }
    near[i] = Math.round(bendsOf(nodes.map((x) => lattice.points[x]), nearCm).nearCm);
  }
  return { routes: laid, gates: placed, nearCm: near, settled };
}

/**
 * How many pairs of `routes` meet, part and meet again: pairs whose shared nodes make two or more runs, a run being nodes both
 * routes step along together. They meet at lattice nodes, so S4's graph joins them: a count, no fault.
 */
export function meetAgain(routes: readonly Pick<GateRoute, 'nodes'>[]): number {
  let pairs = 0;
  for (let j = 1; j < routes.length; j += 1) {
    const place = new Map(routes[j].nodes.map((x, k) => [x, k]));
    for (let i = 0; i < j; i += 1) {
      let runs = 0;
      let last: number | undefined;
      for (const x of routes[i].nodes) {
        const k = place.get(x);
        if (k !== undefined && (last === undefined || Math.abs(k - last) !== 1)) runs += 1;
        last = k;
      }
      if (runs >= 2) pairs += 1;
    }
  }
  return pairs;
}
