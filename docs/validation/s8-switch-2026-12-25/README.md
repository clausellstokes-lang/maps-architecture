# The switch to the new block cutter and its cells (child GV, 2026-12-25)

Two orders, FINAL: `round-s02-s2.json` (M0-s-02 S2, five lines: numbers and their law) and `round-b03-s13.json` (M0-b-03 S13, seven lines: every reader, the stage, the harnesses, the tests). Each was built in part and refuted by a fresh reader; 22 findings, all folded in.

## The answer
1. The switch works. 33 whole cities on the new roads and walls: no district refused, the old ladder never needed (0 of the commit rung), no block without a road within 15 m, 4 to 6 batches a city.
2. It is fast: 4.4 to 6.0 s for S8 at CITY on a quiet machine (bar 8 s).
3. Nothing is lost to the method: on 40 paired towns with the same cells sharp bends, curved lanes, blocks and lanes stand where the old ladder has them (comparison.md).
4. One miss against the reference moves a street and is repaired in the text: the upper ends of the plot depths go to 48.5 m (prosperous) and 66.5 m (rich), so that blocks over 7 000 m2 hold 4.9 % of the land.
5. It can be built now, before M0-a-05 S21, M0-a-07 S5 and M0-a-09 S23. S21 and S5 must land before it does; S23 may come after the one change. Roots and goldens are written once, on the last tree.

## Who holds what
One builder, one branch, first M0-s-02 S2, then M0-b-03 S13. A value has its home in S2, its use in S13. S2's gate is packages/tables alone.

## What S13 has that the old draft had not
- bentcut-ng judged the old ladder; it now reads the stage (LINE 6).
- The quarters' order is written by `fieldsPass1`, not base.ts, and stands in the schema's list, without which no digest sees it (LINE 5).
- Thin children: a largest circle of at least 0.58 of the floor beside the box (LINE 3, Q291).
- The faces that still force each rung (LINE 4): turned frame, mean normal, court and slide needed new ones.
STRUCK: the forms, the writer and the commit rung (built by S9 to S12); the facade's write door (S8 calls the function as it calls `splitFace`; a door would need a rank, a twin and a fuzz primitive for no caller): J263's ruling named one, so this is a departure to confirm.

## The queue rows it reads
| row | on the 33 cities |
|---|---|
| Q284, Q311 | `OFF_RINGS` and `ACROSS_TIP`: 0 of either |
| Q286 | no block without a readable road edge; the 8.6 ha of relief-3000 3 are cut. 12 faces lie wholly under roads and are empty |
| Q305 | two left: relief-3000 coarse 49, 4.59 ha at (871.5, 50.6) m, and coarse 100, 1.62 ha at (446.6, 824.5) m; no clause here (ruled), counted again on M0-e-04 S8's tree |
| Q312 | NOT READ: the test is green on the new cutter, but the small first wall it speaks of comes with the rings' switch, which the trial tree does not have |
| Q290, Q291, Q257, Q241 | lines of S13 |

## Not done
Rows along a wall apart (no such tree yet). The kernel's other folders and any test at full strength. One town in the production bundle: all times are in source mode. S11's notes c2 and c3 I had from the brief's words alone; LINE 3 (c) is my reading of them.

## What M0-a-09 S23 owes, and where to find it (class 2, none moves a street)
In every case S8's recorded edge equals the exact region of the same face on the FINISHED map to the centimetre: no vertex moved.
| town (CITY, trial tree) | block; district | seed (cm) | what differs |
|---|---|---|---|
| relief-60 3 | block:5ee72wqhefps7; district:68nj555embmh1 | 91863, 2034 | S9's edge runs 568 cm on into a narrow tip that the exact edge does not have; its end (95711, 4411). Widest sliver 218 cm, one way back 14 cm. 1 379 against 1 372 m2 |
| relief-60 7 | block:7d6wndak91cjz (one half of a back lane's); district:ct75hnzcd5p4t | -101502, 20396 | the same: 515 cm, the end (-102466, 19344); sliver 120 cm, back 102 cm at (-101842, 21313). 277 against 273 m2 |
| relief-3000 16 | block:ezksbcgcq1m47, a court of 1.2 ha; district:44fa02qrhetph | -55801, -20995 | all edges lie within 31 cm (farthest at (-40823, -51562)); the harness reports 416 cm. The outline touches itself, so I take it for the harness's pairing of loops (`compareBoundaries`), not for a wrong block; not proved |
| relief-3000 coarse 100 | district:eew8m6z8ykfep | (20234, -59829) lies in one of its blocks | S9 refuses the district: `E_INVARIANT arr: a kept face of the dry-run holds a point of a part deeper than an insertion moves a boundary point (N-45)`; 22 blocks without an S9 block, two edges unread |
Beside these: `kerb`, `corridorUnion` and `bandUnion` have no caller left in a stage of M0 after the switch but the old ladder behind the commit rung (0 uses in 33 cities). bench/test/fusion/hausdorff.test.ts holds `driftMaxCm` to 73.5 cm; that sentence comes back with S23.

## A seam for the managing seat: bars.diff
Two bars print a fail that is ruled a pass. bench/src/bentcut-ng/{verdicts,index}.ts (M0-b-05): phase b's rounded corners are compared with the reference's share over the recorded faces, each cut once (the faces are nested: 807 records of 239 cuts, 111 rounded, 0.464), not with the row of every street (0.538; J857). bench/src/fusion-ng/stats.ts (M0-c-07): T share and dead ends are reported at M0 (Q272). Tried: five seeds pass. Three test sentences go with it: bentcut-ng/phase-b.test.ts:317, fusion-ng/phase-a.test.ts:80 and :98.
