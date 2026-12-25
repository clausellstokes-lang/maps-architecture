# M0-a-08 — the checker's minor notes (for the hardening milestone M4)

Lane `check/M0-a-08`, 2026-10-05. These notes do not fail the item (J180). The one blocker, B-1, is in
`checks/M0-a-08.md`, which also defines the mutant ids (K…, H…) used below.

1. **K30 survives: a half-width list longer than the input points is not pinned.** C-0196 (2) and `buffer.ts` say the
   list has one entry per input point, "a RangeError otherwise". The test "a list of another length … is the caller's
   error" (`buffer.test.ts:208`) checks a shorter list only. Mutant K30 changes `!== total` to `< total`, so a longer
   list is accepted and its extra entries are ignored; it survives every test. This is a caller error that the design
   does not name, so it is minor. Suggested pin, run in the seat's mirror (green on the real code, red under K30):
   `expect(() => buffer([[pt(0, 0), pt(1000, 0)]], [100, 100, 100], 'round', 'flat')).toThrow(RangeError)`.
2. **The overlay's defences are never reached on the drawn domains (K14, K15, K16).** The seat ran probes in an
   instrumented mirror: 2 400 draws of the agreement families (seed 7) and 4 000 dense random rings in 3 m and 30 m
   boxes (seed 11).
   * K14 (`glueWalks` off) and K15 (`balanceFlow` off): neither function's body was reached in any draw.
   * K16 (a segment's off-path edges counted +1): the off-path case was reached in 65 draws (buffer 10, offsetFace 9,
     dense booleans 46), and no output changed, because `balanceFlow` cancels the stray flow. C-0206 (4) records this
     redundancy.
   So N-41 (3)'s "a mutant that counts each traversal as positive turns it red" holds only when `balanceFlow` is also
   off. M4 should either construct an input that reaches `glueWalks` and `balanceFlow`, or turn them into asserted
   invariants. It could also pin `overlay.net` before balancing.
3. **K31 is equivalent: `ringEdgeParts`' `lens[b] >= w1 && lens[i] >= w1` condition is redundant.** Take a point x in
   the disc of radius w at vertex v that neither strip nor v's outer sector covers. Then x lies beyond one edge's far
   end. If that edge has length L, x's squared distance to the edge's other vertex is less than |x − v|² − L². So x
   lies in that vertex's disc too, and the descent strictly decreases, ending in a strip, a sector or a round cap. The
   module comment and C-0196 (3) say the strips cover a join's inner side "only where both edges are at least d long",
   which is stricter than needed. No change is required. The sawtooth test passes with and without the condition.
4. **H04: the snap-rounded re-judge's "area bound unchanged" has no meta-test.** Mutant H04 lets a re-judged case pass
   when its snap-rounded verdict fails on anything other than the face count alone. It survives the kill suite. The
   probe found the re-judge reached in 3 of 7 500 boolean and buffer draws, and H04's branch never reached. M4: a
   harness test with a planted oracle whose snap-rounded rings fail the area bound.
5. **H06: `judgeInset`'s lattice-edge settle (C-0206 (9), "a failure otherwise") is not wired to a test.**
   `harness.test.ts` tests `insetLeavesLattice` itself. The pins reach one settled case and one in-range case that does
   not return `E_OUT_OF_RANGE`. A mutant that settles every outward `E_OUT_OF_RANGE` survives. It is equivalent on
   honest inputs, because our `E_OUT_OF_RANGE` comes only from snapping the same half-plane geometry. M4: plant an
   `E_OUT_OF_RANGE` result through `judge` for an in-range face.
6. **H07: `judgeInset`'s non-convex branch has no meta-test.** A mutant that settles a non-convex face whatever our
   answer survives. The kernel test still holds `E_NON_CONVEX` on the L-face and the holed face (K36 is killed).
   M4: a harness test.
7. **H08: `oracleOffset`'s covered-face shortcut has no meta-test.** With the shortcut taken at half the farthest
   vertex distance, the kill suite at 300 cases per operation stays green. The real shortcut is correct: distance to a
   segment is convex, so its maximum over the face is at a vertex. The survival also shows that §3.7's attracted bound
   (perimeter × 36.8 cm) cannot tell a wrongly empty oracle from a small attracted remnant. M4: pin the shortcut with a
   face whose distance lies between half the farthest distance and the farthest distance.
8. **Evidence outside `plat/`.** C-0206 (7) and C-0208 cite repros under `~/maps-scratch/M0-a-08-blockers/`, as J196
   directs. Scratch is not durable. N-43 orders M0-a-05's round to pin both PENDING-S3 cases as tests. Until then, the
   seat's own replays (and this run's new line-B case) are in `~/maps-scratch/waves/check-M0-a-08/s3/`.
9. **`traceKept` throws a plain `Error`** ("arr: the kept boundary does not close") on a boundary walk that does not
   close. This is unreachable on a valid overlay. §3.11 and M0-k-04's runner expect "never a throw for a geometric
   reason". M4 could return `E_INVARIANT` instead.
10. **The PR run prints the report line of a failing operation only.** Under the default reporter, the
    `arr/<op>: … share …` lines of passing tests are not shown. In this check's 10⁴ run only offsetFace's line was
    printed; `--silent=false` shows them all (the 1 000-case run in the verdict). The guard is asserted for every
    operation either way. A seat that wants the shares should pass `--silent=false`.
11. **The kernel-side property tests have fixed sizes** (500, 300, 60 and 40 runs) and do not read `PLAT_FUZZ_RUNS`.
    The item's here-bar is the agreement, which does scale, so this is acceptable. M0-k-04's B-FUZZ runner owns the
    tier sizes.
12. **For the session (PENDING-S3 line B): a new case from this check's PR-size run.** The offsetFace face is
    `[[55992,48759],[60049,52439],[58810,57461],[61767,62912],[51476,60063],[44789,53887],[50022,51882]]`, with
    distances `[31,2705,320,1412,31,2705,320]`. Its |Δ| is 3 424 944.5 against a bound of 3 409 867.9. On
    `insertChain` alone, overlay segment s42, (50990, 54408) → (45757, 56413), commits `W_PLACED` through
    (48295, 57125), 1 572.9 cm off its segment. The result is identical on S2's code. Files: `new-off-case.json`,
    `new-off-segs.json`, `scan-routes.mts` in `~/maps-scratch/waves/check-M0-a-08/s3/`. N-43's fidelity bound covers
    it.

## Closing check (lane `check/M0-a-08-close-r1`, 2026-10-05): notes 13 – 16

13. **K35t survives: the exactness of insetRing's convexity check is pinned on the accepting side only.** B-1's new
    test pins that a straight-through vertex is accepted. The L-face and the holed face pin the refusal side, but only
    for a deep concavity. Mutant K35t changes `insetRing.ts:54` from `orient2d(…) < 0` to `orient2d(…) < -2000`, a
    tolerance. It survives the kernel folder (62/62) and testkit `pins`, `harness`, `guard` and `agreement-faces` at
    300 cases (23/23). On the real code, a 1 cm dent is refused `E_NON_CONVEX` (CONFIRMED in the mirror):
    `R([0,0],[500,1],[1000,0],[1000,600],[0,600])` and `R([0,0],[1000,0],[999,300],[1000,600],[0,600])`. Under K35t
    the first face gets a five-vertex inset. The real code is correct, so this is a hardening test and not a blocker.
    Suggested pin for M4 (or for M0-a-09 if it touches `insetRing`): both rings, inset 100, `toMatchObject({ ok: false,
    code: 'E_NON_CONVEX' })`. The probe is `~/maps-scratch/waves/check-M0-a-08/close-r1/probe/zz-dent.test.ts`.
14. **Note 2 still stands on hand-built stress inputs.** The probe `close-r1/probe/zz-glue.mts` ran 1 200 cases in an
    instrumented mirror: rectangles with corners 0 – 40 cm apart, rings with 1 – 30 cm chamfers, triangle tips 0 – 30 cm
    from an edge, and buffers of chains with 1 – 60 cm steps. `glueWalks` and `balanceFlow` were never reached. The
    off-path rule was reached once, and K14, K15 and K16 changed no output. The probe `zz-area.mts` ran 2 000
    near-coincident rectangle booleans against the exact overlap areas. The worst case was |Δ| / perimeter = 12.5 cm,
    an xor of 14 cm and 26 cm slivers that attraction (attractCm 26) folds to empty. That is inside the attracted bound
    of √2 · 26 = 36.8 cm. M4's suggestion in note 2 is unchanged.
15. **For the session (PENDING-S3 line A): fix round 1's two cases replay on `insertChain` alone.** The segments were
    re-derived from the arr code into `close-r1/s3/case{1,2}-segs.json`. In a fresh arena with the frame first,
    `insertChain` refuses s36 of 37 and s31 of 36 with E_INVARIANT 'insert: no route from (−17146, 12375) to
    (−17837, 10679) keeps clearance (§3.10)' and '… from (−48618, −42484) to (−47975, −44198) …'. That message is raised
    only at `insert/insertChain.ts:467`. The replay script is `close-r1/probe/zz-replay.mts`. This check's PR-size run
    (18:40 – 19:20) added one more case of each PENDING-S3 line. The files are in `close-r1/s3/`.
    * **Line A:** an `arb-stroke` buffer, w 89, round joins, square ends, attracted (`near-buffer-case.json`). `buffer`
      refuses E_INVARIANT 'insert: no route from (−65118, 64460) to (−65062, 64544) keeps clearance (§3.10)'. The
      refusing overlay group has 217 segments (`near-buffer-segs.json`, dumped by `probe/zz-dumpbuf.mts` in an
      instrumented mirror). On `insertChain` alone, s174 of 217 is refused with the same message.
    * **Line B:** an offsetFace `arb` case, attracted (`near-off-case.json`). The face has a pinch vertex
      (13286, −4124). Its |Δ| is 4 980 085.9 against a bound of 2 687 207.8. On `insertChain` alone
      (`probe/zz-off.mts`, 1 053 segments, 40 collapsed `E_DEGENERATE empty`, none refused otherwise), s90,
      (15090, −11467) → (5586, −8576), commits `W_ATTRACTED + W_PLACED + W_ACUTE_CORNER + W_STRETCH_SHARED` along a
      route 1 933.2 cm off its segment. The route-to-segment polygon is 6.72 × 10⁶ cm², which exceeds the
      2.29 × 10⁶ cm² excess. The next route is s69 at 910.0 cm (`W_PLACED + W_WEDGE_ROUTED`), and every other route
      is within 62.6 cm. This is N-43 B's far landing.
16. **For the session, not this item: a red in M0-a-09's in-flight test.** The related run (PLAT_FUZZ_RUNS=1000,
    19:23 – 19:27) was red only in `kernel/test/arr/bands/bfuzz.test.ts` ("kerb, corridorUnion and bandUnion on random
    street networks"), seed −1799559882. `corridorUnion` refused with `E_DEGENERATE`, which the test's
    `CORRIDOR_CODES` ['E_KEPT', 'E_INVARIANT'] does not list. The counterexample is
    `[[{"a":327,"b":4515,"hw":30,"knots":[60,5],"ends":"round"},{"a":702,"b":7960,"hw":1,"knots":null,"ends":"round"},{"a":4181,"b":0,"hw":1,"knots":null,"ends":"round"}]]`.
    The test, its import path's new files (`kerb`, `bandUnion`, `corridorUnion`, `tileRings`) and the refusal list
    are all M0-a-09's, and M0-a-09 is still being built (its 19:26 CHECKPOINT). None of M0-a-08's files changed: they
    are SHA-equal to its landed record. So the red is not this item's gate (J193 (3)). It is passed to M0-a-09's
    builder and checker, who should decide whether `booleans`' documented `E_DEGENERATE empty` should reach
    `corridorUnion`'s caller.

## Closing check of session fix round S1 (lane `check/M0-a-08-close-s1`, 2026-10-06): notes 17 – 21

The mutant ids (Q…) are defined in `checks/M0-a-08-s1.md`. None of these notes fails the item (N-45, J202).

17. **KI: Q07 survives, because the per-family binding of the refusal cap is not pinned.** The mutant has `verdict`
    apply `insertChainRefusalCap('buffer', runs)` for every operation. It passes both item folders at 1 000, because
    `harness.test.ts:324` exercises `verdict` for `buffer` only and no family comes near buffer's cap. The real code is
    right: `support.ts:1339` binds `op`, and probe `close-s1/m2/packages/testkit/zz-percap.mts` executed `verdict` for
    all seven operations at cap and cap + 1 (union … insetRing 1 / 2:CAP, buffer 105 / 106:CAP, offsetFace 56 /
    57:CAP). *Suggested handling:* in `harness.test.ts`, loop over `Object.keys(REFUSAL_MEASURE)` and assert that
    `verdict(h, op, 10_000)` throws the "measured cap" message at `insertChainRefusalCap(op, 10_000) + 1` and only the
    guard at the cap. This is one loop. Hardening milestone M4, or the next round that touches the harness.
18. **KI: Q11 survives, because the ratchet's baseline is not pinned against a raise.** `REFUSAL_MEASURE` (buffer 830
    in 12 seeds, offsetFace 413 in 13) is the ratchet baseline of N-46 (4), and "a cap only falls". However, a raise
    of a count (Q11: offsetFace 413 → 826) passes every test, so only review of C-0231's table guards it. *Suggested
    handling:* a pin test asserting each family's per-10⁴ rate ≤ C-0231's measured value (69.17 and 31.77; 0 for the
    rest), so that a raise needs an explicit test edit under a session ruling, as for M0-a-05's `caps.ts`, if the
    session wants the ratchet enforced mechanically. M4, or the session.
19. **Q09 is equivalent on the drawn domain.** The mutant counts a face service's setup refusal of any code
    (`faceOf`) as insertChain's, not only `E_INVARIANT` and `E_BELOW_MIN_EDGE`. Probe `zz-setup.mts` ran
    `arenaFaceOr` on 2 × 10⁴ offsetFace cases (seeds 7101 and −7203): 19 994 were `ok`, 6 had no bounded face
    (settled under both versions) and 0 were refused with any code. The mutant's direction is also stricter: it would
    count more refusals against the cap, never fewer. No action.
