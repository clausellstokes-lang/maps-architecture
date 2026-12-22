# The session's runs: sweeps and long runs on M0's trees (flow flow-7)

One short section a run, newest last: what ran, on which commit, on which machine, the counts, every red by name. A run is
made in a cloud container of its own by `tools/session/gates/run-child.md`; the seat that runs it judges nothing. A "declared"
red is one the queue already holds; each red file is run again alone at the same seed before it is charged.

**The property sweep** reads every test file a fixed seed can reach (273 files, `tools/session/gates/sweep-list.py`), at one seed
a pass (`PLAT_FUZZ_SEED`). Command: `tools/session/gates/sweep.sh <name> <commit> <workers> <strength> <seeds>`: a clean worktree,
install, build, then the list in chunks of twelve files. Strength 1000 = `PLAT_FUZZ_RUNS=1000`; full = each property's own count.

## swa and swb: 16 seeds at strength 1000 (2026-12-22, commit 00a132cf, 3 workers, `linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib`)

4 463 tests a pass, 273 of 273 files, one launch each. Declared on this tree: Q152 (six tests, red at every seed), Q210 (the
one-door scan, red at every seed; repaired since by 2706a59e).

| seeds | outcome |
|---|---|
| 1061640233, 408376086, 196465078, 462702050, 1026246059, 1117629107, 327628357, 1381627433, 826151504, 206178126, 1424081667 | 7 red, 4 455 passed: the declared seven only |
| 1172554524 | 8 red: and Q209 (a), a time limit under load, green alone |
| 1972076273 | 8 red: and Q191 (seed-dependent), red again alone |
| 1112323735 | 9 red: and Q191, red again alone; Q209 (a), green alone |
| 1816164111 | 9 red: and TWO NEW in `kernel/test/insert/step3-5/bfuzz.test.ts`, red again alone: the test's judge measures a merged group from its first point, the route is inside its bound; queue row Q226 |
| 354940035 | 8 red: and one new, `kernel/test/arr/bands/derived.test.ts` 'line 9', red again alone: the class of queue row Q206 |

## swg: 2 seeds at full strength (2026-12-22, commit 3606a8e8, 3 workers, the same machine class)

4 494 tests a pass, 273 of 273 files, one launch. Seeds 743920581 and 1290557316, the same outcome at both: 8 red, 4 485 passed.
Seven are the declared ones above. The eighth is `kernel/test/facade/stubs.test.ts` (a row added to M0.md §4b by 3606a8e8 itself and
filed in no list), no property: repaired by 0b2666e3. **No property fails at full strength at either seed.**
