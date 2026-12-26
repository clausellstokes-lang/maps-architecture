# The fault sheet: what is wrong on whole towns, counted

Lay the towns, then print the table. Python needs shapely.

| command | does |
|---|---|
| `lay.sh <worktree> <raw folder> <processes> <list> [six or full]` | lays a list of towns (`towns300.txt`: S1 to S6; `towns40.txt` with `full`: to S8), one JSON line a town; resumable |
| `towns-last.txt` | the 300 towns of THE LAST CHECK of M0 (ledger row J922): the families of `towns300.txt` in the same shares and order, seeds from 5001 on, on which no round was tuned; `--compare` pairs by town, so the two tables are read side by side, family by family |
| `python3 sheet.py <raw folder> <out folder> [--jobs N]` | measures each town, writes one small row a town, prints the table as markdown (300 towns to S8: about a minute with four free cores) |
| `python3 sheet.py --compare <out folder A> <out folder B>` | two runs side by side, paired by town: totals, the towns that gained a fault and those that lost it |
| `python3 sheet.py --town <name> <out folder>` | every hit of one town, with its place in metres from the market |
| `python3 draw.py <raw folder> <out folder> <town> …` | draws the whole map of each town, 1 400 px; `--near` before the folders: the town alone with the ground round it |
| `python3 draw.py --crop <raw folder> <out.png> <town> <x m> <y m> <half width m>` | draws a piece at a larger scale, with the same coordinates |
| `python3 blocks.py <raw folder> [--jobs N]` | towns to S8: blocks over 7 000 m2, bare land and courts, told by cause, by the quarter's kind and by shape, and the twenty largest of each |
| `python3 test_measures.py` | proves each measure on a made town without the fault and with it |

Before laying, copy `town.mts` (here) and `../seat/cmp.ts` to `plat/bench/fr/` of the worktree. A town's name is its kind and seed; `-30x6` is the small river frame (30 ha, 6 ha walled); `c` at the end of a kind is the `coarse` river.
A row is made anew only when its raw file or the measures (`geom.py`, `measures.py`) have changed. `compare` warns when two runs were measured by different code.

**The files.** `geom.py` reads a raw line into metres; `measures.py` holds one function a measure; `sheet.py` runs them and prints; `test_measures.py` proves them; `town.mts` lays one town; `draw.py` draws towns with metres from the market along the edges, no faults and no measures on them, for readers who shall look without being told where.

**How to read the table.** A cell is towns with the fault / towns measured. A town with nothing to measure (no river, one wall) is not in the denominator. A town without a map counts under 1 and nowhere else.
A field that a line lacks makes the town "not measured", which a line under the table tells; it is never a zero. A measure that breaks on a town is told in capitals and counts nowhere.
Measures 3c, 5a, 5c, 9b and 13q leave the small frame out of the towns and the total: a town of 6 ha has them by its size. Its own column shows it. 10h, 11g, 11l, 13b and 13u are lawful outcomes and stand as figures under the table, as do the failures and the rows that do not hold in each run's own report (measure 1).
Total is the sum, or the greatest or the least where a sum says nothing. Places are metres from the market, east and north; (0, 0) stands for a hit that has no place of its own (a count, an area).

**Fields.** `town.mts` here writes more than the one in `../seat/`; its lines carry `"sheet":2`. A line without that mark was laid by an older one. To find them: `grep -L '"sheet":2' <raw folder>/*.jsonl` (a town that threw has no mark either and need not be laid again).
Added: `plaza`, `bridges`, `gatesAll`, `asked1`, `rivers`, `riverLimitM`, `stagesHa`, `regimes`, `slopes`, `netx`, `loose`, `longBridges`, `s6rep`, `perimeter`, `quarters`, `disRings`, `l1open`, `fails`, `rows`, `junctions`, and `id` and `seeds` on the blocks of S8; later `land` on those blocks (the further parts and the halves, each with its edge) and `eLo`, `eHi` on a quarter's line of S8 (its block depths in cm). A line without `land` is read by the quarter's sum (11a, below).

## The measures

1, no map: a stage refused, the run threw, or the process died; the stage, the code and the text stand under the table. 12, the seconds of each stage, have no threshold; they are of a machine under load.

