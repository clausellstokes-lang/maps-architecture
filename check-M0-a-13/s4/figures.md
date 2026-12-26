# check/M0-a-13-close-s4 — census: B-FUZZ 10^4 cases a seed, base warp.ts against the tree's, case by case (mirror)
| seed | cases | refused base/tree | no-ops base/tree | halvings (committed steps) base/tree | halvings incl. no-ops base/tree | cases with more halvings on the tree | cases with fewer | red on base (bound) / tree | cases whose record differs otherwise |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 10000 | 0 / 0 | 0 / 0 | 414 / 414 | 414 / 414 | 0 | 0 | 0 / 0 | 0 |
| 2 | 10000 | 0 / 0 | 1 / 1 | 454 / 454 | 462 / 462 | 0 | 0 | 0 / 0 | 0 |
| 20261110 | 10000 | 0 / 0 | 0 / 0 | 449 / 449 | 449 / 449 | 0 | 0 | 0 / 0 | 0 |
| 77001 | 10000 | 0 / 0 | 0 / 0 | 487 / 487 | 487 / 487 | 0 | 0 | 0 / 0 | 0 |

## Other figures of the first sitting (2026-12-25)
- base blobs (HEAD = WIP autosave 2026-12-25T14:40:27Z, read by file): warp.ts sha256 3845540c…, fixtures.test.ts a26c3236… (= S3's figures). Tree: chain/sha256-tree.txt (warp.ts 2b718730…, fixtures dab6329f…, bfuzz 96786252…).
- before-image (base warp.ts, tree tests): 8 red of 63 (5 Q196 + 3 Q263); at seed 1797976715 @1000 bfuzz red with the brief's counterexample (mut/BASE*, mut/BASEseed*).
- gates on the tree (gates/*.log, *.rc): install 0; lint 0 (eslint 1435 files, probe-red ok, 9 whole-tree checks); build 0 (tsc -b ok); scan 0 unreviewed (before and after the checker's texts).
- chain: NEAR full strength rc 0, 6 files 104/104, seed -969382235 (near.*); the folder at seed 1797976715 @1000 rc 0, 104/104 (q263seed.*); scan tests @1000 seed 762572439 rc 1: 49 file runs, 1054 passed, 7 failed, all arr/bands (scantests.*); the same seven alone on a tree copy and on the round's base (gates/scanreds-tree.*, scanreds-base.*); RELATED list 451 file runs / 441 files / 37 chunks, 0 arr/bands files, 6 warp files.
- RELATED interim (chunks 01-14 at 23:56): the only red bench/test/site/summary.test.ts's canary (chunk 06; declared, J772 (7)); the six warp test files already reported green.
- own probes (probe/): 12 of 12 green on the tree; P1c / dbg: the bent chain (two- and three-chain forms): base lists nothing and V dissolves, tree lists V and V stays (probe/dbg-base.txt, dbg-tree.txt).
- survivors: L1f, L1i, L2d, L3f survive the folder at full strength (104/104) and the warp-using tests outside it @1000 (1337 tests).
- ledger: L-1263 (first sitting); notes N-s4c-1..4 appended and landed (check-M0-a-13-notes ok); landed:verify M0-a-13 ok at 23:56.
