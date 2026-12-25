// M0-a-11, hardening round S9 (Q197 (a)): the step that undoes the crossings the validator's millimetre grid makes
// (src/skeleton/uncross.ts), alone, on graphs written out by hand. §3.8's validator reads planarity on nodes rounded to
// the millimetre: a node under a millimetre from an arc it does not end can round across it. Of a crossing pair's four
// ends, the interior node with the least way to go is put 1.5 mm from the other segment's line, on the side where its own
// segment's other end lies. The faces that need the step are fineclass.test.ts's.
import { describe, expect, it } from 'vitest';
import type { RawGraph } from '../../src/skeleton/coalesce.js';
import { uncross } from '../../src/skeleton/uncross.js';

/** A square input ring, 100 m a side: nodes 0 … 3. */
const SQUARE: [number, number][] = [[0, 0], [10_000, 0], [10_000, 10_000], [0, 10_000]];

/** A graph over an input ring: its vertices first, then the interior points, and arcs by node index (their faces do not matter here). */
function graph(ring: [number, number][], inner: [number, number][], arcs: [number, number][]): { g: RawGraph; n: number; ringStart: Int32Array } {
  return {
    g: { nodes: [...ring.map(([x, y]) => ({ x, y, t: 0 })), ...inner.map(([x, y]) => ({ x, y, t: 100 }))], arcs: arcs.map(([a, b]) => ({ a, b, left: 0, right: 1 })) },
    n: ring.length,
    ringStart: Int32Array.from([0, ring.length]),
  };
}

/** The indices of the nodes that differ between two graphs. */
function movedNodes(g: RawGraph, u: RawGraph): number[] {
  return g.nodes.flatMap((q, i) => (q.x === u.nodes[i].x && q.y === u.nodes[i].y ? [] : [i]));
}

describe('uncross: a crossing on the millimetre grid is undone by the nearest interior node', () => {
  it('a node 0.02 cm across an arc is put 1.5 mm back on its own arc’s side, and nothing else moves', () => {
    const { g, n, ringStart } = graph(SQUARE, [[1_000, 5_000], [9_000, 5_000], [5_000, 4_999.98], [5_000, 8_000]], [[4, 5], [6, 7]]);
    const before = JSON.stringify(g);
    const u = uncross(g, n, ringStart);
    if (u === null) throw new Error('expected a move');
    expect(movedNodes(g, u)).toEqual([6]);
    expect(u.nodes[6].x).toBe(5_000);
    expect(u.nodes[6].y).toBeCloseTo(5_000.15, 9);
    expect(u.nodes[6].t).toBe(100);
    expect(u.arcs).toEqual(g.arcs);
    expect(JSON.stringify(g)).toBe(before); // the caller's graph is left as it was
    expect(uncross(u, n, ringStart)).toBeNull();
  });

  it('the same beside an arc 0.8 cm long', () => {
    const { g, n, ringStart } = graph(SQUARE, [[5_000, 5_000], [5_000.8, 5_000], [5_000.4, 4_999.98], [5_000.4, 8_000]], [[4, 5], [6, 7]]);
    const u = uncross(g, n, ringStart);
    if (u === null) throw new Error('expected a move');
    expect(movedNodes(g, u)).toEqual([6]);
    expect(u.nodes[6].x).toBeCloseTo(5_000.4, 9);
    expect(u.nodes[6].y).toBeCloseTo(5_000.15, 9);
  });

  it('the first of the pair’s arcs moves as well as the second: the least way to go decides, not the order', () => {
    // node 5 ends the first arc 0.04 cm across the second, from below
    const { g, n, ringStart } = graph(SQUARE, [[5_000, 2_000], [5_000, 5_000.04], [1_000, 5_000], [9_000, 5_000]], [[4, 5], [6, 7]]);
    const u = uncross(g, n, ringStart);
    if (u === null) throw new Error('expected a move');
    expect(movedNodes(g, u)).toEqual([5]);
    expect(u.nodes[5].y).toBeCloseTo(4_999.85, 9);
  });

  it('of two ends with equally far to go the first moves: the second segment’s ends before the first’s', () => {
    // 6 – 7 stands square across 4 – 5, 0.1 cm on either side of it: each of its ends has 0.25 cm to go
    const { g, n, ringStart } = graph(SQUARE, [[4_900, 5_000], [5_100, 5_000], [5_000, 4_999.9], [5_000, 5_000.1]], [[4, 5], [6, 7]]);
    const u = uncross(g, n, ringStart);
    if (u === null) throw new Error('expected a move');
    expect(movedNodes(g, u)).toEqual([6]);
    expect(u.nodes[6].y).toBeCloseTo(5_000.15, 9);
  });

  it('a crossing whose nearest end is an input vertex moves the nearest interior node instead', () => {
    // the notch's tip, input vertex 2, pokes 0.1 cm through the arc 7 – 8; node 7 stands 0.5 cm to the tip's left
    const ring: [number, number][] = [[0, 0], [4_000, 0], [5_000, 5_000], [6_000, 0], [10_000, 0], [10_000, 10_000], [0, 10_000]];
    const { g, n, ringStart } = graph(ring, [[4_999.5, 4_999.9], [9_000, 4_999.9]], [[7, 8]]);
    const u = uncross(g, n, ringStart);
    if (u === null) throw new Error('expected a move');
    expect(movedNodes(g, u)).toEqual([7]);
    // 1.5 mm to the right of the notch's left side, (4 000, 0) → (5 000, 5 000): where node 8 lies
    const { x, y } = u.nodes[7];
    expect((5_000 * (x - 4_000) - 1_000 * y) / Math.hypot(1_000, 5_000)).toBeCloseTo(0.15, 9);
  });

  it('a touch of two arcs that end on one grid point is left: null', () => {
    const { g, n, ringStart } = graph(SQUARE, [[1_000, 5_000], [5_000, 5_000], [5_000.02, 5_000.01], [5_000, 8_000]], [[4, 5], [6, 7]]);
    expect(uncross(g, n, ringStart)).toBeNull();
  });

  it('no crossing gives null: a node a millimetre clear of the arc, two arcs sharing a node, an arc of one grid point', () => {
    for (const [inner, arcs] of [
      [[[1_000, 5_000], [9_000, 5_000], [5_000, 5_000.1], [5_000, 8_000]], [[4, 5], [6, 7]]],
      [[[1_000, 5_000], [9_000, 5_000], [5_000, 8_000]], [[4, 5], [5, 6]]],
      [[[1_000, 5_000], [9_000, 5_000], [5_000, 4_999.98], [5_000, 5_000.02]], [[4, 5], [6, 7]]],
    ] as [[number, number][], [number, number][]][]) {
      const { g, n, ringStart } = graph(SQUARE, inner, arcs);
      expect(uncross(g, n, ringStart)).toBeNull();
    }
  });
});
