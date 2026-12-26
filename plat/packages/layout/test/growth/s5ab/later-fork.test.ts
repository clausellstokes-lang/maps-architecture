// The later roads that part out in the open (M0-c-04 hardening round S10, line 2; §4.4 S5b): an unwalled stage's road leaves a
// standing main road at least 60 m beyond the stage's edge and 500 m from the map's, soon and at a wide angle, and goes straight to
// the frame at its pick's bearing, so that none runs along the wall. No two roads of such a stage leave one vertex. The search
// alone on a small lattice, against the kernel's own over the same twelve steps; hand towns with one road; flat towns; and one
// steep town whose later road is laid again where it doubles back, but for its straight steps before the gate.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dijkstra, graphFromEdges, STAGES, type KernelTx, type LatticePoint, type StageId } from '@plat/kernel';
import type { Way } from '@plat/model';
import { commitS3Slice, flatFixture, growthStart, mainRoadsStep, mainRoadStream, s3Slice, traceStep, type GrowthStage, type GrowthState, type Lattice, type S4Output } from '../../../src/index.js';
import { drawRings } from '../../../src/fixtures/flat.js';
import { withPins, type StageBoundary } from '../../../src/growth/boundary.js';
import { forkCourse } from '../../../src/growth/mainRoads.js';
import { bendsOf } from '../../../src/siting/course.js';
import { leastCourse, leastPerCm, type StepFactor } from '../../../src/siting/wide.js';
import { EVEN, twelve } from '../../siting/support.js';
import { alongFromEdge } from './checks.js';
import { deriveToS5, RELIEF_3000 } from './sitefix.js';
import { grow, GROUND, insideRing, kernelFor, P, regimesWith, ringDist, type Grown } from './support.js';

const calm: { on: boolean; asked: { nodes: readonly number[]; after: number }[] } = { on: true, asked: [] };
afterEach(() => {
  calm.on = true;
  calm.asked = [];
});
vi.mock('../../../src/siting/course.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/siting/course.js')>();
  return {
    ...real,
    calmCourse: (...a: Parameters<typeof real.calmCourse>): ReturnType<typeof real.calmCourse> => {
      calm.asked.push({ nodes: [...a[2]], after: a[3].after ?? -1 });
      return calm.on ? real.calmCourse(...a) : { nodes: a[2], middles: a[3].middles ?? [], bends: { nearCm: 0, turnBacks: 0 }, settled: 0 };
    },
  };
});

const dist = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.hypot(a.x - b.x, a.y - b.y);
const keyOf = (p: { x: number; y: number }): string => `${String(p.x)},${String(p.y)}`;

