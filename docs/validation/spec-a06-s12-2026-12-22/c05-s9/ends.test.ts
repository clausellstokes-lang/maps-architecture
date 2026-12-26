// Where a street's walk stops (M0-c-05 S9; Q276): the street ends on the last vertex of its line in the arena, wherever the
// insertion laid the point its last step asked for (§3.6), and a junction stands there that names it. Every state is one S5c's
// own batch lays on a hand area: one straight street going north from (0, 0), steps of 32.5 m, one other line laid before it.
import { describe, expect, it } from 'vitest';
import { err, type HalfEdgeId, type Kernel, type LatticePoint } from '@plat/kernel';
import type { Id } from '@plat/model';
import type { Feature } from '../../../src/growth/legality.js';
import { wayLines } from '../../../src/growth/index.js';
import { growStreets, type GrowthSeed, type S5cRecord } from '../../../src/growth/proposals.js';
import { GROUND, handCase, lay, P, scripted, segDist, segs } from './support.js';

type Pt = readonly [number, number];
type Line = readonly ['way' | 'setback', Id, readonly Pt[]];

/** What a state changes beside its lines. */
interface More {
  /** The side of way:0 the street leaves (+1 north unless given). */
  readonly side?: 1 | -1;
  /** A junction standing on a way; offered to the snap as growthArea offers a T, an X and a Y, or not, as an `end`, a gate and a square. */
  readonly standing?: { readonly id: Id; readonly way: Id; readonly at: LatticePoint; readonly offered: boolean };
  /** Seeds after the street's own. */
  readonly seeds?: readonly GrowthSeed[];
  readonly maxSegments?: number;
  /** The destination bias (on, as the regime has it, unless given). */
  readonly bias?: boolean;
  /** The kernel growth reads (the arena's own unless given). */
  readonly through?: (k: Kernel) => Kernel;
}

/** A junction's row on a way's line, the edge split there (§3.4), as the T of an earlier street stands on it. */
function markAt(k: Kernel, way: Id, at: LatticePoint, id: Id): void {
  const r = k.tx({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: 4 as never }, stage: 4 as never, rederivesFrom: 4 as never, workLimit: 10_000_000 }, (o) => {
    const run = wayLines(k, [way], GROUND)[0].runs[0];
    const i = run.halfEdges.findIndex((_, e) => segDist(at, run.points[e], run.points[e + 1]) < 1);
    return k.geom.splitThrough(o, run.halfEdges[i] as HalfEdgeId, at, { role: 'junction', entity: id, ordinal: 0 });
  });
  if (!r.ok) throw new Error(`markAt: ${r.code} ${r.detail}`);
}

/** The street way:20 grown from (0, 0) beside the lines given. */
function grown(lines: readonly Line[], more: More = {}): { k: Kernel; rec: S5cRecord } {
  const { k, area } = handCase('dense_core', { seeds: [0] });
  const features: Feature[] = area.features.slice();
  for (const [role, id, l] of lines) {
    const pts = l.map(([x, y]) => P(x, y));
    lay(k, pts, role, id);
    for (const [a, b] of segs(pts)) features.push(role === 'way' ? { a, b, kind: 'way', way: id, cls: 'secondary' } : { a, b, kind: 'band' });
  }
  const j = more.standing;
  if (j !== undefined) markAt(k, j.way, j.at, j.id);
  const still = scripted([0], [0.5]);
  const seeds = [...area.seeds.map((q) => ({ ...q, side: more.side ?? q.side })), ...(more.seeds ?? [])];
  const rules = { ...area.rules, legality: { ...area.rules.legality, bias: more.bias ?? area.rules.legality.bias } };
  const at = { ...area, rules, features, seeds, junctions: j?.offered === true ? [j] : [], maxSegments: more.maxSegments ?? area.maxSegments, firstWay: 20, firstJunction: 0 };
  const r = growStreets(more.through?.(k) ?? k, at, { heading: still, retry: still, curvature: still, branch: scripted([0], [0.99]) });
  if (!r.ok) throw new Error(r.code);
  return { k, rec: r.value };
}
/** The street's line in the arena, from (0, 0); how it ended; the record's junctions, each on the vertex its row stands on. */
function read({ k, rec }: { k: Kernel; rec: S5cRecord }): { line: Pt[]; ends: unknown; junctions: unknown[] } {
  const s = rec.streets[0];
  const v = k.plat(GROUND).vertices;
  const line = wayLines(k, [s.way.id], GROUND)[0].runs.flatMap((r) => r.points.map((q): Pt => [q.x, q.y]));
  // a street going south is stored end first
  if (line[0][1] !== 0) line.reverse();
  return {
    line,
    ends: [s.ends, s.meets, s.way.to.kind === 'junction' ? s.way.to.id : s.way.to.kind],
    junctions: rec.junctions.map((j) => {
      const r = k.resolve(j.vertex, GROUND);
      return `${j.id} ${j.kind} [${j.arms.join(' ')}] ${r.view === 'vertices' ? r.vertices.map((i) => `${String(v.x[i])},${String(v.y[i])}`).join(' ') : ''}`;
    }),
  };
}
const ORIGIN = 'junction:0 T [way:0 way:20] 0,0';
/** A way the street's second step would run beside: that step is refused. */
const BESIDE: Line = ['way', 'way:6', [[1_000, 11_600], [1_000, 23_250]]];

