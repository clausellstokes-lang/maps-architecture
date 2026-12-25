// Queue row Q189 (a), the closing note N-s3c-5 (hardening round S4; J264, J290, N-58): a provisional street whose first
// exit from the unwalled stage's boundary lies on its last segment within the kernel's `attractCm` (26 cm) of its own end
// has nothing to trim — §3.6's placement (step 2) lands the cut on the end vertex itself. The trim asked `removeEdges` for
// the stretch from that vertex to itself, the kernel answered `E_DEGENERATE` ('stretch'), and the prune counted it and
// left a final street flagged provisional (LAWFUL input, OUR OWN INTERMEDIATE: MAKE-IT-SUCCEED). The trim now makes such a
// street final as it makes a trimmed street final, with no `removeEdges` of a stretch and no refusal counted:
//   * a trimmed street, at its end: `provisional` false (the street's and its way's), `ends` 'dead', `meets` null, its
//     way's `to` the cut's junction row — kind `end`, the street its one arm — the old end's `end` row dropped;
//   * the untrimmed street: the same flags and the same shape of row, its own `end` row kept at its end (it stands where
//     a trim's cut would put one), so no junction id is taken and no other row of the batch moves.
// Pinned on hand-built arenas (the case and real trims beside it, field by field) and on the runs the closing check met:
// the site fixture at 2 000 ha / 160 ha walled, seed 5 (stage 3, `way:65`, 33 m: the exit 2 cm short of the end, at
// (41442, 61853), the cut on the end (41442, 61855)), and CITY's frame at seed 8 under `{ S5: 1 }` (stage 3, `way:82`).
// The guard on the street's end row (queue row Q203 (a), N-s4c-2; hardening round S6) is DEFENSIVE: no step of the stage
// makes a provisional street without its own one-armed `end` row (`prune.test.ts` holds that on the stage's runs), so its
// refusal is pinned here on streets built by hand.
//
// Hardening round S8 adds the two readings of the arena the trim takes before it cuts:
//   * what else stands on the part to go (queue row Q243): a provisional end may run across an arterial, or across another
//     provisional end, just beyond the boundary, and no junction names the place. A chain that stands on the removed part
//     within 2 · `attractCm` of the exit takes the cut onto its own vertex; else the kernel refused the whole stage's batch
//     (§3.10's clearance), or the cut landed metres away (§3.6's fallback);
//   * which end is the street's origin (queue row Q247): the vertex its `from` junction's row stands on, never the point
//     the record asked for, which the insertion may have set down elsewhere.
import { describe, expect, it } from 'vitest';
import { recomputeLevelDigest, type Kernel, type LatticePoint } from '@plat/kernel';
import type { Id, Junction, Way } from '@plat/model';
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT } from '../../../src/index.js';
import { generated } from '../../../src/enceinte/water.js';
import { wayLines, type GrowthState } from '../../../src/growth/index.js';
import type { Feature } from '../../../src/growth/legality.js';
import { growStreets, joinState, type GrownStreet, type GrowthSeed, type S5cRecord } from '../../../src/growth/proposals.js';
import { pruneAndTrim } from '../../../src/growth/prune.js';
import { GROUND, handCase, lay, P, scripted, segs, squareArena, strayArms, tables } from './support.js';
import { sized, throughS5 } from './through.js';

const jn = (id: Id, arms: Id[], kind: Junction['kind']): Junction => ({ id, vertex: { role: 'junction', entity: id, ordinal: 0 }, arms, kind, lifecycle: generated(0) });
const wayOf = (id: Id, cls: Way['class'], from: Id, to: Id, provisional = false): Way => ({ id, class: cls, spine: { role: 'way', entity: id }, width: 600 as Way['width'], from: { kind: 'junction', id: from }, to: { kind: 'junction', id: to }, growthStage: 3, epoch: 0, provisional, lifecycle: generated(0) });

/** A chain laid as the stage lays a street (`proposals.ts` `insertDefault`): every point pinned, a junction's row a knot on each point `rows` names. */
function layRows(k: Kernel, pts: readonly LatticePoint[], entity: Id, rows: readonly (readonly [number, Id])[]): void {
  const r = k.tx({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: 4 as never }, stage: 4 as never, rederivesFrom: 4 as never, workLimit: 10_000_000 }, (o) =>
    k.geom.insertChain(o, pts, [{ role: 'way' as never, entity }], 'optional', { pinned: pts.map((_, i) => i), knots: rows.map(([index, id]) => ({ index, role: 'junction', ordinal: 0, entity: id })) as never }),
  );
  if (!r.ok) throw new Error(`layRows: ${r.code} ${r.detail}`);
}

/** The ribbon's stage 3 over the arena `k`: its boundary the closed ring `outline`. */
function ribbonState(k: Kernel, outline: readonly { x: number; y: number }[], ways: Way[], junctions: Junction[]): GrowthState {
  return {
    kernel: k,
    key: GROUND,
    slice: { site: { tables, rung: 'CITY' } },
    stages: [
      { k: 1, regime: 'dense_core', walled: true, boundary: null },
      { k: 2, regime: 'walled_rings', walled: true, boundary: null },
      { k: 3, regime: 'ribbon', walled: false, boundary: { set: { outline } } },
    ],
    ways,
    junctions,
  } as unknown as GrowthState;
}

/** The stage's record of the one street `street`. */
function recordOf(street: GrownStreet, junctions: Junction[]): S5cRecord {
  return {
    k: 3,
    regime: 'ribbon',
    walled: false,
    lanesInfillOnly: false,
    seeds: 1,
    proposalsMade: 1,
    streets: [street],
    junctions,
    work: { 'growth.proposals': 0, 'growth.candidates': 0 },
    limits: { 'growth.proposals': 0, 'growth.candidates': 0 },
    steps: { accepted: 1, rejected: {}, deflected: 0, biased: 0 },
    rungs: [],
    refused: {},
    intermediates: {},
    workCut: null,
  };
}

