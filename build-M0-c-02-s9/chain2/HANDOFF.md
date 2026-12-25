# HANDOFF — build/M0-c-02-fix-s9 (hardening round S9), on the REWORDED entry (the brief as rendered now)
This file replaces ../chain/HANDOFF.md; ../chain/ and ../mut/ are of the older text and are not used.

## DONE and final in the tree (nothing here is rebuilt; every item of the reworded entry has been held against the code)
- packages/layout/src/enceinte/course.ts (layCourse, heightAt), water.ts (the word `export` twice, nothing else)
- packages/layout/test/enceinte/course.test.ts (55 cases, all green on the final function), fixtures/edge-*.json (10, copied unchanged)
- docs/build/checks/M0-c-02-notes.md section 'Hardening round S9' (N-82 - N-86), docs/build/choices.md C-0566, CLEAN-ROOM.md L-0963 (all rewritten for the reworded entry)
- mutants: 51 (the entry's 23, 28 own), all red (../mut2/table.txt, driver ../mut2/drive.py); the mirror is deleted
- figures: ../r2/fx2.out (ten edges against the prototype: 0.00 cm, relief-60 156 1.23; steadiness; Newton steps), ../r2/made2.out (hand cases: equal but the rings of 60 m radius with two gates and 40 m without, N-82 (e))
- gates on the final sources: install 0, build 0, lint 0 with 'probe-red ok' (../r2/*.rc), scan: ONE unreviewed hit, FOREIGN (packages/layout/src/districts/s6.json:7, list 154, M0-e-04): reported in N-86, never edited
- NO map moves: nothing imports course.ts but its test. Refusal census of the registered families: before = after by construction.

## LEFT, in this order
1. Read chain2/scantests.log + .rc (scan tests at 1000), near.log + .rc (NEAR, full strength; the older run had 19 files, 403 tests, 0 failed), made2.log, sum.txt (RELATED@1000, seed 20261224), alone/*.rc (reds outside the lists, alone at one worker).
2. Judge reds: the brief's declared list; REWORDED.md's list of this base's other reds (pipeline/base/run.test.ts 2 cases, testkit ladders/rungs-s8 and coverage, growth/s5cd/trim 2). The older run also had siting/lattice-rows.test.ts ('the river on rolling ground', 156153 > 1000000 expected): see alone/. A red left after that: run it on the base in a mirror (the tree without course.ts, course.test.ts, the two words) before it is charged. Nothing imports course.ts but its test, so a red cannot be the round's unless it is course.test.ts's own.
3. Append row 87 (N-87, the gates: scan tests, NEAR and RELATED counts, each red with its reason) to the notes section.
4. Gates once more: install --frozen-lockfile, build, lint (quote probe-red ok), scan (still one foreign hit).
5. Records, from plat/: corepack pnpm landed -- M0-c-02 --lane build/M0-c-02-fix-s9 --wave flow-7 with --touched for packages/layout/src/enceinte/{course,water}.ts, packages/layout/test/enceinte/course.test.ts and the ten fixtures/edge-*.json;
   corepack pnpm landed -- build-M0-c-02-notes --lane build/M0-c-02-fix-s9 --wave flow-7 --owns with EVERY path of the standing record: plat/docs/build/checks/M0-c-02-notes.md, plat/docs/build/checks/M0-c-02-s7-evidence/census-fold.txt, plat/docs/build/checks/M0-c-02-s7-evidence/related-reds.txt.
   Then corepack pnpm landed:verify -- flow-7 --item M0-c-02.
6. LANDED line in docs/lane-events.log, then the structured result (ready-for-check). No git.
