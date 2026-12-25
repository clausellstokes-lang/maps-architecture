
## Hardening round S9 (lane `build/M0-c-04-fix-s9`, 2026-12-25) — the builder's row-by-row outcome

The session's hardening round S9 of the item (queue rows Q265, Q266, Q267, Q268, Q299, Q321; J848, J855, J878, J889;
J237 (2), J238, J264 / N-58, J290, J263 Q1): the first part of the later stages' share in the one change, a link of the
chain on the tree where its two arms are joined. Choices row C-0750, CLEAN-ROOM row L-1280 (the fresh reader's is L-1281).
Read of the round's folders: the README of `spec-river-towns-2026-12-23`, `seams-3.diff`, and of
`read-c04-s9-2026-12-25` the README, the sketch and the base's reds. Scratch:
`/home/user/maps-scratch/waves/build-c04s9/` (`town.ts`, one town a process and one record a town; `cen.py`, `bars.py`;
`mut.py`). Every figure below is of 346 towns, S1 to S5 whole, on the base and on this tree with seams-3 laid in a mirror:
flat 1 to 30, river 1 to 30, 239 and 303, relief-60 `default` 1 to 60 and 156, `coarse` 1 to 15, 88, 178, 188, 196, 197, 239
and 242, relief-3000 `default` 1 to 30, 79, 89 and 96, `coarse` 14, 79, 89 and 96, all at CITY; relief-60 at the test size 1
to 40; flat on 240 ha 1 to 30, on 300 and 400 ha 1 to 20, river on each 1 to 10; the small river frame 1 to 20; four towns
with other rings.

75. **N-75 LINE 1 — a later walled stage's edge is rounded and holds the whole of the wall before it: FIXED, PINNED.**
    `stageBoundary` takes `roundReachCm`, and the boundary carries it with the enclosure it held (`held`, the very array), so
    that `withPins` lays the same set; `heldBoundary` asks it for every walled stage, always over the held enclosure;
    `heldEnclosure` holds the interior water inside the last wall or its clearance. Stage 1's boundary (`growthStart`)
    carries its reach. Of the towns the text names, relief-60 `coarse` 242 builds with the water and without it, and 156 is
    refused its course ('over water') without it, as the fresh reader read. Where the selection alone fails today: relief-60 at
    the test size 12, the small river frame 9 and river CITY 239 (the edge crosses the first wall). The dry nodes alone leave
    18.8 m between edge and wall on 156 and 12.6 m on river 239, with the water 28.7 and 20.3.
    **PINS.** `boundary.test.ts` (the set, its memory, the pins, a finger one node wide that the rounding would cut);
    `held-unit.test.ts` (what is held, node by node; the made river along which the wall runs); `held.test.ts` (four towns);
    `held-coarse.test.ts` (sixteen towns whose S5 was refused once for this edge, every CITY town the entry names among them:
    each builds);
    `later-towns.test.ts` (242; the flat town that fills its frame, seeds 1 to 30); `checks.ts` over the bar's 100 seeds (the
    land of the set itself, its outward corners, the last wall inside the edge). The corner of 60 degrees is not asked
    within 150 m of the frame: a town that fills its frame has the frame's corner, on 240 ha up to 89 degrees.
76. **N-76 LINE 2 — an unwalled edge does not run up the river: FIXED, PINNED.** `spanReachCm`, asked by `heldBoundary` with
    the same cell, carried by the boundary, read by `withPins`; `stageBoundary` reads it at k ≥ 2 and not beside a rounding.
    Over the 96 river and relief-60 towns at CITY the last edge reached more than 200 m beyond the last wall on 15, 666 m at
    the most; now on none, 163 m at the most. **PINS:** `later-towns.test.ts` (river 9), `boundary.test.ts` (a made river; a
    dry town the same). **For the seam:** capacity.ts's top-up hands no reach until seams-3 is laid.
