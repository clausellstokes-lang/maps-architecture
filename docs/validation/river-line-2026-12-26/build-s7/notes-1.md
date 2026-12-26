
## Hardening round S7 (lane `build/M0-e-02-fix-s7`, 2026-12-26; the session's round on queue row Q400 (a), (b), (c); J237 (2), J238, J263 Q1, J264, J290, J567, N-45, N-58; choices C-1300) — the builder's row-by-row outcome

Inside the item's owns only. Source: `hydro/ease.ts` (new: `bankPoints`, `easeBends`), `hydro/strategy.ts` (`easedCourse`,
`limitGrowth`, both file-level; `widthProfile` takes an optional `sees`), `hydro/trace.ts` (`retracedLine`, file-level, the last
try taken out of `traceRiver`; `looseCourse`; `MeanderDraws.again`; `TraceOptions.sees`, optional), `hydro/params.ts` (their
constants), `hydro/index.ts` (its header alone: it names the new file-level helpers, and `carveJoint` and `JointBed`, which note N-s6c-4
missed; no export line changes). Tests: `ease.test.ts` (9) and `last-try.test.ts` (6), new; `widths.test.ts` (+6, one re-made);
`river.test.ts` (one re-made); `relief-bar.test.ts` (two re-made); `support.ts` gains the whole towns (the town root's minted key,
`baseTerrain`, the river request restated) and the tests' own measures of a drawn bank. BEFORE is the tree with M0-e-03 S6.

The managing seat's trial (`docs/validation/river-line-2026-12-26/`) was read whole and its measured form followed; the code is
written anew. Set side by side on 240 river towns, **the two give the same courses, vertex for vertex, and the same knots; the
widths differ in 26 towns by 1 or 2 cm**, because the limit's raise here goes to the next whole centimetre up, so that 1.3 is
never passed, and reads the bar of 1.5 without a rounding.

| row | outcome | what changed | pins | mutants |
|---|---|---|---|---|
| LINE 1 (Q400 (a)) | **FIXED**, a declared shift | The river's course, chosen and whole, is read against the widths it would have, on a copy of the field. Where a bank turns by over 90 degrees over arms of 30 m on the map, the stretch is laid anew at 5 m and smoothed, less and less towards its ends, until the bank turns by under some 80 degrees (else 87) and the course neither touches itself, nor cuts past the cap, nor leaves the core it reached. A place nothing cures stays | `ease.test.ts` | 1a to 1k |
| LINE 2 (Q400 (b)) | **FIXED**, a declared shift | After S6's easing and before the estuary: with a growth of over 1.5 times in 60 m on the map, the whole profile is raised from its end up to at most 1.3 times | `widths.test.ts`, 'limitGrowth …' (5), the town of seed 39, the bar over 162 bodies | 2a to 2g |
| LINE 3 (Q400 (c)) | **FIXED**, a declared shift | The last try draws the descent line with ordinary knots and goes to ½, ¼ and the cells' centres only within three cells of each failure, at most 160 redrawings; else, and for a line with under 400 m on the map, today's course | `last-try.test.ts`; the three re-made tests | 3a to 3i |

**One choice of form.** The core's hold is one of the easing's own conditions (`easedCourse`'s last argument), not a test on the
finished course: a place whose easing would take the river out of the core stays, and the others are still eased. It meets the
entry's sentence, and it is pinned. No town of the census comes near it.

### What stays, by name

* **Two places of the entry, as it says:** relief-60c seed 12 near (-202, -460) m and relief-60 seed 43 near (1833, 1719) m. This
  lane's measure of the drawn bank (every 4 m, arms of 30 m, 60 m and more inside the map) reads 94 and 93 degrees there; the
  course's own reading is just under 90, so the easing does not see them.
* **A third at the limit, by this lane's measure alone:** relief-60 seed 44 near (-122, -754) m, 90.3 degrees, 91.9 before the
  round. The trial's measure, whose reads start elsewhere on the ring, counts none there.
* **A tributary's course is not eased, nor a degraded river's.** A tributary's bank can still bend to a point (the trial names
  relief-60 with two tributaries, seeds 4 and 8). No town has a tributary today.
* A control knot stays where it was drawn, so beside an eased bend it lies off the course. Its reader in src, the mouth's split
  (`water/polygons.ts`), takes the nearest point on the course.
* At a mouth the estuary's factor lies on top of the limit and the width may grow by more than 1.6 times in 60 m: lawful.

