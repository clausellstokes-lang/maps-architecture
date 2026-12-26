# Child HO: M0-c-01 S21 (building) and S25 (ordered). Paused, goes on in a fresh session (2026-12-26 08:00Z)

Branch wip/child-c01s21: one snapshot commit on eb6b5101b8344358af6841219415a3b21c9278ca (S21's base) holding the whole tree. Results of long runs: wip/child-c01s21-runs.
V = docs/validation/walls-and-gates-2026-12-26. Orders: children/launches/ho.md and launch-fresh.md on claude/youthful-rubin-nvkvm0; tools/session/child-recipe.md.

## S21: done
- Text bound by the managing session (V/round-c01-s21.json, entry M0-c-01 S21 in specs.json, five lines); trial and counts in V/m0-c-01/README.md.
- Built, NOT LANDED: siting/{bank,plaza,slice,types,wide,streets,thread}.ts; tests square 12, streets 4, second-look 3, thread 5, fresh 7 (+ riverside.ts), all green; choices C-1100 and ledger L-1880 are written (L-1880 names records and a notes section that do not exist yet).
- 499 towns S1 to S4: every digest equals the trial's final.tsv (76 move, 423 as on the base). After the last change to thread.ts only the 159 bounded towns were run again: the same.
- Mutants: 39 run, 38 dead, 1 equivalent (2d, N-s21-2). NEAR = test/siting at full strength, seed 20261226: 99 red = the 93 of the base (V/m0-c-01/siting-reds.tsv) and the 6 the round names, none else. River 110 m wide: 0 of 44 refused (base 3); centre 110 m off: 1 refused, relief-60 44, strips.ts:675 (Q366, as on the base).
None of this needs to be run again unless a source in siting/ changes.

## S21: half done
1. The six folders at 10 runs, seed 20261226 (tools/session/near.sh): 17 of 37 parts finished, 705 passed, 30 failed; 29 of the 30 are the base's reds with the same words. chunk-009 on are open; near.sh skips finished parts.
2. ONE RED IS THIS ROUND'S AND NOT YET JUDGED: enceinte/bend.test.ts 'the base RIVER fixture at seed 2, 900 ha, 45 ha walled ... stage 2 crosses the river at gate:w2 and gate:w3'. It passes on eb6b5101 and fails with S21 (reds-j3e.txt has the title red on an older tree, with other words). Read with V/m0-c-01/build-s21/bendprobe.mts (copy to plat/bench/): the square, N and stage 1's gates are the same; on the base S4 gives up 'gate:1/in', with S21 LINE 2 lays it; the second wall then has 1 main gate and no water gate where it had 3 and 2. Inferred, not proved: the street laid by LINE 2 changes stage 2's land. Look at the town's map before calling it a lawful shift; if lawful, list it in the notes with the new value (enceinte/ is not this round's to edit).
3. The notes: draft in V/m0-c-01/build-s21/notes-draft.md with the marks @@MOVED@@, @@W110@@, @@NEAR@@ to fill; it goes into plat/docs/build/checks/M0-c-01-notes.md as 'Hardening round S21'. Then the gates (build, lint, typecheck, scan with 0 unreviewed), the landed record, the LANDED line. The closing check has not begun.
   One line for the notes: relief-3000 CITY 4 on 1 600 ha with 220 walled has 8 of 8 gates with S21, 3 without (V/m0-c-01/s25/big-Q415).

## S21: the next step
    R=/home/user/maps-architecture; git -C $R fetch origin wip/child-c01s21 claude/youthful-rubin-nvkvm0
    git -C $R checkout -q -B main eb6b5101b8344358af6841219415a3b21c9278ca && git -C $R checkout origin/wip/child-c01s21 -- . && git -C $R reset -q
    mkdir -p /home/user/maps-scratch/waves && tar -xzf $R/docs/validation/walls-and-gates-2026-12-26/m0-c-01/build-s21/evidence.tgz -C /home/user/maps-scratch/waves
Then recipe steps 2 to 4 (Node 24.12.0, install, build, render; ID M0-c-01, TAG s21; landed:verify may name the round's own changed files). The two lane keys must read build/M0-c-01-fix-s21 and check/M0-c-01-close-s21. Both loops (snapshots to a branch the managing session names, push_runs.sh). Then
    Workflow({scriptPath: "/home/user/maps-architecture/workflows/34-session-fix.js", args: {"id": "M0-c-01", "briefs": "<rendered>/prompts-c-01s21.json", "maxRounds": 3, "from": 21, "next": 22, "seats": <SEATS of launch-fresh.md, CHECKER as in launches/ho.md>}})
The build seat goes on from its CHECKPOINT lines in docs/lane-events.log (CONTINUE RULE); its mirrors `base` and `new` are gone and are made again if a mutant or a comparison needs them. Send the full hash the minute the build lands: the round is joined behind M0-c-04 S17 and M0-c-02 S20 (relief-3000 34 needs S20's LINE 7).

## Rulings of the managing session that stand in no other file
- The square: 25 m from ordinary rivers, 38 m from one 100 m wide or wider. The gates relief-3000 gains stay.
- Told on by it: gates slid together and streets cut by the wall's course (relief-3000 34, small 64) to M0-c-02 S20; `coarse` 23's 57 ha to Q375; squares under 60 m from the wall are looked at on the last tree.
- The integration tree moved on during the build; S21 stays on eb6b5101, the join is the managing session's. attachNodesOf (siting/lattice.ts) is changed by M0-c-03 S13 after S21; S21 does not touch it.

## S25: ordered, nothing begun but counts
- THE ORDER, the rulings, the trial's tree (wip/whole-ahead-3 @ 23751bfebfee44d851d1a1ee21b883988bb55e90 with S21's siting/ laid on top) and Q415's row: V/m0-c-01/next-s25.md. Tag s25, from 25, next 26, L-1890 on, C-1108 on. It starts when S21's build hash is sent. NOTHING IS BOUND before the managing session has read the text; its build base comes from there.
- LINE 3's count is done: V/m0-c-01/threadall/ (table.txt, scripts): 44 of 200 cities move, decks without a way 451 -> 23 of 2 267, nobody refused, S4 leaves no gate unserved. The bar is 1 in 100: 23 is just over it. No map looked at, nothing past S4.
- Its source: allthread.ts and one line in slice.ts (`threadAll(buildLattice(...), on)`), in V/m0-c-01/s25/s21-patch-and-threadall.patch. That patch also holds the trial's older S21: take siting/ from this branch and only those two parts from the patch.
- Q415: cause read on two of the three towns (V/m0-c-01/s25/s21why.mts): all 187 new places were refused beside a standing gate; the cure must act on the road, not on the place.
- First steps: count LINE 1 (measures 13i, 13h, 13j of tools/session/towns/ on claude/youthful-rubin-nvkvm0 @ a53815999) on the trial's tree; LINE 4's four towns through S6. No text, no prototype of LINES 1 and 2 yet. When the text is bound, the launch is S21's with briefs prompts-c-01s25.json, "from": 25, "next": 26.

## Known reds
V/m0-c-01/reds/ (reds-j3f.txt is of the very base), V/m0-c-01/siting-reds.tsv; the six S21 moves are named in LINES 1 and 2.
