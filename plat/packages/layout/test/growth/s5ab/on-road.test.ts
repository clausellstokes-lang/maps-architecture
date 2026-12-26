// A later main road may end on a standing main road (M0-c-04 S17, LINE 2; §4.4 S5b; Q300, Q361 (a), Q330): where none of its pick's
// places has a way of its own to the frame, or where its way runs side by side with a standing main road and no other ground is left. It
// ends in a T on a vertex of that road, outside the edge and 60 m or more from it, more than 100 m from every gate, 8 m or more from
// every junction, met at 30 degrees or more. On a town by hand; what a case shuts off is said to the router, for a place that no way
// leads on from when the stage begins is offered to no pick. The named towns: beside-towns-*.test.ts.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { rowKey, rowsOn, isVertexLive } from '@plat/kernel';
import { mainRoadsStep, mainRoadStream, traceStep, type GrowthStage, type MainRoad } from '../../../src/index.js';
import { roadFault, smoothestLawful, type Seg } from '../../../src/growth/mainRoads.js';
import { angleAtEnd, off, runM, stoodBefore, type XY } from './beside.js';
import { gateTown, type GateTown, type Strip } from './hand-town.js';
import { GROUND, P, ringDist, verticesWith } from './support.js';

/** The searches S5b made for a way on, by the outside node each began on, `fail` making one find nothing; `forks` off: the stage has no place to fork at. */
const router: { fail: (from: number) => boolean; asked: number[]; forks: boolean } = vi.hoisted(() => ({ fail: () => false, asked: [], forks: true }));
afterEach(() => {
  router.fail = () => false;
  router.asked = [];
  router.forks = true;
});
vi.mock('../../../src/siting/geom.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/siting/geom.js')>();
  return { ...real, quot: (...a: Parameters<typeof real.quot>): number => (!router.forks && a[3] === 'cost per cm' ? Infinity : real.quot(...a)) };
});
vi.mock('../../../src/backbone/route.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/backbone/route.js')>();
  return {
    ...real,
    routeLadder: (...a: Parameters<typeof real.routeLadder>): ReturnType<typeof real.routeLadder> => {
      if (!/^s5b:.*\/out/.test(a[3].route ?? '')) return real.routeLadder(...a);
      if (router.asked[router.asked.length - 1] !== a[1][0]) router.asked.push(a[1][0]);
      if (!router.fail(a[1][0])) return real.routeLadder(...a);
      a[4]?.push({ route: a[3].route ?? '', rung: 'unserved' } as never);
      return { ok: true, value: null, warnings: [] };
    },
  };
});

type P2 = readonly [number, number];
const shutAll = (): void => {
  router.fail = () => true;
};
const LEAVES: readonly P2[] = [[18_500, -18_500], [20_500, -20_500]];
const GATE: P2 = [31_300, 0];
/** The standing road leaves to the south-east and bends round the gate, 200 m before it, to the frame in the north. */
const bend = (...before: readonly P2[]): readonly P2[] => [...LEAVES, [40_000, -30_000], [50_000, -12_000], ...before, [50_000, 12_000], [45_000, 30_000], [45_000, 150_000]];
const NEAREST: P2 = [52_000, 0];
const town = (roads: Parameters<typeof gateTown>[0], strips: readonly Strip[] | null = null, opts: Parameters<typeof gateTown>[3] & { gates?: readonly P2[] } = {}): GateTown => gateTown(roads, opts.gates ?? [GATE], strips, { walls: 2, ...opts });
const at = ([x, y]: P2): XY => ({ x, y });