/**
 * The ribbon's stage 3 on a hand-built arena: the arterial `way:10` along y = 0, the provisional secondary `way:3` north
 * from (0, 0) to (0, `endY`) — its origin a T (`junction:0`), its end an `end` row (`junction:1`) — and the stage's
 * boundary a square whose north side runs at y = `edgeY`.
 */
function ribbonCase(endY: number, edgeY: number): { state: GrowthState; rec: S5cRecord; street: GrownStreet; k: ReturnType<typeof squareArena>['k'] } {
  const { k } = squareArena();
  lay(k, [P(-50_000, 0), P(50_000, 0)], 'way', 'way:10');
  layRows(k, [P(0, 0), P(0, endY)], 'way:3', [[0, 'junction:0']]);
  const meet = jn('junction:0', ['way:10', 'way:3'], 'T');
  const end = jn('junction:1', ['way:3'], 'end');
  const way = wayOf('way:3', 'secondary', 'junction:0', 'junction:1', true);
  const street: GrownStreet = { way, lineage: [0, 0], index: 0, proposal: 0, parent: 'way:10', points: [P(0, 0), P(0, endY)] as LatticePoint[], ends: 'boundary', meets: null, provisional: true };
  const rec = recordOf(street, [meet, end]);
  const outline = [{ x: -20_000, y: -20_000 }, { x: 20_000, y: -20_000 }, { x: 20_000, y: edgeY }, { x: -20_000, y: edgeY }];
  const state = ribbonState(k, outline, [wayOf('way:10', 'primary', 'junction:8', 'junction:9'), way], [meet, end]);
  return { state, rec, street, k };
}

/** What a street carries at its end once the trim has made it final. */
function endShape(street: GrownStreet, junctions: readonly Junction[]): unknown {
  const to = street.way.to.kind === 'junction' ? street.way.to.id : null;
  const row = junctions.find((j) => j.id === to);
  return { provisional: street.provisional, wayProvisional: street.way.provisional, ends: street.ends, meets: street.meets, toKind: street.way.to.kind, row: row === undefined ? null : { kind: row.kind, arms: row.arms, lifecycle: row.lifecycle } };
}

const FINAL = { provisional: false, wayProvisional: false, ends: 'dead', meets: null, toKind: 'junction', row: { kind: 'end', arms: ['way:3'], lifecycle: generated(0) } };

