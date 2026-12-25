// loadSubdivision (M0-a-07, hardening round S2, LINE 1): a record spliced in leaves what the doors leave — insertChain with
// splitFace and connectHole for the lines, splitThrough with a role for each vertex row (planned.ts holds the comparison).
import { describe, expect, it } from 'vitest';
import { setTinyTables } from '../../src/arena/debug.js';
import { idOf, rowKey, rowsOn, type FaceId, type Plat, type RoleRow } from '../../src/arena/index.js';
import { connectHole, splitFace } from '../../src/faces/index.js';
import { rebuildDirty } from '../../src/index/index.js';
import { insertChain, splitThrough } from '../../src/insert/index.js';
import { setOwner, type Overlay } from '../../src/tx/index.js';
import { edgeRows, must, vertexAtPoint } from '../tx/support.js';
import { commit, faceAt, framed, halves, pt, withHoles } from './support.js';
import { sameAsOracle, type Outcome } from './planned.js';

const line = (k: number): RoleRow[] => [{ role: 'way', entity: `way:${100 + k}` }];
/** An edge the tests cut across the lower half [0, 4000] × [0, 2000]. */
const cut = (o: Overlay, f: FaceId, k: number, pts: readonly (readonly [number, number])[]): readonly [FaceId, FaceId] =>
  must(splitFace(o, f, pts.map(([x, y]) => pt(x, y)), { rows: line(k) }));
const chain = (o: Overlay, k: number, pts: readonly (readonly [number, number])[], closed = false): void => {
  must(insertChain(o, pts.map(([x, y]) => pt(x, y)), line(k), 'mandatory', { closed }));
};
/** A role on the vertex at a point: splitThrough on an edge there lands on it. */
const name = (o: Overlay, x: number, y: number, row: RoleRow): void => {
  const p = o.plat;
  const v = vertexAtPoint(p, x, y);
  must(splitThrough(o, p.vertices.out[v], pt(x, y), row));
};
const loads = (p: Plat, sources: readonly FaceId[], doors: (o: Overlay) => void, why: string): Outcome => {
  const r = sameAsOracle(p, 1, sources, doors, why);
  if (r === null) throw new Error(`${why}: the doors' result is no record`);
  return r;
};

