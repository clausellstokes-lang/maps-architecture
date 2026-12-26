# check/M0-c-02-close-s18 — every figure measured so far (2026-12-26 04:25), and where it lies

Scratch /home/user/maps-scratch/waves/check-M0-c-02/s18/. Mirrors: new (tree), base (tree + basefiles/ three base sources), cb / cn (base / new
with the dump wrapper ck/wrap.py in course.ts), m1..m3 (mutants; made by the chain). All mirrors hold pristine files now; no mutant has run yet.

## Established (CONFIRMED, logs on disk)
* Machine id linux:Intel(R) Xeon(R) Processor @ 2.30GHz:4cpu:16gib, Node v24.12.0, budget 3 (2 for mutants while the census ran).
* BASE: basefiles/{course,plane,water}.ts have the git blob ids fd32f25a, 37b89d56, 4295b2d7 = the 'before' ids of the trial's prototype.patch;
  the tree's are ae5efe06, 2f79ea3f (= the patch's 'after' plane.ts), 94c4e637. Every other file of src/enceinte has the same blob id on both sides.
* TREE against the base checkout (/home/user/maps-scratch/trial-wt/plat, 95423756 + prototype), diff -rq without node_modules/dist: differ ONLY
  CLEAN-ROOM.md, docs/build/checks/M0-c-02-notes.md, docs/build/choices.md, docs/build/landed/{M0-c-02,build-M0-c-02-notes}.json,
  src/enceinte/{course,water}.ts (plane.ts = the prototype's), test/enceinte/{course.test,repair.test,courses}.ts, 20 new fixtures/edge-*.json,
  slant.test.ts, spike.test.ts (new). enceinte/index.ts, the barrel, trace.ts, siting/, growth/, districts/ untouched.
* The four pin files (slant, spike, course, repair) in the NEW mirror, 3 workers: 4 files, 163 tests passed (t0/four.json, t0/four.log; seed -74580635).
* CENSUS (own driver ck/town1.mts round the session's town.mts; own dumps): census-b/ 299 towns exit 0; replay-base.jsonl: every one of the 504
  calls gives its dumped answer again (chain/measure1.log); replay-new.jsonl: the 504 base inputs on the new source; census-n/: 46 towns S1-S5 on the new source.
  measure1.txt / measure2.txt (layCourse answers), measure-town.txt (COMMITTED walls from the town records):
  - towns 299, walls 504, crossings 112; longer than 1.5 widths (own code of clause (1)): 16 on 15 walls -> 0; greatest ratio 10.29 -> 1.48; over 60 m 14 -> 5
  - committed water gates 114: over 1.5 widths 15 (+ relief-60c 17 at 78.1/52.0 = 1.502, rounded away in that table) -> 0
  - towns refused 0 -> 0; walls without a course 1 -> 1 (rivers-9 wall 2, 'a street in a crossing')
  - corners over 60 degrees on the course 53 -> 49 (committed rings 40 -> 36); held entries with a turn over 10 degrees: gates 34 -> 33, crossings 4 -> 2
  - gates left ('missed'/'far') 14 -> 12; 'slant' told 0; 'unslid' 1 -> 0
  - streets off a gate: all 299 towns 7 -> 7; the 46 towns 2 -> 2
  - walls that move on the base input: 20 = the entry's 15 + 5 (relief-60 31-1, 32-1, relief-60c 32-1, river 37-1, 44-1); greatest change of walled land 0.39 %
  - the 46 towns S1-S5: 27 the same bytes (record without `ms`), 19 differ = the 19 towns with a moved wall; none differs without a moved wall
  - layings pin: no wall laid on more lines than 1 + 3 a long crossing + 1; a wall that does not move has its base bytes, counts included
  - S5 mean of the 15 towns, three at a time (informative): 6785 -> 7935 ms (1.17); chain step `times` measures it one at a time
  - FINER MEASURE (7 places, 360 directions, no box; a NOTE, not the rule): river 11 wall 1 is 57.0 m where the river is 32.4 m at its narrowest
    place under the chord (1.76); clause (1)'s three places read 38.7 m (1.47). All others at most 1.48.
* FIXTURES: fixtures.py: 20 of 20 new fixtures/edge-*.json have the edge, streets, ways, waters, core, band, frame of my own dump of that wall
  (terrain and near points are cut to the edge's surroundings); the points pinned in slant.test.ts WALLS equal my replay's (93, 104, 94, 92, 87, 97, 50, 95, 63, 95, 106, 96, 93, 106).
* READING (PLAUSIBLE, source against the entry clause by clause): water.ts riverWidth / isLong / faceOf / squareCrossing and course.ts groundSquared /
  layOn / squaredBeside / layCourse / besideLeft / drawnIn / onSides follow LINE 1 (1)-(8), LINE 2 and LINE 3; no departure found. No clock, no random
  draw, dmath for sin/cos/atan2; no TODO/skip/only; no text says a source gives 1.5. `held` is read by commit.ts only to hand it on.
* Re-recorded test figures (diff against the base tests): course.test.ts EIGHT 5 digests, PASSES, UNSLID layings, STEADY 31/35/100 cm (was 30/30/60),
  P7's Newton bar 45 -> 60 on relief-60 156 wall 2 and `coarse` 242 (WIDER: a note), P14's exemption removed (tighter), the far gate inARow(8,17) -> (7,12);
  repair.test.ts POINTS 5, WALLS (156-wall1 71 -> 78 held [] steady 60 -> 30; coarse 153 70 -> 76 steady 30 -> 55), 233 outward 41.4 -> 23.4, 242 79 -> 87,
  TWO a new square + STAYS, BETWEEN and AGAIN and SENT BACK new figures, BEFORE 4 digests. spike LEFT asks 5 cm where the entry says 3 cm (a note).
* Author's rows exist: C-0900 (rows closed, counts before/after, refusals 0->0 and 1->1, the 20 walls), L-1490, notes N-160 to N-169.
  The author REPORTS one neighbour red caused by the declared shift: test/siting/bank.test.ts line 399 (M0-c-01's file; relief-60 38's slice digest).

## PENDING (the chain /home/user/maps-scratch/waves/check-M0-c-02/s18/chain)
times.log; pinsbase-run.json (pins red on the base, guards green); fuzz.log + fuzzcmp.py; steady.log; g-*.log (gates); scan1000.log;
nearfull/ (near.sh, tree, PLAT_SITE_SEEDS=full); near10/ + nearcmp.py; mut/*.rc + mut.py table; nearfull-base/ (same seed, base mirror).
