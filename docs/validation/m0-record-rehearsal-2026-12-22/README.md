# The final record of M0, rehearsed (2026-12-22)

The question: if M0 closed tonight, could every exit bar be written down as met? Answer: of the 73 bars that can be judged before the Mac's timing run, 14 can be written now, 36 need only a run that the runbook lists (some after rounds that are still under way), 20 have a gap, 3 wait for the Mac or for the record itself. No gap needs a new design; one (N10) may need the owner's answer on the town walls. Nine of the twenty need nothing but a last run that stood on no list.

Files in this folder: **bars.json** (every bar, clause by clause, with status, evidence, gap and final runs; corrected and sorted by item), **runbook.md** (the final runs, corrected), and the four row files as their seats wrote them (kernel, determinism, layout, site-tests).
Read at db09b102, 6f628d35 and f00dcfe4 by the row seats; corrected against 87dfebb1, ledger up to J851. Nothing was run: no test, no build. A bar's id is its item and its place in M0-work.json (M0-b-04.2). NOBODY = found in no queue row, known issue, hand-off or remaining-work list. (E) = an estimate.

## 1. The count

| part | ready to write | ready after a final run | gap | waits for the Mac or the record | bars |
|---|---|---|---|---|---|
| kernel (M0-s-01, s-02, m-01, a-01 to a-16) | 6 | 10 | 7 | 0 | 23 |
| determinism and timing (M0-d, f, t-00) | 3 | 9 | 3 | 3 | 18 |
| layout (M0-b, c) | 2 | 7 | 5 | 0 | 14 |
| site and test harness (M0-e, k, x) | 3 | 10 | 5 | 0 | 18 |
| **all** | **14** | **36** | **20** | **3** | **73** |

M0 has 103 exit bars. The other 30 have no row, because nothing can be shown for them yet: 22 timing bars (Mac-4, and Mac-7 for a miss) and 8 bars against the reference data, which run after the record (C-0121).
Clause by clause (240): shown 124; shown on older code 66; shown at less strength 4; not shown 17; failing today 14; waiting for a running round 2, the Mac 8, the record 3; changed by a ruling 2. 19 clauses name no file the record may cite.

## 2. The gaps

