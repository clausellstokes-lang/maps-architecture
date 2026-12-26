# The session's gates: what each landing's gate ran and showed (flow flow-7)

One short section a gate, newest last, from the gate of 38818d11 on (ruling D12, queue row Q259): the commit, what it covers, the machine,
the seed, every step's exit code and counts, every red by name. A gate is run by `tools/session/gates/gate2.sh` in a cloud
container of its own (`tools/session/gates/gate-child.md`), often as two halves of one list; the container judges nothing, the
managing session reads the reds. A "declared" red is one the queue or the hand-off's list already holds.

Steps: install, lint, the content scan, build, the whole `landed:verify`; NEAR = the tests beside the change at full strength; RELATED =
every test that reaches a changed source, at 1 000 cases and one seed; SCANS = the tests that read sources from disk, which RELATED cannot
see; FULL-ONLY = the strength-gated cells RELATED reached, at full strength.

## Four gates from before this file, in short (read from the gate containers' reports, 2026-12-23)

| gate | commit | covers | steps | reds, every one covered |
|---|---|---|---|---|
| c01s6 | a2210560 | M0-c-01 S6 | lint, build, verify 0 (502 records); NEAR 132 of 132; RELATED 3 500 of 3 501; SCANS 362 of 368 | the canary; J176 five; `site/test/terrain/range.test.ts` (repaired at 2706a59e); FULL-ONLY: Q202's seven |
| router-lints | b9601328 | M0-c-05 S6, M0-d-07 S2, M0-k-06 S2, M0-a-05 S14 to S16, session/appendix-b-1, session/older-rows-1 | lint, build, verify 0 (510 records); NEAR 1 684 of 1 684; RELATED 7 847 of 7 857 (1 skipped); SCANS 171 of 176 | the canary; Q152's six; `kernel/test/facade/stubs.test.ts` (3606a8e8's own, repaired at 0b2666e3); range.test.ts; J176 five; FULL-ONLY: Q202's seven |
| k07, two halves | da175cc6 | M0-k-07 F0 | lint, build, verify 0 (514 records); scan 120 hits, 0 unreviewed; NEAR 231 of 231; RELATED 1 113 of 1 114 and 961 of 961; SCANS 197 of 204 and 255 of 255 | the canary; stubs.test.ts; range.test.ts; J176 five |
| notes2-c05s7 | 6f628d35 | M0-c-05 S7, session/notes-rows-1 | lint, scan, build, verify 0 (515 records); NEAR 1 058 of 1 067; RELATED 2 368 of 2 369; SCANS 454 of 461 | J176's thirteen; the canary; stubs.test.ts (twice); range.test.ts |

## role2 @ 38818d11: M0-a-02 S4, M0-a-06 S10, their seams, session/shape-rows-1 (2026-12-22 to 23, two halves)

| step | half 1 (seed 1797977127, `linux:Intel(R) Xeon(R) Processor @ 2.80GHz:4cpu:16gib`) | half 2 (seed 1797976715, `linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib`) |
|---|---|---|
| install, build | 0, 0 | 0, 0 |
| lint, scan, verify | 0; 119 hits, 119 allowed; 517 records, 2 153 paths | in half 1 |
| NEAR | 1 794 of 1 796 passed, 1 skipped, 1 red: (a) | in half 1 |
| RELATED | 271 files, 4 134 of 4 141 passed, 7 red: (a), (b), (c) | 270 files, 4 113 of 4 117 passed, 3 red: (b), (d), (e) |
| SCANS | 10 files, 71 of 76 passed, 5 red: (f) | 10 files, 113 passed |
| FULL-ONLY | s3-fwall-60-default 32/32, s3-fwall-3000-default 4/4, s3-degenerate-3000-default 25/25, s5-commits 8/8, representation 2/2 | s3-fwall-60-coarse 32/32, s3-fwall-3000-coarse 4/4, s3-degenerate-3000-coarse 25/25, s5-later-rungs 0/7: (g) |