### The re-made tests, each because it stated the old rule

| test | the old rule | now |
|---|---|---|
| `widths.test.ts` 'no river and no tributary widens in one step …' | the widths are the law eased | the law eased and then limited, by the test's own limit; on the map no growth over 1.5 times. Of the 162 bodies 24 widened in one step (26 before: two courses moved), and the limit acts on four |
| `river.test.ts` 'a tributary down a steep gully …' | each knot after the inlet is a cell's centre | knots of the line, within half the control spacing of the gully's axis, under half as many as cells; the course is their smoothing |
| `relief-bar.test.ts` 'Q123: on the 3 000 m relief …' | the knots are every cell's centre of the line | keys 4 and 8: knots laid from the line's centres in its order, under half of the cells with their own centre. Key 2's line never crosses the map: every centre, as before |
| `relief-bar.test.ts` 'Q123: the line re-trace after a third re-trace …' | the same | keys 19 and 31 run off the map: every centre, as before; with the whole arena seen the same re-trace has the same events and ordinary knots |

### The mutants (J169, J183)

In the lane's mirror (deleted), each alone, on `test/hydro`'s ease, widths, last-try, river, relief-bar and strategy files
(three tests of the D8 receipt and of the reliefs' default bearing left out), fuzz seed 1300, no bail. The clean mirror: 88 / 88.

| id | mutation | red | among them |
|---|---|---|---|
| 1a | a point is a turn of over 60 degrees | 4 | the course of relief-3000c seed 2, which has none; the town of seed 13 |
| 1b | no easing | 6 | the town of seed 13, the stretches' ends, the flow arrays |
| 1c | the fade taken out | 1 | 'at the ends of every eased stretch …', alone |
| 1d | `filledCm` left out of the copy | 3 | 'the flow arrays …'; relief-3000 seed 8 throws 'cells lie on a drainage cycle' |
| 1e, 1e2 | `flowDir`, `flatRank` left out | 1, 1 | 'the flow arrays …', alone |
| 1e3 | `flowAccum` left out | **0** | equivalent: `accumulate` makes a new array and never writes the old one. The copy keeps it, as the entry asks |
| 1f, 1g, 1h | the cap's check out; the touch's; the core's | 1, 1, 1 | 'past the cap …'; 'on the river itself …'; 'out of the core …', each alone |
| 1i | what is off the map read too | 9 | 'off the map nothing is read …' |
| 1j | the trace keeps its own course | 1 | the town of seed 13: other control knots |
| 1k, 1l | the stretch's widths lost; a zero with a sign kept | 1, 1 | 'a turn of 107 degrees …' |
| 2a | vertices off the map skipped in the raise | 4 | 'the map decides only whether …' |
| 2b | the limit after the estuary | 1 | 'the limit comes before the estuary's widening …', alone |
| 2c | the raise reads the widths before it | 5 | 'a river of 20 m …', the random profiles |
| 2d, 2g | 1.5 for both numbers; 1.3 for both | 7, 5 | 'the bar is 1.5 times …', the random profiles |
| 2e | no limit | 7 | the town of seed 39, the bar over 162 bodies |
| 2f | rounded, not up | 6 | 'the bar is 1.5 times …', the random profiles |
| 3a | the place that made the bed left out | 7 | relief-60 seed 13 |
| 3b | the whole line goes down | 6 | relief-3000 seed 8 |
| 3c | the course through the centres refused | 8 | the line under 400 m, the bounded redrawings |
| 3d | fresh numbers drawn | 1 | 'the last try draws no number …', alone |
| 3e | no ordinary knots | 8 | both towns, the gully |
| 3f | the bound ignored | 1 | 'the redrawings are bounded …', alone |
| 3g | no least length on the map | 6 | the line under 400 m |
| 3h, 3h2 | one stretch of a touch alone goes down, the later; the earlier | 1, 1 | relief-3000 seed 8's knots, alone |
| 3i | the cells beside a failure left out | 6 | relief-3000 seed 8, the gully |

Four pins were written or sharpened because a mutant lived at first (1k, 1l, 3d, 3h). A last pass over them alone ends the table. For 3d the town of the entry, relief-60 seed
13, does not serve: its re-traces drew as many numbers as the finest knots ask for (960 either way), and so do the twelve
other towns read. Key 31 of the 3 000 m relief does: 90 drawn, 144 asked.


### The declared shift: 240 river towns (CITY; river 1 to 80, relief-60 1 to 60, relief-60c 1 to 40, relief-3000 and relief-3000c 1 to 30), S1 through the runner

This lane's own reading of the drawn water (every 4 m; a point: over 90 degrees over arms of 30 m, 60 m and more inside the
map; eight directions: over a third of the bank within 3 degrees of them).

