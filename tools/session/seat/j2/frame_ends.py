"""python3 frame_ends.py <worktree>: where a road ends at the map's edge (N-s7-1, N-s7-2): backbone/stage.ts and growth/mainRoads.ts"""
import sys
W=sys.argv[1]+'/plat/packages/layout/src/'
def ed(f,pairs):
    p=W+f; t=open(p,encoding='utf-8').read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:100]); t=t.replace(a,b)
    open(p,'w',encoding='utf-8').write(t)
ed('backbone/stage.ts',[
("""/**
 * Where a through-road that comes from `prev` to its last lattice node `last` ends at the frame (c-03 S7): `at` on the
 * frame, and whether that is a point `beyond` the node (1 m or more on along its last edge) or takes the node's place (nearer,
 * or the foot of a node that lies outside the frame). Null where the road ends at the node as it is.
 */
export function frameEnd(prev: LatticePoint, last: LatticePoint, frame: readonly LatticePoint[]): { readonly at: LatticePoint; readonly beyond: boolean } | null {
""","""/** Farther than this many lattice steps along its last edge a road does not run on to the frame: it turns to the side nearest to it. */
const FRAME_RUN_STEPS = 2;

/**
 * The places where a road that comes from `prev` to its last lattice node `last` may end at the frame, the first choice first
 * (c-03 S7): `at` on the frame, and whether that is a point `beyond` the node (1 m or more on) or takes the node's place
 * (nearer, or the foot of a node that lies outside the frame). First the point straight on along its last edge, where that is at
 * most `FRAME_RUN_STEPS` lattice steps away (an edge nearly along the frame would lead the road along the map's border, 4 km on
 * one town), then the foot on the side nearest to it. None where the node stands on the frame.
 */
export function frameEnds(prev: LatticePoint, last: LatticePoint, frame: readonly LatticePoint[], spacingCm: number): { readonly at: LatticePoint; readonly beyond: boolean }[] {
"""),
("""  if (foot.x !== last.x || foot.y !== last.y) return { at: foot, beyond: false };
  const d = unitOf({ x: last.x - prev.x, y: last.y - prev.y });
  const f = d === null ? null : toFrame(last, d, frame);
  if (f === null) return null;
  const at = { x: Math.round(f.x), y: Math.round(f.y) } as LatticePoint;
  if (at.x === last.x && at.y === last.y) return null;
  return { at, beyond: Math.abs(at.x - last.x) >= FRAME_REACH_CM || Math.abs(at.y - last.y) >= FRAME_REACH_CM };
}
""","""  if (foot.x !== last.x || foot.y !== last.y) return [{ at: foot, beyond: false }];
  const sides = [{ x: Math.min(...xs), y: last.y }, { x: Math.max(...xs), y: last.y }, { x: last.x, y: Math.min(...ys) }, { x: last.x, y: Math.max(...ys) }] as LatticePoint[];
  const far = (p: LatticePoint): number => Math.hypot(p.x - last.x, p.y - last.y);
  const side = sides.reduce((a, b) => (far(b) < far(a) ? b : a));
  if (far(side) === 0) return [];
  const d = unitOf({ x: last.x - prev.x, y: last.y - prev.y });
  const f = d === null ? null : toFrame(last, d, frame);
  const on = f === null ? null : ({ x: Math.round(f.x), y: Math.round(f.y) } as LatticePoint);
  const ends = on === null || far(on) === 0 || far(on) > FRAME_RUN_STEPS * spacingCm || (on.x === side.x && on.y === side.y) ? [side] : [on, side];
  return ends.map((at) => ({ at, beyond: Math.abs(at.x - last.x) >= FRAME_REACH_CM || Math.abs(at.y - last.y) >= FRAME_REACH_CM }));
}
"""),
("""      const end = frameEnd(prev.at, last.at, site.frameRing);
      if (end !== null && !faces.some((ring) => segmentMeetsRing(ring, last.at, end.at))) {
""","""      const end = frameEnds(prev.at, last.at, site.frameRing, lattice.spacingCm).find((e) => !faces.some((ring) => segmentMeetsRing(ring, last.at, e.at)));
      if (end !== undefined) {
"""),
("//   its foot there (`frameEnd`, c-03 S7);","//   its foot there (`frameEnds`, c-03 S7);"),
])
ed('growth/mainRoads.ts',[
("""    const d = unitOf({ x: last.x - prev.x, y: last.y - prev.y });
    const f = d === null ? null : toFrame(last, d, site.frameRing);
    if (f !== null && (Math.abs(f.x - last.x) >= 100 || Math.abs(f.y - last.y) >= 100)) {
      line.push({ x: Math.round(f.x), y: Math.round(f.y) } as LatticePoint);
      held.push(true);
    }
""","""    // The frame's point as S4 takes it (c-03 S7): straight on where that is near, else on the side nearest to the node.
    const end = frameEnds(prev, last, site.frameRing, lattice.spacingCm).find((e) => !lattice.costs.water.faces.some((r) => segmentMeetsRing(r, last, e.at)));
    if (end?.beyond === true) {
      line.push(end.at);
      held.push(true);
    } else if (end !== undefined) line[line.length - 1] = end.at;
"""),
])
ed('growth/mainRoads.ts',[
("import { heightsOf, type S4Output } from '../backbone/stage.js';","import { frameEnds, heightsOf, type S4Output } from '../backbone/stage.js';"),
("import { stripWidths, toFrame, traceLine } from '../enceinte/strips.js';","import { stripWidths, traceLine } from '../enceinte/strips.js';"),
("import { angularGap, bearingCdeg, distToSegment2, insideRing, quot, segmentsMeet } from '../siting/geom.js';","import { angularGap, bearingCdeg, distToSegment2, insideRing, quot, segmentMeetsRing, segmentsMeet } from '../siting/geom.js';"),
])
ed('backbone/stage.ts',[
("""/**
 * The rim node nearest to the node `end` among those that the ground alone reaches from `from` (c-03 S7): over open edges
 * inside `mask`, none of them along a deck. On a tie the lower index; −1 where it reaches none.
 */
export function rimByGround(rg: RouteGraph, from: number, end: number, mask: Uint8Array): number {
""","""/**
 * The rim node nearest to the node `end` among those that the ground alone reaches from `from` (c-03 S7): over open edges
 * inside `mask`, none of them along a deck. A node from which the last metres to the frame are `dry` goes before one from
 * which they are water, where the road would end short of the map's edge. On a tie the lower index; −1 where it reaches none.
 */
export function rimByGround(rg: RouteGraph, from: number, end: number, mask: Uint8Array, dry: (node: number) => boolean = () => true): number {
"""),
("""  let best = -1;
  let bd = Infinity;
  for (let q = 0; q < queue.length; q += 1) {
    const u = queue[q];
    if (rim[u] === 1) {
""","""  let best = -1;
  let bd = Infinity;
  let bestDry = false;
  for (let q = 0; q < queue.length; q += 1) {
    const u = queue[q];
    if (rim[u] === 1) {
      const onLand = dry(u);
"""),
("""      if (d < bd || (d === bd && u < best)) {
        bd = d;
        best = u;
      }
""","""      if (onLand === bestDry ? d < bd || (d === bd && u < best) : onLand) {
        bd = d;
        best = u;
        bestDry = onLand;
      }
"""),
("""    const bank = rimByGround(rg, from, own, mask);
""","""    const dryAt = (u: number): boolean => frameEnds(pts[u], pts[u], site.frameRing, lattice.spacingCm).every((e) => !faces.some((ring) => segmentMeetsRing(ring, pts[u], e.at)));
    const bank = rimByGround(rg, from, own, mask, dryAt);
"""),
])
ed('backbone/stage.ts',[
("""/** Farther than this many lattice steps along its last edge a road does not run on to the frame: it turns to the side nearest to it. */
""","""/** A road so many lattice steps from the frame or nearer runs beside it (see `toEdge`). */
const BESIDE_STEPS = 2;
/** More nodes than this beside the frame at a road's end are a run along the map's border, not the way out. */
const BESIDE_NODES = 8;

/**
 * A road that has come to the map's edge leaves the map there (c-03 S7): an outer course up to its first rim node; or, where its
 * end runs beside the frame for more than `BESIDE_NODES` nodes, up to the first of them. Else a road whose own end lies
 * farther along the border would run to it along the border. The first `keep` nodes, the gate's held corridor, always stay.
 */
export function toEdge(nodes: readonly number[], lattice: Lattice, keep: number): number[] {
  const { points, rim, frame: f, spacingCm } = lattice;
  const beside = (n: number): boolean => Math.min(points[n].x - f.minX, f.maxX - points[n].x, points[n].y - f.minY, f.maxY - points[n].y) <= BESIDE_STEPS * spacingCm;
  let run = nodes.length;
  while (run > 0 && beside(nodes[run - 1])) run -= 1;
  const first = nodes.findIndex((n) => rim[n] === 1);
  const at = nodes.length - run > BESIDE_NODES ? Math.min(run, first === -1 ? run : first) : first;
  return at === -1 ? [...nodes] : nodes.slice(0, Math.max(at + 1, keep));
}

/** Farther than this many lattice steps along its last edge a road does not run on to the frame: it turns to the side nearest to it. */
"""),
("""    const outNodes = outward === null ? null : simple([...r.nodes.slice(gi + 1, outFrom), ...outward.nodes], outward.class, `${gate.id}/out`);
""","""    const outer = outward === null ? null : simple([...r.nodes.slice(gi + 1, outFrom), ...outward.nodes], outward.class, `${gate.id}/out`);
    const outNodes = outer === null ? null : toEdge(outer, lattice, WAY_SPAN_NODES);
"""),
])
ed('growth/mainRoads.ts',[
("""    const outward = (): number[] | null => search([v], [rimAtBearing(lattice, pick.at.x, pick.at.y, pick.bearingCdeg)], outside, 'out') ?? search([v], rims, outside, 'out-frame');
""","""    const outward = (): number[] | null => {
      const r = search([v], [rimAtBearing(lattice, pick.at.x, pick.at.y, pick.bearingCdeg)], outside, 'out') ?? search([v], rims, outside, 'out-frame');
      return r === null ? null : toEdge(r, lattice, WAY_SPAN_NODES);
    };
"""),
("import { frameEnds, heightsOf, type S4Output } from '../backbone/stage.js';","import { frameEnds, heightsOf, toEdge, type S4Output } from '../backbone/stage.js';"),
])
t=open(W+'backbone/stage.ts',encoding='utf-8').read(); a="  const far = (p: LatticePoint): number => Math.hypot(p.x - last.x, p.y - last.y);\n"; assert t.count(a)==1
t=t.replace(a,"  const far = (p: LatticePoint): number => Math.sqrt((p.x - last.x) * (p.x - last.x) + (p.y - last.y) * (p.y - last.y));\n"); open(W+'backbone/stage.ts','w',encoding='utf-8').write(t)
ed('backbone/stage.ts',[("import type { Gate as SliceGate, GateRoute, S3Slice, Site } from '../siting/types.js';","import type { Gate as SliceGate, GateRoute, Lattice, S3Slice, Site } from '../siting/types.js';")])
print('ok')