/** What every road that ends on another keeps, read from the arena; the stage it is of. */
function ended(t: GateTown, st: GrowthStage, r: MainRoad, vertex: P2 | null, way = 'way:1'): void {
  const others = stoodBefore(t.state, st, r);
  if (r.to === undefined) throw new Error('on-road.test: the road runs to the frame');
  if (vertex !== null) expect(r.to.at).toEqual(at(vertex));
  expect(r.to.way).toBe(way);
  expect(r.points[r.points.length - 1]).toEqual(r.to.at);
  expect(ringDist(r.to.at, t.edge)).toBeGreaterThanOrEqual(6_000);
  expect(off(r.to.at, r.pick.at)).toBeGreaterThan(10_000);
  expect(angleAtEnd(r, others)).toBeGreaterThanOrEqual(30);
  // One vertex, the two ways' rows on its sides, one junction of the two there.
  expect(r.way.to).toEqual({ kind: 'junction', id: r.end });
  expect(verticesWith(t.state.kernel.plat(GROUND), 'junction', r.end)).toEqual([r.to.at]);
  expect(t.state.junctions.filter((j) => j.id === r.end)).toMatchObject([{ kind: 'T', arms: [way, r.way.id].sort() }]);
  const p = t.state.kernel.plat(GROUND);
  let there = 0;
  for (let v = 0; v < p.slots.vertex.top; v += 1) {
    if (!isVertexLive(p, v) || p.vertices.x[v] !== r.to.at.x || p.vertices.y[v] !== r.to.at.y) continue;
    there += 1;
    expect(rowsOn(p, 'vertex', v).map((x) => rowKey(p, x)).filter((k) => k.role === 'junction').map((k) => k.entity)).toEqual([r.end]);
  }
  expect(there).toBe(1);
}

