// scratch: the pins of the smallest rule; the version under test is named by TRIM (default: today's trim)
import { describe, expect, it } from 'vitest';
import type { Id, Junction, Way } from '@plat/model';
import { generated } from '../../../src/enceinte/water.js';
import { wayLines, type GrowthState } from '../../../src/growth/index.js';
import { growStreets, joinState, type GrowthSeed, type S5cRecord } from '../../../src/growth/proposals.js';
import type { Feature } from '../../../src/growth/legality.js';
import type { Kernel, LatticePoint } from '@plat/kernel';
import { GROUND, handCase, lay, P, scripted, segs, squareArena, tables } from './support.js';

const { pruneAndTrim } = (await import(`../../../src/growth/${process.env.TRIM ?? 'prune'}.ts`)) as typeof import('../../../src/growth/prune.js');

const wayOf = (id: Id, cls: Way['class']): Way => ({ id, class: cls, spine: { role: 'way', entity: id }, width: 600 as Way['width'], from: { kind: 'junction', id: 'junction:98' }, to: { kind: 'junction', id: 'junction:99' }, growthStage: 1, epoch: 0, provisional: false, lifecycle: generated(0) });
/** A street as the stage lays it: its `from` junction's row on its first point (proposals.ts `insertDefault`). */
function layStreet(k: Kernel, pts: readonly LatticePoint[], entity: string, from: string): void {
  const r = k.tx({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: 4 as never }, stage: 4 as never, rederivesFrom: 4 as never, workLimit: 10_000_000 }, (o) =>
    k.geom.insertChain(o, pts, [{ role: 'way' as never, entity }], 'mandatory', { knots: [{ index: 0, role: 'junction', ordinal: 0, entity: from }] as never }),
  );
  if (!r.ok) throw new Error(`layStreet: ${r.code} ${r.detail}`);
}
interface Case { state: GrowthState; rec: S5cRecord; k: Kernel }
/** S5c's own streets of a ribbon stage whose boundary runs along y = `edge` and y = -`edge` (300 m to each side): the seeds' streets, steps of 25 + 15 u m, every one straight. */
function grownOn(edge: number, seeds: readonly GrowthSeed[], u: number, arterials: readonly (readonly [number, number, number, number])[] = []): Case {
  const outline = [P(-30_000, -edge), P(30_000, -edge), P(30_000, edge), P(-30_000, edge)];
  const { k, area } = handCase('ribbon', { reachCm: 40_000 });
  const features: Feature[] = [...area.features.filter((f) => f.kind === 'way'), ...segs(outline, true).map(([a, b]): Feature => ({ a, b, kind: 'boundary' }))];
  arterials.forEach(([ax, ay, bx, by], i) => {
    lay(k, [P(ax, ay), P(bx, by)], 'way', `way:${String(9 - i)}`);
    features.push({ a: P(ax, ay), b: P(bx, by), kind: 'way', way: `way:${String(9 - i)}`, cls: 'primary' });
  });
  const still = scripted([0], [u]);
  const r = growStreets(k, { ...area, k: 3, features, seeds: [...seeds], firstWay: 20 }, { heading: still, retry: still, curvature: still, branch: scripted([0], [0.99]) });
  if (!r.ok) throw new Error(r.code);
  const state = {
    kernel: k, key: GROUND, slice: { site: { tables, rung: 'CITY' } },
    stages: [{ k: 1, regime: 'dense_core', walled: true, boundary: null }, { k: 2, regime: 'walled_rings', walled: true, boundary: null }, { k: 3, regime: 'ribbon', walled: false, boundary: { set: { outline } } }],
    ways: [wayOf('way:0', 'primary'), ...arterials.map((_, i) => wayOf(`way:${String(9 - i)}`, 'primary'))], junctions: [] as Junction[],
  } as unknown as GrowthState;
  joinState(state, r.value);
  return { state, rec: r.value, k };
}
const north = (x: number, lean = 0): GrowthSeed => ({ at: P(x, 0), way: 'way:0', along: { x: Math.cos(lean), y: -Math.sin(lean) }, side: 1 });
const south = (x: number): GrowthSeed => ({ at: P(x, 0), way: 'way:0', along: { x: 1, y: 0 }, side: -1 });
const said = (rec: S5cRecord): unknown => rec.streets.map((s) => [s.way.id, s.provisional, s.points.map((q) => `${String(q.x)},${String(q.y)}`).join(' ')]);
const run = (c: Case, id: Id): string => wayLines(c.k, [id], GROUND)[0].runs.map((r) => r.points.map((q) => `${String(q.x)},${String(q.y)}`).join(' ')).join(' | ');
const trim = (c: Case): unknown[] => {
  const pr = pruneAndTrim({ state: c.state, k: 3, record: c.rec });
  if (!pr.ok) throw new Error(pr.code);
  return [pr.value.refused, pr.value.trimmed.map((t) => [t.way, t.cutAt.x, t.cutAt.y]), pr.value.pruned.map((q) => q.way)];
};
describe('a chain that stands on the removed part, just beyond the boundary', () => {
  it.each([
    ['45 deg, 30 cm', 1, 5_000, 30, 10_000, 10_000, 6_500, 5_030],
    ['45 deg, 30 cm, the street running south (its run read in reverse)', -1, 5_000, 30, 10_000, 10_000, 6_500, 5_030],
    ['45 deg, 35 cm', 1, 5_000, 35, 10_000, 10_000, 6_500, 5_035],
    ['42 deg, 27 cm', 1, 5_000, 27, 9_004, 10_000, 6_500, 5_027],
    ['45 deg, 30 cm, on the end vertex itself: nothing to trim', 1, 6_470, 30, 10_000, 10_000, 6_500, 6_500],
    ['45 deg, 6 m: the cut stays at the exit', 1, 5_000, 600, 10_000, 10_000, 6_500, 5_000],
    ['90 deg, 60 cm, the street ending on it: the cut stays at the exit', 1, 5_000, 60, 10_000, 0, 5_060, 5_000],
  ] as const)('an arterial across the provisional end, %s', (_w, way, edge, gap, dx, dy, end, cutY) => {
    const c = grownOn(edge, way === 1 ? [north(0), south(1_000)] : [south(0), north(1_000)], 0.5, [[-dx, way * (edge + gap - dy), dx, way * (edge + gap + dy)]]);
    const line = (x: number, sign: number, ys: readonly number[]): string => ys.map((y) => `${String(x)},${String(sign * y)}`).join(' ').replaceAll('-0', '0');
    // the state is growth's own: the arterial stands on the provisional end, and no junction names it
    expect(said(c.rec)).toEqual([['way:20', true, line(0, way, [0, 3_250, end])], ['way:21', true, line(1_000, -way, [0, 3_250, 6_500])]]);
    expect(c.rec.junctions.some((j) => j.arms.includes('way:9'))).toBe(false);
    expect(run(c, 'way:20')).toContain(`0,${String(way * (edge + gap))}`);
    expect.soft(trim(c)).toEqual([{}, [...(cutY === end ? [] : [['way:20', 0, way * cutY]]), ['way:21', 1_000, -way * edge]], []]);
    expect.soft(said(c.rec)).toEqual([['way:20', false, line(0, way, [0, 3_250, cutY])], ['way:21', false, line(1_000, -way, [0, 3_250, edge])]]);
  });
  it.each([
    ['a way that ends on its end vertex, 30 cm beyond the boundary: nothing to trim', [[0, 0], [0, 5_030]], [[1_500, 2_432], [0, 5_030]], null],
    ['an arterial across the part that stays, 40 cm inside: the cut stays at the exit', [[0, 0], [0, 6_500]], [[-10_000, 4_960], [10_000, 4_960]], 5_000],
    ['a lane that ends on the street 10 cm inside the boundary: the cut lands on its vertex', [[0, 0], [0, 3_250]], [[3_500, 2_000], [0, 2_000]], 2_000, 2_010],
    ['a way that ends on the street within reach of its own T, the exit 10 cm beyond the T', [[0, 0], [0, 3_250]], [[1_000, 1_000], [0, 40]], 40, 10],
  ] as const)('by hand: %s', (_w, street, other, cutY, edge = 5_000) => {
    const { k } = squareArena();
    lay(k, [P(-20_000, 0), P(20_000, 0)], 'way', 'way:0');
    layStreet(k, street.map(([x, y]) => P(x, y)), 'way:20', 'junction:0');
    lay(k, other.map(([x, y]) => P(x, y)), 'way', 'way:9');
    const way: Way = { ...wayOf('way:20', 'secondary'), from: { kind: 'junction', id: 'junction:0' }, to: { kind: 'junction', id: 'junction:1' }, growthStage: 3, provisional: true };
    const rows: Junction[] = (['T', 'end'] as const).map((kind, i) => ({ id: `junction:${String(i)}`, vertex: { role: 'junction', entity: `junction:${String(i)}`, ordinal: 0 }, arms: kind === 'T' ? ['way:0', 'way:20'] : ['way:20'], kind, lifecycle: generated(0) }));
    const rec = { k: 3, regime: 'ribbon', walled: false, streets: [{ way, lineage: [0], index: 0, proposal: 0, parent: 'way:0', points: street.map(([x, y]) => P(x, y)), ends: 'boundary', meets: null, provisional: true }], junctions: rows.slice(), refused: {} } as unknown as S5cRecord;
    const outline = [P(-30_000, -5_000), P(30_000, -5_000), P(30_000, edge), P(-30_000, edge)];
    const state = { kernel: k, key: GROUND, slice: { site: { tables, rung: 'CITY' } }, stages: [{ k: 1, regime: 'dense_core', walled: true, boundary: null }, { k: 2, regime: 'walled_rings', walled: true, boundary: null }, { k: 3, regime: 'ribbon', walled: false, boundary: { set: { outline } } }], ways: [wayOf('way:0', 'primary'), wayOf('way:9', 'primary'), way], junctions: rows.slice() } as unknown as GrowthState;
    const short = cutY !== null && cutY < 3_000;
    expect.soft(trim({ state, rec, k })).toEqual([{}, cutY === null ? [] : [['way:20', 0, cutY]], short ? ['way:20'] : []]);
    expect.soft(rec.streets.map((s) => s.provisional)).toEqual(short ? [] : [false]);
  });
  it('by hand: the same lane with its junction on the street: the cut lands on that vertex, the street stays, the junction stands on both ways', () => {
    const { k } = squareArena();
    lay(k, [P(-20_000, 0), P(20_000, 0)], 'way', 'way:0');
    layStreet(k, [P(0, 0), P(0, 3_250)], 'way:20', 'junction:0');
    layStreet(k, [P(0, 2_000), P(3_500, 2_000)], 'way:9', 'junction:2');
    const way: Way = { ...wayOf('way:20', 'secondary'), from: { kind: 'junction', id: 'junction:0' }, to: { kind: 'junction', id: 'junction:1' }, growthStage: 3, provisional: true };
    const row = (id: Id, arms: Id[], kind: Junction['kind']): Junction => ({ id, vertex: { role: 'junction', entity: id, ordinal: 0 }, arms, kind, lifecycle: generated(0) });
    const rows = [row('junction:0', ['way:0', 'way:20'], 'T'), row('junction:1', ['way:20'], 'end'), row('junction:2', ['way:20', 'way:9'], 'T')];
    const rec = { k: 3, regime: 'ribbon', walled: false, streets: [{ way, lineage: [0], index: 0, proposal: 0, parent: 'way:0', points: [P(0, 0), P(0, 3_250)], ends: 'boundary', meets: null, provisional: true }], junctions: rows.slice(), refused: {} } as unknown as S5cRecord;
    const outline = [P(-30_000, -5_000), P(30_000, -5_000), P(30_000, 2_010), P(-30_000, 2_010)];
    const state = { kernel: k, key: GROUND, slice: { site: { tables, rung: 'CITY' } }, stages: [{ k: 1, regime: 'dense_core', walled: true, boundary: null }, { k: 2, regime: 'walled_rings', walled: true, boundary: null }, { k: 3, regime: 'ribbon', walled: false, boundary: { set: { outline } } }], ways: [wayOf('way:0', 'primary'), wayOf('way:9', 'lane'), way], junctions: rows.slice() } as unknown as GrowthState;
    expect.soft(trim({ state, rec, k })).toEqual([{}, [['way:20', 0, 2_000]], []]);
    expect.soft(said(rec)).toEqual([['way:20', false, '0,0 0,2000']]);
    expect.soft([run({ state, rec, k }, 'way:20'), run({ state, rec, k }, 'way:9')].map((q) => q.includes('0,2000'))).toEqual([true, true]);
    expect.soft(rec.junctions.map((j) => [j.id, j.kind, j.arms.join(' ')])).toEqual([['junction:0', 'T', 'way:0 way:20'], ['junction:2', 'T', 'way:20 way:9'], ['junction:3', 'end', 'way:20']]);
    const at = k.resolve({ role: 'junction', entity: 'junction:2', ordinal: 0 }, GROUND);
    const v = at.view === 'vertices' ? at.vertices[0] : -1;
    expect.soft([k.plat(GROUND).vertices.x[v], k.plat(GROUND).vertices.y[v]]).toEqual([0, 2_000]);
  });
  it.each([
    ['45 deg, 28 cm, the straight one first', 45, 28, false, 5_028],
    ['45 deg, 28 cm, the slanting one first', 45, 28, true, 5_028],
    ['35 deg, 28 cm, the slanting one first', 35, 28, true, 5_027],
  ] as const)('two provisional ends that cross, %s', (_w, deg, gap, slantFirst, y) => {
    const t = (deg * Math.PI) / 180;
    const slant = north(-Math.round((5_000 + gap) * Math.tan(t)), t);
    const c = grownOn(5_000, slantFirst ? [slant, north(0)] : [north(0), slant], 0.99);
    expect(c.rec.streets.map((s) => [s.ends, s.provisional])).toEqual([['boundary', true], ['boundary', true]]);
    expect(c.rec.junctions.every((j) => j.arms.length === 1 || j.arms.includes('way:0'))).toBe(true);
    expect(run(c, 'way:20')).toContain(`0,${String(y)}`);
    expect.soft(trim(c)).toEqual([{}, [['way:20', 0, y], ['way:21', 0, y]], []]);
    expect.soft(c.rec.streets.map((s) => s.provisional)).toEqual([false, false]);
  });
});
