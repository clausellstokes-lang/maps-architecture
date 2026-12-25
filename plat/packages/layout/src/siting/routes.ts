// The gate routes, solved and not committed (§4.2 S3 (5); M0-c-01): for every pick, the route from its plaza's attach
// point through the pick to the frame at its bearing — the least-cost way in from any attach node, heap A* beyond the pick to
// the frame's rim nodes, both over twelve directions with S4's cost function (§4.3; wide.ts, C-0604). The plaza-rooted Dijkstra
// tree (one tree, rooted at every attach node, over the lattice's six) says which picks the plaza reaches, and is the way in where
// the lattice has no long steps or that search is cut at its limit. A pick with no requested bearing leaves by the cheapest way out of all the rim's, and,
// where that way ends `RADIUS_ROOM_CM` or more from the pick, on along its own radius instead (`alongRadius`, C-0603): the
// frame is a square, so the cheapest way alone sends every road due north, east, south or west. The route's bearing is the
// direction from the pick to the rim node it ends at, or the requested one. route.nodes is charged (§5.1 (5),
// C-0085): the tree's settled nodes (`PlazaTree.settled`) and every node each A* labels (`charged`); a route whose first search
// beyond the pick reaches the counter's limit takes F-ROUTE's `unserved` rung, reported `work_cut` with the count, as does a route
// with no path (`unserved`); the search for the way in and the one along the radius refuse nothing.
// A route is a simple path (S4 commits it as one way, §4.3): when the least-cost outward path steps back onto the
// inward part (an A → pick → A spur), the A* beyond the pick is solved again with the inward nodes before the pick
// impassable, so the route still runs through the pick; with no such path the route is `unserved` (C-0249).
import { dijkstraTree, dmath, type LatticePoint } from '@plat/kernel';
import { bearingCdeg, PI, type XY } from './geom.js';
import { meetsWater } from './lattice.js';
import { costAlong, distance, leastCourse, leastPerCm, shutAt, type Course } from './wide.js';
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
export function rimNodes(lattice: Lattice): number[] {
  const rim: number[] = [];
  for (let i = 0; i < lattice.points.length; i += 1) if (lattice.rim[i] === 1) rim.push(i);
  return rim;
}

/** An outward A*'s heuristic and the count of the nodes it has labelled (route.nodes' charge, §5.1 (5), C-0085). */
export interface OutwardSearch {
  readonly h: (v: number) => number;
  count: number;
}

/**
 * The outward A*'s heuristic: `leastPerCm` × the straight distance from the node to `target` (the rim node at a
 * requested bearing), or with no target to the rim band (the distance to the frame less `rimInsetCm`, never below 0).
 * Every call counts one labelled node; at `limit` it throws WorkLimitReached with the count (F-WORK).
 */
export function outwardHeuristic(lattice: Lattice, target: XY | null, limit: number): OutwardSearch {
  const perCm = leastPerCm(lattice);
  const search: OutwardSearch = {
    count: 0,
    h: (v: number): number => {
      search.count += 1;
      if (search.count >= limit) throw new WorkLimitReached(search.count);
      const p = lattice.points[v];
      if (target !== null) return perCm * distance(p, target);
      return perCm * Math.max(0, toFrame(lattice, p.x, p.y) - lattice.rimInsetCm);
    },
  };
  return search;
}

/** The nodes of `nodes` but its last, marked: the inward part a road beyond its pick may not step back on. */
function marked(lattice: Lattice, nodes: readonly number[]): Uint8Array {
  const out = new Uint8Array(lattice.points.length);
  for (let k = 0; k < nodes.length - 1; k += 1) out[nodes[k]] = 1;
  return out;
}

/**
 * The way in to `pick` from any of `roots` (§4.2 S3 (5)): the least-cost one over all steps; the tree's own where the lattice has no
 * long steps or the search is cut at `limit`. `charged`: the nodes the search labelled.
 */
function wayIn(tree: PlazaTree, roots: readonly number[], pick: number, limit: number): { nodes: readonly number[]; middles: readonly number[]; charged: number } {
  const { lattice, prev } = tree;
  let charged = 0;
  if (lattice.long !== undefined) {
    const search = outwardHeuristic(lattice, lattice.points[pick], limit);
    try {
      const course = leastCourse(lattice, roots, [pick], search.h);
      if (course !== null) return { nodes: course.nodes, middles: course.middles, charged: search.count };
    } catch (e) {
      if (!(e instanceof WorkLimitReached)) throw e;
    }
    charged = search.count;
  }
  const nodes: number[] = [];
  for (let v = pick; v !== -1; v = prev[v]) nodes.push(v);
  return { nodes: nodes.reverse(), middles: [], charged };
}

/**
 * §4.2 S3 (4)'s bearing of a pick that asked for none (C-0603): the course that goes on along the radius from `centre` through
 * the pick, to the one rim node there, the inward nodes before the pick closed. Null, and `first` stands, where `first` (the
 * cheapest way out) ends under `RADIUS_ROOM_CM` from the pick; where the radius has no way or its search reaches `limit`; and
 * where it costs more than `RADIUS_DEARER` times as much as `first` for each metre of straight distance. `charged`: the nodes
 * its search labelled. `closed`: the nodes it may not take, where they are more than the inward ones.
 */
