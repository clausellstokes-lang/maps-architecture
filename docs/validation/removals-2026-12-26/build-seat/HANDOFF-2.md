# HANDOFF 2 — build/M0-a-06-fix-s15 (2026-12-26), second seat → its successor

D2 = /home/user/maps-scratch/waves/build-M0-a-06-fix-s15-2 (this chain) · D1 = /home/user/maps-scratch/waves/build-M0-a-06-fix-s15 (the first chain, finished; its HANDOFF.md)
B = /home/user/maps-scratch/waves/build-a06s15 · P = /home/user/maps-architecture/plat · B/base/plat = the round's base

## What the second seat did
- Read the first chain: probes clean, NEAR 1587/0, scan tests 1068/0, census as in the notes, the seven living mutants still live. RELATED: 12 failed = 10 on the brief's
  declared list (Q152 six, Q36's canary, Q211's old case, Q296 two) + kernel/test/insert/step3-5/ownPoint.fuzz.test.ts (counted twice, projects kernel and kernel-tiny).
- ownPoint is THIS ROUND'S red (alone at one worker red on the tree, green on the base). The arena is right, the test's oracle knows no seat; the file is M0-a-05's
  and test/insert/ is closed to the round. Notes N-s15-6. Cure: D2/ownPoint.patch, tried in the mirror only: green @1000 and at full strength at four seeds (D2/own-*.log, .rc).
  NOT applied to the tree.
- The two pins the managing seat's rulings ask for: new P/packages/kernel/test/tx/seatwork.test.ts. The second found a sixth fault (S15-8): seats.ts `whole` now cuts `rings` back.
  So the source changed after the first chain and every run is taken again by this one.
- Notes: S15-8, the rulings, the pins, mutants 92 and 93, N-s15-4, N-s15-6. C-0741 brought up to date. L-1272 signed. lint 0, build 0, scan 0 unreviewed on the final source.
- Mutants on the final source: 25 65 69 92 93 dead, 84 lives (B/mut.py, now 72).

## THE CHAIN (D2/chain.sh, pid in D2/chain.pid, resumable; the same steps as D1's; RELATED has 597 files, seatwork.test.ts with them)
probes.txt (B/out/v6m-*; compare with D1/probes.txt: expected equal line for line), near.log, scan/, rel/, census (B/out/v6f-*), surv.txt, summary.txt. D2/STOPPED only if a probe found a fault.

## LEFT, in order
1. Read D2/summary.txt; `diff D1/probes.txt D2/probes.txt`. Expected reds of RELATED: the ten declared and ownPoint (twice), unless the file was changed in the tree meanwhile. Any other: alone, tree then base.
2. Notes: the section '### Gates (tree, final sources)' (install, lint, build, scan, NEAR, scan tests, RELATED with a table of the reds and their class, the census) after '### Findings'
   or before it; the figures of '### Measured' only if one moved.
3. Gates once more: corepack pnpm install --frozen-lockfile; lint; build; scan.
4. THE STATUS. ownPoint is a red the round causes, its cure lies outside the owns: by the brief ('ready-for-check only when every gate exits 0; blocked with the reason otherwise')
   the lane returns "blocked" with the reason 'needs the loan of packages/kernel/test/insert/step3-5/ownPoint.fuzz.test.ts, or M0-a-05's own change; the patch is D2/ownPoint.patch',
   everything else done. Then no landed record and no LANDED line. If the managing seat has granted the loan or changed the file meanwhile (read the file, the lane's log lines):
   run it alone at PLAT_FUZZ_SEED=20261226 @1000 and at full strength, and land:
   corepack pnpm landed -- M0-a-06 --lane build/M0-a-06-fix-s15 --wave flow-7 with --touched for packages/kernel/src/tx/{seats,tx,relevel,types,state}.ts and
   packages/kernel/test/tx/{seats,seatwork,runs,source}.test.ts; corepack pnpm landed -- build-M0-a-06-notes --lane build/M0-a-06-fix-s15 --wave flow-7 --owns plat/docs/build/checks/M0-a-06-notes.md
   (read its `owns` first). The four loaned files are records of M0-a-13 and M0-a-14: the session re-lands them. The LANDED line names the loan from M0-a-14.
5. rm -rf /home/user/maps-scratch/waves/selfcheck-build-M0-a-06-fix-s15 (the mirror; it holds the patched ownPoint test); a CLEAN-ROOM row for the third sitting if it writes; CHECKPOINT.
