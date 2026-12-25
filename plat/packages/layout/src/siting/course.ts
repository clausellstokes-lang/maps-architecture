// The course of a gate route laid again where it doubles back on itself (§4.2 S3 (7); C-0603; M0-c-01). An edge costs length ×
// (1 + 100 · slope²), so a slope is climbed cheapest at a grade of 10 %; on steeper ground every zigzag at that grade costs the
// same, however short its legs, and a least-cost path takes legs one or two lattice steps long. With a price on every turn-back it
// takes the fewest: long legs, and a hairpin where the ground asks for one. Only a course that needs it is laid again, so flat
// ground keeps (5)'s courses, and the field T, the boundary and the gates stay those of the routes as (5) to (7) solved them
// (`S3Slice.solvedRoutes`).
//   THE MEASURE (`bendsOf`): a course's NEAR length, the length of it within `nearCm` (`primary`'s separation, ways.json) of a
// point of the same course more than `NEAR_ARC_CM` away along it, and its TURN-BACKS, the points where it turns by more than
// about 100 degrees. The middle node of a long step (wide.ts) counts where it will lie, on the step's line.
//   THE SEARCH (`turnCourse`): least cost over (node, direction of arrival) with twelve directions (C-0604): a turn of up to 60
// degrees free, 90 at half the price, 120 at the price, more never. Its bound is the exact cost to go without turns (`costToGo`).
//   THE CHOICE (`calmCourse`): the price is `TURN_PRICE_CM` of the course's own mean cost, then twice and four times that while
// legs stay near; the best of all, the course as given among them. What still stands nearer is counted (`S3Report.nearCm`).
//   THE STREETS (`layCourses`): every gate route in the gates' order, in two parts, each on its own side of the boundary; the
// gate's lattice edge stays, and its direction counts in the turn at both its ends.
//   STRAIGHT THROUGH ITS GATE (`straightOn`; C-0604): no node beside the boundary moves (wide.ts), so a long step the boundary cuts
// stays two short ones, and the road would bend by 60 degrees within the strips on either side of the wall. Where it goes its
// gate's way again within four steps, that step comes first: the bend stands farther from the wall, the course is as long.
import { BinaryHeap } from '@plat/kernel';
import { quot, type XY } from './geom.js';
import { meetsWater } from './lattice.js';
import { costAlong, costToGo, directionOf, laidPoints, stepCost, stepEdge, stepEnd, stepsOf, trueMiddles, written, type StepFactor } from './wide.js';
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
/** The nodes on either side of a gate that its corridor through the strips holds. */
const CORRIDOR_NODES = 5;
/** What an edge into a node costs by the node's lattice steps from the boundary: 1, 2 and 3 of them; farther off (0) nothing more. */
const BESIDE = [1, 4, 2.5, 2] as const;
/** Within how many steps of its gate's edge a course that goes the gate's way again does so first. */
const THROUGH_STEPS = 4;

/** A course's weights: the cost of the lattice's graph edge `e` from `u` to `v`; +∞ closed. Asked for the lattice's open edges alone, once each. */
export type CourseWeight = (e: number, u: number, v: number) => number;

/** The near length (cm) and the turn-backs of a course. */
export interface Bends {
  readonly nearCm: number;
  readonly turnBacks: number;
}

/** The measure of the course through `points`: each step counts as near when the point it ends at is. */
export function bendsOf(points: readonly XY[], nearCm: number): Bends {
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
  /** The lattice direction (0 … 5) of the edge the course arrives by at `from`, and of the one it leaves `to` by. */
  readonly fromDir: number;
  readonly to: number;
  readonly toDir: number;
  /** The price of a turn of 120 degrees, in the weights' unit. */
  readonly price: number;
  /** The states the search may settle (route.nodes). */
  readonly limit: number;
}

/** What every search between two nodes under one weight reads: the weight as a factor, asked once an edge, and the cost to go. */
interface Ground {
  readonly factor: StepFactor;
  readonly toGo: Float64Array | null;
  readonly settled: number;
}

function groundOf(lattice: Lattice, weight: CourseWeight, from: number, to: number, limit: number): Ground {
  const known = new Float64Array(lattice.graph.weights.length).fill(NaN);
  const factor: StepFactor = (e, u, v) => {
    if (Number.isNaN(known[e])) known[e] = quot(weight(e, u, v), lattice.graph.weights[e], 'length', 'a course\'s factor');
    return known[e];
  };
  const { cost, settled } = costToGo(lattice, factor, from, to, limit);
  return { factor, toGo: cost, settled };
}

