// The pins of LINE 2 (M0-c-05 S8; Q247): the trim reads a street from the vertex of its `from` junction. Every street is laid as
// the stage lays it: its `from` row on its first point, its `end` row on its last, every point pinned (proposals.ts
// `insertDefault`). The version under test is named by TRIM (default: the file in place).
import { describe, expect, it } from 'vitest';
import type { Kernel, LatticePoint } from '@plat/kernel';
import type { Id, Junction, Way } from '@plat/model';
import { generated } from '../../../src/enceinte/water.js';
import { wayLines, type GrowthState } from '../../../src/growth/index.js';
import type { GrownStreet, S5cRecord } from '../../../src/growth/proposals.js';
import { GROUND, lay, P, squareArena, tables } from './support.js';

const { pruneAndTrim } = (await import(`../../../src/growth/${process.env.TRIM ?? 'prune'}.ts`)) as typeof import('../../../src/growth/prune.js');

type Pt = readonly [number, number];
const jn = (id: Id, arms: Id[], kind: Junction['kind']): Junction => ({ id, vertex: { role: 'junction', entity: id, ordinal: 0 }, arms, kind, lifecycle: generated(0) });
const wayOf = (id: Id, cls: Way['class'], from: Id, to: Id, provisional = false): Way => ({ id, class: cls, spine: { role: 'way', entity: id }, width: 600 as Way['width'], from: { kind: 'junction', id: from }, to: { kind: 'junction', id: to }, growthStage: 3, epoch: 0, provisional, lifecycle: generated(0) });

/** The ribbon's stage 3 by hand: the main road `way:10` through `road`, the provisional street `way:3` through `pts`, the boundary a rectangle from y = `s` to y = `n`. `rowOn` names the way whose first point carries the street's `from` row. */
function street(road: readonly Pt[], pts: readonly Pt[], s: number, n: number, cls: 'secondary' | 'lane' = 'secondary', rowOn: 'way:3' | 'way:10' = 'way:3'): { state: GrowthState; rec: S5cRecord; st: GrownStreet; k: Kernel } {
  const { k } = squareArena();
  const at = (q: Pt): LatticePoint => P(q[0], q[1]);
  if (rowOn === 'way:10') layRows(k, road.map(at), 'way:10', [[0, 'junction:0']]);
  else lay(k, road.map(at), 'way', 'way:10');
  layRows(k, pts.map(at), 'way:3', [...(rowOn === 'way:3' ? ([[0, 'junction:0']] as [number, Id][]) : []), [pts.length - 1, 'junction:1']]);
  const rows = [jn('junction:0', ['way:10', 'way:3'], 'T'), jn('junction:1', ['way:3'], 'end')];
  const way = wayOf('way:3', cls, 'junction:0', 'junction:1', true);
  const st: GrownStreet = { way, lineage: [0, 0], index: 0, proposal: 0, parent: 'way:10', points: pts.map(at), ends: 'boundary', meets: null, provisional: true };
  const rec = { k: 3, regime: 'ribbon', walled: false, lanesInfillOnly: false, streets: [st], junctions: rows.slice(), refused: {} } as unknown as S5cRecord;
  const outline = [P(-20_000, s), P(20_000, s), P(20_000, n), P(-20_000, n)];
  const state = { kernel: k, key: GROUND, slice: { site: { tables, rung: 'CITY' } }, stages: [{ k: 1, regime: 'dense_core', walled: true, boundary: null }, { k: 2, regime: 'walled_rings', walled: true, boundary: null }, { k: 3, regime: 'ribbon', walled: false, boundary: { set: { outline } } }], ways: [wayOf('way:10', 'primary', 'junction:8', 'junction:9'), way], junctions: rows.slice() } as unknown as GrowthState;
  return { state, rec, st, k };
}
function layRows(k: Kernel, pts: readonly LatticePoint[], entity: Id, rows: readonly (readonly [number, Id])[]): void {
  const r = k.tx({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: 4 as never }, stage: 4 as never, rederivesFrom: 4 as never, workLimit: 10_000_000 }, (o) =>
    k.geom.insertChain(o, pts, [{ role: 'way' as never, entity }], 'optional', { pinned: pts.map((_, i) => i), knots: rows.map(([index, id]) => ({ index, role: 'junction', ordinal: 0, entity: id })) as never }),
  );
  if (!r.ok) throw new Error(`layRows: ${r.code} ${r.detail}`);
}
const xy = (q: { readonly x: number; readonly y: number }): Pt => [q.x, q.y];
/** The arena's chain of a way: its runs' points, as the arena orders them. */
const chain = (k: Kernel, id: Id): Pt[][] => wayLines(k, [id], GROUND)[0].runs.map((r) => r.points.map(xy));
const rowAt = (k: Kernel, id: Id): Pt | null => {
  const r = k.resolve({ role: 'junction', entity: id, ordinal: 0 }, GROUND);
  return r.view === 'vertices' && r.vertices.length === 1 ? [k.plat(GROUND).vertices.x[r.vertices[0]], k.plat(GROUND).vertices.y[r.vertices[0]]] : null;
};
/** `lower` first: the arena starts a run at its lower end (y, then x). */
const asArena = (c: readonly Pt[]): Pt[] => (c[0][1] < c[c.length - 1][1] ? c.slice() : c.slice().reverse());
const flip = (c: readonly Pt[]): Pt[] => c.map(([x, y]) => [x, y === 0 ? 0 : -y]);

