# The last round on the joining of shapes: M0-a-09 S23 and S28, M0-a-08 S9 (child HU, 2026-12-26)

Read on: claude/youthful-rubin-nvkvm0 @ 1a86884f (packages/kernel WITHOUT M0-a-05 S22; its sources are unchanged at a97cd8a5) and wip/whole-ahead @ 5c2905ac (the block cutter's switch, M0-a-08 S7 and S8). Not built, not landed. Entries: `spec-M0-a-09-S23.json` (7 lines), `spec-M0-a-09-S28.json` (5), `spec-M0-a-08-S9.json` (1). A fresh reader made 19 findings (`review.md`); all are folded in, the one difference is in section 6.

## 1. The decision: what of S22 is used once the switch stands
| part of S22 | read by | verdict |
|---|---|---|
| the first rung (`exactRead`, `ladderCore`) | nothing yet | KEPT and served in S28: it is the cure of Q335, Q336, Q282, Q90 and Q251 |
| the one-face lay, its view, the read ladder, the lay hook | their own tests | DELETED in S23; Q223 closes with the view |
| the shadow and the observer (S20's) | their own tests | DELETED in S23 |
| the construction (the dry run) | second rung | KEPT: 4 bandUnion commits of 67 600 random ones still need it; 0 of 138 districts in five towns |
S9 is `corridorUnion`; the cutter reads `exactRegionOfRecord` and `closeNecks`. After the switch no stage of M0 calls `kerb`, `corridorUnion` or `bandUnion` but the old ladder behind the commit rung.

**S9 against S8's recorded edge, five finished towns, 6 806 pieces, first rung:** no district refused, no second rung, no block called road, nothing wider than 73.5 cm. Widest sliver, pieces:
| town | within 5 cm | to 26 | to 73.5 | commits |
|---|---|---|---|---|
| relief-60 7, today | 660 | 641 | 22 | 30.8 s |
| relief-60 7, first rung | 1 131 | 191 | 1 | 13.8 s |
| relief-3000 coarse 100, today | 641 | 774 | 31 | 26.6 s |
| relief-3000 coarse 100, first rung | 1 238 | 205 | 3 | 20.8 s |
(times taken beside other runs; not a bar)

## 2. Each row: does it stand, what is wrong, the cure
| row | on the base | cause | where |
|---|---|---|---|
| Q329 | yes (seed 3 no 4319) | the contact has nowhere to stand: the road strip is 10 cm wide there. A second fault under the same sentence: a dead-end way's own end is called a dangling tip | S23 L1 |
| Q336, Q335 | NOT on their towns any more, with today's method (streets have moved). The refusal's class is Q90's and stands | the construction | S28 L1 |
| Q282 | yes, two faces | the construction; third case: the test counts faces across a neck under 1 cm | S23 L4, S28 L1, L2 |
| Q90 | yes, all three | the construction | S23 L4, S28 L1 |
| Q295 | yes (seed 40507) | THE TEST: its truth loses a street. The derived edge is right | S23 L5 |
| Q353 | yes | the rounding cuts a sliver off an earlier ring | S9 L1 |
| the thin bar's face | yes | the COMMIT loses 26.5 m2: insertChain's placement falls back 11.6 m along an edge, silently | S28 L4, a fixture; seam to M0-a-05 |
| Q357 | nothing reads the side | - | S28 L4, a fixture |
| A2-13 | yes | - | S28 L3 with a seam in tx/ |
| Q251 | yes, 12.0 s | the construction; exact read 0.04 s | S28 L1 |
| Q178 (d), L10 (ii), Q191's second form | open | - | S23 L6, L7 |
| Q204 | (a), (b), (d) go with the deletion; (e) by a choices row; (c) if its reader goes | - | S23 L3 |
| Q224 | open | `BandResult.rung` | S28 L1, seam |
| notes 266, 268, 273 (270 in part) / 267, 269 | - | fall with the lay / pinned | S23 L3 / L4 |
| S9-c1 | the means it waited for is deleted | carried by the old ladder, never used in 38 towns | closed, or left with M0-b-03 |
| S9-c3 | asks for a count in S8's fabric | a file of M0-b-03 for itself alone | named and left |

**New, found here.** (1) In S22's unserved rung a block thinner than 26 cm all round made a face that is all road ONE BUILT BLOCK (up to 87 m2): class 1 on the day it is served. bandUnion does the same today (78 labels in 2 200 networks; no caller). S23 L2. (2) main 13 no 8297: refused on both rungs and today by insertChain, class 2, M0-a-05. (3) Two strips 28 cm wide are called band (49 % kerb), class 2, carried.

## 3. What can be built now
S23 whole: no map moves, nothing of the switch needed. S28 and S9: on the tree of the one change. `tileRings` was rewritten there.
S23's no-shift was measured: over 2 200 networks at seed 3 (and 6 000 more by the reader) every result of the construction equal but bandUnion's declared labels.
Reds with the prototype, bands folder at seed 20261226 x 1 000: S23: Q152's six and four that its own lines rewrite (one of these was the slide before the fold, corrected since). S28: 76 tests of 467 (`out/near-b.txt`), the round's real work.

## 4. Questions
1. Section 13.2 says S8's block and S9's are EQUAL. That held because both were one dry run. Recommended: equal by sliver, within 73.5 cm, against S8's RECORD; N-52 (5)'s floor of 0.95 goes.
2. Delete S20's shadow and observer too? Recommended: yes; nobody will read the construction as served again.
3. S28 as the tag of the second leg (26 is kept for S23's further rounds)? Recommended.
4. NOT THIS ROUND'S: S8 counts and does not record a further part of a face under the square of the band's lower block depth (Q220). In the five towns that is 42 parts, 2.3 ha, single pieces up to 3 012 m2 and 25 m wide. By rule, but is it wanted? S11 on would see no land there. For M0-b-03 (child HT). `tools/unrec.mts.txt`.

## 5. Not measured
S28 whole on any tree with M0-a-05 S22; the prototype diffs with S22 in; Q191's six networks one by one; S23 L7; the first-rung stop (L3 was read, not built); near tests at full strength. relief-60 3 and 7, relief-3000 16 and coarse 49, 100 are the only whole towns run.

## 6. Prototypes and tools
`prototype-a.diff` (S23 L1, L2, L5, and an EXACT=1 switch that is a probe's only). `prototype-q353.diff`: ITS WIDTH TEST IS WRONG (review 1); do not copy it. `cases.json`: every named input. `tools/`: the probes, `.txt` appended; `out/`: their output.
Difference from the review: its ask that S1 keep `kerb` against S9 as a bar is met for holes and by naming the six blocks, not as a bar: they are necks S8 closes on purpose.

The four later points of the design's text (J913): `sheet-2.md`. They were not read by the refuter.
