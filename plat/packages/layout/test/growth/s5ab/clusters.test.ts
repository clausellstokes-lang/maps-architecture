// The loose clusters outside the last wall (M0-c-04 hardening round S15, line 4; §4.4 S5a *Boundary*): what a row's numbers say of a
// cluster with no town asked; and on a made round town with four gate roads, where clusters stand and where they do not. The
// towns are clusters-towns.test.ts's.
import { describe, expect, it } from 'vitest';
import { createRng, seedKey, STAGES, CONCERNS, type LatticePoint, type StageId } from '@plat/kernel';
import { clusterPlan, CLUSTER_DRAWS, crossedClusters, looseClusters, sideWeights, widerRibbon, withClusters, type ClusterCells, type Cluster, type ClustersInput, type ClustersReport } from '../../../src/growth/clusters.js';
import { ribbonField, stageBoundary, type GivenLane, type StageBoundary, type WayLine } from '../../../src/growth/boundary.js';
import { flatFixture, type Field, type Lattice } from '../../../src/index.js';
import { crossRoads, EVEN_ROWS, ground, nodeAt, walk, WALLED_CM, type Ground } from './made.js';
import { area, insideRing, kernelFor, meetings, P, ringDist, segDist } from './support.js';

const HA = 100_000_000;
/** The cells as walls.json has them, but the share: the made town takes what stands. */
const CELLS: ClusterCells = { everyCm2: 13.5 * HA, count: [2, 8], sizeCm2: [0.4 * HA, 2 * HA], largeCm2: [3 * HA, 5 * HA], largeShare: 0.1, gapCm: [6_000, 25_000], share: 1 };

const NAMES = ['kind', 'road', 'size', 'side', 'at', 'turn', 'gap', 'knee', 'kneeTurn', 'bend', 'left', 'right', 'short', 'from', 'cutLeft', 'thenLeft', 'cutRight', 'thenRight'] as const;
type Row = Partial<Record<(typeof NAMES)[number], number>>;
const KIND = { gate: 0.1, fork: 0.3, road: 0.6, wedge: 0.9 } as const;
/** A row's 26 numbers: 0.5 but for those named. */
const row = (r: Row): number[] => [...NAMES.map((n) => r[n] ?? 0.5), ...Array.from({ length: 8 }, () => 0.5)];
/** The block: the first side of the town begins due south-east, so that each road of the cross lies in the middle of a side of its own. */
function block(rows: readonly Row[], sides: readonly number[] = [1, 1, 1, 1, 1, 1], bearing = 0): number[] {
  const out = [bearing, 0, ...sides, ...rows.flatMap(row)];
  // The rows not given ask for a hamlet at a place no road reaches.
  while (out.length < CLUSTER_DRAWS) out.push(...row({ kind: KIND.wedge, at: 1, gap: 1, size: 1 }));
  return out;
}

const segs = (line: readonly LatticePoint[]): [LatticePoint, LatticePoint][] => line.slice(1).map((q, i) => [line[i], q]);
const lineDist = (p: { x: number; y: number }, line: readonly { x: number; y: number }[]): number => Math.min(...line.slice(1).map((q, i) => segDist(p, line[i], q)));
/** The points of a closed ring, 5 m apart. */
const along = (ring: readonly LatticePoint[]): { x: number; y: number }[] =>
  ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 500));
    return Array.from({ length: n }, (_, k) => ({ x: a.x + (k / n) * (b.x - a.x), y: a.y + (k / n) * (b.y - a.y) }));
  });
const apart = (a: readonly LatticePoint[], b: readonly LatticePoint[]): number => Math.min(...along(a).map((p) => ringDist(p, b)));