describe('the trim: a provisional street whose first exit, on the lattice, is its own end (N-s3c-5)', () => {
  it('a real trim beside it (the end 10 m beyond the boundary): cut at the exit, a new `end` row there, the old one dropped', () => {
    const { state, rec, street, k } = ribbonCase(6_000, 4_999.6);
    const pr = pruneAndTrim({ state, k: 3, record: rec });
    expect(pr.ok).toBe(true);
    if (!pr.ok) return;
    expect(pr.value.refused).toEqual({});
    expect(pr.value.trimmed.map((t) => [t.way, t.cutAt])).toEqual([['way:3', P(0, 5_000)]]);
    expect(pr.value.trimmed[0].removedCm).toBe(1_000);
    expect(street.points).toEqual([P(0, 0), P(0, 5_000)]);
    expect(street.way.to).toEqual({ kind: 'junction', id: 'junction:2' });
    expect(endShape(street, rec.junctions)).toEqual(FINAL);
    expect(rec.junctions.map((j) => j.id)).toEqual(['junction:0', 'junction:2']);
    const line = wayLines(k, ['way:3'], GROUND)[0];
    expect(line.runs.flatMap((r) => r.points).some((q) => q.y > 5_000)).toBe(false);
  });

  // The control beyond `attractCm`: the exit 30 cm short of the end is a real trim of 30 cm.
  it('a trim of 30 cm (the exit beyond attractCm of the end): cut at the exit, a new `end` row', () => {
    const { state, rec, street } = ribbonCase(5_000, 4_970);
    const pr = pruneAndTrim({ state, k: 3, record: rec });
    expect(pr.ok).toBe(true);
    if (!pr.ok) return;
    expect(pr.value.refused).toEqual({});
    expect(pr.value.trimmed.map((t) => [t.way, t.cutAt, t.removedCm])).toEqual([['way:3', P(0, 4_970), 30]]);
    expect(street.way.to).toEqual({ kind: 'junction', id: 'junction:2' });
    expect(endShape(street, rec.junctions)).toEqual(FINAL);
  });

  for (const [what, edgeY] of [
    ['the exit 0.4 cm short of the end (on the lattice, the end itself)', 4_999.6],
    ["the exit 2 cm short of the end (way:65's case: within attractCm, the cut lands on the end vertex)", 4_998],
    ['the exit 26 cm short of the end (attractCm, inclusive)', 4_974],
  ] as const) {
    it(`${what}: no stretch removed, no refusal, the street final with its own \`end\` row`, () => {
      const { state, rec, street, k } = ribbonCase(5_000, edgeY);
      const before = JSON.stringify(wayLines(k, ['way:3', 'way:10'], GROUND));
      const pr = pruneAndTrim({ state, k: 3, record: rec });
      expect(pr.ok).toBe(true);
      if (!pr.ok) return;
      // The fix: no refusal counted (the reverted trim counts `E_DEGENERATE` 1), nothing trimmed, nothing pruned (50 m).
      // Soft, so a reverted trim reports both of its faults — the counted refusal and the street left provisional.
      expect.soft(pr.value.refused).toEqual({});
      expect(pr.value.trimmed).toEqual([]);
      expect(pr.value.pruned).toEqual([]);
      // Final as a trimmed street is — the same flags, a `to` on an `end` row whose one arm is the street — its row its own.
      expect(endShape(street, rec.junctions)).toEqual(FINAL);
      expect(street.way.to).toEqual({ kind: 'junction', id: 'junction:1' });
      expect(street.points).toEqual([P(0, 0), P(0, 5_000)]);
      expect(rec.junctions.map((j) => j.id)).toEqual(['junction:0', 'junction:1']);
      expect(state.junctions.map((j) => j.id)).toEqual(['junction:0', 'junction:1']);
      // Nothing in the arena moved, and the end vertex carries no row of a junction the record does not hold.
      expect(JSON.stringify(wayLines(k, ['way:3', 'way:10'], GROUND))).toBe(before);
      const taken = k.resolve({ role: 'junction', entity: 'junction:2', ordinal: 0 }, GROUND);
      expect(taken.view === 'vertices' ? taken.vertices.length : -1).toBe(0);
    });
  }

  // Round S5 (the closing check's B-1, mutant M8, N-s4c-1): the "nothing to trim" branch takes NO junction id, so no
  // later row of the batch is renumbered (C-0505 (1): "`jN` not advanced"). The hand cases above hold one street, so a
  // burnt id moves nothing they read; here a second provisional street, laid after `way:3`, is really trimmed in the
  // same batch, and its new `end` row must take the id it would take if `way:3` were not there to be made final —
  // `junction:4`, the next after the arena's rows 0 – 3 (the pre-round trim, which refused `way:3`, gave it the same).
  it('a real trim after it in the same batch takes the next junction id: the untrimmed street burns none (B-1, M8)', () => {
    const { state, rec, street, k } = ribbonCase(5_000, 4_998);
    layRows(k, [P(10_000, 0), P(10_000, 6_000)], 'way:4', [[0, 'junction:2']]);
    const meet4 = jn('junction:2', ['way:10', 'way:4'], 'T');
    const end4 = jn('junction:3', ['way:4'], 'end');
    const way4 = wayOf('way:4', 'secondary', 'junction:2', 'junction:3', true);
    const second: GrownStreet = { way: way4, lineage: [0, 1], index: 1, proposal: 1, parent: 'way:10', points: [P(10_000, 0), P(10_000, 6_000)] as LatticePoint[], ends: 'boundary', meets: null, provisional: true };
    rec.streets.push(second);
    rec.junctions.push(meet4, end4);
    state.ways.push(way4);
    state.junctions.push(meet4, end4);
    const pr = pruneAndTrim({ state, k: 3, record: rec });
    expect(pr.ok).toBe(true);
    if (!pr.ok) return;
    expect(pr.value.refused).toEqual({});
    expect(pr.value.trimmed.map((t) => [t.way, t.cutAt])).toEqual([['way:4', P(10_000, 4_998)]]);
    // `way:3` made final on its own `end` row; `way:4` cut onto `junction:4` — not `junction:5` (an id burnt by the branch).
    expect(street.way.to).toEqual({ kind: 'junction', id: 'junction:1' });
    expect(endShape(street, rec.junctions)).toEqual(FINAL);
    expect(second.way.to).toEqual({ kind: 'junction', id: 'junction:4' });
    expect(second.provisional).toBe(false);
    expect(rec.junctions.map((j) => j.id)).toEqual(['junction:0', 'junction:1', 'junction:2', 'junction:4']);
    expect(state.junctions.map((j) => j.id)).toEqual(['junction:0', 'junction:1', 'junction:2', 'junction:4']);
  });
});

