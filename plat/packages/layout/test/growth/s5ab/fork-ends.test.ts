// A last stage's fork that would run side by side with a standing main road goes to another place at the map's edge (M0-c-04 S17, LINE 4;
// §4.4 S5b; Q369): to the nearest node of the frame, 250 m or more from those tried, whose road does not run so and costs at most 1.5
// times the first one's; where none of eight serves, the first stands. On a town by hand with one road due east; what is held byte
// for byte is the base's own (260b53dd), by its digest. The named towns: beside-towns-*.test.ts.
import { describe, expect, it } from 'vitest';
import type { MainRoad } from '../../../src/index.js';
import { costAlong } from '../../../src/siting/wide.js';
import { besideM, off, roadsDigest, runM, stoodBefore } from './beside.js';
import { EVERY_50_M, gateTown, type GateTown, type Strip } from './hand-town.js';

type P2 = readonly [number, number];
const EAST: readonly P2[] = [...EVERY_50_M.map((x): P2 => [x, 0]), [150_000, 0]];
/** The pick due east but for four degrees: a fork straight to the frame at its bearing keeps within 130 m of the road it leaves for 500 m. */
const PLACE: P2 = [53_711, 4_545];
const ALL: Strip = { line: [[-150_000, 0], [150_000, 0]], halfCm: 220_000 };
/** All land but the road's own, 130 m to the south of it and 170 m to the north, so many times as dear. */
const farther = (cost: number): readonly Strip[] => [ALL, { line: [[-150_000, -113_000], [150_000, -113_000]], halfCm: 100_000, cost }, { line: [[-150_000, 117_000], [150_000, 117_000]], halfCm: 100_000, cost }];
const alone = (strips: readonly Strip[] | null, place: P2 = PLACE, roomCm = 1_500): GateTown => gateTown([EAST], [place], strips, { roomCm });
const endOf = (r: MainRoad): { x: number; y: number } => r.points[r.points.length - 1];

function one(t: GateTown): { r: MainRoad; run: number; cost: number } {
  const st = t.step();
  expect([st.walled, st.unserved, st.roads.map((r) => r.forked)]).toEqual([false, [], [true]]);
  const [r] = st.roads;
  return { r, run: runM(r, stoodBefore(t.state, st, r)), cost: costAlong(t.state.slice.lattice, r.nodes) };
}

describe('a fork that would run beside the road it leaves', () => {
  const first = one(alone([{ line: [[-150_000, 0], [150_000, 0]], halfCm: 13_500 }]));

  it('stands where the land is open 135 m to either side alone, as between two waters', () => {
    expect(first.run).toBeGreaterThan(450);
    expect(endOf(first.r).x).toBe(150_000);
  });

  it('else goes to the next node of the frame 250 m or more away: its run is under 400 m, though the one next to the first would do', { timeout: 60_000 }, () => {
    const { r, run, cost } = one(alone(null));
    expect(run).toBeGreaterThan(300);
    expect(run).toBeLessThanOrEqual(400);
    // The 60 m about its start are the reason that it stands: with them it would run beside for more than 400 m.
    expect(besideM(r.points, [[{ x: 0, y: 0 }, { x: 150_000, y: 0 }]])).toBeGreaterThan(400);
    expect(off(endOf(r), endOf(first.r))).toBeGreaterThanOrEqual(24_000);
    expect(off(endOf(r), endOf(first.r))).toBeLessThan(28_000);
    expect(cost).toBeLessThanOrEqual(1.5 * first.cost);
  });

  it('at up to 1.5 times the first one\'s cost: over that the first stands', { timeout: 60_000 }, () => {
    const near = one(alone(farther(1.25)));
    expect(near.run).toBeLessThanOrEqual(400);
    expect(near.cost / first.cost).toBeGreaterThan(1.25);
    expect(near.cost / first.cost).toBeLessThanOrEqual(1.5);
    const dear = one(alone(farther(1.35)));
    expect(endOf(dear.r)).toEqual(endOf(first.r));
    expect(dear.run).toBeGreaterThan(400);
  });

  it('one that parts from its road by itself is the base\'s, to the point', { timeout: 60_000 }, () => {
    const t = alone(null, [43_503, 5_857]);
    expect(one(t).run).toBeLessThan(400);
    expect(roadsDigest(t.state)).toBe('2829b7416c77');
  });
});

describe('a second fork of the stage', () => {
  const PLACES: readonly P2[] = [[21_034, 22_808], [19_085, 24_428]];
  // The road's own land, the land before the two places, and a wide strip to the frame in the north: room for two roads 90 m apart.
  const SHARED: readonly Strip[] = [
    { line: [[60_000, 0], [150_000, 0]], halfCm: 2_500 },
    { line: [[31_000, 9_000], [27_000, 18_600], [18_000, 26_000]], halfCm: 6_000 },
    { line: [[31_000, 9_000], [80_000, 40_000], [101_000, 40_000]], halfCm: 3_000 },
    { line: [[103_000, 0], [103_000, 150_000]], halfCm: 18_000 },
  ];
  const AWAY: Strip = { line: [[82_000, 3_000], [60_000, 30_000], [60_000, 150_000]], halfCm: 5_000 };

  it('beside the first moves to another place; with no other land it stands beside it, and is not left out', { timeout: 60_000 }, () => {
    const [beside, moved] = [SHARED, [...SHARED, AWAY]].map((strips) => {
      const t = gateTown([EAST], PLACES, strips, { roomCm: 500, spacingM: 42 });
      const st = t.step();
      expect([st.unserved, st.roads.map((r) => r.forked)]).toEqual([[], [true, true]]);
      return { roads: st.roads, run: runM(st.roads[1], stoodBefore(t.state, st, st.roads[1])) };
    });
    expect(beside.run).toBeGreaterThan(1_000);
    expect(moved.roads[0].points).toEqual(beside.roads[0].points);
    expect(moved.run).toBeLessThan(400);
    expect(endOf(moved.roads[1]).x).toBeLessThan(70_000);
  });
});