| item | clause | what is missing | smallest work that closes it | who carries it |
|---|---|---|---|---|
| M0-a-01 | 10^6 random inputs, nightly | num/exact.ts: no run above 10^4, and the fuzz runner does not draw it | R4c on its two test files (time not measured) | NOBODY: **N2** |
| M0-a-04 | the same | the near-frame batches never ran at 10^6; the other four only on October's code | R4c on insert/step1-2 (17 min in October) | NOBODY: **N2** |
| M0-a-07 | the same | six of the eight face operations are not drawn by the runner | R4c on faces/bfuzz.test.ts, 4 to 10 core hours (E); after M0-a-07 S2, the rebuild's loader | NOBODY: **N2**; splitFace: Q49 |
| M0-a-10 | the same | curves, heap and searches, faceNeighbours | R4c on geom/bfuzz.test.ts, under 1 core hour (E) | NOBODY: **N2** |
| M0-a-08 | agreement with the outside oracles at 10^6 | no such run for any of the seven region operations, and 10^5 cases without attraction shown nowhere | R4d after M0-a-08 S7, about 10 container hours with M0-a-09's part (E) | NOBODY: **N3** |
| M0-a-08 | the same tests at other seeds | two seeds are red (Q211, Q212) | M0-a-08 S6 and M0-a-05 S18 | running: FK, EV |
| M0-a-08 | no wrong output on thin faces | 1 685 wrongly labelled faces over 80 towns; the switch will not reach walls, main streets, gates and banks | count what is left in S7's draft; the cure goes with the owner's answer on walls | NOBODY since J850 (4): **N10** |
| M0-a-09 | 10^4 inputs, no hang | one kerb input (draw 275) takes 8 to 17 s, over the bar's 10 s | a fixture with bounded work in M0-a-09 S23 | NOBODY: **N1** |
| M0-a-09 | 10^6 inputs | bandUnion never at 10^6; corridorUnion and tileRings never against the oracle | R4c and R4d after S23 | NOBODY: **N2, N3** |
| M0-a-09 | the rest of the bar | Q206; Q152's six red tests; Q191 | M0-a-09 S22, S23; rows 4 and 5 of the third batch | EW running; the one change; the session |
| M0-a-12 | the corpus report | the file is of 2026-10-04; the bar itself is met | R6, minutes, after M0-a-11 S9 | NOBODY: **N4** |
| M0-b-03, b-04 (3 bars) | the cut's bars on 10^5 faces | the only file with numbers (M0-b-04.json) is older than the code, and older still after the rebuild | R5: one run of 26 min | NOBODY: **N4** |
| M0-c-06 | blocks end at the street edge | 17 of 281 781 blocks, on 12 of 240 towns, lie further off than 73.5 cm | M0-b-03 S9 (4 blocks), the one change (13), then R1 | ES running; J848 |
| M0-c-06 | the bar's wording and counts | the "distance 0" gives way to round 2B's wording; two counts are missing in the summary (Q224) | the amendment at round 2B-B's landing | M0-a-09 S23, the session |
| M0-e-04 | number of districts; gate wards smaller | both fail on every whole town today | M0-e-04 S7, then R2 | EX running (Q217) |
| M0-e-06 | the same two clauses; the skeleton bar on real faces | both as above; district and river faces miss 0.5 %. After the cures one refused river (Q249) still stands exactly at the limit | M0-e-04 S7; M0-a-11 S9; M0-e-03 S7; the item's last round (Q180 (c)); then R2 | EX, FI running; FL drafting; end-of-phase batch |
| M0-e-06 | the harness's own pass | two hill towns fail its bridge receipt; R2's seeds do not hold them | both derived first in the item's last round | NOBODY: **N8** |
| M0-f-01, t-00 | the timing scripts' tests | the timing run's first act turns 15 tests red, and its own PR-tier timing then fails; the 13 Mac-only tests and the versions stand on no list | one small tests-only round before the freeze; Mac-1 and Mac-2 | NOBODY: **N5** |
| M0-f-03b | work limits measured | the table is not rewritten; the fit cuts 1.0128 per 1 000, just over the target | M0-f-03b S3 (its text has to name a margin), R14 | end-of-phase batch (Q118) |
| M0-k-04 | the fuzz bar whole | exits 1 on kerb input 275; 10^6 never ran; its summary is of 2026-10-18 | N1's cure; R4; R4b | **N1**; Q49; **N4** |
| M0-x-01 | the record's three tests | no folder it may write in, no ids for the bars, a contradiction on pending rows | one choices row | NOBODY: **N6** |
| M0-x-05 | every rung covered | the rebuild's new rung `commit` has no table row and no fixture | both at the one change's landing | NOBODY: **N7** |
| M0-x-05 | the coverage summary | one more write after M0-e-04 S7 and the new rung | R7, minutes | NOBODY: **N4** |
| M0-d-01 (waits) | the two registries freeze at M0's exit | no text names the act | one line in the record | NOBODY: **N6** |
| M0-d-06 (waits) | five legs agree | eight of ten runs need the Mac | Mac-3, before the timing run | the owner's Mac steps; the order: **N5** |
| M0-d-09.1 (waits) | 100 seeds on five legs | the same | Mac-5; the x64 half earlier in R9 | the owner's Mac steps |
| no bar | the world-and-sites gate | "M0 does not close without it"; last read on 2026-10-17 | R20, under 1 h (E) | NOBODY: **N4** |
| no bar | evidence the record may cite | gates, sweeps and batches leave no file under plat/docs/build/; none covers today's merged kernel | one short check file each | NOBODY: **N9** |

## 3. New queue rows, ready to paste

Columns as in docs/M0-FIX-QUEUE.md. Filed as Q251 to Q260 (J852), N1 = Q251 and so on; the states, and what the session ruled on them, stand there.

