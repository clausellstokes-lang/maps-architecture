# The comparison with the reference, first reading on the built form (2026-12-25)

Working form with all cells of M0-s-02 S2. Never `--apply`. **No clause misses that asks for a street to be moved, once the upper ends of the depth rows are lowered (below).**

## Before anything else: the harness judged the old cutter
`bentcut-ng` replays a district by the ARENA's ladder (bench/src/bentcut/signature.ts, `districtBatch`), not by the stage. After the switch it would have gone on passing or failing on a cutter that no longer runs. All figures here are taken with M0-b-03 S13 LINE 6 in: phases a and b both read `runS8`, 0 of about 3 600 planner cuts missed.

## The clauses
| run | clause | wanted | built form | verdict |
|---|---|---|---|---|
| bentcut a, 5 seeds | spread of the start, ring | 0.074 to 0.114 | 0.068, 0.075, 0.073, 0.083, 0.078 (mean 0.075) | two of five miss: chance. About 70 cuts a run |
| bentcut b, 5 seeds | the same | 0.074 to 0.114 | 0.070, 0.113, 0.103, 0.105, 0.103 (mean 0.099) | one of five misses: chance |
| bentcut a, b | spread, plain | 0.064 to 0.104 | 0.085 to 0.087 | pass |
| bentcut b | rounded corners | 0.488 to 0.588 as coded; 0.414 to 0.514 as ruled (Q271) | 0.462 to 0.488 | the harness fails four of five; as ruled all pass. THE BAR is wrong, not the corners |
| bentcut b | one-bend share, search for `flattenM` | 0.702 +- 0.027 | best value 1.7, 1.7, 1.5, 1.5, 1.6 m | pass; 1.6 m confirmed |
| bentcut b | cut length, all templates | limits by template | 0.14 (all), 0.20 (street) | pass |
| bentcut b | T34-1 to T41-1, corner, arrival | - | 0 failed | pass |
| fusion b, 100 hoods | block area; four arms; angles | - | 0.13; 0.047; 90.8 / 86.9 | pass, 0 refused |
| fusion a, 10 cities | blocks a hectare | 1.83 to 3.48 | 2.99 | pass |
| fusion a | court share of deep blocks | 0.266 to 0.596 | 0.542 | pass |
| fusion a | four arms; angles median / p5 | 0.023 to 0.085 | 0.040; 91.5 / 83.8 | pass |
| fusion a | T share; dead ends a km | 0.454; 1.43 | 0.975; 3.74 | miss: two different things are compared (Q272: reported at M0, gate at M1) |