20. **Observation: offsetFace's rate on this check's seeds sits near its rate cap.** At the PR size, seeds 7013,
    7101, −7203, 7307 and −7409 gave offsetFace 39, 42, 34, 33 and 31 insertChain refusals. That is 35.8 per 10⁴,
    against the round's 31.77 and its rate cap of 36.46. The Poisson deviation is +1.6 σ, not significant. Pooled
    with the round's 13 seeds, the rate is 592 in 18 seeds = 32.9 per 10⁴. The largest single run is 42, against the
    run cap of 56. Buffer gave 78, 60, 72, 69 and 72 (70.2 per 10⁴ against 69.17, rate cap 76.37, run cap 105). Every
    one of the 413 probe refusals replays exactly on insertChain alone (exact-call replay, `close-s1/meas/`).
    *Suggested handling:* when the ratchet is next re-measured (KI-1, M0-a-05's to lower), pool these five seeds with
    the round's. Both families stay far above N-44's target of 1 per 10⁴ (KI-1).
21. **For the session, sooner than M4: the oracle hang is a gate flake.** C-0231 records polygon-clipping not
    terminating on about 1 offsetFace case in 1.2 × 10⁵ (register `oracleHang`). A PR-size near run draws a fresh
    fast-check seed each time unless `PLAT_FUZZ_SEED` is set, so about one run in 12 hits the hang and times out
    after 1 h. That makes a gate exit non-zero for a cause outside the code under test. This seat's 5 × 10⁴
    offsetFace cases (near run seed 7013 and four probe seeds) met no hang. *Suggested handling:* bound the oracle
    call before M0's milestone whole-suite run. C-0231's own remedy fits: a time-limited call read as the oracle's
    own-operand refusal, which C-0150 / N-40 already count. Owner: M0-k-03's oracle or this item's harness, as the
    session decides.

The rows below are from lane `check/M0-a-08-close-s2`, 2026-10-07: the closing check of session fix round S2 (J226,
the insetRing oracle's scaled frame, C-0261). Mutant ids T01 – T11 are defined in `checks/M0-a-08-s2.md`.

22. **KI: T03 survives, because `oracleInset`'s use of the largest k is not pinned.** The harness pins
    `insetFrameExponent` alone. Mutant T03 (`S = k >= 4 ? 16 : 1`, the rejected fixed-16× frame with its fall-back)
    passes the four inset-reaching files at 1 000. On the seat's seeds 8101, −8202, 8303, −8404 and 8505 (10⁴ each)
    T03 gives 0 failing verdicts, but its worst ratio |Δ| ÷ bound is 0.744 0.629 0.563 0.717 0.675 against the real
    code's 0.626 0.516 0.553 0.498 0.516, and each worst case has k < 4 (about 13 % of oracle calls). The real code
    takes the largest k (CONFIRMED by reading `const S = 2 ** k` and by the lower ratios). *Suggested handling:* pin
    one k ∈ 1..3 case whose ratio is far lower than with S = 1, or assert that `oracleInset` equals the construction
    at 2^`insetFrameExponent`. Hardening, M4.
23. **KI: T07 survives, because the dedupe and the zero-area drop after the final rounding are not pinned.** Without
    them a ring that rounding collapses would stay in the oracle's answer as a degenerate face. That would cause a
    false `faces` failure, which is a false red: it fails safe. Nothing in the seat's 5 × 10⁴ cases needed the drop.
    *Suggested handling:* a unit pin of `oracleInset` on a sub-centimetre sliver. M4.
24. **T08 is equivalent.** Rounding a half up instead of a half away from zero changes a vertex only at an exact tie.
    Both lattice points are then nearest, and the promise "rounded to the nearest centimetre once" still holds.
25. **T09 is equivalent on the lattice-range promise.** Sizing the frame on L instead of L + diag still keeps every
    strip corner inside 2²³. With L = 2 · diag + 4 · E, E > diag ÷ 2 + |d| and S · L < 4 × 10⁶, a corner lies within
    diag ÷ 2 + √2 · 1.25 · L < 7.6 × 10⁶ of the centre. C-0261's "+ diag" is margin. T11 (`INSET_FRAME_CM` 8 × 10⁶)
    passes 2²³ and is killed.
26. **Observation: the oracle still carries more than one rounding at very sharp vertices.** The seat measured
    against an exact closed form (half-plane intersection in doubles). On thin triangles, the new oracle's vertices lie
    up to 28.6 cm from the exact boundary (seed −8404; for example (−59223, −61396), (−64556, −59284),
    (−60939, −60759) at d = −851 gives 7.8 cm). There are two causes. Outward, a large spike leaves k small. Inward,
    the strips' residual tilt (about 0.7 ÷ S cm) is multiplied by 1 ÷ sin(θ ÷ 2) at the tip. The ratios on those
    cases stay ≤ 0.50, and ours stays ≤ 0.703 cm from exact on every case. C-0261's sentence "the oracle carries the
    one rounding ours carries" holds at moderate angles. *Suggested handling:* reword the sentence, or build the strip
    edges from exact line coefficients. M4.
27. **Observation for the session: oracle refusals shift a little.** On the seat's seeds, polygon-clipping's own
    refusals went from 1 1 2 1 0 (pre-fix) to 0 2 1 0 0 (post-fix). That is within C-0150's allowance of 10 per 10⁴.
    C-0261's "oracle refusals unchanged" holds on its own seeds only. Separately, the brief places ruling J226 in
    `checks/M0-spec-notes.md`, but that file has no J226 entry. Only C-0261 names it.

The row below is from lane `check/M0-a-08-close-s3`, 2026-10-09: the closing check of session fix round S3 (N-53 (5),
J242, `bridgeGaps`' re-read, C-0293). Mutant ids M1 – M7 are defined in `checks/M0-a-08-s3.md`.

28. **KI: M7 survives, because the bridge's splice into the walk is not pinned.** Mutant M7 drops `out.push(id + 1)`
    in `bridgeGaps`, so the bridge is inserted but left out of `walk.steps`. It passes `growth.test.ts`, the whole
    kernel folder `test/arr/booleans-buffers/`, `pins.test.ts` and `register.test.ts` at 1 000 (seed 9311, 154/154).
    The reason, PLAUSIBLE by reading: without the splice, `orientSegments` still gives the bridge segment its +1 from
    → to. `glueWalks` then adds a second shortest path from → to over the gap the walk now shows, and `balanceFlow`
    returns the surplus along a shortest path back. When the shortest path is unique, the two extra paths cancel, so
    the winding is unchanged. They can differ only where two shortest paths tie and enclose area. C-0196 (1)'s
    sentence "spliced into the walk, so the ring stays one closed walk of inserted edges" therefore has no test of its
    own. This predates round S3 and is not N-53's promise. *Suggested handling:* a pin that inspects `walk.steps` (or
    the per-pair `net`) after a bridged ring, or a case whose bridge path has a tied twin. Hardening, M4.

## Consolidation round C1 — the builder (lane `build/M0-a-08-consolidate-1`, 2026-10-12): changes, equivalence, map, mutants, N-c1-1 – N-c1-6

The kernel plan's R8 (`docs/build/consolidation/kernel-plan.md` §1.7 B-1 – B-5, §2's lines for `src/arr/`, §3.4),
J260, J263 Q1, Q5, Q6, Q8, J270 (b), J276 (4) (N-c2-4 of `checks/M0-a-01-notes.md`). No behaviour change; ids M01 – M37
are this section's mutants. Choices row C-0331; CLEAN-ROOM row L-0458.

**Changes and their equivalence.**

* **B-1.** `winding.ts` `distinct` and `offsetFace.ts` `distinct` deleted; both import `distinctRing` from
  `geom/common.ts` by path. The three bodies are identical token for token (diff of the bodies: empty). `arr/index.ts`'s
  exports unchanged.
* **B-2.** `winding.ts` exports `simpleLoops` and `dropStraight` (file-level; `arr/index.ts` names its exports, so the
  barrel is unchanged). `tileRings.ts` is M0-a-09's owns (M0-work.json), not this item's, so its import of the two is
  R9's (M0-a-09 c1) under J270 (b): two exact copies coexist until then (bodies diffed against winding.ts's: empty).
  The keep predicate (C-0206 (1)) is untouched.
* **B-3 and N-c2-4.** `buffer.ts`'s private `SCALE`/`div` (six call sites: `maxArcStep`, `arcSteps`, `clipToLattice`,
  the miter, the two cut legs) and `insetRing.ts`'s inline `ratio(sp · SCALE, (sp − sq) · SCALE, 'length')` in `clip`
  now call `num/exact.ts`'s `divScaled(num, den, 'length')`. **The same function:** `divScaled` computes
  `ratio(num · 2²⁰, den · 2²⁰, kind)` and returns the value or null; both replaced forms computed the same two products
  with the same constant (1 048 576) under the same kind, and insetRing's `t.ok ? t.value : 0` is `divScaled(…) ?? 0`
  (the value is a number whenever it is not null). Pinned by `buffer.test.ts` "the scaled quotient …": `Object.is`
  equality with the written-out quotient on 29 × 29 boundary pairs (±0, ±½, ±1.5, the floor 2⁻²⁰ and just below it,
  5e-324, 2⁵³, ±1e300, ±MAX_VALUE, ±∞, NaN), on the quotients the folder's constructions take, and on 2 000 fast-check
  doubles. `kerb.ts`'s exported `div` is R9's.
* **B-4. The tie rule found** (`winding.ts` shortestPath before this round, lines 376 – 434 of the pre-round file): the
  heap ordered `[distance, y, x, vertex]` by distance, then y, then x — the vertex slot was carried but never compared,
  and a vertex's distance and parent are replaced only on a strictly shorter path (`nd < old`). So ties are broken by
  the lattice point (the kernel's (y, x) order), not by slot: **no J263 Q5 report**. Adopted `geom/heap.ts`
  `BinaryHeap` (ties by the smaller item) with the item a vertex's rank in (y, x) order over u and every live
  half-edge's origin; with distinct keys the pop sequence of any correct min-heap is the same, so the paths are the
  same. The rank's last key `a − b` (and the old heap's push order) would decide only between two live vertices at one
  lattice point, which an arrangement does not hold (§3.10's hard row `one-vertex-per-point`). Evidence: a direct
  differential (both bodies in one instrumented file) over 380 overlays — tie-heavy grids of equal squares, diamonds,
  random stars — and 237 765 vertex pairs: 0 mismatches; pins `booleans.test.ts` "two equal paths round a square …"
  and "on a grid of equal squares …" (`shortestPath` exported from `winding.ts` for them; not from the index).
* **B-5.** Both `isConvexRing`s kept; `insetRing.ts`'s comment states the difference from `geom/lir.ts`'s private one.
  The plan's "K35t stays red, pinned by offset-inset.test.ts:161,168" was not so: K35t survived the first closing check
  (note 13). Note 13's suggested pin is added ("a dent of 1 cm is a right turn: E_NON_CONVEX …"), so K35t (M17) is red.
* **Comments.** `winding.ts`'s re-read comment (the arena's re-read rule, C-0286; C-0293) and its orientSegments
  defence comment; test comments without round narration:
  `growth.test.ts`, `booleans.test.ts`, testkit `support.ts`, `pins.test.ts`, `register.test.ts` (rows cited instead
  of "fix round S1/S2", "this round", "the PR run"). Pinned message texts unchanged (J263 Q6).
* **NO-SHIFT.** A seeded probe (booleans × 4 operations × 2 fill rules, overlays with their `net`, `faceOf` and
  winding labels, buffer and bufferParts over every join and end, faceEdges, offsetFace per-edge and uniform,
  insetRing at 0, ±d and small d, tileRings, ringEdgeParts, the arc steps, the `@plat/kernel` barrel's runtime names):
  41 414 lines before (pre-round mirror) and after (tree) byte-identical, sha256 0bc17ccc…; in the tiny-tables mode
  13 814 lines identical (cc178c8b…). Refusals of the registered families, seed 8611 × 1 000 (the agreement trio,
  `register`, `pins`): `PLAT_FUZZ_COUNTS` byte-identical — buffer 10 and offsetFace 6 insertChain `E_INVARIANT`, 0 own,
  booleans and insetRing 0 — and `PLAT_REFUSALS_OUT`'s 93 lines identical as a set (file order differs), verdict lines
  identical (96/96 both).

**Old file → new file map (J263 Q8).** None: no test file moved, merged or renamed (§3.4); every describe/it title
kept. Added: `booleans.test.ts` — describes "the overlay's shortest path breaks ties by lattice point, never by slot
(§3.3)" (2 cases) and "the kept boundary's trace helpers (simpleLoops, dropStraight; C-0206 (1))" (2 cases), and the
case "a ring given with repeated points … no warning"; `buffer.test.ts` — describe "the scaled quotient: buffer and
insetRing divide through num/exact.ts divScaled (§3.2 (8), C-0044)" (2 cases); `offset-inset.test.ts` — the case "a
dent of 1 cm is a right turn: E_NON_CONVEX …". Every added case but the four that read the new file-level exports is
green on the pre-round sources too.

**Mutants (37, in the mirror; the kernel folder and testkit guard/harness/pins/register with --bail=1, then the three
agreement files at 300).**

| id | mutation | result |
|---|---|---|
| M01 | winding.ts reads the ring without `distinctRing` | red after the repeated-points pin (survived before it) |
| M02 | offsetFace.ts reads the face rings without `distinctRing` | survives: equivalent, N-c1-3 |
| M03 | `distinctRing` keeps the closing repeat (geom/common.ts) | red (the repeated-points pin) |
| M04 | dropStraight `> 0` → `>= 0` | survives: equivalent, N-c1-3 |
| M05 | dropStraight ignores `keep` (K06's class) | red: "a hole touching its outline …" |
| M06 | simpleLoops never cuts | red: "a hole touching its outline …" |
| M07 | simpleLoops drops the last loop | red: "union, intersection, difference and xor …" |
| M08 | sagitta quotient doubled (K18's class) | red: "a round end is a fan of chords …" |
| M09 | insetRing clip's numerator sq | red: "inward by d: the half-plane inset …" |
| M10 | divScaled unscaled (floor 1, not 2⁻²⁰) | red: offsetFace sawtooth case, the divScaled pin |
| M11 | buffer clip's denominator + 1e-9 | survives: equivalent, N-c1-3 |
| M12 | shortestPath ties by slot | red: the square tie pin |
| M13 | ties reversed (upper-right first) | red: the square tie pin |
| M14 | a later equal path wins (`<=`) | red: the square tie pin |
| M15 | ties x before y | red: the square tie pin |
| M16 | K35 (`<= 0`) | red: "a convex face with a straight-through vertex …" |
| M17 | K35t (`< -2000`) | red: "a dent of 1 cm …" |
| M18 – M32 | earlier K01, K02, K03, K04, K07, K09, K11, K12, K13, K20, K22, K25, K33, K36, K37 | all red |
| M33 | s3's M1 (columns captured at bridgeGaps' entry) | red: growth.test.ts |
| M34 – M37 | K14, K15, K31, K16 | survive, as recorded (notes 2, 3, 14): equivalent on every drawn domain |

H04 is a harness mutant of testkit `support.ts`, whose code this round did not change; not re-run.

**N-c1-1 (for R9).** `tileRings.ts` keeps its private `simpleLoops` and `dropStraight` (bodies identical to winding.ts's
exports); M0-a-09 c1 imports them (J270 (b)). `arr/index.ts` is M0-a-09's at flow-7 (handed over, C-0123; `landed`
refuses it here), so §2's rewrite of its header — dropping "The scaffold created this index empty (M0-s-01, C-0013)" —
is R9's too; this round leaves the file byte-identical.

**N-c1-2.** B-4 needed no Q5 report: shortestPath's ties read lattice points (above). `glueWalks`' and `balanceFlow`'s
callers of shortestPath were reached by no case of the probe (as notes 2 and 14 found); the direct differential is the
evidence for the heap.

**N-c1-3. Equivalent survivors.** M02: consecutive vertices of a face walk are an edge's two ends, distinct points, and
`faceRings` repeats no closing vertex, so `canonicalFaceRings`' `distinctRing` removes nothing on an arena (PLAUSIBLE;
kept as the read the ring convention states). M04: `>= 0` differs from `> 0` only at a zero-length step, which a loop of
`simpleLoops` (distinct consecutive vertices) never holds. M11: `clipToLattice` changes a part only beyond
±(2²³ − 1), which no folder case reaches.

**N-c1-4. The plan's oracle lines that did not hold as written.** "Mutants K14 – K16, K31, H04 red" (§1.7 B-2): these
were survivors classed equivalent or minor by the first check (its table, notes 2 – 4) and remain so; "K35/K35t stay
red, pinned by offset-inset.test.ts:161,168" (B-5): K35t survived until this round's dent pin.

**N-c1-5. Refusal verdicts (N-58).** The registered families' refusals are unchanged (above): 10 buffer and 6
offsetFace `E_INVARIANT` at seed 8611 × 1 000, every one insertChain's router refusing a part of our own construction
(OUR OWN INTERMEDIATE geometry from lawful input) — verdict MAKE-IT-SUCCEED, the router's (the refusal census, queue
row L23), not this round's (no behaviour change). The probe met one more of the same class: offsetFace of the face
`R([2754,725],[580,3886],[-631,3083],[-1154,2846],[-1178,2409],[-2045,2444],[984,-3484],[576,-1764],[1690,-1245])`
(built through `insertChain` as in `support.ts arenaFace`) with distances `[458,873,277,0,389,0,84,497,33]` in
`faceEdges` order: "insert: no route from (500, -2634) to (614, -2636) keeps clearance (§3.10) within the fidelity
bound (N-43)", identical before and after. `E_NON_CONVEX` (insetRing on a non-convex face) is REFUSE with the
alternative §3.7 names (`offsetFace` inward, `buffer` ∪ face outward); `E_DEGENERATE` `empty` / `collapsed` are §3.11's
results, not refusals of lawful input.

**N-c1-6. Process.** One read-only `git diff --stat` ran by mistake inside a compound command (its output discarded,
nothing changed); no other git command was run.

