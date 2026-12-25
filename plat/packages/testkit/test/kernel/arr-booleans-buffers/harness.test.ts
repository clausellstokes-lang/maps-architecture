// M0-a-08's judge and verdict pinned where the agreement runs cannot fail on them (the spec notes N-39, N-40; C-0150;
// C-0206; hardening round S7): a refused verdict is classified by the step that refused — the oracle's own answer on the
// case's operands, the measurement of |ours Δ oracle| or of a face's part through that oracle, or the cross-check through the
// other's — and an own-operand refusal is excluded from C-0150's 0.1 % allowance only when every oracle that answered still
// judges the case and our result passes the hard ring checks; cases every oracle refused on its own operands are capped at
// 1 % of their family. The oracle answers here are planted (a refused result; a measuring xor made to refuse through a mock
// of M0-k-03's `symDiffArea`), so each rule meets the input that reaches it. Then the region judge's rules
// (testkit/src/invariants/regionJudge.ts): the face rule, the order of the face counts, the necks and their cap, on planted
// results and on results of the family's own draws; what no oracle is needed to see; the setup's refusals; what binds at
// every seed and what on the family's own draw alone (Q212); and the agreement runs' seed, size and cap per size, with the
// seed every verdict line, message and logged refusal carries (L18's test half; Q97).
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import fc from 'fast-check';
import { booleans, faceEdges, insetRing, type Cm, type KernelResult, type LatticePoint } from '@plat/kernel';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { compareSplit, loadOracles, oracleBoolean, OracleRefusal, type OracleEngine, type OracleResult } from '../../../src/oracles/index.js';
import { perimeterOf } from '../../../src/oracles/rings.js';
import { replaySeed } from '../../../src/oracles/refusal.js';
import { seedFamily } from '../../../src/fuzz/index.js';
import { facesOf, judgeRegion, largeFaceCount, neckCap, touchMergedFaceCount } from '../../../src/invariants/regionJudge.js';
import {
  agreementParams,
  agreementRefusalCap,
  arenaFace,
  booleanCaseArb,
  INSET_FRAME_CM,
  insetFrameExponent,
  insetLeavesLattice,
  judge,
  judgeBoolean,
  judgeBuffer,
  judgeInset,
  judgeOffset,
  newHarness,
  oracleInset,
  oracleOffset,
  ownDraw,
  ownProblems,
  replayTag,
  ringsOfEdges,
  RUNS,
  runAgreement,
  strayHoles,
  verdict,
  warningsOf,
  type BooleanCase,
  type BufferCase,
  type Harness,
} from './support.js';

/** Which engine's measuring xor refuses (null: none), and what the test's insertions refuse with (null: nothing). */
const plant: { measureRefuses: OracleEngine | null; insertion: KernelResult<never> | null } = { measureRefuses: null, insertion: null };

/** The refusal the test's own insertion of a face meets (null: none). */
vi.mock('@plat/kernel', async (importOriginal) => {
  const real = await importOriginal<typeof import('@plat/kernel')>();
  return { ...real, insertChain: (...a: Parameters<typeof real.insertChain>) => plant.insertion ?? real.insertChain(...a) };
});

vi.mock('../../../src/oracles/oracles.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/oracles/oracles.js')>();
  return {
    ...real,
    symDiffArea: (x: Parameters<typeof real.symDiffArea>[0], y: Parameters<typeof real.symDiffArea>[1], engine: OracleEngine): number => {
      if (plant.measureRefuses === engine) throw new OracleRefusal(engine, 'planted refusal of the measuring xor');
      return real.symDiffArea(x, y, engine);
    },
  };
});

const pt = (x: number, y: number): LatticePoint => ({ x: x as Cm, y: y as Cm });
const SQUARE = [pt(0, 0), pt(1000, 0), pt(1000, 1000), pt(0, 1000)];
/** A bow-tie: not a valid output ring (its edges cross), the fault no oracle is needed to see. */
const BOWTIE = [pt(0, 0), pt(1000, 1000), pt(1000, 0), pt(0, 1000)];

const sq = (x: number, y: number, s: number): LatticePoint[] => [pt(x, y), pt(x + s, y), pt(x + s, y + s), pt(x, y + s)];
/** A ring set's area (cm²), its holes taken off. */
const areaOf = (rings: readonly (readonly LatticePoint[])[]): number => rings.reduce((s, r) => s + r.reduce((a, p, i) => a + p.x * r[(i + 1) % r.length].y - r[(i + 1) % r.length].x * p.y, 0), 0) / 2;
const answer = (e: OracleEngine): OracleResult => ({ ok: true, engine: e, rings: [SQUARE.slice()], perimeterCm: 2 * perimeterOf([SQUARE]) });
const refuse = (e: OracleEngine): OracleResult => ({ ok: false, engine: e, error: `${e}: planted refusal on its own operands`, refused: true });

beforeAll(async () => {
  await loadOracles();
});

/** Runs `fn` with fast-check's global seed set to `seed` (as PLAT_FUZZ_SEED sets it), the configuration restored after. */
function withGlobalSeed<T>(seed: number, fn: () => T): T {
  const before = fc.readConfigureGlobal();
  fc.configureGlobal({ ...before, seed });
  try {
    return fn();
  } finally {
    fc.configureGlobal(before);
  }
}

afterEach(() => {
  plant.measureRefuses = null;
  plant.insertion = null;
});

