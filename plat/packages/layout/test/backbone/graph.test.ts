// M0-c-03: the arterial graph (§4.3 *One graph*: the union of the routes' edges with their multiplicities, split into
// chains at every node of degree ≠ 2 and at every pinned node, junctions closer than 8 m merged on the graph; C-0236
// (3)) and the parallel fold (C-0236 (16): a later route's run within the class separation of an earlier one for more
// than a step is laid along it — its nearness measured to the earlier part's segments, its splice cut of a loop); and
// the crossing cut (c-03 S5; Q187 (b)): a course a splice or a merge makes cross itself between two of its points is cut
// at the crossing where the loop holds no pin and no held point and the new join meets nothing it may not, else the
// fold is not taken, the merge not made.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { arterialGraph, foldParallel, type RoutePoint, type S4Route } from '../../src/index.js';
import { crossingOf, withoutCrossings } from '../../src/backbone/graph.js';
import { GATE3, GATE6, PLAZA, SHARED, WALL } from './seed109.js';
import { nearest, P, selfContacts } from './support.js';

const MERGE = 800;

function route(id: string, order: number, pts: (RoutePoint | [number, number])[], part: 'inward' | 'outward' = 'inward', cls: 'primary' | 'through' = 'primary'): S4Route {
  const points = pts.map((p) => (Array.isArray(p) ? { at: P(p[0], p[1]) } : p));
  return { id, order, part, class: cls, points, spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id: `gate:${id}` } };
}
const pin = (x: number, y: number, kind: RoutePoint['pin'] = 'attach', id = 'plaza:0'): RoutePoint => ({ at: P(x, y), pin: kind, pinId: id });

