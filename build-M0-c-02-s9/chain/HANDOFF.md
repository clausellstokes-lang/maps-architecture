# HANDOFF — build/M0-c-02-fix-s9 (hardening round S9)

## DONE and final in the tree
- packages/layout/src/enceinte/course.ts (new; layCourse, heightAt), water.ts (the word `export` twice, nothing else)
- packages/layout/test/enceinte/course.test.ts (32 cases), fixtures/edge-*.json (5, copied unchanged)
- docs/build/checks/M0-c-02-notes.md section 'Hardening round S9' (N-82 – N-86), docs/build/choices.md C-0566, CLEAN-ROOM.md L-0963
- mutants: 32, all red (../mut/table.txt; the last run of O08, O10, O14, O17 at its end replaces their first); the mirror is deleted
- gates run on the final sources: install 0, build 0, lint 0 (../gates/*.rc; after it one comment line of course.ts was reworded,
  so lint and build run once more), scan: ONE unreviewed hit, FOREIGN (packages/layout/src/districts/s6.json:7, list 154, M0-e-04): reported, never edited
- the scan tests at PLAT_FUZZ_RUNS=1000 (5 files): 73 passed, rc 0 (scantests.log)

## LEFT, in this order
1. Read chain/near.log (last lines), near.rc; chain/made2.log (53 laid cases: 51 with 'max 0.00', the rings of 60 m and 40 m radius off by 7.45 cm and 2830 cm, as N-82 says); chain/sum.txt (RELATED@1000, seed 20261224).
2. Judge reds: the brief's declared list (Q152 six of arr/bands, Q191, Q282, Q211/Q212, Q226, Q263, J176, site/summary canary, Q173's old pins in growth/s5ab, Q229's 5 000 ms). A red outside it: ALONE at one worker and the same seed, then on the base (the tree with course.ts, course.test.ts and the two words taken out, in a mirror) before it is charged.
   Nothing imports course.ts but its test, so a red cannot be the round's unless it is course.test.ts's own.
3. Append row 87 (N-87, the gates: NEAR and RELATED counts, reds with their reason) to the notes section.
4. Gates once more: install --frozen-lockfile, build, lint (quote probe-red ok), scan.
5. Records, from plat/: corepack pnpm landed -- M0-c-02 --lane build/M0-c-02-fix-s9 --wave flow-7 --touched for packages/layout/src/enceinte/{course,water}.ts, packages/layout/test/enceinte/course.test.ts and the five fixtures;
   corepack pnpm landed -- build-M0-c-02-notes --lane build/M0-c-02-fix-s9 --wave flow-7 --owns with EVERY path of the standing record: docs/build/checks/M0-c-02-notes.md, checks/M0-c-02-s7-evidence/census-fold.txt, checks/M0-c-02-s7-evidence/related-reds.txt (each as plat/docs/...).
   Then corepack pnpm landed:verify -- flow-7 --item M0-c-02.
6. LANDED line in docs/lane-events.log, then the structured result (ready-for-check). No git.
