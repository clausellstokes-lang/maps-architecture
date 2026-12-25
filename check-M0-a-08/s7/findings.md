# check/M0-a-08-close-s7 — figures and note drafts

## Measured (first seat)
- gates in the tree: install 0, lint 0 (probe-red ok, kernel-boundary ok), build 0, landed:verify flow-7 --item M0-a-08 ok (1 record), scan 120 hits 120 allowed 0 unreviewed.
- tests at PLAT_FUZZ_RUNS=300, seed 20261225, mirror: kernel/test/arr/booleans-buffers 6 files 117/117 (7 s); testkit arr-booleans-buffers + runner + arr-bands
  {harness, attracted-input, agreement-tilerings} + kernel bands {tileRings, exactread, consolidated}: 19 files 432/432 (54 s); bands {derived, exactPlain, vertexcontact, shadow} 92/92 (158 s).
- own probes, smoke at N=600 seed 7: P1 36 165 points 0 wrong, 0 door, 0 warn, 0 perm (47 empty); P2 600 buffers 0 door 3 313 points 0 wrong, 511 offsets 0 door 29 525 points 0 wrong,
  511 insets 55 collapsed 0 lastCm wrong (274 E_NON_CONVEX, 93 empty), 0 E_INVARIANT; P3 600/600 the base's bytes (86 without a part); P4 603 cases 597 laid 6 overlap 37 951 points 0 wrong.
- towns, test size (80 on both trees): NEWLY_REFUSED [], relief-60 23 refused S5 E_INVARIANT on both (same bug record: cls E_INVARIANT, key S5@town:10bqcwtcw044g),
  relief-3000 26 laid on both, cut calls 1 504 E_INVARIANT 0, water moved in 7 towns (relief-60 2 0.7, 12 0.6, 13 0.7, 22 0.4, 23 25.8, 38 0.4; relief-3000 23 35.6 cm),
  over 5 m: relief-60 23 (s3.slice.gates 2 175 cm; its traced line 1 460 cm), stage warnings differ: relief-3000 27 (+1 W_SETBACK_LOOSE on the tree), relief-3000 30 (−1);
  report.kernel.warnings tallies (W_ATTRACTED, W_STRETCH_SHARED) differ in almost every town (the walls move): information.
- tileRings family at 10 000: base overlap 1 131, tree 1 472; both laid 8 518, both refused 1 121, tree-only 351 (345 a hole as drawn, 6 only in the rings rounded together, 0 none),
  base-only 10 (none with a hole as drawn). census/tiles-10000.json keeps the six inputs and the ten.
- landed:verify of the loans' owners: M0-a-09, M0-c-02, M0-k-04, M0-d-07 FAIL "the tree no longer matches … (changed since)" on the loan files (kerb.ts, tileRings.ts, arr/index.ts,
  the bands' tests, rungs.ts, testkit src/invariants + runner tests, kernel-boundary.allow.json): the round re-landed none of them (its notes 'For the session' 4, N-s6c-2).

## Note drafts (none a blocker so far)
- N-s7c-1 the loans' files stand in no record of the round: the session attributes them at the landing (the four landed:verify lines above).
- N-s7c-2 tileRings: 6 of 10 000 runner draws are refused `overlap` where the piece as drawn has no hole and the rings snap-rounded together have one (LINE 4's own rule);
  lawful as drawn -> a finding for the session with the inputs (census/tiles-10000.json `snappedOnlyInputs`); the base refused 10 such, now laid. Handling: M1 (the seed clip's caller) decides.
- N-s7c-3 tileRings.ts's header still quotes §3.4's "one overlay of the storey's rings" and "the overlay placed on its sides" (design quotes); booleans.test.ts keeps two titles that
  speak of 'the scratch frame' and 'bridged' (C-0196 (1)) on tests that now pin plain results: wording, M4.
- N-s7c-4 the nine reds of site/test/water and testkit ladders/rungs-river stand outside LINE 1 (h)'s words (six hold a text, one stands under testkit/test): the same change read by
  other words; a question for the session, as the author puts it.
- N-s7c-5 report.kernel.warnings (the run's tallies of W_ATTRACTED / W_STRETCH_SHARED) move in almost every town: not a stage report's warning; information for the joint tree.
- P6 (information only, never a gate): the crossing check's share of `cutRegion`'s time, the mirror against a copy without the check, median of 5: two squares 1.1 %,
  a buffer of 120 points (239 parts) 2.9 %, an offset's difference (60 edges, 120 parts) 6.3 %, the union of a ring of 400 points with one of 3 000 19.9 %, 40 tiles 0.8 %:
  under a third everywhere, as C-0646 (4) states (1.4 to 6 %, 28 %, 10.7 % over the CITY towns).  The temporary copy (mirror/packages/kernel/src-nocheck) is deleted.

## Second seat (re-entry after the chain, 2026-12-25)
- chain read whole; 8 held-back mutants (mut/mutants2.py) and 3 further (mut/mutants3.py: G01 – G03) run: 57 in all, 52 red, survivors F14, G03, G01, G02 (the failing line) and F19 (note N-s7c-6).
- probes/p4-class.mts + probes/out2/p4class-{11,12,13}.json: P4's 53 'overlap without a hole' = 10 a hole as drawn, 43 only in the rings rounded together, 0 neither.
- a planted neck reaches the runner's note and arr-bands' count on the unmutated mirror (the probe neck.test.ts stood in mirror/packages/testkit/test/zz-check; deleted with the folder — its body is quoted in the lane's transcript only; the recipe: a tileRings primitive on a constant input [joined, far] with plant.service returning [[T(0), T(1003)], [far]]; judgePieces with an oracle that returns [joined]).
- verdict FAIL on one line (plat/docs/build/checks/M0-a-08-s7.md §1a); notes N-s7c-1 – 7; CLEAN-ROOM L-1191; records check-M0-a-08-s7, check-M0-a-08-notes; the mirrors' node_modules and zz-check deleted (the sources of mirror, mutmirror, inst, base stay for a successor: re-install to use them).
