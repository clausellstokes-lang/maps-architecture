// M0-a-09's judge pinned where the agreement runs cannot fail on it (round S9's Q84; M0-a-08 s4's N1 / Z26, routed by
// J402): ours is held to the hard ring checks (`own`, M0-k-03's `ringProblems`) on EVERY case — an unattracted one too —
// so an invalid output of ours that the region comparison passes (`compareSplit` against the oracle's union: the same
// point set, |Δ| 0) fails the verdict. The oracle's answer is planted (the union of a square and a triangle), so the rule
// meets the input that reaches it; the model is arr-booleans-buffers/harness.test.ts's N1 pin. No behaviour of
// support.ts changes here (its judge applies own() on every case); the pin is red under the mutant "own() on attracted
// cases only".
import type { Cm, KernelResult, LatticePoint, TileOverlap, Warning } from '@plat/kernel';
import { beforeAll, describe, expect, it } from 'vitest';
import { compareSplit, loadOracles, type OracleEngine, type OracleResult } from '../../../src/oracles/index.js';
import { perimeterOf } from '../../../src/oracles/rings.js';
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import { seedFamily } from '../../../src/fuzz/index.js';
import { replaySeed } from '../../../src/oracles/refusal.js';
import { BAND_OPS, bandParams, judge, judgeTileResult, newHarness, partsWithinAttract, RUNS, verdict, type TileCase } from './support.js';

const pt = (x: number, y: number): LatticePoint => ({ x: x as Cm, y: y as Cm });
const SQUARE = [pt(0, 0), pt(1000, 0), pt(1000, 1000), pt(0, 1000)];
const TRI = [pt(3000, 0), pt(4000, 0), pt(3500, 800)];

/** The oracle's planted answer: the union of the square and the triangle (two faces, one region). */
const union = (e: OracleEngine): OracleResult => ({ ok: true, engine: e, rings: [SQUARE.slice(), TRI.slice()], perimeterCm: perimeterOf([SQUARE, TRI]) });

/** Ours: the square twice and the triangle — the union's point set, but the doubled square's edges overlap (invalid). */
const DOUBLED = (): LatticePoint[][] => [SQUARE.slice(), SQUARE.slice(), TRI.slice()];

const ATTRACTED: Warning[] = [{ code: 'W_ATTRACTED', count: 1 }];

beforeAll(async () => {
  await loadOracles();
});

describe('arr-bands judge: ours held to the hard ring checks on every case (Q84; M0-k-03 N1)', () => {
  it('an unattracted case: an invalid ours that passes compareSplit against the oracle fails the verdict', () => {
    // the region comparison alone passes it (the same point set, |Δ| 0), as an unattracted pass
    for (const e of ['clipper2', 'polygon-clipping'] as const) expect(compareSplit(DOUBLED(), union(e), [])).toMatchObject({ split: 'unattracted', pass: true });
    const h = newHarness();
    judge(h, 'op', 'fam', DOUBLED(), union, [], 'case');
    // the report counts it an unattracted pass; the judge keeps one 'ours invalid' line all the same
    expect(h.report.line('op')).toMatchObject({ draws: 1, unattracted: 1, unattractedPass: 1, attracted: 0 });
    expect(h.failures).toHaveLength(1);
    expect(h.failures[0]).toMatch(/^op fam: ours invalid: .*crossing edges/);
    // so the verdict throws on h.failures (the first assertion it makes: the failures list is the one non-empty array)
    expect(() => {
      verdict(h, 'op', 1);
    }).toThrow(/expected \[ Array\(1\) \] to deeply equal \[\]/);
  });

  it('an attracted case: the same check (it is on every case, never only on the attracted ones)', () => {
    const h = newHarness();
    judge(h, 'op', 'fam', DOUBLED(), union, ATTRACTED, 'case');
    expect(h.report.line('op')).toMatchObject({ draws: 1, unattracted: 0, attracted: 1 });
    // the judge's own line (compareSplit fails an attracted invalid result against each oracle besides)
    expect(h.failures.filter((f) => f.startsWith('op fam: ours invalid: '))).toHaveLength(1);
    expect(h.failures[0]).toMatch(/^op fam: ours invalid: .*crossing edges/);
  });

  it('the control: a valid ours of the same region passes the judge and the verdict', () => {
    const h = newHarness();
    judge(h, 'op', 'fam', [SQUARE.slice(), TRI.slice()], union, [], 'case');
    expect(h.failures).toEqual([]);
    expect(h.report.line('op')).toMatchObject({ draws: 1, unattracted: 1, unattractedPass: 1 });
    expect(() => {
      verdict(h, 'op', 1);
    }).not.toThrow();
  });
});

