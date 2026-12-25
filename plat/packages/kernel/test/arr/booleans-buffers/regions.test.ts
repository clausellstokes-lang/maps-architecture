// M0-a-08's region operations and the one engine under them (hardening round S7; Q260, Q83, Q133): `booleans`, `buffer`,
// `offsetFace`, `insetRing` and M0-a-09's `tileRings` each hand their operands to arr/onePass.ts once, whole, and give its
// region back. Pinned here:
//  - one call an operation (a module mock counts them), a buffer's parts all in it, and no insertion on the way;
//  - over random operands, the result is `cutRegion`'s to the byte for the operands the operation's definition names;
//  - no result carries a warning, an empty one and a collapsed one among them;
//  - the engine's own checks (tx/state.ts's `check`, made to fail here by their texts): E_INVARIANT with the text, passed
//    on by every operation and never thrown; any other throw propagates;
//  - real inputs, one of each caller in the product (fixtures/callers.json, fixtures/relief60-183.json).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { booleans, buffer, bufferParts, canonicalFaceRings, faceEdges, insetRing, offsetFace, ringEdgeParts, tileRings, type BooleanOp, type EndKind, type FillRule, type InsetCollapsed, type JoinKind, type Ring } from '../../../src/arr/index.js';
import { cutRegion, ENGINE_REFUSALS, type WindingReader } from '../../../src/arr/onePass.js';
import type { LatticePoint } from '../../../src/types/index.js';
import { area2Exact, arenaFace, distToSegment, pt, R, rect, regionProblems, TIMEOUT } from './support.js';

const seam = vi.hoisted(() => ({
  /** Each call of the engine by an operation: how many rings each operand held. */
  engine: [] as number[][],
  inserted: 0,
  /** The text of the `check` to fail. */
  fail: null as string | null,
}));

vi.mock('../../../src/arr/onePass.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/arr/onePass.js')>();
  const counted = (operands: readonly (readonly unknown[])[]): void => {
    seam.engine.push(operands.map((o) => o.length));
  };
  return {
    ...real,
    regionOf: (...args: Parameters<typeof real.regionOf>): ReturnType<typeof real.regionOf> => {
      counted(args[0]);
      return real.regionOf(...args);
    },
    cutRegion: (...args: Parameters<typeof real.cutRegion>): ReturnType<typeof real.cutRegion> => {
      counted(args[0]);
      return real.cutRegion(...args);
    },
  };
});

vi.mock('../../../src/insert/insertChain.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/insert/insertChain.js')>();
  return {
    ...real,
    insertChain: (...args: Parameters<typeof real.insertChain>): ReturnType<typeof real.insertChain> => {
      seam.inserted += 1;
      return real.insertChain(...args);
    },
  };
});

vi.mock('../../../src/tx/state.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/tx/state.js')>();
  return {
    ...real,
    check: (condition: boolean, message: string): void => {
      if (!condition || message === seam.fail) throw new Error(`tx: ${message}`);
    },
  };
});

afterEach(() => {
  seam.fail = null;
});

/** The engine's calls and the insertions `run` makes. */
function calls(run: () => unknown): { engine: number[][]; inserted: number } {
  seam.engine.length = 0;
  seam.inserted = 0;
  run();
  return { engine: seam.engine.slice(), inserted: seam.inserted };
}

/** What an operation gives for the engine's region: the rings, or `empty`. */
function given(operands: readonly (readonly (readonly LatticePoint[])[])[], keep: WindingReader): unknown {
  const r = cutRegion(operands, [keep]);
  if (!r.ok) return r;
  return r.value[0].length === 0 ? { ok: false, code: 'E_DEGENERATE', detail: 'empty', warnings: [] } : { ok: true, value: r.value[0], warnings: [] };
}

const A = [rect(0, 0, 1000, 1000)];
/** b's left side stands 10 cm inside a's: within the attraction distance, which no region reads. */
const NEAR = [rect(10, 200, 2000, 700)];