describe('a street whose walk stops ends on the vertex the insertion laid its last point on', () => {
  it.each([
    ['5 cm', 1, 3_255],
    ['24 cm', 1, 3_274],
    ['5 cm', -1, -3_255],
  ] as const)('the wall’s setback line %s ahead (side %i) takes it: an `end` junction on the line', (_w, side, y) => {
    const g = grown([['setback', 'enceinte:2', [[-20_000, y], [20_000, y]]]], { side });
    expect(g.rec.streets[0].points.map((q) => [q.x, q.y])).toEqual([[0, 0], [0, side * 3_250]]);
    expect(read(g)).toEqual({ line: [[0, 0], [0, y]], ends: ['dead', null, 'junction:1'], junctions: [ORIGIN, `junction:1 end [way:20] 0,${String(y)}`] });
    expect(g.rec.intermediates).toEqual({});
  });

  it('10 cm beyond a way that then runs beside it, it goes back on its crossing: it never crossed, and ends there in a T', () => {
    const g = grown([['way', 'way:9', [[-20_000, 3_240], [500, 3_240], [500, 20_000]]]]);
    expect(g.rec.streets[0].points.map((q) => [q.x, q.y])).toEqual([[0, 0], [0, 3_240], [0, 3_250]]);
    expect(read(g)).toEqual({ line: [[0, 0], [0, 3_240]], ends: ['T', 'way:9', 'junction:1'], junctions: [ORIGIN, 'junction:1 T [way:20 way:9] 0,3240'] });
    expect(g.rec.intermediates).toEqual({});
  });

  it('on the crossed way, 28 cm along it from the crossing: a T of its own with that way', () => {
    const g = grown([['way', 'way:9', [[-6_428, -4_448], [1_000, 4_405], [1_000, 20_000]]]]);
    expect(g.rec.streets[0].points.map((q) => [q.x, q.y])).toEqual([[0, 0], [0, 3_213], [0, 3_250]]);
    expect(read(g)).toEqual({ line: [[0, 0], [0, 3_213], [18, 3_235]], ends: ['T', 'way:9', 'junction:2'], junctions: [ORIGIN, 'junction:1 X [way:20 way:9] 0,3213', 'junction:2 T [way:20 way:9] 18,3235'] });
    expect(g.rec.intermediates).toEqual({});
  });

  it('that T is offered to the snap as every T is: a street that ends there later is its third arm', () => {
    // way:21 comes south-east off way:7, no bias, and its third step ends there, after way:20's walk has stopped
    const lines: Line[] = [['way', 'way:9', [[-6_428, -4_448], [1_000, 4_405], [1_000, 20_000]]], ['way', 'way:7', [[-9_876, 7_129], [-3_876, 13_129]]]];
    const g = grown(lines, { bias: false, seeds: [{ at: P(-6_876, 10_129), way: 'way:7', along: { x: Math.SQRT1_2, y: Math.SQRT1_2 }, side: -1 }] });
    expect(g.rec.streets.map((s) => [s.way.id, s.ends, s.meets, s.way.to])).toEqual([
      ['way:20', 'T', 'way:9', { kind: 'junction', id: 'junction:3' }],
      ['way:21', 'snap', 'junction:3', { kind: 'junction', id: 'junction:3' }],
    ]);
    expect(read(g).junctions).toEqual([ORIGIN, 'junction:1 X [way:20 way:9] 0,3213', 'junction:2 T [way:21 way:7] -6876,10129', 'junction:3 T [way:20 way:21 way:9] 18,3235']);
  });

  it('on a vertex where two other ways meet in a junction of theirs: a T of its own beside it, as a step that ends there takes', () => {
    // way:7 and way:8 leave (15, 3 260), 60 cm beyond way:9, which the step crosses; its end is laid on that vertex (the first by id is named)
    const lines: Line[] = [['way', 'way:9', [[-20_000, 3_200], [20_000, 3_200]]], ['way', 'way:8', [[15, 3_260], [20_000, 3_260]]], ['way', 'way:7', [[15, 3_260], [9_015, 12_260]]], BESIDE];
    const g = grown(lines, { standing: { id: 'junction:90', way: 'way:7', at: P(15, 3_260), offered: false } });
    expect(read(g)).toEqual({ line: [[0, 0], [0, 3_200], [15, 3_260]], ends: ['T', 'way:7', 'junction:2'], junctions: [ORIGIN, 'junction:1 X [way:20 way:9] 0,3200', 'junction:2 T [way:20 way:7] 15,3260'] });
  });

  it('on a vertex where another street already ended on it: that T stays, and the end takes an `end` junction beside it', () => {
    // way:21 comes south-west off way:9 and ends on way:20's tip
    const diagonal = { at: P(4_596, 7_946), way: 'way:9', along: { x: -Math.SQRT1_2, y: Math.SQRT1_2 }, side: 1 } as const;
    const g = grown([['way', 'way:9', [[13_596, -1_054], [2_596, 9_946]]], BESIDE], { seeds: [diagonal] });
    expect(read(g)).toEqual({ line: [[0, 0], [0, 3_250]], ends: ['dead', null, 'junction:3'], junctions: [ORIGIN, 'junction:1 T [way:21 way:9] 4596,7946', 'junction:2 T [way:20 way:21] 0,3250', 'junction:3 end [way:20] 0,3250'] });
  });

  it('its segments run out on a way it then never crosses: the crossing is the T it ends in', () => {
    const g = grown([['way', 'way:9', [[-20_000, 3_240], [20_000, 3_240]]]], { maxSegments: 1 });
    expect(read(g)).toEqual({ line: [[0, 0], [0, 3_240]], ends: ['T', 'way:9', 'junction:1'], junctions: [ORIGIN, 'junction:1 T [way:20 way:9] 0,3240'] });
  });

  it('an end the kernel will not mark (planted) leaves a bearing for `to`, counted under `intermediates`, and the street stands', () => {
    const g = grown([['setback', 'enceinte:2', [[-20_000, 3_255], [20_000, 3_255]]]], { through: (k) => Object.create(k, { geom: { value: { ...k.geom, splitThrough: () => err('E_WORK_LIMIT', 'planted') } } }) as Kernel });
    expect(read(g)).toEqual({ line: [[0, 0], [0, 3_255]], ends: ['dead', null, 'bearing'], junctions: [ORIGIN] });
    expect(g.rec.intermediates).toEqual({ W_END_UNMARKED: 1 });
  });
});