describe('a gate shut in by a standing road, its way to the frame closed', () => {
  it('its road ends on that road in a T, on the vertex cheapest to reach, though it left the same way; the wall has the gate, and no way is split', { timeout: 60_000 }, () => {
    shutAll();
    const t = town([bend(NEAREST)]);
    const st = t.step();
    expect([st.unserved, st.roads.length]).toEqual([[], 1]);
    ended(t, st, st.roads[0], NEAREST);
    expect(st.roads[0].from.way).toBe('way:1');
    expect(t.state.ways.map((w) => w.id)).toEqual(['way:1', 'way:2']);
    // What was asked twice is told once.
    expect(t.state.report.rungs.filter((q) => q.rung === 'unserved').length).toBe(2);
    const wall = traceStep(t.state, 2);
    expect(wall.ok && wall.value.gates.filter((g) => g.kind === 'main').map((g) => g.way).sort()).toEqual(['way:1', 'way:2']);
  });

  it('not on a vertex 90 m from another gate, but on the next; at 115 m on that one', { timeout: 60_000 }, () => {
    shutAll();
    // Straight on from the other gate, `way:1`'s own at (22 596, -22 596), then east.
    const road = (cm: number): readonly P2[] => [...LEAVES, [22_596 + Math.round(cm * Math.SQRT1_2), -22_596 - Math.round(cm * Math.SQRT1_2)], [60_000, -29_000], [80_000, -29_000], [150_000, -29_000]];
    for (const [cm, i] of [[9_000, 3], [11_500, 2]] as const) {
      const t = town([road(cm)]);
      const st = t.step();
      expect(Math.abs(off(st.crossings[0].at, at(road(cm)[2])) - cm)).toBeLessThan(500);
      ended(t, st, st.roads[0], road(cm)[i]);
    }
  });

  it('nor on one 7 m from a junction; 9 m from it on that one', { timeout: 60_000 }, () => {
    shutAll();
    for (const [cm, on] of [[700, false], [900, true]] as const) {
      const t = town([bend(NEAREST, [52_000, cm])], null, { junctions: [[0, 5]] });
      const st = t.step();
      ended(t, st, st.roads[0], null);
      expect(st.roads[0].to?.at.x === 52_000 && st.roads[0].to.at.y === 0).toBe(on);
    }
  });

  it('nor on one 50 m beyond the edge; at 70 m on that one', { timeout: 60_000 }, () => {
    shutAll();
    // The road comes back to the town's edge at 24 degrees, 130 m from the gate, and turns away again.
    const [c, n] = [Math.cos(0.43), Math.sin(0.43)];
    const seen = [34_000, 38_000].map((cm) => {
      const near: P2 = [Math.round(cm * c), Math.round(cm * n)];
      const t = town([[...LEAVES, [40_000, -30_000], [56_000, -12_000], [56_000, 12_000], near, [40_000, 40_000], [40_000, 150_000]]]);
      const st = t.step();
      ended(t, st, st.roads[0], null);
      const on = off(at(near), st.roads[0].to?.at ?? at([0, 0])) === 0;
      expect(on).toBe(ringDist(at(near), t.edge) >= 6_000);
      return on;
    });
    expect(seen).toEqual([false, true]);
  });

  it('nor on one whose arms it would meet at 20 degrees, but on the next, though farther; at 60 degrees on that one', { timeout: 60_000 }, () => {
    shutAll();
    // A wedge open to the gate: the road's two arms meet 490 m due east of it, 20 m past a node; one leads to the town's north-east side.
    const all = town([bend(NEAREST)]).state.slice.lattice.points;
    const node = all.reduce((m, p) => (off(p, at([78_000, 0])) < off(m, at([78_000, 0])) ? p : m));
    const top: P2 = [node.x + 2_000, node.y];
    for (const [deg, on] of [[20, false], [60, true]] as const) {
      const [c, n] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
      const wedge: readonly P2[] = [...(deg === 20 ? [[20_000, 16_000]] as const : [[17_500, 18_500], [34_000, 34_000]] as const), [Math.round(top[0] - 40_000 * c), Math.round(top[1] + 40_000 * n)], top, [56_000, Math.round(top[1] - ((top[0] - 56_000) * n) / c)], [56_000, -60_000], [56_000, -150_000]];
      const t = town([wedge], [{ line: [[29_000, 0], top], halfCm: 3_000 }, { line: [[33_500, -4_000], [40_000, -60_000], [56_000, -60_000]], halfCm: 3_000, cost: 5 }, { line: [[40_000, -60_000], [40_000, -150_000]], halfCm: 3_000 }]);
      const st = t.step();
      ended(t, st, st.roads[0], on ? top : [56_000, -60_000]);
    }
  });

  it('off the foot of the wall: a way 60 m off it, a fifth dearer, before one 20 m off it for 300 m; and that one where the other is shut', { timeout: 60_000 }, () => {
    shutAll();
    const arc = (r: number, from: number, to: number): P2[] => Array.from({ length: Math.round((to - from) / 5) + 1 }, (_, i): P2 => [Math.round(r * Math.cos(((from + 5 * i) * Math.PI) / 180)), Math.round(r * Math.sin(((from + 5 * i) * Math.PI) / 180))]);
    const vertex: P2 = [21_500, 37_200];
    const road: readonly P2[] = [[0, 26_000], [0, 28_500], [0, 45_000], vertex, [60_000, 80_000], [60_000, 150_000]];
    const by: Strip = { line: [[31_300, 0], ...arc(33_300, 0, 55), vertex], halfCm: 2_100 };
    const clear: Strip = { line: [[31_300, 0], ...arc(38_300, 0, 55), vertex], halfCm: 2_400, cost: 1.2 };
    const on: Strip = { line: [[31_300, 0], [150_000, 0]], halfCm: 2_500 };
    for (const strips of [[by, clear, on], [by, on]]) {
      const t = town([road], strips);
      const st = t.step();
      ended(t, st, st.roads[0], vertex);
      const inFoot = st.roads[0].nodes.map((v) => t.state.slice.lattice.points[v]).filter((p) => off(p, at(GATE)) >= 8_000 && ringDist(p, t.edge) < 4_500);
      if (strips.length === 3) expect(inFoot).toEqual([]);
      else expect(inFoot.length).toBeGreaterThan(4);
    }
  });
});