describe('the search from priced starts (`forkCourse`)', () => {
  const lattice = s3Slice(flatFixture(3, { frameAreaHa: 400, walledHa: 30 })).lattice;
  /** The kernel's least cost over the same steps: one node more, from which each start is reached at its price. */
  const least = (starts: readonly { node: number; price: number }[], to: number, factor: (u: number, v: number) => number): number => {
    const g = twelve(lattice, factor);
    const edges: [number, number, number][] = starts.map((s) => [g.n, s.node, s.price]);
    for (let u = 0; u < g.n; u += 1) for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) if (g.weights[e] < Infinity) edges.push([u, g.targets[e], g.weights[e]]);
    const r = dijkstra(graphFromEdges(g.n + 1, edges), g.n, to);
    return r.ok ? r.value.cost : Infinity;
  };
  const inner = lattice.points.flatMap((p, i) => (lattice.interior[i] === 1 && dist(p, { x: 0, y: 0 }) > 10_000 ? [i] : []));
  const at = (q: number): number => inner[Math.floor(q * inner.length)];
  const cheapest = leastPerCm(lattice);

  it('finds the least of price and way over twelve directions, with ground beside a road three times as dear', () => {
    const dear = new Set(inner.filter((v) => Math.abs(lattice.points[v].y - 20_000) < 8_000));
    const factor = (_u: number, v: number): number => (dear.has(v) ? 3 : 1);
    const step: StepFactor = (_e, u, v) => factor(u, v);
    for (let c = 0; c < 12; c += 1) {
      const starts = [0.11, 0.37, 0.62, 0.9].map((q, i) => ({ node: at((q + 0.07 * c) % 1), price: cheapest * 9_000 * ((i + c) % 4) }));
      const to = at((0.5 + 0.13 * c) % 1);
      const { course, labelled } = forkCourse(lattice, starts, to, step);
      if (course === null) throw new Error('later-fork.test: no course');
      const from = starts.find((s) => s.node === course.nodes[0]);
      expect(from).toBeDefined();
      expect(course.nodes[course.nodes.length - 1]).toBe(to);
      expect(new Set(course.nodes).size).toBe(course.nodes.length);
      const mid = new Set(course.middles);
      let cost = from?.price ?? Infinity;
      for (let i = 1; i < course.nodes.length; i += 1) {
        const [u, v, z] = [course.nodes[i - 1], course.nodes[i], course.nodes[i + 1]];
        const long = mid.has(v) ? [0, 1, 2, 3, 4, 5].find((d) => lattice.long?.to[6 * u + d] === z) : undefined;
        if (long === undefined) {
          const d = [0, 1, 2, 3, 4, 5].find((q) => lattice.adjacency[6 * u + q] === v) ?? -1;
          cost += lattice.graph.weights[lattice.slot[6 * u + d]] * factor(u, v);
        } else {
          cost += (lattice.long?.weight[6 * u + long] ?? 0) * 0.5 * (factor(u, v) + factor(v, z));
          i += 1;
        }
      }
      const want = least(starts, to, factor);
      expect(Math.abs(cost - want)).toBeLessThanOrEqual(1e-9 * want);
      expect(labelled).toBeGreaterThan(0);
    }
  });

  it('at the limit of nodes, or where no way leads there, there is no course', () => {
    const [from, to] = [at(0.1), at(0.8)];
    const open: StepFactor = () => 1;
    const { labelled } = forkCourse(lattice, [{ node: from, price: 0 }], to, open);
    expect(forkCourse(lattice, [{ node: from, price: 0 }], to, open, labelled + 1).course).not.toBeNull();
    const cut = forkCourse(lattice, [{ node: from, price: 0 }], to, open, 50);
    expect(cut.course).toBeNull();
    expect(cut.labelled).toBeLessThan(50 + 12);
    expect(forkCourse(lattice, [{ node: from, price: 0 }], to, (_e, _u, v) => (v === to ? Infinity : 1)).course).toBeNull();
    expect(forkCourse(lattice, [], to, open).course).toBeNull();
  });
});

const L1: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S4 as StageId }, stage: STAGES.S4 as StageId, rederivesFrom: STAGES.S4 as StageId, workLimit: 1_000_000 };

function nodeAt(l: Lattice, p: { x: number; y: number }): number {
  return l.points.reduce((m, q, i) => (dist(q, p) < dist(l.points[m], p) ? i : m), 0);
}

/** The points of a road at every 50 m from 400 to 1 400 m (cm). */
const EVERY_50_M = Array.from({ length: 21 }, (_u, k) => 40_000 + 5_000 * k);

/**
 * A small even town (900 ha of frame, 30 ha inside its one wall) as its last stage begins, with one main road laid by hand from
 * 40 m outside the wall due east to the frame, its points at the distances `xs` (cm) from the centre between the two.
 */
