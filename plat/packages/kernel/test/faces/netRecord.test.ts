// M0-a-07, hardening round S3, LINE 3: the net and the loader speak of the same cuts. `recordOf` (src/faces/net.ts) gives
// everything cut since the reading as hardening round S2's `SubdivisionRecord`; `proveSubdivision` proves it, and
// `loadSubdivision` leaves the arena equal to the same cuts made by `splitFace` and `connectHole` in one batch, a row put
// on every third end by `splitThrough`. Equal by two readings: the slot-free print of every vertex, edge, row, flag and
// face record with every oracle of §3.10 and the index state, and the persisted chunks with the level digests. On
// PLAT_FUZZ_RUNS / 10 fuzz faces of netSupport.ts (10³ in the PR tier) cut 1 to 20 times.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { outgoing, rowKey, rowsOn, type FaceId, type Plat, type RoleRow } from '../../src/arena/index.js';
import { connectHole, splitFace } from '../../src/faces/index.js';
import { loadSubdivision, proveSubdivision, type SubdivisionRecord } from '../../src/faces/loadSubdivision.js';
import { cutNet, readNet, recordOf, undoCut, type FaceNet, type NetCut } from '../../src/faces/net.js';
import { insertChain, splitThrough } from '../../src/insert/index.js';
import { err, ok } from '../../src/num/index.js';
import { removeEdges } from '../../src/tx/index.js';
import { snapshot, TIMEOUT, vertexAtPoint } from '../insert/step3-5/support.js';
import { commit, content, faceAt, framed, halves, pt } from './support.js';
import { marksIn } from './planned.js';
import { arbCut, arbNetCase, buildNetCase, evenPrint, netCutPoints, netFields, type Pt } from './netSupport.js';

const RUNS = fc.readConfigureGlobal().numRuns ?? 10_000;
const HARD = Math.max(TIMEOUT, RUNS * 60);
const lattice = (cut: readonly Pt[]) => cut.map(([x, y]) => pt(x, y));

/** One cut as both sides make it: the face's place in the net, its points, its rows, the rows its ends take (`splitThrough`'s). */
interface Made {
  readonly face: number;
  readonly cut: readonly Pt[];
  readonly rows: readonly RoleRow[];
  readonly parts: NetCut;
  readonly ends: readonly { readonly v: number; readonly row: RoleRow }[];
}

/** The cuts on the arena by the standing operations, in one batch. */
function byOperations(p: Plat, net: FaceNet, made: readonly Made[]): void {
  const records: FaceId[] = [...net.faceRef];
  commit<null>(p, 1, (o) => {
    for (const m of made) {
      if (m.parts.kind === 'join') {
        const r = connectHole(o, records[m.face], lattice(m.cut), { rows: m.rows });
        if (!r.ok) return err(r.code, r.detail);
        records[m.face] = r.value;
      } else {
        const r = splitFace(o, records[m.face], lattice(m.cut), { rows: m.rows });
        if (!r.ok) return err(r.code, r.detail);
        [records[m.parts.left], records[m.parts.right]] = r.value;
      }
      for (const { v, row } of m.ends) {
        const at = vertexAtPoint(p, net.x[v], net.y[v]);
        const h = outgoing(p, at).find((g) => p.halfEdges.level[g >> 1] <= 1) as number;
        const r = splitThrough(o, h, pt(net.x[v], net.y[v]), row);
        if (!r.ok) return err(r.code, r.detail);
        expect(r.value).toBe(at);
      }
    }
    return ok(null);
  });
}

/** `content`, its rings each from one start (netSupport.ts `evenPrint`). */
const print = (p: Plat): string => evenPrint(content(p));

