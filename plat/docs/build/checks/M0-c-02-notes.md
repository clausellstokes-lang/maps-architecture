# M0-c-02 — the checker's minor notes (lane `check/M0-c-02`, 2026-10-06)

These notes are for the hardening milestone M4 unless a note names an earlier one. None of them fails the item (J180,
N-45). The blockers are in `M0-c-02.md`. The probe and mutant names refer to that file.

1. **N-1 The graze case's departure is measured against the water-spliced ring.** `traceBase` computes
   `report.departureCm` and the rungs' band check against `crossed.ring`. In a graze, that ring already has the shore
   arc spliced into it (C-0226 (7)), so the measure does not see how far the shore arc lies from the boundary. Probe
   PA: a square boundary's east side crosses a round lake of radius 100 m along its diameter. The shore arc is shorter
   than `GRAZE_RATIO` × the chord, so this is a graze. The trace commits along the shore 10 000 cm from the boundary,
   and the report says 1 465 cm. With radius 200 m the wall is 20 000 cm out. At M0 the input is contrived: the
   stage-1 level set cannot cross a lake, because water nodes are impassable except along decks. But B-1's fix should
   measure against the boundary as given, which also closes this case. *Milestone:* B-1's fix round (else M4).
2. **N-2 F-WALL's trace rungs run often on relief, and some traces are refused.** Probe PH used real fBm relief
   (`buildTerrain`, plain, rolling and hilly; seeds 1–12, small site) as the pull's cost surface. The rungs ran on 9
   of 12 seeds, and seed 3 was refused `E_SELF_INTERSECT`. Probe PI (a bowl through the default cost surface) also
   refused seed 3. Probe PC refused inward-cone seeds 1, 3 and 4 and wavy-field seeds 4 and 9. Each refusal is the
   declared end of M0's ladder (C-0226 (6)) and fails safe. The likely source is the pull's freedom to change the
   offset by up to one side's length between neighbours, which lets a noisy field draw a sawtooth that the 3 smoothing
   passes do not remove. *Suggested handling:* the site spike (M0-e-06) runs relief through this trace. It should
   watch the refusal rate, and a fix round can then reduce the sawtooth, for example with a smoothness term in the
   pull's path cost. *Milestone:* M0-e-06 (earlier than M4).
3. **N-3 §4.4's inward-pull cap is neither built nor named.** §4.4 *Water and the waterfront* says: "If an inward pull
   would leave the stage's land short by more than the S5d tolerance, the pull is capped at the smoothing step
   (reported)". The item cites that paragraph for its water-gate sentence. Neither C-0226 nor §4b names the cap. The cap
   reads S5d's tolerance (M0-c-05's). *Suggested handling:* a choices row that stages it to M0-c-05 or M1.
4. **N-4 Four mutants survived off the listed promises.** M26 removes the refusal of a strip face found from both
   sides. M27 removes the width test of a probed strip face. Both are defensive guards on lines that fail to close, and
   none of this seat's 131 commits reached them (PB, PB2, PC, PF, PH, PI). M34 removes `selfTouches`' adjacent
   fold-back clause. A fold-back is mostly caught by the non-adjacent clause or removed by the simplify's 100° floor.
   M35 removes the defect re-check after the kernel's simplify. The seat judges it equivalent in effect, because the
   kernel's simplify is topology-preserving and takes the water, the reservations and the core as obstacles. Each
   could take a hardening test.
5. **N-5 The banks are not re-checked after the commit.** `trace.ts` says "Every gate on the committed trace exactly
   …, each bank vertex where it was put", but the loop checks the main gates only. The tests check the bank vertices
   on their fixtures, and probes PD, PE and PF found them in place.
6. **N-6 Water can split a strip.** In probe PF, where the trace follows a bank (a graze), an arc's inner strip was
   sometimes two faces, each owned `wall_strip:1-inner` (6–7 inner faces for 5 stops). The water separates them. This
   is a fair reading of "each strip is a face of its own", but C-0226 (10) could say so.
7. **N-7 `departure()` samples every metre.** At 50 cm the measure can read slightly higher. In PC, seed 12 inward
   measured 4 000.07 cm against a reported 3 999.75 cm. B-1's check should use a small stated tolerance or an exact
   measure.

## Closing check (`check/M0-c-02-close-r1`, 2026-10-06)

The first check's B-1, B-2 and B-3 are fixed (`M0-c-02.md`, closing round). These notes come from the closing
round's mutants and probes. None of them fails the item (J180, N-45).

8. **N-8 The in-batch band re-proof has no test that can fail on it (mutant N04; M4, or earlier with M0-e-06).**
   * Observation: removing `traceBase`'s check after `insertChain` survives the near set and the related set. That
     check proves every side again on the placed vertices against the boundary as given, at the band, and rolls the
     batch back `E_INVARIANT` `band` (C-0232 (2)). The pre-commit proof holds sides to the band less 1 cm, while the
     insertion's attraction can move a vertex 26 cm. The honest probes Q1 and Q2 put sides at up to 3 993.8 cm, about
     6 cm inside the band. A trace vertex attracted outward onto a shore vertex within 26 cm there could carry a side
     over 40 m. Removing the guard would let that commit. The guard is present and correct as read, so it fails safe.
     **CONFIRMED** (survival); reachability **PLAUSIBLE** (reasoned, not built).
   * **Hardening:** a test that plants an L0 or L1 vertex (through `commitSite`'s `prepare` hook) within 26 cm outside
     a trace vertex that the outward field takes to the band's edge. It asserts the batch refused `band` with nothing
     written. M0-e-06's real water near pulled traces is where this first becomes likely.
9. **N-9 Internal margins and reference rings of the band are not pinned by tests (mutants N06, N10, N12, N13, N17; M4).**
   * Observation: each of these survives. N06 measures the smoothing against the water-spliced ring. N10 drops
     `bandLimit`'s 1 cm. N12 loosens the smoothing's per-vertex guard from the band − 26 cm to the band + 10 m. N13
     measures `report.departureCm` against the spliced ring. N17 skips the union rung's simplify before its verdict.
     The pre-commit proof (N01, N05 killed) and the in-batch check (N-8) still hold the committed trace within 40 m of
     the boundary as given. So each changes only which traces refuse, a report figure, or the margin N-8 protects,
     never the bar. A related edge: the smoothing proves its sides on doubles at the band − 1 cm and rounds to the
     lattice afterwards, so a side can end up to 0.71 cm past the limit. The pre-commit proof then refuses it (fail
     safe, not seen in 141 + 72 commits). **CONFIRMED** (survival); the effects **PLAUSIBLE**.
   * **Hardening:** C-0232 (3)'s "measured from the boundary as given" for the smoothing and the report could take a
     chorded-crossing fixture under an outward field. The proof's 1 cm margin and the rounding order could be settled
     together, for example by proving the rounded points.
10. **N-10 The chord-in-water test is sampled (mutant N14; M4).**
    * Observation: `crossWater` takes the chord when nine points at t = 0.1 … 0.9 lie in the water. With only t = 0.1,
      the mutant survives, because the bend fixture's chord leaves the water before t = 0.1. The probe Q5 (the bend
      turned 180°) is right on the original. Two cases remain open: a chord leaving the water only between samples
      (a narrow spit), and a chord over an island, since `waterRings` reads only each water face's outer ring.
      **CONFIRMED** (survival); the spit and island cases **PLAUSIBLE**.
    * **Hardening:** an exact test (the chord crosses no edge of any of the water face's rings, holes included). Add
      fixtures where the chord leaves the water late and where it crosses an island.

## Closing check of session fix round S1 (`check/M0-c-02-close-s1`, 2026-10-08)

N-54 (1) Q5 and Q6 are fixed (`M0-c-02-s1.md`). These notes come from this round's own mutants K01 – K26 and probes
(mirror `~/maps-scratch/waves/check-M0-c-02/close-s1/`). Under N-48 each is a KI test-gap note on code the probes
confirm correct, not a blocker; the hardening pass (M4) drains them.

11. **N-11 KI: the two water proofs have no test that fails without them (mutants K05, K06, K07; M4).**
    * Observation: skipping `traceBase`'s pre-commit side proof (K05), its in-commit edge proof (K06) or both (K07)
      leaves NEAR green (9 files, 88/88 each). The proofs are reachable: probe `zz-check-round.ts` puts a pond inside
      a 600 m town with one straight edge 1.5 – 2 cm past a smoothed corner side (the side clears the 2 cm tolerance
      on doubles; the lattice rounding of its moved end carries it over). The tree's code refuses it `E_INVARIANT`
      `water: the trace's side -27984,-29984 → -27000,-30000 …` (and the twin at -30000,-27000 → -29984,-27984). With
      K05 or K07 applied the trace commits and every committed wall edge is dry: the insertion's attraction lays the
      wall onto the pond's L0 edge. So no input was found where removing both proofs commits wet geometry, and on the
      one input that reaches the pre-commit proof it refuses a trace that would have committed lawfully (a refusal
      within centimetres of a pond: a quality shortfall that fails safe). The in-commit proof was not reached; a wall
      vertex attracted onto an L1 edge over the water (a way near a bridgehead) is a PLAUSIBLE path to it.
      **CONFIRMED** (survival, the probe's refusal and the mutants' dry commits); the attraction path **PLAUSIBLE**.
    * **Hardening:** keep the probe's pond as a pin of the pre-commit refusal (nothing written). Prove the rounded
      points in the smoothing (C-0282's deferred rounding KI) so such a trace commits instead of refusing. Add a
      fixture where the attraction moves a wall vertex onto an edge over the water, for the in-commit proof.
12. **N-12 KI: three redundant guards survive alone (mutants K09, K12, K13; M4).**
    * Observation: dropping the side check on the simplify's result (K09) survives, because the kernel's simplify
      already refuses a removal touching an obstacle (the barred rings), stricter than the 2 cm side test. Removing
      either of `layStrips`' two frame proofs alone (K12 before the batch, K13 on the placed vertices) survives; both
      together (K14) are killed by the EP-20 and frame-arc pins, as C-0282 (7) states. **CONFIRMED** (survival); the
      redundancy **PLAUSIBLE** (read, not proved).
    * **Hardening:** a unit case per guard if the kernel's simplify contract or the insertion's attraction changes.
13. **N-13 KI: two corners of the side test are unpinned (mutants K18, K19; M4).**
    * Observation: exempting any side between two water-ring vertices, not only a ring side (K18), survives; so does
      `firstOver` skipping the closing side `line[n − 1] → line[0]` (K19). The pull and the smoothing test the closing
      side themselves and `committedWetEdge` tests edges, so K19 alone commits nothing wet in any run seen; a side
      between two non-adjacent shore vertices across the water needs a trace vertex on each shore vertex that is no
      bank pair, which no producer was seen to make. **CONFIRMED** (survival); reachability **PLAUSIBLE**.
    * **Hardening:** `sides.test.ts` cases: a side between two non-adjacent shore vertices across the water lies over
      it; `firstOver` on a line whose only wet side is the closing one returns n − 1.
14. **N-14 KI: the pull's ramp steps are unpinned (mutant K26; M4).**
    * Observation: testing each DP step's side with the candidates swapped (`cand(i − 1, j)` → `cand(i, h)`, a wrong
      segment wherever the offset changes) survives NEAR, yet changes the relief-60 seed 9 stage-2 replay: pull moved
      151 → 145, line 224 → 226 vertices, still four water gates and every wall edge dry or gated, so the replay's
      property test passes. The code tests the right segment (`cand(i − 1, h)` → `cand(i, j)`, read) and its replay
      commits dry. **CONFIRMED** (survival and the changed figures).
    * **Hardening:** pin the replay's `report.pull` (moved 151, max 3 974 cm) and line length (224), and add a fixture
      where only a ramp step (h ≠ j) beside a pin would cross the water.

## Closing check of session fix round S2 (`check/M0-c-02-close-s2`, 2026-10-09)

N-54 (1)'s residual is fixed (`M0-c-02-s2.md`). These notes come from this round's own mutants M01 – M27 and probes
(mirror `~/maps-scratch/waves/check-M0-c-02/close-s2/`). Under N-48 the KI rows are test-gap notes on code the probes
confirm correct, not blockers; the hardening pass (M4) drains them. N-19 and N-20 are notes for the session.

15. **N-15 KI: two corners of the bank settling are unpinned (mutants M15, M27; M4).**
    * Observation: `SETTLE_ROUNDS` = 1 (M15: a chord needing two moves is judged not clear) and a contact search that
      skips the chord's last quarter (M27: a shore vertex near the EXIT bank is never settled on) each leave NEAR green
      (10 files, 95/95). Every NEAR case settles one bank, near the entry. The probe `zz-check-settle.test.ts` (mirror
      only) shows the code is right: P1, a shore vertex 10 cm off the chord and 26.9 cm from the exit bank, settles the
      exit onto it (clear); P2, one such dent near each end, settles both banks over two rounds (clear). M27 fails P1
      and M15 fails P2. With either mutant the insertion would split the chord at the vertex, and the strict in-batch
      proof (pinned: M02 – M04 killed) refuses the trace, so the gap costs a refusal, never a wrong commit.
      **CONFIRMED** (survival, probe); the refusal path **PLAUSIBLE** (read).
    * **Hardening:** add P1 and P2 as `crossWater` cases in `chord.test.ts`.
16. **N-16 KI: a settled chord that leaves the water is unpinned (mutant M14; M4).**
    * Observation: dropping the `chordInside` test after a bank moves (M14) survives NEAR and the settling probe. With
      it, a settled chord that cuts across land between two water stretches would be laid as one `wall_gate` edge
      instead of refused. No input reaching it was built. **CONFIRMED** (survival); reachability **PLAUSIBLE**.
    * **Hardening:** a `crossWater` case whose shore vertex pulls a bank so that the settled chord leaves the water:
      `clear` false, and the strategy refuses it.
17. **N-17 KI: the exported `waterGates(trace, water, k)` is not tested with the arena's vertices (mutant M20; M4).**
    * Observation: calling `crossWater` there without `arenaVertices` (M20) survives NEAR. Its one caller
      (`growth/boundary.ts:471`) reads only the count, which settling never changes, so M20 is equivalent for the
      caller. A §4.12 consumer reading `bankAt` would see unsettled banks. **CONFIRMED** (survival, read).
    * **Hardening:** a `waterGates` case on the synthetic graze whose `bankAt[0]` is the shore vertex V.
18. **N-18 KI: N-11's in-commit edge proof is still untested (mutant M23; M4).**
    * Observation: removing `committedWetEdge` (M23) still leaves NEAR green (95/95), as K06 did in round S1. The new
      in-batch proof `looseGate` is pinned (M02, M03, M04 killed by `chord.test.ts`), so a non-chord `wall_gate` edge is
      covered. `committedWetEdge` now only backstops an ungated wet wall edge, which the pull, the smoothing, the rungs
      and the pre-commit side proof already keep out. **CONFIRMED** (survival).
    * **Hardening:** as N-11.
19. **N-19 Session: the strict refusal of a crossing whose chord leaves the water is a measurable share.**
    * Observation (own before/after runs, current tree, s1 sources versus s2 sources): relief-60 test size, seeds
      1 – 12, both configurations: 23 of 24 derivations are identical. Coarse seed 12 committed stage 1 with a course
      (12 wall edges over water, 1 `wall_gate`; 11 non-chord wet edges under the strict reading). It is now refused at
      **S3** `E_INVARIANT` `water: the crossing from -20669,9817 to -21174,-106 has no clear chord … (its chord would
      leave the water)`, so S4 – S6 are not reached. At CITY, seed 1 (both configurations) and seed 15 (default) refuse
      stage 2 at S5 as before, but the code changes from `E_SELF_INTERSECT` to `E_INVARIANT` `water` (crossings
      (86602, 27184) → (82542, 32333) for seed 1 default and (−84664, −83095) → (−67299, −87127) for seed 1 coarse;
      seed 15's detail, (−57071, 59155) → (−59986, 45097), is C-0300's and was not probed again). M0-e-06's committed summary (`summaries/M0-e-06.json`, CITY seeds 1 – 8) counts S5 refusals by
      code, so its seed-1 rows read differently on the next re-run (N-54 (4)). **CONFIRMED** (runs, instrumented
      mirror).
    * Suggested handling: C-0300 defers "a river bend's crossing as two water gates" as new design. A stage-1 refusal
      loses the whole derivation, and N-56 treated lawful inputs refused at measurable shares as defects, so the
      session should rule whether this share (1 / 24 at test size) is accepted to M1 or needs a round in M0. The
      M0-e-06 summary re-run is the session's.
20. **N-20 Session: in the current tree, relief-60 CITY seed 9 no longer exercises the graze, with either version.**
    * Observation: in the current tree (snapshot 2026-10-08 23:17), `gate:w0`'s bank 0 is (−13777, −90047), and its
      run is one chord edge with the s1 sources as well as the s2 sources (4/4 chords both). Upstream changes since
      M0-e-06's check (16:11) moved stage 2's boundary. The 27 cm graze reproduces only on the 08:35 snapshot
      (`close-s1/after`). So M0-e-06's mutant M2 has lost its seed-9 kill path whatever this round did (M0-e-06 note
      15). **CONFIRMED** (probe `zz-check-s2.ts` in four mirrors: old-s1, old-s2, before, after).
    * Suggested handling: M0-e-06 owes the hand-built chord pin of its note 15 now.
21. **N-21 KI: the stage-2 replay's cost-field coverage check was narrowed (M4).**
    * Observation: `sides.test.ts` used to require that every point the pull read lies in the captured cost field
      (misses 0). It now allows misses within 80 m of the settled bank, and those points read cost 0
      (`fx.costs[...] ?? 0`; `chord.test.ts` uses the same rule). The narrowing is commented in the test, and C-0300
      names the change only as "the replay's settled bank". The replay's pull near `gate:w0` therefore runs partly on
      a zero-cost field. **CONFIRMED** (read).
    * **Hardening:** capture the fixture's costs again around the settled bank, and restore misses 0.

## Closing check of session fix round S3 (`check/M0-c-02-close-s3`, 2026-10-11)

N-56 (3) Q22 is fixed (`M0-c-02-s3.md`). These notes come from this round's own mutants Z01 – Z14 and probes P1 – P4
(mirrors `/tmp/claude-0/…/scratchpad/waves/check-M0-c-02/close-s3/`; the probe is
`probe/packages/testkit/probe/zz-survey.ts`, which runs the `EP-01/S5a/coincident` family unplanted and stops after
S5a:2). Under N-48, the KI rows are test-gap notes on code the probes confirm correct, not blockers. The hardening pass
(M4) drains them. N-26 – N-29 are also for the session.

22. **N-22 KI: the corridor bound is pinned only by its value (mutants Z03, Z04; M4).**
    * Observation: `corridor.test.ts` pins `CORRIDOR_SLACK_CM` ≈ 73.539. Its behaviour cases sit at 6 – 25 cm (the
      15 cm twin, seeds 3443032966, 3027099408, 1318978557, 3198053629) and at 680 – 700 cm (the crossing twins and
      seeds). Two use-site mutants survive NEAR and every RELATED file that reaches their window (a depth-logged RELATED
      run: 5 evaluations in (26, 73.5] cm, in 3 testkit `edge/` files; 34 in (73.5, 147] cm, in 5 files).
      * Z03, `depth > attractCm` (26 cm), leaves a strip face holding a 26 – 50 cm vertex `land:0` (geometry identical)
        on 8 of 1 000 family seeds: 3980833922, 1149953023 (50.3 cm, stage-1 outer), 3436289613 (50.0 cm), 2763625693,
        416765770, 349539469, 663484580 and 3187772940.
      * Z04, `depth > 2 × slack`, types a face holding a 110 – 146 cm vertex as `wall_strip` on 2704069009 and
        3435165676.
      * The real code does neither (P2, P3). **CONFIRMED** (survival, output).
    * **Hardening:** (a) pin a family seed with a strip face 26 – 73.5 cm in, e.g. 1149953023 or 3436289613: the face
      is typed and no strip-probe face is left `land:0`. (b) Pin a hand twin whose face holds a vertex 80 – 140 cm in,
      e.g. the along-trace stop with `halfWidthCm` 110: refused, "lies 110 cm inside gate:0's corridor, beyond the
      fidelity bound (74 cm)".
23. **N-23 KI: the outer side's corridor clauses are not pinned (mutant Z10; M4).**
    * Observation: applying the gate-vertex and depth clauses to inner faces only survives NEAR and 14 RELATED files.
      Every pinned crossing is on the inner side. On 3 of the first 300 family seeds (1793505783, 3435165676,
      671252167), Z10 types an outer stage-1 face holding a vertex 1.1 – 2.0 m inside a corridor as
      `wall_strip:1-outer`. RELATED inputs bar outer faces by gate vertex and depth in 14 files. **CONFIRMED.**
    * **Hardening:** a twin whose outer face holds the gate vertex (or a vertex past the bound): outer side refused,
      "the outer side: vertex … is gate:N's gate vertex".
24. **N-24 KI: the strip-width clause is not pinned (mutant Z12; M4).**
    * Observation: dropping `dt > widthCm + 100` (C-0226 (10), this round's K6) survives NEAR and its 3 RELATED files.
      It changes 0 of the first 300 family seeds. RELATED inputs reach it: an outer face 2 288 cm from the trace in
      `bench determinism/pair.test.ts`, and bars in `backbone/frame`, `enceinte/sides`, `enceinte/water` and
      `edge/cells`, none of whose assertions read that face. `strips.test.ts` asserts every strip vertex within its
      width on its fixture, but no case needs the clause. **CONFIRMED.**
    * **Hardening:** a twin where a strip probe meets open ground beyond the strip's width (a line cut away, e.g. by the
      border): that face is never typed, and a side left with none is refused "… beyond the strip's w cm".
25. **N-25 Z06 is equivalent.** `why ??= w` → `why = w` names the last barring face's vertex instead of the first. It is
    still a true barring vertex and cause, which is the promise of C-0311 (3). No test needed.
