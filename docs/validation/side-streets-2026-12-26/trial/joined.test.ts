// M0-c-05 S11, the trial's pins (place: packages/layout/test/growth/s5cd/joined.test.ts): what stands on a street's vertices
// is named by its junctions, a moved end leaves its start as a step does, a stub goes, a street that has arrived ends.
import { describe, expect, it } from 'vitest';
import type { Id, Junction, Way } from '@plat/model';
import { generated } from '../../../src/enceinte/water.js';
import { pruneAndTrim, wayLines, type GrowthState } from '../../../src/growth/index.js';
import { FeatureIndex, legal, type Feature } from '../../../src/growth/legality.js';
import { growStreets, growthRules, joinState } from '../../../src/growth/proposals.js';
import { GROUND, handCase, lay, P, scripted, segs, strayArms, tables } from './support.js';

type Pt = readonly [number, number];
type Other = readonly [Id, Way['class'], readonly Pt[], ('setback' | 'ring')?];
const wayOf = (id: Id, cls: Way['class']): Way => ({ id, class: cls, spine: { role: 'way', entity: id }, width: 600 as Way['width'], from: { kind: 'junction', id: 'junction:98' }, to: { kind: 'junction', id: 'junction:99' }, growthStage: 1, epoch: 0, provisional: false, lifecycle: generated(0) });
/** way:20 going north from (0, 0) on way:0 in steps of 25 + 15 u m, or the lanes given, then the trim and the prune: streets, junctions behind the first, rungs. */
function grown(others: readonly Other[], o: { u?: number; max?: number; clear?: number; lanes?: readonly (readonly [Id, readonly Pt[]])[] } = {}): { streets: unknown[]; met: unknown[]; rungs: number; stray: string[] } {
  const edge = [P(-30_000, -20_000), P(30_000, -20_000), P(30_000, 9_000), P(-30_000, 9_000)];
  const { k, area } = handCase('ribbon');
  const features: Feature[] = [...area.features.filter((f) => f.kind === 'way'), ...segs(edge, true).map(([a, b]): Feature => ({ a, b, kind: 'boundary' }))];
  for (const [id, cls, l, kind] of others) {
    const pts = l.map(([x, y]) => P(x, y));
    lay(k, pts, kind === 'setback' ? 'setback' : 'way', id, kind === 'ring');
    for (const [a, b] of segs(pts, kind === 'ring')) features.push(kind === 'setback' ? { a, b, kind: 'band' } : { a, b, kind: 'way', way: id, cls });
  }
  const still = scripted([0], [o.u ?? 0.5]);
  const rules = { ...area.rules, legality: { ...area.rules.legality, bias: false, clearanceCm: () => o.clear ?? 100 } };
  const lanes = o.lanes?.map(([way, l]) => ({ kind: 'close' as never, way, line: l.map(([x, y]) => P(x, y)) }));
  const r = growStreets(k, { ...area, k: 3, rules, features, seeds: lanes === undefined ? [{ at: P(0, 0), way: 'way:0', along: { x: 1, y: 0 }, side: 1 }] : [], ...(lanes === undefined ? {} : { lanes }), maxSegments: o.max ?? 2, firstWay: 20, firstJunction: 0 }, { heading: still, retry: still, curvature: still, branch: scripted([0], [0.99]) });
  if (!r.ok) throw new Error(r.code);
  const state = {
    kernel: k, key: GROUND, slice: { site: { tables, rung: 'CITY' } },
    stages: [{ k: 1, regime: 'dense_core', walled: true, boundary: null }, { k: 2, regime: 'walled_rings', walled: true, boundary: null }, { k: 3, regime: 'ribbon', walled: false, boundary: { set: { outline: edge } } }],
    ways: [wayOf('way:0', 'primary'), ...others.filter((w) => w[3] !== 'setback').map(([id, cls]) => wayOf(id, cls))],
    junctions: [] as Junction[],
  } as unknown as GrowthState;
  joinState(state, r.value);
  const pr = pruneAndTrim({ state, k: 3, record: r.value });
  if (!pr.ok) throw new Error(pr.code);
  const p = k.plat(GROUND).vertices;
  const at = (id: Id): string => { const q = k.resolve({ role: 'junction', entity: id, ordinal: 0 }, GROUND); return q.view === 'vertices' ? q.vertices.map((v) => `${String(p.x[v])},${String(p.y[v])}`).join(' ') : q.view; };
  return {
    streets: r.value.streets.map((s) => [s.way.id, s.ends, s.meets, s.way.to.kind === 'junction' ? at(s.way.to.id) : null, wayLines(k, [s.way.id], GROUND)[0].runs.map((q) => q.points.map((c) => `${String(c.x)},${String(c.y)}`).join(' ')).join(' / ')]),
    met: state.junctions.filter((j) => !j.arms.includes('way:0') && j.kind !== 'end').map((j) => `${j.kind} ${j.arms.join(' ')} ${at(j.id)}`).sort(),
    rungs: r.value.rungs.length,
    stray: strayArms(state),
  };
}
const RULES = { ...growthRules(tables, 'dense_core', 'CITY').legality, bias: false };
/** A step of L cm east from (0, 0) beside the ways given: how it ends, where, what it crosses. */
function judged(L: number, ways: readonly (readonly [Id, Way['class'], readonly Pt[]])[], clear = 100): unknown {
  const index = new FeatureIndex();
  for (const [id, cls, l] of ways) for (const [a, b] of segs(l.map(([x, y]) => P(x, y)))) index.add({ a, b, kind: 'way', way: id, cls });
  const v = legal({ street: 1, class: 'secondary', at: P(0, 0), heading: 0, stepCm: L, turn: 0, steps: 3 }, { index, junctions: [], rules: { ...RULES, clearanceCm: () => clear } });
  return v.verdict === 'reject' ? v.why : [v.ends, v.meets, v.to.x, v.to.y, ...v.crossings.map((c) => c.way)];
}