// Queue row Q203 (a), the closing note N-s4c-2 (hardening round S6): the branch fires only for a street whose `to` is its
// own `end` row, the street its one arm. S5c makes no other provisional street — a step is provisional only where it ends
// at the boundary, its last point then takes a fresh `end` row with the street as its one arm (`prune.test.ts` holds both
// on the stage's runs), and an `end` row is no junction a later step snaps to (the last case here), so none is re-armed —
// so each shape below is built by hand. The cut lands on the end (the exit 2 cm short of
// it) in every one: the trim keeps the typed refusal, the street stays provisional and nothing is written.
describe('the trim\'s guard on the end row: a street whose `to` is not its own one-armed `end` row keeps the typed refusal (Q203 (a), N-s4c-2)', () => {
  const shapes: { what: string; to: Way['to']; row: Junction | null }[] = [
    { what: 'its `to` names no row', to: { kind: 'junction', id: 'junction:1' }, row: null },
    { what: 'its `to` is a bearing (an end the kernel would not mark)', to: { kind: 'bearing', bearingCdeg: 9_000 as never }, row: null },
    { what: 'its end row holds a second arm', to: { kind: 'junction', id: 'junction:1' }, row: jn('junction:1', ['way:3', 'way:4'], 'end') },
    { what: 'its end row is of another kind (a T)', to: { kind: 'junction', id: 'junction:1' }, row: jn('junction:1', ['way:3'], 'T') },
    { what: "its end row is another street's", to: { kind: 'junction', id: 'junction:1' }, row: jn('junction:1', ['way:4'], 'end') },
  ];
  for (const c of shapes) {
    it(`${c.what}: \`E_DEGENERATE\` counted, the street left provisional, nothing written`, () => {
      const { state, rec, street, k } = ribbonCase(5_000, 4_998);
      street.way.to = c.to;
      for (const list of [rec.junctions, state.junctions]) list.splice(1, 1, ...(c.row === null ? [] : [c.row]));
      const arena = (): unknown => ([0, 1, 2, 3, 4] as const).map((l) => recomputeLevelDigest(k.plat(GROUND), l));
      const records = (): string => JSON.stringify([rec.streets, rec.junctions, state.ways, state.junctions]);
      const [bits, held] = [arena(), records()];
      const pr = pruneAndTrim({ state, k: 3, record: rec });
      expect(pr.ok).toBe(true);
      if (!pr.ok) return;
      expect(pr.value).toEqual({ k: 3, trimmed: [], pruned: [], blockWidthCm: tables.table('regimes').pair('ribbon', 'blockDepthFloorM')[0] * 100, refused: { E_DEGENERATE: 1 } });
      expect([street.provisional, street.way.provisional, street.ends]).toEqual([true, true, 'boundary']);
      expect(records()).toBe(held);
      expect(arena()).toEqual(bits);
    });
  }

  // The stage's side of it: two streets of one step each, the first dead north of (0, 0), the second's step ending within
  // the snap reach of that dead end and ahead of it. It is not drawn there: it joins the first street at its foot, short of
  // the end, on a T of its own, and the `end` row keeps its one arm.
  it('a street whose step ends within the snap reach of a dead end does not snap to it: the `end` row keeps its one arm', () => {
    const { k, area } = handCase('ribbon');
    const [lo, hi] = area.rules.stepCm('secondary');
    const L = Math.round((lo + hi) / 2);
    const still = scripted([0], [0.5]);
    const seeds = [
      { at: P(0, 0), way: 'way:0', along: { x: 1, y: 0 }, side: 1 as const },
      { at: P(Math.round(0.8 * L), 0), way: 'way:0', along: { x: Math.SQRT1_2, y: Math.SQRT1_2 }, side: 1 as const },
    ];
    const r = growStreets(k, { ...area, seeds, maxSegments: 1 }, { heading: still, retry: still, curvature: still, branch: still });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const [a, b] = r.value.streets;
    expect([a.points, a.ends]).toEqual([[P(0, 0), P(0, L)], 'dead']);
    // The second step's own end, (0.8 − √½) L east and √½ L north: within 0.35 L of the dead end.
    expect(Math.hypot((0.8 - Math.SQRT1_2) * L, (1 - Math.SQRT1_2) * L)).toBeLessThan(area.rules.legality.snapShare * L);
    expect([b.ends, b.meets]).toEqual(['T', a.way.id]);
    const at = b.points[b.points.length - 1];
    expect(at.x).toBe(0);
    expect(at.y).toBeLessThan(0.75 * L);
    expect(r.value.junctions.filter((j) => j.kind === 'end').map((j) => [{ kind: 'junction', id: j.id }, j.arms])).toEqual([[a.way.to, [a.way.id]]]);
  });
});

type Pt = readonly [number, number];
const xy = (q: { readonly x: number; readonly y: number }): Pt => [q.x, q.y];
const text = (pts: readonly { readonly x: number; readonly y: number }[]): string => pts.map((q) => `${String(q.x)},${String(q.y)}`).join(' ');
/** The arena's chain of a way: its runs' points, as the arena orders them. */
const chain = (k: Kernel, id: Id): Pt[][] => wayLines(k, [id], GROUND)[0].runs.map((r) => r.points.map(xy));
/** Where a junction's row stands (null: on no single vertex). */
const rowAt = (k: Kernel, id: Id): Pt | null => {
  const r = k.resolve({ role: 'junction', entity: id, ordinal: 0 }, GROUND);
  return r.view === 'vertices' && r.vertices.length === 1 ? [k.plat(GROUND).vertices.x[r.vertices[0]], k.plat(GROUND).vertices.y[r.vertices[0]]] : null;
};
const primary = (id: Id): Way => ({ ...wayOf(id, 'primary', 'junction:98', 'junction:99'), growthStage: 1 });

/** A hand state the trim runs on. */
interface Hand {
  readonly state: GrowthState;
  readonly rec: S5cRecord;
  readonly k: Kernel;
}

/** The trim on it: what it refused, trimmed (way and cut) and pruned. */
function trimmed(c: Hand): unknown[] {
  const pr = pruneAndTrim({ state: c.state, k: 3, record: c.rec });
  if (!pr.ok) throw new Error(pr.code);
  return [pr.value.refused, pr.value.trimmed.map((t) => [t.way, ...xy(t.cutAt)]), pr.value.pruned.map((q) => q.way)];
}

