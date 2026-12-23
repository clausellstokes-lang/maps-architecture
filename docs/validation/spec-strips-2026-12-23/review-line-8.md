# REF8: the later gate's stub in `stageStops` ("line 8")

Verdict: the claim holds. The repair as drafted does not: it turns walls that commit today into refusals and can write a broken strip.
It stands with changes 1-4.

Hand cases: `/home/user/maps-scratch/ref8/x.ts`, bundled by `build.mjs` (patches at bundle time, no source edited).
Site: `flatFixture(1, 400 ha / 30 ha)`, stage 2 square outline, hand-laid ways, `traceStage(2, …)`.
`stub` = the tree; `road` = the draft (`--line8`'s two patches); `fix` = the draft with changes 1-3.
"way in strip" = length of `way` edges with a `wall_strip:2-*` face beside them. "loose" = setback edges with one face on both sides.

| case | stub | road (draft) | fix |
|---|---|---|---|
| road bends 45° outside the gate | ok, 6.1 m way in strip | ok, 0 | not run |
| road runs along the wall outside | ok, 145.9 m way in strip | ok, 0 | not run |
| one way crosses the wall 3 times (`twice`) | ok, faces 3/3, loose 0 | **ok, faces 3/2, loose 126.3 m, 20 free pieces** | ok 3/3, loose 0 |
| one way crosses the wall twice (`thrice2`) | ok 2/2 | ok 2/2, 8 duplicate free pieces | ok 2/2, 0 |
| way starts at the gate | ok | **REFUSED E_INVARIANT** | not run |
| way ends at the gate | ok | **REFUSED E_INVARIANT** | ok (stub kept) |
| two ways meet end to end at the gate | ok | **REFUSED** | ok |
| T at the gate, the ending way read first | ok | **REFUSED** | ok (the through way) |
| T at the gate, the through way read first | ok | ok, 4 duplicate free pieces | not run |
| gate 10 m from the NORTH frame | ok | ok | not run |
| gate 10 m from the SOUTH frame, either laying order | ok | **REFUSED E_INVARIANT** | ok |
| the same, road oblique | ok, 0.7 m in strip | **REFUSED** | ok, 0 |
| the same, road along the wall | ok, 84.7 m in strip | **REFUSED** | ok, 0 |

## Changes

1. **MUST: `outwardOf` must not trust the path's direction** (enceinte/strips.ts, the `borderCaps` loop).
   Evidence: `outwardOf` says "the path runs inward to outward". A stub always does. A run read from the arena does not: `runPoints` gave (0,-100000) → (0,-34000) for the south road in BOTH laying orders.
   The cap then aims across the town, `toFrame` is farther than `reach`, no border cap is laid (`border: 0`, stub 2), and the lawful wall is refused: "a side's lines closed no strip face — the outer side: vertex (0, -99000) is gate:100's gate vertex".
   Even a consistent direction would be wrong at one crossing of a way that leaves, re-enters and leaves.
   Change: after `outwardOf`, flip when it leads into the trace:
   `let d = outwardOf(c.stop.path, T); if (inside(trace, { x: t.x + d.x * 100, y: t.y + d.y * 100 })) d = { x: -d.x, y: -d.y };` then `toFrame(T, d, opts.frame)`. Correct `outwardOf`'s comment.
   This also reaches stage 1 and the arena's other ways, so run stage 1's pins and declare any shift.

2. **MUST: one corridor per run, however many of the stage's gates stand on it** (`layStrips`, the first loop over `stops`).
   Evidence: the draft pushes the whole run once per gate, so identical regions. Line ends are capped from one copy; the other copies' ring pieces are laid as `freePieces`. In `twice` the batch COMMITS with a strip face missing and 126 m of setback line bounding nothing. That is silent wrong geometry, worse than a refusal.
   It is reachable: `traceStep` makes EVERY meeting of a way with the outline a gate, grazes included.
   Not seen in the relief-3000 runs already on disk that hold a stage-2 record (four CITY, one test-size: no two corridors share a path; those are stub or line-7/8 records), so town runs will not expose it.
   Change: in that loop skip a way stop whose `path` equals that of a corridor already pushed (have `stopsFromArena` return the same run array and compare by identity). Keep the stop in `stops`, so `gateAt` still holds every gate. The dropped stop's gate vertex stays barred by `whyNot`'s depth clause: it lies a half-width deep.

3. **MUST: read the road only where the gate is an INTERIOR vertex of a run, by one shared test.**
   Evidence: the four end-of-run cases above. A run that ends at the gate has a flat end there: the other side is not cut, its face holds the gate vertex, `whyNot` refuses.
   The prototype's `standsOnWay` and `wayThrough` also disagree. `standsOnWay` looks only at half-edges leaving the vertex, so a run's first vertex passes and its last vertex does not, unless another way leaves there; `wayThrough` takes any vertex of the FIRST way in arena order.
   Can S5a make such a gate? An S5b road starts on a way vertex that is no junction or gate, and runs through its destination, so its own gate is interior. But `placeGateVertices` snaps a crossing to a way vertex within 2 · TOUCH_CM, which can be a T; `crossingsThrough`'s comment keeps "a meeting at a run's end". Rare, not excluded by any check I found.
   Change: `wayThrough` returns only a run where the index is `> 0` and `< run.length - 1`; export it (file level) and let `stageStops` skip its stub exactly when it returns a run. No interior run: the stub, as today. Drop `standsOnWay` and its `try/catch`; dead slots are what `isHalfEdgeLive` is for.
   Left open: at a T the ending way is still read by nobody, because `gateAt` skips its run. Have the loop skip only the runs actually used as stops, or record this as a known limit.

4. **MUST: move the test oracle with the code.** `packages/layout/test/enceinte/support.ts` `stopPaths` (lines 372-437) rebuilds the stub for stage ≥ 2 ("M0-c-04's stageStops"). `coveredCorridorPoints` (RQ5_SEEDS, 1671642301 "stage 2's inner strip at the stand-in corridor's far end") measures against it, and `corridor.test.ts` 303-305 states it.
   Left alone, the oracle measures a corridor that no longer exists: it can go red on right code, and it stays green on this very defect.
   Change: for stage ≥ 2 take the run through the gate vertex, else the stub; reword both comments and the seed's label. TYPED_SEEDS and seed 3980833922 (a pinned stage-2 outer face) must be re-run. I did not run them.

5. **MUST: a choices row.** C-0292 (1) and C-0452 (Q27) state the stub as the stage's rule, so this supersedes them in that point.
   The ground is good. C-0292 (1) adopted the stub as "the same rule as `stopsFromArena`"; C-0448 (7) then changed that rule to "the way chain through a gate's vertex read whole" (RQ5), and C-0452 kept the stub with "no shift". C-0448 (10) only sets the merge contract and does not rule for the stub.
   Declare the shift (strip faces, and all that S5c, S6 and S8 read from them) and rewrite the comment above `stageStops` and `traceStage`'s "each main gate's way".

6. **MUST: keep `wayHalfWidthCm: half` in the call, and pin it.** With no way stop left, `widest` is undefined and `stopsFromArena` throws a RangeError. Side effect to declare: a stage with no main gate now reads arena ways that have no record at `half`; before it skipped them.

7. **SHOULD: state the width as a choice.** An S5b road is recorded at `primary`'s low value (8 m at CITY, half 400 cm) and gets 700 cm (`through`'s high value, 14 m). It is over-wide, never narrow, and equals the stub's width, so it is no regression. But the over-width now follows the road wherever it runs in the band, while C-0474 gives every other way its own width.
   Either note it, or take the largest half-width `localStretches` gives for that run's record, `half` when there is none. Do not cut a gate's run into stretches: the joints would be flat ends near the gate.

