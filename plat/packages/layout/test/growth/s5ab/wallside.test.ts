// The rows of plots along the last wall (M0-c-04 hardening round S15, line 3; §4.4 S5a *Boundary*): where the numbers lay them and
// where the ground ends them, on a made round town with its four gate roads; the lanes S5c lays before its queue, on a hand's
// arterial. The towns are rows-towns.test.ts's.
import { describe, expect, it } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import type { WayLine } from '../../../src/growth/boundary.js';
import { faceLine, ROW_DRAWS, wallRows, type RowsInput } from '../../../src/growth/wallside.js';
import type { Lattice } from '../../../src/index.js';
import { crossRoads, ground, WALLED_CM, type Ground } from './made.js';
import { insideRing, P, ringDist, segDist } from './support.js';

const HA = 100_000_000;
const FACE_CM = 1_660;
/** The wall: a ring of 48 points about the town. */
const WALL = Array.from({ length: 48 }, (_, i) => P(Math.round((WALLED_CM + 1_000) * Math.cos((i * Math.PI) / 24 + 0.03)), Math.round((WALLED_CM + 1_000) * Math.sin((i * Math.PI) / 24 + 0.03))));

const wayOf = (l: Lattice, nodes: readonly number[], i: number): WayLine => ({ way: `way:${String(i)}`, runs: [{ points: nodes.map((v) => l.points[v]), halfEdges: [] }] });

/** The block of numbers: the town's chance, then `rows` in turn (chance, side and length, depth), then 0.999: none. */
function numbers(chance: number, rows: readonly (readonly [number, number, number])[]): number[] {
  const out = [chance, ...rows.flat()];
  while (out.length < ROW_DRAWS) out.push(0.999);
  return out;
}
/** The number that says "from this end, `m` metres long". */
const side = (end: 0 | 1, m: number): number => (end + (m - 60) / 340) / 2;

interface Over {
  readonly draw?: readonly number[];
  readonly share?: number;
  readonly outline?: readonly LatticePoint[];
  readonly lattice?: Lattice;
  readonly ways?: readonly WayLine[];
  readonly courses?: RowsInput['courses'];
  readonly wall?: readonly LatticePoint[];
}
/** The rows of the made town: its four gate roads, no suburb wider than its road. */
function rows(g: Ground, over: Over = {}): ReturnType<typeof wallRows> {
  const roads = crossRoads(g.lattice);
  const cells = { chance: [0.1, 0.6] as const, lengthCm: [6_000, 40_000] as const, depthCm: [3_000, 4_500] as const, share: over.share ?? 0.08 };
  return wallRows({ lattice: g.lattice, wall: WALL, faceCm: FACE_CM, enclosure: g.town, outline: [P(0, 0), P(10, 0), P(0, 10)], askedCm2: 60 * HA, ways: roads.map((r, i) => wayOf(g.lattice, r, i)), courses: roads.map((nodes) => ({ nodes })), draw: numbers(1, Array.from({ length: 4 }, () => [0, side(0, 100), 0.5] as const)), ...over, cells });
}
const landOf = (g: Ground, nodes: readonly number[]): number => nodes.length * g.lattice.cellAreaCm2;

describe('the face line', () => {
  it('stands its distance off both sides of every corner, outward ones and inward ones', () => {
    const wall = [P(0, 0), P(40_000, 0), P(60_000, 30_000), P(40_000, 20_000), P(0, 40_000)];
    const face = faceLine(wall, FACE_CM);
    face.forEach((p, i) => {
      for (const j of [i, (i + 4) % 5]) {
        const [a, b] = [wall[j], wall[(j + 1) % 5]];
        const off = ((p.x - a.x) * (b.y - a.y) - (p.y - a.y) * (b.x - a.x)) / Math.hypot(b.x - a.x, b.y - a.y);
        expect(off).toBeCloseTo(FACE_CM, 6);
      }
    });
    // A corner that folds back gives a far point and no error.
    expect(() => faceLine([P(0, 0), P(10_000, 0), P(0, 1), P(-5, 5)], FACE_CM)).not.toThrow();
  });
});

