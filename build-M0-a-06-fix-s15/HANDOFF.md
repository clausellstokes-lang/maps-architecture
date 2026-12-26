# HANDOFF — build/M0-a-06-fix-s15 (2026-12-26), first seat → its successor

D = /home/user/maps-scratch/waves/build-M0-a-06-fix-s15 · B = /home/user/maps-scratch/waves/build-a06s15 · P = /home/user/maps-architecture/plat

## DONE and final in the tree (lint 0, build 0, scan 0 unreviewed)
- P/packages/kernel/src/tx/seats.ts (new), tx.ts, relevel.ts (exports viewEnd, nearSegment only), types.ts, state.ts (the comments of `moved`)
- loans: P/packages/kernel/src/warp/warp.ts (splitRun), P/packages/kernel/src/invariants/batch.ts (placementBound)
- tests: P/packages/kernel/test/tx/{seats,runs,source}.test.ts; loans: test/warp/fixtures.test.ts, test/invariants/fixtures.test.ts
- P/docs/build/checks/M0-a-06-notes.md, last section 'Hardening round S15' (all but '### Gates'); P/docs/build/choices.md C-0741 (last line); P/CLEAN-ROOM.md L-1265
- Built from the trial's prototype.patch; five faults of the prototype cured (notes S15-1 to S15-5). Do NOT go back to the patch.

## THE CHAIN (D/chain.sh, live pid in D/chain.pid; resumable: every part has its .rc)
1. D/probes.txt: the wide probes (B/lev5.list) on the final source. D/STOPPED exists only if a probe other than wedge.mts shows BAD or any shows THROW: then the
   test runs were not started; read the sequence (`bash B/probe/go.sh lev.mts tree 1 <seed> <seq>`; compare with `base`), cure it with a pin and start the chain again
   (delete the chain.done, STOPPED and the affected .rc files first). A BAD line of wedge.mts: replay it on the base; if red there too it is N-s15-3.
2. D/near.log, near.rc: NEAR at full strength over test/tx, test/warp, test/invariants (near.sh, seed 20261226)
3. D/scan/f-NN.{json,log,rc}: the 39 tests that read sources from disk, @1000
4. D/rel/part-NNN.{json,log,rc}: RELATED@1000, 596 files in 50 parts, one worker each, seed 20261226
5. B/out/e-*-tree.txt: the registered families on the final source, against B/out/g-*-base.txt (only e-reg-tree.txt may differ: regression 5606 from batch 10 on)
6. D/surv.txt: the seven living mutants against the whole of test/tx @1000 (the mirror)
7. D/summary.txt: all of it summed (reds listed)

## LEFT, in order
1. Read D/summary.txt and D/probes.txt. Judge each red: on the brief's declared list, or alone at one worker and seed 20261226 on the tree, then on the base
   (B/base/plat is the round's base, a real copy with node_modules; run there from its own directory). A red that is the tree's alone is this round's.
2. Notes: check the figures of '### Measured' against D/probes.txt (str 1-3, net 3-4, mid 2, lev 4-5, wedge 1 were taken on sources that differ from the final one in S15-3 to
   S15-5 only); put D/surv.txt's outcome into the self-check table if a mutant died; add '### Gates (tree, final sources)' with install, lint, build, scan, NEAR, the scan tests,
   RELATED (a table of the reds with their class), the census.
3. Gates once more: corepack pnpm install --frozen-lockfile; lint; build; scan.
4. CLEAN-ROOM: a second row (next free id) for the second sitting; C-0741 stays (correct a figure in place only if it moved).
5. Records: corepack pnpm landed -- M0-a-06 --lane build/M0-a-06-fix-s15 --wave flow-7 --touched plat/packages/kernel/src/tx/{seats,tx,relevel,types,state}.ts (one --touched each) and the three
   test files of test/tx; corepack pnpm landed -- build-M0-a-06-notes --lane build/M0-a-06-fix-s15 --wave flow-7 --owns plat/docs/build/checks/M0-a-06-notes.md (its owns today is that file alone).
   The four loaned files are the records of M0-a-13 and M0-a-14: the session re-lands them (say so in the result, as S14 did).
6. rm -rf of the mirror /home/user/maps-scratch/waves/selfcheck-build-M0-a-06-fix-s15 (literal path); a CHECKPOINT line 'self-check (fix): LINE 1, 2, 3, 4 pinned'; the LANDED line; return ready-for-check.

## Figures so far
- Pins: seats.test.ts 37 tests; with runs, source, warp/fixtures, invariants/fixtures all green; on the base's sources 30 of the round's tests red.
- Mutants: 70, 63 red; alive 64, 68, 83, 84, 87, 88, 91 (table in the notes). B/mut.py <id> lays one in the mirror; B/mut.log, B/mut/.
- Census: base = tree on the 52 000 wide batches (11 627 refused); regressions 49 → 56 of 220 raw, one lawful refusal fewer (notes).
- Not run: whole towns (the trial's eight: no town reaches a seat; this round's changes lie inside the seats).