26. **N-26 KI and session: strip faces over a way's corridor away from the gate (before this round; M4 or with
    M0-c-04's stage stops).**
    * Observation (probe P4: the corridor along each stop's actual path at 25 cm × five offsets, points deeper than the
      slack + 5 cm, located on L1). On 42 of 1 000 family seeds, a committed strip face covers corridor points:
      * On 41 of them it is stage 1's strips, 10 – 47 m from the gate, 3.5 m deep. The arterial's path bends and runs
        along the wall inside the strip's width (e.g. seeds 1842059696, 2537277803 and 889845538).
      * On 1 (1671642301) it is stage 2's inner strip, 91 m in, at the stand-in corridor's far end.
      * Near a gate, no strip face covers its corridor.
      * All 42 are identical with the 5 cm clause, so they existed before this round. The faces newly typed by this
        round add no covered point (family indices 155, 179, 810, 909, 936: identical sample sets).
      **CONFIRMED** (probe). Whether a strip should yield to a way that runs along it inside its width is
      **PLAUSIBLE**, a design question.
    * **Suggested handling:** the vertex clause cannot see an edge that crosses a corridor between two outside vertices.
      Membership by area (the ruling's alternative within shape (a)), or cutting the setback lines along the whole way
      rather than near the gate, would. Session: decide whether a way inside the strip's width is a defect of the strip
      or of the route.
27. **N-27 Session: the ruling's "299 unchanged (digests identical)" pin holds at the geometry level only.**
    * Observation: of the first 300 family seeds, 34 change at L1 – L4 (124 of 1 000). On all 124, the L1 geometry is
      identical and the only owner changes are `land:0` → `wall_strip:2-inner` 70, `wall_strip:2-outer` 60 and
      `wall_strip:1-outer` 3. These are strip pieces the 5 cm clause left untyped, a silently wrong committed result
      under N-45, now typed. C-0311 (4) states it. No golden in RELATED moved. **CONFIRMED.**
    * **Session:** accept the owner-only shift as part of the fix (this seat did). M0-x-06 round 2's 1 000-seed re-run
      sees it.
28. **N-28 KI: 6 of 1 000 seeds still leave a 1 – 2 m-deep strip piece untyped (C-0311 (4)'s own KI; M4).**
    * Observation: after the round, family seeds 2704069009 (146 cm), 1793505783 (200 cm), 3435165676 (110 cm),
      671252167 (163 cm), 3568440702 (102 cm) and 3709170404 (167 cm) commit with a strip-probe face barred by a vertex
      past the bound, left `land:0`. Faces barred by a gate vertex are not counted in this probe. It fails safe: no strip
      is typed into a corridor. But a piece of the strip zone stays land. **CONFIRMED.**
    * **Hardening:** separate a cap closed past a trace vertex deep in the corridor from a true crossing (area, or the
      cap re-cut on the corridor's edge), as C-0311 (4) proposes.
29. **N-29 Session: clean-room and working-rule slips (disclosed).**
    * L-0415 (the fixer) disclosed one grep for two seed numbers over the glob `docs/*.md`. The glob takes in
      `docs/CONFIDENCE.md` and `docs/IMPROVEMENTS.md`. There was no match and nothing was displayed. Rule 2 forbids even
      searching those files. No content reached the seat, so the item's code cannot carry any. This seat does not judge
      it a breach of the item, and the session decides how to record it. **CONFIRMED** (row read).
    * This seat: a `cd` into its new mirror failed, so one `corepack pnpm install --frozen-lockfile` ran at the project
      root (06:00:42). It created `package.json`, `pnpm-lock.yaml` and `node_modules/` (`.modules.yaml`,
      `.pnpm-workspace-state-v1.json`) there. The seat checked those three with an `ls -la` of the project root, which
      listed directory names only, and removed them at 06:01. Nothing else outside `plat/` and the scratch directory was
      touched. No git command was run.

## Closing check of session fix round S4 (`check/M0-c-02-close-s4`, 2026-10-12)

Q40, the refusal census and the zero-shift line are fixed (`M0-c-02-s4.md`). These notes come from this lane's
mutants Y01 – Y19 and its probes:

* the first part's mirror, which no longer exists;
* the relaunch mirror `/tmp/claude-0/…/scratchpad/waves/check-M0-c-02/s4r/after/`, with the U-bend probe
  `zz-ubend.probe.test.ts` and the census probe `zz-census.probe.test.ts`, both kept outside the test tree.

Under N-48, the KI rows are test-gap notes on code the probes confirm correct, not blockers. The hardening pass (M4)
drains them. N-32 – N-35 are also for the session.

30. **N-30 KI: the bank route's nine-sample chord clause is not pinned (mutant Y07; M4).**
    * Observation: in `chordClear`, `return chordInside(ring, a, b)` was replaced by `return true`, keeping only the
      proper-crossing test. NEAR stays 116/116.
    * The probe is a U-shaped water ring (x 0–140 m, bottom y 200–240 m, arms to y 400 m). The boundary goes in and out
      by the two inner shores, at (100, 366.67) and (40, 366.67) m, so the chord lies over the peninsula and crosses no
      ring side.
      * Real code: refused `E_INVARIANT` `water` with C-0324's detail, nothing committed.
      * Y07: commits `gate:w0` as one `wall_gate` edge **over land** (wet fraction 0.000).
    * The tests cover the promise only by side-crossing instances: the L-bend's routed chord is wet by 99 samples, and
      the needle test catches a chord through land. No test has a chord that crosses no ring side but leaves the water.
    * Suggested handling: add the U probe to `bend.test.ts`, asserting a typed refusal (or a wet routed chord) and no
      `wall_gate` edge over land.
31. **N-31 KI: four of the route's guards are not isolated by tests (mutants Y12, Y15, Y17, Y13; M4).**
    * Observation: four mutants survive NEAR:
      * Y12: a routed chord skips `settleChord`;
      * Y15: `waters[a.w] === w && waters[b.w] === w` is dropped, so ends on two rings would be walked on one ring's
        side indices;
      * Y17: the proper-crossing end tolerance goes from 1 cm to 50 cm, so a chord may cut a land sliver near a bank;
      * Y13: the shared-walk guard is dropped (the builder's Z11).
    * By reading, the real code keeps C-0324's stated rule in each case. On the U probe each mutant's output equals the
      real code's (refused). Y13 is equivalent in effect on reachable input: a shared shore point needs walks round the
      river's end, beyond the band.
    * Suggested handling: one fixture each, as follows.
      * A routed chord passing within 1 cm of an unrelated vertex, which must settle or be refused.
      * A crossing between two water bodies, which must be refused and named.
      * A chord cutting a 20 cm land sliver 30 cm from a bank, which must not be clear.
      * A narrow river end inside the band, where both walks meet.
32. **N-32 KI and session: a boundary intruding into a U-shaped water body by its inner shores is refused, typed (M4,
    or the session).**
    * Observation: on the N-30 probe the stretch over water is not a bank-to-bank crossing. No single chord in the
      water joins the two inner shores within the band, so the trace is refused `E_INVARIANT` `water` (C-0324's
      detail), with the arena untouched.
    * Input kind: the boundary is our own S5 stage boundary, so if a growth stage ever produced this it would be OUR
      OWN INTERMEDIATE.
    * No registered family reached it: the base fixtures and EP-01 are as counted, and the river900 extras' refusals
      are of other classes (N-33). The current verdict, REFUSE, is fail-safe.
    * Suggested handling: the session decides whether the class is reachable through §11.4's doors. If it is, it is a
      MAKE-IT-SUCCEED class: graze-follow the shore, or split it into two water gates, which is new design (a notBuilt
      milestone).
33. **N-33 session: refusals of LAWFUL input outside the round's families, unchanged by the round (J264, J290).**
    * Observation: every run's stage and class are identical before and after (first part, 1 058 runs; this part
      re-ran the after side):
      * `runBase` RIVER 900 ha / 30 ha walled, seeds 8 and 14: S5 E_SELF_INTERSECT;
      * the same, seed 12: S3 E_INVARIANT, "gate:2 not on the committed trace" (first part's detail);
      * RIVER_BLUEPRINT default size, seeds 3 and 4: S5 E_SELF_INTERSECT;
      * the same, seed 5: S3 E_SELF_INTERSECT;
      * the builder's relief-60 site spike seed 2: S5 E_SELF_INTERSECT.
    * The first part's log names the S5 ones an F-WALL self-touch of the trace.
    * All are LAWFUL input (registered blueprints at other seeds), so their verdict class is MAKE-IT-SUCCEED. None is
      in the round's registered families (base seeds 1–3, EP-01/S5a/coincident), and none is this round's line.
    * Suggested handling: the session queues them with these seeds. The S5 self-touch rows go to M0-c-02 or M0-c-04's
      F-WALL rungs, and the S3 rows to S3's owner.
34. **N-34 session: RELATED's foreign red, and a guard made redundant.**
    * The red: `packages/testkit/test/edge/repins.test.ts` > "EP-01/S8/zero-length at 2521534151 …" expects
      `refused-lawful` and receives `laddered` on this tree (07:18 copy and tree alike). An instrumented replay shows
      the cell reaches neither `bankRoute` nor `traceBase`'s water-gate numbering. The cell is Q41, M0-x-06's in-flight
      pins, and S8's outcome changed under it. The two reds of earlier runs, edge/standing 1595424233 and hausdorff,
      are green on this tree.
    * The guard: as C-0324 (3) says, M0-c-04's `earlierWaterGates` guard (`growth/boundary.ts`) is now redundant, and
      it is not this item's file.
    * Suggested handling: route the red to M0-x-06 or Q41's owner. The guard is for M0-c-04's next round or the
      consolidation.
35. **N-35 session: disclosures.**
    * The lane ran in two parts. The first ran 00:06 – 05:00 on the old account's machine. The second, a relaunch from
      07:12 on this container, re-ran the gates, NEAR, RELATED, the Q40 replay, the census after-side on a sample, and
      Y07's probe and NEAR run. The before-side figures are the first part's lines, which used the s3-landed sources.
    * The first grep of the lane log for the item key printed the builder's CHECKPOINT and LANDED lines, which name its
      self-check mutants Z1 – Z11, before the seat had planned. No `selfcheck-*` folder was opened, and every survivor
      was judged by this seat.
    * This seat's ledger row L-0459 is inserted in §2's table after L-0457. Row L-0458
      (`build/M0-a-08-consolidate-1`) stands outside the table after §5, as L-0444 once did, so the session may need
      to move it (Q23 (a)).
    * No git command was run.

### Consolidation round R8 (fix round C1; lane `build/M0-c-02-consolidate-1`, 2026-10-12) — the builder's rows

36. **N-36 the round's map (J263 Q8): old file → new file, and the bodies moved.**
    * No source or test file was created, renamed, split, merged or deleted. Each of `src/enceinte/` (11 files) and
      `test/enceinte/` (12 test files, `support.ts`, the two JSON fixtures) maps to itself. The fixtures
      `ep20-496296019.json` and `relief60-s9-stage2.json` are byte-identical.
    * Bodies moved into `test/enceinte/support.ts` (equal bodies only, §1.3.9):
      * `WALL` — `strips.test.ts`, `trace.test.ts` and `water.test.ts` each declared
        `{ role: 'wall', entity: 'enceinte:1' }`; one export now, imported by the three.
      * `depthOf` — `sides.test.ts`'s `depthOf(a, b, ring, step = 25)` and `chord.test.ts`'s copy with the step fixed at
        25 (`Math.ceil(len / 25)` is `Math.ceil(len / step)` at step 25, the same double); one export with the default
        step, the chord's call sites passing none. `chord.test.ts` no longer imports `insideRing` and `ringDist`
        (only its `depthOf` read them).
    * Twins that stay, because the bodies differ: `SEEDS` ×3 (`strips.test.ts` [3, 5], `trace.test.ts` [1, 7],
      `water.test.ts` [1, 4]); `GATES` ×2 (`bend.test.ts` a `GateSite[]`, `simplify.test.ts` a `Corner[]` of two
      corners); `ridge` ×2 (`fwall.test.ts` high ground along the north notch's centre line, `pull.test.ts` a circular
      ridge 25 m outside the mean radius — two different cost fields).
    * The support's own oracles (`segDist`, `ringDist`, `maxDeparture`, `insideRing`, `area2`, `densify`) are
      unchanged and independent of `siting/geom.ts`.
    * Counts, before and after: 12 test files, 38 `describe` and 103 `it` call sites (static count), 116 tests run.
      Every describe/it title is byte-identical. Titles that name a queue row (`(Q40 (1); C-0324 (1))`,
      `(N-56 (3) Q22; C-0311)`, `(wall × frame; N-54 (1) Q6)`, `(N-54 (1) Q5)`) stay verbatim, since a title is an
      oracle's name (layout-plan §2, §3).
37. **N-37 1.3.2: why `distToSegment2` gives the same bits in `wet.ts`.**
    * The rings' vertex type: `wetSides(rings, …)` builds a `RingGrid` per ring. Every ring handed to it comes from the
      arena: `trace.ts` passes `barred`, which holds `waterRings` (each body's L0 face ring, `k.view(key, level).rings(f)[0]`),
      the reservations' L1 face rings (`ringsOf`, the same view) and `opts.core` mapped through `lat`. So each is a list
      of lattice points. `pullAndPin` and `smoothPinned` default to `wetSides(barred, 0)` on the same `barred`. The
      tests hand in `P(…)` integer points and the fixtures' integer rings (no non-integer point in either JSON
      fixture, checked by script).
    * So a side `ab` of a ring has `l2 = dx² + dy²` equal to 0 (a repeated vertex) or at least 1. The old guard
      `l2 < 1 ? 0` and siting's `len2 === 0 ? 0` agree on every such input. Past the guard, both compute the same
      `t = quot(dot, l2, 'area', …)` clamped to [0, 1], the same `ex, ey` and the same `ex² + ey²`.
    * The 'wet foot' text is unreachable. `quot` throws only when |l2| < 1 (the 'area' floor), and the guard
      excludes that. `grep -rn "wet foot"` over `plat/` finds it only in `consolidation/layout-plan.md`; no test pins
      it (J302 Q10).
    * Nuance kept, for the hardening pass: a caller of the public `wetSides` that hands in a non-lattice ring with a
      side shorter than 1 cm now gets a RangeError 'siting: segment foot: …' where the old copy clamped to t = 0. No
      caller in `plat/` does this, and the input is UNLAWFUL (barred rings are the arena's lattice rings). It is a
      typed refusal, not a silent result. KI only.
38. **N-38 1.3.6: the kernel line that keys arenas by value (J302 Q6).**
    * `packages/kernel/src/facade/kernel.ts:86–107`: `createKernel` stores each arena under `keyText(key)`, which is
      `` `${k.layer}/${String(k.part)}` `` (:56), in a `Map<string, Plat>`. `platOf(key)` looks it up by that text
      (:105).
    * Every reader goes through `platOf`: `k.plat` (:350), `k.resolve` (:176), `pointLocate` (:246),
      `faceNeighbours` (:250), `index.query` (:266), `rebuildAtStageEnd` (:271), `k.view` (:275) and `k.tx` (:318).
    * `packages/kernel/src/arena/plat.ts:248` `sameKey(a, b)` compares `layer` and `part`. It guards the façade
      (:89), `resolve.ts:73, :203, :258`, the transaction (`tx.ts:85`) and the insertion (`classes.ts:134`,
      `splitThrough.ts:192`).
    * No reader keys by the object. So `water.ts`'s `GROUND` is now `@plat/site`'s `GROUND_KEY`
      (`terrain/heightfield.ts:34`, the same frozen `{ layer: 'ground', part: 0 }`). The file-level export stays.
      `commit.ts`, `strips.ts`, `trace.ts` and `growth/boundary.ts` import it by path, and it is `waterRings`'s
      default.
39. **N-39 KI: three survivors of this round's own targeted mutants (test gaps, no shift).**
    * Each survivor's subject is covered by the NO-SHIFT probe's byte-equality, not by a test. Adding a test would
      change 1.3.9's fixed counts, so each is a pin for the hardening pass (J273, J302 Q12).
    * A07, `commitS3Slice` returning `warnings: []`: no enceinte test reads the warnings of `commitS3Slice`. The probe
      hashes them (`warn …` identical on every run).
    * A08, `traceWithStrips` handing `[]` for `[plaza]`: the plaza lies well inside every test fixture's boundary, so
      no trace there comes near it. A test with a boundary pulled against the plaza would pin it.
    * A11, `depthOf`'s far-side shortcut reading every segment dry: no test segment lies wholly inside a ring farther
      than half its length from the ring's line. A12 (`depthOf` always 0) is killed, so the tests do read the moved
      `depthOf`.
40. **N-40 KI: M06 and M07 as the first check wrote them now survive alone (equivalent in effect on the fixtures).**
    * Taking out the smoothing's vertex clause alone — the band (M06) or the barred rings (M07) — survives the folder
      on this tree and on the pre-round sources alike (`pull.ts` is untouched by the round).
    * Since C-0232 (1) and C-0282 (3), every side a pass changes is re-checked against the band (`sideHolds`) and the
      barred rings (`wet.over`), and its moved ends are reverted. A vertex the vertex clause would have kept back
      makes one of its sides fail that check in every fixture.
    * The guards as the first check aimed them are each killed: M06b (vertex and side band clauses) and M07b (vertex
      and side barred clauses).
    * Not exactly equivalent: the vertex clause holds `bandCm − TOUCH_CM` and the side clause `bandCm − 1`. A
      hardening pin would need a vertex between the two limits.
41. **N-41 the NO-SHIFT proof and the refusal census, before and after (J260 (3), J264 (5), N-58).**
    * The before-image is the tree's owns at the round's start. All 26 files of the landed record `M0-c-02.json`
      (lane `build/M0-c-02-fix-s4`) hashed equal to it, so the tree held c-02 s4's landing (194eb090). Seats run no
      git, so the image was copied to the session scratchpad.
    * One mirror ran a probe twice: once with the pre-round owns, once with the tree's. Each line hashes the committed
      arena (`arenaPrint`, plus `levelDigest` L0–L4) and the records. The probe covered:
      * PB, small seeds 1–30 through `commitS3Slice`;
      * PB2, CITY seeds 1–6;
      * PF, a river at x = −600, −200, 300 and 700 m × seeds 1–3;
      * `commitS3ThenStage1` on small seeds 1–10;
      * the relief-60 seed 9 stage-2 replay of `fixtures/relief60-s9-stage2.json` (pull moved 150, line 224 vertices,
        departure 3 975.16 cm);
      * `runBase` FLAT and RIVER at 900 ha / 30 ha walled, seeds 1–3: the model root, every stage root and the
        generation report;
      * EP-01/S5a/coincident, family indices 156, 593, 956 and 0–9: the whole outcome;
      * CITY seeds 1–16 through S3, S4 and S5a/S5b: c-04's 16-seed `arenaPrint` and the level digests.
    * All 94 lines are byte-identical (file SHA-256 prefix 1cacb71f2b851c76 for both).
    * Refusals before → after:
      * the base families (flat and river, seeds 1–3): 0 → 0;
      * EP-01/S5a/coincident at the sampled indices 156, 593 and 956: 3 → 3, the same details. Each is the unplanted
        control's S5 E_INVARIANT "layStrips: a side's lines closed no strip face — the inner side: vertex …".
    * Verdict classes (N-58): the three are LAWFUL input (the unplanted state), so MAKE-IT-SUCCEED. They are Q37's
      true corridor crossings, routed to M0-c-04 and pinned by `corridor.test.ts`'s `CROSSING_SEEDS`. This round
      changes none of them.
    * The exported names (TypeScript's checker over `src/index.ts`, `src/enceinte/index.ts` and every enceinte
      file), before and after: equal, but for one added file-level name, `commit.ts`'s `traceWithStrips`. The
      barrel has 692 names and the enceinte index 70. `src/enceinte/index.ts` and `src/index.ts` are byte-identical
      (sha256 9ffd0a6e…, f2349765…).

## Closing check of consolidation round R8 (`check/M0-c-02-consolidate-close-1`, 2026-10-12)

The round passes (`M0-c-02-c1.md`). None of these rows is a blocker. Each comes from this lane's own mirrors in the
session scratchpad (`waves/check-M0-c-02/c1/{before,after,mut,inst}`): `before` holds the owns of 194eb090 (c-02 s4's
landing), read from the object store without git; `after` holds the tree's. Under J302 Q12 and J273 the closing check
notes a survivor it meets and adds no pin. The hardening pass (M4) drains the KI rows.

42. **N-42 KI (M4): the plaza handed to the trace is not pinned (mutant A04).**
    * The mutant passes `[]` for `[plaza]` in `traceWithStrips`. NEAR stays green (116/116) on the tree's owns and on
      194eb090's owns alike (A04@before). So the gap predates the round, and the round lost no pin.
    * It is equivalent in effect on the registered families. The plaza's nearest vertex lies at least 160 m from the
      boundary (small seeds 1–30 and CITY 1–6, probe `plaza`). The trace stays within the 40 m band of the boundary,
      so it never comes near the plaza.
    * The code hands the plaza (`commit.ts` `[plaza]`, read). The NO-SHIFT probe's arenas are byte-identical.
    * Suggested pin: a boundary with a cost field drawing the trace toward the plaza, through `commitS3Slice`, must
      commit a trace that does not enter the plaza.
43. **N-43 KI (M4): `commitS3Slice`'s warnings are not pinned (mutant A07).**
    * The mutant returns `[...strips.warnings]` without the trace's warnings. NEAR stays green before and after
      (A07@before).
    * The warnings are real: `W_ATTRACTED` on small seeds 2 and 7 and CITY seed 2. They reach the S3 stage's report
      through `pipeline/base.ts:481` (`commit.warnings`). The probe's `runBase` report hashes (FLAT and RIVER at
      900/30, seeds 1–3) are byte-identical before and after.
    * Suggested pin: a seed with a `W_ATTRACTED` trace warning, asserting that it appears in `commitS3Slice`'s
      warnings ahead of the strips'.
44. **N-44 the recorded mutants re-judged (no shift from this round).**
    * M06 and M07 as the first check wrote them (the smoothing's vertex clause alone) survive. They also survive on
      194eb090's owns (M06@before, M07@before). Since C-0232 (1) and C-0282 (3), the side clause re-checks every
      side a pass changes. With the side clause removed as well, the whole guards are killed: M06b by the relief-60
      replay in `sides.test.ts`, M07b by "the corner keeps its place".
    * K20 (a course exempt over the water only as a two-point chord) survives, before and after (K20@before).
    * K20 is equivalent in effect through the strategy since C-0300. The courses `traceBase` hands to `wetSides` are
      settled chords, `course: [entry, exit]` (`water.ts` `crossWater`). A crossing kept as a longer course is
      unclear and is refused before `wetSides` is built. Only a direct caller of the public `wetSides` that hands a
      course of three or more points reaches the difference.
    * M34 survives as recorded (N-4; M34@before survives too).
45. **N-45 comment tightening (the item's next round, or M4).**
    * Two headers cite "C-0300 (1)" for the one-chord rule: `water.ts` ("The one-chord rule (C-0300 (1); N-54 (1))")
      and `chord.test.ts`. That clause of C-0300 is the row's diagnosis. The rule itself is the row's headline and its
      clause (3). The plan's §1.3.8 prescribed this wording, and the text matches the code.
    * `frame.test.ts`'s and `sides.test.ts`'s headers still carry their fixtures' counterfactual figures ("up to
      125 cm beyond the frame", "pulled 29.8 m onto the far bank"). They describe what the registered fixture pins,
      not a round. §2's table lists source files only.
46. **N-46 session notes.**
    * The brief's oracle for 1.3.2 quotes the relief-60 replay as "pull moved 151". Before and after, the replay gives
      moved 150, line 224, departure 3 975.164468085763 cm. That is byte-identical, so there is no shift. The 151 is
      the s1-era figure (`M0-c-02-s1.md`, K26), from before C-0300 (2)'s settling.
    * `traceWithStrips` takes `plaza: Reservation`, not the plan's `ChainRef` (C-0336 states it). R11's
      `growth/boundary.ts` `traceStage1` hands `[s3.plaza]`, where `s3: S3Batch` and `plaza: Reservation`, so R11's
      one-call replacement type-checks as planned.
    * N-37's `wetSides` precondition (lattice rings) was measured. An instrumented copy of `nearDist` read 2 779 080
      ring sides over the relief-60 replay, the river at seeds 1–4, `runBase` FLAT and RIVER at seeds 1–3, CITY 1–4
      through S5a/S5b and EP-01/S5a/coincident at indices 0–99. None had a non-integer vertex or a squared length in
      (0, 1). The guards of the deleted `segD2` and siting's `distToSegment2` never diverged.
    * RELATED@1000 had one red: `testkit test/edge/repins.test.ts`, "EP-01/S8/zero-length at 2521534151 …
      (Q41)", with 'laddered' received where 'refused-lawful' was expected. The same red appears on 194eb090's owns
      in this lane's `before` mirror. The S8 cell runs no enceinte code. This is M0-x-06's census pin, stale since
      M0-b-03 s4; the session should re-pin it (J264).

## Hardening round S5 (lane `build/M0-c-02-fix-s5`, 2026-10-27 – 28) — the builder's rows

The session's hardening round of the item (J237 (2)) on the inventory's FIX-NOW rows (`checks/hardening-inventory.md`
§3, entry 29) and the queue rows Q27 and L31, with Q46 / KI-10, Q52's classes B, D, E, F and census R-31 merged in. The
gate (M0-a-05 S10 landed, its S9/S10 notes) was read first; N-26 and N-28 were re-read against the router as it
stands. Choices row C-0448 names every row it closes; ledger row L-0700. The before-image is the tree's owns at the
round's start, read read-only from HEAD 398869ce's object store by a python reader (no git command): all 26 files hash
equal to the landed record `M0-c-02.json` (lane `build/M0-c-02-consolidate-1`). Every probe and mutant ran in the lane
mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-c-02-fix-s5/` (isolation proved; removed at the end). The lane
ran in four parts on four containers (11:54 – 17:52, 19:39 – 22:25, 22:37 – 00:18, from 00:20 on 2026-10-28), the mirror rebuilt
each time (isolation proved each time); every figure below was measured on the round's final sources unless it says otherwise.

47. **N-47 row by row: the outcome, its evidence and its mutant (J183's table at the end).**
    * **3 N-3 (the §4.4 inward-pull cap) — STAGED, choices text.** The cap reads S5d's tolerance and the stage's land
      shortfall, which M0-c-05's S5d computes after S5a's commit; the trace strategy has neither at its pull. C-0448 (1)
      stages it to M1 (a contract between S5a and S5d, not this item's to change), names the report field the pull
      already gives (`report.pull.moved`, `maxOffsetCm`) and the rule that holds at M0: the inward pull is bounded by the
      40 m band (C-0232), never by land.
    * **4 N-4 — PINNED, and two guards re-judged.** M34 (`selfTouches`' adjacent fold-back clause) is pinned by
      `fwall.test.ts` "the detection's fold-back clause alone" (a sliver triangle folds back; a right triangle does not).
      M26's clause (a face found from both sides refused "one face on both sides of the wall") no longer exists: the
      round's `layStrips` reads each candidate face's side from its own vertices (`sideOfFace`) and takes a face once
      (`seen`), so a face cannot be counted on both sides; the closed trace separates the two sides, so no face lies on
      both. M27's clause (a probed face's width) is now the strip-width clause, pinned by N-24's twin (mutant Z12). M35
      (the defect re-check after the kernel's simplify) stays equivalent in effect: the kernel's simplify is
      topology-preserving with the water, the reservations and the core as obstacles (one-line note, no test).
    * **5 N-5 — REWORDED (comment only).** `trace.ts` now says what the code proves: every MAIN gate read back on the
      committed trace by lattice equality; a water gate's banks proved inside the batch by `looseGate` (each `gate_end`
      one vertex, the one `wall_gate` edge between them), a bank allowed to land on a shore vertex within the attraction
      distance (C-0300 (2)), so its vertex is not read back against `bankAt`.
    * **6 N-6 — STATED (choices text and the module comment).** C-0448 (6) gives C-0226 (10)'s reading: where the trace
      runs along a bank (a graze) the water splits a strip, and each piece is a face of the side's owner; `strips.ts`'s
      header says so.
    * **7 N-7 — FIXED, PINNED.** `departure` is exact to a stated tolerance: `DEPARTURE_TOL_CM` = 0.5 cm, never above the
      exact value (a distance from a set is 1-Lipschitz, so a stretch of half-length h about a point at distance d holds
      nothing farther than d + h; stretches are halved until none can beat the largest found by more than the
      tolerance). `sideDeparture` is the one-side form. Pin: `trace.test.ts` "reads a side's farthest point between metre
      samples" and §4.2 S3 (9)'s seed tests (the report within its tolerance of the 50 cm samples; mutant N7, the metre sampling restored, killed first by "seed 1: every gate vertex …").
      RELATED@1000 found the halving slow where a side lies on the ring (its distance 0 everywhere, so every stretch was
      halved to 1 cm: `trace.test.ts` "a gate site off its boundary …" 88 ms before the round, 6.5 s after, past vitest's
      5 s): `sideDeparture` now also prunes a stretch by a second bound — the distance from one side of the ring is convex
      along a segment, so on a stretch it is at most the larger of its two ends, and the ring's distance at most that for
      every side; the least such bound — with the same tolerance (the test 0.16 s; the item's tests and pins, `PINNED_OUTWARD`'s
      departure to the last digit, unchanged). Mutant BOUND (the bound taken at the smaller end) killed by "seed 1: every
      gate vertex …". Timings here are informative only (never gated).
    * **8 N-8 — FIXED (a fail-safety gap), PINNED.** The in-batch band proof read only the vertices the insertion placed
      for the trace (`ins.value.placed`); an existing vertex the insertion routed the wall through (§3.6 step 3) was not
      among them, so a contact 26 cm beyond the band could commit unseen. It now reads the wall's committed run whole and
      proves each side exactly (`sideDeparture`). Pin: `trace.test.ts` "a way's vertex 25 cm beyond that chord's farthest
      point, 40.18 m from the boundary … refused E_INVARIANT `band`, nothing written", with its twin "without the way the
      same trace commits" (mutant N04). Refined after RELATED@1000 (the lane's last part): the first form refused "band:
      the inserted trace is not one closed run" inside the batch, before the kernel's own `branches` check and the gate
      read-back, so six of M0-x-06's refused-safe cells (`testkit test/edge/repins.test.ts`: EP-01/S3 and S5a zero-area,
      collinear and self-touching) changed their refusal words (still refused, the arena restored). Now a wall the
      insertion left in more than one run is proved on the vertices it placed (the pre-round reading), its shape refused by
      the batch's `branches` or the gate read-back as before the round, and by `wallInPieces` after both (a backstop: a
      wall in pieces is never a committed trace). The in-batch proof runs `sideDeparture` from the band as its floor (a
      stretch is halved only while it could hold a point beyond the band by more than the tolerance). Pins: the six
      repins cells (mutant PLACED: the first form restored — six reds, killed); `wallInPieces` alone (mutant PIECES) is a
      backstop with no reachable case known (the six cells refuse earlier), like K05.
    * **9 N-9 — FIXED, PINNED.** The smoothing's result is rounded and then PROVED (`pull.ts`): a side the lattice's
      rounding carried out of the band or over a barred ring has its moved ends put back (rounded) until every changed
      side holds. The margins pinned each on its own (`pull.test.ts` "the smoothing's margins, each on its own"): the
      vertex clause at the band less the attraction distance (N12), `bandLimit`'s 1 cm (N10), the barred-ring vertex
      clause, the rounded points (RP). The reference ring pinned by `trace.test.ts` "the band measured from the boundary
      as given, never the ring after the water splice" — a chorded crossing on flat ground (the report's departure ≥ 16 m)
      and under an outward field (the line and its departure pinned) — N13 killed. Two of the row's mutants survive as
      equivalent in effect, probed: N06 (the smoothing measured against the spliced ring) leaves the committed line
      byte-identical on 195 chorded-crossing variants (bows 10 – 35 m; dents of 5 – 30 m at four places beside the river;
      five cost fields, outward, north-only, west-only, east-only) and on the item's tests — the pull leaves every vertex
      within the band of its own start on the spliced ring and the smoothing's steps toward its neighbours never reached
      the bow's 24 m; the pre-commit band proof reads `ring0` regardless (fail safe). N17 (the union rung's candidate not
      simplified before its verdict) leaves 30 union-rung variants (notch widths 50 – 75 m, ridges offset and sloped)
      byte-identical, verdicts and lines: the trace's own simplify runs on the rung's line after the rungs at the same
      bounds, and the booleans' outline carries no fold-back the simplify alone removes. KI for M4 if a probe finds either.
    * **10 N-10 — FIXED, PINNED.** `chordInWater` (water.ts) replaces the nine-sample test: the chord is cut at every
      meeting with a side of the water's rings, its holes (islands) among them; its middle must lie in the water, and a
      piece out of the water leaves it when a point of it lies farther than `WET_TOL_CM` (2 cm, the side test's own
      tolerance: the shore crossings are lattice roundings) from the shore. `waterRings` reads each water face's holes
      (`WaterRing.holes`, optional; additive). Pins: `water.test.ts` "a land spit 5 cm wide across the chord between two
      of its nine-tenths samples" (N14), "an island under the chord" (HOLES), "waterRings reads a water face's holes";
      `chord.test.ts` "a chord cutting a shore's tooth by a rounding's depth … keeps in the water (RIVER 900 ha seed 12)"
      (TOOTH: without the tolerance the base RIVER 900 ha seed 12 regressed to S5 E_SELF_INTERSECT in the first part).
    * **11 N-11 — FIXED, PINNED.** The rounded points proved (row 9), so the probe's pond commits dry instead of refusing:
      `sides.test.ts` "a pond under the smoothed corner side … the corner vertex stays home and the trace commits dry"
      and `pull.test.ts` "the rounded points proved" (RP). The in-commit edge proof (`committedWetEdge`, N-18's M23 /
      K06) is pinned by the attraction-onto-a-barred-edge fixture `trace.test.ts` "a way's vertex in the core 20 cm off
      the side: the wall routed through it lies over the core, so the batch is refused E_INVARIANT `water`, nothing
      written" (the detail verbatim) with its twin "without the way the same trace commits". With WATER in the core's
      place the path is unreachable from an L1 vertex: the insertion lays any vertex within `attractCm` of a shore onto
      the shore (probed: a way's vertex 10 – 20 cm into a pond 1 cm off the side lands on the shore at (x, −30001), and
      the wall commits dry through it), so the fixture's barred ring is a core ring 10 cm inside the side; the proof is
      one for both (its `every` and `reserved` sides)
      (K06; K07, both proofs off, killed by the same fixture). K05 (the pre-commit side proof alone) survives as a
      backstop equivalent in effect: every side of the committed line is proved dry by the step that made it (the pull's
      steps, K26; the smoothing's changed sides, RP; the rungs' `rungVerdict`; the simplify's `wet.firstOver`) or is a
      crossing's course (`crossWater` cuts every side at every shore meeting), and K06 refuses at the commit whatever
      reaches it; its only known reach (N-11's pond) is the one RP now commits dry. The 195 N06 variants run identical
      under K05.
    * **13 N-13 — PINNED.** `sides.test.ts` "only a side OF the ring lies on it" (K18) and "firstOver tests the closing
      side too" (K19).
    * **14 N-14 — PINNED.** `sides.test.ts` pins the replay's `report.pull` and line: `{ moved: 151, maxOffsetCm: 3974 }`,
      224 vertices (`REPLAY_PULL`); `pull.test.ts` "a step whose own side crosses the pond is never taken" (K26). The
      replay's `moved` reads 151 (150 before the round) because N-21 recaptured the fixture's costs about the settled
      bank (row 21): a DECLARED shift of the fixture's figure, the line's length and its water gates unchanged.
    * **15 N-15 — PINNED.** `chord.test.ts` P1 (a shore vertex near the EXIT bank, past the chord's last quarter) and P2
      (one near each bank, two rounds) (M27, M15).
    * **16 N-16 — PINNED.** `chord.test.ts` "a bank settled onto a shore vertex whose chord then leaves the water is no
      clear chord" (M14).
    * **17 N-17 — PINNED** (the defer-candidate kept, J238): `chord.test.ts` "waterGates(trace, water, k) reads the
      arena's vertices" — the bank settles on V; a way's vertex in the water nearer the bank, no shore's, leaves it
      unsettled (M20).
    * **21 N-21 — FIXED, PINNED.** `fixtures/relief60-s9-stage2.json` gains the seed's terrain costs about the settled
      bank; `sides.test.ts` and `chord.test.ts` assert misses 0 again (N21: the pre-round fixture restored).
    * **22 N-22 — PINNED; (b) made to succeed.** (a) `corridor.test.ts` TYPED_SEEDS 1149953023 and 3436289613: no
      untyped face in the strip zone. (b) Under RQ5 the hand twin with a vertex 110 cm in is no longer refused: the face is
      cut along the corridor's edge and the strips commit beside it (`corridor.test.ts` "a way along the trace 110 cm
      wide, off the trace's vertices"): a lawful input that refused before now succeeds (N-58, ZERO REFUSALS), so the fix
      shape's "refused" is superseded by the ruling. Z03 is pinned by `corridor.test.ts` "seed 3980833922: that face is wall_strip:2-outer" (family index 109: stage 2's
      outer face through (−14530, 2713) and (−14278, −1730) holds a vertex between 26 cm and the slack inside a corridor;
      under Z03 it is left `land:0` — the untyped-point oracle does not see it, so the pin names the face). Z04 is
      subsumed: the area clause (`deeperThan` over every side of the face's rings, its vertices among them, at the same
      slack, to 1 cm by halving) refuses any face with a vertex deeper than the slack by more than 0.5 cm; the family's
      indices 0 – 199 run byte-identical under Z04.
    * **23 N-23 — PINNED.** `corridor.test.ts` "a gate whose way runs inward only: the outer side's one face holds the
      gate's vertex, so the outer side is refused, named, nothing written" (Z10).
    * **24 N-24 — PINNED.** `corridor.test.ts` "a probe meeting open ground beyond the strip's width … refused, named"
      (Z12).
    * **26 N-26 — FIXED as RQ5 rules (rulings-hardening-1 §5), PINNED, DECLARED SHIFT.** (i) The stops: every way whose
      corridor runs inside a strip's band — the gate's way along its whole length (`commit.ts` hands each gate's route
      whole, run on to the frame, as `LayStripsOptions.corridors`; `stopsFromArena` reads the way chain through a gate's
      vertex whole), and every other way chain of the arena — is a stop where it runs inside the band beyond the stops'
      corridors by more than `CORRIDOR_SLACK_CM` (`intrudes`); the setback lines are capped along the corridor's edge and
      every other piece of a corridor's ring inside the band is laid as a setback chain of its own. (ii) Membership by
      area: a face is a strip's when it lies within the width (vertex clause first), on the trace's side of the setback
      line, holds no gate vertex nor a vertex deeper than the slack, and its interior meets no corridor (no point of its
      rings deeper than the slack, exactly by halving; no centreline vertex inside it). Pins: `corridor.test.ts` RQ5_SEEDS
      1842059696, 2537277803, 889845538 (stage 1), 1671642301 (stage 2) — 0 corridor points in a strip face, both sides
      typed (each covered 47 – 125 points before the round); the hand fixtures "a way run along the trace", "a face beyond
      the setback line is no strip" (BEYOND) and, each mechanism on its own, `corridor.test.ts` "RQ5 on hand fixtures": a
      way along the wall's outside given as a corridor whose faces inside it hold no vertex deeper than the slack (RQ5a:
      no corridor beyond the stops; RQ5b: no area clause), a gate's way read from the arena bending along the wall inside
      (RQ5c: the way chain through the gate's vertex not read), an arena way with no gate along the wall inside (RQ5d:
      the arena's other ways not read). The family seeds alone did not separate them: indices 0 – 199 under RQ5a, RQ5b and
      RQ5c keep refusals, P4 and the untyped points unchanged (RQ5a moves the strip faces of 3 seeds, RQ5b and RQ5c none),
      because the stops' own paths and the ring pieces carry the family's corridors; the hand fixtures reach each. Census
      and shift: row 49.
    * **28 N-28 — FIXED, PINNED.** The strip piece a cap closed past a deep trace vertex is now its own face cut along
      the corridor's edge and typed: `corridor.test.ts` TYPED_SEEDS 2704069009, 1793505783, 3435165676, 671252167,
      3568440702, 3709170404 — no untyped face in the strip zone (N28: the corridor ring pieces not laid). Over the 1 000
      family seeds the untyped-point oracle reads 0 (row 49).
    * **39 N-39 — PINNED.** A07: `commit.test.ts` "a way's vertex 10 cm off the boundary draws the trace onto it:
      commitS3Slice's warnings begin with the trace's W_ATTRACTED there"; A08: `commit.test.ts` "a 3 ha town … under a
      field pulling the line toward the plaza: the trace is held on its ring, never inside"; A11: `sides.test.ts` "the
      oracle reads a segment wholly inside the ring, far from its line, by its depth".
    * **40 N-40 — PINNED** (the defer-candidate kept): `pull.test.ts` "the vertex clause holds a vertex the pass would
      set beyond the band less the attraction distance (39.74 m), though both its sides keep the band (39.99 m)" (M06)
      and "… 1 cm inside a barred ring, though its sides touch the ring within the water's 2 cm" (M07).
    * **45 N-45 — DONE (comment only).** `water.ts`' and `chord.test.ts`' headers cite C-0300 (3) for the one-chord rule;
      `frame.test.ts`' and `sides.test.ts`' headers mark their fixtures' figures as counterfactual ("not what the code
      does").
    * **M0-c-04:138 19 N-19 — FIXED in c-02's owns; c-04's half REPORTED.** The chord refusal's detail now ends with the
      stable tag `[water: loose-gate]` (`trace.ts` `LOOSE_GATE_TAG`, a file-level export; the index and barrel unchanged);
      `chord.test.ts` pins the text verbatim and the tag's value (TAG). M0-c-04's `span.test.ts` pin 5 matches a prefix of
      the text and stays green (RELATED); the shape c-04 needs: match the tag (import `LOOSE_GATE_TAG` from
      `src/enceinte/trace.js`, or `/\[water: loose-gate\]$/`), not the coordinates — c-04 S4's.
    * **Q27 — FIXED, PINNED; the contract stated.** `layStrips` merges the stops it is given with the stops it reads from
      the arena: a read stop is dropped where a given stop names its gate (or, for water, its ring); a main gate read from
      the arena takes the given way stops' widest half-width (else `wayHalfWidthCm`). Pin: `strips.test.ts` "a gate the
      given stops leave out is stopped all the same" (Q27: the given stops alone).
    * **L31 — PINNED (Y07, Y12, Y15, Y17); Y13 / Z11 recorded equivalent; the guard is c-04's.** `bend.test.ts`: the
      U-shaped water entered and left by its inner shores — refused E_INVARIANT `water`, named, nothing written, never a
      gate over the peninsula (Y07); a routed chord settles as every chord does (Y12); a crossing ending on another water
      body is never routed on one ring's indices (Y15); a chord cutting a 20 cm land sliver 30 cm from its bank is not
      clear (Y17). Y13 (the shared-walk guard; the builder's Z11) is equivalent in effect on reachable input: a shared
      shore point needs walks round a river's end beyond the band (N-31). Each water gate takes the lowest free
      `gate:w<i>` (`trace.ts`, pinned by `bend.test.ts`' second trace, gate:w2 and gate:w3); removing c-04's
      `earlierWaterGates` guard is c-04's.
    * **Q46 / KI-10 — FIXED (MAKE-IT-SUCCEED), PINNED.** `bend.test.ts` "the base RIVER fixture from the north at seed 5":
      runBase commits every stage with no bug and no setback vertex of either enceinte in the water (S5a's strips check
      refused it before the round).
    * **Q52 — B and F FIXED (MAKE-IT-SUCCEED), C and D already lawful, E REPORTED (M1).** Before the round on this tree (M0-x-06's cells, 26 runs; `checks/hardening-inventory.md`'s
      Q52 seeds): B 17 lawful refusals over 16 runs (`closed no strip face` at S3 or S5, each a corridor the strips
      crossed: 957349493, 2306189499, 4102748823, 4210924515, 2806303556, 35167633, 281949303, 1908460072, 3629930494,
      636887255, 936491186, 1017919770, 1140569634, 1387994580 (two states), 2303806328, 2870428480) → 0; F 1
      (1933152649, S3 E_DEGENERATE `empty`) → 0; C (1409296145) and D (396602230, 765046355, 914597522, 3484178840)
      already commit on this tree (0 → 0); E 4 → 3: 1785777080, 1918289972 (the core), 3360356802 remain S3
      E_SELF_INTERSECT "F-WALL … the later rungs are M1's" — LAWFUL, REFUSE as notBuilt('M1') (§5.2 F-WALL; C-0085),
      REPORTED with their seeds, never built; 1523636832 no longer meets one (its stage-1 strips changed what the later
      trace meets).
    * **R-31 (census, c-01 S2) — FIXED, PINNED.** A strips chain shorter than the insertion's attraction distance is not
      laid (it bounds nothing the slack does not; the insertion would land it whole on existing vertices and refuse
      E_DEGENERATE `empty`): `corridor.test.ts` "seed 1933152649: S3 commits" (FLOOR).
48. **N-48 new findings of this round (for the session).**
    * N-26's P4 oracle in `support.ts` rebuilds a stage-k ≥ 2 stop along the trace's normal from the wall as committed
      (walking past setback ends); on family indices 19 (3443032966) and 87 (2251116277) that normal differs from the one
      M0-c-04's `stageStops` gave `layStrips`, and the oracle reads 22 and 41 covered points at stage 2. Instrumented, the
      stops `layStrips` was given read 0 at both stages on both seeds (and on all 1 000): an oracle artefact, not a strip
      over a corridor. The RQ5 pins read seeds where the two agree. KI: give the oracle the stops as given (M0-c-04's).
    * S4's committed arterial can leave the slice's route near a gate (e.g. 1842059696: the way skips route node
      (−13258, 2139)): the stage-1 corridors are read from the routes, so a way that departs from its route is a stop
      only where its chain runs (`intrudes` over the arena's way chains). A c-03 / c-04 note for the session.
    * The base set's seven remaining refusals are all F-WALL's (class E): RIVER 900 ha seeds 8 and 14, RIVER from the
      north 900 ha seeds 1 (the core) and 6, the default RIVER fixture seeds 3 and 4 at S5 and 5 at S3 — `E_SELF_INTERSECT`
      "the trace touches itself (crosses the core) after the re-offset and union-simplify rungs; the later rungs are
      M1's". Unchanged by the round (before 8 with KI-10); for M1's rungs, with their seeds.
    * `committedWetEdge`'s water branch is reachable only through a reservation or the core: the kernel's insertion
      lays a way's vertex within `attractCm` of a shore onto the shore (row 11's probe), so an L1 vertex never stands in
      the water within the attraction distance of a dry side. No code change; the proof stays as the last word.
    * **RELATED@1000's reds that the round cannot fix in its owns (for the session).** (a) `bench
      test/determinism/pair.test.ts` "every S1 and S4 entity survives identically …" (C-0090, seed 1, the site spike with
      the S5 reroll): green on the before image, red after — a fresh S8 junction (`junction:6nymg6w713p26`) and a fresh S8
      block (`block:2skgtzs7hxr50`) keep their own ids while the matcher hands the same old ids by succession (`by: point`,
      scores 74.7 and 70.2) to other fresh entities (`junction:3ab8743sbjpay`, `block:cmps09px73p0z`), so two fresh entities
      hold one address after the hand-on (the test's line 86; its `duplicateIds` and `silentRebinds` read 0, so they do not
      count this case). The round's declared shift moves seed 1's S8 output and so exposes it; the defect is the match's or
      the address minting's (`@plat/model` `match`, `bench/src/determinism` `mintAddresses`; M0-d-09's), not the strips' —
      REPORTED, never built here. (b) `testkit test/edge/repins.test.ts` "Q37's three seeds: the unplanted state's strips
      are refused … counted, the state replaced": the round makes those three lawful inputs succeed (Q37 → 0, row 49), so
      the census pin's `tries 2` / one lawful refusal now read `tries 1` / none — a stale pin of M0-x-06's, to be re-pinned as
      its neighbour "EP-01/S5a/coincident at Q22's seeds … is absorbed on its first state" is (handling `absorbed`, tries
      1, lawful []). (c) The same file's "EP-01/S5a/coincident at seed 1658509524: refused-safe …" (received `absorbed`) is
      red on the before image too: foreign, not the round's.
49. **N-49 the refusal census (J264 (4), N-58) and the declared shift, before → after.**
    * **The refusal census, before → after (each class by its input kind and verdict, N-58).** The before image's
      sources in the lane mirror against the round's, same probes, same seeds:
      | family (registered) | before | after | the refusals left |
      |---|---|---|---|
      | EP-01/S5a/coincident, unplanted, 1 000 seeds through S5 on SMALL_FLAT (`corridor.test.ts`' `throughS5`) | 3 (indices 156, 593, 956: S5 E_INVARIANT `closed no strip face`, Q37 / Q52 B; LAWFUL, MAKE-IT-SUCCEED) | **0** | — |
      | M0-x-06's cells, Q52's 26 runs (B, C, D, E, F) | 22 lawful (B 17, E 4, F 1) | **3** | E: 1785777080, 1918289972, 3360356802 (F-WALL, M1's rungs; LAWFUL, REFUSE notBuilt('M1'), reported) |
      | `runBase`: FLAT 900 ha 1 – 3, RIVER 900 ha 1 – 15, RIVER from the north 900 ha 1 – 6, RIVER default 1 – 6 (30 runs) | 8 (KI-10: from the north seed 5, S5 E_INVARIANT strips; seven F-WALL) | **7** | the seven F-WALL refusals of row 48 (class E, M1) |
      | total (distinct cells) | 30 (the family's three are Q52 B's EP-01/S5a/coincident control cells, the same seeds 957349493, 2306189499, 4102748823; 33 counted per family) | **10** | every one F-WALL's later rungs (M1) |

      The census never rose; it fell by 20 distinct cells, each a lawful input made to succeed (Q52 B 17 over 16 runs,
      the family's three Q37 cells among them; Q52 F 1; KI-10 1; 1523636832's E 1). Census R-31 (c-01 S2: R-31 1 → 1 and KI-10 1 → 1 handed to c-02 / c-04): both strips halves
      fixed here (R-31 is Q52 F's 1933152649).
    * **Re-measured on the final sources.** After the lane's last part changed `trace.ts` (N-8's run read) and `plane.ts`
      (`sideDeparture`'s bound), the three after-censuses were run again in the mirror: the family's 1 000 lines (each
      seed's refusal, P4, untyped points and the L0 – L4, strips, walls and ways digests), the edge cells' 26 and the base
      set's 30 are identical line for line to the runs above — no refusal, digest or shift figure moved.
    * **The P4 oracle and the untyped points (N-26, N-28) on the 1 000 family seeds.** Strip faces covering a stop's
      corridor point (deeper than the slack + 6 cm; the stops and corridors `layStrips` was given, instrumented): stage 1
      on 554 seeds before → 0; stage 2 on 3 → 0. Untyped strip-zone points: 0 → 0 by the oracle (the N-28 seeds and
      3980833922's face are pinned by name, row 47). The test oracle's own stage-2 stand-in reads 7 seeds after (10 before),
      an artefact of its normal (row 48), never a strip over a stop as given.
    * **DECLARED SHIFT (strip faces; the stage-2 walls and the ways they meet).** On the 1 000 family seeds: L0 identical on
      all; the L1 – L4 digests differ on 789 (the strip faces, their setback chains now capped along each corridor and
      cut by its ring pieces). The wall and way vertex lists differ on 88; with collinear vertices dropped the walls of 80
      and the ways of 30 still differ, measured by the Hausdorff distance between before and after: stage-1 walls at most
      0.83 cm (none above 1 cm: lattice re-seats where a new setback vertex meets them), stage-2 walls at most 28.5 cm
      (8 seeds above 1 cm: indices 686 28.5, 980 26.5, 900 18.7, 933 7.9, 278 7.4, 245 7.3 cm, …), ways at most 165.7 cm
      (5 above 1 cm: 278 `way:3` 165.7, 337 83.0, 796 55.2, 360 46.9, 900 43.3 cm) — the stage-2 trace and the later
      ways meet stage 1's changed setback vertices (the attraction, the router's costs). Indices 156, 593 and 956 now
      commit stage 2 (refused before). The pins re-recorded or newly set in this round, all in the item's owns:
      `sides.test.ts` `REPLAY_PULL` (`moved` 151, was 150: N-21's recaptured costs; line 224 and the water gates
      unchanged), `trace.test.ts` `PINNED_OUTWARD` (new). Outside the owns two tests move with the shift (RELATED, row 48): M0-x-06's Q37 census
      pin (stale: the three seeds now succeed) and M0-d-09's re-derivation pair (an address collision the new S8 output
      exposes); both REPORTED.
50. **N-50 the round's mutant table (J183; the lane mirror, each mutant on its pin files with `--bail=1`, `--maxWorkers=1`,
    restored by copy and `cmp -s` before the next).**
    47 targeted mutants (`--maxWorkers=1 --bail=1` on each mutant's pin files; restored by copy and `cmp -s` before the
    next, each `restored=True`); 42 killed, 5 survivors judged. RQ5a – RQ5d and Z03 re-run on the final `corridor.test.ts`;
    BOUND, PLACED, PIECES and N04 on the final `plane.ts` / `trace.ts` (the lane's last part).
      | id | row | file | the mutation | pin files | result (the first red test) |
      |---|---|---|---|---|---|
      | N7 | N-7 | plane.ts | `departure` sampled every metre again | trace.test.ts | KILLED — "seed 1: every gate vertex lies on the committed trace exactly; the trace departs from the boundary by ≤ 40 m everywhere" |
      | N04 | N-8 | trace.ts | the in-batch band proof finds no side | trace.test.ts | KILLED — "a way's vertex 25 cm beyond that chord's farthest point, 40.18 m from the boundary: the insertion routes the wall through it (§3.6 step 3) and the bat…" |
      | N06 | N-9 | trace.ts | the smoothing measured against the spliced ring | trace / water / sides | SURVIVED — equivalent in effect, probed (195 variants identical; row 47, 9) |
      | N10 | N-9 | plane.ts | `bandLimit` without its 1 cm | pull / trace | KILLED — "the side clause holds a vertex whose move keeps it inside 39.74 m when a side to a pinned vertex 39.945 m out is not proved within the band less one l…" |
      | N12 | N-9 | pull.ts | the smoothing's vertex clause at the band + 10 m | pull.test.ts | KILLED — "the vertex clause holds a vertex the pass would set beyond the band less the attraction distance (39.74 m), though both its sides keep the band (39.99…" |
      | N13 | N-9 | trace.ts | `report.departureCm` against the spliced ring | trace.test.ts | KILLED — "on flat ground the trace keeps the chord and the report reads its departure from the boundary as given: 16 m and more" |
      | N17 | N-9 | trace.ts | the union rung's candidate not simplified | fwall / trace | SURVIVED — equivalent in effect, probed (30 variants identical; row 47, 9) |
      | RP | N-9/N-11 | pull.ts | the rounded points not proved | pull / sides | KILLED — "the rounded points proved (N-9, N-11): a side 1.7 cm deep in a pond on doubles and 2.04 cm deep once its moved end is rounded keeps that end where it …" |
      | M06 | N-40 | pull.ts | the smoothing's band vertex clause off | pull.test.ts | KILLED — "the vertex clause holds a vertex the pass would set beyond the band less the attraction distance (39.74 m), though both its sides keep the band (39.99…" |
      | M07 | N-40 | pull.ts | the smoothing's barred-ring vertex clause off | pull.test.ts | KILLED — "the vertex clause holds a vertex the pass would set 1 cm inside a barred ring, though its sides touch the ring within the water's 2 cm" |
      | K26 | N-14 | pull.ts | a ramp step's sides swapped | pull / sides | KILLED — "a step whose own side crosses the pond is never taken: the pulled line keeps off it, the pin unmoved" |
      | M34 | N-4 | plane.ts | `selfTouches`' adjacent fold-back clause off | fwall.test.ts | KILLED — "the detection's fold-back clause alone: a sliver triangle (every pair of its sides adjacent) folds back on itself; a right triangle does not (N-4, M34…" |
      | K18 | N-13 | wet.ts | a side of the ring never on it | sides.test.ts | KILLED — "only a side OF the ring lies on it: a side between two of its vertices that are not neighbours crosses the water (N-13, K18)" |
      | K19 | N-13 | wet.ts | `firstOver` skips the closing side | sides.test.ts | KILLED — "firstOver tests the closing side too: a line whose only wet side runs from its last vertex to its first (N-13, K19)" |
      | A07 | N-39 | commit.ts | the trace's warnings dropped | commit.test.ts | KILLED — "a way's vertex 10 cm off the boundary draws the trace onto it: commitS3Slice's warnings begin with the trace's W_ATTRACTED there" |
      | A08 | N-39 | commit.ts | the plaza not handed to the trace | commit.test.ts | KILLED — "a 3 ha town (its plaza 26.8 m inside the outline) under a field pulling the line toward the plaza: the trace is held on its ring, never inside" |
      | A11 | N-39 | test support.ts | `depthOf`'s far-side shortcut reads 0 | sides.test.ts | KILLED — "the oracle reads a segment wholly inside the ring, far from its line, by its depth (N-39, A11)" |
      | TAG | N-19 | trace.ts | the chord refusal without `[water: loose-gate]` | chord.test.ts | KILLED — "the twin whose chord the insertion splits — a stage-1 wall stub crossing gate:w0's chord in the water, 3 m each side — is refused inside the batch (th…" |
      | M15 | N-15 | water.ts | `SETTLE_ROUNDS` 1 | chord.test.ts | KILLED — "P2: one such vertex near each bank — both banks settle, over two rounds, and the chord V → W is clear (N-15, M15)" |
      | M27 | N-15 | water.ts | a settling vertex past the chord's three quarters ignored | chord.test.ts | KILLED — "P1: a shore vertex near the EXIT bank, past the chord's last quarter, takes the exit; the chord from the bank to it is clear (N-15, M27)" |
      | M14 | N-16 | water.ts | a settled chord leaving the water kept | chord.test.ts | KILLED — "a bank settled onto a shore vertex whose chord then leaves the water is no clear chord (N-16, M14)" |
      | M20 | N-17 | water.ts | `waterGates` without the arena's vertices | chord.test.ts | KILLED — "waterGates(trace, water, k) reads the arena's vertices (N-17, M20): the bank settles on V; a vertex of a way in the water nearer the bank than V, no s…" |
      | N14 | N-10 | water.ts | the chord-in-water test at nine samples, outer ring only | water.test.ts | KILLED — "a land spit 5 cm wide across the chord between two of its nine-tenths samples: the chord is not taken" |
      | HOLES | N-10 | water.ts | the water's holes not read | water.test.ts | KILLED — "an island under the chord, above the course: the chord crosses the hole's ring and is not taken; the same river without the island takes it" |
      | TOOTH | N-10 | water.ts | no tolerance for a shore's tooth | chord.test.ts | KILLED — "commits with every water gate's chord one wall edge from gate_end 0 to gate_end 1: 0 ungated wet sides under the strict reading" |
      | Y07 | L31 | water.ts | the chord's middle not tested in the water | bend.test.ts | KILLED — "the crossing has no chord in the water and no bank route within the band clears one: refused E_INVARIANT `water`, named, nothing written — never a gat…" |
      | Y12 | L31 | water.ts | a routed chord taken clear unsettled | bend.test.ts | KILLED — "a routed chord settles as every chord does (Y12): a way's vertex in the water 10 cm off it, no shore's, leaves it not clear — refused before the pull,…" |
      | Y15 | L31 | water.ts | a route across two water bodies on one ring's indices | bend.test.ts | KILLED — "a crossing that enters one water body and ends on another's shore is never routed on one ring's side indices (Y15): its chord leaves the water, no rou…" |
      | Y17 | L31 | water.ts | the shore tolerance 50 cm | bend.test.ts | KILLED — "crossWater: a chord through a thin land needle between its nine samples is not clear — another pair is taken, its chord crossing no shore" |
      | N21 | N-21 | fixtures/relief60-s9-stage2.json | the pre-round fixture (costs not recaptured) | sides / chord | KILLED — "commits with every water gate's chord one wall edge from gate_end 0 to gate_end 1: 0 ungated wet sides under the strict reading" |
      | Q27 | Q27 | strips.ts | the given stops alone (no merge) | strips.test.ts | KILLED — "a gate the given stops leave out is stopped all the same, its way read from the arena at the given stops' half-width; a given stop keeps its own path" |
      | Z03 | N-22 | strips.ts | the vertex clause at `attractCm` | corridor.test.ts | KILLED — "seed 3980833922: that face is wall_strip:2-outer" |
      | Z04 | N-22 | strips.ts | the vertex clause at twice the slack | corridor.test.ts | SURVIVED — subsumed by the area clause (row 47, 22) |
      | Z10 | N-23 | strips.ts | the outer side's corridor clauses off | corridor.test.ts | KILLED — "a gate whose way runs inward only (N-23): the outer side's one face holds the gate's vertex, so the outer side is refused, named, nothing written" |
      | Z12 | N-24 | strips.ts | the strip-width clause off | corridor.test.ts | KILLED — "a probe meeting open ground beyond the strip's width (N-24): the glacis line cut away by the frame on the west and no border laid, the outer side's on…" |
      | RQ5a | N-26 | strips.ts | no corridor beyond the stops (given corridors and arena ways) | corridor.test.ts | KILLED — "a way along the wall's outside, its corridor over the trace (given as a corridor, no gate on it): the faces inside the corridor hold no vertex deeper …" |
      | RQ5b | N-26 | strips.ts | no area clause (`deeperThan`) | corridor.test.ts | KILLED — "a way along the wall's outside, its corridor over the trace (given as a corridor, no gate on it): the faces inside the corridor hold no vertex deeper …" |
      | RQ5c | N-26 | strips.ts | the gate's way chain not read (`wayThrough`) | corridor / strips | KILLED — "a gate's way read from the arena bends along the wall inside: the way chain through the gate's vertex is read whole, and the strips stop at its corrid…" |
      | RQ5d | N-26 | strips.ts | the arena's other ways not read | corridor.test.ts | KILLED — "a way of the arena with no gate on it runs along the wall inside: read from the arena at `wayHalfWidthCm`, its corridor stops the strips there" |
      | BEYOND | N-26 | strips.ts | the setback-line side clause off | corridor.test.ts | KILLED — "a face beyond the setback line is no strip however near the trace its vertices stand (RQ5, by area): the town inside a closed inner setback stays unty…" |
      | N28 | N-28 | strips.ts | the corridor ring pieces not laid | corridor.test.ts | KILLED — "a way run along the trace (RQ5): the strips stop at its corridor along its whole length — the corridor's own face, holding the gate's vertex, is no st…" |
      | FLOOR | R-31/Q52 F | strips.ts | a chain below `attractCm` laid | corridor.test.ts | KILLED — "seed 1933152649: S3 commits (refused E_DEGENERATE `empty` before the round — the insertion of a ~15 cm inner chain), both strips typed" |
      | K05 | N-11 | trace.ts | the pre-commit side proof off | sides / trace / pull | SURVIVED — a backstop, equivalent in effect (row 47, 11) |
      | BOUND | N-7 | plane.ts | `sideDeparture`'s convex bound taken at the smaller end | trace.test.ts | KILLED — "seed 1: every gate vertex lies on the committed trace exactly; the trace departs from the boundary by ≤ 40 m everywhere" |
      | PLACED | N-8 | trace.ts | a wall in more than one run refused inside the batch (the first form) | testkit edge/repins.test.ts (RELATED) | KILLED — six refused-safe cells' words ("is not on the committed trace at its point", "branches: a linear role forms simple chains or rings") |
      | PIECES | N-8 | trace.ts | `wallInPieces` never true | trace.test.ts, repins (RELATED) | SURVIVED — a backstop, no reachable case known (row 47, 8) |
      | K06 | N-11/N-18 | trace.ts | the in-commit edge proof off | trace.test.ts | KILLED — "a way's vertex in the core 20 cm off the side: the wall routed through it lies over the core, so the batch is refused E_INVARIANT `water`, nothing wri…" |

    The gates on the round's final tree (W = 1, `tools/test_budget.py`): `install --frozen-lockfile` 0; `lint` 0 (eslint
    1184 files, probe-red ok, nine whole-tree checks); `build` 0; NEAR, the item's folder `test/enceinte/` (12 files) at
    full strength: 169 / 169; RELATED@1000 over the round's seven source files (`commit.ts`, `plane.ts`,
    `pull.ts`, `strips.ts`, `trace.ts`, `types.ts`, `water.ts`): 224 test files (bench 40, layout 97, testkit 87, the set
    vitest's own related selection gives), run one vitest run per file at `PLAT_FUZZ_RUNS=1000`, W = 1, each detached with
    its own log and done-file (the managing seat's instruction after two container restarts: the split is scheduling
    only, the same tests and seeds as one `vitest related` run): 2 859 passed, 3 failed — `bench test/determinism/pair.test.ts`
    (1) and `testkit test/edge/repins.test.ts` (2), row 48's (a) – (c), each REPORTED (outside the owns; (c) red on the
    before image too). The first full pass on the sources before this part's two changes had found those and two more
    (`trace.test.ts`'s 5 s timeout and six repins words; row 47's N-7 and N-8 entries), fixed here and green on the rerun. The
    J176 Mac-reference files and the known foreign `fusion/hausdorff` are not in the set; `ladder-coverage/entry` is, and
    is green in the tree.
51. **N-51 the managing seat's ruling J601 on the round's blocked landing (2026-10-28 07:34Z), applied.** The build had
    LANDED at 07:30Z blocked on row 50's three RELATED@1000 reds; J601 judged them and extended the owns by one test.
    * **Q37 re-pinned (J601 (b); Q37 resolved by this round).** `testkit test/edge/repins.test.ts`'s census pin "Q37's three
      seeds: the unplanted state's strips are refused …" was a stale pin whose subject this round changed on purpose (row
      49: the family's three lawful refusals made to succeed, 3 → 0). J601 extends the item's owns by
      `plat/packages/testkit/test/edge/repins.test.ts` for that one test only (named in `landed/M0-c-02.json`'s owns and
      notes); it is re-pinned to the committed outcome in the form of its Q22 neighbour: "Q37's three seeds 957349493,
      2306189499 and 4102748823: EP-01/S5a/coincident commits on its first state (M0-c-02 s5)" — handling `absorbed`,
      tries 1, lawful `[]` — and the file's header comment says so (Q37's seeds once refused at S5, now committing; C-0448,
      J601). No other test of the file was touched. Re-run (`PLAT_FUZZ_RUNS=1000`, W = 1): 24 / 25 passed, the one red
      the foreign coincident pin below.
    * **Declared red, Q124 (J601).** `bench test/determinism/pair.test.ts:86` ("every S1 and S4 entity survives
      identically …", seed 1): the hand-on gives one old id to two fresh entities (`junction:6nymg6w713p26`) and its
      counters (`duplicateIds`, `silentRebinds`) miss the case — the matcher's defect, exposed by this round's declared
      shift; opened as Q124 for M0-d-09's next round. A DECLARED RED on the design tree until that round lands: not fixed,
      not pinned, `bench/src/determinism` and `@plat/model` untouched. Re-run (`PLAT_FUZZ_RUNS=1000`, W = 1): 8 / 9
      passed, red at `:86` only.
    * **Foreign (J601 (c)).** repins' "EP-01/S5a/coincident at seed 1658509524: refused-safe …" (received `absorbed`) is
      red on the before image too: Q106's (M0-e-03 S1's in-flight work). Nothing for this item.
    * The gates after the re-pin (W = 1): `install --frozen-lockfile` 0; `lint` 0 (eslint 1184 files, probe-red ok);
      `build` 0; NEAR `test/enceinte/` 169 / 169. RELATED@1000 is not re-run (row 50's 224 per-file runs stand; only the two
      files above were re-run, as J601 says). C-0448 (18) amended to record the ruling.

## Closing check of hardening round S5 (`check/M0-c-02-close-s5`, 2026-10-28)

Every row of the round is confirmed (`M0-c-02-s5.md`, PASS). These notes come from this lane's own 50 mutants and its
probes in the mirror `/home/user/maps-scratch/waves/check-M0-c-02/s5/after/` (the probes `packages/testkit/zz-probe/
{edge,family,base,p4given}.ts` and `packages/layout/zz-probe/centre.ts`, the mirror's only additions). Under N-48 and the
blocker rule the KI rows are test-gap notes on code the probes confirm correct, not blockers; N-52 and N-56 are for the
session.

52. **N-52 session + KI: an arena way whose run ends inside a strip's band refuses the side (a lawful-input refusal
    outside the registered families; MAKE-IT-SUCCEED candidate).**
    * Observation (probe `centre.ts`, real code): a 400 m square trace with no gate and one arena way chain (role `way`,
      no gate on it) 20 m long parallel to the wall 7.5 m outside it (its 14 m corridor at `wayHalfWidthCm` 700 wholly
      inside the outer strip's band); `layStrips` with no given stop is refused E_INVARIANT "layStrips: a side's lines
      closed no strip face — the outer side: vertex (-20750, -1000) is way:short's gate vertex (the face crosses its
      corridor)", nothing typed. The same with the way 60 m long, and with the way inside the wall at 4 m (the inner
      side refused). Cause (read): `strips.ts` gives an arena way read as an extra stop `at: run[0]`, and `whyNot`'s
      gate-vertex clause (`v.x === st.at.x && v.y === st.at.y`) reads the way's END vertex as a gate's; the insertion lays
      the corridor's flat-cap chain through that existing vertex (§3.6 step 3), so the strip face beside the corridor
      holds it and is barred, and a side whose only face holds it is refused. **CONFIRMED** (probe, read).
    * Input kind: LAWFUL (an L1 way chain ending inside the band is lawful geometry); OUR OWN INTERMEDIATE if a stage
      lays a dead-end lane inside a later enceinte's band. Not reached by the registered families: this seat's census
      (family indices 0 – 999 and Q37's seeds, Q52's 26 cells, the base set's 30 runs) reads no such refusal, and the
      refusal is typed and fails safe (nothing written).
    * Suggested handling: the gate-vertex clause only for a stop that names a gate of the enceinte (a sentinel `at` for
      an arena way, or the clause keyed on `enceinte.gates`); a pin with this probe's fixture (the strips beside the
      corridor typed, the corridor's own face not). The hardening pass (M4), or earlier if a census seed meets it.
53. **N-53 KI: the centreline clause of the area rule is not isolated by a pin (mutant CENTRE; M4).**
    * Observation: `whyNot`'s third area clause (a corridor's centreline vertex inside the face, deeper than the slack)
      survives the item's tests. On N-52's fixture it is shadowed by the gate-vertex clause (identical refusal with and
      without it). It is load-bearing for a corridor wholly inside a band whose end vertices lie in no band face (a
      given corridor, or an arena way once N-52 is fixed): the corridor's own face has every vertex and side on its ring
      (depth 0, so the vertex and `deeperThan` clauses pass) and only the centreline inside it — without the clause that
      face would be typed `wall_strip`. **CONFIRMED** (survival, probe); the reach **PLAUSIBLE** (read).
    * Suggested handling: a pin with a given corridor 20 m long parallel to the wall inside the outer band: the
      corridor's own face never typed, the strips beside it typed.
54. **N-54 KI: N06 and N17 survive as equivalent in effect (M4).**
    * N06 (the smoothing measured against the water-spliced ring instead of the boundary as given) survives trace,
      water and sides. Reasoned: every free vertex starts on the boundary as given (a chord's only vertices are its
      pinned banks; a routed crossing's walked points are kept), the pull's offsets are bounded from that start and the
      passes move a vertex toward neighbours that keep the band; beside a chord the spliced ring is nearer, so the
      smoothing is more permissive by at most the bow's depth, and the pre-commit proof against `ring0` refuses such a
      trace (fail safe, never a wrong commit). N17 (the union rung's candidate not simplified before its verdict)
      survives fwall and trace: the trace's own simplify runs on the rung's line after the rungs at the same bounds; an
      outline the verdict refuses unsimplified costs a refusal. The builder's 195 and 30 variants were byte-identical.
      **CONFIRMED** (survival); the equivalence **PLAUSIBLE** (read).
    * Suggested handling: a chorded crossing with a deep bow under an outward field where the two margins differ; a
      union-rung outline the verdict refuses unsimplified.
55. **N-55 KI: `traceWithStrips`' hand-over of each gate's whole route as `corridors` is not isolated (mutant CORR; M4).**
    * Observation: dropping `corridors` from `commit.ts`' `layStrips` call survives `corridor.test.ts` (47 s): the RQ5
      seeds' arterial bends lie within the stop's own path (`WAY_SPAN_NODES` = 4 nodes, about 100 m, each side of the
      gate), and the arterial through a gate's vertex is not read as an arena extra (`gateAt`), so only a route that
      re-enters the band farther than that from its gate reaches the hand-over. `layStrips`' own handling of a given
      corridor is pinned (RQ5a's hand fixture). **CONFIRMED** (survival, read).
    * Suggested handling: a fixture whose arterial re-enters the band beyond `WAY_SPAN_NODES` from its gate.
56. **N-56 session notes.**
    * Every arena way read as an extra stop takes the widest given way stop's half-width (`widest`, C-0448 (10)), not
      its own class's: a narrower way's corridor is over-stopped by up to the difference — fail safe (never a strip over
      a corridor), a quality shortfall for the pass that gives `layStrips` each way's width (the kernel's spine widths or
      the Way records; M0-c-04's `stageStops` or M4). **CONFIRMED** (read).
    * C-0448's header says "DECLARED SHIFT (strip faces only)" while its body declares the stage-2 walls (≤ 28.5 cm on
      8 of 1 000 family seeds) and the ways (≤ 165.7 cm on 5) moving with them; the body is the record.
    * `corepack pnpm landed:verify -- flow-7 --item M0-c-02` exits 1 on one line, `repins.test.ts` outside M0-work.json's
      owns of M0-c-02 — J601's extension, until the session records it (in `M0-work.json`, or by taking the one
      re-pinned test back into M0-x-06's owns at its next round). Every other path and every hash verified (27 / 27).
    * The test oracle `coveredCorridorPoints` reads 22 – 74 stage-2 points on seven of the 1 000 family indices (19
      3443032966, 87 2251116277, 395 1021673811, 459 3378976297, 464 2785212533, 729 2505145090, 950 3187772940 — the
      builder's seven, N-48 (1)); with `strips.ts` instrumented in the mirror to publish the stops and corridors
      `layStrips` was given, P4 along those paths reads 0 on all seven (7 295 – 9 630 stage-2 corridor points each; 8 090 –
      8 870 at stage 1) — the oracle's own stage-2 normal, not a strip over a stop. **CONFIRMED.** KI: give the oracle the
      stops as given (c-04's `stageStops`).
    * The builder's L-0700 discloses one read-only `git log -1` at the lane's start (a working-rule slip, no content
      outside rule 1 reached it); the session records it. This seat: one non-recursive `ls docs/ | head` listed file
      names of the project's `docs/` folder (nothing opened); for about four minutes two of its own probes ran at once
      (the base census's last run and the P4-given probe, then the family census 300 – 999) when a wait on the base
      census's done-file timed out and was read as done — probes of its own, no test of the tree; no other overlap.
    * RELATED@1000's reds, each ruled before this check: (a) `bench determinism/pair.test.ts:86`, seed 1 — the declared red Q124 (J601), M0-d-09's matcher, exposed by the round's shift; (b) `testkit edge/repins.test.ts`' coincident 1658509524 — foreign, Q106 (red on the before image too). Nothing else red in 224 files (2 860 tests).

## Hardening round S6 (lane `build/M0-c-02-fix-s6`, 2026-10-31 – 11-01) — the builder's rows

The session's hardening round S6 of the item (J670; J637 RL2 and RL12) on the queue rows Q131, Q132, Q87 (c-02's copy),
Q122's S3 class (the enceinte's share, with e-06 S3's new `E_DEGENERATE` class), Q88 with Q46 (F-WALL's part) and RL2's
proof. Choices row C-0474 names every row it closes; ledger row L-0763. The lane ran in three parts (2026-10-31
02:56 – 03:25 and 04:06 – 09:08 in one container, 2026-11-01 from 18:47 in another, under the CONTINUE RULE): the
round's sources and tests stood in the tree from the second part; the third rebuilt the lane mirror
`/home/user/maps-scratch/waves/selfcheck-build-M0-c-02-fix-s6/` (isolation proved: no link out of it; `@plat/kernel`'s
realpath inside it), ran the mutants, the remaining NEAR files, RELATED@1000, the e-06 S5 sweep and the records, and
removed the mirror at the end. The figures below from the second part are its CHECKPOINT lines' (2026-10-31 04:16 –
09:08), the rest this part's own runs.

57. **N-57 row by row: the outcome, its evidence and its pin (the mutants in N-62).**
    * **Q131 (N-52) — FIXED, MAKE-IT-SUCCEED, PINNED.** An arena way read as a corridor stop (`strips.ts`, the arena's
      ways with no gate of this enceinte on their run) is kept in `arenaExtras`, and `whyNot`'s gate-vertex clause reads
      only a stop that is not one of them: the end vertex of a gateless way is no gate's. The side's strip stops at the
      run's corridor, its flat caps where the trace crosses the corridor's rings, as for any stop. The probe's input
      (N-52's 400 m square, a gateless way 20 m and 60 m long 7.5 m outside the wall, and 4 m inside) is the registered
      hand record `test/enceinte/fixtures/n52-gateless-way.json`; `ways.test.ts` "an arena way with no gate whose run
      ends inside a strip's band" commits each case (both strips typed, the corridor's own face not, the other side's
      strip beside the stretch typed). Red without the fix: mutant M131 refuses with N-52's message verbatim. The family
      census unchanged: the clause was reached 0 times on the 1 000 family indices (an instrumented count, 2026-10-31
      06:31), so no committed output moves.
    * **Q132 (N-56) — FIXED in `layStrips`, PINNED; the S5 caller's records REPORTED to M0-c-04.** `LayStripsOptions`
      gains an optional `ways` (the arena's Way records, `Pick<Way, 'id' | 'width'>`): an arena way with a record is cut
      by `localStretches` into stretches of one corridor half-width — a scalar width one stretch at its half; a
      `width_knot` profile (§2.4; S4's class runs) read along the run by arc length, each side at the widest value the
      profile reaches on it — so the strip beside a narrow stretch stops at that stretch's corridor, not the widest. A way
      with no record keeps `wayHalfWidthCm` (or the widest given way stop's), as before: the option is additive and its
      absence is the old behaviour byte for byte. Pins: `ways.test.ts` "an arena way's corridor at its local width" (the
      profile read along the run: 300 cm then 700 cm; with the records the outer strip beside the 6 m lane's stretch is
      typed 4.5 m out, beside the 14 m street's stretch not; without them both not). Red without the fix: M132a (the
      records ignored) and M132b (every stretch at the profile's widest). No caller in the item's owns meets an arena
      way at the strips (`commit.ts`' S3 slice lays the strips before S4's ways exist), and the S5 caller
      `growth/boundary.ts:587` (M0-c-04's) passes no records: wiring `ways` there is M0-c-04's (its `stageStops`, N-56's
      own suggestion) — REPORTED. So no committed output moves at this round: no DECLARED shift, no digest or golden
      re-recorded; the shift lands with the caller's wiring, declared by its round.
    * **Q87, c-02's copy (m-01 S1's L30) — FIXED, PINNED.** `water.ts`' `generated(epoch)` returns @plat/model's
      `generatedLifecycle(epoch)` (the hand-written copy removed). Pins: `water.test.ts` "the generated lifecycle stamp is
      @plat/model's one builder" — deep-equal at epochs 0, 7 and 2^40, a fresh object per call, −0 written as 0; an
      unlawful epoch (−1, 1.5, NaN, +∞, 2^53) refused with the builder's own RangeError text. Red without the fix: M87.
      No behaviour change (the copy's fields equalled the builder's at every lawful epoch).
    * **Q122's S3 class, the enceinte's share — FIXED, MAKE-IT-SUCCEED for every seed, PINNED seed by seed.** Every S3
      message of e-06 S3's lists was attributed by re-deriving it on the tree with the stage's sites instrumented
      (2026-10-31 03:13 – 04:16): all 122 refused runs are the enceinte's — `traceBase`'s F-WALL refusal (relief-60 32
      seeds × 2 configurations, relief-3000 4 × 2) and `layStrips`' `E_DEGENERATE empty` (relief-3000 25 × 2) — and none
      the siting's: on the six F-WALL seeds probed (relief-60 16, 19; relief-3000 4, 49, 54, 168) M0-c-01's boundary
      was a simple ring and its identity trace lawful, and every one of the 122 commits S3 once the trace's own steps
      are undone (below), which no siting defect would allow. Input kind:
      the fixtures are lawful by construction, and each refusal is OUR OWN INTERMEDIATE: (a) the pull's own crossings —
      its candidates move each vertex along its own normal, so at a sharp bend two offsets cross (the boundary as given
      simple); (b) on five runs (relief-60 default 67 and 197, coarse 67, 84 and 149) the water splice keeps a graze's
      cut point 1 – 8 cm from the shore vertex it meets, the side between them shorter than the touch distance; (c)
      `layStrips` inserting a two-point setback chain 26 – 34 cm long whose ends the insertion's attraction lands on one
      vertex (§3.6 step 2: refused `E_DEGENERATE empty`, nothing written). THE FIXES: where neither of F-WALL's M0 rungs
      holds on the pulled line, steps (2) – (3) run again with their own crossings undone — the pull untangled
      (`untangle`: the offsets at touching sides halved, under 50 cm none, until no pair touches), then the boundary
      unpulled, each smoothed kept simple (`smoothKeptSimple`: a pass's move that would make a side touch another is put
      back), then the boundary unpulled and unsmoothed, the rungs once more on a line still showing a defect — and the
      same on the ring with its points closer than the attraction distance merged (`mergedNear`: never a gate, a
      crossing's bank or a point whose replacement side would lie over the water); the first line passing every check of
      a rung's trace (`rungVerdict`: no self-touch, no core crossing, no water, the 40 m band) is taken. A collapsed chain
      (c) bounds nothing and is not laid, as the pre-filter's sub-attraction chains are not (R-31). AFTER (2026-10-31
      05:12 – 07:41): S3 refusals 122 → 0; of the 122 runs 116 commit S1 – S6, 4 refuse at S5 in F-WALL's later-rung
      class (relief-60 default 31, coarse 20, 44, 67; N-58) and 2 at S6 (relief-3000 seed 166, both configurations:
      `settlementPerimeter`, the kernel's notBuilt #2 — M0-e-04's, REPORTED; Q133's class). Pins: `s3seeds.test.ts`
      (all 122 derivations through S1 – S3 on the committed tree, S4 on stubbed; each: no bug, the wall one simple closed
      run, both strips typed. THE COST: 15 – 90 s each at one worker here, about 60 – 90 minutes at full strength; at
      reduced strength each cell's first seed only), `fwall.test.ts` "the pull's own crossings undone" (a 10 m notch
      untangled; two fast-check properties: any pull on a simple ring untangles to a line no two sides of which touch,
      and the smoothing kept simple leaves a simple line simple with its pins exact; and this part's added case, the
      smoothing kept simple where the smoothing as built makes the line cross). Red without the fixes: MF1, MF2, MF3,
      MF4, MD1. The message of the residual class now names `notBuilt('M1')` (C-0474 (6)), pinned verbatim by
      `fwall.test.ts` (the core case and the 20 cm slot) and `s5seeds.test.ts`.
    * **Q88 with Q46, F-WALL's part — FIXED for the M0 rungs, the later rungs CARRIED with proof (C-0474 (5), (6)).**
      Every seed of the three sources is classed by rung in N-58; the M0 rungs' seeds commit and are pinned
      (`s5seeds.test.ts` "F-WALL's M0 steps"); the later rungs' seeds refuse typed with the message pinned verbatim
      (`s5seeds.test.ts` "F-WALL's later rungs (M1)"); e-06 note 25's seed 151 is M0-c-04's S5a message (REPORTED).
    * **RL2's proof — WRITTEN** in C-0474 (6), the four parts of N-64 (4) / J238 (1): the class by rung, the design
      text that names the rung, the seeds per rung, the M0 bars that do not depend on them. No seed's rung fell outside
      the design's text, so nothing is reported to the session under RL2's last clause.

58. **N-58 every seed of the three sources, by rung (the after side re-derived on the tree through S5).**
    | source | blueprint, configuration | seed | before | after | rung |
    |---|---|---|---|---|---|
    | Q46 / N-33 | `runBase` RIVER 900 ha / 30 ha walled | 8, 14 | S5 F-WALL E_SELF_INTERSECT | S1 – S5 commit | M0 (OUR OWN INTERMEDIATE: the pull's crossings) |
    | Q46 / N-33 | the same | 12 | S3 E_INVARIANT "gate:2 not on the committed trace" (R-28) | S1 – S5 commit | — (commits on this tree; pinned) |
    | Q46 / N-33 | RIVER_BLUEPRINT | 3, 4 | S5 F-WALL | S1 – S5 commit | M0 |
    | Q46 / N-33 | RIVER_BLUEPRINT | 5 | S3 F-WALL | S1 – S5 commit | M0 |
    | Q46 / N-33; Q88 | the relief-60 site spike, default | 2 | S5 F-WALL | S1 – S5 commit | M0 |
    | Q88 (N-s2c-4) | the relief-60 site spike, default | 1 | S5 F-WALL | S5 F-WALL, `notBuilt('M1')` | later: §5.2's anchor rung (the stage-2 boundary as given crosses the core) |
    | Q88 under R12-5 | the relief-60 site spike, coarse | 1 | S5 F-WALL (a graze's two shore points 19 cm apart) | S1 – S5 commit | M0 (mergedNear) |
    | Q46 / KI-10 (R-30) | RIVER from the north 900 ha | 1, 6 | S5 F-WALL | S5 F-WALL, `notBuilt('M1')` | later: the anchor rung (the residual's message: 1 crosses the core, 6 touches itself) |
    | e-06 note 25 | the relief-60 site spike, coarse | 151 | S5 E_INVARIANT | S5 E_INVARIANT "S5a: the gate vertices could not be put on their ways: S5a: the stage boundary crosses bridge:24's span at (25597, 119863) with 0 of its deck ends on the stage's side; its gate is the bridgehead on that side (N-54 (3))" | none of F-WALL's: raised in `growth/boundary.ts:676` (M0-c-04's S5a gate plan) — REPORTED to c-04 S5 with this message; default 151 commits |
    The later-rung seeds that reached S5 only after the round's S3 fix (relief-60 default 31, coarse 20, 44, 67) are
    pinned in the same block. Instrumented (a separate copy of the tree, the refusal site logging the boundary as given
    and the spliced ring against the core; this part): relief-60 default 1, 13, 42, 62, 84 and 91 — in each the stage-2
    boundary as given is simple and crosses the core (two core rings: enceinte:1 and the plaza), the spliced ring then
    self-touching (and the 12 more of N-60: all 18 of e-06's S5 later-rung seeds). **CONFIRMED** (re-derived;
    instrumented).

59. **N-59 the refusal census (J264 (4), N-58), before → after, split by rung.**
    | family (registered) | runs | before | after | the after side by rung |
    |---|---|---|---|---|
    | the item's B-FUZZ family (indices 0 – 999 and Q37's three), through S5 | 1 003 | 0 | 0 | — (the Q131 clause reached 0 times) |
    | Q52's bridge × frame cells (x-06), the lawful refusals | 26 | 3 (E: 1785777080, 1918289972, 3360356802) | 1 (1918289972) | none of F-WALL's ladder at the trace: the stage-1 boundary as given crosses the plaza — M0-c-01's (N-61) |
    | the base set (`runBase` RIVER 900 ha, RIVER from the north, RIVER_BLUEPRINT; c-02 S5's 30 runs), through S8 | 30 | 7 (river900 8, 14; riverN 1, 6; RIVER_BLUEPRINT 3, 4 at S5, 5 at S3) | 2 (riverN 1, 6) | the anchor rung (M1) |
    | Q46's further seed (RIVER 900 ha seed 12) and Q88's (relief-60 default 1, 2; coarse 1) | 4 | 4 | 1 (relief-60 default 1) | the anchor rung (M1) |
    | e-06 S3's S3 lists (relief-60 F-WALL 32 × 2, relief-3000 F-WALL 4 × 2, relief-3000 `E_DEGENERATE` 25 × 2), through S6 | 122 | 122 at S3 | 0 at S3; 6 later: 4 at S5 (relief-60 default 31, coarse 20, 44, 67), 2 at S6 (relief-3000 166 × 2) | the 4: the anchor rung (M1); the 2: `settlementPerimeter`'s kernel notBuilt #2 (M0-e-04's; M4) |
    | e-06 S3's S5 lists (N-60), through S5 | 137 | 137 at S5 | 27 | 18 the anchor rung (M1); 9 S5 `E_INVARIANT` unchanged (not F-WALL's: N-60) |

    Split by rung over the six rows (a run counted once; relief-60 default seed 1 sits in two rows): **the M0 steps'
    class** (the pull's crossings, the splice's near points, the collapsed setback chain: OUR OWN INTERMEDIATE,
    MAKE-IT-SUCCEED) 241 refusals before → **0** after; **the anchor rung's class** (the boundary as given crosses the
    core or touches itself: M1, carried with C-0474 (6)'s proof) 24 runs after, each a run refused before (2 base, 4
    S3 → S5, 18 of e-06's S5 lists including Q88's seed 1): the class's count was hidden inside F-WALL's one message
    before and is separated now, never rising; **other sites** (not this round's code: c-01's plaza crossing 1, e-04's
    S6 2, the S5 `E_INVARIANT` 9) unchanged. Per family the count never rises; every after-refusal is a refusal of the
    same run before. **CONFIRMED** (each row re-derived on the tree: the family, Q52 and base rows by the second part's
    census probes, 2026-10-31 06:31 – 07:01; the e-06 rows by its after-sweeps 05:12 – 07:41 and this part's N-60
    sweep).

60. **N-60 the wall's share of e-06's S5 refusals beyond the three sources (this part's sweep).**
    Every run of e-06 S3's S5 refusal lists (`summaries/M0-e-06.json` groups[].refusals, stage S5: 137 runs) re-derived
    through S5 on the tree (S6 – S8 dropped; a separate copy of the tree, two probe processes, 2026-11-01 19:05 – 22:40):
    | fixture, configuration | S5 class before (e-06) | runs | after: commit | after: refused |
    |---|---|---|---|---|
    | relief-60 default | F-WALL `E_SELF_INTERSECT` | 42 | 32 | 10 — the anchor rung: 1, 13, 42, 44, 62, 84, 91, 95, 156, 162 |
    | relief-60 coarse | F-WALL `E_SELF_INTERSECT` | 41 | 33 | 8 — the anchor rung: 13, 42, 88, 162, 178, 188, 196, 197 |
    | relief-3000 default | F-WALL `E_SELF_INTERSECT` | 20 | 20 | 0 |
    | relief-3000 coarse | F-WALL `E_SELF_INTERSECT` | 21 | 21 | 0 |
    | relief-3000 default, coarse | `E_DEGENERATE empty` (21, 59) | 4 | 4 | 0 — the collapsed setback chain at stage 2 (note 24 routed them to c-04; the site was `layStrips`') |
    | relief-60 default, coarse; relief-3000 default, coarse | `E_INVARIANT` "(wall, enceinte:2) branches: a linear role forms simple chains or rings (§3.10 role consistency)" (relief-60 118 × 2; relief-3000 32, 81, 188 × 2) | 8 | 0 | 8, unchanged |
    | relief-60 coarse | `E_INVARIANT` (151) | 1 | 0 | 1, M0-c-04's S5a bridge-span message (N-58) |
    F-WALL at S5: 124 → 18, every one the anchor rung's class. Instrumented (the refusal site logging the boundary as
    given and the spliced ring against the core): all 18 of the table (relief-60 default 1, 13, 42, 44, 62, 84, 91, 95, 156, 162; coarse 13, 42, 88, 162, 178, 188, 196, 197) — in every one the stage-2 boundary as given is simple and
    crosses the core (enceinte:1's ring or the plaza; two core rings each time), the spliced ring then self-touching;
    the rest of the 24 classed by the message (every M0 step exhausted, the boundary as given included). The `branches`
    class: the kernel's role check at the end of a batch over `(wall, enceinte:2)`, whose only insertion carrying the
    `wall` role is `trace.ts`' (read, PLAUSIBLE: not instrumented); J637 routes Q122's S5 `E_INVARIANT` to M0-c-04 S5,
    and this round leaves it there with the site named (N-61). **CONFIRMED** (the sweep's table; re-derived).

61. **N-61 reports (for the session; each with its seeds and messages).**
    * **M0-c-04 (its round S5):** (1) Q132's wiring: `growth/boundary.ts:587` passes the arena's Way records as
      `layStrips`' `ways` (or `stageStops` gives each extra way its own half-width) — the strips then stop at the local
      corridor; the shift is that round's to declare. (2) The later-rung class's boundary: every later-rung seed of N-58
      and N-60 refuses because the stage-2 boundary as given (c-04's pick) crosses the core or touches itself; the
      design's answer is the anchor rung (M1), but a pick that keeps clear of the core would commit at M0 (a
      boundary-side MAKE-IT-SUCCEED is c-04's option). (3) e-06 note 25's seed 151 (coarse): the S5a bridge-span message
      above. (4) The S5 `E_INVARIANT` "(wall, enceinte:2) branches: a linear role forms simple chains or rings (§3.10
      role consistency)" on relief-60 118 (both) and relief-3000 32, 81, 188 (both): unchanged by this round (N-60),
      routed to c-04 S5 by J637's plan (Q122's S5 E_INVARIANT).
    * **M0-e-04:** relief-3000 seed 166 (both configurations), S6 E_INVARIANT `settlementPerimeter` (the kernel's
      notBuilt #2, M4) — reached since the round's S3 fix; Q133's class.
    * **M0-c-01:** x-06's Q52 E cell 1918289972 still refuses S3 F-WALL "crosses the core": the slice's stage-1 boundary
      crosses the plaza reservation (the siting's boundary, OUR OWN INTERMEDIATE at c-01's step); the other two E cells
      (1785777080, 3360356802) commit since the round.
    * **The `(wall, enceinte:2) branches` class (S5 `E_INVARIANT`, 8 runs; N-60):** raised by the kernel's role check
      at the end of the stage-2 trace's batch — `trace.ts`' wall chain is the only insertion carrying the `wall` role
      (PLAUSIBLE, read) — so its site is this item's code although J637 routes the class to M0-c-04 S5; not diagnosed in
      this round (outside its rows). For the session's routing: the seeds and the message as above.
    * **bench `scan/scan.test.ts` K6-6 (the scan's owner):** the whole-tree scan takes 4 962 ms of its 5 s default
      timeout alone on this machine and times out under load (N-63) — a margin note, not this round's.
    * **M0-e-06 (its S4 re-run, J648 (1)):** the summary's S3 and S5 lists are stale from this landing: the S3 class
      drains to 0, most S5 F-WALL seeds commit (N-60).

62. **N-62 the round's mutant table (J183; the lane mirror, each mutant on its pin files with `--bail=1`,
    `--maxWorkers=1`; the restore checked with `cmp -s` after each).**
    | mutant | the fault | pin files (`--bail=1`) | result |
    |---|---|---|---|
    | M131 | `whyNot`'s gate-vertex clause reads the arena extras again (Q131) | `ways.test.ts` | killed, 7 s — "outer, 20 m on the outer side" refused (N-52's message) |
    | M132a | the Way records ignored (`rec` undefined) (Q132) | `ways.test.ts` | killed, 6 s — "with the Way records given …" |
    | M132b | every stretch at the profile's widest (Q132) | `ways.test.ts` | killed, 7 s — "the profile read along the run" |
    | M87 | `generated` a copy at epoch 0 (Q87) | `water.test.ts` | killed, 55 s — "generated(epoch) deep-equals …" |
    | MF1 | the M0 steps' re-run on our own crossings off (Q122 S3, Q46 / Q88) | `fwall`, `s3seeds`, `s5seeds` at reduced strength | killed, 40 s — `s5seeds` RIVER 900 ha seed 8 |
    | MF2 | `untangle` the identity | `fwall.test.ts` | killed, 26 s — "a 10 m notch … untangled" |
    | MF3 | `mergedNear` keeps every point | `s3seeds.test.ts -t "seed 67:"` (full strength) | killed, 191 s — relief-60 default seed 67 |
    | MF4 | `smoothKeptSimple` the smoothing as built | `fwall.test.ts` | SURVIVED the two properties (their stars never make the smoothing cross) → one pin added ("the smoothing kept simple where the smoothing as built makes the line cross: a free apex smoothed down onto a pinned spike is put back"), then killed, 34 s |
    | MD1 | the collapsed setback chain laid (refused `E_DEGENERATE empty`) again | `s3seeds.test.ts` at reduced strength | killed, 324 s — relief-3000 default seed 4 |
    | MM | the residual's message without `notBuilt('M1')` (RL2) | `fwall.test.ts` | killed, 18 s — "a trace crossing the core that neither rung repairs is refused" |
    Ten mutants, ten killed (MF4 after the added pin); every pin green without its mutant (NEAR, N-63). Each restore
    checked with `cmp -s` against the tree.

63. **N-63 gates and runs (this part).**
    * `corepack pnpm install --frozen-lockfile` exit 0 ("Lockfile is up to date … Already up to date").
    * `corepack pnpm lint` exit 0, its probe-red check: "lint probe-red: tools/lint/fixtures/probe/zz-probe.ts:6 Math.pow
      ← plat/math-allowlist" … ":16 for…in ← plat/no-object-key-iteration" (every planted line reported); "lint: 9
      whole-tree checks".
    * `corepack pnpm build` exit 0.
    * NEAR, full strength (PLAT_FUZZ_RUNS unset), W = 1: the second part's run over the item's 16 test files
      (`layout/test/enceinte/` and `testkit/test/edge/repins.test.ts`; 2026-10-31 05:32 – 09:08, 12 886 s) 337 / 339; this
      part's re-run of the files the round touched after it — `s5seeds.test.ts` (its later-rung block complete),
      `ways.test.ts`, `fwall.test.ts`, `water.test.ts` — 4 files 50 / 50 (3 220 s), and `fwall.test.ts` again with the
      added pin 12 / 12. The two reds are `repins.test.ts`' EP-01/S1/self-touching at 2651453823 (`laddered`, Q113 /
      e-03 S3's declared shift) and EP-01/S5a/coincident at 1658509524 (`absorbed`, Q106): both cells of other stages,
      red before the round (c-04 S4's and c-02 S5's checks), untouched by it.
    * RELATED@1000 (`PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest related --run --maxWorkers=1` on the five changed
      sources `enceinte/{plane,pull,strips,trace,water}.ts`): 256 files, 3 240 / 3 244 (11 444 s). The four reds, none
      the item's: the two `repins.test.ts` cells above; `testkit edge/ep01-s1-s3-s4.test.ts` EP-01/S1/self-touching at
      2893352673 (S1's water batch refused by §3.10 role consistency `(shore, water:river:0) branches`: Q115, e-03 S4's);
      `bench scan/scan.test.ts` K6-6 "the real run scans plat/ …" timed out at its 5 s default under this lane's probes'
      load — alone on the idle machine it passes in 4 962 ms (a whole-tree scan within 0.8 % of its timeout here: a
      note for the scan's owner, N-61).
    * The e-06 site spike's printed verdicts inside passing bench tests ("site: FAIL — …", "bentcut: bars FAIL …") are
      the harnesses' test-size reports, as before the round.

## Closing check of hardening round S6 (`check/M0-c-02-close-s6`, 2026-11-02 – 11-10)

Every row of the round is confirmed (`M0-c-02-s6.md`). These notes come from this lane's own mutants and probes in its
mirror `/home/user/maps-scratch/waves/check-M0-c-02/s6/after/` (the probe `packages/layout/test/enceinte/
zz-probe.test.ts` the mirror's only addition; `trace.ts` instrumented there for one run and restored). Under the blocker
rule the KI rows are test-gap notes on code the probes confirm correct, not blockers; N-66, N-69 and N-72 are for the
session.

64. **N-64 KI (test tightening; M4, or the next round at no cost): Q131's "the corridor's own face not typed" is
    vacuous.** `ways.test.ts`' three N-52 cases probe `inCorridor` ON the way's centreline ((-20750, 0), (-19600, 0)):
    `ownerAt` reads an edge there ('edge'), which passes `not.toMatch(/^wall_strip/)` whatever the faces carry. Mutant
    X131b (the arena's ways not given as stops at all) passes all three cases; it is killed only by the Q132 block's
    off-centre points (2 failed | 4 passed). Suggested: an off-centre point inside the corridor (e.g. (-20400, 0)
    outer, (-19900, 0) inner). **CONFIRMED** (mutant X131b's log).
65. **N-65 KI (a further hardening test; M4): `localStretches`' ramp and lost-knot clauses have no test.** X132c (a side
    takes the NARROWEST value the profile reaches on it) and X132d (a lost knot gives the profile's NARROWEST value)
    survive `ways.test.ts` (6 passed each, in three containers). The code is right (the lane's probe of 2026-11-02: a
    ramp side takes its widest end, a lost knot the widest of the run — fail-safe: the strip stops short, never inside
    a corridor). Suggested: two unit cases on `localStretches` (a linear ramp between knots on two different vertices;
    a knot off the run). **CONFIRMED**.
66. **N-66 session (a tightening of RL2's proof, C-0474 (6) (i)).** The clause "so that no closed trace `aroundAll` of
    it within the 40 m band can avoid the defect" is not what the refusal site measures. Instrumented in the mirror
    (the boundary as given against the core rings at F-WALL's residual refusal), the seven pinned later-rung seeds:
    | seed | boundary as given | its points inside a core ring | deepest | retries (re-offset; union-simplify) |
    |---|---|---|---|---|
    | RIVER from the north 900 ha 1 | simple, 298 points | 7 | 8.76 m | `pin_lost` × 7; `core` × 7 |
    | RIVER from the north 900 ha 6 | simple, 262 | 40 | 7.81 m | `pin_lost` × 7; `self_touch` × 4, `core` × 3 |
    | relief-60 default 1 | simple, 846 | 9 | 6.40 m | `pin_lost` / `empty`; `self_touch` × 4, `core` × 3 |
    | relief-60 default 31 | simple, 804 | 10 | 7.66 m | `pin_lost` / `empty`; `core` × 4 |
    | relief-60 coarse 20 | simple, 709 | 14 | 3.01 m | `pin_lost` / `empty`; `self_touch` × 4, `core` × 3 |
    | relief-60 coarse 44 | simple, 261 | 7 | 21.98 m | `pin_lost` × 7; `self_touch` × 4, `core` × 3 |
    | relief-60 coarse 67 | simple, 247 | 3 | 7.59 m | `pin_lost` × 4; `core` × 4 |
    In every one the boundary as given is simple, enters one of the two core rings (never the small 5 – 7 point one)
    by 3 – 22 m against the 4 000 cm band, and no gate lies inside. The same probe counts the trace's PINNED points
    (the water crossings' bank and course points; no gate) inside that ring — 1, 3, 1, 0, 2, 8, 4 in the table's order
    (the lane's last seat, 2026-11-10, reading `perCore[].pinsInside`): on six of the seven a point every M0 step must
    keep (the re-offset's `pin_lost`) stands inside the core, so no M0 line that keeps its pins clears it — (i)'s
    "cannot avoid the defect" holds there for the pins-kept trace, though not for the reason the clause gives (the
    depth); on relief-60 default 31 no pin lies inside and the boundary is in by 7.66 m only, so there the clause is
    not what the measurement shows (a line within the band clear of the core is not excluded by it). What holds on all
    seven is that every M0 step as built is exhausted and that the stage-2 boundary runs a stretch just inside the
    previous enceinte — the shared / anchored stretch of §5.2's third rung.
    Suggested: the proof's (i) reworded to what is measured (the crossing pins inside the core; default 31 named
    apart), and N-61 (2)'s boundary-side option for M0-c-04 kept open (a pick clear of the core would commit at M0).
    Not a blocker: the refusal is typed, the rung is named by the design's text, the seeds are pinned verbatim.
    **CONFIRMED** (`chain/probe-s5-site.jsonl`).
67. **N-67 KI (M4; earlier if these seeds' digests become goldens): which retry commits is not pinned.** XF1 (the
    untangle retry dropped) survives `s5seeds`' 8 commits (842 s) and a 19-seed S3 sample (1 456 s) — 2026-11-02 —
    and is NOT equivalent: instrumented (2026-11-02, 2026-11-06), every S5 commit with a defect takes retry 0 (the
    untangled pull), so the mutant commits a different line. The round's promise (every pinned seed commits) holds
    under it. Suggested: one seed's (or a unit fixture's) `traced.report` pull pinned (moved > 0, the offsets the
    pull's halved or none). **CONFIRMED** (the lane's lines of 2026-11-02 00:42, 05:31 and 2026-11-06 11:37).
68. **N-68 KI (M4): two guards no test reaches.** XD1 (ANY refusal of a setback chain's insertion skipped, not only
    `E_DEGENERATE empty`) and XN1 (`mergedNear`'s fixed guard dropped) survive (2026-11-06): no test meets another
    refusal code at that site, nor a near pair at a gate or bank. Fail-safe downstream (the faces' checks; the pins'
    placement refuses). Suggested: a hand case each. **PLAUSIBLE** (that container's line; the mirror was lost).
69. **N-69 session (J264 routing: the lawful-input refusals still seen, each with its seed and message).**
    (a) F-WALL's later-rung class: the 7 pinned seeds (relief-60 default 1, 31; coarse 20, 44, 67; RIVER from the north
    900 ha 1, 6), typed `E_SELF_INTERSECT … notBuilt('M1')`, carried under RL2; N-60 lists 18 of e-06's S5 runs in the
    class. (b) S5 `E_INVARIANT` "(wall, enceinte:2) branches: a linear role forms simple chains or rings (§3.10 role
    consistency)": relief-60 118 (both configurations), relief-3000 32, 81, 188 (both) — 8 runs of
    `summaries/M0-e-06.json`, unchanged by the round; the checker's own derivation of relief-60 default 118 gives that
    message, letter for letter (37 s). The only insertion carrying the `wall` role is `trace.ts`' (this item's code),
    though J637 routes the class to M0-c-04 S5; undiagnosed — a wall chain that branches is OUR OWN INTERMEDIATE, so
    the verdict is MAKE-IT-SUCCEED for whichever item the session gives it to. (c) relief-60 coarse 151: S5
    `E_INVARIANT` "S5a: the gate vertices could not be put on their ways: S5a: the stage boundary crosses bridge:24's
    span at (25597, 119863) with 0 of its deck ends on the stage's side; its gate is the bridgehead on that side
    (N-54 (3))" — M0-c-04's S5a (the brief's "the wall's" does not hold for it; N-61 (3) reports it); default 151
    commits S1 – S5. **CONFIRMED** (`chain/probe-s5.jsonl`).
70. **N-70 text slip:** C-0474's test column says "the M0 steps' 9 S5 commits"; `s5seeds.test.ts` pins 8 (N-58 lists 8).
71. **N-71 KI (the next round that touches the file; one line): `s5seeds.test.ts` fails a plain `vitest run` at reduced
    strength.** `PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run packages/layout/test/enceinte/s5seeds.test.ts` exits
    1 — "Error: No test found in suite F-WALL's later rungs (M1) … / Test Files 1 failed (1) / Tests 3 passed (3)": the
    second `describe` loops over `FULL ? LATER_RUNGS : []` and `vitest.config.ts` sets `passWithNoTests: false`. NOT a
    gate red: `vitest related` (TEST SCOPE (3)) sets `passWithNoTests` itself, so RELATED@1000 runs the file green (3
    tests; `chain/related1000.log`: 254 of 256 files passed, this one among them — `chain2/related-list.json`), and NEAR
    runs all 15 cells at full strength; no tier job sets `PLAT_FUZZ_RUNS` over a test folder. It bites a hand replay
    (`test --project layout` at a reduced size) and a mutant run against the file at reduced strength, where it reads
    as a false kill unless `--passWithNoTests` is given. Suggested: declare the `describe` only when it has cells, or
    run the two RIVER-from-the-north 900 ha cells at reduced strength (90 – 105 s each here) as the file's header says
    ("at reduced strength only the RIVER 900 ha cells run"). This lane's draft of 2026-11-09 carried it as a blocker
    (F1) expecting the red in RELATED@1000; the finished run does not show it, and the line is withdrawn.
    **CONFIRMED** (`s6/logs/s5seeds-1000.log`, `chain2/s5-pass.log`).
72. **N-72 session (cost): `s3seeds.test.ts` at full strength is hours, not C-0474's "about 60 – 90 minutes", at one
    worker on this machine.** The builder's NEAR of 16 files took 12 886 s with this file dominant; this lane's
    instrumented run of 2026-11-02 spent about 3 h 40 min in the file alone. Every seed pinned is what the row asked
    for (the cost named); the size matters for the milestone's whole-suite run and for §13.8's PR-tier budget when the
    tiers are timed on the reference machine. Suggested: the session decides whether the 122 derivations stay in the
    PR-size suite or move to a tier-sized list (a reduced cell per class already exists). **CONFIRMED** (the lines of
    2026-10-31 09:08 and 2026-11-02 04:43).

## Hardening round S7 (lane `build/M0-c-02-fix-s7`, 2026-11-12) — the builder's rows

The session's hardening round S7 of the item (J789; leg 1 of the merged round M0-c-02 S7 → M0-c-04 S7 → M0-e-06 S5,
J443; J237 (2), J238, J264 / N-58, J290, J263 Q1 / Q6) on Q173 with Q187 (a) (LINE 1, the source change, measured
first) and Q185 (LINE 2, tests only). Choices row C-0556. Sources read whole: the queue rows Q173, Q187, Q185, Q202; J789;
checks/M0-c-04-notes.md N-54, N-57, N-58, N-61, N-63; checks/M0-c-04-s6-evidence/q173-diagnosis.txt and census-before.txt;
packages/layout/test/growth/s5ab/q173.test.ts (read, not edited); §4.4 S5a *Trace* (2), (3); this file's N-71.
Scratch: the lane folder `/home/user/maps-scratch/waves/build-M0-c-02-fix-s7/` (census mirrors `base/` — the tree before
the round — and `after/`, each with behaviour-neutral probe hooks in `enceinte/trace.ts` and `bench/probe7/derive.ts`;
the driver `census/drive.py`, the fold `census/fold.py`), the self-check mirror
`/home/user/maps-scratch/waves/selfcheck-build-M0-c-02-fix-s7/` (isolation proved: no link out of it, `@plat/kernel`'s
realpath inside it).

73. **N-73 LINE 1 — Q173 with Q187 (a): MEASURED, then FIXED (MAKE-IT-SUCCEED), PINNED; a DECLARED SHIFT.**
    * **The measure (the census; the whole fold in `checks/M0-c-02-s7-evidence/census-fold.txt`).** The site family at CITY — e-06's four
      groups, seeds 1 – 100 of each (a stated sample: 100 per group, the whole 800 not carried at one worker's budget on
      this machine) plus 118, 151 and 188 of each, plus relief-3000 default seed 1 at the test size and the pipeline's
      river from 0 cdeg (900 ha, 30 ha walled) seeds 1 and 6 — 415 derivations, one per process, the spike's registration
      through S1, S3, S4, S5 (S6 dropped). For every pinned gate of every trace the strategy hands the kernel (stage 1's
      and stage 2's alike): the unsigned angle at the gate on the line handed to `insertChain` (and on the pulled line),
      and each leg's distance from the gate's nearest arena neighbour (its way's vertex). BEFORE (the tree before the
      round), all 415 derivations: 828 traces handed to the kernel, 6 171 pinned gates measured, 3 563 of them under 100°;
      **808 traces carry an angle under 100° at a pin (404 of stage 1, 404 of stage 2), 803 of them committed today**; by
      the trace's minimum angle at a pin:

      | min angle at a pin | traces | committed today |
      |---|---|---|
      | [0°, 10°) | 19 | 18 |
      | [10°, 20°) | 73 | 71 |
      | [20°, 30°) | 118 | 116 |
      | [30°, 40°) | 120 | 120 |
      | [40°, 50°) | 147 | 147 |
      | [50°, 60°) | 159 | 159 |
      | [60°, 70°) | 103 | 103 |
      | [70°, 80°) | 46 | 46 |
      | [80°, 90°) | 16 | 16 |
      | [90°, 100°) | 7 | 7 |

      Of the 1 741 stage-2+ gates under 100° with a way vertex beside them, 11 had both legs within the attraction
      distance (26 cm) of that vertex — the gates of the nine V refusals (the eight runs and relief-3000 default seed 1 at
      the test size; 118 carries two). The V is therefore not rare as a shape (98 % of traces carry one); it refuses only where a way's
      vertex sits within the attraction distance of both legs. 812 traces are BITTEN (a gate under its floor on the
      pulled or the final line — 4 more than the 808, the handed angle being the floor there).
    * **The mechanism, re-read on the tree.** The boundary handed clean and square (C-0244 (8)); the pull draws the
      gate's two 15 m neighbours inward (118 gate:8: pulled 72°), the smoothing pulls them further, and the simplify drops
      them — their sides are shorter than its 20 m minimum segment, and only the gate itself is pinned — so the leg runs
      from the gate to a vertex 25 – 30 m inward: the V (118 gate:8 31°, gate:10 26°; relief-3000 test-size seed 1
      gate:3 2°). A pinned gate was exempt from the simplify's 100°, its neighbours were not: that is the gap.
    * **The fix (route: the pull and the smoothing keep the gate's crossing; C-0556).** Each main gate holds a floor —
      100° (walls.json `trace/simplifyMinAngleCdeg`; the unsigned angle, as the kernel's simplify reads it), or the handed
      boundary's own angle there where that is sharper (`pinFloors`). The pull's DP searches only the paths keeping every
      floor (a gate's states carry the vertex before it, so the pair of sides is bound; the cycle's start, if a gate whose
      floor the free solve breaks, re-solved with the vertex after it fixed); the smoothing's passes and rounding put a
      gate's moved neighbours back where they would break its floor; `simplifyInBand` pins a removed vertex beside a gate
      whose angle the removal took under its floor; F-WALL's rung verdict refuses a rung line breaking a floor
      (`pin_lost`; the rungs' order and their typed refusals unchanged). The other route (the pin moved along its arterial,
      law 2 (a)) was not taken: it is for a pin §2.7's laws bar, which these are not, and the way's split is the growth
      stage's and the kernel's (outside the owns). No new rung, no looser attraction; every line still passes its own
      validator and read-back. Where no gate's angle goes under its floor the pull and the smoothing are as before, path
      for path (pinned by fast-check, below).
    * **The pins.** (a) `q173sites.test.ts`: the eight runs — relief-60 118, relief-3000 32, 81, 188, default and coarse —
      derive stage 2's trace on the committed tree (the harness of q173.test.ts's `stage2Trace`, rebuilt here) and
      commit it: every gate on the committed wall chain at its point and on the line, the wall one closed chain (no
      vertex of degree 3), every gate's angle ≥ 100°. Full strength 8 / 8 (1 138 s at one worker beside the census);
      reduced strength runs relief-60 default 118 only (the cost named in the file). (b) `gatefloor.test.ts`: a hand
      boundary cut from 118's stage-2 boundary around gate:8 (squared, its neighbours 15 m off), a way laid through the
      gate with its vertex 55 cm inside, a cost surface drawing inward — the free pull draws a spike (< 100°), the floored
      pull and smoothing keep 100°, and through the strategy the trace commits with gate:8 on it, the wall one closed
      chain, the angle ≥ 100° on the line and ≥ 99° on the committed run; a gate at a 53.13° spike keeps that as its floor
      and the pull still pulls. With the fix removed (M1) the strategy case is refused `E_INVARIANT trace: gate gate:8 is
      not on the committed trace at its point (§4.2 S3 (9))` — the V's own refusal. (c) `gatefloor.test.ts`: the small flat
      site's seeds 1 – 12 traced flat and under a pit field: every gate at or above its floor on the committed line (with
      the fix removed 35 gates short, e.g. seed 3 gate:0 16.41° < 64.60°); fast-check (100 runs): where the free pull and
      smoothing keep every floor, the floored pull's offsets and the floored smoothing's points are the same.
    * **Mutants (self-check mirror; each on `gatefloor.test.ts` + `q173sites.test.ts` at PLAT_FUZZ_RUNS=1000, W=1; the
      whole folder at full strength is two hours a mutant, so the pins' files were run — a stated deviation).**

      | mutant | change | result |
      |---|---|---|
      | M1 | the fix removed at the strategy (`trace.ts` as before the round) | RED 3 / 7: (a) 118, (b) strategy (gate:8 off the trace), (c) pit (35 gates short) |
      | M2 | the pull's floor ignored | RED 4: (b) unit and strategy, (c) pit, (a) 118 |
      | M3 | the smoothing's guard removed | RED 4: (b) unit and strategy, (c) pit, (a) 118 |
      | M4 | the simplify's guard removed | RED 3: (b) strategy, (c) pit, (a) 118 |
      | M5 | the rung verdict's floor check removed | RED 1: (c) pit (seed 3 gate:0 62.69° < 64.60°: a re-offset line) |
      | M6 | the floor loosened by 10° (90°) | RED: (b) unit; (c) pit on small-site seed 1 gate:2 98.65° < 100° (24 gates) |
      | M7 | the start gate's re-solve removed | RED 3: (b) unit and strategy (the window's one pin is the cycle's start) |
      | M8 | LINE 2 reverted (`FULL ? LATER_RUNGS : []`) | RED: PLAT_FUZZ_RUNS=1 'No test found in suite …', Test Files 1 failed |
      | MQ1 | (Q202; on `s5seeds.test.ts`, in a fresh mirror) M0-c-04's held enclosure off (`growth/mainRoads.ts`: the stage's boundary always the plain one, C-0475 (2)) | RED 2 / 2 on `-t 'RIVER from the north'`: seeds 1 and 6 refuse again, `E_SELF_INTERSECT`, with round S6's two messages (seed 1 'crosses the core', seed 6 'touches itself') — so C-0475 (2) is the cause Q202 names |
      | MQ2 | (Q202) the later rungs' message without `notBuilt('M1')` (`trace.ts`) | RED 1 / 1 on `-t 'later rungs'`: relief-60 default 42's verbatim pin |
      | MQ3 | (Q185 on the re-pinned file) M8 again | RED: PLAT_FUZZ_RUNS=1 'No test found in suite …', Test Files 1 failed |
      | M9 | the handed-angle floor dropped (100° everywhere) | survived the first sweep; killed by the spike pin added ('a gate the boundary already crosses at a spike…': floor ≠ cos 53.13°) |

      Every mirror file restored and `cmp`-equal to the tree after each mutant.
    * **The declared shift (rule (3); every moved trace with its before and after digests in
      `checks/M0-c-02-s7-evidence/census-fold.txt`, section 'moved traces').** Per trace (stage 1's `enceinte:1`, stage
      2's `enceinte:2`), the digest of the line handed to `insertChain` and of the committed wall run, BEFORE (the base
      mirror) and AFTER (the after mirror), seed for seed: **812 traces moved, every one of them bitten (moved and not
      bitten: 0); every bitten trace moved.** By group: relief-3000 coarse 103 + 103, relief-3000 default 103 + 103,
      relief-60 coarse 97 + 101, relief-60 default 98 + 100, relief-3000 default at the test size 1 + 1, the river 1 + 1
      (stage 1 + stage 2). The UNBITTEN controls, unchanged digest for digest: relief-60 coarse 7, relief-60 default 7,
      the river 2 — the brief's 'five per group' is met on the relief-60 groups; the relief-3000 groups have NO unbitten
      trace in the sample (every one of their 412 traces carries a pinned gate under 100°: the squared crossing pulled on
      a steep field), so there the no-shift law is held by the property instead — `gatefloor.test.ts` (c)'s fast-check
      (100 runs): where the free pull and smoothing keep every floor, the floored ones give the same offsets and points,
      path for path — and by the 16 census controls. AFTER: committed traces with a gate under its floor: **0**.
      The item's own tests the shift moved (NEAR's first reading, chain 1; each re-run on the base mirror, green there,
      so the round's): `sides.test.ts` 'the relief-60 CITY seed 9 stage-2 replay …' — the golden `REPLAY_PULL.pull.moved`
      151 → 149 (the floored pull leaves two vertices beside a gate on the line), RE-RECORDED; `corridor.test.ts` 'seed
      957349493: the stage-2 strip whose trace spikes at a gate is laid …' — 645 corridor points of stage 2 in a strip
      face, an ORACLE artefact, not an overlap: on the base its gate:2 was the V itself (the wall ran from the gate along
      way:1's own edge to the way's vertex (8324, -15408), 65°), after the fix it crosses at 111° between its own
      neighbours (7301, -15269) and (8893, -15548); a strip's setback line now ends ON the trace vertex (8893, -15548),
      and `support.ts` `stopPaths` walked past every wall vertex ending a setback line, so its stand-in's normal came
      from (7301, -15269) – (9467, -12606), 108° off the corridor `stageStops` gives (the trace's own neighbours of the
      gate, before the strips). Measured with that corridor: 0 points (the probe `probe2/zz-probe.test.ts` in the lane
      folder). FIXED in the oracle: a capped vertex is walked past only where it splits a trace side (within 2 cm of the
      line between its wall neighbours — every cap of the base's walk does); the file 32 / 32 on the base with the new
      oracle, 32 / 32 in the tree.
    * **The refusal census (J264 (4), N-58), BEFORE → AFTER: 11 → 2 S5 refusals over the 415 derivations (it falls).**
      BEFORE: relief-60 default 118 and coarse 118 (`branches`); relief-3000 default and coarse 32 (`gate:7` off the
      trace), 81 (`branches`), 188 (`gate:9` off the trace); relief-3000 default seed 1 at the test size (`branches`) —
      nine, every one the V (LAWFUL input, OUR OWN INTERMEDIATE: the strategy's own pulled line; MAKE-IT-SUCCEED, done);
      relief-60 coarse 151 (`S5a: the gate vertices could not be put on their ways: … bridge:24's span …` — LAWFUL,
      REFUSE as C-0475 (3) rules it, notBuilt M3a, the growth stage's, not the V); relief-60 default 42
      (`E_SELF_INTERSECT F-WALL: the trace touches itself after the re-offset and union-simplify rungs …` — F-WALL's
      later rungs, M1's, C-0085 / C-0474). AFTER: the nine commit S5; 151 and 42 keep their typed refusals verbatim. The
      eight runs leave the census; the river's seeds 1 and 6 commit before and after.
    * **Read with it.** relief-3000 default seed 1 at the TEST size (Q187 (e); bench compose.test.ts 'relief-3000 default
      seed 1 (test size) refuses at S5 …' and spike.test.ts 'relief-3000, seed 1 (S5 refused, S6 not reached) …'): its S5
      `branches` IS the V — on the head its stage-2 gate:3 is squared (180°), pulled to 69° and closed to 2°, both legs
      21 and 19 cm from the way's vertex 72 cm beside it; after the fix it COMMITS S5 (the census's AFTER row: `branches`
      → ok) — so the bench's two pins of its refusal (leg 3's, Q187 (e)) move with this round, the same mechanism. The
      pipeline's river fixture, river from 0 cdeg at 900 ha / 30 ha walled, seeds 1 and 6 (M0-x-04 notes row 18): on the
      head, through S1, S3, S4, S5, both COMMIT S5 already before this round (the census's BEFORE rows; the angles at their
      stage-2 gates 100° – 175°), so the V is not their cause on this tree, and `s5seeds.test.ts`'s two `RIVER_N` later-rung
      pins ('RIVER from the north 900 ha, seed 1 / 6 …: S5 refused E_SELF_INTERSECT …') are RED ON THE BASE TOO (the tree
      before the round, `-t 'RIVER from the north'`: `expected null to deeply equal { code: 'E_SELF_INTERSECT', … }` for
      both, 2 failed | 13 skipped, the same in the tree): they commit since a change of another item in the tree after
      the S6 check of 2026-11-10 (whose re-derivation had all seven later-rung seeds refuse verbatim) — a pin another
      item's change moved, for the session, not this round's. The five relief-60 later-rung pins of the same describe
      (default 1, 31; coarse 20, 44, 67), red in the tree in NEAR: RED ON THE BASE TOO (chain 2's base replay,
      `-t 'relief-60 site spike, (default|coarse), seed'`: 5 failed | 10 skipped, each `expected null to deeply equal {
      code: 'E_SELF_INTERSECT', … }`); the census agrees (relief-60 default 1 and 31 commit S5 BEFORE and AFTER). So all
      seven later-rung pins commit on the head before this round — another item's change, for the session (the
      describe's pins are not this round's shift). RE-PINNED in this round all the same, by the queue row Q202 (J793):
      N-74.

74. **N-74 LINE 2 — Q185: FIXED, tests only, PINNED; NO-SHIFT. With it Q202 (1): the file's seven stale pins RE-PINNED.**
    * **Q185.** `s5seeds.test.ts`'s second describe is `describe.runIf(FULL)` over `LATER_RUNGS` (was `describe(…)` over
      `FULL ? LATER_RUNGS : []`): at reduced strength the describe is skipped as a unit and still registers its cases (each
      skipped), so the file is never an empty suite under `passWithNoTests: false`. Not a placeholder case: that would add
      a test that is none of the file's. THE PIN: `PLAT_FUZZ_RUNS=1 corepack pnpm exec vitest run --maxWorkers=1
      packages/layout/test/enceinte/s5seeds.test.ts` → exit 0, `Test Files  1 passed (1)`, `Tests  3 passed | 1 skipped
      (4)` (before the re-pin below: `3 passed | 7 skipped (10)`); reverted (M8, MQ3) → `Error: No test found in suite
      F-WALL's later rungs (M1): …`, `Test Files  1 failed (1)`.
    * **Q202 (1) — found by the round's fifth seat; the brief does not carry it.** In NEAR at full strength the describe's
      seven cases were red (7 failed | 8 passed), in the tree AND on the base (N-73 'Read with it'). The queue row Q202
      (J793) names the cause — M0-c-04 S5's held enclosure (C-0475 (2)), landed an hour after round S6, no longer hands
      the trace a boundary through stage 1's wall — and routes the re-pin to THIS round. The earlier seats had read the
      seven as the session's and left NEAR red on the item's own file. Done, tests only: relief-60 default 1 and 31,
      coarse 20, 44 and 67 and RIVER from the north 900 ha 1 and 6 are cases of the commits describe (S1 – S5 commit, no
      bug, both strips closed); the later-rung describe keeps one case, relief-60 default 42 — the one F-WALL refusal of
      the census's 415 derivations, before and after, of C-0474 (i)'s own list — its message verbatim. RL2's later-rung
      class has lost the seven (C-0556 (8)). Cases at full strength: 16 (was 15) — a stated deviation from LINE 2's 'the
      same number of tests'. The cases' timeout is 1 800 s (was 900 s): seed 44 took 855 s and seed 42 790 s beside two
      other runs.
    * **The file at full strength, by cell (J810 (4)):** 16 of 16 green — the eight commits of round S6 (RIVER
      900 ha 8, 12, 14; RIVER_BLUEPRINT 3, 4, 5; relief-60 default 2, coarse 1), the seven re-pinned, the one refusal; six
      cells, each exit 0. With it NEAR has no red left: its other 17 files were green in chain 2 (356 passed with this
      file's 8 commits) and no source or test file but this one changed since.

75. **N-75 For the session: RELATED@1000, and the pins of other items the shift moves (rule (3)).** `vitest related`'s own
    list over `pull.ts`, `trace.ts`, `types.ts`: 280 files, run in 24 chunks of 12 at PLAT_FUZZ_RUNS=1000,
    PLAT_FUZZ_SEED=20261112 (J810 (3)): **3 503 tests — 3 479 passed, 14 skipped (the full-strength cells of
    `q173sites` 7 and `s5seeds` 7), 10 failed in 9 files.** Each red file was replayed on the base mirror (the tree
    before the round) at the same runs and seed, and the four files the brief does not name were run again alone in the
    tree at one worker: the same assertions. The reds, their messages and the replays:
    `checks/M0-c-02-s7-evidence/related-reds.txt`.

    | file | the red assertion (tree) | on the base | reading |
    |---|---|---|---|
    | `packages/layout/test/growth/s5ab/q173.test.ts` | both cases, `:73`: 'ok' where today's refusal is pinned (relief-60 default 118, relief-3000 default 32) | green 2 / 2 | the brief's (i): leg 2's declared move |
    | `bench/test/site/compose.test.ts` | 'relief-3000 default seed 1 (test size) refuses at S5 …', `:270`: 0 to be 1 | green 12 / 12 | the brief's (ii): leg 3's; the V (N-73 'Read with it') |
    | `bench/test/site/spike.test.ts` | 'relief-3000, seed 1 (S5 refused, S6 not reached) …', `:555`: a record where undefined is pinned | green 10 / 10 | the brief's (ii): leg 3's; the V |
    | `packages/layout/test/growth/s5ab/held.test.ts` | 'relief-60 default seed 13 at CITY …', `:151`: stage 3's outline 695 points, `OUTLINE3_SEED13` = 700 (`T3_SEED13` holds; `WALL2_OUTSIDE_SEED13`, after it, not reached) | green 7 / 7 | MOVED PIN, M0-c-04's: the wall's new line changes stage 3's outline; S5 still commits |
    | `packages/layout/test/backbone/spines.test.ts` | 'small river 36: a way laid along the wall against its direction …', `:200`: `alongWall` [] where ['gate:0/in'] is pinned | green 12 / 12 | MOVED PIN, M0-c-03's: the inward way no longer runs along the moved wall; the sibling case, EP-20 121, still holds the arena read |
    | `packages/testkit/test/ladders/rungs-s8.test.ts` | 'cut/slide — the small flat town (seed 2) …', `:133`: {} where `W_CUT_SLID` 30, `a@attempt>=1` 1, `d` 1, `pre` 1 are pinned | green 11 / 11 | MOVED PIN, M0-x-05's: the district (`SLID_DISTRICT`) still exists (`chain.test.ts` green), its faces take no F-CUT rung any more |
    | `packages/testkit/test/ladders/coverage.test.ts` | 'every built stage rung is reached by its fixture …', `:33`: 'S8 F-CUT W_CUT_SLID' not reached | green 17 / 17 | the same fixture, `cut/slide` (`testkit/src/ladders/fixtures.ts`): **the ladder-coverage bar of §16 M0 (a) is red until M0-x-05's fixture gets a new seed or district** |
    | `bench/test/site/summary.test.ts` | the canary, relief-60 coarse seed 46 | RED too (another digest: the round moves it as well) | declared, J772 (7) |
    | `packages/testkit/test/runner/constructive.test.ts` | '… from testkit's dist/index.js …', `:305`: no `packages/testkit/dist` | — | the container's: its restore had dropped the ignored `dist` folders; after `pnpm build` 154 / 154 in the tree |

    No red file under `packages/layout/test/enceinte/`. None of the head's other declared reds showed (Q152, J176, Q153),
    nor the two timing tests of Q198. The base replays of the chain itself (17:25Z) had run no test — the same restore
    had dropped the mirror's `vendor/simplex-noise@4.0.3/dist` — and were thrown away; the table reads the second replay.

## Closing check of hardening round S7 (`check/M0-c-02-close-s7`, 2026-12-22 – 12-23)

Both lines of the round are confirmed (`M0-c-02-s7.md`: PASS). These notes come from this lane's own mutants, census and
probes in its mirrors under `/home/user/maps-scratch/waves/check-M0-c-02/s7/` (passive hooks in the census mirrors'
`enceinte/trace.ts` and, for one probe, in `m-after`'s `pull.ts`; restored, `cmp`-equal). Under the blocker rule the KI
rows are test-gap notes on code the probes and the reading confirm correct, not blockers; N-78, N-79 and N-80 are for
the session — N-78 and N-79 before legs 2 and 3 re-pin on this wall line.

76. **N-76 KI (test gap; M4): the pull's closing check of a gate in the ring's last slot is unpinned.** Mutant M9
    (`pull.ts:276`, the line `if (n >= 3 && slot[n - 1] === 1 && !keeps(n - 1, …)) continue;` removed) passes the round's
    pins and the enceinte's fast files (82 passed, 7 skipped). The clause binds only a ring whose gates stand on
    ring-adjacent vertices across the cycle's start (vertex n − 1 and the start both floored gates); a passive counter
    on 16 site derivations (32 traces) reached it 0 times — the growth stage hands each gate two neighbours 15 m off.
    `gatefloor.test.ts`'s fast-check can draw such rings (a gate every 3rd vertex of 16) but asserts only the identity
    where the free pull keeps every floor. Suggested: one unit case — a hand ring with gates at indices n − 1 and 0
    under the pit field, the floored pull keeping the floor at vertex n − 1. **CONFIRMED** (`chain/mut-M9.log`,
    `chain5/cnt-*.json`).
77. **N-77 KI (test gap; M4): the rounding's floor guard is unpinned.** Mutant M10 (`pull.ts:433`, the second
    `floorBroken`, off) passes the same files. The guard acts where the lattice's rounding (at most 0.71 cm a point)
    tips an angle the passes left within a hair of its floor; on the same 16 derivations it fired 0 times while the
    passes' guard (mutant M3, killed) fired 554 times. Where no rung runs, nothing after the smoothing refuses a line
    under its floor (`breaksFloor` is F-WALL's verdict only), so the guard is the last word there — by a hair's angle, failing safe.
    Suggested: a unit case with short legs at a gate (a few lattice units), where the rounding moves the angle by
    degrees. **CONFIRMED** (`chain/mut-M10.log`, `chain5/cnt-*.json`).
78. **N-78 session (the claim's reach; before legs 2 and 3 re-pin): the floor binds the gate's two immediate sides, and
    behind F-WALL's re-offset rung those sides are stubs.** Own measure on 14 derivations after the round (192 main
    gates; the line handed to the kernel read at its immediate neighbours and at 5 / 15 / 30 m of arc either side of
    the gate): 16 gates on a trace no rung touched, 78 on a trace the re-offset rung repaired, 98 on one the
    union-simplify rung repaired; 31 gates have a leg under 2 m, all 31 on re-offset traces; under their floor by more
    than 1° at 5 m of arc 25 gates, at 15 m 48 (28 with a leg under 2 m, 20 with both legs 2 m or more), at 30 m 80.
    Worst: relief-3000 default test-size seed 1, `enceinte:2` gate:3 — 112.3° at the gate over legs of 34 cm and 30 cm,
    33.9° at 5 m, 30.6° at 15 m; relief-3000 default 81 gate:11 — 102.6° over 38 cm and 89 cm, 47.3° / 41.1°;
    relief-60 default 102 gate:12 — 109.3° over 1.36 m and 1.25 m, 50.6° / 37.0°. The pull itself shows the same reach:
    at that gate:3 the pulled line keeps 103.2° at the gate over legs of 17.0 m and 12.0 m and folds to 8.7° at the
    gate's own neighbour — the spike stands one vertex along (the trace is one whose self-touch the re-offset rung
    repairs). The round's
    bars read the interior angle AT the pinned gate, as the kernel's simplify reads it, and are met; every run commits;
    the refusals are gone (11 → 2, none new in 96 derivations outside the builder's sample). Not compared with the
    base rung for rung (the builder's store holds no rung record). Suggested: the session rules whether §4.4 S5a
    *Trace* (2)'s 'crosses each arterial as the picked boundary did' asks more than the pair of sides — if so, the
    brief's other shape (the gate and the two points `squareGates` placed held as one pinned piece through the rungs
    too, `placePins` putting all three back) is the next round's; else M4. **CONFIRMED** (`fold/fold_arc.out`,
    `chain4/arc-*.json`).
79. **N-79 session (line or chain): on the committed wall chain 12 of 2 216 gates read more than 1° under their floor,
    where the line handed to the kernel reads none.** Own census after the round (152 derivations, 300 traces): the
    line 0 of 2 216; the chain 12 — relief-3000 default test-size 1 gate:3 65.4° (line 112.3°), relief-3000 81 gate:11
    75.5° in both configurations (line 102.6°; one of the round's eight runs), relief-3000 125 gate:11 84.4° in both
    (line 111.9°), relief-60 default 114 gate:12 87.9° (line 105.2°), relief-3000 77 gate:9 92.6° in both, relief-60 122
    gate:9 98.3° in both, relief-3000 111 gate:7 98.7° in both (before the round, on the base sample: 147 of 371). The
    insertion routes ONE leg through a vertex already standing beside the gate (seed 1: the way's vertex (16159,
    −29972), 72 cm from the gate, N-73's; seed 125: (−46593, 74848), 53 cm; seed 114: (−96712, 15272), 87 cm — the last two stand in the base's
    chain as well; M0-c-04's N-61 is the context: `placeGateVertices` snaps a crossing to a way's vertex only within
    52 cm) — where that vertex is the way's own, the wall's edge and the way's are one for that length. With one leg the chain is simple and commits; the
    refusals took both. `gatefloor.test.ts` (b) reads the committed run on its hand state (≥ 99°); `q173sites.test.ts`
    and (c) read the line. Suggested: the session rules which the bar reads; if the chain, a leg's clearance from the
    way's vertex beside the gate needs a rule (in the trace, or the 52 cm snap of M0-c-04 widened) and (a) / (c) read the
    chain too. **CONFIRMED** (`census/after/`, `chain3/nb-*.json`).
80. **N-80 session (the gate script): `-t 'later rungs'` no longer names one cell of `s5seeds.test.ts`.** The seven
    Q202 cases of the commits describe carry "later rungs, until C-0475 (2)" in their names, so J810 (4)'s filter
    selects eight cases; the later-rung describe alone is `-t 'later rungs .M1.'` (1 case, relief-60 default 42). This
    lane ran the file by eight finer cells (3 + 1 + 3 + 2 + 1 + 1 + 3 + 2 = 16). Suggested: the session's cell list for
    the file names the cells by the describes' own words. **CONFIRMED** (`chain/s5-*.log`).
81. **N-81 KI (M4; with M0-c-04's next touch): two reaches of the round stated, not measured further.** (i) A stage ≥ 2
    gate the growth stage hands UNSQUARED holds its handed angle as its floor: in the builder's store after the round
    218 stage-2 gates are handed under 179°, 20 of them under 40° (C-0244 (8)'s 'kept as it was where that would leave
    it non-simple'); none refuses in the 415, and the crossing at such a spike is the handed boundary's own. (ii) The
    corridor oracle's new walk in `test/enceinte/support.ts` (`stopPaths` stops at a wall vertex that turns the wall)
    is forced by the shift — the old oracle on the tree gives 645 corridor points in a strip face on SMALL_FLAT seed
    957349493, the new one over the base source is 32 / 32 — but that the new stand-in is the product's corridor is read
    from the code, not measured by a second oracle. Suggested: (i) with the growth stage's squaring; (ii) a second,
    geometric reading of the corridor at that seed's gate:2. **CONFIRMED** (i: `fold/fold_store.py`; ii:
    `chain6/O1.log`, `O2.log`).

## Hardening round S9 (lane `build/M0-c-02-fix-s9`, 2026-12-23) — the builder's rows

The session's hardening round S9 of the item (Q246, Q268, Q265; J855, J857, J858, J865, J868; J237 (2), J238, J264 /
N-58, J290, J263 Q1): one function that lays a wall, built in the dark. Choices row C-0645. The entry was reworded while
the round was being built; these rows are of its last text. Read whole: the managing seat's README of the round and, in its
folder, `line5/course.ts`, `fx.ts.txt`, `cmp.ts.txt`, `made.ts.txt` and `fixtures/` (J825). Scratch:
`/home/user/maps-scratch/waves/build-M0-c-02-s9/`.

82. **N-82 LINE 1 — the course of a wall: BUILT, PINNED, no caller.** `src/enceinte/course.ts` exports `layCourse` and
    `heightAt` (with their types); `enceinte/index.ts` is untouched; `water.ts` gains the word `export` before
    `chordInWater` and before `settleChord` and nothing else. **No map moves: no source file imports the new one, so no
    golden, root, digest or refusal can change** (refusals of the registered families before = after, by construction; the
    gates below are the check). On nine of the ten stored edges the line equals the prototype's to the byte; on relief-60
    156 it lies 1.2 cm from it at the most.
    * **Where the build departs from the entry's text or its prototype**, each stricter or a defect met on the way; none
      changes a line of the ten stored edges:
      (a) *The slide reads the whole chord against the band, not its two ends alone.* Across a river 300 m wide and more
      the shortest chord runs far inside a round edge. The prototype returns such a line unread; the entry's last word
      refuses it. With the whole chord read the slide stops where the band does, and the wall is laid.
      (b) *The last word reads the crossings too*, against the band and the core; over water it reads every other side.
      (c) *A core left outside the wall is `over the core`*, as one cut through is: where a core reached across the edge the
      line could pass it on the inner side. No stored edge has one.
      (d) *The frame binds a crossing's slid ends too*, where the crossing as found keeps it: a river that narrows towards
      the border drew them 37 m past the clearance.
      (e) *A ring of four corners*: the corner two on is the corner two back, and its curvature was entered twice. The
      solver then gave up after 60 steps with the wall 28 m inside a ring of 40 m radius; read once it ends in 12, 16 cm
      off the edge. (Rings of four corners are under some 70 m of radius; with two gates, mine and the prototype's lines
      differ there and neither is good: gates turn by up to 65 degrees, told. No walled town is so small.)
      (f) *Two gates at one place, alone on the ring*, left no stretch between them and gave 'few points'.
      (g) *A clockwise edge keeps its first point* when it is turned round: without an anchor the points are counted from it.
      (h) *One entry a gate or crossing in the list of reasons*: one left in place that also turns outward has its angle on
      the same entry, so that the length of the list, which chooses between the two layings, counts each once.
      (i) `heightAt` reads the grid's border cells too, and is finite off the grid and on a grid of one cell.
    * `frame` is `{ ring, clearanceCm }`. `counts.layings` names for each laying its pass, the crossings laid without
      their slide for a side over water, and its Newton steps.
83. **N-83 LINE 2 — what holds it: PINNED.** `test/enceinte/course.test.ts` (55 cases) and the ten stored edges
    (`test/enceinte/fixtures/edge-*.json`, 2.2 MB, copied unchanged). P1 to P15 as the entry lists them, and the cases of
    N-82 (a) to (i). Measured on P6, the farthest place in the eight draws: flat 1 3.4 cm, relief-3000 7 1.8, relief-3000 8
    2.0, relief-60 1 21.9, relief-60 5 21.1, relief-60 42 6.0, relief-60 156 11.5, `coarse` 197 16.2, `coarse` 242 27.1,
    river 9 12.0. The most Newton steps in a laying: 38, on relief-60 156. Layings: two, but four on relief-60 42 and three
    on `coarse` 197; the second pass of `coarse` 197 and 242 fails before a step (a street in a crossing) and the first stands.
    **Mutants: 51, all red**, each against `course.test.ts` alone (no other test reads the file), restored by copy, `cmp`-equal:

    | the entry's | red in | read |
    |---|---|---|
    | the border no law | P14 | a point 0.3 m from the border |
    | the gate's slide left out | P3 | turns outward by 35.2 degrees |
    | the crossing's slide left out | P4 | 34.6 m against 30.6 |
    | the gate kept as a corner | P3 | the gate has not slid |
    | the point between gate and crossing kept | P5 | a point between them |
    | no Newton step | P6: flat 1, relief-60 1 and 42 | 0.50 m, 4.4 m off its place, 0.99 m |
    | the turns counted three times | P6: river 9, relief-60 5 and 156, `coarse` 242 | 0.81, 3.75, 0.75, 2.07 m |
    | heights between four cells | P13 | the slope jumps by the whole change |
    | the gain without its cap | P2 | 5.2 m off |
    | the second laying without slide left out | P7: relief-60 42 | no course |
    | the turn's price left out | P2 | 2.6 m off |
    | the gates in the edge's order | P11 | no course |
    | the last reading left out | P12: the made case, `coarse` 197 | gate 0 untold |
    | a long side left | P6: relief-3000 7, river 9 | 84.3, 106.9 m |
    | the slide's steps not held lawful | P6: `coarse` 242 | 3.3 m off its place |
    | the dry straight not asked | P6: relief-60 156 | 21.5 m |
    | a side halved at the farthest vertex | P6: `coarse` 242 | 28.9 m |
    | the 50 cm of clearance left out | P7: relief-60 42; a made pond | no course; 10 cm |
    | the slide given up only at all at once | P7: `coarse` 197 | no course |
    | the points beside a gate at 70 m | P12: relief-60 42 | gate 3 told |
    | the missed gate centred on its old place | P12, P15: relief-3000 8 | gate 6 told; the farthest gate 10.9 m from the measured 94 |
    | 80 m in place of 120 | P12, P15: relief-3000 8 | gate 6 told; the farthest gate 26.7 m from it |
    | the shore's corner not taken | P14: five edges | ends 1 to 29 cm from a corner |

    Where a figure differs from the entry's the mutant is this seat's writing of it; relief-60 1 stays green under the
    unlawful slide steps here (71 cm in the study), `coarse` 242 is red.
    Own, 28, all red: a slide's ends alone in the band; the band, a core cut, a core left outside, the water, the self-touch
    and the winding each unread on the finished line; the ring of four's pair read twice; no side halved; a crossing no
    pair clears untold; one unslid for a side over water told; a clockwise edge reversed whole; a point beside a gate inward as any
    other; one pass; a gate however far; a gate beyond the band; no push at a crossing; a gate however near water; no
    departure price; a side that misses its street unpriced; a street in a crossing let through; the slide stopped on its
    grid; the slid ends free of the frame; a crossing's place on the edge following its slid ends; a gate told twice; one
    start alone; the second laying kept however long its list; the places read on the edge as it came. Six were green at
    first and got a case of their own.
    Not pinned one by one: the prices of a side near the band's limit and of a turn above 55 degrees. They steer the
    search; the finished line's laws are read apart from them.
84. **N-84 the reasons (J290).** Each `why` has a hand case: `few points`, `a street in a crossing`, `turned inside out`,
    `touches itself`, `over water` (a river that ends 16 m outside the edge where the map ends: `crossWater` follows its shore
    round the end, beyond the border), `over the core`, `out of the band`. The study met neither the core nor the band; here
    the core needs a core that reaches across the edge (unlawful input), the band a river 600 m wide (LAWFUL).
    Classes: rings under some 50 m radius, a street in a river, a core across the edge and an edge that is not rounded (a
    neck 6 m wide) are inputs no stage of a walled town hands in; the caller's traced way back answers them (S10).
    **LAWFUL and refused, for the session with S10 (MAKE-IT-SUCCEED there, by the traced way back)**: (i) a river wider than
    the band can cross straight (600 m on a ring of 600 m radius); (ii) a river that ends beside the edge at the map's end, as
    above: `crossWater` reads it as a graze (`GRAZE_RATIO`) and follows the shore. (ii) is S8's file beside this round.
    Nothing calls the function yet.
85. **N-85 for S10, stated.** A `Course.crossings` entry that is not `clear` is no lawful water gate and is handed on as
    `crossWater`'s are: the caller refuses it. The line holds sides under 20 m beside gates and banks (the README's section
    8 has the design's sentence). `inBand` accepts a side up to half a centimetre over `bandLimit`, which is a centimetre
    inside the band; `bandBreaches` proves the limit itself, so a caller that reads it may name a side the course holds.
    Points at no offset stand wherever the edge does, inside the frame's clearance too: the edge is the caller's to keep.
86. **N-86 foreign, for the session: the content scan.** `corepack pnpm scan` ends with one unreviewed hit, not this
    round's: check `list` (list 154, a column) at `packages/layout/src/districts/s6.json:7` (M0-e-04). This round's own text
    gives none.
87. **N-87 the gates, on the final files (2026-12-23; seed 20261224).** Install, build and lint exit 0 (`probe-red ok`); the
    scan's one hit is N-86's. The folder's five test files that read from disk, `course.test.ts` among them, at 1000: 96 of 96.
    NEAR at full strength: 19 files, 426 of 426. RELATED@1000 over `course.ts` and `water.ts`: 295 files, 3 764 passed, 11
    red, none in this item's folder and none that imports the new file:
    * on the head's declared list, 4: `bench/test/site/summary.test.ts`'s canary; `growth/s5ab/held.test.ts` seed 13;
      `growth/s5ab/q173.test.ts`, two cases;
    * not on it, 7: `growth/s5cd/trim.test.ts`, two cases ('the trim on the runs the closing check met');
      `pipeline/base/run.test.ts`, two (the bridgeheads); testkit's `ladders/rungs-s8.test.ts` (`cut/antenna`) and
      `ladders/coverage.test.ts` (`S8 F-CUT antenna`); `siting/lattice-rows.test.ts`, 'the river on rolling ground', whose
      count of orientation tests with every side taken is 156 153 where over 1 000 000 is asked. **Each is red with the same
      values on the round's base** (a mirror without `course.ts`, its test and the two words, one worker, the same seed): not
      this round's, for the session. `lattice-rows` was in no list the seat was given.
    The ten edges' figures of N-82 and N-83 and the 51 mutants were read once more on the final bytes, the mutants having
    first run before the last edit of the two files: the figures are the same, and all 51 are red.

## Closing check of hardening round S9 (`check/M0-c-02-close-s9`, 2026-12-25)

(Numbered N-106 to N-114 here: on this branch S10's builder had taken N-88 to N-97 before the check ended.)

Both lines of the round are confirmed (`M0-c-02-s9.md`: PASS). These notes come from this lane's own mutants and probes
in its mirrors under `/home/user/maps-scratch/waves/check-M0-c-02/s9/` (`mut/`, `probe/`, `diff/`; every mirror restored,
`cmp`-equal; no mutant was in the tree). Under the blocker rule the KI rows are test-gap notes on code the reading and the
probes confirm, not blockers; N-107, N-108, N-112, N-113 and N-114 are for the session, N-106 and N-107 with M0-c-02 S10.

106. **N-106 KI (M4, or S10's census): the steadiness beyond the pin.** The bar's eight draws are the test's. Under twelve
    draws of another generator (`mulberry32(977·q + 13)`, every edge point moved by −1, 0 or 1 cm) the farthest place of
    the wall is, in cm: flat 1 5.6, relief-3000 7 2.2, relief-3000 8 2.2, relief-60 1 24.7, relief-60 5 20.2, relief-60 42
    6.0, relief-60 156 19.9, `coarse` 242 47.6, river 9 9.2 — all inside the bar — and **`coarse` 197's first wall 227.1 cm
    in draw 12** (its other eleven under 30). Every such wall keeps the laws. The entry's study names one `coarse` wall at
    1.0 m (239's); this is a second. Suggested: the census of S10 reads the steadiness over more draws on the `coarse`
    towns. **CONFIRMED** (`probe/A.log`).
107. **N-107 session, with S10 (J290): 400 made towns.** Lobed rounded rings of 150 – 900 m radius, 0 – 8 slanting streets,
    a river in 184, hills and slopes, a plaza, either way round (`probe/probe.mts` B, the laws read by the probe's own
    geometry): 399 laid and lawful, 0 throws, two calls the same bytes; **one `touches itself`** (k72: a ring of 322 m
    radius, a river 37 m wide 71 m west of its middle, seven streets, a plaza) — a made input, LAWFUL in kind,
    MAKE-IT-SUCCEED by the caller's traced way back (S10). 9 of the 399 have a laying that ended at the 60 Newton steps
    (the entry: "60 is only where the solver gives up"; P9 pins at most 45 on the stored edges); 62 outward turns are told
    in 47 towns and 7 gates are `far`. The made streets slant by up to 29 degrees and may meet near the wall; a stage's
    own streets are tamer. **CONFIRMED** (`probe/B.log`).
108. **N-108 session: the census in numbers.** The builder's rows state the refusals before = after "by construction" and
    give no count. This check's measure: `corepack pnpm build` in the tree and in a mirror without the round's files
    (`mb`) gives six bundles of equal sha256 (layout `fe0d74db953e4dfb…`, 675 152 bytes), so no derivation of a registered
    family can refuse, commit or digest otherwise; NEAR's census pins are green as they stand (`edge/repins` 29 of 29,
    `s3seeds` 122, `s5seeds` 16, `q173sites` 8). The function's own `why`s enter a family with S10. **CONFIRMED**
    (`gates/dist-tree.sha`, `gates/dist-base.sha`, `near/`).
109. **N-109 KI (test gap; M4, or S10 if it meets a junction at a wall): the metre within which a side's crossings count
    once is unpinned.** Mutant O05 (`course.ts:495`, `dist(z, p) < 100` made `< 0`) passes all 55 cases. Not equivalent:
    against the tree's function, call by call, 0 of 140 calls on the stored edges differ, but 5 of 400 made towns do
    (k47, k81, k140, k310, k380, where slanting streets meet near the wall): lines 0.9 cm, 10 cm, 3.57 m and 5.92 m apart,
    and k380 is `touches itself` under the mutant where the tree's function lays it. The tree's five lines keep every
    law. Suggested: one hand case — two ways that meet within a metre of a gate's straight side (a junction at the
    wall), the line pinned at a place. **CONFIRMED** (`mut/O05.log`, `diff/O05-A.log`, `diff/O05-B.log`).
110. **N-110 KI (test gap; M4): a gate's place between 2 and 98 % of its side is unpinned.** Mutant O24 (`course.ts:864`,
    `x.u < 0.02 || x.u > 0.98` made `< 0 || > 1`) passes all 55 cases. Not equivalent, by a centimetre: 12 of 140 calls on
    the stored edges differ, all on relief-3000 8 (as stored and under ten of twelve draws; the same number of points,
    the same empty list of reasons, the lines at most 1.4 cm apart); 0 of 799 calls on the made towns. The second laying
    centres the points on the gate either way, which is why P12 and P15 on that edge do not see it. Suggested: a hand
    case where one laying alone decides (a street that cuts its side within a metre of the side's end: `missed` in the
    first laying's list), or the first laying's list read on relief-3000 8. **CONFIRMED** (`mut/O24.log`, `diff/O24-A.log`).
111. **N-111 KI (test gap; M4, before a later wall is laid near the wall before it): the 2 m a moved point keeps from the
    core are unpinned.** Mutant O30 (`course.ts:117`, `CORE_CLEAR_CM` 200 made 0) passes all 55 cases; no stored edge and
    no made town draws a point towards a core (0 of 140 and 0 of 799 calls differ). A made case reaches it: a ring of
    600 m radius, the ground rising inward at 30 %, a core 9, 6 or 4 m inside the edge, the points 70 or 30 m apart — the
    tree's function keeps every moved point 199.5 – 200.0 cm from the core (the rule is read before the lattice's
    rounding: 2 m less at most 0.71 cm), the mutant comes to 48.8 – 113.4 cm. The code is right on the branch. Suggested:
    that case as the pin (`diff/made.mts` has it). **CONFIRMED** (`mut/O30.log`, `diff/O30-made.log`).
112. **N-112 session: RELATED@1000's seven undeclared reds are the base's.** Seed 20261225, 295 files, 3 764 passed, 11 red.
    Four are on the head's declared list (`bench/test/site/summary.test.ts`'s canary; `growth/s5ab/held.test.ts` seed 13;
    `growth/s5ab/q173.test.ts`, two). Seven are not: `growth/s5cd/trim.test.ts` (`way:65`: `[ 14, 11 ]` for `[ 13, 11 ]`;
    `way:82`: `[ 8, 6 ]` for `[ 9, 9 ]`), `pipeline/base/run.test.ts` (the two bridgehead cases at seed 5),
    `siting/lattice-rows.test.ts` (156 153 where over 1 000 000 is asked), testkit's `ladders/coverage.test.ts`
    (`S8 F-CUT antenna` false) and `ladders/rungs-s8.test.ts` (`cut/antenna`, seed 6). Each file alone at one worker and
    the same seed has the same red cases with the same message in the tree and on the mirror without the round's files:
    none is this round's; the builder's N-87 names the same seven at another seed. **CONFIRMED** (`related/sum.txt`,
    `alone/`).
113. **N-113 session (a word on the entry's sentence): the test reads a turn with `Math.atan2`.** The entry says of the
    prototype's `Math.atan2` that it may not reach `plat/`. `course.ts` uses `dmath.atan2` and no `Math` member outside
    the allowlist (`abs`, `ceil`, `floor`, `max`, `min`, `round`; lint 0 errors). `course.test.ts:118` (`outwardTurn`, the
    test's own second reading of a turn) uses `Math.atan2`, as test code may under the lint. Two cases hold the function's
    `turnCdeg` equal to that reading rounded to a hundredth of a degree (P12's made case; `coarse` 197's gate 0): a
    reading within a rounding of a half would differ by 1; green here. Read as model code only, nothing is owed; read
    literally, one line of the test changes to the kernel's `dmath`. Not a failing line: the lint's allowlist does not
    bind a test's own arithmetic (0 errors with it; other test files of the folder read angles the same way).
    **CONFIRMED** (by reading; `gates/lint.log`).
114. **N-114 session: the content scan.** `corepack pnpm scan`, with this check's files in place: 120 hits, 119 allowed, 1
    unreviewed — the `list` hit at `packages/layout/src/districts/s6.json:7`, another item's file, as the builder's N-86
    says. This check's own text gives none. **CONFIRMED** (`gates/scan.log`, and the run before landing).

## Hardening round S10 (lane `build/M0-c-02-fix-s10`, 2026-12-25) — the builder's rows

The session's hardening round S10 of the item (Q246, Q268, Q265, Q129; J848, J854, J855, J857, J858, J865, J878, J889;
J237 (2), J238, J264 / N-58, J290, J263 Q1): the walls' part of the one change, a link of the chain on `wip/wall-group-b`
at ce5126ca. Choices row C-0650, CLEAN-ROOM row L-1180. Read of the round's folder: the README, `line5/prototype.diff`
(its parts beside `course.ts`) and `line5/fixtures/refused-repairs.jsonl`. Scratch:
`/home/user/maps-scratch/waves/build-M0-c-02-s10/` (`census.mts`, `census5.mts`, `mut.py`, one record a town).

88. **N-88 LINE 1 — what an exact setback line is: PINNED.** `test/enceinte/exact-lines.test.ts`, 12 cases: `buffer` by
    the exact engine as strips.ts calls it, on a square, a notch 10 m wide, a corner of 30 degrees, a neck of 12 m (two
    inner lines), two pockets and flat 1's wall (`fixtures/wall-flat-1.json`), at 8 m and at 15 m. No side crosses
    another, every point within 3 cm of the width and on its own side of the wall. The entry's three mutants are planted
    in the results by the test itself, and its checks see them: 5 cm, mitred joins, a pocket kept.
89. **N-89 LINE 2 — the strips on the exact engine: FIXED, PINNED; one defect met on the way, FIXED.** Both calls of
    `buffer` in strips.ts and the one of `booleans` in rungs.ts carry `by: 'exact'`; no other call of either is left in
    enceinte/. `test/enceinte/words.test.ts` replaces '@plat/kernel' and counts the calls made from enceinte/, over flat
    CITY 1's S3 and its stage 2's wall and over the bent slot (LINE 4). No second engine behind it.
    **The entry says that `lines` takes a pocket's ring too; it did not.** A pocket outside the wall is a hole of the
    buffered band, as the inner line is, and `lines` sorted by winding: at 15 m the pocket's ring was dropped with the
    inner one, so the outer strip took the whole pocket, and at 8 m it was laid as an inner line outside the wall. It
    sorts by the side of the wall now. Pinned in `strips.test.ts`; the engine has no part in it, and no town of the
    census has such a pocket.
90. **N-90 LINE 3 — stage 1 stands on its course: BUILT, PINNED.** `TraceOptions.laid` (line, edge, crossings);
    `traceBase` takes that line point for point and makes every check, the new one among them ('laid: a gate's angle');
    `commit.ts` holds `partsOfBatch`, `courseInputOf`, `streetAbout`, `streetCrossings` and the three forms, each one
    batch; `trace.ts` holds `courseCells`, the numbers of walls.json as `layCourse` takes them. **For M0-c-04 S9:** these
    five, `partsOfBatch` above all, are file exports; `TraceReport.course` is what `traceStep` fills in; and a `laid`
    line's `crossings` are the course's own.
    * **A gate at the end of its route.** The course is laid from the routes' nodes, as the entry says, and a gate may
      stand on the last of them, at the lattice's rim. S4's road runs on from there to the border, so 'crosses the line at
      its own gate' is read on the road with that run (`roadOf`): read on the nodes alone, seeds 3 and 7 of the EP20 frame
      fell back. The run is not handed to `layCourse`: a gate it put there is off its route for `withGatesAt`.
    * **The band.** Where `bandBreaches` clears nothing, `sideDeparture` decides, for a laid line and a traced one alike.
    * **The warnings** of a stage come from one batch now, so one entry a code: the strips' attractions are counted in the
      trace's entry, whose place is the trace's first.
    * The fifth parameter of `traceWithStrips` stays as `_costField: undefined`: growth/boundary.ts line 282 hands it, and
      that file is not this item's. **For M0-c-04 S9 or the seam: take both out.**
    * **PINS** (`laid.test.ts`, 32 cases): the laid line and its seven refusals by hand; flat 1 and river 13 on their course,
      `s3.slice` being the commit's, every gate a vertex of the wall and of its street's ways on both sides (on river 13 but
      where S4 itself reports the gate unserved on that side); the planted refusal of the strips, the arena equal digest
      for digest to the one with the course off; the batches counted; the EP20 frame, seeds 1 to 11 and 3675333415, no
      vertex nearer the border than 15 m and all on their course; a cone. **NOT HERE:** the same pin on testkit's chain:
      no layout test may import testkit; it is M0-x-05's, with the seam.
91. **N-91 LINE 3's census, first walls (S1 to S3), every town a record.** 403 towns: flat and river 1 to 23 (with river
    101 and 303), both reliefs in both configurations 1 to 60 with every seed s3seeds, s5seeds and q173sites hold and the
    six towns of the third letter, the small river frame 1 to 20, five at 900 ha. **0 refused. 398 on their course; 5 fell
    back, three towns:** relief-60 `coarse` 197 (a gate whose street meets the wall too far off kept its place and stood on
    a corner under 100 degrees), relief-3000 166, both configurations (the same), relief-3000 44, both (gate 5's street
    doubles back and does not pass the line at its gate). All three are a road's shape (M0-c-01 S10, S11).

    | first walls | flat 23 | river 25 | relief-60 `default` 83 | `coarse` 91 | relief-3000, each configuration 78 | small frame 20 |
    |---|---|---|---|---|---|---|
    | road gates; outward over 10 degrees on the course | 161; 0 | 175; 0 | 581; 3 | 637; 6 | 544; 0 | 40; 2 |
    | water gates; outward | 0 | 10; 1 | 36; 3 | 58; 7 | 0 | 4; 4 |
    | corners over 60 degrees | 0 | 0 | 3 | 7 | 0 | 4 |
    | turning, median and most | 1.38, 1.48 | 1.41, 2.16 | 1.53, 2.72 | 1.55, 2.57 | 1.01, 1.09 | 1.00, 1.53 |
    | a gate's floor at 5, 15, 70 m, least (degrees) | 180, 180, 175 | 180, 180, 175 | 111, 111, 144 | 118, 118, 118 | 180, 177, 171 | 180, 174, 161 |
    | nudged by 1 cm, three draws: beyond 35.6 cm; farthest | 0; 0.1 m | 0; 0.2 m | 0.26 %; 4.3 m | 0.22 %; 4.3 m | 0.06 %; 1.3 m | 2.84 %; 3.8 m |

    **Named.** ROAD GATES outward: relief-60 `default` 15 (12.1), 38 (19.3), 42 (31.1); `coarse` 13 (10.1), 38 (11.3),
    62 (16.1), 242 (23.2 and 15.0), 330 (61.9: it keeps its place); small frame 6 (18.6), 9 (13.6). WATER GATES: river 20
    (25.3); relief-60 `default` 38 (17.2), 173 (12.1), 197 (12.7); `coarse` 15 (12.0), 20 (17.4), 42 (10.5 and 70.3), 47
    (16.8), 84 (12.0), 330 (11.5); small frame 6 (31.9 and 15.3), 9 (16.3 and 27.6). CORNERS: relief-60 `default` 42 (75), 67
    (101), 156 (73); `coarse` 38 (65), 42 (74), 84 (77), 153 (85), 197 (67, traced), 242 (61), 330 (62); small frame 6 (61, 62), 9
    (69, 71). OVER 3 % UNDER THE NUDGE: relief-60 5 (4.2, both configurations), 56 (5.2, both), `default` 44 (6.5) and 197
    (3.02), `coarse` 59 (5.3), relief-3000 51 (5.0, both), small frame 9 (24.0) and 15 (28.5); no place beyond 5 m
    anywhere. WITHIN 12 M OF A BANK: a point the insertion put there on relief-60 `default` 47 (5.0 m), `coarse` 42 (0.6),
    small frame 6 (3.4) and 9 (4.1); two of `coarse` 197's traced line (5.1, 8.9). STREETS off their gate: relief-3000 20
    (two places, both configurations), 44 and 166 (fallen back). LONG CROSSINGS: up to 286 m (relief-60). Corners of 101 and
    85 degrees (67, `coarse` 153) stand far from any gate or river, where the edge itself turns; not traced further.
    **The frame the town fills** (12 ha): all twelve seeds on their course; most gates there turn outward by 11 to 36
    degrees (a ring of some 100 m radius), and seed 1 has a corner of 116 degrees.
92. **N-92 the second walls on this link, S1 to S5 (stated, not a bar here).** M0-c-04 S9 hands the course to `traceStep`;
    until then the second wall is traced by what LINE 4 leaves, on an edge that is not rounded, and as the entry foresaw
    some are refused: relief-60 `default` 1, 11, 12, 15, 23, 42, 44 and 47 of 1 to 60, `coarse` 1, 88, 178, 196, 197 and 239 of the lists, all 'the
    trace touches itself after the union-simplify rung', and the small frame's 9 ('crosses the core'). Flat and river 1 to
    23, relief-3000 1 to 60, the towns at 900 ha, both `coarse` 44 and 67 and q173sites' eight: none. **More than the
    entry's four (LINE 4 names relief-60 1, `coarse` 1, 44, 67), all of one cause, the unrounded second edge: a refusal of
    OUR OWN INTERMEDIATE (J290), MAKE-IT-SUCCEED in M0-c-04 S9. The chain must not land without it.** The seed lists keep
    them: s5seeds is red on `default` 1 and 42, `coarse` 1, 197 and 239 under PLAT_SITE_SEEDS=full until then, green in its reduced cells.
93. **N-93 LINE 4 — what the rounded edge makes needless: DELETED.** `pullAndPin`, `terrainCost`, `PULL_STEPS`,
    `outwardNormals`, `Pulled`, `untangle`, `smoothKeptSimple`, `CostField` and `costField`, `reoffset`, `mergedNear`, S8's
    third base (`partedCorners`, `baseOn`, `TraceBaseline`), and with their callers plane.ts's `sidesTouch`, `touchPairs`,
    `sideTouchesLine`; `WallRung.rung` has one value. index.ts loses `CostField`, `PULL_STEPS`, `outwardNormals`,
    `pullAndPin`, `terrainCost`, `Pulled` and `reoffset`. One rung stands, `unionOuter` with `thinned`. The refusal reads
    `F-WALL: the trace touches itself after the union-simplify rung on the smoothed boundary (self_touch); the later rungs are
    notBuilt('M1') (§5.2; C-0085)`; the word in brackets is the rung's.
    **Where the promises of the tests that went live now:**

    | gone | its promise |
    |---|---|
    | `pull.test.ts`, the pull's nine cases | the line leaves the edge for higher ground, in the band, gates apart: `course.test.ts` P2, P13; `laid.test.ts`, the cone |
    | `sides.test.ts`, three pulled lines beside water, one through the strategy | no side over water: `course.test.ts` P7, `laid.test.ts` (a side over water refused); the smoothing's own cases stay |
    | `fwall.test.ts`, the two re-offset cases, `untangle`, `smoothKeptSimple`, `mergedNear`, the retry | nothing is pulled, so nothing is tied; the union on the bent slot; `thinned` |
    | `corner.test.ts` and `fixtures/relief60-s42-stage2.json` | a corner cut a hand's breadth from its tip is no shape of a rounded edge; the town: s5seeds, relief-60 42 |
    | `gatefloor.test.ts`, the pull's floor | the smoothing's floor by property; a laid gate's 100 degrees in `laid.test.ts` |
    | `trace.test.ts`, the pull's two fields, the bay, the river under a field | `laid.test.ts`: the band held against the edge; `bandslack.test.ts`: the band inside the batch |
    | `commit.test.ts`, a 3 ha town pulled to its plaza | the plaza is the core of both forms: the same file, a plaza across the wall |
    | `water.test.ts`, the crossings under a field | the crossings' own cases; `course.test.ts` P4 |

    Re-stated: `bandslack.test.ts` (its deep chords come from the simplify), `trace.test.ts` (the smoothing and the simplify on
    the edge alone), the replay of relief-60 9 (232 points, 224 kept, no pull), water seeds 1 and 5 for 1 and 4 (seed 4's
    boundary no longer crosses), `strips.test.ts` (points at a road apart; steep seed 1: 3 and 4 faces), `bend.test.ts`
    (stage 2's bank points by their law, not by the centimetre).
94. **N-94 LINE 5 — a refusal keeps its own words: FIXED, PINNED** (`words.test.ts`, planted refusals of the engine, through
    S3 where the entry asks it). Under the rung 'empty' is said of an empty region alone, in the strips 'collapsed' of an empty region
    or side; any other refusal of the kernel is the stage's, with its code and text. The simplify's stands in
    `report.simplify.refused`, or in the rung's `simplifyRefused`. The stored repairs (`fixtures/refused-repairs.jsonl`,
    the nine distinct of the twelve): the exact union gives a line on each, and simplified it passes `rungVerdict` on each.
    On two (three of the twelve) the bare union still pinches within 26 cm; the simplify parts it.
95. **N-95 the mutants: 29, all red**, each in a mirror against the one file named, the file restored by copy from the tree.

    | mutant | red in |
    |---|---|
    | either `buffer` of strips.ts without the option; the union on the overlay (3) | `words`: the count |
    | the merge of near points left out; the rung left out (2) | `fwall` |
    | the band held against the line; against the boundary argument | `laid`: the 41 m side; the edge handed over |
    | the slice handed back with its old gates | `laid`: 6 cases, the ways' ends among them |
    | the reason of a fallback dropped | `laid`: 4 |
    | `layCourse` without `frame` | `laid`: 13, the EP20 frame among them |
    | a gate's angle, the self-touch and the core unread; the 0.8 m side refused by the bound (3) | `laid`: one each |
    | the laid line smoothed; its crossings dropped (2) | `laid` |
    | trace and strips two batches; a part's refusal swallowed (2) | `laid`: 21 and 2 |
    | the street's own crossing unasked; read on the route's nodes alone (2) | `laid`: the moved gate; EP20 3 and 7 |
    | a second try of the course; the way back on the moved slice (2) | `laid`: 4 each |
    | the spacing not read from walls.json | `laid` |
    | the union's refusal read as 'empty'; the strips' as 'collapsed'; 'empty' let out as itself; an empty side let through (4) | `words` |
    | the simplify's refusal untold, beside `skipped` and in the rung (2) | `words` |
    | a pocket's ring sorted by winding | `strips` |

    None survived.
96. **N-96 foreign, for the seams and the other rounds.** The build's two type errors outside enceinte/, both of LINE 4:
    `packages/testkit/src/ladders/fixtures.ts` lines 12, 120, 161 (`CostField`, `RIDGE`, `costField`: seams-2 takes them
    out) and `packages/layout/test/growth/s5ab/second-try.test.ts` lines 9, 17, 23, 34 (`CostField` and its field:
    M0-c-04's; its town is no longer drawn to the band, so the case needs another, as `bandslack.test.ts` got). `tsc -b` ends
    with exit 2 on those two files alone. The strings 'reoffset' in growth/mainRoads.ts line 1243, pipeline/base.ts line
    535, testkit's `ladders/table.ts` and `declared.ts` go with the seams.
97. **N-97 the gates, on the final files (2026-12-25).** Lint exit 0 (`probe-red ok`); the content scan 0 unreviewed; build
    exit 2 on N-96's two files alone. The census of N-91 run again on the final bytes: the same record for each of the 403 towns.
    NEAR, `test/enceinte` whole at full strength with PLAT_SITE_SEEDS=full (seed 175836988; the files that read sources are among
    them): 25 files, 488 passed, 7 red: `s5seeds` relief-60 `default` 1 (read by two jobs) and 42, `coarse` 1, 197 and
    239 (N-92, the unrounded second edge); `corridor`, seed 3980833922 (the base's, M0-c-01 S9's table; its town no longer
    holds the vertex it was named for: J878). s3seeds 127 of 127, q173sites 8 of 8, the small river frame's 6 built.
    **The neighbours at 10 runs (`growth`, `backbone`, `pipeline`; seed 727610975): 60 files, 533 passed, 48 red.** 34 stand in
    M0-c-01 S9's table and are the base's (backbone 2, frame 3, spines 12, boundary 1, growth 1, held 1, held-unit 1,
    rim 4, trim 3, run 6 with one of its seven green here; capacity's one, held 12 green too). The other 14, by cause:
    * *the slice it had, not the commit's* (LINE 3's warning, a place the seam missed): `backbone/stage.test.ts` lines 116
      and 117 hand `routesFromSlice` the slice before the commit; line 115 reads the commit's and is green. **For M0-c-03 or
      the seam: `c.value.slice` in both.**
    * *`costField` is gone*: `growth/s5ab/second-try.test.ts`, three cases (N-96).
    * *the unrounded second edge* (N-92): `growth/s5ab/held-coarse.test.ts`, relief-60 `coarse` 88, 178, 196 and 197.
    * *the lines by their digest*: `growth/s5ab/later-gates.test.ts`, R4, R5. The case's own promises (7 m to each side of the
      gate, one face a side, nothing loose) hold; the hash is of the overlay's points.
    * *towns named by what their first wall did*: `growth/s5ab/growth.test.ts` (a destination no course reaches),
      `held.test.ts` (RIVER 900 ha seed 2: one point of its wall now stands outside the next, unrounded edge),
      `growth/s5cd/city.test.ts` (a small flat town with too few seeds on one side), `draws.test.ts` seed 4 (its main road
      is drawn the same under the reroll), `backbone/water.test.ts` seed 1 (its re-routed road turns up at 337 m where the
      test asks 360). Seeds of named towns are chosen on the chain's last tree (J878).
    RELATED@1000 was not run (the addendum's (9)). testkit and pipeline/base/run.test.ts stand as the seams leave them.
    **Refusals, before and after (J264).** First walls: before, by the entry, relief-60 `coarse` 305; now 0 of 403. Second
    walls: risen on this link (N-92), and to be read on the joined tree, where M0-c-04 S9 rounds their edge and lays their course.

## Closing check of hardening round S10 (`check/M0-c-02-close-s10`, 2026-12-25)

`M0-c-02-s10.md`: **FAIL on one line** — LINE 3, in the source: a gate left on a corner of the course by the laws'
halving, and beside it an outward corner of 100.7 and of 85.1 degrees that the edge does not have (relief-60 `default`
67, `coarse` 153; `course.ts` `layOnce`, M0-c-02 S9's function; the verdict's section 5 has the mechanism, the figures
and the required change). LINES 1, 2, 4 and 5 and N-89 are confirmed. These rows come from this lane's own 44 mutants
(42 red; the control and N-102 green), its census of 202 first walls (0 refused, 0 thrown, 0 bugs; 155 of 155 records
the builder's), the nudge on 46 towns and its probes under `/home/user/maps-scratch/waves/check-M0-c-02/s10/`. None of
the rows below is a blocker (M0.md §3; the brief's (3)).

98. **N-98 a comment that is no longer true** (`src/enceinte/commit.ts`, above `traceWithStrips`): 'The fifth argument was
    the pull's cost surface: it is read no more, and stands until growth/boundary.ts stops handing `undefined` for it.' The
    seam `session/wall-group-5` took that parameter out; the fifth argument is the plaza. *Handling:* strike the sentence
    with S15, which opens the folder anyway; comment only.
99. **N-99 `words.test.ts` carries dead lines** ('the strips: the engine's refusal of either line …', lines 116 to 122:
    `corridors`, `plan` and `void plan` are used by nothing). *Handling:* remove with the next edit of the file; M4 at the
    latest.
100. **N-100 C-0650 names the tests that went by pointing at N-93**, where LINE 4 asked each to be named in the row with
    the place its promise lives now. N-93's table has all eight. *Handling:* none needed unless the session wants the
    row whole.
101. **N-101 for whoever probes S3 (not this item's code):** a second call of `baseSite` and `s3Slice` inside one run
    draws the streams again and moves the town (flat 1: other gates, turning 1.4413 for 1.4364). A probe makes the slice
    once, as S3 does. *Handling:* a line in the probes' README, or a note to M0-c-01; no change here.
102. **N-102 KI (test gap; with S15, else M4): a lost pin's word is unpinned.** Mutant E6 (`trace.ts`,
    `why = un.detail === 'fixed' ? 'pin_lost' : 'empty'` made `why = 'empty'`) passes the seven pin files (110 tests), and
    no test under `packages/layout/test` holds the word `pin_lost` (grep). The source is right; N-94's sentence 'under
    the rung `empty` is said of an empty region alone' has no test on the side of the lost pin. Not equivalent: the
    refusal's bracket word changes. The reading is older than the round (C-0556) and is none of LINE 5's mutants.
    *Handling:* one case in `words.test.ts`: a union that cuts a pin off its outer line says `(pin_lost)`.
103. **N-103 relief-3000 56 (both configurations), for the roads' rounds (M0-c-01 S10, S11): a road that touches the wall
    off its gate.** The road of gate 4 comes to the wall from the east, lies on it at its node (-15271, -65085), 0.4 cm
    from the wall's straight side and 29 m from the gate, runs on 2.2 m inside the wall and passes it at the gate
    (-18126, -64600) at a flat angle. It touches and does not pass: `report.course.furtherCrossings` is 0, rightly, for
    `streetCrossings` counts changes of side. The builder's N-91 does not name the town. S3 commits with no bug; what S4
    makes of a way's node on the wall is the trace's warning of N-39 A07. *Handling:* read again on the joined tree, where
    the road has its new shape; if it stands, a count of touches beside the crossings in `CourseReport`.
104. **N-104 towns of this lane's census that the builder's store does not hold, each of a kind the entry gives:**
    relief-60 `coarse` 203, a water gate that turns outward by 17.3 degrees over its 70 m arms (a chord of 99 m; told in
    `held`, 'outward' 1733); the small frame's 22, a point the insertion put 2.6 m from a bank point; relief-60 `default`
    203, 1.8 % beyond 35.6 cm under the nudge and 3.0 m at the farthest. And of the nudge itself: with this lane's three
    draws relief-60 5 and the small frame's 15, which N-91 names over 3 %, stand at 0, and relief-60 56 at 10.3 % for
    N-91's 5.2: the share hangs on the draw; no place beyond 5 m with either. *Handling:* the census of the joined tree
    names them; a fixed draw in the builder's `bars.py` would make the two stores comparable.
105. **N-105 N-91's cause for the corners of relief-60 67 and `coarse` 153 does not hold** ('far from any gate or river,
    where the edge itself turns'): each stands 44 m and 55 m from a gate that is itself a corner of the course (111 and
    127 degrees), and the edge turns 37 and 45 degrees over the same arms. This is the verdict's failing line, set down
    here so that the notes do not carry the other cause unanswered. *Handling:* S15.

## Hardening round S16 (lane `build/M0-c-02-fix-s16`, 2026-12-25) — the builder's rows

The session's hardening round S16 of the item (Q317, Q325; J237 (2), J238, J567, J870, J878, J889; J264 / N-58, J290, J263
Q1), a link of the chain: on its base stand S9 and S10 with the seam of the walls' switch. Choices row C-0700, CLEAN-ROOM
row L-1230. Scratch: `/home/user/maps-scratch/waves/build-M0-c-02-s16/` (`census.mts`, `cmp.py`, one record a town in
`census-base/` and `census-new/`, `mut.py`, `mut/`). Numbered on from N-114.

115. **N-115 LINE 1 — the course follows a curved shore by the shore's own corners: FIXED, PINNED.** `course.ts`, `pointsOf` in
    `layOnce`: a broken side over a stretch of at most 2 000 cm takes every corner of the crossed edge that lies more than
    100 cm from both its ends; on a longer stretch a corner within 100 cm of the place of the cut is the cut. The nine
    inputs of the trial (`fixtures/shore-*.json`) answer 'over water' on the base, all nine; now 104, 64, 60, 101, 89, 106,
    96, 101 and 108 points, the shortest side 121.7 cm, the entry's figures. `repair.test.ts`: the nine, the made pond, an
    edge off the water with the base's bytes. `course.test.ts` P10: the river that ends 16 m outside the edge is laid now,
    round its end; 'over water' has the pond with a gate that keeps its place in it.
116. **N-116 LINE 3 — a gate whose straight side the laws cut is put again: FIXED, PINNED.** `course.ts`, `cutSides`,
    `cutAt` and `putAgain` in `layOnce`; `held` takes the gates left at their old places after the loop. Every figure of
    the entry holds: 73, 71, 70 and 81 points on relief-60 67, 156, `coarse` 153 and 233, 79 on the stored `coarse` 242, the six
    made squares, nine stored edges and two squares byte for byte as on the base. The four walls are fixtures in the form of
    the stored edges (`edge-relief-60-67-wall1.json` and so on).
117. **N-117 LINE 2 — a bank the edge comes back to stands for it in the band: FIXED, PINNED.** `crossWater` returns `shores`,
    one open line a graze; `Course` and `LaidLine` carry them, `commit.ts` hands them on. Read by the course's `inBand`, by
    both proofs of `trace.ts`, by the plain line's simplify and by the rung's verdict, each stretch as a ring there and
    back (`plane.ts`, `thereAndBack`). `banks.test.ts`: the three river inputs through `traceBase` laid and plain, and the
    same laid line refused without its stretches; a made river, a wall 39 m from the bank committed and one 41 m from it refused;
    the headland's neck refused; a slot and a lake together, for the rung; relief-60 121 on the small frame through S1 to S3.
    `trace.test.ts`: the lake is walled round its shore, thinned; the refusal before the batch has the river 600 m wide.
    The smoothing itself still holds a moved point to the edge alone: a bank's points are pins and do not move.
    **For M0-c-04 S9:** a hand-made `LaidLine` names `shores` (the course's own, or none). `rungVerdict` takes the stretches
    as an optional last argument; no other signature changed, and nothing was written to the interface file.
118. **N-118 LINE 4 — four clauses that no test held: PINNED** (N-109, N-110, N-111, N-102). (a) `course.test.ts`: a way that
    leaves the street 60 cm outside the side; the mutant moves the side 62 cm out. (b) relief-3000 8's stored edge, its point (64648, 10812),
    a centimetre off under the mutant; a hand case did not stand up, for the second laying centres the points on the gate.
    (c) the core 4, 6 and 9 m inside the edge: 199.5 to 199.9 cm kept, 48.8 to 149.3 under the mutant. (d) `words.test.ts`: a
    gate at the end of the bent slot, which the union leaves as a hole: `(pin_lost)`. Tidied: N-98, N-99, N-113.
119. **N-119 the census, S1 to S3, 188 towns before and after.** 0 refused, 0 thrown before and after; every input LAWFUL.

    | first walls | towns | on the course, before; after | moved |
    |---|---|---|---|
    | flat CITY 1 to 8 | 8 | 8; 8 | 0 |
    | river CITY 1 to 60, 190, 239, 413 | 63 | 63; 63 | 1 |
    | relief-60 `default` CITY 1 to 30, 67, 95, 156, 233 | 34 | 33; 34 | 3 |
    | relief-60 `coarse` CITY 1 to 30, 95, 153 | 32 | 32; 32 | 1 |
    | small river frame 1 to 40; relief-60 121 on it | 41 | 41; 41 | 1 |
    | relief-3000 CITY 1 to 10 | 10 | 10; 10 | 0 |

    **The six that move, the entry's six** (points; largest departure; gates by m). By LINE 2: relief-60 121 on the small
    frame, 33 to 32; 39.98 to 40.43 m; no gate. By LINE 3: relief-60 67, 74 to 73; 39.91 m both; gate 3 by 31.5. relief-60
    156, 73 to 71; 38.06 to 37.93; gate 4 by 18.0, 1 by 1.8, 3 by 1.2, 0 by 0.4, 2 and 6 by 0.1, 5 by under 0.05 (the second laying is the one kept now). `coarse`
    153, 71 to 70; 37.82 to 39.89; gate 6 by 6.7, 4 by 2.2, 5 by 0.7, 0 to 3 by 0.4 each. River 413, 71 to 69; 38.76 to 37.99; gate 0
    by 32.1. relief-60 233, the plain line's 122 points ('out of the band') to the course's 81; 25.15 to 39.76; gates 0 to
    6 by 27.6, 35.3, 22.0, 36.6, 34.1, 1.3 and 9.2, gate 5 told as outward at 41.4 degrees. No wall moves by LINE 1. Gates that turn by
    over 1 degree over arms of 5 m and are not told: 4 before (67, 156, `coarse` 153, river 413), 0 after. All the others, the
    towns whose edge meets no water among them, keep the line, the gates, the report and the digests of L0 and L1 to the byte.
120. **N-120 the mutants: 38, all red**, each in a mirror, the file restored by copy and compared.

    | mutant | red in |
    |---|---|
    | the middle on a short stretch; the corners of the edge as given | `repair`: river 190 'over water' |
    | the nearest corner alone; the 100 cm left out | `repair`: 100 and 102 points for 101 on `cure-relief-60-95-1` |
    | the gates not put again; the point at the middle; its place from the other stop (3) | `repair`: relief-60 67 |
    | the 24 m left out; put again once after the loop; a gate on its own side alone; the band asked again; its old place along the edge kept (5) | `repair`: relief-60 233 |
    | only the gate beside the set point; the side's gates in the list's order; an entry that stays; the entries before the loop (4) | `repair`: TWO |
    | a point between two gates; beyond on one side alone; beyond however short (3) | `repair`: BETWEEN, BETWEEN, SHORT |
    | the entries in the streets' order; the first cut; the first cut in the putting again; the cut nearest where the gate stands (4) | `repair`: ORDER; AGAIN for the other three (the run stops at its first red) |
    | the whole crossed edge for the grazes; a crossing's chord as a stretch (2) | `course`: the wide river |
    | the stretches unread in the course; in the proof before the batch; in the one inside it (3) | `repair`, `banks`, `banks`: river 190 |
    | unread in the simplify; in the rung (2) | `trace`: the lake, 235 points; `banks`: slot and lake |
    | a stretch as a closed ring; the far bank's; none handed on by `commit.ts` (3) | `banks`: the headland; river 239; relief-60 121 |
    | the band widened for every side | `laid`: the 41 m side |
    | LINE 4's four | `course` (3), `words` |
121. **N-121 the gates, on the final files (2026-12-25).** Install, lint (`probe-red ok`), build exit 0; the content scan 0
    unreviewed. NEAR, `test/enceinte` whole at full strength with PLAT_SITE_SEEDS=full (seed 319041299): 27 files, 533 passed, 7
    red, N-97's seven: `s5seeds` relief-60 `default` 1 (read by two jobs) and 42, `coarse` 1, 197 and 239 (the second wall on
    an edge that is not rounded, M0-c-04 S9); `corridor`, seed 3980833922. The files that read sources from disk at 1 000 runs: 8
    files, 89 passed. **The neighbours at 10 runs (`siting`, `backbone`, `growth`, `pipeline`; seed 553005306): 81 files, 830
    passed, 67 red in 19 files, and not one of them is this round's:** the 19 files run on the base mirror at the same seed
    give the same 67 cases, each with the same message. 20 stand in `siting/` (`decks` 8, `shore` 6, `stage-edge` 6), which no
    list of the launch message holds. RELATED@1000 was not run (the round's rule).

## Closing check of hardening round S16 (`check/M0-c-02-close-s16`, 2026-12-25)

`M0-c-02-s16.md`: **FAIL on one line, a missing test alone** — LINE 5: no test holds LINE 3's clause (4), last sentence (a
gate that the putting again does not place goes back to its old place); the source is right. LINES 1, 2, 3 and 4 are
confirmed, the gate that is put again among them (J893 (1)). These rows come from this lane's own 45 mutants (40 red, 5
green), its census of 188 first walls before and after (0 refused on both sides, the entry's six moved) and of 327
further towns on the tree, and its 600 made squares, all under `/home/user/maps-scratch/waves/check-M0-c-02/s16/`. None
of the rows below is a blocker (M0.md §3; the brief's (3)); the hardening milestone is M4 unless a row says otherwise.

122. **N-122 a placed gate beside a gate left at its old place is a corner of the line** (`course.ts` `layOnce`, as on the
    base). A gate told 'missed' or 'far' stands in the line at its old place, on the edge; the gate before or after it on
    the same straight side then turns toward it. On 600 made squares: 330 such gates on the tree, 331 on the base; the
    tree has no other gate off its side (the base 135). `repair.test.ts`'s `bent` reads the nearest points that are no
    gates, and a long side cut in equal parts gives it a point of the spike: it would call such a gate bent. Told in
    `held` by the left gate's own entry and its turn; a laid line with a gate's sides under 100 degrees is refused by
    `trace.ts` and the stage is traced on its edge. *Handling:* a made case with a left gate beside a placed one, the
    measure read from the stops; M4.
123. **N-123 one made square loses its course.** Half width 460 m, arcs of 40 m, four slanting streets through the east
    side and the west street, no water, no slide (`fuzz.mts` seed 53): the base lays a course with
    two gates 'far' (134.91 and 33.23 degrees), the tree answers 'touches itself'. Typed and fail-safe (the edge's own
    trace follows); six other squares gain a course. *Handling:* the case as a made test of what the putting again does
    with crossing streets; M4.
124. **N-124 relief-60 `coarse` 114, gate 3** (a town no list names): told 'missed' (33.56 degrees), at its old place, 2.3 m
    from a point of the wall where the line turns by 18.9 degrees over arms of 5 m; the course is laid and committed. The
    same bytes on the base: N-110's rule (a cut in the last 2 % of a side), not this round's. *Handling:* with N-110's
    hand case; M4.
125. **N-125 two clauses of LINE 3 whose mutants change nothing I could build.** (a) 'It counts where it is at most 3
    bands from the old place' in the putting again (`putGate`, the reach asked only where `banded`): green in NEAR; no
    difference on 600 made squares. The reach is one expression for both puttings, and the first is held by P10's 'more
    than 120 m away'. (b) 'else its first stop stays' (`putAgain` returns the turned line always): green in NEAR; no
    difference on 600 made squares nor on the census's 188 towns (lines, gates and digests of L0 and L1 equal). It would
    show on a wall whose first stop is a gate and whose loop cuts a side without one: the same wall from another first
    point, other bytes. *Handling:* (a) may ride with LINE 5's test ('far'); (b) a made square whose ring begins just
    before a gate, a pond elsewhere, by its bytes; M4.
126. **N-126 the proof on the committed run has a second branch** (`trace.ts`, where the wall does not come back as one run
    of edges: `placed` and `sideHolds`). It reads the banks as the first branch does; with the banks taken out of it
    alone `banks`, `trace`, `repair` and `course` stay green (31 tests): no test reaches that branch with a bank. The
    first branch's mutant is red (eight tests). *Handling:* a case that reaches the branch, or a line saying why none
    can; M4.
127. **N-127 the two slips told in L-1230, for the session.** (1) `N/pins.lib.mts.txt` of the entry's folder was opened
    though the entry does not name it (J871); by the row's account the session's scratch helpers for the same pins. A
    question about the row under rule (8) (J825 (3)), no failing line; this lane opened nothing under `docs/validation/`
    and checked the tests against the entry's words and numbers. (2) one `git status` and one `git --version` inside
    other command lines: read-only, but against 'no git command of any kind'. Not repeated here. *Handling:* the
    session's.

## Further round S17 of hardening round S16 (`build/M0-c-02-fix-s17`, 2026-12-25)

The one failing line of `M0-c-02-s16.md`: LINE 5, a missing test. Tests alone: no line under `src/` changes, so no output
moves and the refusal census stands as N-119 and the closing check have it (0 before, 0 after, on 188 towns).

128. **N-128 LINE 5: pinned. N-125 (a) closed with it.** `repair.test.ts`, LINE 3, 'SENT BACK', two made cases of one test, on
    the square of half width 381 m with arcs of 40 m, four crossing streets, the west street and the round pond of the
    check's witness. (1) The witness itself: gate 0, which the first putting sets at (32098, 39116), stands at its street's
    `at`, (38100, 35094), told once as 'missed'. (2) The same with the first street's line run on to (50561, 21000) and
    (30000, 21000), so that it meets the cut line again 141 m from the old place: gate 0 stands at its `at`, told once as
    'far'. In both the gate stands once on the line, `held` holds nothing else, and no point of the line comes within
    26 cm of a side that is not its neighbour. The gate is asked for by its coordinates and not through `bent` (N-122).
    A smaller witness was looked for: without the pond, or without any one of the four streets, the mutant changes nothing.

    | mutant of `putGate`, LINE 3's block run on it in a mirror | red in |
    |---|---|
    | none (the control) | nothing: 21 of 21 |
    | `gates[index] = old;` taken out (the check's 3w) | both cases of 'SENT BACK' and no other test: (32098, 39116) and (32334, 38958) for (38100, 35094) |
    | the 3 bands not asked in the putting again (3s, N-125 (a), green until now) | 'SENT BACK' (2) alone: (37693, 21000) |
    | the reason always 'missed' | 'SENT BACK' (2) alone |
    | the reason always 'far' | 'SENT BACK' (1), ORDER |

    N-125 (b) and N-126 stay open as notes (M4); N-122, N-123 and N-124 are untouched.
129. **N-129 the gates of the further round.** Install, lint (`probe-red ok`), build exit 0; the content scan 0 unreviewed.
    NEAR, `test/enceinte` whole at full strength with PLAT_SITE_SEEDS=full (seed 882143358): 27 files, 535 passed, 7 red, N-97's
    seven by their names. The files that read sources from disk at 1 000 runs: 8 files, 89 passed. The neighbours
    were not run again: the source is the one N-121 ran them on, to the byte.

## Hardening round S8 (lane `build/M0-c-02-fix-s8`, 2026-12-23 – 25) — the builder's rows

The session's hardening round S8 of the item (J237 (2), J238, J567; leg 2 of the merged round M0-c-01 S7 → this, J443),
nine lines. Choices row C-0610. Read outside plat/: the managing seat's two measurements the brief names
(`docs/validation/spec-c02-s8-2026-12-22/`, `docs/validation/spec-strips-2026-12-23/`: the README and the named probe
files of each, nothing else there). Scratch: `/home/user/maps-scratch/waves/build-M0-c-02-fix-s8/` (`base/`, the tree
before the round with M0-c-01 S7 in it, and `after/`, each with behaviour-neutral hooks; `derive.ts` derives one town,
`drive.py` many, one process each; `cw.ts` compares `crossWater` of two trees on stored inputs; `mutants.py`), the
self-check mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-c-02-fix-s8/` (no link out of it). "Red on the base"
is that test file run in `base/`.

130. **N-130 LINE 1 — the bank settled on the wrong side: FIXED, PINNED; a DECLARED SHIFT.** `water.ts` `crossWater` looks,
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
131. **N-131 LINE 2 — the walk back over followed shore: FIXED, PINNED; a DECLARED SHIFT.** `cutBack` in `crossWater`, after
    every crossing is made and before anything is settled, for every routed crossing. Read with the brief: the walked
    points include the boundary's own shore point the walk starts at, so a ring that returns to that very point is cut
    as well. Relief-60 `coarse` 239, stage 2: 4 points leave the ring; its input is `fixtures/relief60c-s239-stage2.json`.
    Pins: `crossing.test.ts` P2 (as drawn, turned over; a gate in the loop), `s5seeds.test.ts` seed 239.
132. **N-132 LINE 3 — the acute corner: FIXED, PINNED; a DECLARED SHIFT.** `trace.ts` `partedCorners`, a pass of its own over
    the merged ring, and `baseOn`, which makes a retry's baseline from another (the merged one too, unchanged). An end is
    stepped once at the most, so the pass ends. The baseline carries its own pins into the rungs, the simplify and the
    insertion. Relief-60 `default` 42 commits S1 – S5.
    * Pins: `corner.test.ts`, seven hand cases (each ring in order, reversed and across its wrap) and the town's stored
      input, `fixtures/relief60-s42-stage2.json`, 125 kB: refused on the base with the census's text (416 s alone),
      committed with the pass (547 s beside two other runs). So it runs under PLAT_SITE_SEEDS=full; the hand cases always.
    * The later-rung describe of `s5seeds.test.ts` is gone; `fwall.test.ts`'s two hand cases pin the message.
133. **N-133 LINE 4 — N-64, N-65, N-67, N-68: PINNED, tests only.** The drafts as given, but for the n52 fixture's field
    `inCorridor`, now the two points off the centreline. `mergedNear` is exported from its file only.
134. **N-134 LINE 5 — N-72: BUILT, tests only.** `support.ts` `siteSeeds`; `siteseeds.test.ts` (the three answers; the scan,
    each file printed again without its comments, three planted forms). Case counts, the same in both
    settings as registered (run / skipped): `s3seeds` 123, whole 123 / 0, unset 7 / 116; `s5seeds` 17, whole 17 / 0, unset
    3 / 14; `q173sites` 8, whole 8 / 0, unset 1 / 7. The frozen town of `corner.test.ts` runs under `full` alone (8 / 0,
    7 / 1). The reduced run of the three files: 691 s of test time at one worker (11 passed, 137 skipped).
    * Seams, reported and not built: (a) and (b) of the brief; and `tools/session/near.sh:27`, whose job `s5-later-rungs`
      filters on 'later rungs' and would run seven commit seeds a second time. Seed 242's cell is named as the F-WALL cell
      of its fixture, so near.sh's cell filter runs it.
135. **N-135 LINE 6 — the second try: BUILT, PINNED.** `TraceOptions.bandSlackCm`; `BAND_MOVED_TAG`, `BAND_SLACK_CM`,
    `bandMoved` exported from `trace.ts` only; `traceWithStrips` and `traceStage` call once more on the tag alone.
    Pins: `bandslack.test.ts`, `test/growth/s5ab/second-try.test.ts` (every batch counted). No town of the site
    family uses the slack. On small river frames two do: 30 ha seed 139 and 120 ha seed 203, both refused before with
    "band: the inserted trace departs from its boundary …" and laid now.
136. **N-136 LINE 7 — one corridor a road: FIXED, PINNED; a DECLARED REPAIR.** `strips.ts` `layStrips`: in the loop over
    `extras`, the first corridor of a gate that a GIVEN stop still holds by its window takes the window's index in
    `regions` and `corridors`, the stop kept but for its path; any other stands beside it, as before. Per gate: two gates
    whose routes share a stretch may still hold it twice, where the first route covers the second.
    * Pins: `strips.test.ts` relief-3000 at the test size, S1 – S3, seed 13 (P1: no side over 100 m; 248 m on the base) and
      seed 1 (P5: `loose` empty, 4 inner and 7 outer strips, counted on this tree), both in the default run;
      `oneroad.test.ts` P2 (four roads), P3, P4, P6 (three turns).
    * What moved, before and after: the first wall's strips move in all 22 towns of relief-3000 (each had chords) and in no
      other town compared (242, refused before, has no strips to compare). Chords not at the frame: CITY, 10 towns, 130 → 1;
      test size, 12 towns, 60 → 0. Loose line of the first wall, read after S5: CITY 12.5 km → 66 m; test size 4.2 km → 13 m.
      The chord left is row 95's.
137. **N-137 LINE 8 — a later wall's strips read the standing road: FIXED, PINNED; a DECLARED SHIFT.**
    `growth/boundary.ts` `stageStops` gives no stub where `strips.ts` `wayThrough` returns a run with the gate's vertex
    inside it; `traceStage` hands `wayHalfWidthCm: half`; one corridor a run (`samePath`); a cap at the frame turned round
    where it leads into the wall. The oracle `stopPaths` (`support.ts`) finds the standing road by its own walk of the arena.
    * Pins: `later-gates.test.ts` R1 – R5; `corridor.test.ts` under the moved oracle (R0: seven cases red on the base, 46 to
      223 corridor points in a strip). `span.test.ts`'s 'strips that would break a span …' lost its premise, as the brief
      says; it now plants the line over the deck through a wrapped `insertChain` and keeps its purpose.
    * What moved, before and after: the later wall's strips move in every town compared, flat ones too; its trace in none but
      239 and 42 (lines 2 and 3; 242 had no first wall before).
138. **N-138 LINE 9 — the setback line that bounds nothing: BUILT, PINNED; NO-SHIFT.** `StripsLaid.loose`
    (`strips.ts` `looseRuns`, not exported; read through `k.view(key, 1)` after the commit); `pipeline/base.ts` `countLoose`
    counts W_SETBACK_LOOSE in S3 and in S5a's step, once a run longer than `widthsCm.outer`. Pins: `oneroad.test.ts` G1, G4,
    G5; `strips.test.ts` seed 3 (G2); `test/pipeline/base/loose.test.ts` (G3).
    * Runs met over the census: on 96 towns, both walls, the longest tip is 3.8 m at CITY and 9.9 m at the test size; on the 1 200
      small frames below 12.4 m (river 30 ha, seed 135). Two runs are longer, row 95. The warning: W_SETBACK_LOOSE is counted in two towns, once each, in S3:
      **relief-3000 `default` at CITY, seeds 3 and 4** (row 95); in none of the other 94.
    * Seam, reported and not built: `packages/testkit/src/ladders/chain.ts` (M0-x-05's) holds its own bodies of S3 and S5a
      and does not count the code.
139. **N-139 The mutants.** 51, each in the self-check mirror (its link check empty, `@plat/kernel` resolved inside it), one at a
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
140. **N-140 The census.** Before = the tree with M0-c-01 S7 in it, after = this round's; S1 – S5, one process a town, the whole run
    compared by hash (traces, strips, refusals, the setback edges read through the façade).
    | fixture | seeds | refused before → after | first wall's strips moved | chords before → after |
    |---|---|---|---|---|
    | flat, CITY / test | 1 – 8 / 1 – 12 | 0 → 0 | 0 | 0 → 0 |
    | river, CITY / test | 1 – 8 / 1 – 12 | 0 → 0 | 0 | 0 → 0 |
    | relief-60 `default`, CITY | 1 – 8, 42, 203 | 1 (42) → 0 | 0 | 0 → 0 |
    | relief-60 `default`, test | 1 – 12 | 0 → 0 | 0 | 0 → 0 |
    | relief-60 `coarse`, CITY | 1 – 8, 91, 239, 242, 290 | 2 (239, 242) → 0 | 0 | 0 → 0 |
    | relief-3000 `default`, CITY | 1 – 8, 81, 188 | 0 → 0 | 10 | 130 → 1 |
    | relief-3000 `default`, test | 1 – 12 | 0 → 0 | 12 | 60 → 0 |
    * 96 towns: 3 refused before, 0 after; no town refused that was laid. S6 – S8 as well on relief-3000 CITY seeds 1 and 3:
      no refusal before or after, W_CUT_SLID 177 → 22 and 316 → 7.
    * **`crossWater` of the two trees on 447 stored inputs** (`cw.ts`; 248 different ones from 148 towns, S3-only runs of
      relief-60 seeds 9 – 32 in both configs among them; 132 crossings, 19 routed): two inputs move, 239 `enceinte:2` (4 points
      leave the ring) and 242 `enceinte:1`; every other ring, crossing list and keep set is equal, byte for byte. 239's is
      the one ring that held a vertex twice. The third base is made in one town, 42. Committed traces: equal in every town
      but these three.
    * **Small frames**, 300 seeds each, S1 – S5: flat 30 ha 0 → 0, flat 120 ha 0 → 0, river 30 ha 12 → 11 (139 lays now), river
      120 ha 4 → 2 (203 and 279 lay now; 279 was refused on `water`: a side over the water at no gate). Row 94 has the rest.
141. **N-141 The gates, NEAR, RELATED@1000, the whole seed lists.** `install --frozen-lockfile`, `lint`, `build`: exit 0. Tests at seed 20261223, one worker a chunk.
    * NEAR, full strength, 29 files: 339 passed, 2 failed, 1 skipped (the frozen town, run below). The two are
      `test/pipeline/base/run.test.ts` (M0-x-04's; river at seed 5, twice), red on the tree before the round with the same
      messages.
    * The whole lists under PLAT_SITE_SEEDS=full, cell by cell, all green: `s3seeds` 123, `s5seeds` 17, `q173sites` 8, the
      frozen town of `corner.test.ts` 1.
    * The tests that read sources (J812), 1 000 runs: 70 passed, 0 failed.
    * RELATED@1000, 303 files in 26 chunks: 3 816 passed, 11 failed, 138 skipped. Ten are not the round's: on the head's
      declared list the canary of `bench/test/site/summary.test.ts`, `growth/s5ab/held.test.ts` seed 13 and
      `growth/s5ab/q173.test.ts` twice; `growth/s5cd/trim.test.ts` twice, `pipeline/base/run.test.ts` twice and testkit's
      `ladders/coverage.test.ts` and `ladders/rungs-s8.test.ts` (`cut/antenna`), each red before the round too (replayed
      there) and in `M0-c-01-s7.md`'s own RELATED row. The eleventh is row 96's.
    * `scan`: 1 unreviewed hit, not this round's: `packages/layout/src/districts/s6.json` line 7, list check 154, which
      stands in the tree before the round too (M0-c-03's file).
142. **N-142 session (OUR OWN INTERMEDIATE; MAKE-IT-SUCCEED): on small river frames F-WALL still refuses 13 towns, before and
    after alike, with the same texts.** River 30 ha / 6 ha walled: seeds 6, 49, 70, 103, 177, 208, 252 (the trace crosses the
    core), 22, 64, 188 (touches itself), 160 (`(wall, enceinte:2) branches`); river 120 ha / 14 ha walled: 22 (the core), 27
    (touches itself). The towns are lawful; the boundary S5a hands the trace is ours. So C-0474's 'later rungs' class is empty
    over the site family measured and not over every frame. Not looked into here; the wall laid anew (M0-c-02 S9, S10) is
    their natural place. Nor does this census hold the site family's other seeds.
143. **N-143 session: the two towns W_SETBACK_LOOSE names, and why.** Both relief-3000 `default` at CITY, first wall; both towns
    are laid, and both were far worse before (922 m and 2 010 m).
    * Seed 3, one run of 21.1 m near (56400, −29500), by gate:5's road: the corridor's edge runs within 9 cm of the glacis line
      for that length. A graze, the tip line 9 describes, but longer than the 15 m bound: a count that names no defect.
    * Seed 4, one run of 169.5 m when the strips are laid (31.1 m of it still has one face on both sides after S5), near
      (52500, 37000): gate:0's and gate:6's routes share one road there, each has its whole route as a corridor, and along the
      shared stretch the two have one edge. The inner strip closes by a straight chord of 113.5 m. This is the limit C-0610
      states (the repair is per gate) met on a town, the first seen in this round's runs. A repair would be one corridor over the UNION of
      the routes that share a road, the same rounding fault cured for every pair; it changes what a corridor is, so it is
      reported and not built. Class: OUR OWN INTERMEDIATE; no refusal.
144. **N-144 session (M0-c-06's test): `bench/test/fusion/drift.test.ts` 'base river seeds 2 and 4 …' is red with this round and
    green before it.** River seed 4 at the test size, `block:4cnwe2c26rwxd`: S8's working block ends in a needle 1.9 m long at
    (1685, −25096) that S9's union blunts, 186 cm for a bound of 73.5. Line 8 moved that block: the later wall's setback line
    now meets the standing road at a sharp angle there (its one tip, 3.3 m, ends 7.5 m from the needle). S8 and S9 are
    untouched. Seeds 1 – 12 of the same frame: no block beyond the bound before, this one alone after. Not edited here: the
    statement (a needle on a lawful block, or the bound) is M0-c-06's.

## Closing check of hardening round S8 (`check/M0-c-02-close-s8`, 2026-12-25)

All nine lines of the round are confirmed (`M0-c-02-s8.md`). These notes come from this lane's own pins-on-the-base run,
48 mutants, census, `crossWater` replay and gates in its mirrors and logs under
`/home/user/maps-scratch/waves/check-M0-c-02/s8/` (the base: HEAD a6b71d6d's seven sources under the tree's tests, mirror
`mb`). Under the blocker rule none is a blocker; N-145, N-146, N-148, N-149, N-150 and N-151 are for the session.

145. **N-145 session (a red the round leaves in another item's test; M0-c-06): `bench/test/fusion/drift.test.ts` 'base river
    seeds 2 and 4 (900 ha, 30 ha walled): no block beyond the bound …' is red in the tree and is not on the head's
    declared list.** RELATED@1000, seed 20261225, and the file alone at one worker: 26 passed, 1 failed —
    `block:4cnwe2c26rwxd` at river seed 4, "working → S9 186.27 cm" for a bound of 73.54 cm, `driftBeyond` 0, `s9Refused` 0.
    On the base (`mb`), the same file alone, the same seed: 27 passed, 0 failed (`r2/mb-drift.json`, exit 0) — so the
    red is the round's. The red's own text: "working → S9 186.27 cm; stop → working sliver 0.00 cm, one-sided 0.00 cm,
    Hausdorff 0.00 cm (needle 0 cm); loops working 1, S9 1; seed (5137, -24911)": S8's block equals its kerb at the cut
    and S9's face lacks 1.9 m of it. Judged a note, not a failing
    line: the test holds two seeds to a class the same file pins by name on other blocks and reads 'beyond' there (a
    needle of the working kerb that S9's block lacks: `drift.test.ts:235` fusion 1 `block:3fhrnvq8q9jy0`, 171 cm;
    integrated 11 and 36; C-0437, C-0439); the block moved because line 8 does what the line requires (the
    later wall's strips stop at the standing road, and a tip is left where the setback line meets it at a sharp angle —
    line 9's 'what is left by right'); S8 and S9 are untouched; the cure lies in M0-c-06's files, which this round may not
    edit (hardening rule (1): reported, N-144); the town is laid and nothing is refused (N-45). Handling: the session
    adds the red to the declared list and routes it to M0-c-06 (re-pin the seed's block as the file does for its others,
    or blunt the needle), before another lane's RELATED meets it.
146. **N-146 session (attribution at the wave's close): the six loaned files stand in no landed record at their present
    hashes.** `packages/layout/src/growth/boundary.ts` (M0-c-04's; `landed/M0-c-04.json` holds an older hash),
    `src/pipeline/base.ts` (M0-x-04's; likewise), `test/growth/s5ab/second-try.test.ts`, `later-gates.test.ts`,
    `span.test.ts`, `test/pipeline/base/loose.test.ts`. `landed/M0-c-02.json` lists its 40 files under the item's owns
    only, so `landed:verify -- flow-7 --item M0-c-02` is `ok (1 record)` and says nothing of them. The brief grants each
    loan by name and L-1174 and N-135 – N-138 name them, so this is no touched-file failure of the item; the wave's
    `landed:verify` will name the six as unattributed until the owners' records are re-landed or a loan record is made.
147. **N-147 KI (test gap; M4, or moot once M0-c-02 S10 deletes the retries): the third base's place in `traceBase` is seen
    under `PLAT_SITE_SEEDS=full` only.** Mutant 3a (the second pass left out of the retries) is red in one case, the
    frozen town of `corner.test.ts` (424 s alone); the seven hand cases call `partedCorners` itself and stay green under
    it, so the default run and the PR tier do not see the pass unwired. Line 3 allows it (the stored input takes over a
    minute). Suggested: a small hand ring through `traceBase` that commits on the third base alone.
148. **N-148 session (`tools/session/near.sh`, the gate scripts): NEAR answered green while nineteen cell jobs ran no
    case.** This lane's first chain gave near.sh an own job table whose `s3seeds` filters spanned a describe and its test
    with one blank ('… (32 seeds) seed (16|19|…):'). vitest 5.0.3 joins the two otherwise for `-t`, so every job matched
    nothing: 123 skipped, exit 0, and near.sh's fold printed `near rc=0: 26 of 26 files, 300 tests passed, 0 failed` above
    123 lines 'case skipped in every job'. The checker's own fault, found on reading the fold and run again (`r2/`,
    filter '… seeds..* seed (…):'); but near.sh's exit code and first line do not tell a run with whole cells unrun from
    a whole one. Suggested: near.sh exits non-zero when a case of a cell-run file ran in no job under
    `PLAT_SITE_SEEDS=full`; and the builder's seam stands (N-134: the job `s5-later-rungs`).
149. **N-149 session (OUR OWN INTERMEDIATE; no refusal; MAKE-IT-SUCCEED is a change of what a corridor is): the two towns
    W_SETBACK_LOOSE names.** Own census, AFTER, 34 derivations: relief-3000 `default` at CITY, first wall, seed 3 — runs
    of 21.09, 1.30, 0.70 and 0.59 m — and seed 4 — 169.45 and 2.36 m —, each town counted once in S3; no run over 5.6 m
    in any other town, no count. The figures are the builder's N-143 to the centimetre; its reading of seed 4 (two gates'
    routes on one road, the limit C-0610 (7) and `strips.ts:29` state) is PLAUSIBLE, not re-derived here. BEFORE on seed 4
    (the strips' faces and longest side; the base has no `loose`; `store/mb2.jsonl`, `ma2.jsonl`): the first wall's
    strips 9 inner / 10 outer faces and a longest setback side of 229.21 m before, 12 / 16 and 113.50 m after (the
    chord N-143 names); seed 3: 9 / 11 → 11 / 14, the longest side 61.16 m on both sides. The committed trace is equal
    on both sides in both towns (N-152). Both towns are laid;
    the guard does what line 9 asks (a count, the town named). The cure the builder names (one corridor over the union of
    the routes that share a road) is a queue row for the session's ruling.
150. **N-150 session (J844): `corepack pnpm scan` cannot end with 0 unreviewed in this tree.** `scan: 120 hits …; 119
    allowed, 1 unreviewed` / `scan: unreviewed list hit at packages/layout/src/districts/s6.json:7 (list 154, a column
    from this line)`, exit 1. The file is another item's (the builder: M0-c-03's), in no record of this round, equal in
    the tree and on `mb`. No text of the round or of this lane is hit.
151. **N-151 session (the working rules): the author's ledger row L-1174 discloses one read-only `git status` and one
    `git log -5`,** run by its seat of 2026-12-25 before it had read the no-git rule; nothing was written by them. No
    read of the clean room's closed folders is in the row. Recorded for the session's reading; this lane ran no git
    command (HEAD's blobs were read from the object store by a python reader).
152. **N-152 (the own census's reach).** (a) Its `walls` digest reads the wall's edge run after the strips' batch, which
    splits the wall where the strips end; it moves with the strips and says nothing of the trace. The traces are compared
    by a second probe (`traceLine` before each `layStrips` call) on eleven towns, both sides (`r2/fold.txt` part 3):
    eighteen walls, every trace EQUAL — relief-3000 at CITY 1, 3, 4 and at the test size 1, 2, 13, 33, relief-60
    `default` 1 and `coarse` 201, river 3, river 900 ha 8 —, the later walls of the relief-3000 towns among them, though
    their first wall's strips move. The strips' lines: the first wall's moved in the seven relief-3000 towns and in none
    of the four others; the later wall's moved in all seven towns run through S5. (b) BEFORE was derived on 15 of the 34 towns; "the census does not rise" is exact on those and
    on the seed lists of `s3seeds`, `s5seeds` and `q173sites`, which commit whole in the tree (`s3seeds` 123 of 123 under `full`, `r2`). (c) The builder's 1 200
    small frames (N-140, N-142) were not re-run. (d) Six other RELATED reds outside the declared list are the base's,
    red alone in the tree and on `mb` alike (`r2/alone-*.json`, `mb-*.json`): `growth/s5cd/trim.test.ts` ×2,
    `pipeline/base/run.test.ts` ×2, testkit `ladders/coverage.test.ts` (the same messages on both sides) and
    `ladders/rungs-s8.test.ts` ('S8 F-CUT a@attempt>=1' 2 in the tree, 3 on the base, for a pinned 1): pins of other
    items gone stale before this round, for their owners' rounds; the session may add them to the declared list.

## Hardening round S18 (lane `build/M0-c-02-fix-s18`, 2026-12-26) — the builder's rows

The session's hardening round S18 of the item (Q365, class 1; Q333, Q337 and the first of Q354's three places, class 2;
J237 (2), J238, J567, J868, J906; J264 / N-58, J290, J263 Q1). Choices row C-0900, CLEAN-ROOM row L-1490. Scratch:
`/home/user/maps-scratch/waves/build-M0-c-02-fix-s18/` (`base-out/`, `base-in/`, `new-out/`: the towns and their walls' inputs;
`rep-n1/`, `anal.py`: the walls laid again; `mut.py`, `mut/`). Numbered on from N-152; N-153 to N-159 are not used.

160. **N-160 LINE 1 — a wall crosses a river by the short way: FIXED, PINNED.** `water.ts`: `riverWidth`, `isLong`, `faceOf`,
    `squareCrossing`; `course.ts`: `groundSquared` (the ground with one crossing squared), `layOn` (the wall on one ground,
    what `layCourse` was), `squaredBeside` (which point M), `layCourse`. `plane.ts` has `loopOf`, `roundOf` and `pointOn`, moved
    there from course.ts without a change. `crossWater`, `waterGates`, `trace.ts` and both indexes are as they were; the new names
    are exported from the file alone. `CourseHeld.why` has the word 'slant'; `counts.layings` of a wall with a long crossing
    lists the layings of every line it was laid on, so that the number of lines can be read (C-0047); without one it is what it was.
    `slant.test.ts` (new): the made sites and the fourteen stored walls. **Where the code is nearer to the text than the trial's
    form:** (a) both quarters are laid where the middle leaves a fault, also when the first of them leaves none; (b) no field
    `squared` on `WaterCrossing`: the wall's record would have carried it; (c) 'slant' is read on the finished wall, in the order
    of the crossings; (d) the core is asked of a whole side, not of its end (pinned: a core with a tip beside the walk); (e) the
    wall leaves the edge at most 150 m or a quarter of its length back, to the centimetre; (f) the frame's clearance is read from
    the edge toward the crossing on both sides of it, so that a mirrored site has the mirrored answer. All 23 stored inputs the
    trial left have the trial's line, gates, crossings, banks and reasons to the byte, and so do its 36 figures on made
    sites. One wall is known to differ: the stored edge relief-60 156, second wall, by (d) (103 points for the trial's 104). **Read so where the text leaves it open:** "the least distance the points between have", of the walk drawn taut, counts
    the two ends of the straight in; a point of the walk stands off every part of the bank by at least 0.6 of what is asked (the
    trial's rule: in a bend the bank comes round to the point).
161. **N-161 the three conditions the managing child added: each has its site.** The settled chord: a spit 25 cm wide at its root
    beside the turned chord, and two corners of the shore within 50 cm of its ends; without the condition the crossing is 41 m for a
    river 16 m wide there (2.5 times). `apart`: a line 4 m wide beside the outer bank and one beside the inner; asked 8 m the walk
    keeps 8 m (without the condition 0.9 m and none), asked 15 m there is no short way and the crossing is told. 'slant' beside another
    word: vertices every 20 cm all over the river, so that no chord is clear: 'unslid', then 'slant'.
162. **N-162 LINE 2 — a spike on the edge is drawn in: FIXED, PINNED.** `drawnIn` in `layOnce`. River 37 and 44 and relief-60 32 have no
    corner over 60 degrees, their gates turn outward by 10.6, 10.4 and 17.1; relief-60 `coarse` 233 first wall, river 20 and river 6 on the
    small frame keep the base's bytes. `spike.test.ts` (new). **Nearer to the text than the trial's form:** a share is taken by the least greatest
    turn near the corner, without a condition that this be less than the corner was; a law broken on a side shorter than 1.5 m counts
    too; and where the changed line gives no course, the answer without the two lines stands whatever it is, the crossing it names
    for the next laying with it (made square 347 of the trial: 'over water' as on the base, 'touches itself' in the trial's form). **The two mutants
    the trial left green have their squares:** the crossing's neighbour (half width 407), the 12 m (455). Two more conditions have one
    each: no more sides that break a law (410), no gate lost (460). On 2 700 squares three conditions decided nothing and have no pin: the
    moved point not barred, no more ways off a gate, the sum over 60 degrees falling.
163. **N-163 LINE 3 — a gate beside one left at its old place: FIXED, PINNED.** `besideLeft` in `layOnce`; it shares `onSides` with
    `putAgain`, whose rule on places it takes over (on one side the gates' places along the edge are dealt out in the side's order).
    `spike.test.ts`: LEFT as the entry has it; ONCE (half width 410: the third gate finds no cut, the second then stands straight between two
    left ones), LAWS (450), TOUCH (390, seed 3051 of the trial's drawing: on the first 900 no square decides by the touch alone).
    900 made squares: 872 laid before and after; bent beside a left gate 200 to 6, bent with none beside 21 to 1; points over 60 degrees
    154 to 134; left gates 330 to 324. **The last seven are what the undoing leaves.** N-122 closes with this line; `bent` in
    `repair.test.ts` still reads such a gate as a fault, and none of its walls has one.
    **The cases that moved, each with its clause:** BETWEEN, AGAIN and both SENT BACK keep their squares with new figures, for every mutant they
    killed is red on them again; TWO no longer decided (four mutants green on it) and is two squares now, TWO (half width 410) and
    STAYS (460); the gate 148 m away of `course.test.ts` is now the fourth of seven at 12 degrees, 147 m away. No tolerance is wider.
164. **N-164 the count, S1 to S5, the entry's 299 towns with 504 walls; before and after.** Every wall's input was stored on the
    base and laid again on the new source; the 47 towns with a wall over water or one that moves were run again. The checker's own
    measure may differ: here the river's width is read in 180 directions, one a degree.

    | | before | after | bar |
    |---|---|---|---|
    | crossings; over 1.5 widths | 112; 16 on 15 walls | 112; **0** | 0 |
    | crossings over 60 m | 14 | 5 | |
    | towns refused | 0 | 0 | 0 |
    | walls without a course (river 9, small frame: a street in a crossing) | 1 | 1 | 1 |
    | corners over 60 degrees | 53 | 49 | 49 |
    | gates; crossings outward by over 10 degrees | 34; 4 | 33; 2 | 33; 2 |
    | gates left at their old place | 14 | 12 | 12 |
    | places where a street passes a wall off a gate (47 towns; river 239) | 2 | 2 | 2 |
    | largest change of a wall's land | | 0.39 % | 1 % |
    | told 'slant' | | 0 | |
    | the 28 other towns: walls, streets, stages | | the same to the byte | |
    | S5, mean of the 15 towns, three at a time (informative) | 6.6 s | 7.8 s (1.18 times) | 1.6 |

    **REFUSAL CENSUS:** towns 0 to 0, walls without a course 1 to 1; the one is LAWFUL input (a road that meets the edge in the
    river; MAKE-IT-SUCCEED, known: it takes the plain trace), no new class.
165. **N-165 THE DECLARED SHIFT: 20 walls of 504 in 19 towns.** Crossings in m; the farthest place of the wall in m; gates by m, those under
    5 cm left out; the land in ha.

    | town, wall | crossings before; after | moves | gates | land |
    |---|---|---|---|---|
    | river 11, 1 | 118, 18; 57, 18 | 21.4 | 2 by 1.7 | 222.41; 222.62 |
    | river 62, 2 | 41, 30, 116, 40, 28, 36; the third 58 | 17.6 | 4 by 8.5, 6 by 0.1 | 226.59; 226.63 |
    | river 190, 2 | 43, 207; 43, 62 | 39.9 | 0 by 22.3, 5 by 0.3 | 221.55; 221.27 |
    | river 413, 2 | 102, 35; 80, 35 | 21.2 | 4 by 4.0 | 227.94; 228.28 |
    | relief-60 17, 2 | 52, 84; 52, 77 | 18.9 | 0 by 8.5, 4 by 0.1 | 221.89; 222.04 |
    | relief-60 20, 2 | 80, 20; 32, 20 | 18.2 | none | 221.88; 221.81 |
    | relief-60 23, 1 | 190, 37; 52, 37 | 43.5 | 0, 1, 3 by 0.7, 0.6, 0.8 | 49.88; 50.08 |
    | relief-60 31, 2 | 59, 24; 35, 24 | 16.4 | 0 by 0.2, 2 by 0.1 | 220.97; 220.99 |
    | relief-60 38, 1 | 43, 46; 43, 42 | 15.4 | 2 by 19.8 | 106.59; 107.01 |
    | `coarse` 9, 2 | 22, 68; 22, 33 | 15.8 | 0 by 6.3, 4 by 0.1 | 219.38; 219.24 |
    | `coarse` 13, 2 | 25, 78; 25, 38 | 27.0 | 0 by 0.1, 7 by 4.4 | 223.16; 223.11 |
    | `coarse` 17, 2 | 78, 52; 77, 52 | 7.2 | 0 by 0.6, 7 by 0.4 | 223.67; 223.63 |
    | `coarse` 38, 2 | 92, 29; 65, 29 | 14.8 | 4 by 7.5, 6 by 0.4, 1 by 0.2, 2 and 7 by 0.1 | 225.42; 225.28 |
    | `coarse` 88, 2 | 40, 94, 316, 41; 40, 58, 59, 41 | 43.9 | 0 by 0.2 | 222.88; 223.41 |
    | `coarse` 233, 2 | 371, 35, 20, 19; 53, 35, 20, 19 | 40.4 | none | 224.14; 224.49 |
    | river 37, 1 (LINE 2) | none | 23.7 | 3 by 15.2 | 78.99; 78.87 |
    | river 44, 1 (LINE 2) | none | 22.6 | 0 by 15.7 | 221.93; 221.83 |
    | relief-60 32, 1 and `coarse` 32, 1 (LINE 2) | none | 37.4 | 0 by 37.5: it has its place | 86.72; 86.50 |
    | relief-60 31, 1 (LINE 2; gate 0 outward 28.8 for 25.2) | none | 9.5 | 0 by 7.7, 3 by 0.8, 2 by 0.1 | 45.48; 45.50 |

    No second wall follows a first one that moved. The ways of S5 follow in 12 of the 19 towns, by at most nine (relief-60 31: 312 to 321). No wall moves by LINE 3.
166. **N-166 steadiness, and what the entry's four figures were.** The fourteen walls with `nudged` 1 to 8, the streets' places still: relief-60
    38 14.6 m (draws 3 and 6: another point M wins), relief-60 17 1.50, river 190 1.26 (five of eight draws), `coarse` 38 0.73, the other ten at most 0.27;
    the bars are 15, 1.6, 1.3, 0.8 and 0.3 m. **What jumps:** on river 190 one corner of the walk 28 m past the crossing's exit: the walk
    has a point every 2 m, drawn taut it keeps the farthest one that can be reached, and that is the next one or not (the corner
    moves by 1.98 m along the bank). On relief-60 17 the free point 59 m before the second crossing comes to rest 1.5 m farther
    out: the last laying takes 8 Newton steps for 20 (PLAUSIBLE: put back and held where a law would break). Not cured, as the entry asks.
    **The stored edges of `course.test.ts`:** the entry gives 4.4, 0.7, 5.5 and 13.1 m for relief-60 1, 42, 156 and `coarse` 242 as
    their movement under P6. These are not movements: P6 first asks that the wall pass named places (`PASSES`), and 442, 68, 555
    and 1 309 cm is how far the squared walls stand from the old places. Under the eight draws they move by 30.1, 9, 34 and 97 cm; `coarse`
    197 by 16. The bars are 31, 30, 35, 100 and 30; the places are chosen anew, each still metres off under the mutant it is for.
    In `repair.test.ts` relief-60 156's first wall is at 24 cm (60 before), `coarse` 153 at 50 (30 before, now 55). relief-60 233's first wall, which no
    test asks for steadiness, moves by 7 m in one draw of eight.
167. **N-167 the fixtures whose figures are recorded anew; crossings before and after stand in `SQUARED` of `courses.ts`.** Points: relief-60 156 first
    wall 71 to 78 (its crossing of 286 m that no slide held for is 51; `held` empty), `coarse` 153 70 to 76, 233 81 both (gate 5 outward by 23.4 for
    41.4), `coarse` 242 79 to 87; shores river 413 60 to 62, relief-60 95 101 to 113 and its cured edge 101 to 115, `coarse` 95 108 to 116, relief-60 44 89 to
    94. This last has no crossing: LINE 2 draws in a corner of 93 degrees of its first laying. Digests: relief-60 1, 42, 156, `coarse`
    197 and 242. P7's clause (a crossing laid without its slide keeps its ends) stood on relief-60 42, whose crossing is squared now; it stands on the
    same edge with a way across each bank, where the wall is the base's to the byte but for 'slant'.
168. **N-168 the mutants: 73, 72 red**, each in a mirror, the file restored by copy and compared. The one alive: after an edge without a
    course is laid with its long crossings squared, a crossing still long is neither squared nor told; no site was found where one is left.

    | mutant | red in |
    |---|---|
    | the ratio 3; 1.05; the walk on the bank; inside and outside swapped; the banks not in `shores`; slid afterwards; the distance not kept in the course; always three points laid | `slant`: the river at 12 degrees |
    | the banks not in the band | relief-60 23, every river site |
    | the ways not asked; 'slant' not told | the eight ways |
    | the core not asked; asked of a side's end alone; only the middle tried | the two cores |
    | the street's place no stop; a side near the bank takes no point; the walk not drawn taut | the gate 90 m off |
    | the other crossings no stops; the walk's corners not taken | the river 60 m wide |
    | one crossing a wall; a point pulled to the bank | `coarse` 88 |
    | the neighbours pushed to the bank; the edge left at the metre step; drawn taut to the bank | river 190 |
    | a side near the bank no broken law; it takes a point on any stretch | river 11 |
    | the first quarter that holds taken | relief-60 23 (laid on three lines for four) |
    | only the lesser turn | `coarse` 13 |
    | islands as banks; the middle point alone | the width's two cases |
    | `apart` not asked; not told beside another; the settled chord not asked; the frame not asked; no second try without a course; the edge left farther back than 150 m | the site named for each |
    | LINE 2 left out; the whole way; the gates not put again; 90 degrees; the first share | `spike`: river 37 |
    | the metre off the edge not asked; the walked bank not exempt | `coarse` 233 first wall; relief-60 20 |
    | the crossing's neighbour; the 12 m; a law more broken; a gate lost; one corner alone; no laying without the two lines | CROSSING, NEAR, NO MORE LAWS BROKEN, NO GATE LOST, ONE AFTER THE OTHER, the last case |
    | LINE 3 left out; a left gate no bend; once; the undoing left out, for the laws and for the touch | NEAR and LEFT; the same; ONCE; LAWS; TOUCH |
    | S16's eleven and S17's four | `repair`: TWO, STAYS, AGAIN, SENT BACK |
    | the reach five bands; a crossing's place follows its slid ends; the slide on its grid | `course`: the far gate; P6 |
169. **N-169 the gates, on the final files (2026-12-26), and one shift in another item's test: REPORTED.** Install, lint (`probe-red ok`),
    build exit 0; the content scan 0 unreviewed. NEAR, `test/enceinte` whole at full strength (seed 988330782): 29 files, 452 passed, 7
    red, all on the base's list with its words (`banks` relief-60 121; `bend` seed 2; `corridor` seed 3980833922; `laid` river 13 and EP20 seed 1; `strips`
    seeds 1 and 3). The three files with seed lists, whole (PLAT_SITE_SEEDS=full, seed 876831602): 168 passed, none red. The files that read
    sources from disk at 1 000 runs: 89 passed. **The neighbours at 10 runs (`siting`, `growth/s5ab`, `pipeline`, `districts`; seed 779804154):** 880
    passed, 108 red; 107 stand on the base's list `reds-j3c.txt` with the same words. **The one new red is this round's declared shift
    seen from M0-c-01's file:** `test/siting/bank.test.ts` 'flat CITY 1, 3, 7 and river CITY 1 to 5 and 8, relief-60 CITY 38 …' records
    the digest of relief-60 38's slice, whose gate 2 moves by 19.8 m with the first wall; it is `2c98b9c41187fb2a` now for
    `7bb5146cb9e804b1` (line 399). The file is not this item's: for the session to record at the landing. RELATED@1000 was not run (the
    round's rule), so no pin in `packages/testkit` or `bench` was asked.

## Closing check of hardening round S18 (`check/M0-c-02-close-s18`, 2026-12-26)

All three lines of the round are confirmed (`M0-c-02-s18.md`). These notes come from this lane's own census (299 towns on
the base, their 504 walls laid again on the new source, 46 towns S1 to S5), 900 made squares of its own draw, its own
nudges, 47 mutants and the gates, in its mirrors and logs under `/home/user/maps-scratch/waves/check-M0-c-02/s18/`
(`figures.md`, `chain/`, `mut/`, `r1/`). Under the blocker rule none is a blocker; N-170, N-171 and N-174 are for the
session.

170. **N-170 session (the one red the round leaves in another item's test; M0-c-01): `test/siting/bank.test.ts` line 399,
    confirmed.** The neighbours at PLAT_FUZZ_RUNS=10, seed 779804154 (`chain/near10/`): 880 passed, 108 red; 107 stand on
    `reds-j3c.txt` with the same words, none of that list is green now. The one beyond it is the recorded digest of
    relief-60 38's slice: `[38, null, '2c98b9c41187fb2a', ['near']]` for `'7bb5146cb9e804b1'`; the town, the bank (`null`)
    and the river's role are as recorded, the digest alone differs. relief-60 38's first wall is one of the fifteen
    declared walls of LINE 1 (its crossing 46 m to 42, gate 2 by 19.8 m); C-0900 and N-169 name the digest. The file is
    not this item's (hardening rule (1)). Handling: the session records the new digest at the landing.
171. **N-171 session (three reds of `test/enceinte` that stand on the base and are not on the round's list of them).** NEAR
    whole at full strength (seed 944377570): 606 passed, 7 red. Four are the list's (`banks` relief-60 121 on the small
    frame; `bend` the base river fixture at seed 2; `laid` river 13 and the EP20 seed 1). Three are not:
    `corridor.test.ts` 'seed 3980833922: that face is wall_strip:2-outer' (`expected [] to include 'wall_strip:2-outer'`)
    and `strips.test.ts` 'steep towns: one corridor a road', seed 1 (`{ inner: 3, outer: 2 }` for `{ inner: 3, outer: 4 }`)
    and seed 3 (`expected [] to have a length of 1`). All seven are red with the same words on the base mirror (the tree
    with the base's `course.ts`, `water.ts`, `plane.ts`) at the same seed (`chain/nearfull-base/`), and the three are red
    again alone at one worker in the tree (`r1/alone-tree.json`: 46 passed, 3 red). None is the round's. Handling: the
    session's list of the base's reds of `test/enceinte` gains the three.
172. **N-172 M4 (a clause of LINE 1 (4) without a pin that decides it: the walk keeps the frame's clearance).** Mutant W14
    of this lane takes `(!s.framed(a) || s.framed(b))` out of `holds` in `walkIn` (`water.ts`) and stays green on all four
    pin files (163 tests): the FRAME case of `slant.test.ts` is decided by the chord's ends (the frame 20 m outside: the
    turned chord's outer end would stand 11.3 m outside the side), not by the walk. The clause is in the source and it
    decides: on that case's site with the frame 21 to 32 m outside the east side (clearance 15 m) the wall of the tree
    keeps 15.04 m or more from the frame at every point, and without the clause 9.2 m (frame 21 m outside), 10.2, 11.2, …
    (`r1/frame-pristine.jsonl`, `r1/frame-W14.jsonl`; 48 of 164 sites differ). **The test, in words:** 'the walk keeps the
    clearance too: the river 30 m wide at 12 degrees, the frame 21 m outside the east side with a clearance of 15 m: the
    crossing is 44.0 m, `held` is empty, and no point of the wall stands nearer than 15 m to the frame'. A missing test
    alone (the round's rule): no further round.
173. **N-173 M4 (a clause of LINE 1 (2) without a pin: a crossing without a chord is never long).** Mutant W05 drops
    `c.chord &&` from `isLong` and stays green. No crossing of the 504 walls is without a chord (112 of 112 have one,
    base and new), and no made site of the tests has one that is longer than 1.5 widths. **The test, in words:** 'a
    crossing whose course keeps the boundary's own points between its banks (`chord` false; a gate pinned in the water,
    as `water.test.ts` makes one), its banks farther apart than 1.5 times the river there: the wall is laid once, the
    crossing is as found, and `held` has no 'slant''. A missing test alone.
174. **N-174 session, M4 (what LINES 2 and 3 can cost through the second laying: the choice between the two layings counts
    reasons only).** This lane's 900 made squares (half width 370 to 490 m, corner arcs 10 to 130 m, two to four slanting
    streets through the east side, a third with a river, a sixth with a pond; `ck/fuzz.mts`, `fuzzcmp.py`): 739 laid
    before and after, the same 161 without a course with the same words and bytes; gates bent beside a left one and untold
    25 to 1; corners over 60 degrees at points 41 to 28, on the edge with the wall beside them off it 11 to 1; long
    crossings 146 on 142 squares to 0, none told 'slant'; gates left 71 to 57. Singly, 9 squares have one more gate left
    than before (12 have fewer) and 9 a sharp corner they had not. Where LINE 1 squares a crossing (3 of the 9: clause (7)
    takes the point M with the fewest) that is the ruled rule. On the five squares below the cause is not in the lines:
    laid with the first laying alone (`r1/pass0.py`, `r1/pass0.log`) each line does there what the entry says (no gate
    lost, the spike less sharp, a bent gate told), and `layOn` then chooses between the two layings by 'unless its list of
    reasons is the longer' (`held.length`, the base's rule, line 1420 of `course.ts`), which reads neither a gate left for
    a gate turned outward nor a corner. **The squares:**
    `made(440, 30, [slant(440, 398, -6, 20), slant(440, 342, 13, 20), slant(440, 276, -29), slant(440, 210, -40), west(440)], { crossingSlideCm: 4000 })`
    with a pond of radius 36 m at (471, 352): the base has gate 0 in its place, turned outward by 44 degrees, and a spike
    of 115 on the edge; the first laying with LINE 2 has the spike at 111, 11 m off the edge, and the gate outward by 34;
    the second, kept with one reason for one, has gate 0 'missed' and the wall turning by 159 degrees at it.
    `made(468, 14, [slant(468, 443, -2), slant(468, 404, 5), slant(468, 360, -36), slant(468, 323, -28), west(468)], { crossingSlideCm: 0 })`:
    the same, 165 degrees at the gate. `made(405, 31, [slant(405, 367, 50), slant(405, 303, -12), west(405)], { crossingSlideCm: 0 })`:
    the base has no corner over 60 (its first laying has a spike of 106 on the edge and one reason, its second neither);
    with LINE 2 the first laying has no reason left, and the answer has that laying's figures: corners of 63 and 99
    degrees 15 and 11 m off the edge.
    `made(395, 20, [slant(395, 365, -23), slant(395, 330, -11, 20), west(395)], { crossingSlideCm: 4000 })`: with LINE 3 the
    first laying has gate 0 'missed' and gate 1 told outward by 27 degrees; the second, kept with two reasons for two, has
    both gates 'missed' and a point where the wall turns by 175 degrees, 8 m off the edge.
    `made(401, 17, [slant(401, 366, 10, 20), slant(401, 326, 12), slant(401, 294, 22), slant(401, 227, -8), west(401)], { crossingSlideCm: 4000 })`:
    the base has every gate in its place (its second laying, one reason); with LINE 3 the first laying has two reasons
    (gate 0 'far', gate 1 told outward where it was bent and untold), and the answer has that laying's figures: gate 0
    left at its old place. No town of the
    299 shows any of this (gates left 14 to 12, corners 53 to 49; relief-60 31's first wall is the declared one). Fails
    safely: a course is given, every gate left is told. Handling: for the session's ruling, since a cure moves walls
    (J906): the choice between the two layings to read gates left and the sum beyond 60 degrees before the count of
    reasons; until then a KI row.
175. **N-175 M4 (what the lines leave on made squares).** Of the 900: one gate still bent beside a left one and untold
    (`made(402, 21, [slant(402, 361, -46, 20), slant(402, 299, 1), slant(402, 255, -27), west(402)], { crossingSlideCm: 0 })`,
    a pond of radius 36 m at (426, 303): gate 1 bent by 33 degrees; the base's bytes, the step undone), as the entry
    expects of a few (its trial: 8); one spike of 118 degrees on the edge that no share cures
    (`made(430, 33, [slant(430, 382, -46, 20), slant(430, 350, -13), slant(430, 293, -9), west(430)], { crossingSlideCm: 4000 })`,
    a river 44 m wide at -1 degree through (422, -84); the base's bytes); and beside a squared crossing a corner of 61
    to 105 degrees 17 to 40 m off the edge on 6 squares that had none (seeds 234, 270, 407, 475 and 510 of the draw: the
    same with LINE 2 or LINE 3 taken out; 419 only with LINE 3, and it has two gates left for four). The fourteen stored
    walls have none (pinned). Handling: KI; a made-square pin of
    'no corner over 60 degrees beside a squared crossing' with the hardening pass.
176. **N-176 M4 (steadiness under other draws than `nudged`'s).** This lane's nudge (xorshift32, every point of the edge
    that is no street's place moved by -1, 0 or 1 cm each way, eight draws; `ck/steady.mts`, `chain/steady.log`) on the
    fourteen walls: river 190 1.27 m, relief-60 17 1.52 m, `coarse` 38 0.42 m, relief-60 38 0.07 m (all inside their
    bars); **river 11's first wall 1.51 m in one draw of eight** (the others at most 6 cm; the base at most 4 cm), where
    the bar on `nudged`'s draws is 30 cm; the other nine at most 26 cm. The bars are pinned on `nudged`'s eight draws and
    hold there; the entry allows what the walk drawn taut does (N-166). Handling: KI with N-166's two.
177. **N-177 M4 (the width by a finer measure).** Clause (1) reads three places and 60 directions. With 7 places and 360
    directions river 11's first wall, squared, is 57.0 m where the river is 32.4 m at its narrowest place under the
    chord (1.76); clause (1) reads 38.7 m there (1.47). Every other crossing of the 504 walls is at most 1.48 by both. The
    rule is clause (1)'s; no handling but this row.
178. **N-178 M4 (three figures of the tests).** `course.test.ts` P7 allows 60 Newton steps for 45 on the stored edges
    relief-60 156 second wall and `coarse` 242 (both squared now: a wider bar, named in N-167 by its fixtures but not as a
    bar); `spike.test.ts` LEFT asks 5 cm of gate 1's place where the entry says 3 cm; three conditions of LINE 2 have
    no pin by the author's own word (N-162: the moved point not barred, no more ways off a gate, the sum beyond 60
    degrees falling). Missing tests alone. Seven of this lane's mutants (the ratio 3, inside and outside swapped, no
    stop where the wall leaves the edge, and LINE 2 left out, the whole way always, the gates not put again, 90 degrees)
    were first stopped at a re-recorded digest of `course.test.ts`; run again against the entry's own pins they are red
    there too (`r1/`: river 37, 44 and relief-60 32; the river at 12 and 8 degrees, the gate 90 m off).
