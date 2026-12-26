# HX, paused 2026-12-26 about 08:00Z; goes on in a fresh session

Work: M0-e-02 S7 (the river's line, Q400) WITH ITS OWN closing check. S8 (the same easing for side rivers and rivers cut short) is ON THE LIST since the pause (J922) and is not built; what this page says of S8 is kept for the day it is.
Branch wip/child-e02s7 (this commit: a whole tree on the base wip/wall-joined-3 @ 74d1cbdc4ca5b90e1c4cd25bdf758da1ca64fcd8). Folders: V7 = docs/validation/river-line-2026-12-26/, V8 = docs/validation/river-line-s8-2026-12-26/. W = /home/user/maps-scratch/waves/build-M0-e-02-s7 (gone with the container; its small files and gzipped rows are V7/build-s7/).

## Done
- S7's trial, entry, refuter: V7 (README.md, spec-M0-e-02-S7.json, review.md, river-line.png), first handed over @ a6dcc3c8bf5971354f4cc0e9083a00d14adb4779, bound the same day.
- S8's trial, entry, reader: V8 (README.md, spec-M0-e-02-S8.json, review.md, trial/). The entry is final; its nine review points are folded in. Its patch is made for S7's PROTOTYPE, not for S7 as built.
- The bends' length against the river's width: counted, answer in V8/bend-length/README.md. RULED: no line.

## Half done: S7's build (lane build/M0-e-02-fix-s7, no LANDED line, stopped by hand)
Source and tests stand in plat/packages/site/{src,test}/hydro. What it has shown (CHECKPOINT lines in docs/lane-events.log; notes in V7/build-s7/notes-draft.md, filled by fill.py):
- 240 river towns: 92 move; the courses equal the trial's vertex for vertex, widths within 2 cm. Points 120 -> 3 by the lane's own measure (finer than the fault sheet's, which gave the prototype 2), growth over 1.6 times 15 -> 0, eight directions 10 -> 2.
- 400 census towns: 145 move, refused 0 -> 0, dropped 0 -> 0. Small fixtures, 2 160 runs: refused 0 -> 0, dropped 1 -> 1 (the same body), 116 move.
- Mutants (V7/build-s7/mutants/table.txt, fuzz seed 1300): all red but 1e3, which is equivalent. 1k, 3d, 3h and 1l lived at first; their pins were tightened and they are red.
- test/hydro on this tree, by me at the stop: 117 of 117, PLAT_FUZZ_RUNS=10, seed not set.
NOT MENDED: `corepack pnpm build` stops at three type errors TS2353, `rung` is no field of the size type: test/hydro/ease.test.ts:18, last-try.test.ts:16, support.ts:289. vitest does not see them. Nothing else fails the type check there. First thing to mend; `{ aspect: 1 }` may do, for the rung comes from the context (not tried).
NOT DONE: whole towns S1 to S6 (before: 92 of 92; after: 53 of 92, V7/build-s7/census/full-*.jsonl.gz; the trial's prototype had all 91: V7/trial/compare.md); lint and scan after the last edits; NEAR; the scan tests; RELATED@1000; the notes section; the ledger rows (C-1300 is drafted in V7/build-s7/choice.txt, L-2280 is not written); the landed record; the LANDED line. The chain that was to run them: V7/build-s7/chain/chain.sh, never started, seed 1226202607.

## Rulings of the managing session that stand in no other file
1. S8's side-river line needs no second look by the managing session: build it on S7's landed tree. If something reaches beyond the one easing function, stop and ask.
2. (Until the pause: one closing check over both legs. Since J922 S7 has its own check and S8 is not built.)
3. When S7's build has landed, send its full hash, with S8's text's hash. Tell then that S8's reader found 16 cut rivers on the ridge fixture (seeds 3 to 12) that keep a point, because an eased course would touch itself (V8/review.md, 3).
4. packages/site/src/water is another child's (M0-e-03 S9). Red digests in layout's tests, moved by moved rivers: listed by kind, none renewed outside the item.
5. Seats: build opus/high, closing check fable/high, maxRounds 3; further rounds of both from 9.
(River 51's bridge, the 90 degrees, no line for M0-e-03: in S7's entry.)

## THE NEXT STEP
```
R=/home/user/maps-architecture; git -C $R fetch origin wip/child-e02s7
git -C $R checkout -q -B main 74d1cbdc4ca5b90e1c4cd25bdf758da1ca64fcd8 || git -C $R fetch origin wip/wall-joined-3   # then again
git -C $R checkout FETCH_HEAD -- . ; git -C $R reset -q
```
(FETCH_HEAD must be wip/child-e02s7's: fetch it last.) Then, before any brief is rendered: `python3 /home/user/maps-scratch/resume/patch-specs.py HX` (S7's text says there that its check is one with S8's; it prints 1 place). Then steps 2 and 3 of tools/session/child-recipe.md (Node 24.12.0, the frozen install). `python3 -m pip install shapely` for the measures. Briefs, on the new machine:
```
S=/home/user/maps-scratch/session-fix; mkdir -p $S /home/user/maps-scratch/waves; cp $R/workflows/lane-prompts/session-fix-cloud/render.mjs $S/
python3 $R/tools/machine_args.py $R/docs/validation/river-line-2026-12-26/build-s7/args.pre.json --out $S/args.fitted.json
python3 -c "import json;R='$R';S='$S';V=R+'/docs/validation/';json.dump({'args':S+'/args.fitted.json','workflow':R+'/workflows/23-build-m0-waves.js','rounds':[json.load(open(V+p)) for p in ('river-line-2026-12-26/spec-M0-e-02-S7.json','river-line-s8-2026-12-26/spec-M0-e-02-S8.json')]},open(S+'/specs.json','w'))"
node $S/render.mjs $S/specs.json $S/briefs
```
Restore the seat's evidence before the launch: `mkdir -p $W && cp -r $R/docs/validation/river-line-2026-12-26/build-s7/. $W/ && gunzip -k $W/census/*.gz` (one file a side in place of three; its mirrors mB and mP are not kept: mB is the base's plat/).
S7, by the Workflow tool, scriptPath $R/workflows/34-session-fix.js; the CONTINUE RULE holds, for the lane has CHECKPOINT lines:
`{"id":"M0-e-02","briefs":"/home/user/maps-scratch/session-fix/briefs/prompts-e-02s7.json","maxRounds":2,"from":7,"next":9,"seats":{"build":{"model":"opus","effort":"high"},"fix":{"model":"opus","effort":"high"},"check":{"model":"fable","effort":"high"},"recheck":{"model":"opus","effort":"medium"}}}`
S8 is not run (ON THE LIST): of the two rounds in the command above only S7's brief is used.
Two loops from the first minute: tools/wip_snapshot.sh with WIP_BRANCH set to the branch the managing session names, every 15 minutes, and tools/session/push_runs.sh.

## A fresh seat need not repeat
The censuses and mutants above, if hydro's source stays as it is; the "before" side of the whole towns; the trials.

## Known reds
V7/reds/ (three lists of the base); test/water and test/hydro have none there. The four old-rule tests of test/hydro are re-made and green. Tools in V7/trial and V8/trial name /home/user/maps-scratch/{waves/hx,s8,tools}: put them there or change the paths; tools/session/towns is on claude/youthful-rubin-nvkvm0, not on this base.