## Consolidation round C1 — the closing checker (lane `check/M0-a-08-consolidate-close-1`, 2026-10-12): N-c1c-1 – N-c1c-6

Verdict PASS in `checks/M0-a-08-c1.md`, which defines the mutant ids C01 – C34 used below. None of these rows fails the
round (J162, J180); each is for the milestone named.

**N-c1c-1. The trace helpers' comments name a reader that does not import them yet.** `winding.ts`' `dropStraight` and
`simpleLoops` say "Exported for the seed clip's trace (`tileRings`)", but `tileRings.ts` (M0-a-09's file) still holds
its own two copies, identical to the exports (bodies diffed; only a parameter name differs). The rule each states is
true of both copies. *Suggested handling:* R9 (M0-a-09 c1) imports the two from `winding.ts` and deletes its copies, as
J270 (b) and N-c1-1 plan; if R9 does not, it rewrites the two sentences. Milestone: R9, before M4.

**N-c1c-2. `shortestPath` is reached by no end-to-end case of the item.** On a mirror whose `shortestPath` breaks ties
the other way (upper-right first), the checker's 12 790-line output probe (booleans, overlays and labels, tileRings,
buffers, offsets, insets) and the item's tests other than the two new tie pins are unchanged. Its tie rule is held by
those pins ("two equal paths round a square …", "on a grid of equal squares …") and by the old-vs-new differential
(47 797 vertex pairs, 0 mismatches; 12 575 under the reversed ties). This is notes 2 and 14 seen from the heap's side:
`glueWalks`, `balanceFlow` and `orientSegments`' defence, its three callers, are not reached on the drawn domains.
*Suggested handling:* the M4 case that reaches `glueWalks`/`balanceFlow` (note 2) should assert a path whose tie the
rule decides. Also for M4: `shortestPath` now sorts every live vertex by (y, x) on each call (O(V log V) beside the
O(H) adjacency scan it already did per call); if a profile ever shows the defences hot, the ranks can be taken once
per overlay. Not a behaviour change.

**N-c1c-3. Two pre-existing fallbacks of the replaced quotients have no test (C11, C13 survive).** C11 takes
`clipToLattice`'s crossing from the other end (`divScaled(fq, fp − fq)`); C13 makes `insetRing` `clip`'s null fallback
0.5 instead of 0. Both survive the kernel folder, guard, harness, pins, register, the agreement trio at 300 and
`test/arr/bands`. The round's own promise is not at stake — the quotient is the same function as before (token identity,
the pin, and the checker's 1 000 441-pair differential with 0 mismatches) — but neither branch is pinned: no folder
case crosses the lattice box (±(2²³ − 1)), and the clip's denominator is never below 2⁻²⁰. *Suggested handling:* a pin
with an `offsetFace` part crossing the lattice box (a face within a few metres of the edge), and a unit case of `clip`
with `sp = 0`, `sq` just below 0. Milestone M4.

**N-c1c-4. Equivalent survivors.** C03 (`offsetFace`'s face rings read without `distinctRing`): an arena face walk
repeats no point (consecutive vertices are an edge's two distinct ends; `faceRings` repeats no closing vertex), so the
call removes nothing (PLAUSIBLE, as N-c1-3 says for M02). C06 (`dropStraight` one pass only): a single pass already
reaches the fixpoint — a vertex is judged against the last kept vertex and its original successor, and dropping a
straight-through vertex keeps the direction of the line through it; a brute-force comparison of one pass against the
loop over 197 897 small lattice loops with random `keep` sets found 0 differences (CONFIRMED on that domain). No test
needed.

**N-c1c-5. Provenance phrases left in testkit `support.ts`.** The `REFUSAL_MEASURE` comment still says "measured by fix
round S1" and "(the S5 closing check's first twelve)"; `pins.test.ts`' header says "before M0-a-05's wedge cap". They
match the code (they describe where a measured constant and a pinned input came from), so they are no blocker, but §2's
rule puts round ids in `checks/*.md`. *Suggested handling:* at the file's next touch, cite C-0231 and N-46 (4) for the
measure and move the round names and seed provenance to this notes file. Milestone M4 (or the next consolidation pass).

**N-c1c-6. Refusal verdicts (N-58) of what the checker met, routed to the session.** At seed 8611 × 1 000 (agreement
trio, `register`, `pins`) the registered families refused 93 cases, the same set before and after the round
(`PLAT_REFUSALS_OUT` sorted sha256 `02f75da8…`): in the fuzz families buffer 10 and offsetFace 6, the rest the
register's own cases; every one `insertChain`'s `E_INVARIANT` "insert: no route from (…) to (…) keeps clearance
(§3.10) within the fidelity bound (N-43)" on a part of our own construction (a buffer strip or join, an offsetFace part)
from lawful input — OUR OWN INTERMEDIATE geometry, verdict MAKE-IT-SUCCEED, owner the router (M0-a-05; the refusal
census, queue row L23), not this round (no behaviour change; the count did not rise). Replay:
`PLAT_FUZZ_SEED=8611 PLAT_FUZZ_RUNS=1000 PLAT_REFUSALS_OUT=<file>` over the agreement trio. The checker's own probe met
only §3.11's results (`E_DEGENERATE` `empty`/`collapsed`), insetRing's `E_NON_CONVEX` on non-convex faces (REFUSE, the
alternative §3.7 names: `offsetFace` inward) and offsetFace's RangeError on a negative distance (a caller error by its
contract), the same before and after.

## Hardening round S4 — the builder (lane `build/M0-a-08-fix-s4`, 2026-10-14): row-by-row outcome

The M0 hardening phase's round for this item (J237 (2), J264, J290): the refusal census's R-16 (KI-7) and the hardening
inventory's FIX-NOW rows. Choices row C-0376; CLEAN-ROOM row L-0562. Mutant ids X01 – X17 are this section's; each was
run in the lane's mirror against both item folders (`--bail=1`, `PLAT_FUZZ_RUNS=300`, `PLAT_FUZZ_SEED=9411`) after a
green base run of the same set (12 files, 211/211), the mutated file restored from the tree and compared (`cmp`) after
each. The seat was relaunched once mid-round (CONTINUE RULE): the first launch's source edits and pins were read and
kept, its mirror deleted and rebuilt, and every mutant run afresh.

| row | outcome | evidence (pin; mutant) |
|---|---|---|
| R-16 / KI-7 | **fixed** (MAKE-IT-SUCCEED, our own intermediate): `insetRing.ts`' bisection returns a refused trial's own result (`if (!m.ok) return m;`), code and detail unchanged, no `lastCm`; the reading (C-0376 (1)): §3.7 names emptiness only as the collapse past the inradius, so propagation, not a retry | `inset-bisection.test.ts`: `overlayRegion` planted through `vi.mock` of `winding.js` to refuse rings under 2 m tall; a 20 m × 10 m face inset by 6 m refuses at its 4.5 m trial and returns that refusal (read as empty, the bisection would report `lastCm` 400); unplanted it collapses with `lastCm` in (450, 500); X01 (the empty reading restored) red |
| 2 (with 14, N-c1c-2) | **pinned** at each stage's own door (C-0376 (3)): `orientSegments`, `glueWalks`, `balanceFlow` exported from `winding.ts` (file-level only) and called on inputs built for them; `overlay.net` before balancing read through `orientSegments` | `booleans.test.ts` "the overlay's stages on inputs built to reach them": a segment whose row carries a spur nets 0 on the spur (X02 = K16 red); a two-step walk's gaps glued along the square, the diagonal gap by the lattice-order tie (X03 = K14 red); a source and a sink joined back through the tie-decided path (X04 = K15 red). No drawn end-to-end input reaches `glueWalks`/`balanceFlow` still; not turned into asserted invariants (a behaviour change no design text asks for) |
| 4 (H04) | **pinned** | `harness.test.ts` "the snap-rounded re-judge excuses the face count alone, never an area …": a planted oracle whose snap-rounded neck (2.6 cm → 3 cm corners) fails `faces, area` against a planted 8 cm² bound: a failure, though the touch-merged counts agree; X07 (re-judge passes whenever `faces` is among the failures) red |
| 5 (H06) | **pinned**; `judgeInset` takes the operation judged as an optional third argument (default `insetRing`) | `harness.test.ts` "an E_OUT_OF_RANGE on a face whose exact outward inset stays inside the lattice is a failure …" (an octagon at d −100; the lattice-edge face of `pins.test.ts` at −634 is settled); X08 (every outward `E_OUT_OF_RANGE` settled) red |
| 6 (H07) | **pinned** | `harness.test.ts` "a non-convex face is settled only on E_NON_CONVEX …" (a planted ring and a planted `collapsed` on the L-face: two failures; our real answer settled); X09 (settled whatever our answer) red |
| 7 (H08) | **pinned** | `harness.test.ts` "oracleOffset's covered face …": a 10 m square's bottom edge set back 7 m (past half the farthest vertex distance, short of it) leaves the 3 m strip on both engines; 10 m covers it; X10 (shortcut at half the farthest distance) red |
| 9 | **fixed**: `traceKept` returns `KernelResult<Ring[]>`, `E_INVARIANT` with `UNCLOSED_BOUNDARY` (the old throw's text, verbatim) on a walk that does not close; `overlayRegion` passes it on with the overlay's warnings | `booleans.test.ts` "traceKept: a kept boundary that does not close is E_INVARIANT, never a throw (§3.11)" (labels no valid overlay gives, planted); X06 (the throw restored) red |
| 17 (Q07) | **pinned** | `harness.test.ts` "binds each family to its own measured cap …": every `REFUSAL_MEASURE` operation at its cap (the guard alone) and at cap + 1 (the cap's message naming the operation); X11 (buffer's cap for every family) red |
| 22 (T03) | **pinned** | `harness.test.ts` "builds in the frame 2ᵏ for the largest k that fits, also where k is 1 – 3": two thin triangles inset outward whose k is 1, ratio < 0.3 on both engines (≈ 0.7 unscaled); X12 (S = 16 or 1) red |
| 23 (T07) | **pinned** | `harness.test.ts` "drops a ring the final rounding leaves without area …": a triangle of inradius 275.11 cm at d 275 gives no ring on either engine, at 274 one; X13 (no dedupe, no zero-area drop) red |
| 26 | **comment and choices row** (no pin: text only) | `oracleInset`'s comment in testkit `support.ts` now says the one-rounding claim holds at moderate angles and states the sharp-tip error (≈ 0.7 ÷ S × 1 ÷ sin(θ ÷ 2); a small k outward; 28.6 cm measured, ratios ≤ 0.50); C-0376 refines C-0261's sentence |
| 28 (M7) | **pinned**; `bridgeGaps` exported from `winding.ts` (file-level) | `booleans.test.ts` "bridgeGaps splices each bridge into the walk …": a ring whose two runs of 10 cm segments collapse gets its two bridges (the 19th and 20th segments) spliced where the gaps were (`walk.steps` `[1, 19, 12, 13, 20, 18]`), and `glueWalks` then adds nothing; X05 (= M7, no splice) red |
| N-c1c-3 (C11, C13) | **pinned**; `insetRing.ts` `clip` exported from its file | `offset-inset.test.ts` "a face a few metres from the lattice's edge …" (two faces whose rightmost vertex stands 1.5 – 2 m inside x = 2²³ − 1: each part clipped onto the edge and its translate's elsewhere; the setback equal to the translate's): X14 (= C11) red; "the half-plane clip: an edge whose ends differ by less than divScaled's floor crosses at its first point": X15 (= C13) red |
| N-c1c-5 | **comment** (no pin: text only) | `REFUSAL_MEASURE`'s comment cites C-0231 and N-46 (4), (5) for the seeds and per-seed counts (they are C-0231's (4)); the round names it carried move here: the measure was fix round S1's, its twelve seeds the S5 closing check's first twelve (offsetFace's 6101 replaced by −6421 and 6521 after polygon-clipping's hang). `pins.test.ts`' header names §3.6 step 4's wedge cap instead of "M0-a-05's wedge cap" |
| N1 (M0-k-03) | **pinned** for this item; **reported** for M0-a-09 | `judge` already applies `ownProblems` on every case, unattracted included; `harness.test.ts` "ours is held to the hard ring checks on an unattracted case too …": ours `[sq, sq, tri]` passes `compareSplit` against the union yet lands in `h.invalid` ("crossing edges") and fails the verdict; X16 (the check on attracted cases only) red. M0-a-09's harness is M0-a-09's file (rule (1)): reported for its round |
| (inventory M0-a-08:6, K30) | **pinned** (not among the round's lines; the inventory's FIX-NOW row, inside the owns) | `buffer.test.ts`: a half-width list longer than the points is a RangeError; X17 (= K30) red |

**Refusals (J264, N-58).** Registered families at seed 8611 × 1 000 (agreement trio, `register`, `pins`;
`PLAT_FUZZ_COUNTS`, `PLAT_REFUSALS_OUT`), before (the pre-round sources) and after: identical — union, intersection,
difference, xor and insetRing 0; buffer 10 and offsetFace 6, every one insertChain's `E_INVARIANT` "no route … keeps
clearance (§3.10) within the fidelity bound (N-43)", own 0, setup 0; the 93 refused lines the same set (sorted sha256
`d2105964…`). M0-k-04's B-FUZZ families (`runFuzz`, a scratch probe in the mirror, before and after): identical —
insetRing 10⁴ ok 3 331, skipped 1 456, `E_DEGENERATE` 789, `E_NON_CONVEX` 4 424; offsetFace 2 000 ok 613, skipped 306,
`E_DEGENERATE` 1 074, `E_INVARIANT` 7; buffer 2 000 ok 1 635, `E_DEGENERATE` 364, `E_INVARIANT` 1; booleans 2 000 ok
1 417, `E_DEGENERATE` 583; 0 crashes, hangs, invalid outputs and bugs. Classes: the `E_INVARIANT`s are OUR OWN
INTERMEDIATE (an insertChain refusal on a part of our construction from lawful input), MAKE-IT-SUCCEED, owner the router
(M0-a-05, census KI-1 / L23), unchanged by this round; `E_DEGENERATE` `empty` / `collapsed` are §3.11's lawful results,
not refusals of lawful input; `E_NON_CONVEX` is §3.7's REFUSE with its alternative named (`offsetFace` inward, a buffer
union outward). R-16's class met 0 before and after (as the census says), so the count did not move.

**Gates (on the tree, W = 1).** `install --frozen-lockfile` 0; `lint` 0 (eslint 1 141 files, 0 errors, 0 warnings;
"lint: probe-red ok"); `build` 0 (`tsc -b ok`); the two test tsconfigs typecheck 0 (`tsc --noEmit -p
packages/{kernel,testkit}/test/tsconfig.json`); NEAR at the PR size (`PLAT_FUZZ_RUNS` unset) over both item folders: 12
files, 211/211, exit 0 (4 038 s); RELATED at 1 000 over `arr/winding.ts` and `arr/insetRing.ts`: 334 files, 4 114/4 114,
exit 0 (6 881 s). No git run; the mirror deleted.

## Hardening round S4 — the closing checker (lane `check/M0-a-08-close-s4`, 2026-10-18): N-s4c-1 – N-s4c-5

The verdict is PASS, in `checks/M0-a-08-s4.md`, which defines the mutant ids Z01 – Z28 used below. None of these rows
fails the round (J162, N-45, J202). Each row names its milestone.

**N-s4c-1. `traceKept`'s second guard is not pinned (Z04 survives).**

* *What survives.* The row-9 pin plants labels whose boundary walk turns round one vertex for ever, so it reaches
  only the rotation guard (`winding.ts:666`). Mutant Z04 puts the old throw back at the outer guard (`:669`), and it
  passes the pin.
* *Why it is not a blocker.* The code returns `E_INVARIANT` at both guards (CONFIRMED by reading). The guard is
  reachable only by a direct call to `traceKept` (a file-level export) with labels no valid overlay gives. Such labels
  make a boundary map whose walk enters a cycle that does not hold its first half-edge, while every step's next
  half-edge is already a boundary one. `overlayRegion`, the only caller, reaches `traceKept` only with consistent
  labels, so every walk closes (PLAUSIBLE, by reading).
