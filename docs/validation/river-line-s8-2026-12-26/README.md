# A side river's bank and a cut river's: the trial for M0-e-02 S8, 2026-12-26

**In short: S7's own easing, handed these two kinds of course, is enough. 17 points on 15 rivers go to 0; no other river changes.**

Base: S7's prototype (`../river-line-2026-12-26/trial/prototype.patch`), not S7 as built. 504 runs, each with two side rivers: the ten small fixtures (480) and the 60 m and 3 000 m relief at CITY (24). A point is measure 13v's, read to 2 m from the map's edge; a mouth's corners and the round end of a cut river are left out.

| rivers | how many | points before | after |
|---|---|---|---|
| main, whole or cut | 504 | 0 | 0 |
| side, whole | 910 | 7 | 0 |
| side, cut short | 98 | 10 | 0 |

* The 15 rivers with a point move, and no other. None is lost or left out of the polygons; fit, core, outfall and receiver are the same.
* The 240 river towns are equal byte for byte to S7's.
* site/test/hydro and site/test/water, PLAT_FUZZ_RUNS=10: 283 of 287 green, the same four red as S7's prototype alone.
* The refuter of S7 counted 18 small side rivers with a point by the course's own reading; this count reads the drawn bank and finds 11 places on 10 of them.
* **Where it stops:** the reader's other seeds (`review.md`, 3) leave points on 16 cut rivers of one fixture, the ridge at CITY, because an eased course would touch itself. They stay.
* The reader's nine points are folded into the entry; its first two are mended in the patch, and the 504 runs were made again.
* Not run: whole towns with side rivers (there are none), TOWN and METROPOLIS on the large relief, full fuzz strength. The pins and mutants of the entry are written, not tried by the child.

`trial/places.txt` names the places; `s8.test.ts` (laid into packages/site/test/hydro), `run8.sh` and `m8.py` make them again.
