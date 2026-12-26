300 towns, 300 with a map. A cell is: towns with the fault / towns measured. A town without a map counts in line 1 alone.

| no | measure | threshold | queue | towns | total | worst town | first three | flat | river | relief-60 | relief-60c | relief-3000 | relief-3000c | river 30x6 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | no map | any | Q287, Q316 to Q318, Q355 | 0 / 300 | 0 towns | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 2a | market square in the water | any | Q380 | 5 / 240 | most 59.7 % of the square | river-38 (59.7) | river-38, river-47, relief-60-23 | - | 2 / 80 | 2 / 60 | 1 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 2b | market square on the bank | under 10 m | Q380 | 5 / 240 | least 0 m | river-38 (0) | river-38, river-47, relief-60-23 | - | 2 / 80 | 2 / 60 | 1 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 2c | market square at the first wall | under 60 m | - | 20 / 300 | least 0.49 m | river-7-30x6 (0.49) | river-23, relief-60-23, relief-60-47 | 0 / 60 | 1 / 80 | 2 / 60 | 1 / 40 | 0 / 30 | 0 / 10 | 16 / 20 |
| 3a | gate with no street to the square | any | Q380 | 10 / 300 | 32 gates | relief-60-38 (7) | river-11, river-38, river-47 | 0 / 60 | 3 / 80 | 2 / 60 | 1 / 40 | 3 / 30 | 1 / 10 | 0 / 20 |
| 3b | two gates of one wall too near | under 60 m | Q299 | 1 / 300 | 1 pairs | relief-3000-12 (1) | relief-3000-12 | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 1 / 30 | 0 / 10 | 0 / 20 |
| 3c | gate on a corner that juts out | over 10 degrees | Q325 | 22 / 280 | 33 gates | relief-60-1 (4) | river-23, river-37, river-44 | 0 / 60 | 3 / 80 | 7 / 60 | 3 / 40 | 7 / 30 | 2 / 10 | 11 / 20 |
| 3d | gate off the wall's line | over 0.5 m | Q354 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 3e | fewer gates than asked | any | Q300, Q370 | 30 / 300 | 93 gates | relief-3000-16 (7) | river-62, river-67, relief-60-44 | 0 / 60 | 2 / 80 | 1 / 60 | 1 / 40 | 18 / 30 | 8 / 10 | 0 / 20 |
| 4a | river wall: no gate at a bridge | any | Q371 | 5 / 37 | 6 walls | river-1-30x6 (2) | relief-60-13, relief-60-16, relief-60c-16 | - | 0 / 9 | 2 / 14 | 2 / 12 | - | - | 1 / 2 |
| 4b | river wall: no road over the river | any | Q377 | 5 / 37 | 5 towns | relief-60-13 (1) | relief-60-13, relief-60-16, relief-60c-16 | - | 0 / 9 | 2 / 14 | 2 / 12 | - | - | 1 / 2 |
| 4c | river wall: no town beyond the river | under 1 ha | Q367 | 2 / 32 | 2 towns | relief-60-44 (1) | relief-60-44, river-9-30x6 | - | 0 / 9 | 1 / 12 | 0 / 10 | - | - | 1 / 1 |
| 4d | wall crosses the river at a slant | over 1.5 of the river's width | Q365 | 0 / 11 | 0 | - | - | - | 0 / 4 | 0 / 4 | 0 / 2 | - | - | 0 / 1 |
| 4e | wall crosses the river twice in a short way | under 400 m | Q378 | 2 / 11 | 5 pairs | relief-60c-20 (4) | relief-60c-20, river-6-30x6 | - | 0 / 4 | 0 / 4 | 1 / 2 | - | - | 1 / 1 |
| 5a | two walls side by side | under 150 m for 200 m or more, no shared line | Q341 | 2 / 189 | 1 945 m | relief-60-1 (1 545) | relief-60-1, relief-60c-20 | 0 / 40 | 0 / 52 | 1 / 40 | 1 / 30 | 0 / 21 | 0 / 6 | 13 / 13 |
| 5b | waist between two walls | under 150 m for less than 200 m | Q341 | 4 / 202 | 6 waists | river-1 (3) | river-1, relief-60c-13, relief-3000-8 | 0 / 40 | 1 / 52 | 0 / 40 | 1 / 30 | 1 / 21 | 1 / 6 | 0 / 13 |
| 5c | piece between two walls too small | under 7 ha | Q341 | 0 / 189 | 0 | - | - | 0 / 40 | 0 / 52 | 0 / 40 | 0 / 30 | 0 / 21 | 0 / 6 | 13 / 13 |
| 5d | piece between two walls without a gate in and out | any | Q341 | 0 / 202 | 0 | - | - | 0 / 40 | 0 / 52 | 0 / 40 | 0 / 30 | 0 / 21 | 0 / 6 | 0 / 13 |
| 6a | wall corner at a gate | over 60 degrees | Q265, Q325 | 9 / 300 | 11 corners | river-9-30x6 (2) | relief-60-15, relief-60c-1, relief-3000-10 | 0 / 60 | 0 / 80 | 1 / 60 | 1 / 40 | 1 / 30 | 1 / 10 | 5 / 20 |
| 6b | wall corner at a river | over 60 degrees | Q358 | 2 / 300 | 4 corners | relief-60c-20 (3) | relief-60c-20, relief-60c-23 | 0 / 60 | 0 / 80 | 0 / 60 | 2 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 6c | wall corner on a hill side | over 60 degrees | Q268 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 6d | wall corner where it joins the older wall | over 60 degrees | Q341 | 15 / 300 | 37 corners | flat-8 (4) | flat-8, river-8, river-23 | 1 / 60 | 4 / 80 | 5 / 60 | 5 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 6e | wall corner without a cause | over 60 degrees | Q333 | 8 / 300 | 18 corners | river-3-30x6 (4) | relief-60-12, relief-60c-11, river-3-30x6 | 0 / 60 | 0 / 80 | 1 / 60 | 1 / 40 | 0 / 30 | 0 / 10 | 6 / 20 |
| 7a | two main roads side by side | under 45 m for over 150 m | Q369, Q382 | 52 / 300 | 82 878 m | relief-3000-21 (4 387) | flat-8, river-9, river-16 | 1 / 60 | 6 / 80 | 8 / 60 | 8 / 40 | 23 / 30 | 6 / 10 | 0 / 20 |
| 7b | two main roads near each other | under 130 m for over 400 m | Q369, Q267 | 77 / 300 | 240 328 m | relief-3000-21 (11 837) | flat-3, flat-8, flat-49 | 5 / 60 | 11 / 80 | 14 / 60 | 15 / 40 | 25 / 30 | 7 / 10 | 0 / 20 |
| 7c | main road ends short of the map's edge | 1 to 100 m | Q340, Q362 | 19 / 300 | 19 ends | river-21 (1) | river-21, river-35, river-39 | 0 / 60 | 6 / 80 | 6 / 60 | 4 / 40 | 0 / 30 | 0 / 10 | 3 / 20 |
| 7j | main road ends in the open or at a wall | over 100 m from the map's edge | Q380 | 6 / 300 | 12 ends | river-47 (4) | river-11, river-38, river-47 | 0 / 60 | 3 / 80 | 2 / 60 | 1 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 7d | two main roads cross without a junction | any | Q301 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 7e | main road goes far round | over 3 times the straight line | Q351, Q361 | 40 / 300 | 84 roads | relief-3000-1 (5) | relief-3000-1, relief-3000-2, relief-3000-3 | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 30 / 30 | 10 / 10 | 0 / 20 |
| 7f | main road passes a wall off a gate | any | Q285, Q359 | 3 / 300 | 3 places | relief-3000-10 (1) | relief-3000-10, relief-3000-28, relief-3000c-10 | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 2 / 30 | 1 / 10 | 0 / 20 |
| 7g | main road at a wall's foot | within 45 m for over 30 m | Q344, Q368 | 100 / 300 | 45 531 m | relief-3000-1 (2 328) | flat-1, flat-9, flat-18 | 8 / 60 | 20 / 80 | 23 / 60 | 11 / 40 | 29 / 30 | 9 / 10 | 0 / 20 |
| 7h | main road over water off a bridge | over 1 m | Q381 | 0 / 240 | 0 | - | - | - | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 7i | main road runs along the map's edge | within 60 m for over 150 m | Q340 | 77 / 300 | 20 353 m | flat-9 (751) | flat-6, flat-9, flat-12 | 16 / 60 | 22 / 80 | 16 / 60 | 13 / 40 | 8 / 30 | 2 / 10 | 0 / 20 |
| 8a | side street through a wall | any | Q345 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 8b | streets not joined to the square | any | Q380 | 6 / 300 | 472 streets | river-47 (97) | river-11, river-38, river-47 | 0 / 60 | 3 / 80 | 2 / 60 | 1 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 8c | dead end too short | under 12 m | Q310 | 260 / 300 | 1 115 ends | relief-60-44 (18) | flat-1, flat-2, flat-3 | 59 / 60 | 73 / 80 | 57 / 60 | 36 / 40 | 26 / 30 | 9 / 10 | 0 / 20 |
| 8d | two streets share a stretch without a junction | any | Q363, Q372 | 13 / 300 | 13 stretches | flat-18 (1) | flat-18, flat-22, flat-51 | 3 / 60 | 3 / 80 | 3 / 60 | 1 / 40 | 3 / 30 | 0 / 10 | 0 / 20 |
| 9a1 | land of stage 1 off what was asked | over 3 % | - | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 9a2 | land of stage 2 off what was asked | over 3 % | Q341 | 14 / 300 | most 12.5 % | river-1-30x6 (12.5) | flat-8, river-8, river-1-30x6 | 1 / 60 | 1 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 12 / 20 |
| 9a3 | land of stage 3 off what was asked | over 3 % | Q367, Q375 | 0 / 202 | 0 | - | - | 0 / 40 | 0 / 52 | 0 / 40 | 0 / 30 | 0 / 21 | 0 / 6 | 0 / 13 |
| 9b | land inside a wall off what was asked | over 3 % | Q341 | 40 / 280 | most 6.38 % | flat-8 (6.38) | flat-8, river-3, river-8 | 1 / 60 | 6 / 80 | 8 / 60 | 6 / 40 | 15 / 30 | 4 / 10 | 20 / 20 |
| 9c | too little town outside the last wall | under 25 % of the land | Q343 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 9d | open land shut in by a wall | over 100 m2 | Q364 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 9e | island of town | over 50 m from the rest | Q375 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 9f | open land ringed by town | over 1 000 m2 | - | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 9g | part outside the wall without a road | any over 60 m2 | Q367, Q376 | 23 / 300 | 40 parts | river-62 (3) | river-8, river-13, river-23 | 0 / 60 | 7 / 80 | 8 / 60 | 8 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 10a | number of quarters off the law | more than 1 off | Q217 | 2 / 300 | 4 quarters | river-8-30x6 (2) | river-8-30x6, river-12-30x6 | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 2 / 20 |
| 10b | quarter too large | over 1.5 of the mean | Q217 | 279 / 300 | 782 quarters | river-79 (6) | flat-1, flat-2, flat-3 | 59 / 60 | 80 / 80 | 60 / 60 | 40 / 40 | 30 / 30 | 10 / 10 | 0 / 20 |
| 10c | quarter too small | under 0.5 of the mean, gate wards aside | Q217, Q306 | 76 / 300 | 128 quarters | relief-3000-20 (5) | flat-13, flat-23, flat-26 | 7 / 60 | 13 / 80 | 9 / 60 | 6 / 40 | 23 / 30 | 7 / 10 | 11 / 20 |
| 10g | quarter outside the wall too large | over 2 times the mean inside | Q376 | 61 / 300 | 65 quarters | river-31 (2) | flat-2, flat-17, flat-19 | 9 / 60 | 13 / 80 | 11 / 60 | 8 / 40 | 16 / 30 | 4 / 10 | 0 / 20 |
| 10d | scrap that is a quarter | under 1 000 m2 | Q306 | 2 / 300 | 2 quarters | river-38 (1) | river-38, relief-60-1 | 0 / 60 | 1 / 80 | 1 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 10e | land that no quarter owns | any over 60 m2 inside the wall | Q364, Q376 | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 10f | quarter in two parts | any part over 60 m2 | - | 0 / 300 | 0 | - | - | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 0 / 20 |
| 11a | land that no block holds | over 200 m2 | Q220, Q280, Q286, Q305 | 216 / 300 | 64.3 ha | relief-3000-9 (3.91) | flat-2, flat-3, flat-4 | 42 / 60 | 62 / 80 | 48 / 60 | 34 / 40 | 23 / 30 | 7 / 10 | 0 / 20 |
| 11b | block too large | over 7 000 m2 | Q286, Q305 | 283 / 300 | 4 360 blocks | relief-3000-17 (31) | flat-1, flat-2, flat-3 | 60 / 60 | 80 / 80 | 60 / 60 | 40 / 40 | 30 / 30 | 10 / 10 | 3 / 20 |
| 11c | block too large, row along the wall | over 7 000 m2 | Q314 | 134 / 300 | 192 blocks | relief-60-40 (4) | flat-2, flat-3, flat-4 | 35 / 60 | 43 / 80 | 34 / 60 | 21 / 40 | 1 / 30 | 0 / 10 | 0 / 20 |
| 11d | block too large, loose group | over 7 000 m2 | Q342 | 179 / 245 | 362 blocks | river-5 (6) | flat-2, flat-3, flat-4 | 44 / 60 | 54 / 80 | 50 / 59 | 28 / 40 | 3 / 6 | - | - |
| 11i | land in blocks too large | over 5 % of these blocks' land | Q250, Q305 | 138 / 300 | most 16.5 % of their land | river-13-30x6 (16.5) | flat-1, flat-3, flat-4 | 26 / 60 | 31 / 80 | 28 / 60 | 18 / 40 | 24 / 30 | 8 / 10 | 3 / 20 |
| 11j | land in blocks too large, rows along the wall | over 5 % of these blocks' land | Q314 | 134 / 300 | most 39.2 % of their land | flat-40 (39.2) | flat-2, flat-3, flat-4 | 35 / 60 | 43 / 80 | 34 / 60 | 21 / 40 | 1 / 30 | 0 / 10 | 0 / 20 |
| 11k | land in blocks too large, loose groups | over 5 % of these blocks' land | Q342 | 179 / 245 | most 100 % of their land | relief-3000-19 (100) | flat-2, flat-3, flat-4 | 44 / 60 | 54 / 80 | 50 / 59 | 28 / 40 | 3 / 6 | - | - |
| 11e | block without a street | over 2 m from any street edge | - | 29 / 300 | 41 blocks | relief-60-9 (3) | flat-36, river-13, river-23 | 1 / 60 | 5 / 80 | 9 / 60 | 10 / 40 | 2 / 30 | 1 / 10 | 1 / 20 |
| 11f | sliver of a block | under 60 m2 | Q291 | 234 / 300 | 554 blocks | relief-3000-10 (9) | flat-1, flat-2, flat-3 | 52 / 60 | 63 / 80 | 48 / 60 | 29 / 40 | 27 / 30 | 10 / 10 | 5 / 20 |
| 11h | block recorded with no land | any | Q286 | 134 / 300 | 215 blocks | river-11 (5) | flat-1, flat-2, flat-4 | 27 / 60 | 35 / 80 | 28 / 60 | 19 / 40 | 18 / 30 | 7 / 10 | 0 / 20 |
| 13a | main road zigzags at a gate | two bends over 45 degrees or one over 75, within 100 m | Q285, Q288 | 299 / 300 | 1 526 gates | relief-3000-15 (12) | flat-1, flat-2, flat-3 | 60 / 60 | 80 / 80 | 60 / 60 | 40 / 40 | 30 / 30 | 10 / 10 | 19 / 20 |
| 13c | main road bends at a bridge | a bend over 45 degrees within 30 m | - | 45 / 67 | 46 bridges | river-18 (2) | river-11, river-12, river-13 | - | 15 / 25 | 17 / 24 | 12 / 17 | - | - | 1 / 1 |
| 13d | main road hooks at the square | over 60 degrees within 20 m | - | 213 / 300 | 355 ends | river-4 (5) | flat-1, flat-2, flat-3 | 47 / 60 | 57 / 80 | 44 / 60 | 30 / 40 | 18 / 30 | 6 / 10 | 11 / 20 |
| 13e | main road on the wall's line beside its gate | within 8 m for over 25 m | Q344, Q359 | 38 / 300 | 89 places | relief-3000-1 (5) | flat-52, relief-60-1, relief-60-22 | 1 / 60 | 0 / 80 | 3 / 60 | 1 / 40 | 25 / 30 | 7 / 10 | 1 / 20 |
| 13f | main roads part at a narrow angle | under 30 degrees | Q301, Q382 | 20 / 300 | 23 forks | river-11 (2) | flat-1, flat-16, flat-31 | 4 / 60 | 2 / 80 | 3 / 60 | 3 / 40 | 6 / 30 | 2 / 10 | 0 / 20 |
| 13g | main road dead straight | 500 m within 3 m of one line | Q285, Q288 | 191 / 300 | 360 pieces | flat-1 (5) | flat-1, flat-3, flat-6 | 41 / 60 | 63 / 80 | 45 / 60 | 31 / 40 | 9 / 30 | 2 / 10 | 0 / 20 |
| 13h | gate whose road runs to the next gate | within 30 m of it | Q299, Q330 | 23 / 300 | 26 gates | relief-3000-14 (2) | relief-3000-1, relief-3000-2, relief-3000-3 | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 16 / 30 | 7 / 10 | 0 / 20 |
| 13i | gate's road winds inside its wall | over twice the straight way | Q285, Q361 | 72 / 300 | 381 gates | relief-3000-15 (13) | flat-3, flat-9, flat-12 | 7 / 60 | 8 / 80 | 10 / 60 | 7 / 40 | 30 / 30 | 10 / 10 | 0 / 20 |
| 13j | long wall without a gate | over 1 200 m, the river front aside | Q300, Q370 | 61 / 300 | 85 stretches | relief-3000-3 (3) | flat-3, flat-21, flat-24 | 3 / 60 | 5 / 80 | 11 / 60 | 8 / 40 | 26 / 30 | 8 / 10 | 0 / 20 |
| 13k | houses outside against a shared wall | over 300 m | Q341 | 12 / 202 | 7 900 m | river-62 (1 030) | flat-8, river-23, river-62 | 1 / 40 | 2 / 52 | 5 / 40 | 4 / 30 | 0 / 21 | 0 / 6 | 0 / 13 |
| 13l | river widens at a step | over 1.6 times within 60 m | Q281, Q294 | 19 / 240 | 19 places | river-1 (1) | river-1, river-11, river-18 | - | 8 / 80 | 6 / 60 | 2 / 40 | 1 / 30 | 2 / 10 | 0 / 20 |
| 13m | river drawn in steps of 45 degrees | over a third of its banks | Q123 | 9 / 142 | most 59.2 % of the banks | relief-60-13 (59.2) | relief-60-13, relief-60-25, relief-60-42 | - | 0 / 53 | 4 / 45 | 1 / 30 | 4 / 10 | 0 / 2 | 0 / 2 |
| 13n | walled land far from a street | over 200 m from any, pieces over 1 000 m2 | - | 150 / 300 | 620 ha | river-47 (49.7) | flat-1, flat-3, flat-8 | 31 / 60 | 38 / 80 | 34 / 60 | 24 / 40 | 19 / 30 | 4 / 10 | 0 / 20 |
| 13o | walled land without a street | any over 1 000 m2 | Q377 | 3 / 300 | 15.5 ha | relief-60-13 (8.78) | relief-60-13, relief-60c-20, river-6-30x6 | 0 / 60 | 0 / 80 | 1 / 60 | 1 / 40 | 0 / 30 | 0 / 10 | 1 / 20 |
| 13p | suburb that stands off the wall | over 5 ha, over 80 m of open land | - | 2 / 300 | 224 ha | relief-3000-22 (164) | relief-3000-18, relief-3000-22 | 0 / 60 | 0 / 80 | 0 / 60 | 0 / 40 | 2 / 30 | 0 / 10 | 0 / 20 |
| 13q | town cut off along the map's edge | within 60 m for over 40 m | - | 2 / 280 | 343 m | relief-60-52 (204) | river-52, relief-60-52 | 0 / 60 | 1 / 80 | 1 / 60 | 0 / 40 | 0 / 30 | 0 / 10 | 20 / 20 |
| 13r | suburb too thin for houses | under 20 m wide along 40 m of main road | - | 77 / 300 | 5 488 m | relief-3000-5 (248) | flat-9, flat-11, flat-12 | 14 / 60 | 20 / 80 | 15 / 60 | 14 / 40 | 11 / 30 | 2 / 10 | 1 / 20 |
| 13s | hamlet's lane cuts across a suburb | over 30 m | Q342 | 183 / 245 | 352 lanes | relief-60c-38 (5) | flat-1, flat-2, flat-3 | 48 / 60 | 57 / 80 | 46 / 59 | 31 / 40 | 1 / 6 | - | - |
| 13t | block too thin | under 12 m, over 60 m2 | Q291 | 280 / 300 | 1 253 blocks | flat-2 (12) | flat-1, flat-2, flat-3 | 58 / 60 | 78 / 80 | 59 / 60 | 39 / 40 | 30 / 30 | 10 / 10 | 6 / 20 |
| 13v | river's bank bends to a point | over 90 degrees over arms of 30 m | Q281 | 65 / 172 | 105 places | relief-60c-12 (6) | river-1, river-8, river-12 | - | 18 / 57 | 25 / 51 | 15 / 35 | 6 / 12 | 1 / 4 | 0 / 13 |
| 12 | seconds in S1 | none | - | 300 measured | 360 s, middle 1.1 | relief-60-44 (9.8) | - | 0.2 | 1.1 | 1.6 | 1.5 | 1.7 | 1.1 | 0.2 |
| 12 | seconds in S3 | none | - | 300 measured | 728 s, middle 2.1 | relief-60-44 (10.8) | - | 1.6 | 2.1 | 2.2 | 2.2 | 4.2 | 4.4 | 0.4 |
| 12 | seconds in S4 | none | - | 300 measured | 206 s, middle 0.7 | river-59 (2.9) | - | 0.6 | 0.7 | 0.7 | 0.6 | 0.9 | 1.0 | 0.0 |
| 12 | seconds in S5 | none | - | 300 measured | 1993 s, middle 6.6 | relief-3000-21 (24.6) | - | 6.2 | 6.8 | 7.0 | 7.2 | 13.5 | 12.0 | 0.3 |
| 12 | seconds in S6 | none | - | 300 measured | 241 s, middle 0.8 | river-59 (2.3) | - | 0.7 | 0.8 | 0.8 | 0.8 | 0.7 | 0.8 | 0.1 |
| 12 | seconds in S8 | none | - | 300 measured | 2331 s, middle 7.6 | relief-3000-21 (17.2) | - | 7.4 | 7.4 | 7.6 | 7.2 | 10.7 | 11.6 | 0.4 |

