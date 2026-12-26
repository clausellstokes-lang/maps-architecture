// Ground outside the last wall that no road reaches is no land of the last stage (M0-c-04 S23, LINE 5; §4.4 S5a; Q389, J897). Where a
// later wall takes the older one's line, the ground between that line and the stage's edge lies outside the wall. The last stage starts
// from the edge's selection without the pieces of 0.5 ha or more of it that no standing main road sets a node on; their land is taken
// elsewhere. Pieces and what serves them are counted here from the lattice. Dry made towns, and towns of the base's own families.
import { describe, expect, it } from 'vitest';
import { HA_CM2, mainRoadsStep, mainRoadStream, RIVER_BLUEPRINT, traceStep, type GrowthStage, type GrowthState, type StageBoundary } from '../../../src/index.js';
import { leastCourse } from '../../../src/siting/wide.js';
import { secondStage } from './rivertown.js';
import { deriveToS5, RELIEF_60 } from './sitefix.js';
import { insideRing, ringDist } from './support.js';
import { dryTown, roadStraightOut, streetWithin } from './two-walls.js';

type XY = { x: number; y: number };
interface Ground {
  readonly nodes: readonly number[];
  readonly ha: number;
  readonly served: boolean;
}

/** The dry, interior nodes of a selection outside the last wall, in connected pieces of 0.5 ha or more, each with whether a main road's course (`stages` of the state's among them) sets a node on it. */
function pieces(g: GrowthState, selected: Uint8Array, wall: readonly XY[], stages: readonly GrowthStage[]): Ground[] {
  const l = g.slice.lattice;
  const on = new Set(l.points.flatMap((p, i) => (selected[i] === 1 && l.interior[i] === 1 && l.water[i] === 0 && !insideRing(wall, p) && ringDist(p, wall) > 0 ? [i] : [])));
  const roads = new Set([...g.outward, ...stages.flatMap((s) => s.roads)].flatMap((c) => [...c.nodes]));
  const out: Ground[] = [];
  for (const u of on) {
    const nodes = [u];
    on.delete(u);
    for (const v of nodes) for (const w of l.adjacency.subarray(6 * v, 6 * v + 6)) if (on.delete(w)) nodes.push(w);
    const ha = (nodes.length * l.cellAreaCm2) / HA_CM2;
    if (ha >= 0.5) out.push({ nodes, ha, served: nodes.some((v) => roads.has(v)) });
  }
  return out;
}
const landHa = (g: GrowthState, selected: Uint8Array): number => {
  const l = g.slice.lattice;
  return (l.points.filter((_p, i) => selected[i] === 1 && l.interior[i] === 1 && l.water[i] === 0).length * l.cellAreaCm2) / HA_CM2;
};