WHICH CELLS EACH ROW HAD. The five seeds of bentcut a and b: upper ends 56 and 84 m; fusion a: 49 and 67.5 m; fusion b as given and one seed of bentcut a and b again: the FINAL 48.5 and 66.5 m, every verdict the same (ring 0.068 and 0.070, corners 0.473, block area 0.043, hoods' area 0.135, four arms 0.046). Fusion a was not run again for the last half metre.

The clause on block area cannot fail (its limit is above 1), so the next section is read by hand.

## Blocks over 7 000 m2 (Q250): the one miss that moves a street
The same input, thirty whole cities (flat 1 to 6, river 1 to 6, relief-60 2 to 9, relief-60 coarse 18, 39, 89, 100, relief-3000 1, 3, 7, 16, 26, 98) on the trial tree; upper ends of prosperous and rich changed, all else as it is. The first four rows are over 29 of them, without relief-60 9. No refusal anywhere. Rows along a wall do not exist on that tree yet.
| prosperous, rich (m) | share of blocks | of the land | blocks a ha of block land | middle block, m2 | lanes, km | area distance, two seeds |
|---|---|---|---|---|---|---|
| 56, 84 (step 2/3) | 1.99 % | 6.93 % | 3.99 | 2 130 | 2 098 | 0.067, 0.055 |
| 53, 77 | 1.79 % | 6.23 % | 4.03 | 2 125 | 2 115 | |
| 50, 70 | 1.52 % | 5.35 % | 4.08 | 2 102 | 2 131 | 0.046, 0.044 |
| 46, 60 | 1.10 % | 3.88 % | 4.17 | 2 084 | 2 163 | 0.037, 0.040 |
| 49, 67.5 (30 cities) | 1.42 % | 5.03 % | 4.11 | 2 099 | 2 214 | 0.044, 0.043 |
| **48.5, 66.5 (30 cities)** | **1.37 %** | **4.87 %** | 4.12 | 2 096 | 2 218 | 0.043 (one seed) |
TAKEN: 48.5 and 66.5 m, the first pair tried that is at or under 5 %. The areas come nearer to the reference with every step down, so nothing is paid for it.
Over all 33 cities at the final cells (towns.tsv): 1.38 % of the blocks, 4.93 % of the land.

**The cities above 5 % by themselves.** By band as the sweep has it. By shape, in % of the land in large blocks: LONG, over three times as long as wide (strips along a wall, a shore or a road); BENT, under 0.7 of its box (a cut-off corner, a ring piece); COMPACT, a deep block of its band; COURT, no cut stood; UNCUT, Q305.
| city | share | blocks | bands | long | bent | compact | court | uncut |
|---|---|---|---|---|---|---|---|---|
| relief-3000 1 | 9.3 % | 22 | comfortable 39 %, rich 31 %, modest 18 %, prosperous 12 % | 46 | 8 | 42 | 5 | 0 |
| relief-3000 7 | 7.6 % | 20 | prosperous 43 %, comfortable 34 %, modest 19 % | 30 | 4 | 56 | 9 | 0 |
| relief-3000 16 | 7.1 % | 17 | comfortable 31 %, prosperous 28 %, modest 24 %, rich 16 % | 23 | 5 | 59 | 13 | 0 |
| relief-3000 coarse 100 | 7.0 % | 18 | not split by band | 19 | 20 | 50 | 0 | 10 |
| relief-3000 26 | 6.9 % | 18 | rich 64 %, comfortable 20 %, modest 12 % | 6 | 11 | 78 | 6 | 0 |
| relief-3000 coarse 49 | 6.7 % | 14 | not split by band | 18 | 0 | 46 | 5 | 31 |
| relief-60 coarse 39 | 6.5 % | 17 | rich 65 %, prosperous 24 % | 17 | 23 | 60 | 0 | 0 |
| relief-3000 3 | 6.3 % | 14 | prosperous 62 %, modest 21 %, comfortable 18 % | 51 | 5 | 44 | 0 | 0 |
| flat 4 | 6.2 % | 16 | rich 66 %, comfortable 17 %, prosperous 16 % | 17 | 40 | 43 | 0 | 0 |
| relief-60 9 | 5.6 % | 14 | rich 40 %, prosperous 39 %, comfortable 21 % | 12 | 17 | 63 | 9 | 0 |
| flat 5 | 5.3 % | 14 | rich 60 %, prosperous 28 %, modest 12 % | 12 | 13 | 75 | 0 | 0 |
| relief-60 coarse 100 | 5.1 % | 13 | rich 57 %, prosperous 28 % | 7 | 9 | 76 | 9 | 0 |
| relief-60 3 | 5.0 % | 13 | rich 80 %, prosperous 13 % | 13 | 20 | 67 | 0 | 0 |
On relief-3000 1 and 3 about half is long strips, in quarters of every band, which the upper ends of two bands do not reach; elsewhere most is compact blocks, on flat and 60 m towns chiefly of the rich quarters.

## Against the old ladder on the same cells (J827): nothing is lost to the faster method
40 paired towns at the test size (flat, river, relief-60, fusion, seeds 1 to 10), the same input to the root of S6; the 95 % range from drawing the towns again.
| row | old ladder | switched | change | range |
|---|---|---|---|---|
| blocks; lanes that are no alleys | 4 884; 4 414 | 4 913; 4 416 | +0.6 %; 0.0 % | -1.3 to +2.5; -2.1 to +2.3 |
| lane length, km | 317.2 | 332.9 | +4.9 % | +3.1 to +6.8 |
| **sharp bends, all streets** (the row that decides) | 2 024 | 2 023 | 0.0 % | -4.6 to +5.0 |
| curved lanes; lanes with one sharp bend | 1 022; 1 772 | 1 041; 1 753 | +1.9 %; -1.1 % | -4.4 to +8.4; -7.0 to +5.3 |
| turning points on the blocks' outlines | 67 219 | 81 747 | +21.6 % | +19.8 to +23.5 |
| blocks under 600; under 400 m2 | 183; 114 | 181; 110 | -1.1 %; -3.5 % | -14 to +14; -14 to +7 |
| back lanes and alleys together | 243 | 694 | x 2.9 | the ruled alley (Q270) |
| courts and rear plots together | 4 254 | 3 851 | -9.5 % | -11.7 to -7.2: 451 more blocks have an alley instead |
| back lanes alone | 122 | 94 | -23 % | those that fell to an alley |
| four-armed junctions | 112 | 187 | +67 % | alleys that meet; the share over ten cities is 0.040, inside its band |
| land in uncut courts, ha | 36.7 | 31.1 | -15 % | -38 to +22 |
| refused; commit rung; five arms or more; beyond S9's bound | 0 | 0 | | |
| S8, s (both beside other runs) | 199 | 32 | -84 % | |
The two rows below -2 % that are no chance (courts with rear plots; back lanes alone) are the ruled alley's doing, which the old ladder does not have, and not the method's.

## The time
One city at a time, a fresh process each, nothing else running, source mode, trial tree, 3 runs: fusion 3 4.4 to 4.5 s, flat (integrated) 4 5.0 to 5.1 s, relief-3000 98 (the slowest) 6.0 s. BAR 8 s: met. The 33 cities beside two other runs: 5.0 to 7.4 s.
