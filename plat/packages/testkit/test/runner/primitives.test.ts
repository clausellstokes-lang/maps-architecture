// The B-FUZZ runner over every kernel primitive (M0-k-04; §13.1's bar, §13.8's sizes; C-0091): each primitive of the
// runner's table run on the first inputs of its family — 0 crashes, 0 hangs, 0 invalid outputs, bugs empty — with the
// counts the report carries: typed refusals per §3.1 code, warnings per code, downgrades, work-limit hits, the oracle
// split for booleans, buffers and tileRings, the sampled determinism harnesses, the work quantiles per counter with
// their unit counts. A run is a function of (family, index): run twice it gives the same report, and a run of [first,
// first + n) is the corresponding slice of a longer run (the nightly's partitions). The bar's own size is the bench's.
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import { beforeAll, describe, expect, it } from 'vitest';
import type { KernelResult, LatticePoint } from '@plat/kernel';
import { FUZZ_COUNTER_UNITS, FUZZ_PRIMITIVES, FUZZ_SAMPLE_EVERY, fuzzNeckCap, fuzzPrimitive, fuzzTouchMergedFaces, loadOracles, runFuzz, type FuzzPlant, type FuzzPrimitive, type FuzzReport } from '@plat/testkit';
import { lp } from './support.js';

beforeAll(async () => {
  await loadOracles();
});

/** Inputs per primitive here (a run's first inputs; the PR size 10⁴ is the bench's). */
const N = 40;

/** §3.4's operations the table must hold (writers and services the kernel's façade lists, ≈ 20 primitives, §13.8). */
const REQUIRED = ['insertChain', 'splitFace', 'warp', 'corridorUnion', 'offsetFace', 'insetRing', 'kerb', 'query', 'encodeArena', 'snap', 'orient', 'area2', 'hull', 'obb', 'lir', 'regularFit', 'skeleton', 'simplify', 'hexLattice', 'delaunay', 'sideRuns', 'booleans', 'buffer', 'tileRings'];

/** What holds a run's necks (a face count no step of the region judge settles, noted `neck <engine>`): the cap, per oracle. */
function necksWithinCap(r: FuzzReport): void {
  for (const engine of ['clipper2', 'polygon-clipping']) expect(r.notes[`neck ${engine}`] ?? 0, `necks against ${engine}`).toBeLessThanOrEqual(fuzzNeckCap(r.runs));
}