Reds: (a) `kernel/test/facade/stubs.test.ts`, a list a session batch had left one row behind, repaired at 0b2666e3; (b) Q152 (`arr/bands`: closing
twice, hardening-s15, restage twice; dryrun in half 2); (c) the site summary's canary (J772 (7)); (d) `kernel/test/warp/bfuzz.test.ts`, seed-dependent, a new
fault of a tool nothing calls yet, queue row Q263; (e) `site/test/terrain/range.test.ts`, repaired at 2706a59e; (f) the reference machine's
tests (J176: calibrate 3, host 2); (g) Q202. **Read: no red is the landings'.**

## rivers @ e732fc78: M0-e-02 S5, M0-f-03b S2, session/stub-rows-1 (2026-12-22 to 23, two halves, `linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib`)

| step | half 1 (seed 1797978706) | half 2 (seed 1797978523) |
|---|---|---|
| install, build | 0, 0 | 0, 0 |
| lint, scan, verify | 0; 119 hits, 119 allowed; 520 records, 2 161 paths | in half 1 |
| NEAR | 23 files, 481 passed | in half 1 |
| RELATED | 150 files, 1 695 of 1 696 passed, 1 red: the canary | 150 files, 2 069 passed |
| SCANS | 18 files, 161 of 166 passed, 5 red: J176 | 17 files, 176 passed |
| FULL-ONLY | 32/32, 4/4, 25/25, s5-commits 8/8 | 32/32, 4/4, 25/25, s5-later-rungs 0/7: Q202 |

**Read: declared reds only.**

## index2 @ 4e0feb2e: M0-e-04 S6, M0-x-04 S4, M0-a-03 S2 (2026-12-23, two halves, `linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib`)

| step | half 1 (seed 1797986233) | half 2 (seed 1797985767) |
|---|---|---|
| install, build | 0, 0 | 0, 0 |
| lint, scan, verify | 0; 119 hits, 119 allowed; 524 records, 2 171 paths | in half 1 |
| NEAR | 21 files, 216 passed | in half 1 |
| RELATED | 265 files, 4 074 of 4 080 passed, 6 red: Q152 (closing twice, hardening-s15, restage twice), the canary | 264 files, 4 117 of 4 119 passed, 1 skipped, 1 red: Q152 (dryrun) |
| SCANS | 11 files, 85 of 90 passed, 5 red: J176 | 11 files, 112 passed |
| FULL-ONLY | 32/32, 4/4, 25/25, s5-commits 8/8, representation 2/2 | 32/32, 4/4, 25/25, s5-later-rungs 0/7: Q202 |

**Read: declared reds only.**

## main4 @ e3537513: M0-b-02 S3, M0-d-04 S4, M0-c-03 S5, session/s1-speed-1 (landings 110 to 112; 2026-12-23, two halves, `linux:Intel(R) Xeon(R) Processor @ 2.30GHz:4cpu:16gib` and `@ 2.10GHz`)

| step | half 1 (seed 1797989747) | half 2 (seed 1797989282, 2 launches) |
|---|---|---|
| install, build | 0, 0 | 0, 0 |
| lint, scan, verify | 0; 119 hits, 119 allowed; 527 records, 2 183 paths | in half 1 |
| NEAR | 64 files, 821 passed | in half 1 |
| RELATED | 244 files, 3 826 of 3 831 passed, 1 skipped, 4 red: the canary, Q152 (closing twice, dryrun) | 244 files, 3 767 of 3 770 passed, 3 red: Q152 (hardening-s15, restage twice) |
| SCANS | 12 files, 127 of 132 passed, 5 red: J176 (calibrate 3, host 2) | 11 files, 81 passed |
| FULL-ONLY | 32/32, 4/4, 25/25, s5-commits 8/8, representation 2/2 | 32/32, 4/4, 25/25, s5-later-rungs 0/7: Q202 |

**Read: declared reds only.** From e3537513 to b65b65aa only documents and tools changed, so the reading holds for b65b65aa.

## main5 @ a2be00a5: landings 113 to 117 (M0-a-09 S22, M0-c-02 S7, M0-a-07 S2 and S3, M0-t-00 S3, with their seams; 2026-12-23, two halves, `linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib`)

