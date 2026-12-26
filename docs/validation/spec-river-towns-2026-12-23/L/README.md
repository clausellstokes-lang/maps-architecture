# L: rows of plots along the wall (Q314, J886)

The owner: "so there still could be some lots all around (unevenly and organically) the town walls". The numbers are those ruled on 25 December at 09:30Z after the history study; all are cells and may be vetoed.

![Four towns, above the houses along the roads alone, below with rows along the wall](lots-along-the-wall.png)

## What was built

The base is subject K's trial tree. The wall between two neighbouring gates is one stretch. A town draws one chance p from 0.10 to 0.60, and each stretch has a row with that chance. A row starts beside one of its two gates, or where the suburb of that gate ends, and runs 60 to 400 m along the wall, one plot deep, on a lane at the outer edge of the clear ground. All rows together hold at most 12 % of the land outside, and that land comes out of the drawn share.

The code is one new file, `wallside.ts` (here as `wallside.ts.txt`), a call in `heldBoundary`, and ten lines in `growthBatch` that lay the lanes as the first streets. The whole trial tree is `joint-with-lots.diff`, on cdfba8c5.

No rule had to be bent. Four things had to be settled:

- **The lane's middle is 16.6 m from the wall's middle,** not 20 m. At 20 m a strip of 5 m was left between the clear ground and the lane, and it became a block.
- **A road that runs along the wall before it turns in** met its lane at under 5 degrees and both lanes were refused (river 10). The lane now leaves such a road by the shortest way.
- **The scrap rule outside the wall** reads 10 m in place of 20 m, except for ground that touches the wall. Otherwise whole rows are swallowed (river 9).
- **Scraps under 1 000 m2** outside stay open, as M0-e-04 S8 already says. It is needed here (relief-60 3).

## Figures: flat, river and relief-60, towns 1 to 10

The three grounds share the draws, so the 30 towns hold ten values of p, 0.22 to 0.55. Medians, range in brackets.

| | |
|---|---|
| towns refused, lanes refused | 0 of 30, 0 of 65 |
| towns with no row | 3 |
| rows in a town that has some | 3 (1 to 4), of 8 stretches |
| length of a row | 276 m (64 to 391) |
| part of the land outside | 0.07 (0.02 to 0.11) |
| wall with houses before it | 0.27 before, 0.36 now (0.24 to 0.57) |
| free face that stays bare | 0.87 (0.63 at the least) |
| farthest house from its gate | 28 m nearer (114 m nearer to 4 m farther) |
| all land outside, against K | 0.99 to 1.00 |
| walls (within 1 cm), gates, older roads, bare gates, count of districts inside | as in K on all 30 |

Eleven runs to blocks on ten towns, 1 to 4 rows a town but for river 2, which has none: no refusal, no block more than 15 m from a road, no uncut land. Five of the ten were cut with the lanes as they were before the fix for the road along the wall; that fix does not touch them.

## What it cannot do

- **The bar "to the byte" holds up to S5 only.** On the three towns with no row, the land, roads and walls are K's to the byte. In S6 three to six districts differ, because the two scrap rules hold for every walled town, with or without rows.
- **The farthest house stands up to 4 m farther out** than in K at the worst; at the median it is 28 m nearer.
- **A long row stays one block.** S8 does not cut it across: four blocks over 7 000 m2 lie on these lanes, the largest 12 663 m2 (relief-60 6). If a passage every 150 m or so is wanted, that is a new rule.
- **The depth is as fine as the lattice, about 23 m.** Drawn 30 to 45 m, the land behind the lane is about 45 m deep at the median and 27 to 68 m at the ends. 30 m is cut clean; less was not tried.
- **A gate more moves the draws** of the stretches after it, since a stretch is known by its place.
- **The cap can take most of what was drawn:** on the towns with seed 7, three of five rows fell.
- Loose lots, gardens, houses against a wall no longer kept up, abbey land, fair greens and gun walls are not in it.

## For the orders

`l-edits.json` holds LINE 4 of round-c04-s10.json with its pins and mutants, three edits of that round's opening text and two of round-e04-s9.json (place, old, new). round-e04-s8.json needs no edit. Made by `l_edits.py` against the masters of 23591c01.

- **M0-e-04 S8:** its rule of scraps under 1 000 m2 must stay.
- **M0-e-04 S9:** the scrap width outside, as above. Districts outside: 4 to 10 a town (K: 5 to 11); 13 of them are under 1 ha, the least 0.29 ha.
- **The seam for cells:** walls.json `gateLaw.lotsChance` [0.10, 0.60], `lotsLengthM` [60, 400], `lotsDepthM` [30, 45], `lotsShare` 0.12, in the same seam as K's.
- **The design's sentence** (S5a, after K's): "Between the gates a few rows of plots may stand along the last wall's outer face: each stretch between two gates has one with a chance the town draws, one plot deep, on a lane that leaves the gate's road at the edge of the clear ground; together they hold at most `lotsShare` of the stage's land, and never close a ring."