describe('refusals classified by step and bounded (N-39 as amended by N-40)', () => {
  it('an own-operand refusal is excluded when the other oracle still judges the case and ours is valid', () => {
    const h = newHarness();
    judge(h, 'op', 'fam', [SQUARE], (e) => (e === 'clipper2' ? refuse(e) : answer(e)), () => 'case');
    expect(h.refusalSteps).toEqual({ 'clipper2/own': 1 });
    expect(h.refusalsExcluded).toBe(1);
    expect(h.refusalsCounted).toBe(0);
    expect(h.allOwnRefused).toEqual({});
    expect(h.report.line('op')).toMatchObject({ draws: 1, unattracted: 1, unattractedPass: 1, unjudged: 0 });
  });

  it('ours is held to the hard ring checks on an unattracted case too: a duplicated face passes the region comparison, not the judge (M0-k-03 N1)', () => {
    // ours [square, square, triangle] against the union of the square and the triangle: the same region, two faces
    // each side, |Δ| 0 — the comparison passes; the doubled square's overlapping edges are an invalid output
    const tri = [pt(3000, 0), pt(4000, 0), pt(3500, 800)];
    const union = (e: OracleEngine): OracleResult => ({ ok: true, engine: e, rings: [SQUARE.slice(), tri.slice()], perimeterCm: 2 * perimeterOf([SQUARE, tri]) });
    expect(compareSplit([SQUARE, SQUARE, tri], union('clipper2'), [])).toMatchObject({ split: 'unattracted', pass: true });
    const h = newHarness();
    judge(h, 'op', 'fam', [SQUARE, SQUARE, tri], union, () => 'case');
    expect(h.report.line('op')).toMatchObject({ draws: 1, unattracted: 1, unattractedPass: 1 });
    expect(h.invalid).toEqual(['op [fam]: invalid: crossing edges — case']);
    expect(h.failures).toEqual([]);
    h.settled.planted = 9_999;
    // the verdict's first failing line is the invalid output's (the comparison and the failures list are clean)
    expect(() => {
      verdict(h, 'op', 10_000);
    }).toThrow(/expected \[ Array\(1\) \] to deeply equal \[\]/);
  });

  it('it counts against the allowance when ours fails the hard ring checks', () => {
    const h = newHarness();
    judge(h, 'op', 'fam', [BOWTIE], (e) => (e === 'polygon-clipping' ? refuse(e) : answer(e)), () => 'case');
    expect(h.refusalSteps).toEqual({ 'polygon-clipping/own': 1 });
    expect(h.refusalsCounted).toBe(1);
    expect(h.refusalsExcluded).toBe(0);
    expect(h.invalid).toHaveLength(1);
  });

  it('it counts when the oracle that answered cannot judge the case (its measurement refused)', () => {
    const h = newHarness();
    plant.measureRefuses = 'polygon-clipping';
    judge(h, 'op', 'fam', [SQUARE], (e) => (e === 'clipper2' ? refuse(e) : answer(e)), () => 'case');
    expect(h.refusalSteps).toEqual({ 'clipper2/own': 1, 'polygon-clipping/measure': 1 });
    expect(h.refusalsCounted).toBe(2);
    expect(h.refusalsExcluded).toBe(0);
    expect(h.report.line('op').unjudged).toBe(1);
  });

  it('a refusal of the measuring xor is `measure` against its own oracle and `cross-check` against the other; both count', () => {
    const h = newHarness();
    plant.measureRefuses = 'clipper2';
    judge(h, 'op', 'fam', [SQUARE], answer, () => 'case');
    // clipper2's verdict refuses on its own xor (measure); polygon-clipping's on the cross-check through clipper2
    expect(h.refusalSteps).toEqual({ 'clipper2/measure': 1, 'polygon-clipping/cross-check': 1 });
    expect(h.refusalsCounted).toBe(2);
    expect(h.refusalsExcluded).toBe(0);
  });

  it('a case every oracle refused on its own operands is tallied per family (and excluded, ours valid)', () => {
    const h = newHarness();
    judge(h, 'op', 'fam', [SQUARE], refuse, () => 'case');
    judge(h, 'op', 'other', [SQUARE], answer, () => 'case');
    expect(h.allOwnRefused).toEqual({ fam: 1 });
    expect(h.refusalsExcluded).toBe(2);
    expect(h.refusalsCounted).toBe(0);
    expect(h.report.line('op')).toMatchObject({ draws: 1, unjudged: 1 });
  });
});

describe('the verdict’s refusal and tally bounds', () => {
  /** A harness with nothing drawn, so only the field under test can fail the verdict (a run of 0 cases). */
  const empty = (f: (h: Harness) => void): Harness => {
    const h = newHarness();
    f(h);
    return h;
  };

  it('every case every oracle refused on its own operands: at most 1 % of its family', () => {
    expect(() => {
      verdict(empty((h) => { h.sources.fam = 100; h.allOwnRefused.fam = 1; }), 'op', 0);
    }).not.toThrow();
    expect(() => {
      verdict(empty((h) => { h.sources.fam = 100; h.allOwnRefused.fam = 2; }), 'op', 0);
    }).toThrow();
    expect(() => {
      verdict(empty((h) => { h.sources.fam = 101; h.allOwnRefused.fam = 2; }), 'op', 0);
    }).not.toThrow();
  });

  it('counted refusals: at most 0.1 % of the cases (10 of 10⁴), excluded ones free', () => {
    const run = (counted: number, excluded: number): (() => void) => () => {
      const h = newHarness();
      h.refusalsCounted = counted;
      h.refusalsExcluded = excluded;
      h.report.record('op', [
        { split: 'unattracted', pass: true, refused: false, engine: 'clipper2', faces: { ours: 1, oracle: 1 }, symDiffCm2: 0, crossCheckCm2: 0, crossChecked: true, perimeterCm: 1, boundCm2: 1, failures: [] },
        { split: 'unattracted', pass: true, refused: false, engine: 'polygon-clipping', faces: { ours: 1, oracle: 1 }, symDiffCm2: 0, crossCheckCm2: 0, crossChecked: true, perimeterCm: 1, boundCm2: 1, failures: [] },
      ]);
      h.settled.planted = 9_999;
      verdict(h, 'op', 10_000);
    };
    // the guard at 10⁴ asks 1 000 unattracted draws: this harness has one, so only the guard and the refusals can speak
    expect(run(10, 500)).toThrow(/expected 1 to be greater than or equal to 1000/);
    expect(run(11, 0)).toThrow(/expected 11 to be less than or equal to 10/);
  });
});