/** The last stage begun on a town whose second wall stands: its land, what it started from, and the pieces of the second stage's selection outside the wall. */
function last(g: GrowthState): { s3: GrowthStage & { boundary: StageBoundary }; started: Uint8Array; was: Ground[]; rowsHa: number } {
  const [s1, s2] = g.stages;
  const own = g.enclosure;
  const before = own.slice();
  const wall = s2.wall ?? [];
  const was = pieces(g, before, wall, [s1, s2]);
  const m = mainRoadsStep(g, 3, mainRoadStream(g.slice));
  if (!m.ok) throw new Error(`served.test: ${m.code} ${m.detail}`);
  const s3 = m.value as GrowthStage & { boundary: StageBoundary };
  const started = g.enclosure;
  // The stage before keeps its record; what goes is each unserved piece whole, and nothing else.
  expect(s2.boundary?.set.selected === own).toBe(true);
  expect(own.reduce((n, v, i) => n + (v !== before[i] ? 1 : 0), 0)).toBe(0);
  const gone = new Set(was.filter((p) => !p.served).flatMap((p) => p.nodes));
  expect(before.reduce((n, v, i) => n + (started[i] !== (gone.has(i) ? 0 : v) ? 1 : 0), 0)).toBe(0);
  if (gone.size === 0) expect(started === own).toBe(true);
  // All of the stage reads that one enclosure: its field holds it at 0 and nothing of a piece that is gone, and its own measure is of it.
  const { boundary: b } = s3;
  expect(b.enclosureCm2 / HA_CM2).toBeCloseTo(landHa(g, started), 6);
  expect([...gone].filter((i) => b.source.T[i] === 0)).toEqual([]);
  // The rows along the wall are not judged by it: held at 0 beside the enclosure, off the roads' own first nodes, stands their ground.
  const rowsHa = (s3.outside?.rows.rows ?? []).filter((r) => r.dropped === null).reduce((s, r) => s + r.landCm2, 0) / HA_CM2;
  const roads = new Set([...g.outward, ...g.stages.flatMap((s) => s.roads)].flatMap((c) => [...c.nodes]));
  const beside = Uint8Array.from(b.field.T, (t, i) => (t === 0 && started[i] === 0 && !roads.has(i) && b.set.selected[i] === 1 ? 1 : 0));
  expect(Math.abs(landHa(g, beside) - rowsHa)).toBeLessThan(0.2);
  // The hectares are laid elsewhere: the land of all three stages is what was asked, to a cell, less the loose clusters'.
  const asked = g.slice.site.land.stagesHa.reduce((s, ha) => s + ha, 0);
  expect(b.capped).toBe(false);
  // A cluster one of the stage's new roads drops counts: no other land is taken for it (M0-c-04 S15).
  const loose = (s3.outside?.clusters.clusters ?? []).reduce((s, c) => s + c.landCm2, 0) / HA_CM2;
  expect(Math.abs(b.landCm2 / HA_CM2 + loose - asked)).toBeLessThanOrEqual(g.slice.lattice.cellAreaCm2 / HA_CM2);
  return { s3, started, was, rowsHa };
}
/** No piece of the stage's land outside the wall is without a road or a row's or a cluster's lane. */
function allServed(g: GrowthState, s3: GrowthStage & { boundary: StageBoundary }): void {
  const wall = g.stages[1].wall ?? [];
  const lanes = (s3.boundary.lanes ?? []).flatMap((l) => l.line);
  const { points, spacingCm } = g.slice.lattice;
  const bare = pieces(g, s3.boundary.set.selected, wall, g.stages).filter((p) => !p.served && !p.nodes.some((v) => lanes.some((q) => Math.hypot(q.x - points[v].x, q.y - points[v].y) < spacingCm)));
  expect(bare.map((p) => p.ha)).toEqual([]);
}

describe('ground between the shared line and the edge of the stage before', { timeout: 240_000 }, () => {
  it('without a gate there it is no land of the last stage; its hectares are taken elsewhere, and its place is still in the record of the stage before', () => {
    for (const [seed, ha] of [[2, 3.5], [4, 4.4]] as const) {
      const g = dryTown(seed);
      expect(secondStage(g).shared?.stretches).toHaveLength(1);
      const { s3, was } = last(g);
      const gone = was.filter((p) => !p.served);
      expect(gone).toHaveLength(1);
      expect(Math.abs(gone[0].ha - ha)).toBeLessThan(0.2);
      const sel = s3.boundary.set.selected;
      expect(gone[0].nodes.filter((v) => sel[v] === 1)).toEqual([]);
      allServed(g, s3);
    }
  });

  it('with a gate and its road there it stays, whole', () => {
    const g = dryTown(4);
    const road = roadStraightOut(g);
    const t = traceStep(g, 2);
    if (!t.ok) throw new Error(t.detail);
    expect(t.value.shared?.stretches).toHaveLength(1);
    // The road's course, from inside the first wall to its end.
    const { lattice } = g.slice;
    const nodeAt = (p: XY): number => lattice.points.reduce((m, q, i) => (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(lattice.points[m].x - p.x, lattice.points[m].y - p.y) ? i : m), 0);
    const nodes = leastCourse(lattice, [nodeAt({ x: road[0].x * 0.8, y: road[0].y * 0.8 })], [nodeAt(road[road.length - 1])], () => 0)?.nodes ?? [];
    const { s3, was } = last({ ...g, outward: [...g.outward, { ...g.outward[0], nodes }] });
    const there = was.filter((p) => p.ha > 3);
    expect(there.map((p) => p.served)).toEqual([true]);
    expect(there[0].nodes.every((v) => s3.boundary.set.selected[v] === 1)).toBe(true);
  });

  it('a town where a standing road sets one node on such a piece keeps it', () => {
    const g = dryTown(3);
    secondStage(g);
    const { was, started } = last(g);
    expect(was.filter((p) => p.ha > 3).map((p) => p.served)).toEqual([true]);
    expect(started === g.stages[1].boundary?.set.selected).toBe(true);
  });

  it('where the last stage finds no land at all and is folded, the enclosure stays the whole selection', () => {
    const g = { ...dryTown(4), outward: [] };
    secondStage(g);
    const before = g.enclosure;
    // No main road stands outside the walls, so none leads out.
    g.stages[1].roads = [];
    const m = mainRoadsStep(g, 3, mainRoadStream(g.slice));
    if (!m.ok) throw new Error(m.detail);
    expect([m.value.foldedInto, m.value.boundary, g.enclosure === before]).toEqual([2, null, true]);
  });

  it('one that a street stands on stays too, though no main road comes there', () => {
    const g = dryTown(4);
    roadStraightOut(g);
    if (!traceStep(g, 2).ok) throw new Error('served.test: the trace was refused');
    // The road by hand is a street now, and has no course among the main roads'.
    g.ways.splice(0, g.ways.length, ...g.ways.map((w) => (w.id === 'way:90' ? { ...w, class: 'secondary' as const } : w)));
    const before = g.enclosure;
    expect(mainRoadsStep(g, 3, mainRoadStream(g.slice)).ok).toBe(true);
    expect(g.enclosure === before).toBe(true);
  });

  it('a street inside the wall does not keep the ground beyond it, though the node nearest to it lies there', () => {
    const g = dryTown(4);
    const street = streetWithin(g);
    if (!traceStep(g, 2).ok) throw new Error('served.test: the trace was refused');
    const { points } = g.slice.lattice;
    const near = street.map((p) => points.reduce((m, q, i) => (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(points[m].x - p.x, points[m].y - p.y) ? i : m), 0));
    const { was } = last(g);
    const [piece] = was.filter((p) => p.ha > 3);
    expect(piece.served).toBe(false);
    expect(near.some((v) => piece.nodes.includes(v))).toBe(true);
    expect(piece.nodes.every((v) => g.enclosure[v] === 0)).toBe(true);
  });
});

