p='/home/user/maps-architecture/plat/packages/layout/src/siting/routes.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a)
    s=s.replace(a,b)
rep("""// nodes with S4's cost function (§4.3). The pick's bearing, when none was requested, is the least-cost outward
// direction from the pick to the frame: the direction to the rim node the A* reaches. route.nodes is charged (§5.1 (5),
// C-0085): the tree's settled nodes (`PlazaTree.settled`) and every node each A* labels (`charged`); a route whose search reaches the counter's limit
// takes F-ROUTE's `unserved` rung, reported `work_cut` with the count, as does a route with no path (`unserved`).
""","""// nodes with S4's cost function (§4.3). A pick with no requested bearing leaves by the cheapest way out of all the rim's, and,
// where that way ends `RADIUS_ROOM_CM` or more from the pick, on along its own radius instead (`alongRadius`, C-0603): the
// frame is a square, so the cheapest way alone sends every road due north, east, south or west. The route's bearing is the
// direction from the pick to the rim node it ends at, or the requested one. route.nodes is charged (§5.1 (5),
// C-0085): the tree's settled nodes (`PlazaTree.settled`) and every node each A* labels (`charged`); a route whose first search
// reaches the counter's limit takes F-ROUTE's `unserved` rung, reported `work_cut` with the count, as does a route with no
// path (`unserved`); the search along the radius refuses nothing.
""")
rep("import { bearingCdeg, PI, type XY } from './geom.js';","import { bearingCdeg, distToSegment, PI, type XY } from './geom.js';") if False else None
rep("""/** The routes' options: route.nodes' per-route limit (§5.1 (5); default unbounded) and the plaza's attach points. */
export interface RouteOptions {
  nodeLimit?: number;
  reservation?: number;
}
""","""/** The open ground (cm) a road needs beyond its pick to go on along its radius: under it a direction means nothing. */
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
""")
rep("import { astar, dijkstraTree, dmath } from '@plat/kernel';","import { astar, dijkstraTree, dmath, type LatticePoint } from '@plat/kernel';")
rep("""/**
 * §4.2 S3 (5)'s gate routes for `picks` over the plaza-rooted `tree`: each the tree path from its attach node to the
 * pick, then heap A* beyond the pick to the frame. Returns the solved routes in pick order and the unserved ones.
 */""","""/** The straight distance between two lattice nodes (cm). */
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
  const taken = out.ok && out.value.cost * room <= RADIUS_DEARER * first.cost * straight(lattice, pick, end);
  return { way: taken ? out.value : null, charged: search.count };
}

/**
 * §4.2 S3 (5)'s gate routes for `picks` over the plaza-rooted `tree`: each the tree path from its attach node to the
 * pick, then heap A* beyond the pick to the frame, on along the pick's radius where it asks for no bearing (`alongRadius`).
 * Returns the solved routes in pick order and the unserved ones.
 */""")
rep("""    charged += search.count;
    if (!out.ok) {
      unserved.push({ ordinal: pick.ordinal, code: 'unserved', count: search.count, limit });
      continue;
    }
    const outward = out.value.nodes;
    const end""","""    charged += search.count;
    if (!out.ok) {
      unserved.push({ ordinal: pick.ordinal, code: 'unserved', count: search.count, limit });
      continue;
    }
    const radius = req === undefined ? alongRadius(lattice, inward, out.value, opts.centre ?? { x: 0, y: 0 }, limit) : { way: null, charged: 0 };
    charged += radius.charged;
    const { nodes: outward, cost } = radius.way ?? out.value;
    const end""")
rep("""      cost: tree.dist[pick.node] + out.value.cost,
      charged: search.count,""","""      cost: tree.dist[pick.node] + cost,
      charged: search.count + radius.charged,""")
rep(""" * so the road leaves the walled stage once, at its gate. The inward part up to the gate is kept; the bearing becomes
 * the direction from the gate to the rim node reached. Null when no such path exists or the search reaches `limit`.
 */""",""" * so the road leaves the walled stage once, at its gate. It keeps the rim node it ended at (C-0603); where no path leads
 * there outside the stage, it goes to the nearest of all rim nodes. The inward part up to the gate is kept; the bearing
 * becomes the direction from the gate to the rim node reached. Null when no such path exists or a search reaches `limit`.
 */""")
rep("""  const targets = rimNodes(lattice);
  const search = outwardHeuristic(lattice, null, limit);
  let out;
  try {
    out = astar(blockedGraph(lattice, selected), from, targets, search.h);
  } catch (e) {
    if (e instanceof WorkLimitReached) return null;
    throw e;
  }
  if (!out.ok) return null;
""","""  const own = route.nodes[route.nodes.length - 1];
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
""")
rep("cost, charged: route.charged + search.count },\n    charged: search.count,","cost, charged: route.charged + charged },\n    charged,")
rep("""selected: Uint8Array, limit = Infinity, shut: readonly (readonly [number, number])[] = []): {""","""selected: Uint8Array, limit = Infinity, shut: readonly (readonly [number, number])[] = [], centre?: LatticePoint): {""")
rep("const solved = gateRoutes(tree, [pick], { nodeLimit: limit });","const solved = gateRoutes(tree, [pick], centre === undefined ? { nodeLimit: limit } : { nodeLimit: limit, centre });")
rep("""gate of this route found no point clear of a shore, dry edges the deck rule alone would leave open (C-0601).
 */""","""gate of this route found no point clear of a shore, dry edges the deck rule alone would leave open (C-0601). `centre` is the
 * nucleus, as `gateRoutes` takes it.
 */""")
open(p,'w').write(s)