describe('one call of the engine an operation, and no insertion', () => {
  it('booleans, buffer, offsetFace, insetRing and tileRings: the operands whole', () => {
    const { tx, face } = arenaFace([rect(0, 0, 4000, 3000)]);
    for (const op of ['union', 'intersection', 'difference', 'xor'] as const) {
      expect(calls(() => booleans(op, [...A, ...NEAR], NEAR, 'nonzero')), op).toEqual({ engine: [[2, 1]], inserted: 0 });
    }
    // far more parts than one group of the tree that went would hold
    const chain = Array.from({ length: 30 }, (_, i) => pt(700 * i, (i % 2) * 900));
    const parts = bufferParts([chain], 480, 'round', 'round');
    if (!parts.ok) throw new Error('parts');
    expect(parts.value.length).toBeGreaterThan(50);
    expect(calls(() => buffer([chain], 480, 'round', 'round'))).toEqual({ engine: [[parts.value.length]], inserted: 0 });
    const cut = ringEdgeParts(canonicalFaceRings(tx, face), [300, 200, 100, 0]);
    expect(calls(() => offsetFace(tx, face, [300, 200, 100, 0]))).toEqual({ engine: [[1, cut.ok ? cut.value.length : -1]], inserted: 0 });
    expect(calls(() => insetRing(tx, face, 300))).toEqual({ engine: [[1]], inserted: 0 });
    expect(calls(() => tileRings([A[0], NEAR[0], rect(5000, 0, 6000, 10)]))).toEqual({ engine: [[1, 1, 1]], inserted: 0 });
  });

  it('no engine is chosen: four parameters each, and one more given is not read', () => {
    expect([booleans.length, buffer.length]).toEqual([4, 4]);
    const more = [{ by: 'overlay' }, { by: 'nonsense' }] as const;
    for (const opts of more) {
      expect((booleans as (...a: unknown[]) => unknown)('difference', A, NEAR, 'nonzero', opts)).toEqual(booleans('difference', A, NEAR, 'nonzero'));
      expect((buffer as (...a: unknown[]) => unknown)([[pt(0, 0), pt(1000, 0)]], 3, 'round', 'round', opts)).toEqual(buffer([[pt(0, 0), pt(1000, 0)]], 3, 'round', 'round'));
    }
  });

  it('nothing is drawn together: a strip of 10 cm stays in a difference, and the setbacks are the drawn ones', () => {
    const r = booleans('difference', A, NEAR, 'nonzero');
    expect(r).toEqual({ ok: true, value: [R([0, 0], [1000, 0], [1000, 200], [10, 200], [10, 700], [1000, 700], [1000, 1000], [0, 1000])], warnings: [] });
    const { tx, face } = arenaFace([rect(0, 0, 4000, 3000)]);
    expect(offsetFace(tx, face, [300, 200, 100, 0])).toEqual({ ok: true, value: [rect(0, 300, 3800, 2900)], warnings: [] });
    expect(insetRing(tx, face, 300)).toEqual({ ok: true, value: [rect(300, 300, 3700, 2700)], warnings: [] });
  });
});

describe('the result is cutRegion’s to the byte, over the operands the definition names', () => {
  const point = (m: number): fc.Arbitrary<LatticePoint> => fc.record({ x: fc.integer({ min: -m, max: m }), y: fc.integer({ min: -m, max: m }) }).map((p) => pt(p.x, p.y));
  const ring = (m: number): fc.Arbitrary<LatticePoint[]> => fc.array(point(m), { minLength: 2, maxLength: 8 });
  const size = fc.constantFrom(20, 600, 30_000);

  it('booleans, every operation under both fill rules', { timeout: TIMEOUT }, () => {
    const says: Record<BooleanOp, (a: boolean, b: boolean) => boolean> = { union: (a, b) => a || b, intersection: (a, b) => a && b, difference: (a, b) => a && !b, xor: (a, b) => a !== b };
    fc.assert(
      fc.property(size.chain((m) => fc.tuple(fc.array(ring(m), { maxLength: 3 }), fc.array(ring(m), { maxLength: 3 }))), ([a, b]) => {
        for (const fill of ['nonzero', 'evenodd'] as FillRule[]) {
          const inside = (w: number): boolean => (fill === 'nonzero' ? w !== 0 : w % 2 !== 0);
          for (const op of Object.keys(says) as BooleanOp[]) expect(booleans(op, a, b, fill), `${op} ${fill}`).toEqual(given([a, b], (w) => says[op](inside(w[0]), inside(w[1]))));
        }
      }),
      { numRuns: 500 },
    );
  });

  it('buffer, every join and end: the nonzero union of all its parts', { timeout: TIMEOUT }, () => {
    fc.assert(
      fc.property(fc.array(fc.array(point(20_000), { minLength: 1, maxLength: 7 }), { minLength: 1, maxLength: 3 }), fc.integer({ min: 0, max: 2500 }), fc.constantFrom<JoinKind>('round', 'square', 'miter'), fc.constantFrom<EndKind>('round', 'square', 'flat'), (chains, w, joins, ends) => {
        const parts = bufferParts(chains, w, joins, ends);
        if (!parts.ok) throw new Error('parts');
        expect(buffer(chains, w, joins, ends)).toEqual(given([parts.value], (n) => n[0] !== 0));
      }),
      { numRuns: 300 },
    );
  });

  it('offsetFace: the face’s rings outside every edge’s part; insetRing: its own outline', { timeout: TIMEOUT }, () => {
    const face = fc.oneof(
      fc.constantFrom([rect(0, 0, 4000, 3000)], [R([0, 0], [6000, 0], [6000, 1500], [1400, 1500], [1400, 5000], [0, 5000])], [rect(0, 0, 5000, 5000), rect(1500, 1500, 2600, 2400).reverse()]),
      fc.record({ w: fc.integer({ min: 600, max: 9000 }), h: fc.integer({ min: 600, max: 9000 }), s: fc.integer({ min: 0, max: 250 }) }).map(({ w, h, s }) => [R([0, 0], [w, s], [w + s, h], [s, h - s])]),
    );
    fc.assert(
      fc.property(face, fc.array(fc.integer({ min: 0, max: 1500 }), { minLength: 1, maxLength: 5 }), (drawn, ds) => {
        const { tx, face: f } = arenaFace(drawn);
        const rings = canonicalFaceRings(tx, f);
        const d = faceEdges(tx, f).map((_, i) => ds[i % ds.length]);
        const parts = ringEdgeParts(rings, d);
        if (!parts.ok) throw new Error('parts');
        const got = offsetFace(tx, f, d);
        expect(got).toEqual(given([rings, parts.value], (w) => w[0] !== 0 && w[1] === 0));
        // an inset is one ring of the engine's, so the engine gives it back
        const inset = insetRing(tx, f, ds[0]);
        if (inset.ok) expect(inset).toEqual(given([inset.value], (w) => w[0] !== 0));
        else expect((inset as InsetCollapsed).warnings ?? []).toEqual([]);
      }),
      { numRuns: 200 },
    );
  });
});

