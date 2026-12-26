# Resume HH: M0-a-06 S15 (build finished but for its last runs), then M0-a-07 S6 (not started)

Paused 2026-12-26 07:55Z, goes on in a fresh session. Branch `wip/child-a06s15` (whole tree, one commit on 822fe727); logs also on
`wip/child-a06s15-runs`. Binding files: launch-fresh.md, tools/session/child-recipe.md, tools/session/child-resume-2026-10-20.md.
R = /home/user/maps-architecture. V = R/docs/validation/removals-2026-12-26. W = /home/user/maps-scratch/waves. E = V/build-seat.

## Done
- Base of both rounds: 822fe7276e3c89adc5c83ecde7674b57c923cce4. Trial, mended text (V/round-a06-s15.json), specs.json entry M0-a-06 S15.
- The build of S15 stands in plat/ (new: src/tx/seats.ts, test/tx/seats.test.ts, test/tx/seatwork.test.ts). NO LANDED line, no landed record,
  NO closing check yet. The build seat cured six faults of the trial's prototype (notes S15-1 to S15-5, S15-8): never go back to prototype.patch.
- The parent's rulings of 03:38Z are in the notes (M4 reads `moved`; Q383); the loan of M0-a-14's files is granted.
- E: HANDOFF-1.md, HANDOFF-2.md (READ THIS), summary.txt and probes.txt (first chain), ownPoint.patch, the brief, args.fitted.json,
  evidence.tar.xz (probes, mutant script and logs, raw rows, both chains; without the plat copies).

