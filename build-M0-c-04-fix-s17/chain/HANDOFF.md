# M0-c-04 S17, lane build/M0-c-04-fix-s17: what is done, what the chain gives, what is left

## CHANGED BY THE MANAGING SEAT (2026-12-26 07:15Z): THE CHAIN IS SHORTER, THE LANDING COMES FIRST. This rules over what stands below.
- The chain ends after the five folders at strength 10 (near5) and beside-towns-4.test.ts at 10 (beside4.log / .rc). The scan tests at 1000, NEAR s5ab at full strength and a further count of the 168 towns run AFTER the landing, beside the closing check, by the session: you neither run them nor wait for them, and no gate of yours lacks for it. N-228 says so in one sentence.
- So LEFT is: step 1 (near5's reds against the base's), step 3 (N-228), step 4 where something changed, steps 5 and 6 (records, LANDED). Then return ready-for-check at once.
- RULED, to be said in the notes in a clause each: river 21's fork (1.0 to 2.1 km) stays, class 2, the bound is on the lattice's cost (N-223); the six towns with fewer last roads stay, and the pocket a joined road shuts off (relief-3000 19, relief-60 coarse 20) goes as a count to M0-c-04 S8's list (N-229 (1)); LINE 1's open-ground pin stands as laid, both cases (N-220).

## DONE and final in the tree (/home/user/maps-architecture/plat)
- packages/layout/src/growth/mainRoads.ts: all four lines (a copy: ../mainRoads.keep.ts; the base's: ../mainRoads.base.ts). Nothing else under src/.
- packages/layout/test/growth/s5ab/ new: beside.ts, beside-towns.ts, beside-towns-1..4.test.ts, off-roads.test.ts, on-road.test.ts, own-vertex.test.ts, fork-ends.test.ts.
  Changed: hand-town.ts (gateTown), checks.ts, growth.test.ts, later-roads.test.ts.
- docs/build/choices.md C-0960; CLEAN-ROOM.md L-1600; docs/build/checks/M0-c-04-notes.md section 'Hardening round S17' N-220 to N-229.
- Lint 0, tsc -b 0, install --frozen-lockfile 0, scan 0 unreviewed (07:20Z). Mutants: 43 of 43 red (../mut/*.rc); the mutant mirror is deleted.
- The count: ../b1 (base), ../c1 = ../c2 (round), ../l3 (without LINE 4); figures in N-224. No count is owed any more.

## THE CHAIN (chain.sh; resumable: near.sh skips a job whose .rc stands; start it again the same way after a restart)
1. near5.log / near5.rc, folder ../near5: the five folders at PLAT_FUZZ_RUNS=10, seed 862589143 (the base's own run: /home/user/maps-scratch/waves/s17-base/summary.txt, 91 failed + one file that does not load, later-roads).
   beside-towns-4.test.ts was written after its job list and is not in it; the NEAR run has it.
2. scan1000.log / .rc: the two files of test/growth that read sources from disk, at 1000.
3. near.log / near.rc, folder ../near: NEAR, packages/layout/test/growth/s5ab at full strength.

## LEFT, in order
1. Compare near5's reds with the base's by name (summary lines '  red: ' in chain/near5.log and in s17-base/summary.txt). List every red that is new (cause: this round, or a load flake: run it alone at one worker and the same seed), and those now green.
   Expected new greens: later-towns 'relief-3000 CITY 6 to 10', later-roads. A new red caused by the round: restate the test if it pins what a line changes (digests of towns with two walls in later-bank or later-fork, for instance; name before and after in N-228 and C-0960), else mend.
   To see a red on the base: /home/user/maps-scratch/j-base/plat is the base tree with its modules (copy changed test files there only if the session no longer uses it; else make a mirror).
2. Read near.log the same way (full strength).
3. Notes: write N-228 (gates; the two runs' totals; every new red with its clause; scan tests) in place of its one line 'the runs are under way'.
4. If any source or test changed: lint, tsc -b, `corepack pnpm scan` again, and the changed files' tests.
5. Records, from plat/: corepack pnpm landed -- M0-c-04 --lane build/M0-c-04-fix-s17 --wave flow-7  (--touched for each edited file);
   the notes: corepack pnpm landed -- build-M0-c-04-notes --lane build/M0-c-04-fix-s17 --wave flow-7 --owns <EVERY path of the record's `owns`: checks/M0-c-04-notes.md and the six of checks/M0-c-04-s6-evidence/>.
   Then corepack pnpm landed:verify -- flow-7 --item M0-c-04 (files of M0-c-04 S20 and M0-c-02 S18 may differ: noted, not cured).
6. docs/lane-events.log: '<date> build/M0-c-04-fix-s17 LANDED <files>'; return ready-for-check with choices_rows [C-0960].

## For the return's notes
bars all met (N-224); LINE 1's open-ground pin cannot be built as worded (N-220); relief-60 coarse 20 and relief-3000 19 have fewer last roads (`short`, N-224/N-229); refusals 0 -> 0, unserved 27 -> 1; no pin for the number eight of starts (N-222).
