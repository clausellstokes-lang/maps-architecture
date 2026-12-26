102 towns, 102 with a map. A cell is: towns with the fault / towns measured. A town without a map counts in line 1 alone.

| no | measure | threshold | queue | towns | total | worst town | first three | flat | river | relief-60 | relief-60c | relief-3000 | relief-3000c | river 30x6 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | no map | any | Q287, Q316 to Q318, Q355 | 0 / 102 | 0 towns | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 2a | market square in the water | any | Q380 | 0 / 82 | 0 | - | - | - | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 2b | market square on the bank | under 10 m | Q380 | 0 / 82 | 0 | - | - | - | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 2c | market square at the first wall | under 60 m | - | 6 / 102 | least 0.49 m | river-7-30x6 (0.49) | river-23, river-1-30x6, river-3-30x6 | 0 / 20 | 1 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 5 / 7 |
| 3a | gate with no street to the square | any | Q380 | 2 / 102 | 2 gates | river-11 (1) | river-11, relief-3000-10 | 0 / 20 | 1 / 28 | 0 / 20 | 0 / 14 | 1 / 10 | 0 / 3 | 0 / 7 |
| 3b | two gates of one wall too near | under 60 m | Q299 | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 3c | gate on a corner that juts out | over 10 degrees | Q325 | 6 / 95 | 7 gates | relief-60c-1 (2) | river-23, relief-60-1, relief-60-15 | 0 / 20 | 1 / 28 | 2 / 20 | 1 / 14 | 2 / 10 | 0 / 3 | 3 / 7 |
| 3d | gate off the wall's line | over 0.5 m | Q354 | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 3e | fewer gates than asked | any | Q300, Q370 | 8 / 102 | 20 gates | relief-3000-2 (4) | river-62, relief-3000-2, relief-3000-4 | 0 / 20 | 1 / 28 | 0 / 20 | 0 / 14 | 6 / 10 | 1 / 3 | 0 / 7 |
| 4a | river wall: no gate at a bridge | any | Q371 | 3 / 21 | 4 walls | river-1-30x6 (2) | relief-60-13, relief-60-16, river-1-30x6 | - | 0 / 6 | 2 / 9 | 0 / 5 | - | - | 1 / 1 |
| 4b | river wall: no road over the river | any | Q377 | 3 / 21 | 3 towns | relief-60-13 (1) | relief-60-13, relief-60-16, river-1-30x6 | - | 0 / 6 | 2 / 9 | 0 / 5 | - | - | 1 / 1 |
| 4c | river wall: no town beyond the river | under 1 ha | Q367 | 0 / 18 | 0 | - | - | - | 0 / 6 | 0 / 7 | 0 / 5 | - | - | - |
| 4d | wall crosses the river at a slant | over 1.5 of the river's width | Q365 | 0 / 5 | 0 | - | - | - | 0 / 2 | 0 / 2 | - | - | - | 0 / 1 |
| 4e | wall crosses the river twice in a short way | under 400 m | Q378 | 1 / 5 | 1 pairs | river-6-30x6 (1) | river-6-30x6 | - | 0 / 2 | 0 / 2 | - | - | - | 1 / 1 |
| 5a | two walls side by side | under 150 m for 200 m or more, no shared line | Q341 | 1 / 61 | 280 m | flat-8 (280) | flat-8 | 1 / 13 | 0 / 19 | 0 / 13 | 0 / 8 | 0 / 6 | 0 / 2 | 4 / 4 |
| 5b | waist between two walls | under 150 m for less than 200 m | Q341 | 4 / 65 | 6 waists | river-1 (3) | river-1, relief-60-1, relief-60c-13 | 0 / 13 | 1 / 19 | 1 / 13 | 1 / 8 | 1 / 6 | 0 / 2 | 0 / 4 |
| 5c | piece between two walls too small | under 7 ha | Q341 | 0 / 61 | 0 | - | - | 0 / 13 | 0 / 19 | 0 / 13 | 0 / 8 | 0 / 6 | 0 / 2 | 4 / 4 |
| 5d | piece between two walls without a gate in and out | any | Q341 | 0 / 65 | 0 | - | - | 0 / 13 | 0 / 19 | 0 / 13 | 0 / 8 | 0 / 6 | 0 / 2 | 0 / 4 |
| 6a | wall corner at a gate | over 60 degrees | Q265, Q325 | 4 / 102 | 4 corners | relief-60-1 (1) | relief-60-1, relief-60-15, relief-60c-1 | 0 / 20 | 0 / 28 | 2 / 20 | 1 / 14 | 1 / 10 | 0 / 3 | 0 / 7 |
| 6b | wall corner at a river | over 60 degrees | Q358 | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 6c | wall corner on a hill side | over 60 degrees | Q268 | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 6d | wall corner where it joins the older wall | over 60 degrees | Q341 | 9 / 102 | 23 corners | river-8 (4) | river-8, river-23, river-62 | 0 / 20 | 3 / 28 | 4 / 20 | 2 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 6e | wall corner without a cause | over 60 degrees | Q333 | 5 / 102 | 12 corners | river-3-30x6 (4) | relief-60-12, relief-60c-11, river-3-30x6 | 0 / 20 | 0 / 28 | 1 / 20 | 1 / 14 | 0 / 10 | 0 / 3 | 3 / 7 |
| 7a | two main roads side by side | under 45 m for over 150 m | Q369, Q382 | 2 / 102 | 1 311 m | relief-3000-8 (1 065) | river-62, relief-3000-8 | 0 / 20 | 1 / 28 | 0 / 20 | 0 / 14 | 1 / 10 | 0 / 3 | 0 / 7 |
| 7b | two main roads near each other | under 130 m for over 400 m | Q369, Q267 | 9 / 102 | 11 700 m | relief-3000-1 (2 189) | river-21, relief-60c-11, relief-3000-1 | 0 / 20 | 1 / 28 | 0 / 20 | 1 / 14 | 6 / 10 | 1 / 3 | 0 / 7 |
| 7c | main road ends short of the map's edge | 1 to 100 m | Q340, Q362 | 3 / 102 | 3 ends | relief-60c-8 (1) | relief-60c-8, relief-60c-13, river-2-30x6 | 0 / 20 | 0 / 28 | 0 / 20 | 2 / 14 | 0 / 10 | 0 / 3 | 1 / 7 |
| 7j | main road ends in the open or at a wall | over 100 m from the map's edge | Q380 | 1 / 102 | 1 ends | river-11 (1) | river-11 | 0 / 20 | 1 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 7d | two main roads cross without a junction | any | Q301 | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 7e | main road goes far round | over 3 times the straight line | Q351, Q361 | 15 / 102 | 29 roads | relief-3000-8 (5) | river-20, relief-60-1, relief-3000-1 | 0 / 20 | 1 / 28 | 1 / 20 | 0 / 14 | 10 / 10 | 3 / 3 | 0 / 7 |
| 7f | main road passes a wall off a gate | any | Q285, Q359 | 1 / 102 | 1 places | relief-3000-10 (1) | relief-3000-10 | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 1 / 10 | 0 / 3 | 0 / 7 |
| 7g | main road at a wall's foot | within 45 m for over 30 m | Q344, Q368 | 27 / 102 | 13 545 m | relief-3000-1 (1 805) | flat-1, flat-9, flat-18 | 3 / 20 | 5 / 28 | 6 / 20 | 2 / 14 | 9 / 10 | 2 / 3 | 0 / 7 |
| 7h | main road over water off a bridge | over 1 m | Q381 | 0 / 82 | 0 | - | - | - | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 7i | main road runs along the map's edge | within 60 m for over 150 m | Q340 | 22 / 102 | 6 785 m | flat-9 (751) | flat-6, flat-9, flat-12 | 7 / 20 | 6 / 28 | 4 / 20 | 2 / 14 | 2 / 10 | 1 / 3 | 0 / 7 |
| 8a | side street through a wall | any | Q345 | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 8b | streets not joined to the square | any | Q380 | 1 / 102 | 22 streets | river-11 (22) | river-11 | 0 / 20 | 1 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 8c | dead end too short | under 12 m | Q310 | 92 / 102 | 391 ends | relief-60-5 (12) | flat-1, flat-2, flat-3 | 20 / 20 | 26 / 28 | 20 / 20 | 13 / 14 | 10 / 10 | 3 / 3 | 0 / 7 |
| 8d | two streets share a stretch without a junction | any | Q363, Q372 | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 9a1 | land of stage 1 off what was asked | over 3 % | - | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 9a2 | land of stage 2 off what was asked | over 3 % | Q341 | 5 / 102 | most 12.5 % | river-1-30x6 (12.5) | river-8, river-1-30x6, river-3-30x6 | 0 / 20 | 1 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 4 / 7 |
| 9a3 | land of stage 3 off what was asked | over 3 % | Q367, Q375 | 0 / 65 | 0 | - | - | 0 / 13 | 0 / 19 | 0 / 13 | 0 / 8 | 0 / 6 | 0 / 2 | 0 / 4 |
| 9b | land inside a wall off what was asked | over 3 % | Q341 | 9 / 95 | most 4.57 % | relief-3000-3 (4.57) | river-3, river-8, relief-60-3 | 0 / 20 | 2 / 28 | 1 / 20 | 1 / 14 | 4 / 10 | 1 / 3 | 7 / 7 |
| 9c | too little town outside the last wall | under 25 % of the land | Q343 | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 9d | open land shut in by a wall | over 100 m2 | Q364 | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 9e | island of town | over 50 m from the rest | Q375 | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 9f | open land ringed by town | over 1 000 m2 | - | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 9g | part outside the wall without a road | any over 60 m2 | Q367, Q376 | 6 / 102 | 10 parts | relief-60-9 (3) | river-13, relief-60-9, relief-60-17 | 0 / 20 | 1 / 28 | 2 / 20 | 3 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 10a | number of quarters off the law | more than 1 off | Q217 | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 10b | quarter too large | over 1.5 of the mean | Q217 | 94 / 102 | 284 quarters | flat-3 (5) | flat-1, flat-2, flat-3 | 19 / 20 | 28 / 28 | 20 / 20 | 14 / 14 | 10 / 10 | 3 / 3 | 0 / 7 |
| 10c | quarter too small | under 0.5 of the mean, gate wards aside | Q217, Q306 | 24 / 102 | 35 quarters | relief-3000-2 (3) | flat-13, river-2, river-3 | 1 / 20 | 6 / 28 | 2 / 20 | 2 / 14 | 8 / 10 | 3 / 3 | 2 / 7 |
| 10g | quarter outside the wall too large | over 2 times the mean inside | Q376 | 16 / 102 | 17 quarters | relief-3000-10 (2) | flat-2, flat-17, flat-19 | 3 / 20 | 4 / 28 | 3 / 20 | 3 / 14 | 3 / 10 | 0 / 3 | 0 / 7 |
| 10d | scrap that is a quarter | under 1 000 m2 | Q306 | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 10e | land that no quarter owns | any over 60 m2 inside the wall | Q364, Q376 | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 10f | quarter in two parts | any part over 60 m2 | - | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 11a | land that no block holds | over 200 m2 | Q220, Q280, Q286, Q305 | 80 / 102 | 23.4 ha | relief-3000-9 (3.66) | flat-2, flat-4, flat-6 | 16 / 20 | 22 / 28 | 19 / 20 | 12 / 14 | 8 / 10 | 3 / 3 | 0 / 7 |
| 11b | block too large | over 7 000 m2 | Q286, Q305 | 96 / 102 | 1 524 blocks | river-21 (28) | flat-1, flat-2, flat-3 | 20 / 20 | 28 / 28 | 20 / 20 | 14 / 14 | 10 / 10 | 3 / 3 | 1 / 7 |
| 11c | block too large, row along the wall | over 7 000 m2 | Q314 | 44 / 102 | 61 blocks | flat-12 (3) | flat-2, flat-3, flat-4 | 11 / 20 | 12 / 28 | 12 / 20 | 9 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 11d | block too large, loose group | over 7 000 m2 | Q342 | 67 / 81 | 140 blocks | river-5 (6) | flat-2, flat-3, flat-4 | 17 / 20 | 22 / 28 | 17 / 19 | 11 / 14 | - | - | - |
| 11i | land in blocks too large | over 5 % of these blocks' land | Q250, Q305 | 51 / 102 | most 13.3 % of their land | river-4-30x6 (13.3) | flat-1, flat-3, flat-4 | 12 / 20 | 8 / 28 | 11 / 20 | 9 / 14 | 7 / 10 | 3 / 3 | 1 / 7 |
| 11j | land in blocks too large, rows along the wall | over 5 % of these blocks' land | Q314 | 44 / 102 | most 46.9 % of their land | river-62 (46.9) | flat-2, flat-3, flat-4 | 11 / 20 | 12 / 28 | 12 / 20 | 9 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 11k | land in blocks too large, loose groups | over 5 % of these blocks' land | Q342 | 67 / 81 | most 40.2 % of their land | relief-60c-1 (40.2) | flat-2, flat-3, flat-4 | 17 / 20 | 22 / 28 | 17 / 19 | 11 / 14 | - | - | - |
| 11e | block without a street | over 2 m from any street edge | - | 8 / 102 | 11 blocks | relief-60-9 (3) | river-13, relief-60-9, relief-60-17 | 0 / 20 | 1 / 28 | 2 / 20 | 3 / 14 | 1 / 10 | 0 / 3 | 1 / 7 |
| 11f | sliver of a block | under 60 m2 | Q291 | 83 / 102 | 204 blocks | relief-3000-10 (10) | flat-1, flat-2, flat-4 | 17 / 20 | 24 / 28 | 16 / 20 | 11 / 14 | 10 / 10 | 3 / 3 | 2 / 7 |
| 11h | block recorded with no land | any | Q286 | 57 / 102 | 89 blocks | relief-3000-4 (5) | flat-1, flat-2, flat-3 | 10 / 20 | 17 / 28 | 11 / 20 | 9 / 14 | 8 / 10 | 2 / 3 | 0 / 7 |
| 13a | main road zigzags at a gate | two bends over 45 degrees or one over 75, within 100 m | Q285, Q288 | 101 / 102 | 524 gates | relief-3000-3 (11) | flat-1, flat-2, flat-3 | 20 / 20 | 28 / 28 | 20 / 20 | 14 / 14 | 10 / 10 | 3 / 3 | 6 / 7 |
| 13c | main road bends at a bridge | a bend over 45 degrees within 30 m | - | 17 / 28 | 18 bridges | river-18 (2) | river-11, river-12, river-13 | - | 7 / 12 | 6 / 10 | 4 / 6 | - | - | - |
| 13d | main road hooks at the square | over 60 degrees within 20 m | - | 73 / 102 | 126 ends | river-4 (5) | flat-1, flat-2, flat-3 | 15 / 20 | 21 / 28 | 15 / 20 | 10 / 14 | 6 / 10 | 3 / 3 | 3 / 7 |
| 13e | main road on the wall's line beside its gate | within 8 m for over 25 m | Q344, Q359 | 10 / 102 | 29 places | relief-3000-1 (5) | relief-60-1, relief-3000-1, relief-3000-5 | 0 / 20 | 0 / 28 | 1 / 20 | 0 / 14 | 7 / 10 | 1 / 3 | 1 / 7 |
| 13f | main roads part at a narrow angle | under 30 degrees | Q301, Q382 | 9 / 102 | 10 forks | river-11 (2) | flat-1, flat-16, river-11 | 2 / 20 | 1 / 28 | 1 / 20 | 2 / 14 | 2 / 10 | 1 / 3 | 0 / 7 |
| 13g | main road dead straight | 500 m within 3 m of one line | Q285, Q288 | 66 / 102 | 117 pieces | flat-1 (5) | flat-1, flat-3, flat-6 | 12 / 20 | 20 / 28 | 18 / 20 | 11 / 14 | 3 / 10 | 2 / 3 | 0 / 7 |
| 13h | gate whose road runs to the next gate | within 30 m of it | Q299, Q330 | 10 / 102 | 10 gates | relief-3000-1 (1) | relief-3000-1, relief-3000-2, relief-3000-3 | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 7 / 10 | 3 / 3 | 0 / 7 |
| 13i | gate's road winds inside its wall | over twice the straight way | Q285, Q361 | 22 / 102 | 128 gates | relief-3000-1 (13) | flat-3, flat-9, flat-12 | 4 / 20 | 2 / 28 | 2 / 20 | 1 / 14 | 10 / 10 | 3 / 3 | 0 / 7 |
| 13j | long wall without a gate | over 1 200 m, the river front aside | Q300, Q370 | 22 / 102 | 27 stretches | relief-3000-2 (2) | flat-3, river-8, river-24 | 1 / 20 | 2 / 28 | 6 / 20 | 2 / 14 | 8 / 10 | 3 / 3 | 0 / 7 |
| 13k | houses outside against a shared wall | over 300 m | Q341 | 4 / 65 | 1 920 m | relief-60c-8 (570) | river-23, relief-60-8, relief-60c-8 | 0 / 13 | 1 / 19 | 1 / 13 | 2 / 8 | 0 / 6 | 0 / 2 | 0 / 4 |
| 13l | river widens at a step | over 1.6 times within 60 m | Q281, Q294 | 8 / 82 | 8 places | river-1 (1) | river-1, river-11, river-18 | - | 3 / 28 | 4 / 20 | 0 / 14 | 0 / 10 | 1 / 3 | 0 / 7 |
| 13m | river drawn in steps of 45 degrees | over a third of its banks | Q123 | 3 / 47 | most 59.2 % of the banks | relief-60-13 (59.2) | relief-60-13, relief-3000-2, relief-3000-8 | - | 0 / 18 | 1 / 15 | 0 / 9 | 2 / 3 | 0 / 1 | 0 / 1 |
| 13n | walled land far from a street | over 200 m from any, pieces over 1 000 m2 | - | 50 / 102 | 193 ha | relief-60-16 (16.5) | flat-1, flat-3, flat-9 | 10 / 20 | 13 / 28 | 12 / 20 | 7 / 14 | 6 / 10 | 2 / 3 | 0 / 7 |
| 13o | walled land without a street | any over 1 000 m2 | Q377 | 2 / 102 | 9.11 ha | relief-60-13 (8.78) | relief-60-13, river-6-30x6 | 0 / 20 | 0 / 28 | 1 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 1 / 7 |
| 13p | suburb that stands off the wall | over 5 ha, over 80 m of open land | - | 0 / 102 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 0 / 7 |
| 13q | town cut off along the map's edge | within 60 m for over 40 m | - | 0 / 95 | 0 | - | - | 0 / 20 | 0 / 28 | 0 / 20 | 0 / 14 | 0 / 10 | 0 / 3 | 7 / 7 |
| 13r | suburb too thin for houses | under 20 m wide along 40 m of main road | - | 29 / 102 | 2 163 m | relief-3000-5 (248) | flat-9, flat-11, flat-12 | 6 / 20 | 7 / 28 | 6 / 20 | 6 / 14 | 2 / 10 | 1 / 3 | 1 / 7 |
| 13s | hamlet's lane cuts across a suburb | over 30 m | Q342 | 57 / 81 | 112 lanes | flat-8 (4) | flat-1, flat-2, flat-3 | 17 / 20 | 18 / 28 | 13 / 19 | 9 / 14 | - | - | - |
| 13t | block too thin | under 12 m, over 60 m2 | Q291 | 96 / 102 | 418 blocks | flat-2 (12) | flat-1, flat-2, flat-3 | 19 / 20 | 28 / 28 | 20 / 20 | 14 / 14 | 10 / 10 | 3 / 3 | 2 / 7 |
| 13v | river's bank bends to a point | over 90 degrees over arms of 30 m | Q281 | 22 / 56 | 42 places | relief-60c-12 (6) | river-1, river-8, river-12 | - | 7 / 19 | 8 / 17 | 5 / 11 | 2 / 4 | 0 / 2 | 0 / 3 |
| 12 | seconds in S1 | none | - | 102 measured | 181 s, middle 1.7 | relief-60-1 (6.8) | - | 0.4 | 1.7 | 2.5 | 2.2 | 2.3 | 2.2 | 0.2 |
| 12 | seconds in S3 | none | - | 102 measured | 372 s, middle 3.2 | relief-3000-8 (11.6) | - | 2.3 | 3.2 | 3.7 | 3.8 | 7.0 | 4.8 | 0.5 |
| 12 | seconds in S4 | none | - | 102 measured | 124 s, middle 1.2 | relief-3000-10 (3.2) | - | 1.1 | 1.0 | 1.2 | 1.3 | 2.0 | 2.2 | 0.1 |
| 12 | seconds in S5 | none | - | 102 measured | 1018 s, middle 10.9 | relief-3000-8 (33.4) | - | 10.6 | 11.1 | 11.6 | 12.1 | 15.2 | 15.5 | 0.4 |
| 12 | seconds in S6 | none | - | 102 measured | 117 s, middle 1.2 | river-22 (2.1) | - | 1.0 | 1.2 | 1.2 | 1.4 | 1.1 | 1.1 | 0.1 |
| 12 | seconds in S8 | none | - | 102 measured | 1137 s, middle 11.6 | relief-3000-6 (21.9) | - | 10.8 | 10.9 | 12.0 | 12.1 | 17.6 | 16.2 | 0.5 |

