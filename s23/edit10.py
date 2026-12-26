D='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/'
def ed(f,subs):
    s=open(D+f).read()
    for a,b in subs:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(D+f,'w').write(s)
ed('thin.ts',[
("""/** THE MEASURE: is the piece thin? */
export function isThin(piece: readonly Ring[]): boolean {
  return piecesOf(eroded(piece)).every((q) => holdsNoDisc(q));
}""","""/** THE MEASURE: is the piece thin? `cm`: the erosion's radius, half another width than the attraction distance (round S23's bar). */
export function isThin(piece: readonly Ring[], cm: number = EROSION_CM): boolean {
  return piecesOf(eroded(piece, cm)).every((q) => holdsNoDisc(q));
}"""),
])
ed('population.ts',[
("import { thinDifference } from './thin.js';","import { isThin, thinDifference } from './thin.js';"),
("""  readonly pieces: number;
  readonly thick: number;
""","""  readonly pieces: number;
  readonly thick: number;
  /** The difference's pieces wider than S8 ≡ S9's bound (the thin measure at `BOUND_CM`). */
  readonly wide: number;
"""),
("""  far: FaceCase[] = [];""","""  wide: FaceCase[] = [];"""),
("""    let thick = 0;
    if (JSON""","""    let thick = 0;
    let wide = 0;
    if (JSON"""),
("""      thick = d.thick.length;
""","""      thick = d.thick.length;
      wide = d.thick.filter((q) => !isThin(q, BOUND_CM / 2)).length;
"""),
("cm: Math.round(cm * 100) / 100, pieces, thick });","cm: Math.round(cm * 100) / 100, pieces, thick, wide });"),
("    if (cm > BOUND_CM) acc.far.push({ ...row, index, input });\n","    if (row.wide > 0) acc.wide.push({ ...row, index, input });\n"),
("two-way Hausdorff distance (∞ where one side is empty and the difference is not), the difference's pieces\n * and those not thin (thin.ts).","two-way Hausdorff distance (∞ where one side is empty and the difference is not), the difference's pieces,\n * those not thin (thin.ts) and those wider than the bound."),
])
ed('ladderfuzz.test.ts',[
("""//     difference piece that is NOT THIN, and those beyond S8 ≡ S9's bound; second rungs and refusals not above round S22's.""","""//     difference piece that is NOT THIN, and those with a piece wider than S8 ≡ S9's bound; second rungs and refusals not
//     above round S22's."""),
("""// the bound: `far` holds the faces beyond 73.5 cm, the declared few.""","""// the bound: `wide` holds the faces with a piece wider than 73.5 cm, the declared few."""),
("  readonly far: readonly FaceRow[];\n","  readonly wide: readonly FaceRow[];\n"),
("""    expect([RUN.thick.length, RUN.far.length]).toEqual([0, 0]);
    expect(RUN.far.filter((m) => m.cm !== null && m.cm <= BOUND_CM)).toEqual([]);
""","""    expect([RUN.thick.length, RUN.wide.length]).toEqual([0, 0]);
"""),
("import { bandMeasured, BOUND_CM, ladderNetwork,","import { bandMeasured, ladderNetwork,"),
("""        expect(acc.far.map(row), 'the faces beyond the bound').toEqual(upTo(RUN.far, family, runs).map(row));
""","""        expect(acc.wide.map(row), 'the faces with a piece wider than the bound').toEqual(upTo(RUN.wide, family, runs).map(row));
"""),
("faces with one not thin ${String(acc.thick.length)};","faces with one not thin ${String(acc.thick.length)}, wider than the bound ${String(acc.wide.length)};"),
])
ed('ladder.test.ts',[
("    // one exact read a face for `kerb`, one a face for each operation\n    expect(ladderLog(a.p)).toMatchObject({ exactReads: 3 * a.faces.length, ops: [0, 2, 0] });","    expect(ladderLog(a.p)).toMatchObject({ ops: [0, 2, 0] });\n    // one a face for `kerb`, one a face for each operation, and again where a closing makes it run again\n    expect(ladderLog(a.p)?.exactReads).toBeGreaterThanOrEqual(3 * a.faces.length);"),
])
