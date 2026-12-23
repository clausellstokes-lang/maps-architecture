# What goes red on the joint tree in other items' tests, why, and who cures it (child GH, 2026-12-23)

`evidence/joint-red.txt` has the first run. NAMED TOWN: the test holds a seed whose town the change moves; no rule is broken; it needs a new seed or number once the towns are final.

| test | cause | cure |
|---|---|---|
| testkit edge: EP-04/S5b | a promise that M0-c-04 S9 LINE 4 breaks: 0 draws asked, a block of 11 520 taken | seams-3 |
| testkit edge: EP-01/S3 and /S5a, four kinds each, and their eight pins in repins.test.ts | the planted wall is met once, the stage then builds on its edge | seams-2 |
| testkit edge: cell/wall x frame | the wall leaves the map by 2.42 m | s9-frame.json (M0-c-02 S9), handed on by M0-c-02 S10 and M0-c-04 S9 |
| testkit edge: repins, cell/bridge x frame at 22 | NAMED TOWN: S4 lays no span there now; the other two seeds still do | M0-x-06, new seed |
| testkit ladders: wall/reoffset, wall/union-simplify, 'every built stage rung' | the pull is off | seams-1 (new case), seams-2 (the rung goes) |
| testkit ladders: cut/antenna; growth/re-propose; the four of rungs-route.test.ts; plain.test.ts | NAMED TOWN (antenna: that district is gone; re-propose: six re-proposals instead of one; plain: one unserved road fewer) | M0-x-05, new seeds |
| testkit layout: districts/collinear-chain, 3 | NAMED TOWN: 28 and 36 for 31 and 42; seed 103's outline has no collinear point now; 2191303060's neither | M0-e-04, new seeds; seed 103 was the only one of 400, so a new search |
| testkit layout: growth-s5cd/intermediates, 4 | NAMED TOWN: one unmarked end in four towns for four, no reject for two | M0-c-05, new seeds |
| layout pipeline/base/run.test.ts: 379, 425, 549 | NAMED TOWN: no bridge 8; the two bridges on each other's roads; stage 1's wall meets no water | M0-x-04, new seeds; 549 needs a town whose first wall crosses the river |
| the same: 151, 251 | NAMED TOWN: stage 1 grows no side street there. Counted, because it could have been more: on 12 towns of 60 ha it grows 11 streets for 38 and 2.1 km for 3.4, five of them none; on CITY flat 1 to 3 it is as before (52, 56, 56 for 52, 60, 57; 26.6 km for 26.5). The towns of 30 ha grew none before either (12 flat, 5 river) | M0-x-04, a seed whose stage 1 has streets |
| the same: 162, two batches at S3 | one batch in place of two; hidden behind 151 in this run | seams-2 |

Not run on the joint tree: layout's own folders backbone, districts, enceinte, growth, siting (FR's and FQ's lists hold them) and bench.
