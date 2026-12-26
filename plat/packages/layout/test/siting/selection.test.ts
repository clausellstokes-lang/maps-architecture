// The last selection of a field is read again for another set of pins (src/siting/levelset.ts; M0-c-01; §4.4 S5b takes
// one boundary's outline once more for every pin it adds). Three things hold it: a level set equals the one a fresh copy
// of the field gives, whatever was asked before it — other pins, another threshold, other rings kept clear, another field
// on the same lattice object, which every stage's field shares, and a walled stage's rounding or an unwalled one's reach
// over water (C-0602); two calls that differ in pins alone read the field once;
// and no source of the package writes an array the selection was read from or handed out (kept-arrays.ts).
import type { LatticePoint } from '@plat/kernel';
import { beforeAll, describe, expect, it } from 'vitest';
import { levelSet, s3Slice, stageThreshold, type LevelSet, type S3Slice } from '../../src/index.js';
import { setAsked } from '../../src/growth/boundary.js';
import type { XY } from '../../src/siting/geom.js';
import type { LevelSetOptions } from '../../src/siting/levelset.js';
import { landShare, spannedWater } from '../../src/siting/rounded.js';
import type { Field } from '../../src/siting/types.js';
import { fixtureGrown, SMALL } from '../growth/s5cd/support.js';
import { readKeptArrays, type Reading } from './kept-arrays.js';
import { EVEN, P, smallSite, solvedField } from './support.js';

/** A field nobody asked before: the same costs, on a lattice object of its own. */
const copyOf = (f: Field): Field => ({ ...f, lattice: { ...f.lattice }, T: Float64Array.from(f.T) });

/** A level set's whole record but its field, which is the caller's own object. */
function record(set: LevelSet): Omit<LevelSet, 'field'> {
  const { field, ...rest } = set;
  expect(field.T).toHaveLength(set.selected.length);
  return rest;
}

