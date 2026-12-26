
## Hardening round S23 (lane `build/M0-c-04-fix-s23`, 2026-12-26) — the builder's row-by-row outcome

The session's hardening round S23 of the item (queue row Q339 with Q389; J897, J848; J237 (2), J238, J264 / N-58, J290, J263 Q1): the shared line of round S16 made to hold for the towns as they are drawn, on the integration tree
`wip/wall-joined-3`. Choices row C-1200, CLEAN-ROOM row L-2080. Source: `growth/shared.ts` and `growth/mainRoads.ts` alone; no index, kernel or table changed. Tests: `one-gate`, `asked-again`, `served`, `fork-foot` (`.test.ts`) and the
helper `two-walls.ts`, all new in `test/growth/s5ab/`; no standing file edited. Read beyond the design, all named by the round: step 0's folder and the two lists of known reds. Scratch: `/home/user/maps-scratch/waves/build-M0-c-04-fix-s23/`
(`probe/town.mts` one JSON line a town, `census-base/`, `census-tree/`, `census-nofoot/`, `small-base/`, `small-tree/`, `mut/`, `three/`, `near/`).
**The census** is the round's: 200 cities, each in its own place with drawn rings, S1 to S5 whole: flat, river, relief-60 `default` and `coarse`, relief-3000, seeds 1 to 40, and river CITY 239 and 62; base → tree.