/** The direction of arrival by step `k`, in twelfths of a circle. */
const heading = (k: number): number => (k < 6 ? 2 * k : 2 * (k - 6) + 1);

/**
 * The least-cost course over (node, direction of arrival) states, by heap A* with the exact cost to go without turns as its bound.
 * `nodes` is null where there is no course (`cut` false) or the search reached its limit (`cut` true); a course so found may visit
 * a node twice. `settled`: the states settled, and the nodes of the cost to go where `ground` is not handed in.
 */
export function turnCourse(lattice: Lattice, s: TurnSearch, ground?: Ground): { nodes: number[] | null; middles: number[]; settled: number; cut: boolean } {
  if (s.from === s.to) return { nodes: [s.from], middles: [], settled: 0, cut: false };
  const { factor, toGo, settled: before } = ground ?? groundOf(lattice, s.weight, s.from, s.to, s.limit);
  let settled = ground === undefined ? before : 0;
  if (toGo === null) return { nodes: null, middles: [], settled, cut: true };
  const n = lattice.points.length;
  const dist = new Float64Array(12 * n).fill(Infinity);
  const prev = new Int32Array(12 * n).fill(-1);
  const by = new Int8Array(12 * n);
  const done = new Uint8Array(12 * n);
  const heap = new BinaryHeap();
  const count = stepsOf(lattice);
  const turnPrice = (a: number, b: number): number => {
    if (a < 0 || b < 0) return 0;
    const t = Math.abs(a - b);
    const twelfths = t > 6 ? 12 - t : t;
    return twelfths <= 2 ? 0 : twelfths === 3 ? s.price * 0.5 : twelfths === 4 ? s.price : Infinity;
  };
  const relax = (u: number, dir: number, base: number, from: number): void => {
    for (let k = 0; k < count; k += 1) {
      const v = stepEnd(lattice, u, k);
      if (v === -1 || !(toGo[v] < Infinity)) continue;
      const h = heading(k);
      const c = base + turnPrice(dir, h) + stepCost(lattice, factor, u, k);
      const q = 12 * v + h;
      if (!(c < dist[q])) continue;
      dist[q] = c;
      prev[q] = from;
      by[q] = k;
      heap.push(q, c + toGo[v]);
    }
  };
  let best = -1;
  let bestCost = Infinity;
  relax(s.from, 2 * s.fromDir, 0, -1);
  while (heap.size > 0) {
    const q = heap.pop();
    if (done[q] === 1) continue;
    const u = Math.floor(q / 12);
    // Nothing left can end cheaper than the course found.
    if (dist[q] + toGo[u] >= bestCost) break;
    done[q] = 1;
    settled += 1;
    if (settled >= s.limit) return { nodes: null, middles: [], settled, cut: true };
    const dir = q - 12 * u;
    if (u === s.to) {
      const c = dist[q] + turnPrice(dir, 2 * s.toDir);
      if (c < bestCost) {
        bestCost = c;
        best = q;
      }
      continue;
    }
    relax(u, dir, dist[q], q);
  }
  if (best === -1) return { nodes: null, middles: [], settled, cut: false };
  const steps: [number, number][] = [];
  for (let q = best; q !== -1; q = prev[q]) steps.push([prev[q] === -1 ? s.from : Math.floor(prev[q] / 12), by[q]]);
  const { nodes, middles } = written(lattice, steps.reverse(), s.to, bestCost);
  return { nodes, middles, settled, cut: false };
}

/** How `calmCourse` measures and searches. */
export interface CalmOptions {
  /** The separation legs of one course should keep (cm): `primary`'s, ways.json. */
  readonly nearCm: number;
  /** The node the course arrives from and the one it goes on to, which stay (−1: none): the turns at its ends count. */
  readonly before?: number;
  readonly after?: number;
  /** The middle nodes of the course's long steps. */
  readonly middles?: readonly number[];
  /** How many of a course's nodes stand where it should not run (`layCourses`: beside the boundary, away from the gate). */
  readonly amiss?: (nodes: readonly number[]) => number;
  /** The limit of route.nodes, for each search (default unbounded). */
  readonly limit?: number;
}

