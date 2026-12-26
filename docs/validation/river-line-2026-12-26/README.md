# The river's line: the trial for M0-e-02 S7 (Q400), 2026-12-26

Base: wip/road-ends-base @ 73647546 with HM's prototype for M0-e-03 S6 laid on it. Node 24.12.0. Towns: `tools/session/towns/towns300.txt`, of which 240 have a river. The prototype touches `packages/site/src/hydro/` alone.

**In short: all three faults lie in the course and its widths, none in the outline. The prototype takes them away but for two places at 90 and 91 degrees. 91 of the 240 rivers move. No river and no map is lost; one town (river 51) loses the one bridge it had.**

| fault | before | after |
|---|---|---|
| (a) a bank bends to a point | 105 places, 65 of 172 towns | 2 places, 2 towns |
| (b) a river widens over 1.6 times within 60 m | 19 of 240 towns | 0 |
| (c) a course in steps of 45 degrees | 9 of 142 towns | 0 of 141 |

The "before" column is the fault sheet's own count, met exactly by S1 alone (`trial/meas.py` calls the sheet's measures).

## The causes, by place

* **(a) The course.** All 105 places lie on the inner bank, 0.98 to 1.11 half-widths from the course. The course bends there tighter than half the river's width allows. None lies at a mouth, a joining arm or a step of the outline.
* **(b) The easing of S6.** It lets every river grow 25 cm for each metre of course: 15 m in 60 m, which nearly doubles a river of 20 m. No mouth and no arm is among the 19.
* **(c) The last try** (`traceRiver`'s last part) runs through every cell's centre along the whole river, though the ground refuses ordinary knots only in places.

## The cures

* (a) Where a bank would bend to a point on the map, the course is smoothed there, less and less towards the stretch's ends, if it still fits.
* (b) Where the width would grow over 1.5 times in 60 m, the whole profile is raised until it grows at most 1.3 times.
* (c) The last try uses ordinary knots and goes to finer ones, and at last to the cells' centres, only about the places that fail.

## The holds

| hold | result |
|---|---|
| no river lost | 240 of 240 laid; none refused, none cut past the cap, none off the core that reached it |
| no map lost | 91 of 91 moved towns laid S1 to S6 (`trial/compare.md`) |
| no bridge lost | built bridges 55 before, 62 after; five towns get their first; **river 51 loses its only one**: a country road crossed the river at the map's top edge, 2.4 km from the town, and now leaves the map on the near bank |
| the outline within Q281's 10 m | at most 1.4 m from the exact shape in the moved rivers, 3.3 m before |
| S1's time at most 5 % more | 56 towns, each side on two processes, nothing beside: 2.6 % less over all; unmoved towns 0.4 % less, their output equal byte for byte. The hydrology of a moved river takes about 45 ms more, its outline about 100 ms less |
| a course without a fault keeps every byte | 149 of the 157 without a counted fault; see below |

**Rivers that move without a counted fault: eight** (relief-60 26, 36; relief-60c 26, 27, 36; river 29, 60; relief-3000 27). River 29 and 60, relief-60 26 and relief-60c 26 have a point in the outer 60 m of the map, which the measure skips. Relief-60 36 has a bend the course's own reading puts just over 90 degrees and the measure just under. Relief-60c 36 has a growth of the width just at the limit of 1.5. Relief-60c 27 and relief-3000 27 are last tries whose steps stay under the measure's third or are too short on the map to be measured. The course moves by 15 m in the middle river, 46 m in nine of ten, 191 m at most (relief-3000 8, its corner of the map only).

The other faults of the sheet stay level on the 91 towns. A little worse: short dead ends 332 to 362, long walls without a gate 32 to 37, quarters too large 255 to 265. A little better: walls on a river without a road over it 3 to 1 towns, parts without a road 27 to 19, houses against a shared wall 4 830 to 2 370 m.

## Looked at by the child

River 1, 11, 13, 39, 40, 59; relief-60 13, 17, 25, 42, 43, 48, 57; relief-60c 12; relief-3000 8. The first form passed every count and was wrong: it left a new corner on the outer bank at both ends of each eased stretch. Hence the fading, and its pin. Still plain to see: relief-60 43 and relief-60c 12 look as before; the course's own reading there is just under 90 degrees, the drawn bank's 91 and 90. The picture for the owner is `river-line.png`.

## Tests

* site/test/hydro: 92 of 96 green. The four reds state the old rules and are named in the entry.
* site/test/water: all green on the last form (283 of 287 with site/test/hydro, the same four red); site/test/terrain green on the first form. PLAT_FUZZ_RUNS=10 for all of them.
* Lint: no error in the prototype.
* **Not this item's:** the build stops at two type errors in HM's test (`test/water/hardening-s6.test.ts:238` and `:239`); the scan has one unreviewed hit, `water/polygons.ts:745`, a comment in a file only HM's patch touches.

## The refuter

`review.md`, 16 points, all folded in. Point 1 was a fault of the prototype: where a river crosses the map's edge, a width could fall downstream. Point 9 was a shift nobody had declared: the last try drew more numbers from the stream the tributaries share. Both are mended in `trial/prototype.patch`. The counts, measured again, are the same; seven courses changed in width near the map's edge, and those seven towns were laid whole again, with a map and as many bridges as before. The other 84 stand as measured (`trial/compare.md` is of the first form). The new pins are written, not tried: the builder proves them.

## New faults met

A tributary's bank can bend to a point too (relief-60 seeds 4 and 8 with two tributaries, and 18 of the small fixtures). No town of the 300 has a tributary: class 2.

## Not run

S8 on the moved towns; TOWN and METROPOLIS; the 4 000 census rivers; layout's and testkit's tests; full fuzz strength; an estuary or a tributary on whole towns (the 240 have none). A control knot stays where it was drawn, so at an eased bend it can lie off the course.

## Questions

1. River 51's bridge: may it go? Recommended: yes, the road has no river to cross any more.
2. Shall the threshold of (a) be 88 degrees? It cures one of the two places left and moves three more towns. Recommended: no.
3. HM's round ends the last bank faults of the outline; nothing of Q400 needs a line there. Recommended: bind no line of M0-e-03 for Q400.