/** Proves and loads the record on one arena, makes the cuts on the other, and compares them by the two readings. */
function equal(one: Plat, two: Plat, net: FaceNet, made: readonly Made[]): SubdivisionRecord {
  const before = netFields(net);
  const record = recordOf(net, made.flatMap((m) => m.ends));
  expect(netFields(net), 'the record changed the net').toBe(before);
  expect(JSON.parse(JSON.stringify(record)), 'numbers, strings and arrays only').toEqual(record);
  const proof = proveSubdivision(record);
  expect(proof.ok ? 'proved' : proof.detail).toBe('proved');
  const loaded = commit(one, 1, (o) => loadSubdivision(o, record)).value;
  expect(loaded.faces.filter((f, i) => record.faces[i].keeps).sort((a, b) => a - b)).toEqual([...record.sources].sort((a, b) => a - b));
  byOperations(two, net, made);
  expect(print(one)).toBe(print(two));
  const [a, b] = [snapshot(one), snapshot(two)];
  expect([a.refs, a.digests]).toEqual([b.refs, b.digests]);
  return record;
}

describe('LINE 3: the record of a net\'s cuts, loaded, is the same cuts made one by one', () => {
  it('on PLAT_FUZZ_RUNS / 10 fuzz faces cut 1 to 20 times', () => {
    const met = { records: 0, cuts: 0, joins: 0, splits: 0, twice: 0, shared: 0, uncut: 0, rows: 0, coarse: 0, wanted: 0, most: 0, marked: 0 };
    fc.assert(
      fc.property(arbNetCase, fc.integer({ min: 1, max: 20 }), fc.array(fc.tuple(arbCut, fc.nat()), { minLength: 120, maxLength: 120 }), (c, want, draws) => {
        const b = buildNetCase(c);
        const other = buildNetCase(c);
        if (b === null || other === null) return;
        const net = readNet(b.p, 1, b.faces);
        const made: Made[] = [];
        let ends = 0;
        for (const [d, pick] of draws) {
          if (made.length === want) break;
          const face = pick % net.faces.length;
          const cut = netCutPoints(net, face, d);
          const rows: RoleRow[] = [{ role: made.length % 2 === 0 ? 'district_bound' : 'way', entity: `cut:${made.length}` }];
          if (pick % 5 === 0) rows.push({ role: 'plot_line', entity: 'a:1' });
          const r = cutNet(net, face, lattice(cut), rows);
          if (!r.ok) continue;
          // Now and then one is taken back, the record is of those that stand.
          if (pick % 7 === 0) {
            undoCut(net, r.value);
            continue;
          }
          const vs = r.value.vertices;
          const own = [vs[0], vs[vs.length - 1]].flatMap((v) => {
            ends++;
            return ends % 3 === 0 ? [{ v, row: ends % 2 === 0 ? { role: 'junction' as const, entity: `end:${ends}` } : { role: 'anchor' as const, entity: `end:${ends}`, ordinal: ends } }] : [];
          });
          made.push({ face, cut, rows, parts: r.value, ends: own });
        }
        if (made.length === 0) return;
        met.wanted += made.length === want ? 1 : 0;
        const record = equal(b.p, other.p, net, made);
        met.records++;
        if (marksIn(b.p) > 0) met.marked++;
        met.cuts += made.length;
        met.most = Math.max(met.most, made.length);
        met.rows += record.vertexRows.length;
        met.joins += made.filter((m) => m.parts.kind === 'join').length;
        met.splits += net.splits.length;
        if (record.outline.some((q) => q.pieces.length > 2)) met.twice++;
        if (record.outline.some((q) => q.pieces.length > 1 && Math.min(...q.sides) >= 0)) met.shared++;
        if (record.outline.some((q) => q.pieces.length > 1 && b.faces.includes(q.far))) met.uncut++;
        if (net.splits.some((s) => net.pairLevel[s.pair] === 0)) met.coarse++;
      }),
      // Not shrunk: a smaller failing case of 120 draws takes minutes to find; the seed and the path replay the one met.
      { numRuns: Math.ceil(RUNS / 9), endOnFailure: true },
    );
    console.log(`netRecord: ${JSON.stringify(met)}`);
    expect(met.records).toBeGreaterThanOrEqual(RUNS / 10);
    if (RUNS >= 1000) for (const [k, n] of Object.entries(met)) expect(n, k).toBeGreaterThan(0);
    if (RUNS >= 10_000) expect(met.most).toBeGreaterThan(14);
  }, HARD);
});

