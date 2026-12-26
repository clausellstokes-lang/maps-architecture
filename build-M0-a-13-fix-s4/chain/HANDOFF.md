# HANDOFF — build/M0-a-13-fix-s4 (2026-12-25). L = /home/user/maps-scratch/waves/build-M0-a-13-fix-s4, D = L/chain

## DONE and final in the tree (hashes of the code in D/bytes.before; do not rebuild)
- packages/kernel/src/warp/warp.ts: `sameRun` (LINE 1), the placement bound's filter in `attempt` (LINE 3).
- packages/kernel/test/warp/fixtures.test.ts (59 tests) and bfuzz.test.ts (4): the pins of LINES 1, 2, 3.
- docs/build/checks/M0-a-13-notes.md: the section 'Hardening round S4', all but its Gates paragraph.
- docs/build/choices.md C-0731, CLEAN-ROOM.md L-1262: final.
- Self-check: 12 mutants, 12 red, the tree 104 of 104 (L/mut.log, L/mut/); the self-check mirror is removed.
- Census: L/census/cmp.py's table is in the notes (refusals 0 of 40 000 before and after).
- Gates: install 0, lint 0 (1 435 files, probe-red ok, 9 whole-tree checks), build 0, scan 0 unreviewed (D/gates/*). NEAR full: 6 files, 104 tests, seed 20261225 (D/near.log).
- Scan tests @1000 (39 files named, 49 file runs, 1 054 passed, 7 failed): the 7 reds equal to the letter the 7 of M0-a-06 S13's scan run (kernel test/arr/bands: derived, ladder x3, ladderfuzz x2, vertexcontact), which that round proved the base's own.

## LEFT, in order
1. The chain D/chain.sh (re-entrant: if it died, from plat/ start it again: setsid nohup bash D/chain.sh > D/chain.log 2>&1 < /dev/null &). It runs RELATED@1000 (451 files, 38 parts in
   D/rel, seed 20261225), sums it to D/related.sum, runs the files with a red on the base mirror L/base/plat (L/reds/base-rel.*), and writes D/related.cmp (each red: SAME ON BASE / ON BASE, OTHER TEXT / TREE ONLY).
2. Read D/related.cmp. M0-a-06 S13's RELATED on this very base had 18 reds, all the base's: /home/user/maps-scratch/waves/build-M0-a-06-fix-s13/chain/related.cmp. SAME ON BASE = a note. TREE ONLY: run that file alone,
   one worker, PLAT_FUZZ_SEED=20261225 PLAT_FUZZ_RUNS=1000; green alone = a load flake; red = judge it (testkit's invariants and moves cases are the only callers of `warp`).
   D/bytes.before and D/bytes.after must be equal.
3. Append to the notes section (after its last table) a paragraph '**Gates (three workers).**' with the gates above, the scan tests and RELATED's totals and reds.
4. From plat/: corepack pnpm scan (0 unreviewed); then
   corepack pnpm landed -- M0-a-13 --lane build/M0-a-13-fix-s4 --wave flow-7 --touched plat/packages/kernel/src/warp/warp.ts --touched plat/packages/kernel/test/warp/fixtures.test.ts --touched plat/packages/kernel/test/warp/bfuzz.test.ts
   corepack pnpm landed -- build-M0-a-13-notes --lane build/M0-a-13-fix-s4 --wave flow-7 --owns plat/docs/build/checks/M0-a-13-notes.md   (that record owns this one file)
   corepack pnpm landed:verify -- flow-7 --item M0-a-13 and --item build-M0-a-13-notes: ok.
5. rm -rf /home/user/maps-scratch/waves/build-M0-a-13-fix-s4/base/plat/node_modules ; the LANDED line in docs/lane-events.log; the structured result, ready-for-check.

## For the result's notes
Q263's case comes about otherwise than the row says (S4-1: the vertex is never re-seated at all); the miss could be up to 26 cm (S4-2); no case of seeds 1, 2, 20261225 halves once more, two at seed 1797976715;
N-s4-2 for the session's word (`sameRun` does not ask whether the vertex split the run; S13's step (b) does; valid arena, a vertex more); `warp` has no caller in layout, site, model, bench;
docs/validation folders opened: the two the entry names (L-1262).
