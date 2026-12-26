// A later main road does not run at the foot of a wall (M0-c-04 S16, LINE 4; §4.4 S5b; J897). Each search for its course runs first
// over the nodes 45 m or more from the line the stage's wall will stand on, or, in a stage without a wall, from the last wall, but for
// 80 m about its gate; and over all the stage's nodes where that finds nothing. On hand states of the small flat site (400 ha, 30 ha
// walled), its frame open where a case says so; then the river family, metres of road beside a wall against the base's.
import { describe, expect, it } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import { flatFixture, growthStart, mainRoadsStep, mainRoadStream, RIVER_BLUEPRINT, traceStep, type GrowthStage, type GrowthState, type MainRoad, type StageBoundary } from '../../../src/index.js';
import { deriveToS5 } from './sitefix.js';
import { baseRun, GROUND, insideRing, regimesWith, ringDist, verticesWith } from './support.js';

type XY = { x: number; y: number };
const FOOT = 4_500;
const ROOM = 8_000;
const dist = (a: XY, b: XY): number => Math.hypot(a.x - b.x, a.y - b.y);
/** Points every 2 m along an open line. */
const along = (l: readonly XY[]): XY[] =>
  l.slice(1).flatMap((b, i) => {
    const n = Math.max(1, Math.ceil(dist(l[i], b) / 200));
    return Array.from({ length: n }, (_, k) => ({ x: l[i].x + ((b.x - l[i].x) * k) / n, y: l[i].y + ((b.y - l[i].y) * k) / n }));
  });

/** The small site as stage 2 begins; with `ribbonM`, its walls 2.5 times apart, as the last stage does, a road for each so many metres of its edge. */
function begins(seed: number, ribbonM?: number): GrowthState {
  const site = flatFixture(seed, { frameAreaHa: 400, walledHa: 30, ...(ribbonM === undefined ? {} : { rings: { walls: 2, growth: 2.5 } }) });
  const b = baseRun(ribbonM === undefined ? site : { ...site, tables: regimesWith('ribbon', 'mainRoadSpacingM.CITY', ribbonM) });
  const state = growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
  if (ribbonM !== undefined) {
    step(state, 2);
    const t = traceStep(state, 2);
    if (!t.ok) throw new Error(`foot.test: ${t.code} ${t.detail}`);
  }
  return state;
}
function step(state: GrowthState, k: 2 | 3): GrowthStage & { boundary: StageBoundary } {
  const m = mainRoadsStep(state, k, mainRoadStream(state.slice));
  if (!m.ok) throw new Error(`foot.test: ${m.code} ${m.detail}`);
  return m.value as GrowthStage & { boundary: StageBoundary };
}
const bearingOf = (state: GrowthState, p: XY): number => {
  const c = state.slice.site.centre;
  return ((Math.atan2(p.x - c.x, p.y - c.y) * 180) / Math.PI + 360) % 360;
};
const gap = (a: number, b: number): number => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
/** The frame open to a road only within `deg` degrees of the bearing. */
function frameAt(state: GrowthState, bearing: number, deg: number): void {
  const { rim, points } = state.slice.lattice;
  rim.forEach((v, i) => {
    if (v === 1 && gap(bearingOf(state, points[i]), bearing) > deg) rim[i] = 0;
  });
}
/** The road's nodes farther than 80 m from its gate that stand nearer than 45 m to the line. */
const inFoot = (state: GrowthState, r: MainRoad, line: readonly XY[]): LatticePoint[] => r.nodes.map((v) => state.slice.lattice.points[v]).filter((p) => dist(p, r.pick.at) >= ROOM && ringDist(p, line) < FOOT);
/** Every edge between nodes of which one is `off`, closed both ways. */
function shut(state: GrowthState, off: (p: LatticePoint) => boolean): void {
  const { points, graph: g } = state.slice.lattice;
  for (let u = 0; u < g.n; u += 1) for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) if (off(points[u]) || off(points[g.targets[e]])) g.weights[e] = Infinity;
}