// Queue row Q243 (hardening round S8, LINE 1). S5c judges a step no further than the stage's boundary, so what the step
// runs across beyond it is named by no junction. Every street below keeps at least 30 m inside the boundary but where a row
// says otherwise: a shorter one is pruned in the same batch, the cut's vertex goes with it, and the fault does not show.
describe('the trim asks what else stands on the part it removes, just beyond the boundary (Q243)', () => {
  /**
   * S5c's own streets of a ribbon stage whose boundary runs along y = `edge` and y = -`edge` (300 m to each side): the
   * seeds' streets, steps of 25 + 15 u m, every one straight; and the arterials `way:9`, `way:8`, ….
   */
  function grownOn(edge: number, seeds: readonly GrowthSeed[], u: number, arterials: readonly (readonly [number, number, number, number])[] = []): Hand {
    const outline = [P(-30_000, -edge), P(30_000, -edge), P(30_000, edge), P(-30_000, edge)];
    const { k, area } = handCase('ribbon', { reachCm: 40_000 });
    const features: Feature[] = [...area.features.filter((f) => f.kind === 'way'), ...segs(outline, true).map(([a, b]): Feature => ({ a, b, kind: 'boundary' }))];
    const ids = arterials.map((_, i): Id => `way:${String(9 - i)}`);
    arterials.forEach(([ax, ay, bx, by], i) => {
      lay(k, [P(ax, ay), P(bx, by)], 'way', ids[i]);
      features.push({ a: P(ax, ay), b: P(bx, by), kind: 'way', way: ids[i], cls: 'primary' });
    });
    const still = scripted([0], [u]);
    const r = growStreets(k, { ...area, k: 3, features, seeds: [...seeds], firstWay: 20 }, { heading: still, retry: still, curvature: still, branch: scripted([0], [0.99]) });
    if (!r.ok) throw new Error(r.code);
    const state = ribbonState(k, outline, ['way:0', ...ids].map(primary), []);
    joinState(state, r.value);
    return { state, rec: r.value, k };
  }
  const north = (x: number, lean = 0): GrowthSeed => ({ at: P(x, 0), way: 'way:0', along: { x: Math.cos(lean), y: -Math.sin(lean) }, side: 1 });
  const south = (x: number): GrowthSeed => ({ at: P(x, 0), way: 'way:0', along: { x: 1, y: 0 }, side: -1 });
  const said = (rec: S5cRecord): unknown => rec.streets.map((s) => [s.way.id, s.provisional, text(s.points)]);

  // `way:20` runs into the arterial, `way:21` is the plain trim of the same batch: both are lost where the batch is refused.
  it.each([
    ['45 degrees, 30 cm beyond', 1, 5_000, 30, 10_000, 10_000, 6_500, 5_030],
    ['45 degrees, 30 cm beyond, the street running south (the trim reads its run in reverse)', -1, 5_000, 30, 10_000, 10_000, 6_500, 5_030],
    ['45 degrees, 35 cm beyond', 1, 5_000, 35, 10_000, 10_000, 6_500, 5_035],
    ['42 degrees, 27 cm beyond', 1, 5_000, 27, 9_004, 10_000, 6_500, 5_027],
    ['45 degrees, 30 cm beyond, on the end vertex itself: nothing to trim', 1, 6_470, 30, 10_000, 10_000, 6_500, 6_500],
    ['control: 45 degrees, 6 m beyond: the cut stays at the exit', 1, 5_000, 600, 10_000, 10_000, 6_500, 5_000],
    ['control: 90 degrees, 60 cm beyond, the street ending on it: the cut stays at the exit', 1, 5_000, 60, 10_000, 0, 5_060, 5_000],
  ] as const)('an arterial across the provisional end, %s', (_what, way, edge, gap, dx, dy, end, cutY) => {
    const c = grownOn(edge, way === 1 ? [north(0), south(1_000)] : [south(0), north(1_000)], 0.5, [[-dx, way * (edge + gap - dy), dx, way * (edge + gap + dy)]]);
    const line = (x: number, sign: number, ys: readonly number[]): string => text(ys.map((y) => ({ x, y: y === 0 ? 0 : sign * y })));
    // The state is growth's own: the arterial stands on the provisional end, and no junction names it.
    expect(said(c.rec)).toEqual([['way:20', true, line(0, way, [0, 3_250, end])], ['way:21', true, line(1_000, -way, [0, 3_250, 6_500])]]);
    expect(c.rec.junctions.some((j) => j.arms.includes('way:9'))).toBe(false);
    expect(chain(c.k, 'way:20').flat()).toContainEqual([0, way * (edge + gap)]);
    expect.soft(trimmed(c)).toEqual([{}, [...(cutY === end ? [] : [['way:20', 0, way * cutY]]), ['way:21', 1_000, -way * edge]], []]);
    expect.soft(said(c.rec)).toEqual([['way:20', false, line(0, way, [0, 3_250, cutY])], ['way:21', false, line(1_000, -way, [0, 3_250, edge])]]);
  });

  it.each([
    ['45 degrees, 28 cm beyond, the straight one first', 45, 28, false, 5_028],
    ['45 degrees, 28 cm beyond, the leaning one first', 45, 28, true, 5_028],
    ['35 degrees, 28 cm beyond, the leaning one first', 35, 28, true, 5_027],
  ] as const)('two provisional ends that cross, %s: both end on the vertex they share', (_what, deg, gap, leaningFirst, y) => {
    const t = (deg * Math.PI) / 180;
    const leaning = north(-Math.round((5_000 + gap) * Math.tan(t)), t);
    const c = grownOn(5_000, leaningFirst ? [leaning, north(0)] : [north(0), leaning], 0.99);
    expect(c.rec.streets.map((s) => [s.ends, s.provisional])).toEqual([['boundary', true], ['boundary', true]]);
    expect(c.rec.junctions.every((j) => j.arms.length === 1 || j.arms.includes('way:0'))).toBe(true);
    for (const id of ['way:20', 'way:21']) expect(chain(c.k, id).flat()).toContainEqual([0, y]);
    expect.soft(trimmed(c)).toEqual([{}, [['way:20', 0, y], ['way:21', 0, y]], []]);
    expect.soft(c.rec.streets.map((s) => s.provisional)).toEqual([false, false]);
  });

  /** The provisional street `way:20` north from (0, 0) to (0, `endY`), and `way:9` through `other`, by hand; `t` its junction on the street, where it has one. */
  function byHand(endY: number, other: readonly Pt[], edge: number, t: Id | null): Hand {
    const { k } = squareArena();
    const pts = [P(0, 0), P(0, endY)];
    lay(k, [P(-20_000, 0), P(20_000, 0)], 'way', 'way:0');
    layRows(k, pts, 'way:20', [[0, 'junction:0']]);
    layRows(k, other.map(([x, y]) => P(x, y)), 'way:9', t === null ? [] : [[0, t]]);
    const way = wayOf('way:20', 'secondary', 'junction:0', 'junction:1', true);
    const rows = [jn('junction:0', ['way:0', 'way:20'], 'T'), jn('junction:1', ['way:20'], 'end'), ...(t === null ? [] : [jn(t, ['way:20', 'way:9'], 'T')])];
    const rec = recordOf({ way, lineage: [0, 0], index: 0, proposal: 0, parent: 'way:0', points: pts.slice(), ends: 'boundary', meets: null, provisional: true }, rows.slice());
    const outline = [P(-30_000, -5_000), P(30_000, -5_000), P(30_000, edge), P(-30_000, edge)];
    return { state: ribbonState(k, outline, [primary('way:0'), t === null ? primary('way:9') : { ...primary('way:9'), class: 'lane' }, way], rows.slice()), rec, k };
  }

  it.each([
    ['a way that ends on its end vertex, 30 cm beyond the boundary: nothing to trim', 5_030, [[1_500, 2_432], [0, 5_030]], 5_000, null],
    ['control: an arterial across the part that stays, 40 cm inside: the cut stays at the exit', 6_500, [[-10_000, 4_960], [10_000, 4_960]], 5_000, 5_000],
    ['control: a way that ends on the street 10 cm inside the boundary: the cut lands on its vertex', 3_250, [[3_500, 2_000], [0, 2_000]], 2_010, 2_000],
    ["a way that ends on the street within reach of the street's own T, the exit 10 cm beyond that T", 3_250, [[1_000, 1_000], [0, 40]], 10, 40],
  ] as const)('by hand: %s', (_what, endY, other, edge, cutY) => {
    const c = byHand(endY, other, edge, null);
    const short = cutY !== null && cutY < 3_000;
    expect.soft(trimmed(c)).toEqual([{}, cutY === null ? [] : [['way:20', 0, cutY]], short ? ['way:20'] : []]);
    expect.soft(c.rec.streets.map((s) => s.provisional)).toEqual(short ? [] : [false]);
  });

  it('two other chains on the part to go, 20 and 50 cm beyond the boundary: the cut lands on the nearer (N-s8c-1)', () => {
    const c = byHand(6_500, [[-3_500, 5_020], [0, 5_020]], 5_000, null);
    layRows(c.k, [P(3_500, 5_050), P(0, 5_050)], 'way:8', []);
    expect.soft(trimmed(c)).toEqual([{}, [['way:20', 0, 5_020]], []]);
    expect.soft(chain(c.k, 'way:8').flat()).toContainEqual([0, 5_050]);
  });

  it("control, by hand: a lane's own junction on the street 10 cm inside the boundary: the cut lands on it, the street stays, the junction stands on both ways", () => {
    const c = byHand(3_250, [[0, 2_000], [3_500, 2_000]], 2_010, 'junction:2');
    expect.soft(trimmed(c)).toEqual([{}, [['way:20', 0, 2_000]], []]);
    // The record's points are the arena's chain, each vertex once.
    expect.soft(said(c.rec)).toEqual([['way:20', false, '0,0 0,2000']]);
    expect.soft(chain(c.k, 'way:20')).toEqual([[[0, 0], [0, 2_000]]]);
    expect.soft(c.rec.junctions.map((j) => [j.id, j.kind, j.arms.join(' ')])).toEqual([['junction:0', 'T', 'way:0 way:20'], ['junction:2', 'T', 'way:20 way:9'], ['junction:3', 'end', 'way:20']]);
    expect.soft(rowAt(c.k, 'junction:2')).toEqual([0, 2_000]);
    expect.soft(strayArms(c.state)).toEqual([]);
  });
});