describe('faces touching at a point counted as one (C-0206 (8))', () => {
  it('joins faces that share a vertex or meet at a vertex inside an edge, and nothing else', () => {
    expect(touchMergedFaceCount([sq(0, 0, 1000), sq(1000, 1000, 1000)])).toBe(1);
    expect(touchMergedFaceCount([sq(0, 0, 1000), [pt(1000, 500), pt(1500, 0), pt(2000, 500), pt(1500, 1000)]])).toBe(1);
    expect(touchMergedFaceCount([sq(0, 0, 1000), sq(1001, 1001, 1000)])).toBe(2);
    expect(touchMergedFaceCount([sq(0, 0, 1000), sq(1000, 1000, 1000), sq(5000, 0, 10)])).toBe(2);
    expect(touchMergedFaceCount([])).toBe(0);
    // a corner of the first face on an edge of the second (the edge x + y = 2 000 through (1 000, 1 000))
    expect(touchMergedFaceCount([sq(0, 0, 1000), [pt(500, 1500), pt(1500, 500), pt(2000, 2000)]])).toBe(1);
    expect(touchMergedFaceCount([sq(0, 0, 1000), [pt(500, 1501), pt(1500, 501), pt(2000, 2000)]])).toBe(2);
  });

  it('a count apart where the faces touch at a point is settled there; two faces apart against one are a neck, counted with its input', () => {
    const touching = [sq(0, 0, 1000), sq(1000, 1000, 1000)];
    const joined: OracleResult[] = (['clipper2', 'polygon-clipping'] as const).map((e) => ({
      ok: true,
      engine: e,
      // the same two squares joined by an 18 cm² neck at the corner, its corners 3 cm apart (no hot-pixel cluster): one face
      rings: [[pt(0, 0), pt(1000, 0), pt(1000, 997), pt(1003, 1000), pt(2000, 1000), pt(2000, 2000), pt(1000, 2000), pt(1000, 1003), pt(997, 1000), pt(0, 1000)]],
      perimeterCm: 16_000,
    }));
    const h = newHarness();
    judge(h, 'op', 'fam', touching, (e) => joined[e === 'clipper2' ? 0 : 1], () => 'case');
    expect(h.failures).toEqual([]);
    expect(h.counted).toEqual({ 'clipper2/touch': 1, 'polygon-clipping/touch': 1 });
    const h2 = newHarness();
    judge(h2, 'op', 'fam', [sq(0, 0, 1000), sq(1002, 1002, 1000)], (e) => joined[e === 'clipper2' ? 0 : 1], () => 'case');
    expect(h2).toMatchObject({ failures: [], counted: {}, necks: { clipper2: { cases: 1, kept: ['op [fam] vs clipper2: 2 faces against 1 — case'] }, 'polygon-clipping': { cases: 1 } } });
  });
});

describe('the inset oracle’s scaled frame (C-0261)', () => {
  it('takes the largest power of two that keeps the strips’ reach inside the frame, and refuses past it', () => {
    expect(insetFrameExponent(INSET_FRAME_CM)).toBe(-1);
    expect(insetFrameExponent(Number.POSITIVE_INFINITY)).toBe(-1);
    expect(insetFrameExponent(Number.NaN)).toBe(-1);
    expect(insetFrameExponent(INSET_FRAME_CM - 1)).toBe(0);
    expect(insetFrameExponent(INSET_FRAME_CM / 2)).toBe(0);
    expect(insetFrameExponent(INSET_FRAME_CM / 2 - 1)).toBe(1);
    for (const reach of [1, 4_321, 123_456.7, 1_999_999]) {
      const k = insetFrameExponent(reach);
      expect(2 ** k * reach).toBeLessThan(INSET_FRAME_CM);
      expect(2 ** (k + 1) * reach).toBeGreaterThanOrEqual(INSET_FRAME_CM);
    }
  });
});

describe('the inset oracle’s construction at the largest k, and its rounding back (C-0261)', () => {
  // thin triangles inset outward whose strips' reach leaves k = 1: a frame of 2¹ keeps the construction's error far
  // inside the bound, where the unscaled frame (S = 1) puts it near 0.7 of the bound on a correct answer of ours
  const thin: [[number, number][], number][] = [
    [[[59244, -45249], [59551, -45129], [47908, -15657]], -1622],
    [[[-19690, 3888], [-19453, 3930], [-23533, 26231]], -2412],
  ];
  it('builds in the frame 2ᵏ for the largest k that fits, also where k is 1 – 3', () => {
    for (const [xy, d] of thin) {
      const af = arenaFace([xy.map(([x, y]) => pt(x, y))]);
      expect(af).not.toBeNull();
      if (af === null) return;
      const [face] = ringsOfEdges(faceEdges(af.tx, af.face));
      const ours = insetRing(af.tx, af.face, d);
      expect(ours.ok).toBe(true);
      for (const e of ['clipper2', 'polygon-clipping'] as const) {
        const v = compareSplit(ours, oracleInset(face, d, e), warningsOf(ours));
        expect(v.split, e).toBe('unattracted');
        expect(v.pass, e).toBe(true);
        expect(v.symDiffCm2 / v.boundCm2, e).toBeLessThan(0.3);
      }
    }
  });

  it('drops a ring the final rounding leaves without area: a sub-centimetre sliver is no face (the exact inset is not empty)', () => {
    // inradius 275.11 cm: inset by 275 the exact result is a triangle about 0.7 cm across, which rounds to one or two
    // lattice points
    const tri = [pt(0, 0), pt(674, -37), pt(753, 1713)];
    for (const e of ['clipper2', 'polygon-clipping'] as const) {
      const r = oracleInset(tri, 275, e);
      expect(r).toMatchObject({ ok: true, rings: [] });
      expect(oracleInset(tri, 274, e)).toMatchObject({ ok: true, rings: [expect.any(Array)] });
    }
  });
});

