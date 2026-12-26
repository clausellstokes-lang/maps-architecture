MEASURE 11 ON THE NEW CUTTER: all 300 towns are laid and measured. test_measures.py: all right. Nothing under plat/ was changed, no git was run.

**Two bars to keep apart**
- Town blocks alone sit on the bar: 5.06 % of the block land over all towns, 4.8 % in the middle town, 138 of 300 towns over 5 %.
- Rows along the wall and loose groups are far over it.

## 1. Are the first figures real?
- **Fields.** `id`, `seeds`, `how` and `kerb` mean the same on the new cutter. `full.blocks` is empty on both. New: a block can hold further parts (`land`), and the raw lines do not carry them.
- **How checked.** By crops in all seven families, and by laying six towns again with `land` written (relief-60 13, river 31, relief-60c 1, river 9, flat 11, relief-3000 1). The blocks came out the same.

| measure | 300 towns | verdict |
|---|---|---|
| 11a bare land | 79.2 ha before, 64.3 ha now, in 216 towns | was too high, mended. 56.3 ha is held by no block; 8.0 ha are the faces given up |
| 11b / 11c / 11d too large | 4 360 / 192 / 362 blocks | real |
| 11e no street | 41 blocks | 34 real (29 are rows along the wall with no lane), 7 scraps under 35 m2 |
| 11f slivers | 554 | real. In a sample of 71 towns about 3 in 4 lie between streets the cutter was given |
| 11h no land | 215 | small gaps wholly under the streets' own width, largest 315 m2 |

**Mended, each with a test:**
- **11a** counted further parts that the cutter had recorded. Old lines are now read by the quarter's sum (`built`). This picks the same pieces as the true field on all six re-laid towns.
- **Block area** took in the market square where a block runs round it (relief-3000 30: 19 380 m2 is now 14 820).
- **11h** now gives a place for 211 of the 215.
- **town.mts** (the copy in tools/) writes `land`, `eLo` and `eHi` for later runs. The copy under plat/ was not touched, so the 300 lines lack them.

## 2. Shares (new measures 11i, 11j, 11k)

| blocks | all towns together | a town: middle, worst | towns over 5 % |
|---|---|---|---|
| town | 5.06 % | 4.8; 16.5 (river 13 30x6); full size 10.0 (relief-3000 23) | 138 / 300 |
| rows along the wall | 9.8 % | 0; 39 (flat 40) | 134 / 300 |
| loose groups | 14.6 % | 12.7; 100 (relief-3000 19, 21) | 179 / 245 |
| all together | 5.4 % | 5.3; 14.6 | 174 / 300 |

- Middle share by family: flat 4.7, river 4.7, relief-60 4.9, relief-60c 4.8, relief-3000 6.4, relief-3000c 6.4. On relief-3000, 24 of 30 towns are over.
- 623 large blocks have a lane or alley through them that leaves no part over 7 000 m2. They count as one block, as in the figure that set the bar.

**Against the managing seat's figures**
- Its share of 5 to 8 % fits all blocks taken together: 4.3 to 8.8 % on ten full-size towns I read.
- Its "uncut 2.4 to 3 ha" most likely is the stage's residue (`res`), which `wholedraw.py` prints as "uncut". That is land of courts and faces given up, not bare land. I did not know which four towns were read.
- On the 11 towns I checked, my court land equals `res` exactly.
- The sheet now has this as 11l: 587 ha, middle town 1.86 ha, most 6.71 ha (relief-60 24).
- Bare land by itself is 0.12 ha in the middle town, 2.09 ha at most.

## 3. Causes (blocks.py; the first that holds)

| cause | large: places, ha | bare: places, ha | no cut: places, ha |
|---|---|---|---|
| inside | 2 578, 2 194 | 266, 24.9 | 500, 138 |
| within 25 m of a wall | 1 405, 1 263 | 53, 8.0 | 434, 217 |
| at the town's edge | 361, 315 | 186, 20.7 | 559, 163 |
| loose group | 362, 300 | 2, 0.2 | 114, 31 |
| row along the wall | 192, 182 | 20, 2.0 | 129, 31 |
| against the river | 16, 14 | 4, 0.5 | 15, 7 |

- Large blocks by shape: compact 60 % of their land, long 25 %, bent 11 %, no cut found 4 %.
- Large blocks by quarter: central 35 %, sprawl 24, market 16, craft 13, gate 10, riverbank 2.
- Bare land by quarter: sprawl 66 %, craft 11, central 9.

**Why the three commonest cases stay** (whole-wt, plat/packages/layout/src/infill/)
1. **Large blocks: `planner.ts:1335`**, `if (minorCm < stop.tauCm)` returns a block.
   - Only the narrow side of the box is asked, never length or area.
   - The limit is drawn up to 97 m (prosperous) and 133 m (rich), so compact blocks over 7 000 m2 are lawful.
   - Long strips stop at once, such as 74 x 387 m. That covers 184 of 192 large rows and 350 of 362 large loose groups.
2. **Bare land: `plan/ladder.ts:1051`.**
   - A street ends a few metres short of the next, so one face has two parts.
   - A further part smaller than the square of the quarter's least block depth (about 900 to 5 329 m2) is counted and dropped.
   - On the six re-laid towns every dropped piece is under that bound. The recorded ones stand near it or over it.