**N-s23-1 THE BAR OF THE ROUND.** 150 of the 200 have two walls; 20 of them come nearer than 150 m to each other somewhere. Refused 0 → 0.
* Sharing one line: 15 → 15 (relief-60 1 gained, flat 8 comes clear). **Keeping two lines close together: relief-60 `coarse` 20 alone, 1 in 20** (43 m at the nearest; its later wall weaves over a small river: Q378, not this round's).
* The other four touch the 150 m over a waist too short to share: river 1 (146 m at the nearest, 195 m of line), relief-60 `coarse` 13 (149, 40), relief-3000 8 (147, 110), and flat 8 (134, 295 m of line, under 200 m of the older wall): its third edge still reads as near
  over a length, the line laid about it does not, so the record says 'the line runs near the older wall nowhere long enough'.
* 15 of the 202 towns moved, each by a line of this round: flat 8 (LINE 3), river 239 (LINE 1), relief-60 1 (LINES 2 and 5), and by LINE 5 alone river 8, 23, 31, 62, relief-60 12, 15, 38, `coarse` 1, 12, 15, 31, 38. The other 187 are byte-identical in edges, selections, walls, gates, strips, main roads and every way's line.

**N-s23-2 LINE 1 — one gate for two walls where the road runs out between them: FIXED (DECLARED SHIFT), PINNED.** `shareLine`'s refusal carries `shut`: the stretch, which of its ends has no joint (in the last pass, which allows all that the others do), the line's own gate next beyond it, and
`seats(p)`, whether a place of the older wall lies on the stretch or within `SEAT_REACH_CM` of it. `sharedCourse` (growth/mainRoads.ts) takes that crossing back where its road has a vertex at a main gate of the older wall there, and asks the course again: one crossing an end, two askings
at most, nothing taken back where one of the ends that failed has none. No line after that: the first asking's reason is told, and the two lines stand. The report: `GrowthStage.shared.oneGate`, the road and the gate; absent where there is none.
* **River CITY 239:** `way:7` and `gate:3`; one stretch of 306 m, wedges 91 and 66 degrees, the water crossing and the gate in it, land 0.999 → 0.991 of the asked, its gates 10 → 8 and the crossings off every gate 2 → 0.
* No other town of the 200 asks so. An asking more costs one course (about a second), and only where an end has no joint.
* **Taken from the code, beyond the words:** the two ends are told together where both have no joint, so both crossings go in ONE asking; told one after the other they go in two.
* **PINS** `one-gate.test.ts` (12): the refusal on made rings; dry made towns with such a road by hand at either end, at both, through no gate (nothing taken back, one asking, the reason names the place); the cap; one cure an end; the road that is owed its gate again; river 239.

**N-s23-3 LINE 2 — the first edge, shared, before the trace: FIXED (DECLARED SHIFT), PINNED.** The first edge goes from S5b to the trace as `GrowthStage.first`, present only where a larger one stands, and gone once the wall is laid. `laidOrTraced` asks it after the two forms on the larger edge and
before the trace, with its own crossings and its own reading. If it holds, it is the stage's boundary, the next enclosure too, `addedCm2` 0; the roads stay, and `count` as it was asked, its measure with it (the land the gate law read).
* **relief-60 CITY 1:** on the trace before; now on its course, one stretch of 1 074 m, wedges 87 and 88, land 1.011 → 0.995. The one town of the 200 that asks. Three towns of relief-3000 (12, 20, 24) stand on the trace as before, none near its older wall.
* Where the form fails too the record tells both reasons ('…; on the edge asked first: …'). No town of the census does; a made one pins it.
* **PINS** `asked-again.test.ts`, 'LINE 2' (4).

**N-s23-4 LINE 3 — a third asking, and the nearest of the three: FIXED (DECLARED SHIFT), PINNED.** `readShared`. 0.10 to 0.22 s of processor a town for all of it (flat 8 with its third: 0.20).
* **The bar:** of the towns that share or come clear every one holds within 3 % of what was asked, but **river CITY 8: 1.031, its edges read 0.951 and 1.003**, as the round has it (the course keeps farther off than the edge). Flat 8: 0.938, 1.062, 0.970; the third stands, 0.934 → 1.024. No other town of the 200 takes a third
  asking or changes by this line.
* **Towns of 30 ha** (reported, not held): @@SMALL@@
* **A PIN THAT CANNOT BE MADE AS WORDED:** 'a town of 30 ha where the nearest is the first'. Read were 924 dry towns of 30 ha that lose land so (150 seeds at growths of 2 to 5) and 38 at the river: the first edge is the nearest in none. It cannot well be: a second edge that comes clear of the older wall holds too much by
  exactly what the first held too little, and one that does not holds less than that. The rule is pinned on a made town whose larger edges' lands are set by hand (the first the nearest; of two as near the earlier; a third from 3 % on).
* **PINS** `asked-again.test.ts`, 'LINE 3' (6).

**N-s23-5 LINE 4 — the fork's foot: PINNED, no source touched.** `forked` and `forkedBy` read as the line says: one reading of the foot a stage; off it first; over all the ground where that finds nothing or no lawful line; the forks' searches write no rungs at all. Nothing wrong was found in it.
* Over the 200 cities, with the form and with the foot not read: @@FORKS@@
* **PINS** `fork-foot.test.ts`: the hand town with one road, its frame open in the west and the ground south shut. Where the first 44 m outside the wall are the only way the fork is laid through them (17 nodes in the foot, 2 442 m); with a band 120 to 220 m off the wall open too it takes that one (none in the foot, 2 468 m).

**N-s23-6 LINE 5 — ground outside the last wall that no road reaches: FIXED (DECLARED SHIFT), PINNED.** `servedEnclosure`, called at the head of `heldBoundary` for a stage without a wall; `state.enclosure` is its answer from then on, the stage before keeps its own record, and a stage that is folded gives the enclosure back.
* **The bar:** pieces of 0.5 ha or more outside the last wall with no road, row's or cluster's lane: 26 in 13 towns → **one, relief-60 CITY 17, 0.6 ha at (-730, 461) m, as on the base:** 0.43 ha of the enclosure, a piece under the threshold, which stays by the line's own word, and three cells of the bridge's suburb that touch it. Gone are 39 ha: river 62
  5.52, 4.60, 0.92, 0.65; relief-60 `coarse` 1 4.01, 1.41; river 8 3.52; relief-60 38 2.81; `coarse` 38 1.24, 0.87, 0.81; river 23 1.84, 0.54; relief-60 12 1.19, 0.60; river 31 1.46; `coarse` 15 1.46; relief-60 15 0.87, 0.81, 0.76, 0.54; `coarse` 12 0.87, 0.65, 0.60; relief-60 1 0.60; `coarse` 31 0.54.
* The land of the level set is exact to a cell in all fifteen (0.35 at most, `cells off` of `s8.log`). The share outside: 0.254 to 0.450; river 31, 0.457 on the base, 0.435 now.
* **Standing streets of earlier stages in the dropped pieces: none, over the 202 towns, and no piece was kept for one.** But a street that ends 8 m INSIDE the wall (river 31, `way:11`) has its nearest node in the piece beyond it; so a street counts by its points outside the wall alone. A main road is asked by its course's nodes only, as the line says.
* **Wet nodes beside a dropped piece:** one town, relief-60 38, 24 pairs: the stream that runs between the dropped piece and the 5.6 ha its road serves. They stay, no arm: the edge stands on the stream's far bank there (drawn and looked at, `probe/arm38.png`).
* **Pockets no road reaches that the level set still fills, 0.5 ha or more: none.** River 62's of 0.92 ha is gone with the piece beside it. `unwalledLattice` is not touched.
* **REPORTED, not built (M0-c-05's `capacity.ts` `stageOfNodes`):** it reads each node's stage from the stages' selections, the first that holds it; ground of a dropped piece that comes back as a suburb's counts as the second stage's there. A few cells; nothing refuses by it.
* **PINS** `served.test.ts` (9).

**N-s23-7 S8.** The fifteen towns that moved, run through S8: @@S8@@

**N-s23-8 the mutants: 42, all red** (each in the lane's one mirror, one worker, the source put back from the tree and compared; `mut/results.tsv`, made by `probe/mut.py`). Four survived a first time and their pins were made sharper: an end cured twice, the ends read in the first pass, the larger edge's crossings and reading on the first edge, the
record of the stage before written over; and the rows left out was red only once a town with rows was asked.

| line | the faults |
|---|---|
| LINE 1 (14) | nothing taken back; one asking; no cap; the gate not asked for; its place not asked for; one of two ends cured alone; an end cured twice; a second round for the road owed its gate; the last reason told; the gate not told; the ends read in the first pass; the farthest gate for the next; the seats' reach left out; one end named of two |
| LINE 2 (8) | the form left out; asked before the two lines; the enclosure from the larger edge; the record on the larger edge; the land asked for beside left in; the reason lost; the first edge kept in the record; the larger edge's crossings and reading |
| LINE 3 (7) | no third; the third for all of it; the last stands; the later of two as near; a third always; a third from 8 % on; the first wherever the last misses by 3 % |
| LINE 4 (2) | the first search left out; the second |
| LINE 5 (11) | the piece kept; the rows left out too; the hectares lost; judged by a road within 60 m; a served piece dropped; pieces from 5 ha alone; no street read; a street inside the wall read; a folded stage's enclosure; the record of the stage before; the field over the whole selection |

**N-s23-9 the reds of `test/{growth,pipeline,enceinte}` at 10 runs, seed 779804154** (`three/`): @@THREE@@

**N-s23-10 for the session: the reader of this folder's bars, not edited (the round's own rule).** `checks.ts` holds that the last stage nests on the whole selection of the stage before; by LINE 5 it does so without the unserved pieces. So flat CITY 16 (4.49 ha gone) is red in `bar-1.test.ts` and flat CITY 38 (4.38) in `bar-2.test.ts`: 'node … of stage 2's enclosure is outside it' and three more of the same cause; the other 98 seeds hold every promise (`bar-tree.log`).
The mend, tried in scratch (`checks-mend.diff`; with it, over the 100 seeds: @@BARMEND@@): in `violations`, before '(1) The nested stages',
`if (!st.walled) prevSel = servedOf(lattice, prevSel, prevWall, [...g.s4.outward, ...roadsSoFar]);` with a `servedOf` that leaves out the connected dry, interior pieces of 0.5 ha or more outside `prevWall` that no road's course sets a node on.

**N-s23-11 the gates.** @@GATES@@
**A slip, told:** one run of `vitest` was given its flags so that it took a test file's path for a flag's value, and ran every file of the workspace whose titles hold the word 'families' for some three minutes before it was stopped. Nothing of it was used.
