# The two reference harnesses, the new plot depths, and what they do to a town (child FN, queue row Q250)

**Nothing here is applied. Whether the blocks take the reference's size is the owner's decision; every ruling named below is the managing session's and open to the owner's veto.**

## The answer in ten lines
1. Both harnesses run on the real reference numbers, with today's tables and with the design's. No run refused a face, a hood or a town.
2. Today's blocks are too small: about 4.5 blocks a hectare in a whole city, where the band is 1.83 to 3.48. The step proposed here gives 2.9.
3. The step is two thirds of the way to the reference fit: plot depths of 14.5–28, 22–42, 30.5–56 and 36.5–84 m (poor, modest, prosperous, rich). The full fit overshoots in depth inside the walls (about 50 m against 45.5 m); on blocks a hectare it would stand nearer to the reference's 2.31 (2.4 to 2.6 against 2.9). Two thirds is a compromise between the measures.
4. Over thirty whole towns the set gives 28 % fewer blocks (36 609 to 26 474), 17 % less lane (2 575 to 2 140 km), and a middle block 40.6 m across in place of 35.1 m.
5. So a town does have less in it, by design. That is not the loss J827 forbids: J827 compares two methods at the same depths.
6. No new refusal in any of the thirty; the streets of step S5 are the same to the byte on all thirty; S8 took 17 % less time (taken on a shared machine, so a direction, not a judged time).
7. More block land stays in large uncut pieces: 1.56 % of the block land before, 2.00 % after. There are not more pieces (155 and 146); each is larger. In one hill town (relief-3000 2) a fifth of the land is uncut already today (20 to 23 %).
8. Four clauses of the harnesses still miss with the new set or are measured on the wrong thing: the spread of the cut's start on ring faces, the rounded corners, the T share, the dead ends. Each has its row below.
9. The new depths turn tests red. Nearly all are pins on the old depths. One is a real gap in the code that today's depths also have; two more need a look at the landing. See section E.
10. The entry that puts the numbers in is `spec-M0-s-02-S2.json`. All town figures were taken before "S8 planned first" and must be taken again on that commit.

## What "the new set" is
Section D measures four changes together, because they land together (J848): the depths and shares (`cells/cells-ship-2-3.json`, the one file to ship; `cells-ship-3-4.json` is superseded and kept as a record);
the held alley (`alleys.md`, form H with rule 4); the corner factor 1.75 (`fillet-bar.md`); a quarter read by its place in the town's order (`quarter-order.md`, J866).
The fusion towns have no quarters of that kind, so the fourth does not touch them. Sections B and C measure the tables alone.

## A. The cells
`cells/cells-M0-b-05a.json` (depths, floor) and `cells/cells-M0-c-07a.json` (shares) are the design's fit. `cells/cells-ship-2-3.json` is what ships. The floor of `dense_core` stays [30, 45]: with 37 for 30, step S5 takes out 6 and 7 streets in two whole cities.
The floor of `walled_rings` also stays; what the reference would ask of it is an open question below.

## B and C. The four runs (phase a and b of each harness, never `--apply`)
| clause | band | today | the design's full fit | three quarters |
|---|---|---|---|---|
| bentcut-ng a: spread of the start, plain | 0.064–0.104 | 0.085 pass | 0.085 pass | 0.084 pass |
| bentcut-ng a: spread of the start, ring | 0.074–0.114 | 0.0746 pass, barely | **0.0704 fail** | **0.0716 fail** |
| bentcut-ng b: spread, ring | 0.074–0.114 | pass | **0.066 fail** | **0.069 fail** |
| bentcut-ng b: rounded corners, as the harness reads it | 0.488–0.588 | **0.638 fail** | **0.687 fail** | **0.676 fail** |
| bentcut-ng b: smoothing of the cut, `cut.flattenM` (0.7 m shipped), the value the run needs to pass | one-bend share 0.702 ± 0.027 | 1.1 m (0.7 m also passes: 0.719) | **1.9 m (0.7 m fails: 0.767)** | **1.8 m (0.7 m fails: 0.765)** |
| bentcut-ng b: cut length, area template | up to 0.303 | pass | **0.336 fail** | 0.280 pass |
| bentcut-ng b: block area, all | up to 1.024 | 0.321 | 0.222 | 0.108 |
| fusion-ng b (100 hoods): all gates | – | pass | pass | not run |
| T34-1 to T41-1, corner, arrival, replay | – | pass | pass | pass |