describe('the arterial graph (§4.3; C-0236 (3))', () => {
  it('is the union of the routes with each edge carrying its multiplicity; chains split at degree ≠ 2 and at pins', () => {
    // Two routes share 0 → 3 000 and split there; the second also passes a pinned point at (6 000, 3 000).
    const a = route('a', 0, [pin(0, 0), [1000, 0], [2000, 0], [3000, 0], [4000, 0], pin(5000, 0, 'gate', 'gate:a')]);
    const b = route('b', 1, [pin(0, 0), [1000, 0], [2000, 0], [3000, 0], [4000, 1000], [5000, 2000], pin(6000, 3000, 'deck_end', 'bridge:0'), [7000, 3000], pin(8000, 3000, 'gate', 'gate:b')]);
    const g = arterialGraph([a, b], MERGE);
    expect(g.nodes).toHaveLength(11);
    const shared = g.edges.filter((e) => e.routes.length === 2);
    expect(shared).toHaveLength(3);
    // Chains: the shared run (multiplicity 2), a's branch, b's branch to the pin, b's run past the pin.
    expect(g.chains.map((c) => [c.nodes.map((n) => g.nodes[n].at.x), c.multiplicity])).toEqual([
      [[0, 1000, 2000, 3000], 2],
      [[3000, 4000, 5000], 1],
      [[3000, 4000, 5000, 6000], 1],
      [[6000, 7000, 8000], 1],
    ]);
    expect(g.chains[0].routes).toEqual([0, 1]);
    expect(g.merges).toEqual([]);
  });

  it('merges junctions closer than 8 m on the graph (into the higher degree), and not those 8 m apart', () => {
    // A T at (3 000, 0) and another at (3 700, 0), 7 m apart: one junction.
    const a = route('a', 0, [pin(0, 0), [1000, 0], [2000, 0], [3000, 0], [3700, 0], [5000, 0], pin(6000, 0, 'gate', 'gate:a')]);
    const b = route('b', 1, [pin(0, 0), [1000, 0], [2000, 0], [3000, 0], [3000, 2000], pin(3000, 4000, 'gate', 'gate:b')]);
    const c = route('c', 2, [pin(0, 0), [1000, 0], [2000, 0], [3000, 0], [3700, 0], [3700, -2000], pin(3700, -4000, 'gate', 'gate:c')]);
    const g = arterialGraph([a, b, c], MERGE);
    expect(g.merges).toHaveLength(1);
    expect(g.merges[0].distanceCm).toBe(700);
    // Both junctions had degree 3: the lower-then-leftmost (3 000, 0) is kept.
    expect(g.merges[0].kept).toEqual(P(3000, 0));
    expect(g.nodes.some((n) => n.at.x === 3700 && n.at.y === 0)).toBe(false);
    const deg4 = g.nodes.filter((n) => n.edges.length === 4);
    expect(deg4.map((n) => n.at)).toEqual([P(3000, 0)]);
    // 8 m apart (a diagonal pair: 480 × 640 cm): two junctions; 7.99 m (479 × 640): one.
    const at = (x: number, y: number): [S4Route, S4Route] => [
      route('a', 0, [pin(0, 0), [1000, 0], [2000, 0], [3000, 0], [x, y], [5000, y], pin(6000, y, 'gate', 'gate:a')]),
      route('c', 2, [pin(0, 0), [1000, 0], [2000, 0], [3000, 0], [x, y], [x, -2000], pin(x, -4000, 'gate', 'gate:c')]),
    ];
    const [a8, c8] = at(3480, 640);
    expect(arterialGraph([a8, b, c8], MERGE).merges).toEqual([]);
    const [a7, c7] = at(3479, 640);
    expect(arterialGraph([a7, b, c7], MERGE).merges).toHaveLength(1);
  });

  it('merges a junction into a pinned one, keeps two pinned ones apart, and never merges into a gate', () => {
    // An attach point (pinned, degree 1) 5 m from the split node (degree 3): merged into the attach point.
    const a = route('a', 0, [pin(0, 0), [500, 0], [1500, 1000], pin(2500, 2000, 'gate', 'gate:a')]);
    const b = route('b', 1, [pin(0, 0), [500, 0], [1500, -1000], pin(2500, -2000, 'gate', 'gate:b')]);
    const g = arterialGraph([a, b], MERGE);
    expect(g.merges.map((m) => [m.kept, m.merged])).toEqual([[P(0, 0), P(500, 0)]]);
    expect(g.routes[0].points.map((p) => p.at)).toEqual([P(0, 0), P(1500, 1000), P(2500, 2000)]);
    // Two pinned junctions 5 m apart: kept apart, reported.
    const c = route('c', 0, [pin(0, 0), [2000, 0], pin(2500, 0, 'deck_end', 'bridge:0'), pin(3000, 0, 'deck_end', 'bridge:0'), [5000, 0], pin(6000, 0, 'gate', 'gate:c')]);
    const d = route('d', 1, [pin(0, 0), [2000, 0], pin(2500, 0, 'deck_end', 'bridge:0'), [2500, 2000], pin(2500, 4000, 'gate', 'gate:d')]);
    const gd = arterialGraph([c, d], MERGE);
    expect(gd.keptApart.map((k) => k.why)).toEqual(['both_pinned']);
    // A gate 6 m from a junction: kept apart (a gate carries its road out and its street in alone).
    const e = route('e', 0, [pin(0, 0), [2000, 0], [3000, 0], pin(3600, 0, 'gate', 'gate:e'), [5000, 0]]);
    const f = route('f', 1, [pin(0, 0), [2000, 0], [3000, 0], [3000, 2000], pin(3000, 4000, 'gate', 'gate:f')]);
    const ge = arterialGraph([e, f], MERGE);
    expect(ge.keptApart.map((k) => k.why)).toEqual(['gate']);
    expect(ge.merges).toEqual([]);
  });

  it('cuts out a loop a merge makes in a route', () => {
    // Route b passes (3 000, 0), leaves, and comes back to (3 500, 0), 5 m off: after the merge it would revisit.
    const a = route('a', 0, [pin(0, 0), [1000, 0], [3000, 0], [3000, 1000], pin(3000, 3000, 'gate', 'gate:a')]);
    const b = route('b', 1, [pin(0, 0), [1000, 0], [3000, 0], [3000, -1000], [3500, -1000], [3500, 0], [3500, 1000], [5000, 0], pin(6000, 0, 'gate', 'gate:b')]);
    // A third route ends there, so (3 500, 0) is a junction 5 m from the one at (3 000, 0).
    const c = route('c', 2, [pin(6000, 3000, 'gate', 'gate:c'), [4500, 1500], [3500, 0]]);
    const g = arterialGraph([a, b, c], MERGE);
    expect(g.merges.map((m) => [m.kept, m.merged])).toEqual([[P(3000, 0), P(3500, 0)]]);
    const pts = g.routes[1].points.map((p) => `${String(p.at.x)},${String(p.at.y)}`);
    expect(new Set(pts).size).toBe(pts.length);
    expect(pts).toEqual(['0,0', '1000,0', '3000,0', '3500,1000', '5000,0', '6000,0']);
  });
});

