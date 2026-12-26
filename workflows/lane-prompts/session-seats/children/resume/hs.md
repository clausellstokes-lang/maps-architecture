# Resume: child HS, M0-c-04 S23 and S25 (walls that share a line). Paused 2026-12-26, goes on in a fresh session

Branch `wip/child-c04s23` holds everything: base eb6b5101b8344358af6841219415a3b21c9278ca (wip/wall-joined-3) plus one snapshot commit.
E = docs/validation/walls-at-rivers-2026-12-25/s23. Launch files still binding: children/launches/hs.md and children/launch-fresh.md on
claude/youthful-rubin-nvkvm0. Never merge the snapshot commit; it is a whole work tree.

## State of S23 (build/M0-c-04-fix-s23)
- LANDED 2026-12-26 08:03Z; `landed:verify -- flow-7 --item M0-c-04` ok, scan 0 unreviewed, both run again by the child. NOT CHECKED: no closing
  check has run. My workflow was stopped before its own check, for the check goes over both legs. Notes N-s23-1 to 12, C-1200, L-2080.
- Shown by the builder, checked by nobody else: LINES 1 to 5 in growth/{shared,mainRoads}.ts with 32 tests (one-gate, asked-again, served,
  fork-foot; helper two-walls.ts) in test/growth/s5ab/; 42 mutants red (E/run/results.tsv); 200 cities, refusals 0 and 0, 15 of 202 towns
  moved; the 15 ran through S8 with no bug. The builder's notes: plat/docs/build/checks/M0-c-04-notes.md, 'Hardening round S23'.
- THE BAR IS MISSED BY ONE TOWN: 2 of 20 near towns keep two lines, relief-60 `coarse` 20 (Q378) and flat 8.
- LINE 5 stands at a floor of 0.5 ha (`LEAST_UNSERVED_CM2`), 0.1 is ruled: 741 pieces between, 109 ha, in 167 of 202 towns. The trial at
  0.1 on 21 towns refused nothing and left no piece; every one of the 21 moved; relief-60 3 keeps one lone wet node (E/run/floor.tgz).

## Rulings of the managing session (some stand in no other file)
- S23 lands with the floor as in the source; 0.1 ha goes to S25. Flat 8 counts as two lines, named. River 8 at 1.031 is named, not cured.
- "Served" = a standing main road's course sets a node on the piece. LINE 5 is built at the enclosure, not in `ribbonField`.
- S25 is build seat only; then ONE closing check (fable, high) over S23 and S25; further rounds 26 and 27 (28 on is child HV's).
- The fork census, the towns of 30 ha, the bar with the mended reader and NEAR at full strength run once, at the end of S25.
- enceinte/bend.test.ts (river 2 at 45 ha) is laid by the managing session at the join. checks-mend.diff is laid by S25, kept small: S17
  (child HG) changes the same file. The pin "30 ha town where the first is the nearest" is dropped (924 made towns).
- The other joins (HE's second leg, HO's S25, HV's S8) wait for the hash of S23 and of S17. The managing session tried both sources
  together: they merge without a conflict and build.

## S25 (tag s25, from 25): bound, not started
Five lines in specs.json, rounds, id M0-c-04 from 25; source E/../after-s16/round-c04-s25.json (composed with compose_entry.py):
A the four towns of S16's check and flat 8 (first the shared stretch HELD, then back to the first edge); the check's missing test;
C S20's three tests; D checks-mend.diff and the floor of 0.1 ha; E the counts of both rounds.
RULED at the pause (J922; point 2 of your prompt; laid into the texts by patch-specs.py, step 3 below). As S23's build put them:
1. LINE 3 can give far too much land outside the census: flat fixture, forced to two walls, 220 of 900 ha seed 1: 1.107; 90 ha seed 1:
   1.325; 60 ha: 1.073; relief-60 13 with its own growth 1.074. In two of them the later wall takes more than the whole town was to have.
   Proposed: into line A: the first edge is weighed also where two lines stand on a larger one, and no asking goes past the town's land.
2. A water gate that serves both walls may be cut in two by the town's outline (`outlineOfTown`, pipeline/base.ts, M0-x-04's, not ours).
   One-line mend: E/run/base-water-gate-mend.diff; bend.test.ts with its new values is green only with it (E/run/bend-trial.diff).
3. LINE D (2) names one piece; there are 741. At 0.1 ha nearly every town moves, so "every city without such a piece as on the base"
   says little there: a census of 200 and the three folders again, and served.test.ts's reader (0.5, line 31) goes with the constant.

## NEXT STEP
1. Set up as children/launch-fresh.md says, but the tree is the branch's own:
   `git fetch origin wip/child-c04s23 && git checkout -B main FETCH_HEAD && git reset -q eb6b5101b8344358af6841219415a3b21c9278ca`
   Node 24.12.0; in plat/ `corepack pnpm install --frozen-lockfile && corepack pnpm build`; then `corepack pnpm landed:verify -- flow-7 --item M0-c-04`.
   Old scratch, only where a probe asks for it: `mkdir -p W && for t in E/run/*.tgz; do tar -xzf $t -C W; done`, with
   W=/home/user/maps-scratch/waves/build-M0-c-04-fix-s23; copy E/run/probe and E/run/chain there too. The mirrors are gone.
2. S23: nothing to build. Take the plat/ paths of its LANDED line in docs/lane-events.log for the joins.
3. S25: first lay the rulings of the pause into the bound texts: `python3 /home/user/maps-scratch/resume/patch-specs.py HS` (the three points above are ruled: S25's opening, LINES A and D,
   and the floor in S23's LINE 5; it prints 4 places). Then render as child-recipe.md step 4 (specs.json with that one round, args fitted to the machine), brief prompts-c-04s25.json, keys
   build/M0-c-04-fix-s25 and check/M0-c-04-close-s25; then
   `Workflow({scriptPath: "/home/user/maps-architecture/workflows/34-session-fix.js", args: {"id": "M0-c-04", "briefs": "<abs path of prompts-c-04s25.json>", "buildOnly": true, "maxRounds": 2, "from": 25, "next": 26, "seats": SEATS}})`
   SEATS = {"build": {"model": "opus", "effort": "high"}, "fix": {"model": "opus", "effort": "high"}, "check": {"model": "fable", "effort": "high"}, "recheck": {"model": "opus", "effort": "medium"}}
4. The check over both: the same args without buildOnly, the round's entry with "fromDisk": true and the lines of S23 and S25 together, as patch-specs.py left them (0.5 ha, not 0.1).

## Not to be repeated
- test/{growth,pipeline,enceinte} at PLAT_FUZZ_RUNS=10, seed 779804154, on S23's tree at 0.5 ha: 1 263 pass, 59 red (E/run/three.tgz); 39
  are the base's with the same words, 20 were replayed on the base (E/run/onbase.tgz) and each has its cause in N-s23-9.
- The censuses base and tree (E/run/census-*.tgz), the pieces by size (floor.tgz), the 42 mutants. Stopped part way, no result: the fork
  census and the towns of 30 ha. Never run: NEAR at full strength, RELATED@1000 (by order), any closing check.

## Known reds of S23: N-s23-9 in plat/docs/build/checks/M0-c-04-notes.md (20, among them one case of foot.test.ts, "its ring shut", by LINE 3); the base's: docs/validation/ribbon-switch-2026-12-25/reds-j3{e,f}.txt