77. **N-77 LINE 3 — later main roads leave apart: FIXED, PINNED.** (a) the road that stays outside (`outside` on a pick and on
    each candidate); (b) the floor, `binding` or `preferred`, and the 100 m; (c) no deck in what a node reaches; (d) four steps
    between re-draws, the whole list open. **Decided where the text was silent:**
    * *A road into the stage starts from a vertex INSIDE the edge.* The ring's sources were every standing vertex within a
      spacing of a ring node; one outside the edge gives a road that crosses it twice, now a fault. With it relief-3000 1 lays
      its seventh road.
    * *A re-draw's vertex must leave the roads laid lawful:* it turns the outline about it, so they are read against the new
      one. DEFENSIVE: no road of 1 960 crosses its edge twice, with it; no town is known that needs it.
    * *A pick passed over costs none of its three re-draws* (four were allowed before in that case).
    * *A road that stays outside keeps no clearance from the last wall.* Tried: with it eleven towns lose five roads.
    **PINS:** `spawn.test.ts` (the floor, the islands), `later-roads.test.ts` (twelve made cases), `guards.test.ts` (once or
    never), `later-towns.test.ts` (river 16 with two walls, relief-3000 1, the two with drawn rings), `growth.test.ts` (the made
    case of a road shut in by a loop), `checks.ts` (the floor, the 100 m, no edge crossed twice, and the candidates of a stage
    that is short, counted there on their own).
78. **N-78 LINE 4 — the draws: FIXED, PINNED** (`spawn.test.ts`). `bearingDraws` for each pick, 32 picks drawn at every call,
    before anything is asked. testkit's EP-04/S5b is red until seams-3 is laid beside it.