describe('the parallel fold (C-0236 (16))', () => {
  const sep = (): number => 4000;
  it('lays a later route running within the separation of an earlier one for more than a step along it', () => {
    const a = route('a', 0, [pin(0, 0), [2500, 0], [5000, 0], [7500, 0], [10000, 0], [12500, 0], pin(15000, 0, 'gate', 'gate:a')]);
    // b runs 20 m off a from x = 2 500 to 10 000, then leaves.
    const b = route('b', 1, [pin(0, 0), [2500, 2000], [5000, 2000], [7500, 2000], [10000, 2000], [12500, 8000], pin(15000, 15000, 'gate', 'gate:b')]);
    const f = foldParallel([a, b], sep, 2500, []);
    expect(f.folds).toHaveLength(1);
    expect(f.folds[0]).toMatchObject({ route: 'b', onto: 'a', lengthCm: 7500 });
    expect(f.routes[1].points.map((p) => [p.at.x, p.at.y])).toEqual([
      [0, 0],
      [2500, 0],
      [5000, 0],
      [7500, 0],
      [10000, 0],
      [12500, 8000],
      [15000, 15000],
    ]);
    const g = arterialGraph(f.routes, MERGE);
    expect(Math.max(...g.chains.map((c) => c.multiplicity))).toBe(2);
  });

  it('leaves runs beyond the separation, runs of one step, held points, the other kind of part, and runs whose joins cross', () => {
    const a = route('a', 0, [pin(0, 0), [2500, 0], [5000, 0], [7500, 0], [10000, 0], [12500, 0], pin(15000, 0, 'gate', 'gate:a')]);
    const far = route('b', 1, [pin(0, 0), [2500, 4100], [5000, 4100], [7500, 4100], [10000, 4100], [12500, 8000], pin(15000, 15000, 'gate', 'gate:b')]);
    expect(foldParallel([a, far], sep, 2500, []).folds).toEqual([]);
    const short = route('b', 1, [pin(0, 0), [2500, 6000], [5000, 2000], [7500, 2000], [10000, 6000], pin(15000, 15000, 'gate', 'gate:b')]);
    expect(foldParallel([a, short], sep, 2500, []).folds).toEqual([]);
    const held = route('b', 1, [pin(0, 0), { at: P(2500, 2000), held: true }, { at: P(5000, 2000), held: true }, { at: P(7500, 2000), held: true }, { at: P(10000, 2000), held: true }, [12500, 8000], pin(15000, 15000, 'gate', 'gate:b')]);
    expect(foldParallel([a, held], sep, 2500, []).folds).toEqual([]);
    const outward = route('b', 1, [pin(0, 0), [2500, 2000], [5000, 2000], [7500, 2000], [10000, 2000], [12500, 8000], pin(15000, 15000, 'gate', 'gate:b')], 'outward');
    expect(foldParallel([a, outward], sep, 2500, []).folds).toEqual([]);
    const near = route('b', 1, [pin(0, 0), [2500, 2000], [5000, 2000], [7500, 2000], [10000, 2000], [12500, 8000], pin(15000, 15000, 'gate', 'gate:b')]);
    // A wall side across the join from (0, 0) to the run's first point on a.
    expect(foldParallel([a, near], sep, 2500, [[1000, -500, 1000, 3000], [1000, 3000, 1000, 6000]]).folds).toEqual([]);
  });

  it("measures the run's nearness to the earlier part's segments, not its vertices: a run beside the middle of a long segment folds (N-c1c-1)", () => {
    // a's one long segment (1 000, 0) → (21 000, 0); b runs 20 m off its middle, more than the 40 m separation from
    // both of its ends.
    const a = route('a', 0, [pin(0, 0), [1000, 0], [21000, 0], pin(22000, 0, 'gate', 'gate:a')]);
    const b = route('b', 1, [pin(0, 0), [6000, 8000], [8500, 2000], [11000, 2000], [13500, 2000], [16000, 8000], pin(22000, 15000, 'gate', 'gate:b')]);
    for (const p of [P(8500, 2000), P(11000, 2000), P(13500, 2000)]) {
      expect(Math.hypot(p.x - 1000, p.y)).toBeGreaterThan(sep());
      expect(Math.hypot(p.x - 21000, p.y)).toBeGreaterThan(sep());
    }
    const f = foldParallel([a, b], sep, 2500, []);
    expect(f.folds).toHaveLength(1);
    expect(f.folds[0]).toMatchObject({ route: 'b', onto: 'a', from: P(8500, 2000), to: P(13500, 2000) });
  });

  it('cuts a loop the splice makes: a part that left the earlier one and folds back onto it stays a simple path (the hardening note 4)', () => {
    // b runs along a to (5 000, 0), steps back north-west and runs 20 m off a from x = 2 500 to 7 500: the fold lays that
    // run on a from (2 500, 0), so the spliced course would visit (5 000, 0) twice.
    const a = route('a', 0, [pin(0, 0), [2500, 0], [5000, 0], [7500, 0], [10000, 0], [12500, 0], pin(15000, 0, 'gate', 'gate:a')]);
    const b = route('b', 1, [pin(0, 0), [5000, 0], [2500, 2000], [5000, 2000], [7500, 2000], [10000, 8000], pin(15000, 15000, 'gate', 'gate:b')]);
    const f = foldParallel([a, b], sep, 2500, []);
    expect(f.folds).toHaveLength(1);
    const pts = f.routes[1].points.map((p) => `${String(p.at.x)},${String(p.at.y)}`);
    expect(new Set(pts).size, pts.join(' ')).toBe(pts.length);
    expect(pts).toEqual(['0,0', '5000,0', '7500,0', '10000,8000', '15000,15000']);
    // The graph of the folded routes holds no repeated node on b's course, so each of b's chains is walked once.
    const g = arterialGraph(f.routes, MERGE);
    const seen = new Set<string>();
    for (const p of g.routes[1].points) {
      const k = `${String(p.at.x)},${String(p.at.y)}`;
      expect(seen.has(k)).toBe(false);
      seen.add(k);
    }
  });
});