8. **SHOULD: pins and mutants.**
   Pins, all through `traceStage` on the hand site: (a) `along`: 0 m of way in a stage-2 strip (145.9 before); (b) `twice`: faces 3/3 and no loose setback edge; (c) `southFrame` and `southAlong` commit, with `nearFrame` as twin; (d) `endsAtGate`, `twoMeet`, `tAtGateEndFirst` commit; (e) a gate on no way keeps the stub.
   Mutants: stub always; no `wayHalfWidthCm`; the interior test dropped; the duplicate-run test dropped; the flip dropped; `half` replaced by 0.5 · `half`.

## What I could not refute

- The claim. A given stop puts the gate in `skip.gates`; `gateAt` then skips the run through it; `corridors` is not passed for k ≥ 2; `whyNot` reads only `wayCorridors`. Nothing else reads that run. One precision: only the RUN through the gate is unread; other runs of the same way are read. The metres on relief-3000 are yours, I did not re-measure them.
- The long run far from its gate. Only the stage's own trace, lines and faces are cut, so the first wall's strips are untouched. A single run crossing the trace several times is right once it is ONE corridor (`fix` on `twice`).
- `nearest` and `sideOf` on a bent path: they choose the fallback cap, and otherwise only whether the straight cap may replace the ring piece. By reading, `sideOf` can give a wrong sign outside a turn sharper than 90°; no case of mine reached it.
- `whyNot`'s centreline clause: a path vertex lies a half-width deep in its own corridor, so it bars only faces that do overlap it. The gate-vertex clause is right for an interior gate.
- No growth or testkit test found by grep pins the stub's coordinates; only the oracle in change 4 does. `strips.test.ts` 241 pins the no-way fallback, which stays.

## What I did not check

- No vitest file run, no whole town run with `fix`; the seeds of change 4 and the bench drift fixtures are open.
- Water together with a road read whole (a bridgehead gate, whose run crosses the span and the water stop).
- Whether real stage-2 or later walls come within the outer strip's width of the frame, so how often change 1 bites. The site there was made by hand.
- Stage 1 under change 1's flip; time and work limits; stages 3 and up.
