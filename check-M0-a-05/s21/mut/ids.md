# The checker's mutants (mut.py), what each changes, and the entry's name for it
| id | file | change | the entry's 'must die' / promise |
|---|---|---|---|
| m01 | insertChain.ts writeShapeRows | returns before any row | no write (LINE 1); LINE 4's 'with the write off' measurement |
| m02 | writeShapeRows | the 'gained in this insertion' condition dropped | WRITTEN ON EVERY OWN POINT, old run or not (snapRound.test.ts red) |
| m03 | writeShapeRows | another entity on BOTH of e's two edges (item 997's first text) | J776's narrower condition (the crossing red) |
| m04 | writeShapeRows | edges and rows of every level | the level view dropped |
| m05 | writeShapeRows | `level[v] > n` not read | the vertex's level not read (its pin, the family's encode/decode) |
| m06 | addBends | tie to the higher lattice point | the tie to the higher point |
| m07 / m07b | addBends | only the first / only the second half judged | one half of a segment judged, not both |
| m08 | ownVertices | addBends not called | the bends left out |
| m09 | ownVertices | every path vertex own | every path vertex written, bent or not |
| m10 | addBends | threshold 0 | the 0.71 cm read as 0 |
| m11 | writeShapeRows | `!== 2` -> `< 2` | `exactly two` dropped |
| m12 | writeShapeRows | first entity only | the first entity alone |
| m13 | ownVertices | a finer vertex pushed onto the path | A FINER VERTEX passed over |
| m14 | writeShapeRows | 'unless v carries it' dropped | unless v carries it (a second role through a marked point) |
| m15 | stretch.ts recordSplit | the other half gains nothing | recordSplit gives the other half what the first has |
| m16 | snapRound.ts addRows | the route entry's inverse dropped | each entry has its inverse on ctx.undo |
| m17 | writeShapeRows | the row at level n-1 (n > 1) | added at the batch's level |
| m19 | writeShapeRows | 'another entity' dropped | some other entity has a row on any of v's edges |
| m20 | writeShapeRows | the split-flag condition dropped | WHERE v carries VERTEX_SPLIT |
| m21 | writeShapeRows | indexed rows' entities included | the chain's own non-indexed rows (judge equivalence: is any indexed edge role drawn?) |
| m23 | insertChain | the knots check dropped | LINE 3: the check dropped, red |
| m24 | insertChain | the knots check moved after decimate | LINE 3: thrown before anything is read, charged or written |
| m30 | run | writeShapeRows moved before wholeProblem / rewalk / the retrace refusal | it stands last in run, after every check that can refuse |
| m25 / m25b | shapeOracle.ts | missingRows returns [] / taken out of shapeProblems | LINE 2: any of the three off |
| m26 / m26b | shapeOracle.ts | extraRows returns [] / taken out of shapeProblems | LINE 2: any of the three off |
| m27 / m27b | shapeOracle.ts | idleRows returns [] / taken out of shapeProblems | LINE 2: any of the three off |
| m28 | shapeOracle.ts missingRows | any shape row on the vertex satisfies a due point | any `shape` row accepted for any entity |
| m29 | shapeOracle.ts missingRows | M1-M3 not taken off first | 'it first takes off the list those that rules M1 to M3 end' |
| m31 | src/tx/relevel.ts settleShapeRows | returns at once | LINE 4's measurement: M0-a-06's settlement off (in the mirror) |
m32, m33 are in mut.py but NOT run (m32 would follow the entry's literal text; m33 is ended()'s M3 by another road): no rows.
Results: table.txt (written by sweep.sh when it ends); survivors' second runs <id>.full.rc / <id>.wide.rc (survivors.sh).
So far (seat 1): m01 KILLED 46 red of 151 (ownPoint.test 26, shapeOracle.test 10, lifecycle 9, the family 1: 'Property failed after 1 tests
{ seed: 20261225 } Counterexample: [16]' = the FIRST sequence, the build lane's figure confirmed); m02 KILLED 3 red (ownPoint.test 2: the chain
given again; snapRound.test.ts 're-inserting a chain's rounded output ... changes nothing').
