p='/home/user/maps-architecture/plat/packages/layout/src/backbone/stage.ts'
s=open(p,encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("""//   its foot there; where the edge lies farther along that last edge than two lattice steps, the road turns to the side
//   nearest to it (`frameEnds`, c-03 S7);
// * a road that has come to the map's edge leaves the map there: its course is cut at its first rim node, or where a
//   long run beside the edge begins (`toEdge`, c-03 S7); where water lies before the edge there, at the first of its next few nodes
//   beside the edge that has a dry way to it (c-03 S8);
""","""//   its foot there; where the edge lies farther along that last edge than two lattice steps, the road turns to the side
//   nearest to it, and where that is more than a step and a half away too, at a slant (`frameEnds`, c-03 S7, S12);
// * a road that has come to the map's edge leaves the map there: its course is cut at its first rim node or, where its way there
//   from its first node within 60 m of the edge is longer than 75 m, at that node (`toEdge`, c-03 S7, S12); where water lies before
//   the edge at the cut, at the first of all its next nodes at the edge that has a dry way to it (c-03 S8, S12);
""")
a=s.index("/** A road so many lattice steps from the frame or nearer runs beside it (see `toEdge`). */")
b=s.index("/** Farther than this many lattice steps along its last edge a road does not run on to the frame")
s=s[:a]+"""/** A road whose node stands so near to the frame (cm), or on the rim, has come to the map's edge (see `toEdge`): our own choice. */
const AT_EDGE_CM = 6_000;
/** A longer way than this (cm) from there to the rim runs along the map's border, for straight out it is at most some 70 m: our own choice. */
const WAY_OUT_CM = 7_500;

/**
 * A road that has come to the map's edge leaves the map there (c-03 S7, S12): an outer course up to its first rim node. But where its way
 * along its nodes from its first one at the edge (on the rim, or within `AT_EDGE_CM` of the frame) to that rim node, or to its end where it
 * has none, is longer than `WAY_OUT_CM`, it would run along the border, and it is cut at that first node at the edge. Both are counted
 * from its first node that is not at the edge, where there is one: a road that begins at the edge may go in and come out elsewhere.
 * Where water lies before the frame at the cut (`frameEnds`, read from the node before; c-03 S8), the road goes on to the first of all its
 * next nodes at the edge with a dry way to the frame; where there is none, it ends at that rim node, or at the cut where it has none.
 * The first `keep` nodes, what the gate holds, always stay.
 */
export function toEdge(nodes: readonly number[], lattice: Lattice, keep: number): number[] {
  const { points, rim, frame: f, spacingCm } = lattice;
  const atEdge = (n: number): boolean => rim[n] === 1 || Math.min(points[n].x - f.minX, f.maxX - points[n].x, points[n].y - f.minY, f.maxY - points[n].y) <= AT_EDGE_CM;
  const inner = Math.max(0, nodes.findIndex((n) => !atEdge(n)));
  const near = nodes.findIndex((n, i) => i >= inner && atEdge(n));
  if (near === -1) return [...nodes];
  const first = nodes.findIndex((n, i) => i >= inner && rim[n] === 1);
  let way = 0;
  for (let i = near + 1; i <= (first === -1 ? nodes.length - 1 : first); i += 1) way += Math.sqrt(d2(points[nodes[i - 1]], points[nodes[i]]));
  const at = way > WAY_OUT_CM ? near : first;
  if (at === -1) return [...nodes];
  const cut = Math.max(at, keep - 1);
  const ring = [{ x: f.minX, y: f.minY }, { x: f.maxX, y: f.minY }, { x: f.maxX, y: f.maxY }, { x: f.minX, y: f.maxY }] as LatticePoint[];
  const dry = (i: number): boolean => {
    const last = points[nodes[i]];
    const ends = frameEnds(points[nodes[Math.max(0, i - 1)]], last, ring, spacingCm);
    return ends.length === 0 || ends.some((e) => !lattice.costs.water.faces.some((r) => segmentMeetsRing(r, last, e.at)));
  };
  for (let i = cut; i < nodes.length; i += 1) if ((i === cut || atEdge(nodes[i])) && dry(i)) return nodes.slice(0, i + 1);
  return nodes.slice(0, Math.max(cut, first) + 1);
}

"""+s[b:]
r("""const FRAME_RUN_STEPS = 2;

""","""const FRAME_RUN_STEPS = 2;
/** A rim node stands nearer to the frame than this many lattice steps; what ends farther in is a road cut before the rim (`toEdge`). */
const OFF_RIM_STEPS = 1.5;
/** So many times its distance from the frame such a road goes on along the side at most, straight on (30 degrees to the side) or turned (`ASLANT`, 30.5). */
const ALONG = 2;
const ASLANT = 1.7;

""")
r(""" * (nearer, or the foot of a node that lies outside the frame). First the point straight on along its last edge, where that is at
 * most `FRAME_RUN_STEPS` lattice steps away (an edge nearly along the frame would lead the road along the map's border, 4 km on
 * one town), then the foot on the side nearest to it. None where the node stands on the frame.
 */""",""" * (nearer, or the foot of a node that lies outside the frame). First the point straight on along its last edge, where that is at
 * most `FRAME_RUN_STEPS` lattice steps away (an edge nearly along the frame would lead the road along the map's border, 4 km on
 * one town), then the foot on the side nearest to it. Where that side is more than `OFF_RIM_STEPS` steps away the road leaves at a slant
 * and does not turn square to the side (c-03 S12): the point straight on is the first too where it lies on that same side at most `ALONG`
 * times as far as the side; where it is farther, the foot moved on along the side in the road's direction by `ASLANT` times the distance
 * to it, no farther than the frame's corner; the foot itself comes after either. None where the node stands on the frame.
 */""")
r("""  const ends = on === null || far(on) === 0 || far(on) > FRAME_RUN_STEPS * spacingCm || (on.x === side.x && on.y === side.y) ? [side] : [on, side];
  return ends.map((at)""","""  let ahead = on === null || far(on) === 0 || (on.x === side.x && on.y === side.y) ? null : on;
  if (d !== null && ahead !== null && far(ahead) > FRAME_RUN_STEPS * spacingCm) {
    const sameSide = side.x === last.x ? ahead.y === side.y : ahead.x === side.x;
    if (far(side) <= OFF_RIM_STEPS * spacingCm) ahead = null;
    else if (!sameSide || far(ahead) > ALONG * far(side)) ahead = aslant(last, side, d, xs, ys);
  }
  const ends = ahead === null ? [side] : [ahead, side];
  return ends.map((at)""")
r('''/** A way over the ground longer than this many times the straight line to where it ends goes round (see `rimByGround`). */
''','''/** The place that a road along `d` turns to where straight on is far: `side`, the foot of `last` on a side of the frame, moved on along that side in the road's direction, no farther than the corner. None for a road square to it. */
function aslant(last: LatticePoint, side: LatticePoint, d: { readonly x: number; readonly y: number }, xs: readonly number[], ys: readonly number[]): LatticePoint | null {
  const x = side.x - last.x;
  const y = side.y - last.y;
  const turn = ASLANT * Math.sign(x * d.y - y * d.x);
  if (turn === 0) return null;
  const within = (v: number, of: readonly number[]): number => Math.min(Math.max(Math.round(v), Math.min(...of)), Math.max(...of));
  return { x: within(side.x - turn * y, xs), y: within(side.y + turn * x, ys) } as LatticePoint;
}

/** A way over the ground longer than this many times the straight line to where it ends goes round (see `rimByGround`). */
''')
open(p,'w',encoding='utf-8').write(s)