export function alongRadius(lattice: Lattice, inward: readonly number[], first: Course, centre: XY, limit: number, closed: Uint8Array = marked(lattice, inward)): { way: Course | null; charged: number } {
  const pick = inward[inward.length - 1];
  const p = lattice.points[pick];
  const room = distance(p, lattice.points[first.nodes[first.nodes.length - 1]]);
  if (room < RADIUS_ROOM_CM) return { way: null, charged: 0 };
  const end = rimAtBearing(lattice, p.x, p.y, bearingCdeg(p.x - centre.x, p.y - centre.y));
  const search = outwardHeuristic(lattice, lattice.points[end], limit);
  let out;
  try {
    out = leastCourse(lattice, [pick], [end], search.h, shutAt(closed));
  } catch (e) {
    if (e instanceof WorkLimitReached) return { way: null, charged: e.count };
    throw e;
  }
  if (out === null || out.cost * room > RADIUS_DEARER * first.cost * distance(p, lattice.points[end])) return { way: null, charged: search.count };
  return { way: out, charged: search.count };
}

/**
 * §4.2 S3 (5)'s gate routes for `picks` over the plaza-rooted `tree`: each the way in from its attach node to the pick
 * (`wayIn`), then heap A* beyond the pick to the frame, on along the pick's radius where it asks for no bearing (`alongRadius`).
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
    const inside = wayIn(tree, roots, pick.node, limit);
    const inward = inside.nodes;
    const attachIndex = roots.indexOf(inward[0]);
    charged += inside.charged;
    // Heap A* beyond the pick to the frame (to the rim node at the requested bearing when there is one).
    const req = pick.requestedBearingCdeg;
    const p0 = lattice.points[pick.node];
    const targets = req === undefined ? rim : [rimAtBearing(lattice, p0.x, p0.y, req)];
    const search = outwardHeuristic(lattice, req === undefined ? null : lattice.points[targets[0]], limit);
    let out;
    try {
      out = leastCourse(lattice, [pick.node], targets, search.h);
      // A spur at the pick (the outward path stepping back onto the inward part): solved again with the inward nodes
      // before the pick impassable, so the joined route is a simple path through the pick (C-0249).
      if (out !== null && revisits(inward, out.nodes)) out = leastCourse(lattice, [pick.node], targets, search.h, shutAt(marked(lattice, inward)));
    } catch (e) {
      if (e instanceof WorkLimitReached) {
        charged += e.count;
        unserved.push({ ordinal: pick.ordinal, code: 'work_cut', count: e.count, limit });
        continue;
      }
      throw e;
    }
    charged += search.count;
    if (out === null) {
      unserved.push({ ordinal: pick.ordinal, code: 'unserved', count: search.count, limit });
      continue;
    }
    const radius = req === undefined ? alongRadius(lattice, inward, out, opts.centre ?? { x: 0, y: 0 }, limit) : { way: null, charged: 0 };
    charged += radius.charged;
    const { nodes: outward, middles } = radius.way ?? out;
    const end = lattice.points[outward[outward.length - 1]];
    const bearing = req ?? bearingCdeg(end.x - p0.x, end.y - p0.y);
    const nodes = inward.concat(outward.slice(1));
    routes.push({
      ordinal: pick.ordinal,
      attach: lattice.costs.reservations[opts.reservation ?? 0].attach[attachIndex],
      attachIndex,
      nodes,
      middles: [...inside.middles, ...middles],
      pickAt: inward.length - 1,
      bearingCdeg: bearing,
      cost: costAlong(lattice, nodes),
      charged: inside.charged + search.count + radius.charged,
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
  const from = route.nodes[gateIndex + 1];
  const own = route.nodes[route.nodes.length - 1];
  const outside = shutAt(selected);
  const toOwn = outwardHeuristic(lattice, lattice.points[own], limit);
  const toAny = outwardHeuristic(lattice, null, limit);
  let out;
  try {
    out = leastCourse(lattice, [from], [own], toOwn.h, outside);
    if (out === null) out = leastCourse(lattice, [from], rimNodes(lattice), toAny.h, outside);
  } catch (e) {
    if (e instanceof WorkLimitReached) return null;
    throw e;
  }
  if (out === null) return null;
  const charged = toOwn.count + toAny.count;
  const outward = out.nodes;
  const end = lattice.points[outward[outward.length - 1]];
  const nodes = route.nodes.slice(0, gateIndex + 1).concat(outward);
  const kept = new Set(route.nodes.slice(0, gateIndex + 1));
  const middles = [...route.middles.filter((v) => kept.has(v)), ...out.middles];
  return {
    route: { ...route, nodes, middles, pickAt: Math.min(route.pickAt, gateIndex), bearingCdeg: bearingCdeg(end.x - gateAt.x, end.y - gateAt.y), cost: costAlong(lattice, nodes), charged: route.charged + charged },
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
 * nucleus, as `gateRoutes` takes it. The re-solve keeps the lattice's six directions (C-0604).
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
  const tree = plazaTree({ ...lattice, long: undefined, graph: { ...g, weights } });
  const solved = gateRoutes(tree, [pick], centre === undefined ? { nodeLimit: limit } : { nodeLimit: limit, centre });
  return { routes: solved.routes, unserved: solved.unserved, charged: tree.settled + solved.charged };
}
