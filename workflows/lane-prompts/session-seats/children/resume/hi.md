# Child HI, M0-c-03 round S8: paused, goes on in a fresh session (2026-12-26 08:00Z)

State in one line: the build is LANDED; the closing check has everything but 50 of its 65 mutants, and its verdict is still to be WRITTEN (the file says PENDING).

## Where it stands
- Branch `wip/child-c03s8` (one snapshot commit, its parent is the base `1caf2109d13643d5de8f9ae11b98633d90956a76` of `wip/wall-joined-3`). Raw results: `wip/child-c03s8-runs`.
- The tree as the build landed it at 05:10Z: snapshot `0a67f17ac3f6f63e0c2994e53c322f7477a76d13`. No file of `plat/` changed since but the draft verdict.
- Binding: `workflows/lane-prompts/session-seats/children/launch-fresh.md`, `tools/session/child-recipe.md`, `tools/session/child-resume-2026-10-20.md`.
- Round text `docs/validation/first-streets-2026-12-26/round-c03-s8.json`, rulings beside it, `trial/`; the check's evidence in `check/` of that folder.

## Done
- Build `build/M0-c-03-fix-s8`: C-1000, L-1680, notes, records `landed/M0-c-03.json` and `landed/build-M0-c-03-notes.json`; its own 61 mutants all red.
- Check `check/M0-c-03-close-s8`, all finished (`check/readings.txt` holds the readers' output; the managing child ran the readers, the check seat has not judged them yet):
  - gates in the tree: install, lint, build, `landed:verify -- flow-7 --item M0-c-03` all 0; the five lines read against the source: agree; own probes 20 000 draws: clean.
  - count, 1 280 towns a side: refused 0 and 0; crossings 1 -> 0; near ends 6 -> 0; unsmoothed 51 -> 41; moved exactly r3000t 19, 61, 64, 81, 89, smallriver 58, river 21, rivert 30; short roads 7 -> 5 (smallriver 2, 8, 13, 170, 227); none led over 2.5 times.
  - made streets, 6 000: refused 463 -> 153, the one new is seed 85, none thrown.
  - backbone/ at full strength, seed 326566654: 26 red on tree and base, same words.
  - neighbour folders at 10 runs, seed 779804154: the 42 reds of the ten files that hold a red off the list are red on the base with the same words; the other 121 are on `base-reds-j3d.txt` by name.
  - later roads, 216 towns: refused 0 and 0; one road differs, river 21 `way:67` (29.3 m short); r60t 11 `way:6` 9 m short as on the base. Both declared until Q381.
- A fresh check seat repeats NONE of these as long as `check/tree-at-start.sha` matches.

## Half done: the mutants
- First sweep ran none (the runner emptied the file before reading it; mended). Second sweep, seed 20261226, 100 / 100 / 10 runs: M101 to M115 done.
- 14 killed, all in stage 1. **M108 LIVES** through all three stages: "an end gives its place within 27 cm" (`Math.min(a, b) > TOUCH2` -> `> 729` in graph.ts). To be judged by the check seat: equivalent, a MISSING TEST (which alone opens no further round), or a failing line.
- M116 was cut off in stage 3 (stages 1 and 2 showed no new red); it runs again. M117 to M126, M201 to M210, M301 to M312, M401 to M407, M501 to M510 have not run.

## THE NEXT STEP
Setup as `launch-fresh.md` says (Node 24.12.0, install). NEW is the branch the parent names. Then:
```
R=/home/user/maps-architecture; C=/home/user/maps-scratch/waves/check-M0-c-03
git -C $R fetch origin +refs/heads/wip/child-c03s8:refs/remotes/origin/wip/child-c03s8
git -C $R checkout -B main 1caf2109d13643d5de8f9ae11b98633d90956a76
git -C $R checkout refs/remotes/origin/wip/child-c03s8 -- .
bash $R/tools/session/push_runs.sh restore child-c03s8
cp $R/docs/validation/first-streets-2026-12-26/check/tree-at-start.sha $C/
(cd $R/plat && corepack pnpm install --frozen-lockfile && corepack pnpm build && sha256sum -c $C/tree-at-start.sha)
mkdir -p $C/tree $C/mut
for d in $C/tree/plat $C/mut/m0 $C/mut/m1 $C/mut/m2; do mkdir -p $d; cp -a $R/plat/. $d/; done
python3 $C/mut/mutants.py check
printf '%s\n' 'export PATH=/root/.local/bin:/opt/node24/bin:$PATH' "python3 $C/mut/mutants.py run > $C/mutants2.log 2>&1; echo \$? > $C/mutants2.rc; touch $C/chain2.done" > $C/chain2.sh
setsid nohup bash $C/chain2.sh > $C/chain2.log 2>&1 < /dev/null &
```
The runner passes over a mutant that has its `.rc`, so it goes on at M116 (one that is killed takes about a minute, one that lives about eight, up to three at a time). `chain2.done` must not exist before.
`base/plat` is needed only to run a red again on the base: `plat/` of the base commit, installed.

Then the brief and the workflow:
```
bash $R/docs/validation/first-streets-2026-12-26/check/render_c03s8.sh
```
It must print the lanes `build/M0-c-03-fix-s8` and `check/M0-c-03-close-s8`. The script lays the repository's specs.json over the scratch copy, so the flag is set AFTER it: put `"fromDisk": true` on the round M0-c-03 / S8 in
`/home/user/maps-scratch/session-fix/specs.json`, then run the script's own last line once more (`node $S/render.mjs $S/specs.json $S/briefs`, S = that folder); the build text must begin with RESUME FROM DISK. Workflow `/home/user/maps-architecture/workflows/34-session-fix.js`, args:
```
{"id":"M0-c-03","briefs":"/home/user/maps-scratch/session-fix/briefs/prompts-c-03s8.json","maxRounds":2,"from":8,"next":10,
 "seats":{"build":{"model":"opus","effort":"high"},"fix":{"model":"opus","effort":"high"},"check":{"model":"fable","effort":"high"},"recheck":{"model":"opus","effort":"medium"}}}
```
The build seat returns from disk; the check seat goes on from its last CHECKPOINT line and `plan.md`, steps 1 to 8: read `mut/results.tsv`, judge every LIVES row, fill each PENDING in `plat/docs/build/checks/M0-c-03-s8.md`, append `notes-draft.md` to `M0-c-03-notes.md`, ledger row L-1681, scan, the two `landed` records.

## Known reds
172 on `base-reds-j3d.txt`; besides: two of `simple.test.ts` on relief-3000 109 (full strength only); those of M0-c-04 S15's join in growth/s5ab, growth/s5cd and siting/selection. All red on the base too.

## Waits for others
- Q380 gates without street or plaza in the river; Q381 the two declared roads (growth/, N-s8-3); Q382 streets too near.
- N-s8c-1 and N-s8c-2 (drafted, no failing lines): two made streets that cross on both sides of a bend within 26 cm: the tree refuses 4 of 6 000 such random sets, the base 0; no town. N-s8-1, 2, 4 of the builder.
- **For the parent to rule (Q-1 of the draft):** the builder's row L-1680 discloses one `git status` before it had read its brief, though seats run no git; it read only.