// Queue row Q247 (hardening round S8, LINE 2). The record keeps the first point a street ASKED for; the insertion may set
// the vertex down on a bend of the main road near by, or, on an oblique road, on the lattice point beside (§3.6).
describe('the trim reads a street from the vertex its `from` junction stands on (Q247)', () => {
  /**
   * The main road `way:10` through `road`, the provisional street `way:3` through `pts`, the boundary a rectangle from
   * y = `s` to y = `n`. `rowOn` names the way whose first point carries the street's `from` row.
   */
  function street(road: readonly Pt[], pts: readonly Pt[], s: number, n: number, cls: 'secondary' | 'lane' = 'secondary', rowOn: 'way:3' | 'way:10' = 'way:3'): Hand & { st: GrownStreet } {
    const { k } = squareArena();
    const at = (q: Pt): LatticePoint => P(q[0], q[1]);
    const from: readonly [number, Id] = [0, 'junction:0'];
    if (rowOn === 'way:10') layRows(k, road.map(at), 'way:10', [from]);
    else lay(k, road.map(at), 'way', 'way:10');
    layRows(k, pts.map(at), 'way:3', [...(rowOn === 'way:3' ? [from] : []), [pts.length - 1, 'junction:1']]);
    const rows = [jn('junction:0', ['way:10', 'way:3'], 'T'), jn('junction:1', ['way:3'], 'end')];
    const way = wayOf('way:3', cls, 'junction:0', 'junction:1', true);
    const st: GrownStreet = { way, lineage: [0, 0], index: 0, proposal: 0, parent: 'way:10', points: pts.map(at), ends: 'boundary', meets: null, provisional: true };
    const outline = [P(-20_000, s), P(20_000, s), P(20_000, n), P(-20_000, n)];
    return { state: ribbonState(k, outline, [primary('way:10'), way], rows.slice()), rec: recordOf(st, rows.slice()), st, k };
  }
  /** A chain as the arena lists it: an open run starts at its lower end (y, then x). */
  const asArena = (c: readonly Pt[]): Pt[] => (c[0][1] < c[c.length - 1][1] ? c.slice() : c.slice().reverse());
  const flip = (c: readonly Pt[]): Pt[] => c.map(([x, y]) => [x, y === 0 ? 0 : -y]);
  const thousandth = (v: number): number => Math.round(v * 1_000) / 1_000;

  const LEVEL: Pt[] = [[-50_000, 0], [0, 0], [50_000, 0]];
  const OBLIQUE: Pt[] = [[-50_000, -7_001], [50_003, 9_002]];
  const NEAR: Pt[] = [[13, 14], [200, 2_600], [-100, 5_200], [0, 7_800]];
  const ON: Pt[] = [[0, 0], [200, 2_600], [-100, 5_200], [0, 7_800]];
  const KEPT: Pt[] = [[0, 0], [200, 2_600], [-100, 5_200], [-69, 6_000]];

  it.each([
    // The arena lists the street from its origin.
    ['north, the first point 19 cm from a bend of the main road, which takes it', LEVEL, NEAR, -20_000, 6_000, KEPT],
    ['north, an oblique main road with no bend near: the T stands on the lattice point beside, 1 cm off', OBLIQUE, [[1, 1_001], [200, 3_600], [-100, 6_200], [0, 8_800]], -20_000, 7_000, [[1, 1_000], [200, 3_600], [-100, 6_200], [-69, 7_000]]],
    // The arena lists it from its far end: the one state on which a run turned by half shows (three segments, the exit off the middle one).
    ['south, the same as the first', LEVEL, flip(NEAR), -6_000, 20_000, flip(KEPT)],
    // The point stays where it was asked for.
    ['north, the first point on the bend itself', LEVEL, ON, -20_000, 6_000, KEPT],
    ['south, the first point on the bend itself', LEVEL, flip(ON), -6_000, 20_000, flip(KEPT)],
  ] as [string, Pt[], Pt[], number, number, Pt[]][])('%s: cut at the boundary, the part on the main road kept', (_what, road, pts, s, n, kept) => {
    const c = street(road, pts, s, n);
    expect(rowAt(c.k, 'junction:0')).toEqual(kept[0]);
    expect(chain(c.k, 'way:3')).toEqual([asArena([kept[0], ...pts.slice(1)])]);
    const pr = pruneAndTrim({ state: c.state, k: 3, record: c.rec });
    if (!pr.ok) throw new Error(pr.code);
    expect.soft(pr.value.refused).toEqual({});
    expect.soft(pr.value.pruned).toEqual([]);
    expect.soft(pr.value.trimmed.map((t) => [t.way, xy(t.cutAt)])).toEqual([['way:3', kept[3]]]);
    expect.soft(pr.value.trimmed[0]?.removedCm).toBeCloseTo(1_801.322, 2);
    // The record is the arena's whole chain, read from the T to the cut.
    expect.soft(c.st.points.map(xy)).toEqual(kept);
    expect.soft(chain(c.k, 'way:3')).toEqual([asArena(kept)]);
    expect.soft(c.rec.junctions.map((j) => [j.id, j.kind, rowAt(c.k, j.id)])).toEqual([['junction:0', 'T', kept[0]], ['junction:2', 'end', kept[3]]]);
    expect.soft([c.st.provisional, c.st.way.provisional, c.st.way.to]).toEqual([false, false, { kind: 'junction', id: 'junction:2' }]);
    expect.soft(strayArms(c.state)).toEqual([]);
  });

  it.each([
    ['9 m inside, 50 m outside: the inner part is shorter than a block', 'secondary', [[13, 14], [200, 2_600], [0, 5_900]], 900, [69, 900], 5_011.095, 902.641],
    ['the exit 20 cm beyond its own T, on which the cut lands: nothing of it is inside', 'secondary', NEAR, 20, [0, 0], 7_826.854, 0],
    ['the same, its first point on the bend itself', 'secondary', ON, 20, [0, 0], 7_826.854, 0],
    ['the same, a lane', 'lane', ON, 20, [0, 0], 7_826.854, 0],
    ['the same, a lane whose first point the bend took', 'lane', NEAR, 20, [0, 0], 7_826.854, 0],
  ] as [string, 'secondary' | 'lane', Pt[], number, Pt, number, number][])('goes whole, with its T and its end row: %s', (_what, cls, pts, n, cut, removed, left) => {
    const c = street(LEVEL, pts, -20_000, n, cls);
    const pr = pruneAndTrim({ state: c.state, k: 3, record: c.rec });
    if (!pr.ok) throw new Error(pr.code);
    expect.soft(pr.value.refused).toEqual({});
    expect.soft(pr.value.trimmed.map((t) => [t.way, xy(t.cutAt), thousandth(t.removedCm)])).toEqual([['way:3', cut, removed]]);
    expect.soft(pr.value.pruned.map((q) => [q.way, thousandth(q.lengthCm)])).toEqual([['way:3', left]]);
    expect.soft(chain(c.k, 'way:3')).toEqual([]);
    expect.soft([c.rec.streets, c.rec.junctions, c.state.ways.map((w) => w.id), c.state.junctions]).toEqual([[], [], ['way:10'], []]);
    expect.soft(chain(c.k, 'way:10')).toEqual([LEVEL]);
  });

  it('a street that comes back beside its own T: the end nearer to the recorded point is the wrong one', () => {
    // The first point goes 31 cm, by its foot on the road to the bend; the far end stands 26 cm from where it was asked for.
    const c = street(LEVEL, [[24, 20], [-2_000, 1_500], [-1_500, 4_000], [-200, 3_000], [40, 40]], -20_000, 20_000);
    // A notch in the boundary from the north, between x = 30 and x = 60 down to y = 30: the T inside, the far end outside.
    const b = c.state.stages[2] as unknown as { boundary: { set: { outline: LatticePoint[] } } };
    b.boundary.set.outline = [P(-20_000, -20_000), P(20_000, -20_000), P(20_000, 20_000), P(60, 20_000), P(60, 30), P(30, 30), P(30, 20_000), P(-20_000, 20_000)];
    expect.soft(trimmed(c)).toEqual([{}, [['way:3', 30, 163]], []]);
    expect.soft(c.st.points.map(xy)).toEqual([[0, 0], [-2_000, 1_500], [-1_500, 4_000], [-200, 3_000], [30, 163]]);
  });

  it('its `from` row on neither end: counted `E_RUNS`, nothing written, still provisional', () => {
    const c = street(LEVEL, NEAR, -20_000, 6_000, 'secondary', 'way:10');
    const held = (): string => JSON.stringify([chain(c.k, 'way:3'), chain(c.k, 'way:10'), c.st.points, c.rec.junctions]);
    const before = held();
    expect.soft(trimmed(c)).toEqual([{ E_RUNS: 1 }, [], []]);
    expect.soft(held()).toBe(before);
    expect.soft([c.st.provisional, c.st.way.provisional]).toEqual([true, true]);
  });
});

