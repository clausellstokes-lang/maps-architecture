// A chain's own points on another chain's run (§2.2 rule 3, the `shape` row, item 997; M0-a-05's hardening round S21,
// LINES 1 and 3; C-0711; queue rows Q79, Q195 and Q236; note N-23). A vertex can be both: a point of a chain and a split
// of another chain's run. It keeps its split flag, for the other run's sake, and `insertChain` marks it for its own chain
// with the row `(shape, entity)`: without the mark the other chain's removal dissolves a point of a chain that still
// stands. Each case names the rows an insertion writes, and what the arena is once a chain has gone: compared by print,
// chunk refs and level digests (`snapshot`) with the arena in which the chain that is left was inserted alone.
//
// Every commit is judged by `allProblems`, the invariant suite, the arena's own encoding and decoding, and the oracles of the
// row (shapeOracle.ts), so an idle row, a missing one and one too many fail here too. The random family is ownPoint.fuzz.test.ts.
import { describe, expect, it } from 'vitest';
import { outgoing, VERTEX_SPLIT, type Plat } from '../../../src/arena/index.js';
import { insertChain, type ChainInsert } from '../../../src/insert/insertChain.js';
import { checkCI, hardProblems } from '../../../src/invariants/index.js';
import { decodeArena, encodeArena } from '../../../src/io/index.js';
import { ok } from '../../../src/num/index.js';
import { removeEdges } from '../../../src/tx/index.js';
import type { Level } from '../../../src/types/index.js';
import { bits, commit, must } from '../../tx/support.js';
import { shapeProblems, shapeRows, watchInsertion } from './shapeOracle.js';
import { allProblems, framed, pt, snapshot, TIMEOUT, tx, vertexAtPoint } from './support.js';

type XY = readonly [number, number];
type Line = readonly XY[];
const ROLE = 'invisible';

function judge(p: Plat): void {
  expect(allProblems(p)).toEqual([]);
  expect(hardProblems(checkCI(p))).toEqual([]);
  expect(shapeProblems(p)).toEqual([]);
  expect(decodeArena(encodeArena(p), p.key).ok).toBe(true);
}

/** One chain in a batch of its own, judged. */
function put(p: Plat, points: Line, rows: string | readonly { readonly role: string; readonly entity: string }[], level: Level = 2, closed = false): void {
  const roles = typeof rows === 'string' ? [{ role: ROLE, entity: rows }] : rows;
  const note = watchInsertion(p, level, roles);
  const c = commit(p, level, (o) => insertChain(o, points.map(([x, y]) => pt(x, y)), roles, 'mandatory', { closed }), { rederivesFrom: 0 as never });
  note((c.value as ChainInsert).placed);
  judge(p);
}

/** A chain's rows removed in a batch of their own, judged. */
function drop(p: Plat, entity: string, level: Level = 2, role = ROLE): void {
  commit(p, level, (o) => removeEdges(o, { role, entity }), { rederivesFrom: 0 as never });
  judge(p);
}

/** The arena of these chains alone, in order. */
function alone(...chains: readonly (readonly [Line, string])[]): ReturnType<typeof snapshot> {
  const p = framed();
  for (const [points, entity] of chains) put(p, points, entity);
  return snapshot(p);
}

/** Two chains that meet in (x, y): one straight up through x, one that ends at the point — a split vertex off any line laid past it. */
function post(p: Plat, x: number, y: number, name = 'post', level: Level = 2): void {
  put(p, [[x, 500], [x, 3500]], `${name}:up`, level);
  put(p, [[x, y], [x + 400, 3100]], `${name}:arm`, level);
}

const A: Line = [[3142, 2862], [499, 2966]];
const V: XY = [1800, 2915];
const C: Line = [A[0], V, A[1]];
const X_LINE: Line = [[200, 2000], [3000, 2000]];

