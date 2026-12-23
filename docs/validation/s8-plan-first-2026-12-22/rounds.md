# The rounds, cut so that they can be built now

**The owner's rule (2026-12-22):** "This level of difference is fine as long as it remains close to this small unless you have guarantee you can match the difference without adding more time to draw speed".
**The owner's yes (21:28Z, J848):** the back streets may be laid out anew **one time**. So every round below but the last moves nothing: new files, no caller, today's path as the oracle. The last one switches, inside the one change.

`rounds/*.json` are in the form `tools/session/compose_entry.py` reads; `rounds/build.py <path to compose_entry.py>` writes them and composes each once.

| round | what | new files | must be landed first | tonight? |
|---|---|---|---|---|
| **M0-a-07 S2** | the kernel's family, 1: the loader and the proof of its input | `kernel/src/faces/loadSubdivision.ts` | nothing | **yes** |
| **M0-a-07 S3** | the kernel's family, 2: read whole faces into a plain net; cut, land and undo on it; hand over a record | `kernel/src/faces/{net,netLand}.ts` | S2 before its line 3 | **yes, beside S2; lands after it** |
| **M0-a-09 S24** | the exact region of a plain record, without an arena; the closing of necks | `kernel/src/arr/{exactPlain,necks}.ts` | nothing | **yes** |
| **M0-b-03 S10** | the layout's side of the net: widths, whole streets, seams, portals | `layout/src/infill/plan/{parts,town}.ts`, `bench/test/plan-first/` | M0-a-07 S3 | after S3 |
| **M0-b-02 S4** | the planner's inner loops, bit for bit | none: it edits the served `planner.ts`, `sides.ts`; no root moves | M0-b-02 S3 (landed, 8ae54c8b) | **yes** |
| **M0-d-04 S5** | the level digest's upkeep; Q245 | none; no root moves | M0-d-04 S4 (landed, faf2ac76) | **yes** |
| **M0-b-03 S11** | the ladder; groups; the second reading (Q117, the thirteen drift blocks); the judges on scalars; draws and ids by the tree (Q241); a block's second piece of land (Q220); a refused back lane leaves rear plots (Q119) | `plan/{ladder,groups,settle,judge,refused}.ts` | S10, M0-a-09 S24, **M0-b-03 S9** | no |
| **M0-b-03 S12** | the write with the stage's records; the commit rung | `plan/{write,commit}.ts` | S11, M0-a-07 S2 | no |
| **M0-b-03 S13** | THE SWITCH, small; the corner rule's cell (child FN); the town's own prosperity cuts (Q279); the exports; the coverage row (Q257) | none | all of these, with M0-a-09 S23, S5's switch and the new depths (Q250) | with the one change |

