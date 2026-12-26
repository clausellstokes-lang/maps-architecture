R='/home/user/maps-architecture/plat/packages/layout/src/'
f=R+'pipeline/base.ts'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r("input.state.stages.findLast((st) => st.wall !== null)?.trace","[...input.state.stages].reverse().find((st) => st.wall !== null)?.trace")
r("import { baseEnceinte, ENCEINTE_STRATEGY_ID } from '../enceinte/trace.js';\n","import { baseEnceinte, ENCEINTE_STRATEGY_ID } from '../enceinte/trace.js';\nimport { waterRings } from '../enceinte/water.js';\n")
open(f,'w').write(s)
f=R+'growth/mainRoads.ts'; s=open(f).read()
r("""/** And at least so far from the frame's nearest side (cm), where a standing road has such a place. */""","""/** And at least so far from the frame's nearest side (cm), where that road has such a place. */""")
r(""" * `FORK_OUT_CM` or more beyond the edge along the standing roads and, where any does, `FORK_OFF_FRAME_CM` or more from the
 * frame's nearest side. Its price""",""" * `FORK_OUT_CM` or more beyond the edge along the standing roads and, where any of its own road does, `FORK_OFF_FRAME_CM` or more
 * from the frame's nearest side. Its price""")
r("""  const inFrame = starts.filter(({ from }) => {
    const { at } = ctx.cand[from];
    return Math.min(at.x - f.minX, f.maxX - at.x, at.y - f.minY, f.maxY - at.y) >= FORK_OFF_FRAME_CM;
  });
  return { starts: inFrame.length > 0 ? inFrame : starts, beside: own.map(([node]) => node) };
}
""","""  const inFrame = ({ from }: ForkStart): boolean => {
    const { at } = ctx.cand[from];
    return Math.min(at.x - f.minX, f.maxX - at.x, at.y - f.minY, f.maxY - at.y) >= FORK_OFF_FRAME_CM;
  };
  // Asked road by road: one that has no start so far from the frame keeps those it has.
  const wayOf = ({ from }: ForkStart): Id => ctx.cand[from].way;
  const some = new Set(starts.filter(inFrame).map(wayOf));
  return { starts: starts.filter((s) => inFrame(s) || !some.has(wayOf(s))), beside: own.map(([node]) => node) };
}

/**
 * The node of the frame a fork is led to: of `ends` those the open steps lead to from `starts`, and of these the one nearest to the
 * node `at` (ties: the lower node); −1 where they lead to none. A long step is open where the short ones beside it are, so those
 * alone are walked. File-level, for its unit fixtures.
 */
export function nearestReached(lattice: Lattice, starts: readonly number[], factor: StepFactor, ends: readonly number[], at: number): number {
  const { offsets, targets, weights } = lattice.graph;
  const seen = new Uint8Array(lattice.points.length);
  const stack = [...starts];
  for (const v of starts) seen[v] = 1;
  while (stack.length > 0) {
    const u = stack.pop() as number;
    for (let e = offsets[u]; e < offsets[u + 1]; e += 1) {
      const v = targets[e];
      if (seen[v] === 1 || !(weights[e] < Infinity && factor(e, u, v) < Infinity)) continue;
      seen[v] = 1;
      stack.push(v);
    }
  }
  let best = -1;
  let bestD = Infinity;
  for (const v of ends) {
    if (seen[v] !== 1) continue;
    const d = d2(lattice.points[v], lattice.points[at]);
    if (d < bestD || (d === bestD && v < best)) {
      best = v;
      bestD = d;
    }
  }
  return best;
}
""")
r("""  /** The course from a standing road out in the open to the frame at the pick's bearing, or null: no start, no way, no lawful line. */""","""  /** The course from a standing road out in the open to the frame by the pick's bearing, beside no road where the bearing's own node is not reached; or null: no start, no way, no lawful line. */""")
r("""    const { course, labelled } = forkCourse(lattice, free, rimAtBearing(lattice, pick.at.x, pick.at.y, pick.bearingCdeg), openGround, limit);
""","""    const bearing = rimAtBearing(lattice, pick.at.x, pick.at.y, pick.bearingCdeg);
    const to = nearestReached(lattice, free.map((s) => s.node), openGround, rims.filter((v) => v === bearing || beside[v] !== 1), bearing);
    if (to === -1) return null;
    const { course, labelled } = forkCourse(lattice, free, to, openGround, limit);
""")
r("""        r = shut ? { why: 'invalid', faults: ['way'] }""","""        // By a pick on closed ground, at the foot of the wall, a road would come back to the wall and pass it at no gate.
        r = shut || (c.outside && starts.length > 0) ? { why: 'invalid', faults: ['way'] }""")
