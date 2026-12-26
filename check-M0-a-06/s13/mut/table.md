| id | the fault | red tests (distinct, of the seven changed files @1000) | the first |
|---|---|---|---|
| BASE | the round's base `relevel.ts` under the tree's tests | 31 | `hardening.test.ts` …  (clear): (561, 1428) splits way:1, whose run survives, and keeps its split flag |
| A1 | the level rule left out of dissolve | 2 | `runs.test.ts` … 2 batch commits, the vertex stays at L1, and the L1 batches after it take it out |
| A2 | the level rule left out of restoreSplit | 2 | `runs.test.ts` … 2 batch commits, the vertex stays at L1, and the L1 batches after it take it out |
| A3 | the head's comparison (identical rows of the level before the batch, the stripped rows left out, and identical after it) | 16 | `joins.test.ts` … oved J1, both ways round: one row stands for both, the joined chain is one route |
| A3b | identical rows after the batch (no rider on one side allowed), nothing read before | 14 | `removals.test.ts` … row east of it): the run survives with its own row in common, so the flag stands |
| A4 | no row test at all | 1 | `runs.test.ts` … on, the run under them removed: no row in common, so the flag goes and is listed |
| A5 | the row in common read before the batch (the stripped rows left out, the added ones not yet there) | 4 | `joins.test.ts` … oved J1, both ways round: one row stands for both, the joined chain is one route |
| A5b | the row in common read before the batch, the stripped rows counted | 1 | `runs.test.ts` … on, the run under them removed: no row in common, so the flag goes and is listed |
| A6 | pairs of the lowest incident level only | 1 | `runs.test.ts` … iner chain crossing a coarser one is as inserted alone once the coarser one goes |
| A7 | two levels allowed in a pair before the batch (one level after it) | 1 | `runs.test.ts` …  the batch are no run, though it leaves them at one: the flag goes and is listed |
| A7b | two levels allowed in a pair after the batch (one level before it) | **0 — SURVIVES**; NEAR full: 0 red of 1210 (exit 0); RELATED subset @1000: 1 red of 1580 (exit 1): insert/step3-5/ownPoint.fuzz.test.ts | |
| A7c | two levels allowed in a pair, before the batch and after it | 1 | `runs.test.ts` …  the batch are no run, though it leaves them at one: the flag goes and is listed |
| A8 | a row in common of any level | **0 — SURVIVES**; NEAR full: 0 red of 1210 (exit 0); RELATED subset @1000: 1 red of 1580 (exit 1): insert/step3-5/ownPoint.fuzz.test.ts | |
| B1 | the geometric test alone (the rows never asked) | 20 | `hardening.test.ts` …  (clear): (561, 1428) splits way:1, whose run survives, and keeps its split flag |
| B2 | the bound dropped, before the batch and at the merge | 7 | `hardening.test.ts` … the hot pixel of the line, not of the segment) is no run: kept, its flag cleared |
| B3 | the bound at the merge alone | 1 | `hardening.test.ts` … the hot pixel of the line, not of the segment) is no run: kept, its flag cleared |
| B4 | the bound before the batch alone | 1 | `runs.test.ts` … 3 cm off their segment and 2.5 cm off the line their own leaving gives: it stays |
| B5 | the shape row ignored | 1 | `runs.test.ts` … chain gone, its row says it is no split: flag and row go, as inserted without it |
| B6 | another entity's shape row accepted as the run's own (any shape row at the vertex says no split) | 2 | `runs.test.ts` … nts whose roads end on A, cross it, or cross it at a point of their own: A alone |
| B10 | the entity on two edges or more (not exactly two) | 1 | `runs.test.ts` …  the entity on three edges says nothing, and the point stays when both others go |
| B7 | the guard dropped | 6 | `runs.test.ts` … ide the far end of the stretch, past a split that leaves first: the second stays |
| B8 | the guard reading every level | 2 | `runs.test.ts` … d: the L2 digest is the one without it, or the clearance row refuses the removal |
| B9 | the guard's exemption for a stranger joined to an end of the restored edge put back | 1 | `runs.test.ts` … tranger joined to an end of the restored edge is a stranger too: the split stays |
| B11 | the bound at three hot pixels | **0 — SURVIVES**; NEAR full: 0 red of 1210 (exit 0); RELATED subset @1000: 1 red of 1580 (exit 1): insert/step3-5/ownPoint.fuzz.test.ts | |
| B11b | the bound at one hot pixel | 19 | `restore.test.ts` … cords per level, the encoded chunk refs, the level digests and the content print |
| B14 | the guard's candidates gathered round the vertex's two edges alone (the stretch not walked) | 1 | `runs.test.ts` … ide the far end of the stretch, past a split that leaves first: the second stays |
| B15 | the guard's box not grown by minEdge | 4 | `runs.test.ts` … ide the far end of the stretch, past a split that leaves first: the second stays |
| B16 | dissolution and split restoration in two passes (as on the base) | 1 | `runs.test.ts` … s that leave a level are judged in one order, whether they are freed or go finer |
| B17 | the two neighbours read on the whole arena, not in the level view | 2 | `runs.test.ts` … in over the neighbour of a split, A removed: the L2 digest is the one without it |
| B19 | the guard's candidates read at the run's level before the batch, not the one it is left at | 1 | `runs.test.ts` … self takes down a level: the guard reads the vertices of the level it is left at |
| B20 | the rows of the pair and round the vertex read at every level (not in the level view) | 1 | `runs.test.ts` … L2, the run passes it on two edges, and it leaves L2 with the kerb as without it |
| C1 | the tie rule taken out of `smaller` | 2 | `demotion.test.ts` … kwise: a ring comes before the outline of its own component, however it was laid |
| B21 | an entity in common on the two edges, not a row of it (role and ordinal not read) | **0 — SURVIVES**; NEAR full: 0 red of 1210 (exit 0); RELATED subset @1000: 1 red of 1580 (exit 1): insert/step3-5/ownPoint.fuzz.test.ts | |
| B22 | split restoration without the bound and the guard (the run alone asked) | 1 | `runs.test.ts` … e line, an L3 chain at the split: it stays at L2 with the L3 chain as without it |
| A7d | two levels allowed in a pair after the batch AND a row of any level in common | 1 | `runs.test.ts` … ither side Q9: the run left at two levels is no run: the flag goes and is listed |