const LEVEL: Pt[] = [[-50_000, 0], [0, 0], [50_000, 0]];
const SLANT: Pt[] = [[-50_000, -7_001], [50_003, 9_002]];
const NEAR: Pt[] = [[13, 14], [200, 2_600], [-100, 5_200], [0, 7_800]];
const ON: Pt[] = [[0, 0], [200, 2_600], [-100, 5_200], [0, 7_800]];
const KEPT: Pt[] = [[0, 0], [200, 2_600], [-100, 5_200], [-69, 6_000]];

describe('the trim reads a street from the vertex its `from` junction stands on', () => {
  it.each([
    // the arena's run starts at the street's origin: today's text reads it from the far end
    ['north, the first point 19 cm from a bend of the main road, which takes it', LEVEL, NEAR, -20_000, 6_000, KEPT],
    ['north, a slanting main road with no bend near: the T stands on the lattice point beside, 1 cm off', SLANT, [[1, 1_001], [200, 3_600], [-100, 6_200], [0, 8_800]], -20_000, 7_000, [[1, 1_000], [200, 3_600], [-100, 6_200], [-69, 7_000]]],
    // the run starts at the far end: read right today, by luck; the one state on which a half reversal shows
    ['south, the same as the first', LEVEL, flip(NEAR), -6_000, 20_000, flip(KEPT)],
    // the point stays where it was asked for
    ['north, the first point on the bend itself', LEVEL, ON, -20_000, 6_000, KEPT],
    ['south, the first point on the bend itself', LEVEL, flip(ON), -6_000, 20_000, flip(KEPT)],
  ] as [string, Pt[], Pt[], number, number, Pt[]][])('%s: cut at the boundary, the part on the main road kept', (_w, road, pts, s, n, kept) => {
    const c = street(road, pts, s, n);
    expect(rowAt(c.k, 'junction:0')).toEqual(kept[0]);
    expect(chain(c.k, 'way:3')).toEqual([asArena([kept[0], ...pts.slice(1)])]);
    const pr = pruneAndTrim({ state: c.state, k: 3, record: c.rec });
    if (!pr.ok) throw new Error(pr.code);
    expect.soft(pr.value.refused).toEqual({});
    expect.soft(pr.value.pruned).toEqual([]);
    expect.soft(pr.value.trimmed.map((t) => [t.way, xy(t.cutAt)])).toEqual([['way:3', kept[3]]]);
    expect.soft(pr.value.trimmed[0]?.removedCm).toBeCloseTo(1_801.322, 2);
    // the record is the arena's whole chain, read from the T to the cut
    expect.soft(c.st.points.map(xy)).toEqual(kept);
    expect.soft(chain(c.k, 'way:3')).toEqual([asArena(kept)]);
    expect.soft(c.rec.junctions.map((j) => [j.id, j.kind, rowAt(c.k, j.id)])).toEqual([['junction:0', 'T', kept[0]], ['junction:2', 'end', kept[3]]]);
    expect.soft([c.st.provisional, c.st.way.provisional, c.st.way.to]).toEqual([false, false, { kind: 'junction', id: 'junction:2' }]);
  });

  it.each([
    ['9 m inside, 50 m outside (the four towns): the inner part is shorter than a block', 'secondary', [[13, 14], [200, 2_600], [0, 5_900]], 900, [69, 900], 5_011.095, 902.641],
    ['the exit 20 cm beyond its own T, on which the cut lands: nothing of it is inside', 'secondary', NEAR, 20, [0, 0], 7_826.854, 0],
    ['the same, its first point on the bend itself', 'secondary', ON, 20, [0, 0], 7_826.854, 0],
    ['the same, a lane', 'lane', ON, 20, [0, 0], 7_826.854, 0],
    ['the same, a lane whose first point the bend took', 'lane', NEAR, 20, [0, 0], 7_826.854, 0],
  ] as [string, 'secondary' | 'lane', Pt[], number, Pt, number, number][])('goes whole, with its T and its end row: %s', (_w, cls, pts, n, cut, removed, left) => {
    const c = street(LEVEL, pts, -20_000, n, cls);
    const pr = pruneAndTrim({ state: c.state, k: 3, record: c.rec });
    if (!pr.ok) throw new Error(pr.code);
    expect.soft(pr.value.refused).toEqual({});
    expect.soft(pr.value.trimmed.map((t) => [t.way, xy(t.cutAt), Math.round(t.removedCm * 1_000) / 1_000])).toEqual([['way:3', cut, removed]]);
    expect.soft(pr.value.pruned.map((q) => [q.way, Math.round(q.lengthCm * 1_000) / 1_000])).toEqual([['way:3', left]]);
    expect.soft(chain(c.k, 'way:3')).toEqual([]);
    expect.soft([c.rec.streets, c.rec.junctions, c.state.ways.map((w) => w.id), c.state.junctions]).toEqual([[], [], ['way:10'], []]);
    expect.soft(chain(c.k, 'way:10')).toEqual([LEVEL]);
  });

  it('a street that comes back beside its own T: the end nearer to the recorded point is the wrong one', () => {
    // the first point goes 31 cm, by its foot on the road to the bend; the far end stands 26 cm from where it was asked for
    const c = street(LEVEL, [[24, 20], [-2_000, 1_500], [-1_500, 4_000], [-200, 3_000], [40, 40]], -20_000, 20_000);
    // a cut into the land from the north, between x = 30 and x = 60 down to y = 30: the T inside, the far end outside
    const b = c.state.stages[2] as unknown as { boundary: { set: { outline: LatticePoint[] } } };
    b.boundary.set.outline = [P(-20_000, -20_000), P(20_000, -20_000), P(20_000, 20_000), P(60, 20_000), P(60, 30), P(30, 30), P(30, 20_000), P(-20_000, 20_000)];
    const pr = pruneAndTrim({ state: c.state, k: 3, record: c.rec });
    if (!pr.ok) throw new Error(pr.code);
    expect.soft([pr.value.refused, pr.value.trimmed.map((t) => [t.way, xy(t.cutAt)]), pr.value.pruned]).toEqual([{}, [['way:3', [30, 163]]], []]);
    expect.soft(c.st.points.map(xy)).toEqual([[0, 0], [-2_000, 1_500], [-1_500, 4_000], [-200, 3_000], [30, 163]]);
  });

  it('its `from` row on neither end: counted `E_RUNS`, nothing written, still provisional', () => {
    const c = street(LEVEL, NEAR, -20_000, 6_000, 'secondary', 'way:10');
    const before = JSON.stringify([chain(c.k, 'way:3'), chain(c.k, 'way:10'), c.st.points, c.rec.junctions]);
    const pr = pruneAndTrim({ state: c.state, k: 3, record: c.rec });
    if (!pr.ok) throw new Error(pr.code);
    expect.soft([pr.value.refused, pr.value.trimmed, pr.value.pruned]).toEqual([{ E_RUNS: 1 }, [], []]);
    expect.soft(JSON.stringify([chain(c.k, 'way:3'), chain(c.k, 'way:10'), c.st.points, c.rec.junctions])).toBe(before);
    expect.soft([c.st.provisional, c.st.way.provisional]).toEqual([true, true]);
  });
});