describe('LINE 1: a chain\'s own point on another chain\'s run carries (shape, entity)', () => {
  it('the straight fixture — C along A\'s run through an own point: exactly one row; A removed, the arena is C inserted alone', () => {
    const p = framed();
    put(p, A, 'A');
    put(p, C, 'C');
    expect(shapeRows(p)).toEqual(['C@1800,2915/L2']);
    drop(p, 'A');
    expect(shapeRows(p)).toEqual([]);
    expect(snapshot(p)).toEqual(alone([C, 'C']));
  });

  it('the other way round: C removed, the row goes with it and the flag restores A\'s edge', () => {
    const p = framed();
    put(p, A, 'A');
    put(p, C, 'C');
    drop(p, 'C');
    expect(shapeRows(p)).toEqual([]);
    expect(snapshot(p)).toEqual(alone([A, 'A']));
  });

  it('an own point where the other chain only crosses', () => {
    const c: Line = [[1800, 500], [1800, 2000], [1800, 3500]];
    const p = framed();
    put(p, X_LINE, 'x');
    put(p, c, 'C');
    expect(shapeRows(p)).toEqual(['C@1800,2000/L2']);
    drop(p, 'x');
    expect(snapshot(p)).toEqual(alone([c, 'C']));
  });

  it('an own point where the other chain only ends (the end a split of a third run, which goes first)', () => {
    const c: Line = [[400, 400], [1000, 2000], [400, 3600]];
    const p = framed();
    put(p, [[1000, 500], [1000, 3500]], 'b');
    put(p, [[1000, 2000], [3000, 2000]], 'x');
    put(p, c, 'C');
    expect(shapeRows(p)).toEqual(['C@1000,2000/L2']);
    drop(p, 'b');
    expect(shapeRows(p)).toEqual([]); // no run the vertex split is left: the flag goes, and the row with it (M2)
    drop(p, 'x');
    expect(snapshot(p)).toEqual(alone([c, 'C']));
  });

  it('an own point on a split vertex that stood before; the chain that made it goes first, then the run it split', () => {
    const c: Line = [[1000, 2600], [1800, 2000], [2600, 2600]];
    const p = framed();
    put(p, X_LINE, 'x');
    put(p, [[1800, 500], [1800, 2000]], 'y');
    put(p, c, 'C');
    expect(shapeRows(p)).toEqual(['C@1800,2000/L2']);
    drop(p, 'y');
    expect(shapeRows(p)).toEqual(['C@1800,2000/L2']);
    drop(p, 'x');
    expect(snapshot(p)).toEqual(alone([c, 'C']));
  });

  it('a rider on one side: C shares x up to the point and leaves it there', () => {
    const c: Line = [[1000, 2000], [1800, 2000], [2600, 2600]];
    const p = framed();
    put(p, X_LINE, 'x');
    put(p, c, 'C');
    expect(shapeRows(p)).toEqual(['C@1800,2000/L2']);
    drop(p, 'x');
    expect(snapshot(p)).toEqual(alone([c, 'C']));
  });

  it('a point where the chain ends, and one it passes twice: no row (its rows are not on exactly two edges)', () => {
    const p = framed();
    put(p, X_LINE, 'x');
    put(p, [[1800, 2000], [1800, 3500]], 'C');
    expect(shapeRows(p)).toEqual([]);
    const q = framed();
    put(q, X_LINE, 'x');
    put(q, [[1000, 3000], [1800, 2000], [2600, 3000], [2600, 1000], [1800, 2000], [1000, 1000]], 'C');
    expect(shapeRows(q).filter((r) => r.includes('@1800,2000/'))).toEqual([]);
  });

  it('a chain of two entities: one row each', () => {
    const p = framed();
    put(p, A, 'A');
    put(p, C, [{ role: ROLE, entity: 'C' }, { role: 'kerb', entity: 'D' }]);
    expect(shapeRows(p)).toEqual(['C@1800,2915/L2', 'D@1800,2915/L2']);
  });

  it('two roles of one entity, the second with an own point where another chain crosses the first: one row', () => {
    const p = framed();
    put(p, X_LINE, 'e');
    put(p, [[1000, 500], [1000, 3500]], 'x');
    put(p, [[200, 2000], [1000, 2000], [3000, 2000]], [{ role: 'kerb', entity: 'e' }]);
    expect(shapeRows(p)).toEqual(['e@1000,2000/L2']);
  });

  it('a second role of the entity through the same own point: the row stands for both, never twice', () => {
    const p = framed();
    put(p, A, 'A');
    put(p, C, 'C');
    put(p, C, [{ role: 'kerb', entity: 'C' }]);
    expect(shapeRows(p)).toEqual(['C@1800,2915/L2']);
  });

  it('an identical copy of a chain: no row, no vertex and no edge more — the points carry no flag', () => {
    const e: Line = [[200, 2000], [1800, 2100], [3000, 2000]];
    const p = framed();
    put(p, e, 'e');
    const before = [p.slots.vertex.live, p.slots.pair.live];
    put(p, e, 'f');
    expect(shapeRows(p)).toEqual([]);
    expect([p.slots.vertex.live, p.slots.pair.live]).toEqual(before);
  });

  it('N-23\'s P3: a third chain attached at an own point and removed leaves the arena as before it', () => {
    const p = framed();
    put(p, A, 'A');
    put(p, C, 'C');
    const before = snapshot(p);
    put(p, [V, [1500, 1200]], 'K');
    drop(p, 'K');
    expect(snapshot(p)).toEqual(before);
  });
});

