84. **N-84 the mutants: 52, 51 red**, each in a mirror (since deleted) against the test files named, the file restored by copy
    and compared; the survivor is stated.

    | mutant | red in |
    |---|---|
    | LINE 1: the enclosure not held; held as a copy; stage 1's `first` for every stage; `withPins` without the rounding (4) | `boundary` |
    | the selection alone held; the water not held; a node T does not reach held (3) | `held-unit` |
    | the edge not rounded; stage 1's boundary without its reach (2) | the bar; `growth` |
    | LINE 2: `withPins` without it; never asked (2) | `boundary`; `later-towns` |
    | LINE 3: the 100 m in the first pass only; against the crossings alone; off (3) | `later-roads` |
    | the floor off on an unwalled stage, binding or absent on a walled one, read for picks and not for crossings (4) | `later-roads`, `later-towns`, `spawn` |
    | the re-draw against earlier picks only; not measured; no steps between re-draws; the first sixteen alone; the last reason kept (5) | `later-roads` |
    | no pass inside the floor on a walled stage; one on an unwalled (2) | `later-roads` |
    | the outside start given to a walled stage; to none; its point a pin; the approach over its own way out; its end short of the frame (5) | `later-roads`, `growth` |
    | an outside candidate's bearing read at the contour (1) | `spawn` |
    | a source outside the edge for a road into it; the deck edges left in the reach; an edge crossed twice let through (3) | `later-roads`, `guards` |
    | LINE 4: a draw a candidate; no block where no pick is owed; a block of as many as are owed (3) | `spawn` |
    | LINE 5: the edge's crossings for the course's; the roads' crossings to `laid`; the band against the line (3) | `later-course` |
    | a refusal of the strips or the trace handed on; two gates on one crossing; a gate its road does not cross at (3) | `later-course` |
    | the second try inside the first's batch, for any refusal, not at all; its refusal the answer; the plan made inside the batch (5) | `later-course` |
    | the further crossings on the line as handed on; on roads with a gate alone; the line without the gates' vertices (3) | `later-course` |

    SURVIVES: a re-draw taken without reading the roads laid against the outline it turns (N-77, defensive). Two pins were
    found wanting by a first pass and mended: the bar let a flat town fall back from its course unseen (`bar.ts` asks for the
    course now), and nothing held the reach of stage 1's boundary.
85. **N-85 the gates, on the final files (2026-12-25).** `install --frozen-lockfile`, lint (`probe-red ok`) and build exit 0; the content
    scan SCANRESULT. NEAR at full strength: `test/growth/s5ab` NEAR2RESULT; `test/siting` (seed 240751443) 21 red, 20 of them red on the
    base at the same seed (`decks` 8, `shore` 6, `stage-edge` 6) and one new, `selection.test.ts` (N-86). The two files of
    `test/growth` that read sources from disk (`s5cd/locator`, `s5ab/guards`) at 1 000 runs: SCANTESTS. RELATED@1000 was not run (the
    round's order).
    **The four folders at 10 runs, seed 779804154, against the base's 50 reds:** 88 files, 951 passed, 46 red. GONE, 13, all of `s5ab`. STANDING, 37:
    backbone 19, enceinte 3, `s5cd` 9, pipeline 6, the base's list line for line. NEW, seven beside two of `later-course` that ran
    while its file was being changed (green in NEAR): `enceinte/laid.test.ts`, one case at vitest's 5 000 ms on a loaded
    machine (LAIDALONE); and six of M0-c-05's, in N-86.
86. **N-86 for the session: what other files need, none edited here.**
    * `packages/layout/test/siting/selection.test.ts` line 190 (M0-c-01's): it lays each stage's set again without what it was asked with.
      It passes with `plain(st.boundary.set, setAsked(st.boundary))`, `setAsked` a file export of growth/boundary.ts.
    * seams-3: `packages/layout/src/growth/capacity.ts` line 434 (the top-up takes no reach yet) and `packages/testkit/src/edge/rows.ts` lines 84
      and 109 (EP-04/S5b counts no draw where the block is drawn).
    * M0-c-05's tests that hold named towns: `s5cd/seeds.test.ts`, flat 2, 3 and 6 at 900 ha ('no stage holds a seed': six stand on the
      roads now); `s5cd/draws.test.ts`, seeds 1 and 9 (the same, one seed); `s5cd/city.test.ts` flat CITY 1: a street cut at the
      stage's edge ends 0.57 cm outside it, for a cut on a side is laid on the lattice, and the test (line 44) allows 2 cm from a VERTEX of the
      edge alone.
    * KI: two roads of one stage may leave one vertex of a standing road (5 of 110 on flat 1 to 15; 3 of 111 on the base): C-0244 (6) bars a
      road from a junction that stands, and the first of the two is not standing yet. Two T junctions on one vertex, committed as
      two records. Suggested for M0-c-04 S11.