| # | defect | reported in | target | status |
|---|---|---|---|---|
| N1 | B-FUZZ'S KERB INPUT 275 RUNS PAST THE BAR'S LIMIT OF 10 s, SO `bench -- fuzz-bar` EXITS 1 AT ITS OWN SIZE. The 275th of the kerb family's 10 000 draws (a ring of 12 points, half-width 38 cm) takes 8.1 to 16.6 s of processor time and ends correctly; its neighbours 274 and 276 take 163 and 26 ms. Seen twice in October, noted for the session as another item's red and put into no row; Q49's nightly fails on it too | plat/docs/build/checks/M0-f-02b.md:202 and :315 (2026-10-28, 2026-10-30); two probes on db09b102, 2026-12-22 (rehearsal of the record, bars M0-a-09.1 and M0-k-04.1) | M0-a-09 S23, part of the one change (J848): the input as a fixture with a bound on counted work, not on time. If S23's kerb does not cure it: M0-k-04, whose harness then charges counted work in place of wall time, by a choices row. Before the runs R4 and R4b | OPEN |
| N2 | THE NIGHTLY HALF OF SIX KERNEL BARS HAS NO RUN. Their words ask for 10^6 random inputs a primitive. `bench -- fuzz-bar` draws 24 primitives, and no tier job runs the items' own fuzz files at that size: num/{exact,equivalence}.test.ts (M0-a-01), insert/step1-2/{bfuzz,decimate}.test.ts (M0-a-04), insert/step3-5/ (M0-a-05), faces/bfuzz.test.ts (M0-a-07: six partitioners), arr/bands/bfuzz.test.ts (M0-a-09: bandUnion), geom/bfuzz.test.ts (M0-a-10: curves, heap and searches, faceNeighbours), all under packages/kernel/test/ | the six rows of the rehearsal's bars.json; plat/packages/testkit/src/invariants/primitives.ts (the 24); plat/docs/build/checks/M0-spec-notes.md:27 (N-16) | The session: one choices row that says what the nightly half means (the runner where it draws the primitive, else the item's own file); then R4c of the runbook once on the last kernel, its counts filed under plat/docs/build/checks/. End-of-phase batch | OPEN |
| N3 | 10^5 CASES WITHOUT ATTRACTION FOR EACH REGION OPERATION ARE SHOWN NOWHERE. The design asks every operation that has an outside oracle to be compared on at least 10^5 inputs where no attraction fired. Only the agreement tests count them, and only at 10^6 runs; no job starts them at that size, and the runner prints its count without judging it and draws the four booleans as one | docs/ARCHITECTURE.md:19097-19099; plat/docs/build/M0.md:133; note N-14 (plat/docs/build/checks/M0-spec-notes.md:25); packages/testkit/test/kernel/arr-booleans-buffers/guard.test.ts; condition 5 of docs/validation/m0-coverage-2026-10-18/verdict.md; bars M0-a-08.1 and M0-a-09.1 | The session: R4d of the runbook after M0-a-08 S7 and M0-a-09 S23: the agreement tests in seeded slices, the printed counts added and filed as a check. End-of-phase batch | OPEN |
| N4 | SEVEN LAST WRITES STAND ON NO LIST. The end-of-phase list (docs/validation/m0-remaining-2026-12-22/README.md:40-42) names none of these: `bench -- bentcut --summary` (M0-b-04.json, the only numbers for four bars); `bench -- fuzz-bar` whole (M0-k-04.json, of 2026-10-18); `bench -- skeleton --use both` (M0-a-12.json, of 2026-10-04); `bench -- ladder-coverage` (M0-x-05.json); the whole receipts of the three tiers (M0-f-02b.json); the determinism leg of this machine; the world-and-sites gate read again ("M0 does not close without it"; last read 2026-10-17; J558 (3) puts it before the Mac) | bars M0-b-03.1, M0-b-04.1 to .3, M0-k-02.1, M0-k-04.1, M0-a-12.1, M0-x-05.1, M0-f-02a.1, M0-f-02b.1; plat/docs/build/M0-world-sites-gate.md:10 | The session adds them to the list with their place: bentcut and fuzz-bar before M0-f-03b S3, which reads both files; the others after the last round that moves their input (runbook R4b, R5, R6, R7, R9, R12, R13, R20) | OPEN |
| N5 | THE MAC'S FIRST ACT TURNS SIXTEEN TESTS RED, AND ITS OWN TIER RUN FAILS BY THEM. `bench:timing-phase` writes the reference score, then times tier:pr, whose test job runs sixteen tests that expect the committed file at null: host.test.ts:74, :92, :114, :129; contention.test.ts:432; harness.test.ts:312, :390, :403, :437; calibrate.test.ts:154, :213; timing-phase/script.test.ts:448, :473, :484, :534; timing-phase/tiers.test.ts:177. A failed job leaves the gating figure unmeasured, the score is never written twice, and M0-t-01 may write no code (C-0115). Three more things stand in no list of the Mac's steps: the 13 Mac-only tests before the first act; the versions three tests pin (macOS 14.7.8 (23H730), Node v24.12.0); the cross-host run BEFORE the timing run (testkit/test/crosshost/legs.test.ts:82, carried.test.ts:43, workers.test.ts:25 and timing.test.ts:18 demand every leg and are part of tier:pr) | read, not run: plat/bench/src/timing-phase/index.ts:229, :381, :403; plat/bench/src/tier-jobs/index.ts:108-115; bars M0-f-01.1, M0-t-00.1, M0-d-06.1 | One small tests-only round before the freeze over M0-f-01 and M0-t-00: eight of the sixteen tests take a null score of their own, seven say what is true in the state they find, and the state test takes the null form or a whole record. The session: the Mac's list gains Mac-1, Mac-2 and the order Mac-3 before Mac-4 (runbook, section 7) | OPEN |
| N6 | THE RECORD'S OWN TESTS CANNOT BE WRITTEN AS M0-x-01 STANDS, AND NO TEXT NAMES THE FREEZE OF THE TWO REGISTRIES. (1) The schema test belongs into packages/testkit, but the item owns only the two record files. (2) The bars have no ids, so "every exitCriteria id maps to a bar" cannot be tested. (3) Pending rows must carry the evidence 'AFTER-M-1', and every evidence string must name a file under plat/docs/build/: one of the two gives way. (4) C-0020 freezes concerns.json and stages.json at M0's exit; nothing says by which act | bars M0-x-01.1 and M0-d-01.1; docs/ARCHITECTURE.md:20699-20705 (the record's shape), :10657 (the append rule), :10814-10818 (seven names not yet registered) | The session, one choices row: M0-x-01 owns a folder in packages/testkit/test; a bar's id is its item and its place in exitBars (M0-a-01.1, as in bars.json); a pending row cites plat/docs/build/M0-work.json (afterM1Needs); M0-record.md holds one line with version, row count and sha256 of concerns.json (version 1, 93 rows, cbc419de...) and stages.json (version 1, 25 rows, ea6a832e...) and the sentence that the seven names may only be appended | OPEN |
| N7 | THE BUILDING FABRIC'S NEW STEP HAS NO COVERAGE ROW. The S8 rebuild gives the class F-CUT a rung `commit`. The coverage table and its fixtures belong to M0-x-05, and no text of the rebuild names that item: two tests go red at its landing, and the bar's "every rung" is not met. Whether the second step of the exact kerb (M0-a-09 S23) is a rung of that table is not ruled either | docs/validation/s8-plan-first-2026-12-22/amendment-draft.md:61-63 (g) and rounds/M0-b-03-s10.json, LINE 5 (origin/wip/child-s8-plan-first); packages/testkit/src/ladders/table.ts:75-82; packages/testkit/test/ladders/table.test.ts:211, :268; bar M0-x-05.1 | The landing of the one change (J848) with a scope loan over M0-x-05: a table row and a forced fixture for each new rung (ladders/table.ts, ladders/fixtures.ts, packages/testkit/test/ladders/, src/invariants/ladders.ts:305); then `bench -- ladder-coverage` writes its summary again (R7) | OPEN |
| N8 | TWO HILL TOWNS FAIL THE SITE HARNESS'S BRIDGE RECEIPT: relief-60 `coarse` seed 290 (44 crossing sites, 1 bridge built, 42 sites clear where 43 are due) and seed 297 (2 built, 1 with its span, 2 pieces of a street over water beside a span). The harness's `pass` needs that receipt; the 800 committed runs had no such town, and the final run's seeds 1 to 200 do not hold these two | the result files on origin/wip/run-site-251 (tree 00a132cf, 2026-12-22); plat/bench/src/site/report.ts, bar `spans`; bar M0-e-06.1; precedent Q8 | M0-e-06's round at the end of the phase derives both towns first, before R2: a fault of the bridges goes to M0-c-03, of the ways to M0-c-04 (as Q8), of the count to M0-e-06; both towns become fixtures | OPEN |
| N9 | THE RESULTS THAT SHOW TODAY'S TREE CANNOT BE CITED. The record may cite only files under plat/docs/build/ (C-0067). The gates G5 to G11 and k07, the property sweeps, December's long runs and the batches 3606a8e8, 6f628d35, 38818d11, 0b2666e3 and 3505949f left their results in the ledger, in commit messages, under docs/validation/ or in scratch. No filed run covers the merged kernel of today | the evidence of the 73 rows of bars.json: 19 of their 240 clauses name no file the record may cite | The session, from now on: one short file for each gate, sweep and batch under plat/docs/build/checks/ (commit, command, counts, exit, reds by name); first the gates G8 to G11, then R11 | OPEN |
| N10 | WRONG LABELS ON VERY THIN FACES STAY WHERE THE SWITCH DOES NOT GO. Today's overlay now and then labels a face thinner than the attraction distance wrongly, without a refusal: 1 685 faces over 80 bench towns, in 79 of them. J848 ruled the drafted cure out because the class closes with the switch, M0-a-08 S7; J850 (4) keeps whatever draws a wall, a main street, a gate, a bank or the water's edge on the overlay by name, so there the fault stays, and no row says so | Q222, Q83 (B2), Q133; docs/validation/spec-a08-s6-2026-12-22/README.md:64 and overlay-draft/README.md:13; bar M0-a-08.1 | M0-a-08 S7's draft (child ER) counts the wrong labels left at the callers that stay on the overlay. If they are not 0: the cure goes with the owner's answer on the walls (Q246), or a proof that no such face reaches a stored map | OPEN |

## 4. What the final runs must prove

Commands, costs and conditions: runbook.md. Bold = a gap bar; (r) = ready already, shown once more. Every bar marked "ready after a final run" stands here with its run (checked by script).

| run | what it must show | bars it closes |
|---|---|---|
| R1 | fusion, 1 000 seeds, both towns: 0 restarts, no turn cliff, the junction and drift rows, no lane in a wall strip, every block inside the bound, all on one tree after the one change | **a-12**, c-02, c-03, c-05, **c-06** |
| R2 | site, 200 seeds on two reliefs: every verdict of the harness, with the count law, the gate wards and the skeleton bar that fail today | **a-12**, e-01, e-02, **e-04**, e-05, **e-06** |
| R3 | edge suite, 72 x 1 000: 0 crashes, hangs or outcomes off the stated one; writes the summary the record needs | x-06 |
| R4 | 10^6 random inputs for each of the runner's 24 primitives: 0 crashes, hangs, invalid outputs | a-05, **a-07**, **a-08**, **a-09**, **a-10**, a-13, a-15, **k-04** |
| R4b | the fuzz bar whole at its own size with the constructive set: exit 0; writes M0-k-04.json | a-05, **a-09**, k-02, **k-04** |
| R4c | 10^6 random inputs for what R4 does not draw (N2) | **a-01**, **a-04**, a-05, **a-07**, **a-09**, **a-10** |
| R4d | 10^5 cases without attraction for each region operation, all agreeing with the outside oracles (N3) | **a-08**, **a-09** |
| R5 | the bent cut on 10^5 faces: at most 6 kernel calls, no face lost, residue, mean, corner and arrival; writes M0-b-04.json | **b-03**, **b-04.1/.2/.3** |
| R6 | the skeleton corpus, both uses: at most 0.5 % downgraded; writes M0-a-12.json | a-11, **a-12** |
| R7 | every rung of every ladder reached, the new one too; writes M0-x-05.json | **x-05** |
| R8 | the content scan of the last tree: 0 unreviewed hits | k-06, k-07 |
| R9 | determinism on 100 CITY seeds, this machine's leg: 0 differences | d-04, d-05a, d-05b (r), d-09.1, d-09.2/.3 |
| R10 | the property tests at full strength on several seeds: every red a queue row | a-03, a-15 |
| R11 | the whole suite on the frozen tree, green but for the 13 Mac-only tests; its counts filed as a check | **a-01**, a-02, a-03, **a-04**, a-05, a-06, **a-07**, **a-08**, **a-09**, **a-10**, a-11, a-13, a-14, a-15, a-16, b-01 (r), b-02, **b-03**, b-05 (r), c-01, c-02, c-03, c-04, c-05, c-07, d-01, d-02 (r), d-03 (r), d-04, d-05a, d-05b (r), d-07, d-08, e-01, e-02, e-03, **e-04**, e-05, **f-01**, f-03a, k-01 (r), k-02, k-03 (r), k-05 (r), k-06, m-01 (r), s-01.1 (r), s-02, **t-00**, x-02, x-04, **x-05**, x-06 |
| R12 | tier:pr runs end to end once (the bar asks for a complete run, not a green one) | f-02a, f-02b |
| R13 | tier:nightly and tier:milestone run end to end (what counts as that: D2) | f-02b |
| R14 | the work-limit table fitted on the last summaries, at most 1 cut in 1 000 batches | f-03a, **f-03b**, s-02 |
| R16 | the refusal census: no lawful town refused, Q248's four among them | e-03 |
| R18 | install, lint, build, records, vendor and licence checks exit 0 | d-07, m-01 (r), s-01.1/.2/.3/.5 (r) |
| R19 | the cross-host fixture, two of its ten runs | d-06 |
| R20 | the world-and-sites gate, every row read again and signed | no exit bar; asked for by the gate itself and by J558 (3) |
| Mac-1 | system and Node versions as pinned, the three browsers present | d-06, **f-01**, s-01.4 (r) |
| Mac-2 | the 13 Mac-only tests green before the score exists | **f-01** |
| Mac-3 | the cross-host fixture on all five legs, exit 0, before the timing run | d-06 |
| Mac-4 | every timing bar measured and judged | the 22 timing bars, M0-t-01 and the tier budgets of f-02b among them |
| Mac-5 | determinism on five legs, 100 seeds, exit 0 | d-04, d-05a, d-09.1, d-09.2/.3 |
| Mac-7 | a missed timing bar measured again after its fallback | t-02 |
| record | M0-x-01 writes the record; the registries' freeze stands in it | d-01, **x-01** |

R15 (Q141), R17 (profile) and Mac-6 (document checks) close no bar. The five runs against the reference data (b-05a, b-05b, c-07a, c-07b, x-03) come after the record.

## 5. Questions for the managing session, with my recommendation

1. What does "10^6 (nightly)" ask of a kernel bar? Recommended: the fuzz runner where it draws the primitive, else the item's own file at ten seeds of 10^5, once, on the last kernel. One choices row (N2, D8).
2. May the 10^5 cases without attraction be added up over slices? Recommended: yes, judged on the sums, after M0-a-08 S7 and M0-a-09 S23 (N3, D9).
3. What comes first after the Mac: the record or the five reference runs? C-0121 and J828 (5) say the record; the hand-off's end-of-phase line says the runs. Recommended: the record first, with pending rows that M0-x-03 completes; correct the hand-off line; before the freeze try both harnesses without `--apply`, to see whether a table cell would move (D7, D10).
4. M0-a-16's two held rows (Q145) are ordered after the Mac (J558 (2)), but they change packages/kernel/src and would make every run stale, the timing run too. Recommended: land them before the final runs, or close Q145 by ruling the edge table's own stub lawful (D11).
5. Rulings D1, D2, D3 and D6 of the runbook. Recommended: tier:pr not on the way to READY; the nightly and milestone receipts from their jobs run apart on one tree; one full pass whose results stand; on the Mac the PR tier whole, the two long tiers (143 to 163 h each today, at this container's speed) projected from their jobs, since they never gate at M0 (C-0097 plans one whole run each, so this needs a row).
6. The town walls (Q246): the owner's answer is needed before the final runs start. A yes is one more change of the map and would make R1, R2, R3, R5, R7, R9 and R11 stale. Recommended: ask now, and land a yes together with the one change. ANSWERED (J854, 2026-12-22 23:50Z): yes, one time, in the one change; rounded lines and gates on straight stretches since (J855, J857, J858; Q268).
7. Where are the results of gates, sweeps and batches filed? Recommended: one short check file each under plat/docs/build/checks/, from the gates G8 to G11 on (N9, D12).
8. What does a pending row of the record cite, when every evidence string must name a file under plat/docs/build/? Recommended: M0-work.json with its afterM1Needs (N6).
9. Two round keys are used twice: M0-x-04 S5 (Q242's, child FM, and the S8 rebuild's two workers) and M0-d-04 S5 (Q245's and the rebuild's). Recommended: the rebuild's rounds take S6 when they are bound.
10. I made five verdicts stricter than their seats and refuters left them, each from "ready to write" to "ready after a final run": s-02 and f-03a (the re-fit rewrites the table they count), c-07 (its source changed after its last filed run), k-06 (the third batch rewrites the scanner), k-07 (every landing adds text to scan). Recommended: accept; each costs minutes.

## 6. Corrections

- Every correction the refuters named was opened at its evidence and applied; **none was overruled**. One was made more exact: the sweeps on 00a132cf ran M0-c-01's slice.ts one round older than today's (the round moved no result).
- Verdicts moved by the refuters: M0-a-16 from gap to after a final run; M0-x-02 from ready to after a final run; M0-x-05 from after a final run to gap. Moved by me: the five of question 10. Each row of bars.json keeps its first verdict (`verdictBeforeCorrections`) and says what changed (`corrected`).
- As written the rows counted 20, 30, 20 and 3; with the refuters' changes 19, 31, 20 and 3; now 14, 36, 20 and 3.
- Brought up to the evening's landings and rulings: M0-e-02 S5, M0-f-03b S2, M0-e-04 S6; J848 (the owner's yes), J849 (walls), J850 and J851 (Q247 to Q249).
- runbook.md: R4c wider; R4d and R20 new; the Mac's steps numbered and ordered; what must land before each run brought up to date; five more rulings to make (D8 to D12).

## 7. Read, and inferred

- **Read:** the 73 rows, the refuters' verdicts and the files they cite; the exit bars; the newest wording where a ruling changed a bar; the queue and ledger rows named, the end-of-phase list; the drafts of the S8 rebuild and of M0-a-08 S6 and S7; the sources and tests named by line.
- **Measured since (2026-12-23, probes/line1-runs.txt):** sixteen tests turn red after the timing run's first act.
- **Inferred:** that S23 would cure kerb input 275; that no text of the rebuild names the coverage table (searched, not asked); the costs marked E; the order of the Mac's steps.
- **Not checked:** whether R4c and R4d finish inside their time limits at these sizes; how long num/ and bandUnion take at 10^6; the results of the gates G6 and G8 to G11, which still run (G7 was read at 22:49Z: declared reds only).