describe('the face services’ judges on planted answers (C-0206 (9); §3.7 Insets)', () => {
  const OCTAGON = [pt(-14207, 9163), pt(-13985, 9255), pt(-13893, 9477), pt(-13985, 9699), pt(-14207, 9791), pt(-14429, 9699), pt(-14521, 9477), pt(-14429, 9255)];
  const L_FACE = [pt(0, 0), pt(3000, 0), pt(3000, 1000), pt(1000, 1000), pt(1000, 3000), pt(0, 3000)];
  const planted = (r: KernelResult<LatticePoint[][]>): typeof insetRing => () => r;

  it('an E_OUT_OF_RANGE on a face whose exact outward inset stays inside the lattice is a failure, never settled', () => {
    const h = newHarness();
    judgeInset(h, { rings: [OCTAGON], dists: [-100], source: 'planted' }, planted({ ok: false, code: 'E_OUT_OF_RANGE', detail: 'planted' }));
    expect(h.settled).toEqual({});
    expect(h.failures.length).toBeGreaterThan(0);
    expect(h.failures[0]).toMatch(/^insetRing \[planted\]: E_OUT_OF_RANGE planted on a convex face/);
    // the same answer where the exact inset does leave the lattice (pins.test.ts' gate face) is settled
    const edge = [pt(8222703, 1266939), pt(8388126, 1419952), pt(8371635, 1644687), pt(8185648, 1771914), pt(7970217, 1705829), pt(7887566, 1496194), pt(7999933, 1300870)];
    const h2 = newHarness();
    judgeInset(h2, { rings: [edge], dists: [-634], source: 'planted' }, planted({ ok: false, code: 'E_OUT_OF_RANGE', detail: 'planted' }));
    expect(h2.settled).toEqual({ 'E_OUT_OF_RANGE: the outward inset leaves the lattice': 1 });
    expect(h2.failures).toEqual([]);
  });

  it('a non-convex face is settled only on E_NON_CONVEX: any other answer of ours is a failure', () => {
    const h = newHarness();
    judgeInset(h, { rings: [L_FACE], dists: [100], source: 'planted' }, planted({ ok: true, value: [L_FACE.slice()], warnings: [] }));
    judgeInset(h, { rings: [L_FACE], dists: [100], source: 'planted' }, planted({ ok: false, code: 'E_DEGENERATE', detail: 'collapsed' }));
    expect(h.settled).toEqual({});
    expect(h.failures).toHaveLength(2);
    for (const f of h.failures) expect(f).toMatch(/^insetRing \[planted\]: a non-convex face not refused E_NON_CONVEX/);
    // our real answer on it is settled
    const h2 = newHarness();
    judgeInset(h2, { rings: [L_FACE], dists: [100], source: 'planted' });
    expect(h2.settled).toEqual({ 'E_NON_CONVEX on a non-convex face': 1 });
    expect(h2.failures).toEqual([]);
  });

  it('oracleOffset’s covered face: empty only where an edge’s distance reaches its farthest vertex', () => {
    // a 10 m square, its bottom edge set back by d: every face vertex lies within 10 m of it (the top ones farthest)
    const square = [pt(0, 0), pt(1000, 0), pt(1000, 1000), pt(0, 1000)];
    const edges = square.map((a, i) => ({ a, b: square[(i + 1) % 4] }));
    for (const e of ['clipper2', 'polygon-clipping'] as const) {
      // 7 m: past half the farthest distance, short of it — the 3 m strip along the top is left
      const r = oracleOffset([square], edges, [700, 0, 0, 0], e);
      expect(r.ok, e).toBe(true);
      if (!r.ok) return;
      expect(r.rings, e).toHaveLength(1);
      const area = Math.abs(r.rings[0].reduce((s, q, i) => s + q.x * r.rings[0][(i + 1) % r.rings[0].length].y - r.rings[0][(i + 1) % r.rings[0].length].x * q.y, 0)) / 2;
      expect(Math.abs(area - 300_000), e).toBeLessThan(2_000);
      // 10 m: the whole face
      expect(oracleOffset([square], edges, [1000, 0, 0, 0], e)).toMatchObject({ ok: true, rings: [] });
    }
  });
});

describe('an outward inset that leaves the lattice (C-0206 (9))', () => {
  const ring = [pt(8222703, 1266939), pt(8388126, 1419952), pt(8371635, 1644687), pt(8185648, 1771914), pt(7970217, 1705829), pt(7887566, 1496194), pt(7999933, 1300870)];
  it('is settled only when the exact inset reaches 2²³', () => {
    expect(insetLeavesLattice(ring, -634)).toBe(true);
    // the face's rightmost vertex stands 481 cm inside the lattice's edge: an outward inset of 400 cm stays inside
    expect(insetLeavesLattice(ring, -400)).toBe(false);
    expect(insetLeavesLattice(ring.map((p) => pt(p.x - 10_000, p.y)), -634)).toBe(false);
  });
});