Beside the table:

- 1: stage rows that do not hold (`rows`): 0 of 300 towns that tell them.
- 1: failures in the run's own report: 0 of 300 towns that tell them.
- 2b: distance to the water, m: 2 297.
- 2c: distance to the first wall, m: 329.
- 3c: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 4c: hectares beyond, middle town: 23.5.
- 5a: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 5c: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 9a1: held over asked, middle town: 1.00.
- 9a2: held over asked, middle town: 1.00.
- 9a3: held over asked, middle town: 1.
- 9b: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 9b: held over asked, middle wall: 0.99.
- 9c: share outside, %: 37.0.
- 10a: quarters over the law, middle town: 0.
- 10b: largest quarter over the band, middle town: 1.44.
- 10c: smallest quarter over the least, middle town: 1.11.
- 10h, no fault: land left open outside the wall: 39.9 ha in 287 of 300 towns, most in relief-60-15 (0.63).
- 11b: share of these blocks over the limit, %: 1.37.
- 11c: share of these blocks over the limit, %: 0.
- 11d: share of these blocks over the limit, %: 3.70.
- 11i: share of the land, middle town, %: 4.81.
- 11j: share of the land, middle town, %: 0.
- 11k: share of the land, middle town, %: 12.7.
- 11l, no fault: block land left uncut: 587 ha in 286 of 300 towns, most in relief-60c-24 (6.71); middle town, ha: 1.86.
- 11g, no fault: block that keeps its court: 1 748 blocks in 286 of 300 towns, most in river-31 (21).
- 13a: bends a km of road within 100 m of a gate, middle town: 6.88.
- 13b, no fault: main road bends away from gates: 212 bends in 103 of 300 towns, most in river-64 (19); bends a km of road, middle town: 0.
- 13i: length over the straight way, middle gate: 1.10.
- 13j: longest stretch, middle town, m: 1 000.
- 13m: share of the banks, middle town, %: 12.5.
- 13q: the small frame (river 30x6) stands in its own column alone; it has this by its size.
- 13t: share of the blocks, %: 0.38.
- 13u, no fault: blocks in the core larger than in the suburbs: most 3.89 times in 252 of 300 towns, most in relief-3000-27 (3.89); middle town: 2.08.
