# Part A — where S3's wall, S4 and S5 spend their time today (MEASURED, wip/seed-router @ 00a132cf)

Production bundle, one fresh process a run, nothing else running. The split is a separate profile run (V8, 200 µs); its totals
are 10 – 30 % above the plain runs. The counts are exact (V8 precise coverage), a third run. Commands: proto/README.md.

## 1. Plain runs (ms, median of three, smallest – largest)

| town | S3's wall | S4 | S5 whole | S5a | S5b | S5c | S5d | load |
|---|---|---|---|---|---|---|---|---|
| fusion 3 | 1 598 (1 557 – 1 619) | 332 (319 – 407) | 3 370 (3 260 – 3 487) | 1 764 (1 718 – 1 890) | 714 (689 – 725) | 326 (318 – 336) | 539 (518 – 553) | 1.04 – 1.25 |
| integrated 4 | 1 493 (1 462 – 1 527) | 345 (315 – 351) | 3 238 (3 173 – 3 268) | 1 806 (1 802 – 1 883) | 681 (677 – 701) | 206 (198 – 222) | 498 (480 – 501) | 1.08 – 1.36 |
| relief-60 1 | 1 944 | 680 | 119 657 | 116 474 | 1 391 | 303 | 1 464 | 1.06 – 1.06 |
| relief-60 2 | 17 470 (17 192 – 17 965) | 438 (420 – 453) | 25 205 (25 138 – 26 617) | 23 269 (23 220 – 24 684) | 784 (781 – 787) | 248 (235 – 249) | 894 (887 – 895) | 1.04 – 1.29 |

relief-60 seed 1 is one plain run: it takes three minutes. The load is the one-minute figure read as each run ends: the run itself, and nothing beside it.

## 2. The split (ms, profile run)

| town | step | total | plain geometry | scratch overlay | writes to the arena | rest of the batch | index reads outside a write | collector |
|---|---|---|---|---|---|---|---|---|
| fusion 3 | S3's wall | 2 076 | 562 | **1 245** | 140 | 26 | 3 | 97 |
| | S5b | 850 | **532** | 0 | 247 | 32 | 0 | 35 |
| | S5a | 2 216 | 656 | **1 275** | 145 | 41 | 2 | 89 |
| | S5c | 436 | 70 | 0 | 187 | 128 | 0 | 41 |
| | S5d | 658 | 30 | 0 | 0 | 0 | **610** | 18 |
| integrated 4 | S3's wall | 2 175 | 517 | **1 404** | 128 | 28 | 2 | 95 |
| | S5b | 915 | **636** | 0 | 206 | 32 | 1 | 32 |
| | S5a | 2 545 | 754 | **1 421** | 178 | 70 | 4 | 102 |
| | S5c | 370 | 100 | 0 | 139 | 72 | 5 | 41 |
| | S5d | 663 | 30 | 0 | 0 | 0 | **609** | 25 |
| relief-60 1 | S3's wall | 2 260 | 662 | **1 111** | 317 | 81 | 13 | 75 |
| | S5b | 1 758 | **1 167** | 0 | 432 | 66 | 0 | 81 |
| | S5a | 133 772 | 14 390 | **114 120** | 393 | 136 | 18 | 4 706 |
| | S5c | 481 | 111 | 0 | 136 | 166 | 1 | 37 |
| | S5d | 1 500 | 133 | 0 | 0 | 0 | **1 318** | 50 |
| relief-60 2 | S3's wall | 21 367 | 3 075 | **17 230** | 181 | 24 | 7 | 849 |
| | S5b | 906 | **619** | 0 | 215 | 37 | 0 | 29 |
| | S5a | 26 196 | 3 707 | **21 277** | 213 | 60 | 4 | 928 |
| | S5c | 300 | 68 | 0 | 137 | 63 | 0 | 14 |
| | S5d | 942 | 38 | 0 | 0 | 0 | **877** | 27 |

Savepoints and trial insertions with a rollback: 0 – 1 rollback a town; no savepoint frame reaches a millisecond. (The one planned
batch that is always rejected, S5a's gate plan, is a few splits.) S4 on fusion 3 is about 60 % writes, 40 % geometry; its frames share
the profile's row "other" with the driver, so it has no row here.

## 3. Counts (CITY)

| what | fusion 3: S3 wall · S4 · S5b · S5a · S5c · S5d | integrated 4 |
|---|---|---|
| scratch overlays | 110 · 0 · 0 · 106 · 0 · 0 | 108 · 0 · 0 · 106 · 0 · 0 |
| insertions (`insertChain`) | 6 926 · 14 · 7 · 7 171 · 295 · 0 | 6 713 · 16 · 7 · 7 488 · 294 · 0 |
| index queries | 149 708 · 26 797 · 25 967 · 157 850 · 6 842 · 11 432 | 145 666 · 26 012 · 23 112 · 163 811 · 6 306 · 11 441 |
| face walks | 36 882 · 5 722 · 6 241 · 41 092 · 4 938 · 68 379 | 35 890 · 5 510 · 4 947 · 41 823 · 3 404 · 62 993 |
| point locations | 58 · 0 · 0 · 64 · 0 · 11 432 | 58 · 0 · 0 · 64 · 0 · 11 441 |
| foot-of-a-point on a wall side | 20.3 M · 0 · 0.3 M · 27.3 M · 0.2 M · 0 | 19.5 M · 0 · 0.3 M · 29.5 M · 0.2 M · 0 |
| proposals judged (S5c) | 366 | 367 |

## 4. What the two October readings turn out to be

* **"The overlay carries a third of S5"**: more. It is 56 – 58 % of S5a and 60 – 65 % of S3's wall on a flat town, 81 – 85 % where the 40 m
  re-offset repair of the wall (F-WALL's first rung) runs — in S5a on both relief-60 seeds, and in nearly every one of the twenty small site towns measured (their
  S5a takes 2.9 – 8.2 s, one 28 s, against 0.3 – 1.2 s on the sixteen flat towns of that size). A WRONG GROWTH LAW: one segment is one insertion, and
  every insertion walks the whole ring of the face it touches again, so an overlay costs segments × ring.
* **"The departure check runs over samples × ring"**: true: 2 200 – 2 900 side checks, 20 – 30 million foot computations, 0.25 – 0.4 s
  a wall. A wrong growth law too.
* **S5d is one query asked 11 400 times**: 93 % of it is `pointLocate`, one cell of the lattice at a time, each walking whole faces.
* **S5b is the same outline taken four times** and an all-pairs simplifier: two thirds of it is plain geometry.
* **S5c is no leading cost**: 0.6 – 0.9 ms a proposal, of which the legality test is a tenth.
* A main road's insertion asks **3 700 queries a chain**, about 50 a segment, mostly over empty ground: a constant factor.