describe('the trim on the runs the closing check met (N-s3c-5; LAWFUL input, OUR OWN INTERMEDIATE, now made to succeed)', () => {
  const runs: { name: string; areaHa: number; walledHa: number; seed: number; rerolls?: Readonly<Record<string, number>>; way: Id; end: LatticePoint; trims: number; prunes: number }[] = [
    { name: 'the site fixture at 2 000 ha / 160 ha walled, seed 5', areaHa: 2_000, walledHa: 160, seed: 5, way: 'way:65', end: P(41_442, 61_855), trims: 13, prunes: 11 },
    { name: 'the site fixture at CITY (2 500 ha / 220 ha walled), seed 8 under { S5: 1 }', areaHa: 2_500, walledHa: 220, seed: 8, rerolls: { S5: 1 }, way: 'way:82', end: P(-49_945, -78_878), trims: 9, prunes: 9 },
  ];
  for (const c of runs) {
    it(`${c.name}: stage 3's ${c.way} is final, its prune record holds no refusal, the batch's other trims and prunes stand`, { timeout: 600_000 }, () => {
      const t = throughS5(sized(RIVER_BLUEPRINT, c.areaHa, c.walledHa), c.seed, c.rerolls === undefined ? {} : { rerolls: c.rerolls });
      expect(t.model.refusals.size).toBe(0);
      const s5 = t.s5;
      expect(s5).toBeDefined();
      if (s5 === undefined) return;
      // No prune of any stage counts a refusal (stage 3 counted `E_DEGENERATE` 1 before the fix). Soft, so a reverted trim
      // reports both of its faults — the counted refusal and the street left provisional.
      expect.soft(s5.prune.map((p) => [p.k, p.refused])).toEqual([
        [1, {}],
        [2, {}],
        [3, {}],
      ]);
      const pr3 = s5.prune[2];
      expect([pr3.trimmed.length, pr3.pruned.length]).toEqual([c.trims, c.prunes]);
      expect(pr3.trimmed.some((x) => x.way === c.way)).toBe(false);
      const g3 = s5.growth[2];
      const st = g3.streets.find((x) => x.way.id === c.way);
      expect(st).toBeDefined();
      if (st === undefined) return;
      // The street ends where it stood, on the boundary, and is final: no street of any stage is left provisional.
      expect(st.points[st.points.length - 1]).toEqual(c.end);
      const to = st.way.to.kind === 'junction' ? st.way.to.id : null;
      const row = g3.junctions.find((j) => j.id === to);
      expect({ provisional: st.provisional, wayProvisional: st.way.provisional, ends: st.ends, meets: st.meets, row: row === undefined ? null : [row.kind, row.arms] }).toEqual({
        provisional: false,
        wayProvisional: false,
        ends: 'dead',
        meets: null,
        row: ['end', [c.way]],
      });
      expect(s5.growth.flatMap((g) => g.streets.filter((x) => x.provisional).map((x) => x.way.id))).toEqual([]);
    });
  }
});

