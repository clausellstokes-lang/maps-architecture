
## Hardening round S10 (lane `build/M0-c-02-fix-s10`, 2026-12-25) — the builder's rows

The session's hardening round S10 of the item (Q246, Q268, Q265, Q129; J848, J854, J855, J857, J858, J865, J878, J889;
J237 (2), J238, J264 / N-58, J290, J263 Q1): the walls' part of the one change, a link of the chain on `wip/wall-group-b`
at ce5126ca. Choices row C-0650, CLEAN-ROOM row L-1180. Read of the round's folder: the README, `line5/prototype.diff`
(its parts beside `course.ts`) and `line5/fixtures/refused-repairs.jsonl`. Scratch:
`/home/user/maps-scratch/waves/build-M0-c-02-s10/` (`census.mts`, `census5.mts`, `mut.py`, one record a town).

88. **N-88 LINE 1 — what an exact setback line is: PINNED.** `test/enceinte/exact-lines.test.ts`, 12 cases: `buffer` by
    the exact engine as strips.ts calls it, on a square, a notch 10 m wide, a corner of 30 degrees, a neck of 12 m (two
    inner lines), two pockets and flat 1's wall (`fixtures/wall-flat-1.json`), at 8 m and at 15 m. No side crosses
    another, every point within 3 cm of the width and on its own side of the wall. The entry's three mutants are planted
    in the results by the test itself, and its checks see them: 5 cm, mitred joins, a pocket kept.
89. **N-89 LINE 2 — the strips on the exact engine: FIXED, PINNED; one defect met on the way, FIXED.** Both calls of
    `buffer` in strips.ts and the one of `booleans` in rungs.ts carry `by: 'exact'`; no other call of either is left in
    enceinte/. `test/enceinte/words.test.ts` replaces '@plat/kernel' and counts the calls made from enceinte/, over flat
    CITY 1's S3 and its stage 2's wall and over the bent slot (LINE 4). No second engine behind it.
    **The entry says that `lines` takes a pocket's ring too; it did not.** A pocket outside the wall is a hole of the
    buffered band, as the inner line is, and `lines` sorted by winding: at 15 m the pocket's ring was dropped with the
    inner one, so the outer strip took the whole pocket, and at 8 m it was laid as an inner line outside the wall. It
    sorts by the side of the wall now. Pinned in `strips.test.ts`; the engine has no part in it, and no town of the
    census has such a pocket.
