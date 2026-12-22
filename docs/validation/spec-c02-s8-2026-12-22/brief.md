# Brief for child FF: M0-c-02 S8, the first wall that two lawful towns still cannot build (2026-12-22, J840)

THE TREE TO MEASURE ON is `origin/wip/child-c02s7b` (M0-c-02 S7, in its closing check; e2df24b7 is the snapshot the re-run below used, its source files under
packages/layout/src/enceinte/ are the round's). Its plat/ is the base of everything here. Nothing you draft starts before S7 has landed; say which commit you measured on.

## What is owed

**A. TWO LAWFUL REFUSALS AT S3 (the first wall), found by this session's site runs and still there on S7's tree** (rerun-on-s7-tree.txt and rerun-records.json beside this file; the command stands on the log's
first line: `corepack pnpm bench -- site --seeds 4 --first 239 --size city --workers 2`). Both are relief-60, configuration `coarse`; the same seeds commit S1 to S6 in the default configuration. 398 of 400 towns of the two runs commit.
- seed 239: `E_INVARIANT`, 'trace: gate gate:2 is not on the committed trace at its point (§4.2 S3 (9))' (enceinte/trace.ts, the read-back of every main gate after the batch). The kernel's insertion moved the gate's vertex or
  merged it into another one. Read WHY: which vertex, how far, what stood within the attraction distance (the shore? a water gate's bank? the way itself, or a stretch the batch laid first?), and in which step the point became crowded.
- seed 242: `E_SELF_INTERSECT`, 'F-WALL: the trace touches itself after the re-offset and union-simplify rungs on the pulled line, the pull untangled and the boundary as given; the later rungs are notBuilt('M1')'. Draw the boundary and
  every line tried, rung by rung, with each rung's own verdict (`report.rungs`), and name the step that first makes the touch, and why each later rung keeps it.
J264 / N-58 bind: a refusal on lawful input is a defect. Make both commit by repairing the step that makes the fault, never by a new exception for one shape; or show that the boundary handed in is itself unlawful, and then the defect belongs to the stage
that made it (say which statement). A fix that only a later milestone's rung could give must be shown to be one. Look for the CLASS: count, over the 800 CITY derivations of the site family that S7's own census lists plus seeds 201 to 300 (this session's
run found exactly these two), how many traces pass within a hair of the same two faults (a gate whose nearest other vertex stands under twice the attraction distance; a trace saved only by its last rung), so that the fix is held by more than two seeds.

**B. Four test gaps of S6's closing check, tests only** (plat/docs/build/checks/M0-c-02-notes.md, notes 64, 65, 67, 68; read again by the audit of 2026-12-22, each still open on S7's tree):
- N-64: the N-52 cases probe on the way's centreline, where `ownerAt` always answers 'edge', so 'not a wall strip' can never fail. Move every probe off the centreline but inside the corridor and assert that the answer is not 'edge'. Mutant X131b (the arena's
  ways not given as stops at all) must be red.
- N-65: two unit cases on `localStretches`: a side on a linear ramp takes its wider end; a knot that is not on the run gives the whole run the profile's widest value. X132c and X132d must be red.
- N-67: which F-WALL retry commits is not pinned. Run XF1 (the untangle retry dropped) over the enceinte folder on S7's tree first: if a test is red, close the note with that; if not, drive `traceBase` on a small fixture whose pull crosses itself and assert
  `report.pull` and the rung taken. If A's fix changes these rungs, the pin is written on the fixed form.
- N-68: two guards no test reaches: `mergedNear`'s `fixed` (three hand pairs 20 cm apart: the first fixed, the second fixed, the pair across the wrap) and `layStrips`' refusal of a setback chain with a code other than E_DEGENERATE 'empty' (a wrapped kernel
  whose `insertChain` returns another refusal). XN1 and XD1 must be red. An export for a test is at file level only, never from the folder's index (the interface is frozen).

**C. The cost of the strength-gated files (N-72), RULED (J840):** s3seeds, s5seeds and q173sites run their reduced cells by default; their full lists run under a switch of their OWN (an environment variable the file reads and the tier jobs know, never
PLAT_FUZZ_RUNS: Q186's reading needs the kernel files at full strength in the PR tier). Draft the tests' half as a line of this round, and name the two seams beside it: the nightly job that sets the switch (bench/src/tier-jobs, M0-f-02b; a test holds that the nightly sets it
and the PR tier does not; bench/src/tiers/exec.ts clears the environment, so its list of what passes is read first) and this session's own gate scripts (tools/session/gates/, the session's work). Say what one full run costs today, from S7's own exit files if they give it.

## Not yours
Q202's seven pins and Q173 are S7's. The corridor and strip widths, S5's growth and the river are other items'. The text half of notes 66 and 70 is the session's at S7's landing. The later rungs of F-WALL that §5.2 gives to M1 stay M1's, unless A shows that one of them is the only
lawful repair; then say so, with what it would take.

Who checks the round: an opus seat for tests, a fable seat if a stage source line of the enceinte changes (it will). One entry, M0-c-02 S8, `from` 8; the lines of A first.
