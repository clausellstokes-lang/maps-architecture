# What is still wrong on 300 whole towns

300 towns to S8 on tree 5c2905ac (new block cutter), and the same to S6 on tree 260b53dd. All give a map in both. Three readers looked at sixty without knowing the sheet and found none without a fault (`looks/`).
What they named was sorted: counted already, asked for by the law, or new. The new kinds are measures 13a to 13v.
Half the relief-60c towns and all ten of relief-3000c have the walls of their twin, so read the shares by family: [first run](table-before-s6.md), [second run](table-whole-s8.md).

## 1. The second run

"Towns" is towns with it / towns measured. No town has the faults 1, 3d, 4d, 5c, 5d, 6c, 7d, 7h, 8a, 9a1, 9a3, 9c, 9d, 9e, 9f, 10e, 10f. Thresholds are in brackets; every row, by family, is in the two tables above.

| no | fault (threshold) | towns | total | worst town |
|---|---|---|---|---|
| 2c | market square at the first wall (under 60 m) | 20 / 300 | least 0.49 m | river-7-30x6 (0.49) |
| 3a | gate with no street to the square (any) | 10 / 300 | 32 gates | relief-60-38 (7) |
| 3c | gate on a corner that juts out (over 10 degrees) | 22 / 280 | 33 gates | relief-60-1 (4) |
| 3e | fewer gates than asked (any) | 30 / 300 | 93 gates | relief-3000-16 (7) |
| 6d | wall corner where it joins the older wall (over 60 degrees) | 15 / 300 | 37 corners | flat-8 (4) |
| 7a | two main roads side by side (under 45 m for over 150 m) | 52 / 300 | 82 878 m | relief-3000-21 (4 387) |
| 7b | two main roads near each other (under 130 m for over 400 m) | 77 / 300 | 240 328 m | relief-3000-21 (11 837) |
| 7c | main road ends short of the map's edge (1 to 100 m) | 19 / 300 | 19 ends | river-21 (1) |
| 7e | main road goes far round (over 3 times the straight line) | 40 / 300 | 84 roads | relief-3000-1 (5) |
| 7g | main road at a wall's foot (within 45 m for over 30 m) | 100 / 300 | 45 531 m | relief-3000-1 (2 328) |
| 7i | main road runs along the map's edge (within 60 m for over 150 m) | 77 / 300 | 20 353 m | flat-9 (751) |
| 8c | dead end too short (under 12 m) | 260 / 300 | 1 115 ends | relief-60-44 (18) |
| 8d | two streets share a stretch without a junction (any) | 13 / 300 | 13 stretches | flat-18 (1) |
| 9a2 | land of stage 2 off what was asked (over 3 %) | 14 / 300 | most 12.5 % | river-1-30x6 (12.5) |
| 9b | land inside a wall off what was asked (over 3 %) | 40 / 280 | most 6.38 % | flat-8 (6.38) |
| 9g | part outside the wall without a road (any over 60 m2) | 23 / 300 | 40 parts | river-62 (3) |
| 10b | quarter too large (over 1.5 of the mean) | 279 / 300 | 782 quarters | river-79 (6) |
| 10c | quarter too small (under 0.5 of the mean, gate wards aside) | 76 / 300 | 128 quarters | relief-3000-20 (5) |
| 10g | quarter outside the wall too large (over 2 times the mean inside) | 61 / 300 | 65 quarters | river-31 (2) |
| 11a | land that no block holds (over 200 m2) | 216 / 300 | 64.3 ha | relief-3000-9 (3.91) |
| 11b | block too large (over 7 000 m2) | 283 / 300 | 4 360 blocks | relief-3000-17 (31) |
| 11c | block too large, row along the wall (over 7 000 m2) | 134 / 300 | 192 blocks | relief-60-40 (4) |
| 11d | block too large, loose group (over 7 000 m2) | 179 / 245 | 362 blocks | river-5 (6) |
| 11e | block without a street (over 2 m from any street edge) | 29 / 300 | 41 blocks | relief-60-9 (3) |
| 11f | sliver of a block (under 60 m2) | 234 / 300 | 554 blocks | relief-3000-10 (9) |
| 11h | block recorded with no land (any) | 134 / 300 | 215 blocks | river-11 (5) |