// ---- hand faces -----------------------------------------------------------------------------------------------------------------

const row = (k: number): RoleRow[] => [{ role: 'district_bound', entity: `q:${k}` }];
const small = (x: number, y: number): Pt[] => [[x, y], [x + 100, y], [x + 50, y + 100]];

/** The square [1000, 3000] × [500, 1800] cut by the line x = 2400 into two faces, with holes in the left one. */
function halves2(holes: readonly (readonly Pt[])[] = []): Plat {
  const p = framed();
  commit(p, 1, (o) => insertChain(o, lattice([[1000, 500], [3000, 500], [3000, 1800], [1000, 1800]]), [{ role: 'district_bound', entity: 'r:1' }], 'mandatory', { closed: true }));
  commit(p, 1, (o) => insertChain(o, lattice([[2400, 500], [2400, 1800]]), [{ role: 'way', entity: 'way:1' }], 'mandatory'));
  holes.forEach((h, i) => commit(p, 1, (o) => insertChain(o, lattice(h), [{ role: 'district_bound', entity: `h:${i}` }], 'mandatory', { closed: true })));
  return p;
}

/** The square [1000, 3000] × [500, 1800], one face. */
function square2(): Plat {
  const p = framed();
  commit(p, 1, (o) => insertChain(o, lattice([[1000, 500], [3000, 500], [3000, 1800], [1000, 1800]]), [{ role: 'district_bound', entity: 'r:1' }], 'mandatory', { closed: true }));
  return p;
}

/** The cuts made on a net of the faces at the given points, then `equal`: `one` holds the loaded record, `two` the cuts made one by one. */
function record(build: () => Plat, at: readonly Pt[], cuts: readonly { readonly in: Pt; readonly cut: readonly Pt[]; readonly rowAt?: number; readonly rows?: readonly RoleRow[] }[]): { record: SubdivisionRecord; net: FaceNet; made: Made[]; one: Plat; two: Plat } {
  const [one, two] = [build(), build()];
  const net = readNet(one, 1, at.map(([x, y]) => faceAt(one, 1, x, y)));
  const holds = (f: number, [x, y]: Pt): boolean => {
    let odd = false;
    net.side.forEach((s, h) => {
      const [a, b] = [net.origin[h], net.origin[h ^ 1]];
      if (s === f && net.y[a] > y !== net.y[b] > y && x < net.x[a] + ((y - net.y[a]) * (net.x[b] - net.x[a])) / (net.y[b] - net.y[a])) odd = !odd;
    });
    return odd;
  };
  const made = cuts.map((c, k): Made => {
    const face = net.faces.findIndex((_, f) => holds(f, c.in));
    const rows = c.rows ?? row(k);
    const r = cutNet(net, face, lattice(c.cut), rows);
    if (!r.ok) throw new Error(`cut ${k}: ${r.code} ${r.detail}`);
    return { face, cut: c.cut, rows, parts: r.value, ends: c.rowAt === undefined ? [] : [{ v: r.value.vertices[c.rowAt], row: { role: 'junction', entity: `j:${k}` } }] };
  });
  return { record: equal(one, two, net, made), net, made, one, two };
}