describe('the engine’s own checks: a failed one is E_INVARIANT with its text, passed on and never thrown', () => {
  const TEXTS = ['cutRegion: a face cycle that does not close', 'cutRegion: the kept boundary does not close', 'cutRegion: two pieces cross at no vertex'];
  it('the three texts, verbatim', () => {
    expect(ENGINE_REFUSALS).toEqual(TEXTS);
  });

  it('each, through every operation', () => {
    const { tx, face } = arenaFace([rect(0, 0, 4000, 3000)]);
    const each: [string, () => unknown][] = [
      ['cutRegion', () => cutRegion([A], [(w) => w[0] !== 0])],
      ['booleans', () => booleans('union', A, NEAR, 'nonzero')],
      ['buffer', () => buffer([[pt(0, 0), pt(1000, 0)]], 100, 'round', 'round')],
      ['offsetFace', () => offsetFace(tx, face, [300, 200, 100, 0])],
      ['insetRing', () => insetRing(tx, face, 300)],
      ['insetRing’s trials', () => insetRing(tx, face, 5000)],
      ['tileRings', () => tileRings([A[0], NEAR[0]])],
    ];
    for (const text of TEXTS) {
      for (const [name, run] of each) {
        seam.fail = null;
        expect(run(), name).not.toMatchObject({ code: 'E_INVARIANT' });
        seam.fail = text;
        expect(run(), `${name}: ${text}`).toEqual({ ok: false, code: 'E_INVARIANT', detail: text });
      }
    }
  });

  it('any other throw propagates: a reader’s, whatever it says but a listed text', () => {
    for (const text of ['tx: another check', 'cutRegion: two pieces cross at no vertex', 'tx: cutRegion: two pieces cross at no vertex ']) {
      expect(() => cutRegion([A], [() => { throw new Error(text); }]), text).toThrow(text);
    }
    expect(() => cutRegion([A], [() => { throw new RangeError('own'); }])).toThrow(RangeError);
  });
});

/** The farthest and the nearest any vertex of the ring stands from the closed boundary (cm). */
function reach(ring: Ring, boundary: readonly LatticePoint[]): [number, number] {
  const d = ring.map((p) => boundary.reduce((m, a, i) => Math.min(m, distToSegment(p.x, p.y, a, boundary[(i + 1) % boundary.length])), Infinity));
  return [Math.min(...d), Math.max(...d)];
}

/** One caller's real input (fixtures/callers.json), points as pairs. */
type Pairs = [number, number][];
type Captured = { caller: string; town: string } & ({ op: 'buffer'; chains: Pairs[]; halfWidthCm: number | number[]; joins: JoinKind; ends: EndKind } | { op: BooleanOp; a: Pairs[]; b: Pairs[]; fill: FillRule });
const read = <T>(name: string): T => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8')) as T;
const points = (r: Pairs): LatticePoint[] => r.map(([x, y]) => pt(x, y));

/** Is the ring S6's perimeter of the boundary: the largest, every vertex 50 m from the boundary? */
function perimeterAt50m(rings: readonly Ring[], boundary: readonly LatticePoint[]): void {
  const largest = rings.reduce((m: Ring, x) => (area2Exact(x) > area2Exact(m) ? x : m), rings[0]);
  const [lo, hi] = reach(largest, boundary);
  expect(lo).toBeGreaterThan(4_996.5);
  expect(hi).toBeLessThan(5_001.5);
}