The harness's four runs were not repeated at two thirds. What was: the ring spread by step (`measured/sigma.md`: 0.0763 today, 0.0741 at half, 0.0730 at three quarters, over five seeds), the hood sweep (`measured/sweep.md`) and the town sweep (`measured/townsweep-town-bands.md`).

**fusion-ng phase a, ten whole cities:**
| clause | band | today | the new set |
|---|---|---|---|
| blocks a hectare | 1.83–3.48 | **4.49 fail** | 2.87 pass |
| court share of deep blocks | 0.266–0.596 | **0.786 fail** | 0.531 pass |
| four-arm junctions | 0.023–0.085 | 0.034 pass | 0.043 pass |
| junction angles, median / p5 | – | 91.3 / 85.9 pass | 91.3 / 84.0 pass |
| T share | reference 0.454 | **0.977 fail** | **0.975 fail** |
| dead ends a km | reference 1.43 | **3.54 fail** | **3.80 fail** |
| refusals | 0 | 0 | 0 |

@@TWENTY@@

The court SHARE falls because of a naming rule: a deep block whose back lane was refused used to be written down as a court and is now written as rear plots (0.786 to 0.529 on today's towns by that rule alone, `measured/court.txt`). The NUMBER of courts falls for real as well, by 30 % under one rule, because there are fewer deep blocks.
The T share and the dead ends compare two different things: the reference reads a street graph drawn from building outlines, ours the true ways. They are reported at M0 and gate at M1 (`texts-street-rows.md`).

## D. What it does to a town (for the owner)
Thirty towns: integrated 1–10, fusion 1–10 (CITY), river 1–4, relief-3000 1–3, relief-60 1–3. Full table with 95 % ranges: `measured/towns-30.md`; cities `towns-cities.md`; hill and river towns `towns-land.md`; town by town with the quarters by band `measured/per-town.md`.

| | today | new | change | 95 % range |
|---|---|---|---|---|
| **blocks** | 36 609 | 26 474 | −27.7 % | −28.9 to −26.3 |
| blocks, second way (faces of the street network) | 40 506 | 32 590 | −19.5 % | −20.9 to −18.0 |
| **lane length, kerb to kerb** | 2 575 km | 2 140 km | −16.9 % | −18.2 to −15.4 |
| lane length, second way (lines in the network) | 2 721 km | 2 254 km | −17.2 % | −18.5 to −15.7 |
| **block area, middle block** | 1 520 m² | 2 020 m² | +32.9 % | +30.5 to +35.3 |
| block area, second way (faces of the street network) | 1 629 m² | 1 786 m² | +9.6 % | +7.6 to +11.6 |
| lanes | 38 888 | 30 974 | −20.4 % | −21.8 to −18.7 |
| block, narrow side p10 / p50 / p90 | 23.4 / 35.1 / 46.2 m | 25.6 / 40.6 / 59.4 m | +10 / +16 / +28 % | |
| block area p10 / p90 | 817 / 2 609 m² | 910 / 4 060 m² | +11 / +56 % | |
| blocks a hectare of block land | 6.06 | 4.27 | −29.5 % | −30.8 to −28.0 |
| junctions | 62 339 | 48 137 | −22.8 % | −24.6 to −20.8 |
| share of junctions with four arms | 0.039 | 0.044 | +13 % | +6.7 to +19.6 |
| angle between arms, p5 / p50 | 85.6 / 91.3° | 83.4 / 91.3° | | |
| lanes that are not alleys | 36 940 | 26 146 | −29 % | |
| through alleys (blocks with one) | 1 948 | 4 828 | +148 % | +124 to +179 |
| back lanes (blocks with one) | 1 949 | 1 288 | −34 % | −40 to −28 |
| courts, each under its own naming rule | 27 491 | 13 152 | −52 % | |
| courts, both under the new naming rule | 18 883 | 13 152 | −30 % | |
| land in uncut pieces | 94 ha, 1.56 % | 124 ha, 2.00 % | | |
| of it left by the ladder's last rung | 148 pieces, 37 ha | 140 pieces, 61 ha | | |
| of it not solved at all (relief-3000 only) | 7 pieces, 57 ha | 6 pieces, 63 ha | | |
| refused districts, S8 | 0 | 0 | | |
| refused, S9 (relief-3000 3, one district) | 1 | 1 | | |
| time of S8, all towns | 4 833 s | 3 997 s | −17 % | shared machine |

**The two ways of counting blocks do not agree, and the reason is the alley and the back lane.** An alley or a back lane splits the face of the street network, but the block keeps one kerb outline and is counted once. The difference between the two counts is exactly the number of alleys and back lanes cut: 3 897 today, 6 116 new. So the faces fall by less (19.5 %) than the blocks (27.7 %), and the middle face grows by less (9.6 %) than the middle block (32.9 %). Lane length agrees both ways. What a reader of the map sees as "pieces between lanes" is the second way.
Blocks a hectare here counts all block land of the town; the harness's 4.49 and 2.87 count the walled quarters only. Both fall by about a third.

**What falls, in J827's rows.** Blocks under 600 m² 1 295 to 937; under 400 m² 389 to 385 (the same). Curved lanes 14 296 to 8 798 (−38 %), against −29 % for all lanes that are not alleys (an alley is never curved): the rest is the corner factor, which rounds fewer corners. Straight lanes −12 %, lanes with a sharp bend +2.5 %. Points on the blocks' outlines 704 753 to 474 563 (−33 %).
These falls are the depths and the corner rule. The J827 comparison of the faster method must be made with the SAME cells on both sides, or it will charge this fall to the method.

**The ladder.** First plans that cut: 32 746 to 23 062; the last-resort slide 280 to 166; pieces the last rung leaves uncut 148 to 140, their mean size 2 527 to 4 359 m² (the size up to which a piece may stay uncut grows with the square of the depth). Back lanes and alleys refused: 8 608 to 3 133. That is the held alley's doing: with deeper blocks alone the refusals per deep block stay where they are (0.24 to 0.26), with the alley they halve (0.12). No work limit is reached (largest share 0.28 of a limit).

**Hill towns, S8 against S9 (Q278).** `measured/s8-s9-hills.md`. Beyond the 73.5 cm bound: 4 of 6 towns, 51 blocks today and 31 with the new set; the same four towns both times. 45 and 26 of these stand in relief-3000 3, which holds one district whose S9 outline is refused, today as well. The measuring run lists eight blocks a town at most, so that town's others are counted, not named. The new depths do not make it worse; one block there is of another kind (a drift of 15.1 m along a needle, 36 cm one way).

@@TESTS@@

## F. The entry
`spec-M0-s-02-S2.json` (four lines: depths, shares, the alley switch, the corner factor) and `choices-row-M0-s-02-S2.json`; written by `tools/entry.py`. The generic text was copied from a bound entry, not written anew.
- **To be taken again on EY's commit (S8 planned first):** everything in section D, fusion-ng phase a, the ring spread, and the red list of section E. The cells do not change by it.
- **Not run on EY's prototype.** Its stage carries a copy of the planner, so the corner factor, the held alley and the order would be missing from it; plugging it in would need edits to it. C and D on it would measure another set.

## G. Picture data
`picture/`: integrated 1 at the test size and integrated 4 at CITY, `-today` and `-new`; metres; blocks as rings with their interior and band, ways as lines with a mark for lanes.

@@FLATTEN@@

## Findings for the queue
| what is broken | where | owner item | smallest repair |
|---|---|---|---|
| A clause that cannot fail prints `pass`: block area's limits are 1.024 (all, ring) and 1.25 (street), and the statistic never exceeds 1 | bench/src/bentcut-ng/verdicts.ts, fusion-ng's clauses on `block.area` | M0-b-05, M0-c-07 | print `informative` when the limit is 1 or more |
| Ours and the reference's spread of the start are not estimated the same way: ours is the plain sample deviation, the row's figure a fit | testkit/src/metrics/cuts.ts:31 `cutSigma`; read by bench/src/bentcut-ng/frame.ts:56 | M0-k-05; harness M0-b-05 | one estimator on both sides; until then ring 0.074 is a coin toss today (`measured/sigma.md`: 20 to 69 % of resamples fall below it) |
| The rounded-corner bar 0.538 is read on every street, the harness measures cuts inside the recorded faces, where the reference has 0.464 | testkit/baselines/baselines.json:18105 | M0-b-05 | the bar 0.464 ± 0.05 |
| The target for blocks per hood is registered and never read | testkit/src/metrics/registry.ts:273 `block.countTemplate` | M0-c-07 | read it in phase b, or say in the notes that it is not |
| `ngBlockAreasM2` counts the blocks of nested faces more than once | bench/src/fusion-ng/hoodstats.ts:81–87, :158 | M0-c-07 | leaves only |
| The table writer turns `1.0` into `1` in a cell nobody named | bench/src/bentcut-ng/cells.ts:97–112 (`compactJson`, `tableText`); interior.json:62 `reachRung.CITY` | M0-b-05 | replace the named cells' lines in the text and keep the rest |
| interior.json carries `deepFactor` 2, the code uses 0.6 | interior.json:59; layout/src/infill/deepInterior.ts:26 | M0-s-02 | drop the cell or set it to 0.6 (N-27 rules the constant) |
| The floor under a block reads its box, so a bent sliver less than 12 m wide passes (0.06 to 0.13 % of blocks; all slivers together are 0.2 to 0.4 %) | layout/src/infill/bentCutFabric.ts:868 | M0-b-03 | read the largest inscribed circle, or accept and say so |
| A cutting attempt that is taken back costs two kernel calls and the last-resort slide has no limit on them, so a face can pass F-CUT's 6 | layout/src/infill/bentCutFabric.ts:847–956 | M0-b-03 | see section E |

**Places that still expect a court after a refused spine:** layout/test/infill/fabric/holes.test.ts:242 and :244; deep.test.ts:71 (the drawn share, before any refusal, so it holds); bench/test/fusion-ng/phase-a.test.ts:68 and :78 (read the share, hold; line 80 pins 0.45 and goes red with the new shares). testkit/src/metrics/blocks.ts:84 counts what is written and needs no change.
**§13.5's CITY pair is the reference's size 80.** I found no text that gives 130 to CITY: V12:1254 and V12:1011 give 130 to METROPOLIS.
**Square and street hoods** keep more blocks than the reference counts there, because one hood is smaller than two or three of our blocks and the count moves in whole blocks. At equal depth our blocks' areas lie about 5 % from the reference's pooled (−1 % in the area template).
**The reference's least building side** is drawn anew for each map, 8.75 to 12.25 m, so its own figures move by about a sixth from map to map.

## Bars that move, before and after
| place | before | after |
|---|---|---|
| §13.5, rounded corners | 0.538 ± 0.05, every street | 0.464 ± 0.05, cuts inside recorded faces |
| §13.5, T share and dead ends | gate at M0 | reported at M0, gate at M1 |
| §4.6, court | a refused spine is a court | a refused spine is rear plots |
| §4.6 step 6 | side against w_min | side against 1.75 · w_min |
| §4.5, a quarter's band | its mean | its place in the town's order |
| fusion-ng, blocks a hectare | gate | gate, with the caveat that the reference counts building clusters |

## Known limits
- Fusion 3's four-arm share stands at 0.050 with the corner rule, inside 0.023–0.085.
- In fusion 3, 45 % of the modest blocks are held by the floor of `walled_rings`, not by the depths.
- The share of deep blocks with a back lane stays mostly unmet: the blocks are not wide enough for a lane and two rows.
- Prosperous and rich quarters do not trade a refused back lane for an alley; rich stands at 17 % on 24 deep blocks.
- Fusion towns stand at 3.60 to 3.70 blocks a walled hectare, above the band. Phase a judges the integrated run alone.
- The reference's halves differ among themselves by 0.36 (block area) and 0.37 (cut length) at the ninetieth percentile, so a smaller distance than that says little.

## Open questions, with my recommendation
1. **Does the owner want the reference's block size?** Recommended: yes, at two thirds. It brings blocks a hectare inside the band and matches the town reference's block depth inside the walls. The measures do not agree on one step: blocks a hectare would take the full fit; the hood sweep's block area takes two thirds at the reference's usual prosperity (0.13) but only a quarter to a half at 0.3.
2. **What does the reference ask of the `walled_rings` floor?** Not measured on its own. Recommended: leave it, and read it again when lots exist at M1.
3. **The ring spread.** Recommended: fix the estimator before anyone moves a constant; the cells move it by less than its own scatter over one run's sample.
4. **The page's 1 423 and 831 blocks against my 1 310 and 781 for integrated 4: answered.** The page counted pieces between lanes (the second way): today 1 423, exactly; the full fit 829 against the page's 831. The like figure for the new set is 1 108, not 916. A page that shows the new set should use one way for both.

## What this rests on, and what was left out
Design-wide runs: `measured/`, each file named after its run; per-town records: `measured/run/*.json.gz`; probe code: `tools/step.patch`, applied in worktrees of my own. The towns ran one derivation each. The ranges come from drawing the towns again with replacement, so they cover the choice of towns, not the four rules one by one.
Left out: the harness runs at exactly two thirds; C and D on EY's prototype; a cause for the hill towns' differences (not asked).
