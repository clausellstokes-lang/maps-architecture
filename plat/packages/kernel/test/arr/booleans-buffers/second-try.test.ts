// M0-a-08's second try (hardening round S6; Q222, Q133's sub-class A; J264): where the scratch overlay refuses
// E_INVARIANT, a region operation gives the exact pass's region (arr/onePass.ts) over the same operands. Pinned here:
//  - the overlay stays first: one that commits never calls the engine (a module mock counts the calls) and its region is
//    the overlay's own, `by: 'overlay'`'s;
//  - every E_INVARIANT is served — the router's refusal, a bridge's, one the arrangement raises itself — and every other
//    refusal is passed on as it came;
//  - a refusal of any overlay of a buffer's tree gives the WHOLE union by one call over all the parts;
//  - `opts.by` names the engine of `booleans` and `buffer`: `overlay`, `repair` (an absent option), `exact`, and any other
//    value is the caller's RangeError;
//  - Q222's input at S6: the overlay of relief-60 seed 183 (fixtures/relief60-183.json; its header says how it was
//    captured) commits, every vertex of its ring 50 m from the boundary within the lattice's rounding and the chords.
// insertChain is mocked so that a chosen call of it can be made to refuse; unarmed it is the real one.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { booleans, buffer, bufferParts, insetRing, offsetFace, type Ring } from '../../../src/arr/index.js';
import type { LatticePoint } from '../../../src/types/index.js';
import { area2Exact, arenaFace, distToSegment, pt, R, rect, regionProblems } from './support.js';

const seam = vi.hoisted(() => ({
  /** Each call of the engine: how many rings its first operand held. */
  engine: [] as number[],
  /** Armed: the refusal, and the insertChain call (0-based, the frame of each overlay among them) it takes. */
  refuse: null as { code: string; detail: string; at: number } | null,
  inserted: 0,
}));

vi.mock('../../../src/arr/onePass.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/arr/onePass.js')>();
  return {
    ...real,
    cutRegion: (...args: Parameters<typeof real.cutRegion>): ReturnType<typeof real.cutRegion> => {
      seam.engine.push(args[0].length === 0 ? 0 : args[0][0].length);
      return real.cutRegion(...args);
    },
  };
});

vi.mock('../../../src/insert/insertChain.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/insert/insertChain.js')>();
  return {
    ...real,
    insertChain: (...args: Parameters<typeof real.insertChain>): ReturnType<typeof real.insertChain> => {
      const n = seam.inserted;
      seam.inserted += 1;
      if (seam.refuse !== null && n === seam.refuse.at) return { ok: false, code: seam.refuse.code, detail: seam.refuse.detail } as ReturnType<typeof real.insertChain>;
      return real.insertChain(...args);
    },
  };
});

/** Arms the refusal of the insertion's call `at`, and clears the counts. */
function arm(at: number, code = 'E_INVARIANT', detail = 'planted'): void {
  seam.refuse = { code, detail, at };
  seam.inserted = 0;
  seam.engine.length = 0;
}

afterEach(() => {
  seam.refuse = null;
  seam.inserted = 0;
  seam.engine.length = 0;
});

const A = [rect(0, 0, 1000, 1000)];
const B = [rect(500, 500, 1500, 1500)];
/** Two crossing squares with sides that attract: b's left side stands 10 cm inside a's, where the overlay moves it and the exact pass does not. */
const NEAR = [rect(10, 200, 2000, 700)];

const FIX = JSON.parse(readFileSync(new URL('./fixtures/relief60-183.json', import.meta.url), 'utf8')) as { offsetCm: number; boundary: [number, number][]; curve: [number, number][] };

describe('the overlay first: a region it gives is its own, and the engine is never called', () => {
  it('booleans, buffer, offsetFace and insetRing on inputs the overlay commits', () => {
    const { tx, face } = arenaFace([rect(0, 0, 4000, 3000)]);
    seam.engine.length = 0;
    const chain = [pt(0, 0), pt(3000, 0), pt(3000, 3000), pt(0, 2500), pt(-2000, 5000), pt(-4000, 0)];
    for (const op of ['union', 'intersection', 'difference', 'xor'] as const) {
      const r = booleans(op, A, NEAR, 'nonzero');
      expect(r.ok, op).toBe(true);
      expect(r).toEqual(booleans(op, A, NEAR, 'nonzero', { by: 'overlay' }));
      expect(r).toEqual(booleans(op, A, NEAR, 'nonzero', { by: 'repair' }));
      expect(r).toEqual(booleans(op, A, NEAR, 'nonzero', {}));
      expect(r).toEqual(booleans(op, A, NEAR, 'nonzero', { by: undefined }));
    }
    const b = buffer([chain], 300, 'round', 'round');
    expect(b.ok).toBe(true);
    expect(b).toEqual(buffer([chain], 300, 'round', 'round', { by: 'overlay' }));
    expect(offsetFace(tx, face, [300, 200, 100, 0]).ok).toBe(true);
    expect(insetRing(tx, face, 300).ok).toBe(true);
    expect(insetRing(tx, face, 5000)).toMatchObject({ ok: false, detail: 'collapsed' });
    expect(seam.engine).toEqual([]);
  });

  it('an empty overlay result is the overlay’s, its warnings with it', () => {
    const r = booleans('intersection', A, [rect(990, 0, 2000, 1000)], 'nonzero');
    expect(r).toMatchObject({ ok: false, code: 'E_DEGENERATE', detail: 'empty' });
    expect((r as unknown as { warnings: unknown[] }).warnings.length).toBeGreaterThan(0);
    expect(seam.engine).toEqual([]);
  });
});