| step | half 1 (seed 1798010717) | half 2 (seed 1798000771) |
|---|---|---|
| install, build | 0, 0 | 0, 0 |
| lint, scan, verify | 0; 119 hits, 119 allowed; 537 records, 2 272 paths | in half 1 |
| NEAR | 108 files, 1 406 of 1 425 passed, 19 red: J176 (calibrate 3, host 2, timing 8), Q152 (all six) | in half 1 |
| RELATED | 227 files, 3 008 of 3 020 passed, 4 red: Q152 (dryrun, hardening-s15), the two trims of Q296 | 227 files, 2 953 of 2 964 passed, 10 red: J176 (host 2), the canary, Q152 (closing twice, restage twice), Q173's old pins (held 1, q173 2) |
| SCANS | 12 files, 100 of 103 passed, 3 red: J176 (calibrate) | 12 files, 117 passed |
| FULL-ONLY | 32/32, 4/4, 25/25, s5-commits 15/15, representation 2/2 | 32/32, 4/4, 25/25, s5-later-rungs 8/8 (Q202 is cured) |

**Read: declared reds, and the two trims of Q296.** They count streets of two named river towns that the 114th landing moved; found by the next gate, on the list since J876.

## main6 @ fdc2be31: landings 118 to 122 (M0-a-09 S24, M0-e-04 S7, M0-c-01 S8, M0-a-06 S11, M0-a-08 S6) and session/s5-speed-1, on top of main5 (2026-12-23, three parts, `linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib`)

| step | part 1 (seed 1798014622) | part 2 (seed 1798010465) | part 3 (seed 1798010470) |
|---|---|---|---|
| install, build | 0, 0 | 0, 0 | 0, 0 |
| lint, scan, verify | 0; 120 hits, 120 allowed; 544 records, 2 311 paths | in part 1 | in part 1 |
| NEAR | 216 files, 3 471 of 3 482 passed, 1 skipped, 10 red: J176 (host 2), Q152 (all six), the two trims of Q296 | in part 1 | in part 1 |
| RELATED | 185 files, 2 954 of 2 956 passed, 2 red: Q152 (closing twice) | 185 files, 2 934 of 2 939 passed, 4 red: q173 twice, the two trims of Q296 | 184 files, 2 732 of 2 746 passed, 6 red: the canary, Q152 (dryrun, hardening-s15, restage twice), held 1 |
| SCANS | 8 files, 74 of 77 passed, 3 red: J176 (calibrate) | 8 files, 72 passed | 7 files, 58 of 60 passed, 2 red: J176 (host) |
| FULL-ONLY | 32/32, 4/4, s5-commits 15/15 | 32/32, 25/25, s5-later-rungs 8/8 | 4/4, 25/25, representation 2/2 |

**Read: declared reds, and the two trims of Q296.** q173.test.ts still expects two refusals that the 114th landing cured, and held.test.ts the 700 points of an outline that has 695 since then; the 129th landing (23d5c254) corrected all three.

## main7 @ f5194b3e: landings 123 to 129 (M0-d-04 S5, M0-b-03 S9, M0-a-11 S9, M0-b-03 S10, M0-b-02 S4, M0-c-05 S8, M0-c-04 S7) with session/wall-seams-1 and session/wall-seams-2, on top of main6 (2026-12-23, three parts, `linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib`)

| step | part 1 (near 1897456805, related 1798025235) | part 2 (seed 1798021819) | part 3 (seed 1798021818) |
|---|---|---|---|
| install, build | 0, 0 | 0, 0 | 0, 0 |
| lint, scan, verify | 0; 120 hits, 120 allowed; 552 records, 2 357 paths | in part 1 | in part 1 |
| NEAR | 205 files, 2 255 of 2 259 passed, 4 red: the two trims of Q296, selection twice | in part 1 | in part 1 |
| RELATED | 186 files, 2 324 of 2 339 passed, 8 red: Q152 (dryrun, hardening-s15, restage twice), the two trims of Q296, selection twice | 185 files, 3 479 of 3 488 passed, 1 red: the canary | 185 files, 2 878 of 2 880 passed, 2 red: Q152 (closing twice) |
| SCANS | 7 files, 63 of 66 passed, 3 red: J176 (calibrate) | 7 files, 43 passed | 7 files, 73 of 75 passed, 2 red: J176 (host) |
| FULL-ONLY | s3-fwall-60-default 32/32, s3-fwall-3000-coarse 4/4, s5-commits 15/15 | 32/32, 25/25, s5-later-rungs 8/8 | 4/4, 25/25, representation 2/2 |

