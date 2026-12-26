exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
D='packages/layout/test/infill/'
sub(D+'fabric/batchDoor.test.ts',[("    // The ladder stops at the first count past a limit; a plan's record is charged as it is loaded.\n    expect(r.s8.work['cut.kernelCalls']).toBe(form === ARENA ? 10 : -1);","    expect(r.s8.work['cut.kernelCalls']).toBe(10 * batches);")])
sub(D+'plan/commit.test.ts',[
('''/** The first square cut by today's form,''','''/** A result of today's form as the stage hands it on: the commit rung's lines behind its own, one a refusal, 'none' for the last. */
const withLines = (made: PartitionResult, x: Planned<AskedDistrict>): PartitionResult => {
  const lines = x.refusals.map((q, i) => ({ face: '', rung: 'commit' as const, attempt: i + 1, outcome: i + 1 < x.refusals.length ? ('cut' as const) : ('none' as const), why: `${q.code} ${q.detail}` }));
  return { ...made, report: { ...made.report, rungs: [...made.report.rungs, ...lines] } };
};

/** The first square cut by today's form,'''),
("  expect(r.result.value).toEqual(today.value);\n","  const x = firstOf(r);\n  expect(x.refusals).toHaveLength(x.commit + 1);\n  expect(x.refusals[x.commit]).toEqual(x.today);\n  expect(r.result.value).toEqual(withLines(today.value, x));\n"),
("      expect({ ...got.value, seams: [] }).toEqual({ ...made, seams: [] });","      expect({ ...got.value, seams: [] }).toEqual({ ...(t === turn ? withLines(made, r.planned[t]) : made), seams: [] });"),
])
sub(D+'plan/groups.test.ts',[
("import { fixture, GROUND, P, runFixture, type","import { ARENA, fixture, GROUND, P, runFixture, type"),
("runFixture(a, { faults: { kerbRead: exactEdge }, districts,","runFixture(a, { ...ARENA, faults: { kerbRead: exactEdge }, districts,"),
])
sub(D+'plan/ladder.test.ts',[
("import { fixture, GROUND, needleWedge,","import { ARENA, fixture, GROUND, needleWedge,"),
("  return runFixture(f, { faults: { kerbRead: exactEdge }, seams","  return runFixture(f, { ...ARENA, faults: { kerbRead: exactEdge }, seams"),
("runFixture(starFixture(n), { faults: { kerbRead: exactEdge }, preset: 'MFCG' });","runFixture(starFixture(n), { ...ARENA, faults: { kerbRead: exactEdge }, preset: 'MFCG' });"),
])
sub(D+'plan/write.test.ts',[
("import { fixture, GROUND, needleWedge,","import { ARENA, fixture, GROUND, needleWedge,"),
(": { faults: { kerbRead: exactEdge } }) }",": { ...ARENA, faults: { kerbRead: exactEdge } }) }"),
("/** S8 on a fixture under the test's bands with its fabric or the plan's, and all it leaves. */","/** S8 on a fixture under the test's bands with the arena's ladder or the plan, and all it leaves. */"),
])