describe('by: the engine named at the call', () => {
  it('exact: the exact pass alone — no insertion —, its region where the overlay would attract', () => {
    seam.inserted = 0;
    const r = booleans('difference', A, NEAR, 'nonzero', { by: 'exact' });
    expect(r).toEqual({ ok: true, value: [R([0, 0], [1000, 0], [1000, 200], [10, 200], [10, 700], [1000, 700], [1000, 1000], [0, 1000])], warnings: [] });
    // the strip of 10 cm beside b's side is what the overlay's attraction takes away
    expect(booleans('difference', A, NEAR, 'nonzero', { by: 'overlay' })).not.toEqual(r);
    seam.inserted = 0;
    const parts = bufferParts([[pt(0, 0), pt(1000, 0)]], 100, 'round', 'round');
    expect(buffer([[pt(0, 0), pt(1000, 0)]], 100, 'round', 'round', { by: 'exact' })).toMatchObject({ ok: true, warnings: [] });
    expect(seam.inserted).toBe(0);
    expect(seam.engine).toEqual([1, parts.ok ? parts.value.length : -1]);
  });

  it('overlay: a refusal is the result, code and detail as the insertion gave them', () => {
    arm(3);
    expect(booleans('union', A, B, 'nonzero', { by: 'overlay' })).toEqual({ ok: false, code: 'E_INVARIANT', detail: 'planted' });
    arm(3);
    expect(buffer([[pt(0, 0), pt(1000, 0)]], 100, 'round', 'round', { by: 'overlay' })).toMatchObject({ ok: false, code: 'E_INVARIANT', detail: 'planted' });
    expect(seam.engine).toEqual([]);
  });

  it('any other value is the caller’s error, and an absent one is repair', () => {
    for (const by of ['', 'Exact', 'engine', null, 0] as unknown as 'exact'[]) {
      expect(() => booleans('union', A, B, 'nonzero', { by }), String(by)).toThrow(RangeError);
      expect(() => buffer([[pt(0, 0), pt(1000, 0)]], 100, 'round', 'round', { by }), String(by)).toThrow(RangeError);
    }
    for (const opts of [undefined, {}, { by: 'repair' as const }]) {
      arm(3);
      expect(booleans('union', A, B, 'nonzero', opts)).toEqual(booleans('union', A, B, 'nonzero', { by: 'exact' }));
      arm(3);
      expect(buffer([[pt(0, 0), pt(1000, 0)]], 100, 'round', 'round', opts)).toMatchObject({ ok: true, warnings: [] });
      expect(seam.engine).toHaveLength(1);
    }
  });
});

describe('the second try: E_INVARIANT is answered, whatever met it, and nothing else is', () => {
  it('booleans: refused at any insertion, the frame’s and a bridge’s among them, the region is the exact pass’s with no warning', () => {
    // a run of steps under minEdge that is bridged (C-0196 (1)): the bridge is the overlay's last insertion
    const stairs = [R([0, 0], [1000, 0], [1000, 1000], [0, 1000], [0, 990], [0, 980], [0, 970], [0, 960])];
    for (const [a, b] of [[A, B], [A, NEAR], [stairs, [] as LatticePoint[][]]]) {
      seam.refuse = null;
      seam.inserted = 0;
      expect(booleans('union', a, b, 'nonzero', { by: 'overlay' }).ok).toBe(true);
      const calls = seam.inserted; // the frame, every segment and, for the steps, the one bridge
      expect(calls).toBe(1 + a[0].length + (b.length === 0 ? 1 : b[0].length));
      const exact = booleans('union', a, b, 'nonzero', { by: 'exact' });
      expect(exact).toMatchObject({ ok: true, warnings: [] });
      for (let at = 0; at < calls; at += 1) {
        arm(at);
        expect(booleans('union', a, b, 'nonzero'), `refused at ${String(at)}`).toEqual(exact);
        expect(seam.engine).toEqual([a.length]);
      }
    }
  });

  it('a refusal of the arrangement’s own is served too: its detail makes no difference', () => {
    for (const detail of ['winding', 'arr: the kept boundary does not close', 'insert: no route from (0, 0) to (10, 0) keeps clearance']) {
      arm(2, 'E_INVARIANT', detail);
      expect(booleans('union', A, B, 'nonzero'), detail).toMatchObject({ ok: true, warnings: [] });
      expect(seam.engine).toEqual([1]);
    }
  });

  it('every other refusal is passed on as it came, and the engine is not asked', () => {
    const { tx, face } = arenaFace([rect(0, 0, 4000, 3000)]);
    for (const code of ['E_OUT_OF_RANGE', 'E_BELOW_MIN_EDGE', 'E_KEPT', 'E_WORK_LIMIT', 'E_DEGENERATE']) {
      const want = { ok: false, code, detail: 'planted' };
      arm(2, code);
      expect(booleans('union', A, B, 'nonzero'), code).toMatchObject(want);
      arm(2, code);
      expect(buffer([[pt(0, 0), pt(1000, 0)]], 100, 'round', 'round'), code).toMatchObject(want);
      arm(2, code);
      expect(offsetFace(tx, face, [300, 200, 100, 0]), code).toMatchObject(want);
      arm(2, code);
      expect(insetRing(tx, face, 300), code).toMatchObject(want);
      expect(seam.engine).toEqual([]);
    }
    expect(booleans('union', A, [R([0, 0], [0.5, 0], [0, 9])], 'nonzero')).toMatchObject({ ok: false, code: 'E_OUT_OF_RANGE', detail: 'x' });
    expect(booleans('union', A, [R([0, 0], [0.5, 0], [0, 9])], 'nonzero', { by: 'exact' })).toEqual({ ok: false, code: 'E_OUT_OF_RANGE', detail: 'x' });
  });

  it('offsetFace and insetRing are repair: the region a refusal took is given', () => {
    const { tx, face } = arenaFace([rect(0, 0, 4000, 3000)]);
    arm(4);
    expect(offsetFace(tx, face, [300, 200, 100, 0])).toEqual({ ok: true, value: [rect(0, 300, 3800, 2900)], warnings: [] });
    arm(1);
    expect(insetRing(tx, face, 300)).toEqual({ ok: true, value: [rect(300, 300, 3700, 2700)], warnings: [] });
    expect(seam.engine).toEqual([1]);
    // past the inradius (15 m): a trial's overlay refused, the bisection goes on from the exact pass's inset
    seam.refuse = null;
    const plain = insetRing(tx, face, 1600);
    arm(0);
    expect(insetRing(tx, face, 1600)).toEqual(plain);
    expect(seam.engine).toEqual([1]);
  });
});