Under ten towns (number: towns, the worst): market square in the water (2a: 5 of 240, river-38); market square on the bank (2b: 5 of 240, river-38); two gates of one wall too near (3b: 1 of 300, relief-3000-12); river wall: no gate at a bridge (4a: 5 of 37, river-1-30x6); river wall: no road over the river (4b: 5 of 37, relief-60-13); river wall: no town beyond the river (4c: 2 of 32, relief-60-44); wall crosses the river twice in a short way (4e: 2 of 11, relief-60c-20); two walls side by side (5a: 2 of 189, relief-60-1); waist between two walls (5b: 4 of 202, river-1); wall corner at a gate (6a: 9 of 300, river-9-30x6); wall corner at a river (6b: 2 of 300, relief-60c-20); wall corner without a cause (6e: 8 of 300, river-3-30x6); main road ends in the open or at a wall (7j: 6 of 300, river-47); main road passes a wall off a gate (7f: 3 of 300, relief-3000-10); streets not joined to the square (8b: 6 of 300, river-47); number of quarters off the law (10a: 2 of 300, river-8-30x6); scrap that is a quarter (10d: 2 of 300, river-38).

**Blocks over 7 000 m2** (bar: 5 % of the block land). Town blocks 5.06 %, 138 of 300 towns over the bar. Rows along the wall 9.8 %, loose groups 14.6 %, all 5.4 %. Causes, in `layout/src/infill/`:
the stop test asks a block's narrow side, never its length (`planner.ts:1335`); a further part of a face that is too small is dropped and stays bare (`plan/ladder.ts:1051`); a court is kept after one slide (`plan/ladder.ts:1017`).

## 2. What is new

![Twelve small pieces](new-kinds.png)

Paths are under `plat/packages/`. Places are metres from the market, east and north. The class is a proposal: 1 where over a third of the towns that can have it do, and not on the steep hills alone. A cause was read in the code, not tried.

**Class 1**

| no | kind | count | three towns | cause |
|---|---|---|---|---|
| 13a | main road zigzags at a gate, or makes a hard corner | 1 526 of 3 057 gates; 299 of 300 towns | relief-60c 3 (235, 263); river 26 (525, -497); flat 3 (219, -245) | four lattice points on either side of a gate are held, never smoothed: `layout/src/backbone/stage.ts:388`, `growth/mainRoads.ts:1339` |
| 13c | main road bends at a bridge | 46 bridges, 45 of 67 towns with one | relief-60 42 (-386, 10); river 42 (-344, 260); relief-60 12 (-188, -116) | deck ends are fixed; `backbone/route.ts:226` asks one far point alone; 25 of the 46 lie by a gate and its held points |
| 13d | main road hooks at the square | 355 ends, 213 of 300 towns | river 4 (-36, 31); river 57 (-45, 17); river 14 (34, 31) | the road starts at the lattice point nearest the corner, on whichever side (`siting/lattice.ts:165`); it is held (`backbone/smooth.ts:75`) |
| 13n | walled land over 200 m from a street | 620 ha, 150 of 300 towns | relief-60c 31 (726, 347); relief-60 16 (-219, 406); relief-3000 3 (-615, 289) | unknown; the design has a least spacing of streets (160 m) and no greatest; back lanes serve this land |
| 13s | hamlet's lane cuts across a suburb | 352 lanes, 183 of 245 towns | river 70 (-143, 1039); relief-60 45 (181, -933); river 30 (68, 820) | the lane runs straight to beyond the suburb (`growth/clusters.ts:493`); light |
| 13v | river's bank bends to a point | 105 places, 65 of 172 towns with water on the map | relief-60 17 (-1389, 332); river 1 (-906, -710); river 13 (-161, -492) | not traced; near Q281; light |
| 11b to 11d | long blocks never cut | 184 of 192 large rows, 350 of 362 large loose groups | relief-60 4 (648, 37); relief-3000 8 (-60, 475); river 46 (536, 119) | `infill/planner.ts:1335` |

Within 100 m of road from a gate a main road makes 7.0 bends over 45 degrees a km, from 100 to 150 m 1.1, beyond that under 0.1. The held stretch is about 100 m long.

**Class 2**

