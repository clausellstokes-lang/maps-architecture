# HANDOFF — M0-a-05 round S18, lane build/M0-a-05-fix-s18 (written by the SECOND build seat, 2026-12-23; the first's is HANDOFF-seat1.md)

W = /home/user/maps-scratch/waves/build-M0-a-05-fix-s18 ; D = W/chain. Chain: `chain.sh` -> `run.py` over `jobs.jsonl` (one line per finished
job in `run.log`; rc / log / json in `out/`, the census in `W/census/{base,tree}`). RE-ENTRANT: if it died, `cd D` then
`setsid nohup bash D/chain.sh > D/chain.log 2>&1 < /dev/null &`: nothing with an rc is run again.

## DONE and final in the tree (do not touch: every measure is on them)
- packages/kernel/src/insert (4 files), packages/kernel/test/insert/step3-5 (all): FINAL. This seat's edits: caps.ts and router.test.ts (the ratchet lowered to
  the tree's census: 64, 18, 26, 0), bfuzz.test.ts / fidelity.test.ts (3 s a case under PLAT_CERTIFY_COMMITS). lint 0, build 0 after them.
- docs/build/checks/M0-a-05-s18-evidence/{residual-cases,moved-cases}.tsv (W/gen_residual.py, W/gen_moved.py): final for the kernel; if kernel-tiny's census holds a
  counted refusal, run `python3 W/gen_residual.py <the file>` again (from W).
- Mutants: W/mutants/table.txt, finished. The re-pins' rehearsal: out/repin.bands, out/repin.q133 green (the lane mirror
  /home/user/maps-scratch/waves/selfcheck-build-M0-a-05-fix-s18/plat holds the rehearsed test files; everything else in it is the tree).
- Read and settled: sound (0 cuts; red by the tests' 600 s limit alone), rungs, stage work, trio, bands folder, Q211, Q212, scan (511 / 512: the one red is the DECLARED
  vertexcontact.test.ts 'draw 1525', a pin of a refusal that is gone, no source scan).

## DRAFTS (complete but for the @@NAME@@ figures)
- D/NOTES-draft.md: append whole to plat/docs/build/checks/M0-a-05-notes.md. D/CHOICES-draft.md: append to choices.md (C-0530, check it is still
  the next free id). D/CLEANROOM-draft.md: insert after the L-0902 row (section 2's table, before '## 2a'; L-0903, check).

## LEFT, in order, when chain.done exists
1. Every rc: `cd D/out; grep -L '^0$' *.rc ../../census/*/*.rc`. Expected non-zero: sound (settled), bands.{base,tree}, bandslog.3.tree and bandsbfuzz.3.tree, q211.base,
   q212.base, work.*.{q133 (tree), s5seeds (both), range (both)}, scan, census/base/6101 (the test's 600 s limit under load), RELATED chunks (point 3).
2. Fill the figures: `python3 D/an_census.py -v -t` (UNEXPLAINED 0, 'cells that rise []', both projects) -> CELLS, LATER ('later chain of a changed case'), FIFTH (its
   'base' / 'tree fifth-pass runs … spend' lines: say the multiple of the base), TINY; `python3 D/an_bands.py` -> BANDS; out/sound2.*.rc -> SOUND2; out/root.* logs
   (the arena digest and counts, base = tree or which moved; 310 and 751 may move: the overlay rung) -> ROOTS; out/line6.*.jsonl and logs (expected: defaults
   130 070 judged / 0 red both sides on the base; the seed's run exactly one verdict changed) -> LINE6.
3. RELATED@1000 (out/related.NN.json, seed 20261223): sum tests, name every red. Known: Q152's six, bench test/site's four, the declared five of the notes' table (hardening,
   vertexcontact, q133 ×2), the head's declared list in the brief. Any other: alone at its seed, then on W/probe/base/plat.
4. GATES: out/near.{kernel,kernel-tiny}, out/undo, out/scan, lint, build, install --frozen-lockfile on the tree -> GATES. `diff -rq` of the tree's packages against
   W/probe/final/plat/packages (node_modules, dist excepted) must be empty (job syncfinal did it before RELATED).
5. Fill the CHOICES draft if a figure differs; append the three; `corepack pnpm landed -- M0-a-05 --lane build/M0-a-05-fix-s18 --wave flow-7 --touched …` (every file edited)
   and `corepack pnpm landed -- build-M0-a-05-notes --lane build/M0-a-05-fix-s18 --wave flow-7 --owns plat/docs/build/checks/M0-a-05-notes.md --owns
   plat/docs/build/checks/M0-a-05-s16-evidence/residual-cases.tsv --owns …/M0-a-05-s18-evidence/residual-cases.tsv --owns …/moved-cases.tsv`; lint once more; the LANDED line;
   delete the mirrors' node_modules (W/probe/*, W/mutmirror*, W/basemirror, the selfcheck mirror: rm -rf); return ready-for-check.
