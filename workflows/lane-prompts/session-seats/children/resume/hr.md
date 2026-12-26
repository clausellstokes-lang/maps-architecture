# Child HR — M0-a-05 S24: paused, goes on in a fresh session (2026-12-26, 08:00Z)

Branch `wip/child-a05s24`. Its tree IS the working tree: base 34a921dd7 (`wip/child-a05s22-build`: S22 as its build landed), the round's unfinished build in `plat/`,
and the folder F = `docs/validation/spec-a05-s24-2026-12-26/`. NOTHING OF THE BUILD HAS LANDED. No workflow and no run is left alive.

## Done
- The spec, refuted and ruled on: F/README.md (rulings: section 10), F/round-a05-s24.json (the text, bound), F/review.md. Text as accepted by the managing seat: 48b740b9c; since then only
  its last sentences were added (the short landing form, ledger L-1960 on, choices C-1140 on, the base). It stands as entry `M0-a-05` / `S24` in specs.json ON THIS BRANCH; do not append it again.
- The prototype (F/proto/), probes (F/probes/), measurements (F/measured/), the refuter's probes (F/refuter/).
- Two lines for M0-a-06, ready to bind: F/seam-a06-lines.json. The test patch for M0-a-06: F/proto/seam-demotion-test.diff.

## Half done: the build seat, stopped in its 13th minute (its lines: `grep 'a-05-fix-s24' docs/lane-events.log`)
- WRITTEN: the four lines in `src/insert/{insertChain,snapRound,stretch}.ts`; `test/insert/step3-5/`: oneLevel.test.ts (LINE 4), thirdAttempt.test.ts (LINES 1 and 3, the budget), register/s24-chains.json,
  register/s24-meeting.json (the 79), certificate.ts and certifyChain.ts (LINE 2, the verdict 'step 2'), caps.ts, bfuzz, fidelity, fifthPass, gateEnds and lifecycle fitted. `tsc -p packages/kernel` clean at the stop.
- ITS CENSUS (F/build-state/census1, 195 cases, base against tree): by its own line 0 commits lost, 0 moved, 6 new.
- NOT DONE: certificate.test.ts (the pins of LINE 2 and four old pins that go red), the test that reads s24-meeting.json, the numbers of caps.ts, the mutants, lint, the content scan, the notes section, the ledger and
  choices rows, the records, LANDED. THE NEW TESTS WERE NOT SEEN GREEN BY ME: run them first. Its scripts are in F/build-state/ (they name /home/user/maps-scratch/waves/s24-build, which is gone: mkprobe.sh makes the mirror).

## The next step
```
R=/home/user/maps-architecture
git -C $R fetch origin wip/child-a05s24 wip/child-a05s22-build
git -C $R checkout -q -B main 34a921dd7a05410a1746774deccf5edfffc2464d
git -C $R checkout origin/wip/child-a05s24 -- . && git -C $R reset -q          # the build then stands uncommitted, as a seat expects it
# Node 24.12.0: tools/session/child-recipe.md, setup step 2
cd $R/plat && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile && corepack pnpm build
corepack pnpm landed:verify -- flow-7 --item M0-a-05                            # may FAIL on the files listed above alone: expected
S=/home/user/maps-scratch/session-fix; mkdir -p $S /home/user/maps-scratch/waves
cp $R/workflows/lane-prompts/session-fix-cloud/{specs.json,render.mjs,args.base.json} $S/
python3 -c "import json;S='$S/';a=json.load(open(S+'args.base.json'));a['root']='$R';a['scratch']='/home/user/maps-scratch/waves';json.dump(a,open(S+'args.pre.json','w'))"
python3 $R/tools/machine_args.py $S/args.pre.json --out $S/args.fitted.json
python3 -c "import json;S='$S/';d=json.load(open(S+'specs.json'));d['args']=S+'args.fitted.json';d['workflow']='$R/workflows/23-build-m0-waves.js';json.dump(d,open(S+'specs.json','w'),ensure_ascii=False)"
(cd $S && node render.mjs specs.json briefs)
```
Then the Workflow tool, scriptPath `/home/user/maps-architecture/workflows/34-session-fix.js`, args:
```
{"id": "M0-a-05", "briefs": "/home/user/maps-scratch/session-fix/briefs/prompts-a-05s24.json", "maxRounds": 2, "from": 24, "next": 28,
 "seats": {"build": {"model": "opus", "effort": "high"}, "fix": {"model": "opus", "effort": "high"}, "check": {"model": "fable", "effort": "high"}, "recheck": {"model": "opus", "effort": "medium"}}}
```
A new build seat goes on from the lane lines (the CONTINUE RULE); what lay in the old scratch folder is gone. Right after the launch start, detached: a loop of `WIP_BRANCH=wip/child-a05s24 bash $R/tools/wip_snapshot.sh`
every 600 s, and `bash $R/tools/session/push_runs.sh child-a05s24`. Lanes: build/M0-a-05-fix-s24, check/M0-a-05-close-s24; verdict plat/docs/build/checks/M0-a-05-s24.md. Send the managing seat the hash when the build has landed.

## Reds counted (none is a finding)
- With the prototype, item folder at 1 000 draws, seed 5309: 691 of 700; the nine reds were gateEnds ×2 and fifthPass ×2 (fitted since), certificate.test.ts ×5 (now 4: C-LEAK's pin, integrated-999, relief-60 183 ×2; integrated-751 is
  green again since `exact` is off unless asked). LINE 4: lifecycle 'the level clause' ×2 (fitted since) and test/tx/demotion.test.ts ×1 (the seam patch; never edited here).
- The base's own reds at 1 000 draws were NOT run.

## Still owed by the round
- On the tree as built: the 38 towns through S8 (F/probes/towns.sh; so far run on the prototype WITHOUT the budget: 38 equal), the census once the tests stand, the long soundness run, NEAR and RELATED@1000.
- Mutant still open: the pair and the fan asked in the second attempt already.

## What the managing seat owes the round
- S22's closing check was still running: a fault of source there is joined by the managing seat. - At the landing: the sentence of §3.4 with `E_LEVEL`, and the test patch in the same commit.
- Bind the two lines and Q331 with M0-a-06; close Q327; Q304 stays open (291 of 302 rows).