describe('the rows of a round town with four gates', () => {
  const g = ground();
  it('every number 0 and 100 m each: four rows, one a stretch, counter-clockwise from the first road on, land and lane from the road on', { timeout: 60_000 }, () => {
    const r = rows(g);
    expect(r.stretches.map((s) => [s.from, s.to])).toEqual([['way:0', 'way:1'], ['way:1', 'way:2'], ['way:2', 'way:3'], ['way:3', 'way:0']]);
    expect(r.rows.map((x) => [x.stretch, x.gate, x.side, x.dropped])).toEqual([0, 1, 2, 3].map((i) => [i, `way:${String(i)}`, 1, null]));
    for (const x of r.rows) {
      expect(Math.abs(x.lengthCm - 10_000)).toBeLessThanOrEqual(1_000);
      expect(x.fromCm).toBe(3_000);
      expect(x.depthCm).toBe(3_750);
      expect(Math.abs(x.laneCm - 13_000)).toBeLessThan(60);
    }
    const X = g.lattice.points;
    r.lanes.forEach((l, i) => {
      expect([l.way, l.kind]).toEqual([`way:${String(i)}`, 'row']);
      const road = crossRoads(g.lattice)[i].map((v) => X[v]);
      const off = (p: LatticePoint): number => Math.min(...road.slice(1).map((q, j) => segDist(p, road[j], q)));
      // It begins on the road and runs on the face line, 16.6 m from the wall's middle.
      expect(off(l.line[0])).toBeLessThan(2);
      for (const p of l.line) expect(Math.abs(ringDist(p, WALL) - FACE_CM)).toBeLessThan(6);
      expect(l.line.length).toBeGreaterThan(2);
    });
    // The land: beyond the wall, no deeper than the row, and some of it before the first 30 m, where the lane runs already.
    for (const u of r.nodes) {
      expect(insideRing(WALL, X[u])).toBe(false);
      expect(g.town[u]).toBe(0);
      expect(ringDist(X[u], WALL)).toBeLessThanOrEqual(FACE_CM + 3_750);
    }
    const east = r.nodes.filter((u) => X[u].x > 0 && Math.abs(X[u].y) < 20_000);
    expect(Math.min(...east.map((u) => X[u].y))).toBeLessThan(2_500);
    // And none on the road's other side.
    expect(Math.min(...east.map((u) => X[u].y))).toBeGreaterThan(-1_300);
    expect(Math.max(...east.map((u) => X[u].y))).toBeGreaterThan(10_000);
    // No node of the middle of a stretch is a row's.
    expect(r.nodes.filter((u) => Math.min(...[X[u].x, X[u].y].map(Math.abs)) > 20_000)).toEqual([]);
    expect(landOf(g, r.nodes)).toBeCloseTo(r.rows.reduce((s, x) => s + x.landCm2, 0), 0);
  });

  it('one number chooses the gate and the length: under a half it begins at the stretch\'s first gate, else at its second, and runs back', { timeout: 60_000 }, () => {
    const at = (u: number): ReturnType<typeof rows> => rows(g, { draw: numbers(1, [[0, u, 0]]) });
    const [a, b] = [at(0.49), at(0.51)];
    expect([a, b].map((r) => r.rows.map((x) => [x.stretch, x.gate, x.side]))).toEqual([[[0, 'way:0', 1]], [[0, 'way:1', -1]]]);
    expect(Math.abs(a.rows[0].lengthCm - 39_320)).toBeLessThanOrEqual(1);
    expect(Math.abs(b.rows[0].lengthCm - 6_680)).toBeLessThanOrEqual(1);
    // Both lie in the quarter between the two gates.
    for (const r of [a, b]) for (const u of r.nodes) expect(Math.min(g.lattice.points[u].x, g.lattice.points[u].y)).toBeGreaterThan(-2_000);
  });

  it('a stretch has a row where its number is under the town\'s chance, and with no chance none has', { timeout: 60_000 }, () => {
    // The chance is 0.1 + 0.5 × 0.4 = 0.3 for every stretch.
    const r = rows(g, { draw: numbers(0.4, [[0.29, side(0, 100), 0], [0.31, side(0, 100), 0], [0.29, side(1, 100), 0], [0.301, side(0, 100), 0]]) });
    expect(r.chance).toBeCloseTo(0.3, 12);
    expect(r.rows.map((x) => [x.stretch, x.gate])).toEqual([[0, 'way:0'], [2, 'way:3']]);
    const none = rows(g, { draw: numbers(0, Array.from({ length: 4 }, () => [1, 0.3, 0.5] as const)) });
    expect([none.nodes, none.lanes, none.rows]).toEqual([[], [], []]);
  });

  it('stretch 0 begins at the road that stands first in the list, wherever that is', { timeout: 60_000 }, () => {
    const [e, n, w, s] = crossRoads(g.lattice);
    const r = rows(g, { courses: [w, e, s, n].map((nodes) => ({ nodes })) });
    expect(r.stretches.map((x) => x.from)).toEqual(['way:2', 'way:3', 'way:0', 'way:1']);
    // One that falls out changes none of the others.
    const all = rows(g).rows;
    const less = rows(g, { draw: numbers(1, [0, 1, 2, 3].map((i) => [i === 1 ? 0.999 : 0, side(0, 100), 0.5] as const)) }).rows;
    expect(less).toEqual(all.filter((x) => x.stretch !== 1));
  });

  it('the suburb\'s own face is passed over, and ground that is steep, wet or out of the frame ends a row, or lets none begin', { timeout: 60_000 }, () => {
    const long = numbers(1, [[0, side(0, 300), 0.5]]);
    // A suburb along the first road, 80 m to each side.
    const suburb = [P(0, -8_000), P(200_000, -8_000), P(200_000, 8_000), P(0, 8_000)];
    const [free] = rows(g, { draw: long, outline: suburb }).rows;
    expect(free.fromCm).toBeGreaterThanOrEqual(8_000);
    expect(free.fromCm).toBeLessThanOrEqual(10_000);
    expect(free.lengthCm).toBe(30_000);
    // A suburb of the next stretch's side, from 200 m on: the row ends there.
    const next = [P(60_000, 20_000), P(120_000, 20_000), P(120_000, 60_000), P(60_000, 60_000)];
    const [cut] = rows(g, { draw: long, outline: next }).rows;
    expect(cut.fromCm + cut.lengthCm).toBeLessThanOrEqual(21_000);
    expect(cut.fromCm + cut.lengthCm).toBeGreaterThanOrEqual(17_000);
    const l = g.lattice;
    const band = (p: LatticePoint, from: number): boolean => p.x > 0 && p.y > from && p.y < from + 6_000;
    for (const [what, lattice] of [
      ['steep', { ...l, slope: l.slope.map((v, u) => (band(l.points[u], 15_000) ? 0.16 : v)) }],
      ['wet', { ...l, water: l.water.map((v, u) => (band(l.points[u], 15_000) ? 1 : v)) }],
      ['out of the frame', { ...l, interior: l.interior.map((v, u) => (band(l.points[u], 15_000) ? 0 : v)) }],
    ] as const) {
      const [x] = rows({ ...g, lattice }, { draw: long }).rows;
      expect(x.fromCm + x.lengthCm, what).toBeLessThanOrEqual(15_500);
      expect(x.fromCm + x.lengthCm, what).toBeGreaterThanOrEqual(12_000);
    }
    // At 0.15 itself it is built on; and no row begins beyond bad ground beside its gate.
    expect(rows({ ...g, lattice: { ...l, slope: l.slope.map(() => 0.15) } }, { draw: long }).rows[0].lengthCm).toBe(30_000);
    expect(rows({ ...g, lattice: { ...l, slope: l.slope.map((v, u) => (band(l.points[u], 1_500) ? 0.16 : v)) } }, { draw: long }).rows).toEqual([]);
  });

  it('a stretch with 50 m of free face has none, whatever length was drawn, and one with 80 m has it', { timeout: 60_000 }, () => {
    const draw = numbers(1, [[0, side(0, 399), 0.5]]);
    const suburb = (free: number): LatticePoint[] => [P(60_000, 3_500 + free), P(120_000, 3_500 + free), P(120_000, 80_000), P(60_000, 80_000)];
    expect(rows(g, { draw, outline: suburb(4_000) }).rows).toEqual([]);
    const [x] = rows(g, { draw, outline: suburb(8_500) }).rows;
    expect(x.lengthCm).toBeGreaterThanOrEqual(6_000);
    expect(x.lengthCm).toBeLessThanOrEqual(9_000);
  });

  it('the rows hold at most their share of the land asked for the stage: the last stretch\'s goes first', { timeout: 60_000 }, () => {
    const all = rows(g).rows;
    const land = all.map((x) => x.landCm2);
    // A share that two of the four fit in.
    const share = (land[0] + land[1] + 1) / (60 * HA);
    const r = rows(g, { share });
    expect(r.rows.map((x) => x.dropped)).toEqual([null, null, 'share', 'share']);
    expect(r.rows.map((x) => ({ ...x, dropped: null }))).toEqual(all);
    expect(r.lanes.map((l) => l.way)).toEqual(['way:0', 'way:1']);
    expect(landOf(g, r.nodes)).toBeCloseTo(land[0] + land[1], 0);
    expect(rows(g, { share: 0 }).lanes).toEqual([]);
  });

  it('one gate alone: one stretch, the whole ring; none: no row; more than 64: a RangeError', { timeout: 60_000 }, () => {
    const [east] = crossRoads(g.lattice);
    const one = rows(g, { ways: [wayOf(g.lattice, east, 0)], courses: [{ nodes: east }], draw: numbers(1, [[0, side(1, 200), 0.5]]) });
    expect(one.stretches.length).toBe(1);
    expect(one.stretches[0].lengthCm).toBeGreaterThan(2 * 3.13 * WALLED_CM);
    expect(one.rows.map((x) => [x.gate, x.side, Math.round(x.lengthCm)])).toEqual([['way:0', -1, 20_000]]);
    expect(Math.max(...one.nodes.map((u) => g.lattice.points[u].y))).toBeLessThan(2_500);
    const none = rows(g, { ways: [], courses: [] });
    expect([none.stretches, none.rows, none.nodes, none.lanes]).toEqual([[], [], [], []]);
    const spoke = (i: number): WayLine => ({ way: `way:${String(i)}`, runs: [{ points: [P(0, 0), P(Math.round(200_000 * Math.cos(i / 11)), Math.round(200_000 * Math.sin(i / 11)))], halfEdges: [] }] });
    expect(() => rows(g, { ways: Array.from({ length: 65 }, (_, i) => spoke(i)) })).toThrow(RangeError);
    expect(rows(g, { ways: Array.from({ length: 64 }, (_, i) => spoke(i)) }).stretches.length).toBe(64);
  });

  it('a road that runs along the face before it turns in: the lane leaves it by the shortest way, 15 m clear of it', { timeout: 60_000 }, () => {
    // From the wall's east it goes north beside the face, 6 m off it, and then out: after some 25 m, or after 60.
    const face = faceLine(WALL, FACE_CM + 600);
    const [a, b] = face.filter((p) => p.x > 0 && p.y > 0 && p.y < 20_000);
    const on = (t: number): LatticePoint => P(Math.round(a.x + t * (b.x - a.x)), Math.round(a.y + t * (b.y - a.y)));
    const laid = (turns: number): { lane: LatticePoint[]; off: (p: LatticePoint) => number } => {
      const line = [P(0, 0), P(83_000, 2_600), on(0.05), on(turns), P(150_000, 30_000)];
      const [l] = rows(g, { ways: [{ way: 'way:0', runs: [{ points: line, halfEdges: [] }] }], draw: numbers(1, [[0, side(0, 200), 0.5]]) }).lanes;
      return { lane: [...l.line], off: (p) => Math.min(...line.slice(1).map((q, j) => segDist(p, line[j], q))) };
    };
    const near = laid(0.25);
    const late = laid(0.55);
    for (const { lane, off } of [near, late]) {
      expect(off(lane[0])).toBeLessThan(2);
      expect(ringDist(lane[1], WALL)).toBeLessThan(FACE_CM + 6);
      // It goes straight to the face from the road's nearest point, and not from where the road crosses the face, at 26 m north.
      expect(Math.abs(Math.hypot(lane[1].x - lane[0].x, lane[1].y - lane[0].y) - off(lane[1]))).toBeLessThan(3);
      expect(lane[0].y).toBeGreaterThan(4_000);
    }
    // The first place of the face, by steps of 5 m, that is 15 m clear of the road; where none is within 60 m, the one there.
    expect(near.off(near.lane[1])).toBeGreaterThanOrEqual(1_498);
    expect(near.off(near.lane[1])).toBeLessThan(1_900);
    expect(late.off(late.lane[1])).toBeLessThan(1_498);
    expect(Math.abs(late.lane[1].y - 8_900)).toBeLessThan(350);
  });
});
