// How S5c's streets join what they stand on (M0-c-05 S11; Q387, Q310, Q363; C-1080): the junctions name every way on a street's
// vertices and none beside them; a street's `to` is the last vertex of its line; a moved end leaves the step's start at the legal
// angle, or the step keeps its own line; a stub shorter than its corridor is wide goes; a street that stands on the line that
// stops it ends there. Made areas through S5c's own batch, the trim and the prune, and the towns that showed each fault.
import type { LatticePoint } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import type { Id, Junction, Way } from '@plat/model';
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT } from '../../../src/index.js';
import { generated } from '../../../src/enceinte/water.js';
import { pruneAndTrim, wayLines, type GrowthState } from '../../../src/growth/index.js';
import { FeatureIndex, legal, type Feature } from '../../../src/growth/legality.js';
import { growStreets, growthRules, joinStanding, joinState, type GrownStreet } from '../../../src/growth/proposals.js';
import { fixtureGrown, GROUND, handCase, lay, P, polyLength, roleEdges, scripted, segs, squareArena, strayArms, tables, unnamedPairs } from './support.js';
import { throughS5 } from './through.js';

type Pt = readonly [number, number];
type Other = readonly [Id, Way['class'], readonly Pt[], ('setback' | 'ring' | 'reservation')?];
const wayOf = (id: Id, cls: Way['class']): Way => ({ id, class: cls, spine: { role: 'way', entity: id }, width: 600 as Way['width'], from: { kind: 'junction', id: 'junction:98' }, to: { kind: 'junction', id: 'junction:99' }, growthStage: 1, epoch: 0, provisional: false, lifecycle: generated(0) });
/** way:20 going north from (0, 0) on way:0 in steps of 25 + 15 u m, or the lanes given, then the trim and the prune: streets, junctions behind the first, rungs. */
function grown(others: readonly Other[], o: { u?: number; max?: number; clear?: number; lanes?: readonly (readonly [Id, readonly Pt[]])[]; closed?: (junctions: string[], rows: number[]) => void } = {}): { streets: unknown[]; met: unknown[]; rungs: number; stray: string[] } {
  const edge = [P(-30_000, -20_000), P(30_000, -20_000), P(30_000, 9_000), P(-30_000, 9_000)];
  const { k, area } = handCase('ribbon');
  const features: Feature[] = [...area.features.filter((f) => f.kind === 'way'), ...segs(edge, true).map(([a, b]): Feature => ({ a, b, kind: 'boundary' }))];
  for (const [id, cls, l, kind] of others) {
    const pts = l.map(([x, y]) => P(x, y));
    // a reservation is read by the legality alone, and draws no vertex to it
    if (kind !== 'reservation') lay(k, pts, kind === 'setback' ? 'setback' : 'way', id, kind === 'ring');
    for (const [a, b] of segs(pts, kind === 'ring')) features.push(kind === 'setback' ? { a, b, kind: 'band' } : kind === 'reservation' ? { a, b, kind } : { a, b, kind: 'way', way: id, cls });
  }
  const still = scripted([0], [o.u ?? 0.5]);
  const rules = { ...area.rules, legality: { ...area.rules.legality, bias: false, clearanceCm: () => o.clear ?? 100 } };
  const lanes = o.lanes?.map(([way, l]) => ({ kind: 'close' as never, way, line: l.map(([x, y]) => P(x, y)) }));
  const r = growStreets(k, { ...area, k: 3, rules, features, seeds: lanes === undefined ? [{ at: P(0, 0), way: 'way:0', along: { x: 1, y: 0 }, side: 1 }] : [], ...(lanes === undefined ? {} : { lanes }), maxSegments: o.max ?? 2, firstWay: 20, firstJunction: 0 }, { heading: still, retry: still, curvature: still, branch: scripted([0], [0.99]) });
  if (!r.ok) throw new Error(r.code);
  // as S5c's own batch closes: its junctions with their arms, and on how many vertices the row of each number stands
  o.closed?.(r.value.junctions.map((j) => `${j.id} ${j.kind} ${j.arms.join(' ')}`), [0, 1, 2, 3].map((n) => k.resolve({ role: 'junction', entity: `junction:${String(n)}`, ordinal: 0 }, GROUND)).map((q) => (q.view === 'vertices' ? q.vertices.length : 0)));
  const state = {
    kernel: k, key: GROUND, slice: { site: { tables, rung: 'CITY' } },
    stages: [{ k: 1, regime: 'dense_core', walled: true, boundary: null }, { k: 2, regime: 'walled_rings', walled: true, boundary: null }, { k: 3, regime: 'ribbon', walled: false, boundary: { set: { outline: edge } } }],
    ways: [wayOf('way:0', 'primary'), ...others.filter((w) => w[3] === undefined || w[3] === 'ring').map(([id, cls]) => wayOf(id, cls))],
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
    // the ways given cross each other too, and no junction is laid there: the pairs asked are those of a street laid here
    stray: [...strayArms(state), ...unnamedPairs(state).filter((l) => /way:2\d/.test(l))],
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
    // a ring has no tip: its first vertex is a corner like any, as laid (west of the street) and as the arena reads it (east of it)
    for (const [x, far, low] of [[-10, -6_000, 1_500], [10, 6_000, 2_100]] as const) expect.soft(grown([['way:10', 'secondary', [[x, 2_000], [far, 2_500], [far, low]], 'ring']]).met).toEqual([`X way:10 way:20 ${String(x)},2000`]);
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

describe('the users of a junction that loses its arms', () => {
  // way:20 comes up to (0, 0), where way:3 and way:4 pass; way:21 ends 20 m beside it, though its `to` is the junction there: S5c
  // leaves no such street, and with fewer than two arms left two streets on one junction differ in nothing else
  const at = (id: Id, x: number): Junction => ({ id, vertex: { role: 'junction', entity: id, ordinal: 0 }, arms: x === 0 ? [] : ['way:21'], kind: 'end', lifecycle: generated(0) });
  const case2 = (arms: readonly Id[], own: readonly (readonly Id[])[]): { read: () => unknown } => {
    const { k } = squareArena();
    lay(k, [P(-5_000, 0), P(0, 0), P(5_000, 0)], 'way', 'way:3');
    lay(k, [P(-5_000, 5_000), P(0, 0), P(5_000, -5_000)], 'way', 'way:4');
    lay(k, [P(0, -4_000), P(0, 0)], 'way', 'way:20');
    lay(k, [P(2_000, -4_000), P(2_000, -500)], 'way', 'way:21');
    const rows: [Id, LatticePoint, LatticePoint][] = [['junction:1', P(0, -4_000), P(0, 0)], ['junction:2', P(2_000, -4_000), P(2_000, -500)], ['junction:3', P(0, 0), P(0, -4_000)], ...own.map((_, i): [Id, LatticePoint, LatticePoint] => [`junction:${String(4 + i)}`, P(0, 0), P(0, -4_000)])];
    const street = (id: Id, from: Id): GrownStreet => ({ way: { ...wayOf(id, 'lane'), from: { kind: 'junction', id: from }, to: { kind: 'junction', id: 'junction:3' } }, lineage: '' as never, index: 0, proposal: 0, parent: 'way:0', points: [], ends: 'T', meets: 'way:9', provisional: false });
    const streets = [street('way:20', 'junction:1'), street('way:21', 'junction:2')];
    const rec = { streets, junctions: [{ ...at('junction:3', 0), arms: arms.slice(), kind: 'T' as const }] };
    const state: Junction[] = own.map((a, i) => ({ ...at(`junction:${String(4 + i)}`, 0), arms: a.slice(), kind: 'T' as const }));
    const done = k.tx({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: 5 as never }, stage: 5 as never, rederivesFrom: 5 as never, workLimit: 10_000_000 }, (o) => {
      const p = k.plat(GROUND);
      for (const [id, v] of rows) {
        const h = [...Array(2 * p.slots.pair.top).keys()].find((e) => { const a = p.halfEdges.origin[e]; return p.vertices.x[a] === v.x && p.vertices.y[a] === v.y; });
        const q = k.geom.splitThrough(o, h as never, v, { role: 'junction', entity: id, ordinal: 0 });
        if (!q.ok) return q;
      }
      const swap = (j: Junction): void => { rec.junctions = rec.junctions.map((x) => (x.id === j.id ? (j as never) : x)); };
      joinStanding(k, GROUND, rec, { all: () => [...state, ...rec.junctions], set: swap, drop: (j) => { rec.junctions = rec.junctions.filter((x) => x.id !== j.id); }, add: () => null });
      return { ok: true, value: null } as never;
    });
    if (!done.ok) throw new Error(`${done.code} ${done.detail}`);
    return { read: () => [streets.map((s) => [s.way.id, s.ends, s.meets, s.way.to.kind === 'junction' ? s.way.to.id : null]), rec.junctions.map((j) => [j.id, j.kind, j.arms])] };
  };
  it('are asked each for itself: one goes to a junction of its own on the vertex, the other keeps the junction that it has', () => {
    // junction:3 names way:20 and way:21, which does not pass (0, 0); way:20 has junction:5 there, and way:3 and way:4 one without it
    // (`joinEnds` makes that end the T of way:21 and the way that stands there)
    expect(case2(['way:20', 'way:21'], [['way:3', 'way:4'], ['way:20', 'way:4'], ['way:20', 'way:3']]).read()).toEqual([
      [['way:20', 'T', 'way:4', 'junction:5'], ['way:21', 'T', 'way:20', 'junction:3']],
      [['junction:3', 'T', ['way:20', 'way:21']]],
    ]);
  });
  it('a junction with two arms left keeps them, its kind and its users', () => {
    expect(case2(['way:20', 'way:21', 'way:3'], [['way:20', 'way:4'], ['way:3', 'way:4']]).read()).toEqual([
      [['way:20', 'T', 'way:9', 'junction:3'], ['way:21', 'T', 'way:9', 'junction:3']],
      [['junction:3', 'T', ['way:20', 'way:3']]],
    ]);
  });
});

describe('a T that the insertion lays before the step’s crossing', () => {
  it('is none: the street ends on the way that it was to cross, its `to` the last vertex of its line', () => {
    // asked: way:3 crossed at (0, 2 085), way:4 joined at (0, 2 126); the T is laid at 2 060, where way:4 does not stand
    let closed: unknown[] = [];
    expect(grown([['way:3', 'secondary', [[-3_000, 4_645], [3_000, -475]]], ['way:4', 'primary', [[-425, 2_475], [3_000, -335]]]], { max: 1, closed: (...c) => { closed = c; } })).toEqual({ streets: [['way:20', 'T', 'way:3', '0,2085', '0,0 0,2060 0,2085']], met: ['T way:20 way:3 0,2085'], rungs: 0, stray: [] });
    // S5c's own batch leaves neither the record nor the row of the T taken back
    expect(closed).toEqual([['junction:0 T way:0 way:20', 'junction:1 T way:20 way:3'], [1, 1, 0, 0]]);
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
  it('whatever stops it, exactly the attraction distance counted: a reservation 26 and 27 cm behind the vertex laid', () => {
    const at = (d: number): unknown[] => [grown([['way:9', 'lane', [[-20_000, 3_250 + d], [20_000, 3_250 + d]], 'reservation']])].map((g) => [g.streets, g.rungs]);
    expect(at(26)).toEqual([[[['way:20', 'dead', null, '0,3250', '0,0 0,3250']], 0]]);
    // a centimetre more and the kernel is asked, twice, and refuses so short a step: the same street, two rungs (N-s11-4)
    expect(at(27)).toEqual([[[['way:20', 'dead', null, '0,3250', '0,0 0,3250']], 2]]);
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
    // (the end's own foot, the tip at (2 700, 700), would leave the start at the legal angle, and is not tried)
    expect.soft(judged(3_000, [near, ['way:5', 'lane', [[0, 0], [1_357, 1_744]]]])).toEqual([null, null, 3_000, 0]);
    // a way with no square foot: the end's own foot is its tip, 15 degrees up; a lane 46 and one 29 degrees beside that line
    const tip = ['way:4', 'primary', [[2_600, 700], [2_600, 6_000]]] as const;
    expect.soft(judged(3_000, [tip])).toEqual(['T', 'way:4', 2_600, 700]);
    expect.soft(judged(3_000, [tip, ['way:5', 'lane', [[0, 0], [970, 1_750]]]])).toEqual(['T', 'way:4', 2_600, 700]);
    expect.soft(judged(3_000, [tip, ['way:5', 'lane', [[0, 0], [1_440, 1_390]]]])).toEqual([null, null, 3_000, 0]);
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
  it('of a deflected step falls back to the deflected step’s own line, and only once', () => {
    // way:6 beside the start turns the step by 2.7 degrees; way:5 lies beside the leg to way:4's tip
    const ways = [['way:6', 'lane', [[-70, 40], [730, 470]]], ['way:3', 'lane', [[1_600, 2_000], [1_600, -2_000]]], ['way:4', 'primary', [[3_020, 330], [3_020, 5_000]]]] as const;
    const five = ['way:5', 'lane', [[1_880, 150], [2_460, 270]]] as const;
    expect.soft(judged(3_000, ways)).toEqual(['T', 'way:4', 3_020, 330, 'way:3']);
    expect.soft(judged(3_000, [...ways, five])).toEqual([null, null, 2_997, -144, 'way:3']);
    expect.soft(judged(3_000, [...ways, five, ['way:7', 'lane', [[2_000, -190], [2_500, -190]]]])).toBe('parallel');
  });
  it('of a meeting, its square foot is sought no farther than what is left behind the crossing (N-s10c-1)', () => {
    expect(judged(3_000, [['way:3', 'lane', [[2_000, 9_000], [2_000, -9_000]]], ['way:9', 'primary', [[3_124, 440], [2_500, -84], [3_224, -69], [3_055, -697]]]])).toEqual(['T', 'way:9', 2_600, 0, 'way:3']);
  });
});

describe('the towns that showed the faults', () => {
  const LIMIT = { timeout: 120_000 };
  /** The base product through S5, whose junctions `throughS5` has asked for stray arms and unnamed pairs. */
  const town = (bp: typeof FLAT_BLUEPRINT, seed: number): GrowthState => throughS5(bp, seed).model.data.get('s5.growth' as never) as GrowthState;
  const on = (s: GrowthState, x: number, y: number): string[] => {
    const p = s.kernel.plat(s.key).vertices;
    return s.junctions.filter((j) => { const r = s.kernel.resolve(j.vertex, s.key); return r.view === 'vertices' && r.vertices.some((v) => p.x[v] === x && p.y[v] === y); }).map((j) => `${j.kind} ${j.arms.join(' ')}`).sort();
  };
  /** The pairs of ways with a common piece longer than a metre. */
  const covered = (s: GrowthState): string[] => {
    const by = new Map<string, Id[]>();
    for (const [w, edges] of roleEdges(s.kernel.plat(s.key), 'way')) for (const e of edges) { const key = e.map((q) => `${String(q.x)},${String(q.y)}`).sort().join(' '); by.set(key, [...(by.get(key) ?? []), w]); }
    const cm = new Map<string, number>();
    for (const [key, ws] of by) if (ws.length > 1) { const pair = ws.sort().join(' '); cm.set(pair, (cm.get(pair) ?? 0) + polyLength(key.split(' ').map((q) => { const [x, y] = q.split(',').map(Number); return { x, y }; }))); }
    return [...cm].filter(([, l]) => l > 100).map(([pair, l]) => `${pair} ${String(Math.round(l))}`);
  };
  /** The dead ends that nothing else meets, shorter than their corridor is wide. */
  const stubs = (s: GrowthState): Id[] =>
    wayLines(s.kernel, s.ways.filter((w) => w.class === 'secondary' || w.class === 'lane').map((w) => w.id), s.key)
      .filter((l) => l.runs.length === 1 && polyLength(l.runs[0].points) < Number(s.ways.find((w) => w.id === l.way)?.width) && s.junctions.filter((j) => j.arms.includes(l.way)).length <= 2 && s.junctions.some((j) => j.kind === 'end' && j.arms.includes(l.way)))
      .map((l) => l.way);

  it('no street lies on another: flat 17 and river 5', LIMIT, () => {
    const flat = town(FLAT_BLUEPRINT, 17);
    expect.soft(covered(flat)).toEqual([]);
    // way:246 left way:169's knot and lay on it to way:167
    expect.soft(on(flat, 157_319, -118_470)).toEqual(['T way:167 way:169']);
    expect.soft(covered(town(RIVER_BLUEPRINT, 5))).toEqual([]);
  });
  it('every pair on a vertex is named, no arm stands beside it: flat 8, 18 and 149, plain 24', LIMIT, () => {
    expect.soft(on(town(FLAT_BLUEPRINT, 8), 113_049, 50_146)).toEqual(['T way:112 way:261', 'T way:112 way:49', 'T way:261 way:49']);
    expect.soft(on(town(FLAT_BLUEPRINT, 18), -63_567, 19_455)).toEqual(['X way:11 way:116']);
    const s = town(FLAT_BLUEPRINT, 149);
    expect.soft([on(s, 13_207, -161_728), on(s, 13_242, -161_734)]).toEqual([[], ['X way:183 way:185']]);
    // the lane of 1.61 m beside the stage's edge
    expect.soft(stubs(s)).toEqual([]);
    expect.soft(on(fixtureGrown(24).run.state, 107_037, -13_268)).toHaveLength(1);
  });
  it('a lane shorter than its corridor is wide goes: flat 15 `way:246`, flat 54 `way:225`, river 17 `way:264`', LIMIT, () => {
    for (const [bp, seed, id] of [[FLAT_BLUEPRINT, 15, 'way:246'], [FLAT_BLUEPRINT, 54, 'way:225'], [RIVER_BLUEPRINT, 17, 'way:264']] as const) {
      const s = town(bp, seed);
      expect.soft([seed, s.ways.some((w) => w.id === id), s.junctions.filter((j) => j.arms.includes(id)), stubs(s)]).toEqual([seed, false, [], []]);
    }
  });
});
