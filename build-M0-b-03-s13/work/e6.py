exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
f='bench/src/bentcut/signature.ts'
t=open(R+f).read()
i=t.index('// What a cut is measured on.'); j=t.index('// Which cuts. The signature')
t=t[:i]+'''// What a cut is measured on. A committed S8 cut leaves no record of the face it was planned on: the report carries each face's
// stop draw, ladder and rungs but no geometry. So the harness runs S8 itself on the one-face district and LISTENS (C-0242 (4);
// `FabricFaults.laid`): the stage tells of each lane its planner laid, with the face as it was planned on, the plan and the cut
// of it that was taken. Which of the lanes that stand in the output are the planner's is read off the report, rung (a)'s, whose
// cut rungs stand in the lanes' order. Each of them is measured from the plan it was told of, if that plan's chain lands on the
// committed lane: every vertex of either within attractCm + 1 cm of the other polyline. One that does not land, and one the
// stage did not tell of, is counted a miss and measured nothing; so a stage that runs another ladder never passes in silence.
//
'''+t[j:]
t=t.replace("import { LATTICE, outgoing, pointLocate, rowKey, rowsOn, kerb, type LatticePoint, type Plat } from '@plat/kernel';","import { LATTICE, outgoing, pointLocate, rowKey, rowsOn, type LatticePoint, type Plat } from '@plat/kernel';")
t=t.replace("import { type Id } from '@plat/model';","import type { Id } from '@plat/model';")
def r(a,b):
    global t
    assert t.count(a)==1,a[:70]
    t=t.replace(a,b)
r('''reported beside it (C-0242 (5)).''','''reported beside it (C-0242 (5)).''')
r('''(hardening round S3, N-2; C-0433 (2)): when the
// batch has returned, with every lane in place, each end''','''(hardening round S3, N-2; C-0433 (2)): when the
// stage has returned, with every lane in place, each end''')
r('''  /** Planner cuts whose replayed plan landed on the committed lane, and those that did not. */
''','''  /** Planner cuts whose plan, as the stage told of it, landed on the committed lane; and those that did not or were not told of. */
''')
r('''/** A district's replay: its report, its measured cuts and the counts; `overLimit` when the batch passed S8's own limit. */
''','''/** A district's run as the harness measured it: its report, its measured cuts and the counts. */
''')
r('''  /** The arrivals read from the committed geometry before the replay took any lane out (N-2). */
''','''  /** The arrivals read from the committed geometry (N-2). */
''')
r('''  /** The batch's own work passed the transaction limit S8 gives it (the run is then not S8's: the harness re-runs it). */
''','''  /** Is the run not S8's own? Never, now that S8 runs itself; a caller that is told so runs S8 beside it and measures nothing. */
''')
r('''  /** The district's L1 faces when the batch returned (before the replay took its lanes out). */
''','''  /** The district's L1 faces as S8 left them. */
''')
r('''/** The replay's landing tolerance''','''/** The landing tolerance''')
i=t.index('/**\n * Runs S8 on a one-face district and measures')
t=t[:i]+'''/** What the stage tells of a lane its planner laid. */
interface Told {
  readonly face: KerbFace;
  readonly plan: CutPlanned;
  readonly cut: CutGeometry;
}

/**
 * Runs S8 on a one-face district and measures the lanes its planner laid (see the module comment). The district keeps S8's
 * lanes. A lane of a plan that was refused is told of as well, and the lane in its place can have its id: the last told
 * under an id is the lane that stands, and it counts only where the report has a cut of rung (a) for it.
 */
export function replayDistrict(fd: FaceDistrict, kind: BentCutFaceKind): ReplayResult | { readonly error: string } {
  const told = new Map<Id, Told>();
  const faults = { ...fd.input.faults, laid: (lane: Id, face: KerbFace, plan: CutPlanned, cut: CutGeometry) => void told.set(lane, { face, plan, cut }) };
  const run = runS8({ ...fd.input, faults }, { report: undefined } as never);
  if (!run.ok) return { error: `${run.code} ${run.detail}` };
  const { lanes, blocks, infill } = run.value;
  const [refused] = infill.report.refused;
  if (refused !== undefined) return { error: `${refused.code} ${refused.detail}` };
  const [report] = infill.report.districts;
  // The rungs that cut, in the lanes' order; the commit rung's lines are no lanes.
  const made = report.rungs.filter((x) => x.rung !== 'commit' && (x.outcome === 'cut' || x.outcome === 'slit'));
  if (made.length !== lanes.length) return { error: `${String(made.length)} cut rungs for ${String(lanes.length)} lanes` };
  const planned = made.map((x) => x.rung === 'a');

  const cells = cutCells(fd.input.tables?.cut ?? loadTable('cut'));
  const wMinCm = minFrontage(fd.bands) * 100;
  const cuts: SignatureCut[] = [];
  const misses: string[] = [];
  let missed = 0;
  /** Measures lane i, or says why it cannot be. */
  const measure = (i: number): string | null => {
    const x = told.get(lanes[i].id);
    if (x === undefined) return 'the stage did not tell of it';
    const runs = chainRuns(fd.plat, GROUND, { role: 'way', entity: lanes[i].id });
    const chain = snapChain(x.cut.chain);
    if (runs.length !== 1) return `${String(runs.length)} runs`;
    if (chain === null || !lands(chain, runs[0])) return 'the planned chain does not land on the lane';
    const f0 = workingFrame(x.face, 0, { cells });
    if (!f0.ok) return 'no first frame';
    cuts.push(measureCut(kind, sampleOf(x.plan, x.cut, lineOf(f0.value), wMinCm)));
    return null;
  };
  planned.forEach((is, i) => {
    const why = is ? measure(i) : null;
    if (why === null) return;
    missed += 1;
    if (misses.length < 4) misses.push(`lane ${String(i)}: ${why}`);
  });
  const planner = planned.filter((is) => is).length;
  const deep = made.filter((x) => x.rung === 'deep').length;
  return {
    report,
    partition: { blocks, blockFaces: infill.blockFaces },
    cuts,
    counts: { cuts: lanes.length, planner, fallback: lanes.length - planner - deep, deep, matched: cuts.length, missed, misses },
    arrivals: committedArrivals(fd.plat, lanes.map((l) => l.id), planned),
    overLimit: false,
    facesAfter: districtFaces(fd.plat, fd.input.districts[0].district.id),
  };
}
'''
open(R+f,'w').write(t)
