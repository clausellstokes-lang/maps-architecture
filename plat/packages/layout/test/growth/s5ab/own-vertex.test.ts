// No two later roads of one stage leave a standing way at one vertex, in a walled stage either; and a fork whose first step runs along its
// own way looks for another start (M0-c-04 S17, LINE 3; §4.4 S5b; Q361 (b)). On a town by hand; what is held byte for byte is the base's
// own (260b53dd), by its digest. The named towns: beside-towns-*.test.ts, later-towns.test.ts.
import { describe, expect, it } from 'vitest';
import { off, roadsDigest } from './beside.js';
import { gateTown, type GateTown, type Strip } from './hand-town.js';
import { ringDist } from './support.js';

type P2 = readonly [number, number];
const pol = (deg: number, r: number): P2 => [Math.round(r * Math.cos((deg * Math.PI) / 180)), Math.round(r * Math.sin((deg * Math.PI) / 180))];
const xy = ([x, y]: P2): { x: number; y: number } => ({ x, y });

describe('a walled stage: a road, the one vertex near both of two gates', () => {
  const NORTH_WEST: readonly P2[] = [pol(135, 26_000), pol(135, 29_500), pol(135, 50_000), pol(135, 80_000), [-150_000, 80_000]];
  /** Its ring, 120 m wide, with a road to the south-east that has two vertices there; gates due east and due south of it, and one in the north by another road. */
  const ring = (a: P2, b: P2): GateTown => gateTown([[a, b, pol(-45, 50_000), [40_000, -150_000]], NORTH_WEST], [pol(0, 31_300), pol(-90, 31_300), pol(100, 31_300)], null, { walls: 2 });

  it('the next vertex 45 m on: the second road leaves there', { timeout: 60_000 }, () => {
    const [a, b] = [pol(-45, 23_000), pol(-45, 27_500)];
    const st = ring(a, b).step();
    expect(st.unserved).toEqual([]);
    expect(st.roads.map((r) => r.from.at)).toEqual([xy(a), xy(b)]);
    expect(st.redraws).toBe(0);
  });

  it('35 m on: that place has failed, and the pick takes its next candidate, by the other road', { timeout: 60_000 }, () => {
    const [a, b] = [pol(-45, 23_000), pol(-45, 26_500)];
    const st = ring(a, b).step();
    expect(st.roads.map((r) => r.from.way)).toEqual(['way:1', 'way:2']);
    expect(st.roads[0].from.at).toEqual(xy(a));
    expect([st.unserved, st.redraws]).toEqual([[], 1]);
  });

  it('two roads that would leave two vertices 28 m apart of themselves do so, as on the base', { timeout: 60_000 }, () => {
    const t = ring(pol(-48, 23_000), pol(-41, 23_000));
    const st = t.step();
    const [a, b] = st.roads.map((r) => r.from.at);
    expect(off(a, b)).toBeGreaterThan(2_600);
    expect(off(a, b)).toBeLessThan(4_000);
    expect(roadsDigest(t.state)).toBe('9762931b11d8');
  });
});

describe('a fork whose first step would lie on its own way', () => {
  // The standing road runs due east 1 cm south of a row of the lattice, a vertex at every node. North of it the land is open at one node, that
  // stands over two of the road's vertices, and at another six nodes on; from there both ways lead to one node of the frame.
  const EAST: readonly P2[] = [[40_000, 0], [150_000, 0]];
  const l = gateTown([EAST], [[31_207, 10_328]], null).state.slice.lattice;
  const row: number[] = [l.points.reduce((m, p, i) => (off(p, xy([36_000, 0])) < off(l.points[m], xy([36_000, 0])) ? i : m), 0)];
  for (let v = row[0]; l.adjacency[6 * v] !== -1 && l.points[l.adjacency[6 * v]].x < 146_000; row.push(v)) v = l.adjacency[6 * v];
  const below = (v: number): P2 => [l.points[v].x, l.points[v].y - 1];
  const road: readonly P2[] = [...row.map(below), [150_000, below(row[row.length - 1])[1]]];
  const near = row.findIndex((v) => l.points[v].x > 79_000);
  const over = (i: number): P2 => {
    const { x, y } = l.points[l.adjacency[6 * row[i] + 1]];
    return [x, y];
  };
  const way = (i: number, cost: number): Strip[] => [{ line: [over(i), over(i)], halfCm: 100, cost }, { line: [[over(i)[0], over(i)[1] + 2_100], [over(i)[0], 40_000]], halfCm: 2_000, cost }];
  const LAND: readonly Strip[] = [{ line: road.slice(0, -1), halfCm: 300 }, { line: [[31_207, 10_328], [31_207, 40_000], [150_000, 40_000]], halfCm: 3_000 }];
  /** Its one place stands at the wall's foot, where no road is laid; `shut`: the two vertices under the nearer way are junctions, so that every start leads to it along the road. */
  const town = (strips: readonly Strip[], shut: boolean): GateTown => gateTown([road], [[31_207, 10_328]], [...LAND, ...strips], shut ? { junctions: [[0, near], [0, near + 1]] } : {});

  it('leaves by another vertex, where the farther way leads off the road at once', { timeout: 60_000 }, () => {
    const st = town([...way(near, 1), ...way(near + 6, 1.7)], true).step();
    expect([st.unserved, st.roads.map((r) => r.forked)]).toEqual([[], [true]]);
    expect([road[near + 6], road[near + 7]].map(xy)).toContainEqual(st.roads[0].from.at);
    // It does not come near the road it left again.
    expect(Math.min(...st.roads[0].points.slice(1).map((p) => ringDist(p, road.map(xy))))).toBeGreaterThan(500);
  });

  it('with a lawful line from the first vertex it stands there, as on the base', { timeout: 60_000 }, () => {
    const t = town([...way(near, 1), ...way(near + 6, 1.7)], false);
    const st = t.step();
    expect([road[near], road[near + 1]].map(xy)).toContainEqual(st.roads[0].from.at);
    expect(roadsDigest(t.state)).toBe('b4a65d39ab8a');
  });

  it('with none from any it is left out, `invalid`', { timeout: 60_000 }, () => {
    // The farther way three times as dear: every start comes back along the road to the nearer one.
    for (const strips of [way(near, 1), [...way(near, 1), ...way(near + 6, 3)]]) {
      const st = town(strips, true).step();
      expect([st.roads, st.unserved]).toEqual([[], [{ stage: 2, pick: 0, why: 'invalid', faults: ['way'] }]]);
    }
  });
});