describe('LINE 1: a bend of the path is the chain\'s own point; a vertex within 0.71 cm of its line is not', () => {
  for (const cm of [1, 5, 14, 25]) {
    for (const side of [1, -1]) {
      it(`a segment led through a split vertex ${cm} cm ${side > 0 ? 'above' : 'below'} its line: one row; the vertex stays the chain's when the others go`, () => {
        const at: XY = [1800, 2000 + side * cm];
        const p = framed();
        post(p, ...at);
        put(p, [[400, 2000], [3200, 2000]], 'C');
        expect(shapeRows(p)).toEqual([`C@${at[0]},${at[1]}/L2`]);
        drop(p, 'post:up');
        drop(p, 'post:arm');
        expect(shapeRows(p)).toEqual([]);
        const v = vertexAtPoint(p, ...at);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(p.vertices.flags[v] & VERTEX_SPLIT).toBe(0);
        expect(outgoing(p, v)).toHaveLength(2);
      });
    }
  }

  it('two bends on one segment: two rows', () => {
    const p = framed();
    post(p, 1200, 2010, 'a');
    post(p, 2200, 1990, 'b');
    put(p, [[400, 2000], [3200, 2000]], 'C');
    expect(shapeRows(p)).toEqual(['C@1200,2010/L2', 'C@2200,1990/L2']);
  });

  it('three bends on one segment, the middle one the farthest: three rows (both halves are judged)', () => {
    const p = framed();
    post(p, 1200, 2008, 'a');
    post(p, 2000, 2020, 'b');
    post(p, 2800, 2008, 'c');
    put(p, [[400, 2000], [3600, 2000]], 'C');
    expect(shapeRows(p)).toEqual(['C@1200,2008/L2', 'C@2000,2020/L2', 'C@2800,2008/L2']);
  });

  it('two vertices 1 cm off the line, equally far: one row, at the lower lattice point — in either direction of the chain', () => {
    for (const c of [[[200, 2000], [3200, 2000]], [[3200, 2000], [200, 2000]]] as const) {
      const p = framed();
      post(p, 1200, 2001, 'a');
      post(p, 2200, 2001, 'b');
      put(p, c, 'C');
      expect(shapeRows(p)).toEqual(['C@1200,2001/L2']);
    }
  });

  it('four plain crossings on a slanted chain, each off its line by less than the hot pixel: no row; the crossings gone, the chain as inserted alone', () => {
    const c: Line = [[200, 2000], [3000, 2013]];
    const xs = [1000, 1301, 1702, 2203];
    const p = framed();
    for (const x of xs) put(p, [[x, 500], [x + 3, 3500]], `x:${x}`);
    put(p, c, 'C');
    expect(shapeRows(p)).toEqual([]);
    for (const x of xs) drop(p, `x:${x}`);
    expect(snapshot(p)).toEqual(alone([c, 'C']));
  });
});