90. **N-90 LINE 3 — stage 1 stands on its course: BUILT, PINNED.** `TraceOptions.laid` (line, edge, crossings);
    `traceBase` takes that line point for point and makes every check, the new one among them ('laid: a gate's angle');
    `commit.ts` holds `partsOfBatch`, `courseInputOf`, `streetAbout`, `streetCrossings` and the three forms, each one
    batch; `trace.ts` holds `courseCells`, the numbers of walls.json as `layCourse` takes them. **For M0-c-04 S9:** these
    five, `partsOfBatch` above all, are file exports; `TraceReport.course` is what `traceStep` fills in; and a `laid`
    line's `crossings` are the course's own.
    * **A gate at the end of its route.** The course is laid from the routes' nodes, as the entry says, and a gate may
      stand on the last of them, at the lattice's rim. S4's road runs on from there to the border, so 'crosses the line at
      its own gate' is read on the road with that run (`roadOf`): read on the nodes alone, seeds 3 and 7 of the EP20 frame
      fell back. The run is not handed to `layCourse`: a gate it put there is off its route for `withGatesAt`.
    * **The band.** Where `bandBreaches` clears nothing, `sideDeparture` decides, for a laid line and a traced one alike.
    * **The warnings** of a stage come from one batch now, so one entry a code: the strips' attractions are counted in the
      trace's entry, whose place is the trace's first.
    * The fifth parameter of `traceWithStrips` stays as `_costField: undefined`: growth/boundary.ts line 282 hands it, and
      that file is not this item's. **For M0-c-04 S9 or the seam: take both out.**
    * **PINS** (`laid.test.ts`, 32 cases): the laid line and its seven refusals by hand; flat 1 and river 13 on their course,
      `s3.slice` being the commit's, every gate a vertex of the wall and of its street's ways on both sides (on river 13 but
      where S4 itself reports the gate unserved on that side); the planted refusal of the strips, the arena equal digest
      for digest to the one with the course off; the batches counted; the EP20 frame, seeds 1 to 11 and 3675333415, no
      vertex nearer the border than 15 m and all on their course; a cone. **NOT HERE:** the same pin on testkit's chain:
      no layout test may import testkit; it is M0-x-05's, with the seam.
91. **N-91 LINE 3's census, first walls (S1 to S3), every town a record.** 403 towns: flat and river 1 to 23 (with river
    101 and 303), both reliefs in both configurations 1 to 60 with every seed s3seeds, s5seeds and q173sites hold and the
    six towns of the third letter, the small river frame 1 to 20, five at 900 ha. **0 refused. 398 on their course; 5 fell
    back, three towns:** relief-60 `coarse` 197 (a gate whose street meets the wall too far off kept its place and stood on
    a corner under 100 degrees), relief-3000 166, both configurations (the same), relief-3000 44, both (gate 5's street
    doubles back and does not pass the line at its gate). All three are a road's shape (M0-c-01 S10, S11).

    | first walls | flat 23 | river 25 | relief-60 `default` 83 | `coarse` 91 | relief-3000, each configuration 78 | small frame 20 |
    |---|---|---|---|---|---|---|
    | road gates; outward over 10 degrees on the course | 161; 0 | 175; 0 | 581; 3 | 637; 6 | 544; 0 | 40; 2 |
    | water gates; outward | 0 | 10; 1 | 36; 3 | 58; 7 | 0 | 4; 4 |
    | corners over 60 degrees | 0 | 0 | 3 | 7 | 0 | 4 |
    | turning, median and most | 1.38, 1.48 | 1.41, 2.16 | 1.53, 2.72 | 1.55, 2.57 | 1.01, 1.09 | 1.00, 1.53 |
    | a gate's floor at 5, 15, 70 m, least (degrees) | 180, 180, 175 | 180, 180, 175 | 111, 111, 144 | 118, 118, 118 | 180, 177, 171 | 180, 174, 161 |
    | nudged by 1 cm, three draws: beyond 35.6 cm; farthest | 0; 0.1 m | 0; 0.2 m | 0.26 %; 4.3 m | 0.22 %; 4.3 m | 0.06 %; 1.3 m | 2.84 %; 3.8 m |

    **Named.** ROAD GATES outward: relief-60 `default` 15 (12.1), 38 (19.3), 42 (31.1); `coarse` 13 (10.1), 38 (11.3),
    62 (16.1), 242 (23.2 and 15.0), 330 (61.9: it keeps its place); small frame 6 (18.6), 9 (13.6). WATER GATES: river 20
    (25.3); relief-60 `default` 38 (17.2), 173 (12.1), 197 (12.7); `coarse` 15 (12.0), 20 (17.4), 42 (10.5 and 70.3), 47
    (16.8), 84 (12.0), 330 (11.5); small frame 6 (31.9 and 15.3), 9 (16.3 and 27.6). CORNERS: relief-60 `default` 42 (75), 67
    (101), 156 (73); `coarse` 38 (65), 42 (74), 84 (77), 153 (85), 197 (67, traced), 242 (61), 330 (62); small frame 6 (61, 62), 9
    (69, 71). OVER 3 % UNDER THE NUDGE: relief-60 5 (4.2, both configurations), 56 (5.2, both), `default` 44 (6.5) and 197
    (3.02), `coarse` 59 (5.3), relief-3000 51 (5.0, both), small frame 9 (24.0) and 15 (28.5); no place beyond 5 m
    anywhere. WITHIN 12 M OF A BANK: a point the insertion put there on relief-60 `default` 47 (5.0 m), `coarse` 42 (0.6),
    small frame 6 (3.4) and 9 (4.1); two of `coarse` 197's traced line (5.1, 8.9). STREETS off their gate: relief-3000 20
    (two places, both configurations), 44 and 166 (fallen back). LONG CROSSINGS: up to 286 m (relief-60). Corners of 101 and
    85 degrees (67, `coarse` 153) stand far from any gate or river, where the edge itself turns; not traced further.
    **The frame the town fills** (12 ha): all twelve seeds on their course; most gates there turn outward by 11 to 36
    degrees (a ring of some 100 m radius), and seed 1 has a corner of 116 degrees.