describe('a loaded record leaves what the doors leave', () => {
  for (const packed of [false, true]) {
    const how = packed ? ', the standing items in the static index' : '';
    const ready = (p: Plat): Plat => {
      if (packed) rebuildDirty(p);
      return p;
    };

    it(`one cut between two standing edges: a coarse edge split beyond the frame, a level-1 edge split beside a face${how}`, () => {
      const p = ready(halves());
      const { record } = loads(p, [faceAt(p, 1, 1000, 1000)], (o) => {
        cut(o, faceAt(o.plat, 1, 1000, 1000), 1, [[1500, 0], [1600, 900], [1500, 2000]]);
      }, 'one cut');
      expect(record.outline.filter((q) => q.pieces.length === 2).map((q) => q.far === -1).sort()).toEqual([false, true]);
      expect(record.faces).toHaveLength(2);
    });

    it(`several lines: junctions on earlier lines, a crossing face, dead ends, three splits of one coarse edge${how}`, () => {
      const p = ready(halves());
      const { record } = loads(p, [faceAt(p, 1, 1000, 1000)], (o) => {
        const q = o.plat;
        cut(o, faceAt(q, 1, 100, 1000), 1, [[1000, 0], [1010, 2000]]);
        cut(o, faceAt(q, 1, 2000, 1000), 2, [[1005, 900], [2500, 1000], [2520, 0]]);
        cut(o, faceAt(q, 1, 3500, 1000), 3, [[4000, 500], [3000, 1200], [3010, 2000]]);
        cut(o, faceAt(q, 1, 2000, 300), 4, [[1700, 0], [1720, 950]]);
        chain(o, 5, [[1006, 1500], [1500, 1510], [1600, 1700]]);
        chain(o, 6, [[4000, 1500], [3700, 1480]]);
      }, 'several lines');
      expect(Array.from(record.split).filter((s) => s === 1).length).toBeGreaterThan(6);
      expect(Math.max(...record.outline.map((q) => q.pieces.length))).toBe(4);
    });

    it(`a face with holes: a slit to one, a cut between the outer ring's sides round the other, a closed line inside${how}`, () => {
      const p = ready(withHoles([[[800, 600], [1400, 620], [1300, 1200], [820, 1100]], [[2600, 700], [3200, 700], [3200, 1300], [2600, 1300]]]));
      const f = faceAt(p, 1, 200, 200);
      const { record } = loads(p, [f], (o) => {
        must(connectHole(o, f, [pt(0, 800), pt(820, 900)], { rows: line(1) }));
        chain(o, 2, [[1700, 900], [2200, 900], [2200, 1400], [1700, 1400]], true);
        cut(o, faceAt(o.plat, 1, 200, 200), 3, [[2000, 0], [2100, 600], [3600, 500], [3700, 2000]]);
      }, 'holes');
      expect(record.faces.map((x) => x.holes.length).sort()).toEqual([0, 0, 2]);
    });

    it(`a source with a spur and the ring of its hole split from outside${how}`, () => {
      const p = withHoles([[[1500, 600], [2500, 600], [2500, 1400], [1500, 1400]]]);
      commit(p, 1, (o) => insertChain(o, [pt(500, 0), pt(520, 800)], line(90), 'mandatory'));
      ready(p);
      const { record } = loads(p, [faceAt(p, 1, 200, 200)], (o) => {
        const q = o.plat;
        cut(o, faceAt(q, 1, 200, 200), 1, [[0, 400], [510, 400]]);
        chain(o, 2, [[520, 800], [1000, 900]]);
        must(connectHole(o, faceAt(q, 1, 200, 1800), [pt(2000, 1400), pt(2010, 2000)], { rows: line(3) }));
      }, 'a spur');
      expect(record.outline.some((q) => q.sides[0] >= 0 && q.sides[1] >= 0 && q.pieces.length === 2)).toBe(true);
    });

    it(`vertex rows: on new vertices, and on a standing vertex of the outline no line reaches${how}`, () => {
      const p = ready(halves());
      const { record } = loads(p, [faceAt(p, 1, 1000, 1000)], (o) => {
        cut(o, faceAt(o.plat, 1, 1000, 1000), 1, [[1500, 0], [1500, 1000], [1500, 2000]]);
        name(o, 1500, 2000, { role: 'junction', entity: 'way:1', ordinal: 0 });
        name(o, 1500, 1000, { role: 'junction', entity: 'way:101', ordinal: 0 });
        name(o, 4000, 2000, { role: 'junction', entity: 'way:2', ordinal: 0 });
      }, 'vertex rows');
      expect(record.vertexRows).toHaveLength(3);
      expect(record.vertexRows.filter((w) => w.vertex < record.standing.length)).toHaveLength(1);
    });

    it(`two sources in one record, the edge between them split from both sides${how}`, () => {
      const p = ready(halves());
      const lower = faceAt(p, 1, 1000, 1000);
      const upper = faceAt(p, 1, 1000, 3000);
      const { record } = loads(p, [lower, upper], (o) => {
        cut(o, lower, 1, [[1000, 0], [1000, 2000]]);
        cut(o, upper, 2, [[2000, 2000], [2100, 4000]]);
        cut(o, faceAt(o.plat, 1, 200, 3000), 3, [[0, 3000], [1000, 2000]]);
      }, 'two sources');
      expect(record.sources).toHaveLength(2);
    });

    it(`finer records beyond the outline: re-indexed with their split edge, a finer vertex of the edge promoted${how}`, () => {
      const p = halves();
      commit(p, 2, (o) => insertChain(o, [pt(1000, 2000), pt(1000, 3000), pt(3000, 3000), pt(3000, 2000)], [{ role: 'kerb', entity: 'k:1' }], 'mandatory'));
      commit(p, 3, (o) => insertChain(o, [pt(1800, 2000), pt(1800, 3000)], [{ role: 'plot_line', entity: 'k:2' }], 'mandatory'));
      ready(p);
      const { record } = loads(p, [faceAt(p, 1, 1000, 1000)], (o) => {
        const q = o.plat;
        chain(o, 1, [[500, 0], [1000, 2000]]);
        cut(o, faceAt(q, 1, 2000, 1000), 2, [[1500, 0], [1500, 2000]]);
        cut(o, faceAt(q, 1, 3500, 1000), 3, [[3500, 0], [2400, 2000]]);
      }, 'finer records');
      expect(record.outline.filter((q) => q.pieces.length > 1).length).toBeGreaterThan(2);
    });
  }

  it('two lines of one lot from one point of a way take the insertion\'s `shape` row there, one does not: a finer level\'s edges and rows do not count, an indexed role\'s entity takes none', () => {
    const lot: RoleRow = { role: 'plot_line', entity: 'a:1' };
    const marks = (p: Plat): string[] => rowsOn(p, 'vertex', vertexAtPoint(p, 2000, 2000)).map((r) => rowKey(p, r)).filter((w) => w.role === 'shape').map((w) => w.entity);
    // What stands of the lot at the point, at level 2: nothing; an edge of its own; a row on the way's edge; a line through the point, which marks it itself.
    const finer: readonly (readonly [readonly (readonly [number, number])[], readonly string[]])[] = [
      [[], []],
      [[[2000, 2000], [2000, 3000]], []],
      [[[2000, 2000], [3000, 2000]], []],
      [[[1500, 3000], [2000, 2000], [2500, 3000]], ['a:1']],
    ];
    for (const [pts, before] of finer) for (const ends of [[1000], [1000, 3000]]) {
      const p = halves();
      if (pts.length > 0) {
        commit(p, 2, (o) => insertChain(o, pts.map(([x, y]) => pt(x, y)), [lot], 'mandatory'));
        expect(marks(p)).toEqual(before);
      }
      loads(p, [faceAt(p, 1, 1000, 1000)], (o) => {
        for (const x of ends) must(insertChain(o, [pt(2000, 2000), pt(x, 0)], [...line(x), lot, { role: 'gate_opening', entity: 'gate:1', ordinal: 0 }], 'mandatory'));
      }, `a lot's corner, ${ends.length} lines, ${pts.length} finer points`);
      expect(marks(p)).toEqual(ends.length === 2 ? ['a:1'] : before);
    }
  });

  it('an open line inside a face, no side split and no face made: the source\'s record gains a hole, and is written and re-indexed', () => {
    const p = halves();
    const { record } = loads(p, [faceAt(p, 1, 1000, 1000)], (o) => chain(o, 1, [[1700, 900], [2200, 1000], [2300, 1400]]), 'a hole gained');
    expect(record.faces.map((x) => x.holes.length)).toEqual([1]);
    expect(record.outline.every((q) => q.pieces.length === 1)).toBe(true);
  });

  it('every side of one ring split, the ring drawn either way round: the face beyond links piece to piece at each corner', () => {
    const ring: [number, number][] = [[1000, 400], [3000, 400], [3000, 1600], [1000, 1600]];
    for (const [drawn, packed] of [[ring, false], [[...ring].reverse(), false], [ring, true]] as const) {
      const p = withHoles([drawn]);
      if (packed) rebuildDirty(p);
      const { record } = loads(p, [faceAt(p, 1, 2000, 1000)], (o) => {
        const q = o.plat;
        cut(o, faceAt(q, 1, 2000, 1000), 1, [[1000, 1000], [3000, 1010]]);
        cut(o, faceAt(q, 1, 2000, 600), 2, [[2000, 400], [2000, 1005]]);
        cut(o, faceAt(q, 1, 2000, 1400), 3, [[1800, 1600], [1800, 1004]]);
      }, 'every side');
      expect(record.outline.map((q) => q.pieces.length)).toEqual([2, 2, 2, 2]);
    }
  });

  it('a record of vertex rows alone leaves its face, and the index\'s item of it, as they are', () => {
    const p = halves();
    const { record } = loads(p, [faceAt(p, 1, 1000, 1000)], (o) => name(o, 4000, 2000, { role: 'junction', entity: 'way:2', ordinal: 0 }), 'rows alone');
    expect(record.rowSets).toHaveLength(0);
    expect(record.faces).toHaveLength(1);
  });

  it('an owned source, an edge that carries two rows: the parts inherit owner, kind, stage and parent, each piece both rows', () => {
    const p = halves();
    commit(p, 1, (o) => insertChain(o, [pt(0, 2000), pt(4000, 2000)], [{ role: 'district_bound', entity: 'd:1' }], 'mandatory'));
    const lower = faceAt(p, 1, 1000, 1000);
    commit(p, 1, (o) => setOwner(o, [lower], 'block:1'));
    const { loaded } = loads(p, [lower], (o) => {
      cut(o, lower, 1, [[1500, 0], [1500, 2000]]);
      cut(o, faceAt(o.plat, 1, 2000, 1000), 2, [[1500, 1000], [2700, 2000]]);
    }, 'an owned source');
    const F = p.faces[1];
    expect(loaded.faces.map((f) => [idOf(p, F.owner[f]), F.kind[f], F.stage[f], F.parent[f]])).toEqual(loaded.faces.map(() => ['block:1', F.kind[lower], F.stage[lower], F.parent[lower]]));
    expect(F.stage[lower]).toBeGreaterThan(0);
    expect(edgeRows(p, [1500, 2000], [2700, 2000])).toHaveLength(2);
  });

  it('slanted standing edges, their split vertices off the exact line', () => {
    const p = framed();
    commit(p, 1, (o) => insertChain(o, [pt(0, 1237), pt(4000, 2713)], [{ role: 'way', entity: 'way:1' }], 'mandatory'));
    loads(p, [faceAt(p, 1, 1000, 100)], (o) => {
      const q = o.plat;
      cut(o, faceAt(q, 1, 1000, 100), 1, [[703, 0], [811, 1536]]);
      cut(o, faceAt(q, 1, 2000, 100), 2, [[2003, 0], [1711, 1868]]);
      cut(o, faceAt(q, 1, 3500, 100), 3, [[4000, 1003], [2717, 2240]]);
    }, 'slanted');
  });

  it('a batch of level 2 inside a level-2 face, its outline of three levels', () => {
    const p = halves();
    commit(p, 2, (o) => insertChain(o, [pt(1000, 0), pt(1000, 2000)], [{ role: 'kerb', entity: 'k:1' }], 'mandatory'));
    const r = sameAsOracle(p, 2, [faceAt(p, 2, 2000, 1000)], (o) => {
      cut(o, faceAt(o.plat, 2, 2000, 1000), 1, [[1000, 700], [2000, 800], [2100, 2000]]);
      cut(o, faceAt(o.plat, 2, 2000, 100), 2, [[2500, 0], [2042, 1300]]);
    }, 'level 2');
    expect(r).not.toBeNull();
  });

  it('every table replaced under the writer (the tiny-tables mode): the splice keeps no stale table', () => {
    setTinyTables(true);
    try {
      const p = halves();
      loads(p, [faceAt(p, 1, 1000, 1000)], (o) => {
        const q = o.plat;
        cut(o, faceAt(q, 1, 100, 1000), 1, [[1000, 0], [1010, 2000]]);
        cut(o, faceAt(q, 1, 2000, 1000), 2, [[1005, 900], [2500, 1000], [2520, 0]]);
        chain(o, 3, [[2500, 1000], [3000, 1300]]);
      }, 'tiny tables');
    } finally {
      setTinyTables(false);
    }
  });
});