function handTown(xs: readonly number[], spacingM: number): { state: GrowthState; line: LatticePoint[] } {
  const site = flatFixture(1, { frameAreaHa: 900, walledHa: 30, rings: { walls: 1, outside: 0.12 }, tables: regimesWith('ribbon', 'mainRoadSpacingM.CITY', spacingM, EVEN) });
  const { k } = kernelFor(site);
  const c = commitS3Slice(s3Slice(site), k);
  if (!c.ok) throw new Error(c.detail);
  const { slice, traced } = c.value;
  let x0 = 0;
  while (insideRing(traced.line, { x: x0, y: 0 })) x0 += 100;
  const line = [x0 + 4_000, ...xs, slice.lattice.frame.maxX].map((x) => P(x, 0));
  const ends = [0, line.length - 1].map((index) => ({ index, role: 'junction', ordinal: 0, entity: `junction:${String(index)}` }));
  const laid = k.tx(L1, (o) => k.geom.insertChain(o, line, [{ role: 'way', entity: 'way:1' }], 'mandatory', { knots: ends }));
  if (!laid.ok) throw new Error(laid.detail);
  const { lattice } = slice;
  const course = leastCourse(lattice, [nodeAt(lattice, P(20_000, 0))], [nodeAt(lattice, line[line.length - 1])], () => 0)?.nodes ?? [];
  const out = course.findIndex((v) => slice.levelSet.selected[v] === 0);
  const way = { id: 'way:1', class: 'through' } as unknown as Way;
  const junctions = ends.map((e) => ({ id: e.entity, vertex: { role: 'junction', entity: e.entity, ordinal: 0 } }));
  const s4 = { gates: [], network: { ways: [way], junctions }, outward: [{ ordinal: 0, nodes: course.slice(out - 1) }] } as unknown as S4Output;
  return { state: growthStart({ slice, commit: c.value, s4, kernel: k }), line };
}

function step(state: GrowthState, k = 2): GrowthStage {
  const m = mainRoadsStep(state, k, mainRoadStream(state.slice));
  if (!m.ok) throw new Error(`later-fork.test: ${m.code} ${m.detail}`);
  return m.value;
}

/** Beyond how many cm of its first `beside` a road runs within 80 m outside the wall. */
function alongWall(points: readonly { x: number; y: number }[], wall: readonly { x: number; y: number }[], beside: number): number {
  let along = 0;
  let run = 0;
  for (let i = 1; i < points.length; i += 1) {
    const [a, b] = [points[i - 1], points[i]];
    const n = Math.ceil(dist(a, b) / 500);
    for (let j = 0; j < n; j += 1) {
      const p = { x: a.x + ((j + 0.5) / n) * (b.x - a.x), y: a.y + ((j + 0.5) / n) * (b.y - a.y) };
      run += dist(a, b) / n;
      if (run > beside && !insideRing(wall, p) && ringDist(p, wall) <= 8_000) along += dist(a, b) / n;
    }
  }
  return along;
}

/** The point `cm` along a line. */
function pointAlong(points: readonly { x: number; y: number }[], cm: number): { x: number; y: number } {
  let left = cm;
  for (let i = 1; i < points.length; i += 1) {
    const l = dist(points[i - 1], points[i]);
    if (l >= left) return { x: points[i - 1].x + (left / l) * (points[i].x - points[i - 1].x), y: points[i - 1].y + (left / l) * (points[i].y - points[i - 1].y) };
    left -= l;
  }
  return points[points.length - 1];
}

/** How far a line turns at `b` (degrees). */
function turnAt(a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }): number {
  const d = Math.abs(Math.atan2(b.y - a.y, b.x - a.x) - Math.atan2(c.y - b.y, c.x - b.x));
  return ((d > Math.PI ? 2 * Math.PI - d : d) * 180) / Math.PI;
}

/** The angle (degrees) between two lines that begin at one point, over their first 100 m. */
function angleOf(road: readonly { x: number; y: number }[], other: readonly { x: number; y: number }[]): number {
  const [a, b] = [road, other].map((l) => {
    const q = pointAlong(l, 10_000);
    return Math.atan2(q.y - l[0].y, q.x - l[0].x);
  });
  const d = (Math.abs(a - b) * 180) / Math.PI;
  return d > 180 ? 360 - d : d;
}

