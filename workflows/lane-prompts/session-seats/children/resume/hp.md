# Child HP, M0-c-02 S20 (the wall's own line), then S22 (the same map, faster): where it stands

Paused 2026-12-26 07:58Z, goes on in a fresh session. The first order: workflows/lane-prompts/session-seats/children/launches/hp.md on claude/youthful-rubin-nvkvm0. This file rules where they differ.
Branch wip/child-c02s20: ONE tree on the base eb6b5101b8344358af6841219415a3b21c9278ca (wip/wall-joined-3). Raw rows: wip/child-c02s20-runs.
V = docs/validation/walls-and-gates-2026-12-26 ; T = V/m0-c-02 ; R = /home/user/maps-architecture

## Done
- The trial: 340 towns counted before and after, 55 move, both bars of the managing seat met. T/README.md, T/count-*.txt, T/moved*.txt, T/mutants.txt, four pictures.
- The text, final: V/round-c02-s20.json (8 lines), appended to workflows/lane-prompts/session-fix-cloud/specs.json as M0-c-02 S20. T/prototype.patch holds all lines; T/line7.patch LINE 7's hunks alone. The text rules over the patch.

## Half done: the BUILD, lane build/M0-c-02-fix-s20 (not landed, no record)
- Source of LINES 1 to 7 in plat/packages/layout/src/enceinte/ (7 files). Typecheck clean on the saved tree; eslint clean on enceinte/ and its tests. THE CONTENT SCAN HAS ONE UNREVIEWED HIT, in the seat's own text: packages/layout/test/enceinte/touch.test.ts:66 (3-gram): reword it.
- New tests in plat/packages/layout/test/enceinte/: farbank, touch, closer, border, sharedroad, spare, gatesapart, walkclear, with sites20.ts, towns20.ts and 21 fixtures. On the saved tree: 65 + 57 passed, PLAT_FUZZ_RUNS=10, seed 20261226 (T/s20-build/tests-1.log, tests-2.log).
- Where the seat went beyond the patch: a touch is read along the whole way, not at its corners; joinedRoads is its own function; LINE 1's depth is read along sides (made square 1 200 m, (180, 900) at x 500: its piece of 9.8 ha is 231 m deep and STAYS, against the pin in LINE 1's text: the notes must say so); 'near' and 'cut' are told in `held`; a made site for the telling: a ring of 80 m.
- Mutants, T/s20-build/mutants.log: 22 run, 21 red. GREEN: 'L1 a course with a gate left taken' (needs a pin or a word in the notes). 46 left, from 'L3 only 0.5' on (mutants.py skips those in its log; it needs the selfcheck mirror of plat/).
- Count, the seat's own, nudge and strip lines on: old 226, new 130 of 342 towns (T/s20-build/done-*.txt). 130 compared, 47 moved, every one declared (T/s20-build/moved-so-far.txt); small 4008 has no map before and one after. The counted source is the saved one but for helpers split out without a change of rule.
- LINE 8's search for a site: 400 made squares, 298 take the second way, 0 hits; the aimed search hit8-b 0 hits; hit9.mts was cut short. LINE 8's two tests of S18 (W14, W05) are written (walkclear), their mutants not run.
- NOT BEGUN: notes section 'Hardening round S20' (N-180 on), choices rows (C-1120 on), CLEAN-ROOM row (L-1920 on), whole test/enceinte, the four folders once, lint, scan, the landed record, the LANDED line.

## Rulings (all are in the text; here for the notes)
(a) no laying cures a gate fault: the course stays, told, never a town without a map. (b) LINE 4 refuses nothing laid today. (c) a tenth of the wall's land is our own number for small frames: in the choices row beside the 7 ha. (d) LINE 6's 25 cm: in the row too.
S21 (M0-c-01) is joined only with an S20 that holds LINE 7. The new digests of growth/s5ab/far-bank-towns.test.ts are the managing seat's at the join. (Until the pause: one closing check over S20 and S22. Since J922 S20 has its own closing check, no buildOnly, and S22 is not built.)