type XY = [number, number];
const xy = (r: S4Route): XY[] => r.points.map((p) => [p.at.x, p.at.y]);
const heldAt = (x: number, y: number): RoutePoint => ({ at: P(x, y), held: true });
/** The points of `pts` with the one at (x, y) replaced. */
const swap = (pts: (RoutePoint | XY)[], x: number, y: number, by: RoutePoint): (RoutePoint | XY)[] => pts.map((p) => (Array.isArray(p) && p[0] === x && p[1] === y ? by : p));

describe('where a course crosses itself, and the cut there (c-03 S5)', () => {
  const at = (pts: XY[]): readonly [number, number] | null => crossingOf(pts.map(([x, y]) => P(x, y)));
  it('names the first segment that meets an earlier one off a shared end, and the last such; an end they share and a point repeated in place are no crossing', () => {
    expect(at([[0, 0], [100, 0], [100, 100], [50, 50], [50, -50]])).toEqual([0, 3]);
    // The last segment meets the first two; the shorter loop is the second's.
    expect(at([[0, 0], [100, 0], [0, 50], [0, 100], [50, 100], [50, -50]])).toEqual([1, 4]);
    // A bend, a ring closed on its first point, a point repeated in place.
    expect(at([[0, 0], [100, 0], [100, 100], [0, 100]])).toBeNull();
    expect(at([[0, 0], [100, 0], [100, 100], [0, 0]])).toBeNull();
    expect(at([[0, 0], [100, 0], [100, 0], [100, 100]])).toBeNull();
    // A point on another segment's inside is a meeting; so is a segment run back over from the end it shares.
    expect(at([[0, 0], [100, 0], [100, 100], [50, 0]])).toEqual([0, 2]);
    expect(at([[0, 0], [100, 0], [50, 0], [50, 100]])).toEqual([0, 1]);
    // A repeated point changes nothing of it: the segments beside it are named.
    expect(at([[0, 0], [100, 0], [100, 100], [50, 0], [50, 0], [50, -50]])).toEqual([0, 2]);
    // Straight on through the shared end is none.
    expect(at([[0, 0], [100, 0], [200, 0]])).toBeNull();
  });

  it('cuts the loop between them, keeps the points given, and returns a course with no crossing as it is', () => {
    const r = route('r', 0, [pin(0, 0), [100, 0], [100, 100], [50, 50], [50, -50], pin(0, -100, 'gate', 'gate:r')]);
    const cut = withoutCrossings(r.points, () => true);
    expect(cut).toEqual([r.points[0], r.points[4], r.points[5]]);
    expect(cut?.[1]).toBe(r.points[4]);
    expect(withoutCrossings(r.points, () => false)).toBeNull();
    const simple = r.points.slice(0, 4);
    expect(withoutCrossings(simple, () => false)).toBe(simple);
  });
});

