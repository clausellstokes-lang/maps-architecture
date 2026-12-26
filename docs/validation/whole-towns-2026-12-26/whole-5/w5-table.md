170 towns, 170 with a map. A cell is: towns with the fault / towns measured. A town without a map counts in line 1 alone.

| no | measure | threshold | queue | towns | total | worst town | first three | flat | river | relief-60 | relief-60c | relief-3000 | relief-3000c | river 30x6 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | no map | any | Q287, Q316 to Q318, Q355 | 0 / 170 | 0 towns | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 2a | market square in the water | any | Q380 | 0 / 136 | 0 | - | - | - | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 2b | market square on the bank | under 10 m | Q380 | 0 / 136 | 0 | - | - | - | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 2c | market square at the first wall | under 60 m | - | 11 / 170 | least 0.49 m | river-7-30x6 (0.49) | river-23, relief-60-23, relief-60c-23 | 0 / 34 | 1 / 45 | 1 / 34 | 1 / 23 | 0 / 17 | 0 / 6 | 8 / 11 |
| 3a | gate with no street to the square | any | Q380 | 1 / 170 | 2 gates | relief-3000-12 (2) | relief-3000-12 | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 1 / 17 | 0 / 6 | 0 / 11 |
| 3b | two gates of one wall too near | under 60 m | Q299 | 1 / 170 | 1 pairs | relief-3000-12 (1) | relief-3000-12 | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 1 / 17 | 0 / 6 | 0 / 11 |
| 3c | gate on a corner that juts out | over 10 degrees | Q325 | 15 / 159 | 20 gates | relief-3000-12 (3) | river-23, river-37, river-44 | 0 / 34 | 3 / 45 | 5 / 34 | 3 / 23 | 3 / 17 | 1 / 6 | 6 / 11 |
| 3d | gate off the wall's line | over 0.5 m | Q354 | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 3e | fewer gates than asked | any | Q300, Q370 | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 4a | river wall: no gate at a bridge | any | Q371 | 1 / 30 | 2 walls | river-1-30x6 (2) | river-1-30x6 | - | 0 / 8 | 0 / 11 | 0 / 9 | - | - | 1 / 2 |
| 4b | river wall: no road over the river | any | Q377 | 1 / 30 | 1 towns | river-1-30x6 (1) | river-1-30x6 | - | 0 / 8 | 0 / 11 | 0 / 9 | - | - | 1 / 2 |
| 4c | river wall: no town beyond the river | under 1 ha | Q367 | 1 / 29 | 1 towns | river-9-30x6 (1) | river-9-30x6 | - | 0 / 8 | 0 / 11 | 0 / 9 | - | - | 1 / 1 |
| 4d | wall crosses the river at a slant | over 1.5 of the river's width | Q365 | 0 / 8 | 0 | - | - | - | 0 / 3 | 0 / 2 | 0 / 2 | - | - | 0 / 1 |
| 4e | wall crosses the river twice in a short way | under 400 m | Q378 | 1 / 8 | 1 pairs | river-6-30x6 (1) | river-6-30x6 | - | 0 / 3 | 0 / 2 | 0 / 2 | - | - | 1 / 1 |
| 5a | two walls side by side | under 150 m for 200 m or more, no shared line | Q341 | 3 / 109 | 910 m | relief-60-23 (385) | flat-8, relief-60-23, relief-60c-23 | 1 / 24 | 0 / 32 | 1 / 24 | 1 / 15 | 0 / 11 | 0 / 3 | 6 / 6 |
| 5b | waist between two walls | under 150 m for less than 200 m | Q341 | 4 / 115 | 6 waists | river-1 (3) | river-1, river-38, relief-60-1 | 0 / 24 | 2 / 32 | 1 / 24 | 0 / 15 | 1 / 11 | 0 / 3 | 0 / 6 |
| 5c | piece between two walls too small | under 7 ha | Q341 | 0 / 109 | 0 | - | - | 0 / 24 | 0 / 32 | 0 / 24 | 0 / 15 | 0 / 11 | 0 / 3 | 6 / 6 |
| 5d | piece between two walls without a gate in and out | any | Q341 | 0 / 115 | 0 | - | - | 0 / 24 | 0 / 32 | 0 / 24 | 0 / 15 | 0 / 11 | 0 / 3 | 0 / 6 |
| 6a | wall corner at a gate | over 60 degrees | Q265, Q325 | 1 / 170 | 1 corners | relief-60-23 (1) | relief-60-23 | 0 / 34 | 0 / 45 | 1 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 6b | wall corner at a river | over 60 degrees | Q358 | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 6c | wall corner on a hill side | over 60 degrees | Q268 | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 6d | wall corner where it joins the older wall | over 60 degrees | Q341 | 12 / 170 | 29 corners | relief-60c-1 (5) | river-8, river-23, river-31 | 0 / 34 | 3 / 45 | 5 / 34 | 4 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 6e | wall corner without a cause | over 60 degrees | Q333 | 5 / 170 | 7 corners | river-7-30x6 (3) | relief-60-1, relief-60-12, relief-60c-11 | 0 / 34 | 0 / 45 | 2 / 34 | 1 / 23 | 0 / 17 | 0 / 6 | 2 / 11 |
| 7a | two main roads side by side | under 45 m for over 150 m | Q369, Q382 | 2 / 170 | 1 357 m | relief-3000-8 (1 065) | relief-3000-8, relief-3000-14 | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 2 / 17 | 0 / 6 | 0 / 11 |
| 7b | two main roads near each other | under 130 m for over 400 m | Q369, Q267 | 22 / 170 | 30 326 m | relief-3000-8 (2 832) | river-21, relief-60-25, relief-60c-11 | 0 / 34 | 1 / 45 | 1 / 34 | 2 / 23 | 14 / 17 | 4 / 6 | 0 / 11 |
| 7c | main road ends short of the map's edge | 1 to 100 m | Q340, Q362 | 8 / 170 | 9 ends | relief-60c-13 (2) | river-35, river-39, relief-60-16 | 0 / 34 | 2 / 45 | 2 / 34 | 2 / 23 | 0 / 17 | 0 / 6 | 2 / 11 |
| 7j | main road ends in the open or at a wall | over 100 m from the map's edge | Q380 | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 7d | two main roads cross without a junction | any | Q301 | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 7e | main road goes far round | over 3 times the straight line | Q351, Q361 | 26 / 170 | 55 roads | relief-3000-8 (5) | river-20, relief-60-1, relief-60c-1 | 0 / 34 | 1 / 45 | 1 / 34 | 1 / 23 | 17 / 17 | 6 / 6 | 0 / 11 |
| 7f | main road passes a wall off a gate | any | Q285, Q359 | 1 / 170 | 2 places | relief-60c-23 (2) | relief-60c-23 | 0 / 34 | 0 / 45 | 0 / 34 | 1 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 7g | main road at a wall's foot | within 45 m for over 30 m | Q344, Q368 | 53 / 170 | 30 494 m | relief-3000-17 (1 948) | flat-1, flat-9, flat-18 | 4 / 34 | 11 / 45 | 10 / 34 | 5 / 23 | 17 / 17 | 6 / 6 | 0 / 11 |
| 7h | main road over water off a bridge | over 1 m | Q381 | 0 / 136 | 0 | - | - | - | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 7i | main road runs along the map's edge | within 60 m for over 150 m | Q340 | 4 / 170 | 1 433 m | flat-22 (625) | flat-22, river-6, relief-60-6 | 1 / 34 | 1 / 45 | 1 / 34 | 1 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 8a | side street through a wall | any | Q345 | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 8b | streets not joined to the square | any | Q380 | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 8c | dead end too short | under 12 m | Q310 | 153 / 170 | 583 ends | relief-60-5 (12) | flat-1, flat-2, flat-3 | 33 / 34 | 43 / 45 | 32 / 34 | 22 / 23 | 17 / 17 | 6 / 6 | 0 / 11 |
| 8d | two streets share a stretch without a junction | any | Q363, Q372 | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 9a1 | land of stage 1 off what was asked | over 3 % | - | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 9a2 | land of stage 2 off what was asked | over 3 % | Q341 | 5 / 170 | most 12.5 % | river-1-30x6 (12.5) | river-8, river-1-30x6, river-3-30x6 | 0 / 34 | 1 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 4 / 11 |
| 9a3 | land of stage 3 off what was asked | over 3 % | Q367, Q375 | 0 / 115 | 0 | - | - | 0 / 24 | 0 / 32 | 0 / 24 | 0 / 15 | 0 / 11 | 0 / 3 | 0 / 6 |
| 9b | land inside a wall off what was asked | over 3 % | Q341 | 18 / 159 | most 4.57 % | relief-3000-3 (4.57) | river-3, river-8, river-31 | 0 / 34 | 4 / 45 | 4 / 34 | 1 / 23 | 7 / 17 | 2 / 6 | 11 / 11 |
| 9c | too little town outside the last wall | under 25 % of the land | Q343 | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 9d | open land shut in by a wall | over 100 m2 | Q364 | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 9e | island of town | over 50 m from the rest | Q375 | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 9f | open land ringed by town | over 1 000 m2 | - | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 9g | part outside the wall without a road | any over 60 m2 | Q367, Q376 | 11 / 170 | 18 parts | relief-60-9 (3) | river-34, river-42, relief-60-9 | 0 / 34 | 2 / 45 | 5 / 34 | 4 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 10a | number of quarters off the law | more than 1 off | Q217 | 1 / 170 | 2 quarters | river-8-30x6 (2) | river-8-30x6 | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 1 / 11 |
| 10b | quarter too large | over 1.5 of the mean | Q217 | 159 / 170 | 469 quarters | relief-60-3 (7) | flat-1, flat-2, flat-3 | 33 / 34 | 45 / 45 | 34 / 34 | 23 / 23 | 17 / 17 | 6 / 6 | 1 / 11 |
| 10c | quarter too small | under 0.5 of the mean, gate wards aside | Q217, Q306 | 35 / 170 | 59 quarters | relief-3000-2 (4) | flat-13, flat-17, flat-23 | 4 / 34 | 6 / 45 | 3 / 34 | 0 / 23 | 12 / 17 | 5 / 6 | 5 / 11 |
| 10g | quarter outside the wall too large | over 2 times the mean inside | Q376 | 6 / 170 | 6 quarters | relief-3000-5 (1) | relief-3000-5, relief-3000-6, relief-3000-10 | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 4 / 17 | 2 / 6 | 0 / 11 |
| 10d | scrap that is a quarter | under 1 000 m2 | Q306 | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 10e | land that no quarter owns | any over 60 m2 inside the wall | Q364, Q376 | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 10f | quarter in two parts | any part over 60 m2 | - | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 11a | land that no block holds | over 200 m2 | Q220, Q280, Q286, Q305 | 123 / 170 | 30.2 ha | flat-8 (1.81) | flat-2, flat-4, flat-6 | 23 / 34 | 36 / 45 | 29 / 34 | 16 / 23 | 14 / 17 | 5 / 6 | 0 / 11 |
| 11b | block too large | over 7 000 m2 | Q286, Q305 | 161 / 170 | 2 452 blocks | relief-3000c-2 (31) | flat-1, flat-2, flat-3 | 34 / 34 | 45 / 45 | 34 / 34 | 23 / 23 | 17 / 17 | 6 / 6 | 2 / 11 |
| 11c | block too large, row along the wall | over 7 000 m2 | Q314 | 79 / 170 | 107 blocks | river-6 (3) | flat-2, flat-3, flat-4 | 21 / 34 | 22 / 45 | 19 / 34 | 14 / 23 | 2 / 17 | 1 / 6 | 0 / 11 |
| 11d | block too large, loose group | over 7 000 m2 | Q342 | 108 / 136 | 207 blocks | river-5 (6) | flat-2, flat-3, flat-4 | 25 / 34 | 37 / 45 | 29 / 34 | 17 / 22 | 0 / 1 | - | - |
| 11i | land in blocks too large | over 5 % of these blocks' land | Q250, Q305 | 76 / 170 | most 13.3 % of their land | river-4-30x6 (13.3) | flat-1, flat-3, flat-4 | 15 / 34 | 17 / 45 | 14 / 34 | 12 / 23 | 12 / 17 | 4 / 6 | 2 / 11 |
| 11j | land in blocks too large, rows along the wall | over 5 % of these blocks' land | Q314 | 79 / 170 | most 35.8 % of their land | flat-23 (35.8) | flat-2, flat-3, flat-4 | 21 / 34 | 22 / 45 | 19 / 34 | 14 / 23 | 2 / 17 | 1 / 6 | 0 / 11 |
| 11k | land in blocks too large, loose groups | over 5 % of these blocks' land | Q342 | 108 / 136 | most 52.7 % of their land | river-31 (52.7) | flat-2, flat-3, flat-4 | 25 / 34 | 37 / 45 | 29 / 34 | 17 / 22 | 0 / 1 | - | - |
| 11e | block without a street | over 2 m from any street edge | - | 18 / 170 | 26 blocks | relief-60c-15 (3) | river-34, river-42, relief-60-9 | 0 / 34 | 2 / 45 | 5 / 34 | 5 / 23 | 4 / 17 | 1 / 6 | 1 / 11 |
| 11f | sliver of a block | under 60 m2 | Q291 | 129 / 170 | 310 blocks | relief-3000-10 (8) | flat-1, flat-2, flat-4 | 28 / 34 | 38 / 45 | 24 / 34 | 16 / 23 | 15 / 17 | 6 / 6 | 2 / 11 |
| 11h | block recorded with no land | any | Q286 | 84 / 170 | 115 blocks | relief-60-1 (4) | flat-1, flat-2, flat-3 | 15 / 34 | 21 / 45 | 18 / 34 | 15 / 23 | 10 / 17 | 5 / 6 | 0 / 11 |
| 13a | main road zigzags at a gate | two bends over 45 degrees or one over 75, within 100 m | Q285, Q288 | 169 / 170 | 915 gates | relief-3000-15 (12) | flat-1, flat-2, flat-3 | 34 / 34 | 45 / 45 | 34 / 34 | 23 / 23 | 17 / 17 | 6 / 6 | 10 / 11 |
| 13c | main road bends at a bridge | a bend over 45 degrees within 30 m | - | 33 / 48 | 34 bridges | river-18 (2) | river-11, river-12, river-13 | - | 13 / 18 | 13 / 18 | 6 / 11 | - | - | 1 / 1 |
| 13d | main road hooks at the square | over 60 degrees within 20 m | - | 122 / 170 | 195 ends | river-4 (5) | flat-1, flat-2, flat-3 | 29 / 34 | 29 / 45 | 23 / 34 | 19 / 23 | 10 / 17 | 4 / 6 | 8 / 11 |
| 13e | main road on the wall's line beside its gate | within 8 m for over 25 m | Q344, Q359 | 26 / 170 | 57 places | relief-3000-1 (5) | relief-60-1, relief-60-22, relief-60c-1 | 0 / 34 | 0 / 45 | 2 / 34 | 2 / 23 | 16 / 17 | 5 / 6 | 1 / 11 |
| 13f | main roads part at a narrow angle | under 30 degrees | Q301, Q382 | 14 / 170 | 15 forks | river-11 (2) | flat-1, flat-16, flat-31 | 3 / 34 | 1 / 45 | 2 / 34 | 1 / 23 | 5 / 17 | 2 / 6 | 0 / 11 |
| 13g | main road dead straight | 500 m within 3 m of one line | Q285, Q288 | 104 / 170 | 194 pieces | flat-1 (5) | flat-1, flat-3, flat-6 | 20 / 34 | 33 / 45 | 27 / 34 | 16 / 23 | 5 / 17 | 3 / 6 | 0 / 11 |
| 13h | gate whose road runs to the next gate | within 30 m of it | Q299, Q330 | 14 / 170 | 17 gates | relief-3000-4 (2) | relief-3000-1, relief-3000-2, relief-3000-3 | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 9 / 17 | 5 / 6 | 0 / 11 |
| 13i | gate's road winds inside its wall | over twice the straight way | Q285, Q361 | 45 / 170 | 264 gates | relief-3000-1 (13) | flat-3, flat-9, flat-12 | 5 / 34 | 6 / 45 | 7 / 34 | 4 / 23 | 17 / 17 | 6 / 6 | 0 / 11 |
| 13j | long wall without a gate | over 1 200 m, the river front aside | Q300, Q370 | 38 / 170 | 43 stretches | relief-60-13 (3) | flat-3, flat-21, flat-24 | 3 / 34 | 4 / 45 | 9 / 34 | 5 / 23 | 12 / 17 | 5 / 6 | 0 / 11 |
| 13k | houses outside against a shared wall | over 300 m | Q341 | 4 / 115 | 1 890 m | relief-60c-8 (570) | river-23, relief-60-8, relief-60-31 | 0 / 24 | 1 / 32 | 2 / 24 | 1 / 15 | 0 / 11 | 0 / 3 | 0 / 6 |
| 13l | river widens at a step | over 1.6 times within 60 m | Q281, Q294 | 0 / 136 | 0 | - | - | - | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 13m | river drawn in steps of 45 degrees | over a third of its banks | Q123 | 0 / 83 | 0 | - | - | - | 0 / 31 | 0 / 26 | 0 / 17 | 0 / 6 | 0 / 1 | 0 / 2 |
| 13n | walled land far from a street | over 200 m from any, pieces over 1 000 m2 | - | 80 / 170 | 347 ha | relief-60c-23 (39.5) | flat-1, flat-3, flat-8 | 19 / 34 | 20 / 45 | 19 / 34 | 10 / 23 | 9 / 17 | 3 / 6 | 0 / 11 |
| 13o | walled land without a street | any over 1 000 m2 | Q377 | 2 / 170 | 57.0 ha | relief-60c-23 (56.7) | relief-60c-23, river-6-30x6 | 0 / 34 | 0 / 45 | 0 / 34 | 1 / 23 | 0 / 17 | 0 / 6 | 1 / 11 |
| 13p | suburb that stands off the wall | over 5 ha, over 80 m of open land | - | 0 / 170 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 0 / 11 |
| 13q | town cut off along the map's edge | within 60 m for over 40 m | - | 0 / 159 | 0 | - | - | 0 / 34 | 0 / 45 | 0 / 34 | 0 / 23 | 0 / 17 | 0 / 6 | 11 / 11 |
| 13r | suburb too thin for houses | under 20 m wide along 40 m of main road | - | 51 / 170 | 3 322 m | relief-60-20 (157) | flat-9, flat-11, flat-12 | 10 / 34 | 11 / 45 | 11 / 34 | 9 / 23 | 7 / 17 | 2 / 6 | 1 / 11 |
| 13s | hamlet's lane cuts across a suburb | over 30 m | Q342 | 102 / 136 | 191 lanes | flat-8 (4) | flat-1, flat-2, flat-3 | 28 / 34 | 33 / 45 | 25 / 34 | 16 / 22 | 0 / 1 | - | - |
| 13t | block too thin | under 12 m, over 60 m2 | Q291 | 153 / 170 | 697 blocks | relief-60-22 (11) | flat-1, flat-2, flat-3 | 32 / 34 | 44 / 45 | 32 / 34 | 23 / 23 | 16 / 17 | 6 / 6 | 0 / 11 |
| 13v | river's bank bends to a point | over 90 degrees over arms of 30 m | Q281 | 0 / 99 | 0 | - | - | - | 0 / 33 | 0 / 30 | 0 / 19 | 0 / 7 | 0 / 3 | 0 / 7 |
| 12 | seconds in S1 | none | - | 170 measured | 239 s, middle 1.4 | relief-60-1 (6.1) | - | 0.3 | 1.3 | 1.9 | 1.8 | 1.8 | 1.4 | 0.2 |
| 12 | seconds in S3 | none | - | 170 measured | 527 s, middle 2.5 | relief-3000-10 (13.7) | - | 1.7 | 2.4 | 2.9 | 2.9 | 5.2 | 6.6 | 0.5 |
| 12 | seconds in S4 | none | - | 170 measured | 174 s, middle 0.9 | relief-3000c-4 (3.6) | - | 0.8 | 0.9 | 0.9 | 0.9 | 2.1 | 2.1 | 0.0 |
| 12 | seconds in S5 | none | - | 170 measured | 1310 s, middle 8.6 | relief-3000-8 (26.4) | - | 8.2 | 8.9 | 9.4 | 9.0 | 11.3 | 7.9 | 0.3 |
| 12 | seconds in S6 | none | - | 170 measured | 158 s, middle 0.9 | river-43 (1.7) | - | 0.9 | 1.0 | 1.0 | 1.0 | 1.0 | 1.0 | 0.1 |
| 12 | seconds in S8 | none | - | 170 measured | 1474 s, middle 8.6 | relief-3000-8 (18.4) | - | 8.2 | 8.4 | 8.6 | 8.5 | 12.9 | 13.1 | 0.5 |

