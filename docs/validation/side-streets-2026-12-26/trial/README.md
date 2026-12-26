# M0-c-05 S11: the trial's count of the side streets (base bd838664, 26 December 2026)

**Sets.** TOWNS: S1 to S5 of 176 runs: flat CITY 1-60 and 149 (37, 51, 53 among them), river CITY 1-40, relief-60 CITY `default` 1-30,
the 44 registered runs (plain 1-24, 900 ha 1-10, small 1-10) and plain 43. AREAS: 100 000 crowded made areas (areas.ts: a way crossed
with one or two ways 3 to 160 cm beside it, tips and corners within 40 cm of the street, bends by the crossing, the stage's edge near
them) through S5c's batch, the trim and the prune; read at the end. 165 areas could not be laid, on both sides the same.

| fault | towns, base: number (runs) | towns, prototype | areas that show it, base | prototype |
|---|---|---|---|---|
| a street whole on another (Q387, new) | 35 (32) | 0 | in the next row | 0 |
| two ways share a piece, an end of it bare (Q363) | 11 (10), 27 to 53 cm | 0 | 1351 | 0 |
| two ways on one vertex that no junction names together | 24 (23); 23 are joined through a third way | 0 | 4659 | 1 (c) |
| a junction's arm that does not pass its vertex (Q310, S9-2) | 1 (flat 149) | 0 | 411 | 0 |
| a `to` inside the street's line (S10-1, N-s10c-3) | 0 | 0 | 5; 191 of 9879 in family.ts | 0; 0 |
| a turn over 90 degrees in less than a metre (S10-2) | 1 (a) | 1 (a) | 84 | 84 |
| an X with both arms of the street on one side (N-s10c-2) | 0 | 0 | 24 | 1141 (b) |
| a dead end shorter than its corridor is wide (Q310) | 18 (18), all lanes | 0 | 146 | 164 (d) |
| a dead end under 12 m, those included | 81 (69) | 67 (55) | 629 | 657 |
| a tail behind the last junction shorter than the width | 319 (142) | 293 (136) | 2966 | 3317 |
| a dead end with a way open ahead within 5 m / 10 m | 69 / 293 | **78** / 295 | 2125 / 3060 | 2756 / 3995 |
| F-NUM `reject E_BELOW_MIN_EDGE` (N-s9c-3, R10-1) | 45 (39) | 15 (12) | 702 | 659 |
| F-NUM `reject`, other codes | 1 `illegal:parallel` | 0 | 43 | 7 |
| refusals of a step, of the trim or prune, unmarked ends | 0 | 0 | 0; prune batch 1 | the same |
| S5c's batch refused whole (`E_INVARIANT`) | 0 | 0 | 3 | the same 3 |

Whole set, base > prototype: streets 35 770 > 35 706; dead ends 31 013 > 30 982 (-0.10 %); ends beside a way within 5 m 1532 > 1495, within
10 m 2089 > 2051; T's 41 671 > 41 598; km 4876 > 4871. (a) small 1 `way:12`: a lane given to the stage by the clusters, not S5c's. (b) the reading writes an
X where two ways touch at a corner and run on; before, nothing named them. The base's 24 are steps through a corner itself. (c) area 95089: the kernel refuses the prune's whole batch, on the base
too. (d) stubs on which another junction stands; they stay by the rule. Every instance of the base: base-instances.txt.

**On the two rulings.** R1 holds: 22 of 400 000 random judgements, none in the towns. **R2 NEEDS ITS BOUND:** read of every moved end it fires
1809 times in 172 of 176 runs, moves the lines of 169, and the ends with a way open ahead go from 69 to 102. The prototype reads it of an end moved
BEHIND A CROSSING alone, as the note it was ruled on has it: one run meets it (relief-60 27), none moves.
**Points (3) and (4) of the ruling:** one reading cures both, so they are in the round (LINE 2). **On Q387.** The rule as ruled (the step keeps its own line) leaves a branch a few metres short of the way in 9 more places (0.4 m at flat 46
`way:219`). The step refused instead, for a near miss alone, gives 70 for 78 and moves 56 runs' lines for 60. The text follows the ruling.

