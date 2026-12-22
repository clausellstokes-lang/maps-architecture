// The standing half of "an `end` row is no place to join" (the closing note N-s6c-1; hardening round S7; C-0254 (3), (5)).
// A step snaps to a junction of its own batch (`trim.test.ts`'s last hand case holds that an `end` row is none) or to one
// that stood before it, which `growthArea` lists: the T, X and Y rows inside the stage's region. A dead end an earlier
// batch left, a gate and a square are not listed, so no street is drawn to one. Pinned on a state built by hand: the list
// by id, one row of every kind, each on a live vertex inside the region; and what the list decides, a step that ends
// within the snap reach of that dead end.
import { describe, expect, it } from 'vitest';
import type { Kernel, LatticePoint } from '@plat/kernel';
import type { Id, Junction, Way } from '@plat/model';
import { generated } from '../../../src/enceinte/water.js';
import type { GrowthState } from '../../../src/growth/index.js';
import { growStreets, growthArea, joinState, type GrownStreet, type GrowthArea } from '../../../src/growth/proposals.js';
import { GROUND, P, scripted, squareArena, tables } from './support.js';

/** A step of the ribbon's secondaries at the middle of their range (cm): the length the scripted streams draw. */
const [LO, HI] = tables.table('regimes').pair('growth', 'stepM.secondary');
const L = Math.round((LO + HI) * 50);

/** An L1 way with a junction row on its vertex at each index of `knots`. */
function layKnotted(k: Kernel, pts: readonly LatticePoint[], way: Id, knots: Readonly<Record<number, Id>>): void {
  const r = k.tx({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: 4 as never }, stage: 4 as never, rederivesFrom: 4 as never, workLimit: 10_000_000 }, (o) =>
    k.geom.insertChain(o, pts, [{ role: 'way', entity: way }], 'mandatory', { pinned: pts.map((_, i) => i), knots: Object.entries(knots).map(([i, entity]) => ({ index: Number(i), role: 'junction', ordinal: 0, entity })) }),
  );
  if (!r.ok) throw new Error(`layKnotted: ${r.code} ${r.detail}`);
}

/**
 * The ribbon's stage 1, unwalled, its boundary the square ±400 m: the arterial `way:10` along y = 0 and the secondary
 * `way:3` an earlier batch left, north from (0, 0) to its end at (0, `L`). One row of each kind stands on a vertex of
 * them: at way:3's foot a T, at its end `junction:1` (kind `endKind`), and an X, a Y, a gate and a square along way:10,
 * with one more T on way:10 beyond the boundary.
 */
function standing(endKind: Junction['kind']): { state: GrowthState; k: Kernel; at: Map<Id, LatticePoint> } {
  const { k } = squareArena();
  const rows: [Id, Junction['kind'], Id[], LatticePoint][] = [
    ['junction:0', 'T', ['way:10', 'way:3'], P(0, 0)],
    ['junction:1', endKind, ['way:3'], P(0, L)],
    ['junction:2', 'X', ['way:10'], P(-10_000, 0)],
    ['junction:3', 'Y', ['way:10'], P(-20_000, 0)],
    ['junction:4', 'gate', ['way:10'], P(20_000, 0)],
    ['junction:5', 'square', ['way:10'], P(30_000, 0)],
    ['junction:6', 'T', ['way:10'], P(50_000, 0)],
  ];
  layKnotted(k, [P(-60_000, 0), P(-20_000, 0), P(-10_000, 0), P(0, 0), P(20_000, 0), P(30_000, 0), P(50_000, 0), P(60_000, 0)], 'way:10', { 1: 'junction:3', 2: 'junction:2', 3: 'junction:0', 4: 'junction:4', 5: 'junction:5', 6: 'junction:6' });
  layKnotted(k, [P(0, 0), P(0, L)], 'way:3', { 1: 'junction:1' });
  const wayOf = (id: Id, cls: Way['class'], from: Id, to: Id): Way => ({ id, class: cls, spine: { role: 'way', entity: id }, width: 600 as Way['width'], from: { kind: 'junction', id: from }, to: { kind: 'junction', id: to }, growthStage: 1, epoch: 0, provisional: false, lifecycle: generated(0) });
  const outline = [P(-40_000, -40_000), P(40_000, -40_000), P(40_000, 40_000), P(-40_000, 40_000)];
  const state = {
    kernel: k,
    key: GROUND,
    slice: { site: { tables, rung: 'CITY' }, lattice: { costs: { water: { faces: [] } } }, plaza: { ring: [] } },
    stages: [{ k: 1, regime: 'ribbon', walled: false, wall: null, gates: [], boundary: { set: { outline }, addedCm2: 80_000 * 80_000 } }],
    ways: [wayOf('way:10', 'primary', 'junction:8', 'junction:9'), wayOf('way:3', 'secondary', 'junction:0', 'junction:1')],
    junctions: rows.map(([id, kind, arms]): Junction => ({ id, vertex: { role: 'junction', entity: id, ordinal: 0 }, arms, kind, lifecycle: generated(0) })),
  } as unknown as GrowthState;
  return { state, k, at: new Map(rows.map(([id, , , p]) => [id, p])) };
}