79. **N-79 LINE 5 — a later wall is its course's line: FIXED, PINNED.** `laidOrTraced` (three forms, each one batch),
    `stageCourse` (the course, its gates' own crossings, the plan), `planGates` (a file export: the plan on the kernel itself).
    `StageTraceOptions` gains `plan`, `bandSlackCm` and `course`; with `plan` one try is made. What the trace takes of the
    course beside its line stands in one place, `stageCourse`'s last line: **M0-c-02 S16's `shores` goes there.**
    *Read more strictly than the entry:* the further crossings are counted on the wall AS COMMITTED against the roads as they
    then stand. On the course's own line a road that starts at a junction beside a gate can cross it 95 cm off, and no longer
    once the gate stands on that junction (400 ha, seed 11), and a road may run a few metres along the wall into its gate
    (relief-3000 1): both were counted, and are none. Of the 342 second walls that commit, two are not on their course:
    relief-60 `coarse` 197 (the course's gate is `far` and turns by 88 degrees) and relief-3000 11 (two gates of `way:1`, one
    crossing). **PINS:** `later-course.test.ts` (fourteen cases: the gates on road and line, what the trace is handed, the arena
    equal digest for digest after a refusal of the trace or the strips, the third batch, both reasons), `second-try.test.ts`
    (re-stated: the mocked strategy lays its own line along the band's inner limit), `checks.ts`.
80. **N-80 the tests that changed, each by the clause the entry names.** `checks.ts`, `held`, `held-unit`, `held-coarse`,
    `later-gates` R4 / R5 (the digest anew, 7 m to each side of the gate, one face a side and nothing loose read first),
    `q173` (a gate on the laid line and its own road, at most 120 m from the crossing of the edge), `ways` (probes read off the
    wall), `growth` (seed 2's junctions anew; the capped frame by seed 3, for seed 1 now leaves one road unserved), `spawn`,
    `boundary`, `second-try`.
81. **N-81 THE REFUSAL CENSUS (J264 (4), J290), 346 towns, S1 to S5 whole, before → after: 28 → 4; no town is refused that was
    not.** CITY: flat 0 → 0 of 30; river 2 (23, 239) → 0 of 32; relief-60 `default` 8 → 0 of 61, `coarse` 9 → 0 of 22;
    relief-3000 0 → 0 of 37. Relief-60 at the test size 3 (22, 23, 38) → 0 of 40; the small river frame 1 (9) → 0 of 20;
    flat on 240, 300 and 400 ha 0 → 0 of 70; river on 240 ha 3 → 3 of 10, on 300 ha 2 → 1 of 10, on 400 ha 0 → 0. **The four
    left are LAWFUL input, our own intermediate, and refused on the base with the same words:** river on 240 ha 6 and on 300 ha
    10 (`S5a's strips: a setback vertex of enceinte:2 … lies in …`), on 240 ha 8 (`layStrips: a setback vertex … lies` off the
    border): the strips of a town that fills its frame with a river in it, M0-c-02's; on 240 ha 10 ('the trace crosses the
    core'), and flatFixture's own 240 ha frame at seed 23 (refused on the base too; not in the list above, which is of the
    blueprint's): the first wall stands beyond the last interior node, one point 45 cm outside the second edge, which cannot
    go round it inside the frame. MAKE-IT-SUCCEED, routed to the session: the first three to M0-c-02, the last to this item's
    second part or later.
82. **N-82 THE LATER MAIN ROADS (Q321), by reason, base → this tree.** Unserved: relief-3000 CITY 1 to 15 45 (41 `invalid`, 4
    `outer`) → 5 (3 and 2); relief-60 at the test size 1 to 40 3 → 0; flat and river 1 to 15 0 → 0; relief-60 1 to 15 0 → 1
    (`inner`), on a town the base refuses. `twin`: none in 346 towns. Over all 346, on stages 2 and 3, 1 960 roads against
    1 822 and 32 unserved against 119 (28 towns of the base have no last stage). Of the 1 541 roads of a last stage 804 stay outside.
    **Stages that leave more unserved than the base's, road by road** (each read from its candidates):
    river 20 and flat on 300 ha 9 (`inner`): a road outside whose own way to the frame, searched first, shuts the way to its
    place; relief-60 1 and `coarse` 1 and 15 were refused before: the same, and `outer`; relief-60 `coarse` 88 (two `outer`) and
    flat on 300 ha 8 (`outer`): roads of the same stage that run outside along the wall shut the place from the frame, which
    M0-c-04 S11's way through the open land is for; relief-3000 6, 28 and the hill of 200 m 3 (one each, `invalid`, `way` at
    every level) and 11 (3 for 2): every course touches a standing road beside its junction, on ground whose roads zigzag;
    relief-60 `coarse` 197 (refused before; `obstacle`) and flat on 240 ha 14 and 18 (`obstacle` and `inner`): the edge lies a few
    metres from the last wall and the course meets it.
    **`short` on a stage that is not capped:** relief-60 1 (3) and 44 (2), relief-60 at the test size 23 (1), flat on 300 ha 7, 13, 15 (4, 3, 4), river
    on 300 ha 2, 4, 6 (1, 3, 2). On relief-60 1 the reader found the cause, a side from which only a bridge leads on; on the frames
    of 300 ha the last edge stands at the frame (inferred from the sizes).
83. **N-83 THE WALLS' BARS ON THE LATER WALLS, read here for the first time** (`bars.py`; the committed chain; CITY: 37 hill, 83
    rolling, 32 river, 30 flat towns).

    | second walls at CITY | flat 30 | river 32 | relief-60 `default` 61 | `coarse` 22 | relief-3000 `default` 33, `coarse` 4 |
    |---|---|---|---|---|---|
    | on their course | 30 | 32 | 61 | 21 | 32, 4 |
    | gates; under 100 degrees at 5, 15 or 70 m of arc where the edge is not | 240; 0 | 256; 0 | 488; 0 | 176; 0 | 265, 32; 0 |
    | road gates outward over 10 degrees, on the course | 0 | 1 | 2 | 2 | 0 |
    | water gates; outward over 10 degrees | 0 | 14; 0 | 44; 3 | 34; 0 | 0 |
    | outward corners over 60 degrees; not at a crossing | 0 | 1; 0 | 2; 0 | 1; 0 | 0 |
    | turning, median and most | 1.84, 1.92 | 1.86, 2.30 | 1.97, 2.83 | 2.02, 3.62 | 1.14, 1.58 |
    | under the nudge: length beyond 35.6 cm; farthest | 0; 0.2 m | 0.12 %; 0.7 m | 0.03 %; 0.5 m | 0.42 %; 2.7 m | 0; 0.2 m |
    | roads through a wall off a gate | 0 | 0 | 0 | 0 | 4 |

    **Named, with the cause.** ROAD GATES outward: river 16 (10.9), relief-60 15 (17.1), 38 (17.6), `coarse` 196 (18.2), 242 (12.8), each in
    the course's own `held` as 'outward': a gate the course's halving leaves standing as a corner, which M0-c-02 S16 mends.
    Traced, not laid: `coarse` 197 (seven of eight, up to 63) and relief-3000 11 (five, up to 24.5), squared on the edge.
    WATER GATES: relief-60 9 (25.7), 11 (10.1), 47 (13.5), `held` too. CORNERS: river 9 (62), relief-60 9 (61), 42 (80), `coarse` 1 (66), each a
    bank point of a crossing. WITHIN 12 M OF A BANK: a point the insertion put there on relief-60 34 (5.2 m), 42 (4.1, 2.3), 44 (7.3),
    `coarse` 1 (0.4), 196 (0.5); on 38 three (1.8, 6.3, 9.8), two of them the course's own, beside a crossing of 181 m. OVER 3 % UNDER
    THE NUDGE: river 11 (3.8), `coarse` 196 (3.4) and 197 (4.8); no place beyond 5 m. OFF A GATE: relief-3000 12, 13 (one each) and 79 (two, both
    configurations), each counted in the report: a road that winds back over the wall. GATES NEARER THAN 60 M (Q299): relief-60
    `coarse` 1 (1.1 m, two roads that meet on the wall), 9 (1.0, the same), 15 (0.9, one road twice), relief-3000 11 (47, traced), 16
    (2, one road twice), 24 (3, two roads); 14, 79, 89 and 96 have none in either configuration. Every one is made of older roads'
    crossings; no gate this stage laid is in it. **relief-3000 22:** N 8, all gates laid, no road unserved (four on the base).
    **Off CITY, on the frames a town half fills** (300 and 400 ha, not in the bar): the edge has corners of 61 to 110 degrees where it meets
    the frame's own, so a gate or a corner there turns outward: flat on 300 ha 9 and 20, on 400 ha 3, 5, 6, 9, 10, 12 and 17, river on 400 ha 1, 3, 5 and 8, on
    300 ha 4 (and 6: 10 % under the nudge, 5.8 m at one place); at the test size relief-60 9, 31 and 38 pass 3 % under the nudge (19.5,
    8.9 and 21.3, 4.0 m at the farthest).
    **The first walls of the same towns** are the base's, gate for gate, in all 346: this round moves none. Beside the names of
    M0-c-02's N-91 the roads' rounds have put relief-60 `coarse` 88 (a gate 'missed', 43.4; water gates 18.6 and 21.0; a corner of 67 at a
    bank), 178 (water, 26.6 and 20.1), 196 (its course 'over water', so it is traced: seven gates outward) and 239 (17.3), and river 239
    (12.2, and a corner of 61 degrees 55 m from a bank, in neither the edge nor a crossing: the cause S16 mends).
84. **N-84 the mutants: 52, 51 red**, each in a mirror (since deleted) against the test files named, the file restored by copy
    and compared; the survivor is stated.

    | mutant | red in |
    |---|---|
    | LINE 1: the enclosure not held; held as a copy; stage 1's `first` for every stage; `withPins` without the rounding (4) | `boundary` |
    | the selection alone held; the water not held; a node T does not reach held (3) | `held-unit` |
    | the edge not rounded; stage 1's boundary without its reach (2) | the bar; `growth` |
    | LINE 2: `withPins` without it; never asked (2) | `boundary`; `later-towns` |
    | LINE 3: the 100 m in the first pass only; against the crossings alone; off (3) | `later-roads` |
    | the floor off on an unwalled stage, binding or absent on a walled one, read for picks and not for crossings (4) | `later-roads`, `later-towns`, `spawn` |
    | the re-draw against earlier picks only; not measured; no steps between re-draws; the first sixteen alone; the last reason kept (5) | `later-roads` |
    | no pass inside the floor on a walled stage; one on an unwalled (2) | `later-roads` |
    | the outside start given to a walled stage; to none; its point a pin; the approach over its own way out; its end short of the frame (5) | `later-roads`, `growth` |
    | an outside candidate's bearing read at the contour (1) | `spawn` |
    | a source outside the edge for a road into it; the deck edges left in the reach; an edge crossed twice let through (3) | `later-roads`, `guards` |
    | LINE 4: a draw a candidate; no block where no pick is owed; a block of as many as are owed (3) | `spawn` |
    | LINE 5: the edge's crossings for the course's; the roads' crossings to `laid`; the band against the line (3) | `later-course` |
    | a refusal of the strips or the trace handed on; two gates on one crossing; a gate its road does not cross at (3) | `later-course` |
    | the second try inside the first's batch, for any refusal, not at all; its refusal the answer; the plan made inside the batch (5) | `later-course` |
    | the further crossings on the line as handed on; on roads with a gate alone; the line without the gates' vertices (3) | `later-course` |

    SURVIVES: a re-draw taken without reading the roads laid against the outline it turns (N-77, defensive). Two pins were
    found wanting by a first pass and mended: the bar let a flat town fall back from its course unseen (`bar.ts` asks for the
    course now), and nothing held the reach of stage 1's boundary.
85. **N-85 the gates, on the final files (2026-12-25).** `install --frozen-lockfile`, lint (`probe-red ok`) and build exit 0; the content
    scan 0 unreviewed. NEAR at full strength: `test/growth/s5ab` 24 files, 172 passed, none failed (seed 890829983); `test/siting` (seed 240751443) 21 red, 20 of them red on the
    base at the same seed (`decks` 8, `shore` 6, `stage-edge` 6) and one new, `selection.test.ts` (N-86). The two files of
    `test/growth` that read sources from disk (`s5cd/locator`, `s5ab/guards`) at 1 000 runs: 23 passed (seed 1869928191). RELATED@1000 was not run (the
    round's order).
    **The four folders at 10 runs, seed 779804154, against the base's 50 reds:** 88 files, 951 passed, 46 red. GONE, 13, all of `s5ab`. STANDING, 37:
    backbone 19, enceinte 3, `s5cd` 9, pipeline 6, the base's list line for line. NEW, seven beside two of `later-course` that ran
    while its file was being changed (green in NEAR): `enceinte/laid.test.ts`, one case at vitest's 5 000 ms on a loaded
    machine (green alone, 7 s with its start); and six of M0-c-05's, in N-86.
86. **N-86 for the session: what other files need, none edited here.**
    * `packages/layout/test/siting/selection.test.ts` line 190 (M0-c-01's): it lays each stage's set again without what it was asked with.
      It passes with `plain(st.boundary.set, setAsked(st.boundary))`, `setAsked` a file export of growth/boundary.ts.
    * seams-3: `packages/layout/src/growth/capacity.ts` line 434 (the top-up takes no reach yet) and `packages/testkit/src/edge/rows.ts` lines 84
      and 109 (EP-04/S5b counts no draw where the block is drawn).
      With seams-3 laid in a mirror both of EP-04's cases and the patch's own `reach.test.ts` are green.
    * M0-c-05's tests that hold named towns: `s5cd/seeds.test.ts`, flat 2, 3 and 6 at 900 ha ('no stage holds a seed': six stand on the
      roads now); `s5cd/draws.test.ts`, seeds 1 and 9 (the same, one seed); `s5cd/city.test.ts` flat CITY 1: a street cut at the
      stage's edge ends 0.57 cm outside it, for a cut on a side is laid on the lattice, and the test (line 44) allows 2 cm from a VERTEX of the
      edge alone.
    * KI: two roads of one stage may leave one vertex of a standing road (5 of 110 on flat 1 to 15; 3 of 111 on the base): C-0244 (6) bars a
      road from a junction that stands, and the first of the two is not standing yet. Two T junctions on one vertex, committed as
      two records. Suggested for M0-c-04 S11.
