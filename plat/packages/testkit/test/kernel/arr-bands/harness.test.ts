// M0-a-09's judge pinned where the agreement runs cannot fail on it (round S9's Q84; M0-a-08 s4's N1 / Z26, routed by
// J402): ours is held to the hard ring checks (`own`, M0-k-03's `ringProblems`) on EVERY case — an unattracted one too —
// so an invalid output of ours that the region comparison passes (`compareSplit` against the oracle's union: the same
// point set, |Δ| 0) fails the verdict. The oracle's answer is planted (the union of a square and a triangle), so the rule
// meets the input that reaches it; the model is arr-booleans-buffers/harness.test.ts's N1 pin. No behaviour of
// support.ts changes here (its judge applies own() on every case); the pin is red under the mutant "own() on attracted
// cases only".
import type { Cm, KernelResult, LatticePoint, TileOverlap, Warning } from '@plat/kernel';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { compareSplit, loadOracles, type OracleEngine, type OracleResult } from '../../../src/oracles/index.js';
import { perimeterOf } from '../../../src/oracles/rings.js';
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import { seedFamily } from '../../../src/fuzz/index.js';
import { replaySeed } from '../../../src/oracles/refusal.js';
import { hasHole, neckCap, snapRoundRings, snapRoundTogether } from '../../../src/invariants/regionJudge.js';
import { BAND_OPS, bandParams, judge, judgePieces, judgeTile, judgeTileResult, newHarness, oracleTile, RUNS, verdict, type TileCase } from './support.js';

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

