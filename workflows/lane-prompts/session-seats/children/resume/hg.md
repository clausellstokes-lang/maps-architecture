# Child HG — M0-c-04 S17 (later main roads): paused, goes on in a fresh session

Branch `wip/child-c04s17`: the whole working tree on base 260b53dd8926b94230e71494ab5ae3fd2fda1691 (wip/j3-ahead).
Raw runs: branch `wip/child-c04s17-runs` (folders build-M0-c-04-fix-s17/, s17-base/, trial/; not each town of each run).
E17 below = docs/validation/ribbon-switch-2026-12-25/s17-trial/build/.

## Done
- THE TEXT: docs/validation/ribbon-switch-2026-12-25/round-c04-s17.json, also as the last entry of
  workflows/lane-prompts/session-fix-cloud/specs.json (M0-c-04 S17). Trial and pictures: s17-trial/README.md.
- THE BUILD: LANDED 2026-12-26 08:03Z, lane build/M0-c-04-fix-s17 (docs/lane-events.log), records plat/docs/build/landed/
  {M0-c-04,build-M0-c-04-notes}.json. The workflow was stopped right after it, before the closing check had done anything.
  Files: packages/layout/src/growth/mainRoads.ts alone under src/; test/growth/s5ab/{beside,beside-towns}.ts,
  beside-towns-1..4, off-roads, on-road, own-vertex, fork-ends .test.ts (new); hand-town, checks, growth.test, later-roads.test.
  Choices C-0960, CLEAN-ROOM L-1600, notes N-220 to N-229 (section 'Hardening round S17' of
  plat/docs/build/checks/M0-c-04-notes.md; the gates and every red: N-228). Nothing of the build is open.
- THE FIGURES (168 towns, S1 to S5, base / round): refused 0 / 0; second walls' gates 863 / 887 of 897; later roads left out
  27 / 1; pairs within 45 m 42 / 7 towns, 70.4 / 5.6 km; within 130 m 59 / 13, 202 / 16.3; 75 towns move, each with a reason.

## Not to be repeated
- 43 mutants, all red (E17/mutants-rc.txt, mut.py). Lint, tsc -b, scan (0 unreviewed) on the tree of 07:13Z.
- The five folders (backbone, enceinte, pipeline, districts, growth) at PLAT_FUZZ_RUNS=10, PLAT_FUZZ_SEED=862589143: base 91 red of 1 676
  and one file that does not load; round 91 red of 1 754 (E17/base-reds-…, round-reds-five-folders.txt). By name: two red no more
  (later-towns 'relief-3000 CITY 6 to 10', later-roads loads); ONE NEW: towns-named 'flat towns by name CITY 3: each
  road has 0.561 of the one before …' — flat 3 is one of the towns that move by LINES 2 and 4 (a declared shift);
  restated by the builder and green since, as is growth.test 'a wall across every course' (red on the base for another reason).
  beside-towns-4.test.ts, not in that list, green at 10.
- The count: E17/b1.tsv (base), c2.tsv (round), l3.out (without LINE 4). DOUBT, not cleared: the tree they were counted on, as last
  left (06:46Z), differs from the final mainRoads.ts beside its counters and l3's FORK_ENDS = 1: in `attemptBy` it shut the ground of
  the own way in for a road that stays outside (`land`), which the final source does not. c2 had ended by then (06:44Z), so whether it ran with it is not known: the
  168 towns are owed once more on the final source ((3) below), and N-224's figures stand until then as the builder's.

## Ruled by the managing seat (notes, no failing lines)
River 21's fork 1.0 -> 2.1 km stays (class 2: the bound is on the lattice's cost); six towns with fewer last roads stay, the
pocket a joined road shuts off (relief-3000 19, relief-60 coarse 20) goes to M0-c-04 S8's list; LINE 1's open-ground pin as
two cases (N-220); roads along the map's edge are M0-c-03 S12's and M0-c-04 S8's (count here, 60 m, over 150 m: 74 -> 66
runs, E17/edge-runs.txt). Bars: one town or a tenth of the metres over is a note; a refused town, a gate or a road lost is not.

## THE NEXT STEP
0. A fresh checkout of `wip/child-c04s17` IS the finished build (`git fetch origin wip/child-c04s17 && git checkout -q -B main FETCH_HEAD`; not `wip/chain-base-1`, whose joins are provisional):
   a CHECKONLY round (children/launch-fresh.md), FROMDISK = yes.
1. `corepack pnpm install --frozen-lockfile && corepack pnpm build` in plat/. `corepack pnpm landed:verify -- flow-7 --item M0-c-04`
   may name files of M0-c-04 S20 and M0-c-02 S18 on this base (their sources without their records): noted, not cured.
2. THE CLOSING CHECK has not run. Render the briefs from specs.json (tools/session/child-recipe.md, step 4; the round bound
   with "fromDisk": true), append E17/check-additions.txt to the string under "check" of prompts-c-04s17.json, lane keys
   build/M0-c-04-fix-s17 and check/M0-c-04-close-s17, then
   Workflow({scriptPath: "/home/user/maps-architecture/workflows/34-session-fix.js", args: {"id": "M0-c-04",
   "briefs": "<absolute path>/prompts-c-04s17.json", "maxRounds": 2, "from": 17, "next": 24, "seats": {
   "build": {"model": "opus", "effort": "high"}, "fix": {"model": "opus", "effort": "high"},
   "check": {"model": "fable", "effort": "high"}, "recheck": {"model": "opus", "effort": "medium"}}}})
   Verdict file: plat/docs/build/checks/M0-c-04-s17.md. A further round only where a line fails in the source.
3. BESIDE THE CHECK, not run yet: the scan tests at 1000 (test/growth/s5cd/locator, s5ab/guards), NEAR
   packages/layout/test/growth/s5ab at full strength, the 168 towns on the landed source. E17/after.sh does all three in a
   second worktree; its paths are the old container's (worktree j-wt with plat/bench/fr/town.mts = E17/town.mts, cmp.ts; the
   towns E17/all.txt; j2towns.sh). The script itself has never run. Count with E17/final.py and besidesw.py.
   A red the base has not is a failing line.

## Open, for the check or others
- S8, METROPOLIS, towns with three later stages: never run (check-additions (A)). relief-3000 8 keeps two roads 27 m apart
  for 950 m in the trial: which clause keeps them (check-additions (B)); not looked into yet.
- N-229: a pocket has no place; LINE 1's 75 m and 130 m do not fit each other on open ground. The design's sentence of
  §4.4 S5b ('or … to a junction on that road') is laid by the managing seat with the group.
- The integration tree wip/wall-joined-3 @ eb6b5101 differs from this base in five lines of mainRoads.ts (`forkedBy`),
  clusters.ts, packages/site/src/hydro/ and six s5ab tests (later-roads.test.ts hoisted there too): the managing seat joins.
