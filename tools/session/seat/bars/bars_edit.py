import re,sys
W='/home/user/wt-eh1/plat/bench/'
def ed(f,pairs):
    t=open(W+f,encoding='utf-8').read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    return t
S=ed('src/fusion-ng/stats.ts',[
 ("  if ((M1_MEASURES as readonly string[]).includes(c.metric)) return c.verdict === 'pass' || c.verdict === 'fail' ? { ...c, verdict: 'reported', note: c.note === undefined ? NOTE_M1_MEASURE : `${NOTE_M1_MEASURE}; ${c.note}` } : c;\n",
  "  if ((M1_MEASURES as readonly string[]).includes(c.metric)) return (c.verdict === 'pass' || c.verdict === 'fail') && c.baselineIds.length === 1 ? { ...c, verdict: 'reported', note: `${NOTE_M1_MEASURE}; ${c.verdict === 'pass' ? 'in band' : 'out of band'}` } : c;\n")])
P=ed('test/bentcut-ng/phase-b.test.ts',[
 ("  RULE_B_PLACEHOLDER","") ]) if False else None
B=ed('test/bentcut-ng/phase-b.test.ts',[
 ("  type TChecks,\n} from '../../src/bentcut-ng/index.js';\nimport { areaHistogram, baselinesText, got, lengthHistogram, MEM_ROOT, ngFace, ngFacesText, ngFile, PLANTED_CUTS, put, rect, resetMem, row, scalar, threeFaces } from './support.js';\n",
  "  type NgFacesFile,\n  type TChecks,\n} from '../../src/bentcut-ng/index.js';\nimport { areaHistogram, baselinesText, got, lengthHistogram, MEM_ROOT, ngFace, ngFacesText, ngFile, PLANTED_CUTS, put, rect, resetMem, row, scalar, threeFaces } from './support.js';\n"),
 ("function planted(): Baseline[] {\n",
  "/** Reference cuts of which `share` of the bent ones are rounded: twenty bent and ten straight, PLANTED_CUTS' own ratio. */\nfunction recordedAt(share: number): typeof PLANTED_CUTS {\n  const bent = Array.from({ length: 20 }, (_, i) => ({ lengthCm: 4_000 + 10 * i, cornerT: 500, arrivalCdeg: 9_000, fillet: i < Math.round(share * 20) ? 1 : 0, bends: 1 }));\n  return [...bent, ...Array.from({ length: 10 }, (_, i) => ({ lengthCm: 3_000 + 10 * i, cornerT: -1, arrivalCdeg: 9_000, fillet: 0, bends: 0 }))];\n}\n\nfunction planted(): Baseline[] {\n"),
 ("    put(mem, 'b/baselines.json', baselinesText(rows));\n    const two = await entry(args);\n",
  "    put(mem, 'b/baselines.json', baselinesText(rows));\n    // the fillet is held to the recorded faces' own cuts (J895): planted at ours too\n    put(mem, 'b/ng-faces.json', ngFacesText(ngFile(faces.map((f) => ({ ...f, cuts: recordedAt(cutFillet(doc).get('all') ?? 0) })))));\n    const two = await entry(args);\n"),
 ("  function judge(o: { rows?: Baseline[]; records?: NgRecord[]; flatten?: ReturnType<typeof flattenFold> | null } = {}): NgComparisonReport {\n    return judgeB({ baselines: baselines(o.rows ?? rows()), rule: RULE_B, ng: NG,",
  "  function judge(o: { rows?: Baseline[]; records?: NgRecord[]; flatten?: ReturnType<typeof flattenFold> | null; ng?: NgFacesFile } = {}): NgComparisonReport {\n    return judgeB({ baselines: baselines(o.rows ?? rows()), rule: RULE_B, ng: o.ng ?? NG,"),
 ("""  it('the fillet share outside ± 0.05 of its row fails the run (inside passes)', () => {
    expect(judge({ rows: rows({ fillet: FILLET + 0.06 }) }).failing).toEqual(['cut.fillet/all']);
    expect(judge({ rows: rows({ fillet: FILLET - 0.06 }) }).failing).toEqual(['cut.fillet/all']);
    expect(judge({ rows: rows({ fillet: FILLET + 0.04 }) }).pass).toBe(true);
  });
""","""  it('the fillet share outside ± 0.05 of the recorded faces\\' own cuts fails the run; the row, of every street, stands beside and decides nothing (J895)', () => {
    expect(FILLET).toBe(0.5);
    const at = (share: number, nested: typeof PLANTED_CUTS = []) =>
      judge({ rows: rows({ fillet: 0.9 }), ng: ngFile([ngFace(1, [rect(9_000, 5_000)], 'street', recordedAt(share)), ngFace(2, [rect(9_000, 5_000), HOLE], 'street', nested, 2)]) });
    for (const s of [0.45, 0.5, 0.55]) expect([s, at(s).pass]).toEqual([s, true]);
    for (const s of [0.4, 0.6]) expect([s, at(s).failing]).toEqual([s, ['cut.fillet/all']]);
    const c = at(0.55).clauses.find((x) => x.id === 'cut.fillet/all');
    expect([c?.reference, c?.band?.lo, c?.band?.hi, c?.note]).toEqual([0.55, 0.55 - 0.05, 0.55 + 0.05, "fillet share within ± 0.05 of the reference's on the recorded faces (J857); the row, every street: 0.9"]);
    // a cut stands in the record of every face around it, and counts once: the ten rounded ones again leave 0.5, not 20 of 30
    expect(at(0.5, recordedAt(0.5).filter((x) => x.fillet === 1)).pass).toBe(true);
    // no bent cut in the record: nothing to compare with, and the clause fails
    const none = judge({ ng: ngFile([ngFace(1, [rect(9_000, 5_000)], 'street', []), ngFace(2, [rect(9_000, 5_000), HOLE], 'ring', [], 2)]) });
    expect([none.failing, none.clauses.find((x) => x.id === 'cut.fillet/all')?.note]).toEqual([['cut.fillet/all'], 'no recorded cut with a fillet to compare with (fail-safe)']);
  });
"""),
])
V=ed('test/fusion-ng/verdicts.test.ts',[
 ("import { failingOf, gateA, JUNCTION_CLAUSES, judgeA, MFCG_GATING, NOTE_MFCG_PRESET, PHASE_A_METRICS } from","import { failingOf, gateA, JUNCTION_CLAUSES, judgeA, M1_MEASURES, MFCG_GATING, NOTE_M1_MEASURE, NOTE_MFCG_PRESET, PHASE_A_METRICS } from"),
 ("    expect(v('sgd.tShare/all')).toBe('pass');\n    expect(v('sgd.deadEnds/all')).toBe('reported');\n",
  "    // the street rows are reported at M0, in band or out of it, and gate from M1 on (J895)\n    expect(v('sgd.tShare/all')).toBe('reported');\n    expect(byId(j.clauses, 'sgd.tShare/all').note).toBe(`${NOTE_M1_MEASURE}; in band`);\n    const off = byId(judge([row('sgd.tShare', 'all', 'MFCG', scalar(ours.tShare * 5))]).clauses, 'sgd.tShare/all');\n    expect([off.verdict, off.gating, off.note]).toEqual(['reported', false, `${NOTE_M1_MEASURE}; out of band`]);\n    expect(v('sgd.deadEnds/all')).toBe('reported');\n"),
 ("    expect(failing.sort()).toEqual([...JUNCTION_CLAUSES, 'sgd.tShare/all', 'sgd.deadEnds/all', 'blockc.perHa/all', 'block.courtShare/all@NG'].sort());\n",
  "    expect(failing.sort()).toEqual([...JUNCTION_CLAUSES, 'blockc.perHa/all', 'block.courtShare/all@NG'].sort());\n"),
 ("    const target = row('sgd.tShare', 'all', 'MFCG', { n: 0, seeds: 0 });\n    const j = judge([target]);\n    const c = byId(j.clauses, 'sgd.tShare/all');\n",
  "    const target = row('blockc.perHa', 'all', 'MFCG', { n: 0, seeds: 0 });\n    const j = judge([target]);\n    const c = byId(j.clauses, 'blockc.perHa/all');\n"),
 ("    expect(failingOf(j.clauses)).toContain('sgd.tShare/all');\n","    expect(failingOf(j.clauses)).toContain('blockc.perHa/all');\n"),
 ("    const d = judge([descriptive('sgd.tShare', 'all', 'MFCG')]);\n    expect([byId(d.clauses, 'sgd.tShare/all').verdict, byId(d.clauses, 'sgd.tShare/all').role]).toEqual(['reported', 'descriptive']);\n    expect(failingOf(d.clauses)).not.toContain('sgd.tShare/all');\n",
  "    const d = judge([descriptive('blockc.perHa', 'all', 'MFCG')]);\n    expect([byId(d.clauses, 'blockc.perHa/all').verdict, byId(d.clauses, 'blockc.perHa/all').role]).toEqual(['reported', 'descriptive']);\n    expect(failingOf(d.clauses)).not.toContain('blockc.perHa/all');\n"),
 ("  it('which clauses gate is C-0072\\'s list: the junction row, T / Y share, intramural dead ends, blocks per ha, and the deep-interior NG cell', () => {\n    const j = judge([]);\n",
  "  it('which clauses gate is C-0072\\'s list as J895 left it: the junction row, blocks per ha and the deep-interior NG cell; T / Y share and dead ends from M1 on', () => {\n    const j = judge([]);\n    expect([[...MFCG_GATING], [...M1_MEASURES]]).toEqual([['blockc.perHa'], ['sgd.tShare', 'sgd.deadEnds']]);\n    for (const m of M1_MEASURES) expect([m, gateA(m, 'all', 'MFCG')]).toEqual([m, false]);\n"),
])
A=ed('test/fusion-ng/phase-a.test.ts',[
 ("toEqual(['junction.angles/all/median', 'junction.angles/all/p5', 'junction.share4/all', 'sgd.tShare/all']);\n    expect(r.failing).toEqual(['sgd.deadEnds/all', 'blockc.perHa/all', 'block.courtShare/all@NG']);\n",
  "toEqual(['junction.angles/all/median', 'junction.angles/all/p5', 'junction.share4/all']);\n    expect(r.clauses.find((c) => c.id === 'sgd.tShare/all')?.verdict).toBe('reported');\n    expect(r.failing).toEqual(['blockc.perHa/all', 'block.courtShare/all@NG']);\n")])
I=ed('src/fusion-ng/index.ts',[("judgeA, junctionShift, MFCG_GATING, NOTE_MFCG_PRESET,","judgeA, junctionShift, M1_MEASURES, MFCG_GATING, NOTE_M1_MEASURE, NOTE_MFCG_PRESET,")])
for f,t in (('src/fusion-ng/stats.ts',S),('test/bentcut-ng/phase-b.test.ts',B),('test/fusion-ng/verdicts.test.ts',V),('test/fusion-ng/phase-a.test.ts',A),('src/fusion-ng/index.ts',I)): open(W+f,'w',encoding='utf-8').write(t)
print('ok')