describe('the junctions name what stands on a street’s vertices', () => {
  const north = '0,0 -10,2000 0,3250 0,6500';
  it('a corner that the street was laid on is an X, a tip a T, and a way whose both ends stand on it two', () => {
    expect.soft(grown([['way:10', 'secondary', [[-5_990, 1_724], [-10, 2_000], [-6_000, 2_500]]]])).toEqual({ streets: [['way:20', 'dead', null, '0,6500', north]], met: ['X way:10 way:20 -10,2000'], rungs: 0, stray: [] });
    expect.soft(grown([['way:10', 'secondary', [[-5_990, 1_724], [-10, 2_000]]]]).met).toEqual(['T way:10 way:20 -10,2000']);
    expect.soft(grown([['way:10', 'secondary', [[-10, 1_000], [-3_000, 1_500], [-10, 2_000]]]]).met).toEqual(['T way:10 way:20 -10,1000', 'T way:10 way:20 -10,2000']);
    // a ring has no tip: its first vertex is a corner
    expect.soft(grown([['way:10', 'secondary', [[-10, 2_000], [-6_000, 2_500], [-6_000, 1_500]], 'ring']]).met).toEqual(['X way:10 way:20 -10,2000']);
  });
  it('a piece that two ways share has a junction at each end and none between', () => {
    expect(grown([['way:10', 'secondary', [[-6_000, 1_900], [-10, 2_000], [12, 2_035], [5_000, 6_000]]]])).toEqual({ streets: [['way:20', 'dead', null, '0,6500', '0,0 -10,2000 12,2035 0,3250 0,6500']], met: ['X way:10 way:20 -10,2000', 'X way:10 way:20 12,2035'], rungs: 0, stray: [] });
    // the way runs 80 cm up beside the street's line and leaves on the side that it came from
    expect(grown([['way:10', 'secondary', [[-6_000, 1_000], [-20, 2_000], [-20, 2_040], [-20, 2_080], [-6_000, 3_000]]]], { clear: 10 })).toEqual({ streets: [['way:20', 'dead', null, '0,6500', '0,0 -20,2000 -20,2040 -20,2080 0,3250 0,6500']], met: ['X way:10 way:20 -20,2000', 'X way:10 way:20 -20,2080'], rungs: 0, stray: [] });
  });
  it('of three ways on one vertex every two are named', () => {
    expect(grown([['way:10', 'primary', [[-6_000, 3_000], [6_000, 3_000]]], ['way:11', 'primary', [[0, 3_000], [-5_000, 6_000]]]]).met).toEqual(['T way:10 way:20 0,3000', 'T way:11 way:20 0,3000']);
  });
  it('an arm that does not pass the vertex is given up: the end is the T of the way that stands there', () => {
    const c = grown([['way:3', 'lane', [[2_029, -904], [39, 1_415], [-1_969, 4_863]]], ['way:4', 'lane', [[367, 1_084], [-4_107, 7_058]]], ['way:5', 'primary', [[-43, 1_509], [998, 478]]]]);
    expect(c).toEqual({ streets: [['way:20', 'T', 'way:3', '7,1470', '0,0 7,1470']], met: ['T way:20 way:3 7,1470'], rungs: 0, stray: [] });
    // the street has a junction of its own there already: it ends in that one
    const d = grown([['way:3', 'primary', [[-370, 2_011], [3_735, 7_309]]], ['way:4', 'secondary', [[-1_570, 133], [1_316, 4_324]]]], { max: 1 });
    expect(d).toEqual({ streets: [['way:20', 'T', 'way:4', '-19,2426', '0,0 -19,2426']], met: ['T way:20 way:4 -19,2426'], rungs: 0, stray: [] });
  });
});

