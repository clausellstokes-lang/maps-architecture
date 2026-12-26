# HANDOFF — build/M0-a-09-fix-s23 (D = /home/user/maps-scratch/waves/s23/gates)

## DONE and final in the tree (plat/)
- packages/kernel/src/arr/bandUnion.ts, kerb.ts (LINES 1, 2, 3, 4, 7); no other source file.
- packages/kernel/test/arr/bands/: new hardening-s23.test.ts, gone.test.ts, s23-cases.json, q295-networks.json; changed bfuzz.test.ts, corpus.ts,
  definition.ts, derived.test.ts, exactread.test.ts, folded-networks.json, ladder.test.ts, ladderfuzz.test.ts, population.ts, relation.ts, s22-rungs.json, simple.ts,
  support.ts, switch-prod.test.ts, thin.ts; deleted lay.test.ts, shadow.ts, shadow.test.ts, observer.ts, observer.test.ts, watch.ts, closedlist.ts, closedlist.test.ts.
- packages/testkit/test/kernel/arr-bands/: support.ts, harness.test.ts, agreement-corridor.test.ts, agreement-tilerings.test.ts (L10).
- docs/build/checks/M0-a-09-notes.md: section 'Hardening round S23', rows 275 - 282. docs/build/choices.md: C-1240 - C-1242. CLEAN-ROOM.md: L-2160.
- Mutants: 23 of 23 killed (table in notes row 282; /home/user/maps-scratch/waves/s23/mut/). `corepack pnpm scan`: 0 unreviewed after the last text
  (population.ts's comment was reworded while the chain ran; a comment alone).
- lint: exit 1 on kernel-boundary ALONE, the declared seam (six rows, notes row 277); in the mirror with the six applied exit 0. build 0, install 0.
- The self-check mirror is deleted; base copy /home/user/maps-scratch/waves/s23/base/plat stays (it holds probes zz-*.test.ts, never the tree).

## The chain (re-entrant; one .log and one .rc per part, RELATED chunks also .json)
D/chain.sh -> D/run.py; parts done are skipped on a restart. Restart: `cd /home/user/maps-scratch/waves/s23/gates`, then
`setsid nohup bash /home/user/maps-scratch/waves/s23/gates/chain.sh > /home/user/maps-scratch/waves/s23/gates/chain.log 2>&1 < /dev/null &`. Progress: D/run.log.
Parts: near-* (NEAR at full strength, seed 20261226; bfuzz also at 3 and 20261112; derived's straight at 40507, bent at 300, 386, 548; testkit's parts with PLAT_FUZZ_SEED
unset: their own fixed seeds), scan-tests (J812, 1 000 runs), rel-00 … (RELATED@1000, 488 files in chunks of 12, seed 20261226).
EXPECTED REDS, declared: near-ladder-main (Q332: network 7988 alone; DONE, exactly that), Q152's six (closing x2, dryrun, hardening-s15, restage x2),
Q346, J176 (bench calibrate, host, timing), bench/test/site/summary.test.ts canary (J772 (7)), Q229 (5 000 ms defaults), Q296 (layout trim x2). Any other red:
re-run alone at one worker and the same seed, then on the base copy, before it is judged. A red in near-tk-corridor-a on 'refused-own' would be Q282's class at the new fixed seed.

## LEFT, in order
1. Read the .rc and logs; totals (NEAR from the logs' 'Tests' lines, RELATED from the rel-*.json).
2. Put the runs in place of `@@RUNS@@` in /home/user/maps-scratch/waves/s23/notes-tail.md (rows 283, 284) and append that file to docs/build/checks/M0-a-09-notes.md.
3. `cd plat && corepack pnpm scan` (0 unreviewed), `corepack pnpm build`, `corepack pnpm lint` (the seam alone).
4. Landed records: `corepack pnpm landed -- M0-a-09 --lane build/M0-a-09-fix-s23 --wave flow-7 --touched <every path of the list above but the docs>`; the notes:
   `corepack pnpm landed -- build-M0-a-09-s23-notes --lane build/M0-a-09-fix-s23 --wave flow-7 --owns plat/docs/build/checks/M0-a-09-notes.md`
   (one record a round, as s20, s21, s22, s24 have; no `build-M0-a-09-notes` record exists). Then `landed:verify` on both.
5. lane-events: CHECKPOINT, then `LANDED <files>`; return ready-for-check. The lint seam is no failing line (the entry's own words).