describe('arr-bands tileRings judge: the overlap refusal only where the oracle’s piece has a hole (hardening rounds S14, M0-a-08’s S7)', () => {
  /** Ours planted: the overlap refusal at the ring. */
  const refusal = (ring: number): TileOverlap => ({ ok: false, code: 'E_DEGENERATE', detail: 'overlap', ring, at: pt(0, 0), warnings: [] });
  const BIG = [pt(0, 0), pt(4000, 0), pt(4000, 4000), pt(0, 4000)];

  it('refused where the oracle’s piece has no hole: a failure — ring 1 apart from ring 0, and a neck 20 cm wide', () => {
    const apart: TileCase = { rings: [SQUARE.slice(), [pt(3000, 3000), pt(5000, 3000), pt(5000, 5000), pt(3000, 5000)]], source: 'planted' };
    // ring 0 cuts a notch into ring 1 from its upper side down to 20 cm above its lower side
    const neck: TileCase = { rings: [[pt(1000, 20), pt(2000, 20), pt(2000, 5000), pt(1000, 5000)], BIG.slice()], source: 'planted' };
    for (const c of [apart, neck]) {
      const h = newHarness();
      judgeTileResult(h, c, refusal(1));
      expect(h.failures).toHaveLength(1);
      expect(h.failures[0]).toMatch(/^tileRings planted: overlap refused at ring 1 with no hole in either oracle's piece/);
      expect(h.settled).toEqual({ overlap: 1 });
    }
  });

  it('refused where the oracle’s piece has a hole (an earlier ring inside the later one): settled, no failure, and no warning', () => {
    const c: TileCase = { rings: [[pt(1000, 1000), pt(2000, 1000), pt(2000, 2000), pt(1000, 2000)], BIG.slice()], source: 'planted' };
    const h = newHarness();
    judgeTileResult(h, c, refusal(1));
    expect([h.failures, h.settled]).toEqual([[], { overlap: 1 }]);
    const warned = newHarness();
    judgeTileResult(warned, c, { ...refusal(1), warnings: ATTRACTED.map((w) => ({ ...w })) } as TileOverlap);
    expect(warned.failures).toHaveLength(1);
    expect(warned.failures[0]).toMatch(/a warning where nothing is attracted/);
  });

  it('laid where an oracle’s piece as drawn has a hole under a centimetre that rounding closes: right (the family, seed 5)', () => {
    const of = (r: [number, number][]): LatticePoint[] => r.map(([x, y]) => pt(x, y));
    const rings = [of([[-36590, 53941], [-37310, 53266], [-36815, 53730]]), of([[-34604, 50830], [-35324, 50155], [-34829, 50619]]), of([[-34921, 51382], [-35641, 50707], [-35146, 51171]])];
    const [drawn, snapped] = [oracleTile(rings, 2, 'polygon-clipping'), oracleTile(snapRoundTogether(rings), 2, 'polygon-clipping')];
    if (!drawn.ok || !snapped.ok) throw new Error('refused');
    expect([hasHole(drawn.rings), hasHole(snapped.rings)]).toEqual([true, false]);
    const h = newHarness();
    judgeTile(h, { rings, source: 'pin' });
    expect(h.failures).toEqual([]);
    expect(h.report.line('tileRings')).toMatchObject({ draws: 3, unattractedPass: 3 });
  });

  it('THE ROUNDING IS READ ON THE RINGS TOGETHER, no pixels clustered: a strip 1 cm wide that rounding pinches off leaves a hole, refused rightly', () => {
    const of = (r: [number, number][]): LatticePoint[] => r.map(([x, y]) => pt(x, y));
    const box = [pt(100, 0), pt(400, 0), pt(400, 300), pt(100, 300)];
    const pinched: TileCase = { rings: [of([[60, 119], [106, 131], [127, 142], [127, 143], [106, 132], [60, 120]]), box], source: 'pin' };
    // neither the piece as drawn nor its rings rounded with neighbouring pixels in one shows the hole
    for (const e of ['clipper2', 'polygon-clipping'] as const) {
      const drawn = oracleTile(pinched.rings, 1, e);
      if (!drawn.ok) throw new Error('refused');
      expect([hasHole(drawn.rings), hasHole(snapRoundRings(drawn.rings))]).toEqual([false, false]);
    }
    const h = newHarness();
    judgeTile(h, pinched);
    expect([h.failures, h.settled]).toEqual([[], { overlap: 1 }]);
    // the same strip laid all the same (our piece planted without the refusal): wrong, both oracles' snapped pieces hold the hole
    const laid = newHarness();
    judgeTileResult(laid, pinched, { ok: true, value: [[pinched.rings[0]], [box]], warnings: [] });
    expect(laid.failures[0]).toMatch(/^tileRings pin: ring 1 cut without the overlap refusal where the oracles' piece has a hole/);
  });

  it('a pixel is the cell `snap` rounds to its centre: a strip side that runs along a cell’s far side is not in it', () => {
    const of = (r: [number, number][]): LatticePoint[] => r.map(([x, y]) => pt(x, y));
    const refused = [of([[98, 123], [102, 112], [150, 107], [150, 108], [102, 113], [98, 124]]), of([[100, 0], [400, 0], [400, 300], [104, 300]])];
    const laid = [of([[90, 122], [104, 124], [135, 117], [135, 118], [104, 125], [90, 123]]), of([[100, 0], [400, 0], [400, 300], [100, 300]])];
    // turned half round about the origin, where a cell owns its other side
    for (const turn of [1, -1]) {
      const turned = (rings: LatticePoint[][]): TileCase => ({ rings: rings.map((r) => r.map((p) => pt(turn * p.x || 0, turn * p.y || 0))), source: 'pin' });
      const h = newHarness();
      judgeTile(h, turned(refused));
      expect([h.failures, h.settled], String(turn)).toEqual([[], { overlap: 1 }]);
      judgeTile(h, turned(laid));
      expect([h.failures, h.settled], String(turn)).toEqual([[], { overlap: 1 }]);
    }
  });

  it('laid where one oracle alone writes two touching pieces as a ring with a hole: right', () => {
    const rings = [[pt(24855, 37455), pt(24183, 36271), pt(24653, 37099)], [pt(24965, 37153), pt(24659, 37336), pt(24596, 37000), pt(24250, 36648), pt(24792, 36446), pt(24895, 36879)]];
    const snapped = (['clipper2', 'polygon-clipping'] as const).map((e) => oracleTile(snapRoundTogether(rings), 1, e));
    expect(snapped.map((r) => r.ok && hasHole(r.rings))).toEqual([true, false]);
    const h = newHarness();
    judgeTile(h, { rings, source: 'pin' });
    expect(h.failures).toEqual([]);
    expect(h.settled).toEqual({});
  });

  it('any other refusal is a failure, the engine’s own check first of all', () => {
    const h = newHarness();
    const r: KernelResult<LatticePoint[][][]> = { ok: false, code: 'E_INVARIANT', detail: 'cutRegion: two pieces cross at no vertex' };
    judgeTileResult(h, { rings: [SQUARE.slice()], source: 'planted' }, r);
    expect(h.failures).toHaveLength(1);
    expect(h.failures[0]).toMatch(/^tileRings planted: refused E_INVARIANT cutRegion: two pieces cross at no vertex/);
  });

  it('a piece may hold an edge under minEdge, a band’s ring may not; a piece grown by 2 cm on every side fails', () => {
    const cut = [pt(0, 0), pt(990, 0), pt(1000, 5), pt(1000, 1000), pt(0, 1000)];
    const square = (e: OracleEngine): OracleResult => ({ ok: true, engine: e, rings: [SQUARE.slice()], perimeterCm: 100_000 });
    const [piece, band, grown] = [newHarness(), newHarness(), newHarness()];
    judgePieces(piece, 'op', 'fam', [cut], square);
    expect(piece.failures).toEqual([]);
    judge(band, 'op', 'fam', [cut], square, []);
    expect(band.failures).toEqual(['op fam: ours invalid: edge below minEdge']);
    judgePieces(grown, 'op', 'fam', [[pt(-2, -2), pt(1002, -2), pt(1002, 1002), pt(-2, 1002)]], square);
    expect(grown.failures[0]).toBe('op fam [clipper2, unattracted]: face');
  });
});

describe('arr-bands judge of a region: A NECK is counted by its oracle, and a run holds at most neckCap of them (M0-a-08’s hardening round S7, LINE 5 (a))', () => {
  // ours: a strip cut in two 3 cm apart; the oracle's: the one strip — every face within the face rule, no step settles the count
  const box = (x0: number, x1: number): LatticePoint[] => [pt(x0, 0), pt(x1, 0), pt(x1, 1000), pt(x0, 1000)];
  const CUT = [box(0, 2000), box(2003, 4000)];
  const answer = (of: (e: OracleEngine) => LatticePoint[][]) => (e: OracleEngine): OracleResult => ({ ok: true, engine: e, rings: of(e), perimeterCm: perimeterOf(of(e)) });
  const whole = answer(() => [box(0, 4000)]);
  const ENGINES = ['clipper2', 'polygon-clipping'] as const;

  it('counted once a case with its oracle and printed with its input, no failure; the other oracle’s agreement counts none', () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    try {
      const h = newHarness();
      for (const i of [1, 2]) judgePieces(h, 'op', 'fam', CUT, whole, `case ${String(i)}`);
      expect([h.failures, h.notes]).toEqual([[], { 'neck clipper2': 2, 'neck polygon-clipping': 2 }]);
      expect(h.report.line('op')).toMatchObject({ draws: 2, unattractedPass: 2 });
      expect(info.mock.calls.map(([line]) => String(line))).toContain('arr-bands/op fam: a neck against clipper2, 2 faces to 1 INPUT "case 2"');
      for (const e of ENGINES) {
        const one = newHarness();
        judgePieces(one, 'op', 'fam', CUT, answer((x) => (x === e ? [box(0, 4000)] : CUT)));
        expect([one.failures, one.notes], e).toEqual([[], { [`neck ${e}`]: 1 }]);
      }
    } finally {
      info.mockRestore();
    }
  });

  it('a run at the cap passes the verdict, one neck above it fails, against either oracle; no other bar of the verdict moves', () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    try {
      for (const e of ENGINES) {
        for (const [runs, cap] of [[10, 1], [1_001, 2]]) {
          expect(neckCap(runs)).toBe(cap);
          const run = (necks: number): (() => void) => {
            const h = newHarness();
            for (let i = 0; i < runs; i += 1) judgePieces(h, 'op', 'fam', CUT, i < necks ? answer((x) => (x === e ? [box(0, 4000)] : CUT)) : answer(() => CUT));
            expect([h.failures, h.notes]).toEqual([[], { [`neck ${e}`]: necks }]);
            return () => {
              verdict(h, 'op', runs);
            };
          };
          expect(run(cap), `${e}, ${String(runs)}`).not.toThrow();
          expect(run(cap + 1), `${e}, ${String(runs)}`).toThrow(`expected ${String(cap + 1)} to be less than or equal to ${String(cap)}`);
        }
      }
    } finally {
      info.mockRestore();
    }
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
