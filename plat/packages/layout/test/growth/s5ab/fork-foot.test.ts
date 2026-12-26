// A road that parts out in the open knows the foot of the last wall too (M0-c-04 S23, LINE 4; §4.4 S5b; J897): its search runs over the
// ground 45 m or more from that wall first, and over all of it only where the first finds nothing. On the hand town whose one main road
// runs due east, its frame open in the west alone and the ground south of the wall shut, so that every way there passes north of it.
import { describe, expect, it } from 'vitest';
import { mainRoadsStep, mainRoadStream, type GrowthState, type MainRoad } from '../../../src/index.js';
import { EVERY_50_M, handTown } from './hand-town.js';
import { insideRing, ringDist } from './support.js';

type XY = { x: number; y: number };
const FOOT = 4_500;
const bearing = (p: XY): number => ((Math.atan2(p.y, p.x) * 180) / Math.PI + 360) % 360;
const gap = (a: number, b: number): number => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

/** The forked roads of the last stage where, 20 degrees to either side of north, only the first 44 m outside the wall are open and, with `far`, a band from 120 to 220 m off it. */
function forks(far: boolean): { state: GrowthState; roads: MainRoad[] } {
  const { state } = handTown(EVERY_50_M, 700);
  const { rim, points, graph: g } = state.slice.lattice;
  const wall = state.stages[0].wall ?? [];
  rim.forEach((v, i) => {
    if (v === 1 && gap(bearing(points[i]), 180) > 20) rim[i] = 0;
  });
  const shut = (p: XY): boolean => {
    if (insideRing(wall, p)) return false;
    if (gap(bearing(p), 270) < 20) return true;
    const off = ringDist(p, wall);
    return gap(bearing(p), 90) < 20 && off > 4_400 && !(far && off > 12_000 && off < 22_000);
  };
  for (let u = 0; u < g.n; u += 1) for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) if (shut(points[u]) || shut(points[g.targets[e]])) g.weights[e] = Infinity;
  const m = mainRoadsStep(state, 2, mainRoadStream(state.slice));
  if (!m.ok) throw new Error(`fork-foot.test: ${m.code} ${m.detail}`);
  return { state, roads: m.value.roads.filter((r) => r.forked) };
}
const inFoot = (state: GrowthState, r: MainRoad): number => r.nodes.filter((v) => ringDist(state.slice.lattice.points[v], state.stages[0].wall ?? []) < FOOT).length;
const lengthOf = (r: MainRoad): number => r.points.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - r.points[i].x, p.y - r.points[i].y), 0);

describe('a fork off the foot of the last wall', { timeout: 120_000 }, () => {
  it('where the only way runs along the wall the fork is laid all the same; where one runs off its foot that is taken, though the one along it is shorter', () => {
    const along = forks(false);
    expect(along.roads).toHaveLength(1);
    expect(inFoot(along.state, along.roads[0])).toBeGreaterThan(10);
    const off = forks(true);
    expect(off.roads).toHaveLength(1);
    expect(inFoot(off.state, off.roads[0])).toBe(0);
    // Both ways were open to that one: the first town's is the shorter.
    expect(lengthOf(off.roads[0])).toBeGreaterThan(lengthOf(along.roads[0]) + 1_000);
    // Both leave the standing road at the same side and come to the same side of the frame.
    for (const { roads } of [along, off]) expect(gap(bearing(roads[0].points[roads[0].points.length - 1]), 180)).toBeLessThan(21);
    // A first search that finds nothing is told nowhere; the forks' searches are not the router's.
    expect(off.state.report.rungs).toEqual([]);
  });
});