describe('LINE 1: the level view — edges, rows and vertices of the batch\'s level or coarser alone decide', () => {
  it('one L1 entity inserted twice over a finer L3 chain: no row of it, and none at all', () => {
    const p = framed();
    put(p, [[200, 2000], [3800, 1944]], 'c0', 1);
    put(p, [[1004, 2009], [2370, 1988]], 'c1', 3);
    put(p, [[385, 1996], [1561, 1979]], 'c0', 1);
    expect(shapeRows(p)).toEqual([]);
  });

  it('a second role of an L1 entity with an own point where a finer L2 chain ends: no row — nobody else is there at L1', () => {
    const p = framed();
    put(p, [[200, 2000], [3800, 2000]], 'c0', 1);
    put(p, [[1000, 2000], [3800, 2000]], 'c1', 2);
    put(p, [[200, 2000], [1000, 2000], [3800, 2000]], [{ role: 'kerb', entity: 'c0' }], 1);
    expect(shapeRows(p)).toEqual([]);
  });

  it('a finer vertex the farthest from the segment: passed over — no L1 row on an L3 vertex', () => {
    const p = framed();
    put(p, [[400, 2000], [1000, 1996], [2000, 1998], [2600, 2000]], 'x', 1);
    put(p, [[1700, 1997], [1800, 1100]], 'f', 3);
    put(p, [[400, 2000], [2600, 2000]], 'C', 1);
    expect(p.vertices.level[vertexAtPoint(p, 1700, 1997)]).toBe(3);
    expect(shapeRows(p)).toEqual([]);
  });

  it('a finer vertex the farthest from the segment splits no span: the bends beside it are judged as if it were not there', () => {
    // C's path: (400, 2000), (813, 2008), the finer (1423, 2002), (1472, 2002), (2600, 2000). Were the finer one a bend, the
    // vertex 49 cm beyond it would stand within 0.71 cm of the segment on from it.
    const p = framed();
    post(p, 813, 2008, 'a', 1);
    post(p, 1472, 2002, 'b', 1);
    put(p, [[400, 2000], [813, 2008], [1472, 2002], [2600, 2000]], 'x', 1);
    put(p, [[1423, 2002], [1523, 2900]], 'f', 3);
    put(p, [[400, 2000], [2600, 2000]], 'C', 1);
    expect(p.vertices.level[vertexAtPoint(p, 1423, 2002)]).toBe(3);
    expect(shapeRows(p)).toEqual(['C@1472,2002/L1', 'C@813,2008/L1', 'x@1472,2002/L1', 'x@813,2008/L1']);
  });
});

describe('LINE 1: a chain given again is the run it already is (§3.6, item 130 (e)): a row only where this insertion laid an edge', () => {
  it('e crossed twice, then given again through all four points: the arena unchanged; both crossings gone, e as inserted alone', () => {
    const p = framed();
    put(p, X_LINE, 'e');
    for (const x of [1000, 1600]) put(p, [[x, 500], [x, 3500]], `x:${x}`);
    const before = snapshot(p);
    put(p, [X_LINE[0], [1000, 2000], [1600, 2000], X_LINE[1]], 'e');
    expect(snapshot(p)).toEqual(before);
    drop(p, 'x:1000');
    drop(p, 'x:1600');
    expect(snapshot(p)).toEqual(alone([X_LINE, 'e']));
  });

  it('e ends on c and is then given on from there: one row, at the seam', () => {
    const p = framed();
    put(p, [[1800, 500], [1800, 3500]], 'c');
    put(p, [[200, 2000], [1800, 2000]], 'e');
    expect(shapeRows(p)).toEqual([]);
    put(p, [[1000, 2000], [1800, 2000], [2600, 2600]], 'e');
    expect(shapeRows(p)).toEqual(['e@1800,2000/L2']);
  });

  it('the same over an old crossing: a row at the seam, none at the crossing', () => {
    const p = framed();
    put(p, [[1800, 500], [1800, 3500]], 'c');
    put(p, [[200, 2000], [1800, 2000]], 'e');
    put(p, [[1000, 500], [1000, 3500]], 'x');
    put(p, [[200, 2000], [1000, 2000], [1800, 2000], [2600, 2000]], 'e');
    expect(shapeRows(p)).toEqual(['e@1800,2000/L2']);
  });
});