describe('levelSet answers as on a fresh field, whatever it was asked before', { timeout: 120_000 }, () => {
  let s: S3Slice;
  let t: number;
  let A: LatticePoint[];
  let B: LatticePoint[];
  /** The record of one call on a field nobody asked before. */
  const fresh = (f: Field, at: number, opts?: LevelSetOptions): Omit<LevelSet, 'field'> => record(levelSet(copyOf(f), at, opts));

  beforeAll(() => {
    s = s3Slice(smallSite(3), { requestedN: 3 });
    t = s.threshold.t;
    const { contour } = levelSet(copyOf(s.field), t);
    A = contour.filter((_, i) => i % 40 === 0);
    B = contour.filter((_, i) => i % 40 === 13 || i % 40 === 20);
    expect(B.length).toBeGreaterThan(2);
  });

  it('with pins A, then B, then A', () => {
    const f = copyOf(s.field);
    const got = [A, B, A].map((pins) => record(levelSet(f, t, { pins })));
    const want = [A, B, A].map((pins) => fresh(s.field, t, { pins }));
    expect(got).toEqual(want);
    // The pins matter: A's outline is not B's.
    expect(want[0].outline).not.toEqual(want[1].outline);
  });

  it('with another threshold between', () => {
    const f = copyOf(s.field);
    const wide = stageThreshold(s.field, 2 * s.threshold.landCm2).t;
    const got = [t, wide, t].map((at) => record(levelSet(f, at)));
    const want = [t, wide, t].map((at) => fresh(s.field, at));
    expect(got).toEqual(want);
    expect(want[1].landCm2).toBeGreaterThan(want[0].landCm2);
  });

  it('with other rings kept clear between: none, one on the edge of the selection, another there, both; and a ring added to the list handed in', () => {
    const f = copyOf(s.field);
    const { contour } = levelSet(copyOf(s.field), t);
    const round = (q: LatticePoint): XY[] => [P(q.x - 4000, q.y - 4000), P(q.x + 4000, q.y - 4000), P(q.x + 4000, q.y + 4000), P(q.x - 4000, q.y + 4000)];
    const one = round(contour[0]);
    const other = round(contour[Math.floor(contour.length / 2)]);
    const lists: XY[][][] = [[], [one], [other], [one, other], [one], []];
    const want = lists.map((keepClear) => fresh(s.field, t, { keepClear }));
    expect(lists.map((keepClear) => record(levelSet(f, t, { keepClear })))).toEqual(want);
    expect(new Set(want.map((w) => w.landCm2)).size).toBeGreaterThan(2);
    expect(want[1].selected).not.toEqual(want[2].selected);
    const list = [one];
    levelSet(f, t, { keepClear: list });
    list.push(other);
    expect(record(levelSet(f, t, { keepClear: list }))).toEqual(want[3]);
  });

  it('with a second field between, on the same lattice object, at the same threshold, with other costs', () => {
    const f = copyOf(s.field);
    const dear = { ...f, T: Float64Array.from(f.T, (c) => 1.3 * c) };
    expect(dear.lattice).toBe(f.lattice);
    const got = [f, dear, f].map((x) => levelSet(x, t));
    expect(got.map((x) => x.field)).toEqual([f, dear, f]);
    const want = [f, dear, f].map((x) => fresh(x, t));
    expect(got.map(record)).toEqual(want);
    expect(want[1].landCm2).toBeLessThan(want[0].landCm2);
  });

  it('with a rounding at the same threshold between, and none between two roundings: neither hands out the other', () => {
    const f = copyOf(s.field);
    const round = { reachCm: 15_000, first: true };
    const asked: LevelSetOptions[] = [{}, { round }, {}, { round }, { pins: A }];
    const want = asked.map((o) => fresh(s.field, t, o));
    expect(asked.map((o) => record(levelSet(f, t, o)))).toEqual(want);
    expect(want[1].selected).not.toEqual(want[0].selected);
    expect(want[1].rounded).toBeDefined();
    expect('rounded' in want[0]).toBe(false);
    // The first ask of a field may be the rounded one.
    const g = copyOf(s.field);
    expect([{ round }, {}].map((o) => record(levelSet(g, t, o)))).toEqual([want[1], want[0]]);
  });

  it('with another reach, other nodes held (by the array handed in) and a later stage between', () => {
    const f = copyOf(s.field);
    const one = new Uint8Array(s.field.T.length);
    const other = new Uint8Array(s.field.T.length);
    // Nodes just outside the line, on either side of the town: held, each moves it.
    const { contourEdges } = levelSet(copyOf(s.field), t, { round: { reachCm: 15_000, first: true } });
    for (const [, v] of contourEdges.slice(0, 8)) one[v] = 1;
    for (const [, v] of contourEdges.slice(60, 68)) other[v] = 1;
    const held = [one, other].map((k) => k.slice());
    const asked: LevelSetOptions['round'][] = [
      { reachCm: 15_000, first: true },
      { reachCm: 10_000, first: true },
      { reachCm: 10_000, first: false },
      { reachCm: 15_000, first: false, keep: one },
      { reachCm: 15_000, first: false, keep: other },
      { reachCm: 15_000, first: false, keep: null },
      { reachCm: 15_000, first: true, keep: one },
      { reachCm: 15_000, first: true },
    ];
    const want = asked.map((round) => fresh(s.field, t, { round }));
    expect(asked.map((round) => record(levelSet(f, t, { round })))).toEqual(want);
    // Each of the three matters. On a town clear of the frame the stage shows in the end value towards the rim alone.
    expect(want[1].selected).not.toEqual(want[0].selected);
    expect(want[3].selected).not.toEqual(want[4].selected);
    expect([want[1].rounded?.rimAt, want[2].rounded?.rimAt]).toEqual([0.1, 0.5]);
    // An options object written over between two asks is another ask.
    const round = { reachCm: 15_000, first: true };
    const g = copyOf(s.field);
    levelSet(g, t, { round });
    round.reachCm = 10_000;
    expect(record(levelSet(g, t, { round }))).toEqual(want[1]);
    // The held nodes are read, not written, with a ring kept clear beside them too.
    levelSet(f, t, { round: { reachCm: 15_000, first: false, keep: one }, keepClear: s.lattice.costs.reservations.map((r) => r.ring) });
    expect([one, other]).toEqual(held);
  });

  it("with an unwalled stage's reach over water between, on a town with a river", () => {
    const band = [P(10_000, -100_000), P(16_000, -100_000), P(16_000, 100_000), P(10_000, 100_000)];
    const { field, threshold } = s3Slice(smallSite(21, { rings: { walls: 1 }, water: { faces: [band], decks: [{ id: 'bridge:0', a: P(10_000, 0), b: P(16_000, 0) }] } }), { requestedN: 3 });
    const f = copyOf(field);
    const asked: LevelSetOptions[] = [{}, { spanReachCm: 15_000 }, { spanReachCm: 5_000 }, {}, { spanReachCm: 15_000, round: { reachCm: 15_000, first: true } }, { round: { reachCm: 15_000, first: true } }];
    const want = asked.map((o) => fresh(field, threshold.t, o));
    expect(asked.map((o) => record(levelSet(f, threshold.t, o)))).toEqual(want);
    expect(new Set(want.slice(0, 3).map((w) => w.selected.join(''))).size).toBe(3);
    // A rounded stage has its own rule for water: the reach is not read there.
    expect(want[4]).toEqual(want[5]);
  });

  it('beside the rounding the reach over water changes nothing, on a town where the two rules differ', () => {
    // As the check of round S9 had it (its F2), on level ground with no land on it: 60 m of river 150 m east of the plaza, one bridge; the
    // first town of five looked at with more than five nodes of water the two rules part on.
    const water = { faces: [[P(15_000, -200_000), P(21_000, -200_000), P(21_000, 200_000), P(15_000, 200_000)]], decks: [{ id: 'bridge:0', a: P(15_000, 0), b: P(21_000, 0) }] };
    const town = s3Slice(smallSite(1, { frameAreaHa: 900, walledHa: 30, water, tables: EVEN }), { requestedN: 3 });
    const field = solvedField(town);
    const ask = { keepClear: town.lattice.costs.reservations.map((r) => r.ring), round: { reachCm: 15_000, first: true } };
    const plain = fresh(field, town.threshold.t, ask);
    expect(fresh(field, town.threshold.t, { ...ask, spanReachCm: 15_000 })).toEqual(plain);
    // The premise: of the water the rounding takes, the unwalled stage's rule would leave some out.
    const [spanned, share] = [spannedWater(field, plain.selected, 15_000), landShare(field, plain.selected, 15_000)];
    const out = [...plain.selected.keys()].filter((i) => plain.selected[i] === 1 && field.lattice.water[i] === 1 && field.T[i] !== 0 && !(spanned[i] === 1 && share[i] >= 0.5));
    expect(out.length).toBeGreaterThan(5);
  });

  it('an empty selection, asked twice', () => {
    const f = copyOf(s.field);
    for (let k = 0; k < 2; k += 1) expect(record(levelSet(f, -1))).toEqual(fresh(s.field, -1));
    const round = { reachCm: 15_000, first: true };
    for (let k = 0; k < 2; k += 1) expect(levelSet(f, -1, { round })).toMatchObject({ rings: 0, contour: [], outline: [], landCm2: 0 });
  });

  it('two calls that differ in pins alone take the selection once', () => {
    const T = Float64Array.from(s.field.T);
    let reads = 0;
    const f: Field = {
      ...s.field,
      get T() {
        reads += 1;
        return T;
      },
    };
    const first = levelSet(f, t, { pins: A });
    const once = reads;
    expect(once).toBeGreaterThan(0);
    const second = levelSet(f, t, { pins: B });
    expect(reads).toBe(once);
    expect(second.selected).toBe(first.selected);
    // Another threshold takes its own.
    levelSet(f, 0.9 * t, { pins: [] });
    expect(reads).toBe(2 * once);
  });

  it('after S3 to S5 of the small fixture every stage holds the level set a fresh field gives', { timeout: 240_000 }, () => {
    const g = fixtureGrown(1, SMALL);
    const rings = g.slice.lattice.costs.reservations.map((r) => r.ring);
    let sets = 0;
    const plain = (set: LevelSet, opts: LevelSetOptions = {}): void => {
      // Stage 1's was read before the roads' middle nodes were laid onto their lines (C-0604), a later stage's after.
      const read = set === g.slice.levelSet ? solvedField(g.slice) : set.field;
      const { selected, contour, contourEdges, filled, landCm2 } = fresh(read, set.t, opts);
      expect({ selected: set.selected, contour: set.contour, contourEdges: set.contourEdges, filled: set.filled, landCm2: set.landCm2 }).toEqual({ selected, contour, contourEdges, filled, landCm2 });
      sets += 1;
    };
    plain(g.slice.levelSet, { keepClear: rings, round: { reachCm: 15_000, first: true } });
    for (const st of g.run.state.stages) if (st.boundary !== null && st.boundary.set !== g.slice.levelSet) plain(st.boundary.set, setAsked(st.boundary));
    expect(sets).toBeGreaterThanOrEqual(3);
  });
});

