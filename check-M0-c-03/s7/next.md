# check/M0-c-03-close-s7 — what a successor seat does after the chain (written 2026-12-25 19:30 by the first seat)

State: everything but three runs is final and written into the verdict draft plat/docs/build/checks/M0-c-03-s7.md (rows marked PENDING <log name>).
The chain /home/user/maps-scratch/waves/check-M0-c-03/s7/chain.sh runs, in this order: census-tree (.log, .rc; store census-tree/), neigh10 (.log, .rc; store neigh10/),
census-base (.log, .rc; store census-base/); last line touches chain.done. REUSE every finished log that has its .rc; never run one again.
The tree is untouched by me but for the verdict draft. Mirrors: m0 = the final bytes (clean), mb = m0 with the base's src/backbone/{graph,stage,types}.ts (for the census only),
m1 to m3 = clean copies whose node_modules are deleted (every mutant restored, diff -rq against the tree: no difference).

## Steps
1. `python3 /home/user/maps-scratch/waves/check-M0-c-03/s7/census-sum.py /home/user/maps-scratch/waves/check-M0-c-03/s7/census-base /home/user/maps-scratch/waves/check-M0-c-03/s7/census-tree --builder`
   Fill section 4's table and the PENDING rows of 1.1 to 1.4, 5 and K-s7-1 in the verdict. Check: 1 493 towns in each store (else look at <store>/err.log and run census.sh again: it is resumable);
   refused: base 1 (small river 242, at S3) and tree the same -> not risen; bug entries 0; unserved the same parts; "with a DRY way to the frame" 0 on the tree (each one that is not 0 is looked at:
   a road off the line with a dry way to it on an ordinary town is a failing line of LINE 4; the one the builder names, rivert 30 gate:2/out, should show footWet true);
   "outside the frame" 0 and "under 1 m short" 0 on the tree (LINE 1); "last piece over 60 m" 0 on the tree; "record outward" bad rows 0, rows = parts, ordinal order (LINE 2);
   "roads on the line on the base and off it on the tree" 0; the builder's digests equal town by town (determinism over two processes).
   The builder's figures to compare with (its notes): roads 4 078, unserved 39, ends short 25 on the tree (82 on LINES 1-3's tree), runs over 150 m 36, longest last piece 49.9 m. My measure of a run
   counts the road's length back from its end while the earlier point is within 60 m of a side; the same idea as the builder's, small differences are no finding.
2. Neighbours: `head -1 neigh10.log`; `grep '^  red:' neigh10.log | sort > neigh10.reds`; the same of /home/user/maps-scratch/waves/build-M0-c-03-s7/l4-neigh10.log; diff. Expected: 88 files, 42 red,
   the same names (the addendum accepts the 42 that stand on the base). A red outside the list: run it alone in m0 at one worker and seed 326566654 (`PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=326566654
   corepack pnpm exec vitest run --maxWorkers=1 <file> -t '<name>'`); green alone = a load flake, a note. Still red: it is a test of another item; decide by the brief's rule (a test that holds a named
   town by its numbers is the session's to mend; a broken rule of the design or a property over random towns is a failing line). Q229's three 5 000 ms tests are on the head's declared list.
3. Notes: append the section in notes-draft.md (this folder) to plat/docs/build/checks/M0-c-03-notes.md, with the figures filled in. Then
   read `owns` of plat/docs/build/landed/check-M0-c-03-notes.json FIRST and re-land with EVERY path it owns (J826):
   `corepack pnpm landed -- check-M0-c-03-notes --lane check/M0-c-03-close-s7 --wave flow-7 --owns plat/docs/build/checks/M0-c-03-notes.md [the other paths it owns]`.
4. Verdict file: set VERDICT, section 7 and 8; then `corepack pnpm landed -- check-M0-c-03-s7 --lane check/M0-c-03-close-s7 --wave flow-7 --owns plat/docs/build/checks/M0-c-03-s7.md`.
5. CLEAN-ROOM row L-1110 (plat/CLEAN-ROOM.md, the seat ledger, by the id rule of C-0104: if L-1110 is taken, the next free id and say so). What the FIRST seat read is in cleanroom-draft.md; add your own.
6. `corepack pnpm scan` in plat/ (J844): reword what OUR text adds until 0 unreviewed; never edit denylist-allow.json. Then `corepack pnpm landed:verify -- flow-7 --item M0-c-03` once more
   (the builder's record must still verify: we wrote no file of its owns) and quote it.
7. Delete m0/node_modules and mb/node_modules (literal absolute paths). Append `<date> check/M0-c-03-close-s7 LANDED <files>` to /home/user/maps-architecture/docs/lane-events.log. Return the structured result.

## The verdict if nothing new turns up: PASS (no failing line). Failing lines only for: a refusal the base does not have; a road off the line with a dry way on an ordinary town; a new red in the neighbours that
shows a broken rule; a bug entry.