92. **N-92 the second walls on this link, S1 to S5 (stated, not a bar here).** M0-c-04 S9 hands the course to `traceStep`;
    until then the second wall is traced by what LINE 4 leaves, on an edge that is not rounded, and as the entry foresaw
    some are refused: relief-60 `default` 1, 11, 12, 15, 23, 42, 44 and 47 of 1 to 60, `coarse` 1, 197 and 239, all 'the
    trace touches itself after the union-simplify rung', and the small frame's 9 ('crosses the core'). Flat and river 1 to
    23, relief-3000 1 to 60, the towns at 900 ha, both `coarse` 44 and 67 and q173sites' eight: none. **More than the
    entry's four (LINE 4 names relief-60 1, `coarse` 1, 44, 67), all of one cause, the unrounded second edge: a refusal of
    OUR OWN INTERMEDIATE (J290), MAKE-IT-SUCCEED in M0-c-04 S9. The chain must not land without it.** The seed lists keep
    them: s5seeds is red on `default` 1 and 42, `coarse` 1, 197 and 239 under PLAT_SITE_SEEDS=full until then, green in its reduced cells.
93. **N-93 LINE 4 — what the rounded edge makes needless: DELETED.** `pullAndPin`, `terrainCost`, `PULL_STEPS`,
    `outwardNormals`, `Pulled`, `untangle`, `smoothKeptSimple`, `CostField` and `costField`, `reoffset`, `mergedNear`, S8's
    third base (`partedCorners`, `baseOn`, `TraceBaseline`), and with their callers plane.ts's `sidesTouch`, `touchPairs`,
    `sideTouchesLine`; `WallRung.rung` has one value. index.ts loses `CostField`, `PULL_STEPS`, `outwardNormals`,
    `pullAndPin`, `terrainCost`, `Pulled` and `reoffset`. One rung stands, `unionOuter` with `thinned`. The refusal reads
    `F-WALL: the trace touches itself after the union-simplify rung on the smoothed boundary (self_touch); the later rungs are
    notBuilt('M1') (§5.2; C-0085)`; the word in brackets is the rung's.
    **Where the promises of the tests that went live now:**

    | gone | its promise |
    |---|---|
    | `pull.test.ts`, the pull's nine cases | the line leaves the edge for higher ground, in the band, gates apart: `course.test.ts` P2, P13; `laid.test.ts`, the cone |
    | `sides.test.ts`, three pulled lines beside water, one through the strategy | no side over water: `course.test.ts` P7, `laid.test.ts` (a side over water refused); the smoothing's own cases stay |
    | `fwall.test.ts`, the two re-offset cases, `untangle`, `smoothKeptSimple`, `mergedNear`, the retry | nothing is pulled, so nothing is tied; the union on the bent slot; `thinned` |
    | `corner.test.ts` and `fixtures/relief60-s42-stage2.json` | a corner cut a hand's breadth from its tip is no shape of a rounded edge; the town: s5seeds, relief-60 42 |
    | `gatefloor.test.ts`, the pull's floor | the smoothing's floor by property; a laid gate's 100 degrees in `laid.test.ts` |
    | `trace.test.ts`, the pull's two fields, the bay, the river under a field | `laid.test.ts`: the band held against the edge; `bandslack.test.ts`: the band inside the batch |
    | `commit.test.ts`, a 3 ha town pulled to its plaza | the plaza is the core of both forms: the same file, a plaza across the wall |
    | `water.test.ts`, the crossings under a field | the crossings' own cases; `course.test.ts` P4 |

    Re-stated: `bandslack.test.ts` (its deep chords come from the simplify), `trace.test.ts` (the smoothing and the simplify on
    the edge alone), the replay of relief-60 9 (232 points, 224 kept, no pull), water seeds 1 and 5 for 1 and 4 (seed 4's
    boundary no longer crosses), `strips.test.ts` (points at a road apart; steep seed 1: 3 and 4 faces), `bend.test.ts`
    (stage 2's bank points by their law, not by the centimetre).
94. **N-94 LINE 5 — a refusal keeps its own words: FIXED, PINNED** (`words.test.ts`, planted refusals of the engine, through
    S3 where the entry asks it). Under the rung 'empty' is said of an empty region alone, in the strips 'collapsed' of an empty region
    or side; any other refusal of the kernel is the stage's, with its code and text. The simplify's stands in
    `report.simplify.refused`, or in the rung's `simplifyRefused`. The stored repairs (`fixtures/refused-repairs.jsonl`,
    the nine distinct of the twelve): the exact union gives a line on each, and simplified it passes `rungVerdict` on each.
    On two (three of the twelve) the bare union still pinches within 26 cm; the simplify parts it.
