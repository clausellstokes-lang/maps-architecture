300 towns, 300 with a map. A cell is: towns with the fault / towns measured. A town without a map counts in line 1 alone.

| no | measure | threshold | queue | towns | total | worst town | first three | flat | river | relief-60 | relief-60c | relief-3000 | relief-3000c | river 30x6 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | no map | any | Q287, Q316 to Q318, Q355 | 0 / 300 | 0 towns | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 2a | market square in the water | any | Q380 | 0 / 240 | 0 | - | - | - | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 2b | market square on the bank | under 10 m | Q380 | 0 / 240 | 0 | - | - | - | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 2c | market square at the first wall | under 60 m | - | 21 / 300 | least 0.49 m | river-7-30x6 (0.49) | river-23, relief-60-23, relief-60-47 | 0 / 60 | 1 / 80 | 2 / 60 | 2 / 40 | 0 / 30 | 0 / 10 | 16 / 20 |
| 3a | gate with no street to the square | any | Q380 | 1 / 300 | 2 gates | relief-3000-12 (2) | relief-3000-12 | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 1 / 30 | 0 / 10 | 0 / 20 |
| 3b | two gates of one wall too near | under 60 m | Q299 | 1 / 300 | 1 pairs | relief-3000-12 (1) | relief-3000-12 | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 1 / 30 | 0 / 10 | 0 / 20 |
| 3c | gate on a corner that juts out | over 10 degrees | Q325 | 21 / 280 | 26 gates | relief-3000-12 (3) | river-23, river-37, river-44 | 0 / 60 | 3 / 80 | 7 / 60 | 5 / 40 | 4 / 30 | 2 / 10 | 13 / 20 |
| 3d | gate off the wall's line | over 0.5 m | Q354 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 3e | fewer gates than asked | any | Q300, Q370 | 1 / 300 | 2 gates | relief-60-44 (2) | relief-60-44 | 0 / 60 | 0 / 80 | 1 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 4a | river wall: no gate at a bridge | any | Q371 | 1 / 37 | 2 walls | river-1-30x6 (2) | river-1-30x6 | - | 0 / 9 | 0 / 14 | 0 / 12 | - | - | 1 / 2 |
| 4b | river wall: no road over the river | any | Q377 | 1 / 37 | 1 towns | river-1-30x6 (1) | river-1-30x6 | - | 0 / 9 | 0 / 14 | 0 / 12 | - | - | 1 / 2 |
| 4c | river wall: no town beyond the river | under 1 ha | Q367 | 2 / 36 | 2 towns | relief-60-44 (1) | relief-60-44, river-9-30x6 | - | 0 / 9 | 1 / 14 | 0 / 12 | - | - | 1 / 1 |
| 4d | wall crosses the river at a slant | over 1.5 of the river's width | Q365 | 0 / 10 | 0 | - | - | - | 0 / 4 | 0 / 3 | 0 / 2 | - | - | 0 / 1 |
| 4e | wall crosses the river twice in a short way | under 400 m | Q378 | 1 / 10 | 1 pairs | river-6-30x6 (1) | river-6-30x6 | - | 0 / 4 | 0 / 3 | 0 / 2 | - | - | 1 / 1 |
| 5a | two walls side by side | under 150 m for 200 m or more, no shared line | Q341 | 3 / 189 | 910 m | relief-60-23 (385) | flat-8, relief-60-23, relief-60c-23 | 1 / 40 | 0 / 52 | 1 / 40 | 1 / 30 | 0 / 21 | 0 / 6 | 13 / 13 |
| 5b | waist between two walls | under 150 m for less than 200 m | Q341 | 5 / 202 | 7 waists | river-1 (3) | river-1, river-38, relief-60-1 | 0 / 40 | 2 / 52 | 1 / 40 | 0 / 30 | 1 / 21 | 1 / 6 | 0 / 13 |
| 5c | piece between two walls too small | under 7 ha | Q341 | 0 / 189 | 0 | - | - | 0 / 40 | 0 / 52 | 0 / 40 | 0 / 30 | 0 / 21 | 0 / 6 | 13 / 13 |
| 5d | piece between two walls without a gate in and out | any | Q341 | 0 / 202 | 0 | - | - | 0 / 40 | 0 / 52 | 0 / 40 | 0 / 30 | 0 / 21 | 0 / 6 | 0 / 13 |
| 6a | wall corner at a gate | over 60 degrees | Q265, Q325 | 2 / 300 | 3 corners | river-17-30x6 (2) | relief-60-23, river-17-30x6 | 0 / 60 | 0 / 80 | 1 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 1 / 20 |
| 6b | wall corner at a river | over 60 degrees | Q358 | 2 / 300 | 2 corners | river-47 (1) | river-47, relief-60-47 | 0 / 60 | 1 / 80 | 1 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 6c | wall corner on a hill side | over 60 degrees | Q268 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 6d | wall corner where it joins the older wall | over 60 degrees | Q341 | 16 / 300 | 37 corners | relief-60c-1 (5) | river-8, river-23, river-31 | 0 / 60 | 4 / 80 | 6 / 60 | 6 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 6e | wall corner without a cause | over 60 degrees | Q333 | 7 / 300 | 11 corners | river-7-30x6 (3) | relief-60-1, relief-60-12, relief-60c-11 | 0 / 60 | 0 / 80 | 2 / 60 | 1 / 40 | 0 / 30 | 0 / 10 | 4 / 20 |
| 7a | two main roads side by side | under 45 m for over 150 m | Q369, Q382 | 10 / 300 | 3 872 m | relief-3000c-8 (1 065) | relief-60c-25, relief-60c-38, relief-3000-8 | 0 / 60 | 0 / 80 | 0 / 60 | 2 / 40 | 7 / 30 | 1 / 10 | 0 / 20 |
| 7b | two main roads near each other | under 130 m for over 400 m | Q369, Q267 | 42 / 300 | 47 419 m | relief-3000c-8 (2 832) | river-21, relief-60-25, relief-60-36 | 0 / 60 | 1 / 80 | 4 / 60 | 4 / 40 | 26 / 30 | 7 / 10 | 0 / 20 |
| 7c | main road ends short of the map's edge | 1 to 100 m | Q340, Q362 | 15 / 300 | 16 ends | relief-60c-13 (2) | river-35, river-39, river-51 | 0 / 60 | 5 / 80 | 5 / 60 | 2 / 40 | 0 / 30 | 0 / 10 | 3 / 20 |
| 7j | main road ends in the open or at a wall | over 100 m from the map's edge | Q380 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 7d | two main roads cross without a junction | any | Q301 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 7e | main road goes far round | over 3 times the straight line | Q351, Q361 | 43 / 300 | 95 roads | relief-3000-8 (5) | river-20, relief-60-1, relief-60c-1 | 0 / 60 | 1 / 80 | 1 / 60 | 1 / 40 | 30 / 30 | 10 / 10 | 0 / 20 |
| 7f | main road passes a wall off a gate | any | Q285, Q359 | 1 / 300 | 2 places | relief-60c-23 (2) | relief-60c-23 | 0 / 60 | 0 / 80 | 0 / 60 | 1 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 7g | main road at a wall's foot | within 45 m for over 30 m | Q344, Q368 | 101 / 300 | 50 175 m | relief-3000-17 (1 948) | flat-1, flat-9, flat-18 | 7 / 60 | 21 / 80 | 22 / 60 | 11 / 40 | 30 / 30 | 10 / 10 | 0 / 20 |
| 7h | main road over water off a bridge | over 1 m | Q381 | 0 / 240 | 0 | - | - | - | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 7i | main road runs along the map's edge | within 60 m for over 150 m | Q340 | 4 / 300 | 1 433 m | flat-22 (625) | flat-22, river-6, relief-60-6 | 1 / 60 | 1 / 80 | 1 / 60 | 1 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 8a | side street through a wall | any | Q345 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 8b | streets not joined to the square | any | Q380 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 8c | dead end too short | under 12 m | Q310 | 268 / 300 | 1 076 ends | river-78 (12) | flat-1, flat-2, flat-3 | 59 / 60 | 76 / 80 | 57 / 60 | 38 / 40 | 28 / 30 | 10 / 10 | 0 / 20 |
| 8d | two streets share a stretch without a junction | any | Q363, Q372 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 9a1 | land of stage 1 off what was asked | over 3 % | - | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 9a2 | land of stage 2 off what was asked | over 3 % | Q341 | 12 / 300 | most 12.5 % | river-1-30x6 (12.5) | river-8, river-1-30x6, river-3-30x6 | 0 / 60 | 1 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 11 / 20 |
| 9a3 | land of stage 3 off what was asked | over 3 % | Q367, Q375 | 0 / 202 | 0 | - | - | 0 / 40 | 0 / 52 | 0 / 40 | 0 / 30 | 0 / 21 | 0 / 6 | 0 / 13 |
| 9b | land inside a wall off what was asked | over 3 % | Q341 | 41 / 280 | most 4.65 % | relief-60-60 (4.65) | river-3, river-8, river-31 | 0 / 60 | 6 / 80 | 8 / 60 | 6 / 40 | 17 / 30 | 4 / 10 | 20 / 20 |
| 9c | too little town outside the last wall | under 25 % of the land | Q343 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 9d | open land shut in by a wall | over 100 m2 | Q364 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 9e | island of town | over 50 m from the rest | Q375 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 9f | open land ringed by town | over 1 000 m2 | - | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 9g | part outside the wall without a road | any over 60 m2 | Q367, Q376 | 14 / 300 | 23 parts | relief-60-9 (3) | river-34, river-42, river-62 | 0 / 60 | 3 / 80 | 6 / 60 | 5 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 10a | number of quarters off the law | more than 1 off | Q217 | 3 / 300 | 6 quarters | river-8-30x6 (2) | river-8-30x6, river-12-30x6, river-15-30x6 | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 3 / 20 |
| 10b | quarter too large | over 1.5 of the mean | Q217 | 279 / 300 | 815 quarters | relief-60-3 (7) | flat-1, flat-2, flat-3 | 58 / 60 | 80 / 80 | 60 / 60 | 40 / 40 | 30 / 30 | 10 / 10 | 1 / 20 |
| 10c | quarter too small | under 0.5 of the mean, gate wards aside | Q217, Q306 | 72 / 300 | 123 quarters | relief-3000-20 (5) | flat-13, flat-17, flat-23 | 8 / 60 | 12 / 80 | 8 / 60 | 4 / 40 | 21 / 30 | 7 / 10 | 12 / 20 |
| 10g | quarter outside the wall too large | over 2 times the mean inside | Q376 | 8 / 300 | 8 quarters | relief-3000-5 (1) | relief-3000-5, relief-3000-6, relief-3000-10 | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 5 / 30 | 3 / 10 | 0 / 20 |
| 10d | scrap that is a quarter | under 1 000 m2 | Q306 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 10e | land that no quarter owns | any over 60 m2 inside the wall | Q364, Q376 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 10f | quarter in two parts | any part over 60 m2 | - | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 11a | land that no block holds | over 200 m2 | Q220, Q280, Q286, Q305 | 215 / 300 | 55.8 ha | flat-8 (1.81) | flat-2, flat-4, flat-6 | 43 / 60 | 66 / 80 | 47 / 60 | 29 / 40 | 23 / 30 | 7 / 10 | 0 / 20 |
| 11b | block too large | over 7 000 m2 | Q286, Q305 | 282 / 300 | 4 323 blocks | relief-3000c-2 (31) | flat-1, flat-2, flat-3 | 60 / 60 | 80 / 80 | 60 / 60 | 40 / 40 | 30 / 30 | 10 / 10 | 2 / 20 |
| 11c | block too large, row along the wall | over 7 000 m2 | Q314 | 139 / 300 | 199 blocks | relief-60-40 (4) | flat-2, flat-3, flat-4 | 34 / 60 | 42 / 80 | 34 / 60 | 24 / 40 | 4 / 30 | 1 / 10 | 0 / 20 |
| 11d | block too large, loose group | over 7 000 m2 | Q342 | 185 / 242 | 356 blocks | relief-60-47 (7) | flat-2, flat-3, flat-4 | 44 / 60 | 58 / 80 | 51 / 59 | 30 / 39 | 2 / 4 | - | - |
| 11i | land in blocks too large | over 5 % of these blocks' land | Q250, Q305 | 130 / 300 | most 13.3 % of their land | river-4-30x6 (13.3) | flat-1, flat-3, flat-4 | 24 / 60 | 30 / 80 | 26 / 60 | 18 / 40 | 23 / 30 | 7 / 10 | 2 / 20 |
| 11j | land in blocks too large, rows along the wall | over 5 % of these blocks' land | Q314 | 139 / 300 | most 38.4 % of their land | relief-60-49 (38.4) | flat-2, flat-3, flat-4 | 34 / 60 | 42 / 80 | 34 / 60 | 24 / 40 | 4 / 30 | 1 / 10 | 0 / 20 |
| 11k | land in blocks too large, loose groups | over 5 % of these blocks' land | Q342 | 185 / 242 | most 100 % of their land | relief-3000-19 (100) | flat-2, flat-3, flat-4 | 44 / 60 | 58 / 80 | 51 / 59 | 30 / 39 | 2 / 4 | - | - |
| 11e | block without a street | over 2 m from any street edge | - | 25 / 300 | 34 blocks | relief-60c-15 (3) | flat-36, river-34, river-42 | 1 / 60 | 3 / 80 | 7 / 60 | 7 / 40 | 4 / 30 | 2 / 10 | 1 / 20 |
| 11f | sliver of a block | under 60 m2 | Q291 | 230 / 300 | 539 blocks | relief-3000-10 (8) | flat-1, flat-2, flat-4 | 52 / 60 | 70 / 80 | 44 / 60 | 27 / 40 | 25 / 30 | 9 / 10 | 3 / 20 |
| 11h | block recorded with no land | any | Q286 | 134 / 300 | 177 blocks | relief-60-1 (4) | flat-1, flat-2, flat-3 | 25 / 60 | 38 / 80 | 30 / 60 | 18 / 40 | 15 / 30 | 8 / 10 | 0 / 20 |
| 13a | main road zigzags at a gate | two bends over 45 degrees or one over 75, within 100 m | Q285, Q288 | 299 / 300 | 1 592 gates | relief-3000-15 (12) | flat-1, flat-2, flat-3 | 60 / 60 | 80 / 80 | 60 / 60 | 40 / 40 | 30 / 30 | 10 / 10 | 19 / 20 |
| 13c | main road bends at a bridge | a bend over 45 degrees within 30 m | - | 52 / 75 | 54 bridges | river-18 (2) | river-11, river-12, river-13 | - | 18 / 25 | 20 / 30 | 13 / 19 | - | - | 1 / 1 |
| 13d | main road hooks at the square | over 60 degrees within 20 m | - | 214 / 300 | 355 ends | river-4 (5) | flat-1, flat-2, flat-3 | 47 / 60 | 57 / 80 | 43 / 60 | 30 / 40 | 18 / 30 | 6 / 10 | 13 / 20 |
| 13e | main road on the wall's line beside its gate | within 8 m for over 25 m | Q344, Q359 | 44 / 300 | 99 places | relief-3000-18 (7) | flat-52, relief-60-1, relief-60-22 | 1 / 60 | 0 / 80 | 3 / 60 | 2 / 40 | 28 / 30 | 9 / 10 | 1 / 20 |
| 13f | main roads part at a narrow angle | under 30 degrees | Q301, Q382 | 20 / 300 | 22 forks | river-11 (2) | flat-1, flat-16, flat-31 | 4 / 60 | 1 / 80 | 3 / 60 | 1 / 40 | 8 / 30 | 3 / 10 | 0 / 20 |
| 13g | main road dead straight | 500 m within 3 m of one line | Q285, Q288 | 189 / 300 | 356 pieces | flat-1 (5) | flat-1, flat-3, flat-6 | 40 / 60 | 63 / 80 | 44 / 60 | 29 / 40 | 10 / 30 | 3 / 10 | 0 / 20 |
| 13h | gate whose road runs to the next gate | within 30 m of it | Q299, Q330 | 23 / 300 | 29 gates | relief-3000-26 (3) | relief-3000-1, relief-3000-2, relief-3000-3 | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 16 / 30 | 7 / 10 | 0 / 20 |
| 13i | gate's road winds inside its wall | over twice the straight way | Q285, Q361 | 74 / 300 | 463 gates | relief-3000-1 (13) | flat-3, flat-9, flat-12 | 7 / 60 | 10 / 80 | 11 / 60 | 6 / 40 | 30 / 30 | 10 / 10 | 0 / 20 |
| 13j | long wall without a gate | over 1 200 m, the river front aside | Q300, Q370 | 60 / 300 | 68 stretches | relief-60-13 (3) | flat-3, flat-21, flat-24 | 3 / 60 | 4 / 80 | 13 / 60 | 9 / 40 | 24 / 30 | 7 / 10 | 0 / 20 |
| 13k | houses outside against a shared wall | over 300 m | Q341 | 4 / 202 | 1 890 m | relief-60c-8 (570) | river-23, relief-60-8, relief-60-31 | 0 / 40 | 1 / 52 | 2 / 40 | 1 / 30 | 0 / 21 | 0 / 6 | 0 / 13 |
| 13l | river widens at a step | over 1.6 times within 60 m | Q281, Q294 | 0 / 240 | 0 | - | - | - | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 13m | river drawn in steps of 45 degrees | over a third of its banks | Q123 | 0 / 141 | 0 | - | - | - | 0 / 53 | 0 / 44 | 0 / 30 | 0 / 10 | 0 / 2 | 0 / 2 |
| 13n | walled land far from a street | over 200 m from any, pieces over 1 000 m2 | - | 141 / 300 | 490 ha | relief-60c-23 (39.5) | flat-1, flat-3, flat-8 | 31 / 60 | 36 / 80 | 31 / 60 | 21 / 40 | 17 / 30 | 5 / 10 | 0 / 20 |
| 13o | walled land without a street | any over 1 000 m2 | Q377 | 2 / 300 | 57.0 ha | relief-60c-23 (56.7) | relief-60c-23, river-6-30x6 | 0 / 60 | 0 / 80 | 0 / 60 | 1 / 40 | 0 / 30 | 0 / 10 | 1 / 20 |
| 13p | suburb that stands off the wall | over 5 ha, over 80 m of open land | - | 1 / 300 | 36.2 ha | relief-3000-20 (36.2) | relief-3000-20 | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 1 / 30 | 0 / 10 | 0 / 20 |
| 13q | town cut off along the map's edge | within 60 m for over 40 m | - | 5 / 280 | 644 m | relief-60-52 (204) | river-47, river-52, relief-60-47 | 0 / 60 | 2 / 80 | 2 / 60 | 1 / 40 | 0 / 30 | 0 / 10 | 20 / 20 |
| 13r | suburb too thin for houses | under 20 m wide along 40 m of main road | - | 76 / 300 | 5 179 m | relief-3000-28 (189) | flat-9, flat-11, flat-12 | 14 / 60 | 21 / 80 | 12 / 60 | 12 / 40 | 13 / 30 | 3 / 10 | 1 / 20 |
| 13s | hamlet's lane cuts across a suburb | over 30 m | Q342 | 184 / 242 | 355 lanes | relief-60c-38 (5) | flat-1, flat-2, flat-3 | 48 / 60 | 58 / 80 | 47 / 59 | 30 / 39 | 1 / 4 | - | - |
| 13t | block too thin | under 12 m, over 60 m2 | Q291 | 268 / 300 | 1 201 blocks | relief-60-22 (11) | flat-1, flat-2, flat-3 | 57 / 60 | 76 / 80 | 58 / 60 | 39 / 40 | 28 / 30 | 10 / 10 | 0 / 20 |
| 13v | river's bank bends to a point | over 90 degrees over arms of 30 m | Q281 | 1 / 172 | 1 places | relief-60-43 (1) | relief-60-43 | - | 0 / 57 | 1 / 51 | 0 / 35 | 0 / 12 | 0 / 4 | 0 / 13 |
| 12 | seconds in S1 | none | - | 300 measured | 398 s, middle 1.3 | relief-60-1 (6.1) | - | 0.3 | 1.3 | 1.8 | 1.6 | 1.9 | 1.4 | 0.2 |
| 12 | seconds in S3 | none | - | 300 measured | 875 s, middle 2.4 | relief-3000-18 (15.1) | - | 1.8 | 2.4 | 2.6 | 2.6 | 5.3 | 6.0 | 0.4 |
| 12 | seconds in S4 | none | - | 300 measured | 300 s, middle 0.9 | relief-3000-18 (3.8) | - | 0.8 | 0.9 | 0.9 | 0.7 | 1.7 | 2.0 | 0.0 |
| 12 | seconds in S5 | none | - | 300 measured | 2175 s, middle 7.8 | relief-3000-8 (26.4) | - | 7.3 | 7.9 | 8.4 | 8.3 | 11.8 | 10.2 | 0.3 |
| 12 | seconds in S6 | none | - | 300 measured | 266 s, middle 0.9 | river-43 (1.7) | - | 0.8 | 0.9 | 1.0 | 0.9 | 0.8 | 1.0 | 0.1 |
| 12 | seconds in S8 | none | - | 300 measured | 2488 s, middle 8.3 | relief-3000-8 (18.4) | - | 8.1 | 8.2 | 8.3 | 8.2 | 12.6 | 12.2 | 0.4 |