describe('a town with one main road', () => {
  it('that offers one vertex out in the open, nearest to two lattice nodes: the first of two roads leaves there, the second does not', { timeout: 60_000 }, () => {
    const { state, line } = handTown([95_000], 1_000);
    const only = line[1];
    const L = state.slice.lattice;
    expect(L.points.filter((p) => dist(p, only) <= L.spacingCm).length).toBeGreaterThanOrEqual(2);
    const st = step(state);
    expect([st.count.n, st.crossings.length, st.picks.length]).toEqual([2, 0, 2]);
    expect(st.roads[0]).toMatchObject({ forked: true, from: { way: 'way:1', at: only } });
    expect(st.roads.filter((r) => keyOf(r.from.at) === keyOf(only)).length).toBe(1);
    expect(st.roads.slice(1).filter((r) => r.forked)).toEqual([]);
    expect(st.roads.length + st.unserved.length).toBe(2);
  });

  it('and one pick 90 degrees away: the road parts from it at 50 to 100 degrees, straight for the frame, and does not circle the wall', { timeout: 60_000 }, () => {
    const { state, line } = handTown(EVERY_50_M, 1_900);
    // The pick stands due north: every other place is steep in the score's eyes, which alone reads the slope.
    const { slope, points } = state.slice.lattice;
    points.forEach((p, i) => {
      if (Math.abs(Math.atan2(p.x, p.y)) > 0.1) slope[i] = 9;
    });
    const st = step(state);
    expect(st.picks.length).toBe(1);
    expect(Math.min(st.picks[0].bearingCdeg, 36_000 - st.picks[0].bearingCdeg)).toBeLessThan(700);
    const [road] = st.roads;
    expect(road.forked).toBe(true);
    // It does not go through its pick, which is no vertex of the edge either, and its way's bearing is read from its start.
    expect(road.pick.at).toEqual(st.picks[0].at);
    expect(road.points).not.toContainEqual(road.pick.at);
    const b = st.boundary;
    if (b === null) throw new Error('later-fork.test: no boundary');
    expect(b.set.outline).not.toContainEqual(road.pick.at);
    const [from, end] = [road.points[0], road.points[road.points.length - 1]];
    expect(road.way.to).toEqual({ kind: 'bearing', bearingCdeg: (Math.round((Math.atan2(end.x - from.x, end.y - from.y) * 18_000) / Math.PI) + 36_000) % 36_000 });
    expect(alongWall(road.points, state.stages[0].wall ?? [], 0)).toBe(0);
    const i = line.findIndex((p) => keyOf(p) === keyOf(from));
    const angle = angleOf(road.points, line.slice(i));
    // The town lies west: the road leaves to the north, back from the way on.
    expect(180 - angle).toBeGreaterThanOrEqual(50);
    expect(180 - angle).toBeLessThanOrEqual(100);
    const length = road.points.slice(1).reduce((s, p, j) => s + dist(p, road.points[j]), 0);
    expect(length).toBeLessThan(1.15 * dist(from, end));
  });
});

describe('the ground beside a road', () => {
  it('two roads of one stage from one road, to the north-east 12 degrees apart, do not run side by side: the second leaves farther on', { timeout: 60_000 }, () => {
    // One road for every 160 m of edge would be twelve, 15 degrees apart at the least; places are open at 40 and 52 degrees alone.
    const twin = step(handTown(EVERY_50_M, 160).state).boundary?.set;
    const { state } = handTown(EVERY_50_M, 160);
    const { points, graph } = state.slice.lattice;
    const at = (v: number): number => (Math.atan2(points[v].x, points[v].y) * 180) / Math.PI;
    const shut = new Set((twin?.contourEdges ?? []).map(([, v]) => v).filter((v) => [40, 52].every((d) => Math.abs(at(v) - d) > 2.5)));
    for (let u = 0; u < graph.n; u += 1) for (let e = graph.offsets[u]; e < graph.offsets[u + 1]; e += 1) if (shut.has(u) || shut.has(graph.targets[e])) graph.weights[e] = Infinity;
    const [first, second, ...rest] = step(state).roads;
    expect([first.forked, second.forked, rest]).toEqual([true, true, []]);
    expect(second.from.at.x - first.from.at.x).toBeGreaterThanOrEqual(12_500);
    const near = second.points.filter((p) => ringDist(p, [...first.points, ...[...first.points].reverse()]) < 10_000);
    expect(near).toEqual([]);
  });
});