/** Lattice points within 0.2 cm of the circle of radius r round (2 000, 2 000), at least `gap` cm of arc apart, in angular order. */
function circle(r: number, gap: number): { readonly angle: number; readonly at: XY }[] {
  const all: { angle: number; at: XY }[] = [];
  for (let i = 0; i <= 4000; i++) {
    const d = i - 2000;
    if (Math.abs(d) > r * 0.72) continue;
    for (const sign of [1, -1]) {
      const j = Math.round(2000 + sign * Math.sqrt(r * r - d * d));
      if (Math.abs(Math.hypot(d, j - 2000) - r) > 0.2) continue;
      for (const at of [[i, j], [j, i]] as const) all.push({ angle: (Math.atan2(at[1] - 2000, at[0] - 2000) + 2 * Math.PI) % (2 * Math.PI), at });
    }
  }
  all.sort((a, b) => a.angle - b.angle);
  const out: typeof all = [];
  for (const c of all) {
    if (out.length === 0 || (c.angle - out[out.length - 1].angle >= gap / r && 2 * Math.PI - c.angle + out[0].angle >= gap / r)) out.push(c);
  }
  return out;
}

describe('Q236: a long chain whose every point is another entity\'s crossing', () => {
  for (const [r, gap, count] of [[1800, 30, 351], [1500, 31, 287]] as const) {
    it(`a ring of ${count} points on a radius of ${r / 100} m, each crossed by a short line of one entity: a row a point; the lines removed, the arena is the ring inserted alone`, () => {
      const points = circle(r, gap);
      expect(points).toHaveLength(count);
      const ring = points.map((c) => c.at);
      const rows = [{ role: 'way', entity: 'ring' }];
      const p = framed();
      const spoke = (angle: number, at: number): XY => [Math.round(2000 + at * Math.cos(angle)), Math.round(2000 + at * Math.sin(angle))];
      // The short lines in one batch: none meets another, so none is due a row.
      commit(p, 1, (o) => {
        for (const c of points) must(insertChain(o, [spoke(c.angle, r - 90), spoke(c.angle, r + 90)].map(([x, y]) => pt(x, y)), [{ role: ROLE, entity: 'spokes' }], 'mandatory'));
        return ok(null);
      });
      judge(p);
      put(p, ring, rows, 1, true);
      expect(shapeRows(p)).toEqual(ring.map(([x, y]) => `ring@${x},${y}/L1`).sort());
      drop(p, 'spokes', 1);
      const q = framed();
      put(q, ring, rows, 1, true);
      expect(snapshot(p)).toEqual(snapshot(q));
    }, TIMEOUT);
  }
});

describe('LINE 3: `opts.knots` refuses the kernel-internal role', () => {
  it('a `shape` knot throws before anything is read, charged or written; its text', () => {
    const p = framed();
    put(p, A, 'A');
    const before = bits(p);
    for (const points of [C, [A[0]]]) { // the second a chain step 1 refuses: the check comes first
      const t = tx(p, 2);
      expect(() => insertChain(t, points.map(([x, y]) => pt(x, y)), [{ role: ROLE, entity: 'C' }], 'mandatory', { knots: [{ index: 0, role: 'shape', ordinal: 0 }] }))
        .toThrow(/^insert: a knot row is no shape row: the role is kernel-internal \(§2\.2 rule 3\)$/);
      expect(bits(p)).toBe(before);
      expect([t.warnings, t.work.total]).toEqual([[], 0]);
    }
  });
});