describe("towns of the base's own families", { timeout: 600_000 }, () => {
  it("river CITY 62: the two suburbs behind the town, 5.5 and 4.6 ha between a wall with no gate and the river, and two pieces of 0.9 and 0.6, are gone; the pocket beside one that no road reaches is not filled", () => {
    const g = deriveToS5({ ...RIVER_BLUEPRINT, rings: 'drawn' }, 62, 'default');
    secondStage(g);
    const { s3, was, rowsHa } = last(g);
    console.log('ROWS', rowsHa);
    expect(was.filter((p) => !p.served).map((p) => p.ha).sort((a, b) => b - a).map((ha) => Math.round(ha * 10) / 10)).toEqual([5.5, 4.6, 0.9, 0.6]);
    allServed(g, s3);
    // Within 200 m of the two places HQ named there is no land outside the wall at all.
    const { points } = g.slice.lattice;
    const wall = g.stages[1].wall ?? [];
    for (const q of [{ x: -3_100, y: -67_800 }, { x: 42_100, y: -46_000 }]) expect(points.filter((p, i) => s3.boundary.set.selected[i] === 1 && Math.hypot(p.x - q.x, p.y - q.y) < 10_000 && !insideRing(wall, p) && ringDist(p, wall) > 3_000)).toEqual([]);
  });

  it('relief-60 CITY 1 `coarse`: 4.0 and 1.4 ha', () => {
    const g = deriveToS5({ ...RELIEF_60, rings: 'drawn' }, 1, 'coarse');
    secondStage(g);
    const { s3, was, rowsHa } = last(g);
    console.log('ROWS', rowsHa);
    expect(was.filter((p) => !p.served).map((p) => Math.round(p.ha * 10) / 10).sort()).toEqual([1.4, 4]);
    allServed(g, s3);
  });

  it('relief-60 CITY 38: 2.8 ha beside a road that passes 47 m off and never enters it are gone; the 5.6 ha that road runs through stay', () => {
    const g = deriveToS5({ ...RELIEF_60, rings: 'drawn' }, 38, 'default');
    secondStage(g);
    const roads = [...g.outward, ...g.stages.flatMap((s) => s.roads)].flatMap((c) => [...c.nodes]);
    const { s3, was } = last(g);
    const { points } = g.slice.lattice;
    const [gone] = was.filter((p) => !p.served);
    expect(Math.abs(gone.ha - 2.8)).toBeLessThan(0.1);
    expect(Math.min(...gone.nodes.flatMap((v) => roads.map((u) => Math.hypot(points[u].x - points[v].x, points[u].y - points[v].y))))).toBeLessThan(6_000);
    expect(was.filter((p) => p.served).map((p) => p.ha).some((ha) => Math.abs(ha - 5.6) < 0.1)).toBe(true);
    allServed(g, s3);
  });
});
