# The session's gates: what each landing's gate ran and showed (flow flow-7)

One short section a gate, newest last, from the gate of 38818d11 on (ruling D12, queue row Q259): the commit, what it covers, the machine,
the seed, every step's exit code and counts, every red by name. A gate is run by `tools/session/gates/gate2.sh` in a cloud
container of its own (`tools/session/gates/gate-child.md`), often as two halves of one list; the container judges nothing, the
managing session reads the reds. A "declared" red is one the queue or the hand-off's list already holds.

Steps: install, lint, the content scan, build, the whole `landed:verify`; NEAR = the tests beside the change at full strength; RELATED =
every test that reaches a changed source, at 1 000 cases and one seed; SCANS = the tests that read sources from disk, which RELATED cannot
see; FULL-ONLY = the strength-gated cells RELATED reached, at full strength.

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

## Small gates run beside the managing session (lint, build, the whole `landed:verify`, then the named tests at full strength, one worker a part)

| commit | what | tests | outcome |
|---|---|---|---|
| 111ffde6 | M0-e-04 S6 (tests' time limits) | the round's own files | green |
| bc1ed39e | M0-x-04 S4 (the base's report) | the round's own files and the runner's | green |
| 0375227b | session/s1-speed-1 with M0-b-02 S3 (8ae54c8b) | 46 files, 528 tests | green; its RELATED runs with the next pair |