"Made" is the small made town of `test_measures.py`, where no real town of the run has the fault (or none is free of it). Every measure is proved there, both ways. Of the real towns named, those with the fault were looked at on a picture but for 2a, 2b, 4a, 4b, 5b, 8d (road ends only), 10a, 10c, 10g, 11h, 13j and 13u, which were read by their figures (2a, 4a and 4b agree with the towns the queue names in Q380 and Q377); the towns without it are ones the sheet reads as sound, of which river 13, river 20, river 9 and flat 20 were looked at.

| no | name | what it counts | threshold | queue | a town that has it | a town that has not |
|---|---|---|---|---|---|---|
| 2a | market square in the water | The share of the market square that lies in water. | any | Q380 | river 38 (its middle), relief-60 23 | river 13 |
| 2b | market square on the bank | How far the square stands from the water; nearer than 10 m there is no room for a row of houses or a quay (own limit). | under 10 m | Q380 | river 47 | river 13 |
| 2c | market square at the first wall | How far the square stands from the first wall; nearer than 60 m there is no room for a block and the strip behind the wall (own limit). | under 60 m | - | relief-60 47 at the river gate | flat 16 |
| 3a | gate with no street to the square | Main gates from which no street, main or side, leads to the market square without leaving that gate's own wall. | any | Q380 | river 11, relief-60 38 (a river parts the square from its roads) | flat 16 |
| 3b | two gates of one wall too near | Pairs of main gates of one wall that stand nearer than 60 m to each other. | under 60 m | Q299 | relief-3000 12 at (401, -851) | flat 16 |
| 3c | gate on a corner that juts out | Main gates where the wall turns outward by more than 10 degrees, read over arms of 70 m as the wall's own rule reads it. | over 10 degrees | Q325 | relief-60 1 at (-463, 1369) | flat 16 |
| 3d | gate off the wall's line | Main gates that do not stand on their wall's line. | over 0.5 m | Q354 | made | flat 16 |
| 3e | fewer gates than asked | Main gates that a wall asks for and does not have. | any | Q300, Q370 | relief-60 44 (7 asked, 5 stand), river 62 | flat 16 |
| 4a | river wall: no gate at a bridge | Walls that a river bounds, with no main gate within 150 m of a road's crossing of that river that begins within 120 m of the wall. | any | Q371 | relief-60 13, 16 | river 13 |
| 4b | river wall: no road over the river | Towns whose wall a river bounds and where no street or road crosses that river anywhere on the map. | any | Q377 | relief-60 13, 16 | river 13 |
| 4c | river wall: no town beyond the river | Towns whose wall a river bounds and a road crosses, with less than 1 ha of town on the far bank (own limit). | under 1 ha | Q367 | relief-60 44 | river 13 |
| 4d | wall crosses the river at a slant | Water gates longer than one and a half times the river's width there (the shortest chord through the gate's middle and its quarters). | over 1.5 of the river's width | Q365 | made | river 20 |
| 4e | wall crosses the river twice in a short way | Two water gates of one wall that follow each other within 400 m of wall. | under 400 m | Q378 | relief-60c 20 | river 20 |
| 5a | two walls side by side | Metres of a later wall that run nearer than 150 m to the wall before it without sharing its line, in runs of 200 m or more, each with its full length; a run may begin where the two part from a shared line. | under 150 m for 200 m or more, no shared line | Q341 | relief-60 1 (1 335 m at 11 m) | flat 16 |
| 5b | waist between two walls | Short places, under 200 m, where a later wall comes nearer than 150 m to the one before it; the law lets them stand, so they are told apart. The short way in which a wall parts from a shared line is no waist. | under 150 m for less than 200 m | Q341 | river 1 | flat 16 |
| 5c | piece between two walls too small | Pieces of land between two walls (parted by a shared line; a river does not part them) of less than 7 ha. | under 7 ha | Q341 | river 6 30x6 | flat 16 |
| 5d | piece between two walls without a gate in and out | Pieces between two walls that lack a gate of the inner wall or a gate of the outer wall on their edge. | any | Q341 | made | river 20 (a river parts the piece, a road joins it) |
| 6a | wall corner at a gate | Corners of a wall over 60 degrees within 40 m of one of its gates. | over 60 degrees | Q265, Q325 | relief-60 15 at (914, 266) | flat 16 |
| 6b | wall corner at a river | Such corners within 40 m of water or of a water gate. | over 60 degrees | Q358 | relief-60c 20 | flat 16 |
| 6c | wall corner on a hill side | Such corners on ground of 10 per cent slope or more (read over 30 m). | over 60 degrees | Q268 | made | flat 16 |
| 6d | wall corner where it joins the older wall | Such corners within 200 m of the point where a later wall leaves or meets the line it shares with the older one. | over 60 degrees | Q341 | flat 8 at (306, 513) | flat 16 |
| 6e | wall corner without a cause | Such corners with none of these causes near. | over 60 degrees | Q333 | relief-60c 11 at (-723, 434) | flat 16 |
| 7a | two main roads side by side | Metres a main road keeps within 45 m of another; 120 m about a point they share and 150 m about the market are left out. Each piece is asked on its own; the total counts ground once. | under 45 m for over 150 m | Q369, Q382 | river 20 (1 899 m at 22 m) | flat 16 |
| 7b | two main roads near each other | Metres a main road keeps within 130 m of another; 300 m about a point they share and about the market are left out. Each piece is asked on its own; the total counts ground once. | under 130 m for over 400 m | Q369, Q267 | river 20 | flat 16 |
| 7c | main road ends short of the map's edge | Loose ends of main roads that stop 1 to 100 m before the map's edge. | 1 to 100 m | Q340, Q362 | relief-60 18 at (-2463, 846) | flat 16 |
| 7j | main road ends in the open or at a wall | Loose ends of main roads in the middle of the map: no street goes on from there (a gate cut off from the square is mostly the cause). | over 100 m from the map's edge | Q380 | relief-60 38 at (220, -464) | flat 16 |
| 7d | two main roads cross without a junction | Places where two main roads pass through each other and the map keeps no junction. | any | Q301 | made | flat 16 |
| 7e | main road goes far round | Main roads over three times as long as the straight line between their ends. | over 3 times the straight line | Q351, Q361 | relief-3000 28 | flat 16 |
| 7f | main road passes a wall off a gate | Places where a main road goes from one side of a wall to the other and no gate of that wall stands there. | any | Q285, Q359 | relief-3000 10 at (165, -760) | flat 16 |
| 7g | main road at a wall's foot | Metres of main road within 45 m of a wall and more than 100 m from every gate of that wall, in pieces of more than 30 m. | within 45 m for over 30 m | Q344, Q368 | relief-60 15 (587 m) | flat 16 |
| 7h | main road over water off a bridge | Metres of main road over water where no bridge lies. | over 1 m | Q381 | made | river 13 |
| 7i | main road runs along the map's edge | Metres a main road runs within 60 m of the map's edge, counted back from its end there (beside the order's list). | within 60 m for over 150 m | Q340 | river 21 at (327, -2500), flat 9 | flat 16 |
| 8a | side street through a wall | Places where a side street goes from one side of a wall to the other and no gate stands there. | any | Q345 | made | flat 16 |
| 8b | streets not joined to the square | Streets, side or main, from which no way at all leads to the market square, told by the group that hangs together; the amount is the number of streets. | any | Q380 | river 11, river 47 (four groups, 97 streets) | flat 16 |
| 8c | dead end too short | Side streets' loose ends that lie less than 12 m from the nearest fork, walked over every way the dead end is made of. | under 12 m | Q310 | flat 1 at (-836, 1469), relief-60 44 at (-1245, 59) | flat 23 |
| 8d | two streets share a stretch without a junction | Stretches that two streets, side or main, have in common where an end of the stretch is no junction. | any | Q363, Q372 | flat 22 at (254, -978) | flat 16 |
| 9a1 | land of stage 1 off what was asked | Land of stages 1 to 1 held against asked, as the stage records it (a wall that shares a line: what the wall holds). | over 3 % | - | made | flat 16 |
| 9a2 | land of stage 2 off what was asked | Land of stages 1 to 2 held against asked, as the stage records it (a wall that shares a line: what the wall holds). | over 3 % | Q341 | flat 8 | flat 16 |
| 9a3 | land of stage 3 off what was asked | Land of stages 1 to 3 held against asked, as the stage records it (a wall that shares a line: what the wall holds). | over 3 % | Q367, Q375 | made | flat 16 |
| 9b | land inside a wall off what was asked | The dry land inside each wall, read from the finished map, against the land of its stages. | over 3 % | Q341 | flat 8 | flat 16 |
| 9c | too little town outside the last wall | The share of the town's land that stands outside its last wall, read from the quarters. | under 25 % of the land | Q343 | made | flat 16 |
| 9d | open land shut in by a wall | Dry land inside the last wall that belongs to no quarter, strip or square: the open country's by its record. | over 100 m2 | Q364 | made | flat 16 |
| 9e | island of town | Pieces of town more than 50 m from the rest, that are no planned loose group; the water on the straight way between two pieces does not count, the banks do. | over 50 m from the rest | Q375 | made | river 9, river 62 (suburbs over the river are no islands) |
| 9f | open land ringed by town | Open land outside the walls with town all round it. | over 1 000 m2 | - | made | flat 16 |
| 9g | part outside the wall without a road | Pieces of town outside the last wall that no street joined to the network touches (within 10 m). | any over 60 m2 | Q367, Q376 | relief-60 15 at (137, 42), river 62 at (428, -440) | flat 16 |
| 10a | number of quarters off the law | Quarters inside the last wall against the count law's number. | more than 1 off | Q217 | river 8 30x6 | flat 16 |
| 10b | quarter too large | Quarters inside the last wall above the band's top (1.5 times the land for each quarter of the law). | over 1.5 of the mean | Q217 | river 79 at (-470, -11), river 47 at (-288, 154) | flat 54 |
| 10c | quarter too small | Quarters inside the last wall under the band's foot (0.5 times the land for each quarter); gate wards may be small by the law. So may castle, bridgehead and riverbank wards, which a line does not name for certain: the count may be a little high. | under 0.5 of the mean, gate wards aside | Q217, Q306 | flat 13 | flat 16 |
| 10g | quarter outside the wall too large | Quarters outside the last wall of more than the band's top and foot together, the limit Q376 reads them by. | over 2 times the mean inside | Q376 | river 31 at (-1523, -877) | flat 20 |
| 10d | scrap that is a quarter | Quarters, inside or outside, of less than 1 000 m2. | under 1 000 m2 | Q306 | river 38 at (-28, -22) | flat 16 |
| 10e | land that no quarter owns | Dry land inside the last wall and the town's outline that no quarter, strip or square holds, and the pieces S6 itself reports as owned by none. The parts it leaves open outside the wall are 10h. | any over 60 m2 inside the wall | Q364, Q376 | made | river 13 |
| 10h | land left open outside the wall | Parts of the outline outside the last wall, too small for a quarter of their own, that the law leaves to the open land. | none | Q376 | relief-60 15 (0.62 ha) | flat 14 |
| 10f | quarter in two parts | Quarters whose land does not hang together: two parts or more that share no side. | any part over 60 m2 | - | made | flat 16 |
| 11a | land that no block holds | Land of a quarter that no finished block holds and that is no street, lane, square or water (1 m to spare on each), in pieces wider than 6 m; and blocks the cutter gave up. A further part of a block that the cutter did record is no bare land. | over 200 m2 | Q220, Q280, Q286, Q305 | river 31 at (525, -829), relief-60 50 at (-61, -302) | flat 1 |
| 11b | block too large | Blocks over 7 000 m2, those in rows along the wall and in loose groups aside. | over 7 000 m2 | Q286, Q305 | river 27 at (-141, -832) | river 1 30x6 |
| 11c | block too large, row along the wall | The same among the blocks outside the last wall that lie wholly within 75 m of it. | over 7 000 m2 | Q314 | river 14 at (399, 591) | flat 1 |
| 11d | block too large, loose group | The same among the blocks of the loose groups. | over 7 000 m2 | Q342 | river 5 at (-1160, 173) | flat 1 |
| 11e | block without a street | Blocks whose edge no street, lane or square touches (2 m beyond the street's own half width; a lane of the cutter's counts as 6 m wide). | over 2 m from any street edge | - | river 34 at (-700, 16) | flat 1 |
| 11f | sliver of a block | Blocks of less than 60 m2; a block recorded with no land at all is told under 11h. | under 60 m2 | Q291 | flat 8 at (1265, 608) | made |
| 11g | block that keeps its court | Blocks the cutter left whole because no cut was lawful (told as court), which the law allows; those over 7 000 m2 stand under 11b to 11d. | none | Q270 | flat 1 at (116, -91) | made |
| 11h | block recorded with no land | Blocks whose recorded edge holds no land: pieces between streets that the streets' own widths cover whole. | any | Q286 | river 11 at (68, 218) | flat 8 |
| 11i | land in blocks too large | The share of the block land that blocks over 7 000 m2 hold, rows along the wall and loose groups aside. A block with a back lane or an alley through it is one block. | over 5 % | Q250, Q305 | relief-3000 6 | river 27 |
| 11j | land in blocks too large, rows along the wall | The same among the rows along the wall (the blocks of 11c). | over 5 % | Q314 | flat 40 | flat 1 |
| 11k | land in blocks too large, loose groups | The same among the blocks of the loose groups. | over 5 % | Q342 | relief-3000 21 | flat 1 |
| 11l | block land left uncut | Land of the blocks for which no cut was found: courts, which the law allows, and faces the cutter gave up. The stage's own record calls it residue. | none | Q250, Q305 | relief-60 24 (a court of 2.4 ha at (366, 25)) | made |
| 13a | main road zigzags at a gate | Main gates with two or more bends of over 45 degrees, or one of over 75, on their main roads within 100 m of the gate, both sides of the wall taken together. A bend is read over arms of 10 m; the one at the gate itself counts. | two bends over 45 degrees or one over 75, within 100 m | Q285, Q288 | relief-60c 3 (235, 263), relief-60 37 | made |
| 13b | main road bends away from gates | The same bends more than 200 m from every gate, 30 m from every bridge and 30 m from the square: the rate to hold 13a against. | none | Q288 | river 64 (-626, -471) | flat 28 |
| 13c | main road bends at a bridge | Bridges whose main road bends by more than 45 degrees within 30 m of either end of the deck (which the road's class lets no approach do). | a bend over 45 degrees within 30 m | - | relief-60 42 (-386, 10), river 42 (-344, 260) | made |
| 13d | main road hooks at the square | Ends of main roads at the market square where the road turns by more than 60 degrees in its last 20 m: the last piece runs beside the square's edge to its corner. | over 60 degrees within 20 m | - | river 4 (all five), flat 3 (-12, -42) | relief-3000 18 |
| 13e | main road on the wall's line beside its gate | Pieces of over 25 m in which a main road keeps within 8 m of a wall's line, 20 to 100 m from a gate of it (beyond 100 m 7g reads). | within 8 m for over 25 m | Q344, Q359 | relief-60 47 (1001, 351), relief-3000 28 (-947, -87) | flat 28 |
| 13f | main roads part at a narrow angle | Forks of main roads where two of them leave nearer than 30 degrees to each other, read over 20 m (the design's least crossing angle). | under 30 degrees | Q301, Q382 | flat 16 (-465, -239), relief-60c 23 | flat 28 |
| 13g | main road dead straight | Pieces of main road of 500 m, one after the other, that keep within 3 m of the straight line between their ends. | 500 m within 3 m of one line | Q285, Q288 | river 26 (-642, 24), flat 1 | relief-3000 18 |
| 13h | gate whose road runs to the next gate | Main gates whose way inward by main roads passes within 30 m of another gate of the same wall: the road comes in at one and runs along inside to the next. | within 30 m of it | Q299, Q330 | relief-3000 25 (401, 168), relief-3000 3 (81, -417) | flat 28 |
| 13i | gate's road winds inside its wall | Main gates whose way by main roads to the square (from a later wall: to the nearest gate of the older one by road) is over twice the straight line to the nearest such place, and over 150 m longer. | over twice the straight way | Q285, Q361 | relief-3000 28, flat 3 (-568, 470) | flat 28 |
| 13j | long wall without a gate | Stretches of a wall between two gates that follow each other, of more than 1 200 m; what lies within 100 m of water is not counted (own limit). | over 1 200 m, the river front aside | Q300, Q370 | relief-3000 18 | flat 28 |
| 13k | houses outside against a shared wall | Metres of the older wall that serve the later one too and have houses close outside (within 45 m, no water between), where that comes to more than 300 m a town: the later wall leaves them out. | over 300 m | Q341 | flat 8 (-105, 400), river 62 | made |
| 13l | river widens at a step | Places where a river is over 1.6 times as wide 60 m on, with 60 m of steady width on either side (the bank to the bank over against it, read each 15 m, the map's edge aside). | over 1.6 times within 60 m | Q281, Q294 | relief-60 17 (-1582, 57), river 39 | river 26 |
| 13m | river drawn in steps of 45 degrees | The share of the banks, read each 40 m, that runs within 3 degrees of the grid's eight directions, where it is over a third; chance gives 13 per cent. | over a third of its banks | Q123 | relief-60 13, 25, 42 | river 26 |
| 13n | walled land far from a street | Dry land inside the last wall more than 200 m from every main road, side street and the square. The back lanes of S8, which the pictures draw as gaps alone, do not count as streets (own limit). | over 200 m from any, pieces over 1 000 m2 | - | relief-60c 31 (726, 347) | made |
| 13o | walled land without a street | Pieces of land inside the last wall, parted by water, that no street joined to the main roads touches. | any over 1 000 m2 | Q377 | relief-60 13 (-383, -404) | river 62 |
| 13p | suburb that stands off the wall | Broad parts of town outside (over 5 ha, what is wider than 50 m) with more than 80 m of open land to the last wall and to every broad part that does reach it; water between does not count. | over 5 ha, over 80 m of open land | - | relief-3000 22 (-1157, -897) | river 59 (its far suburb lies over the river) |
| 13q | town cut off along the map's edge | Metres of the town's outline that keep within 60 m of the map's edge. | within 60 m for over 40 m | - | relief-60 52 (-190, 2478) | flat 1 |
| 13r | suburb too thin for houses | Metres of main road that run through town outside the wall which is under 20 m wide, the road's own 8 to 12 m among them. | under 20 m wide along 40 m of main road | - | flat 28 (-438, 1292), relief-60 43 | relief-60 17 |
| 13s | hamlet's lane cuts across a suburb | Lanes of the loose groups that run for more than 30 m through other quarters on their way to the road. | over 30 m | Q342 | river 70 (-143, 1039), relief-60 45 | relief-60 17 |
| 13t | block too thin | Blocks of over 60 m2 that are nowhere 12 m thick (no circle of 12 m fits in). | under 12 m, over 60 m2 | Q291 | flat 2 | made |
| 13u | blocks in the core larger than in the suburbs | The middle block inside the first wall over the middle block outside the last one, rows along the wall and loose groups aside. | over 1.5 times, middle block | Q250 | relief-60 17 | made |
| 13v | river's bank bends to a point | Places where a river's bank turns by more than 90 degrees, read each 5 m over arms of 30 m, 60 m or more inside the map's edge: a corner in place of a bend. Places within 100 m of each other are one. | over 90 degrees over arms of 30 m | Q281 | river 1 (-906, -710), relief-60 17 (-1389, 332) | river 26 |

## What to keep in mind

- **Own limits**, set here and by no order: 2b (10 m), 2c (60 m), 4c (1 ha), 6 (arms of 15 m, 25 m), 7f and 8a (50 m), 7g (pieces over 30 m, 100 m about a gate left out), 9d to 9g and 10d to 10f (the least areas), 11a (200 m2), 11e. 7i, 7j, 10d, 10g, 10h, 11g and 11h stand beside the order's list.
- **4a to 4c** read which river bounds the walls from the town's own report (`rivers`, roles `wide`, `piece`, `first`), and only for walls that run within 100 m of it for 150 m or more. A river of role `near`, which the walls cross or which runs through the town (river 38, 47; relief-60 23, 38; relief-60c 23), bounds no wall and is not in the denominator.
- **5a**: A run of 200 m or more counts with its full length also where it begins at a shared line. In the small frame both walls stand within 150 m all round by their size, so every two-walled town there has 5a and 5c; 3c and 9b fire there for the same reason (a wall of 140 m radius turns 28 degrees over two arms of 70 m).
- **6**: a corner is read over arms of 15 m, and corners within 25 m of wall are one. The cause is what stands near the corner, asked in this order: the joint of two walls (200 m), a gate (40 m), water (40 m), steep ground (10 per cent). It is a place, no proof of cause.
- **7a, 7b, 7g** ask the threshold of each single piece, on both sides of the walls; the first road in a pair is measured. A hit's text has the piece's length, the total counts ground once where three roads run together. A pair under 7a is mostly under 7b as well.
- **7f, 8a**: passages of one road through one wall within 50 m of road are one place.
- **8b** starts at the market square. 3a names the gates of the same towns, and also gates whose road reaches the square only by leaving their wall.
- **8c** says in the text when the end is cut off by the edge of the town: there two streets meet a few metres before the edge and both run on to it. The others are spurs past a junction inside the town.
- **9a** reads the stages' own records, with the loose groups' land added to the last; **9b** reads the finished wall. 9a holds the land against what the stage itself asks after it has restated it, which on a few towns (relief-60 8, relief-60c 8, river 8, river 62) is about 5 per cent above the first figure (`stagesHa`), which 9b reads.
- **9e**: the water on the way between two pieces does not count, so a suburb at the bridge is no island; a piece far down the same bank is one.
- **10e** and 9d are 0 by the way S6 is made; they guard it. What S6 leaves open outside the wall is 10h.
- **10b, 10c** read the quarters inside the last wall, the ones the law counts; 10g those outside. 10b says in the text whether one piece of land between streets is over the band alone, or smaller pieces were put together; the law lets a small quarter join a neighbour also when the two pass the top.
- **11a** finds bare land between the streets. A block does mostly stand on another part of the same land: a street ends a few metres short of the next, the two sides are one face, and its road edge falls into two parts (Q220). The cutter records a further part only from the square of the quarter's least block depth up; the smaller ones are on no map. A line laid before the field `land` lacks the recorded ones; there the quarter's sum (`built`) tells how much they hold, and its largest pieces up to that sum are taken as recorded (six towns laid again with the field: the same pieces).
- **11l and 11a are two things.** 11l is land that is a block and was not cut (what older reports call uncut); 11a is land that is no block at all. The faces given up stand in both.
- **11j, 11k** read few blocks a town, so one large block makes a high share; `blocks.py` tells the share of all towns together.
- **11e**: a line does not say how wide the cutter's lanes are; 6 m is taken.
- Not measured: the place of a gate that was asked and is not there (3e has a number only); the place of a block without land where no bare piece between the streets answers to it (11h).
- **13a to 13v** are kinds that readers of sixty drawn towns named and no older measure counts. All limits in 13 are own ones but these: 13c and 13d stand on the least radius of a main road, 13f on the least crossing angle of 30 degrees (docs/ARCHITECTURE.md section 4.3).
- **13a, 13b**: a bend is read over 10 m each way, so a corner rounded over 30 m is none. 13b is the same reading far from gates, to hold the rate against. The metres of a road that two gates share count twice in the rate, its bends once.
- **13e** begins 20 m from the gate, because a road that goes through a wall at a flat angle is near it there by nature; a road that touches the wall for less than 25 m is not told (relief-60 37, 20 m).
- **13h, 13i, 13j** read main roads alone. On the 3 000 m hills nearly every town has them. 13i leaves out a gate without any main road to the square: that is 3a.
- **13l** needs 60 m of steady width on both sides of the step; a notch or a lump of the bank is not seen.
- **13n**: the design asks side streets inside the walls to keep 160 m apart at city size and names no greatest distance (docs/ARCHITECTURE.md section 4.4: 120, 160, 200 m). Where no street lies within 200 m, another would fit and keep that distance. The limit is an own one.
- **13o** counts a street as joined when any main road hangs on it, also one cut off from the square (that is 8b).
- **13p** asks open land to the next broad part, so a chain of broad parts that reaches the wall hides a mass that stands off (relief-3000 23, its east side), and so does a mass that reaches the wall at one end alone (relief-3000 3, relief-3000 28).
- **13r** takes the whole width, road and both sides. A strip that is thin on one side alone (river 54 at (-1120, 1637)) is not seen.
- **13u** and 11: a quarter's kind and wealth set its block size, so a coarse core is lawful.

## Beside the sheet

- `pieces-no-cut.py`: lists the blocks over 5 000 m2 that no cut was found for (paths of the raw folder and the output stand in the file).
- `trace-s5c.mjs`: listens to the growth of streets in memory and changes no file: `TRACE=<out.json> node ... --import tsx --import <this file> fr/town.mts ...`. It writes every seed and every judged step with its place and verdict.
- `trace-parts.py`: joins such traces with the parts of measure 9g and tells for each whether a step was ever tried there (paths and towns stand in the file).
