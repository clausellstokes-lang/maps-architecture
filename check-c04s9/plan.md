# check/M0-c-04-close-s9 — probe plan (written before any file of the author's self-check was opened)
Seat 1, 2026-12-25 17:10. Source read whole: growth/boundary.ts (1020 lines), growth/mainRoads.ts (1491 lines), final bytes.
## Probes
A. Gates in the tree: install --frozen-lockfile, lint (probe-red quoted), build, landed:verify -- flow-7 --item M0-c-04 (gate-*.log/.rc).
B. NEAR packages/layout/test/growth/s5ab full strength (tools/session/near.sh, mirror m0 = tree bytes); four folders
   test/{enceinte,backbone,growth,pipeline} at PLAT_FUZZ_RUNS=10 seed 779804154 (near.sh), reds read against base-reds.txt, N-85's 20 and the 8 new;
   scan tests of test/growth (grep createProgram|readdirSync|readFileSync) at PLAT_FUZZ_RUNS=1000.
C. Mutants, each in a mirror, s5ab at full strength, --bail 1, one worker, up to 3 side by side. Brief's 19:
   L1 E1 enclosure not held (selection alone) / E2 water not held / E3 withPins without the rounding
   L2 E4 withPins without spanReachCm
   L3 E5 100 m read in the first pass only / E6 100 m against crossings, not this stage's roads / E7 floor dropped (unwalled) /
      E8 floor for picks and not for crossings / E9 re-draw measured against earlier picks only / E10 outside start to a walled stage /
      E11 floor binding on walled / E12 floor absent on walled / E13 deck edges left in the reach
   L4 E14 draw per candidate / E15 no block when no pick is wanted
   L5 E16 the edge's crossings handed on in place of the course's / E17 roads' crossings handed to `laid` / E18 band held against the line / E19 strips' refusal returned, no fall-back
   Own (a stated promise each): O1 boundary does not carry `held` / O2 growthStart b1 without its reach / O3 `first` always false /
   O4 spanReachCm also at k=1 / O5 unwalled road may cross the edge twice / O6 outside road's inner search not kept off the outer / O7 outside node twice in nodes /
   O8 outside picks pinned / O9 REDRAW_STEPS 0 / O10 last failure kept, not first / O11 a passed-over candidate counts as a re-draw / O12 twin reported invalid /
   O13 two gates on one crossing let through / O14 vertex farther than 60 cm let through / O15 the course's points kept in the line, not the vertices' /
   O16 no third batch (C-0567) / O17 traceStage with a plan still makes two tries / O18 furtherCrossings not re-read from the arena (0) / O19 every pick reads row 0 /
   O20 re-draw floor without the roads laid (the builder's stated survivor, addendum (6)) / O21 re-draw floor without the picks to come / O22 walled: no second pass inside the floor /
   O23 core without the wall before / O24 course without frame / O25 commitS3ThenStage1 hands the given slice / O26 heldEnclosure without the clearance band /
   O27 street line a single point (no streetAbout)
D. Census on the final bytes, seams-3.diff laid in mirror ms (never the tree): the 28 towns the base refuses, every third of the builder's others,
   40 of my own (CITY flat, river, relief-60 default and coarse, relief-3000; seeds the builder did not run), S1-S5; my 40 also on the base tree
   /home/user/maps-scratch/base/plat. Compared field by field (roads, gates, walls, refusal) with the builder's records where it has the town.
E. The wall's bars on every later wall of >= 20 hill, 10 river, 5 flat CITY towns, measured by a script of mine from the towns' committed arena; first walls beside them.
F. The eight new reds of N-85/N-86: each once, message against the notes' reason, and on the base.
G. Refusal census before/after from D (base records + my base runs); unserved by reason (Q321) from D's records.
H. Reading: lines 1-5 against the source (done while reading; findings in notes.txt), choices C-0750, CLEAN-ROOM rows, landed record paths under owns, content scan.
