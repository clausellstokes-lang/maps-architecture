D='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/'
p=D+'ladder.test.ts'; s=open(p).read()
i=s.index("  it('notes row 267:"); j=s.index("});\n\n/** corridorUnion on a network in one batch of limit",i)
s=s[:i]+"""  it('notes row 267: the second rung looks at its along closings again (`offRead`), as the unswitched operation does: an end whose run vertex the kerb no longer holds is pinned first', () => {
    // draw 72's construction closes one end along the run. The spec's own read source answers with the construction, and once
    // the run has laid its kerb with a kerb that holds no vertex: the reading a second rung without its second look never makes
    const { p, faces, table } = network(ALONG_72);
    const ws = widthsOf(table);
    let looks = 0;
    const read: typeof readKerb = (o, f, ...rest) => {
      const r = readKerb(o, f, ...rest);
      if (!r.ok || edgesWithRole(p, 'kerb').length === 0) return r;
      looks += 1;
      return { ...r, value: { ...r.value, kerb: [] } };
    };
    const log = openLadderLog(p) as LadderLog;
    const r = tx(p, spec(2, AT_S9), (o) => ladderCore(o as OpenTx, faces, { ...CORRIDOR(p, ws), readBy: { read, again: true } }, REFUSE_FIRST));
    expect([r.ok, log.ops, looks]).toEqual([true, [0, 0, 1], 1]);
    healthy(p);
    expect(bandClosings(p).map((q) => q.kind)).toEqual(['folded']);
  });

  it('closing.test.ts\\'s planted outline of seed 1012 draw 3369 on the second rung, the first planted to refuse: folded as on the unswitched arena, never closed to (2251, 3991)', () => {
    const { p, faces, table } = network([
      { a: 10_565, b: 7996, hw: 390, knots: null, ends: 'square' },
      { a: 11_994, b: 7972, hw: 29, knots: null, ends: 'square' },
      { a: 13_848, b: 9725, hw: 9, knots: [362, 58], ends: 'square' },
    ]);
    const old = [[[0, 0], [4000, 0], [4000, 3943], [2693, 3986], [2251, 3991], [2289, 3944], [229, 1872], [166, 1830], [95, 1803], [0, 1792]].map(([x, y]) => P(x, y)) as LatticePoint[]];
    const log = openLadderLog(p) as LadderLog;
    const r = tx(p, spec(2, AT_S9), (o) => ladderCore(o as OpenTx, faces, { ...CORRIDOR(p, widthsOf(table)), pieces: (read) => outlinePieces(read.face === 1 ? { ...read, kerb: old } : read) }, REFUSE_FIRST));
    expect([r.ok, log.ops]).toEqual([true, [0, 0, 1]]);
    healthy(p);
    expect(bandClosings(p).map((q) => q.kind)).toEqual(['folded']);
  });
"""+s[j:]
s=s.replace("const REFUSE_FIRST = { firstRungRefuses: () => true };","const REFUSE_FIRST = { firstRungRefuses: () => true };\n/** What corridorUnion tells the engine. */\nconst CORRIDOR = (p: Plat, widths: SpineWidths): Parameters<typeof ladderCore>[2] => ({ widths, edgeRole: 'kerb', entityOf: (f) => idOf(p, p.faces[1].owner[f]), owner: null, vertexContacts: true });")
s=s.replace("setServedMode, type LadderLog } from","setServedMode, type LadderLog, type SpineWidths } from")
s=s.replace("import { AT_S9, closingsBeyond, firstBand,","import { AT_S9, edgesWithRole, firstBand,")
a="""//         arena are those of the same operation on a copy, unswitched; the same with a planted first-rung refusal on
//         closing.test.ts's 'seed 20261011 draw 1109', on a network whose construction closes an end along the run, and (notes
//         row 267) on closing.test.ts's planted outline of 'seed 1012 draw 3369', whose end only the second rung's re-read of
//         the face (`offRead`) keeps from a run vertex the kerb no longer holds (U-12);
"""
assert a in s
s=s.replace(a,"""//         arena are those of the same operation on a copy, unswitched; the same with a planted first-rung refusal on
//         closing.test.ts's 'seed 20261011 draw 1109', on its planted outline of 'seed 1012 draw 3369' and on a network whose
//         construction closes an end along the run; and the second rung LOOKS AGAIN at such a face (`offRead`; notes row 267,
//         U-12): a kerb that no longer holds the run's vertex sends the end to be pinned first;
""")
open(p,'w').write(s)
