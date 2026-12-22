# Review of the draft: M0-x-04 S4, M0-b-02 S3, M0-b-03 S9 (the refuter, 2026-12-22)

Run on eb44e7de in a copy with `probes/prototype.diff` applied (/home/user/maps-scratch/refute-wt; its diff equals fix-wt's). Scripts and
logs: /home/user/maps-scratch/refute (`mut.py <mutant> <command>` applies one mutant, runs, restores). Tests at PLAT_FUZZ_RUNS=50.
No blocker. Nine must-fix findings (1 – 9), eight notes (10 – 17).

## Findings

**1. M0-x-04 LINE 1 — must-fix. M3 survives the pins as listed.** The pins are a lawful batch and a refused one; for both, `r.ok` alone gives
the right `committed`. Only a batch that is ok and wrote nothing tells them apart.
Evidence: mutant `committed: r.ok` in the door's watcher, with a pin of the listed shape plus run.test.ts and guard.test.ts: 23 / 23 pass.
With a fourth batch, a callback returning ok that writes nothing: red under M3, green on the prototype.
Change, in PIN: "… a batch the kernel refuses reads `committed` false; **a batch whose callback returns ok and writes nothing (record null) reads
`committed` false, through the door and through the façade**."

**2. M0-x-04 LINE 1 — must-fix. "A base registry whose S8 stage sends …" reads two ways, and one tests nothing.** `stageS8` builds its item itself
(base.ts: `const item = s8Stage()`), passes no `fabrics`, and `BaseOptions` has no way in. Replacing S8 in the registry (guard.test.ts's way with
S6) bypasses `stageS8`, and with it the helper under test. Mocking the item works (I ran it: refute/tests/base-ref.test.ts).
Change: "a base run whose S8 ITEM is replaced (`vi.mock` of infill/stage.js's `s8Stage`, as guard.test.ts mocks `s6Takes`), **never the
registered stage, which would bypass `stageS8`**; its run sends …".

**3. M0-b-03 LINE 1 — must-fix. M3 (the width map not restored on the door's refusal) has no pin.** The refused-district pin asks for the code,
nothing committed and the row's verdict; none of these reads the map.
Evidence: M3 (return on the door path before the restore) leaves the run with an unmeetable floor unchanged (10 districts E_BELOW_MIN_AREA, row
false count 10, 0 lanes); over test/infill/fabric, test/pipeline/core, base/run.test.ts and testkit abandon.test.ts only the prototype's own 5
sharedVertex reds appear. abandon.test.ts holds the map, but its context has no door.
Change, add to PINS: "**`partition` (or `runS8`) given a context whose `batch` runs the callback and refuses: `ctx.widths` afterwards equals its
entries before, in order (abandon.test.ts's assertion, on the door's way)**".

**4. M0-b-03 LINE 2 — must-fix. M3 (the tip on the full gap) survives, and most natural pins cannot kill it.** A cross-chain portal stands AT an end
of the run. If the tip is that end the distance is 0 and both readings refuse. If it is the other end they differ only for a run whose length is
at least the reach and under the full gap. None of the listed pins has such a run.
Evidence: M3 over test/infill/fabric gives the same 5 reds as the prototype, 153 pass. The unit case that kills it: spine (0,0) – (0,970),
bounding, a portal at (0,0) of lane 340 with `pastCm` 44, tip (0,970): prototype false, M3 true (refute/runs.mts).
Change, add to PINS: "**`tipInPortalGap` on a bounding run 970 cm long, the cross-chain portal at its far end 44 cm past it: the tip is free (956
reserved); without `pastCm` it is refused**".

**5. M0-b-03 LINE 4 and the round's paragraph — must-fix. Keeping the text `const kr = kerb(o, face, …)` is not enough: the profiler arms the FIRST
match in the file.** driver.ts `arm` uses `site.re.exec(src)`, one match a site. The prototype has two such statements, `kerbSeed` (:745) and
`childSeeds` (:761), and after it no source calls `kerbSeed`. The `kerbSeed` logpoint then sits on dead code and the profile silently reads no
child kerb. analyse.ts's NAMED_FNS also names `kerbSeed`, so its column reads 0. No test sees it: bench/test/profile passes.
Change, paragraph: "… keeps the statement form `const kr = kerb(o, face, …)` **in EXACTLY ONE place in bentCutFabric.ts, on the path S8 runs
(`kerbSeed` and the new function share it): driver.ts arms the first match only**. bench/src/profile/analyse.ts's NAMED_FNS (not this
round's file) names `kerbSeed`: **report the new function's name for it**".

**6. M0-b-03 LINE 4 — must-fix. The rule depends on the kerb read in a way the draft denies: in the exact region it seeds crumbs.** The README says the
rule "is right for whatever the read returns". My recount of split children, served and exact, finds a second component of 0.004 – 0.028 m²
inside the parent on 7 of the 16 seeds (fusion 3, 4, 5, 6; integrated 1, 3, 5), e.g. integrated 1: 680.334 and 0.008 m², its thickness 5 cm.
The served read gives none of these. The only guard is a rounded pole that leaves its component. A 5 × 33 cm triangle (82 cm²) keeps its
pole inside itself (refute/crumb.mts), so it would be seeded. Each such block then carries a third seed on 80 cm², and
bench/src/fusion/measure.ts compares one working block per seed.
Change, required_change: "… strictly inside that component as well as inside the parent, **and only in a component whose thickness
(`localThickness`) is at least a stated floor (propose LATTICE.attractCm, the distance under which the kernel joins points); the count of
components under it is reported**", and the pin: "every component **at or above the floor** … holding exactly one". Say in the paragraph that this
line's seed COUNT can move under 2B. The smallest real part measured is 13 m² (fusion 5 at the test size), far above such a floor.

**7. M0-b-03 LINE 4 — must-fix. M3 (the component's own test dropped) has no writable pin, and the new function is not named.** Dropping the test changes
nothing on the hand face, nor in splitSeeds, seedless, seeds, deep and holes (31 / 31). The case needs a component about 1 cm thick (a 1 × 200 cm
triangle does it), which no listed fixture's kerb gives. The splitSeeds pin ("both poles, the larger first") also needs a function returning the
list, and the draft names none, nor says whether infill/index.ts exports it.
Change: "**one function, imported by path as `arrivalDot2` is (no barrel export), whose choice over RINGS is separate from its kerb read —
(kerb rings, parent rings) → seeds — so M3 is pinned on hand rings: a 1 × 200 cm triangle beside a real component gives one seed**".

**8. M0-b-03 LINE 4 — must-fix. "`kerbSeed` stays exported with … its result (the first of them)" contradicts the new test.** `kerbSeed` checks only the
parent. Where the largest component's rounded pole leaves it, `kerbSeed` returns that point and the list starts with another. A builder must
either change `kerbSeed`'s result or make "the first of them" false.
Change: "`kerbSeed` stays exported with its signature; **with a parent it returns the first of the list (the component's own test, and the floor of
finding 6, now apply to it too), without one it is unchanged**".

**9. M0-b-03 LINE 5 — must-fix. The first assertion cannot be read from S8's output.** On a refused plan `ladderOn` writes `why: plan.kind`, i.e.
'failed', with no `flatten` / `far run` and nothing about a hole (bentCutFabric.ts, rung (a)'s `else`). The seat's probe read them through
instrument.diff, which will not land.
Change: "… asserted: at least one plan refused `flatten` and one `far run` on a face WITH a hole, **observed by wrapping `planCut` with `vi.mock` of
infill/planner.js (importOriginal; code, detail and `face.rings.length` recorded, the result passed on); the report's rung line says only
'failed', and no source field is added for it**".

**10. M0-b-03 LINE 3 — note. The fault must be the second child read, not the first.** On `needleWedge` the cut whose first child read refuses is refused
'needle' by its second child anyway. Under M1 with n = 1 (and n = 3) the committed output equals the no-fault run's, so the equality pin is green;
only the cause assertion kills it. With n = 2, M1 gives 57 lanes against 63.
Change: "the n-th child read, **n = 2 on `needleWedge` (at n = 1 the same cut's other child refuses it, and the equality holds under M1)**". Say also
that n counts the needle floor's reads only, not `kerbSeed`'s.

**11. M0-b-03 LINE 3 — note. "Nothing is lost … could never have been cut or planned on" is not true of a deep block's spine.** `makeBlock` calls the
same `tryCandidate`: there a refused read now drops the back lane and the block becomes a court (W_DEEP_SPINE_REFUSED), where today it splits.
Change: add "on a deep block's own spine the block keeps a court, as for any refused spine; 0 cases on the registered seeds".

**12. M0-b-03 LINE 1 — note. Two effects not declared.** The door also counts the commit's kernel warnings into `kernel.warnings` (runner.ts:381; today
`runS8` drops `partition`'s), and `RunOptions.observe` now sees S8's commits. Neither moves a figure on flat 1, 2 or river 1.
Change, DECLARED SHIFT: "(d) a kernel warning of an S8 commit is counted in `kernel.warnings`, and `observe` sees S8's commits (0 warnings on the
measured runs)".

**13. M0-b-03 LINE 1 (b) — note. One counter name gets two meanings.** The district report's `work.kernelCalls` counts cuts;
`stages[S8].work['cut.kernelCalls']` becomes the transactions' geometry work (11 203 on flat 1), and a hit is reported against
`districtTxLimit`, not the law. The work-limit fit reads only summaries today, so nothing breaks, but its header names
`GenerationReport.stages[].work` as the source.
Change: "… and says so, **naming that this is not the unit the `cut.kernelCalls` law is fitted in**".

**14. M0-b-03 LINE 2 — note. "No lane is laid at V" for a portal nearly a gap past V is green without this line's fix** (the full gap also keeps V free).
It guards the floor of M0-b-02 S3. Change: mark it "(a guard, green before the round)".

**15. M0-b-02 LINE 1 — note. Of the listed mutants, M4 dies only by an existing test** (ends.test.ts:296); the four new pins, written as described, pass
under it. M1, M2 and M3 each turn one or more of them red. State it: "M4 is held by ends.test.ts's C-0406 (3) case". Give the floor as a figure
too: 26 + 2 = 28 cm.

**16. Cites — note.** x-04 LINE 1 cites README 'Q39' for the batch counts (11, 12, 17, 41), and b-02 LINE 1 cites README 'Q108' for 956 cm and 10.00 m.
The README has neither figure. Both are right (x-02 notes' table; my run). Put them in the README or cite `probes/`.

**17. M0-b-03 LINE 4 — note. J489 (d) held a seed per component for M1's records;** the README asks whether RL6 supersedes it, the entry does not say.
The entry must not be bound before that answer, and should then cite the ruling.

## Checked and not refuted — RUN

- b-02 LINE 1: the pins as described on the planner's deep face at three seeds: 1 000, 956, 28 (floor), unmoved.
- b-03 LINE 1: block floor injected on flat 1: row true, count 10 = committed batches; an unmeetable floor: 10 districts refused, row false, 0 lanes;
  M1 reads count 0; M2 throws (the law has no count of faces). No floor: count 0.
- b-03 LINE 2: `probes/edge.mts`: 869 null and 159 on the wrong side of 4 000 on the head, 0 on the prototype. Exactly five sharedVertex tests go red.
  A way in several parts, which would have been a second over-reservation, is refused by the kernel: no second site there.
- b-03 LINE 3: the cause, the equality at n = 1, 2, 3, and the refusal E_INVARIANT with `takeOutFails` on the prototype. The prototype's text names no
  cause ("end rows failed"), so the draft is right to ask for one. M3 crashes the probe.
- b-03 LINE 4: the hand face: three seeds, 912.1 and 357.8 m² served, 911.4 and 357.3 exact; M4 swaps the first two; M2 turns 4 splitSeeds tests red.
  `probes/notch.mts`: six of 400 draws, the sixth (836 and 213) one part exact. The four two-part children: I ran the child census on the ten
  seeds the seat's kept output lacks, and with its six the total is four, with the stated areas.
- drift.test.ts 'flat fusion seed 5' reads 0 and is the only bench red found.
- Green on the prototype: bench/test/fusion derive, hausdorff and entry; fusion-ng, profile, worklimits/fit, determinism/spike, bentcut-ng tbars and entry; testkit
  layout/infill-fabric, ladders coverage, table and rungs-s8, edge ep01-s6-s8 and repins; layout pipeline/base/run and core/rows-base.

## Recomputed from the seat's stored output, not re-derived

5 008, 37 483 and 4 592 reads with 0 refused; 19 084 blocks, 2 296 split; the star figures (147 = 97 + 40 + 10; 350 = 204 + 128 + 18; 8 000 runs,
0 unresolved, 0 refused); the moved and unmoved roots and lane counts of LINE 2; flat 1's ranks (170 faces 4 → 5); river 1's.

## Only read

The queue rows; the choices rows C-0329, C-0406, C-0426, C-0427; x-02's notes 30 – 33; N-57 (1); T-13; the OWNS lists; the `\.batch(` grep.
Not run: bench/test/site/compose, bench/test/bentcut and layout districts/integration (my run hit its time limit), and any run at 1 000 fuzz runs.
LINE 5's two mutants were not tried.
