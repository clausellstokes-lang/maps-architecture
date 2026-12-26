# M0-b-03 S14: the trial (2026-12-26)

Forty cities on tree 5c2905ac (river 1 to 12, 190, 207; flat 1 to 12; relief-60 1 to 8; relief-3000 1 to 6). S1 to S6 were laid once and S8's input kept; S8 of the base and of the prototype then ran on the same input. The replay gives the whole run's blocks and lanes to the bit (checked on river 190 and 207).

| | base | prototype | bar |
|---|---|---|---|
| blocks over 7 000 m2, share of the town's block land | 5.51 % (26 towns above 5 %, worst 8.9) | 3.26 % (none above; worst relief-3000 6 at 5.0) | 5 % |
| the same in rows along a wall and loose groups | 17.05 % | 0 | - |
| blocks longer than 160 m | 876 | 125 | those no lawful cut divides |
| left whole: share of the block land | 0.79 %, 92.2 ha | 0.09 %, 10.4 ha | 0.5 % |
| left whole over 2 500 / 5 000 / 10 000 m2 | 148 / 44 / 10 | 11 / 3 / 0 | none over 10 000 |
| land no block holds (sheet 11a) | 9.63 ha, 31 towns | 1.52 ha, 16 towns, all of it counted | - |
| counted remnants, share of the block land | not counted | 0.029 % (3.4 ha); above 0.1 %: relief-60 1 (0.129), relief-3000 6 (0.118) | 0.1 % |
| blocks under 60 m2 / without land (11f, 11h) | 87 / 47 | 3 / 0 | - |
| blocks without a street, over 60 m2 (11e) | 2 | 2 | not the cutter's |
| blocks / lanes / km of lane | 47 202 / 51 443 / 3 646 | 48 591 / 53 102 / 3 720 | - |
| lanes a hectare; straight, bent, curved | 4.43; 29 088, 14 783, 7 572 | 4.58; 30 256, 15 201, 7 645 | not under 98 % |
| blocks of 60 to 600 m2 | 1 325 | 1 437 (of 60 to 400 m2: 363, now 399) | not under 98 % |
| lane ends on an edge without a street | 11 051 | 11 883 (+7.5 %) | - |
| blocks under 12 m thick (13t) | 199 | 217 | - |
| quarters refused, new refusal codes, work limits hit | 0 | 0 | 0 |
| S8, CPU, least of three runs in turn | 374 s | 389 s (+4.0 %): middle town +3.9 % | +5 %: held in the middle |
| the same, worst town | - | **+10.1 % (river 7): MISSED**; 13 of 40 above +5 % (`timing.tsv`) | +5 % |

The fault sheet's measure of the share (11i) puts relief-3000 6 at 5.04 %, a hair above the limit. Three more per cent of blocks cost about that much time; a profile of river 5 shows no cost of the search itself. The slowest town, relief-3000 1, goes from 13.6 to 14.8 s. An earlier set of runs gave +3.6 % in the middle and +9.2 % at worst, at another town, so single towns are near the noise.

**On the round's own base ec282daf** (twelve cities, `build-base-twelve.txt`, all blocks together): over 7 000 m2 5.15 to 2.49 %, left whole 1.09 to 0.10 %, over 10 000 m2 3 to 0, nothing refused. infill/ and its tests are the same files in both trees.

## Why pieces were left whole (44 over 5 000 m2; `kinds.png`, above before, below after)

| kind | pieces | drawn | what takes it |
|---|---|---|---|
| arrival: one side has no street and runs at a slant | 27, 26.1 ha | river 190 (-238, -244) | a foot on that side is square to it |
| width: the middle of the longest side leaves a thin end | 11, 7.6 ha | flat 2 (-1836, 647) | another side or place |
| portal: every plan is caught in the gap of a gate of a lane | 5, 3.7 ha | flat 10 (446, -485) | another place |
| contact or landing beside a corner | 1, 0.5 ha | relief-3000 1 (-827, 19) | another place |

The three left over 5 000 m2 (relief-60 5 (304, 303), river 2 (1579, -447), relief-60 4 (-58, 1683)) are bent strips whose arms are thinner than the least block width.

## Forms (`forms.txt`: A alone, B alone, both without the street-first rule, both without the lengthwise rule, both, the final text; LINE 4 is in the table above)

- **Taken:** the length stop (LINE 1); cut across, two streets first (LINE 2); the sweep, one rule for all four kinds (LINE 3); every part at the floor a block of its own, the rest counted, no record without land (LINE 4).
- **The street-first rule moves little:** 19 blind ends of 11 900. It stands because the order asks it.
- **Mended after the trial (child HT):** "lengthwise" is read against the face's own box, not the working frame, which a slope can turn by up to 45 degrees. S8 passes no slope today: the forty cities replayed with the mend give the same figures on every count.
- **Tried, not taken:** sides shorter than the block floor swept too (courts 63 to 53). A floor lowered to the strip's own width: long blocks 137 to 84, no piece over 5 000 m2, left whole 0.02 %; it changes the class floor and **needs a ruling**.
- **Today's slide let run on for small faces:** left whole 0.40 %, 5 pieces over 10 000 m2 stay, S8 +8 %. Dropped.
- **Not needed, not tried:** a blind lane at two thirds of the depth.
- **LINE 4, counted first:** 137 parts a plot fits on, 13.6 ha in 35 towns, unrecorded or an entry of another block; 68 of them (10.8 ha) at the floor of a cut's child. Now 69 new blocks (10.7 ha), 254 parts and 87 crumbs counted as remnants, 134 records gone (47 without land, none over 100 m2). Nothing else moves but by the new blocks' 15 back lanes and alleys and two cuts: 12 older lanes gain a vertex, two blocks' edges move by 1 cm. It needs no change in packages/model and no loan.

**Outside the forty** (43 towns with the worst pieces and the street-less blocks of the 300; all four lines; `worst-43.txt`): left whole 1.03 to 0.16 %, over 10 000 m2 19 to 2, two towns still above 5 % (5.1). The two are one piece of relief-3000 9 and its coarse twin at (361, -89), 3.5 ha; relief-3000 30 (1, -2), 1.0 ha, is of the same kind (Q305): a line of the face's own outline stands inside its road edge, so almost every cut is refused 'crossing' or 'landing'. Read on pictures and refusals, not traced to its source.

## Blocks with no street (`no-street.txt`)

42 on 30 towns laid again. 36 are each a quarter's only face, with no lane in it and no way of S5 at it: crescents between the last stage's outline and the line 15 m outside the wall (seven at a bank). S5 leaves the land there, S6 makes it a quarter. Six are crumbs of 1 to 15 m2 of the cutter's, which LINE 4 takes. No cut takes a street from a half.

## Tests, prototype on ec282daf, 10 fuzz runs

Reds by this round: four in plan/ladder.test.ts (strips drawn 200 m long), one in tables (the new cell), three in testkit/test/ladders, one in infill-fabric/squared. judge.test.ts is red on the base too at 10 runs, and bentcut-ng's six are the switch's own (reds.md). packages/layout/test/pipeline is green. Of bench/test/plan-first six files are green (switched, judge, ladder-faces, ladder-faces-calls, ladder-integrated, written-integrated); **the other files were not run to an end**. Lint is clean on infill/ and tables/. The content scan ends with 0 unreviewed. RELATED, mutants and full fuzz strength were not run; the hand faces the pins name are in `pins-draft.ts.txt`.