/**
 * One street of one step grown on the area: from (0.8 L, 0), square to an arterial bearing 45° there, so its step ends
 * (0.8 − √½) L east and √½ L north of the foot of `way:3` — short of its end, and within the snap reach of it.
 */
function oneStep(k: Kernel, area: GrowthArea, state: GrowthState): GrownStreet {
  const still = scripted([0], [0.5]);
  const seeds = [{ at: P(Math.round(0.8 * L), 0), way: 'way:10', along: { x: Math.SQRT1_2, y: Math.SQRT1_2 }, side: 1 as const }];
  const r = growStreets(k, { ...area, seeds, maxSegments: 1 }, { heading: still, retry: still, curvature: still, branch: still });
  if (!r.ok) throw new Error(`oneStep: ${r.code} ${r.detail}`);
  joinState(state, r.value);
  expect(r.value.streets.length).toBe(1);
  return r.value.streets[0];
}

describe('the standing junctions a step may snap to (growthArea; N-s6c-1)', () => {
  it('are the T, X and Y rows inside the region: a standing `end` row, a gate and a square are not among them', () => {
    const { state, k, at } = standing('end');
    // Every row, listed or not, stands on a live vertex where the case put it; all but the last T's lie inside the region.
    const p = k.plat(GROUND);
    for (const j of state.junctions) {
      const r = k.resolve(j.vertex, GROUND);
      const v = r.view === 'vertices' ? r.vertices[0] : undefined;
      expect(v, j.id).toBeDefined();
      if (v !== undefined) expect(P(p.vertices.x[v], p.vertices.y[v]), j.id).toEqual(at.get(j.id));
    }
    expect(state.junctions.map((j) => j.kind)).toEqual(['T', 'end', 'X', 'Y', 'gate', 'square', 'T']);
    const area = growthArea(state, 1);
    expect(area.junctions).toEqual(['junction:0', 'junction:2', 'junction:3'].map((id) => ({ id, at: at.get(id) })));
  });

  it('a step that ends within the snap reach of a standing dead end joins its street at the foot, short of the end; the `end` row keeps its one arm', () => {
    const { state, k } = standing('end');
    const area = growthArea(state, 1);
    // The step's own end: within 0.35 L of the dead end.
    expect(Math.hypot((0.8 - Math.SQRT1_2) * L, (1 - Math.SQRT1_2) * L)).toBeLessThan(area.rules.legality.snapShare * L);
    const s = oneStep(k, area, state);
    expect([s.ends, s.meets]).toEqual(['T', 'way:3']);
    const end = s.points[s.points.length - 1];
    expect(end.x).toBe(0);
    expect(end.y).toBeGreaterThan(0);
    expect(end.y).toBeLessThan(0.75 * L);
    expect(state.junctions.find((j) => j.id === 'junction:1')).toMatchObject({ kind: 'end', arms: ['way:3'] });
  });

  it('the control: the same row as a T draws the same step to it', () => {
    const { state, k, at } = standing('T');
    const s = oneStep(k, growthArea(state, 1), state);
    // The step runs to the listed junction, where it meets `way:3` at its last vertex: so the case above tells the lists apart.
    expect(s.points[s.points.length - 1]).toEqual(at.get('junction:1'));
  });
});