* *Suggested handling.* Add a second planted case to the pin: two kept half-edges entering one vertex, so the walk
  from the first runs round a cycle that leaves it out, and assert `E_INVARIANT` and no throw.
* *Milestone.* M4.

**N-s4c-2. `overlayRegion`'s pass-on of a traced refusal has no pin (Z05 survives; equivalent).**

* *What survives.* C-0376 (2) says `overlayRegion` "passes it on with the overlay's warnings". Mutant Z05 reads the
  refusal as `ok([])` instead. It passes `booleans.test.ts` and `inset-bisection.test.ts` (whole files).
* *Why it is equivalent.* `traceKept` is reached there only after `labels.consistent`, so it never refuses on that
  path (by N-s4c-1's argument). The code passes the refusal on (CONFIRMED by reading).
* *Suggested handling.* None needed. If the hardening pass wants the line held, a `vi.mock` of `windingLabels` that
  returns consistent-flagged planted labels would reach it.
* *Milestone.* M4, optional.

**N-s4c-3. `oracleInset`'s dedupe after the final rounding is not pinned on its own (Z23 survives; equivalent on the
verdict).**

* *What survives.* Row 23's sliver pin kills the zero-area and length filter (Z22). Mutant Z23 drops only the
  `dedupe` and keeps the filter, and it survives.
* *Why it is equivalent.* The filter alone drops every ring the rounding collapses: one or two distinct points, or
  three with a repeat, have zero area. What the dedupe still removes is a repeated vertex in a ring with area, which
  changes neither |Δ| nor the face count (PLAUSIBLE). It is oracle-side test code, so any difference would be a false
  red, which fails safe.
* *Suggested handling.* None, or a unit case with a ring whose rounding repeats one vertex of a non-degenerate
  triangle.
* *Milestone.* M4, optional.

**N-s4c-4. Refusal verdicts (N-58) of what the checker met, routed to the session.** None of these rose.