// One of the four towns of integrated seeds 1 – 150 at flat CITY where the trim kept the outer part (Q247): `way:83`'s
// first point was asked for 19 cm from the bend that took it. 9.2 m of it lie inside the boundary, less than a block.
describe('the trim on a town whose street it read from the wrong end (Q247)', () => {
  it('flat CITY, integrated seed 2: `way:83` is cut at the boundary, then pruned, and nothing names it any more', { timeout: 600_000 }, () => {
    const t = throughS5({ ...FLAT_BLUEPRINT, rings: { walls: 2, growth: 1.6 } }, 2);
    expect(t.model.refusals.size).toBe(0);
    const pr = t.s5?.prune[2];
    expect.soft(pr?.refused).toEqual({});
    expect.soft(pr?.trimmed.find((x) => x.way === 'way:83')?.removedCm).toBeCloseTo(3_013.81, 1);
    expect.soft(pr?.pruned.find((x) => x.way === 'way:83')?.lengthCm).toBeCloseTo(922.61, 1);
    const state = t.model.data.get('s5.growth' as never) as GrowthState;
    expect.soft(state.ways.some((w) => w.id === 'way:83')).toBe(false);
    expect.soft(t.s5?.growth[2].streets.some((s) => s.way.id === 'way:83')).toBe(false);
    expect.soft([...state.junctions, ...(t.s5?.growth[2].junctions ?? [])].filter((j) => j.arms.includes('way:83'))).toEqual([]);
    expect.soft([state.ways.length, state.junctions.length]).toEqual([82, 157]);
    expect.soft(chain(state.kernel, 'way:83')).toEqual([]);
    // (`throughS5` has asked the arms of every junction of the town: `strayArms`.)
  });
});
