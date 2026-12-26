// The stage's edge and the wall's setback line read exactly (M0-c-05 S9; Q264): no street passes them unseen from a knot less
// than a centimetre before them, and what the trim takes off a provisional street lies outside the stage. S5c's own batch and
// the trim on a hand area: a ribbon stage inside `ring`, straight streets off the arterial way:0 along y = 0.
import { describe, expect, it } from 'vitest';
import type { Kernel, LatticePoint } from '@plat/kernel';
import type { Id, Junction, Way } from '@plat/model';
import { FLAT_BLUEPRINT } from '../../../src/index.js';
import { generated } from '../../../src/enceinte/water.js';
import { pruneAndTrim, wayLines, type GrowthState } from '../../../src/growth/index.js';
import type { Feature } from '../../../src/growth/legality.js';
import { growStreets, joinState, type GrowthSeed, type S5cRecord } from '../../../src/growth/proposals.js';
import { GROUND, handCase, insideRing, lay, P, scripted, segDist, segs, strayArms, tables } from './support.js';
import { throughS5 } from './through.js';

type Pt = readonly [number, number];
interface Case {
  readonly k: Kernel;
  readonly state: GrowthState;
  readonly rec: S5cRecord;
}
const wayOf = (id: Id, cls: Way['class']): Way => ({ id, class: cls, spine: { role: 'way', entity: id }, width: 600 as Way['width'], from: { kind: 'junction', id: 'junction:98' }, to: { kind: 'junction', id: 'junction:99' }, growthStage: 1, epoch: 0, provisional: false, lifecycle: generated(0) });
/** The streets of an unwalled stage 3 inside `ring`, steps of 25 + 15 u m, beside `others`, joined to the state as S5 joins them. */
function grownIn(ring: readonly Pt[], seeds: readonly GrowthSeed[], u = 0.5, others: readonly (readonly [Id, readonly Pt[], Way['class']?])[] = []): Case {
  const outline: LatticePoint[] = ring.map(([x, y]) => P(x, y));
  const { k, area } = handCase('ribbon');
  const features: Feature[] = [...area.features.filter((f) => f.kind === 'way'), ...segs(outline, true).map(([a, b]): Feature => ({ a, b, kind: 'boundary' }))];
  for (const [id, l, cls = 'primary'] of others) {
    const pts = l.map(([x, y]) => P(x, y));
    lay(k, pts, 'way', id);
    for (const [a, b] of segs(pts)) features.push({ a, b, kind: 'way', way: id, cls });
  }
  const still = scripted([0], [u]);
  const r = growStreets(k, { ...area, k: 3, features, seeds: [...seeds], firstWay: 20 }, { heading: still, retry: still, curvature: still, branch: scripted([0], [0.99]) });
  if (!r.ok) throw new Error(r.code);
  const state = {
    kernel: k,
    key: GROUND,
    slice: { site: { tables, rung: 'CITY' } },
    stages: [{ k: 1, regime: 'dense_core', walled: true, boundary: null }, { k: 2, regime: 'walled_rings', walled: true, boundary: null }, { k: 3, regime: 'ribbon', walled: false, boundary: { set: { outline } } }],
    ways: [wayOf('way:0', 'primary'), ...others.map(([id, , cls]) => wayOf(id, cls ?? 'primary'))],
    junctions: [] as Junction[],
  } as unknown as GrowthState;
  joinState(state, r.value);
  return { k, state, rec: r.value };
}
const seed = (x: number, y: number, way: Id, ax: number, ay: number): GrowthSeed => ({ at: P(x, y), way, along: { x: ax, y: ay }, side: 1 });
const north = (lean = 0): GrowthSeed => seed(0, 0, 'way:0', Math.cos(lean), -Math.sin(lean));
const line = (c: Case, id: Id): Pt[] => wayLines(c.k, [id], GROUND)[0].runs.flatMap((r) => r.points.map((q): Pt => [q.x, q.y]));
/** Each street: how it ended, whether it is provisional, its line in the arena. */
const streets = (c: Case): unknown[] => c.rec.streets.map((s) => [s.way.id, s.ends, s.provisional || s.way.provisional, line(c, s.way.id)]);
function trim(c: Case): unknown[] {
  const r = pruneAndTrim({ state: c.state, k: 3, record: c.rec });
  if (!r.ok) throw new Error(r.code);
  return [r.value.refused, r.value.trimmed.map((t) => [t.way, t.cutAt.x, t.cutAt.y])];
}
/** The junctions that name way:9 and another way. */
const met = (c: Case): unknown[] => c.state.junctions.filter((j) => j.arms.length === 2 && j.arms.includes('way:9')).map((j) => [j.kind, j.arms]);

