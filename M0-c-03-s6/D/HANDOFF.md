# build/M0-c-03-fix-s6 — hand-off (first seat to the fresh seat)

S=/home/user/maps-scratch/waves/M0-c-03-s6 (this folder is S/D). Tree: /home/user/maps-architecture/plat.

## DONE and final in the tree (do not rebuild)
- Sources: packages/layout/src/backbone/{graph,commit,stage,types}.ts = prototype.patch exactly.
- Tests: packages/layout/test/backbone/{graph,commit,stage,frame,simple}.test.ts, packages/layout/test/enceinte/bend.test.ts (scope loan from M0-c-02) = the patch exactly.
- Notes section 'Hardening round S6' in docs/build/checks/M0-c-03-notes.md; choices row C-0576; ledger row L-0996. Each complete but for the mark `GATES-PENDING`
  (once in the notes, "**Gates** (the tree, the final files): GATES-PENDING (…)"; once in C-0576, "Gates: GATES-PENDING").
- Gates run on the final sources: install 0, lint 0 (probe-red ok, 9 whole-tree checks), build 0 (S/runs/*2.rc, *2.log); `corepack pnpm scan` 0 unreviewed
  (120 hits, 120 allowed) with the notes and rows in place; NEAR full strength, seed 20261223: 14 files (test/backbone and bend.test.ts), 179 / 179 (S/D/near.log).
- Mutants: 54, all red, control green (S/mut/*.rc, *.json; the table is in the notes). New tests on the base's sources: 24 red, 61 green (S/mut/BASE.json). Mirror deleted.
- Census: 459 towns through S4, 456 equal, 3 move (relief-3000 900 ha 6, 41, 91), refusals 0 / 0; 22 towns through S5. All in the notes.
- RELATED so far: chunks 0 to 3 and 5 to 7 finished, one red: bench/test/site/summary.test.ts' canary (relief-60 coarse seed 46), on the declared list (J772 (7)); run on the
  round's base too (S/canary-base.log): the SAME derived digest 50a5ae297bb98afd… against the summary's eb2046dd….

## RUNNING: S/D/chain.sh (re-entrant: rerun it with the same command after a restart; what has an .rc stays finished)
RELATED@1000 over graph.ts, commit.ts, stage.ts, types.ts: file list S/related/files, 26 chunks of 12 files, three at a time, seed 20261223, each with .log .json .rc;
then the tests of packages/layout/test that read sources from disk, PLAT_FUZZ_RUNS=1000 (S/D/scan-tests.log .json .rc). Last act: touch S/D/chain.done.

## LEFT, in this order, after chain.done
1. python3 S/red.py  (totals of RELATED from the JSON reports, every red by name; the scan tests' totals on a line of their own). Check that there are 26 chunk-*.json.
2. A red outside the brief's declared list: run it ALONE, one worker, PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261223, in the tree; still red: the same in S/base/plat (the round's base, whole copy).
   Green alone = load flake, a note. Red in the tree only = a failing line to fix.
3. Replace the two GATES-PENDING marks. Text for the notes: "`install --frozen-lockfile` 0; `lint` 0 (probe-red ok, 9 whole-tree checks); `build` 0; NEAR
   `packages/layout/test/backbone/` and `bend.test.ts` at full strength: 14 files, 179 / 179; RELATED@1000 over `graph.ts`, `commit.ts`, `stage.ts`, `types.ts` (PLAT_FUZZ_SEED=20261223, chunks of 12
   files): N files, P passed, F failed. The red is `bench/test/site/summary.test.ts`' canary (relief-60 coarse seed 46), on the brief's declared list (J772 (7)), with the same derived digest (50a5ae29…) on the
   round's base. The tests that read sources from disk (J812): n files, p / p. The content scan: 0 unreviewed." The same, shorter, in C-0576. Keep each table row on ONE line.
4. corepack pnpm scan (0 unreviewed), corepack pnpm lint (0).
5. Records: corepack pnpm landed -- M0-c-03 --lane build/M0-c-03-fix-s6 --wave flow-7   (its owns come from M0-work.json; bend.test.ts is outside them and is NOT named with
   --touched, which would be refused: the managing session writes M0-c-02's record; say so in the structured notes)
   corepack pnpm landed -- build-M0-c-03-notes --lane build/M0-c-03-fix-s6 --wave flow-7 --owns plat/docs/build/checks/M0-c-03-notes.md
   then corepack pnpm landed:verify -- flow-7 --item M0-c-03
6. rm -rf S/base/plat/node_modules S/tree/plat/node_modules. LANDED line in docs/lane-events.log. Return ready-for-check:
   tests = NEAR 179 passed 0 failed; choices_rows ["C-0576"]; notes: the three movers, N-s6-1 to N-s6-6 (three site bench comments for M0-e-06, roadFault for M0-c-04, Q301, the loan).
