## Hardening round S8 (lane `build/M0-c-02-fix-s8`, 2026-12-23) — the builder's rows

The session's hardening round S8 of the item (J237 (2), J238, J567; leg 2 of the merged round M0-c-01 S7 → this, J443),
nine lines. Choices row C-0567. Read outside plat/: the managing seat's two measurements the brief names
(`docs/validation/spec-c02-s8-2026-12-22/`, `docs/validation/spec-strips-2026-12-23/`: the README and the named probe
files of each, nothing else there). Scratch: `/home/user/maps-scratch/waves/build-M0-c-02-fix-s8/` (`base/`, the tree
before the round with M0-c-01 S7 in it, and `after/`, each with behaviour-neutral hooks; `derive.ts` derives one town,
`drive.py` many, one process each; `cw.ts` compares `crossWater` of two trees on stored inputs; `mutants.py`), the
self-check mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-c-02-fix-s8/` (no link out of it). "Red on the base"
is that test file run in `base/`.

82. **N-82 LINE 1 — the bank settled on the wrong side: FIXED, PINNED; a DECLARED SHIFT.** `water.ts` `crossWater` looks,
    under a band, at the side before an entry that moved and at the side after an exit that moved. Over the water: the
    settling is undone and the crossing made again by `bankRoute` with one condition more on a pair (`free`: the chord
    between the banks' landings passes no vertex). `runStraight` then drops the walked points where the side from the last
    land point to the bank is dry, within the band and drops no pin. No pair: the crossing stands as it was made, unsettled
    and not clear. The public signature is unchanged; the crossings to route are kept inside (`crossOnce`).
    * Relief-60 `coarse` 242, stage 1: the third crossing, (43307, 25449) → (50245, 32253) before, is now
      (43022, 25227) → (56739, 38692). Its input is frozen as `fixtures/relief60c-s242-stage1.json`.
    * Pins: `crossing.test.ts` (P1, P1b, the gate among the walked points, the ring's start in the crossing, the straight
      side beyond the band, no band; 16 cases with line 2's, 13 red on the base), `s3seeds.test.ts` seed 242.
    * The refusal's text is as it was; for a crossing refused under this line alone it says 'its chord passes an existing
      vertex no shore holds, or leaves the water once its banks are settled', which names the settling and not the land side
      (the text is pinned verbatim by `bend.test.ts`).
83. **N-83 LINE 2 — the walk back over followed shore: FIXED, PINNED; a DECLARED SHIFT.** `cutBack` in `crossWater`, after
    every crossing is made and before anything is settled, for every routed crossing. Read with the brief: the walked
    points include the boundary's own shore point the walk starts at, so a ring that returns to that very point is cut
    as well. Relief-60 `coarse` 239, stage 2: 4 points leave the ring; its input is `fixtures/relief60c-s239-stage2.json`.
    Pins: `crossing.test.ts` P2 (as drawn, turned over; a gate in the loop), `s5seeds.test.ts` seed 239.
84. **N-84 LINE 3 — the acute corner: FIXED, PINNED; a DECLARED SHIFT.** `trace.ts` `partedCorners`, a pass of its own over
    the merged ring, and `baseOn`, which makes a retry's baseline from another (the merged one too, unchanged). An end is
    stepped once at the most, so the pass ends. The baseline carries its own pins into the rungs, the simplify and the
    insertion. Relief-60 `default` 42 commits S1 – S5.
    * Pins: `corner.test.ts`, seven hand cases (each ring in order, reversed and across its wrap) and the town's stored
      input, `fixtures/relief60-s42-stage2.json`, 125 kB: refused on the base with the census's text (416 s alone),
      committed with the pass (547 s beside two other runs). So it runs under PLAT_SITE_SEEDS=full; the hand cases always.
    * The later-rung describe of `s5seeds.test.ts` is gone; `fwall.test.ts`'s two hand cases pin the message.
85. **N-85 LINE 4 — N-64, N-65, N-67, N-68: PINNED, tests only.** The drafts as given, but for the n52 fixture's field
    `inCorridor`, now the two points off the centreline. `mergedNear` is exported from its file only.
86. **N-86 LINE 5 — N-72: BUILT, tests only.** `support.ts` `siteSeeds`; `siteseeds.test.ts` (the three answers; the scan,
    each file printed again without its comments, three planted forms). Case counts, the same in both
    settings as registered (run / skipped): `s3seeds` 123, whole 123 / 0, unset 7 / 116; `s5seeds` 17, whole 17 / 0, unset
    3 / 14; `q173sites` 8, whole 8 / 0, unset 1 / 7. The frozen town of `corner.test.ts` runs under `full` alone (8 / 0,
    7 / 1). The reduced run of the three files: @REDUCED_TIME@.
    * Seams, reported and not built: (a) and (b) of the brief; and `tools/session/near.sh:27`, whose job `s5-later-rungs`
      filters on 'later rungs' and would run seven commit seeds a second time. Seed 242's cell is named as the F-WALL cell
      of its fixture, so near.sh's cell filter runs it.
87. **N-87 LINE 6 — the second try: BUILT, PINNED.** `TraceOptions.bandSlackCm`; `BAND_MOVED_TAG`, `BAND_SLACK_CM`,
    `bandMoved` exported from `trace.ts` only; `traceWithStrips` and `traceStage` call once more on the tag alone.
    Pins: `bandslack.test.ts`, `test/growth/s5ab/second-try.test.ts` (every batch counted). SLACK_USE
88. **N-88 LINE 7 — one corridor a road: FIXED, PINNED; a DECLARED REPAIR.** `strips.ts` `layStrips`: in the loop over
    `extras`, the first corridor of a gate that a GIVEN stop still holds by its window takes the window's index in
    `regions` and `corridors`, the stop kept but for its path; any other stands beside it, as before. Per gate: two gates
    whose routes share a stretch may still hold it twice, where the first route covers the second.
    * Pins: `strips.test.ts` relief-3000 at the test size, S1 – S3, seed 13 (P1: no side over 100 m; 248 m on the base) and
      seed 1 (P5: `loose` empty, 4 inner and 7 outer strips, counted on this tree), both in the default run;
      `oneroad.test.ts` P2 (four roads), P3, P4, P6 (three turns).
    * What moved, before and after: @S7N@
89. **N-89 LINE 8 — a later wall's strips read the standing road: FIXED, PINNED; a DECLARED SHIFT.**
    `growth/boundary.ts` `stageStops` gives no stub where `strips.ts` `wayThrough` returns a run with the gate's vertex
    inside it; `traceStage` hands `wayHalfWidthCm: half`; one corridor a run (`samePath`); a cap at the frame turned round
    where it leads into the wall. The oracle `stopPaths` (`support.ts`) finds the standing road by its own walk of the arena.
    * Pins: `later-gates.test.ts` R1 – R5; `corridor.test.ts` under the moved oracle (R0: seven cases red on the base, 46 to
      223 corridor points in a strip). `span.test.ts`'s 'strips that would break a span …' lost its premise, as the brief
      says; it now plants the line over the deck through a wrapped `insertChain` and keeps its purpose.
    * What moved, before and after: @S8N@
90. **N-90 LINE 9 — the setback line that bounds nothing: BUILT, PINNED; NO-SHIFT.** `StripsLaid.loose`
    (`strips.ts` `looseRuns`, not exported; read through `k.view(key, 1)` after the commit); `pipeline/base.ts` `countLoose`
    counts W_SETBACK_LOOSE in S3 and in S5a's step, once a run longer than `widthsCm.outer`. Pins: `oneroad.test.ts` G1, G4,
    G5; `strips.test.ts` seed 3 (G2); `test/pipeline/base/loose.test.ts` (G3).
    * Runs met over the census: @TIPN@ The warning: @WARNN@
    * Seam, reported and not built: `packages/testkit/src/ladders/chain.ts` (M0-x-05's) holds its own bodies of S3 and S5a
      and does not count the code.
91. **N-91 The mutants.** 51, each in the self-check mirror (its link check empty, `@plat/kernel` resolved inside it), one at a
    time, `--maxWorkers=1 --bail=1` on the test file named; each file put back and compared after: 51 killed.
    * Line 1 (`crossing.test.ts`): only the exit's side read; only the entry's; no contact condition; the spur kept; the
      trimming's gate guard, its band test dropped; the failed route handed on as clear.
    * Line 2 (`crossing.test.ts`): only the entry's walk cut; only the exit's; the nearest point; only a route of line 1
      cut; the keep set left; the gate guard dropped.
    * Line 3 (`corner.test.ts`): no second pass (the frozen town, under `full`); no step; its dry test dropped; the
      clearance at 26 cm; the stepped pin not moved in the pins.
    * Line 4: X131b, X132c, X132d, XD1 (`ways.test.ts`), XF1, XN1 (`fwall.test.ts`).
    * Line 5 (`siteseeds.test.ts`): a file reading the environment by itself, by name and by bracket; any value read as `full`.
    * Line 6 (`bandslack.test.ts`, `second-try.test.ts`): the slack at 26 cm; the proof held to the smaller band; the
      second try on the first seam; on any refusal, its refusal returned (both, at each caller).
    * Line 7: the window kept beside the route — red under P2, P1, and, each run alone, P5 and P6 at 0.37 / 0.8 and at
      1.2 rad; the stop's path left; a corridor in another gate's place (`oneroad.test.ts`, `strips.test.ts`).
    * Line 8: the stub always; the width not passed; a run's end taken; one road, two corridors; the cap's direction; half
      the width (R0 in `corridor.test.ts` and R3) (`later-gates.test.ts`).
    * Line 9: every setback edge listed; runs not joined; every enceinte's edges; the shortest first (`oneroad.test.ts`);
      the bound dropped; S5a's count dropped (`loose.test.ts`).
92. **N-92 The census.** CENSUS
93. **N-93 The gates, NEAR, RELATED@1000, the whole seed lists.** GATES
