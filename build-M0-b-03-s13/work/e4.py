exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
L='packages/layout/src/infill/'
sub(L+'plan/groups.ts',[
('hardening rounds S11 and S12). A plan reads','hardening rounds S11 to S13). A plan reads'),
('''//     (`PlanHow.settled`).
''','''//     (`PlanHow.settled`); a piece the finished map no longer shows is told to the stage (`PlanStage.lost`).
'''),
('''//     (`PlanStage.today`), and `Planned.today` says after what refusal.
''','''//     (`PlanStage.today`), and `Planned.today` says after what refusal. `Planned.refusals` holds them all, in order.
'''),
('''  today(job: J): KernelResult<unknown>;
}
''','''  today(job: J): KernelResult<unknown>;
  /** The stage's end: so many pieces of the district's recorded land, read again on the finished map, were not found there. */
  lost(job: J, pieces: number): void;
}
'''),
('''  /** Every refusal of a plan of the district, in order; the last is `today` where today's form cut it. */
''','''  /** Every refusal of a plan of the district, in order: the first `commit` were each followed by a new plan; one more is `today`. */
'''),
('''  /** The pieces read again on the finished map whose seed no part of the finished edge holds. */
''','''  /** The pieces of its land the stage's end read again and did not find (ladder.ts `record`); the plan's own count is in its `counts`. */
'''),
('''  if (!how.settled) return planned;
  return planned.map((x) => (x.plan === null ? x : { ...x, lost: settleOnMap(x.plan, stage.plat(), stage.key, () => stage.read(x.job), parts, how).lost }));
''','''  if (!how.settled) return planned;
  return planned.map((x) => {
    if (x.plan === null) return x;
    const { lost } = settleOnMap(x.plan, stage.plat(), stage.key, () => stage.read(x.job), parts, how);
    if (lost > 0) stage.lost(x.job, lost);
    return { ...x, lost };
  });
'''),
('''how many pieces were read and how many had changed. */
export function settleOnMap''','''how many pieces were read, had changed, were not found. */
export function settleOnMap'''),
])
sub(L+'plan/write.ts',[
('''      if (x.lost > 0) {
        warnings = { ...warnings, [LOST]: (warnings[LOST] ?? 0) + x.lost };
        warningSink(sc)?.(LOST, x.lost);
      }
''','''      if (x.lost > 0) warnings = { ...warnings, [LOST]: (warnings[LOST] ?? 0) + x.lost };
'''),
('''    result(x) {
''','''    lost: (_job, pieces) => warningSink(sc)?.(LOST, pieces),
    result(x) {
'''),
('''  /** Of a planned district, its faces as the stage's end left them; the seams as the whole town left them. */
''','''  /**
   * A district's result: of a planned one its faces and warnings as the stage's end left them; the seams as the whole town left
   * them; the commit rung's lines.
   */
'''),
])
sub(L+'bentCutFabric.ts',[
('''  /** Told of each lane the plan-first form lays by its planner (rung (a)), a harness's ear: the face as it was planned on, the plan and its cut. */
''','''  /**
   * Not a fault but a harness's ear on the plan-first form (plan/fabric.ts): told of each lane its planner laid (rung (a)), with
   * the face as it was planned on, the plan and the cut of it that stands. A plan refused later has told of its lanes too.
   */
'''),
('''  /** Asked in place of the kernel's `proveSubdivision` by the plan-first form, with the kernel's own beside it. */
''','''  /** Asked by the plan-first form in the place of the kernel's proof of a plan (`proveSubdivision`), which it is handed as `real`. */
'''),
('''/** A district as S8 asks its fabric for it. */
export interface AskedDistrict {
''','''/** A district as S8 asks its fabric for it, with the others of the fabric (`FabricStrategy.partitionAll`). */
export interface AskedDistrict {
'''),
('''  /** Cuts many districts at once: S8 hands a fabric that has it all its districts together, and `partition` the others one by one. */
''','''  /**
   * All of a run's districts of this fabric at once, over S8's shared records, which it changes: each one's result by its id. S8
   * asks a fabric that has it once; one without it is asked for each district at its turn (`partition`).
   */
'''),
('''  readonly rung: 'pre' | 'antenna' | 'a' | 'b' | 'c' | 'd' | 'deep' | 'work' | 'unresolved' | 'commit';
''','''  /**
   * 'commit' is the commit rung's (plan/groups.ts): a line of the district, its `face` empty, for each plan of it refused by the
   * proof or at the write, counted from 1 by `attempt`; 'cut' where a new plan followed, 'none' where the arena's ladder did. It
   * is no lane: a count of lanes by the rungs that cut leaves it out.
   */
  readonly rung: 'pre' | 'antenna' | 'a' | 'b' | 'c' | 'd' | 'deep' | 'work' | 'unresolved' | 'commit';
'''),
('''/** Land of a block beside its one edge: a further part of its face, or one part of a half its own spine left. */
''','''/** Land of a block beside its one edge (plan/ladder.ts): a further part of its face, or one part of a half its own spine left. */
'''),
('''  /** The block's land beside `kerb` (plan/ladder.ts); absent from the arena's ladder. */
''','''  /** The block's land beside `kerb`, empty for most; absent where the arena's ladder cut the district. */
'''),
('''  /** The stage's own warning codes (W_CUT_SLID) and counts. */
''','''  /** The stage's own warning codes (W_CUT_SLID, W_DEEP_SPINE_REFUSED, W_BLOCK_EDGE_UNREAD, W_BLOCK_SEED_LOST …) and counts. */
'''),
('''//   7. a face that stops becomes a Block''','''//   7. a face that stops becomes a Block'''),
('''// F-WORK (C-0085): cut.recursionDepth,''','''// F-WORK (C-0085): cut.recursionDepth,'''),
('''// `FabricStrategy`; §3.3 the callback form''','''// `FabricStrategy`; §3.3 the callback form'''),
])
t=open(R+L+'bentCutFabric.ts').read()
a='// unit; C-0036, C-0046, C-0085; M0-b-03). Readings: C-0237.\n'
assert t.count(a)==1
t=t.replace(a,a+'''//
// THE LADDER ON THE ARENA. S8's registered `bent-cut` is plan/fabric.ts, which plans on a copy; this one is its last resort, for a
// district whose plans are refused, and the tests' oracle of the plan. The records both write are declared here.
''')
open(R+L+'bentCutFabric.ts','w').write(t)
sub(L+'stage.ts',[
('''// The S8 Stage (§4.6, §4.1: callback form; §14 `Stage`, `StrategyRegistry.fabric`; M0-b-03): the per-district loop that
// calls each district's registered FabricStrategy — `BentCutFabric` for `bent-cut` — in lineage order, one callback L1
// transaction per district (the strategy's), over the kernel façade the runner hands it. Its registration into the base
// table is M0-x-04's. Readings: C-0237.
''','''// The S8 Stage (§4.6, §4.1: callback form; §14 `Stage`, `StrategyRegistry.fabric`; M0-b-03): it hands each district to its
// registered FabricStrategy over the kernel façade the runner hands it, in L1 callback transactions of the strategy's own, and
// gathers the results in lineage order. A fabric with `partitionAll` — `PlannedFabric`, `bent-cut`'s — gets all its districts
// together when the first of them comes; one without it is asked for each at its turn. Its registration into the base table is
// M0-x-04's. Readings: C-0237.
'''),
('default `bent-cut` → BentCutFabric. */','default `bent-cut` → PlannedFabric. */'),
(''' * S8 (§4.6): every district in lineage order through its registered fabric's `partition`; the seams carry each
 * district's new portals into the next; the lanes' widths join the shared map. Refused districts are reported.
''',''' * S8 (§4.6): every district through its registered fabric (the module comment); the seams carry each district's new
 * portals to those cut after it; the lanes' widths join the shared map. The outputs stand in lineage order. Refused
 * districts are reported.
'''),
('''  // A fabric that cuts many districts at once gets all of its own when the first of them comes.
  const together''','''  /** The answers of each fabric that cuts its districts together. */
  const together'''),
("err('E_INVARIANT', `the fabric '${d.district.fabric}' gave no answer`)","err('E_INVARIANT', `the fabric '${d.district.fabric}' gave no answer for the district ${d.district.id}`)"),
])
