// The gate routes, solved and not committed (§4.2 S3 (5); M0-c-01): for every pick, the route from its plaza's attach
// point through the pick to the frame at its bearing — the plaza-rooted Dijkstra tree to the pick (one tree, rooted at
// every attach node, which S4 reuses for its own plaza-anchored routes, §4.3), heap A* beyond it to the frame's rim
// nodes with S4's cost function (§4.3). A pick with no requested bearing leaves by the cheapest way out of all the rim's, and,
// where that way ends `RADIUS_ROOM_CM` or more from the pick, on along its own radius instead (`alongRadius`, C-0603): the
// frame is a square, so the cheapest way alone sends every road due north, east, south or west. The route's bearing is the
// direction from the pick to the rim node it ends at, or the requested one. route.nodes is charged (§5.1 (5),
// C-0085): the tree's settled nodes (`PlazaTree.settled`) and every node each A* labels (`charged`); a route whose first search
// reaches the counter's limit takes F-ROUTE's `unserved` rung, reported `work_cut` with the count, as does a route with no
// path (`unserved`); the search along the radius refuses nothing.
// A route is a simple path (S4 commits it as one way, §4.3): when the least-cost outward path steps back onto the
// inward part (an A → pick → A spur), the A* beyond the pick is solved again with the inward nodes before the pick
// impassable, so the route still runs through the pick; with no such path the route is `unserved` (C-0249).
import { astar, dijkstraTree, dmath, type LatticePoint } from '@plat/kernel';
import { bearingCdeg, PI, type XY } from './geom.js';
import { meetsWater } from './lattice.js';
import type { GatePick, GateRoute, Lattice, PlazaTree, UnservedRoute } from './types.js';

/** The plaza-rooted Dijkstra tree over the lattice from every attach node of the plaza (§4.2 S3 (5)). */
export function plazaTree(lattice: Lattice, reservation = 0): PlazaTree {
  const roots = lattice.attachNodes[reservation];
  if (roots === undefined || roots.length === 0) throw new RangeError('plazaTree: the plaza has no attach node');
  const t = dijkstraTree(lattice.graph, roots);
  let settled = 0;
  for (let i = 0; i < t.dist.length; i += 1) if (t.dist[i] < Infinity) settled += 1;
  return { lattice, dist: t.dist, prev: t.prev, settled };
}

/** The open ground (cm) a road needs beyond its pick to go on along its radius: under it a direction means nothing. */
export const RADIUS_ROOM_CM = 50_000;
/** How much dearer a metre of straight distance the way along the radius may be than the cheapest way out. */
export const RADIUS_DEARER = 2.5;

/**
 * The routes' options: the limit of route.nodes, which holds for each search (§5.1 (5); default unbounded), the plaza's
 * attach points, and the nucleus the picks' radii are seen from (`gatePicks`' own `centre`, with its default).
 */
export interface RouteOptions {
  nodeLimit?: number;
  reservation?: number;
  centre?: LatticePoint;
}

/** A search stopped at the work limit (F-WORK): the A*'s heuristic throws it once the labelled count reaches the limit. */
export class WorkLimitReached extends Error {
  constructor(readonly count: number) {
    super('route.nodes reached');
  }
}

/** The lattice's graph with every edge at a node marked in `blocked` impassable (weight Infinity). */
function blockedGraph(lattice: Lattice, blocked: Uint8Array): Lattice['graph'] {
  const g = lattice.graph;
  const weights = new Float64Array(g.weights.length);
  for (let u = 0; u < g.n; u += 1) {
    for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) weights[e] = blocked[u] === 1 || blocked[g.targets[e]] === 1 ? Infinity : g.weights[e];
  }
  return { ...g, weights };
}

/** True when the outward path (from the pick) steps on a node of the inward part other than the pick. */
function revisits(inward: readonly number[], outward: readonly number[]): boolean {
  const seen = new Set(inward);
  for (let k = 1; k < outward.length; k += 1) if (seen.has(outward[k])) return true;
  return false;
}

/** The distance from p to the frame's nearest side (≥ 0 inside the frame). */
function toFrame(lattice: Lattice, x: number, y: number): number {
  const f = lattice.frame;
  return Math.max(0, Math.min(x - f.minX, f.maxX - x, y - f.minY, f.maxY - y));
}

