
## Hardening round S14 (lane `build/M0-c-04-fix-s14`, 2026-12-25) — the builder's row-by-row outcome

The session's hardening round S14 of the item (queue row Q339, with Q352; J896, J897, J848; J237 (2), J238, J264 / N-58, J290, J263 Q1): the second
of three rounds on walls at rivers, on the tree M0-c-01 S18 leaves; it lands with S18, S10 and S16. Choices row C-0801, CLEAN-ROOM row L-1351. Read
beyond the design, all named by the round's entry: `docs/validation/walls-at-rivers-2026-12-25/README.md`, `probe/trial-form.diff`, `reds-after-s18.txt`.
Scratch: `/home/user/maps-scratch/waves/build-M0-c-04-fix-s14/` (`probe/`, the census stores `c0` base and `c2` tree, `mut/`, `near10/`, `nears5ab/`).
**The census**: 227 towns, S1 to S5 whole: the 173 S18 found bounded (river and relief-60 at CITY in M0's own place, river on 400 and 30 ha, both at
CITY with the centre 60 to 300 m from a bank at 25 to 110 m) and 54 more of the same families and flat CITY 1 to 5.

87. **N-87 LINE 1 — a later walled stage grows on the same bank: FIXED (DECLARED SHIFT), PINNED.** `walledField` (new, growth/mainRoads.ts): `fieldT`
    over `walledView(T.lattice, bank, quayCm(site, k, bank.between), held)` with T's road set edge by edge and its `a`; `heldBoundary` lays the
    stage on it, `source` and `field` are of that view. `growthStart` gives stage 1's boundary `slice.levelSet.field`. `stageCourse` hands `apart`: every
    bounding river at 15 m, the wall before it at 150 m where town stands between, else at 23 m.
    * The made town (60 m wide, 260 m east, limit 20, 220 ha, growth 2.5, `between`): 4 065 cells for 4 064.5 asked; the second edge 30.0 m from the
      bank at the median; the walls 150.1 m apart at the least along the river; `roundBreaks` empty.
    * **ONE THING BEYOND THE LINE'S WORDS: the held nodes' room.** `walledView` opens a held node on the quay with the least room there is, 1 m. The line
      between it and closed ground then crosses 2.5 m beyond it, and where the first wall has slid from its edge towards the bank (30 m to 15 or 20)
      the second edge ran within centimetres of that wall: 11 of the 227 towns were refused at S5 that the base lays, river CITY 91 in M0's own
      place among them. `walledField` gives a held node the room of its own distance from the bank, the quay not taken off: the line passes about half
      way between it and the water. Nine of the eleven are laid by it. Where town stands between the walls no held node comes near the
      quay and nothing moves. A pin of two made towns (8 m from the first wall at the least, 3 m from the water) and river CITY 91.
    * **What S16 finds** (no town between, 116 towns with two walls): with 15 m left between the first wall and the river there is no room for a
      second. 88 of these second walls stand nearer the bank than 15 m, 60 of them within a metre of it, 90 nearer the first wall than 23 m; 61 edges touch the
      water, 7.7 m at the most. Nothing crosses the river. That is the line S16 has the two share. With town between (13 towns) no wall stands nearer
      the bank than 15.0 m, and along the river the walls stand 150 m apart or more in all but one (river on 400 ha 109, 134 m: the course asks one distance a side of the first
      wall, and that side comes nearer to the edge elsewhere).
    * Without a bank: 59 of 59 towns byte-identical through S5 (stages, T and both arena levels by digest); eight pinned by digest, one a later stage.
    **PINS** `later-bank.test.ts` 'LINE 1' (six) and its last eight.
88. **N-88 LINE 2 — its gates: FIXED (DECLARED SHIFT), PINNED.** `mainRoadCount`: `gatesByWater` with `frontShare` of the stage's own contour where the set's
    lattice has `room`; `spawnPrimaries`: an edge whose outside node is closed is no candidate. The made town: seven gates for eight, one on the river's side and
    that the bridge's. In the census N of the later walls falls from 800 to 718 over 123 walls; 715 gates stand, three are `unserved`, `outer` (river CITY 13 at 45
    and 60 m, relief-60 1 at 110 m, centre moved). No later wall crosses its river (230 water gates before, none now), and no road of a walled stage does (160 before).
    **Read into the line:** the refusal of a candidate holds for the last stage too, whose quay is closed ground by LINE 3: a road there could
    only start on the bridge's own and run along the foot of the wall. It touches one road of 320 (26 towns).
    **PINS** 'LINE 2' (three): the made town; no candidate of any pick on five seeds; a river 680 m east that the second wall alone comes to, and
    one 960 m east it touches over 9 % of its edge.