describe('a fold whose join crosses the kept course (c-03 S5; Q187 (b))', () => {
  const sep = (): number => 4000;
  // a's one long segment (5 000, 0) → (20 000, 0); b runs 20 m off it to (10 000, 2 000), whose nearest vertex of a lies
  // 54 m back at (5 000, 0): the join from there to b's next kept point (12 000, 7 000) runs across b's own later
  // segment (7 000, 7 000) → (9 500, 4 000).
  const a = route('a', 0, [pin(0, 0), [2500, 0], [5000, 0], [20000, 0], pin(22500, 0, 'gate', 'gate:a')]);
  const course: (RoutePoint | XY)[] = [pin(0, 0), [2500, 2000], [5000, 2000], [7500, 2000], [10000, 2000], [12000, 7000], [7000, 7000], [9500, 4000], [3000, 5000], pin(0, 15000, 'gate', 'gate:b')];

  it("cuts the loop there: the course comes out simple, the loop's points gone", () => {
    const b = route('b', 1, course);
    expect(selfContacts(b.points.map((p) => p.at))).toEqual([]);
    const f = foldParallel([a, b], sep, 2500, []);
    expect(f.folds).toHaveLength(1);
    expect(f.folds[0]).toMatchObject({ route: 'b', onto: 'a', from: P(2500, 2000), to: P(10000, 2000) });
    expect(xy(f.routes[1])).toEqual([[0, 0], [2500, 0], [5000, 0], [9500, 4000], [3000, 5000], [0, 15000]]);
    expect(selfContacts(f.routes[1].points.map((p) => p.at))).toEqual([]);
  });

  it("does not take the fold where the loop holds a pin or a held point, or the new join meets a side of avoid: the route byte for byte the routed one", () => {
    // (12 000, 7 000) → (7 000, 7 000) is the loop; the side lies across the new join (5 000, 0) → (9 500, 4 000) only,
    // under the fold's own join to (12 000, 7 000).
    const cases: [string, (RoutePoint | XY)[], [number, number, number, number][]][] = [
      ['a pin first in the loop', swap(course, 12000, 7000, pin(12000, 7000, 'landing', 'landing:0')), []],
      ['a pin last in the loop', swap(course, 7000, 7000, pin(7000, 7000, 'landing', 'landing:0')), []],
      ['a held point first', swap(course, 12000, 7000, heldAt(12000, 7000)), []],
      ['a held point last', swap(course, 7000, 7000, heldAt(7000, 7000)), []],
      ['a side across the new join', course, [[8000, 2500, 8000, 2800]]],
    ];
    for (const [name, pts, avoid] of cases) {
      const b = route('b', 1, pts);
      const f = foldParallel([a, b], sep, 2500, avoid);
      expect(f.folds, name).toEqual([]);
      expect(JSON.stringify(f.routes[1]), name).toBe(JSON.stringify(b));
    }
    // The controls: the pin or the held point just outside the loop, the side beside the new join.
    for (const [pts, avoid] of [
      [swap(course, 9500, 4000, pin(9500, 4000, 'landing', 'landing:0')), []],
      [swap(course, 9500, 4000, heldAt(9500, 4000)), []],
      [course, [[8000, 2500, 8000, 2600]]],
    ] as [(RoutePoint | XY)[], [number, number, number, number][]][]) {
      expect(foldParallel([a, route('b', 1, pts)], sep, 2500, avoid).folds).toHaveLength(1);
    }
  });

  it('looks at the next run after a fold it does not take', () => {
    // a comes back 200 m north; b, its loop held, runs beside that stretch too: only the second run is laid along a.
    const back = route('a', 0, [pin(0, 0), [2500, 0], [5000, 0], [20000, 0], [20000, 20000], [17500, 20000], [15000, 20000], [12500, 20000], pin(12500, 17500, 'gate', 'gate:a')]);
    const b = route('b', 1, [...swap(course, 7000, 7000, heldAt(7000, 7000)).slice(0, -1), [3000, 16000], [12500, 22000], [15000, 22000], [17500, 22000], pin(25000, 30000, 'gate', 'gate:b')]);
    const f = foldParallel([back, b], sep, 2500, []);
    expect(f.folds.map((x) => [x.from, x.to])).toEqual([[P(12500, 22000), P(17500, 22000)]]);
    expect(xy(f.routes[1])).toEqual([...xy(b).slice(0, 10), [12500, 20000], [15000, 20000], [17500, 20000], [25000, 30000]]);
  });

  it('cuts two crossings of one fold, one at each of its joins', () => {
    const two = route('a', 0, [pin(0, 0), [15000, 0], [17500, 0], [20000, 0], pin(35000, 0, 'gate', 'gate:a')]);
    const b = route('b', 1, [pin(17000, 15000), [17000, 5000], [10500, 4000], [13000, 7000], [8000, 7000], [10000, 2000], [12500, 2000], [15000, 2000], [17500, 2000], [20000, 2000], [22500, 2000], [25000, 2000], [27000, 7000], [22000, 7000], [24500, 4000], [18000, 5000], pin(18000, 15000, 'gate', 'gate:b')]);
    expect(selfContacts(b.points.map((p) => p.at))).toEqual([]);
    const f = foldParallel([two, b], sep, 2500, []);
    expect(f.folds).toHaveLength(1);
    expect(xy(f.routes[1])).toEqual([[17000, 15000], [17000, 5000], [10500, 4000], [15000, 0], [17500, 0], [20000, 0], [24500, 4000], [18000, 5000], [18000, 15000]]);
    expect(selfContacts(f.routes[1].points.map((p) => p.at))).toEqual([]);
  });

  it("relief-3000 seed 109's own parts: gate:6/in folded onto gate:3/in comes out simple, the two points of the loop gone", () => {
    const sides = (ring: readonly (readonly [number, number])[]): [number, number, number, number][] => ring.map((p, i) => [p[0], p[1], ring[(i + 1) % ring.length][0], ring[(i + 1) % ring.length][1]]);
    const part = (id: string, order: number, own: readonly (readonly [number, number])[]): S4Route => {
      const all = [...SHARED, ...own];
      return route(id, order, all.map(([x, y], i): RoutePoint => (i === 0 ? pin(x, y) : i === all.length - 1 ? pin(x, y, 'gate', id.slice(0, 6)) : i >= all.length - 6 ? heldAt(x, y) : { at: P(x, y) })));
    };
    const g3 = part('gate:3/in', 3, GATE3);
    const g6 = part('gate:6/in', 6, GATE6);
    for (const r of [g3, g6]) expect(selfContacts(r.points.map((p) => p.at)), r.id).toEqual([]);
    const f = foldParallel([g3, g6], () => 6000, 2500, [...sides(PLAZA), ...sides(WALL)]);
    expect(f.folds.map((x) => [x.onto, x.from, x.to])).toEqual([
      ['gate:3/in', P(-11291, 19648), P(-12530, 26411)],
      ['gate:3/in', P(-14047, 28070), P(-12720, 30471)],
    ]);
    const pts = f.routes[1].points.map((p) => p.at);
    expect(selfContacts(pts)).toEqual([]);
    const i = pts.findIndex((p) => p.x === -18278 && p.y === 32425);
    expect(pts[i + 1]).toEqual(P(-12088, 34479));
    for (const gone of [P(-10823, 32321), P(-13899, 32039)]) expect(pts).not.toContainEqual(gone);
  });

  it('any two simple lattice courses: the folded part is simple, keeps its pins and held points in order, and is the routed one where no fold is taken', () => {
    // Two self-avoiding walks over a hexagonal lattice of 25 m, jittered below half the spacing (so its edges cross
    // nowhere), from one attach point: S4's courses in small.
    const N = 9;
    const steps = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
    let folded = 0;
    let cut = 0;
    fc.assert(
      fc.property(
        fc.array(fc.tuple(fc.integer({ min: -600, max: 600 }), fc.integer({ min: -600, max: 600 })), { minLength: N * N, maxLength: N * N }),
        fc.array(fc.nat(5), { minLength: 12, maxLength: 30 }),
        fc.array(fc.nat(5), { minLength: 12, maxLength: 30 }),
        fc.array(fc.nat(29), { maxLength: 2 }),
        fc.constantFrom(4000, 6000),
        (jitter, wa, wb, held, s) => {
          const node = (q: number, r: number): XY => [2500 * q + 1250 * r + jitter[r * N + q][0], 2165 * r + jitter[r * N + q][1]];
          const walk = (moves: readonly number[]): XY[] => {
            let q = N >> 1;
            let r = N >> 1;
            const seen = new Set([r * N + q]);
            const out = [node(q, r)];
            for (const m of moves) {
              for (let t = 0; t < 6; t += 1) {
                const [dq, dr] = steps[(m + t) % 6];
                const k = (r + dr) * N + q + dq;
                if (q + dq < 0 || q + dq >= N || r + dr < 0 || r + dr >= N || seen.has(k)) continue;
                q += dq;
                r += dr;
                seen.add(k);
                out.push(node(q, r));
                break;
              }
            }
            return out;
          };
          const [pa, pb] = [walk(wa), walk(wb)];
          const part = (id: string, order: number, pts: XY[], hold: readonly number[]): S4Route =>
            route(id, order, pts.map(([x, y], i): RoutePoint => (i === 0 ? pin(x, y) : i === pts.length - 1 ? pin(x, y, 'gate', `gate:${id}`) : hold.includes(i) ? heldAt(x, y) : { at: P(x, y) })));
          const a1 = part('a', 0, pa, []);
          const b1 = part('b', 1, pb, held);
          const f = foldParallel([a1, b1], () => s, 2500, []);
          expect(f.routes[0]).toEqual(a1);
          const r = f.routes[1];
          expect(selfContacts(r.points.map((p) => p.at))).toEqual([]);
          if (f.folds.length === 0) expect(r).toEqual(b1);
          else folded += 1;
          if (r.points.length < b1.points.length) cut += 1;
          // The two courses share the attach point alone, and the one fold does not land there: no point is visited
          // twice, so no loop but a crossing's is cut, and none holds a pin or a held point.
          const keys = new Set(pa.slice(1).map(String));
          const landsOnStart = f.folds.some((x) => [x.from, x.to].some((p) => nearest(a1.points.map((q) => q.at), p) === 0));
          if (f.folds.length > 1 || landsOnStart || pb.some((p) => keys.has(String(p)))) return;
          const kept = b1.points.filter((p) => p.pin !== undefined || p.held === true);
          expect(r.points.filter((p) => kept.includes(p))).toEqual(kept);
        },
      ),
    );
    expect(folded).toBeGreaterThan(0);
    expect(cut).toBeGreaterThan(0);
  });
});