describe('two gates shut in by one road', () => {
  it('each nearest to one and the same vertex: the first ends there, the second on another', { timeout: 60_000 }, () => {
    shutAll();
    // 115 m from either gate: the first road, once laid, has no vertex of its own that is 100 m from both and 8 m from that one.
    const only: P2 = [39_900, 6_700];
    const t = town([[...LEAVES, [40_000, -30_000], [50_000, -14_000], only, [50_000, 26_000], [45_000, 40_000], [45_000, 150_000]]], null, { gates: [GATE, [29_200, 11_300]] });
    const st = t.step();
    expect(st.roads.length).toBe(2);
    ended(t, st, st.roads[0], only);
    const second = st.roads[1];
    ended(t, st, second, null, second.to?.way);
    expect(second.to?.at).not.toEqual(at(only));
    // Nor does it stand 8 m from there, or nearer to the vertex the first left.
    expect(Math.min(...[st.roads[0].points[0], at(only)].map((p) => off(p, second.to?.at ?? p)))).toBeGreaterThanOrEqual(800);
  });
});

describe('which of a pick\'s places', () => {
  it('one that has a way of its own, the third at the earliest, is taken before any road ends on another; with none the first place again', { timeout: 60_000 }, () => {
    const gates: readonly P2[] = [GATE, [28_400, 13_200], [18_800, 25_000]];
    router.fail = (from) => [...new Set(router.asked)].indexOf(from) < 2;
    // The standing road goes south: every place has open land before it.
    const south: readonly P2[] = [...LEAVES, [40_000, -40_000], [40_000, -60_000], [40_000, -80_000], [40_000, -150_000]];
    const t = town([south], null, { gates });
    router.asked = [];
    const st = t.step();
    const own = st.roads.find((r) => r.pick.ordinal === 0);
    expect([own !== undefined, own?.to]).toEqual([true, undefined]);
    expect([...new Set(router.asked)].indexOf(own?.pick.edge[1] ?? -1)).toBeGreaterThanOrEqual(2);
    shutAll();
    const all = town([south], null, { gates });
    router.asked = [];
    const shut = all.step();
    // Every place was tried once for a way of its own before the first of them was asked again.
    const [first] = router.asked;
    const again = router.asked.indexOf(first, 1);
    expect(again).toBeGreaterThanOrEqual(3);
    expect(new Set(router.asked.slice(0, again)).size).toBe(again);
    // The second asking goes through the same places up to the one whose road is laid.
    const [laid] = shut.roads;
    expect([laid.pick.ordinal, laid.to?.way]).toEqual([0, 'way:1']);
    const upTo = router.asked.indexOf(laid.pick.edge[1]) + 1;
    expect(router.asked.slice(again, again + upTo)).toEqual(router.asked.slice(0, upTo));
  });
});