describe('the price of the way along the standing road', () => {
  /** Where the one road leaves with its pick at the compass bearing `degrees`, `dear` making edges of the lattice dearer first. */
  const leaves = (degrees: number, dear: (state: GrowthState) => void = () => undefined): number => {
    const { state } = handTown(EVERY_50_M, 1_900);
    const { slope, points } = state.slice.lattice;
    points.forEach((p, i) => {
      if (Math.abs((Math.atan2(p.x, p.y) * 180) / Math.PI - degrees) > 4) slope[i] = 9;
    });
    dear(state);
    const [road] = step(state).roads;
    expect(road.forked).toBe(true);
    return road.from.at.x;
  };

  it('is a little under open ground\'s: a road to the east-north-east stays on it a while, one to the north leaves it first of all', { timeout: 60_000 }, () => {
    const [north, east] = [leaves(0), leaves(75)];
    expect(east - north).toBeGreaterThanOrEqual(15_000);
  });

  it('is read at the cheapest edge of its node, along which the road was laid: dear ground across it changes nothing', { timeout: 60_000 }, () => {
    // Every edge within 60 m of the road that runs south-east or north-west, which neither road takes, forty times as dear.
    const across = (state: GrowthState): void => {
      const { points, adjacency, slot, graph } = state.slice.lattice;
      points.forEach((p, u) => {
        if (Math.abs(p.y) <= 6_000) for (const d of [2, 5]) if (adjacency[6 * u + d] !== -1 && slot[6 * u + d] !== -1) graph.weights[slot[6 * u + d]] *= 40;
      });
    };
    expect(leaves(75, across)).toBe(leaves(75));
  });
});

const GROWN = new Map<string, Grown>();
function flat(seed: number, frameAreaHa?: number, even = false): Grown {
  const key = `${String(seed)} ${String(frameAreaHa)} ${String(even)}`;
  const g = GROWN.get(key) ?? grow(flatFixture(seed, { ...(frameAreaHa === undefined ? {} : { frameAreaHa }), ...(even ? { tables: EVEN } : {}) }));
  GROWN.set(key, g);
  return g;
}
const lastOf = (g: Grown): GrowthStage => g.growth.stages[g.growth.stages.length - 1];
const lastWall = (g: Grown): readonly LatticePoint[] => g.growth.stages.map((s) => s.wall).filter((w) => w !== null).at(-1) ?? [];