/**
 * The course `part` (lattice nodes) laid again under `weight` where it comes near itself, turns back or has nodes `amiss`, its ends
 * kept: at a price on every turn-back, dearer while legs stay near, the best of all kept — less near length, then fewer turn-backs,
 * then fewer nodes amiss, then the earlier, `part` first of them. A course that visits a node twice is no candidate; a search that
 * reaches the limit gives none and ends the tries. A course with none of the faults stands as it is, unsearched.
 */
export function calmCourse(lattice: Lattice, weight: CourseWeight, part: readonly number[], opts: CalmOptions): { nodes: readonly number[]; middles: readonly number[]; bends: Bends; settled: number } {
  const { nearCm, before = -1, after = -1, middles = [], amiss = () => 0, limit = Infinity } = opts;
  const { points } = lattice;
  const measured = (nodes: readonly number[], mid: readonly number[]): Bends =>
    bendsOf([...(before === -1 ? [] : [points[before]]), ...laidPoints(lattice, nodes, mid), ...(after === -1 ? [] : [points[after]])], nearCm);
  let best = { nodes: part, middles, bends: measured(part, middles), off: amiss(part) };
  if (part.length < 2 || (best.bends.nearCm === 0 && best.bends.turnBacks === 0 && best.off === 0)) return { nodes: part, middles, bends: best.bends, settled: 0 };
  let length = 0;
  for (let k = 1; k < part.length; k += 1) length += lattice.length[stepEdge(lattice, part[k - 1], part[k])];
  const first = part[0];
  const last = part[part.length - 1];
  const price = TURN_PRICE_CM * quot(costAlong(lattice, part), length, 'length', 'the mean cost of a course');
  const ground = groundOf(lattice, weight, first, last, limit);
  let { settled } = ground;
  for (const times of PRICES) {
    const found = turnCourse(
      lattice,
      {
        weight,
        from: first,
        fromDir: before === -1 ? -1 : directionOf(lattice, before, first),
        to: last,
        toDir: after === -1 ? -1 : directionOf(lattice, last, after),
        price: times * price,
        limit,
      },
      ground,
    );
    settled += found.settled;
    if (found.cut) break;
    if (found.nodes === null || new Set(found.nodes).size !== found.nodes.length) continue;
    const bends = measured(found.nodes, found.middles);
    const off = amiss(found.nodes);
    const less = bends.nearCm - best.bends.nearCm || bends.turnBacks - best.bends.turnBacks || off - best.off;
    if (less < 0) best = { nodes: found.nodes, middles: found.middles, bends, off };
    if (bends.nearCm === 0) break;
  }
  return { nodes: best.nodes, middles: best.middles, bends: best.bends, settled };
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

/**
 * One side's part of a course, `nodes` from its gate's edge on, made to go on in the edge's direction `d`: where it bends by 60
 * degrees at the edge and goes that way again within `THROUGH_STEPS`, that step is taken first and the others after it. The part
 * as given where no such step is, where a new edge may not be taken (`may`), a new node stands on the course already or more of the
 * nodes would be `amiss`.
 */
function straightOn(lattice: Lattice, nodes: readonly number[], d: number, may: (u: number, v: number) => boolean, amiss: (nodes: readonly number[]) => number = () => 0): readonly number[] {
  const steps = nodes.slice(1, 1 + THROUGH_STEPS).map((v, k) => directionOf(lattice, nodes[k], v));
  const again = steps.indexOf(d);
  if (again < 1 || steps.slice(0, again).some((s) => ![1, 5].includes(Math.abs(s - d)))) return nodes;
  const way = [nodes[0]];
  for (const s of [d, ...steps.slice(0, again)]) {
    const u = way[way.length - 1];
    const v = lattice.adjacency[6 * u + s];
    if (v === -1 || !may(u, v)) return nodes;
    way.push(v);
  }
  const all = [...way, ...nodes.slice(again + 2)];
  return new Set(all).size === all.length && amiss(all) <= amiss(nodes) ? all : nodes;
}

/** What `layCourses` reads besides the routes: the selection, the picks, `primary`'s separation (cm) and route.nodes' limit. */
export interface LayOptions {
  readonly selected: Uint8Array;
  readonly picks: readonly GatePick[];
  readonly nearCm: number;
  readonly limit?: number;
  /** The ordinal of the route whose course stands as it is: the bridge's (bank.ts), found such that S4 can lay its approaches. */
  readonly stands?: number | undefined;
}

/**
 * The gate routes in the courses S4 commits (§4.2 S3 (7)), and the gates with their places in them. Each route is laid in two
 * parts — attach node to the last node inside the boundary, first node outside to the rim — the inner part inside the selection,
 * the outer outside, by `calmCourse`; the gate's own edge stays, and the course runs straight on through it (`straightOn`). A
 * course costs more beside the boundary, less where an earlier street runs, and takes no water edge its part did not take before (C-0397). The routes keep their list's order and are laid by
 * their gates' ordinals. `settled`: the states the searches settled, charged to their routes too.
 */
export function layCourses(lattice: Lattice, routes: readonly GateRoute[], gates: readonly Gate[], opts: LayOptions): { routes: GateRoute[]; gates: Gate[]; settled: number } {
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
  /** How many of `nodes` stand beside the boundary. */
  const besideIt = (nodes: readonly number[]): number => nodes.filter((v) => steps[v] === 1).length;
  /** One part laid on side `side` of the boundary, off the nodes `closed`. */
  const lay = (part: readonly number[], middles: readonly number[], side: number, closed: ReadonlySet<number>, before: number, after: number): { nodes: readonly number[]; middles: readonly number[]; settled: number } => {
    const own = new Set<number>();
    both(part, (e) => own.add(e));
    const weight: CourseWeight = (e, u, v) => {
      if (selected[v] !== side || closed.has(v) || !(g.weights[e] < Infinity) || (!own.has(e) && meets(e, u, v))) return Infinity;
      return g.weights[e] * BESIDE[steps[v]] * (standing[e] === 1 ? STANDING_SHARE : 1);
    };
    // Beyond the gate's corridor a course keeps off the nodes beside the boundary, where the wall's strips lie.
    const amiss = (nodes: readonly number[]): number => besideIt(side === 1 ? nodes.slice(0, -CORRIDOR_NODES) : nodes.slice(CORRIDOR_NODES));
    return calmCourse(lattice, weight, part, { nearCm, before, after, middles, amiss, limit });
  };
  const laid = routes.slice();
  const placed = gates.slice();
  let settled = 0;
  const order = gates.map((gate, i) => ({ gate, i })).sort((a, b) => a.gate.ordinal - b.gate.ordinal);
  for (const { gate, i } of order) {
    const at = routes.findIndex((r) => r.ordinal === gate.ordinal);
    const r = routes[at];
    if (gate.ordinal === opts.stands) {
      both(r.nodes, (e) => {
        standing[e] = 1;
      });
      continue;
    }
    const [u, v] = gate.edge;
    const outside = r.nodes.slice(gate.routeIndex + 1);
    const inside = r.nodes.slice(0, gate.routeIndex + 1);
    const mine = (part: readonly number[]): number[] => r.middles.filter((x) => part.includes(x));
    const inner = lay(inside, mine(inside), 1, new Set(outside), -1, v);
    const outer = lay(outside, mine(outside), 0, new Set(), u, -1);
    const d = directionOf(lattice, u, v);
    const may = (side: number) => (a: number, b: number): boolean => selected[b] === side && g.weights[stepEdge(lattice, a, b)] < Infinity && !meets(stepEdge(lattice, a, b), a, b);
    const inwards = straightOn(lattice, [...inner.nodes].reverse(), d < 3 ? d + 3 : d - 3, may(1), besideIt);
    const nodes = [...[...inwards].reverse(), ...straightOn(lattice, outer.nodes, d, may(0))];
    both(nodes, (e) => {
      standing[e] = 1;
    });
    settled += inner.settled + outer.settled;
    const charged = r.charged + inner.settled + outer.settled;
    if (nodes.length === r.nodes.length && nodes.every((x, k) => x === r.nodes[k])) laid[at] = { ...r, charged };
    else {
      const routeIndex = inner.nodes.length - 1;
      const passes = nodes.indexOf(picks.find((p) => p.ordinal === r.ordinal)?.node ?? -1);
      laid[at] = { ...r, nodes, middles: trueMiddles(lattice, nodes, [...inner.middles, ...outer.middles]), pickAt: passes === -1 ? Math.min(r.pickAt, routeIndex) : passes, cost: costAlong(lattice, nodes), charged };
      placed[i] = { ...gate, routeIndex };
    }
  }
  return { routes: laid, gates: placed, settled };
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