describe('a gate whose way would run beside a standing road, no other ground left', () => {
  const row = (from: number, y: number): P2[] => Array.from({ length: Math.round((150_000 - from) / 10_000) + 1 }, (_, i): P2 => [from + i * 10_000, y]);
  const VALLEY: Strip = { line: [[29_000, 1_000], [150_000, 1_000]], halfCm: 4_000 };

  it('its road ends where that way first comes beside, and runs beside no road for 400 m', { timeout: 60_000 }, () => {
    const t = town([[...LEAVES, [40_000, -40_000], [45_000, -3_000], ...row(50_000, -3_000)]], [VALLEY]);
    const st = t.step();
    ended(t, st, st.roads[0], [45_000, -3_000]);
    expect(runM(st.roads[0], stoodBefore(t.state, st, st.roads[0]))).toBeLessThanOrEqual(400);
  });

  it('a second road of the stage ends on the first, which itself ends on another; no two in one vertex, and none starts there', { timeout: 60_000 }, () => {
    const t = town([[...LEAVES, [40_000, -60_000], [80_000, -60_000], [80_000, -3_000], ...row(90_000, -3_000)]], [{ line: [[29_000, 3_000], [150_000, 3_000]], halfCm: 6_000 }, { line: [[28_000, 11_300], [36_000, 11_300], [46_000, 5_000]], halfCm: 4_000 }], { gates: [GATE, [29_200, 11_300]] });
    const st = t.step();
    expect(st.roads.length).toBe(2);
    ended(t, st, st.roads[0], null, 'way:1');
    ended(t, st, st.roads[1], null, st.roads[0].way.id);
    const places = st.roads.flatMap((r) => [r.from.at, ...(r.to === undefined ? [] : [r.to.at])]).map((p) => `${String(p.x)},${String(p.y)}`);
    expect(new Set(places).size).toBe(4);
  });

  it('the stages after it read such a road like any other: its gate among the next edge\'s crossings, its road among those the land is shared by', { timeout: 60_000 }, () => {
    const t = town([[...LEAVES, [40_000, -40_000], [45_000, -3_000], ...row(50_000, -3_000)]], [VALLEY]);
    const [r] = t.step().roads;
    expect(r.to).toBeDefined();
    expect(traceStep(t.state, 2).ok).toBe(true);
    const m = mainRoadsStep(t.state, 3, mainRoadStream(t.state.slice));
    if (!m.ok) throw new Error(m.detail);
    expect(m.value.crossings.map((x) => x.way)).toContain(r.way.id);
    expect(m.value.outside?.roads.map((x) => x.place)).toContain(1);
    expect(m.value.boundary?.landCm2).toBeGreaterThan(0);
    // No later road leaves the vertex it ended in, nor any vertex a road left or ended in before.
    const ends = m.value.roads.map((x) => `${String(x.from.at.x)},${String(x.from.at.y)}`);
    expect(ends).not.toContain(`${String(r.to?.at.x)},${String(r.to?.at.y)}`);
    expect(traceStep(t.state, 3).ok).toBe(true);
  });
});

describe('a bridge', () => {
  it('has no such place: neither its two ends nor a vertex in mid-stream nearest of all, but the next on the bank', { timeout: 60_000 }, () => {
    shutAll();
    // The road comes along the near bank, 550 m east of the middle, and passes a river 40 m wide there.
    const [x0, x1] = [55_000, 59_000];
    const water = { faces: [[P(x0, -149_000), P(x1, -149_000), P(x1, 149_000), P(x0, 149_000)]], decks: [{ id: 'bridge:1', a: P(x0, 0), b: P(x1, 0) }] };
    const road: readonly P2[] = [...LEAVES, [40_000, -60_000], [53_000, -40_000], [53_000, -20_000], [x0, 0], [57_000, 0], [x1, 0], [80_000, 0], [150_000, 0]];
    const t = town([road], null, { water, junctions: [[0, 5], [0, 7]] });
    const st = t.step();
    ended(t, st, st.roads[0], [53_000, -20_000]);
  });
});

describe('a road of the last stage with no place to fork at', () => {
  // One wall: the stage after it is the last; its one place stands outside the edge, due east. The standing road passes 80 m before it and
  // turns away on both sides.
  const round = (half: number): readonly P2[] => [[26_500, -26_500], [28_000, -28_000], [50_000, -34_000], [58_000, -12_000], [38_500, -half], [38_500, half], [58_000, 12_000], [50_000, 40_000], [50_000, 150_000]];
  const last = (half: number, junctions: readonly P2[] = []): GateTown => gateTown([round(half)], [GATE], null, { roomCm: 5_000, spacingM: 900, junctions });

  it('that has no way on ends on a standing one, though it leaves one outside the edge', { timeout: 60_000 }, () => {
    router.forks = false;
    shutAll();
    const t = last(3_000);
    const st = t.step();
    expect([st.walled, st.unserved, st.roads.map((r) => [r.forked, r.pick.outside])]).toEqual([false, [], [[false, true]]]);
    ended(t, st, st.roads[0], null);
  });

  it('and is left out, `outer`, where no vertex admits it', { timeout: 60_000 }, () => {
    router.forks = false;
    shutAll();
    // The two vertices before the place alone are no junctions, and stand nearer than 100 m to it.
    const st = last(1_000, [0, 1, 2, 3, 6, 7].map((i): P2 => [0, i])).step();
    expect([st.roads, st.unserved]).toEqual([[], [{ stage: 2, pick: 0, why: 'outer' }]]);
  });
});

