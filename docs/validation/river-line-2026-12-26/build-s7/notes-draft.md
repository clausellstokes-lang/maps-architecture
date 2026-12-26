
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

@@MUTANTS@@

### The declared shift: 240 river towns (CITY; river 1 to 80, relief-60 1 to 60, relief-60c 1 to 40, relief-3000 and relief-3000c 1 to 30), S1 through the runner

@@TOWNS@@

### Whole towns: the moved ones, S1 to S6

@@FULL@@

### The refusal census (J264 (4), N-58) and verdicts (J290)

@@CENSUS@@

### What moves in other items' tests — REPORTED, for the session's joint landing (nothing edited)

@@SEAMS@@

### Gates

@@GATES@@