/** The rim node nearest the point where the ray from (x, y) at the compass bearing meets the frame. */
export function rimAtBearing(lattice: Lattice, x: number, y: number, bearing: number): number {
  const th = (9_000 - bearing) * (PI / 18_000);
  // Walk the ray in one-spacing steps until it leaves the frame.
  const f = lattice.frame;
  const dx = dmath.cos(th);
  const dy = dmath.sin(th);
  let px = x;
  let py = y;
  while (px > f.minX && px < f.maxX && py > f.minY && py < f.maxY) {
    px += dx * lattice.spacingCm;
    py += dy * lattice.spacingCm;
  }
  let best = -1;
  let bestD = Infinity;
  for (let i = 0; i < lattice.points.length; i += 1) {
    if (lattice.rim[i] !== 1) continue;
    const p = lattice.points[i];
    const d = (p.x - px) * (p.x - px) + (p.y - py) * (p.y - py);
    if (d < bestD) {
      best = i;
      bestD = d;
    }
  }
  return best;
}

/** The frame's rim nodes in lattice order: the outward A*'s targets when no single rim node is requested. */
function rimNodes(lattice: Lattice): number[] {
  const rim: number[] = [];
  for (let i = 0; i < lattice.points.length; i += 1) if (lattice.rim[i] === 1) rim.push(i);
  return rim;
}

/** An outward A*'s heuristic and the count of the nodes it has labelled (route.nodes' charge, §5.1 (5), C-0085). */
interface OutwardSearch {
  readonly h: (v: number) => number;
  count: number;
}

/**
 * The outward A*'s heuristic: `minCostPerCm` × the straight distance from the node to `target` (the rim node at a
 * requested bearing), or with no target to the rim band (the distance to the frame less `rimInsetCm`, never below 0).
 * Every call counts one labelled node; at `limit` it throws WorkLimitReached with the count (F-WORK).
 */
function outwardHeuristic(lattice: Lattice, target: XY | null, limit: number): OutwardSearch {
  const search: OutwardSearch = {
    count: 0,
    h: (v: number): number => {
      search.count += 1;
      if (search.count >= limit) throw new WorkLimitReached(search.count);
      const p = lattice.points[v];
      if (target !== null) return lattice.minCostPerCm * Math.sqrt((p.x - target.x) * (p.x - target.x) + (p.y - target.y) * (p.y - target.y));
      return lattice.minCostPerCm * Math.max(0, toFrame(lattice, p.x, p.y) - lattice.rimInsetCm);
    },
  };
  return search;
}

/** The straight distance between two lattice nodes (cm). */
function straight(lattice: Lattice, u: number, v: number): number {
  const p = lattice.points[u];
  const q = lattice.points[v];
  return Math.sqrt((q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y));
}

/**
 * §4.2 S3 (4)'s bearing of a pick that asked for none (C-0603): the course that goes on along the radius from `centre` through
 * the pick, to the one rim node there, the inward nodes before the pick closed. Null, and `first` stands, where `first` (the
 * cheapest way out) ends under `RADIUS_ROOM_CM` from the pick; where the radius has no way or its search reaches `limit`; and
 * where it costs more than `RADIUS_DEARER` times as much as `first` for each metre of straight distance. `charged`: the nodes
 * its search labelled.
 */
function alongRadius(lattice: Lattice, inward: readonly number[], first: { nodes: readonly number[]; cost: number }, centre: XY, limit: number): { way: { nodes: number[]; cost: number } | null; charged: number } {
  const pick = inward[inward.length - 1];
  const room = straight(lattice, pick, first.nodes[first.nodes.length - 1]);
  if (room < RADIUS_ROOM_CM) return { way: null, charged: 0 };
  const p = lattice.points[pick];
  const end = rimAtBearing(lattice, p.x, p.y, bearingCdeg(p.x - centre.x, p.y - centre.y));
  const blocked = new Uint8Array(lattice.points.length);
  for (let k = 0; k < inward.length - 1; k += 1) blocked[inward[k]] = 1;
  const search = outwardHeuristic(lattice, lattice.points[end], limit);
  let out;
  try {
    out = astar(blockedGraph(lattice, blocked), pick, [end], search.h);
  } catch (e) {
    if (e instanceof WorkLimitReached) return { way: null, charged: e.count };
    throw e;
  }
  if (!out.ok || out.value.cost * room > RADIUS_DEARER * first.cost * straight(lattice, pick, end)) return { way: null, charged: search.count };
  return { way: out.value, charged: search.count };
}