describe('a line\'s own point on a split vertex that another entity meets: the loaded plan carries the insertion\'s `shape` rows (§2.2 rule 3)', () => {
  const shapes = (p: Plat, x: number, y: number): string[] => rowsOn(p, 'vertex', vertexAtPoint(p, x, y)).map((r) => rowKey(p, r)).filter((w) => w.role === 'shape').map((w) => w.entity).sort();
  const removed = (p: Plat): string => {
    commit(p, 1, (o) => removeEdges(o, { role: 'way', entity: 'way:1' }));
    return content(p);
  };

  it('three cuts of the same two entities from one point of the frame: the second marks the point for both, the third leaves the marks', () => {
    const build = (): Plat => {
      const p = framed();
      commit(p, 1, (o) => insertChain(o, lattice([[0, 3900], [4000, 3900]]), [{ role: 'way', entity: 'way:1' }], 'mandatory'));
      return p;
    };
    const rows: RoleRow[] = [{ role: 'plot_line', entity: 'a:1' }, { role: 'invisible', entity: 'b:1' }];
    const to: Pt[] = [[0, 1000], [1000, 3900], [3000, 3900]];
    for (const [n, marks] of [[1, []], [2, ['a:1', 'b:1']], [3, ['a:1', 'b:1']]] as const) {
      const { record: r, one, two } = record(build, [[2000, 1000]], to.slice(0, n).map((end) => ({ in: [3900, 100], cut: [[2000, 0], end], rows })));
      expect(r.rowSets).toHaveLength(n);
      expect(r.vertexRows).toEqual([]);
      expect([shapes(one, 2000, 0), shapes(two, 2000, 0)]).toEqual([marks, marks]);
      expect(removed(one)).toBe(removed(two));
      expect(shapes(one, 2000, 0)).toEqual(marks);
    }
  });

  it('a line ends on an earlier line of its own entity, a second ends there after it: no mark, loaded and doors alike (the order read forwards)', () => {
    const lot: RoleRow[] = [{ role: 'plot_line', entity: 'a:1' }];
    const A = { in: [1000, 1000] as Pt, cut: [[1500, 0], [1500, 2000]] as Pt[], rows: [{ role: 'plot_line', entity: 'a:1' }, { role: 'district_bound', entity: 'q:0' }] as RoleRow[] };
    const B = { in: [100, 100] as Pt, cut: [[1500, 1000], [0, 1000]] as Pt[], rows: [{ role: 'plot_line', entity: 'a:1' }, { role: 'invisible', entity: 'y:1' }] as RoleRow[] };
    const C = { in: [3900, 100] as Pt, cut: [[1500, 1000], [4000, 1000]] as Pt[], rows: lot };
    const { one, two } = record(halves, [[2000, 1000]], [A, B, C]);
    expect([shapes(one, 1500, 1000), shapes(two, 1500, 1000)]).toEqual([[], []]);
  });

  it('no mark at a corner that splits no edge, nor where a line ends on an earlier one of its own entities', () => {
    const rows: RoleRow[] = [{ role: 'plot_line', entity: 'a:1' }, { role: 'invisible', entity: 'b:1' }];
    const { one, two } = record(halves, [[2000, 1000]], [
      { in: [2000, 1000], cut: [[4000, 0], [3000, 2000]], rows },
      { in: [2000, 1000], cut: [[4000, 0], [2000, 2000]], rows },
      { in: [500, 1500], cut: [[1000, 0], [1000, 2000]], rows },
      { in: [500, 1500], cut: [[0, 1000], [1000, 1000]], rows },
    ]);
    expect([marksIn(one), marksIn(two)]).toEqual([0, 0]);
  });

  it('a lot\'s side drawn from both sides of a way, a cut in each face: the way removed, the lot keeps its own point', () => {
    // The two cuts bend by less than the hot pixel at the way, so without the row the removal would dissolve their point (Q298, Q236).
    const rows: RoleRow[] = [{ role: 'plot_line', entity: 'a:1' }];
    const { one, two } = record(halves, [[2000, 1000], [2000, 3000]], [{ in: [2000, 1000], cut: [[2000, 2000], [2000, 0]], rows }, { in: [2000, 3000], cut: [[2000, 2000], [2001, 4000]], rows }]);
    expect([shapes(one, 2000, 2000), shapes(two, 2000, 2000)]).toEqual([['a:1'], ['a:1']]);
    expect(removed(one)).toBe(removed(two));
    expect(outgoing(one, vertexAtPoint(one, 2000, 2000))).toHaveLength(2);
  });
});