describe('a street’s last knot less than a centimetre from the stage’s edge', () => {
  // the edge runs from (−300 m, a) to (300 m, b): at x = 0 half way between them; the first step ends at (0, 3 250)
  it.each([
    ['half a centimetre before the edge', 3_250, 3_251, [[0, 0], [0, 3_250], [0, 6_500]], [['way:20', 0, 3_250]]],
    ['on the edge', 3_250, 3_250, [[0, 0], [0, 3_250]], []],
    ['one centimetre before it', 3_251, 3_251, [[0, 0], [0, 3_250], [0, 6_500]], [['way:20', 0, 3_250]]],
    ['half a centimetre beyond it', 3_249, 3_250, [[0, 0], [0, 3_250]], []],
  ] as const)('%s: the step that passes the edge is provisional, the street’s last, and is trimmed', (_w, a, b, laid, cut) => {
    const c = grownIn([[-30_000, -20_000], [30_000, -20_000], [30_000, b], [-30_000, a]], [north()]);
    expect(streets(c)).toEqual([['way:20', 'boundary', true, laid]]);
    expect(trim(c)).toEqual([{}, cut]);
    expect(streets(c)).toEqual([['way:20', 'dead', false, [[0, 0], [0, 3_250]]]]);
    expect(strayArms(c.state)).toEqual([]);
  });

  // Q345: a made stage south of its edge, the street's second step out of it; the suburbs' own knots stood 0.419 and 0.167 cm inside
  it.each([
    ['0.9 cm inside the edge', [[-72_000, -20_000], [8_000, -20_000], [8_000, 3_251], [-72_000, 3_250]], true],
    ['on an oblique edge', [[-30_000, -20_000], [30_000, -20_000], [30_000, 3_260], [-30_000, 3_240]], false],
    ['on a corner that points inward', [[-17_000, -20_000], [17_000, -20_000], [17_000, 8_000], [0, 3_250], [-17_000, 8_000]], false],
    ['1 cm beside a corner that points inward, 0.3 cm before its side', [[-17_000, -20_000], [17_000, -20_000], [17_000, 8_000], [1, 3_250], [-17_000, 8_000]], true],
  ] as const)('a step that ends %s: the street goes no farther', (_w, ring, out) => {
    const c = grownIn(ring, [north()]);
    expect(streets(c)).toEqual([['way:20', 'boundary', true, out ? [[0, 0], [0, 3_250], [0, 6_500]] : [[0, 0], [0, 3_250]]]]);
    expect(trim(c)).toEqual([{}, out ? [['way:20', 0, 3_250]] : []]);
    expect(streets(c)).toEqual([['way:20', 'dead', false, [[0, 0], [0, 3_250]]]]);
    expect(strayArms(c.state)).toEqual([]);
  });

  it('a knot the lattice rounds over the edge: the step ends the street there', () => {
    // 30 degrees off north: the first step ends at (1 625.0, 2 814.58), before the edge (y = 2 814.95 there); on the lattice at (1 625, 2 815)
    const c = grownIn([[-30_000, -20_000], [30_000, -20_000], [30_000, 2_814], [-30_000, 2_816]], [north(Math.PI / 6)]);
    expect(streets(c)).toEqual([['way:20', 'boundary', true, [[0, 0], [1_625, 2_815]]]]);
    expect(trim(c)).toEqual([{}, []]);
    expect(streets(c)).toEqual([['way:20', 'dead', false, [[0, 0], [1_625, 2_815]]]]);
  });
});

