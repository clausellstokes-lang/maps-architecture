# M0-b-03 S14 (child HT): paused, goes on in a fresh session

Branch `wip/child-b03s14`, base ec282daf6b7fb3b042a51cb602062e4981f9ab55 (`wip/child-b03s13`). The whole tree of the round is in the branch's one commit.
The order: `../launches/ht.md` (its STEP 0, the trial, is DONE). The round's text: `docs/validation/s8-switch-2026-12-25/round-b03-s14.json`, entry S14 in specs.json.
Paths: R = /home/user/maps-architecture, T = docs/validation/s8-switch-2026-12-25/s14, B = T/build. Scratch of the old machine is gone; what counts is in T and B.

## Done
- THE TRIAL: T/README.md (figures, kinds of refusal, forms dropped), T/prototype.patch, T/no-street-places.tsv (line C: 42 blocks, 30 towns, not the cutter's).
- THE BUILD, not landed. In the tree, uncommitted against the base:
  - SOURCES of all four lines: layout/src/infill/{planner,ladder,bentCutFabric}.ts, plan/ladder.ts; tables/data/cut.json (`stop.longM`), handover.ts.
  - PINS: layout/test/infill/plan/{long,sweep,remnants}.test.ts (new), planner/tau.test.ts, plan/support.ts, tables.test.ts.
  - STANDING TESTS moved: plan/ladder.test.ts, fabric/stage.test.ts, testkit rungs-s8.test.ts, commit-clause.test.ts, squared.test.ts.
  - THE LOAN: testkit/src/ladders/fixtures.ts, `COURT_L` for 'cut/court' alone.
- MUTANTS: B/mutants-table.txt, 56 of the seat's own: 55 red; 4-8 survived, a pin was added and its second run is red (B/mutant-4-8-again.log.txt; the table still shows the first run). Script B/tools/run.py.txt.
- FORTY TOWNS (S8 replayed): B/bars.txt, base / build / prototype. Town land over 7 000 m2 5.51 to 3.26 %, rows and groups 17.05 to 0, longer than 160 m 876 to 125, left whole 0.79 to 0.09 %, over 1 ha 10 to 0. The build differs from the prototype in two towns (flat 9, relief-60 4), five lanes: not explained yet, the notes must say why (supposed: a lane read from the box's axis, or the arrival of a cut that waited).
- NEAR at 10 runs, seed 20261226: B/near10-partial.txt, 10 chunks: layout/test/{infill,fields} whole and four files of pipeline/base, 586 passed, 1 red (plan/judge.test.ts, red on the base too at 10 runs). testkit ladder-coverage run alone: green. Scan 0 unreviewed.

## Left, in this order
1. The rest of near10 (the rest of layout/test/pipeline, testkit/test/{ladders,layout}), then near10b (bench/test/{plan-first,bentcut,fusion,ladder-coverage}, tables/test): B/tools/near10.sh.
2. S8's seconds, one process at a time, nothing beside it: B/tools/timing.sh, forty towns, three rounds.
3. plat/docs/build/checks/M0-b-03-notes.md, section "Hardening round S14" (N-s14-1 on; every line's outcome, the reds with their clause, the loan, the forty towns above 8 s by name); choices C-1220 on; CLEAN-ROOM L-2120 on (ids free on ec282daf; look again on the base you take); records of M0-b-03, M0-s-02 (cut.json) and M0-x-05 (fixtures.ts).
4. Land the build. Beside the closing check, one detached chain: NEAR at full strength and whole towns S1 to S8 on the build. The check reads them and gives its verdict after.

## My rulings from the parent that stand in no other file
- The five of 07:18Z are in the round's text (`this` and LINE 3): middle town at most +5 % for S8, worst town +10.1 % accepted and told; the bar that binds is 8 s for S8 at CITY on the cloud machine, every town of the forty above it named before and after; the loan; cut.json stays version 2; no lane over the open strip at a wall; no lower floor for thin strips.
- 160 m is the programme's own choice, never written as history. The 36 crescents of line C go to the land rounds (Q389).
- S13: if its closing check asks for a change of the source, the parent says so and gives the hash. At 07:44Z it had no verdict (lane check/M0-b-03-close-s13; since the pause that check goes on on `wip/child-b03s13-b`, the old branch no longer moves). PASS: take its newest commit as the base; the files of this round do not change by it.
- S14-10 and S14-11 of T/fragments-design.json (after the 246 of one-change-2026-12-26/design) are laid only after this round's PASS. D-65 and D-67 not fitting is known.
- The full hash goes to the parent at once when build/M0-b-03-fix-s14 HAS LANDED, with the towns that moved (all forty).
- A TIMING CAUTION: T/timing.tsv was taken with three processes at once: 33 of 40 towns above 8 s of CPU already on the base, 35 with the form (worst relief-3000 1, 13.6 to 14.8 s). Told to the parent, no answer yet.

## THE NEXT STEP
    git -C $R fetch origin wip/child-b03s14 wip/child-b03s13 wip/child-b03s13-runs wip/whole-ahead claude/youthful-rubin-nvkvm0
    git -C $R checkout -q -B main ec282daf6b7fb3b042a51cb602062e4981f9ab55 && git -C $R checkout origin/wip/child-b03s14 -- . && git -C $R reset -q
    bash $R/tools/session/push_runs.sh restore child-b03s14      # near10's ten finished chunks, and the folder the scripts write to
Node 24.12.0, install and build as tools/session/child-recipe.md steps 2 and 3. FIRST put S13's two missing tests into S14's entry of specs.json as one more line of tests alone: `git show origin/wip/child-b03s13-runs:check-M0-b-03/s13/notes-draft.md`, rows S13-c1 (C13) and S13-c2 (E10). Render the brief on the new machine (recipe step 4; the entry is in specs.json), `fromDisk` NOT set: the build has not landed and the seat goes on from its CHECKPOINT lines. Lane keys: build/M0-b-03-fix-s14, check/M0-b-03-close-s14. Then the two loops (wip_snapshot to your own new branch, push_runs.sh), and:
    Workflow({scriptPath: "/home/user/maps-architecture/workflows/34-session-fix.js", args: {"id": "M0-b-03", "briefs": "<absolute path of prompts-b-03s14.json>", "maxRounds": 2, "from": 14, "next": 18, "seats": {"build": {"model": "opus", "effort": "high"}, "fix": {"model": "opus", "effort": "high"}, "check": {"model": "fable", "effort": "high"}, "recheck": {"model": "opus", "effort": "medium"}}}})
A watcher on docs/lane-events.log for "build/M0-b-03-fix-s14 LANDED" wakes you to send the hash.
THE REPLAY OF THE FORTY TOWNS: two worktrees of 5c2905ac43b6132c4a72ba7ee92b32044977fa88 (`wip/whole-ahead`), base and form; into the form copy this tree's plat/packages/layout/src/infill/ and tables/data/cut.json; into both plat/bench/fr/ the files of B/tools (*.mts.txt, cmp.ts.txt without .txt); unpack B/caps40.tar.xz to /home/user/maps-scratch/. Then `fr/replay.mts <cap> - <out.jsonl>` as in timing.sh (put `-` for the base2 path in the script: that folder is not kept). timing.sh wants the two worktrees at /home/user/maps-scratch/waves/M0-b-03/s14/town-base and …/town-form, and B/towns40.txt copied to /home/user/maps-scratch/towns40.txt. T/bars.py compares folders of outputs.

## Not to be repeated
The trial; the mutants of the table; the pins at 10 runs, seed 20261226; the forty towns' figures, unless a source of infill/ changes (after 07:49Z only comments of plan/ladder.ts, remnants.test.ts and fixtures.ts changed).
On the saved tree (07:58Z): lint 0; at 10 runs, seed 20261226, rungs-s8, commit-clause, squared and tables.test.ts green (65 tests).

## Known reds, and what is another round's
- plan/judge.test.ts at 10 runs (base too); the switch's own, in M0-b-03-notes.md section S13 and s8-switch-2026-12-25/reds.md (six of bentcut-ng); four kernel reds in the brief.
- Not this round's: the pieces of Q305's kind (relief-3000 9 (361, -89), 3.5 ha; relief-3000 30 (1, -2), 1.0 ha); quarters without a street (Q389); a floor lowered to a thin strip's own width.
