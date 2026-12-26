exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
D='packages/layout/test/infill/planner/'
sub(D+'corner.test.ts',[
("it('drops K when the triangle A–K–foot is lower than max(0.7 m, 0.02 × |A–foot|), keeps it at or above', () => {\n","it('drops K when the triangle A–K–foot is lower than max(cut.flattenM, 0.02 × |A–foot|), keeps it at or above', () => {\n    const { flattenCm } = cutCells();\n"),
("const thr = Math.max(70, 0.02 * base);","const thr = Math.max(flattenCm, 0.02 * base);"),
("it('reads the 2 % share: a triangle between 0.7 m and 0.02 × |A–foot| high is dropped', () => {\n    // |A–foot| ≈ 7 000: the share's 140 cm governs; heights between 70 and 140 cm must flatten.\n","it('reads the 2 % share: a triangle between cut.flattenM and 0.02 × |A–foot| high is dropped', () => {\n    // |A–foot| well over 50 × cut.flattenM: the share governs; heights between the two must flatten.\n    const { flattenCm } = cutCells();\n"),
("p.cut.heightCm >= 70 && p","p.cut.heightCm >= flattenCm && p"),
("    expect(cutCells().flattenCm).toBe(70);\n","    expect(cutCells().flattenCm).toBe((loadTable('cut').cell('settings', 'flattenM').value as number) * 100);\n"),
])
sub(D+'support.ts',[
("  /** The kept corner's shape" if False else "      checkArc(A, K, F, fl.arc, ctx.minFrontageM * 100);","      checkArc(A, K, F, fl.arc, cutCells(ctx.table, ctx.preset).frontageFactor * ctx.minFrontageM * 100);"),
])
sub(D+'fillet.test.ts',[
('''// corner one cut.arc uniform keeps it sharp with chance s + (1 − s) · min(1, w_min / ℓ), s = (1 − cos δ) / 2 (no
// trigonometric call); otherwise an arc tangent to both legs, spanning the shorter leg end to end, sampled in chords no
// shorter than w_min or the lattice minimum edge,''','''// corner one cut.arc uniform keeps it sharp with chance s + (1 − s) · min(1, w / ℓ), s = (1 − cos δ) / 2 (no
// trigonometric call); otherwise an arc tangent to both legs, spanning the shorter leg end to end, sampled in chords no
// shorter than w or the lattice minimum edge, w = cut.arc.frontageFactor × w_min (J857),'''),
("import { fitFillet, planCut, sharpChance } from '../../../src/infill/planner.js';","import { loadTable, type Table } from '@plat/tables';\nimport { cutCells, fitFillet, planCut, sharpChance, type PlanContext } from '../../../src/infill/planner.js';"),
('''const SEEDS = 150;
''','''const SEEDS = 150;
/** The width a corner is judged by at CTX's w_min of 4 m (cm). */
const WIDTH = cutCells().frontageFactor * CTX.minFrontageM * 100;
'''),
("sharpChance(A, K, B, 400);\n        expect(fl.cosDelta)","sharpChance(A, K, B, WIDTH);\n        expect(fl.cosDelta)"),
("s + (1 - s) * Math.min(1, 400 / l), 12);\n        expect(fl.u)","s + (1 - s) * Math.min(1, WIDTH / l), 12);\n        expect(fl.u)"),
("          expect(fl.sharpBecause).toBe('drawn');\n","          expect(fl.sharpBecause).toBe('drawn');\n          expect(fl.chordCm).toBe(WIDTH);\n"),
("checkArc(A, K, B, fl.arc, 400);\n          // The cut","checkArc(A, K, B, fl.arc, WIDTH);\n          // The cut"),
('''describe('the sharp chance s''','''describe('the width of the corner rule: cut.arc.frontageFactor times w_min, once (M0-b-03, hardening round S13, line 2; J857)', () => {
  /** The shipped cut table with another factor. */
  const withFactor = (value: number): Table => {
    const shipped = loadTable('cut');
    const cell: Table['cell'] = (row, name) => (row === 'arc' && name === 'frontageFactor' ? { ...shipped.cell(row, name), value } : shipped.cell(row, name));
    return { ...shipped, id: 'cut', has: shipped.has.bind(shipped), cell } as Table;
  };
  /** The corners of the trapezoid's bent cuts whose legs are both longer than twice w_min, over the seeds. */
  const corners = (ctx: PlanContext) => Array.from({ length: SEEDS }, (_, i) => planCut(FACES['trapezoid'], ctx, streamsFor(i + 1))).flatMap((r) => {
    if (!r.ok || r.value.kind !== 'cut' || r.value.cut.fillet === null) return [];
    const [A, K, B] = r.value.cut.legs;
    const [a, b] = [sub(K, A), sub(B, K)];
    const l = Math.min(norm(a), norm(b));
    const s = (1 - (a.x * b.x + a.y * b.y) / (norm(a) * norm(b))) / 2;
    return l > 800 ? [{ s, l, fl: r.value.cut.fillet }] : [];
  });

  it('the chance to stay sharp and the least chord both take 1.75 w_min, read from the table; with a factor of 1 they are w_min\\'s', () => {
    expect(loadTable('cut').cell('arc', 'frontageFactor').value).toBe(1.75);
    for (const [table, width] of [[undefined, 700], [withFactor(1.75), 700], [withFactor(1), 400], [withFactor(1.25), 500]] as const) {
      const met = corners({ ...CTX, ...(table === undefined ? {} : { table }) });
      const [sharp, round] = [met.filter((x) => x.fl.sharpBecause === 'drawn'), met.filter((x) => x.fl.filleted)];
      expect([sharp.length > 3, round.length > 10], String(width)).toEqual([true, true]);
      for (const { s, l, fl } of met) expect(fl.pSharp).toBeCloseTo(s + (1 - s) * (width / l), 12);
      for (const { fl } of sharp) expect(fl.chordCm).toBe(width);
      for (const { fl } of round) for (let i = 0; i + 1 < fl.arc.length; i += 1) expect(norm(sub(fl.arc[i + 1], fl.arc[i]))).toBeGreaterThanOrEqual(width - 1e-9);
      expect(round.some(({ fl }) => fl.arc.some((q, i) => i > 0 && norm(sub(q, fl.arc[i - 1])) < 1.75 * width)), 'the least chord is near').toBe(true);
    }
  });
});

describe('the sharp chance s'''),
])
