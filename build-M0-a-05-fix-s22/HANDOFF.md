# M0-a-05 S22 — hand-off (first build seat, 2026-12-25)

## DONE AND FINAL IN THE TREE (plat/packages/kernel/)
- src/insert/rewalk.ts (LINE 1), insertChain.ts (LINES 2, 4; header and `portRoute` comments), snapRound.ts (LINE 5 `seatOf`; `writeEdge` exported to the folder).
- test/insert/step3-5/: new clearGround.test.ts (LINES 1, 2), takenBack.test.ts (LINE 4), gateEnds.test.ts (LINES 3, 5), families.ts (moved out of bfuzz.test.ts);
  edited bfuzz, certificate, gates, router, shapeOracle (N-s21-c1), gateCases.ts, register/s18-gates.json (751 to `refused`; new case s22/outside-the-frame).
- install, lint, build, scan: exit 0 on this state (W/*.rc: install.rc, lint3.rc, build.rc, scan0.rc). Run lint, build and scan again after the appends.
- caps.ts is NOT changed (no cell moved so far).

## FIGURES IN HAND
- CENSUS-RULE: 66 chains by the gate route alone, lost 0 (wide), 0 (exact) — replay.sh, rule.py, replay.*.tsv.
- LINE 3's search: 250 000 cases, 800 reach the gate route, 352 a fine path, 0 outside (l3out/part*.txt).
- LINE 5 (v): green (v.log); three areas exact (dev/tri.mts, dev/buf.mts).
- Mutants: mutants/table.txt (34 killed, L2-EXTENDED, L2-FINER, L2-DEGREE, L2-SHORT-LAST equivalent). The mirror is deleted; nothing is left to kill.
- Census so far: analyse.py — refusal lists equal to S18's residual-cases.tsv on every seed done.

## THE CHAIN (W/chain.sh, re-entrant; W/chain.done at the end)
census of 32 seeds (census/*.rc) → near.rc → scan.rc → fam-base/fam-final → undo.rc → towns/*.json → related.rc → ladder.rc. W/final is the tree's copy (instrumented copies: base-q, final-q).

## LEFT, IN ORDER
1. `python3 W/analyse.py` : expect 32 seeds, random 66, constructive 18, mandatory 28, fidelity 0, new [] gone []. Put it into {{CENSUS}} (notes) and {{CENSUS SHORT}} (choice).
2. near.log (both projects, full strength; seed near/seed): {{NEAR FIGURES}} — the lines 'round S22, …' and 'LINE 4: …', 'LINE 5 (iii): …' stand in near/*.log. A red: alone, one worker, same seed.
3. scan.log, undo.log, related.log: reds against the brief's declared list, NUMBERS too (derived [100, 79, 343, 1394, 194, 195]; ladder 222 / 1 for 2 / 3 for at least 4; ladderfuzz 0, []). ladder-coverage/entry.test.ts is red in a copy only (run it in the tree).
   LINE 5 may move layout's q133.test.ts or a bands number: name the line. A red outside the list: alone on W/base too.
4. fam-base.log / fam-final.log: 'a vertex of a coarser level (N-s11-5)' counts → {{TEXT}} (S21: 23 + 2 + 6 at this seed); takenBack (c) and ladder.log give the bands' one network 1 → 0.
5. towns/*.json: base = tree in roots, print, recordsDigest, report for fusion 3 and integrated 4; `queries` is [readings, gate searches] a stage → {{TOWNS}}. integrated-751: tree = none (the outline from before S18), base differs at S6.
6. Fold drafts/notes.md into docs/build/checks/M0-a-05-notes.md (append at the end), drafts/choice.md as C-0712 (append at the end of choices.md), drafts/clean.md as L-1243 (after the row L-1242 of CLEAN-ROOM.md, add what you read). Fill every {{…}}; {{SEATS}} = 'two seats of one lane with the waiter between them'.
7. lint, build, scan (0 unreviewed), then the records: `corepack pnpm landed -- M0-a-05 --lane build/M0-a-05-fix-s22 --wave flow-7`; `corepack pnpm landed -- build-M0-a-05-notes --lane build/M0-a-05-fix-s22 --wave flow-7 --owns <every path of docs/build/landed/build-M0-a-05-notes.json's owns>` (four paths today). Read how S21 passed them: tools/landed/landed.mjs.
8. LANDED line in docs/lane-events.log; result with CENSUS-RULE FIRST in notes.
