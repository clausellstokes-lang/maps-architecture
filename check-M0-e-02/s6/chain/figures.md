# check/M0-e-02-close-s6 — every figure measured by the first seat (2026-12-23), with its file

Scratch S = /home/user/maps-scratch/waves/check-M0-e-02/s6. All of these are FINISHED (their .rc files exist): never re-run.

* quick gates in the tree: S/logs/gate-{install,build,lint}.{log,rc} = 0, 0, 0; `corepack pnpm scan` run by hand: "119 hits …; 119 allowed, 0 unreviewed", exit 0.
* chain/01-scans: 5 files 85/85, seed 1112100273. chain/02-near: 6 files 96/96, seed 394257746. chain/03-verify: "ok (1 record)".
* chain/04-mutants → S/mut/<id>.{log,json,rc}; table in chain/mutant-table.md (control M0 green 16/16; M1 … M19 + M4a/M4b/M12b all red by assertions). S/mut-void = the voided first batch (mirrors without vendor dist) — NOT evidence.
* chain/05-census → S/out/census/<family>-{B,T}.jsonl (800 lines), S/out/q281/<family>-{B,T}.jsonl (39 a side); fold: `python3 S/cmp_census.py` (prints the table of the verdict).
* chain/06-small → S/out/small/{B,T}.jsonl (form A, 2 880 a side); fold `python3 S/cmp_small.py` → dropped 12 → 14 (N-s6c-1).
* chain/07-gaps → S/out/q281/gaps-{B,T}.jsonl; fold `python3 S/cmp_gaps.py` → 44 → 7.
* chain/075-outfalls → S/out/outfalls/; fold `python3 S/cmp_outfalls.py` → 109 962 → 109 958, 23 towns.
* chain/076-wide → S/out/wide/{B,T}-{0,1}.jsonl (form B, 6 400 a side); fold `python3 S/cmp_small.py S/out/wide` → dropped 22 → 22.
* chain/077-pattern → S/out/pattern/{B,T}.jsonl (the registered pattern, 2 592 a side); fold `python3 S/cmp_small.py S/out/pattern` → dropped 12 → 12.
* chain/08-cross: the base's five hydro test files on the round's sources, 80/80.
* chain/09-related (RUNNING at the hand-off): chain/related/{files,seed,chunk-NNN.{files,log,json,rc}}; fold `python3 chain/fold.py` (also run by the step itself; writes related/reds.json).
* chain/10-replay (after it): every red file alone on the tree and on mB at the same seed → chain/replay/, chain/replay.results.
