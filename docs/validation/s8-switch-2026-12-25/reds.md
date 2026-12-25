# The red list of the working form (PLAT_FUZZ_RUNS=10, seed 20261225, one worker a file)

How it was sorted: a red test of layout and testkit was run a second time with the OLD ladder in the stage and the new cells. Green there: the test speaks of the old ladder (class A). Red there too: the cells or the planner turned it (class B or C). No red is a fault of the new cutter; one was a fault of the working form (last section).
**A** = the old ladder's test: hand `runS8` a map with `BentCutFabric`. **B** = written again (a number, a count, a version). **C** = its drawn face no longer meets its case: another face, by search. **D** = held to the new rule.

| file | red | class | what |
|---|---|---|---|
| layout infill/fabric/batchDoor | 3 | A | counts one batch a district, and none after a refusal; now one a group, and the old ladder is asked after a refusal. Its three sentences are wanted of the switched stage too: LINE 1's pin |
| infill/fabric/cells | 2 | B | the message names `plan/ladder:` instead of `BentCutFabric:` |
| infill/fabric/holedStars | 2 | C | 'far run' and star 281 no longer met |
| infill/fabric/holes | 2 | D, C | a refused spine leaves rear plots, no court; the 120 x 48 m land takes no offset back lane at the new depths |
| infill/fabric/live-subset | 1 | A | the old ladder's subset mint; the plan-first form reads the whole list, and only when an id is taken |
| infill/fabric/needle | 2 | A | `needleReadFailsAt` is the old ladder's fault |
| infill/fabric/partSeeds | 1 | D, C | the refused back lane becomes an alley; the three-seed case wants another face |
| infill/fabric/registry | 2 | B | the declared ladder ends with 'commit'; `bent-cut` is `PlannedFabric` |
| infill/fabric/seeds | 1 | D | holds a seed to the pole of the SERVED edge within 1 m; a long block has two circles of one size 11 m apart. Hold it to the pole of the exact finished part |
| infill/fabric/sharedVertex | 3 | A, C | `portalsUnread` is the old ladder's; no lane ends near the bend at seeds 7 and 13 any more |
| infill/fabric/splitSeeds | 3 | A, C | `noParentPart` is the old ladder's; seed 2 no longer splits |
| infill/plan/{commit, groups, write, ladder} | 6, 2, 3, 3 | A, B | the arena's side comes from `runS8`; the report has 'commit' lines, `counts.settled` a third number; stars 281 and 340 (C) |
| infill/plan/judge | 1 | - | red on the base too at 10 runs (a count of cases met) |
| infill/planner/{corner, fillet} | 2, 1 | B | 0.7 m and w_min written as literals: read them from the table |
| tables data/tables | 2 | B | `simBase` without the item's own cells (M0-s-02 S2 LINE 3) |
| kernel num/api-surface | 2 | B | the exports, with API.md's Appendix B |
| testkit ladders/{coverage, table} | 2, 1 | B | 29 built rungs for 28 |
| testkit ladders/plain | 1 | B | which rungs the plain town reaches |
| testkit ladders/rungs-s8 | 5 | C | three faces and the yard replaced (LINE 4); 'above (d)'s bound', concave #106, wants a larger face |
| testkit infill-fabric/abandon | 5 | A, C | faults of the old ladder; holed #330 no longer meets two of them |
| testkit infill-fabric/relocate | 2 | A, C | the live face after the old ladder's undo; holed #330 and #464 |
| testkit infill-fabric/squared | 6 | C | #106, #748, #1274, #1361, #2015 and the court face at the new depths |
| testkit infill-fabric/derivation-unit | 1 | D | a lane's and a block's unit is the face of the cutting tree, no longer the cell |
| bench bentcut/planner-scalars | 7 | - | DELETED with planner-old/ (LINE 2) |
| bench bentcut/{fcut, signature} | 2, 1 | C | the drawn faces stop earlier; #106 has no rung-(c) lane |
| bench fusion/derive | 1 | D | a quarter's label by its place in the order |
| bench fusion/drift | 2 | D | the test counts seeds, the record now counts pieces: further parts have rows of their own |
| bench fusion/hausdorff | 2 | D | `driftMaxCm` within 73.5: along a sharp tip the exact edge and S9's served one end 2 m apart. `driftBeyond` 0 holds and is the clause; the maximum is reported, until M0-a-09 S23 |
| bench bentcut-ng/{cells, entry, ngruns, phase-a} | 2, 1, 1, 2 | B | table versions 1 to 2 written as literals; the hand-over date that is now shipped |
| bench fusion-ng/{phase-a, phase-b, tables} | 1, 1, 4 | B | the same; court share 0.457 |
| bench fusion-ng/planted | 1 | A | plants S8's refusal by a fault of the old ladder; a refused hood needs both forms refused |
| bench plan-first/town-* | 13 a file, 4 files | A | the watcher stands between the old ladder and the facade |
| bench plan-first/{ladder-*, written-*, switched} | 0 | - | green |
| layout pipeline/base/table | 4 | B | the registry holds `PlannedFabric`; three hand-made S8 inputs have no `bands.order` |
| testkit edge/repins | 1 | B | the text of a pinned EP-01 cell at S8: other rungs are taken at the new depths |
| model schema, digest/leaf | 2, 1 | B | the field `order` in the list, the snapshot and the FieldBands leaves |

**Red, and not of this change** (all 420 test files of tables, layout, testkit and bench, with kernel num, facade and faces/source and the whole of model): the reference-machine tests of bench calibrate, host and timing (J176; 13); bench site/summary's canary (declared); layout growth/s5cd/trim, two cases (Q296, declared); testkit runner/constructive (the bundle was not built in the working tree).
NOT RUN: the kernel's other folders (no source of theirs is touched), any test at full strength.

## The one fault found by a test
testkit ladders/chain: `S8: the town has no order of its quarters`. The working form wrote the order in base.ts; the testkit's chain and bench/src/site/compose.ts have S6 steps of their own. It is written in `fieldsPass1` now (LINE 5 (b)), and the test is green.
Found by reading, not by a test, and now lines or pins of S13: bentcut-ng judged the old ladder (LINE 6); `order` was missing from `SCHEMA_ORDER`, so no digest saw it (LINE 5); a lost seed was not told to the sink (LINE 3).
