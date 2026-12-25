# HANDOFF — build/M0-c-01-fix-s7 (chain: RELATED@1000, /home/user/maps-scratch/waves/build-M0-c-01-s7/chain)
DONE and final in the tree (do not rebuild): plat/packages/layout/src/siting/{gates,lattice,levelset,routes,slice,types}.ts;
plat/packages/layout/test/siting/{shore(new),decks,lattice-rows,one-selection}.test.ts, support.ts; choices row C-0566; ledger row
L-0963; notes section 'Hardening round S7' of plat/docs/build/checks/M0-c-01-notes.md (one placeholder left: the word RELATED-PENDING).
Self-check done, 17 of 17 mutants red (table in the notes); the lane mirror is deleted.
Gates after the last source edit: install 0, lint 0, build 0 (logs /home/user/maps-scratch/waves/build-M0-c-01-s7/gates), NEAR siting 16 files 200/200 seed 461714943
(/home/user/maps-scratch/waves/build-M0-c-01-s7/near.sum), scan tests at 1000 11/11 (/home/user/maps-scratch/waves/build-M0-c-01-s7/chain/scan.log). pnpm scan: exit 1 on ONE hit that is not ours,
packages/layout/src/districts/s6.json:7 (list 154; M0-e-04's file) — report it as a note.
Census: small river frame 1-1000 through S3 0 -> 0, all digests equal; river900 seed 12 equal; relief-60 coarse 239 S3 refused ->
committed, gate 2 (-82912,15018) -> (-82830,15020); it then refuses S5 E_SELF_INTERSECT (F-WALL), M0-c-02 S8's leg (stores: /home/user/maps-scratch/waves/build-M0-c-01-s7/store).
On the base 13 of shore.test.ts's 36 are red (/home/user/maps-scratch/waves/build-M0-c-01-s7/base-shore-final.log).
LEFT, in order:
1. python3 /home/user/maps-scratch/waves/build-M0-c-01-s7/chain/sum.py (needs 295 files, none missing). Reds: compare with the brief's declared list (Q152, Q173's old pins, Q229, J176,
   summary.test.ts's canary, ladder-coverage only in a mirror). Any other red: re-run ALONE, 1 worker, PLAT_FUZZ_RUNS=1000 and
   PLAT_FUZZ_SEED=$(cat /home/user/maps-scratch/waves/build-M0-c-01-s7/chain/seed); still red: the same on the base in a mirror (base sources /home/user/maps-scratch/waves/build-M0-c-01-s7/base-siting, base tests /home/user/maps-scratch/waves/build-M0-c-01-s7/base-test-siting).
2. Replace RELATED-PENDING in the notes with the totals, the seed and each red's class.
3. If a source file changes: lint, build, NEAR again.
4. Records, from plat/: corepack pnpm landed -- M0-c-01 --lane build/M0-c-01-fix-s7 --wave flow-7 --touched <the 11 files above, plat/-relative>;
   corepack pnpm landed -- build-M0-c-01-notes --lane build/M0-c-01-fix-s7 --wave flow-7 --owns plat/docs/build/checks/M0-c-01-notes.md
   (its owns is that one path, J826). Then corepack pnpm landed:verify -- flow-7 --item M0-c-01.
5. LANDED line in docs/lane-events.log; return ready-for-check with C-0566.
Notes to report: N-s7b-1 (lattice-rows 'the river on rolling ground' was red on the base since session/s5-speed-1, off the declared list,
restated by vertex reads, tests only); N-s7b-2; the scan hit above; the ledger discloses what was read.
