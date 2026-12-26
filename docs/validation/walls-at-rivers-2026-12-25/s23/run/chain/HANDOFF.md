## RULED BY THE MANAGING SESSION at 07:38Z on the floor of LINE 5 (rules over every earlier word on it)

- If the trial at 0.1 ha on the 21 towns brings NO NEW FAULT (no refusal, no crumb block outside the wall): lay 0.1 ha in the source as the
  brief rules, run test/{growth,pipeline,enceinte} once more at 10 runs, and land on that.
- If it brings one: 0.5 ha stays for this landing, the notes say so with the count and sizes of the pieces between 0.1 and 0.5 ha, and
  0.1 ha becomes a point of S25.
- Either way the landing waits for NO MORE THAN ONE further pass of the three folders.

# CHANGED at 06:56Z by the session on the managing session's ruling. THIS RULES OVER EVERYTHING BELOW

S23 lands as soon as the three folders (W/three) are read against the base. Four other rounds wait for its hash.
- TAKEN OFF this build and run ONCE at the end of round S25, over both rounds: the fork census (`census-nofoot`), the towns of 30 ha
  (`small-*`), the bar with the mended reader (`bar-mend`), NEAR at full strength. The first two were STOPPED part way: their `.done` files
  only let the chain go on and say so; their folders are incomplete and no figure is taken from them. chain-as-written.txt is the old chain.
- In the notes draft: @@SMALL@@, @@FORKS@@ and @@BARMEND@@ become 'not measured in S23; counted at the end of S25'; NEAR in @@GATES@@ the
  same. @@S8@@ says how many of the fifteen towns have run through by then, and which not: do not wait for s8b.
RULED on what the build found (put it in the notes):
- Flat CITY 8 counts as TWO LINES, not as a waist (295 m of line is over 200 m): the bar is MISSED BY ONE TOWN, 2 of 20, and S23 lands with
  that said. S25 takes the town up; LINE 3's pin for it then changes to what S25 gives.
- bar-1 and bar-2: S25 lays checks-mend.diff, not this round. The reason: LINE 5 leaves a piece without a road out of the town.
- enceinte/bend.test.ts, river seed 2 at 45 ha: named with its clause; the managing session lays it. Write the new values as a diff into
  docs/validation/walls-at-rivers-2026-12-25/s23/bend-new-values.diff.
- relief-60 CITY 17's piece of 0.6 ha: named as over the floor of 0.1 ha; S25 takes it up.
- The pin 'a town of 30 ha where the nearest is the first' is dropped, with the count of 924 made towns as the reason.

# Hand-off, lane build/M0-c-04-fix-s23 (W = /home/user/maps-scratch/waves/build-M0-c-04-fix-s23)

## DONE and final in the tree (plat/)
- packages/layout/src/growth/shared.ts, growth/mainRoads.ts: LINES 1, 2, 3, 5 (LINE 4 is tests alone). Do not change unless a red demands it.
- packages/layout/test/growth/s5ab/: one-gate.test.ts (12), asked-again.test.ts (10), served.test.ts (9), fork-foot.test.ts (1), two-walls.ts (helper). All green, last run after the last edit.
- Gates on these files: install 0, build 0, scan 0 (0 unreviewed), lint 0 (W/g-*.log). They must be run ONCE MORE after the notes and rows are in (scan and lint read them).
- Self-check: 42 mutants, all red (W/mut/results.tsv); the mirror selfcheck-build-M0-c-04-fix-s23 is deleted.
- Census 200 cities + river 239, 62: base and tree done (W/census-base, W/census-tree; reader: the figures are in the draft).

## RUNNING / the chain's outputs
- W/three/ + W/three.log + W/three.done: test/{growth,pipeline,enceinte} at 10 runs, seed 779804154, on W/final. Read with `python3 W/probe/reds.py W/three` (prints only reds that are not on reds-j3e/j3f with the same words).
- W/census-nofoot/ (+ .done): 200 cities with `forkedBy(pick, outline, null)` alone, for LINE 4's figures.
- W/small-base, W/small-tree, W/small.done: towns of 30 ha (small = river, smallflat = flat, seeds 1 to 40), for N-s23-4 and the refusal count.
- W/s8.log (6 towns, all `bugs []`) and W/s8b.log + s8b.done (the other nine): the fifteen moved towns through S8. s8b is NOT waited for by the chain (about 20 min; started 06:55).
- W/chain/bend-base.log: bend.test.ts on the base, green (rc 0).
- W/chain/bar-mend.log: `violations` of flat CITY 1 to 100 with the mended checks.ts of W/tree2; every line should read `<seed> []`.
- W/near/ + W/chain/near.log, near.rc: NEAR at full strength, test/growth/s5ab without its five bars, on W/final2 (equal to the tree).

## Known new reds, each this round's by its line (to list in N-s23-9, not to edit)
- growth/s5ab/bar-1.test.ts (flat 16) and bar-2.test.ts (flat 38): LINE 5; checks.ts nests the last stage on the whole selection before. Mend given in N-s23-10.
- enceinte/bend.test.ts 'the base RIVER fixture at seed 2, 900 ha, 45 ha walled': green on the base, there by LINE 3: growth 1.6, 45 ha; on the base the second edge (0.951 of the land) was thrown away and the course's line was near all along, two lines, held 0.992; now it stands as the nearest (0.702, 0.951), the walls share
  1 562 m and both river crossings, so the first wall's water gates serve both and `gate:w2`, `gate:w3` are not made; held 0.936. M0-c-02's named town: for the session to choose anew.
- expected too: growth/s5ab/shared-towns.test.ts 'a town of 30 ha whose larger edge ... keeps its first one' (red on the base; its title moves by LINE 3: river 30 ha seed 3 now stands on its third edge, 0.870, 1.129, 0.951), and anything that holds the last stage on the whole selection before.

## LEFT, in order
1. Read the runs above. A red not on the lists and not explained by a line: run it on W/base at the same seed first (`cd W/base; PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 corepack pnpm exec vitest run --maxWorkers=1 <file>`).
2. Fill the @@…@@ of W/chain/notes-draft.md: SMALL (range of `held` for sharing 30 ha towns base -> tree, refusals), FORKS (forks, roads, unserved, short, `metres`, tree against nofoot; the census reader sums `forked`, `roads`, `unserved`, `short`, `metres`; tree: 959, 1 529, 31, 47, 140 m; base: 960, 1 530, 31, 47, 140),
   S8 (fifteen towns, bugs none so far), THREE, BARMEND, GATES (with NEAR's numbers and seed). 'cells off' in s8.log is exact at S5b; a town whose stage grew on in S5d (river 62: 107.71) counts its dropped clusters twice there: say 'exact to a cell' by served.test.ts and those towns that did not grow.
3. Append the section to docs/build/checks/M0-c-04-notes.md; append W/chain/choices-row.md to docs/build/choices.md (C-1200, look that it is free) and W/chain/cleanroom-row.md after the last `| L-` row of section 2 of CLEAN-ROOM.md (L-2080, free on 2026-12-26).
4. Gates: install --frozen-lockfile, lint (probe-red ok), build, scan (0 unreviewed).
5. `corepack pnpm landed -- M0-c-04 --lane build/M0-c-04-fix-s23 --wave flow-7` with --touched for each file; the notes file has its own record as in earlier rounds (landed/build-M0-c-04-notes.json).
6. LANDED line in docs/lane-events.log; delete node_modules of W/{base,tree,tree2,final,final2,nofoot} (literal paths); return ready-for-check.
- Before launching anything big look at `uptime`: the runs above use four cores and more.