/**
 * §4.2 S3 (5)'s gate routes for `picks` over the plaza-rooted `tree`: each the tree path from its attach node to the
 * pick, then heap A* beyond the pick to the frame, on along the pick's radius where it asks for no bearing (`alongRadius`).
 * Returns the solved routes in pick order and the unserved ones.
 */
export function gateRoutes(tree: PlazaTree, picks: readonly GatePick[], opts: RouteOptions = {}): { routes: GateRoute[]; unserved: UnservedRoute[]; charged: number } {
  const lattice = tree.lattice;
  const limit = opts.nodeLimit ?? Infinity;
  const roots = lattice.attachNodes[opts.reservation ?? 0];
  const rim = rimNodes(lattice);
  const routes: GateRoute[] = [];
  const unserved: UnservedRoute[] = [];
  let charged = 0;
  for (const pick of picks) {
    if (!(tree.dist[pick.node] < Infinity)) {
      unserved.push({ ordinal: pick.ordinal, code: 'unserved', count: 0, limit });
      continue;
    }
    // The tree path, attach node → pick.
    const inward: number[] = [];
    for (let v = pick.node; v !== -1; v = tree.prev[v]) inward.push(v);
    inward.reverse();
    const attachIndex = roots.indexOf(inward[0]);
    // Heap A* beyond the pick to the frame (to the rim node at the requested bearing when there is one).
    const req = pick.requestedBearingCdeg;
    const p0 = lattice.points[pick.node];
    const targets = req === undefined ? rim : [rimAtBearing(lattice, p0.x, p0.y, req)];
    const search = outwardHeuristic(lattice, req === undefined ? null : lattice.points[targets[0]], limit);
    let out;
    try {
      out = astar(lattice.graph, pick.node, targets, search.h);
      // A spur at the pick (the outward path stepping back onto the inward part): solved again with the inward nodes
      // before the pick impassable, so the joined route is a simple path through the pick (C-0249).
      if (out.ok && revisits(inward, out.value.nodes)) {
        const blocked = new Uint8Array(lattice.points.length);
        for (let k = 0; k < inward.length - 1; k += 1) blocked[inward[k]] = 1;
        out = astar(blockedGraph(lattice, blocked), pick.node, targets, search.h);
      }
    } catch (e) {
      if (e instanceof WorkLimitReached) {
        charged += e.count;
        unserved.push({ ordinal: pick.ordinal, code: 'work_cut', count: e.count, limit });
        continue;
      }
      throw e;
    }
    charged += search.count;
    if (!out.ok) {
      unserved.push({ ordinal: pick.ordinal, code: 'unserved', count: search.count, limit });
      continue;
    }
    const radius = req === undefined ? alongRadius(lattice, inward, out.value, opts.centre ?? { x: 0, y: 0 }, limit) : { way: null, charged: 0 };
    charged += radius.charged;
    const { nodes: outward, cost } = radius.way ?? out.value;
    const end = lattice.points[outward[outward.length - 1]];
    const bearing = req ?? bearingCdeg(end.x - p0.x, end.y - p0.y);
    const nodes = inward.concat(outward.slice(1));
    routes.push({
      ordinal: pick.ordinal,
      attach: lattice.costs.reservations[opts.reservation ?? 0].attach[attachIndex],
      attachIndex,
      nodes,
      pickAt: inward.length - 1,
      bearingCdeg: bearing,
      cost: tree.dist[pick.node] + cost,
      charged: search.count + radius.charged,
    });
  }
  return { routes, unserved, charged };
}