## What the runs have shown
FIRST CHAIN, whole, on the source BEFORE S15-8 (seed 20261226): wide probes clean; NEAR full strength 1587 passed, 0 failed (38 files); 39 scan
tests @1000 1068 / 0; RELATED@1000 596 files 9635 passed, 12 failed; census: 52 000 wide batches equal to the base, regressions 56 refused against
49 of 220 (explained in the notes: another history after 5606 batch 10, one lawful refusal fewer).
ON THE FINAL SOURCE (S15-8 is the list `rings` cut back in seats.ts `whole`): lint 0, build 0, scan 0 unreviewed (the seat's report); mutants
25 65 69 92 93 dead; probes lev and wedge at seeds 11, 13, 14 exit 0; the second chain was stopped there. NEAR, scan tests, RELATED, census
and the living mutants have NOT run on the final source. Hashes of the final source: W/build-M0-a-06-fix-s15-2/sources.before (all equal at the pause).
Mutants: 72, 65 dead; alive 64, 68, 83, 84, 87, 88, 91 (no input found, notes). Not run: whole towns on the final source (trial: 8 towns, none reaches a seat).

## Known reds
- Ten declared in the brief: Q36 canary (1), arr/bands and buffer.test.ts (7), layout trim.test.ts (2); names in E/summary.txt.
- `packages/kernel/test/insert/step3-5/ownPoint.fuzz.test.ts` (counted twice): THIS ROUND'S, green on the base. The arena is right by the seat's
  reading, the test's oracle knows no seat (notes N-s15-6). The file is M0-a-05's and test/insert/ is closed to the round. E/ownPoint.patch,
  tried in a mirror only, passes @1000 at seed 20261226 and at seeds 1, 2, 3. NEEDS THE PARENT'S RULING: the loan of this one test file, or M0-a-05's own
  change. Without it the build must return "blocked".
- LEDGER IDS WRONG, by the managing child's omission from the brief: L-1265, L-1272, C-0741 must become L-1640, L-1641, C-0980. The saved brief now orders it.

## NEXT STEP, M0-a-06 S15
1. Recipe setup (Node 24.12.0). `git -C $R fetch origin wip/child-a06s15 claude/youthful-rubin-nvkvm0`; `git -C $R checkout -q -B main 822fe7276e3c89adc5c83ecde7674b57c923cce4`;
   `git -C $R checkout origin/wip/child-a06s15 -- plat docs workflows && git -C $R reset -q`. In plat: `corepack pnpm install --frozen-lockfile && corepack pnpm build`.
   `landed:verify -- flow-7 --item M0-a-06` will name files of this round until it lands: expected.
2. `mkdir -p $W /home/user/maps-scratch/briefs; tar -xJf $E/evidence.tar.xz -C $W; cp $E/prompts-a-06s15.json $E/args.fitted.json /home/user/maps-scratch/briefs/`
3. The two plat copies the scripts use, real copies (`cp -a`), with node_modules:
   the mirror: `mkdir -p $W/selfcheck-build-M0-a-06-fix-s15 && cp -a $R/plat $W/selfcheck-build-M0-a-06-fix-s15/plat`
   the base: `git -C $R worktree add --detach /home/user/maps-scratch/base-wt 822fe7276e3c89adc5c83ecde7674b57c923cce4`, install and build in its plat, then
   `mkdir -p $W/build-a06s15/base && cp -a /home/user/maps-scratch/base-wt/plat $W/build-a06s15/base/plat`
4. With the parent's word on ownPoint, append it to `build` and `check` of the brief copy. On another kind of processor render the brief again
   (recipe step 4) and append the texts that follow "THE MANAGING SEAT'S RULINGS OF 2026-12-26" in E's copy.
5. Both loops (tools/wip_snapshot.sh every 10 min with WIP_BRANCH=<the new branch>; tools/session/push_runs.sh). Lane keys: build/M0-a-06-fix-s15, check/M0-a-06-close-s15.
   Workflow({scriptPath: "/home/user/maps-architecture/workflows/34-session-fix.js", args: {"id": "M0-a-06", "briefs":
   "/home/user/maps-scratch/briefs/prompts-a-06s15.json", "maxRounds": 2, "from": 15, "next": 16, "seats": {"build": {"model": "opus", "effort": "high"},
   "fix": {"model": "opus", "effort": "high"}, "check": {"model": "fable", "effort": "high"}, "recheck": {"model": "opus", "effort": "medium"}}}})
   The build seat goes on at HANDOFF-2 "LEFT, in order"; its chain is `bash $W/build-M0-a-06-fix-s15-2/chain.sh` (resumable, about 130 min on 4 cores).
6. At the end: hand-back with the full hash. The LANDED line names the M0-a-14 loan; the parent re-lands the records of M0-a-13 (warp.ts, its test) and M0-a-14.

## THEN M0-a-07 S6 (Q311, Q348; class 2). NOTHING of it exists yet
- Order: trial seat (opus, 1.5 h) in a clean worktree of the base; it reads packages/kernel/src/faces/{split,net,netLand,loadSubdivision}.ts and prototypes:
  LINE 1 (Q311): a cut across a corner's tip refused with E_NOT_TWO_CROSSINGS is asked once more from its other end (points reversed, the two parts
  exchanged back), in `splitFace` and in the net alike; read whether the planner in packages/layout/src/infill/plan/ predicts it (told to the parent, never
  edited); counted first on the census of M0-b-03 S13 with OFF_RINGS and ACROSS_TIP of Q284. LINE 2 (Q348): the loader refuses by name, before the
  first write, a record whose rows are no single chain; a closed line alone is one chain. With them the pins of N-s5c-1 and N-s5c-2 (findings: N-s4-1,
  N-s4c-3, N-s5-1, N-s5c-1, -2 in plat/docs/build/checks/M0-a-07-notes.md). Output: V/round-a07-s6.json, pattern
  docs/validation/read-a05-rounds-2026-12-23/round-a07-s5.json.
- Then read and mend the text, tools/session/compose_entry.py --append, render, push, one message to the parent, launch with "id": "M0-a-07", "from": 6, "next": 7,
  the brief prompts-a-07s6.json, the same seats. Lane keys build/M0-a-07-fix-s6, check/M0-a-07-close-s6. PUT THE LEDGER RANGES INTO THE BRIEF.
- Not this round's to edit: src/insert/, test/insert/, src/arr/, everything under packages/layout/. The whole lint runs on every kernel patch.