describe('a crossing the lattice puts on the step’s own last point is a crossing', () => {
  // way:9 passes half a centimetre below (0, 3 250), where the first step ends
  it('the walk goes on: an X there', () => {
    const g = grown([['way', 'way:9', [[-20_000, 3_249], [20_000, 3_250]]]]);
    expect(g.rec.steps.accepted).toBe(13);
    expect(read(g).junctions).toEqual([ORIGIN, 'junction:1 X [way:20 way:9] 0,3250', 'junction:2 end [way:20] 0,40000']);
  });
  it('the walk stops there: a T', () => {
    const g = grown([['way', 'way:9', [[-20_000, 3_249], [1_000, 3_250], [1_000, 20_000]]]]);
    expect(read(g)).toEqual({ line: [[0, 0], [0, 3_250]], ends: ['T', 'way:9', 'junction:1'], junctions: [ORIGIN, 'junction:1 T [way:20 way:9] 0,3250'] });
  });
  it('the step ends on a junction standing there (a snap): that junction takes it, no X beside it', () => {
    // the T of an earlier street on way:9: the line as the index holds it passes half a centimetre short of its vertex
    const g = grown([['way', 'way:9', [[-20_000, 3_249], [20_000, 3_250]]]], { standing: { id: 'junction:90', way: 'way:9', at: P(0, 3_250), offered: true } });
    expect(read(g)).toEqual({ line: [[0, 0], [0, 3_250]], ends: ['snap', 'junction:90', 'junction:90'], junctions: [ORIGIN] });
  });
});

describe('a crossing on whose vertex one of its two ways starts or stops is a T', () => {
  it.each([
    ['the way it crosses stops 5 cm beyond', [['way', 'way:9', [[-20_000, 1_000], [5, 1_000]]]], [ORIGIN, 'junction:1 T [way:20 way:9] 5,1000', 'junction:2 end [way:20] 0,40000']],
    ['the street starts 5 cm before it', [['way', 'way:9', [[-20_010, -10_000], [19_990, 10_000]]]], ['junction:0 T [way:0 way:20] -10,0', 'junction:1 T [way:20 way:9] -10,0', 'junction:2 end [way:20] 0,40000']],
    ['the street stops 10 cm beyond it, on the wall’s setback line', [['way', 'way:9', [[-20_000, -6_760], [20_000, 13_240]]], ['setback', 'enceinte:2', [[-20_000, 3_250], [20_000, 3_250]]]], [ORIGIN, 'junction:1 T [way:20 way:9] 20,3250', 'junction:2 end [way:20] 20,3250']],
  ] as const satisfies readonly (readonly [string, readonly Line[], readonly string[]])[])('%s', (_w, lines, junctions) => {
    expect(read(grown(lines)).junctions).toEqual(junctions);
  });
});