describe('the last roads of flat towns', () => {
  it('CITY 1 to 4: they part from standing roads, with one wall or two, 500 m or more from the frame, and none runs within 80 m outside the wall', { timeout: 240_000 }, () => {
    let other = 0;
    for (const seed of [1, 2, 3, 4]) {
      const g = flat(seed);
      const st = lastOf(g);
      const { minX, maxX, minY, maxY } = g.slice.lattice.frame;
      expect(st.roads.length).toBeGreaterThanOrEqual(4);
      expect(st.unserved).toEqual([]);
      other += st.roads.filter((r) => !r.forked).length;
      const beyond = alongFromEdge(g, st.k);
      for (const r of st.roads.filter((x) => x.forked)) {
        const { x, y } = r.from.at;
        expect(Math.min(x - minX, maxX - x, y - minY, maxY - y)).toBeGreaterThanOrEqual(50_000);
        expect(beyond.get(keyOf(r.from.at))).toBeGreaterThanOrEqual(6_000);
        expect(alongWall(r.points, lastWall(g), 6_000)).toBe(0);
      }
      // The outline is the one the roads were picked on: it keeps the picks of the other kind alone.
      const b = st.boundary as StageBoundary;
      expect(b.set.outline).toEqual(withPins(b, st.roads.filter((r) => !r.forked && !r.pick.outside).map((r) => r.pick.at)).set.outline);
    }
    // One road of the eighteen, on 2: its course ran on beside the road it left, which is no lawful line, so it leaves by its pick.
    expect(other).toBeLessThanOrEqual(1);
    expect(lastOf(flat(1)).roads.every((r) => r.forked)).toBe(true);
  });

  it('on a frame of 400 ha, 30 ha of the town outside the wall: roads part from others there too, nearer to the frame, and on 240 ha none does', { timeout: 240_000 }, () => {
    const forks = [400, 240].map((frameAreaHa) =>
      [1, 2, 3, 4].map((seed) => {
        const site = flatFixture(seed, { frameAreaHa });
        const g = grow(flatFixture(seed, { frameAreaHa, rings: { ...drawRings(site.townKey, site.rungProfile.stageRows), outside: 0.12 } }));
        const { minX, maxX, minY, maxY } = g.slice.lattice.frame;
        const forked = lastOf(g).roads.filter((r) => r.forked);
        for (const { from } of forked) expect(Math.min(from.at.x - minX, maxX - from.at.x, from.at.y - minY, maxY - from.at.y)).toBeLessThan(50_000);
        return forked.length;
      }),
    );
    expect(Math.min(...forks[0])).toBeGreaterThanOrEqual(1);
    expect(forks[0].reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(8);
    expect(forks[1]).toEqual([0, 0, 0, 0]);
  });

  it('on even ground, CITY 1 to 8: each parts from its road by 50 to 100 degrees, 74 in the middle, and lies along its long steps\' lines', { timeout: 400_000 }, () => {
    const angles: number[] = [];
    const all = { turn: 0, km: 0 };
    for (let seed = 1; seed <= 8; seed += 1) {
      const g = flat(seed, undefined, true);
      const ways = new Map(g.growth.ways.map((w) => [w.id, w]));
      const beyond = alongFromEdge(g, lastOf(g).k);
      for (const r of lastOf(g).roads.filter((x) => x.forked)) {
        expect(ways.has(r.from.way)).toBe(true);
        angles.push(angleOf(r.points, onward(g, r.from.way, r.from.at, beyond)));
        const p = r.points;
        for (let i = 1; i < p.length; i += 1) {
          all.km += dist(p[i - 1], p[i]) / 100_000;
          if (i + 1 < p.length) all.turn += turnAt(p[i - 1], p[i], p[i + 1]);
        }
      }
    }
    angles.sort((a, b) => a - b);
    const text = angles.map((a) => a.toFixed(0)).join(' ');
    expect(angles.length, text).toBeGreaterThanOrEqual(28);
    expect(angles[0], text).toBeGreaterThanOrEqual(50);
    expect(angles[angles.length - 1], text).toBeLessThanOrEqual(100);
    expect(Math.abs(angles[angles.length >> 1] - 74), text).toBeLessThanOrEqual(8);
    // A course through the middle nodes of its long steps, and not through the middles of their lines, turns 400 degrees a km.
    expect(all.turn / all.km).toBeLessThanOrEqual(320);
  });
});

/** The standing road `way` from its vertex `at` on, away from the town. */
function onward(g: Grown, way: string, at: LatticePoint, beyond: ReadonlyMap<string, number>): { x: number; y: number }[] {
  const r = g.k.resolve({ role: 'way', entity: way }, GROUND);
  if (r.view !== 'edges') throw new Error(`later-fork.test: ${way} has no line`);
  const v = g.plat.vertices;
  const o = g.plat.halfEdges.origin;
  for (const run of r.runs) {
    const pts = [...run.map((h) => o[h]), o[run[run.length - 1] ^ 1]].map((i) => P(v.x[i], v.y[i]));
    const i = pts.findIndex((p) => keyOf(p) === keyOf(at));
    if (i < 0) continue;
    const [back, on] = [pts.slice(0, i + 1).reverse(), pts.slice(i)];
    const far = (l: LatticePoint[]): number => (l.length < 2 ? -1 : (beyond.get(keyOf(l[1])) ?? 0));
    return far(on) > far(back) ? on : back;
  }
  throw new Error(`later-fork.test: ${keyOf(at)} is no vertex of ${way}`);
}

describe('a later road that doubles back is laid again, its gate kept', () => {
  it('relief-3000 CITY 1, the second wall\'s first road: less of it near itself, the same last steps before the gate', { timeout: 300_000 }, () => {
    const [laid, first] = [true, false].map((on) => {
      calm.on = on;
      const state = deriveToS5(RELIEF_3000, 1, 'default');
      calm.asked = [];
      const road = step(state).roads[0];
      const near = state.slice.site.tables.table('ways').num('primary', 'separationM') * 100;
      const gate = road.nodes.indexOf(road.pick.edge[0]);
      // The way up to the straight steps is laid again, the first of them the node it leaves by; then the way beyond the gate.
      const [inner, outer] = calm.asked;
      expect([inner.nodes[inner.nodes.length - 1], inner.after]).toEqual([road.nodes[gate - 2], road.nodes[gate - 1]]);
      expect([outer.nodes[0], outer.after]).toEqual([road.nodes[gate + 1], -1]);
      return { state, road, steps: road.nodes.slice(gate - 2, gate + 2), bends: bendsOf(road.nodes.map((v) => state.slice.lattice.points[v]), near) };
    });
    expect(laid.road.pick.edge).toEqual(first.road.pick.edge);
    expect(laid.steps).toEqual(first.steps);
    expect(laid.steps.slice(2)).toEqual([laid.road.pick.edge[0], laid.road.pick.edge[1]]);
    expect(laid.road.nodes).not.toEqual(first.road.nodes);
    // The four nodes on either side of the edge keep their places in the line, whatever step passes them.
    const at = laid.road.nodes.indexOf(laid.road.pick.edge[0]);
    for (const v of laid.road.nodes.slice(at - 3, at + 5)) expect(laid.road.points).toContainEqual(laid.state.slice.lattice.points[v]);
    expect(laid.bends.nearCm + 10_000 * laid.bends.turnBacks).toBeLessThan(first.bends.nearCm + 10_000 * first.bends.turnBacks);
  });

  it('relief-3000 CITY 2, the last stage: a road that parts out in the open is laid again too, whole, and comes less near itself', { timeout: 300_000 }, () => {
    const [laid, first] = [true, false].map((on) => {
      const state = deriveToS5(RELIEF_3000, 2, 'default');
      const stream = mainRoadStream(state.slice);
      for (const r of [mainRoadsStep(state, 2, stream), traceStep(state, 2)]) expect(r.ok).toBe(true);
      // The second wall stands as the town has it; the switch is thrown for the last stage's roads alone.
      calm.on = on;
      calm.asked = [];
      const m = mainRoadsStep(state, 3, stream);
      if (!m.ok) throw new Error(`later-fork.test: ${m.code} ${m.detail}`);
      const near = state.slice.site.tables.table('ways').num('primary', 'separationM') * 100;
      const forked = m.value.roads.filter((r) => r.forked);
      // Each course was handed to `calmCourse` from its first node on, no neighbour held at either end.
      for (const r of forked) expect(calm.asked.some((q) => q.after === -1 && q.nodes[0] === r.nodes[0])).toBe(true);
      const bends = forked.map((r) => bendsOf(r.nodes.map((v) => state.slice.lattice.points[v]), near));
      return { forked, measure: bends.reduce((s, b) => s + b.nearCm + 10_000 * b.turnBacks, 0) };
    });
    expect(laid.forked.length).toBeGreaterThan(0);
    expect(laid.forked.map((r) => r.nodes)).not.toEqual(first.forked.map((r) => r.nodes));
    expect(laid.measure).toBeLessThan(first.measure);
  });
});
