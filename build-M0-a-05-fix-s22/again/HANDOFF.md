# M0-a-05 S22 — hand-off 2 (second build seat, 2026-12-26). W = /home/user/maps-scratch/waves/build-M0-a-05-fix-s22, D = W/again

## WHAT THIS SEAT FOUND AND DID (final in the tree)
- The first chain's NEAR was red at one place, a REAL fault of LINE 1 as the entry words it (seed 465971183): `faceMeetsBox` alone takes a record that a reading of the edge's own box does not find (stale record, hole ring outside the box it was entered with). Cured in src/insert/rewalk.ts (`foundIn`), pinned in clearGround.test.ts (two triangles; half the drawn cases on a packed index).
- shapeOracle.test.ts put back to S21's bytes (sha 86feaf7a…): the ruling N-s21-c1 leaves it to the managing session. Its two mutants left the notes.
- lint (W/lint4.rc), build (W/build2.rc), scan (W/scan2.log): 0. install.rc 0. Mutants L1, L2 again on the final source: W/mutants2/table.txt; all figures are in the draft. The self-check mirror is deleted.
- W/final = the tree's packages/kernel (diff -rq empty). Nothing in src or test is left to write.

## READ OFF ALREADY (first chain, W/): census of 32 seeds = S18's list (112 refusals; random 66, constructive 18, mandatory 28, fidelity 0; new none, gone none), related 19 reds, scan 7, ladder full 2: ALL declared, same numbers (derived [100,79,343,1394,194,195]; ladder 222, 1 for 2, 3 for at least 4; ladderfuzz 0, []); towns; fam-*. Ladder at full: main 10 000 of 10 000 and widened 2 000 of 2 000 commit, refused by cause {}. D/ground: 9 seeds green.

## LEFT, IN ORDER (after D/chain.done)
1. D/near.log (expect rc 0; seed 465971183): {{NEAR FIGURES}} = tests passed, plus the lines 'round S22, …', 'LINE 4: …', 'LINE 5 (iii): …' from D/near/*.log.
2. D/v.rc 0, D/undo.log, D/scan.json, D/related.log, D/ladder.log against the lists above (vitest reports are JSON).
3. D/census: six seeds (5501 7507 -7411 20261013 -6203 5101): the .counts and .cert equal to W/census's of the same seed → {{CENSUS}} (32 seeds before the cure of LINE 1, six again after it) and {{CENSUS SHORT}} (choice.md).
4. D/towns/*.json against W/towns/*-tree.json (roots, print, recordsDigest, report; queries may differ a little) → {{TOWNS AGAIN}}; D/ladder.log → {{LADDER}}.
5. {{GATES}}: install, lint, build, scan, NEAR, RELATED@1000, scan tests, undo, each with its log.
6. Append W/drafts/notes.md to docs/build/checks/M0-a-05-notes.md, W/drafts/choice.md (C-0712) at the end of docs/build/choices.md, W/drafts/clean.md (L-1243) after the row L-1242 of CLEAN-ROOM.md (add what you read).
7. lint, scan (0 unreviewed) once more, then from plat/: `corepack pnpm landed -- M0-a-05 --lane build/M0-a-05-fix-s22 --wave flow-7`; `corepack pnpm landed -- build-M0-a-05-notes --lane build/M0-a-05-fix-s22 --wave flow-7 --owns <each of the four paths of docs/build/landed/build-M0-a-05-notes.json's owns>`.
8. LANDED line in docs/lane-events.log; the result with CENSUS-RULE FIRST in notes (0 of 66 lost), then the fault of LINE 1's wording.