describe('a merge that makes a route cross itself (c-03 S5)', () => {
  // r passes the junction (3 000, 0) (d ends there) from below and runs along y = 300 between it and c's attach point
  // (3 000, 600), 6 m north: merged into that one, r's bend would reach across its own first segment.
  const r = (corner: RoutePoint | XY = [6000, -2000]): S4Route => route('r', 0, [pin(0, 300), [6000, 300], corner, [4000, -2000], [3000, 0], [2000, -2000], pin(0, -4000, 'gate', 'gate:r')]);
  const c = route('c', 1, [pin(3000, 600), [3000, 3000], pin(5000, 6000, 'gate', 'gate:c')]);
  const d = route('d', 2, [pin(3000, -6000, 'gate', 'gate:d'), [3000, 0]]);

  it('is made and the loop cut', () => {
    const g = arterialGraph([r(), c, d], MERGE);
    expect(g.merges.map((m) => [m.kept, m.merged])).toEqual([[P(3000, 600), P(3000, 0)]]);
    expect(xy(g.routes[0])).toEqual([[0, 300], [3000, 600], [2000, -2000], [0, -4000]]);
    for (const x of g.routes) expect(selfContacts(x.points.map((p) => p.at)), x.id).toEqual([]);
  });

  it('is not made where the loop holds a held point or a pin, or the new join meets a side it may not: every route as given', () => {
    for (const [routes, avoid] of [
      [[r(heldAt(6000, -2000)), c, d], []],
      [[r(pin(6000, -2000, 'landing', 'landing:0')), c, d], []],
      [[r(), c, d], [[1500, 420, 1500, 480]]],
    ] as [S4Route[], [number, number, number, number][]][]) {
      const g = arterialGraph(routes, MERGE, avoid);
      expect(g.merges).toEqual([]);
      expect(g.routes).toEqual(routes);
    }
  });
});