- **Why the kernel owns the net, the landing, the proof and the loader:** their oracles are its own, and the first cut of the rounds had the proof written twice, once in each package. The landing calls the insertion's four pure functions; the doors round them take a transaction and an arena, so the walk over the net is a second text. What would catch a drift is M0-a-07 S3 line 2's pin, `splitFace` and `connectHole` against the net on 10^4 cuts.
- **No early export is needed (J263).** The layout's dark code gets the kernel functions as one argument, `PlanParts`; the tests fill it by path import, which the type check resolves and the linter counts as the kernel (precedent: bench/test/scaffold/smoke.test.ts:8).
- **Names to rule on once, at the switch:** in faces/index.ts `readNet`, `cutNet`, `undoCut`, `recordOf`, `proveSubdivision`, `loadSubdivision` (this one also a write door in facade/kernel.ts, facade/types.ts and tx/types.ts); in arr/index.ts `exactRegionOfRecord`, `closeNecks`; their types. Signatures in the entries. `placementCandidates` and the three others of the last list are no longer needed.
- **Loans asked of the session:** (0) One new test file with its support in `plat/bench/test/bentcut/` for M0-b-02 S4. (1) `plat/bench/test/plan-first/` with its line in bench/manifest.json, both brought by S10. (2) arr/exactPlain.ts and arr/necks.ts added to M0-a-09's owns. (3) One test-side switch in `bentCutFabric.ts` for S11, after M0-b-03 S9. (4) M0-x-05's ladder files for S13.
- **Record lanes:** S2 and S3 both add a line to the module list of test/faces/source.test.ts; S3 merges it. S10 opens no file that M0-b-03 S9 (child ES) touches.
- **Plot depths (Q250):** every round reads them from the table. By reading, the prototype holds no depth of its own (it takes `bands` from S8's input and the floors through `blockDepthRange`), so it should run with other cells unedited; I have not run it so. No pin rests on where a wall or a depth stands today. To be looked for again when they move: the towns named in S11 line 3. To be written again: the goldens and roots of S13, and the numbers in this item's older tests.
- **The engines** of S6's and S5's regions (M0-a-08 S6, child ER; child FA) are not drafted here. M0-a-09 S24 builds on ER's arrangement if it has landed.
- **Workers wait for M1's pool.** What to carry over: planning a group side by side saves about 0.5 s of a warm city on two real cores and nothing cold; send the three work limits as numbers, not the table; a silent or failed worker must be an error; `proto/pool.ts`.

## The steadier cutting (Q241)

**Where layouts part.** Eight small towns, the first choice that differs in each changed district:

| | today against the plan with exact strips (55 of 77 districts) | exact strips against today's, same plan (32 of 77) |
|---|---|---|
| a candidate refused in one and not in the other | 19 | 8 |
| the start side, mostly between two sides within 2° of each other | 10 | 8 |
| the far side | 7 | 7 |
| the box's axis, the next box 0.04 – 3.6 % larger | 6 | 1 |
| the plan fails in one of them | 5 | 1 |
| the stop test, 0.01 – 0.8 m from its threshold | 4 | 2 |
| other | 4 | 5 |

One CITY (integrated 4), the same count:

| | today against the plan with exact strips (28 of 30 districts) | exact strips against today's, same plan (20 of 30) |
|---|---|---|
| the start side, nearly always two sides within 1° of each other | 10 | 7 |
| the far side | 6 | 3 |
| a candidate refused in one and not in the other | 5 | 4 |
| the plan fails in one of them | 2 | 4 |
| the stop test, 0.1 – 1.1 m from its threshold | 2 | 1 |
| other | 3 | 1 |

At the first difference the two road edges lie 1 to 180 cm apart in most districts, up to 15 m in a few.

So the first flip has many causes, most of them close calls. **What turns one flip into a new district is something else:** each new face draws its numbers by a running count that lanes, junctions and faces share. One more
junction anywhere, and every later block in the cell gets other numbers.

**The cure:** key the draws by the face's place in the cutting tree. Exact strips against today's, blocks whose best partner shares under nine tenths:

| | changed blocks |
|---|---|
| **12 CITY towns**: the running count (today) | 30.7 % [27.6, 34.1] |
| **12 CITY towns: the tree** | **9.9 %** [8.7, 10.9], a third: 0.32 [0.28, 0.36], and lower in each of the 12 |
| 40 small towns: |  |
| the running count (today) | 32.4 % [28.6, 37.2] |
| **the tree** | **15.0 %** [11.8, 18.5], a ratio of 0.46 [0.37, 0.56] |
| the tree, halves ordered by place | 14.4 % [11.4, 17.5] |
| + a tie-break for the start side | 14.2 % [10.2, 18.2] |
| + a tie-break for the axis | 13.2 % [10.1, 16.8] |

On the CITY towns the tree alone passes the bar clearly; on the small towns by its best estimate, with an interval that reaches past the half. The three additions cannot be told from chance and are not proposed. Nearly as many districts still
change somewhere (172 of 394 against 190); what falls is how far the change spreads. 

**The ids have the same fault, and must move at the same time.** Lanes, junctions and blocks take their ids from the same running count, portals from one of the district. On the same 12 CITY towns, of the blocks that did *not* change:

| | blocks that lose their id |
|---|---|
| draws and ids on the count (today) | 3.9 % |
| draws on the tree, ids left on the count | 27.8 % |
| **draws and ids on the tree** | **1.4 %** |

(Today's figure is low because most districts either change wholly or not at all.) A face's own key is a hash with its parent's key as the unit, so the ids need no wider index: the lane, its junctions and its portals take the face's key and their place in the cut. Every id of 14 269 blocks is unique. Tried for blocks only; lanes, junctions and portals are S11 line 5's to show. §6.3 needs one sentence.

**The bars.** *Time:* five runs of each in turn, cold: fusion 3 2.88 s with the count and 2.79 s with the tree; integrated 4 3.41 and 3.47 s. Inside the spread of the runs. The load was 1.3 – 2.8, a refuter's session working beside them.
*Detail,* 240 CITY towns against today's (`tables/steady-240-city.txt`): blocks +0.7 %, lanes +0.6 %, junctions +0.5 %, four-arm junctions +0.3 % [−1.5, 2.1]; the row that falls most is the size of the largest blocks, −1.1 %. No lane is refused. Today's towns carry no count of alleys. Against the same plan with the running
count: sharp bends +0.4 % [−1.2, 2.0], alleys −1.3 % [−3.3, 0.7], back lanes +0.3 %. 

**Junctions of five or more arms, 121 to 164: chance.** The same 240 CITY towns with three sets of dice for each key:

| | dice 1 | dice 2 | dice 3 | mean |
|---|---|---|---|---|
| five or more arms, the running count | 123 | 136 | 147 | 135 |
| five or more arms, the tree | 164 | 141 | 131 | 145 |

Tree against count over all three, resampled by seed: +7 % [−5, 21]. (Dice 1 of the count is today's; 123 instead of 121 comes from a later build of the prototype.) What they are: nearly always two or three separate T-junctions within 2 m of one another, which the street graph reads as one; only 2 of the 842 are lanes that end on one point. Six in seven lie inside one district or
at a street's end. The other rows over the three sets: four arms 0.0 % [−1.1, 1.0], alleys −0.2 % [−1.2, 1.0], back lanes +0.3 % [−0.9, 1.6], sharp bends +0.1 % [−0.8, 1.1], blocks +0.1 %. So the tree key moves no row of detail.

## The hill town (Q278)

relief-3000 seed 1 at CITY. Today's two places come out here as FN measured them (1 650.8 and 139.3 cm). With the plan on exact edges:

| | today | the plan |
|---|---|---|
| block of 1 364 m², a tip S9 closes | 139 cm | gone; the back streets there are laid anew, so the same block no longer exists |
| block of 39 036 m², left uncut | 1 651 cm | **still there, the same** |

**The second one is not a reading fault, and one reading for both stages does not cure it.** Its cause lies before S8: the wall's setback line runs 513 m into this block and ends in the open, so the wall strip never closes. No lane may cross the line: every candidate looked at (the last 40) is refused, 31 for `crossing` and 9 for `landing`. The block stays uncut, 459 m long. S9 then follows the loose line (57 of the 101 corners of its block lie on it) and leaves out the 6 830 m² between line and wall, which S8 counts as the block's.

**It is every hill town, and no other** (`tables/hill-towns-loose-setback.txt`; loose setback line, and the blocks left `unresolved`):

| town at CITY | loose line | uncut blocks |
|---|---|---|
| relief-3000 seeds 1 – 8 | 0.7 – 3.8 km a town, all eight | 1 – 5 a town, 1.2 – 20 ha each |
| the same with the exact wall strips | 0.8 – 2.6 km (seeds 1 – 8) | 1 – 4 a town, up to 14 ha |
| relief-60 seeds 2 – 8, integrated 1 – 5, river 1 – 3 | 0 – 3 m | none |

So the exact strips do not cure it either. Many of the free ends stand 7.0 m from a street, others short of the wall by 0.3 to 15 m. Why the line stops there was not looked for: it belongs to whoever lays the strips.

## KEEP / MOOT, as sent on 2026-12-22

| | |
|---|---|
| M0-a-09 S22 | KEEP IN PART: the exact read, its refusals, the end rule, S9's engine on exact regions. The lay of ONE face for S8's read is moot. My answer on the drift places: the plan does not need that lay either |
| M0-a-09 S23 | KEEP IN PART: S9's commit ladder and the S8 = S9 bars. Serving it to S8 is moot. It lands with M0-b-03 S13 |
| M0-a-03 S2 | KEEP, for S3, S4, S5 and S9; the loader makes one index query, for an outline edge with no face beyond it |
| M0-b-03 S9 | KEEP all five lines, landed FIRST |
| item 988, M0-a-10 S3, the cost halves of M0-b-03 S10 and M0-b-02 S4 as first planned | MOOT; two of the tags are used above for new content |
| item 989 | KEEP the re-declaration; the exit bar becomes the rounds' |
| item 985 | KEEP, landed |

## Rulings

**Ruled: Q119, Q270** (2026-12-23): a refused spine tries other lines (child FN's text, taken whole) and ends as `rear_plots`, never `court`. Built dark in S11 line 7, read from the switch on.

**Ruled on 2026-12-23, all as advised:** 1 yes, 2 in the kernel, 3 not taken, 4 judged on 240 CITY towns of the built form before the switch lands, sharp bends over all streets deciding, 5 kept until the census shows 0 uses. As asked:

1. **The groups** (amendment 1 (d)) instead of the strict lineage order. Recommended: yes. No row of detail moves by it (120 small towns: every row of the table within 1.5 %, most within 0.3 %), and it is what makes one batch a group and the workers possible.
2. **Necks closed in the kernel's exact read** or by each caller. Recommended: in the kernel, one function beside X(F), taken by S8's read and by S9's commit.
3. **The short road-edge formula** of the prototype (edge up to 2.3 cm off; 0.3 – 0.5 s a city cold, 0.7 – 0.9 s warm). Recommended: NOT taken. It moves the map for a gain that a-09 S24 should mostly give without moving it.
4. **The alley row.** The table does not settle whether alleys fall by more than 2 % (README section 3). Recommended: judge back lanes and alleys together, over 240 CITY towns of the built round.
5. **Today's form as the last resort** after eight refusals of one district. Recommended: keep it until the round's census over the registered families shows 0 uses, then decide.
6. **The detail bar.** Blocks, lanes, lengths, junctions and four-arm junctions pass on 240 CITY towns. Sharp bends (+3.6 % on 296 towns, within chance on 240 CITY towns' turn records) and alleys (−3 %, interval −5.9 to 0.4) are not settled. Recommended: let the round be built and judge both rows on 240 CITY towns of the built form before it lands.
