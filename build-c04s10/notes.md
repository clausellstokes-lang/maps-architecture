
## Hardening round S10 (lane `build/M0-c-04-fix-s10`, 2026-12-25) — the builder's row-by-row outcome

The session's hardening round S10 of the item (Q265, Q266, Q267, Q268, Q293, Q321; J848, J855, J886, J896; J237 (2), J238,
J264 / N-58, J290, J263 Q1): the last streets and the land outside the walls, with the loan of `capacity.ts`'s top-up from
M0-c-05. Choices row C-0790, CLEAN-ROOM row L-1330. Read of docs/validation: the files the entry names, and `reds-j2.txt`
(`reds-j2-final.txt` was not there); `reader-build.diff`, the fresh reader's build and its mirrors stayed shut, so the agreement
below is of two builds from one text. Scratch: `/home/user/maps-scratch/waves/build-c04s10/` (`probe/town.mts`, one town a process,
S1 to S5 whole, one record a town; `cmp.py`; `mut.py`). THE CENSUS, 279 towns, base and tree: flat and river CITY 1 to 30, 101, 202,
303 and river 413; relief-60 CITY with drawn rings 1 to 30, 42, 64, 156, `coarse` 1, 20, 88, 196, 197, 242, and with the fixture's two
walls and 30 ha outside 1 to 10; relief-3000 CITY 1 to 15 with drawn rings and with the fixture's, `coarse` 14, 79, 100; relief-60 at
the test size 1 to 40; flat on 240, 300 and 400 ha 1 to 20, river on each 1 to 10.