describe('our engine’s own faults, no oracle needed (hardening round S7)', () => {
  it('a refusal that is no lawful answer is a failure with its case: E_INVARIANT, the engine’s own check, first of all', () => {
    for (const [code, detail] of [['E_INVARIANT', 'cutRegion: two pieces cross at no vertex'], ['E_BELOW_MIN_EDGE', 'x'], ['E_OUT_OF_RANGE', 'x'], ['E_DEGENERATE', 'collapsed']] as const) {
      const h = newHarness();
      judge(h, 'op', 'fam', { ok: false, code, detail }, answer, () => 'case');
      expect(h.failures, code).toHaveLength(1);
      expect(h.failures[0], code).toContain(`ours: ${code} ${detail}`);
    }
    // `empty` reads as no rings: right where the oracle's region is empty too, a lost face where it is not
    const h = newHarness();
    const none: KernelResult<LatticePoint[][]> = { ok: false, code: 'E_DEGENERATE', detail: 'empty' };
    judge(h, 'op', 'fam', none, (e) => ({ ok: true, engine: e, rings: [], perimeterCm: 8_000 }), () => 'case');
    expect(h.failures).toEqual([]);
    judge(h, 'op', 'fam', none, answer, () => 'case');
    expect(h.failures).toHaveLength(1);
  });

  it('a warning, a hole in no outer ring and a crossing are invalid; an edge under minEdge is not', () => {
    const warned: KernelResult<LatticePoint[][]> = { ok: true, value: [SQUARE], warnings: [{ code: 'W_ATTRACTED', count: 1 }] };
    expect(ownProblems(warned)).toEqual(['a warning where nothing is attracted']);
    expect(ownProblems({ ok: false, code: 'E_DEGENERATE', detail: 'empty', warnings: [{ code: 'W_ATTRACTED', count: 1 }] } as KernelResult<LatticePoint[][]>)).toEqual(['a warning where nothing is attracted']);
    expect(ownProblems([sq(0, 0, 1000), sq(200, 200, 50).reverse()])).toEqual([]);
    expect([strayHoles([sq(0, 0, 100), sq(20, 20, 50).reverse()]), strayHoles([sq(0, 0, 100), sq(200, 20, 50).reverse()])]).toEqual([0, 1]);
    expect(ownProblems([sq(0, 0, 1000), sq(2000, 200, 50).reverse()])).toEqual(['invalid: a hole in no outer ring']);
    expect(ownProblems([BOWTIE])).toEqual(['invalid: crossing edges', 'invalid: degenerate ring']);
    // a corner cut 10 cm across
    const h = newHarness();
    judge(h, 'op', 'fam', [[pt(0, 0), pt(990, 0), pt(1000, 5), pt(1000, 1000), pt(0, 1000)]], answer, () => 'case');
    expect([h.invalid, h.failures]).toEqual([[], []]);
    judge(h, 'op', 'fam', warned, answer, () => 'case');
    expect(h.invalid).toEqual(['op [fam]: a warning where nothing is attracted — case']);
  });

  it('the setup’s refusal — insertChain would not lay the case’s face — is counted as the setup’s, and is no failure', () => {
    plant.insertion = { ok: false, code: 'E_INVARIANT', detail: 'planted' };
    const h = newHarness(7);
    expect(judgeOffset(h, { rings: [SQUARE], dists: [100], source: 'fam' })).toBeNull();
    expect(h).toMatchObject({ setup: { E_INVARIANT: 1 }, settled: {}, failures: [], invalid: [] });
    expect(h.report.line('offsetFace').draws).toBe(0);
    // another refusal of the insertion settles the case: the draw is no face
    plant.insertion = { ok: false, code: 'E_DEGENERATE', detail: 'empty' };
    expect(judgeOffset(h, { rings: [SQUARE], dists: [100], source: 'fam' })).toBeNull();
    expect(h).toMatchObject({ setup: { E_INVARIANT: 1 }, settled: { 'arena refused the face': 1 } });
    plant.insertion = null;
    expect(judgeOffset(h, { rings: [SQUARE], dists: [100], source: 'fam' })).toMatchObject({ ok: true });
  });
});