95. **N-95 the mutants: 29, all red**, each in a mirror against the one file named, the file restored by copy from the tree.

    | mutant | red in |
    |---|---|
    | either `buffer` of strips.ts without the option; the union on the overlay (3) | `words`: the count |
    | the merge of near points left out; the rung left out (2) | `fwall` |
    | the band held against the line; against the boundary argument | `laid`: the 41 m side; the edge handed over |
    | the slice handed back with its old gates | `laid`: 6 cases, the ways' ends among them |
    | the reason of a fallback dropped | `laid`: 4 |
    | `layCourse` without `frame` | `laid`: 13, the EP20 frame among them |
    | a gate's angle, the self-touch and the core unread; the 0.8 m side refused by the bound (3) | `laid`: one each |
    | the laid line smoothed; its crossings dropped (2) | `laid` |
    | trace and strips two batches; a part's refusal swallowed (2) | `laid`: 21 and 2 |
    | the street's own crossing unasked; read on the route's nodes alone (2) | `laid`: the moved gate; EP20 3 and 7 |
    | a second try of the course; the way back on the moved slice (2) | `laid`: 4 each |
    | the spacing not read from walls.json | `laid` |
    | the union's refusal read as 'empty'; the strips' as 'collapsed'; 'empty' let out as itself; an empty side let through (4) | `words` |
    | the simplify's refusal untold, beside `skipped` and in the rung (2) | `words` |
    | a pocket's ring sorted by winding | `strips` |

    None survived.
96. **N-96 foreign, for the seams and the other rounds.** The build's two type errors outside enceinte/, both of LINE 4:
    `packages/testkit/src/ladders/fixtures.ts` lines 12, 120, 161 (`CostField`, `RIDGE`, `costField`: seams-2 takes them
    out) and `packages/layout/test/growth/s5ab/second-try.test.ts` lines 9, 17, 23, 34 (`CostField` and its field:
    M0-c-04's; its town is no longer drawn to the band, so the case needs another, as `bandslack.test.ts` got). `tsc -b` ends
    with exit 2 on those two files alone. The strings 'reoffset' in growth/mainRoads.ts line 1243, pipeline/base.ts line
    535, testkit's `ladders/table.ts` and `declared.ts` go with the seams.
97. **N-97 the gates, on the final files (2026-12-25).** Lint exit 0 (`probe-red ok`); the content scan 0 unreviewed; build
    exit 2 on N-96's two files alone. The census of N-91 run again on the final bytes: the same record for each of the 403 towns.
    NEAR, `test/enceinte` whole at full strength with PLAT_SITE_SEEDS=full (seed 175836988; the files that read sources are among
    them): 25 files, 488 passed, 7 red: `s5seeds` relief-60 `default` 1 (read by two jobs) and 42, `coarse` 1, 197 and
    239 (N-92, the unrounded second edge); `corridor`, seed 3980833922 (the base's, M0-c-01 S9's table; its town no longer
    holds the vertex it was named for: J878). s3seeds 127 of 127, q173sites 8 of 8, the small river frame's 6 built.
    **The neighbours at 10 runs (`growth`, `backbone`, `pipeline`): @@NEIGH@@** Every red of M0-c-01 S9's table is the
    base's. Beyond it, by cause:
    * *the slice it had, not the commit's* (LINE 3's warning, a place the seam missed): `backbone/stage.test.ts` lines 116
      and 117 hand `routesFromSlice` the slice before the commit; line 115 reads the commit's and is green. **For M0-c-03 or
      the seam: `c.value.slice` in both.**
    * *`costField` is gone*: `growth/s5ab/second-try.test.ts`, three cases (N-96).
    * *the unrounded second edge* (N-92): `growth/s5ab/held-coarse.test.ts`, relief-60 `coarse` 88, 178, 196 and 197.
    * *the lines by their digest*: `growth/s5ab/later-gates.test.ts`, R4, R5. The case's own promises (7 m to each side of the
      gate, one face a side, nothing loose) hold; the hash is of the overlay's points.
    * *towns named by what their first wall did*: `growth/s5ab/growth.test.ts` (a destination no course reaches),
      `held.test.ts` (RIVER 900 ha seed 2: one point of its wall now stands outside the next, unrounded edge),
      `growth/s5cd/city.test.ts` (a small flat town with too few seeds on one side), `draws.test.ts` seed 4 (its main road
      is drawn the same under the reroll). Seeds of named towns are chosen on the chain's last tree (J878).
    RELATED@1000 was not run (the addendum's (9)). testkit and pipeline/base/run.test.ts stand as the seams leave them.
    **Refusals, before and after (J264).** First walls: before, by the entry, relief-60 `coarse` 305; now 0 of 403. Second
    walls: risen on this link (N-92), and to be read on the joined tree, where M0-c-04 S9 rounds their edge and lays their course.