87. **N-87 LINE 1 — from stage 2 on the field is made of the roads that stand: FIXED, PINNED.** `growthStart` makes T by `fieldT`
    over the gates' streets of the slice's `routes` up to their `routeIndex` and S4's `outward`, at the slice's ratio and the
    input's pull; `GrowthState.outward` keeps that list. Stage 1's boundary, gates and trace stay S3's. The second stage's edge
    moves by 7 to 68 m on 23 of 24 towns (flat, river, relief-60 and relief-3000 1 to 6, two walls) and by 120 m on relief-3000
    3. One `fieldT` takes 13 to 21 ms here. No first wall of 279 towns moves; of 204 second walls 180 do.
    **PINS.** `field-anew.test.ts` (a town whose one course turns 60 degrees aside behind its gate: the edge bulges by more than 20 m
    along the new course and falls back by as much along the old; no course laid again: S3's field to the last bit, with a pull too);
    `checks.ts` (T against a full recompute over the same two lists, in both places); `stage1`, `growth` and `ways` re-stated as the
    entry says; `resettle` and one case of `boundary`, red on the base, read S3's own list (`solvedRoutes`) and the lattice its lines
    were read on.
88. **N-88 LINE 2 — a later road parts from a standing road out in the open: FIXED, PINNED.** `forkStarts` (where, and at what price),
    `beyondEdge` (the 60 m along the main roads as one network), `forkCourse` (the search over twelve steps from priced starts,
    a file export), `markBeside`; `MainRoad.forked` says which kind a road is. `courses` tries the forked course for each
    candidate first, then S9's LINE 3 (a). `calmCourse` is asked for every stage's course by its parts. Each length and factor without a
    cell is a named constant. **Read of the text where it was silent:**
    * *'Where no vertex of any standing road lies so far in' is read of the STARTS, once a stage:* with none 500 m from the frame that
      is also 60 m out, the second floor falls. Every town has a street that far in.
    * *The ground beside a standing road* is what lies within three steps of any node its vertices outside the edge offer, also those
      too near the edge or the frame to start from.
    * *A candidate whose edge an earlier road shut* is still tried forked, for that road does not pass it; where the fork fails too it
      counts as a re-draw, for something was routed.
    * *A vertex is left once in an UNWALLED stage*, under which the text has it. In walled ones two roads still leave one vertex on
      2 of 204 second walls (river 19, flat on 240 ha 9): told, for the session.
    * *The end of a course cut by `toEdge`* is cut again after it is laid again; a course ends at the rim node at its bearing or
      where it came to the map's edge before (`checks.ts` asked for the first alone, and was red on the base for it).
    **Measured** (CITY, 33 flat, 34 river, 49 relief-60, 33 relief-3000 towns): of 673 roads of a last stage 656 are forked and 17 of the other kind
    (10 on relief-60, 5 on relief-3000, 2 river, none flat). On even ground, flat CITY
    1 to 8, 32 roads part at 58 to 94 degrees, 74 in the middle; on the drawn land the middle eight tenths are 55 to 120, the
    middle 81, the least 10 and the widest 169. Within 80 m outside the last wall the last roads ran 240 km over all 279 towns and run
    53, nearly all of it on the frames of 240 to 400 ha, where the suburb fills the frame and none is forked; roads with more than 200 m of it
    beyond their first 60 m 415, now 102. On flat 2 of `flatFixture` one road in five is not forked: its course goes on along the node beside the road it
    leaves, less than 26 cm from it, which is no lawful line (`way`), so it leaves by its pick.
    **PINS:** `later-fork.test.ts` (the search against the kernel's own; the one vertex and two picks; the pick 90 degrees away; the
    ground beside an own road; the two prices; flat CITY 1 to 4; 400 and 240 ha; the angles and the straight long steps; relief-3000 1's
    straight steps and what `calmCourse` is handed), `later-towns.test.ts` (relief-3000 1 to 15: one road a vertex, none unserved),
    `guards.test.ts` (`nowhere`), `checks.ts` over the bar's 100 seeds (a start 60 m out on a standing main road, the edge met nowhere, one road a
    vertex), `later-roads.test.ts` (S9's cases of the other kind, the forked course switched off).
    *400 ha:* with 30 ha outside flat CITY 1 to 4 have 1, 3, 3 and 2 forked roads of 5 (the entry: 2 or 3); with the shares they draw,
    105 to 171 ha, none, for the ribbons fill the frame. On 240 ha none.
89. **N-89 LINE 3 — the last stage outside a wall takes its land along the gate roads: FIXED, PINNED.** `ribbonField` (boundary.ts), asked by
    `heldBoundary` where a wall stands, `a` by `stageA` of the stage's own regime; `StageBoundary.ribbon` marks it, `withPins` keeps the mark; T
    is not touched. Where no road leaves the enclosure there is no source and the stage folds. **Measured:** with 30 ha outside 0.99, 0.98, 1.00 and
    0.96 of the land within 100 m of a main road (flat 1, 7, 101, 2); at the drawn shares, 73 to 180 ha, flat 0.65 to 0.90, the middle 0.74, river
    the same, relief-3000 0.27 to 0.92; no town of CITY short of land. The longest reach 1 000 m in the middle, 1 744 at most.
    **PINS:** `ribbon.test.ts`. The made town is a disc of 837 m, the radius of 220 ha: the wedge at a = 4 is 4.6 to 5.2 times its half width at 5, 15 and
    30 ha; at a = 1 1.1 to 1.3; five rivers of 20 to 250 m, the quay 30 m wide or none: of 20 ha 17.9 to 18.6 over there, of 120 at least 109, all where
    the wall stands at the bank; a road 250 m along the quay 15.9 of 20 (the entry: 14; the quay's course here goes up in steps of 60 degrees, so it
    is longer). Every field in it is compared bit for bit with one computed in `checks.ts`, and so is every ribbon of the bar.
    **Re-stated:** river CITY 9 (`later-towns`): what of the last edge stands more than 200 m beyond the wall stands within 250 m of a main road.
90. **N-90 LINE 4 — the count and the crossings are read off the edge before the ribbon: FIXED, PINNED.** `mainRoadCount`'s fourth argument, and c of
    the main ways alone (`mainWays`). N is 12 or 13 on 103 of the 106 flat, river and relief-60 towns of CITY with drawn rings and 14 on three; c is 8 on every flat town, on 33 of 34
    river and 38 of 39 relief-60 towns, 2 to 8 on relief-3000. **Decided:** a street and its road beyond the gate that meet on that edge itself, or two
    roads that do, are ONE crossing: two bearings that are one would take two of the roads. **PINS:** `ribbon.test.ts` (a = 4 and 1.3 give the same count and
    crossings; flat CITY 1 to 4 with their side streets: c is the last wall's 8 gates; the one place), `checks.ts` (recounted from the arena).
91. **N-91 the loan (`capacity.ts`, the top-up alone): FIXED, PINNED** by `s5cd/ribbon.test.ts`: a ribbon grows over `b.source`, any other stage over T; the
    grown boundary keeps the mark, or has none.
92. **N-92 THE REFUSAL CENSUS (J264 (4), J290), 279 towns, before → after: 3 → 3, the same three with the same words.** Flat on 240 ha 8, river on
    240 ha 1 and 8 (`E_SELF_INTERSECT`, the second wall's trace crosses the first): LAWFUL input, our own intermediate, a town that fills its frame:
    MAKE-IT-SUCCEED, N-81's kind. No refusal at CITY, on 300 or 400 ha or at the test size. No town is refused that was not.
93. **N-93 THE LATER MAIN ROADS LEFT OUT (Q321), base → tree.** Last stages: relief-3000 CITY 1 to 15 with drawn rings 40 → 1, with the fixture's
    22 → 0; relief-60 1 to 15 5 → 0, at the test size 1 to 40 2 → 0; river 1 to 30 7 → 1, flat 0 → 0. Second walls: relief-3000 9 → 14 with drawn rings (the
    fresh reader: the same two numbers), 8 → 8 with the fixture's; river 1 → 1; none elsewhere. `short` of the last stages of relief-3000 21 → 16 and
    17 → 20, relief-60 2 → 2 and 2 → 1. The sum on relief-3000 is 15, or 8, under the 18 of before M0-c-01 S10.
    **What stands above the base, road by road:** relief-3000 CITY 3 (5): the first later road of the second wall leaves at 250 degrees and rounds the hill, 10.1 km for
    1.7, for `calmCourse` takes long legs for the zigzags of 3.4 km; no other road may cross it, so two find no way out (`outer`) and three only one that touches it
    (`way`). CITY 1 (2 more), and with the fixture's rings 5 (1), 7 (2) and 13 (1), `coarse` 100 (1): the same, by one of the wall's first two roads, 7 to 12 km long.
    The queue row the fresh reader asks for (his 9). On the frames: flat on 240 ha 11 → 17 of 109 asked, on 300 ha 2 → 1, river on 240 ha 8 → 8, on 300 ha 4 → 2: no
    fork stands there, and a road that stays outside shuts the way to its own place (`inner`, as N-82).
94. **N-94 what a person would see besides.** *Suburbs at the map's border* (within 40 m; no failing line, the reach is S15's): flat 22 (168 ha outside), relief-60 17 and
    19, relief-3000 5, 6, 9, 10 and 11, all with drawn rings. *River 19 and flat on 240 ha 9:* N-88's vertex left twice on a second wall.
95. **N-95 the mutants: 43, 41 red**, in three mirrors (since deleted), each against the files that pin it (`mut/*.rc`, `mut/*.log` in the scratch).

    | mutant | red in |
    |---|---|
    | LINE 1: S3's courses for S4's; S3's field; stage 1's edge taken again; the pull forgotten (4) | `field-anew`, `stage1` |
    | LINE 2: a vertex left offered again, to a fork, to a road by its pick; the rule read by the node (3) | `later-fork`, one main road |
    | the way free; at full price; at the dearest edge of its node (3) | `later-fork`, the price |
    | starts inside the edge; roads of the same stage as starts; the pick's point forced in; `through` left out (4) | `later-fork` |
    | the 60 m dropped; the 500 m dropped; the 500 m never dropped (3) | `later-fork`, flat towns |
    | no price beside a road; none beside the stage's own (2) | `later-fork` |
    | the straight steps laid again; the course not laid again; the corridor's nodes moved (3) | `later-fork`, doubles back |
    | the picks pinned; the bearing read from the pick; the pick moved to the road; middle nodes for the middles of lines (4) | `later-fork` |
    | LINE 3: T at stage 2; the whole wall a source; stage 1's ratio; the stages' own roads left out (4) | `ribbon`, `growth` |
    | S3's routes for the roads (1) | `later-towns`, river 9 |
    | the enclosure open; every deck open; every deck shut (3) | `ribbon` |
    | LINE 4: the ribbon's outline; the side streets counted; its own edge's crossings; one place twice (4) | `ribbon` |
    | the loan: T for every stage; the mark dropped (2) | `s5cd/ribbon` |

    ALIVE, two, no mutants of the entry's list: a forked road let across the edge once (its nodes all stand outside, and no smoothed line of 656 comes
    back over it: the rule is a guard, held on hand lines in `guards.test.ts`); a side street among the starts (none has a vertex 60 m beyond the edge along the main roads, S5c
    ends them at the edge).
96. **N-96 the gates, on the final files (2026-12-25).** `install --frozen-lockfile`, lint (`probe-red ok`) and build exit 0; the content scan
    0 unreviewed. **NEAR at full strength** (seed 759195644): 55 files, 494 passed, 109 red. Of these 95 of `test/siting` and 7 of `s5ab` stand in the base's list
    (`reds-j2.txt`), title for title; the five bars were red for one clause of `checks.ts` (N-88, a course cut at the map's edge), eased since, and run again: green; one, `later-course` at
    relief-3000 12, was ours (LINE 1 moves that wall, and no road crosses it twice): the case stands at seed 8 now, and the base's red at relief-60 17 at 48.
    The two files of `test/growth` that read sources from disk at 1 000 runs (seed 1869928191): 24 passed. RELATED@1000 was not run (the round's order).
    **What stays red in `s5ab`, seven, all the base's:** `held.test.ts`, four towns, and `held-coarse` relief-60 197 (they want a town whose edge crosses the wall over the selection alone, or
    whose course is refused); `later-course` relief-3000 11 (two gates on one crossing: the course is refused there for another reason now, and none of relief-3000 1 to 45
    has it); `later-towns`, the flat town that fills its frame, at seed 1 (three points of the first wall outside the second edge: N-81's kind, a broken promise and no named town's
    luck, for M0-c-02 or this item). Their seeds are left to the chain's last tree.
    **Mended here, 21 reds of the base in `s5ab`:** the bars and `growth` (T against `routes`), `resettle`, `boundary`, `spawn`, `held-unit`, `later-roads`, `later-towns`, `later-course`.
97. **N-97 the six neighbour folders at 10 runs (seed 779804154), every red with its clause.** SIXTOTALS
    NEW against the base's list, eight, none in a file this round may edit but by loan:
    * `backbone/outward.test.ts` ×3 — the base's (M0-c-03 S7 LINE 4, named in the entry); `backbone/frame.test.ts` 3535584350 — the base's too, read there alone.
    * `districts/q217.test.ts`, `growthRun` 2 (seven wards for eight) — LINE 3: the land outside is strips along the roads, and one gate's ward is no district of its own until M0-e-04 S8 counts them.
    * `growth/s5cd/draws.test.ts` seed 1 — LINES 2 and 3: a stage holds a seed on the new roads (N-86 has seeds 1 and 9 for the same).
    * `growth/s5cd/city.test.ts`, seed 2 at 400 ha, and `growth/s5cd/prune.test.ts`, seed 2 — LINE 3: the edge the streets are cut at is another. A cut within the attraction distance of a
      vertex lands on that vertex (§3.6 step 2, `prune.ts` says so): 25.4 cm and 4.6 cm off the edge, under the 26 cm; the tests allow 2 cm, the first from a vertex of the edge alone.
98. **N-98 for the session.** (1) M0-e-04 S8 reads `StageBoundary.ribbon` (true, or absent; also on the boundary a top-up grew). (2) The queue row for relief-3000's first later
    road (N-93): with a price on turn-backs it rounds the hill and shuts the others in. (3) Two roads of a WALLED stage may still leave one vertex (N-94): the text has the rule for
    unwalled stages; `courses` would take it for all by one condition less, and moves two second walls of 204. (4) `docs/ARCHITECTURE.md` §4.4 S5a, S5b and the count: `design-sentences.json`
    has the sentences; of S10's own, the draw by `growth.weight`, `outsideFall` and `outsideLeastHa` is S15's and not built here. (5) A river wider than 300 m under a gate road: the edge is two rings, and
    holds one bank (made ground, 320 m): J896's round.
