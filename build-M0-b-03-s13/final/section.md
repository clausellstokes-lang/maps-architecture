## Hardening round S13 — the builder's notes (lane `build/M0-b-03-fix-s13`, 2026-12-25)

THE SWITCH (J824, J827, J848): S8 plans every district on a copy and writes it once. The working form `docs/validation/s8-switch-2026-12-25/working-form.diff`
was laid first and then worked over: every module text, the pins, `ground`'s lost pieces, the commit lines, the harness and the test repairs are this
round's. Choices row C-0781. The map moves from S8 on; S6's root moves by the one field `order`; S1 to S5 keep theirs.

| line | outcome | what was done | pins |
|---|---|---|---|
| **1** the map comes from the arena's ladder (Q257) | **FIXED, PINNED** | `plan/fabric.ts` (`PlannedFabric`, `partitionAll`), registered in `BASE_FABRICS` and by the base; `runS8` hands a fabric that has `partitionAll` all of its own districts at once; `PARTS` is the source's; the rung 'commit'; `FabricFaults.prove`, `laid` | `test/infill/plan/fabric.test.ts` (new, 7), `commit.test.ts`, `groups.test.ts`, `write.test.ts`, `test/pipeline/base/table.test.ts` |
| **2** the corner rule (Q271) | **FIXED, PINNED** | `CutCells.frontageFactor`, multiplied once at the top of `filletOf`; `bench/test/bentcut/planner-old/` and `planner-scalars.test.ts` deleted | `planner/fillet.test.ts`, `plan/ground.test.ts` (a corner planned through `planDistrict`) |
| **3** the band's flag, the ground, nothing lost (Q270, Q291, Q286, Q284, Q311) | **FIXED, PINNED** | `laneFallsToAlley` read at the band's cut; `PlanHow.ground`: the circle of 0.58 of the floor beside the box, the ground of a face without a readable edge, `W_BLOCK_EDGE_UNREAD`; `record` answers 'same', 'moved' or 'lost', `W_BLOCK_SEED_LOST` told once; 'off-rings', 'across-tip' | `plan/ground.test.ts` (new, 11) |
| **4** the coverage row and the fixtures (Q257) | **FIXED, PINNED** | the row and the fixture 'cut/commit' (`commit` 1 and one turned frame); turned frame curved #3, mean normal round-joined #130, court curved #5, the yard 1.4 times as large | `testkit/test/ladders/{rungs-s8,table,coverage}.test.ts`; `docs/build/summaries/M0-x-05.json` written again |
| **5** a quarter's place in the order (Q279) | **FIXED, PINNED** | `placeInOrder`, `quarterOrder`; `FieldBands.order` on the prosperity record, written by `fieldsPass1`, in the schema's list and in the digests; `baseS8Input` hands on the place; the fusion harness labels by it | `fields/cuts.test.ts`, `pipeline/base/{table,quarters}.test.ts`, `testkit/test/ladders/chain.test.ts`, `model/test/{schema,digest}`, `bench/test/fusion/derive.test.ts` |
| **6** the harnesses (Q220's record) | **FIXED, PINNED** | `replayDistrict` runs `runS8` with the `laid` ear; `s8s9` compares piece by piece (`landPieces`) | `bench/test/bentcut/signature.test.ts`, `bench/test/fusion/pieces.test.ts` (new, 2) |
| **7** the old ladder's tests, the census | **DONE**, one bar missed on this tree (below) | the lists and tables below | — |
| **(G)** of the addendum: S16-c1, N-s12-2 | **PINNED** | `groupedFabric` hands on a sink that adds up; what it was told is the sum of the plans' warnings; the live list in the order of the writes, by one assertion | `bench/test/plan-first/writtenTowns.ts` |

Q241, Q290 and Q312: the keys of the cutting tree run in the map now (`derivation-unit.test.ts` walks the tree); stars 281 and 340 cost at most one lane a face;
Q312 is not read here (its small first wall is not on this tree). Q305 is counted below.

**The mutants** ({NMUT} of {NMUT} red, each alone, in the one mirror, restored and compared after each; the mirror is removed). Two pins were sharpened by the sweep: each result of
`partitionAll` holds the seams as the whole town left them (L1-2 was green), and L5-5 is seen by `table.test.ts`, which the first run had not in its list.

| id | the fault | red |
|---|---|---|
{MUTANTS}

**The tests of the old ladder** (LINE 7 (a)). A test of its faults or of its count of calls hands `runS8` the constant `ARENA`: layout `batchDoor` (one case each way), `live-subset`,
`needle`, `sharedVertex` (`portalsUnread`), `splitSeeds` (`noParentPart`), `seeds` (its definition of a seed beside the plan's), `plan/ladder` and `commit` (the arena's side);
testkit `abandon`, `relocate` (the two drawn faces; the property over 24 draws runs on the switched stage and holds the bar of 6 on draw 21); bench `fcut` (one case each way) and the watchers of `plan-first`.
The others run on the switched stage and hold what they held.

**Faces drawn again, by search** (each had lost its case to the depths of M0-s-02 S2; none of the sentences is looser).

| test | was | is |
|---|---|---|
| `fabric/holedStars` | stars 10, 23, 57, 76, 78, 81, 89, 124, 138, 175, 281 | 23, 33, 68, 76, 89, 124, 138, 144, 407, 708, 961 |
| `fabric/holedStars`, a face no foot of the slide cuts | star 281 under MFCG | a hand face: a field with a rough edge and an arm 3.5 m wide and 124 m long (no star of 1 to 6 000 has the case, at three sizes and depths; drawn from 1 200 such fields) |
| `fabric/holes`, the offset back lane | 120 × 48 m, seed 1 | 120 × 59 m, seed 12 |
| `fabric/partSeeds`, three seeds | a notched face 41 m deep, seed 263 | the same 55 m deep, seed 12; the old one is held to its alley |
| `fabric/splitSeeds` | a face 45 m deep, seeds 4 (an alley) and 2 (a back lane) | seed 4 as it was; for the back lane the face 55 m deep, seed 24 (of 150 seeds none lays one on the 45 m) |
| `fabric/sharedVertex` | seeds 7 and 13 | 6 and 10 |
| `plan/ladder`, Q290 | stars 281 and 340 at the table's depths (19 and 87 calls) | the same stars at the depths the row was found with, handed to both ladders (35 and 87) |
| testkit `squared` | concave #106, #748, #1274, #1361, #1920, #2015; the court curved #5 | #309, #1274, #1920, #2123, #4144, #4259; the court curved #47 |
| testkit `abandon` | holed #330, #464 | #185, #1305 |
| testkit `relocate` | holed #330 (cut by (b)), #464 (by (c)) | #194 (by a turned frame), #185 (by (c)); of the first 2 900 none is cut by (b) after an undone lane |
| testkit `rungs-s8`, `ABOVE_BOUND_FACE` | curved #4, round-joined #35 and #25, concave #106 (2.08 × e_hi²) | curved #3, round-joined #130, curved #5, concave #1920 (3.92 × e_hi²) |
| bench `fcut`, a deeper ladder dearer than the first | holed #28 of seed 5 | holed #1 of seed 5 |
| bench `signature`, a lane of rung (c) | concave #106 | concave #1920 |

**Written again** (LINE 7 (b); before → after). The leaf of a `FieldBands` record bd44817d… → c42ddebce9deef6d44f8c9ed8393020e, the schema's list with `order` last; `API.md` Appendix B, 673 → 697 names (437 values, 260 types); the chains of `squared.test.ts`; EP-01/S8/zero-length at 2521534151: the rungs `S8: a:none:nextRung, a:refused:width, deep:refused:portal-gap, deep:refused:width` → `S8: deep:refused:width`;
`docs/build/summaries/M0-x-05.json`: built rows 28 → 29, the plain town's `pre` 29 → 16, `antenna` 24 → 28, `a@attempt>=1` 97 → 86, `W_CUT_SLID` 95 → 0, `d` 4 → 10, `commit` 0;
`plain.test.ts`: the plain town reaches neither the slide nor the commit rung; `coverage.test.ts` 28 → 29; `hausdorff.test.ts`: `driftMaxCm` is reported, `driftBeyond` 0 and the widest sliver are the clause.
A block whose spine is refused keeps rear plots, no court (`holes.test.ts`).

**The census** (LINE 7 (c); CITY, this tree, the harness of the entry's folder with four counts added; two towns at a time beside a test run, so the seconds of the table are informative).
**THE TIME BAR** (8 s) by itself, cold, a fresh process each and nothing else running, three times: fusion 3 4.62, 4.58, 4.39 s; flat (integrated) 4 5.33, 5.43, 5.34 s.
A quarter in `relief-60c` and `relief-3000c` has the coarse river.

{TABLE}

| together | towns | blocks | block land, ha | blocks a hectare | over 7 000 m² | of the land | courts | lanes, km |
|---|---|---|---|---|---|---|---|---|
| flat | 6 | 5 588 | 1 336.3 | 4.18 | 73 (1.31 %) | 4.55 % | 40, 14.1 ha | 445 |
| river | 6 | 5 597 | 1 332.3 | 4.20 | 77 (1.38 %) | 5.11 % | 44, 18.4 ha | 441 |
| relief-60 | 8 | 7 787 | 1 772.5 | 4.39 | 91 (1.17 %) | 4.37 % | 65, 25.8 ha | 600 |
| relief-60, coarse river | 4 | 3 848 | 885.4 | 4.35 | 47 (1.22 %) | 4.78 % | 27, 10.2 ha | 295 |
| relief-3000 | 6 | 5 520 | 1 353.6 | 4.08 | 96 (1.74 %) | 9.22 % (6.08 % without the uncut) | 46, 19.2 ha | 470 |
| **the thirty** | 30 | 28 340 | 6 680.1 | 4.24 | 384 (1.35 %) | **5.59 %** (4.95 % without the uncut) | 222, 87.7 ha | 2 251 |

Over all 33: no district refused; no use of the commit rung and no district cut by the arena's ladder; no seed lost and no edge unread (`W_BLOCK_SEED_LOST`, `W_BLOCK_EDGE_UNREAD` never told); 1 'off-rings' (relief-3000 26), no 'across-tip'; 477 plans refused
`E_NOT_TWO_CROSSINGS` under every name; at most 4 lanes tried on one face (2 on 22 towns, 3 on 9, 4 on 2) and one written; 4 to 7 batches a town; no bug entry. The 160 blocks without an edge are faces that lie wholly under their streets ('empty'). No block of this tree
is a row along a wall outside it (J889): the houses outside the walls are not on it.
Blocks over 20 000 m² are the twelve uncut faces and three more: a court of 3.33 ha (relief-3000 coarse 100, (−217.9, −627.3) m), a court of 2.12 ha (river 3, (−48.3, −717.9) m) and a block of 2.01 ha with a back lane (relief-60 coarse 100, (−359.1, −463.0) m).

**Uncut land (Q305).** Nine faces of relief-3000 (7: four, 16: three, 26 and 98: one each; 45.3 ha) and three of relief-3000 with the coarse river (49: two, 100: one; 15.8 ha) end `unresolved`.
The arena's ladder was run on the same input of all eight towns of the family. Eight of the twelve faces it leaves too, to within 7 m² (7: three, of 3.41, 4.76 and 7.25 ha; 16: 2.20 ha; 26: 6.28 ha; 98: 5.42 ha; 49: 8.17 ha; 100: 3.30 ha).
Of the other four it cuts more: 1.91 ha are left of 6.22 (7), 3.48 of 6.50 and nothing of 3.26 (16), 2.45 of 4.37 (49). On coarse 100 it is the other way round: it leaves one more face, of 26.84 ha, that the plan cuts. Together 75.5 ha on twelve faces
against the plan's 61.1 on twelve; 1 and 3 have none by either. So most of it is the outline and not the cutter: each face is a strip whose outline runs 600 to 2 570 m along the wall's setback line and 300 to 1 160 m along the wall, and 100 to 800 feet
of rung (c) are refused `crossing`, `landing`, `width` or, on one face of 7, `E_NOT_TWO_CROSSINGS`. The walls and roads of this tree are not
those of the one change (M0-a-05 S21, M0-a-07 S5 and the new walls are not in it), where the entry's trial counted two such faces in 33 cities. **THE BAR of 5 % is missed on this tree for that reason alone: 5.59 % of the block
land of the thirty towns lies in blocks over 7 000 m², 4.95 % without the uncut faces, 4.67 % without relief-3000.** It is to be read again on the merged tree.

**S8 and S9** (`beyond` and `driftBeyond`). Of 37 252 pieces 36 538 are equal and 13 beyond the bound, 3 have an edge beyond S8's own working edge; no union of S9 is refused. THE BAR is the block named with both readings, and in every case the edge S8 recorded is the exact region of the same face
on the finished map, so what differs is the served edge or S9's block (M0-a-09 S23's side, as on the working form):

| town | block; seed, cm | recorded against the exact region | S9's block against it |
|---|---|---|---|
| flat 6 | `block:chkrgnwqmmt5q`; −24358, 85145 | equal to the region with its necks closed; without that a tip of 9 m² behind a neck, 979 cm long | S9 and the served edge keep the tip (drift alone) |
| relief-60 2 | `block:3kaedn70e53c4`; 42775, 79278 | equal | a tip cut 417 cm short, 4 m² |
| relief-60 7 | `block:aq7zm7wp0akg6`; 20298, 88325 | equal (0.4 m² of a face of 17 m²) | the served edge is empty, S9 keeps the whole face |
| relief-3000 3 | `block:at7cet4216jfg`; 63853, 18334 | equal | a tip cut 12.1 m short, 103 m² |
| relief-3000 3 | `block:3qp54p9x8gwtd`; 56625, −35134 | within 1 cm | S9's block is 546 m² smaller of 4 989 |
| relief-3000 7 | `block:aawjwdhc5ry3c`; −58043, 23472 | equal | a tip 103 cm longer |
| relief-3000 7 | `block:11hr3dawna7c5`; 17195, −62360 | equal (1.3 m²) | equal by this reading; the harness says 107 cm |
| relief-3000 16 | `block:ep458kwyzksx5`; −65336, −7388 | equal | S9's outline touches itself: 112 corners for 48, 52 m² apart |
| relief-3000 26 | `block:aym6t75cymd7h`; −53302, −5016 | equal | 5 cm short of it, spurs of 8 m beyond, 6 m² |
| relief-3000 26 | `block:93qwn9ck373ks`; 62630, −10205 | equal (3.9 m²) | 9 cm |
| relief-3000 coarse 49 | `block:d0a23das4bw2h`; 43007, −81236 | equal (0.3 m² of 23 m²) | the served edge is empty, S9 keeps the whole face |
| relief-3000 coarse 49 | `block:18cqj9tddym5p`; −32058, 49292 | equal | S9 holds 3.68 of the 4.37 ha of an uncut face |
| relief-3000 coarse 100 | `block:4kf434xjfbwrf`; −62092, −19899 | equal | a tip of 175 cm, 4 m² |
| relief-3000 coarse 100 | `block:dq5e600thx98t`; 4910, −55246 | equal | a tip of 209 cm of the court of 3.33 ha |

**Against the arena's ladder** on the same cells (J827; 40 paired towns at the test size, flat, river, relief-60 and fusion 1 to 10, the same input to the root of S6; the range from drawing the towns again).
The figures are those of the entry's working form to the last block, so what this round wrote over it moved no street.

| row | arena's ladder | switched | change | range |
|---|---|---|---|---|
| blocks; lanes that are no alleys | 4 884; 4 414 | 4 913; 4 416 | +0.6 %; 0.0 % | −1.3 to +2.6; −2.1 to +2.2 |
| lane length, km | 317.2 | 332.9 | +4.9 % | +3.1 to +6.8 |
| sharp bends, all streets | 2 024 | 2 023 | 0.0 % | −4.9 to +5.1 |
| curved lanes; lanes with one sharp bend | 1 022; 1 772 | 1 041; 1 753 | +1.9 %; −1.1 % | −4.3 to +8.5; −7.1 to +5.6 |
| turning points on the blocks' outlines | 67 219 | 81 747 | +21.6 % | +19.9 to +23.5 |
| blocks under 600 m²; under 400 m² | 183; 114 | 181; 110 | −1.1 %; −3.5 % | −14 to +14; −14 to +7 |
| back lanes and alleys together | 243 | 694 | × 2.9 | the ruled alley (Q270) |
| courts and rear plots together; back lanes alone | 4 254; 122 | 3 851; 94 | −9.5 %; −23 % | those that have an alley instead |
| four-armed junctions | 112 | 187 | +67 % | alleys that meet |
| land in uncut courts, ha | 36.7 | 31.1 | −15 % | −38 to +21 |
| refused; commit rung; uncut; beyond S9's bound | 0 | 0 | | |
| S8, s (beside other runs) | 249 | 40 | −84 % | |

No kind of detail is down by more than 2 % by the method: the two rows that are (courts with rear plots, back lanes alone) are the ruled alley's, and the blocks under 400 m² are four fewer of 114, inside their range.

**The comparison harnesses** (`bentcut-ng` phases a and b at seeds 1 to 5, `fusion-ng` phases a and b, never `--apply`), with the bars of this tree, that is without `bars.diff` (addendum (D)).
Every run: 0 faces refused, 0 of about 3 000 to 3 750 planner cuts missed by the replay, T34-1 to T41-1 0 failed, the corner (at least 0.967) and the arrival (at least 0.997) inside their bars.

| run | clause | band | read | verdict |
|---|---|---|---|---|
| bentcut a, seeds 1 to 5 | spread of the start, ring | 0.074 to 0.114 | 0.068, 0.075, 0.073, 0.082, 0.078; mean 0.075 | seeds 1 and 3 miss |
| bentcut b, seeds 1 to 5 | the same | 0.074 to 0.114 | 0.070, 0.113, 0.103, 0.105, 0.103; mean 0.099 | seed 1 misses |
| bentcut a, b | spread, plain | 0.064 to 0.104 | 0.082 to 0.087 | pass |
| bentcut b | rounded corners | 0.488 to 0.588 as coded; 0.414 to 0.514 by `bars.diff` (J857) | 0.473, 0.478, 0.477, 0.465, 0.488 | four miss as coded, all pass by `bars.diff` |
| bentcut b | one-bend share, the search for `flattenM` | 0.702 ± 0.027 | 0.696 to 0.708, best at 1.7, 1.8, 1.6, 1.5, 1.6 m | pass |
| fusion b, 100 hoods | block area; four arms; angles, median and p5 | | 0.135; 0.046; 90.8, 86.8 | pass, 0 refused |
| fusion a, 10 cities | blocks a hectare; court share; four arms; angles, median and p5 | 1.83 to 3.48; 0.266 to 0.596; 0.023 to 0.085 | 2.99; 0.547; 0.040; 91.4, 83.9 | pass |
| fusion a | T share; dead ends a km | 0.379 to 0.531; 1.00 to 1.95 | 0.976; 3.71 | miss; reported only by `bars.diff` (Q272) |

The spread on ring faces is NOT covered by `bars.diff`. The entry's folder read the same three misses on the working form (comparison.md: 0.068 and 0.073 in a, 0.070 in b, "chance"). It is not of this round's making: the round's base, on the old ladder, reads 0.072, 0.081, 0.075, 0.068, 0.068 in a (three of five miss) and 0.070, 0.113, 0.111, 0.105, 0.103 in b (seed 1 misses);
a run of a holds about 180 cuts of ring faces, one of b 26. For the session: the clause wants a ruling (the mean of the seeds, or a band for its number of cuts). The rounded corners in b came down from 0.691, 0.690, 0.685, 0.677, 0.662 on the base (LINE 2).

**Refusals (J264, N-58).** Before (the round's base, 40 towns at the test size: flat, river, relief-60 and fusion 1 to 10): 0 districts refused, 0 faces unresolved, 0 unions refused by S9, one block with a drift beyond the bound (river 7).
After, the same 40 towns: 0, 0, 0 and no such block; the 33 cities: 0 districts refused, 0 uses of the commit rung, 0 unions refused, the twelve uncut faces above. The base was not run at CITY (60 to 414 s a town). A refused plan of a lane is a step of F-CUT's ladder and no refusal of input; no lawful district, face or town is refused anywhere, so no class is left to a verdict.

**The tests of other items** (addendum (B)). 380 files that the changed sources reach outside the round's folders, once at `PLAT_FUZZ_RUNS=10`, seed 20261225: 5 503 passed, 20 red, each accounted for and none left to repair here:

| red | tests | class |
|---|---|---|
| bench `bentcut-ng/{cells, entry, ngruns, phase-a}` | 2, 1, 1, 2 | B of reds.md (table versions, the hand-over date); left alone by addendum (D) |
| bench `fusion-ng/{phase-a, phase-b, tables}` | 1, 1, 4 | B (the versions, the court share 0.457); left alone by addendum (D) |
| bench `fusion-ng/planted`, 'the real hood run records S8's refusal' | 1 | A (it plants the refusal by a fault of the old ladder); left alone by addendum (D) |
| bench `site/summary`, the canary | 1 | declared (J772 (7)); red on the base too |
| layout `growth/s5cd/trim`, 'the site fixture at 2 000 ha …' and '… at CITY …' | 2 | declared (Q296); both red on the base too |
| kernel `faces/net` (2), `faces/netLand`, `tx/oracle` | 4 | not in reds.md: each counts the cases it met, and ten runs meet too few. The same four with the same numbers are red on the round's base; at 1000 runs all 56 tests of the three files are green |

`layout/test/infill/plan/judge`, one test, is red at 10 runs on the base too (reds.md) and green at full strength.

**Gates** (linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0). {GATES}

**For the session.**

* **N-s13-1 — roots and goldens, for the last tree** (the entry: written once, by the managing seat). No test of the tree holds the root of a whole map as a literal: `packages/model/test/digest/roots-golden.json` is taken over
  hand-made records and did not move. What was measured on the old cutter and is not written again here: the summaries `docs/build/summaries/M0-b-04.json` (F-CUT, signature, residue), `M0-c-06.json` (the fusion towns), `M0-x-06.json` (the EP cells at S8),
  `M0-f-03b.json` (its S8 rows are read from M0-c-06's) and `M0-d-09.json` (the whole-map digests, whose Mac legs stand open). The canary of `M0-e-06.json` is one of the head's declared reds and was not taken again.
* **N-s13-2 — the loans.** Files of other items' owns are changed by the entry's loan and stand in no record of this lane: kernel `src/{faces,arr}/index.ts`, `API.md`; layout `src/infill/planner.ts`, `src/pipeline/base.ts`, `src/fields/{cuts,pass1}.ts` and their
  tests; model `src/records/districts.ts`, `src/schema/order.ts`, `test/{schema,digest}`; testkit `src/ladders/{table,fixtures,readers,declared}.ts`, `test/ladders/`, `test/edge/repins.test.ts`; bench `src/{fusion,bentcut}/`, `test/{fusion,bentcut}/` with the two deletions;
  `docs/build/summaries/M0-x-05.json`. The owners' records (M0-a-01, M0-a-07, M0-a-09, M0-b-02, M0-x-04, M0-e-05, M0-m-01, M0-x-05, M0-x-06, M0-b-04, M0-c-06) want a landing for them.
* **N-s13-3 — two stale sentences in kernel files outside the loan:** `src/arr/necks.ts` and `src/arr/exactPlain.ts` still say that the index and the barrel do not export them and that nothing but tests reads them.
* **N-s13-4 — tiny pieces far from a road.** Three blocks of the 33 cities stand over 15 m from every street: 2 m² (river 2), 13 m² (river 5) and 180 m² (relief-60 3), each a face no lane reached because it stopped whole. They were not made by a cut.
