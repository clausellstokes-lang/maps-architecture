# Child GX: M0-e-04 S9 and S10 (districts), paused 2026-12-26 07:58Z; goes on in a fresh session

Branch `wip/child-e04s9` = ONE commit on `wip/wall-joined-3` @ bd8386643b2285f2430ca7e1fd2539eec8fc2104, holding S9 and S10. Results of the long runs:
`wip/child-e04s9-runs`. Folder N = `docs/validation/neighborhoods-2026-12-26/`. W = `/home/user/maps-scratch/waves`.

## Done
* M0-c-04 S10 (9197eefe5) and M0-e-04 S8 (6dee772fd, closing check PASS): handed back earlier, joined by the managing session.
* **M0-e-04 S9 LANDED, build only**: 27f5babf1f4482f541f58ecc21d9bb6dae69825c (pinned as `wip/child-e04s9-build`). Four lines, 34 mutants red, 425 towns: loose groups in parts
  641 -> 0, outside above top + floor 83 -> 12 (one coarse face each), rows without a district 2 -> 0, scraps at the market 5 -> 0, refusals 0. L-1334, C-0792, N-s9-1.
  NO closing check has read it.
* The trials of both rounds: N/README.md, N/README-s10.md, N/causes-s10.md (and .tsv), N/trial/, N/trial-s10/ (one-face-quarters.tsv: the 228 one-face quarters, for M0-c-05).

## Half done: M0-e-04 S10 (Q388: the bound inside the wall; a scrap under 1 000 m² goes past it)
* Source and tests are FINAL in the tree: districts/{grow,stage,table,types}.ts, s6.json (`scrap.pastBoundM2`), ribbon.test.ts (44 green), ribbon-towns.test.ts (10 green).
  After the stop I ran on this tree: build 0, lint 0, scan 0 unreviewed.
* 34 mutants, 34 red (N/s10-state/mutants.txt; logs on the runs branch, build-e04s10/mut).
* Census (runs beside the tests, does not hold up the landing): 116 of 583 towns, all with the trial's digests for S9 alone and for LINE 1 alone (116 of 116), the tree equal to the trial's
  final form on the 23 towns the trial ran; two runs one digest; no town moved a third way; five take a scrap (relief-3000 20, 25, 6 twice; relief-60 36 outside), as expected. N/s10-state/fold-partial.txt.
* NEAR at 10 draws, seed 779804154: chunks 000 and 001 of 6 done (135 green, 2 red, both the base's: integration.test.ts river at seed 2, loose-check.test.ts). 002 to 005 not run.
* NOT RUN: growth and infill at 10 draws (0 of 17 chunks), the scan tests at 1000, NEAR at full strength.
* NOT LAID: the notes section, C-0793 and L-1335 are drafts in N/s10-state/ with the placeholders @MEASURED@, @SHIFT@, @REF@. The landed record is still S9's, so `landed:verify` fails until S10 writes its own.

## The next step
```
cd /home/user/maps-architecture
git fetch origin wip/child-e04s9 && git checkout -B main FETCH_HEAD      # local main only; never pushed
(cd plat && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile && corepack pnpm build)
bash tools/session/push_runs.sh restore child-e04s9                      # /home/user/maps-scratch/waves/build-e04s10, build-e04s9, trial-e04s10 at the same paths
mkdir -p /home/user/maps-scratch/waves/build-e04s10/cplat /home/user/maps-scratch/waves/build-e04s10/probe                 
cp -a plat /home/user/maps-scratch/waves/build-e04s10/cplat/ && python3 /home/user/maps-scratch/waves/build-e04s10/inst.py       # the census's own copy of plat with its switches
cp docs/validation/neighborhoods-2026-12-26/s10-state/probe/s10.mts /home/user/maps-scratch/waves/build-e04s10/probe/
find /home/user/maps-scratch/waves/build-e04s10/near10 /home/user/maps-scratch/waves/build-e04s10/nb -name '*.lock' -empty -type d -delete   # locks of the runs that were stopped
```
Start the two loops (the snapshot: `while true; do WIP_BRANCH=<your branch> bash tools/wip_snapshot.sh; sleep 600; done`; the runs: `tools/session/push_runs.sh <name>`), both detached. Then the Workflow tool,
scriptPath `/home/user/maps-architecture/workflows/34-session-fix.js`, args:
```
{"id":"M0-e-04","briefs":"/home/user/maps-architecture/docs/validation/neighborhoods-2026-12-26/s10-state/prompts-e-04s10.json","maxRounds":3,"from":10,"next":11,
 "seats":{"build":{"model":"opus","effort":"high"},"fix":{"model":"opus","effort":"high"},"check":{"model":"fable","effort":"high"},"recheck":{"model":"opus","effort":"medium"}}}
```
The build seat reads its CHECKPOINT lines in docs/lane-events.log and goes on: the rest of near10 (`W/build-e04s10/chain.sh`), growth and infill (`chain2.sh`, `pool.sh`), the drafts laid, the records, LANDED.
The census (`census.sh 2`, resumable, town by town) goes on beside it. The brief's `check` text already orders ONE closing check over S9 AND S10.
At S10's landing the managing session wants the full hash; at the end the verdict. A town that moves in a third way (neither by the bound nor by its scrap) is told at once.

## Not to be repeated
The mutants of both rounds; S9's census of 425 towns, its NEAR at full strength (seed 24978439), scan tests and neighbours (W/build-e04s9); both trials. RELATED@1000 is not run in either round.

## Rulings in force (all of them in the entries of specs.json)
S6 cuts no coarse face: the one-face quarters go to M0-c-05. `MergeRecord.by` gets no new word. Five towns whose smallest quarter inside gets smaller stand, named (flat 47, relief-3000 18 and 26, river 4 at 240 ha,
river 15 at the test size). A missing test alone opens no further round. districts/perimeter.ts, pipeline/base.ts, growth/, enceinte/, siting/ and bench/ are not this item's.

## Known reds
N/reds-j3e.txt (this base; 10 draws, seed 779804154). Besides: testkit collinear-chain.test.ts, two cases (N-s9-1, red on the base); infill/plan/judge.test.ts at 10 draws (green at full strength);
growth's towns-flat 'flat 9' through packages/layout/test/growth/s5ab/towns-case.ts:109: the managing session lays that pin at the join (exact text in S9's notes).

## Waits for another round
N-s9-1: seed 322 of collinear-chain.test.ts tests nothing once its counts are written anew; it needs another seed or an outline laid by hand. Q305: closed by its count, no line.