describe('what the trim takes lies outside the stage', () => {
  it('a bay of the edge narrower than a step: the street ends in it, and no later street meets the part to go', () => {
    // outside reaches in from the west across x = 0 between y = 39 and 41 m; way:20's second step runs from 38.5 to 77 m; way:21
    // comes west along y = 74.5 m
    const ring: Pt[] = [[-30_000, -20_000], [30_000, -20_000], [30_000, 15_000], [-30_000, 15_000], [-30_000, 4_100], [6_000, 4_100], [6_000, 3_900], [-30_000, 3_900]];
    const c = grownIn(ring, [north(), seed(4_000, 7_450, 'way:9', 0, 1)], 0.9, [['way:9', [[4_000, 4_700], [4_000, 14_000]]]]);
    expect(streets(c)[0]).toEqual(['way:20', 'boundary', true, [[0, 0], [0, 3_850], [0, 4_000]]]);
    expect(c.rec.streets[1].meets).toBeNull();
    expect(trim(c)).toEqual([{}, [['way:20', 0, 3_900], ['way:21', -30_000, 7_450]]]);
    expect(streets(c)[0]).toEqual(['way:20', 'dead', false, [[0, 0], [0, 3_850], [0, 3_900]]]);
    expect(strayArms(c.state)).toEqual([]);
  });

  it('a corner of the edge that the step as laid alone touches: the street ends at it, and no later street meets a part to go', () => {
    // the corner (1, 3 000) of outside reaching in from the west: at y = 3 000 the path asked for passes x = 1.09, as laid 0.78; way:21
    // comes west along y = 35 m
    const ring: Pt[] = [[-17_000, -20_000], [30_000, -20_000], [30_000, 15_000], [-17_000, 15_000], [-17_000, 14_000], [1, 3_000], [-17_000, -8_000]];
    const c = grownIn(ring, [north(1.4 / 3_850), seed(4_000, 3_500, 'way:9', 0, 1)], 0.9, [['way:9', [[4_000, 1_000], [4_000, 14_000]]]]);
    expect(streets(c)[0]).toEqual(['way:20', 'boundary', true, [[0, 0], [1, 3_000]]]);
    trim(c);
    expect(streets(c)[0]).toEqual(['way:20', 'dead', false, [[0, 0], [1, 3_000]]]);
    expect(strayArms(c.state)).toEqual([]);
  });

  it('a bay whose far side stands at the step’s own end: the street ends in the bay, and no later street ends on it', () => {
    // outside reaches in from the west between y = 33 and 38.5 m, where way:20's first step ends; way:21 comes south-west to that point
    const ring: Pt[] = [[-17_000, -20_000], [30_000, -20_000], [30_000, 15_000], [-17_000, 15_000], [-17_000, 3_850], [500, 3_850], [500, 3_300], [-17_000, 3_300]];
    const c = grownIn(ring, [north(), seed(2_822, 6_672, 'way:9', -Math.SQRT1_2, Math.SQRT1_2)], 0.9, [['way:9', [[5_822, 3_672], [-3_178, 12_672]]]]);
    expect(streets(c)[0]).toEqual(['way:20', 'boundary', true, [[0, 0], [0, 3_575]]]);
    expect(c.rec.streets[1].meets).toBeNull();
    expect(trim(c)).toEqual([{}, [['way:20', 0, 3_300], ['way:21', 0, 3_850]]]);
    expect(strayArms(c.state)).toEqual([]);
  });

  it('a corner of the edge that only the insertion’s move brings under a street is no place to cut it: it is cut where its last step left', () => {
    // way:20 crosses way:9 beside the bend (25, y), which takes the crossing; the corner (10, y − 100) lies between the line asked for and that one
    const bend = (y: number): [Id, readonly Pt[], Way['class']][] => [['way:9', [[-6_000, y], [25, y], [6_000, y]], 'secondary']];
    // outside reaches in from the east to the corner on the way; the edge the street leaves by is y = 150 m
    const inward: Pt[] = [[-17_000, -20_000], [30_000, -20_000], [30_000, 1_000], [10, 2_900], [30_000, 6_000], [30_000, 15_000], [-17_000, 15_000]];
    const c = grownIn(inward, [north()], 0.5, bend(3_000));
    expect(trim(c)).toEqual([{}, [['way:20', 0, 15_000]]]);
    expect(line(c, 'way:20')).toEqual([[0, 0], [25, 3_000], [0, 3_250], [0, 6_500], [0, 9_750], [0, 13_000], [0, 15_000]]);
    expect(met(c)).toEqual([['X', ['way:20', 'way:9']]]);
    expect(strayArms(c.state)).toEqual([]);
    // the stage reaches out from the east to the corner, 9 m beyond the edge y = 50 m that the street leaves by
    const outward: Pt[] = [[-17_000, -20_000], [30_000, -20_000], [30_000, 9_000], [10, 5_900], [29_000, 5_000], [-17_000, 5_000]];
    const d = grownIn(outward, [north()], 0.5, bend(6_000));
    expect(trim(d)).toEqual([{}, [['way:20', 16, 5_000]]]);
    expect(line(d, 'way:20')).toEqual([[0, 0], [0, 3_250], [16, 5_000]]);
    expect(strayArms(d.state)).toEqual([]);
    // the point asked for on a crossing is the lattice's: from (0, 0) to it, (8, 720), the line passes the corner (7, 641) on its far side, 0.1 cm off
    const e = grownIn([[-17_000, -20_000], [30_000, -20_000], [30_000, -1_000], [7, 641], [30_000, 3_000], [30_000, 15_000], [-17_000, 15_000]], [north(0.010894)], 0.5, [['way:9', [[-6_000, 720], [6_000, 720]], 'secondary']]);
    expect(e.rec.streets[0].points.slice(0, 2).map((q) => [q.x, q.y])).toEqual([[0, 0], [8, 720]]);
    expect(trim(e)).toEqual([{}, [['way:20', 162, 15_000]]]);
    expect(met(e)).toEqual([['X', ['way:20', 'way:9']]]);
    expect(strayArms(e.state)).toEqual([]);
    // the crossing with way:10 lies 0.1 cm before the edge, its lattice point (0, 3 100) 0.3 cm beyond it: no piece asked for meets the edge
    const f = grownIn([[-17_000, -20_000], [30_000, -20_000], [30_000, 9_000], [10, 3_600], [29_000, 3_101], [-17_000, 3_099]], [north()], 0.9, [...bend(3_700), ['way:10', [[-6_000, 3_099], [4_000, 3_100]], 'secondary']]);
    expect(f.rec.streets[0].points.map((q) => [q.x, q.y])).toEqual([[0, 0], [0, 3_100], [0, 3_850]]);
    expect(trim(f)).toEqual([{}, [['way:20', 0, 3_100]]]);
  });

  it('two crossings before the edge that the insertion laid a centimetre beyond it: the street ends on the last, and no junction names it where it has gone', () => {
    // the edge meets way:20 at (0, 3 133.7), 31 degrees off it; it passes 1 cm west of the crossings (23, 3 097) with way:10 and (5, 3 127) with way:11
    const c = grownIn([[-20_000, -19_903], [13_822, -19_903], [-11_978, 23_097], [-20_000, 23_097]], [north()], 0.5, [['way:10', [[-6_000, 3_097], [23, 3_097], [6_000, 3_097]], 'secondary'], ['way:11', [[-4_995, 127], [5, 3_127], [5_005, 6_127]], 'secondary']]);
    expect(line(c, 'way:20')).toEqual([[0, 0], [23, 3_097], [5, 3_127], [0, 3_250]]);
    expect(trim(c)).toEqual([{}, [['way:20', 5, 3_127]]]);
    expect(c.state.junctions.slice(1).map((j) => [j.kind, j.arms])).toEqual([['X', ['way:10', 'way:20']], ['T', ['way:11', 'way:20']], ['end', ['way:20']]]);
    expect(strayArms(c.state)).toEqual([]);
  });

  it('a street whose first point the insertion laid beyond the edge, on the bend of the way it leaves, lies beyond it whole: it goes', () => {
    // way:9 turns at (0, 3 010), 10 cm beyond the edge y = 3 000; way:20 leaves it 24 cm before the bend, 1 cm inside
    const c = grownIn([[-30_000, -20_000], [30_000, -20_000], [30_000, 3_000], [-30_000, 3_000]], [seed(-21, 2_999, 'way:9', 0.8936, 0.449)], 0.5, [['way:9', [[-4_000, 1_000], [0, 3_010], [4_000, 9_000]]]]);
    expect(line(c, 'way:20')[0]).toEqual([0, 3_010]);
    expect(trim(c)).toEqual([{}, [['way:20', 0, 3_010]]]);
    expect([streets(c), c.state.ways.map((w) => w.id), c.state.junctions]).toEqual([[], ['way:0', 'way:9'], []]);
  });

  it('a street whose first point alone the insertion laid beyond the edge stays, up to where its last step left', () => {
    // way:9 turns at (0, 990), 10 cm below the lower edge y = 1 000; way:20 leaves it 24 cm before the bend, 1 cm inside, and goes up into the stage
    const up = (y: number, others: [Id, readonly Pt[]][] = []): Case => grownIn([[-30_000, 1_000], [30_000, 1_000], [30_000, y], [-30_000, y]], [seed(-21, 1_001, 'way:9', 0.8936, -0.449)], 0.5, [['way:9', [[-4_000, 3_000], [0, 990], [4_000, -5_000]]], ...others]);
    const c = up(6_000);
    expect(trim(c)).toEqual([{}, [['way:20', 2_491, 6_000]]]);
    expect(streets(c)).toEqual([['way:20', 'dead', false, [[0, 990], [1_438, 3_905], [2_491, 6_000]]]]);
    // its last point laid back inside, onto the end of way:10: nothing is to go
    const d = up(6_804, [['way:10', [[12_000, 6_799], [2_912, 6_799]]]]);
    expect(trim(d)).toEqual([{}, []]);
    expect(streets(d)).toEqual([['way:20', 'T', false, [[0, 990], [1_438, 3_905], [2_912, 6_799]]]]);
  });

  it('a street cut on its own origin goes, and what had ended on it there ends on the way that it left', () => {
    // way:21 leaves way:9 at (0, 6 500), 10 cm inside the edge, and goes out; way:20's second step ends on its first point
    const c = grownIn([[-30_000, -20_000], [30_000, -20_000], [30_000, 6_510], [-30_000, 6_510]], [north(), seed(0, 6_500, 'way:9', Math.SQRT1_2, Math.SQRT1_2)], 0.5, [['way:9', [[-6_000, 501], [6_000, 12_500]], 'secondary']]);
    expect(c.rec.streets.map((s) => [s.way.id, s.ends, s.meets])).toEqual([['way:20', 'T', 'way:21'], ['way:21', 'boundary', null]]);
    expect(trim(c)).toEqual([{}, [['way:21', 0, 6_500]]]);
    expect(c.rec.streets.map((s) => [s.way.id, s.ends, s.meets])).toEqual([['way:20', 'T', 'way:9']]);
    expect(met(c)).toEqual([['T', ['way:20', 'way:9']]]);
    expect(strayArms(c.state)).toEqual([]);
  });

  it('an end the insertion laid back inside leaves nothing to trim: the street is final', () => {
    // way:9 ends at (15, 6 490), 5 cm inside the edge; way:20's second step ends at (0, 6 500), 5 cm beyond it
    const c = grownIn([[-30_000, -20_000], [30_000, -20_000], [30_000, 6_495], [-30_000, 6_495]], [north()], 0.5, [['way:9', [[5_000, 6_490], [15, 6_490]]]]);
    expect(streets(c)).toEqual([['way:20', 'boundary', true, [[0, 0], [0, 3_250], [15, 6_490]]]]);
    expect(trim(c)).toEqual([{}, []]);
    expect(streets(c)).toEqual([['way:20', 'T', false, [[0, 0], [0, 3_250], [15, 6_490]]]]);
    expect(met(c)).toEqual([['T', ['way:20', 'way:9']]]);
  });

  it('a cut on the vertex of an arterial 30 cm beyond the edge: the street ends on it in a T; one too short to stay goes whole', () => {
    const cut = (y: number): Case => grownIn([[-30_000, -20_000], [30_000, -20_000], [30_000, y], [-30_000, y]], [north()], 0.5, [['way:9', [[-20_000, y + 30], [20_000, y + 30]]]]);
    const c = cut(3_100);
    expect(met(c)).toEqual([]);
    expect(trim(c)).toEqual([{}, [['way:20', 0, 3_130]]]);
    expect([streets(c), met(c)]).toEqual([[['way:20', 'T', false, [[0, 0], [0, 3_130]]]], [['T', ['way:20', 'way:9']]]]);
    const short = cut(2_000);
    trim(short);
    expect([streets(short), short.state.junctions]).toEqual([[], []]);
    // where two ways stand on that vertex the street has a T with each, in the order of their ids: the one that runs through and the one that starts there
    for (const [through, start] of [['way:9', 'way:10'], ['way:10', 'way:9']] as const) {
      const two = grownIn([[-30_000, -20_000], [30_000, -20_000], [30_000, 3_100], [-30_000, 3_100]], [north()], 0.5, [[through, [[-20_000, 3_130], [20_000, 3_130]]], [start, [[0, 3_130], [9_000, 12_130]]]]);
      trim(two);
      expect(two.state.junctions.filter((j) => !j.arms.includes('way:0')).map((j) => [j.kind, j.arms])).toEqual([['T', ['way:10', 'way:20']], ['T', ['way:20', 'way:9']]]);
    }
  });

  it('two streets cut on one vertex: one T of the two, the other keeps its `end`', () => {
    // way:21 comes from (−50.3 m, 0) at 45 degrees and crosses way:20 28 cm beyond the edge
    const c = grownIn([[-30_000, -20_000], [30_000, -20_000], [30_000, 5_000], [-30_000, 5_000]], [north(), seed(-5_028, 0, 'way:0', Math.cos(Math.PI / 4), -Math.sin(Math.PI / 4))], 0.99);
    expect(trim(c)).toEqual([{}, [['way:20', 0, 5_028], ['way:21', 0, 5_028]]]);
    const v = (id: Id): string => { const r = c.k.resolve({ role: 'junction', entity: id, ordinal: 0 }, GROUND); const p = c.k.plat(GROUND).vertices; return r.view === 'vertices' ? r.vertices.map((i) => `${String(p.x[i])},${String(p.y[i])}`).join(' ') : ''; };
    expect(c.state.junctions.filter((j) => v(j.id) === '0,5028').map((j) => [j.kind, j.arms])).toEqual([['T', ['way:20', 'way:21']], ['end', ['way:21']]]);
  });
});