describe('what a row\'s numbers say, the town not asked', () => {
  const plan = (r: Row): ReturnType<typeof clusterPlan> => clusterPlan(row(r), CELLS);

  it('0.5 everywhere: both sides 35 m deep in their first half and 41 m in the second, the right one whole, the left one half of it from a quarter on, the lane straight', () => {
    const p = plan({ kind: KIND.wedge });
    for (const s of [p.left, p.right]) expect([s.first, s.cut, s.then, s.mean]).toEqual([3_500, 0.5, 4_100, 3_800]);
    expect([p.right.on, p.left.on]).toEqual([{ from: 0, part: 1 }, { from: 0.25, part: 0.5 }]);
    expect([p.lane.kneeAt, p.lane.kneeDeg, p.lane.bendDeg, p.lane.deg]).toEqual([0.5, 0, 0, 60]);
    expect(p.wideCm).toBe(1.5 * 3_800);
    // 0.5 of the nine tenths of small ones: (0.5 − 0.1) ÷ 0.9 over 0.4 to 2 ha.
    expect(p.landCm2 / HA).toBeCloseTo(0.4 + 1.6 * (0.4 / 0.9), 9);
    expect(p.lengthCm).toBeCloseTo(p.landCm2 / p.wideCm, 6);
    expect(p.gapCm).toBe(6_000 + 19_000 * 0.25);
    expect(p.offCm).toBe(35_000);
  });

  it('0.2 on the left and 0.8 on the right: 29 m to 0.35 of it and 37 m beyond, 41 m to 0.65 and 33 m beyond', () => {
    const p = plan({ left: 0.2, cutLeft: 0.2, thenLeft: 0.2, right: 0.8, cutRight: 0.8, thenRight: 0.8 });
    expect([p.left.first, p.left.cut, p.left.then].map((v) => Math.round(1e6 * v) / 1e6)).toEqual([2_900, 0.35, 3_700]);
    expect([p.right.first, p.right.cut, p.right.then].map((v) => Math.round(1e6 * v) / 1e6)).toEqual([4_100, 0.65, 3_300]);
  });

  it('0 and 1 for the lane\'s turn and its bend: 20 degrees to the right at the knee, 25 to the left in the middle of the plots', () => {
    const p = plan({ kind: KIND.wedge, kneeTurn: 0, bend: 1 });
    expect([p.lane.kneeDeg, p.lane.bendDeg]).toEqual([-20, 25]);
    // The lane leaves to the left under a half, at 60 to 120 degrees by what is left of the number.
    expect([0, 0.25, 0.499, 0.5, 0.75].map((turn) => [plan({ turn }).lane.side, Math.round(plan({ turn }).lane.deg)])).toEqual([[1, 60], [1, 90], [1, 120], [-1, 60], [-1, 90]]);
  });

  it('the kinds are a quarter each, each with its own place on the road', () => {
    const at = (kind: number, u: number): [string, number] => [plan({ kind, at: u }).kind, plan({ kind, at: u }).atCm / 100];
    expect([[0, 0], [0.249, 1], [0.25, 0], [0.49, 1], [0.5, 0], [0.74, 1], [0.75, 0], [0.99, 1]].map(([k, u]) => at(k, u))).toEqual([['gate', 30], ['gate', 150], ['fork', 150], ['fork', 350], ['road', 700], ['road', 1250], ['wedge', 500], ['wedge', 1100]]);
  });

  it('one size number for both questions: under 0.1 a large one of 3 to 5 ha, else 0.4 to 2; one in four of those up to 0.9 ha on one side', () => {
    expect([0, 0.0999, 0.1, 1].map((size) => [plan({ size }).large, Number((plan({ size }).landCm2 / HA).toFixed(2))])).toEqual([[true, 3], [true, 5], [false, 0.4], [false, 2]]);
    const sides = (size: number, side: number): string => { const p = plan({ size, side }); return `${p.left.on === null ? '' : 'l'}${p.right.on === null ? '' : 'r'}`; };
    expect([0.12, 0.13, 0.24, 0.25].map((s) => sides(0.2, s))).toEqual(['l', 'r', 'r', 'lr']);
    // 0.9 ha is at 0.38125; no large one, and none above it.
    expect([sides(0.38, 0.1), sides(0.39, 0.1), sides(0.05, 0.1)]).toEqual(['l', 'lr', 'lr']);
    // One side alone runs the whole length.
    expect(plan({ size: 0.2, side: 0.1, short: 0.9 }).left.on).toEqual({ from: 0, part: 1 });
    // The longer side is the left one under a half; the shorter takes a half to all of it.
    expect([plan({ short: 0.49, from: 1 }).left.on, plan({ short: 0.499999, from: 1 }).right.on?.part]).toEqual([{ from: 0, part: 1 }, expect.closeTo(1, 4)]);
    expect(plan({ short: 0.25, from: 1 }).right.on).toEqual({ from: 0.25, part: 0.75 });
  });

  it('a large one has half its land along its road, and there two lanes out of its middle; on a lane of its own it has that half alone', () => {
    const u = [...row({ kind: KIND.fork, size: 0.05, turn: 0.2 }).slice(0, 18), 0, 1, 0, 1, 1, 0, 1, 0];
    const p = clusterPlan(u, CELLS);
    expect(p.lengthCm).toBeCloseTo(Math.min(28_000, (0.5 * p.landCm2) / p.wideCm), 6);
    expect(p.arms.map((a) => [a.side, Math.round(a.deg), a.left, a.right, a.toLeft, a.toRight])).toEqual([[1, 72, 2_500, 4_500, 0.5, 1], [-1, 102, 4_500, 2_500, 1, 0.5]]);
    expect(clusterPlan([KIND.wedge, ...u.slice(1)], CELLS).arms).toEqual([]);
    // Large by rule: its size's number read whole over 3 to 5 ha.
    const byRule = clusterPlan(row({ kind: KIND.road, size: 0.5 }), CELLS, true);
    expect([byRule.large, byRule.landCm2 / HA, byRule.arms.length]).toEqual([true, 4, 2]);
  });

  it('over random numbers the two depths of a side lie in 25 to 45 m and 6 m or more apart, neither of them drawn twice for one place in the range', () => {
    const s = createRng().stream(seedKey(7), STAGES.S5 as StageId, CONCERNS['growth.weight'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
    let [low, high] = [0, 0];
    for (let i = 0; i < 2_000; i += 1) {
      const p = clusterPlan(Array.from({ length: 26 }, () => s.float01()), CELLS);
      for (const { first, then, cut } of [p.left, p.right]) {
        expect(Math.min(first, then)).toBeGreaterThanOrEqual(2_500);
        expect(Math.max(first, then)).toBeLessThanOrEqual(4_500);
        expect(Math.abs(first - then)).toBeGreaterThanOrEqual(600 - 1e-9);
        expect([cut >= 0.25, cut <= 0.75]).toEqual([true, true]);
        if (then < first) low += 1;
        else high += 1;
      }
      expect([p.lengthCm >= 4_000, p.lengthCm <= 28_000]).toEqual([true, true]);
    }
    // Half of the second depths lie below the first ones.
    expect(low / (low + high)).toBeGreaterThan(0.45);
    expect(low / (low + high)).toBeLessThan(0.55);
  });

  it('one side of the town in three has nothing; where all have nothing the spare number\'s has all', () => {
    expect(sideWeights(0.9, [0, 1 / 3, 0.5, 2 / 3, 1, 0.2]).map((w) => Number(w.toFixed(6)))).toEqual([0, 0, 0.25, 0.5, 1, 0]);
    expect(sideWeights(0.5, [0.1, 0.2, 0.3, 0.1, 0, 0.33])).toEqual([0, 0, 0, 1, 0, 0]);
    expect(sideWeights(0.999, [0, 0])).toEqual([0, 1]);
  });
});

// ---- the made town --------------------------------------------------------------------------------------------------------

const WALL = Array.from({ length: 48 }, (_, i) => P(Math.round((WALLED_CM + 1_000) * Math.cos((i * Math.PI) / 24 + 0.03)), Math.round((WALLED_CM + 1_000) * Math.sin((i * Math.PI) / 24 + 0.03))));
const kernel = kernelFor(flatFixture(1, { tables: EVEN_ROWS })).k;
const wayOf = (l: Lattice, nodes: readonly number[], i: number): WayLine => ({ way: `way:${String(i)}`, runs: [{ points: nodes.map((v) => l.points[v]), halfEdges: [] }] });
/** The land of `ha` along the roads, evenly shared: its outline. */
function suburbs(g: Ground, roads: readonly (readonly number[])[], ha: number): StageBoundary {
  const T: Field = { lattice: g.lattice, T: new Float64Array(g.lattice.points.length), road: new Uint8Array(g.lattice.graph.targets.length), a: 1.3 };
  const town = g.town.reduce((s, x, u) => s + (x === 1 && g.lattice.interior[u] === 1 ? 1 : 0), 0) * g.lattice.cellAreaCm2;
  return { ...stageBoundary(ribbonField(T, g.town, roads.map((nodes) => ({ nodes })), 4), 2, { stagesHa: [town / HA, ha] }, { enclosure: g.town, spanReachCm: 15_000 }), ribbon: true };
}
interface Over extends Partial<Omit<ClustersInput, 'cells'>> {
  readonly cells?: Partial<ClusterCells>;
  readonly roads?: readonly (readonly number[])[];
}
function clusters(g: Ground, over: Over = {}): ClustersReport {
  const { cells, roads = crossRoads(g.lattice), ...rest } = over;
  return looseClusters({ kernel, lattice: g.lattice, wall: WALL, outline: WALL, lanes: [], askedCm2: 60 * HA, ways: roads.map((r, i) => wayOf(g.lattice, r, i)), courses: roads.map((nodes) => ({ nodes })), draw: block([]), cells: { ...CELLS, ...cells }, ...rest });
}
/** Every promise a cluster makes of its place. */
function holds(g: Ground, r: ClustersReport, outline: readonly LatticePoint[], roads: readonly (readonly number[])[]): void {
  const lines = roads.map((nodes) => nodes.map((v) => g.lattice.points[v]));
  const crossings = lines.map((l) => meetings(segs(l), WALL)[0]);
  for (const [i, c] of r.clusters.entries()) {
    expect(area(c.ring)).toBeCloseTo(c.landCm2, 0);
    expect(area(c.ring) / HA).toBeGreaterThan(0.38);
    expect(apart(c.ring, outline)).toBeGreaterThanOrEqual(6_000 - 1);
    expect(apart(c.ring, WALL)).toBeGreaterThanOrEqual(6_000 - 1);
    for (const d of r.clusters.slice(0, i)) expect(apart(c.ring, d.ring)).toBeGreaterThanOrEqual(8_000 - 1);
    for (const p of c.ring) expect(Math.min(...crossings.map((q) => Math.hypot(p.x - q.x, p.y - q.y)))).toBeLessThanOrEqual(150_000);
    lines.forEach((l, j) => { if (`way:${String(j)}` !== c.road) expect(Math.min(...along(c.ring).map((p) => lineDist(p, l)))).toBeGreaterThanOrEqual(3_000 - 1); });
    for (const lane of c.lanes) {
      expect([lane.way, lane.kind]).toEqual([c.road, 'cluster']);
      expect(lineDist(lane.line[0], lines[Number(c.road.slice(4))])).toBeLessThan(2);
      // Its far end stands in its own land, or on its edge: a step under a metre in the ring there is left out.
      expect(insideRing(c.ring, lane.line[lane.line.length - 1]) ? 0 : ringDist(lane.line[lane.line.length - 1], c.ring)).toBeLessThan(100);
    }
  }
}

describe('on a round town with four gate roads', () => {
  const g = ground();
  const roads = crossRoads(g.lattice);
  const edge = suburbs(g, roads, 60);

  it('60 ha asked, every side with land: four clusters, each clear of the town, the roads and one another', { timeout: 120_000 }, () => {
    let laid = 0;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const s = createRng().stream(seedKey(seed), STAGES.S5 as StageId, CONCERNS['growth.weight'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
      const draw = Array.from({ length: CLUSTER_DRAWS }, (_, i) => (i >= 2 && i < 8 ? 1 : s.float01()));
      const r = clusters(g, { outline: edge.set.outline, draw });
      expect(r.wanted).toBe(4);
      expect(r.clusters.length, `seed ${String(seed)}: ${JSON.stringify(r.fell)}`).toBe(4);
      holds(g, r, edge.set.outline, roads);
      laid += r.clusters.filter((c) => c.lanes.length > 0).length;
      // Every row before the last that stands is a cluster or has its reason.
      const last = r.clusters[3].row;
      expect([...r.clusters.map((c) => c.row), ...r.fell.map((f) => f.row)].sort((a, b) => a - b)).toEqual(Array.from({ length: last + 1 }, (_, i) => i));
    }
    expect(laid).toBeGreaterThan(8);
  });

  it('how many are asked, and how many of them are large by rule: past 108 ha one, past 162 two, of the kinds on a road', { timeout: 60_000 }, () => {
    const wanted = (ha: number): number => clusters(g, { askedCm2: ha * HA }).wanted;
    expect([1, 33, 34, 60, 101, 102, 400].map(wanted)).toEqual([2, 2, 3, 4, 7, 8, 8]);
    const rows: Row[] = [{ kind: KIND.wedge, size: 0.5, road: 0.1 }, { kind: KIND.fork, size: 0, road: 0.1 }, { kind: KIND.fork, size: 0.5, road: 0.4 }, { kind: KIND.road, size: 0.5, road: 0.6 }, { kind: KIND.road, size: 0.5, road: 0.9 }];
    const large = (ha: number, over: readonly Row[] = rows): [number, boolean][] => clusters(g, { askedCm2: ha * HA, draw: block(over) }).clusters.slice(0, 5).map((c) => [c.row, c.large]);
    const none = rows.map((r) => ({ ...r, size: 0.5 }));
    expect(large(107, none)).toEqual([[0, false], [1, false], [2, false], [3, false], [4, false]]);
    expect(large(109, none)).toEqual([[0, false], [1, true], [2, false], [3, false], [4, false]]);
    expect(large(163, none)).toEqual([[0, false], [1, true], [2, true], [3, false], [4, false]]);
    // One that is large by chance counts.
    expect(large(109)).toEqual([[0, false], [1, true], [2, false], [3, false], [4, false]]);
    expect(large(163)).toEqual([[0, false], [1, true], [2, true], [3, false], [4, false]]);
    expect(large(109, [{ kind: KIND.wedge, size: 0.05, road: 0.1 }, ...none.slice(1)])).toEqual([[0, true], [1, false], [2, false], [3, false], [4, false]]);
  });

  it('a large one on a road is one ring of 3 to 5 ha, with a lane to each side out of its middle', { timeout: 60_000 }, () => {
    const [c] = clusters(g, { draw: block([{ kind: KIND.fork, size: 0.05, road: 0.1, at: 0.9 }]) }).clusters;
    expect([c.large, c.lanes.length, c.sides]).toEqual([true, 2, 'both']);
    // Four hectares asked: half along the road, the rest along the lanes.
    expect(Math.abs(c.landCm2 / HA - 4)).toBeLessThan(0.45);
    const [l, r] = c.lanes.map((x) => x.line);
    expect(l[0]).toEqual(r[0]);
    expect([l[1].y > 10_000, r[1].y < -10_000]).toEqual([true, true]);
    // Where the road leaves too little for a lane, none is built: 60 m of a road that ends.
    const lone = clusters(g, { draw: block([{ kind: KIND.fork, size: 0, road: 0.1, at: 0.9, left: 0, right: 0, thenLeft: 0, thenRight: 0 }]) }).clusters[0];
    expect(lone.lanes.length).toBe(2);
  });

  it('a road whose suburb ends 1 380 m out has none of the kinds on a road; one that leaves 60 m or less is no place either', { timeout: 60_000 }, () => {
    const finger = (cm: number): LatticePoint[] => [P(WALLED_CM - 5_000, -4_000), P(WALLED_CM + 1_000 + cm, -4_000), P(WALLED_CM + 1_000 + cm, 4_000), P(WALLED_CM - 5_000, 4_000)];
    // Only the first road has weight: the sides are given so, the round beginning at 330 degrees.
    const only = (rows: readonly Row[]): number[] => block(rows, [1, 0, 0, 0, 0, 0], 11 / 12);
    const rows: Row[] = [{ kind: KIND.fork }, { kind: KIND.road }, { kind: KIND.road, at: 1 }];
    const far = clusters(g, { outline: finger(138_000), draw: only(rows) });
    expect(far.clusters).toEqual([]);
    expect(far.fell.slice(0, 3).map((f) => f.why)).toEqual(['no road', 'no road', 'no road']);
    // 1 000 m: the drawn place is passed over for the gap beyond the suburb, 60 + 190 u² m.
    const some = clusters(g, { outline: finger(100_000), draw: only([{ kind: KIND.fork, gap: 0.5 }]) });
    expect(some.clusters[0].atCm).toBe(100_000 + 6_000 + 4_750);
    const past = clusters(g, { outline: finger(120_000), draw: only([{ kind: KIND.fork, gap: 1 }]) });
    expect([past.clusters, past.fell[0].why]).toEqual([[], 'past the road']);
  });

  it('a side with no weight has no cluster on its roads; one road alone in such a side: none at all, no throw', { timeout: 60_000 }, () => {
    const rows: Row[] = [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95].flatMap((road) => [{ kind: KIND.fork, road }, { kind: KIND.wedge, road }]);
    const all = clusters(g, { askedCm2: 100 * HA, draw: block(rows, [1, 1, 1, 1, 1, 1], 11 / 12) }).clusters.map((c) => c.road);
    expect(new Set(all)).toEqual(new Set(['way:0', 'way:1', 'way:2', 'way:3']));
    // The sides from 330 degrees on: the east road lies in the first, the north one in the second or third, the west one in the fourth.
    const less = clusters(g, { askedCm2: 100 * HA, draw: block(rows, [0.2, 1, 1, 1, 1, 1], 11 / 12) }).clusters.map((c) => c.road);
    expect(new Set(less)).toEqual(new Set(['way:1', 'way:2', 'way:3']));
    const one = clusters(g, { roads: [roads[0]], draw: block(rows, [0, 1, 1, 1, 1, 1], 11 / 12) });
    expect([one.clusters, one.fell.every((f) => f.why === 'no road')]).toEqual([[], true]);
    expect(clusters(g, { roads: [], draw: block(rows) }).clusters).toEqual([]);
  });

  it('a side lane that leaves its road inside a suburb has its plots 60 m or more beyond that suburb\'s flank', { timeout: 60_000 }, () => {
    const wide = [P(WALLED_CM - 5_000, -9_000), P(WALLED_CM + 41_000, -9_000), P(WALLED_CM + 41_000, 9_000), P(WALLED_CM - 5_000, 9_000)];
    const [c] = clusters(g, { outline: wide, draw: block([{ kind: KIND.gate, road: 0.1, at: 0.9, turn: 0.25, gap: 0, bend: 0.5, kneeTurn: 0.5 }]) }).clusters;
    expect([c.kind, c.road]).toEqual(['gate', 'way:0']);
    expect(apart(c.ring, wide)).toBeGreaterThanOrEqual(6_000 - 1);
    expect(apart(c.ring, wide)).toBeLessThan(6_600);
    // The lane itself comes out through the flank.
    expect(meetings(segs(c.lanes[0].line), wide).length).toBe(1);
    // With no suburb there its plots begin at the road.
    const [bare] = clusters(g, { draw: block([{ kind: KIND.gate, road: 0.1, at: 0.9, turn: 0.25 }]) }).clusters;
    expect(ringDist(bare.lanes[0].line[0], bare.ring)).toBeLessThan(300);
  });

  it('a lane that finds no place on its side of the road is tried on the other with the same numbers', { timeout: 60_000 }, () => {
    const rows: Row[] = [{ kind: KIND.wedge, road: 0.1, turn: 0.25 }];
    const [left] = clusters(g, { draw: block(rows) }).clusters;
    expect(left.ring.every((p) => p.y > 0)).toBe(true);
    // Steep ground to the north of the road.
    const steep = { ...g.lattice, slope: g.lattice.slope.map((v, u) => (g.lattice.points[u].x > 0 && g.lattice.points[u].y > 10_000 ? 0.2 : v)) };
    const [right] = clusters({ ...g, lattice: steep }, { draw: block(rows) }).clusters;
    expect(right.ring.every((p) => p.y < 0)).toBe(true);
    expect([right.atCm, Math.round(right.landCm2 / 1e6)]).toEqual([left.atCm, expect.closeTo(Math.round(left.landCm2 / 1e6), -1)]);
  });

  it('a row that falls out moves no other\'s numbers', { timeout: 60_000 }, () => {
    const rows: Row[] = [{ kind: KIND.fork, road: 0.1 }, { kind: KIND.road, road: 0.4, size: 0.3 }, { kind: KIND.wedge, road: 0.6 }, { kind: KIND.fork, road: 0.9 }];
    const all = clusters(g, { draw: block(rows) }).clusters;
    expect(all.map((c) => c.row)).toEqual([0, 1, 2, 3]);
    // The second asks for a place 30 m from the wall.
    const less = clusters(g, { draw: block(rows.map((r, i) => (i === 1 ? { kind: KIND.gate, road: 0.4, at: 0, turn: 0.25 } : r))) });
    expect(less.fell[0]).toEqual({ row: 1, kind: 'gate', why: 'at the wall' });
    expect(less.clusters.slice(0, 3)).toEqual([all[0], all[2], all[3]]);
  });

  it('the clusters hold at most their share of the land asked, and one that would pass it is left out for the next', { timeout: 60_000 }, () => {
    const rows: Row[] = [{ kind: KIND.fork, road: 0.1, size: 1 }, { kind: KIND.fork, road: 0.4, size: 1 }, { kind: KIND.fork, road: 0.6, size: 0.2 }];
    const [first, , third] = clusters(g, { draw: block(rows) }).clusters;
    const share = (first.landCm2 + third.landCm2 + 1) / (60 * HA);
    const r = clusters(g, { draw: block(rows), cells: { share } });
    expect(r.clusters.map((c) => c.row)).toEqual([0, 2]);
    expect(r.fell[0]).toEqual({ row: 1, kind: 'fork', why: 'over the share' });
  });

  it('two roads that come within 120 m of each other are asked no farther than there', { timeout: 60_000 }, () => {
    // The second leaves by another gate and comes down to the first about 500 m out.
    const east = roads[0];
    const near = [...walk(g.lattice, nodeAt(g.lattice, 0, 0), [1], 30), ...walk(g.lattice, walk(g.lattice, nodeAt(g.lattice, 0, 0), [1], 30)[30], [0, 5], 90).slice(1)];
    const r = clusters(g, { roads: [east, near], draw: block([{ kind: KIND.road, road: 0.1, at: 0 }, { kind: KIND.fork, road: 0.1, at: 0 }]) });
    const X = near.map((v) => g.lattice.points[v]);
    const close = east.map((v) => g.lattice.points[v]).find((p) => p.x > WALLED_CM + 13_000 && lineDist(p, X) < 12_000) as LatticePoint;
    expect(close.x).toBeLessThan(WALLED_CM + 71_000);
    for (const c of r.clusters.filter((x) => x.road === 'way:0')) for (const p of c.ring) expect(p.x).toBeLessThan(close.x + 2_500);
    expect(r.fell[0]).toMatchObject({ row: 0, why: 'past the road' });
  });
});

describe('the ground and the lanes', () => {
  it('a river along one side: no cluster stands on it, nor has its lane over it', { timeout: 120_000 }, () => {
    const g = ground({ fromCm: WALLED_CM + 60_000, wideCm: 2_000, deckY: 0 });
    const roads = crossRoads(g.lattice);
    const [x0, x1] = [WALLED_CM + 60_000, WALLED_CM + 62_000];
    // One that would lie across the river, and one whose lane would go over it on either side of the road: neither stands.
    for (const over of [{ kind: KIND.fork, road: 0.05, at: 1, size: 0.99 }, { kind: KIND.wedge, road: 0.05, at: 0, turn: 0 }] satisfies Row[]) {
      expect(clusters(ground(), { roads, draw: block([over]) }).clusters.map((c) => c.row)).toEqual([0]);
      expect(clusters(g, { roads, draw: block([over]) }).clusters).toEqual([]);
    }
    const rows: Row[] = [0.05, 0.15, 0.2].flatMap((road) => [{ kind: KIND.road, road, at: 0 }, { kind: KIND.fork, road, at: 1 }, { kind: KIND.wedge, road, turn: 0.1 }, { kind: KIND.wedge, road, at: 0, turn: 0 }, { kind: KIND.wedge, road, at: 1, turn: 0.45, gap: 0 }]);
    const r = clusters(g, { roads, askedCm2: 100 * HA, draw: block(rows) });
    expect(r.clusters.length).toBeGreaterThan(1);
    const wet = (p: { x: number }): boolean => p.x > x0 && p.x < x1;
    for (const c of r.clusters) {
      expect(new Set(c.ring.map((p) => p.x >= x1)).size, 'on one bank').toBe(1);
      expect(c.ring.some(wet)).toBe(false);
      for (const l of c.lanes) expect(meetings(segs(l.line), [P(x0, -240_000), P(x1, -240_000), P(x1, 240_000), P(x0, 240_000)])).toEqual([]);
    }
  });

  it('steep ground, or the edge of the frame, under any of its plots: none', { timeout: 60_000 }, () => {
    const g = ground();
    const rows: Row[] = [{ kind: KIND.fork, road: 0.1, at: 0.5 }];
    const [c] = clusters(g, { draw: block(rows) }).clusters;
    const X = g.lattice.points;
    const back = X.map((p) => insideRing(c.ring, p) && p.y > 2_000);
    expect(back.filter(Boolean).length).toBeGreaterThan(2);
    for (const lattice of [{ ...g.lattice, slope: g.lattice.slope.map((v, u) => (back[u] ? 0.16 : v)) }, { ...g.lattice, interior: g.lattice.interior.map((v, u) => (back[u] ? 0 : v)) }]) {
      expect(clusters({ ...g, lattice }, { draw: block(rows) }).fell[0]).toEqual({ row: 0, kind: 'fork', why: 'ground' });
    }
  });

  it('a lane keeps 30 m from every lane given before it, a row\'s or a cluster\'s, and the plots do too', { timeout: 60_000 }, () => {
    const g = ground();
    const wide = [P(WALLED_CM - 5_000, -9_000), P(WALLED_CM + 41_000, -9_000), P(WALLED_CM + 41_000, 9_000), P(WALLED_CM - 5_000, 9_000)];
    const rows: Row[] = [{ kind: KIND.gate, road: 0.1, at: 0.9, turn: 0.25, gap: 0 }];
    const [alone] = clusters(g, { outline: wide, draw: block(rows) }).clusters;
    const bare = alone.lanes[0].line;
    // A given lane beside its bare part, 25 m or 35 m off it, up to where its plots begin.
    const beside = (cm: number): GivenLane => ({ line: [P(bare[0].x + cm, bare[0].y + 3_500), P(bare[1].x + cm, bare[1].y)], way: 'way:0', kind: 'row' });
    for (const [cm, same] of [[2_500, false], [3_500, true]] as const) {
      const r = clusters(g, { outline: wide, draw: block(rows), lanes: [beside(cm), beside(-3_500)] });
      if (same) expect(r.clusters[0]).toEqual(alone);
      // Barred on its own side of the road, it is laid on the other.
      else expect(r.clusters[0].ring.every((p) => p.y < 0)).toBe(true);
    }
    // A cluster on the road whose plots would lie on a lane given before: none.
    const over: GivenLane = { line: [P(WALLED_CM + 30_000, 0), P(WALLED_CM + 30_000, 40_000)], way: 'way:0', kind: 'row' };
    const fork: Row[] = [{ kind: KIND.fork, road: 0.1, at: 0.6 }];
    expect(clusters(g, { draw: block(fork) }).clusters.length).toBe(1);
    expect(clusters(g, { draw: block(fork), lanes: [over] }).fell[0]).toMatchObject({ row: 0, why: 'at a lane' });
  });

  it('no sharp corner at the road: a lane whose road bends after it, so that 15 m out it stands under 10 m from it, is not laid', { timeout: 60_000 }, () => {
    const g = ground();
    // The road runs east and, 10 m beyond the lane, may turn back to the left across where the lane would go.
    const at = WALLED_CM + 1_000 + 9_000;
    const bent = (x: number, y: number): WayLine => ({ way: 'way:0', runs: [{ points: [P(0, 0), P(at + 1_000, 0), P(at + 1_000 + x, y), P(at + 1_000 + 4 * x, 4 * y)], halfEdges: [] }] });
    const numbers = block([{ kind: KIND.gate, road: 0.1, at: 0.5, turn: 0, size: 0.2, side: 0.2 }]);
    const run = (way: WayLine): ClustersReport => clusters(g, { ways: [way], courses: [{ nodes: crossRoads(g.lattice)[0] }], draw: numbers });
    // Straight on, the lane to the left at 60 degrees stands.
    const straight = run(bent(20_000, 0));
    expect(straight.clusters[0].ring.some((p) => p.y > 5_000)).toBe(true);
    // Turned by 100 degrees the road runs beside it: the lane is laid on the other side, or not at all.
    const turned = run(bent(-3_470, 19_700));
    expect(turned.clusters.filter((c) => c.ring.some((p) => p.y > 5_000))).toEqual([]);
    expect([...turned.clusters.map((c) => c.row), ...turned.fell.map((f) => f.row)]).toContain(0);
  });
});

describe('a later main road takes a cluster away', () => {
  const ring = [P(0, 0), P(10_000, 0), P(10_000, 5_000), P(0, 5_000)];
  const c: Cluster = { row: 0, kind: 'wedge', large: false, road: 'way:1', atCm: 0, lengthCm: 10_000, sides: 'both', depthsCm: [], landCm2: 5e7, ring, lanes: [{ line: [P(5_000, 40_000), P(5_000, 0)], way: 'way:1', kind: 'cluster' }], left: null };
  const other: Cluster = { ...c, row: 1, ring: ring.map((p) => P(p.x + 100_000, p.y)), lanes: [] };
  const row0: GivenLane = { line: [P(0, 0), P(1, 1)], way: 'way:9', kind: 'row' };
  const b = { k: 2, loose: [ring, other.ring], looseCm2: 1e8, lanes: [row0, ...c.lanes] } as unknown as StageBoundary;

  it('through its land, within 15 m of it, or across its lane alone; a road farther off leaves it', () => {
    const left = (pts: readonly LatticePoint[]): (string | null)[] => crossedClusters([c, other], [{ points: pts }]).map((x) => x.left);
    expect(left([P(-50_000, 2_000), P(50_000, 2_000)])).toEqual(['road', null]);
    expect(left([P(-50_000, -1_400), P(50_000, -1_400)])).toEqual(['road', null]);
    expect(left([P(-50_000, -1_600), P(50_000, -1_600)])).toEqual([null, null]);
    // 200 m from its land, across the lane.
    expect(left([P(-50_000, 25_000), P(50_000, 25_000)])).toEqual(['road', null]);
    expect(left([P(-50_000, 41_000), P(50_000, 41_000)])).toEqual([null, null]);
    expect(crossedClusters([c], [])).toEqual([c]);
  });

  it('its ring, its land and its lane go from the boundary, and the rows\' lanes stay', () => {
    const [gone] = crossedClusters([c], [{ points: [P(-50_000, 25_000), P(50_000, 25_000)] }]);
    const now = withClusters(b, [row0], [gone, other]);
    expect([now.loose, now.looseCm2, now.lanes]).toEqual([[other.ring], 5e7, [row0]]);
    const none = withClusters(b, [], [gone]);
    expect(['loose', 'looseCm2', 'lanes'].filter((x) => x in none)).toEqual([]);
  });
});

describe('a wider edge of the same stage', () => {
  const box = (x0: number, y0: number, x1: number, y1: number): LatticePoint[] => [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)];
  const lanes: GivenLane[] = [{ line: [P(0, 0), P(9, 9)], way: 'way:1', kind: 'cluster' }];
  const near = box(12_000, 0, 20_000, 8_000);
  const far = box(60_000, 0, 70_000, 8_000);
  const old = { loose: [near, far], looseCm2: 1.44e8, lanes, ribbon: true } as unknown as StageBoundary;
  const at = (x: number): StageBoundary => ({ k: 2, set: { outline: box(0, 0, x, 30_000), selected: new Uint8Array(1) } }) as unknown as StageBoundary;

  it('keeps the lanes, the rings and their land; a ring it runs into is joined to the outline, its land still off the quota', () => {
    const clear = widerRibbon(kernel, at(10_000), old);
    expect([clear.ribbon, clear.lanes, clear.loose, clear.looseCm2]).toEqual([true, lanes, [near, far], 1.44e8]);
    expect(clear.set.outline).toEqual(at(10_000).set.outline);
    const into = widerRibbon(kernel, at(15_000), old);
    expect([into.lanes, into.loose, into.looseCm2]).toEqual([lanes, [far], 1.44e8]);
    expect(area(into.set.outline)).toBe(area(at(15_000).set.outline) + 5_000 * 8_000);
    expect(insideRing(into.set.outline, { x: 19_000, y: 4_000 })).toBe(true);
    // No cluster, no lane: neither field.
    expect(['loose', 'looseCm2', 'lanes'].filter((x) => x in widerRibbon(kernel, at(15_000), { ribbon: true } as unknown as StageBoundary))).toEqual([]);
  });
});
