# The rounds, cut so that they can be built now

**The owner's rule (2026-12-22):** "This level of difference is fine as long as it remains close to this small unless you have guarantee you can match the difference without adding more time to draw speed".
**The owner's yes (21:28Z, J848):** the back streets may be laid out anew **one time**. So every round below but the last moves nothing: new files, no caller, today's path as the oracle. The last one switches, inside the one change.

`rounds/*.json` are in the form `tools/session/compose_entry.py` reads; `rounds/build.py <path to compose_entry.py>` writes them and composes each once.

| round | what | new files | must be landed first | tonight? |
|---|---|---|---|---|
| **M0-a-07 S2** | the loader and the proof of its input | `kernel/src/faces/loadSubdivision.ts` and its tests | nothing | **yes, FIRST** |
| **M0-a-09 S24** | the exact region of a plain record, without an arena; the closing of necks | `kernel/src/arr/{exactPlain,necks}.ts` and their tests | nothing (it opens no standing file) | **yes** |
| **M0-b-03 S10** | the district's copy, the landing held against `splitFace`, the proof | `layout/src/infill/plan/{parts,copy,land,proof}.ts` | nothing | **yes, with loan 1** |
| **M0-b-02 S4** | the planner's inner loops, bit for bit | none: it edits the served `planner.ts`, `sides.ts`; no root moves | M0-b-02 S3 | when S3 has landed |
| **M0-d-04 S5** | the level digest's upkeep; Q245 | none; no root moves | M0-d-04 S4 (child FD) | after S4 |
| **M0-b-03 S11** | the ladder on the copy; groups; the second reading (Q117, the thirteen drift blocks); the judges on scalars; the steadier draws (Q241); a block's second piece of land (Q220); Q119 waits for a ruling | `plan/{ladder,groups,settle,judge}.ts` | S10, M0-a-09 S24, **M0-b-03 S9** | no |
| **M0-b-03 S12** | the write with the stage's records; the commit rung | `plan/{write,commit}.ts` | S11 | no |
| **M0-b-03 S13** | THE SWITCH, small; the exports; the coverage row (Q257) | none | all of these, with M0-a-08 S6, M0-a-09 S23, S5's switch and the new depths (Q250) | with the one change |

- **No new export while dark (J263).** The dark layout code gets the kernel functions it lacks as one argument, `PlanParts`; the bench tests fill it by path import. I tried such an import: the type check resolves it; the linter did not run in my scratch tree, so that is open.
- **Exports to rule on once, at the switch:** `loadSubdivision(o: Overlay, record: SubdivisionRecord): KernelResult<SubdivisionLoaded>` (faces/index.ts, and as a write door in facade/kernel.ts, facade/types.ts and tx/types.ts); `exactRegionOfRecord(r: RegionRecord): KernelResult<Ring[]>` and `closeNecks(rings: readonly Ring[]): Ring[]` (arr/index.ts); `placementCandidates`, `inSweptWedge`, `segmentCloserThan`, `segmentsMeet`.
- **Loans asked of the session:** (1) `plat/bench/test/plan-first/`, a new folder for the pins on towns and stress faces, because a layout test may not import the bench; S10 to S13. It needs its line in bench/manifest.json. (2) One test-side switch in `bentCutFabric.ts` for S11, after M0-b-03 S9. (3) M0-x-05's ladder files for S13.
- **Record lanes:** S10 opens no file that M0-b-03 S9 (child ES) touches, so the two can be built side by side; their notes files need the session's order of landing.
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

**The bars.** *Time:* five runs of each in turn, cold: fusion 3 2.88 s with the count and 2.79 s with the tree; integrated 4 3.41 and 3.47 s. Inside the spread of the runs. The load was 1.3 – 2.8, a refuter's session working beside them.
*Detail,* 240 CITY towns against today's (`tables/steady-240-city.txt`): blocks +0.7 %, lanes +0.6 %, junctions +0.5 %, four-arm junctions +0.3 % [−1.5, 2.1]; the row that falls most is the size of the largest blocks, −1.1 %. No lane is refused. Today's towns carry no count of alleys. Against the same plan with the running
count: sharp bends +0.4 % [−1.2, 2.0], alleys −1.3 % [−3.3, 0.7], back lanes +0.3 %. Two things to watch at the switch: alleys had already −3 % on the smaller sample, and junctions of five or more arms go from 121 to 164 on 240 towns (against the same plan; one row of about seventy, so it may be chance).

## KEEP / MOOT, as sent on 2026-12-22

| | |
|---|---|
| M0-a-09 S22 | KEEP IN PART: the exact read, its refusals, the end rule, S9's engine on exact regions. The lay of ONE face for S8's read is moot. My answer on the drift places: the plan does not need that lay either |
| M0-a-09 S23 | KEEP IN PART: S9's commit ladder and the S8 = S9 bars. Serving it to S8 is moot. It lands with M0-b-03 S13 |
| M0-a-03 S2 | KEEP, for S3, S4, S5 and S9; the loader makes no index query |
| M0-b-03 S9 | KEEP all five lines, landed FIRST |
| item 988, M0-a-10 S3, the cost halves of M0-b-03 S10 and M0-b-02 S4 as first planned | MOOT; two of the tags are used above for new content |
| item 989 | KEEP the re-declaration; the exit bar becomes the rounds' |
| item 985 | KEEP, landed |

## Rulings

**Asked now: Q119, what a refused back lane or alley leaves.** Recommended: nothing changes in the one change. Most of the refusals (3 668 of 4 573) hang on the lower plot depth, which moves in the same change; count the courts again on the new depths, then decide (S11 line 7).

**Ruled on 2026-12-23, all as advised:** 1 yes, 2 in the kernel, 3 not taken, 4 judged on 240 CITY towns of the built form before the switch lands, sharp bends over all streets deciding, 5 kept until the census shows 0 uses. As asked:

1. **The groups** (amendment 1 (d)) instead of the strict lineage order. Recommended: yes. No row of detail moves by it (120 small towns: every row of the table within 1.5 %, most within 0.3 %), and it is what makes one batch a group and the workers possible.
2. **Necks closed in the kernel's exact read** or by each caller. Recommended: in the kernel, one function beside X(F), taken by S8's read and by S9's commit.
3. **The short road-edge formula** of the prototype (edge up to 2.3 cm off; 0.3 – 0.5 s a city cold, 0.7 – 0.9 s warm). Recommended: NOT taken. It moves the map for a gain that a-09 S24 should mostly give without moving it.
4. **The alley row.** The table does not settle whether alleys fall by more than 2 % (README section 3). Recommended: judge back lanes and alleys together, over 240 CITY towns of the built round.
5. **Today's form as the last resort** after eight refusals of one district. Recommended: keep it until the round's census over the registered families shows 0 uses, then decide.
6. **The detail bar.** Blocks, lanes, lengths, junctions and four-arm junctions pass on 240 CITY towns. Sharp bends (+3.6 % on 296 towns, within chance on 240 CITY towns' turn records) and alleys (−3 %, interval −5.9 to 0.4) are not settled. Recommended: let the round be built and judge both rows on 240 CITY towns of the built form before it lands.