Beside the table:

- 1: stage rows that do not hold (`rows`): 0 of 170 towns that tell them.
- 1: failures in the run's own report: 0 of 170 towns that tell them.
- 2b: distance to the water, m: 2 314.
- 2c: distance to the first wall, m: 325.
- 3c: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 4c: hectares beyond, middle town: 22.7.
- 5a: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 5c: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 9a1: held over asked, middle town: 1.00.
- 9a2: held over asked, middle town: 1.00.
- 9a3: held over asked, middle town: 1.00.
- 9b: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 9b: held over asked, middle wall: 0.99.
- 9c: share outside, %: 37.0.
- 10a: quarters over the law, middle town: 0.
- 10b: largest quarter over the band, middle town: 1.45.
- 10c: smallest quarter over the least, middle town: 1.15.
- 10h, no fault: land left open outside the wall: 25.7 ha in 163 of 170 towns, most in relief-60-1 (0.58).
- 11b: share of these blocks over the limit, %: 1.36.
- 11c: share of these blocks over the limit, %: 0.
- 11d: share of these blocks over the limit, %: 4.30.
- 11i: share of the land, middle town, %: 4.82.
- 11j: share of the land, middle town, %: 0.
- 11k: share of the land, middle town, %: 14.2.
- 11l, no fault: block land left uncut: 319 ha in 163 of 170 towns, most in relief-60-24 (6.74); middle town, ha: 1.68.
- 11g, no fault: block that keeps its court: 941 blocks in 163 of 170 towns, most in flat-6 (14).
- 13a: bends a km of road within 100 m of a gate, middle town: 6.88.
- 13b, no fault: main road bends away from gates: 102 bends in 60 of 170 towns, most in relief-60c-15 (10); bends a km of road, middle town: 0.
- 13i: length over the straight way, middle gate: 1.10.
- 13j: longest stretch, middle town, m: 1 020.
- 13m: share of the banks, middle town, %: 12.4.
- 13q: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 13t: share of the blocks, %: 0.33.
- 13u, no fault: blocks in the core larger than in the suburbs: most 3.00 times in 139 of 170 towns, most in relief-60-7 (3.00); middle town: 2.04.