describe('real inputs of the callers', () => {
  const INPUTS = read<{ inputs: Captured[] }>('callers.json').inputs;
  /** The result of each, by the first sixteen digits of its rings' sha256. */
  const DIGESTS: Record<string, string> = {
    'relief-3000-23 buffer': 'cfe9093286f94a70',
    'relief-3000-39 union': 'b126f84d2df767a7',
    'relief-3000-39 buffer': 'a78466475a7fde6f',
    'relief-3000-5 buffer': 'a2cd13ad6415b068',
    'relief-3000-33 buffer': '3cb3aeb12a0abb4c',
    'integrated-253 union': 'ad36fcb8b0f82c0f',
    'integrated-476 union': '36877ab9a19bded8',
  };
  const sha = (rings: readonly Ring[]): string => createHash('sha256').update(JSON.stringify(rings)).digest('hex').slice(0, 16);

  it.each(INPUTS.map((c) => [`${c.caller}: ${c.town} ${c.op}`, c] as const))('%s', { timeout: 60_000 }, (_name, c) => {
    let r: ReturnType<typeof booleans>;
    if (c.op === 'buffer') {
      const chains = c.chains.map(points);
      r = buffer(chains, c.halfWidthCm, c.joins, c.ends);
      const parts = bufferParts(chains, c.halfWidthCm, c.joins, c.ends);
      expect(r).toEqual(given([parts.ok ? parts.value : []], (w) => w[0] !== 0));
      if (!r.ok) throw new Error(`refused: ${r.code} ${r.detail}`);
      if (typeof c.halfWidthCm === 'number') {
        // on no side farther than the half-width, the caps' and joins' chords within the sagitta of it, 1 cm of rounding
        for (const q of r.value.flat()) {
          const d = Math.min(...chains.flatMap((ch) => ch.slice(1).map((b, i) => distToSegment(q.x, q.y, ch[i], b))));
          expect(d).toBeLessThanOrEqual(c.halfWidthCm + 1);
          if (c.ends === 'round') expect(d).toBeGreaterThanOrEqual(c.halfWidthCm - 3);
        }
      }
    } else {
      const [a, b] = [c.a.map(points), c.b.map(points)];
      r = booleans(c.op, a, b, c.fill);
      expect([c.op, c.fill]).toEqual(['union', 'nonzero']);
      expect(r).toEqual(given([a, b], (w) => w[0] !== 0 || w[1] !== 0));
      if (!r.ok) throw new Error(`refused: ${r.code} ${r.detail}`);
      if (c.town.startsWith('integrated')) perimeterAt50m(r.value, a[0]);
    }
    expect(r.warnings).toEqual([]);
    expect(regionProblems(r.value)).toEqual([]);
    expect(sha(r.value)).toBe(DIGESTS[`${c.town} ${c.op}`]);
  });

  it('the wall’s repair in its five steps on that line (rungs.ts reoffset): one ring, no point of it far from the line', { timeout: 60_000 }, () => {
    const c = INPUTS.find((x) => x.town === 'relief-3000-39' && x.op === 'union');
    if (c === undefined || c.op === 'buffer') throw new Error('no line');
    const line = points(c.a[0]);
    const ringsOf = (r: ReturnType<typeof booleans>): Ring[] => {
      if (!r.ok) throw new Error(`refused: ${r.code} ${r.detail}`);
      return r.value;
    };
    const rim = (rings: readonly Ring[]): Ring[] => ringsOf(buffer(rings.map((r) => [...r, r[0]]), 4000, 'round', 'round'));
    const region = ringsOf(booleans('union', [line], [], 'nonzero'));
    const dilated = ringsOf(booleans('union', region, rim(region), 'nonzero'));
    const closed = ringsOf(booleans('difference', dilated, rim(dilated), 'nonzero'));
    expect(regionProblems(closed)).toEqual([]);
    expect(closed).toHaveLength(1);
    // a closing holds the region it began with, to the arcs' chords
    const [, far] = reach(line, closed[0]);
    expect(far).toBeLessThan(400);
  });

  it('S6’s perimeter at relief-60 seed 183 (Q222): the ring 50 m from the boundary at every vertex', { timeout: 60_000 }, () => {
    const FIX = read<{ offsetCm: number; boundary: Pairs; curve: Pairs }>('relief60-183.json');
    const [boundary, curve] = [points(FIX.boundary), points(FIX.curve)];
    expect([boundary.length, curve.length, FIX.offsetCm]).toEqual([355, 2980, 5000]);
    const r = booleans('union', [boundary], [curve], 'nonzero');
    if (!r.ok) throw new Error(`refused: ${r.code} ${r.detail}`);
    expect(r.warnings).toEqual([]);
    expect(regionProblems(r.value)).toEqual([]);
    perimeterAt50m(r.value, boundary);
  });
});