## THE NEXT STEP, S20
1. `git -C $R fetch origin wip/child-c02s20 wip/child-c02s20-runs claude/youthful-rubin-nvkvm0; git -C $R checkout -q -B main eb6b5101b8344358af6841219415a3b21c9278ca; git -C $R checkout origin/wip/child-c02s20 -- . ; git -C $R reset -q` (plat/ then shows 7 changed files and the new tests, uncommitted: right).
2. Node 24.12.0, install, `corepack pnpm build` (tools/session/child-recipe.md, steps 2 and 3); `pip install shapely pillow` for the readers. landed:verify may FAIL on the seven source files: expected.
3. `RUNS_ROOT=/home/user/maps-scratch/waves bash $R/tools/session/push_runs.sh restore child-c02s20` puts the counts back under waves/s20 (the inputs in waves/s20/in did not all fit; towndump.mts makes them). The runs branch takes no .ts files: `cp $R/docs/validation/walls-and-gates-2026-12-26/m0-c-02/s20-build/cmp.ts /home/user/maps-scratch/waves/s20/`, without it every town fails and still leaves a .txt that counts as done.
4. The two run trees: copy the pristine plat/ of eb6b5101b (with its install) to waves/s20/trees/old and /new; `python3 waves/s20/sync7.py <enceinte dir> <tree>/plat` lays the pristine enceinte/ into old, the saved one into new, with the hook; `mkdir -p <tree>/plat/bench/fr` in both. Lay ONE town first and read its .txt. Then `bash waves/s20/towns.sh <tree>/plat waves/s20/count-old 2 waves/s20/list.txt` (count-new, 1): resumable, a town with its .txt is skipped.
5. Render: S=<scratchpad>/session-fix; recipe step 4 with root $R and scratch /home/user/maps-scratch/waves; `node $S/render.mjs $S/specs.json $S/briefs`. Lane keys: build/M0-c-02-fix-s20, check/M0-c-02-close-s20.
6. Two loops: tools/wip_snapshot.sh every 10 minutes with WIP_BRANCH=<the new session's branch>; tools/session/push_runs.sh <name>.
7. Workflow({scriptPath: "/home/user/maps-architecture/workflows/34-session-fix.js", args: {"id": "M0-c-02", "briefs": "<S>/briefs/prompts-c-02s20.json", "maxRounds": 2, "from": 20, "next": 21, "seats": {"build": {"model": "opus", "effort": "high"}, "fix": {"model": "opus", "effort": "high"}, "check": {"model": "fable", "effort": "high"}, "recheck": {"model": "opus", "effort": "medium"}}}})
   The seat goes on from the CHECKPOINT lines in docs/lane-events.log; the last one names this file.
8. LANDED: one snapshot, then the full hash and the towns that moved to the managing seat at once.

## S22: ON THE LIST since the pause (J922), not started; S20 gets a closing check of its own. Kept for the day it is taken up:
T/s22-order.md: the order word for word, and where its rows stand. No text is written. Write V/round-c02-s22.json (id M0-c-02, tag s22, scan packages/layout/test/enceinte, three lines), `python3 tools/session/compose_entry.py <it> --append`, render, launch as above with "from": 22, "next": 23.
The one closing check over both is not bound yet. My reading: S22 runs with buildOnly too; then its entry gets "fromDisk": true and a sentence that the checker also judges S20's eight lines; launched without buildOnly.

## Need not be repeated
- The trial's counts; the prototype's mutants (T/mutants.txt).
- layout test/{enceinte,siting,growth,pipeline} with LINES 1 to 6 of the PROTOTYPE on eb6b5101b, 10 runs, seed 779804154: 2 533 tests, 147 red, T/reds-against-the-lists.txt. The finished build still runs them once: LINE 7 and the seat's own form were not in it.

## Known reds
reds-j3e.txt and reds-j3f.txt in docs/validation/ribbon-switch-2026-12-25/ on claude/youthful-rubin-nvkvm0. With LINES 1 to 6 three show other figures (growth/s5cd/rim.test.ts two, siting/decks.test.ts seed 27: cause not traced, the notes name the line) and two are new and expected (far-bank-towns.test.ts: relief-60 12, river 31, by LINE 6).

## Waits for another round
Q326: M0-c-04 S8, places in T/q326-places.txt. Q414 (N-174, the choice between two layings): queue. Q358 closes. Q366's two named centres are in no note; relief-60 44 with its centre moved is the pin. relief-3000 12's gate pair 44 m apart: growth/. Small 46's second wall 1 m from the river, its edge grown anew: told. Q385 is not explained by row 3.
