# check/M0-b-03-close-s12 — the closing checker's probe plan (written before the author's notes were read)

Scratch: /home/user/maps-scratch/waves/check-M0-b-03 (mirrors m1, m2 = cp -a of plat as landed at 12:04; gates/ = the gates' logs).
Disclosure: the first grep of docs/lane-events.log for the lane key also printed the builder's CHECKPOINT lines (a count of
mutants, four ids of survivors, no content); they were not used as a map. The builder's notes section was read after this plan.

## What is checked, and how
1. Gates in the tree: install --frozen-lockfile, lint (probe-red quoted), build, landed:verify flow-7 --item M0-b-03, scan. DONE, all 0 (gates/*.log, *.rc).
2. LINE 1 (records): read plan/write.ts, prove.ts whole; pin = bench ladder-*.test.ts (same.ts: arenaFabric against planFabric, LOADER) and
   written-*.test.ts (LOADER against CHAINS, per turn and in groups); towns.ts allowance 0. Mutants W1..W19, P1..P3 (a seed dropped, a
   stop record swapped, the live list left empty are the entry's; each also run against the town pins).
3. LINE 2 (commit rung): groups.ts, prove.ts, the bar list of ladder.ts; pin = commit.test.ts, write.test.ts, groups.test.ts, ladder.test.ts.
   Mutants P4..P12, G1..G11, L1..L6, W17..W19 (the bar list not handed on = G1/L1; the roll-back of one lane only = G5/G6/W19).
4. LINE 3 (seed of an edge read again): ladder.ts `record` unchanged; pin = ladder.test.ts (2 cases), written-integrated seed 4. Mutants L8, L9, L10.
5. Own probe at CITY (probe/zz-city-probe.test.ts, in a mirror only): 12 towns of my choice (not the pins' seeds): line 1's comparison,
   LOADER vs CHAINS in groups, rung uses, refusals, line 3, and that everything minted is on S8's live list.
6. NEAR full strength (54 files: layout/test/infill/{plan,fabric}, testkit/test/layout/infill-fabric, bench/test/plan-first), the scan tests
   @1000 (6 files), RELATED@1000 over plan/{prove,write,groups,ladder,parts}.ts in chunks of 12.
7. Refusal census (J264): today's S8 is untouched (no file outside plan/ imports plan/: grep; mtimes); the plan's writes: refused and
   rung uses read from the NEAR logs' 'plan-first …' lines and from the CITY probe.
8. Checklist of M0.md s3 step 4 on the round: no new export (index.ts, barrel unchanged), paths inside plat/, landed record, CLEAN-ROOM row L-1159.

## Mutants
Table and runner: mutants.py (42; one worker each, two mirrors); results mut/<id>.rc (JSON: hand = the four hand files' exit code,
town0 = ladder-integrated 'seed 1', town1 = written-integrated 'seed 4'), logs beside them. Killed = any non-zero.