describe('a cut beside a crossing of the street’s own', () => {
  // way:9 runs along y, the edge along y = 3 000; way:20's first step crosses the one and passes the other
  it.each([
    ['25 cm inside the edge takes the cut: the street stops there, a T', 2_975, [[0, 0], [0, 2_975]], 'T'],
    ['30 cm inside it does not: a crossing', 2_970, [[0, 0], [0, 2_970], [0, 3_000]], 'X'],
  ] as const)('%s', (_w, y, laid, kind) => {
    const c = grownIn([[-30_000, -20_000], [30_000, -20_000], [30_000, 3_000], [-30_000, 3_000]], [north()], 0.5, [['way:9', [[-20_000, y], [20_000, y]], 'secondary']]);
    const met = (): unknown[] => c.state.junctions.filter((j) => j.arms.length === 2 && j.arms.includes('way:9')).map((j) => [j.kind, j.arms]);
    expect([streets(c), met()]).toEqual([[['way:20', 'boundary', true, [[0, 0], [0, y], [0, 3_250]]]], [['X', ['way:20', 'way:9']]]]);
    trim(c);
    expect([streets(c), met()]).toEqual([[['way:20', 'dead', false, laid]], [[kind, ['way:20', 'way:9']]]]);
    expect(strayArms(c.state)).toEqual([]);
  });
});