89. **N-89 LINE 3 — the quay is no land of the last stage: FIXED (DECLARED SHIFT), PINNED.** `unwalledLattice` (new): water, `room` 0 on the own, dry nodes outside
    the enclosure nearer the river than the last wall's quay and two outer strips and nearer that wall's line than that. `beyondLongBridges` (new, Q352): the nodes the
    standing roads' bridges lead to and those of 300 m or less do not; `GrowthStage.longBridges` names each road, its bridge and its width, and is absent where
    there is none.
    * **A pocket with a node of the quay or of a bounding river** is kept out by the lattice's `rim`: `fillPockets` floods the outside from the rim's nodes, and on
      this lattice those nodes count among them. siting/levelset.ts is not touched; nothing else reads the `rim` of a boundary's lattice.
    * **THE LOAN** (M0-c-05's growth/capacity.ts, one line): S5d's top-up reads T as it stands on the boundary's own lattice
      (`{ ...state.field, lattice: b.source.lattice }`). `b.source` whole would have left out the stage's own new roads and moved towns without a river; at the join S10's
      field takes its place.
    * The made town: no node on the quay, all 30 ha of the ribbon on the far bank (T from the plaza is least there; S10's field shares it out), 4 619 cells for
      4 618.8 asked. A deck of 310 m: none beyond, one of 290 m: land. In the census no road takes so long a bridge; 137 of 158 last stages take
      0.5 ha or more beyond the river. Their land is off by more than a cell in seven, 7 cells at the most (pockets of plain ground, filled; 424 before).
    **PINS** 'LINE 3' (six).
90. **N-90 for the session: who reads `outline` alone and so loses the far bank.** Several rings stand on 137 of 158 last stages; the largest by area is `outline`. Read of it alone:
    `growthArea` (growth/proposals.ts, the region and the boundary's features), `pruneAndTrim` (prune.ts, a street's first exit), `stageReach` (capacity.ts, the synthetic
    ramp), `growthOutlines` (pipeline/base.ts) and, in this item, S5b's crossings, candidates and sources. S5c grows no street on the ring that is not the largest; S5d
    counts the selected nodes and so has their land. In the made town the ribbon has no street at all until S10 lays its field; over the census the last stages have
    13 100 streets for 12 720. `Lattice.room`'s comment (siting/types.ts) says 'on a walled stage's view alone': the last stage's lattice has it now too.
91. **N-91 the refusal census (J264), S1 to S5, 227 towns: 7 → 4.** Laid now: river CITY 1 at 60 m, 16, 29 and 33 at 110 m, relief-60 20 and 29 at 110 m, all with the centre moved. Refused before
    and now: relief-60 25 at 110 m (S3, S18's). Refused now and not before, all with the centre moved to a river and two walls that share its bank, all LAWFUL, MAKE-IT-SUCCEED:

    | town | refusal | whose |
    |---|---|---|
    | relief-60 15 at 110 m | stage 2, `E_SELF_INTERSECT`, the trace touches itself (the second edge runs 10 m from the bank, 12 m from the first wall) | S16's shared line |
    | relief-60 25 at 45 m, river CITY 13 at 110 m | stage 2, `E_INVARIANT layStrips: a setback vertex … lies beyond the frame`, by 5 and 8 cm | the strips at the map's edge (M0-c-02), 'found beside it' in the trial's README |

92. **N-92 the mutants: 31, all red**, each on the pins of its line in the lane's mirror (`later-bank.test.ts -t 'LINE n'`, `--bail=1`, one worker), the source restored from the tree and compared.
    Every pocket filled (L3e) lived through a first pass, for the river was not spanned above and below the wall in its pin; put right.

    | line | the faults |
    |---|---|
    | LINE 1 (12) | T handed on; the first wall's quay for the second; the roads left out of the search; roads as dear as open ground; the held nodes not open; a held node with the least room; the quay's nodes left open, the river shut by its edges alone; T itself replaced by the walled field; stage 1 begun on T; the wall before it not handed to the course; the rivers not handed; the two strips asked where town stands between |
    | LINE 2 (4) | the reduction read from stage 1's share; no reduction; the front's tenth not asked; the front left to the picks |
    | LINE 3 (15) | the quay left as land; its edges shut (nothing on the far bank then); the strip read along the whole river; the enclosure's own nodes closed too; every pocket filled; closed but not water to the threshold; one strip less; the first wall's quay for the last one's; the second wall taken for the last whatever the town has; 310 m short enough; 290 m too long; a bridge no road takes counted; another standing bridge not asked for; the long bridge not reported; the top-up on T's own lattice |
93. **N-93 the gates and the tests that move, on the final files (2026-12-25).** `install --frozen-lockfile`, lint (`probe-red ok`) and build exit 0; the content scan 0 unreviewed. The two files of `test/growth` that
    read sources from disk at 1 000 runs: 23 passed (seed -253214784). RELATED@1000 was not run (the round's order).
    **The six folders at 10 runs, seed 779804154** (`near10/`, 136 files): 1 531 passed, 177 red, 173 of them the base's own. Four of the base's list are green here (`held` relief-60 156; the three S18 put right at its end). **Four were new, all of this
    folder and all for one cause: this round stops the second wall of the town at its river.** `later-course` 'over a river' (two water gates gone), `later-towns` river CITY 16 (seven gates for eight), `held-coarse` relief-60 11 and 44
    (both walls on one bank: the course is refused there, 'over water' and by a wall edge over the water, and the trace stands). None of them is about the bank, so each names a limit its river does not reach
    (`sitefix.ts` `crossing`) and reads what it read. No file of another item moved.
@NEAR@
    `git diff --stat` was run once by the seat, against the round's rule; its output was discarded and nothing was written by it.