/**
 * A gate route's outward stretch re-solved outside the stage (§4.2 S3 (7) with §4.3's wallCrossingPenalty, "only at
 * gates"; C-0201 (6)): from the node just outside its gate, heap A* to the frame with every selected node impassable,
 * so the road leaves the walled stage once, at its gate. It keeps the rim node it ended at (C-0603); where no path leads
 * there outside the stage, it goes to the nearest of all rim nodes. The inward part up to the gate is kept; the bearing
 * becomes the direction from the gate to the rim node reached. Null when no such path exists or a search reaches `limit`.
 */
export function rerouteOutside(
  lattice: Lattice,
  route: GateRoute,
  gateIndex: number,
  selected: Uint8Array,
  gateAt: { x: number; y: number },
  limit = Infinity,
): { route: GateRoute; charged: number } | null {
  const g = lattice.graph;
  const from = route.nodes[gateIndex + 1];
  const own = route.nodes[route.nodes.length - 1];
  const outside = blockedGraph(lattice, selected);
  const toOwn = outwardHeuristic(lattice, lattice.points[own], limit);
  const toAny = outwardHeuristic(lattice, null, limit);
  let out;
  try {
    out = astar(outside, from, [own], toOwn.h);
    if (!out.ok) out = astar(outside, from, rimNodes(lattice), toAny.h);
  } catch (e) {
    if (e instanceof WorkLimitReached) return null;
    throw e;
  }
  if (!out.ok) return null;
  const charged = toOwn.count + toAny.count;
  const outward = out.value.nodes;
  const end = lattice.points[outward[outward.length - 1]];
  const nodes = route.nodes.slice(0, gateIndex + 1).concat(outward);
  let cost = 0;
  for (let k = 1; k < nodes.length; k += 1) {
    const u = nodes[k - 1];
    const v = nodes[k];
    for (let d = 0; d < 6; d += 1) if (lattice.adjacency[6 * u + d] === v) cost += g.weights[lattice.slot[6 * u + d]];
  }
  return {
    route: { ...route, nodes, pickAt: Math.min(route.pickAt, gateIndex), bearingCdeg: bearingCdeg(end.x - gateAt.x, end.y - gateAt.y), cost, charged: route.charged + charged },
    charged,
  };
}

/**
 * §4.2 S3 (7)'s deck rule: a route whose first point at T = t₁ falls on a deck edge with the gate's point in the
 * water (`s3Slice` reads `inWater`) is re-solved whole as (5) solves it — the plaza-rooted Dijkstra tree to its pick, heap A*
 * beyond it — with every deck edge whose ends straddle the stage-1 boundary (one end in `selected`, one not) excluded,
 * so its first exit is a ground edge and its gate stands on land. The tree is the blocked graph's own (its settled
 * nodes charged with the A*'s, route.nodes, C-0201 (6)); a pick the re-solve cannot serve is `unserved` (F-ROUTE,
 * §5.2), or `work_cut` at `limit`. C-0397. The edges of `shut` are excluded too, in both directions: those on which a
 * gate of this route found no point clear of a shore, dry edges the deck rule alone would leave open (C-0601). `centre` is the
 * nucleus, as `gateRoutes` takes it.
 */
export function resolveOffDecks(lattice: Lattice, pick: GatePick, selected: Uint8Array, limit = Infinity, shut: readonly (readonly [number, number])[] = [], centre?: LatticePoint): { routes: GateRoute[]; unserved: UnservedRoute[]; charged: number } {
  const g = lattice.graph;
  const weights = Float64Array.from(g.weights);
  for (let u = 0; u < g.n; u += 1) {
    for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) {
      const v = g.targets[e];
      if (selected[u] !== selected[v] && weights[e] < Infinity && meetsWater(lattice, lattice.points[u], lattice.points[v])) weights[e] = Infinity;
      if (shut.some(([a, b]) => (a === u && b === v) || (a === v && b === u))) weights[e] = Infinity;
    }
  }
  const tree = plazaTree({ ...lattice, graph: { ...g, weights } });
  const solved = gateRoutes(tree, [pick], centre === undefined ? { nodeLimit: limit } : { nodeLimit: limit, centre });
  return { routes: solved.routes, unserved: solved.unserved, charged: tree.settled + solved.charged };
}
