// The last selection of a field is read again for another set of pins (src/siting/levelset.ts; M0-c-01; §4.4 S5b takes
// one boundary's outline once more for every pin it adds). Three things hold it: a level set equals the one a fresh copy
// of the field gives, whatever was asked before it — other pins, another threshold, other rings kept clear, another field
// on the same lattice object, which every stage's field shares; two calls that differ in pins alone read the field once;
// and no source of the package writes an array the selection was read from or handed out (kept-arrays.ts).
import type { LatticePoint } from '@plat/kernel';
import { beforeAll, describe, expect, it } from 'vitest';
import { levelSet, s3Slice, stageThreshold, type LevelSet, type S3Slice } from '../../src/index.js';
import type { XY } from '../../src/siting/geom.js';
import type { LevelSetOptions } from '../../src/siting/levelset.js';
import type { Field } from '../../src/siting/types.js';
import { fixtureGrown, SMALL } from '../growth/s5cd/support.js';
import { readKeptArrays, type Reading } from './kept-arrays.js';
import { P, smallSite } from './support.js';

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

  it('an empty selection, asked twice', () => {
    const f = copyOf(s.field);
    for (let k = 0; k < 2; k += 1) expect(record(levelSet(f, -1))).toEqual(fresh(s.field, -1));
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
    const plain = (set: LevelSet, keepClear?: readonly (readonly XY[])[]): void => {
      const { selected, contour, contourEdges, filled, landCm2 } = fresh(set.field, set.t, keepClear === undefined ? {} : { keepClear });
      expect({ selected: set.selected, contour: set.contour, contourEdges: set.contourEdges, filled: set.filled, landCm2: set.landCm2 }).toEqual({ selected, contour, contourEdges, filled, landCm2 });
      sets += 1;
    };
    plain(g.slice.levelSet, rings);
    for (const st of g.run.state.stages) if (st.boundary !== null && st.boundary.set !== g.slice.levelSet) plain(st.boundary.set);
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