describe('B-FUZZ over every kernel primitive (§13.1)', () => {
  it('the table holds every primitive the runner fuzzes, each with its family', () => {
    expect(FUZZ_PRIMITIVES.map((p) => p.name)).toEqual(REQUIRED);
    for (const p of FUZZ_PRIMITIVES) expect(p.family).toBe(`bfuzz/${p.name}`);
  });

  it.each(FUZZ_PRIMITIVES.map((p) => [p.name] as const))('%s: 0 crashes, 0 hangs, 0 invalid outputs, bugs empty', (name) => {
    const r = runFuzz(name, N);
    expect(r.runs).toBe(N);
    expect(r.failures.slice(0, 3)).toEqual([]);
    expect([r.crashes, r.hangs, r.invalid, r.bugs.length]).toEqual([0, 0, 0, 0]);
    expect(r.ok + r.skipped + Object.values(r.refused).reduce((a, b) => a + b, 0)).toBe(N);
    // the input reached the operation on most draws (a family that never reaches its primitive judges nothing)
    expect(r.skipped).toBeLessThan(N / 2);
    if (['booleans', 'buffer', 'tileRings'].includes(name)) {
      const o = r.oracle as { unattracted: number; attracted: number; refused: number };
      expect([o.unattracted > 0, o.attracted]).toEqual([true, 0]); // nothing is attracted: every case is judged strictly
      necksWithinCap(r);
    } else expect(r.oracle).toBeNull();
  }, 300_000);

  it('insertChain: the sampled renumbering and permutation harnesses ran (M0-d-08), and remove ∘ insert is judged', () => {
    const r = runFuzz('insertChain', 2 * FUZZ_SAMPLE_EVERY + 1);
    expect(r.sampled.renumbering).toBeGreaterThanOrEqual(2);
    expect(r.sampled.permutation).toBe(r.sampled.renumbering);
    expect(r.invalid).toBe(0);
  }, 300_000);

  it('the work quantiles per counter (C-0091): n, p50 ≤ p99 ≤ p999 ≤ max, the unit count, the unit of M0.md §2.2', () => {
    const r = runFuzz('insertChain', N);
    const counters = r.work.map((w) => w.counter);
    expect(counters).toContain('insert.points');
    for (const w of r.work) {
      expect(w.n).toBeGreaterThan(0);
      expect(w.p50).toBeLessThanOrEqual(w.p99);
      expect(w.p99).toBeLessThanOrEqual(w.p999);
      expect(w.p999).toBeLessThanOrEqual(w.max);
      expect(w.units).toBeGreaterThan(0);
      expect(w.unit).toBe(FUZZ_COUNTER_UNITS[w.counter] ?? 'vertices');
    }
    // insert.points charges a point per input point: at least one per vertex of the chain
    expect(r.work.find((w) => w.counter === 'insert.points')?.p50).toBeGreaterThanOrEqual(1);
    const sk = runFuzz('skeleton', N);
    expect(sk.work.map((w) => w.counter)).toEqual(['skeleton.events']);
    expect(sk.work[0].unit).toBe('vertices');
  }, 300_000);

  it('the quantiles are nearest-rank over the per-op ratios, with the unit count summed (a planted work charge)', () => {
    const real = fuzzPrimitive('orient');
    const charged: FuzzPrimitive<unknown> = { ...real, name: 'orient (charged)', run: (input, ctx) => ({ ...real.run(input, ctx), work: [{ counter: 'insert.points', charged: 2 * (ctx.index + 1), units: 2 }] }) };
    const r = runFuzz(charged, 1000);
    expect(r.work).toEqual([{ counter: 'insert.points', unit: 'vertices', n: 1000, p50: 500, p99: 990, p999: 999, max: 1000, units: 2000 }]);
  }, 60_000);

  it('a run is a function of (family, index): twice the same report, and [first, first + n) a slice of a longer run', () => {
    const a = runFuzz('obb', 30);
    const b = runFuzz('obb', 30);
    expect(b).toEqual(a);
    const head = runFuzz('regularFit', 1_005);
    const tail = runFuzz('regularFit', 10, { first: 995 });
    const whole = runFuzz('regularFit', 995);
    expect(whole.runs + tail.runs).toBe(head.runs);
    const sum = (r: typeof head) => Object.values(r.refused).reduce((x, y) => x + y, 0);
    expect(sum(whole) + sum(tail)).toBe(sum(head));
    expect(whole.ok + tail.ok).toBe(head.ok);
  }, 300_000);

  it('the touch-merged face count (C-0206 (8)): faces sharing a vertex count once, holes never', () => {
    const P = (x: number, y: number) => ({ x, y }) as never;
    const t1 = [P(0, 0), P(100, 0), P(50, 80)];
    const t2 = [P(100, 0), P(200, 0), P(150, 80)];
    const t3 = [P(300, 0), P(400, 0), P(350, 80)];
    const hole = [P(10, 10), P(20, 30), P(30, 10)];
    expect(fuzzTouchMergedFaces([t1, t2])).toBe(1);
    expect(fuzzTouchMergedFaces([t1, t3])).toBe(2);
    expect(fuzzTouchMergedFaces([t1, t2, t3, hole])).toBe(2);
    expect(fuzzTouchMergedFaces([])).toBe(0);
    // a vertex inside the other's edge is a touch too
    expect(fuzzTouchMergedFaces([t1, [P(50, 0), P(20, -60), P(80, -60)]])).toBe(1);
  });

  it('a run may hold max(1, ⌈0.001 × runs⌉) necks an oracle (M0-a-08’s hardening round S7)', () => {
    expect([1, 40, 1_000, 1_001, 10_000, 1_000_000].map(fuzzNeckCap)).toEqual([1, 1, 1, 2, 10, 1_000]);
  });

  // the rectangle from x to x + 4 000, and the same cut in two 3 cm apart: every face within the face rule, no step settles the count
  const box = (x0: number, x1: number): LatticePoint[] => [lp(x0, 0), lp(x1, 0), lp(x1, 1000), lp(x0, 1000)];
  const cut = (x: number): LatticePoint[][] => [box(x, x + 2000), box(x + 2003, x + 4000)];
  /** A primitive of the table on one input alone, `plant` on the inputs `at`. */
  const on = (name: string, input: unknown, plant: FuzzPlant, at: (index: number) => boolean = () => true): FuzzPrimitive<unknown> => {
    const real = fuzzPrimitive(name);
    return { ...real, arbitrary: () => fc.constant(input), run: (i, ctx) => real.run(i, at(ctx.index) ? { ...ctx, plant } : ctx) };
  };
  const strip = { chains: [[lp(0, 500), lp(4000, 500)]], w: 500, joins: 'round', ends: 'flat' };
  const cutStrip: FuzzPlant = { buffer: () => ({ ok: true, value: cut(0), warnings: [] }) };
  const cutTiles: FuzzPlant = { service: (_name, r) => ({ ...r, value: [cut(0), cut(6000)] }) as KernelResult<unknown> };

  it('a neck is noted once a case and oracle, by its oracle, and fails no case: buffer, tileRings (both rings hold one), and one no plant makes', () => {
    const both = { 'neck clipper2': 5, 'neck polygon-clipping': 5 };
    const tiles = { rings: [box(0, 4000), box(6000, 10_000)] };
    for (const [name, input, plant] of [['buffer', strip, cutStrip], ['tileRings', tiles, cutTiles]] as const) {
      expect(runFuzz(on(name, input, {}), 5), name).toMatchObject({ ok: 5, invalid: 0, notes: {} });
      expect(runFuzz(on(name, input, plant), 5), name).toMatchObject({ ok: 5, invalid: 0, notes: both, oracle: { unattracted: 5 } });
    }
    // the xor of necks.json: the engine's own result, a neck against polygon-clipping alone
    const { necks } = JSON.parse(readFileSync(new URL('../kernel/arr-booleans-buffers/fixtures/necks.json', import.meta.url), 'utf8')) as { necks: { input: { op: string; a: LatticePoint[][]; b: LatticePoint[][]; fill: string } }[] };
    const xor = necks.filter((n) => n.input.op === 'xor').map((n) => n.input)[0];
    expect([xor.a.length, xor.b.length]).toEqual([1, 1]);
    const r = runFuzz(on('booleans', { op: xor.op, fill: xor.fill, a: xor.a[0], b: xor.b[0] }, {}), 5);
    expect([r.ok, r.invalid, r.notes]).toEqual([5, 0, { 'neck polygon-clipping': 5 }]);
  }, 60_000);

  it('A RUN ONE NECK ABOVE THE CAP IS RED, one at the cap is not; the two oracles are not summed', () => {
    for (const [runs, cap] of [[N, 1], [1_001, 2]]) {
      const run = (necks: number): FuzzReport => runFuzz(on('buffer', strip, cutStrip, (index) => index < necks), runs);
      const [at, above] = [run(cap), run(cap + 1)];
      expect(at.notes).toEqual({ 'neck clipper2': cap, 'neck polygon-clipping': cap });
      expect(() => { necksWithinCap(at); }).not.toThrow();
      expect(() => { necksWithinCap(above); }).toThrow(`necks against clipper2: expected ${String(cap + 1)} to be less than or equal to ${String(cap)}`);
      // one oracle's alone is held too, the second as the first
      expect(() => { necksWithinCap({ ...above, notes: { 'neck polygon-clipping': cap + 1 } }); }).toThrow(/^necks against polygon-clipping: /);
    }
  }, 60_000);

  it('refuses an empty run and an unknown primitive (§13.8 Edges: never a vacuous pass)', () => {
    expect(() => runFuzz('obb', 0)).toThrow(RangeError);
    expect(() => runFuzz('noSuchPrimitive', 5)).toThrow(RangeError);
  });
});
