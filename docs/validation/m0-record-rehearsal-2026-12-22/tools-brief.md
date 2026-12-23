# Brief for child FO: the tools of M0's final runs (2026-12-22, J852)

Read first: runbook.md in this folder, whole, and README.md, sections 1 to 5. The last runs of M0 need about seventy container hours over some twenty containers, and today half of them would leave no record: nothing folds their pieces together, nothing resumes them, nothing stamps the tree they ran on (runbook, section 5, G1 to G12). Build those tools now, while the last rounds are still under way, and prove them on the runs of this
December, so that the final pass is started once and read once.

## Rulings that shape them (J852; each vetoable)
- D1: tier:pr is NOT run whole in a cloud container on the way to READY; the Mac's own whole run is its receipt (C-0097). So G7 (a tier run in parts) is not built.
- D2: the receipts of the nightly and the milestone tiers are their jobs, run apart on ONE tree, with one table that names each job, its run, its exit, its result, its processor time and the container's calibrate score before and after it. The Mac never runs the two long tiers whole (D6: 143 to 163 hours each at a container's speed): M0-t-00 S3 projects them from this table, so its columns are a contract; write its shape down first.
- D3: (a) the work-limit table fitted on the full pass stands if the final summaries record at most 1 cut in 1 000 batches; (b) ONE full pass, on the first tree with every code round but M0-f-03b's re-fit, is final where it is green; only the runs with a batch at or above a new limit run again. G12 is what makes (b) usable: build it with care and show it wrong on a planted case.
- D8, D9: the nightly half of a kernel bar is the fuzz runner where it draws the primitive, else the item's own test file at ten fresh seeds of 10^5; the 10^5 cases without attraction are judged on the sum over slices.
- D12: every gate, sweep, long run and batch leaves its result in ONE growing file a kind under plat/docs/build/checks/ (session-gates.md, session-runs.md), a short section each: commit, command, counts, exit, reds by name, the tree's hash and the machine. Your tools print that section ready to paste; the managing session pastes and lands it.

## What to build, all under tools/session/gates/final/ (nothing in plat/; a script may import the tree's own bench by path, as longrun-fusion.mts does)
1. G1: the fold of fusion pieces into M0-c-06.json's form, through the bench's own `foldReport`, `foldStamps`, `summaryOf` (bench/src/fusion). Prove it on origin/wip/run-fusion-001, -061, -121 and -181 (the pieces that are there), and against the committed summary's shape: every key present, none new but a named stamp.
2. G2: a driver for the site run that keeps the raw stage times beside the report (longrun.sh loses them), and its fold (`foldReport`, `foldTimes`, `anchorOf`, `summaryOf` of bench/src/site). Prove it at the test size on 2 by 3 seeds, folded against one run of all six: equal but for times.
3. G3: the fold of edge pieces over containers into one M0-x-06.json (`mergeSummary`). Prove it on origin/wip/run-edge-00, -18, -36, -54: the whole of 72 by 1 000.
4. G4 and G5: a resumable kind `fuzz` for slices of `fuzz-bar` (--primitive, --first, --runs), a kind `props` for the items' own files (runbook R4c) and one for the agreement slices (R4d), each pushing what it has like longrun.sh; a fold that adds the counts and names every primitive or operation below its number. Try R4c and R4d once at a small size first: nobody has run them so, and their time limits are guesses. Report measured minutes for each.
5. G6: the fold of determinism seed ranges, and the guard that a partial run never writes M0-d-09.json (run it in a worktree, copy the file only when the fold is whole).
6. G8: the whole suite in resumable pieces over n containers (gate2.sh's part n of m and sweep.sh hold most of it): s3seeds.test.ts and s5seeds.test.ts by cell, the `.mjs` tests of plat/tools included, one table at the end that says every test file of the tree ran exactly once.
7. G12: from the records of a pass and a new workLimits.json, the list of runs with a batch at or above a new limit, and the share of batches cut.
8. A launcher's table: which container runs what, in the order of the runbook's section 2, for 20 to 26 containers, with the prompt lines of tools/session/gates/run-child.md filled in; the runbook brought up to what you measured.

## How to work
Your containers have 4 cores. Make every trial small first; a proof that needs more than half an hour runs in the background with a file it can resume from. Workflows of a few agents are fine (a builder a tool, one checker that tries to make a fold tell a green lie: a missing piece, a piece twice, a piece of another tree, a red inside a green file). Push your branch after every tool. The final report: what stands, what each run costs as measured, what is still
a guess.