| no | kind | count | three towns | cause |
|---|---|---|---|---|
| 13i | gate's road winds inside its wall | 381 gates; all 40 towns on the 3 000 m hills, 32 others | relief-3000 15 (386, -331); relief-60 23 (184, -874); flat 3 (-568, 470) | hills: the price of slope and of turning back (`siting/course.ts`); near Q361 |
| 13h | in at one gate, inside to the next | 26 gates, 23 towns, 3 000 m hills alone | relief-3000 25 (401, 168); 3 (81, -417); 18 (907, 104) | unknown; near Q299, Q330 |
| 13e | road on the wall beside its gate | 89 places, 38 towns, 32 on the 3 000 m hills | relief-60 47 (1001, 351); flat 52 (-577, 85); relief-3000 28 (-947, -87) | likely the held points; the cure of Q344 leaves out the ground about a gate |
| 13j | over 1 200 m of wall without a gate | 85 stretches, 61 towns, 34 on the 3 000 m hills | relief-3000 3 (-524, 555); relief-60 15 (-826, 11); river 24 (-1087, 152) | hills: gates missing (Q300) |
| 13k | houses outside against a shared wall | 7.9 km, 12 of 202 towns | flat 8 (-105, 400); relief-60c 8 (-246, 385); river 62 (330, -429) | the later wall takes the older line (`growth/shared.ts`) |
| 13r | suburb too thin for houses | 5.5 km of road, 77 towns | relief-3000 5 (-820, -64); relief-60 43 (-1323, 83); flat 28 (-438, 1292) | unknown |
| 13m | river in steps of 45 degrees | 9 of 142 towns, relief alone | relief-60 13, 25, 42, whole course | the last try runs through the cells' centres (`site/src/hydro/trace.ts:453`) |
| 13l | river widens at a step | 19 of 240 towns | relief-60 17 (-1582, 57); river 1 (-1013, -535); river 39 (-2371, -1368) | the easing lets it (`hydro/params.ts:56`); see Q294 |
| 13f | main roads part under 30 degrees | 23 forks, 20 towns | relief-60c 23 (-649, -428); flat 16 (-465, -239); river 11 (63, 195) | what cannot be turned is only reported (`backbone/junctions.ts`) |
| 13o | walled land over the river, no street | 15.5 ha, 3 towns | relief-60 13 (-383, -404); relief-60c 20 (-52, -561); river 6, small frame (-51, -95) | no bridge (Q377) |
| 13p | suburb mass off the wall | 2 towns, at least | relief-3000 22 (-1157, -897); 18 (-1198, -785) | unknown |
| 13q | town cut off at the map's edge | 2 towns | relief-60 52 (-190, 2478); river 52 (-376, 2459) | town land ends inside the frame (`siting/levelset.ts:7`) |

Known, now counted: main road dead straight for 500 m (13g, 360 pieces, 191 towns; Q285, Q288); blocks under 12 m thick (13t, 1 253, 0.4 %; Q291).
Measured before, without a row of their own, class 2: town between wall and river without a street (9g: river 62 (428, -440), 4.9 ha); two streets that meet just before the town's edge (399 of the ends in 8c, 162 towns); the market at the first wall (2c, four full-size towns); blocks without a street (11e).

## 3. Between the two trees

Main roads lie as before on 296 towns, walls on 285. relief-60 8 and 38 and relief-60c 36 have another wall, by 25 to 81 m; the other twelve moved by 13 m or less. The river differs a little on 53 maps, by 3 of 1 955 ha. Side streets differ on ten towns.
No measure gains or loses more than three towns; the totals stay within 8 per cent but for 13l (21 to 19 places). No kind is cured and none is new. The first run has no blocks, so measure 11 has nothing to be held against.

## 4. What the sheet cannot see

- Suburbs like the arms of a star, hamlets like crosses, one bare market square, walls that swell at the gates: the law asks for them, or no limit is honest.
- A strip thin on one side of its road, side streets that cross at a narrow angle, a road that grazes the bank, a wall that stands a few metres in the river (relief-60 1 (250, -296)).
- Two gates whose roads meet again outside (relief-60 42); a suburb mass that reaches the wall by a neck or at one end alone (relief-3000 3, 23, 28), so 13p is a least count.
- The pictures draw no hills, bridges or water gates, and back lanes as gaps. "river" is a family's name.

## 5. Proposed for a ruling

1. May the held points at gates, bridges and the square be smoothed, with the passage through the wall alone kept straight (13a, 13c, 13d, 13e)?
2. Shall the stop test ask a block's length or area, also in rows and loose groups?
3. Is a walled part with back lanes alone served (13n)? If it is, 13n is no fault.
4. May houses stand outside a shared wall for 300 m and more (13k)?
5. Is the top of the quarters' band a bound? A merge may pass it as a last choice (`districts/grow.ts:413`), and 279 of 300 towns have such a quarter (10b).
6. Does a hill town need one short steep street to the market (13i)?
7. The middle block of the core is 2.1 times that of the suburbs (13u), as wealth and depth ask. Is that wanted?

## 6. Commands

In `tools/session/towns/`; its README has every measure.

```
lay.sh <worktree> <raw> 4 towns300.txt full
python3 sheet.py <raw> <rows> --jobs 4
python3 sheet.py --compare <rows A> <rows B>
python3 sheet.py --town relief-60-42 <rows>
python3 draw.py --crop <raw> out.png relief-60-42 -390 0 100
python3 test_measures.py
```

Lists: `pieces-no-cut-over-5000.tsv` (289 blocks no cut was found for), `blocks-no-street.tsv` (41), `edge-roads.tsv` (93 runs along the map's edge, with the stage that laid them).
