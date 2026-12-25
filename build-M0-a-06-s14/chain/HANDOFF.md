# Hand-off: build/M0-a-06-fix-s14 (brief /home/user/maps-scratch/session-fix/briefs/prompts-a-06s14.json, key "build")

W = /home/user/maps-scratch/waves/build-M0-a-06-s14, D = W/chain.

## DONE and final in the tree (plat/)
- packages/kernel/src/tx/relevel.ts (materialise by containment; rewriteRows' ancestor gathering reads the level an edge is demoted to)
- packages/kernel/src/invariants/whole.ts, rows.ts (the loan: row `face-records`)
- packages/kernel/test/tx/demotion.test.ts (new, 21 tests), packages/kernel/test/tx/hardening.test.ts (K05: 208)
- packages/kernel/test/invariants/fixtures.test.ts (the loan: 41 tests in 'face-records …', the list of rows)
- docs/build/checks/M0-a-06-notes.md, last section 'Hardening round S14': complete but its part 'Gates'
- docs/build/choices.md C-0570; CLEAN-ROOM.md L-0975 (a second seat adds a row of its own, next free id)
Do not touch the sources while the chain runs: every receipt is of these bytes.

## The chain (re-entrant: `cd /home/user/maps-architecture/plat`, then `setsid nohup bash D/chain.sh > D/chain.log 2>&1 < /dev/null &`)
install, lint, build, scan (rc each); near (near.sh over kernel/test/tx and kernel/test/invariants, full strength: D/near.log,
D/near/); list (RELATED's file list); scantests (J812's files @1000: D/scantests.json); rel/NN (RELATED@1000 in chunks of 12,
seed 51214); lint2, build2; chain.done.

## LEFT, in order
1. Read every D/*.rc; D/near.log's first line; sum D/rel/*.json and D/scantests.json (numPassedTests, failed names; every file of
   D/rel/files reported).
2. Judge each red against the brief's declared list (Q152 six, the summary canary, Q173's old pins, Q229, …). A red outside it: alone,
   --maxWorkers=1, PLAT_FUZZ_SEED=51214 PLAT_FUZZ_RUNS=1000; then on W/base/plat (the round's pristine base). A red that names
   `face-records` is a fault the suite could not see before: name its writer (LINE 2's text says what to do).
3. Append '### Gates (tree, final sources)' to the notes section, before its '### Findings' or after it, in S11's form.
4. (done: census and roots of the final tree equal the base's, W/after.done; NEAR 1301/1301, seed 507554345, 30 files, rc 0.)
5. sha256 of the three lent files against the notes' table; `corepack pnpm scan` 0 unreviewed.
6. Read `owns` of docs/build/landed/build-M0-a-06-notes.json (one path: the notes file), then
   `corepack pnpm landed -- M0-a-06 --lane build/M0-a-06-fix-s14 --wave flow-7`
   `corepack pnpm landed -- build-M0-a-06-notes --lane build/M0-a-06-fix-s14 --wave flow-7 --owns plat/docs/build/checks/M0-a-06-notes.md`
   `corepack pnpm landed:verify -- flow-7 --item M0-a-06`. M0-a-14's record is the session's to re-land (three lent files differ).
7. lint and build once more if a document changed what they read; the LANDED line; the structured result
   (item M0-a-06, choices_rows [C-0570]).

## Figures
Mutants: W/mut/out.txt, 42 of 42 red. Census (six families, 52 940 batches): base.txt = the first tree run's, 11 839 refusals, 0 throws.
Roots: integrated 1 8c661c237a9ca7c7023dab55594ac99f, relief-60 1 f539848ace24c0ca7c1ad996f82408a5, base = tree, 0 demoting batches.
Generators: W/out/final.txt, W/out/g4*.txt. Findings: N-s14-1 (throws of an entity with chains at two levels), N-s14-2 (uncharged n²).