describe('the wall’s setback line', () => {
  it('half a centimetre beyond a knot it stops the street there', () => {
    const { k, area } = handCase('dense_core', { seeds: [0] });
    const pts = [P(-20_000, 3_250), P(20_000, 3_251)];
    lay(k, pts, 'setback', 'enceinte:2');
    const still = scripted([0], [0.5]);
    const r = growStreets(k, { ...area, features: [...area.features, { a: pts[0], b: pts[1], kind: 'band' }], firstWay: 20 }, { heading: still, retry: still, curvature: still, branch: scripted([0], [0.99]) });
    if (!r.ok) throw new Error(r.code);
    expect(wayLines(k, ['way:20'], GROUND)[0].runs.map((x) => x.points.map((q) => [q.x, q.y]))).toEqual([[[0, 0], [0, 3_250]]]);
    expect([r.value.streets[0].ends, r.value.steps.rejected]).toEqual(['dead', { short: 1 }]);
  });
});

describe('the towns whose streets went out into the fields (Q345)', () => {
  // each had one knot less than a centimetre inside the last stage's edge, (66 067, -39 826) and (-154 927, -19 833), from which
  // 86 km and 285 m of streets went on outside
  it.each([86, 31])('flat CITY, seed %i: no street of the last stage stands more than 5 m outside its edge, its clusters and the last wall, but on a lane given with them', { timeout: 240_000 }, (seed) => {
    const { model } = throughS5(FLAT_BLUEPRINT, seed);
    const state = model.data.get('s5.growth' as never) as GrowthState;
    const last = state.stages[state.stages.length - 1];
    const wall = state.stages.flatMap((s) => (s.wall === null ? [] : [s.wall])).at(-1);
    const rings = [last.boundary?.set.outline ?? [], ...(last.boundary?.loose ?? []), ...(wall === undefined ? [] : [wall])];
    const sides = [...rings.flatMap((r) => segs(r, true)), ...(last.boundary?.lanes ?? []).flatMap((l) => segs(l.line, false))];
    const grown = state.ways.filter((w) => w.growthStage === last.k && (w.class === 'secondary' || w.class === 'lane')).map((w) => w.id);
    const pts = wayLines(state.kernel, grown, state.key).flatMap((l) => l.runs.flatMap((r) => r.points));
    expect(pts.filter((q) => !rings.some((r) => insideRing(r, q)) && sides.every(([a, b]) => segDist(q, a, b) > 500)).map((q) => [q.x, q.y])).toEqual([]);
    expect(grown.length).toBeGreaterThan(10);
  });
});