describe('the region judge (regionJudge.ts; hardening round S7)', () => {
  /** A strip 10 m long and w cm wide beside the square; its √2 cm × perimeter is 2 838 cm² and more, so 2 cm wide it is a shard. */
  const strip = (w: number): LatticePoint[] => [pt(3000, 0), pt(4000, 0), pt(4000, w), pt(3000, w)];
  const against = (rings: LatticePoint[][], perimeterCm = 1_000_000) => (e: OracleEngine): OracleResult => ({ ok: true, engine: e, rings: rings.map((r) => r.slice()), perimeterCm });
  const judged = (ours: LatticePoint[][], theirs: LatticePoint[][], perimeterCm?: number): Harness => {
    const h = newHarness();
    judge(h, 'op', 'fam', ours, against(theirs, perimeterCm), () => 'case');
    return h;
  };

  it('THE FACE RULE: a face lost in a large result fails though its area is far inside the whole result’s bound, on either side', () => {
    // 1 000 m of perimeter allow 100 m² apart: a strip 4 cm wide is 0.4 m², a dropped face of 30 m² is 0.3 of the bound
    const large = sq(5000, 5000, 548);
    for (const lost of [strip(4), large]) {
      const h = judged([SQUARE], [SQUARE, lost]);
      expect(h.failures).toHaveLength(1);
      expect(h.failures[0]).toMatch(/^op \[fam\] vs clipper2: faces, face \(faces 1\/2, .*, a face of the oracle’s \d+\.\d ≤ \d+\.\d\?\) — case$/);
      expect(judged([SQUARE, lost], [SQUARE]).failures[0]).toContain('a face of ours');
    }
    // the same with a hole filled: a face too large where the other's hole is
    expect(judged([sq(0, 0, 3000)], [sq(0, 0, 3000), sq(1000, 1000, 548).reverse()]).failures[0]).toContain('a face of ours');
  });

  it('a strip 2 cm wide lost is a shard and passes, one 4 cm wide does not; the counts then agree with the shards left out', () => {
    expect(judged([SQUARE], [SQUARE, strip(2)])).toMatchObject({ failures: [], counted: { 'clipper2/shard': 1, 'polygon-clipping/shard': 1 }, necks: { clipper2: { cases: 0 } } });
    expect(judged([SQUARE], [SQUARE, strip(4)]).failures).toHaveLength(1);
  });

  it('a square grown by 2 cm on every side fails, by the face rule alone where the perimeter is long; moved 2 cm along one side it is within it', () => {
    // 2 cm round 40 m are 8 016 cm² against √2 × 4 016 cm²
    expect(judged([sq(-2, -2, 1004)], [SQUARE]).failures[0]).toMatch(/vs clipper2: face \(/);
    expect(judged([sq(-2, -2, 1004)], [SQUARE], 8_000).failures[0]).toMatch(/vs clipper2: area \(/);
    expect(judged([[pt(0, 0), pt(1002, 0), pt(1002, 1000), pt(0, 1000)]], [SQUARE]).failures).toEqual([]);
  });

  it('the shard rule’s count leaves out the faces of area ≤ √2 cm × their perimeter, holes counted in both', () => {
    expect(largeFaceCount([])).toBe(0);
    expect(largeFaceCount([SQUARE])).toBe(1);
    expect(largeFaceCount([SQUARE, strip(2)])).toBe(1);
    expect(largeFaceCount([SQUARE, strip(3)])).toBe(2);
    // a frame 2 cm wide round a hole: a large outline, a face the rule leaves out
    expect(largeFaceCount([sq(0, 0, 1000), sq(2, 2, 996).reverse()])).toBe(0);
    expect(largeFaceCount([sq(0, 0, 1000), sq(3, 3, 994).reverse()])).toBe(1);
  });

  it('a hole goes to the smallest outer ring that holds it: a face in a hole is a face of its own', () => {
    const rings = [sq(0, 0, 1000), sq(100, 100, 800).reverse(), sq(200, 200, 600), sq(300, 300, 400).reverse(), sq(2000, 0, 100)];
    expect(facesOf(rings)).toEqual([[rings[0], rings[1]], [rings[2], rings[3]], [rings[4]]]);
    // the hole touches its outer ring at a vertex inside an edge
    const touching = [sq(0, 0, 1000), [pt(500, 0), pt(300, 400), pt(700, 400)]];
    expect(facesOf(touching)).toEqual([touching]);
  });

  it('a part the oracle’s engine will not measure is a refused measure, counted as one', () => {
    const refusing = (): number => {
      throw new OracleRefusal('clipper2', 'planted refusal of the difference');
    };
    const r = judgeRegion([SQUARE], against([SQUARE, strip(4)])('clipper2'), { outside: refusing });
    expect(r).toMatchObject({ partRefused: true, count: null, verdict: { pass: false, refused: true, failures: [expect.stringMatching(/^refused: .*planted refusal of the difference/)] } });
  });

  it('A NECK: counted and printed with its input at any seed; one above the cap fails the run', () => {
    // two squares 2 cm apart against one ring round both: every face within the rule, no step settles the count
    const theirs = [pt(0, 0), pt(1000, 0), pt(1000, 499), pt(1002, 499), pt(1002, 0), pt(2002, 0), pt(2002, 1000), pt(1002, 1000), pt(1002, 501), pt(1000, 501), pt(1000, 1000), pt(0, 1000)];
    const ours = [SQUARE, sq(1002, 0, 1000)];
    const h = judged(ours, [theirs]);
    expect(h).toMatchObject({ failures: [], counted: {}, necks: { clipper2: { cases: 1, kept: ['op [fam] vs clipper2: 2 faces against 1 — case'] } } });
    expect([1, 999, 1_000, 1_001, 10_000].map(neckCap)).toEqual([1, 1, 1, 2, 10]);
    const run = (necks: number, runs: number, seed: number | null): (() => void) => () => {
      const g = newHarness(seed);
      for (let i = 0; i < necks; i += 1) judge(g, 'op', 'fam', ours, against([theirs]), () => `case ${String(i)}`);
      for (let i = necks; i < runs / 10; i += 1) judge(g, 'op', 'fam', [SQUARE], answer, () => 'plain');
      g.settled.planted = runs - Math.max(necks, Math.ceil(runs / 10));
      verdict(g, 'op', runs);
    };
    for (const seed of [null, 1595]) {
      expect(run(1, 100, seed)).not.toThrow();
      expect(run(2, 100, seed)).toThrow(/necks against clipper2: op \[fam\] vs clipper2: 2 faces against 1 — case 0 \| .*case 1: expected 2 to be less than or equal to 1/);
    }
  });

  it('necks.json: the last step settles the two of difference and the union; the xor is a neck, against polygon-clipping alone', () => {
    const NECKS = (JSON.parse(readFileSync(new URL('./fixtures/necks.json', import.meta.url), 'utf8')) as { necks: { name: string; engines: OracleEngine[]; input: BooleanCase }[] }).necks;
    expect(NECKS.map((c) => c.input.op).sort()).toEqual(['difference', 'difference', 'union', 'xor']);
    for (const c of NECKS) {
      const h = newHarness();
      judgeBoolean(h, { ...c.input, source: 'fixture' });
      expect([h.failures, h.invalid], c.name).toEqual([[], []]);
      const necks = (['clipper2', 'polygon-clipping'] as const).filter((e) => h.necks[e].cases > 0);
      if (c.input.op === 'xor') expect(necks, c.name).toEqual(['polygon-clipping']);
      else {
        expect(necks, c.name).toEqual([]);
        for (const e of c.engines) expect(h.counted[`${e}/snapped-shard`], `${c.name} ${e}`).toBe(1);
      }
    }
  });

  it('buffer, seed 11, case 803: a face count that differs from both oracles’ by a shard of 17 cm² (30 rings to 29)', { timeout: 120_000 }, () => {
    const c = JSON.parse(readFileSync(new URL('./fixtures/shard-803-buffer.json', import.meta.url), 'utf8')) as { input: BufferCase };
    const h = newHarness();
    const ours = judgeBuffer(h, c.input);
    expect(ours.ok && ours.value.length).toBe(30);
    expect([h.failures, h.invalid]).toEqual([[], []]);
    expect(Object.keys(h.counted).some((k) => k.endsWith('/shard'))).toBe(true);
    expect(h.report.line('buffer')).toMatchObject({ draws: 1, unattractedPass: 1 });
  });

  it('planted faults on the families’ draws at another seed than their own: a result’s smallest large face dropped fails, a shard dropped does not', { timeout: 300_000 }, () => {
    let [dropped, shards] = [0, 0];
    for (const op of ['union', 'xor'] as const) {
      fc.assert(
        fc.property(booleanCaseArb(op), (c) => {
          const ours = booleans(op, c.a, c.b, c.fill);
          if (!ours.ok || ours.value.length < 2) return;
          const faces = facesOf(ours.value).map((f) => ({ f, large: largeFaceCount(f) === 1, area: areaOf(f) }));
          const face = faces.filter((x) => x.large).sort((x, y) => x.area - y.area)[0];
          for (const lost of [face, faces.find((x) => !x.large)]) {
            if (lost === undefined) continue;
            const h = newHarness();
            judge(h, op, c.source, ours.value.filter((r) => !lost.f.includes(r)), (e) => oracleBoolean(op, c.a, c.b, c.fill, e), () => 'case');
            if (Object.keys(h.refusalSteps).length > 0) continue;
            if (lost.large) dropped += 1;
            else shards += 1;
            expect(h.failures.length > 0, `${op}: a ${lost.large ? 'face' : 'shard'} of ${lost.area.toFixed(0)} cm² dropped from ${JSON.stringify(c)}`).toBe(lost.large);
          }
        }),
        { numRuns: 300, seed: 20_261_225 },
      );
    }
    expect(dropped).toBeGreaterThan(100);
    expect(shards).toBeGreaterThan(50);
  });
});

describe('what binds at every seed, and what on the family’s own draw alone (Q212; J264)', () => {
  const OWN = seedFamily('arr/agreement/buffer', 0) | 0;
  const OTHER = 1_186_406_395; // Q212's seed: 21 refusals of the overlay in 1 000 cases, every comparison passed
  /** The verdict on a planted harness of 100 cases at the seed, 100 of them drawn and passing unless `f` takes some away. */
  const run = (seed: number | null, f: (h: Harness) => void, drawn = 100): { line: string; thrown: string } => {
    const h = newHarness(seed);
    const v = (engine: OracleEngine) => ({ split: 'unattracted' as const, pass: true, refused: false, engine, faces: { ours: 1, oracle: 1 }, symDiffCm2: 0, crossCheckCm2: 0, crossChecked: true, perimeterCm: 1, boundCm2: 1, failures: [] });
    for (let i = 0; i < drawn; i += 1) h.report.record('buffer', [v('clipper2'), v('polygon-clipping')]);
    f(h);
    let line = '';
    let thrown = '';
    const spy = vi.spyOn(console, 'info').mockImplementation((m: string) => {
      line += m;
    });
    try {
      verdict(h, 'buffer', 100);
    } catch (e) {
      thrown = (e as Error).message;
    } finally {
      spy.mockRestore();
    }
    return { line, thrown };
  };

  it('a clean run passes at any seed', () => {
    for (const seed of [OWN, OTHER, null]) expect(run(seed, () => undefined).thrown).toBe('');
  });

  it('one refusal of our engine fails at every seed, its case in the message', () => {
    for (const seed of [OWN, OTHER, null]) {
      const got = run(seed, (h) => judge(h, 'buffer', 'fam', { ok: false, code: 'E_INVARIANT', detail: 'cutRegion: x' }, answer, () => 'case 7'), 99);
      expect(got.thrown).toMatch(/: failures: expected \[ …\(1\) \]|: failures: expected \[ Array\(1\) \]|ours: E_INVARIANT cutRegion: x/);
    }
  });

  it('the face services’ setup refusals are reported apart and never asserted, and the accounting holds them', () => {
    const setup = (h: Harness): void => {
      h.setup.E_INVARIANT = 3;
    };
    const got = run(OWN, setup, 97);
    expect(got.thrown).toBe('');
    expect(got.line).toContain("setup refusals {\"E_INVARIANT\":3} (not asserted: the test's own insertion)");
    // left out of the accounting, the sum misses them
    expect(run(OWN, setup, 100).thrown).toMatch(/every case accounted for: expected 103 to be 100/);
  });

  it('the oracles’ counted refusals and N-40’s 1 % bind on the own draw, read without the environment, and are reported at another seed', () => {
    vi.stubEnv('PLAT_FUZZ_SEED', String(OTHER));
    try {
      expect([ownDraw('buffer', OWN), ownDraw('buffer', null), ownDraw('buffer', OTHER), ownDraw('union', OWN)]).toEqual([true, true, false, false]);
      expect(withGlobalSeed(OTHER, () => [ownDraw('buffer', OTHER), ownDraw('buffer', OWN)])).toEqual([false, true]);
    } finally {
      vi.unstubAllEnvs();
    }
    const counted = (h: Harness): void => {
      h.refusalsCounted = 2;
    };
    const everyOracle = (h: Harness): void => {
      h.sources.fam = 100;
      h.allOwnRefused.fam = 2;
    };
    for (const seed of [OWN, null]) {
      expect(run(seed, counted).thrown).toMatch(/counted oracle refusals against the cap 1 at 100 cases: expected 2 to be less than or equal to 1/);
      expect(run(seed, everyOracle).thrown).toMatch(/cases every oracle refused on its own operands in fam: expected 2 to be less than or equal to 1/);
      expect(run(seed, counted).line).not.toContain('not asserted: a replay seed');
    }
    for (const f of [counted, everyOracle]) expect(run(OTHER, f).thrown).toBe('');
    expect(run(OTHER, counted).line).toContain('(counted 2 of cap 1, not asserted: a replay seed, excluded 0');
  });

  it('a failure, an invalid output, a case unaccounted for and a missed guard fail at another seed too', () => {
    const at = (f: (h: Harness) => void, drawn?: number): string => run(OTHER, f, drawn).thrown;
    expect(at((h) => h.failures.push('x'))).toMatch(/: failures: expected \[ 'x' \]/);
    expect(at((h) => h.invalid.push('x'))).toMatch(/: invalid outputs: expected \[ 'x' \]/);
    expect(at(() => undefined, 99)).toMatch(/every case accounted for: expected 99 to be 100/);
    expect(at((h) => {
      h.settled.planted = 91;
    }, 9)).toMatch(/the vacuity guard: expected 9 to be greater than or equal to 10/);
  });
});

describe('the agreement runs replay from their seed and cap refusals per size (L18’s test half; Q97)', () => {
  const OPS = ['union', 'intersection', 'difference', 'xor', 'buffer', 'offsetFace', 'insetRing'] as const;
  /** Each operation's fixed H32 seed, `arr/agreement/<op>` (M0-k-01's seedFamily, read as fast-check's 32-bit integer). */
  const FIXED: Record<(typeof OPS)[number], number> = {
    union: 97_611_058,
    intersection: 282_201_358,
    difference: 1_687_073_738,
    xor: 1_396_134_398,
    buffer: 1_944_718_479,
    offsetFace: 1_708_969_334,
    insetRing: 1_915_370_055,
  };

  it('each operation’s seed: PLAT_FUZZ_SEED’s when set, else its fixed H32 seed; the size PLAT_FUZZ_RUNS', () => {
    for (const op of OPS) {
      expect(seedFamily(`arr/agreement/${op}`, 0) | 0, op).toBe(FIXED[op]);
      expect(agreementParams(op), op).toEqual({ numRuns: RUNS, seed: replaySeed() ?? FIXED[op] });
      expect(withGlobalSeed(1595, () => agreementParams(op)), op).toEqual({ numRuns: RUNS, seed: 1595 });
    }
    expect(new Set(OPS.map((op) => FIXED[op])).size).toBe(OPS.length);
  });

  it('caps the counted oracle refusals at max(1, ⌈0.001 × runs⌉): 1 at 10³, 10 at 10⁴, 1 000 at 10⁶', () => {
    expect([1_000, 10_000, 1_000_000, 12_345, 1, 0].map(agreementRefusalCap)).toEqual([1, 10, 1_000, 13, 1, 1]);
  });

  it('a run hands its seed to fast-check with its size: the same seed draws the same cases, another seed others', () => {
    /** The cases one planted run draws (each settled, so only the vacuity guard can fail its verdict) and its verdict's message. */
    const drawn = (seed: number): { cases: number[]; message: string } => {
      const cases: number[] = [];
      let message = '';
      try {
        runAgreement('op', fc.integer(), (h, c) => {
          cases.push(c);
          h.settled.planted = (h.settled.planted ?? 0) + 1;
        }, { numRuns: 20, seed });
      } catch (e) {
        message = (e as Error).message;
      }
      return { cases, message };
    };
    const a = drawn(1595);
    expect(a.cases).toHaveLength(20);
    expect(drawn(1595).cases).toEqual(a.cases);
    expect(drawn(1596).cases).not.toEqual(a.cases);
    // the planted run draws no unattracted case: its verdict fails on the guard alone, the message naming the seed
    expect(a.message).toBe('arr/op (seed 1595; replay with PLAT_FUZZ_SEED=1595): the vacuity guard: expected 0 to be greater than or equal to 2');
  });

  it('a refusal line carries the seed that replays it: a planted refusal through the harness, the line and the message pinned', () => {
    const h = newHarness(1595);
    // clipper2 refuses on its own operands and polygon-clipping's measuring xor refuses: two counted refusals, one case
    plant.measureRefuses = 'polygon-clipping';
    judge(h, 'op', 'fam', [SQUARE], (e) => (e === 'clipper2' ? refuse(e) : answer(e)), () => 'case');
    expect(h.refusalsCounted).toBe(2);
    const lines: string[] = [];
    const spy = vi.spyOn(console, 'info').mockImplementation((m: string) => {
      lines.push(m);
    });
    try {
      // 1595 is no own draw of the family's: the count is reported, and the message is the guard's (no case was judged)
      expect(() => {
        verdict(h, 'op', 1);
      }).toThrow('arr/op (seed 1595; replay with PLAT_FUZZ_SEED=1595): the vacuity guard: expected 0 to be greater than or equal to 1');
    } finally {
      spy.mockRestore();
    }
    expect(lines).toEqual([
'arr/op: seed 1595 — 1 cases — drawn 0, passed 0; refusals {"clipper2":1,"polygon-clipping":1} by step {"clipper2/own":1,"polygon-clipping/measure":1} (counted 2 of cap 1, not asserted: a replay seed, excluded 0, every oracle on its own operands {}); unjudged 1; settled {}; face counts settled past the plain step {}; necks clipper2 0, polygon-clipping 0 (cap 1 each); sources {"fam":1}; guard 1; setup refusals {} (not asserted: the test\'s own insertion) (seed 1595; replay with PLAT_FUZZ_SEED=1595)',
    ]);
    expect(replayTag(null)).toBe('seed none (an unseeded harness)');
  });

  it('a setup refusal logged for a register carries the harness’s seed (PLAT_REFUSALS_OUT)', () => {
    const dir = mkdtempSync(join(tmpdir(), 'a08-s7-'));
    const file = join(dir, 'refused.jsonl');
    vi.stubEnv('PLAT_REFUSALS_OUT', file);
    plant.insertion = { ok: false, code: 'E_INVARIANT', detail: 'planted' };
    try {
      judgeOffset(newHarness(1595), { rings: [SQUARE], dists: [100], source: 'fam' });
      const logged = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as unknown);
      expect(logged).toEqual([{ op: 'offsetFace', source: 'fam', code: 'E_INVARIANT', detail: 'planted', seed: '1595', input: { rings: [SQUARE], dists: [100], source: 'fam' } }]);
    } finally {
      vi.unstubAllEnvs();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