3. **Courts: `plan/ladder.ts:1017`.**
   - Up to twice the square of the greatest depth (35 378 m2 in rich quarters) the ladder stops after the first slide, usually five to seven tries in all.
   - On eight towns read for this, most tries fall on `width` (`plan/judge.ts:506, 508`): one half too narrow.

**Faces given up (`unresolved`):** relief-3000 9 and 3000c 9 at (361, -89), 3.51 ha; flat 40 at (-112, 785), 0.94 ha. On relief-3000 9, 202 tries run into a line and 45 land badly. This looks like Q280 / Q305.

**The largest** (east, north in metres from the market; m2). A name "+c" means the same place under the coarse river.
- **Large:** relief-3000 9+c (361,-89) 35 114 given up; relief-60 24+c (366,25) 24 332 court; relief-60 4+c (648,37) 23 639 strip; river 70 (-329,603) 20 667 court; relief-3000 8+c (-60,475) 20 188 strip; relief-60 13 (-243,-263) 20 065 strip; relief-3000 13 (759,-379) 20 063 strip; flat 12 (-368,-452) 20 035 court; relief-60c 25 (116,107) 19 940 strip; relief-60 1 (189,421) 19 836 strip; river 54 (226,-139) 19 595 court; relief-60 2+c (-87,-232) 18 677 strip; flat 6 (-93,258) 17 965 court; relief-3000 18 (100,-336) 17 740; relief-3000 16 (76,-596) 17 468 court; river 46 (536,119) 17 164 strip; flat 13 (-76,525) 16 979 strip; river 11 (-190,-256) 16 976; relief-3000 13 (-715,-285) 16 742 strip; flat 6 (-177,-3) 16 736. The first 13 but relief-60c 25 and relief-60 2 stand against a wall.
- **Bare:** relief-60 50 (-61,-302) 4 441; relief-60 59 (588,-424) 3 350; relief-60 57 (-600,40) 3 230; river 49 (-435,-1304) 3 130; relief-60 13 (306,-315) 3 081; river 13 (720,176) 3 023; relief-60 49 (-471,-1355) 2 827; flat 11 (-637,352) 2 755; river 59 (-265,-722) 2 726; river 59 (623,-201) 2 697; flat 10 (-416,305) 2 691; flat 12 (1275,-49) 2 657; relief-60 13 (846,24) 2 633; relief-60 43 (45,-1263) 2 578; relief-3000c 6 (450,-22) 2 565; relief-3000 19 (-47,-423) 2 564; relief-60 41 (-410,-256) 2 554; flat 41 (-508,-336) 2 535; river 6 (-332,-133) 2 471; river 14 (-592,935) 2 470.
- **No cut, beside the seven above:** river 11 (-664,-778) 15 902; relief-3000 7+c (546,748) 15 312; river 23 (-327,269) 15 152; river 63 (-431,-814) 15 029; relief-3000 30 (-83,-2) 14 820; river 7 (-264,335) 14 692; relief-60 21+c (-592,-281) 14 419; river 49 (101,-391) 14 161; relief-3000 22 (-812,-488) 13 800; river 77 (-1091,111) 13 556; relief-3000 14 (482,-695) 13 448; river 73 (390,-1129) 13 171; river 6 (-1315,-132) 12 966.

## 4. Speed of sheet.py
- 300 S8 towns now take 55 s with four processes and nothing else heavy running. The old code took 75 s with four processes, in a separate run while other load was on.
- Same figures: with the speed change alone, 170 towns were identical in every measure.
- Final code against the old code on all 300: only 11a (47 towns), 11h (134, places added) and relief-3000 30 (11b and 11g, the market square) differ. All of these are the mends above.

## 5. No row of its own in the queue (docs/M0-FIX-QUEUE.md, searched)
1. The stop test asks no length: long strips, rows along the wall and loose groups over 7 000 m2. Q250 speaks only of the depth ends; Q314 and Q342 ask for the rows and groups, not their block size.
2. Courts up to 35 378 m2 after one slide. Q270 is about the inside of blocks; Q65 (done) is about faces above that bound.
3. Rows along the wall and small parts with no street at all (11e, 34 blocks). Q314 asks for a lane to every patch, but no row says it is missing.
4. Slivers between given streets (11f). Q291 covers only the cutter's own floor.
5. Blocks with no land (11h). Harmless; class 3 at most.

**Rows that need a new state:**
- **Q220:** its cure leaves everything under the bound, 531 places and 56.3 ha.
- **Q305 / Q280:** add relief-3000 9 and flat 40, the first on flat ground.
- **Q250:** 5.06 % over 300 towns against the 4.87 % that was ruled on.

## Files
- /home/user/maps-architecture/tools/session/towns/: blocks.py (new), measures.py, sheet.py, test_measures.py, town.mts, README.md
- /home/user/maps-scratch/waves/fault-sheet/: blocks.md (one page), blocks-by-cause.md (all tables and the largest), tableB.md (whole sheet, 300 towns), rowsB/ (300 rows, up to date)
- /home/user/maps-scratch/blockland/: the six towns laid again with `land`, and their script