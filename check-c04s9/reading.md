# check/M0-c-04-close-s9 — what seat 1 read and found (2026-12-25), for the seat that writes the verdict
Source read whole on the final bytes (boundary.ts 1020 lines, mainRoads.ts 1491 lines; m0 = a copy of the tree taken after the builder's LANDED line).
## The five lines against the source (by reading; PLAUSIBLE until the mutants and towns confirm)
LINE 1 — stageBoundary takes `roundReachCm` (boundary.ts 106, 160-163), holds the enclosure whatever its share (`keep: b.held`, `first: b.k === 1`, setAsked 143-146),
  carries `roundReachCm` and `held` (the option's own array, no copy: 161, 179), withPins lays the same set (185). growthStart's b1 carries its reach, held null (mainRoads.ts 368).
  heldBoundary: a walled stage ALWAYS rounded over heldEnclosure (1157); heldEnclosure takes interior water inside the wall or its clearance beside the dry nodes T reaches (1137-1140).
  landCm2 = threshold.landCm2 (173); mainRoadCount reads it (114). OK by reading.
LINE 2 — `spanReachCm` read at k >= 2 and not beside a rounding (162), carried (179), read by withPins through setAsked (145). heldBoundary hands edgeReachCm for both (1155-1157). Header says what capacity.ts gets (9-13). OK.
LINE 3 — floor option binding/preferred/absent (164, 235-238), outsideReach (159, 205-206, 218-219: at = the outside node's point, bearing read there, `outside` flag);
  mainRoadsStep hands both by `walled` (1212); pins only of the first kind (1216, 947); way out searched first, then the way in off its nodes, outside node once (879-888);
  keepsOutline: walled exactly once at dest, unwalled at most once anywhere (594-598), asked at every level through roadFault (587, 942);
  re-draw measured when taken against crossings, roads laid, picks to come (957, 997); walled: second pass inside the floor, GATE_REDRAWS each (993-1001);
  the 100 m asked in `take` for every candidate, the pick itself too, crossings and this stage's laid gates (958, 965-968), passed-over is no re-draw (999), `twin` (1003), first failure kept (976);
  (c) reach read off the decks (783-786); (d) REDRAW_STEPS 4 from every routed-and-failed candidate, whole list open (955, 997, alternatives = the whole ranked list 242). ALTERNATIVES exported, no reader (168).
  The builder's two choices (addendum (3)): sources of a road into the stage are vertices INSIDE the edge (764-770); further crossings counted on the wall as committed (1353-1354). OK by reading.
LINE 4 — block of DRAW_BLOCK_PICKS = 32 rows of 360 drawn first, also when no pick is owed (194-196); pick i reads row i, beyond 32 its own (226); bearingDraws draws its 360 eagerly (siting/gates.ts 50-54). OK.
  Observation (note, not a line): a FOLDED stage returns before spawnPrimaries (1193-1199) and draws no block; the line speaks of "each call of spawnPrimaries".
LINE 5 — stageCourse (1291-1326): layCourse with edge, streets (streetAbout), ways whole, waterRings, core [plaza ring, wall before], heightAt, arenaVertices, frame, courseCells;
  own crossing per gate (same road, nearest, <= OWN_CROSSING_CM), two gates on one crossing -> not taken, planGates on the kernel itself before the batch, vertex <= 60 cm, vertex's point in the line;
  `course: { edge, crossings: c.crossings }` the one place (S16's `shores` goes there). laidOrTraced (1337-1363): three forms, each one kernel.tx with partsOfBatch; fall-back for ANY refusal of the laid form;
  bandMoved -> third batch, else the first refusal. traceStage with `plan`: one try (boundary.ts 622-623); with `course`: no insertOnOutline / squareGates (567-578), `laid` handed (615).
  traceStage1 / commitS3ThenStage1 hand on the moved slice (326). OK by reading.
  Observation (note): where the laid form is refused inside its batch, report.course.furtherCrossings keeps the count made on the course's line, which was not committed (1356); CourseReport's own text calls it the course's line.
## Records read
landed/M0-c-04.json: lane build/M0-c-04-fix-s9, 30 files all under owns, appends L-1280 and C-0750; landed:verify ok (gate-verify.log). build-M0-c-04-notes owns the notes file and six s6-evidence files.
check-M0-c-04-notes (last: check/M0-c-04-close-s7) owns ONLY plat/docs/build/checks/M0-c-04-notes.md: re-land with that one path.
choices C-0750 (line 594) names the declared shift, the three decisions where the text was silent, 28 -> 4 refusals, 119 -> 32 unserved; L-1280 lists what the builder read (the brief's files of docs/validation only; the reader's scratch waves/reader-c04s9).
q173.test.ts: `it.runIf(FULL || always)` is a strength gate (PLAT_FUZZ_RUNS unset = all eight), not a skip.
later-towns.test.ts 240 ha pin: FLAT_BLUEPRINT at 240 ha, seeds 1-30 (the brief's); N-81 names flatFixture's own 240 ha frame, seed 23, as refused on base and tree (not probed by seat 1).
## Clean room of this lane (for row L-1282)
Read: the brief (prompts-c-04s9.json, key check), plat/docs/build/M0.md section 3, M0-work.json (the item), boundary.ts, mainRoads.ts, capacity.ts 505-545, siting/gates.ts 44-54, enceinte/types.ts (CourseReport, LaidLine),
test/growth/s5ab (names of every case; later-towns, q173, bar.ts, sitefix.ts, support.ts in part; checks.ts's messages), checks/M0-c-04-notes.md N-75..N-86 (after plan.md was written), choices C-0750, CLEAN-ROOM L-1280/L-1281,
landed records of the item; docs/lane-events.log (tail); tools/session/near.sh; under docs/validation only: names of read-c04-s9-2026-12-25/ and read-wall-switch-2026-12-23/ (listed, J871), seams-3.diff (first 60 lines), base-reds.txt (head);
the builder's scratch /home/user/maps-scratch/waves/build-c04s9 (run.sh, towns.sh, sync.sh, build.mjs, cen.py, bars.py, town.ts, out/ records, near2 and four timings) AFTER the plan. No git, no web. Harness-injected and not used: lists of skills and tools.