describe('a T that the insertion lays before the step’s crossing', () => {
  it('is none: the street ends on the way that it was to cross, its `to` the last vertex of its line', () => {
    // asked: way:3 crossed at (0, 2 085), way:4 joined at (0, 2 126); the T is laid at 2 060, where way:4 does not stand
    expect(grown([['way:3', 'secondary', [[-3_000, 4_645], [3_000, -475]]], ['way:4', 'primary', [[-425, 2_475], [3_000, -335]]]], { max: 1 })).toEqual({ streets: [['way:20', 'T', 'way:3', '0,2085', '0,0 0,2060 0,2085']], met: ['T way:20 way:3 0,2085'], rungs: 0, stray: [] });
  });
});

describe('a lane shorter than its corridor is wide', () => {
  it.each([[200, 0], [299, 0], [300, 1], [1_100, 1]] as const)('of %i cm: %i left', (l, n) => {
    expect(grown([], { lanes: [['way:0', [[0, 0], [0, l]]]] }).streets.length).toBe(n);
  });
  it('that another lane leaves stays; where that one goes, both go', () => {
    expect(grown([], { lanes: [['way:0', [[0, 0], [0, 290]]], ['way:20', [[0, 150], [900, 150]]]] }).streets.length).toBe(2);
    expect(grown([], { lanes: [['way:0', [[0, 0], [0, 290]]], ['way:20', [[0, 150], [200, 150]]]] }).streets.length).toBe(0);
  });
});

describe('a street that stands on the line that stops it', () => {
  it.each([20, 26])('%i cm behind its knot ends there, and the kernel is not asked', (d) => {
    expect(grown([['enceinte:2', 'lane', [[-20_000, 3_250 + d], [20_000, 3_250 + d]], 'setback']])).toEqual({ streets: [['way:20', 'dead', null, `0,${String(3_250 + d)}`, `0,0 0,${String(3_250 + d)}`]], met: [], rungs: 0, stray: [] });
  });
  it('is read at the vertex laid, not at the knot asked for', () => {
    // a line at 45 degrees, 35 cm up from the knot and 24.7 beside it: the knot is laid on it at (18, 3 267)
    expect(grown([['enceinte:2', 'lane', [[-5_000, 8_285], [2_000, 1_285]], 'setback']])).toEqual({ streets: [['way:20', 'dead', null, '18,3267', '0,0 18,3267']], met: [], rungs: 0, stray: [] });
  });
  it('40 cm behind it the step is laid', () => {
    expect(grown([['enceinte:2', 'lane', [[-20_000, 3_290], [20_000, 3_290]], 'setback']]).streets).toEqual([['way:20', 'band', null, '0,3290', '0,0 0,3250 0,3290']]);
  });
});