describe('a buffer is the overlays’ or exact, never a mix (hardening round S6)', () => {
  // twelve parts and more: two overlays at the first level of the tree and one above them, where the attraction acts
  const chain = [pt(0, 0), pt(2000, 40), pt(4000, 0), pt(2000, 1030), pt(100, 990), pt(1900, 2000), pt(4100, 2030), pt(4000, 3000)];
  it('a refusal of any overlay of the tree: one call over all the parts, whichever overlay refused', () => {
    const parts = bufferParts([chain], 480, 'round', 'round');
    if (!parts.ok) throw new Error('parts');
    expect(parts.value.length).toBeGreaterThan(8);
    seam.inserted = 0;
    const whole = buffer([chain], 480, 'round', 'round', { by: 'overlay' });
    expect(whole.ok && whole.warnings.length > 0).toBe(true);
    const calls = seam.inserted;
    const exact = buffer([chain], 480, 'round', 'round', { by: 'exact' });
    expect(exact).toMatchObject({ ok: true, warnings: [] });
    expect(exact.ok && whole.ok && JSON.stringify(exact.value) !== JSON.stringify(whole.value)).toBe(true);
    for (const at of [0, 5, Math.floor(calls / 2), calls - 1]) {
      arm(at);
      expect(buffer([chain], 480, 'round', 'round'), `refused at ${String(at)}`).toEqual(exact);
      expect(seam.engine).toEqual([parts.value.length]);
    }
  });
});

describe('Q222: S6’s overlay at relief-60 seed 183', () => {
  const boundary = FIX.boundary.map(([x, y]) => pt(x, y));
  const curve = FIX.curve.map(([x, y]) => pt(x, y));
  it('the overlay refuses for want of a route; booleans commits, its ring 50 m from the boundary at every vertex', { timeout: 60_000 }, () => {
    expect([boundary.length, curve.length, FIX.offsetCm]).toEqual([355, 2980, 5000]);
    expect(booleans('union', [boundary], [curve], 'nonzero', { by: 'overlay' })).toMatchObject({ ok: false, code: 'E_INVARIANT', detail: expect.stringMatching(/^insert: no route from/) as string });
    expect(seam.engine).toEqual([]);
    const r = booleans('union', [boundary], [curve], 'nonzero');
    if (!r.ok) throw new Error(`refused: ${r.code} ${r.detail}`);
    expect(seam.engine).toEqual([1]);
    expect(r.warnings).toEqual([]);
    expect(regionProblems(r.value)).toEqual([]);
    const largest = r.value.reduce((m: Ring, x) => (area2Exact(x) > area2Exact(m) ? x : m), r.value[0]);
    let lo = Infinity;
    let hi = 0;
    for (const p of largest) {
      let d = Infinity;
      for (let i = 0; i < boundary.length; i += 1) d = Math.min(d, distToSegment(p.x, p.y, boundary[i], boundary[(i + 1) % boundary.length]));
      lo = Math.min(lo, d);
      hi = Math.max(hi, d);
    }
    expect(lo).toBeGreaterThan(4_996.5);
    expect(hi).toBeLessThan(5_001.5);
  });
});