describe('a walled stage: off the line its own wall will stand on', { timeout: 240_000 }, () => {
  it('the frame open only back along the wall: no point of the road beyond 80 m from its gate within 45 m of the edge, inside or out', () => {
    for (const turn of [80, -80]) {
      const state = begins(1);
      const [p] = step(begins(1), 2).roads;
      frameAt(state, bearingOf(state, p.pick.at) + turn, 10);
      const st = step(state, 2);
      expect([st.roads.length, st.unserved]).toEqual([1, []]);
      const edge = st.boundary.set.outline;
      expect(inFoot(state, st.roads[0], edge)).toEqual([]);
      // As laid, smoothed: a hand's breadth of what the nodes keep.
      expect(Math.min(...along(st.roads[0].points).filter((q) => dist(q, st.roads[0].pick.at) >= ROOM).map((q) => ringDist(q, edge)))).toBeGreaterThan(4_000);
      // It went all the way round on that side, outside the town.
      expect(st.roads[0].nodes.filter((v) => ringDist(state.slice.lattice.points[v], edge) < 20_000 && st.boundary.set.selected[v] === 0).length).toBeGreaterThan(8);
    }
  });

  it('where the land outside is a neck of 45 m beside the edge the road goes through it all the same, and near its gate the foot is no bar', () => {
    const [p] = step(begins(1), 2).roads;
    const edge = step(begins(1), 2).boundary.set.outline;
    const state = begins(1);
    const at = bearingOf(state, p.pick.at);
    frameAt(state, at + 80, 10);
    // Between the gate and that side of the frame nothing is open that lies 44 m or more outside the edge.
    shut(state, (q) => gap(bearingOf(state, q), at + 40) < 8 && !insideRing(edge, q) && ringDist(q, edge) >= FOOT - 100);
    const st = step(state, 2);
    expect([st.roads.length, st.unserved]).toEqual([1, []]);
    expect(inFoot(state, st.roads[0], edge).filter((q) => gap(bearingOf(state, q), at + 40) < 8).length).toBeGreaterThan(0);
    // The search that found nothing is told nowhere: the road is served.
    expect(state.report.rungs.filter((q) => q.rung === 'unserved')).toEqual([]);
    // Its gate's own first nodes stand in the foot: were they shut, no road could leave it but by the second search.
    expect(st.roads[0].nodes.map((v) => state.slice.lattice.points[v]).filter((q) => ringDist(q, edge) < FOOT && dist(q, p.pick.at) < ROOM).length).toBeGreaterThan(1);
  });
});

describe('a stage without a wall: off the last wall', { timeout: 240_000 }, () => {
  it('its ring shut, each road leaves a standing road outside and stays 45 m clear of the wall to the frame, from 260 m off it and round to its far side among them', () => {
    let byTheEdge = 0;
    for (const seed of [1, 3, 5]) {
      const twin = step(begins(seed, 250), 3);
      const inner = new Set(twin.boundary.set.contourEdges.map(([u]) => u));
      const state = begins(seed, 250);
      const { points } = state.slice.lattice;
      const closed = new Set([...inner].map((u) => points[u]));
      shut(state, (q) => closed.has(q));
      const st = step(state, 3);
      const wall = state.stages[1].wall ?? [];
      expect(st.roads.length).toBeGreaterThan(3);
      for (const r of st.roads) {
        expect(r.pick.outside).toBe(true);
        expect(inFoot(state, r, wall)).toEqual([]);
        byTheEdge += inFoot(state, r, st.boundary.set.outline).length;
      }
      if (seed === 3) expect(st.roads.some((r) => ringDist(r.from.at, wall) > 20_000 && gap(bearingOf(state, r.from.at), bearingOf(state, r.points.at(-1) as LatticePoint)) > 20)).toBe(true);
    }
    // The stage's own edge, on which no wall will stand, is no line to keep off (8 places; 20 and more before the roads left out in the open, M0-c-04 S20).
    expect(byTheEdge).toBeGreaterThan(4);
  });
});

/**
 * River CITY 1 to 20 with two walls 2.5 times apart, S5a and S5b alone: the metres of later main road within 15 m of a wall and more
 * than 60 m from every gate, and the roads not served or short, as the tree had them before this line.
 */
const BEFORE = { metres: 237, missing: 2 };

describe('the river family', { timeout: 900_000 }, () => {
  it('river CITY 1 to 20: at most half of the metres at a wall\'s foot, and no more roads missing', () => {
    let metres = 0;
    let missing = 0;
    for (let seed = 1; seed <= 20; seed += 1) {
      const g = deriveToS5({ ...RIVER_BLUEPRINT, rings: { walls: 2, growth: 2.5 } }, seed, 'default');
      const stream = mainRoadStream(g.slice);
      for (const k of [2, 3]) {
        expect(mainRoadsStep(g, k, stream).ok).toBe(true);
        expect(traceStep(g, k).ok).toBe(true);
      }
      const walls = g.stages.flatMap((s) => (s.wall === null ? [] : [s.wall]));
      const gates = g.stages.flatMap((s) => s.gates.filter((q) => q.kind === 'main').flatMap((q) => verticesWith(g.kernel.plat(GROUND), 'gate', q.id)));
      for (const s of g.stages) {
        missing += s.unserved.length + s.short;
        for (const r of s.roads) for (const p of along(r.points)) if (walls.some((w) => ringDist(p, w) < 1_500) && gates.every((q) => dist(p, q) > 6_000)) metres += 2;
      }
    }
    expect(metres).toBeLessThanOrEqual(BEFORE.metres / 2);
    expect(missing).toBeLessThanOrEqual(BEFORE.missing);
  });
});