**The runs that move** (S5's record, by digest): 92 of 176; 84 are the same to the byte. None moves without a sign (cmp.py; the traced run).
LINES MOVE, 60. By a street whole on another: flat 6, 10, 17, 39, 41, 46, 52, 55; river 1, 5, 10, 12, 21, 24, 26, 31; relief-60 2, 3, 4, 8, 10,
16, 23, 25; plain 5, 14, 20, 23, 24; 900 ha 2, 4, 7. By a lane that goes: flat 15, 42, 54, 149; river 9, 17; relief-60 6, 12, 19, 22; plain
12, 43. By a foot that left the step's start flat without covering a street: flat 14, 24, 25, 26, 33, 45, 51, 57; river 4, 11, 14, 15, 25, 34, 36;
relief-60 1. THE RECORD ALONE, 32: a pair named: flat 8, 18, 29, 30, 59; river 19, 20, 22, 32, 39; relief-60 11, 18, 20, 30; 900 ha 3, 10; a street
that had arrived: flat 31, 35, 36, 40, 47; river 28, 38; relief-60 26; plain 1, 6, 11, 13, 15; 900 ha 5, 6; small 5.
The 50 integrated runs whose lines move (all but plain and 900 ha) commit S6: no refusal, `bugs` empty.

**The tail, measured apart** (the end cut back to its last junction; not in the patch). Against the prototype: tails 293 > 11, ends beside a way
within 5 m 1495 > 1256; 131 runs' lines move. Refusals: none more (`reject` 15 > 14). Gates and squares: their 1683 junctions are the same in
every run. Other ways: in 130 runs none; in **plain 21** 271 ways, the gate road `way:3` among them, since the roads of stage 2 are drawn
from what stage 1 left. So the third condition fails, and it is out of the round.

**Closed as gone:** N-s10c-6 (400 000 judgements, none differs); N-s9c-1's two instances (those towns were drawn anew; the class stands
elsewhere). **Left:** S10-2 (the insertion's; no town); 15 `reject`s, where the kernel refuses a step of 28 to 36 cm onto the line;
the 3 stages lost whole (a step's end is laid some 40 cm behind the point asked, and the next step starts from the point asked: areas 36470, 44897, 96864); the tails.

**The item's tests** (s5cd and its testkit twins, 319, PLAT_FUZZ_RUNS=10, seed 20261226, both sides). Red on the base 21 besides the new
pins, red on the prototype with the same words or in the same case all but these, NEW: `crossed.test.ts` 5 (three pins of `parallel` that R2 reverses; two digests of `legal`, one
of them over ways that no step crosses, moved by Q387); `edge.test.ts` 1 (two ways on the vertex of a cut: two T's now, S9 pinned one); `intermediates.test.ts`
plain 6 (its two rungs are gone); `drift-grown.test.ts` dense_core. `trim.test.ts`'s `E_RUNS` case was red too and is green since the reading passes over a street whose line cannot be read.
THE DRIFT ROW: more than 90 degrees over 600 m on 3 of 195 windows (1.54 %, the bar is 1 %), base 1 of 192, over its four
seeds; over seeds 1 to 80 (drift.ts) 15 of 3843 (0.39 %), base 12 of 3876 (0.31 %). So the four seeds are too few, not the streets worse than the bar; the file is
testkit's, and the session decides (more seeds). `rim.test.ts` seed 31 is red on both sides; it says that a lane of 32 cm stays, which the new rule reverses.
joined.test.ts: 20 pins, green; 15 red on the base; 22 mutants, 22 red (run before the ruling's near-miss pin was added).

**To rerun.** Apply prototype.patch to bd838664; copy the .ts files to packages/layout/census-s11/, joined.test.ts to
packages/layout/test/growth/s5cd/. From plat/: `corepack pnpm exec tsx --conditions=plat-source packages/layout/census-s11/census.ts <out> flat:1 river:2 relief:3 plain:4 ha900:5 small:6`
(8 s a town); `… areas.ts <out> 0 100` (5 s a thousand); `… one.ts <area>`; `… hand.ts`; `… judge.ts 0 100000`; `… family.ts 0 40000`. Then `python3 sum.py <towns> -v`, `cmp.py <base> <tree>`, `acmp.py <base> <tree> 100`. (`-v`-less
`cmp.py` names signs only for a tree that records them; the final code records none.)

**Not run:** the tail with S6; S7 and S8; the item's tests at full strength; the neighbours' tests; the drift row's ribbon over more seeds. In the final code one guard (a street whose line
cannot be read) came after the full counts: 6 towns and 3000 areas were run again and are the same to the byte, and no town or area has such a street.