describe('arr-bands tileRings judge: an attracted overlap refusal only where §13.1 allows it (hardening round S14, notes row 6)', () => {
  /** Ours planted: the overlap refusal at ring 1, on an attracted case (W_ATTRACTED). */
  const refusal = (ring: number): KernelResult<LatticePoint[][][]> => {
    const r: TileOverlap = { ok: false, code: 'E_DEGENERATE', detail: 'overlap', ring, at: pt(0, 0), warnings: ATTRACTED.map((w) => ({ ...w })) };
    return r;
  };
  const BIG = [pt(0, 0), pt(4000, 0), pt(4000, 4000), pt(0, 4000)];

  it('refused where the oracle’s piece has neither a hole nor two boundary parts within attractCm: a failure', () => {
    // ring 1 lies apart from ring 0: its piece is ring 1 itself, a plain square
    const c: TileCase = { rings: [SQUARE.slice(), [pt(3000, 3000), pt(5000, 3000), pt(5000, 5000), pt(3000, 5000)]], source: 'planted' };
    const h = newHarness();
    judgeTileResult(h, c, refusal(1));
    expect(h.failures).toHaveLength(1);
    expect(h.failures[0]).toMatch(/^tileRings planted: overlap refused at ring 1 on an attracted case with neither a hole nor two boundary parts within attractCm/);
    expect(h.settled).toEqual({ 'overlap-attracted': 1 });
  });

  it('refused where the oracle’s piece has a hole (an earlier ring inside the later one): settled, no failure', () => {
    const c: TileCase = { rings: [[pt(1000, 1000), pt(2000, 1000), pt(2000, 2000), pt(1000, 2000)], BIG.slice()], source: 'planted' };
    const h = newHarness();
    judgeTileResult(h, c, refusal(1));
    expect(h.failures).toEqual([]);
    expect(h.settled).toEqual({ 'overlap-attracted': 1 });
  });

  it('refused where two boundary parts of the oracle’s piece lie within attractCm (a neck 20 cm wide): settled, no failure', () => {
    // ring 0 cuts a notch into ring 1 from its upper side down to 20 cm above its lower side: ring 1 less ring 0 is one
    // ring with no hole whose neck under the notch is 20 cm wide — attraction may join its two parts (§13.1), so a refusal
    // there is the design's answer
    const c: TileCase = { rings: [[pt(1000, 20), pt(2000, 20), pt(2000, 5000), pt(1000, 5000)], BIG.slice()], source: 'planted' };
    expect(partsWithinAttract([[pt(0, 0), pt(4000, 0), pt(4000, 4000), pt(2000, 4000), pt(2000, 20), pt(1000, 20), pt(1000, 4000), pt(0, 4000)]])).toBe(true);
    const h = newHarness();
    judgeTileResult(h, c, refusal(1));
    expect(h.failures).toEqual([]);
    expect(h.settled).toEqual({ 'overlap-attracted': 1 });
  });

  it('partsWithinAttract: two edges of one ring meeting at a vertex are one part; a neck or another ring within attractCm are two', () => {
    expect(partsWithinAttract([SQUARE.slice()])).toBe(false);
    expect(partsWithinAttract([SQUARE.slice(), [pt(1026, 0), pt(2000, 0), pt(2000, 1000), pt(1026, 1000)]])).toBe(true);
    expect(partsWithinAttract([SQUARE.slice(), [pt(1027, 0), pt(2000, 0), pt(2000, 1000), pt(1027, 1000)]])).toBe(false);
    // a 10 cm neck in one ring
    expect(partsWithinAttract([[pt(0, 0), pt(1000, 0), pt(1000, 495), pt(2000, 495), pt(2000, 0), pt(3000, 0), pt(3000, 1000), pt(2000, 1000), pt(2000, 505), pt(1000, 505), pt(1000, 1000), pt(0, 1000)]])).toBe(true);
  });
});

describe('L10 (ii): every agreement property of the folder draws the same cases every time', () => {
  /** Each property's fixed H32 seed, `arr-bands/agreement/<op>` (M0-k-01's seedFamily, read as fast-check's 32-bit integer). */
  const FIXED: Record<(typeof BAND_OPS)[number], number> = { corridorUnion: 1_912_178_479, deadEnd: -1_304_225_096, widened: -2_018_491_780, tileRings: 864_749_567 };

  it('each seed: PLAT_FUZZ_SEED\'s when set, else its fixed one; the size as given', () => {
    const was = fc.readConfigureGlobal();
    for (const op of BAND_OPS) {
      expect(seedFamily(`arr-bands/agreement/${op}`, 0) | 0, op).toBe(FIXED[op]);
      expect(bandParams(op), op).toEqual({ numRuns: RUNS, seed: replaySeed() ?? FIXED[op] });
      try {
        fc.configureGlobal({ ...was, seed: 1595 });
        expect(bandParams(op, 7), op).toEqual({ numRuns: 7, seed: 1595 });
      } finally {
        fc.configureGlobal(was);
      }
    }
    expect(new Set(BAND_OPS.map((op) => FIXED[op])).size).toBe(BAND_OPS.length);
  });

  it('no property of the folder is handed a size without a seed', () => {
    const calls = (file: string): string[] => {
      const text = readFileSync(new URL(file, import.meta.url), 'utf8');
      const params = [...text.matchAll(/^    \);$/gm)].map((m) => text.slice(0, m.index).trimEnd().split('\n').pop()?.trim() ?? '');
      expect(params.length, file).toBe(text.split('fc.assert(').length - 1);
      return params;
    };
    expect([...calls('./agreement-corridor.test.ts'), ...calls('./agreement-tilerings.test.ts')]).toEqual(["bandParams('corridorUnion'),", "bandParams('deadEnd', runs),", "bandParams('widened', runs),", "bandParams('tileRings'),"]);
  });
});