* *The registered families at seed 8611 × 1 000* (the agreement trio, `register`, `pins`). They refused 93 cases,
  the same set on the after-mirror and on the reconstructed before-mirror (sorted SHA-256 `02f75da8…`, equal to the
  C1 check's).
  * In the fuzz families: buffer 10 and offsetFace 6. The rest are the register's own cases.
  * Every one is `insertChain`'s `E_INVARIANT` "insert: no route from (…) to (…) keeps clearance (§3.10) within the
    fidelity bound (N-43)", on a part of our own construction from lawful input.
  * Class OUR OWN INTERMEDIATE, verdict MAKE-IT-SUCCEED. The owner is the router (M0-a-05; census KI-1 / L23), not
    this item.
  * Replay: `PLAT_FUZZ_SEED=8611 PLAT_FUZZ_RUNS=1000 PLAT_REFUSALS_OUT=<file>` over the agreement trio.
* *M0-k-04's B-FUZZ families*, the same before and after.
  * offsetFace has 7 `E_INVARIANT` in 2 000 and buffer 1 in 2 000. These are the same class, verdict and owner as
    above.
  * `E_DEGENERATE` `empty` / `collapsed` are §3.11's lawful results.
  * `E_NON_CONVEX` on insetRing's non-convex faces is §3.7's REFUSE, with its alternative named (`offsetFace`
    inward, a `buffer` union outward).
* *R-16's class* was met 0 times, before and after.

**N-s4c-5. Process.**

* *The lost first launch.* This lane's first launch (2026-10-14) lost its mirror and its mutant scripts Z01 – Z21 to
  a container relaunch. The seat continued on 2026-10-18 under the CONTINUE RULE and re-ran every part, with a new
  mutant set Z01 – Z28.
* *The before-image.* Without git or a pre-round copy, the seat rebuilt the pre-round behaviour from the round's own
  diff, as stated in C-0376 and confirmed by reading: the empty reading (Z01) and the two throws (Z03 + Z04) put
  back. Every other change in the round is an export, a comment or a test.
* *The builder's SHA.* The builder's notes give the 93 refused lines' sorted SHA-256 as `d2105964…`, while this
  seat's sort gives `02f75da8…` on both sides. The set identity this seat relies on is its own before/after
  comparison, line for line. The difference is in how the digest was taken, not in the set.
* *RELATED's reds.* RELATED at 1 000 had none (334 files, 4 114 / 4 114, exit 0). Neither of the session note's foreign reds appeared in this run.

## Hardening round S5 — the builder (lane `build/M0-a-08-fix-s5`, 2026-10-31 – 11-01): row-by-row outcome

The session's round S5 for this item (J672; J237 (2), J264, J290 / N-58, J263 Q1 / Q6): the queue rows Q106 (a-08's
half), Q97 (L18's test half), Q74's RQ1 touch, and one evidence line for RL1 (Q83). Choices row C-0459; CLEAN-ROOM row
L-0720. **No source file changed** (`packages/*/src/` untouched; `arr/index.ts` and the barrel unchanged): the round's
seven files are test files of the item's two folders. The seat was relaunched once (CONTINUE RULE, 2026-11-01): the
first sitting's edits (2026-10-31) were found in the tree, read and kept, and its BEFORE census (lane line 09:08) kept;
its mirror and scratch did not exist on this machine, so the mirror was rebuilt and every mutant run afresh. Mutant ids
M01 – M09 are this section's; each ran in the lane's `cp -a` mirror (isolated: no link back into the tree; testkit's
`@plat/kernel` resolves inside it) against both item folders (`--bail=1`, `PLAT_FUZZ_RUNS=300`,
`PLAT_FUZZ_SEED=9511`) after a green base run of the same set (12 files, 217/217), then against its own pin alone; the
mutated file restored from the tree and compared (`cmp -s`) after each.

| row | outcome | evidence (pin; mutant) |
|---|---|---|
| Q106 (a-08's half; a-05 S9's declared shift) | **re-pinned** against the landed router (a-05 S13's tree), the test's intent kept and re-stated against S9's rule (RQ1; a-05 notes 'PROPOSED' (1), the declared-shift row of `checks/M0-a-05-s9.md`); no source change | `booleans.test.ts` describe 'the seven-segment ring of C-0205 (3) under RQ1 …', test 's6 commits as a simple path … (RQ1's control; Q106)'. **Before** (the old `booleans.test.ts:295 – 336`, red on the tree since S9 at :329, `expected -1 to be greater than or equal to 0`): s6's rows found on P–Q, s6's degree P 3 and Q 1 (the retrace A–P–Q–P–R–B), the net and labels as below. **After**: the edge P–Q stands and carries s4's row and not s6's; s6's degrees: Q absent, P 2, exactly two ends of degree 1, every vertex 1 or 2 (a simple path); s4 runs P → Q once (`sgn · net[spur]` = 1); labels consistent. Green on the tree. M01 (snapRound's `reenters` → false: the in-segment cut back of S9 off) red, first in the folder, by this pin. M01x (insertChain's cut back ACROSS segments off) survives: s6's retrace lies inside one segment, so that cut never reaches this fixture (equivalent here; a-05's `reentry.test.ts` pins it) |
| Q74's RQ1 touch (rulings-hardening-1.md §8 (3); N-61) | **pinned**; the a-08 side asserted, the router's side **reported** (it is a-05's, pinned there) | The same describe is RQ1's fixture in this file, cross-referenced to RQ1 in its comment and in C-0459 (C-0104's form). The ruling's fixture: C-0205 (3)'s seven-segment ring; the router's side (s6 commits A–P–R–B, P–Q carries s4 alone) is the control above, red without RQ1's cut (M01); a-08's side is N-41 (3)'s robustness, kept for the winding walk (rulings §8 (6)): test 'a hand-built overlay row retracing P–Q on s6 nets nothing …' builds the overlay stage by stage, plants s6's row back on P–Q (the pre-S9 form: P 3, Q 1, no edge added) and asserts the oriented net before `glueWalks` / `balanceFlow` equal to the unplanted one's, the final net, labels and traced region (both fill rules) equal to the plain overlay's. M02 (`orientSegments` gives off-path edges flow) red by this pin — after a strengthening this sitting: the first form compared only the final net, which `balanceFlow` repairs (it joins the spur's source and sink back along P–Q), so M02 survived it; the pin now also reads the net before the repair. M02 also reddens S4's `orientSegments` pin. Q74's a-08 touch is **closed**; the router's side needs no seed (a constructive fixture) |
| Q97 (L18's test half; J470) | **fixed + pinned** in the item's testkit folder (k-03's `agreement.test.ts` / `support.ts` the model, read only) | `support.ts`: `agreementParams(op)` (size PLAT_FUZZ_RUNS; seed PLAT_FUZZ_SEED's when set, else `arr/agreement/<op>`'s fixed H32 seed via `fuzzParams`), `runAgreement` hands both to `fc.assert` and judges on a harness carrying the seed, `replayTag` puts "seed N; replay with PLAT_FUZZ_SEED=N" in the verdict's line and every assertion message, `agreementRefusalCap(runs)` = max(1, ⌈0.001 × runs⌉): 1 at 10³, 10 at 10⁴, 1 000 at 10⁶, its rationale (C-0150's share at every size, judged at 10³ on the family seed's fixed draw) in the trio's headers and here. **The bar did not change**: the old cap ⌈0.001 × runs⌉ gives the same 1 / 10 / 1 000 at every size ≥ 1 (only a 0-case run differs, 0 → 1). The trio (`agreement-{booleans,buffer,faces}.test.ts`) calls `runAgreement`. The declared test-side shift: an unseeded PR run now draws each operation's fixed family set (as k-03's and k-01's families do) instead of the run seed's draw. Pins in `harness.test.ts` 'the agreement runs replay from their seed and cap refusals per size …' (5 tests): M03 (constant seed) red; M04 (`fc.assert` without the seed: L10's class) red; M05 (tag without the replay command) red; M06 (cap 1 at every size) red; M07 (a logged refusal takes the env seed, not the harness's) red; M08 (the verdict's cap at the configured size, not the run's; run at `PLAT_FUZZ_RUNS=2000`, equivalent at 300 where both caps are 1) red by 'a refusal line carries the seed …' (the planted refusal through the harness: clipper2 refusing on its own operands and polygon-clipping's measure, two counted at cap 1, the line and message pinned verbatim); M09 (the report line without its tag) red. `register.test.ts`'s comment corrected to the truth: `oracleHang` (H-offsetFace-6101) is not run by this file, k-03's `test/oracles/budget.test.ts` runs it under the step budget since k-03 S1 (KI-6; C-0414); the second hang is agreement-buffer's case at `PLAT_FUZZ_SEED=1595` (1 000 runs), pinned in k-03's `test/oracles/fixtures/hang-1595-buffer.json` (comment-only: no pin). No behaviour change in the operations |
| RL1 evidence (J637; Q83) | **REPORTED** (no fix; the owner is the router, M0-a-05) | See *RL1's measurement* below |

**RL1's measurement (Q83's trio at seed 8611 × 1 000, this tree).** Command, in the mirror (= the tree's files, compared
by `cmp` before the run): `PLAT_FUZZ_SEED=8611 PLAT_FUZZ_RUNS=1000 PLAT_REFUSALS_OUT=<file> PLAT_FUZZ_COUNTS=<file>
corepack pnpm exec vitest run --maxWorkers=1` over `agreement-booleans`, `agreement-buffer`, `agreement-faces`,
`register` and `pins` (N-s4c-4's set): 5 files, 96/96, exit 0 (538 s). The refusal file is kept at
`/tmp/claude-0/-home-user-maps-architecture/a3e81ad8-5b2a-5ebd-a8f2-9e56533903b1/scratchpad/a08s5/rl1-refused.jsonl` (88 lines; counts in `rl1-counts.jsonl` beside it).

| | N-s4c-4 (a-08 S4, 2026-10-18) | this tree (a-05 S13 landed) |
|---|---|---|
| refused lines, total | 93 (sorted SHA-256 `02f75da8…`) | **88** (sorted SHA-256 `897f3852…`) |
| fuzz draws: buffer | 10 | 10 (notBuilt #2 class D 3, E 1, S 4, W 2) |
| fuzz draws: offsetFace | 6 | **5** (class E 2, S 3) |
| fuzz draws: union, intersection, difference, xor, insetRing | 0 | 0 |
| the register's replays | 77 (by difference, PLAUSIBLE) | **73** (buffer 35: D 4, E 6, S 22, W 3; offsetFace 38: C 1, D 3, E 4, S 29, W 1) — every `refused` entry of `register.json` (73), none of its 9 `pending` |
| code and message | every one `E_INVARIANT` "insert: no route from (…) to (…) keeps clearance (§3.10) within the fidelity bound (N-43)" | every one the same `E_INVARIANT` and text, now followed by the router's class: "; class S/E/D/W (notBuilt #2, M4): the design route's farthest vertex (…), N cm off" (87) or "; class C (notBuilt #2, M4): the design route breaks clearance — the vertex (…) stands within minEdge of the edge (…)–(…)" (1) |
| own (arr/), setup | 0, 0 | 0, 0 |
| M0-k-04's B-FUZZ (2 000 each) | offsetFace 7, buffer 1 `E_INVARIANT` | offsetFace 7, buffer **2** (the first sitting's probe, lane line 2026-10-31 09:08, on the same sources: this round changed none) |

Class OUR OWN INTERMEDIATE (an insertChain refusal on a part of our construction from lawful input), verdict
MAKE-IT-SUCCEED, owner the router (M0-a-05, notBuilt #2, M4): this round reports and fixes nothing (the session rules RL1
on this number with a-05 S12 / S13's landing figures).

**Refusals (J264, N-58).** The registered families at seed 8611 × 1 000 (the set above), BEFORE (the first sitting,
the pre-round mirror, 2026-10-31 09:08) and AFTER (this sitting): identical — 88 lines, the same sorted SHA-256
`897f3852…`, the same per-operation counts (buffer 10, offsetFace 5, every other 0; own 0; setup 0). The round changed
no operation, so the census could not move; it did not rise.

**Gates (on the tree, W = 1).** `install --frozen-lockfile` 0; `lint` 0 (eslint 1 268 files, 0 errors, 0 warnings;
"lint: probe-red ok"); `build` 0 (`tsc -b ok`); the two test tsconfigs typecheck 0; NEAR at the PR size (`PLAT_FUZZ_RUNS` unset; run seed 656402070) over both item
folders: 12 files, 217/217, exit 0 (4 071 s). The round changed no `packages/*/src/` file, so RELATED at 1 000 ran
over the seven changed test files (`vitest related --run`, the import graph of the item's own test support): 9 files,
173/173, exit 0 (518 s; run seed 1145861986); no J176 bench red and no foreign red in the selection. No git run; the
mirror deleted.

## Hardening round S5 — the closing checker (lane `check/M0-a-08-close-s5`, 2026-11-01): N-s5c-1 – N-s5c-4

The closing check of round S5 (verdict PASS, `checks/M0-a-08-s5.md`): the four lines confirmed with this seat's own
evidence, thirteen own mutants (twelve killed each by its own pin, one judged equivalent), the census re-measured
before and after at seed 8611 × 1 000 (88 = 88), the gates, NEAR at the PR size and RELATED at 1 000. New findings, none a
blocker; each a row for the hardening pass (M4) unless it belongs earlier.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s5c-1 | **The RQ1 fixture exercises one of the router's two cut sites and none of the cross-segment cut.** Mutant Z03 (the `via` cut at `snapRound.ts:585` removed, the contact-landing cut at `:647` kept) is red at the control's `:529` like Z01, so this fixture's re-entry is cut at the `via` site; Z13 (`insertChain.ts` `reentered` → false, the cross-segment cut back of C-0423 (1) off) survives the file 30 / 30 — s6 is a two-point chain, so the cross-segment cut has nothing to act on here. Equivalent on the stated promise (the C-0205 (3) ring); the landing-site and cross-segment classes are the router's and pinned there (`test/insert/step3-5/{router,reentry}.test.ts`), read, not re-run by this seat. | none for a-08; a-05's hardening pass may want one a-08-side fixture (an overlay whose segment re-enters at a contact landing) if the walk's reading of that class is ever in doubt | M4 |
| N-s5c-2 | **The verdict's line is invisible on a passing run under the default reporter.** Vitest 5's default reporter, writing to a file, prints no `console.info` of a passing test: the NEAR log (12 files, 217 / 217) and both census logs hold no `arr/<op>: seed …` line, so the seed and the replay tag the round put in the line (Q97) reach a reader only on a red (the assertion messages carry it — the pins show that) or with `--reporter=verbose` (this seat's 1595 replay) or through `PLAT_FUZZ_COUNTS` (its `seed` field). The trio's headers say the seed is "printed in the verdict's line": true of the line, not of every log of a green run. | a one-line note in the trio's headers or in C-0459's successor ("read the line with `--reporter=verbose` or from `PLAT_FUZZ_COUNTS`"); or the tools' vitest config forwarding console output in CI logs — the session's call, not the item's | M4 |
| N-s5c-3 | **One Q97 pin writes under `os.tmpdir()`.** `harness.test.ts` 'a refused case logged for the register carries the harness's seed (PLAT_REFUSALS_OUT)' makes `mkdtempSync(join(tmpdir(), 'a08-s5-'))`, writes one JSON line through `separateRefusal` and reads it back, then removes the directory. An output path outside `plat/`, read back in the same test; the same pattern stands in nine other test files of `plat/` (`testkit/test/edge/support.ts`, `test/parity/{check,ngfaces,parity}.test.ts`, `test/oracles/isolation.test.ts`, `kernel/test/invariants/debug.test.ts`, `layout/test/growth/s5ab/guards.test.ts`, the two `kat-hosts.mjs`). Not a C-0067 input path; not a blocker. | if the session wants every path inside `plat/`, a shared scratch helper under `plat/` (coverage- and snapshot-excluded) for these ten files, in one small round | M4 |
| N-s5c-4 | **At seed 8611 the register's 73 `refused` cases all still refuse and none of its 9 `pending` cases does** (88 lines = fuzz 15 + register 73, counted by `PLAT_FUZZ_COUNTS` and the register's size). The router's class text is now on every line (S 58, E 13, D 10, W 6, C 1 — notBuilt #2, M4). A `refused` entry that a later router round turns into a commit passes `cleanOutcome` as a judged commit and "its row then leaves the register" (the file's header) — no row has left yet, so the register and the fuzz count move together as RL1's measure; the author's REPORTED row and this seat's count agree (88). | RL1's ruling (the session, J637) reads these numbers; when the router round lands, a-08's next touch re-records `register.json` (the rows that commit leave) — a declared change of the register, stated | M4 (or the router round's successor) |

Process: the seat's mirror `/home/user/maps-scratch/waves/check-M0-a-08/mirror` (a `cp -a` of `plat/`, isolated), its
mutant scripts under `…/mutants/`, the census files under `…/census/{after,before}/` (kept; the mirror's `node_modules`
deleted at the end). One test process at a time; nothing stopped for being slow. No git run.

## Hardening round S6 — the builder (lane `build/M0-a-08-fix-s6`, 2026-12-22): row-by-row outcome

The session's round S6 for this item (J237 (2), J238, J264, J567, J848, J850): the queue rows Q222, Q133's overlay half,
Q211 and Q212, and this file's N-s5c-4 and N-s5c-2. Choices row C-0568; CLEAN-ROOM rows L-0970 and P-0036. One source
change, LINE 1's; every other line is tests or text.

| line | row | outcome | evidence (pin; mutants) |
|---|---|---|---|
| 1 | Q222, Q133's sub-class A | **fixed + pinned**; a DECLARED SHIFT: refusals become results, nothing else moves | The engine `packages/kernel/src/arr/onePass.ts` (`cutRegion`), the second try in `overlayRegion` and `unionParts`, `opts.by` on `booleans` and `buffer`, 'overlay' at the wall's six calls. Pins: `onepass.test.ts` (the engine), `second-try.test.ts` (who is asked, when), `exact.test.ts` (both oracles), `callers.test.ts` (rungs.ts), `harness.test.ts`, `runner/planted.test.ts`. Mutants M01a – M18, P1, L1, H1 – H7 |
| 2 | N-s5c-4 | **fixed + pinned** | `register.json`: 0 `refused`, 73 `committed` (52 rings, 21 `empty`), 9 `pending`, 1 `oracleHang`; `register.test.ts` 85 of 85. Mutants R1 – R3 |
| 3 | Q211 | **pinned**; LINE 1 is its fix | `buffer.test.ts` 'Q211: the chain …' and 'the clauses bind …'; the property green at PLAT_FUZZ_SEED=1368891952. Mutants P1, P2a – P2e |
| 4 | Q212 | **fixed + pinned** | `support.ts` (`verdict`, `ownDraw`), `harness.test.ts` 'what binds at every seed …'. Mutants Z1a – Z5 |
| 5 | N-s5c-2 | **done** (text) | one sentence in the trio's three headers, and in `exact.test.ts`'s |

**LINE 1, what was built.** The steps are the entry's, (a) to (f), and the module's header carries the argument that no hot
centre lies on a piece without being met. Four points the entry left open:

- *Order.* The segments are sorted by their two points before anything is decided, so a permuted input gives the same bytes
  by construction; the property over random operands holds it.
- *The hand case of the misrounding.* The entry's case ends at (−5, −4), and it is a fixture. Its crossing is exactly −3½,
  and in this module's own arithmetic the doubles reach −3½ too: what they get wrong there is the side a half goes to
  (`Math.round` takes −3½ to −3). A half that the doubles do NOT reach is (0, 0)–(98, 49) at x = 1, for 1 ÷ 98 × 49 is
  0.49999999999999994: the second fixture, (1, 1) and never (1, 0).
- *E_OUT_OF_RANGE.* `cutRegion` checks the lattice itself, so `by: 'exact'` names the coordinate the overlay names.
- *The unbounded outside* is read by the caller's reader like any side; every reader of ours leaves it out.

**The S6 perimeters** (Q133's thirteen captured inputs, the overlay's operands through `by: 'exact'`, this tree): one ring
each, of 1 618, 1 604, 1 647, 1 645, 1 597, 1 540, 1 660, 1 622, 1 617, 1 416, 1 439, 1 392 and 351 points (integrated 73,
195, 243, 253, 310, 476, 751, 999, relief-60 172, 183, 183 coarse, relief-3000 77, edge 3009257304): the spec's figures, one
by one. The overlay alone refuses eight of them (73, 243, 310, 751, 999, 183 twice, 77).

**The callers that read rings without inserting them**, read one by one on this tree and confirmed as the entry has them:

- `site/src/water/polygons.ts` `slowRings`: `provedRings` cleans each ring (20 cm Douglas–Peucker, vertices under 30 cm
  apart dropped) and proves it (`proveRings`) before use. The vertices on the arena's edge or on an earlier body's ring are
  kept by the clean, so a short edge between two of those would reach the insertion, which decimates it. No harm.
- `layout/src/enceinte/strips.ts` `lines`: setback lines, cut and laid by `insertChain`. No harm. `corridorRings`: read by
  `intrudes`, `crossingsOf` and `clipOutside` — containment, distances, crossings —, no edge length. No harm.
- `layout/src/enceinte/rungs.ts` `reoffset`, `unionOuter`: `by: 'overlay'` at all six calls, so nothing there changed.
- `layout/src/districts/perimeter.ts`: `simpleCcw` and the sum check read crossings and distances, the ring is laid by
  `insertChain`; its readers (`landOwnersInside`, bench's receipts) ask whether a point is inside. No harm.
- `bench/src/fuzz-bar/s11Workload.ts`: `obb` and `lir` of the region. No harm. The façade's `offsetFace` has no caller in
  the product.

**LINE 1's harness, two choices.** (1) A result that carries a warning is not run on the overlay again: a second try carries
none (`second-try.test.ts`), and most of a case's time is its overlay. (2) In the B-FUZZ runner (`primitives.ts`, by the
scope loan) an `offsetFace` whose overlay takes nine seconds (index 634) would pass the hard timeout of ten if it were run
twice, so `offsetSecondTry` settles the case first by what is cheap: no warning, the exact pass's answer to the byte, and an
operand segment under `minEdge`, which a committed overlay folds and reports. Only then is the overlay run. `insetRing`'s
rule is not lifted there: its outline is the kernel's alone, and no draw of it meets a refused overlay (0 in 12 × 1 000 and in 10⁴).

**What moves (DECLARED).** Results that were refusals, and nothing else. In `layout/test/districts/q133.test.ts` (M0-e-04's)
three cases are red by it, as the entry says and as seen on this tree: relief-60 183 and integrated 751 'expected overlay to
be buffer', and the list of buffered seeds [73, 243, 253, 310, 476, 751, 999] reads [253, 476]. The other cases of that file
pass, so the eight towns still derive with no bug and no unowned face. They are seams for the session. By the scope loan,
`kernel/test/arr/bands/vertexcontact.test.ts` tells the refused faces by the count of the engine's calls and is green (17 of 17).

**LINE 2, the register, replayed row by row** (each row's outcome is asserted by its test). 67 of the 73 `refused` rows were
still refused by the overlay before this round and commit by the second try; six had already left on the tree this round
starts from: R-buffer-m5801-main2, R-buffer-m5203-bridge1, R-buffer-m6203-main1 and R-buffer-5309-main2 commit on the
overlay, R-offsetFace-5309-main1 and -main2 are a judged `empty`. Of the 9 `pending` rows two are still refused by the
overlay, S3-A-close and S3-B-check. This corrects N-s5c-4's count ('all 73 refuse, none of the 9 does').

**LINE 1's necks.** Over the twelve seeds by 1 000 of each boolean and of `buffer`, `by: 'exact'` agrees with both oracles by
the shard rule but for two cases, both `difference`: seed 12 (3 large faces to 2) and seed 15 (2 to 1), fixtures in
`arr-booleans-buffers/fixtures/necks.json`. On the family's own draws there is none at 1 000. At 10 000 there are two,
`union` against clipper2 and `xor` against polygon-clipping, and the first full-strength run was red on them. The region is
right in both: the area holds the strict side, no ring is invalid, the other oracle's count agrees. Each is a face of 48 and
of 74.5 cm² with a thin tail. The pass takes the tail off at its neck, so the body left stands just over the shard rule's
bound of √2 cm (area by perimeter 1.475 and 1.419), and the oracle's face, tail and all, under it (0.848 and 1.077). THIS
SEAT'S CHOICE, for the closing checker to read: the rule and its bound stay, and the two cases join the fixtures by name. On
the own draw a named input is let through for the oracle it names and for nothing else (`unnamed`; mutants N1, N2); any
other difference there is red as before.

**Census (J264).** Seven operations, twelve seeds (each family's own, 11 – 16, 4021, 7717, 8611, 90210, 1186406395) × 1 000,
one digest a case, the base tree against this one:

| operation | cases | refusals that reach a caller, before → after | what the refused became | other results that moved |
|---|---|---|---|---|
| `buffer` | 12 000 | 98 → 0 | 98 regions | 0 |
| `offsetFace` | 12 000 | 43 → 0 | 24 regions, 19 `empty` | 0 |
| `insetRing` | 12 000 | 0 → 0 | — | 0 |
| union, intersection, difference, xor | 48 000 | 0 → 0 | — | 0 |

Overlays refused, the second number: the harness counts 7 second tries of `buffer` at its own seed, 7 at 11 and 21 at
1186406395, and 4 of `offsetFace` at its own seed, which are the refusals of the base there. At 10 000 on the own draws they
are 62 (`buffer`), 26 (`offsetFace`) and 0 (`insetRing`, the booleans). All are insertChain's; none is of the class `own`.
Class by N-58: LAWFUL input refused for the scratch arena's sake, and for S6's convolution OUR OWN INTERMEDIATE; verdict
MAKE-IT-SUCCEED, done here. No lawful class of these operations is left refused.

**The B-FUZZ of the four primitives at 10 000** (`runFuzz`, base tree → this tree; 0 crashes and 0 invalid in all eight runs):

| primitive | E_INVARIANT | hangs |
|---|---|---|
| `booleans`, `insetRing` | 0 → 0 | 0 → 0 |
| `buffer` | 3 → 0 | 0 → 0 |
| `offsetFace` | 50 → 0 | 2 (634, 8752) → 2 (4424, 8752) |

The hangs are not this round's: they are the runner's wall-clock limit of 10 s on three inputs whose overlay is slow and is
then refused. Each was run alone on both trees beside this lane's other tests, in seconds, base → this tree: 634 11.0 – 11.8
→ 11.8 – 12.7, 4424 9.9 → 8.3, 8752 17.9 → 15.7. All three are E_INVARIANT on the base and commit here. Which of the first
two passes the limit is the load's doing; 8752 passes it always. That the overlay takes so long to refuse is left open for the
round that replaces it.

**Mutants** (47, every one red; each in the lane's `cp -a` mirror, isolated, restored `cmp`-equal; `--bail=1`, so the test named
is the first to fail; names shortened):

| id | mutant | killed by |
|---|---|---|
| M01a | second try never called (booleans, offsetFace, insetRing) | `second-try.test.ts` 'any other value is the caller’s error, and an absent one is repair' |
| M01b | second try never called in a buffer | `second-try.test.ts` 'any other value is the caller’s error, and an absent one is repair' |
| M02 | the engine called first | `second-try.test.ts` 'booleans, buffer, offsetFace and insetRing on inputs the overlay commits' |
| M03 | a mix in unionParts: the refused group alone cut | `second-try.test.ts` 'a refusal of any overlay of the tree: one call over all the parts, whichever overlay refused' |
| M04 | a crossing rounded by doubles alone | `onepass.test.ts` 'an exact half goes away from zero on either side of it, and mirrors through th' |
| M05 | the pieces not merged | `onepass.test.ts` 'collinear overlaps: a side shared in part is no edge of the union, and its ends are vertices on…' |
| M06 | the ray's side flipped | `onepass.test.ts` 'a hole, a face inside it and one beside: each part’s winding is read past the parts to its left' |
| M07 | a reader given the wrong operand | `onepass.test.ts` 'two crossings in one cell: a sliver’s two sides cross an edge a quarter of a centimetre apart' |
| M08 | the touch vertices dropped | `onepass.test.ts` 'two crossings in one cell: a sliver’s two sides cross an edge a quarter of a centimetre apart' |
| M09a | one straight rule for the other: boundary read as thirdEdge | `onepass.test.ts` 'coordinates at the lattice’s edge: two triangles over the whole lattice, every vertex the exact…' |
| M09b | one straight rule for the other: thirdEdge read as boundary | `onepass.test.ts` 'thirdEdge keeps the ends of a neighbour’s side, so the two share it vertex for vertex; boundary…' |
| M10a | another refusal code swallowed | `second-try.test.ts` 'every other refusal is passed on as it came, and the engine is not asked' |
| M10b | another refusal code swallowed in a buffer | `second-try.test.ts` 'every other refusal is passed on as it came, and the engine is not asked' |
| M11 | 'overlay' ignored | `second-try.test.ts` 'overlay: a refusal is the result, code and detail as the insertion gave them' |
| M12 | 'overlay' made the default | `second-try.test.ts` 'any other value is the caller’s error, and an absent one is repair' |
| M13 | 'exact' answered by the overlay | `second-try.test.ts` 'exact: the exact pass alone — no insertion —, its region where the overlay would attract' |
| M14 | a wall call left without its word | `callers.test.ts` 'four of booleans, two of buffer, each { by: 'overlay' }' |
| M15a | a corner no cell owns | `onepass.test.ts` 'every segment and every centre of a 7 × 7 box: the exact fractions’ answer, corners and their o…' |
| M15b | a corner every cell owns | `onepass.test.ts` 'every segment and every centre of a 7 × 7 box: the exact fractions’ answer, corners and their o…' |
| M16 | a column met upside down on the way down | `onepass.test.ts` 'two crossings in one cell: a sliver’s two sides cross an edge a quarter of a centimetre apart' |
| M17 | the step across an edge with the wrong sign | `onepass.test.ts` 'a hole, a face inside it and one beside: each part’s winding is read past the parts to its left' |
| M18 | any engine name accepted | `second-try.test.ts` 'any other value is the caller’s error, and an absent one is repair' |
| L1 | the sweep over x drops a segment a centimetre too early | `onepass.test.ts` 'a crossing on a half that doubles misround: the union ends at (−5, −4)' |
| H1 | the edge rule for a committed overlay | `harness.test.ts` 'may hold an edge under minEdge; a committed over' |
| H2 | the shard rule for a committed overlay | `harness.test.ts` 'a face count that differs by a shard passes for' |
| H3 | a planted 'winding' refusal counted as insertChain's | `harness.test.ts` 'a refusal insertChain alone meets again (same code and det' |
| H4 | the runner lifts the edge rule for every result | `planted.test.ts` 'the exact pass’s result planted where the overlay commits is' |
| H5 | the runner lifts it for none | `planted.test.ts` 'the inputs whose overlay is refused — offsetFace 634, buffer' |
| H6 | no result told as a second try | `harness.test.ts` 'is one only where the overlay alone refuses E_IN' |
| H7 | a warning-free committed offsetFace taken for a second try | `planted.test.ts` 'a short edge planted in a committed offsetFace’s result is ca' |
| N1 | a neck let through for every oracle | `exact.test.ts` 'the necks: valid, the area strict, and one large face more than the oracles they name' |
| N2 | every input's difference let through | `exact.test.ts` 'the necks: valid, the area strict, and one large face more than the oracles they name' |
| R1 | a refusal read as a commit in the register | `register.test.ts` 'a planted refusal on a committed row is no commit' |
| R2 | a row put back into refused | `register.test.ts` 'R-offsetFace-m5623-bridge1 (offsetFace) is refused: PR measure seed -5623:' |
| R3 | a row dropped from the file | `register.test.ts` 'holds every row it ever held, each once: 73 of the measure, 9 pending, 1 t' |
| P1 | the second try removed: Q211 alone | `buffer.test.ts` 'Q211: the chain the scratch overlay finds no route on gives one ring that ho' |
| P2a | the refusal clause dropped | `buffer.test.ts` 'the clauses bind: a planted result that breaks one is named by it' |
| P2b | the empty clause dropped | `buffer.test.ts` 'the clauses bind: a planted result that breaks one is named by it' |
| P2c | the simple-ring clause dropped | `buffer.test.ts` 'the clauses bind: a planted result that breaks one is named by it' |
| P2d | the outer-ring clause dropped | `buffer.test.ts` 'the clauses bind: a planted result that breaks one is named by it' |
| P2e | the distance clause dropped | `buffer.test.ts` 'the clauses bind: a planted result that breaks one is named by it' |
| Z1a | the zero raised to one: refusals that reach a caller | `harness.test.ts` 'one refusal that reached a caller fails at every seed, its case in the message' |
| Z1b | the zero raised to one: second tries of the class own | `harness.test.ts` 'one second try of the class own fails at every seed, its case in the message; inse' |
| Z2 | every seed an own draw | `harness.test.ts` 'the oracles’ counted refusals and N-40’s 1 % bind on the own draw, read without th' |
| Z3 | no seed an own draw | `harness.test.ts` 'every case every oracle refused on its own operands: at most 1 % of its family' |
| Z4 | the family seed read through fuzzParams | `harness.test.ts` 'the oracles’ counted refusals and N-40’s 1 % bind on the own draw, read without th' |
| Z5 | the setup refusals mixed into the engine's | `harness.test.ts` 'the face services’ setup refusals are reported apart and never asserted, and the a' |

**Gates** (this tree; `linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib`, Node 24.12.0; the container restarted once in the
middle of the chain, and only the parts without an exit code were run again):

| gate | result |
|---|---|
| `install --frozen-lockfile`, `lint` (its probe-red check among them), `build`, `scan` | exit 0, each again after the last edit; scan 0 unreviewed |
| NEAR at 10 000, by file | 333 of 333: the trio, `exact` (7; red on two cases before the necks above), `register` (85), `harness`, `pins`, `guard`, `callers`, the kernel folder (118), the loans' three files (63) |
| Q212's, seed 11's and Q211's seeds, @1000 | `agreement-buffer` at 1186406395 (21 second tries, none reaches a caller) and at 11 (7); `buffer.test.ts` at 1368891952: green |
| the scan tests @1000 | 191 of 191; `exact.test.ts` again after its edit, 7 of 7 |
| RELATED@1000, PLAT_FUZZ_SEED=20261222, 434 files in 37 parts | 5565 passed, 10 failed, every one on the entry's lists |

The ten: Q133's three in `q133.test.ts`, LINE 1's shift as declared; Q152's six in `kernel/test/arr/bands`, which fail on the
base tree with the same messages; the canary of `bench/test/site/summary.test.ts` (J772 (7)), whose re-derived digest,
4c9647bf…, is the base tree's to the byte, so this round does not move it.

**Open, for the session.** (1) `packages/kernel/src/arr/onePass.ts` is in no item's `owns` in `M0-work.json`; it is recorded as
`build-M0-a-08-onepass` until it is folded in. (2) The two signatures with `opts` in `packages/kernel/API.md`. (3) The three
q133 cases, for M0-e-04. (4) The three slow `offsetFace` overlays above. (5) §3.7's sentence on what a result is.

## Hardening round S6 — the closing checker (lane `check/M0-a-08-close-s6`, 2026-12-23): N-s6c-1 – N-s6c-7

The closing check of round S6 (verdict PASS, `checks/M0-a-08-s6.md`): the five lines confirmed with this lane's own
evidence; 47 own mutants, 46 red and one survivor judged a note (N-s6c-6); the census re-measured before and after
(refusals that reach a caller 14 → 0 at seed 8611 × 1 000, 11 → 0 on the own draws, 0 at 10 000; B-FUZZ E_INVARIANT
buffer 3 → 0, offsetFace 51 → 0); the gates, NEAR at the PR size, the scan tests and RELATED at 1 000 (eleven reds, all
declared). New findings, none a blocker; each a row for the hardening pass (M4) unless it belongs earlier.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s6c-1 | **`ENGINE_VERSION` stays at 1 while refusals become results.** The comment in `packages/kernel/src/facade/engine.ts` (M0-a-16's file) raises the version 'on every change that moves an integer output of the booleans, buffers or bands'. This round moves no committed output; it turns refusals into results (C-0568's declared shift). Whether that is such a move is not this item's to say, and the file is not its own. | the session rules whether a refusal-to-result shift raises the version; if so, at this round's landing or at the round that replaces the overlay | the session (now, or the overlay's replacement) |
| N-s6c-2 | **The scope loans re-landed three other items' records under this round's lane.** `M0-c-02`, `M0-a-09` and `M0-k-04` now carry `build/M0-a-08-fix-s6` as their `lane`, and every file of those items' owns was hashed at 02:16, other seats' in-flight edits among them. `landed:verify -- flow-7 --item` is `ok (1 record)` for each. | the session attributes the three records at the wave's close (the loans' lines are C-0568's) | the session |
| N-s6c-3 | **The shard rule's bound is passed by two cases of the own draws at 10 000, and they are let through by name.** `exact.test.ts` holds the face count by faces of area ≤ √2 cm × perimeter left out on both sides; a `union` and an `xor` of the own draws stand at 1.475 and 1.419 and are named in `fixtures/necks.json`, each for the one oracle it names (C-0568 says so). This lane's probe P3 holds all four necks to the definition: 485 911 grid points farther than 1 cm from every input edge, 0 on the wrong side. So the regions are right and the difference is a neck under a centimetre that the pass closes. A new neck at another size would be red and need a new name. | a count rule that closes sub-cell necks on the oracle's side too, so that no case is named | the round that replaces the overlay; else M4 |
| N-s6c-4 | **A second try inside a trial of insetRing's collapse bisection is not replayed by the harness.** `engineOf` replays insetRing's overlay at `dCm` only, so an overlay refused inside a trial, by a fault of the arrangement's own, would not show as class `own`. Contrived: no draw of the family meets a refused inset overlay (0 second tries of insetRing at 1 000 at two seeds and at 10 000). | replay the trials too, or count the engine's calls by a module mock in one planted case | M4 |
| N-s6c-5 | **No tree from before the round stood on this machine for the closing lane.** Seats run no git, and the author's base copy was gone. 'A region the overlay gives today is byte-identical' is therefore held by the door probe (the default result equals `by: 'overlay'`'s to the byte in 11 748 cases whose overlay commits or is `empty`), by reading (`overlayOnly` is the overlay's whole path and the second try wraps it), and by the byte pins that predate the round, green in NEAR and RELATED. The census BEFORE is this round's overlay with the second try switched off. | keep a base mirror under `waves/` for a round that claims byte identity | the session |
| N-s6c-6 | **The setup tally's line has no pin (own mutant H8 survives).** `tallyRefusal` with `ended: 'setup'` counted as `reached` leaves `harness.test.ts` green, 43 of 43: the pin plants the count on the harness and holds `verdict`'s side (the form H8b is red). No known input runs the line: `setup` is 0 in every counts line of this check (seed 8611, 1186406395, the own draws at 1 000 and 10 000), and five rings made to provoke it all gave a face. Where it were run, the mutant turns the verdict red with the case; it hides nothing. | one planted case through `faceOf` with a module mock of `insertChain` that refuses E_INVARIANT: `setup` 1, `reached` 0, the verdict green | M4 |
| N-s6c-7 | **`offsetFace`, B-FUZZ index 8752 at 10 000, passes the runner's wall-clock limit of 10 s before and after the round.** `runFuzz('offsetFace', 10000)` reports one `hang` ('no result within the hard timeout of 10000 ms') at that index with the second try on and with it off, three runs side by side on this machine. It is the scratch overlay that is slow there, not the exact pass. A timing on this machine is informative only (never a gate here). | goes with the overlay; until then the session may list the index beside the runner's limit | the round that replaces the overlay |

## Hardening round S7 — the builder (lane `build/M0-a-08-fix-s7`, 2026-12-25): row-by-row outcome

The session's round S7 for this item (J237 (2), J238, J264, J567, J848, J854, J887 (6)): the switch. It closes queue row Q260, the
overlay half of Q83 and Q133 (B2, the walk's wrong labels) and Q222's remainder, and with them notes N-s6c-3, N-s6c-4, N-s6c-6 and
N-s6c-7. Choices row C-0660; CLEAN-ROOM row L-1190. It is built and checked like any round and DOES NOT LAND BY ITSELF. Built on
the tree with M0-e-03 S7, M0-c-01 S7 and S9, M0-c-02 S8 and S9; the base's plat/ was copied before the first edit
(`/home/user/maps-scratch/waves/base-M0-a-08-s7/plat`), and every 'before' below was measured on that copy.

| line | outcome | pins; mutants |
|---|---|---|
| 1, the switch | **fixed + pinned**; a DECLARED SHIFT | `kernel/test/arr/booleans-buffers/regions.test.ts` (one call an operation, the parts whole, no insertion; the result is `cutRegion`'s to the byte; the three texts through every operation; one real input of each caller, `fixtures/callers.json`), `booleans`, `buffer`, `offset-inset.test.ts` (NaN, a fraction, 2²³; thin regions; `lastCm` 499). L1-* |
| 2, the deletion | **done + pinned**; no shift | `one-engine.test.ts` (no source names a deleted piece or an engine), `num/api-surface.test.ts` with API.md. L2-* |
| 3, kerb.ts's arrangement | **done + pinned**; no shift | `bands/exactread.test.ts`, `derived.test.ts` '(d)', `exactPlain.test.ts`, `onepass.test.ts` 'piecesCross'. L3-* |
| 4, `tileRings` | **fixed + pinned**; its results move, no map does | `bands/tileRings.test.ts`, testkit `arr-bands/harness.test.ts`, `attracted-input.test.ts`. L4-* |
| 5, the tests read one engine | **done + pinned**; tests only | testkit `src/invariants/regionJudge.ts` (new), `arr-booleans-buffers/harness.test.ts`, `runner/planted`, `judges`, `primitives.test.ts`. L5-* |

**The lint's allowlist, by loan.** `tools/lint/kernel-boundary.allow.json` is M0-d-07's. Its row for the strings of
`arr/tileRings.ts` (noun "tile", max 2) was for the throw's text of `tileRings`' own tracer, which went with LINE 4, so the lint
exited 1 on it: *the row arr/tileRings.ts string "tile" matches nothing: remove it*. The managing session lent that ONE row by its
note of 2026-12-25 10:54Z at the end of the round's brief; it is out, every other row stands, and `corepack pnpm lint` exits 0.
The file lands under the round's scope lane with M0-d-07's record.

### The shift (LINE 1 (g))

S1 to S6 of the bench's fixtures relief-60 and relief-3000, seeds 1 to 40, derived on both trees:

| | CITY, before → after | test size, before → after |
|---|---|---|
| towns refused | 0 → 0 | 1 → 1 (relief-60 23, S5, by the same words) |
| E_INVARIANT of the engine | 0 of 2 265 calls | 0 of 1 484 calls |
| the water's line | moved in 15 towns, 1 cm at most | moved in 7 towns, 36 cm at most (relief-3000 23) |
| picks, gates or first boundary more than 5 m away | none | relief-60 23 (one gate, 22 m) |
| warnings of the stage reports | 2 towns differ | 2 towns differ |
| water bodies dropped | 0 → 0 | 0 → 0 |
| first stage that moves | S3 in all 80 | S1 in 2, S3 in 78 |

- *relief-3000 26 at the test size is laid* (Q239, by M0-c-02 S8), on the base as on this tree.
- *The refusal of relief-60 23 at the test size*: "S5a's strips: a setback vertex of enceinte:2 (-16936, 34821) lies in
  water:river:0", on both trees. OUR OWN INTERMEDIATE, upstream (M0-c-04, M0-c-02); not this round's.
- *The warnings.* CITY: relief-60 9 loses `W_PERIMETER_BUFFER` (its perimeter stands on the overlay rung now), relief-3000 5
  gains one `W_SETBACK_LOOSE`. Test size: relief-3000 27 gains one, relief-3000 30 loses one. A strip told as loose is reported,
  not refused; which strip is loose follows the wall's line, which the session reads on the joint tree.
- *A body thinner than attraction*: no town has one. `slowRings` ran for two bodies in all 160 derivations, and no body was
  dropped on either tree. That few reach it is M0-e-03 S7's doing, which is also why the water moves less than the evidence said.
- *Time*, informative only: the engine took 57 s of the 80 CITY towns, the check that no two pieces cross 10.7 % of that.

**The check's share of the engine** (`piecesCross`, LINE 3 (b)), by family: booleans 1.4 %, buffers 4.8 %, an offset's difference
6.0 %, 40 tiles 5.5 %, the union of a ring of 400 points with one of 3 000 28 %. Under a third everywhere measured.

**X(F) and its key** are byte-identical, base against tree, over 6 072 readings (3 036 faces, both contact flags): M0-a-09's
fixtures, 400 chord networks with three cuts each, and every L1 face of eight bench towns. 5 356 of them hold a part.

### What the entry left open, and what was chosen

- *The order of the face counts is a list of counts, not of verdicts.* Before, a case judged again on the oracle's snap-rounded
  rings had to pass the AREA there too. Now the area and the face rule are read once, against the oracle's rings as given, and
  the five steps compare counts alone, in the order the entry states. The old pin of a re-judged area went with it.
- *A face's own measure is taken only where it can matter*: a part is never larger than the whole difference, so a face whose
  bound holds that needs no measure.
- *The two sides' holes.* A hole goes to the smallest outer ring that holds most of its edges' middles.
- *In the B-FUZZ runner* a neck is a note (`neck <engine>`), held to `neckCap` in `primitives.test.ts`; a refusal E_INVARIANT
  of a region operation is an invalid output there, for it is the engine's own defect. On the constructive set a neck is a
  disagreement: a drawn case has none.
- *`piecesTile`* (constructive.ts) holds the areas to the perimeter × 1 cm, where it allowed √2 · `attractCm`.
- *`exactKerb`* (vertexcontact.test.ts, `scratchKerb` before) is the exact region; both cases of J264 hold the staged read within
  an overlay's move of it on EVERY face now, not only on the three the overlay refused.
- *A hole after rounding is read on the input rings, rounded together* (`snapRoundTogether`, `judgeTileResult`; LINE 4's "as drawn
  or snap-rounded"). The seat's first judge rounded the ORACLE'S PIECE with `snapRoundRings`, which puts neighbouring pixels in one
  (C-0196 (7), made for the overlay). A strip 1 cm wide closes there whole; the engine pinches it off and a hole is left. Found
  when the seat read why B-FUZZ refuses more tilings than before: in 10 000 cases of the runner's family that rule condemned 2 right
  refusals and 3 right pieces. Now the rings are rounded together, no pixels clustered, each pixel `snap`'s own cell, and then cut by the
  oracle. Over 140 000 cases of both families (319 655 answers) engine and oracles say the same but once, where clipper2 alone
  writes two touching pieces as a ring with a hole: so a laid piece is wrong only where every oracle that answers has the hole.
  `snapRoundRings` and the five steps of the face count are as the entry states them.
- *`emptyResult()`* takes no argument: there is no warning to hand it.

### The tests that went (LINES 1, 2 and 5)

| test | what it guarded | where that is guarded now |
|---|---|---|
| `second-try.test.ts` | who is asked, when, and with what refusal | nothing is chosen; its plain results (the exact difference, the offset, the inset, E_OUT_OF_RANGE, relief-60 183) stand in `regions.test.ts` and `booleans.test.ts` |
| `growth.test.ts` | `bridgeGaps` re-reading the vertex table after it grew (C-0293) | no arena, no table: nothing needs it |
| `inset-bisection.test.ts` | a refused trial never lowers `lastCm` (KI-7) | a trial cannot be refused for want of a route; an engine refusal inside a trial is passed on: `regions.test.ts` 'each, through every operation' |
| `booleans.test.ts` 'the winding labels' | the labels of nested squares | `onepass.test.ts` 'a hole, a face inside it and one beside …' (windings 1 to 4) |
| `booleans.test.ts` 'the overlay's shortest path …' | ties decided by lattice point | no path is searched; the order of the input: `onepass.test.ts` 'the operands' order …' |
| `booleans.test.ts` 'the overlay's stages …' | `orientSegments`, `glueWalks`, `balanceFlow`, `bridgeGaps`, `traceKept` | the stages are gone; a boundary that does not close is the engine's second text: `regions.test.ts` |
| `booleans.test.ts` 'an empty result attraction made carries the move' | an empty result's warnings | no result carries one; the same two inputs are rings now: 'a region thinner than the attraction distance is a ring' |
| `booleans.test.ts`, two cases of the RQ1 ring | the net and labels of a retraced spur | the router's side is M0-a-05's `router.test.ts`; the ring's region stays, within the strict bound |
| `buffer.test.ts` 'a part the first union level …' | a lone part passing the insertion rules | no level, no insertion: the 3 cm buffer is a ring, pinned in its place |
| `exact.test.ts` | the exact pass on the agreement's cases | it IS the agreement: `agreement-*.test.ts`; `strayHoles` and 'no warning' are in the judge |
| `callers.test.ts` | the six words of rungs.ts | the words are gone: `one-engine.test.ts` |
| `harness.test.ts`: the replays, the second tries, W_PLACED and far stretches | the split by attraction, the classes of a refusal | nothing is attracted and nothing replayed; a refusal is a failure with its case |

**The necks** (fixtures/necks.json, plain cases now): the last step settles the two of difference and the union against the oracles
they name; the xor is a neck, against polygon-clipping alone.

### The runs

- *NEAR at full strength* (seed 43299472, 74 files): 1 171 passed, 6 red, all six the declared reds of Q152 (`closing` twice, `dryrun`,
  `hardening-s15`, `restage` twice; M0-a-09's). The trio: 10 000 cases an operation, no failure, no neck. The judge of `tileRings`
  was mended after it (above): its three files again at full strength, 10 000 cases at seed 4242, green.
- *The scan tests at 1000*: 14 files, 280 passed.
- *B-FUZZ, 10 000 an operation, base → tree* (invalid 0 and crashes 0 everywhere, on both):

| operation | laid | E_DEGENERATE | hangs |
|---|---|---|---|
| booleans | 7 186 → 7 891 | 2 814 → 2 109 | 0 → 0 |
| buffer | 8 624 → 9 884 | 1 376 → 116 | 0 → 0 |
| offsetFace | 3 071 → 3 074 | 5 461 → 5 459 | 1 → 0 |
| insetRing | 3 331 → 3 358 | 789 → 762 (E_NON_CONVEX 4 424 → 4 424) | 0 → 0 |
| tileRings | 8 869 → 8 528 | 1 131 → 1 472 | 0 → 0 |
| kerb | 8 526 → 8 526 | E_INVARIANT 3 → 3 | 1 → 1 (draw 275) |

  *`tileRings` refuses more, rightly.* In 10 000 draws at seed 20261225, 322 are refused on the tree alone: 317 have the hole in both
  oracles' piece as drawn (1.5 cm² to 6 m², 174 cm² in the middle), which attraction had drawn shut; in the other five the rounding of
  a strip 1 or 2 cm wide leaves it. 5 are refused on the base alone. *`kerb`'s three refusals and its one hang are the base's own*,
  draw for draw; they are its commit engine's, M0-a-09's, and no operation of this item is in them.
- *The census (J264)*: the trio at 1 000 on seeds 8611, 4021, 1186406395, 11 and 12. Tree: 34 689 cases, no refusal of ours, no
  failure, no invalid result, no neck; 9 cases without a measure for polygon-clipping's own refusal. Base, same seeds: no failure;
  75 results were its second try's, a door that no longer exists.
- *RELATED@1000* (seed 20261225; 41 parts, and s3seeds and s5seeds by cell): 484 files, 6 409 passed, 100 red. The same files run on
  the base (layout, site, bench/site, bench/fusion, and every other file red on the tree): 87 of the 100 are red there too, 82 with
  the same printed difference to the letter, 5 with another value of a town that had moved before this round. 13 are red on the tree
  alone; each is red again alone at one worker. Three are red on the base alone: q133's eight seeds (re-stated by the loan) and two
  cases of `enceinte/strips.test.ts` (the strips' widths; seed 3's gate corridors), which hold again. No red is a load flake.

### The declared reds, for the session to re-record on the joint tree

Red on the tree alone. In none of them is a town or a body refused that the base lays; none throws and no hard row fails.

| test | held | now |
|---|---|---|
| `layout/test/enceinte/fwall.test.ts` 'a 60 m notch …' | reoffset holds | reoffset `held: false`, `self_touch`; union_simplify holds (named by the entry) |
| the same, 'a boundary as given that touches itself (a slot 20 cm wide …)' | refused, notBuilt('M1') | laid (named by the entry) |
| `testkit/test/ladders/rungs-river.test.ts` 'wall/reoffset — a 60 m notch …' | `F-WALL reoffset` 1 | `F-WALL union_simplify` 1: the first row's notch, read by the ladder's coverage |
| `layout/test/growth/s5ab/later-gates.test.ts` 'R4, R5 …' | digest 340eb388d0e1c5be, three times | b18156ebde0cb1f6, three times; the case's faces, loose strips and corridor ends hold |
| `site/test/water/hardening-s7.test.ts` 'the slice of town 411 …' | the jog's mend; 39 points | no mend needed; 41 points, 45 cm apart at most, 1 980 m² on both |
| the same, 'the slice of town 980 …' | 42 points, 1 861 m² | 42 points, 22 cm apart at most, 1 857 m²; mended as before |
| the same, 'a ring refused for another cause never enters the rung …' | refused, `rings meet` | refused, `near-touch` |
| the same, 'a river entering at a slope of 0.0125 …' | the clip 20 735 m² | 20 854 m²; 99.75 % of it kept, as on the base |
| `site/test/water/mouths.test.ts` 'valley, river from 200°, default cells, seed 1' | the mouth drawn onto the shore | no mend needed; mouth 645 → 650 cm |
| the same, 'basin, river from 0°, default cells, seed 1' | the same | no mend needed; mouth 343 → 267 cm |
| the same, 'basin, river from 0°, default cells, seed 2' | the same | no mend needed; mouth 743 → 737 cm |
| the same, 'eastward, river from 320°, coarse cells, seed 3' | the same, a part of 16 m² dropped | no mend needed; mouth 130 → 136 cm, the part 17 m² |
| the same, 'a tributary that already stood … keeps every byte' | digest d5ac166a47fd, 48 points | 51bf817e144c, 48 points; mouth 0 → 373 cm |

- *The nine of site/test/water are M0-e-03 S7's pins of its mend rungs*, and the headers of both files say that an exact engine may
  make them idle. A red case stops at its first failing line, so the rest was read by hand on both trees (`reds/site.mts` in the lane's
  scratch): S1 commits each of the eight inputs it is run on, all three bodies stand in the five of `mouths`, nothing is dropped,
  nothing retried, the kernel's hard rows hold, and the inlet of the entering river holds the edge by three pieces as before.
- *The refused loop river* is 50 cm wide, so its own two banks stand under the 60 cm that the proofs ask for. The base refused it on a
  broken ring: 167 m² in four pieces, where the course times its width is 195 m². The engine gives 194.9 m², one ring with its hole. The
  refusal is the same (`refused`), its cause is now the true one. It is refused before as after, by M0-e-03's proof, not by a
  region operation.
- *What goes past the entry's words.* The entry calls a red declared where it holds "a count, a length or a digest of a derived
  town" under layout/test, site/test or bench/test. Six of the nine hold a text (the mend, or the cause), and `rungs-river.test.ts`
  stands under testkit/test. They are listed as declared because they are the same change read by other words; whether they are is the
  session's to say.

Red on both trees with another value (none is this round's to re-record): `bench/test/fusion/hausdorff.test.ts` the exact share of
integrated seed 1, 0.9333 → 0.9358 (0.95 asked); `bench/test/site/summary.test.ts` the canary, d952cad8 → e0772f85 (J772 (7));
`growth/s5cd/capacity.test.ts` 4 721 902 471.9 → 4 721 902 764.4; `testkit/test/ladders/plain.test.ts` the plain town's list of rungs
loses 'S8 F-CUT d' beside the 'S4/S5b F-ROUTE unserved' that the base has lost; `ladders/rungs-s8.test.ts` 'cut/antenna', {} →
'S8 F-CUT a@attempt>=1' 1. `growth/s5cd/trim.test.ts`, which the entry expected to move, is red on both trees with the same values.
The other 79 have one value on both trees: 40 stand in `/home/user/maps-scratch/base-reds.txt`, 6 are Q152's, and 33 stand in neither
list: `growth/s5cd/rim.test.ts` 4, bench's `determinism/pair` 1, `fusion/derive` 2 and `fusion/hausdorff` 2, testkit's `edge/repins` 1 and
`edge/standing` 3, `ladders/coverage` 1, `rungs-growth` 8 and `rungs-route` 4, `layout/districts/collinear-chain` 3 and
`layout/growth-s5cd/intermediates` 4. They are the base's, by its own run at the same seed.

### Mutants

58 in the lane's mirror (a `cp -a` copy, isolated; each file restored from the tree and compared; `--bail=1`, PLAT_FUZZ_RUNS=300,
seed 20261225), every one red. The overlay's four ran twice, the second time without the scan of the sources, so that the result kills
them and not the name.

| mutant | killed by |
|---|---|
| L1-overlay-booleans | `one-engine.test.ts` 'no source of packages/*/src or bench/src holds a deleted name or names an engine' |
| L1-overlay-buffer | `one-engine.test.ts` 'no source of packages/*/src or bench/src holds a deleted name or names an engine' |
| L1-overlay-offsetFace | `one-engine.test.ts` 'no source of packages/*/src or bench/src holds a deleted name or names an engine' |
| L1-overlay-insetRing | `one-engine.test.ts` 'no source of packages/*/src or bench/src holds a deleted name or names an engine' |
| L1-parts-in-groups | `regions.test.ts` 'booleans, buffer, offsetFace, insetRing and tileRings: the operands whole' |
| L1-warning-invented | `regions.test.ts` 'nothing is drawn together: a strip of 10 cm stays in a difference, and the setbacks are the drawn ones' |
| L1-warning-in-empty | `regions.test.ts` 'booleans, every operation under both fill rules' |
| L1-option-still-read | `regions.test.ts` 'no engine is chosen: four parameters each, and one more given is not read' |
| L1-range-check-gone | `onepass.test.ts` 'coordinates at the lattice’s edge: two triangles over the whole lattice, every vertex the exact one' |
| L1-text-left-out-cycle | `regions.test.ts` 'the three texts, verbatim' |
| L1-text-left-out-boundary | `regions.test.ts` 'the three texts, verbatim' |
| L1-text-left-out-cross | `regions.test.ts` 'the three texts, verbatim' |
| L1-any-throw-swallowed | `regions.test.ts` 'any other throw propagates: a reader’s, whatever it says but a listed text' |
| L2-export-left | `one-engine.test.ts` 'no source of packages/*/src or bench/src holds a deleted name or names an engine' |
| L2-name-left-in-counts | `one-engine.test.ts` 'the names COUNT_FNS lists for the profile hold none of them' |
| L2-engine-named-at-a-call | `one-engine.test.ts` 'no source of packages/*/src or bench/src holds a deleted name or names an engine' |
| L3-parts-winding-for-rings | `exactPlain.test.ts` 'THE PIN: 300 random faces, point for point' |
| L3-parts-not-summed | `exactPlain.test.ts` 'THE PIN: 300 random faces, point for point' |
| L3-verbatim-dropped | `exactPlain.test.ts` 'THE PIN: 300 random faces, point for point' |
| L3-check-never-run | `regions.test.ts` 'each, through every operation' |
| L3-check-sees-nothing | `onepass.test.ts` 'a crossing inside both is one, whichever way each runs, a vertical piece among them; it stands wherever the sw' |
| L3-check-counts-a-touch | `onepass.test.ts` 'agrees with every pair tried in turn, on random pieces' |
| L3-cycle-bound-one-short | `onepass.test.ts` 'two crossings in one cell: a sliver’s two sides cross an edge a quarter of a centimetre apart' |
| L3-cycle-bound-one-short-2nd | `onepass.test.ts` 'two crossings in one cell: a sliver’s two sides cross an edge a quarter of a centimetre apart' |
| L3-refusal-untyped | `exactread.test.ts` '(v) R-14: the engine refuses, two pieces crossing — exactRegion throws its text; the read refuses typed, never' |
| L4-boundary-for-thirdEdge | `tileRings.test.ts` 'a ring the earlier rings cut in two has two pieces, each simple and counter-clockwise; the joints share their ' |
| L4-last-ring-for-first | `tileRings.test.ts` 'a ring the earlier rings cover has no piece' |
| L4-hole-laid | `tileRings.test.ts` 'an earlier ring wholly inside a later one: E_DEGENERATE overlap, naming the later ring and a vertex of the hol' |
| L4-round-the-piece (the refusal read on the piece as drawn alone) | `harness.test.ts` 'THE ROUNDING IS READ ON THE RINGS TOGETHER, …' |
| L4-laid-on-raw-rings | `harness.test.ts` 'THE ROUNDING IS READ ON THE RINGS TOGETHER, …' |
| L4-round-clustered | `harness.test.ts` 'THE ROUNDING IS READ ON THE RINGS TOGETHER, …' |
| L4-closed-cells, L4-closed-cells-high | `harness.test.ts` 'a pixel is the cell `snap` rounds to its centre: …' |
| L4-one-oracle-condemns | `harness.test.ts` 'laid where one oracle alone writes two touching pieces as a ring with a hole: right' |
| L4-laid-unread | `attracted-input.test.ts` 'a refusal planted where the case is laid is kept as a failure, …' |
| L4-refusal-never-judged | `harness.test.ts` 'refused where the oracle’s piece has no hole: a failure — ring 1 apart from ring 0,' |
| L5-face-factor-doubled | `harness.test.ts` 'THE FACE RULE: a face lost in a large result fails though its area is far inside the whole result’s bound, on ' |
| L5-face-rule-gone | `harness.test.ts` 'THE FACE RULE: a face lost in a large result fails though its area is far inside the whole result’s bound, on ' |
| L5-face-rule-ours-only | `harness.test.ts` 'THE FACE RULE: a face lost in a large result fails though its area is far inside the whole result’s bound, on ' |
| L5-snapped-shard-left-out | `harness.test.ts` 'necks.json: the last step settles the two of difference and the union; the xor is a neck, against polygon-clip' |
| L5-shard-left-out | `harness.test.ts` 'a strip 2 cm wide lost is a shard and passes, one 4 cm wide does not; the counts then agree with the shards le' |
| L5-touch-left-out | `harness.test.ts` 'a count apart where the faces touch at a point is settled there; two faces apart against one are a neck, count' |
| L5-neck-uncounted | `harness.test.ts` 'a count apart where the faces touch at a point is settled there; two faces apart against one are a neck, count' |
| L5-neck-cap-doubled | `harness.test.ts` 'A NECK: counted and printed with its input at any seed; one above the cap fails the run' |
| L5-refusal-swallowed | `harness.test.ts` 'a refusal that is no lawful answer is a failure with its case: E_INVARIANT, the engine’s own check, first of a' |
| L5-refusal-swallowed-in-runner | `planted.test.ts` 'E_INVARIANT from a region operation is the engine’s own defect, an invalid output; a' |
| L5-stray-hole-unseen | `harness.test.ts` 'a warning, a hole in no outer ring and a crossing are invalid; an edge under minEdge is not' |
| L5-warning-unseen | `harness.test.ts` 'a warning, a hole in no outer ring and a crossing are invalid; an edge under minEdge is not' |
| L5-setup-a-failure | `harness.test.ts` 'the setup’s refusal — insertChain would not lay the case’s face — is counted as the setup’s, and is no failure' |
| L5-part-refusal-a-pass | `harness.test.ts` 'a part the oracle’s engine will not measure is a refused measure, counted as one' |
| L5-minEdge-lifted-for-kerb | `planted.test.ts` 'a short edge planted in kerb’s result is caught; in offsetFace’s it is lawful' |
| L5-minEdge-kept-for-regions | `planted.test.ts` 'negative controls: nothing planted, nothing counted' |
| L5-minEdge-kept-in-harness | `harness.test.ts` 'a warning, a hole in no outer ring and a crossing are invalid; an edge under minEdge is not' |
| R-L1-overlay-booleans | `regions.test.ts` 'booleans, buffer, offsetFace, insetRing and tileRings: the operands whole' |
| R-L1-overlay-buffer | `regions.test.ts` 'booleans, buffer, offsetFace, insetRing and tileRings: the operands whole' |
| R-L1-overlay-offsetFace | `regions.test.ts` 'booleans, buffer, offsetFace, insetRing and tileRings: the operands whole' |
| R-L1-overlay-insetRing | `regions.test.ts` 'booleans, buffer, offsetFace, insetRing and tileRings: the operands whole' |
| R-L2-export-left | `api-surface.test.ts` 'the barrel's runtime names are the union of Appendix B's values (and the names exported after it), exactly' |

### For the session

1. **M0-d-07's record**: the one allowlist row above is out by the loan; that record is the session's to land.
2. **A seam to M0-c-02**: `rungsOn` (enceinte/trace.ts) writes any refusal of `reoffset` or `unionOuter` down as 'empty', and
   `lines` (enceinte/strips.ts) as 'collapsed'. An E_INVARIANT of the engine, a defect now, would not be seen there. Counted in the
   engine itself over the 160 derivations: 0.
3. **A seam to M0-e-04**: no lawful input reaches the buffer rung of `perimeter.ts` any more, so `settlementPerimeterByBuffer`'s
   rung, `bufferRing` and `W_PERIMETER_BUFFER` are dead but for the planted kernel of stage.test.ts.
4. **The loans' files** belong to other items' records; none of those records was landed again (N-s6c-2). They are listed in the
   choices row and in this lane's LANDED line.
5. **A seam to M0-e-03**: in the five towns of `mouths.test.ts` and in the slice of town 411 the mend rungs are idle now. Their pins on rings
   given by hand are green and still hold the rungs; the pins through a river need other inputs or go, with the re-recording.
6. docs/ARCHITECTURE.md §3.4, §3.7, §13.1 and this item's entry in M0-work.json still speak of the overlay and of `opts.by`, as the
   entry says they will until the one change.

## Hardening round S7 — the closing checker (lane `check/M0-a-08-close-s7`, 2026-12-25): N-s7c-1 – N-s7c-7

The closing check of round S7 (verdict FAIL on ONE line, `checks/M0-a-08-s7.md` §1a): LINE 5 (a)'s rule on necks has no
pin in the B-FUZZ runner (`judged`, the `tileRings` primitive) nor in arr-bands' judge (`judgePieces`, `verdict`) — own
mutants F14, G03, G01, G02 survive, none equivalent; a planted neck does reach both counts on the unmutated tree, so the fix
is tests only. Everything else is confirmed with this lane's own evidence: LINES 1 to 4 and the rest of LINE 5; 57 own
mutants, 52 red; the gates; NEAR at full strength (Q152's six red); the scan tests; RELATED at 1 000 (101 red: 88 the
base's by its own run at the same seed, 13 on the tree alone, the 13 that C-0646 (8) declares); the census (never rising
for the item's four); the 80 towns at both sizes on both trees (none newly refused, E_INVARIANT 0 of 3 769 calls). New
findings beside the failing line, none a blocker; each a row for the hardening pass (M4) unless it belongs earlier.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s7c-1 | **The loans' files stand in no record of the round.** `landed:verify -- flow-7 --item` is `ok (1 record)` for M0-a-08 and FAIL 'the tree no longer matches … (changed since)' for M0-a-09 (17 files: arr/index.ts, kerb.ts, tileRings.ts, ten files of test/arr/bands, four of testkit's arr-bands), M0-c-02 (enceinte/rungs.ts), M0-k-04 (testkit src/invariants constructive, index, primitives; runner judges, planted, primitives.test.ts) and M0-d-07 (kernel-boundary.allow.json), on the loan files alone. The new `testkit/src/invariants/regionJudge.ts` stands under M0-k-04's folder. The author says so ('For the session' 1 and 4). | the session attributes the loans at the landing of the one change, as the brief says it will | the session |
| N-s7c-2 | **`tileRings` refuses `overlap` on input that has no hole as drawn, where rounding the rings together leaves one.** The runner's family at 10 000: 6 such cases on the tree (the base refused 10 others of that kind, laid now). This lane's own draws, 60 009 cases at three seeds: 43 (39 of them among rings of a radius of 12 cm, 3 of 3 m, 1 of 90 m); the hole is a sliver of 0.5 to 18.5 cm², in two cases it lies wholly inside the piece as drawn, and once the ring refused is ring 0, whose own notch the rounding closes. LINE 4 calls such a refusal right ('as drawn or snap-rounded') and the judge agrees; every laid piece of the probe is right at 3 762 884 points. Input kind: LAWFUL as drawn. `tileRings` has no caller in the product yet. Inputs: `s7/census/tiles-10000.json` (`snappedOnlyInputs`), `s7/probes/out2/p4class-{11,12,13}.json` under `/home/user/maps-scratch/waves/check-M0-a-08/`. | the seed clip's item decides when it calls `tileRings`: MAKE-IT-SUCCEED (a hole under the rounding's reach is filled, the piece laid) or a refusal the caller answers by the ring order; until then the finding stands with its inputs | M1 (the seed clip), the session's ruling |
| N-s7c-3 | **Two wordings.** tileRings.ts's header quotes §3.4 twice with the word 'overlay' ('the faces of one overlay of the storey's rings', 'the overlay placed on its sides'): the design's word for the arrangement, and the header's own sentences speak of one exact pass; LINE 2 (a) asks that the headers speak of no overlay. booleans.test.ts keeps two titles that speak of 'the scratch frame' and of a run that 'is bridged' (C-0196 (1)) on tests that now pin plain results. | re-word with §3.4's text at the one change; the two titles at the next touch of the file | the session (the design's text); M4 |
| N-s7c-4 | **Seven of the 13 declared reds stand outside LINE 1 (h)'s words.** Six of site/test/water hold a text (the mend's name in four cases of mouths.test.ts and in the slice of town 411, the cause of the planted loop river's refusal, `rings meet` → `near-touch`), and testkit's ladders/rungs-river.test.ts stands under testkit/test (the notch of fwall.test.ts read through the ladder). Read on the mirror: no town or body is refused that the base lays, nothing throws, the assertions before each failing one hold. The loop river is refused before and after, by M0-e-03's proof; that its title says such a ring 'never enters the rung' while its cause is now one the rung answers is M0-e-03's to re-read. | the session says whether these are the same declared shift and re-records them on the joint tree; M0-e-03 re-reads the loop river's case | the session, with the one change |
| N-s7c-5 | **The run's kernel warning tallies move in every town.** `report.kernel.warnings` (W_ATTRACTED, W_STRETCH_SHARED, W_ACUTE_CORNER) differs base against tree in 80 of 80 towns at both sizes, by a few per cent (the regions handed to the insertion differ by their rounding), and widely in relief-60 23 at the test size alone, the town refused at S5 on both trees. The stage reports' own warnings differ in two towns a size, as C-0646 (8) states. | information for the reading on the joint tree; no handling here | the session |
| N-s7c-6 | **constructive.ts's clause 'a neck is none a drawn case may' has no pin (own mutant F19 survives).** `oracleAgreement` fails a drawn buffer case whose count is a neck; with the line removed runner/constructive.test.ts is green, 154 of 154. No drawn case holds a neck. The clause is the author's own tightening (notes, 'what was chosen'); without it the case would pass as LINE 5 (a)'s cap of one neck a run allows, so the survivor breaks no promise of the line. | one planted drawn case with a neck, red; or the clause and its comment go. The fix round of the failing line may take it along | M4, or the fix round |
| N-s7c-7 | **The round's ledger ids stand outside its block.** The managing session gave this round L-1190 on and C-0660 on; the build seat, not told, wrote C-0646 and L-1172. No defect of the build (the brief's note (4)). This lane's CLEAN-ROOM row is L-1191; L-1190 is left for the builder's row. | a further build round renumbers C-0646 → C-0660 and L-1172 → L-1190 in the round's own text and records | the fix round |

## Hardening round S7, fix round S8 (lane `build/M0-a-08-fix-s8`, 2026-12-25)

The fix round on the one failing line of the closing check (`checks/M0-a-08-s7.md` §1a): the neck's count and its cap had no pin in the
B-FUZZ runner nor in arr-bands' judge. Choices row C-0661; CLEAN-ROOM row L-1192. **Tests only**: the tree differs from the one the check
passed in three test files, all by loan, and in this round's texts.

| line | outcome | pins |
|---|---|---|
| LINE 5 (a) (i), the runner | **pinned** | `runner/primitives.test.ts` 'a neck is noted once a case and oracle, by its oracle, and fails no case …': `buffer`, `tileRings` with a neck in each of its two rings, and `booleans` on the xor of necks.json with nothing planted. 'A RUN ONE NECK ABOVE THE CAP IS RED …': at 40 inputs (cap 1) and at 1 001 (cap 2), each oracle by itself. The assertion shown red is the one the run of every primitive makes (`necksWithinCap`) |
| LINE 5 (a) (ii), arr-bands | **pinned** | `arr-bands/harness.test.ts` 'arr-bands judge of a region: A NECK …': counted by its oracle and printed with its input; a run at the cap passes `verdict`, one above fails, at 10 cases (cap 1) and at 1 001 (cap 2), for either oracle |
| N-s7c-6, constructive.ts's clause | **pinned**; the clause stays | `runner/constructive.test.ts` 'oracle-agreement fails a drawn case whose face count is a neck …' |
| N-s7c-7, the ledger ids | **done** | C-0646 → C-0660, L-1172 → L-1190 in the round's rows, its notes section and its records. The closing checker's section above, its verdict file and its row L-1191 are its own text and still say C-0646 and L-1172: read C-0660 and L-1190 |

**The mutants**, in the lane's mirror (a `cp -a` copy, isolated; each file restored from the tree and compared; `--bail=1`,
PLAT_FUZZ_RUNS=300, seed 20261225; the control on the restored mirror 259 of 259), all 13 red:

| mutant | killed by |
|---|---|
| F14 (`judged`: the note gone) | primitives.test.ts 'a neck is noted once a case and oracle …' (`buffer`) |
| G03 (the `tileRings` primitive: its notes gone) | the same (`tileRings`) |
| G01 (`judgePieces`: the count + 0) | arr-bands harness.test.ts 'counted once a case with its oracle and printed with its input …' |
| G02 (`verdict`: the cap's assertion gone) | the same file, 'a run at the cap passes the verdict, one neck above it fails …' |
| F19 (constructive.ts: the clause gone) | constructive.test.ts 'oracle-agreement fails a drawn case whose face count is a neck …' |
| N1, the runner notes every neck under one engine; N2, `tileRings` notes a neck once a ring | primitives.test.ts 'a neck is noted once a case and oracle …' |
| N3, arr-bands' cap doubled; N4, one engine alone held to it | arr-bands harness.test.ts 'a run at the cap passes the verdict …' |
| N5, arr-bands counts every neck under one engine; N8, a neck not printed | the same file, 'counted once a case with its oracle …' |
| N6, `necksWithinCap` holds nothing; N7, it holds one engine alone | primitives.test.ts 'A RUN ONE NECK ABOVE THE CAP IS RED …' |

**The runs.** NEAR at full strength, seed 119833071, 24 of 24 files, 549 passed, 0 failed. The trio's 10 000 cases an operation at this new seed: no failure, no refusal of ours, no neck.
The scan tests (J812) at 1 000: 15 files, 314 passed. RELATED@1000 has no file to run over: no source file under packages/*/src or bench/src changed, no
file imports the three that did, and the check's run stands for the rest. The refusal census is the closing check's for the same
reason (never rising for the item's four). install --frozen-lockfile, lint with its probe-red check, build and scan: exit 0.

**The records.** `M0-a-08` and `build-M0-a-08-notes` were landed twice in a row: once under lane `build/M0-a-08-fix-s7`, so that they
claim that lane's two rows under their new ids, then under this lane. `check-M0-a-08-notes` names this shared file as the closing
checker left it; the next closing check lands it again.

**For the session.**

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s8-1 | **The bench's fuzz-bar prints a run's necks and holds them to nothing.** `bench/src/fuzz-bar/index.ts` runs the same primitives at 10⁴ and more, prints `notes` and decides its bar on crashes, hangs, invalid outputs and bugs. LINE 5 (a) names the judge's callers, and this entry is none of them; its file is M0-k-04's. None of the runs of this item has met a neck there so far (0 in 10 000 an operation). | M0-k-04's next round adds `fuzzNeckCap` to the bar's decision, with a planted report above it | the session's ruling |
| N-s8-2 | **The item's record no longer lists round S7's five deleted files.** `landed.mjs` carries a deletion on within one lane and drops it at the next lane's landing, where it takes the earlier round for committed; round S7 is not. They are gone from the tree: `packages/kernel/test/arr/booleans-buffers/` growth, inset-bisection and second-try.test.ts, `packages/testkit/test/kernel/arr-booleans-buffers/` callers and exact.test.ts. | the commit of the round stages the five deletions by name (they stand in this lane's LANDED line too) | the session, at the landing |

## Hardening round S7, fix round S8 — the closing checker (lane `check/M0-a-08-close-s8`, 2026-12-25)

Verdict PASS (`checks/M0-a-08-s8.md`): F14, G03, G01, G02 and F19 are red, and eight further mutants of this lane; NEAR at full strength
549 of 549, the scan tests 314 of 314; no source file changed since the last check. N-s8-1 and N-s8-2 above stand for the session.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s8c-1 | **One more loan file stands in no record of the round.** `landed:verify -- flow-7 --item M0-k-04` now names `packages/testkit/test/runner/constructive.test.ts` too (N-s7c-6's pin), beside the files of N-s7c-1. | attributed with the other loans at the landing of the one change | the session |