r(""" * Each pick's course (S5b; see the header), in pick order. An unwalled stage's candidate is first laid forked (`forked`), and
 * only where that gives no road by the candidate itself (`attempt`):""",""" * Each pick's course (S5b; see the header), in pick order. An unwalled stage's candidate is first laid forked (`forked`), and
 * only where that gives no road by the candidate itself (`attempt`), but never by one on closed ground (`MainRoadPick.outside`) where
 * the stage has places to fork at, for that one stands at the wall's foot: its try has failed (`invalid`, `way`). By the candidate:""")
r(""" * bridge's road carries the stage over them. They and the bounding rivers count as the lattice's rim, from which the level set fills
 * its pockets: one that holds such a node, as between the wall and a suburb beyond the river, stays out of the stage.
 */""",""" * bridge's road carries the stage over them. They and the bounding rivers count as the lattice's rim, from which the level set fills
 * its pockets: one that holds such a node, as between the wall and a suburb beyond the river, stays out of the stage. But a standing
 * road that leads over to land of the stage keeps its own nodes on the way there, on the quay and over the water: they are neither
 * closed nor rim, so that the town beyond hangs on the town by its bridge (Q367).
 */""")
r("""  const rim = lattice.rim.slice();
  for (let i = 0; i < room.length; i += 1) {
    if (bank.wet[i] === 1) rim[i] = 1;
    if (lattice.water[i] === 1 || state.enclosure[i] === 1) continue;
    const onQuay = bank.own[i] === 1 && bank.off[i] < near""","""  const rim = lattice.rim.slice();
  const over = new Set(standingCourses(state).flatMap(({ nodes }) => wayOver(state, bank, nodes, (v) => lattice.water[v] === 0 && long?.nodes[v] !== 1) ?? []));
  for (let i = 0; i < room.length; i += 1) {
    if (over.has(i)) continue;
    if (bank.wet[i] === 1) rim[i] = 1;
    if (lattice.water[i] === 1 || state.enclosure[i] === 1) continue;
    const onQuay = bank.own[i] === 1 && bank.off[i] < near""")
r("""/**
 * The lattice an unwalled stage after a wall lays""","""/**
 * The nodes of a road between its last one in the enclosure and the first after it that is land (`land`) on another bank than the
 * plaza's, a bounding river's far side; null where the road never leaves the enclosure or comes to no such node.
 */
function wayOver(state: GrowthState, bank: Bank, nodes: readonly number[], land: (v: number) => boolean): readonly number[] | null {
  let out = -1;
  nodes.forEach((v, i) => {
    if (state.enclosure[v] === 1) out = i;
  });
  const far = out === -1 ? -1 : nodes.findIndex((v, i) => i > out && bank.own[v] !== 1 && land(v));
  return far === -1 ? null : nodes.slice(out + 1, far);
}

/**
 * The lattice an unwalled stage after a wall lays""")
r(""" *   * THE ROADS (./boundary.ts): those that leave the enclosure, ranked, each with its weight and its reach; the field from them.
""",""" *   * THE ROADS (./boundary.ts): those that leave the enclosure, ranked, each with its weight and its reach; the field from them.
 *     Where a river bounds the wall, the first of the order that leads over it to land of the stage stands second at the latest: it
 *     changes places with the second (J897 (1)).
""")
r("""  const fall = even(cells.pair('gateLaw', 'outsideFall'), roadDraw[0]);
""","""  const { bankLater: bank } = state.slice;
  const over = bank === null ? -1 : order.findIndex((i) => wayOver(state, bank, courses[i].nodes, (v) => lattice.water[v] === 0) !== null);
  if (over > 1) [order[1], order[over]] = [order[over], order[1]];
  const fall = even(cells.pair('gateLaw', 'outsideFall'), roadDraw[0]);
""")
open(f,'w').write(s)