describe('a moved end', () => {
  const four = ['way:4', 'primary', [[3_000, 0], [0, 3_000]]] as const;
  it('leaves the step’s start at the legal angle to a way that stands there, or the step keeps its own line', () => {
    expect.soft(judged(3_100, [four])).toEqual(['T', 'way:4', 1_500, 1_500]);
    // a street laid from the same knot to the same foot: today the step is laid on it, whole
    expect.soft(judged(3_100, [four, ['way:5', 'lane', [[0, 0], [1_500, 1_500]]]])).toEqual(['T', 'way:4', 3_000, 0]);
    // 31 and 29 degrees beside the foot's line
    expect.soft(judged(3_100, [four, ['way:5', 'lane', [[0, 0], [485, 1_940]]]])).toEqual(['T', 'way:4', 1_500, 1_500]);
    expect.soft(judged(3_100, [four, ['way:5', 'lane', [[0, 0], [551, 1_921]]]])).toEqual(['T', 'way:4', 3_000, 0]);
  });
  it('as a near miss too: the walk goes on', () => {
    const near = ['way:4', 'primary', [[2_700, 700], [900, 2_100]]] as const;
    expect.soft(judged(3_000, [near])).toEqual(['T', 'way:4', 1_357, 1_744]);
    expect.soft(judged(3_000, [near, ['way:5', 'lane', [[0, 0], [1_357, 1_744]]]])).toEqual([null, null, 3_000, 0]);
  });
  it('behind a crossing lies across the way crossed, or the step keeps its own line (R1)', () => {
    const bent = ['way:4', 'primary', [[-2_668, 1_351], [1_548, 158], [4_786, -4_166]]] as const;
    expect.soft(judged(3_635, [['way:3', 'lane', [[1_123, 74], [375, 54], [-353, -452]]], bent])).toEqual(['T', 'way:4', 1_666, 0, 'way:3']);
  });
  it('behind a crossing that the clearance refuses is none: the step keeps its own line (R2)', () => {
    const ways = [['way:3', 'lane', [[1_000, 2_000], [1_000, -2_000]]], ['way:4', 'primary', [[2_900, 500], [2_900, 6_000]]]] as const;
    expect.soft(judged(3_000, ways, 150)).toEqual(['T', 'way:4', 2_900, 500, 'way:3']);
    expect.soft(judged(3_000, [...ways, ['way:5', 'lane', [[1_600, 300], [2_400, 510]]]], 150)).toEqual([null, null, 3_000, 0, 'way:3']);
    // its own line refused as well: rejected
    expect.soft(judged(3_000, [...ways, ['way:5', 'lane', [[1_600, 300], [2_400, 510]]], ['way:6', 'lane', [[1_600, -60], [2_400, -60]]]], 150)).toBe('parallel');
  });
  it('that crosses nothing and that the clearance refuses is refused as before, and the step deflected', () => {
    expect(judged(3_000, [['way:4', 'primary', [[2_900, 500], [2_900, 6_000]]], ['way:5', 'lane', [[1_600, 380], [2_400, 510]]]], 150)).toEqual([null, null, 2_786, -1_113]);
  });
  it('of a meeting, its square foot is sought no farther than what is left behind the crossing (N-s10c-1)', () => {
    expect(judged(3_000, [['way:3', 'lane', [[2_000, 9_000], [2_000, -9_000]]], ['way:9', 'primary', [[3_124, 440], [2_500, -84], [3_224, -69], [3_055, -697]]]])).toEqual(['T', 'way:9', 2_600, 0, 'way:3']);
  });
});
