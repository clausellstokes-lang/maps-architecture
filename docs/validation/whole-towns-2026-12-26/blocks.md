# Blocks on 300 whole towns of the new cutter (measure 11)

**Fields.** `id`, `seeds`, `how` and `kerb` mean the same on the new cutter; `full.blocks` is empty on both. `kerb` is the block's outer edge. The new cutter also records further parts of a block (`land`), and the lines lack them.

**Shares** (bar: 5 % of the block land in blocks over 7 000 m2)

| blocks | over 7 000 m2 | all towns together | a town: middle, worst | towns over 5 % |
|---|---|---|---|---|
| town | 4 360 of 303 621 | 5.06 % | 4.8, 16.5 (river 13 30x6); of the full-size towns 10.0 (relief-3000 23) | 138 of 300, relief-3000 24 of 30 |
| rows along the wall | 192 of 10 460 | 9.8 % | 0, 39 (flat 40) | 134 of 300 |
| loose groups | 362 of 8 442 | 14.6 % | 12.7, 100 | 179 of 245 |
| all together | 4 914 of 322 523 | 5.4 % | 5.3, 14.6 | 174 of 300 |

623 of the large blocks have a lane or alley through them that leaves no part over 7 000 m2; they count as one block, as in the figure that set the bar.

**Uncut land is two things.** Blocks without a cut (courts, and 3 faces given up): 587 ha, 1.86 ha in the middle town, 6.7 the most. Land no block holds: 56 ha, 0.12 ha in the middle town, 2.1 the most (79 ha before the mend).

**Causes**

| cause | large: places, ha | bare: places, ha | no cut: places, ha |
|---|---|---|---|
| inside | 2 578, 2 194 | 266, 24.9 | 500, 138 |
| against a wall (25 m) | 1 405, 1 263 | 53, 8.0 | 434, 217 |
| at the town's edge | 361, 315 | 186, 20.7 | 559, 163 |
| loose group | 362, 300 | 2, 0.2 | 114, 31 |
| row along the wall | 192, 182 | 20, 2.0 | 129, 31 |
| against the river | 16, 14 | 4, 0.5 | 15, 7 |

Large by shape: compact 60 % of the land, long 25 %, bent 11 %, no cut found 4 %. By kind: central 35 %, sprawl 24, market 16, craft 13, gate 10. Bare land: sprawl 66 %.

**Why they stay** (`plat/packages/layout/src/infill/`)

1. Stop test, `planner.ts:1335`: a face stops when the narrow side of its box is under a drawn limit between the block depths of its quarter. Its length and its area are not asked. The limit goes up to 97 m (prosperous) and 133 m (rich), so compact blocks over 7 000 m2 are lawful; a strip of 74 by 387 m stops at once. Nearly all large rows and loose groups are such strips.
2. Bare land, `plan/ladder.ts:1051`: a street ends a few metres short of the next, the face has two parts, and a further part under the square of the least block depth (about 900 to 5 329 m2) is counted and dropped. Six towns laid again with the field written: every dropped piece is under that bound, every recorded one near it or over it.
3. Courts, `plan/ladder.ts:1017`: up to twice the square of the greatest block depth (35 378 m2 in rich quarters) the ladder gives up after the first slide: five to seven tries in all. On eight towns most tries fall on `width` (`plan/judge.ts:506, 508`): one half too narrow.

Faces given up: relief-3000 9 (361, -89), 3.5 ha, both rivers, and flat 40 (-112, 785), 0.94 ha. On relief-3000 9, 202 of the tries run into a line (`crossing`), 45 land badly.

**Small ones.** 11e: 41, of them 34 real (29 are rows along the wall with no lane) and 7 scraps under 35 m2. 11f: 554 slivers, real; about three in four lie between streets the cutter was given. 11h: 215, all small gaps under the streets' own width (largest 315 m2), harmless to look at.

The twenty largest of each: `blocks-by-cause.md`. The whole table: `tableB.md`.
