106 towns measured in 83 s
106 towns, 106 with a map. A cell is: towns with the fault / towns measured. A town without a map counts in line 1 alone.

| no | measure | threshold | queue | towns | total | worst town | first three | flat | river | relief-60 | relief-60c | relief-3000 | relief-3000c |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | no map | any | Q287, Q316 to Q318, Q355 | 0 / 106 | 0 towns | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 2a | market square in the water | any | Q380 | 1 / 74 | most 24.0 % of the square | river-47 (24.0) | river-47 | - | 1 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 2b | market square on the bank | under 10 m | Q380 | 1 / 74 | least 0 m | river-47 (0) | river-47 | - | 1 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 2c | market square at the first wall | under 60 m | - | 1 / 106 | least 59.2 m | river-23 (59.2) | river-23 | 0 / 32 | 1 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 3a | gate with no street to the square | any | Q380 | 3 / 106 | 6 gates | river-47 (4) | river-11, river-47, relief-3000c-10 | 0 / 32 | 2 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 1 / 10 |
| 3b | two gates of one wall too near | under 60 m | Q299 | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 3c | gate on a corner that juts out | over 10 degrees | Q325 | 5 / 106 | 6 gates | relief-60c-1 (2) | river-23, relief-60-15, relief-60c-1 | 0 / 32 | 1 / 33 | 1 / 20 | 1 / 10 | 0 / 1 | 2 / 10 |
| 3d | gate off the wall's line | over 0.5 m | Q354 | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 3e | fewer gates than asked | any | Q300, Q370 | 11 / 106 | 35 gates | relief-3000c-8 (6) | river-67, relief-60c-1, relief-3000-5 | 0 / 32 | 1 / 33 | 0 / 20 | 1 / 10 | 1 / 1 | 8 / 10 |
| 4a | river wall: no gate at a bridge | any | Q371 | 1 / 11 | 1 walls | relief-60-16 (1) | relief-60-16 | - | 0 / 3 | 1 / 4 | 0 / 4 | - | - |
| 4b | river wall: no road over the river | any | Q377 | 1 / 11 | 1 towns | relief-60-16 (1) | relief-60-16 | - | 0 / 3 | 1 / 4 | 0 / 4 | - | - |
| 4c | river wall: no town beyond the river | under 1 ha | Q367 | 0 / 10 | 0 | - | - | - | 0 / 3 | 0 / 3 | 0 / 4 | - | - |
| 4d | wall crosses the river at a slant | over 1.5 of the river's width | Q365 | 0 / 2 | 0 | - | - | - | 0 / 2 | - | - | - | - |
| 4e | wall crosses the river twice in a short way | under 400 m | Q378 | 0 / 2 | 0 | - | - | - | 0 / 2 | - | - | - | - |
| 5a | two walls side by side | under 150 m for 200 m or more, no shared line | Q341 | 0 / 71 | 0 | - | - | 0 / 19 | 0 / 24 | 0 / 13 | 0 / 9 | - | 0 / 6 |
| 5b | waist between two walls | under 150 m for less than 200 m | Q341 | 3 / 71 | 5 waists | river-1 (3) | river-1, relief-60c-13, relief-3000c-8 | 0 / 19 | 1 / 24 | 0 / 13 | 1 / 9 | - | 1 / 6 |
| 5c | piece between two walls too small | under 7 ha | Q341 | 0 / 71 | 0 | - | - | 0 / 19 | 0 / 24 | 0 / 13 | 0 / 9 | - | 0 / 6 |
| 5d | piece between two walls without a gate in and out | any | Q341 | 0 / 71 | 0 | - | - | 0 / 19 | 0 / 24 | 0 / 13 | 0 / 9 | - | 0 / 6 |
| 6a | wall corner at a gate | over 60 degrees | Q265, Q325 | 3 / 106 | 3 corners | relief-60-15 (1) | relief-60-15, relief-60c-1, relief-3000c-10 | 0 / 32 | 0 / 33 | 1 / 20 | 1 / 10 | 0 / 1 | 1 / 10 |
| 6b | wall corner at a river | over 60 degrees | Q358 | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 6c | wall corner on a hill side | over 60 degrees | Q268 | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 6d | wall corner where it joins the older wall | over 60 degrees | Q341 | 5 / 106 | 12 corners | flat-8 (4) | flat-8, river-23, river-31 | 1 / 32 | 2 / 33 | 1 / 20 | 1 / 10 | 0 / 1 | 0 / 10 |
| 6e | wall corner without a cause | over 60 degrees | Q333 | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 7a | two main roads side by side | under 45 m for over 150 m | Q369, Q382 | 13 / 106 | 20 426 m | relief-3000c-8 (3 996) | flat-8, river-9, relief-60-15 | 1 / 32 | 1 / 33 | 3 / 20 | 2 / 10 | 0 / 1 | 6 / 10 |
| 7b | two main roads near each other | under 130 m for over 400 m | Q369, Q267 | 25 / 106 | 60 193 m | relief-3000c-8 (8 840) | flat-8, flat-50, flat-54 | 3 / 32 | 4 / 33 | 4 / 20 | 6 / 10 | 1 / 1 | 7 / 10 |
| 7c | main road ends short of the map's edge | 1 to 100 m | Q340, Q362 | 6 / 106 | 6 ends | river-35 (1) | river-35, river-39, river-51 | 0 / 32 | 3 / 33 | 2 / 20 | 1 / 10 | 0 / 1 | 0 / 10 |
| 7j | main road ends in the open or at a wall | over 100 m from the map's edge | Q380 | 2 / 106 | 5 ends | river-47 (4) | river-11, river-47 | 0 / 32 | 2 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 7d | two main roads cross without a junction | any | Q301 | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 7e | main road goes far round | over 3 times the straight line | Q351, Q361 | 11 / 106 | 25 roads | relief-3000c-1 (5) | relief-3000-5, relief-3000c-1, relief-3000c-2 | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 1 / 1 | 10 / 10 |
| 7f | main road passes a wall off a gate | any | Q285, Q359 | 1 / 106 | 1 places | relief-3000c-10 (1) | relief-3000c-10 | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 1 / 10 |
| 7g | main road at a wall's foot | within 45 m for over 30 m | Q344, Q368 | 29 / 106 | 11 730 m | relief-3000c-1 (2 328) | flat-18, flat-29, river-9 | 2 / 32 | 7 / 33 | 7 / 20 | 3 / 10 | 1 / 1 | 9 / 10 |
| 7h | main road over water off a bridge | over 1 m | Q381 | 0 / 74 | 0 | - | - | - | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 7i | main road runs along the map's edge | within 60 m for over 150 m | Q340 | 31 / 106 | 7 640 m | river-21 (610) | flat-6, flat-12, flat-17 | 11 / 32 | 8 / 33 | 5 / 20 | 5 / 10 | 0 / 1 | 2 / 10 |
| 8a | side street through a wall | any | Q345 | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 8b | streets not joined to the square | any | Q380 | 2 / 106 | 119 streets | river-47 (97) | river-11, river-47 | 0 / 32 | 2 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 8c | dead end too short | under 12 m | Q310 | 98 / 106 | 431 ends | relief-60c-5 (12) | flat-2, flat-5, flat-6 | 31 / 32 | 31 / 33 | 18 / 20 | 8 / 10 | 1 / 1 | 9 / 10 |
| 8d | two streets share a stretch without a junction | any | Q363, Q372 | 4 / 106 | 4 stretches | flat-18 (1) | flat-18, river-21, river-25 | 1 / 32 | 2 / 33 | 1 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 9a1 | land of stage 1 off what was asked | over 3 % | - | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 9a2 | land of stage 2 off what was asked | over 3 % | Q341 | 1 / 106 | most 6.58 % | flat-8 (6.58) | flat-8 | 1 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 9a3 | land of stage 3 off what was asked | over 3 % | Q367, Q375 | 0 / 71 | 0 | - | - | 0 / 19 | 0 / 24 | 0 / 13 | 0 / 9 | - | 0 / 6 |
| 9b | land inside a wall off what was asked | over 3 % | Q341 | 11 / 106 | most 6.38 % | flat-8 (6.38) | flat-8, river-3, river-31 | 1 / 32 | 2 / 33 | 3 / 20 | 1 / 10 | 0 / 1 | 4 / 10 |
| 9c | too little town outside the last wall | under 25 % of the land | Q343 | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 9d | open land shut in by a wall | over 100 m2 | Q364 | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 9e | island of town | over 50 m from the rest | Q375 | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 9f | open land ringed by town | over 1 000 m2 | - | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 9g | part outside the wall without a road | any over 60 m2 | Q367, Q376 | 8 / 106 | 15 parts | relief-60-9 (3) | river-23, river-31, relief-60-9 | 0 / 32 | 2 / 33 | 3 / 20 | 3 / 10 | 0 / 1 | 0 / 10 |
| 10a | number of quarters off the law | more than 1 off | Q217 | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 10b | quarter too large | over 1.5 of the mean | Q217 | 105 / 106 | 303 quarters | river-79 (6) | flat-2, flat-5, flat-6 | 31 / 32 | 33 / 33 | 20 / 20 | 10 / 10 | 1 / 1 | 10 / 10 |
| 10c | quarter too small | under 0.5 of the mean, gate wards aside | Q217, Q306 | 23 / 106 | 34 quarters | river-47 (4) | flat-23, flat-26, flat-44 | 5 / 32 | 6 / 33 | 3 / 20 | 1 / 10 | 1 / 1 | 7 / 10 |
| 10g | quarter outside the wall too large | over 2 times the mean inside | Q376 | 23 / 106 | 25 quarters | river-31 (2) | flat-2, flat-17, flat-24 | 6 / 32 | 8 / 33 | 3 / 20 | 2 / 10 | 0 / 1 | 4 / 10 |
| 10d | scrap that is a quarter | under 1 000 m2 | Q306 | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 10e | land that no quarter owns | any over 60 m2 inside the wall | Q364, Q376 | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 10f | quarter in two parts | any part over 60 m2 | - | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 11a | land that no block holds | over 200 m2 | Q220, Q280, Q286, Q305 | not measured: these towns are laid to S6 | - | - | - | - | - | - | - | - | - |
| 11b | block too large | over 7 000 m2 | Q286, Q305 | not measured: these towns are laid to S6 | - | - | - | - | - | - | - | - | - |
| 11c | block too large, row along the wall | over 7 000 m2 | Q314 | not measured: these towns are laid to S6 | - | - | - | - | - | - | - | - | - |
| 11d | block too large, loose group | over 7 000 m2 | Q342 | not measured: these towns are laid to S6 | - | - | - | - | - | - | - | - | - |
| 11i | land in blocks too large | over 5 % of these blocks' land | Q250, Q305 | not measured: these towns are laid to S6 | - | - | - | - | - | - | - | - | - |
| 11j | land in blocks too large, rows along the wall | over 5 % of these blocks' land | Q314 | not measured: these towns are laid to S6 | - | - | - | - | - | - | - | - | - |
| 11k | land in blocks too large, loose groups | over 5 % of these blocks' land | Q342 | not measured: these towns are laid to S6 | - | - | - | - | - | - | - | - | - |
| 11e | block without a street | over 2 m from any street edge | - | not measured: these towns are laid to S6 | - | - | - | - | - | - | - | - | - |
| 11f | sliver of a block | under 60 m2 | Q291 | not measured: these towns are laid to S6 | - | - | - | - | - | - | - | - | - |
| 11h | block recorded with no land | any | Q286 | not measured: these towns are laid to S6 | - | - | - | - | - | - | - | - | - |
| 13a | main road zigzags at a gate | two bends over 45 degrees or one over 75, within 100 m | Q285, Q288 | 106 / 106 | 529 gates | relief-3000c-9 (11) | flat-2, flat-5, flat-6 | 32 / 32 | 33 / 33 | 20 / 20 | 10 / 10 | 1 / 1 | 10 / 10 |
| 13c | main road bends at a bridge | a bend over 45 degrees within 30 m | - | 14 / 23 | 14 bridges | river-11 (1) | river-11, river-23, river-31 | - | 6 / 10 | 4 / 6 | 4 / 7 | - | - |
| 13d | main road hooks at the square | over 60 degrees within 20 m | - | 81 / 106 | 132 ends | river-57 (5) | flat-2, flat-5, flat-8 | 24 / 32 | 27 / 33 | 16 / 20 | 7 / 10 | 1 / 1 | 6 / 10 |
| 13e | main road on the wall's line beside its gate | within 8 m for over 25 m | Q344, Q359 | 9 / 106 | 27 places | relief-3000c-1 (5) | relief-60-22, relief-3000-5, relief-3000c-1 | 0 / 32 | 0 / 33 | 1 / 20 | 0 / 10 | 1 / 1 | 7 / 10 |
| 13f | main roads part at a narrow angle | under 30 degrees | Q301, Q382 | 4 / 106 | 5 forks | river-11 (2) | river-11, relief-60c-5, relief-3000c-3 | 0 / 32 | 1 / 33 | 0 / 20 | 1 / 10 | 0 / 1 | 2 / 10 |
| 13g | main road dead straight | 500 m within 3 m of one line | Q285, Q288 | 68 / 106 | 132 pieces | flat-30 (4) | flat-6, flat-8, flat-12 | 23 / 32 | 23 / 33 | 14 / 20 | 6 / 10 | 0 / 1 | 2 / 10 |
| 13h | gate whose road runs to the next gate | within 30 m of it | Q299, Q330 | 8 / 106 | 8 gates | relief-3000-5 (1) | relief-3000-5, relief-3000c-1, relief-3000c-2 | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 1 / 1 | 7 / 10 |
| 13i | gate's road winds inside its wall | over twice the straight way | Q285, Q361 | 22 / 106 | 93 gates | relief-3000c-7 (12) | flat-12, river-3, river-30 | 1 / 32 | 4 / 33 | 5 / 20 | 1 / 10 | 1 / 1 | 10 / 10 |
| 13j | long wall without a gate | over 1 200 m, the river front aside | Q300, Q370 | 20 / 106 | 28 stretches | relief-3000c-3 (3) | flat-21, flat-24, river-39 | 2 / 32 | 2 / 33 | 5 / 20 | 2 / 10 | 1 / 1 | 8 / 10 |
| 13k | houses outside against a shared wall | over 300 m | Q341 | 4 / 71 | 2 960 m | river-23 (870) | flat-8, river-23, relief-60-15 | 1 / 19 | 1 / 24 | 1 / 13 | 1 / 9 | - | 0 / 6 |
| 13l | river widens at a step | over 1.6 times within 60 m | Q281, Q294 | 9 / 74 | 9 places | river-1 (1) | river-1, river-11, river-39 | - | 5 / 33 | 1 / 20 | 1 / 10 | 0 / 1 | 2 / 10 |
| 13m | river drawn in steps of 45 degrees | over a third of its banks | Q123 | 0 / 49 | 0 | - | - | - | 0 / 26 | 0 / 13 | 0 / 8 | - | 0 / 2 |
| 13n | walled land far from a street | over 200 m from any, pieces over 1 000 m2 | - | 53 / 106 | 222 ha | river-47 (49.7) | flat-8, flat-12, flat-17 | 15 / 32 | 17 / 33 | 9 / 20 | 8 / 10 | 0 / 1 | 4 / 10 |
| 13o | walled land without a street | any over 1 000 m2 | Q377 | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 13p | suburb that stands off the wall | over 5 ha, over 80 m of open land | - | 0 / 106 | 0 | - | - | 0 / 32 | 0 / 33 | 0 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 13q | town cut off along the map's edge | within 60 m for over 40 m | - | 1 / 106 | 204 m | relief-60-52 (204) | relief-60-52 | 0 / 32 | 0 / 33 | 1 / 20 | 0 / 10 | 0 / 1 | 0 / 10 |
| 13r | suburb too thin for houses | under 20 m wide along 40 m of main road | - | 27 / 106 | 1 956 m | relief-3000-5 (248) | flat-11, flat-12, flat-14 | 9 / 32 | 8 / 33 | 5 / 20 | 2 / 10 | 1 / 1 | 2 / 10 |
| 13s | hamlet's lane cuts across a suburb | over 30 m | Q342 | 70 / 95 | 131 lanes | flat-20 (4) | flat-2, flat-6, flat-8 | 23 / 32 | 25 / 33 | 16 / 20 | 6 / 10 | - | - |
| 13t | block too thin | under 12 m, over 60 m2 | Q291 | not measured: these towns are laid to S6 | - | - | - | - | - | - | - | - | - |
| 13v | river's bank bends to a point | over 90 degrees over arms of 30 m | Q281 | 22 / 55 | 40 places | river-59 (4) | river-1, river-17, river-25 | - | 9 / 27 | 8 / 16 | 4 / 8 | - | 1 / 4 |
| 12 | seconds in S1 | none | - | 106 measured | 100 s, middle 0.9 | relief-60c-13 (4.7) | - | 0.2 | 1.0 | 1.2 | 1.3 | 1.0 | 1.1 |
| 12 | seconds in S3 | none | - | 106 measured | 225 s, middle 1.8 | relief-3000c-4 (7.0) | - | 1.4 | 2.0 | 2.0 | 2.1 | 5.3 | 4.0 |
| 12 | seconds in S4 | none | - | 106 measured | 81 s, middle 0.7 | relief-3000c-4 (3.3) | - | 0.7 | 0.7 | 0.7 | 0.6 | 1.0 | 1.1 |
| 12 | seconds in S5 | none | - | 106 measured | 642 s, middle 6.5 | relief-3000c-6 (15.0) | - | 5.6 | 6.5 | 6.5 | 7.1 | 3.4 | 10.6 |
| 12 | seconds in S6 | none | - | 106 measured | 80 s, middle 0.7 | relief-60-21 (1.6) | - | 0.7 | 0.7 | 0.7 | 0.7 | 1.1 | 0.8 |
| 12 | seconds in S8 | none | - | not measured: the stage did not run | - | - | - | - | - | - | - | - | - |

Beside the table:

- 1: stage rows that do not hold (`rows`): 0 of 106 towns that tell them.
- 1: failures in the run's own report: 0 of 106 towns that tell them.
- 2b: distance to the water, m: 2 467.
- 2c: distance to the first wall, m: 334.
- 4c: hectares beyond, middle town: 25.1.
- 9a1: held over asked, middle town: 1.00.
- 9a2: held over asked, middle town: 1.00.
- 9a3: held over asked, middle town: 1.
- 9b: held over asked, middle wall: 0.99.
- 9c: share outside, %: 37.3.
- 10a: quarters over the law, middle town: 0.
- 10b: largest quarter over the band, middle town: 1.46.
- 10c: smallest quarter over the least, middle town: 1.11.
- 10h, no fault: land left open outside the wall: 14.0 ha in 102 of 106 towns, most in relief-60-15 (0.63).
- 13a: bends a km of road within 100 m of a gate, middle town: 6.20.
- 13b, no fault: main road bends away from gates: 70 bends in 34 of 106 towns, most in flat-8 (14); bends a km of road, middle town: 0.
- 13i: length over the straight way, middle gate: 1.10.
- 13j: longest stretch, middle town, m: 1 000.
- 13m: share of the banks, middle town, %: 12.3.
