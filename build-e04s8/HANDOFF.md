# HANDOFF, lane build/M0-e-04-fix-s8 (M0-e-04 hardening round S8), D = /home/user/maps-scratch/waves/build-e04s8

## DONE and final in the tree (do not rebuild)
plat/packages/layout/src/districts/{stage,grow,perimeter,seeds,faces,table,types}.ts, s6.json; LOAN (M0-x-04's) plat/packages/layout/src/pipeline/base.ts and
plat/packages/layout/test/pipeline/base/run.test.ts; plat/packages/layout/test/districts/{ribbon,ribbon-towns,loose-check}.test.ts (new),
{support,q133.test,q217.test,walls.test,integration.test}.ts; plat/packages/testkit/test/layout/districts/collinear-chain.test.ts.
Lint 0 (probe-red ok), build 0, scan 0 unreviewed on these files. Mutants: 46, all red (mut/*.rc, mut.out, mut-2.out); the mirror is deleted.
Non-ribbon towns byte-identical, 66 of 66 (ab-base.txt = ab-tree.txt).

## THE CHAIN (chain.sh, chain.pid; re-entrant: start it again the same way after a restart, and census.sh too if census.done is not there)
near/ (full: test/districts, test/pipeline/base, testkit/test/layout/districts) -> scantests (stage, q133 at 1000) -> waits for census.sh's census.done
(census-base) -> census-final (final code) -> q305-tree, q305-base -> s8-tree -> six/ (six neighbour folders at 10, seed 779804154) -> chain.done.
Expected reds: near: four of run.test.ts, all the base's (flat and river op forms, river seed 5's order, river from the north). Nothing in the districts folders.

## LEFT, in order
1. python3 D/probe/after.py  -> refusals base/tree (expected the same three, S5 E_SELF_INTERSECT: flat 8, river 1, river 8 on 240 ha), count law, the 80 unseen
   towns' wards (first run: 79 of 80 below the inside median, relief60 67 equal), Q305's runs, S8 refusals. python3 D/probe/ward.py census-final for the groups.
2. python3 D/probe/reds.py near ; python3 D/probe/reds.py six  -> 'NEW' lines are to be explained, each with its clause (fields and infill have no base list
   beyond c04s10's six.log: run a NEW red of theirs alone in D/base-plat). Mend nothing outside the item's files and the loan's.
3. Fill D/notes.md (@@CENSUS@@, @@ROWS@@, @@GATES@@) and append it to plat/docs/build/checks/M0-e-04-notes.md. ROWS wanted:
   N-s8-2 land INSIDE the last wall but outside the ribbon's own edge is the hinterland's (S5's edge runs up to 38 m inside the wall's course): median 0.24 ha,
     at most 1.8 ha a city, 1.5 ha on 40 ha towns, largest single piece 1.0 ha (relief60 38 test size); before the 50 m covered it. Suggest: M0-c-04's unwalled
     edge takes the wall's inside whole, or S6 gives it to the inner strip: the session's ruling.
   N-s8-3 a district outside above the band's top and floor together (list from after.py). N-s8-4 river 2 at the test size: 4 of the law's 6, the wall holds four
     coarse faces (N-s7c-4's kind). N-s8-5 relief60 67: wards' median equals the inside median (79 of 80). N-s8-6 Q305's towns, from after.py.
   N-s8-7 the reds of run.test.ts left (not in the loan).
4. rows.py: set CENSUS (one sentence, refused before -> after), then `python3 D/rows.py go` (C-0791, L-1331; check both ids are still free).
5. install --frozen-lockfile, lint, build, scan: each exit 0 (g-*.rc).
6. Records, in plat/: corepack pnpm landed -- M0-e-04 --lane build/M0-e-04-fix-s8 --wave flow-7 --touched <each edited file of the item>;
   corepack pnpm landed -- build-M0-e-04-notes --lane build/M0-e-04-fix-s8 --wave flow-7 --owns plat/docs/build/checks/M0-e-04-notes.md (its one owned path).
   The loan's two files are not in the item's owns: M0-x-04's record is the managing session's to write.
7. LANDED line; delete node_modules of D/base-plat and D/tree-plat; structured result ready-for-check.

## ADDED BY THE SESSION, 22:30Z: the managing session's rulings on this round (for the finishing seat; no code changes from them)
- N-s8-2 ACCEPTED for S8, nothing to change in the code: land inside the last wall belongs to the town, so the perimeter becomes the outline of the UNION of
  the last stage's edge and the last wall's own line, built later on the joined tree in M0-c-04 S20. Put into the notes: the numbers (median 0.24 ha, most
  1.8 ha, largest piece 1.0 ha, as the final census has them) AND THE NAMES OF THE THREE WORST TOWNS, so that S20's bar can name them.
- The refusal of an unlawful S5 boundary at offset 0: right, keep it.
- Reading 1 (a loose ring's main road parts it only because the street merge is off there): lawful while no town hands loose rings on; note it.
- Reading 2 (a bridgehead just outside the wall dropped although a face inside lies within its 100 m): lawful. Look once, in the census you have, whether it
  ever costs a gate ward at a bounding river (with M0-c-01 S18 the bridge gate stands 15 to 30 m from the bank): one sentence in the notes.
- River 2 at the test size, four districts for six: name it, no failing line.