describe('the line of such a road (`roadFault`, `smoothestLawful`)', () => {
  const J = P(0, 0);
  const Z = P(20_000, 0);
  const ROAD = [J, P(5_000, 0), P(15_000, 0), Z];
  const OWN: Seg[] = [[P(0, -8_000), J], [J, P(0, 8_000)]];
  const ENDS: Seg[] = [[P(20_000, -8_000), Z], [Z, P(20_000, 8_000)]];

  it('meets the standing way at its last vertex, by its last side alone', () => {
    expect(roadFault(ROAD, J, null, [], [...OWN, ...ENDS], null, Z)).toBeNull();
    // Without the end told, the same line meets a way.
    expect(roadFault(ROAD, J, null, [], [...OWN, ...ENDS], null)).toBe('way');
    expect(roadFault([...ROAD.slice(0, 3), P(19_000, 0)], J, null, [], [...OWN, ...ENDS], null, Z)).toBe('start');
    // By an earlier side too: it comes to the vertex, passes and returns.
    expect(roadFault([J, P(12_000, 3_000), P(20_000, 3_000), P(16_000, 1_000), Z], J, null, [], [...OWN, ...ENDS], null, Z)).toBe('way');
    expect(roadFault([J, P(12_000, 3_000), P(24_000, 3_000), P(24_000, -1_000), Z], J, null, [], [...OWN, ...ENDS], null, Z)).toBe('way');
    // The last side along the way it ends on; its last vertex but one within the insertion's reach of that way.
    expect(roadFault([J, P(12_000, 3_000), P(20_000, 3_000), Z], J, null, [], [...OWN, ...ENDS], null, Z)).toBe('way');
    expect(roadFault([J, P(12_000, 3_000), P(19_980, 3_000), Z], J, null, [], [...OWN, ...ENDS], null, Z)).toBe('way');
    expect(roadFault([J, P(12_000, 3_000), P(19_960, 3_000), Z], J, null, [], [...OWN, ...ENDS], null, Z)).toBeNull();
  });

  it('on the way it left: both ends are vertices of one way', () => {
    const own: Seg[] = [[P(-5_000, 0), J], [J, P(4_000, -9_000)], [P(4_000, -9_000), P(16_000, -9_000)], [P(16_000, -9_000), Z], [Z, P(30_000, 0)]];
    expect(roadFault(ROAD, J, null, [], own, null, Z)).toBeNull();
    expect(smoothestLawful([[J, P(5_000, 0), P(16_000, -9_000), Z], ROAD], J, null, [], own, null, Z)).toEqual({ points: ROAD, level: 1, faults: ['way'] });
  });

  it('in mid-stream or on a shore it has no lawful line: an obstacle; 20 m before the bank it has', () => {
    const bank: Seg[] = [[P(18_000, -9_000), P(18_000, 9_000)], [P(22_000, -9_000), P(22_000, 9_000)]];
    const over: Seg[] = [[P(16_000, 0), P(18_000, 0)], [P(18_000, 0), Z], [Z, P(22_000, 0)]];
    const from = (z: LatticeP): RoadLine => [J, P(9_000, 4_000), z];
    expect([Z, P(18_000, 0), P(16_000, 0)].map((z) => roadFault(from(z), J, null, bank, [...OWN, ...over], null, z))).toEqual(['obstacle', 'obstacle', null]);
  });
});
type LatticeP = ReturnType<typeof P>;
type RoadLine = LatticeP[];