describe('no source of the package writes what a kept selection stands on', () => {
  const names = (r: Reading): string[] => [...r.holders].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  it('no write to a field\'s T, a lattice\'s points, adjacency, water and interior, a ring kept clear or a level set\'s arrays; no point moved', { timeout: 120_000 }, () => {
    const r = readKeptArrays();
    expect(r.writes).toEqual([]);
    expect(r.moved).toEqual([]);
    // The reading reached the arrays under their other names too.
    expect(names(r)).toEqual(expect.arrayContaining(['Field.T', 'Lattice.adjacency', 'Lattice.interior', 'Lattice.points', 'Lattice.water', 'LevelSet.contour', 'LevelSet.contourEdges', 'LevelSet.selected', 'PlannedReservation.ring', 'Plaza.ring']));
    expect(names(r)).toEqual(expect.arrayContaining(['GrowthState.enclosure', 'growth/capacity.ts:sel', 'siting/geom.ts:ring', 'siting/levelset.ts:water']));
  });

  it('it finds each planted write, by element, alias, parameter, pattern, loop, method, property and returned name; a copy written is none, nor an object\'s own first value', { timeout: 120_000 }, () => {
    const plants = [
      'export function z1(s: LevelSet): void { s.selected[0] = 1; }',
      'export function z2(s: LevelSet): void { const sel = s.selected; sel[1] = 1; }',
      'function z3(a: Uint8Array): void { a[2] ^= 1; }',
      'export function z4(f: Field): void { z3(f.lattice.water); }',
      'export function z5(f: Field): void { const { points, interior: land } = f.lattice; points.pop(); land.fill(0); }',
      'export function z6(s: LevelSet): void { for (const e of s.contourEdges) e[0] += 1; }',
      'export function z7(f: Field): void { f.T[3]++; f.T = new Float64Array(0); f.lattice.adjacency.set([1], 0); }',
      'function z8(s: LevelSet): LatticePoint[] { return s.contour; }',
      'export function z9(s: LevelSet): void { z8(s).reverse(); s.contour.length = 0; }',
      'export function za(f: Field): void { f.lattice.costs.reservations[0].ring.push(f.lattice.points[0]); }',
      'export function zb(f: Field): void { f.lattice.points[0].x = 1 as Cm; }',
      'export function zc(s: LevelSet): LatticePoint[] { const c = s.contour.slice(); c.pop(); return [...s.contour].reverse(); }',
      'export class Zd { x: number; constructor() { this.x = 0; ((): void => { this.x = 2; })(); } move(): void { this.x = 3; } }',
    ];
    const r = readKeptArrays({ 'siting/levelset.ts': plants.join('\n') });
    const at = (texts: string[]): string[] => texts.map((x) => `siting/levelset.ts: ${x}`);
    expect(r.writes).toEqual(at([
      's.selected[0] = 1', 'sel[1] = 1', 'a[2] ^= 1', 'points.pop()', 'land.fill(0)', 'e[0] += 1', 'f.T[3]++', 'f.T = new Float64Array(0)', 'f.lattice.adjacency.set([1], 0)',
      'z8(s).reverse()', 's.contour.length = 0', 'f.lattice.costs.reservations[0].ring.push(f.lattice.points[0])',
    ]));
    expect(r.moved).toEqual(at(['f.lattice.points[0].x = 1 as Cm', 'this.x = 2', 'this.x = 3']));
  });
});
