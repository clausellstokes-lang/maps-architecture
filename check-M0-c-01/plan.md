# check/M0-c-01-close-s9 — probe plan (written 2026-12-25 before any author note, CHECKPOINT or scratch file of the builder was read)

Read so far: the brief; siting/{levelset,gates,slice,rounded}.ts whole; the titles of the siting tests; M0.md section 3.

## Gates (tree)
install --frozen-lockfile, lint (probe-red quoted), build, landed:verify flow-7 --item M0-c-01, scan (0 unreviewed).
NEAR full strength: tools/session/near.sh over packages/layout/test/siting + packages/tables/test.
Scan tests: siting test files that read sources from disk, PLAT_FUZZ_RUNS=1000, one run.
Four neighbour folders (enceinte, backbone, growth, pipeline) at PLAT_FUZZ_RUNS=10: my own red list against the builder's 49 declared.

## Mutants (targeted; each against the siting folder; own mirror)
LINE 1
 A01 sameRound always true (memory key without the rounding)            -> byte-identity after a rounded one / other way
 A02 sameRound ignores keep identity
 A03 sameRound ignores first
 A04 sameRound ignores reachCm
 A05 gatesOnBoundary: crossingPoint without set.rounded (gate at midpoint)
 A06 roundChosen: clearNodes left out of keep
 A07 roundChosen: wantNodes = the chosen land (selectNodes') instead of the threshold's
 A08 crossingPoint ignores rounded (contour at midpoints on a rounded set)
 A09 stageOneRound rounds an unwalled stage too
 A10 stageOneRound first:false
 A11 stageOneRound reach a constant 15000 instead of the table's cell
 A12 pinGates asks stageOneSet without round
 A13 selectionOf: filled left at chosen.pockets.length with round
 A14 pick contour rounded
 A15 crossingAt clamp dropped (CROSS_MIN)
 A16 roundSelection tie of two equally near: the smaller
 A17 selectionOf: landCm2 counted from chosen, not the rounded
LINE 2
 B01 one draw per candidate in list order
 B02 draw keyed on candidate index (u[c % 360])
 B03 DEGREES 359
 B04 floor -> round of the degree
 B05 draws made once for all picks
LINE 3
 C01 destination left at the old point
 C02 routeIndex left
 C03 edge left
 C04 gateSites[i].at left
 C05 tolerance 60 -> 600
 C06 of two edges as near the higher index (<=)
 C07 writes the given slice's gate in place
 C08 length check dropped
 C09 off-route: throw instead of err
LINE 4
 D01 one bank enough (spanned not asked)
 D02 pockets not filled again
 D03 land share >= 0.5 not asked
 D04 T = 0 water not kept
 D05 clearNodes not re-applied after the water goes
 D06 memory key without span
 D07 span applied also with round (round's own water rule overridden)

## Own probes (my code, my mirror)
 P1 outline corners (25 m arms, own measure) on flat / river / relief-60 slices; gates of boundaryOf vertices of contour and outline; plaza inside and clear; land = threshold's.
 P2 levelSet byte-identity: unrounded after rounded at the same t on ONE field object vs a fresh field, and the other way; with spanReachCm in between too.
 P3 picks: draw count 360 per pick with a counting stream; prefix; a candidate added that cannot win changes no pick; stability measure when the land grows 220 -> 222 ha.
 P4 withGatesAt on real slices: four places one point; identity; input not written (deep snapshot); typed failure; gates in = gates out.
 P5 spanReachCm: made rivers 60/100/200 m, lake, dry byte-identical; no stage passes it (source grep: NO SHIFT).
 P6 refusal census after (CITY, frames 240/300/400 ha, test size) against the before figures; the four declared towns' edges looked at (ring simple, one ring, gates on it, plaza inside); a fifth refusal = failing line.
 P7 determinism: s3Slice twice, same bytes, also in another order of calls (the memory LAST across fields).
 P8 API frozen: siting/index.ts and the barrel exports vs. what the lines allow (no export added).

## State at the hand-off (first seat, 2026-12-25) and the exact steps after the chain

DONE (files): gates/ (install, lint, build, landed:verify, scan: all 0); near/ + near.out (NEAR full, rc 0, 564/564, seed 975004376);
own.log, span.log (own probes, all ok); mut/ + mutant-table.md (42 mutants: 40 red, A13 and D07 SURVIVE, both shown not
equivalent: filled.log, d07-tree.log, d07-mutant.log); steady.log (the picks' steadiness); census-A in part.
The verdict draft stands in plat/docs/build/checks/M0-c-01-s9.md (FAIL: F1, F2), every open row marked PENDING <log>.
The notes' section of this check stands in plat/docs/build/checks/M0-c-01-notes.md (N-s9c-1 .. 3), NOT yet landed.
The ledger row's draft: ledger-row-draft.txt (L-1150; no choices row is owed).
Mirrors m1, m2 clean (every mutant restored and compared); m3 holds ONE probe line in packages/layout/src/pipeline/base.ts.

AFTER chain.done (reuse every log with its .rc; run nothing again):
 1. cat census-A.rc census-B.rc scan-tests.rc near10.rc; grep -c . census/err.log (must be 0 lines).
 2. python3 sum.py  -> section 4 of the verdict: refusals per family (a refusal outside relief60t 12, 23 and rivert 149, 280 is a
    failing line; before: CITY 1 (relief60c 239), flat240 5, all else 0), the corners (worst per family; over 60 known: rivert 2,
    smallriver 103, 952; flat240's rim towns N-s8c-4), the flags (smallriver 386 = N-s9c-2). Look at census/relief60t/12.json and
    23.json: rings 1, simple, land = threshold, gates on contour and outline, plaza in and clear -> 'the edge is right'.
 3. tail scan-tests.log -> section 2 (the builder had 14 / 14).
 4. tail near10.log; python3 reds.py -> section 2 and a short section: reds here and not in the builder's 49 are judged one by one
    (the head's declared list in the brief; a seed-dependent case re-run ALONE at one worker with near10/seed; no base mirror exists
    here to re-run on the base: say so). A red that shows a broken rule of the design over random towns is a failing line.
 5. Fill every PENDING row, keep F1 and F2 (and add a line only for a fifth refusal, a scan-test red, or an undeclared red of the kind above).
 6. Append ledger-row-draft.txt to plat/CLEAN-ROOM.md's seat ledger (check that L-1150 is still free).
 7. In plat/: corepack pnpm scan (0 unreviewed); read landed/check-M0-c-01-notes.json's owns first, then
    corepack pnpm landed -- check-M0-c-01-s9 --lane check/M0-c-01-close-s9 --wave flow-7 --owns plat/docs/build/checks/M0-c-01-s9.md
    corepack pnpm landed -- check-M0-c-01-notes --lane check/M0-c-01-close-s9 --wave flow-7 --owns plat/docs/build/checks/M0-c-01-notes.md
 8. rm -rf the three mirrors' node_modules by their literal paths; LANDED line in docs/lane-events.log; return verdict fail with F1, F2.
