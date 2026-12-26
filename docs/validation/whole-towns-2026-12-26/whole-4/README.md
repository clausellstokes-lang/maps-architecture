# 300 towns on wip/whole-ahead-4 against 5c2905ac

Both runs S1 to S8, the same towns, the same probe and the same sheet. A = 5c2905ac, B = 7883faf4. New in B: side rivers (M0-e-03 S6), side streets (M0-c-05 S11), main roads (M0-c-04 S17), shared walls and pieces without a road (S23).
Every measure by family: `table.md`; town by town: `compare.md`; the rows of both runs lie beside. The likely cause is read from the picture and from what each round changes; no round was taken out to prove it.

**1. No map:** none, in either run.

**2. What got worse.** Nothing breaks on many towns. Looked at on pictures, old beside new:

| no | what | A, B | towns and places (metres from the market) | likely cause |
|---|---|---|---|---|
| 7a, 7b | a new twin of a standing main road | one town worse | relief-3000 11 (-551, 1065): 1 635 m at 12 m, 2 268 m within 130 m | S17: a road that joins further along the same road is laid beside it |
| 13i | gate's road winds inside its wall | 381, 406 gates; 72 towns in both | relief-3000 3: 7 to 12 gates, (404, -737) 1 585 m for 454; relief-3000 8: 8 to 11; relief-3000 16: 5 to 8 | S17: 38 more gates stand (3e), nearly all on the 3 000 m hills, and their roads wind |
| 13a | zigzag at a gate (Q397) | 1 526, 1 558 gates | relief-3000 3: 6 to 11; relief-3000 16: 4 to 9 | the same: more gates, same share of them |
| 7e | main road goes far round | 40, 42 towns | river 20 (696, -431) 1 018 m for 225; relief-60 1 (564, 491) 2 610 m for 790 | S17: the road joins its neighbour's, not the open land |
| 6a, 6d, 5b | corners and a waist | relief-60 1 alone | (-965, -165) 68 degrees; (-352, -456) 77; (635, -150) 73; waist (-754, 257) 118 m | S23: the wall now shares the older line; the doubled wall of 1 545 m is gone |
| 5a | two walls 134 m apart over 280 m | flat 8 | (-24, 528) | S23: the wall now runs right round; the bare older wall is gone. A good trade |
| 11a | bare land (total falls, 64.3 to 59.8 ha) | 18 towns gain it | flat 8: 0 to 1.72 ha, (-1480, 460), (-1040, -394), (-93, -1199); flat 14 0.41; river 8 +0.54 | the known dropped part (Q220) meets other streets |
| 13n | walled land over 200 m from a street (total falls, 620 to 550 ha) | 4 towns gain it | relief-3000 6 and its coarse twin (-608, -273) 12.6 ha, where A has streets | S11 likely: those streets are no longer laid |
| 11b | blocks over 7 000 m2 (total 4 360, 4 354) | one town far worse | relief-60 15: 14 to 24, (-342, 424), (-800, 158), (598, 398) | fewer side streets in the ring |
| 10c | quarter too small | 76, 79 towns | relief-3000 19: 0 to 4, (-320, -305), (761, -188) | follows the streets |

Also new, one or two towns each: suburb 86 m off the wall, relief-3000 20 (749, 1233), where A has such a mass in the west, joined by a neck the measure does not see; hamlet cut near the map's edge, relief-60c 29 (2458, 507); road end 23 m short of the edge, relief-60 25 (-2477, 2123).

**3. What got better.**

| no | measure | towns A | towns B | total A | total B |
|---|---|---|---|---|---|
| 7a | main roads side by side | 52 | 12 | 82 878 m | 7 281 m |
| 7b | main roads near each other | 77 | 38 | 240 328 m | 39 388 m |
| 8d | streets that share a stretch | 13 | 0 | 13 | 0 |
| 3e | fewer gates than asked | 30 | 25 | 93 | 55 |
| 9g | part outside without a road | 23 | 14 | 40 | 23 |
| 13k | houses outside against a shared wall | 12 | 6 | 7 900 m | 2 690 m |
| 13n | walled land far from a street | 150 | 148 | 620 ha | 550 ha |
| 11e | block without a street | 29 | 23 | 41 | 31 |
| 11h | block with no land | 134 | 127 | 215 | 190 |
| 13j | long wall without a gate | 61 | 61 | 85 | 77 |
| 13b | bends away from gates (a figure) | 103 | 95 | 212 | 166 |
| 7g | main road at a wall's foot | 100 | 100 | 45 531 m | 42 900 m |
| 5a | two walls side by side | 2 | 2 | 1 945 m | 680 m |
| 8c | dead end too short | 260 | 267 | 1 115 | 1 090 |

9g at river 62 is cured by leaving the two bends out of the town: they are open land now, and the town stands on 310.6 ha in place of 316.1.

Of the 7 281 m of 7a that remain, four towns hold 5 518 m: relief-3000 11 (-551, 1065), 227 m before, 1862 m now; relief-3000 22 (435, -1953), 1526 m before, 1526 m now; relief-3000 8 (-498, -1042), 3996 m before, 1065 m now, and the last one's coarse twin the same.

**4. New, without a measure.** Seen whole: flat 8, 14; river 20, 48, 62; relief-60 1, 15, 25; relief-60c 15, 21, 29; relief-3000 3, 6, 11, 16, 20; relief-3000c 4, 7; small frame 3, 12.

- **Two gates of the last wall whose roads meet again outside within 800 m of road.** Counted once by `gate-pairs.py`: 16 pairs in 13 towns before, 48 pairs in 35 towns now, 17 of the 22 towns that gained one on the 3 000 m hills. relief-3000 16: gates (754, -23), (659, 261) and (683, -320), on one road round the wall; relief-3000 19 (-650, 174) and (-517, 410), 364 m; relief-60c 29 (-159, -534) and (-439, -375), 621 m. The second gate leads nowhere new. This is the other side of the cure of 7a and 3e. Class 2 proposed.
- **A notch of open ground where a shared wall leaves the older one by the river:** relief-60 1 (690, -180), 150 m wide. One town.

![Left: three gates on one road, relief-3000 16. Right: the new twin road, relief-3000 11](two-kinds.png)

Seconds are not to be compared: every stage, the first too, ran about 1.6 times slower, so it is the machine.