| | 240 river towns, before → after | 400 census towns (four families, seeds 0 to 99), before → after |
|---|---|---|
| rivers that move | 92 (80 in their course, 12 in their widths alone) | 145 (135; 10) |
| a bank that bends to a point | 120 places in 64 of 144 towns with a bank there → 3 in 3 | 193 in 95 of 199 → 8 in 8 |
| a growth of over 1.6 times in 60 m on the map; the largest | 15 → 0; 2.16 → 1.48 | 18 → 0; 2.16 → 1.48 |
| a third of the bank in the eight directions | 10 → 2 (relief-3000 seeds 2 and 8, 0.37 and 0.35; 0.58 and 0.56 before) | 34 → 5 |
| the course's move on the map: middle, nine in ten, largest | 17 m, 57 m, 191 m (relief-3000 8) | 18 m, 64 m, 1 108 m (relief-60c 51, another inlet) |
| crossing sites | 6 344 → 6 320 (17 towns) | 9 813 → 9 767 |
| S1 refused; bodies dropped; `retried`; cuts past the cap; widths that fall | 0; 0; 0; 0; 0, both | 0; 0; 0; 0; 0, both |
| rivers off the core that reached it; `fits`, requested rows | none; equal | none; equal |

A river that does not move leaves S1's whole output equal byte for byte. The trial's 91 moved towns are among the 92; the other is
relief-3000c 12, a last try with 0.44 of its bank in the eight directions. The trial's list ends that family at a lower seed.

* **Another attempt's river.** In relief-60 39 and relief-3000 8 and 27 (16 of the 400) the river enters elsewhere: no attempt
  reaches the core there, F-RIVER takes the one that passes nearest, and a last try with ordinary knots passes at another
  distance than one through the centres.
* **Moved without a fault by this measure:** eleven of the 92 — river 18, 29, 48, 60, relief-60 18, 20, 26, relief-60c 26, 27, 36, relief-3000 27.
  Seven of the entry's eight are among them (relief-60 36 has a point by this lane's reads); river 18 and 48, relief-60 18 and 20
  grow by over 1.5 and at most 1.6 times. The causes are the README's: a point in the outer 60 m of the map, a bend or a growth just at
  the limit, a last try under a third.
* **Eight points left in the 400:** the three named above; relief-60 88, 95, relief-60c 67, 93 (90 to 95 degrees, the course's own
  reading just under 90, as with the entry's two); and **relief-60c 85, 124 degrees near (-1600, 2211) m, 117 before: no bend.** Two limbs of one
  loop pass each other 48 m apart, under the river's width of 53 m, and their banks meet. The self-touch test asks for the
  class's narrowest channel alone. Another cause than this row's; for the queue.
* **A last try left as it was:** relief-3000 58 (0.54), under 400 m of its line on the map.


### Whole towns: the moved ones, S1 to S6

@@FULL@@

### The refusal census (J264 (4), N-58) and verdicts (J290)

| | before | after |
|---|---|---|
| 640 towns above through S1 (240 and 400; 160 stand in both lists) | 0 refused, 0 dropped | 0, 0 |
| the ten small fixtures: nine bearings, both cells, no or two tributaries, no mouth or an estuary, seeds 1 to 3; 2 160 runs through `runRivers` and `runS1` | 0 refused; 1 body dropped, `refused` | 0; the same body |

On the small fixtures 116 runs move (46 rivers, 80 tributaries, in 70 runs a tributary alone: its own last try or its own limit);
every river's and tributary's attempt, `fits`, core, outfall and requested row is equal; the growths of over 1.6 times without a mouth go from 19 to 0;
no width falls, no cut passes the cap, D8 stands on every cell. `runRivers` refuses nothing, before or after. The one dropped
body is a course laid on another (OUR OWN INTERMEDIATE; C-0229 (2)), M0-e-03's, unmoved.


### What moves in other items' tests — REPORTED, for the session's joint landing (nothing edited)

@@SEAMS@@

### Gates

@@GATES@@