**Read: declared reds, the two trims of Q296, and one false alarm.** The two selection tests (layout/test/siting/selection.test.ts) read the package's sources for writes to a kept selection and took a field the 127th landing fills in its own new object for one; session/scan-own-fields-1 (a373bd0e) taught them the difference, and they are green since.

## main8 @ 2f250207: landings 130 to 133 (M0-a-07 S4, M0-a-06 S14, M0-c-03 S6, M0-a-05 S18) with session/wall-cells-1, session/gate-weights-1, session/a05s18-seam-1 and -2, on top of main7 (2026-12-25, three parts)

| step | part 1 (near -1969586716, related 1798223865) | part 2 (seed 1798215468) | part 3 (seed 1798215476) |
|---|---|---|---|
| install, build | 0, 0 | 0, 0 | 0, 0 |
| lint, scan, verify | 0; 120 hits, 120 allowed; 556 records, 2 378 paths | in part 1 | in part 1 |
| NEAR | 215 files, 4 061 of 4 069 passed, 7 red: Q152 (closing twice, dryrun, hardening-s15, restage twice), Q332 (the ladder's main run at seed 20261112) | in part 1 | in part 1 |
| RELATED | 193 files, 3 169 of 3 170 passed, 1 red: Q211's old case, a refusal that M0-a-05 S18 cured | 193 files, 2 466 of 2 482 passed, 8 red: the canary, Q152 (dryrun, hardening-s15, restage twice), the two trims of Q296, Q346 | 192 files, 3 600 of 3 609 passed, 2 red: Q152 (closing twice) |
| SCANS | 7 files, 69 of 72 passed, 3 red: J176 (calibrate) | 7 files, 65 passed | 6 files, 34 of 36 passed, 2 red: J176 (host) |
| FULL-ONLY | s3-fwall-60-default 32/32, s3-fwall-3000-coarse 4/4, s5-commits 15/15 | s3-fwall-60-coarse 32/32, s3-degenerate-3000-default 25/25, s5-later-rungs 8/8 | s3-fwall-3000-default 4/4, s3-degenerate-3000-coarse 25/25, representation 2/2 |

**Read: declared reds, and two that came with M0-a-05 S18.** Q332: a chain that is taken back leaves its writes in the batch's index log (a false alarm of one drawn network). Q346: the gate route may end a chain beside the vertex it was asked on, and an area comes out wrong in one drawn case of 1 000. Both go to M0-a-05 S22. The tree is not taken into the main line before that repair has landed; the next gate runs over both.

## Small gates run beside the managing session (lint, build, the whole `landed:verify`, then the named tests at full strength, one worker a part)

| commit | what | tests | outcome |
|---|---|---|---|
| 501280c7 | M0-t-00 S2 | 94 tests | green |
| 9eb3e4f0 | M0-a-11 S8 | 238 tests | green |
| 473f3b2b | M0-e-06 S5 with session/crossing-tests-1 | 180 of 181 tests | the canary alone |
| 4d924a3b | M-1's reference data | 796 tests, `baselines:check` | green; the content scan's hits were read at f4cc6580 (Q218) |
| 41340881 | M0-a-04 S8, M0-d-08 S3, M0-f-02a S5 | 566 tests | green |
| 111ffde6 | M0-e-04 S6 (tests' time limits) | the round's own files | green |
| bc1ed39e | M0-x-04 S4 (the base's report) | the round's own files and the runner's | green |
| 0375227b | session/s1-speed-1 with M0-b-02 S3 (8ae54c8b) | 46 files, 528 tests | green; its RELATED runs with the next pair |