describe('recordOf: what stands in the record', () => {
  it('a standing edge split twice, the later split nearer its start: its pieces in order along it', () => {
    const r = record(() => halves2(), [[1200, 600]], [
      { in: [1200, 600], cut: [[2000, 500], [2000, 1800]], rowAt: 0 },
      { in: [1200, 600], cut: [[1500, 500], [1500, 1800]] },
      { in: [2200, 600], cut: [[2200, 500], [2200, 1800]] },
    ]).record;
    const lower = r.outline.find((q) => q.pieces.length === 4 && r.y[r.origin[2 * q.pieces[0]]] === 500) as SubdivisionRecord['outline'][number];
    expect([...lower.pieces.map((e) => r.origin[2 * e]), r.origin[2 * lower.pieces[3] + 1]].map((v) => r.x[v])).toEqual([1000, 1500, 2000, 2200, 2400]);
    expect(r.rowSets).toEqual([0, 1, 2].map((k) => [{ role: 'district_bound', entity: `q:${k}`, ordinal: 0 }]));
    expect(r.vertexRows.map((w) => [r.x[w.vertex], r.y[w.vertex], w.row.entity])).toEqual([[2000, 500, 'j:0']]);
  });

  it('a hole joined to the outline and the face then cut across the slit: each ring with its own face', () => {
    const { record: r, net } = record(() => halves2([small(1300, 900), small(1900, 900)]), [[1100, 600]], [
      { in: [1100, 600], cut: [[1000, 1000], [1300, 900]] },
      { in: [1100, 600], cut: [[1700, 500], [1700, 1800]] },
    ]);
    expect(r.faces.map((f) => [f.keeps, f.holes.length]).sort()).toEqual([[false, 1], [true, 0]]);
    expect(net.cuts.map((c) => c.kind)).toEqual(['join', 'split']);
  });

  it('two faces read, one cut: the other is no source, and is the face beyond the edge they share', () => {
    const { record: r, net } = record(() => halves2(), [[1200, 600], [2600, 600]], [{ in: [1200, 600], cut: [[1000, 1000], [2400, 1000]] }]);
    expect(r.sources).toEqual([net.faceRef[0]]);
    const shared = r.outline.find((q) => q.pieces.length === 2 && r.x[r.origin[2 * q.pieces[0]]] === 2400);
    expect(shared?.far).toBe(net.faceRef[1]);
  });

  it('two faces read and cut: the edge they share has a source on both sides', () => {
    const r = record(() => halves2(), [[1200, 600], [2600, 600]], [
      { in: [1200, 600], cut: [[1000, 1000], [2400, 1000]] },
      { in: [2600, 600], cut: [[2400, 1400], [3000, 1400]], rowAt: 0 },
    ]).record;
    expect(r.sources).toHaveLength(2);
    expect(r.outline.filter((q) => q.pieces.length === 3).map((q) => [...q.sides].sort())).toEqual([[0, 1]]);
  });

  it('a cut ending on an earlier one: its vertex takes the split flag, the earlier line keeps its row set on both sides', () => {
    const r = record(() => halves2(), [[1200, 600]], [
      { in: [1200, 600], cut: [[1000, 1000], [2400, 1000]] },
      { in: [1200, 600], cut: [[1700, 500], [1700, 1000]] },
    ]).record;
    const v = Array.from(r.x).findIndex((x, i) => x === 1700 && r.y[i] === 1000);
    expect(r.split[v - r.standing.length]).toBe(1);
    expect(Array.from(r.rows).filter((s, e) => s === 0 && [r.origin[2 * e], r.origin[2 * e + 1]].includes(v))).toHaveLength(2);
  });

  it('two ends placed 25 cm apart, each on its edge: the proof lets them stand', () => {
    const ring: Pt[] = [[2045, 829], [2040, 890], [1947, 947]];
    const build = (): Plat => {
      const p = framed();
      commit(p, 1, (o) => insertChain(o, lattice(ring), [{ role: 'district_bound', entity: 'r:1' }], 'mandatory', { closed: true }));
      return p;
    };
    const r = record(build, [[2020, 885]], [{ in: [2020, 885], cut: [[2008, 910], [1962, 891]] }]).record;
    const e = Array.from(r.rows).indexOf(0);
    const [a, b] = [r.origin[2 * e], r.origin[2 * e + 1]];
    expect(Math.hypot(r.x[a] - r.x[b], r.y[a] - r.y[b])).toBeLessThanOrEqual(26);
  });

  it('a landing 25 to 26 cm from the bend of an earlier cut: the proof lets the edge stand, whichever end is the landing (Q284)', () => {
    const r = record(square2, [[2000, 1000]], [
      { in: [2000, 1000], cut: [[1000, 1500], [1527, 1066], [3000, 1700]] },
      { in: [2000, 900], cut: [[1000, 1000], [3000, 1150]] },
      { in: [1100, 1200], cut: [[1527, 1035], [1527, 1066]] },
    ]).record;
    const lengths = Array.from(r.rows).flatMap((set, e) => (set < 0 ? [] : [Math.hypot(r.x[r.origin[2 * e]] - r.x[r.origin[2 * e + 1]], r.y[r.origin[2 * e]] - r.y[r.origin[2 * e + 1]])]));
    const least = Math.min(...lengths);
    expect(least >= 25 && least <= 26, `${least} cm`).toBe(true);
  });

  it('a part of a split edge beside a vertex that only an edge outside the faces cut joins to it: cut, proved and loaded in either order (Q284)', () => {
    // The top edge of the square ends at z = (2000, 1000). A line leaves z upward; the triangle beyond it has its corner v
    // on that line, 31 cm from z and 24 cm from the edge. The kernel lets v stand there, for z – v joins them.
    const build = (): Plat => {
      const p = framed();
      commit(p, 1, (o) => insertChain(o, lattice([[1000, 500], [2000, 500], [2000, 1000], [1000, 1000]]), [{ role: 'district_bound', entity: 'r:1' }], 'mandatory', { closed: true }));
      commit(p, 1, (o) => insertChain(o, lattice([[2000, 1000], [1500, 1600]]), [{ role: 'way', entity: 'way:1' }], 'mandatory'));
      commit(p, 1, (o) => insertChain(o, lattice([[1980, 1024], [1500, 1300], [1500, 1600]]), [{ role: 'way', entity: 'way:2' }], 'mandatory'));
      return p;
    };
    const square: Pt = [1200, 700];
    const triangle: Pt = [1550, 1400];
    const between: Pt = [1200, 1200];
    const below: { readonly in: Pt; readonly cut: readonly Pt[] } = { in: square, cut: [[1500, 500], [1500, 1000]] };
    const above: { readonly in: Pt; readonly cut: readonly Pt[] } = { in: triangle, cut: [[1500, 1450], [1740, 1312]] };
    // Either alone is made, and so are both where the face z – v belongs to is cut before them.
    expect(record(build, [square, triangle], [below]).net.splits).toHaveLength(2);
    expect(record(build, [square, triangle], [above]).net.splits).toHaveLength(2);
    expect(record(build, [square, triangle, between], [{ in: between, cut: [[1200, 1000], [1500, 1300]] }, below, above]).record.sources).toHaveLength(3);
    for (const [one, two] of [[below, above], [above, below]] as const) {
      expect(record(build, [square, triangle], [one, two]).record.sources).toHaveLength(2);
    }
  });

  it('a net with no cut has no record, and a row names a vertex of a face that was cut', () => {
    const p = halves2();
    const net = readNet(p, 1, [faceAt(p, 1, 1200, 600)]);
    expect(() => recordOf(net, [])).toThrow(/the net has none/);
    const c = cutNet(net, 0, lattice([[1500, 500], [1500, 1800]]), row(0));
    expect(c.ok).toBe(true);
    const off = net.x.findIndex((x, v) => x === 3000 && net.y[v] === 500);
    expect(off).toBeGreaterThanOrEqual(0);
    expect(() => recordOf(net, [{ v: off, row: { role: 'junction', entity: 'j:1' } }])).toThrow(/stands on no edge of a face that was cut/);
  });
});