Beside the table:

- 1: stage rows that do not hold (`rows`): 0 of 300 towns that tell them.
- 1: failures in the run's own report: 0 of 300 towns that tell them.
- 2b: distance to the water, m: 2 297.
- 2c: distance to the first wall, m: 329.
- 3c: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 4c: hectares beyond, middle town: 23.6.
- 5a: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 5c: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 9a1: held over asked, middle town: 1.00.
- 9a2: held over asked, middle town: 1.00.
- 9a3: held over asked, middle town: 1.00.
- 9b: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 9b: held over asked, middle wall: 0.99.
- 9c: share outside, %: 37.0.
- 10a: quarters over the law, middle town: 0.
- 10b: largest quarter over the band, middle town: 1.44.
- 10c: smallest quarter over the least, middle town: 1.11.
- 10h, no fault: land left open outside the wall: 45.2 ha in 288 of 300 towns, most in relief-60-1 (0.58).
- 11b: share of these blocks over the limit, %: 1.37.
- 11c: share of these blocks over the limit, %: 0.
- 11d: share of these blocks over the limit, %: 3.85.
- 11i: share of the land, middle town, %: 4.77.
- 11j: share of the land, middle town, %: 0.
- 11k: share of the land, middle town, %: 13.1.
- 11l, no fault: block land left uncut: 555 ha in 287 of 300 towns, most in relief-60-24 (6.74); middle town, ha: 1.69.
- 11g, no fault: block that keeps its court: 1 661 blocks in 287 of 300 towns, most in flat-6 (14).
- 13a: bends a km of road within 100 m of a gate, middle town: 6.88.
- 13b, no fault: main road bends away from gates: 189 bends in 98 of 300 towns, most in relief-60c-15 (10); bends a km of road, middle town: 0.
- 13i: length over the straight way, middle gate: 1.10.
- 13j: longest stretch, middle town, m: 1 000.
- 13m: share of the banks, middle town, %: 12.3.
- 13q: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 13t: share of the blocks, %: 0.33.
- 13u, no fault: blocks in the core larger than in the suburbs: most 3.40 times in 251 of 300 towns, most in relief-3000-23 (3.40); middle town: 2.07.
