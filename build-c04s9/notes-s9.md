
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