Beside the table:

- 1: stage rows that do not hold (`rows`): 0 of 102 towns that tell them.
- 1: failures in the run's own report: 0 of 102 towns that tell them.
- 2b: distance to the water, m: 2 344.
- 2c: distance to the first wall, m: 324.
- 3c: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 4c: hectares beyond, middle town: 23.1.
- 5a: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 5c: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 9a1: held over asked, middle town: 1.00.
- 9a2: held over asked, middle town: 1.00.
- 9a3: held over asked, middle town: 1.00.
- 9b: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 9b: held over asked, middle wall: 0.99.
- 9c: share outside, %: 37.2.
- 10a: quarters over the law, middle town: 0.
- 10b: largest quarter over the band, middle town: 1.46.
- 10c: smallest quarter over the least, middle town: 1.14.
- 10h, no fault: land left open outside the wall: 13.3 ha in 95 of 102 towns, most in relief-60-1 (0.51).
- 11b: share of these blocks over the limit, %: 1.39.
- 11c: share of these blocks over the limit, %: 0.
- 11d: share of these blocks over the limit, %: 4.35.
- 11i: share of the land, middle town, %: 5.00.
- 11j: share of the land, middle town, %: 0.
- 11k: share of the land, middle town, %: 14.6.
- 11l, no fault: block land left uncut: 218 ha in 97 of 102 towns, most in flat-6 (5.94); middle town, ha: 2.05.
- 11g, no fault: block that keeps its court: 604 blocks in 97 of 102 towns, most in flat-6 (14).
- 13a: bends a km of road within 100 m of a gate, middle town: 6.82.
- 13b, no fault: main road bends away from gates: 54 bends in 33 of 102 towns, most in relief-3000-7 (3); bends a km of road, middle town: 0.
- 13i: length over the straight way, middle gate: 1.09.
- 13j: longest stretch, middle town, m: 1 000.
- 13m: share of the banks, middle town, %: 12.6.
- 13q: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 13t: share of the blocks, %: 0.34.
- 13u, no fault: blocks in the core larger than in the suburbs: most 3.17 times in 79 of 102 towns, most in river-27 (3.17); middle town: 1.99.
