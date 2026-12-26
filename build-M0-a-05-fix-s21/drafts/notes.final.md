
## Hardening round S21 (lane `build/M0-a-05-fix-s21`, 2026-12-25; RQ2's third leg — `insertChain` writes the `shape` row; Q79, Q195, Q236, N-23; C-0711)

Two build seats, a waiter on the first one's chain between them, in a Claude Code cloud container (linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0). Base = the
tree as the round found it (S18 as built, M0-a-06 S14, M0-a-07 S4), kept as
`/home/user/maps-scratch/waves/build-M0-a-05-fix-s21/base`; every path below is under that lane folder (W) unless it is a tree path.
A trial form of the round stood beside its entry (`s21.diff`); the source was written anew from the entry and the design, and then
compared with it: the same N-7 digest, and the same roots at every stage of fusion 3.

### Row-by-row outcome

| line | outcome | evidence / mutant |
|---|---|---|
| LINE 1 — the row at the chain's commit | **BUILT; PINNED** (a DECLARED shift: rows, below) | insertChain.ts `writeShapeRows`, `ownVertices`, `addBends`, last in `run`; the route: stretch.ts `ChainCtx.route` (optional) and `recordSplit`, snapRound.ts `addRows`. `applyLanding` and `ownShapeVertex` unchanged; snapRound.test.ts unchanged. Pins: `ownPoint.test.ts` (34 cases: every pin the line names, and three of this seat: a second role through a point that is marked already, C removed restores A, a finer vertex splits no span), each judged by `allProblems`, the invariant suite, an encode and decode, and LINE 2's oracles. Both rings of Q236 (351 and 287 points) equal the ring inserted alone; the seam cases; N-23's P3. Mutants: NO-WRITE, EVERY-OWN-POINT (snapRound.test.ts red too), J776-BOTH-SIDES, LEVEL-VIEW, LEVEL-VIEW-ROWS, VERTEX-LEVEL, FINER-BENDS, TIE-HIGHER, ONE-HALF, OTHER-HALF, NO-BENDS, EVERY-PATH-VERTEX, HOT-PIXEL-0, EXACTLY-TWO, FIRST-ENTITY, NO-OTHER, UNFLAGGED, TWICE, STOPS-PLACED-ONLY, SPLIT-HALF, SPLIT-HALF-GAINS, ROUTE-UNDO, SPLIT-UNDO **KILLED** |
| LINE 2 — the oracles | **BUILT; PINNED** | `shapeOracle.ts`: the ledger (`watchInsertion`, `renamed`, `restarted`), `missingRows`, `extraRows`, `idleRows`, all three in `dissolvableProblems` and the noting in `ins`, which bfuzz, certificate, fifthPass, gates, lifecycle, reentry and router now take from there — so they run after every commit those files judge. Pins: `shapeOracle.test.ts` (10). It also names an own point that is gone while its chain runs there. O-MISSING-OFF, O-IDLE-OFF, O-EXTRA-OFF, O-ANY-ENTITY, O-GONE-OFF, O-REKEY-KEEPS-ALL, O-REKEY-DROPS-ALL, O-REKEY-STANDING-DROPPED, O-REKEY-OTHERS **KILLED**. The rekey: see 'The oracle after a rekey'. What it leaves out, by its header: a bend on a stretch of path that runs partly over an entity's older edges, which nobody can tell from outside |
| LINE 3 — `opts.knots` | **FIXED; PINNED** | the text as ordered; thrown before decimation, nothing written or charged. KNOTS **KILLED** |
| LINE 4 — the family | **BUILT; PINNED** | gen.ts `genOwnPoint` (the kind `own-point`, a sequence; genChain's draws untouched), `ownPoint.fuzz.test.ts` at the PR size; lifecycle.test.ts 'RQ2: a lane ended on an own point …' at the two points alone. Figures below |

### The declared shift

- **Rows and nothing else at an insertion.** The N-7 slice: 1 862 insertions, their outcomes and prints without the `shape` rows
  equal line by line; 247 prints in 113 of the 600 cases hold rows. GOLDEN 045e8cc2… → d70d95c8….
- **Four towns at CITY through S8**, base against tree (`chain/town-*`): vertices, edges, flags, every other row, the commit records without
  their `roles`, and the report are equal; the rows are all of level 1:

| town | rows | roots that move (first 12 digits, base → tree) |
|---|---|---|
| fusion 3 (the fusion run) | 10 | S4 72f911d7fb6d → 322053535afc, S5 7ce4581ea008 → 4c804f035a67, S8 eaf33d18dd5e → e8bec9ac2698 |
| integrated 4 | 68 | S5 13397d960d7c → 3d4d984ad6ce, S6 06b2b110b4c1 → b86377707f0e, S8 2cd592625895 → 9fd843579b95 |
| relief-60 2 | 79 | S5 5724d5e5d1df → 9b7fc81132ae, S6 f112a67e6f74 → 0f3de3f499e9, S8 2881a99ca706 → ac7c0b404a85 |
| river 5 | 84 | S5 c05df722016b → a8988ff660d3, S6 97245e88be56 → c390a24d7bb8, S8 d3c9abe87642 → f96d5af350a3 |

  The entry's 71 for 'fusion 3' is the flat town of the BASE registration at seed 3, whose S6 lays the district lines: 71 rows, all of level 1 (`run/town-integrated-3-*`), everything but the rows equal; S6 0db90a252f60 → 6a0b70072a88, S8 05ec4f77b4c0 → b060670420b2. Its S4 and S5 are the fusion run's.
  Stage seconds, one run each and informative only: S5 4.3 / 4.1, 5.3 / 4.1, 33.3 / 34.3, 40.8 / 39.7 (base / tree).
- **The loans.** M0-a-07: `planned.ts` `shapeRows` / `dropShape`, used in `sameAsOracle`, `doorsRecord` and netRecord.test.ts's `byOperations`.
  M0-a-06: shape.test.ts `plant` adds the row where the vertex does not carry it, and its header; removals.test.ts 'split restoration with a
  finer chain running THROUGH the vertex …', level 3 → 2 and the kerb's route through 2000,2000. No other file of theirs is touched.

### The family `own-point`

One step a batch through tx: 4 – 10 steps after the first, 10⁴ sequences a run. Free runs at seeds 11, 12 and 13: 0 failures but the refusals
named here; at 664714501 one report of the oracle, which was the oracle's own error (below). PLAT_FUZZ_SEED=20261225, 5 000 sequences, the same generator on the base's source and on the tree's (it reads the arena, so the draws part once a row stands):

| | base | tree |
|---|---|---|
| own points gone while their chain runs there | 1 425 | 0 |
| a finer batch refused for a coarser level's index (N-s11-5's class): removals, stretches, rekeys | 54, 8, 15 | 23, 2, 6 |
| a removal or stretch refused for clearance (Q237) | 6 | 8 |
| insertions refused E_KEPT / E_DEGENERATE / E_INVARIANT | 3 374 / 80 / 2 | 3 038 / 41 / 0 |

- **Measured as LINE 4 asks**, at that seed: with the write off the first failing case is the FIRST (sequence seed 16: 'across' lands (2291, 978)
  on the base chain, no row); with M0-a-06's settlement off (relevel.ts `settleShapeRows` returns at once) it is the first too (the same sequence, at its first
  stretch: two idle rows). VERTEX-LEVEL falls at case 8 964, LEVEL-VIEW at case 462.
- The 31 refusals for a coarser level's index (23 removals, 2 stretches, 6 rekeys) read 'an L3 batch wrote the L2 index … outside its promotions and
  demotions' or the same for another pair of levels: the text that round S22 (LINE 4) takes up in `rollback`. Counted and named here, not built. No insertion of
  the family is refused with it on the tree (E_INVARIANT 0).
- Nothing is left out for Q230 (M0-a-06 S14 is on this base). Refusal verdicts: the index class is LAWFUL, MAKE-IT-SUCCEED, M0-a-06 S13; Q237 is
  LAWFUL and M0-a-06's; E_DEGENERATE `stretch` answers two points that name no stretch: UNLAWFUL, REFUSE (typed).

### The oracle after a rekey (seed 664714501, sequence 108940852)

NEAR at full strength went red in both projects on 'a missing shape row: own:2 at (3206, 2000) L2'. The entity passes the point with `kerb` on one side and
`invisible` on the other; the family rekeys role by role; each step leaves either entity on one of the vertex's edges, so M1 ends the row, lawfully. The vertex
stays: its two edges carry different roles, and rule 3 dissolves no such vertex. The source stands as it is; the oracle asked for too much. `renamed` now takes
a point of the renamed entity off the ledger where its row is gone AND no role of the entity is on two of the vertex's edges. It is narrower than the trial form
the managing session gave (`s21-oracle-rekey.diff`): a row that still stands stays on the ledger, and the points of other entities are untouched. Pins, two
cases of shapeOracle.test.ts: a row lost by a rekey is still reported where ONE role passes; where the roles only meet, none is asked for, and the point outlives
the other chains. What is left is one row, so a digest, that depends on how a map was made: queue row Q331 (M0-a-05 S24, with Q304); nothing is repaired here.

### Refusals BEFORE → AFTER

B-FUZZ and the fidelity family, 32 seeds (S18's list) at 10⁴ a property, the counted refusals; S18's table is this round's BEFORE:

| property | before | after |
|---|---|---|
| random | 66 | 66 |
| constructive | 18 | 18 |
| mandatory | 28 | 28 |
| fidelity | 0 | 0 |

Equal seed by seed. At 5101, −6607 and 8101 every case was logged on the base and on the tree: 451 398 lines, the outcome and the print without the
`shape` rows equal line by line; 47 046 of the tree's hold rows.

### The round's mutant table (36 trials; the lane mirror, isolation proven; `dev/mutants.py` and `dev/mut2.py`, each file restored from the tree and compared after its run; `mutants/table.txt`, `table2.txt`)

NO-WRITE 40, EVERY-OWN-POINT 3, J776-BOTH-SIDES 28, LEVEL-VIEW 2, LEVEL-VIEW-ROWS 2, VERTEX-LEVEL 2, FINER-BENDS 1, TIE-HIGHER 1, ONE-HALF 4,
OTHER-HALF 7, NO-BENDS 18, EVERY-PATH-VERTEX 22, HOT-PIXEL-0 10, EXACTLY-TWO 5, FIRST-ENTITY 1, NO-OTHER 2, UNFLAGGED 7, TWICE 1, STOPS-PLACED-ONLY 1,
SPLIT-HALF 2, SPLIT-HALF-GAINS 7, ROUTE-UNDO 5, SPLIT-UNDO 1, KNOTS 1, O-MISSING-OFF 4, O-IDLE-OFF 1, O-EXTRA-OFF 1, O-ANY-ENTITY 1, O-GONE-OFF 1,
SETTLE-OFF 24, O-REKEY-KEEPS-ALL 1, O-REKEY-DROPS-ALL 1, O-REKEY-STANDING-DROPPED 1, O-REKEY-OTHERS 1 — all KILLED (the number of red tests at
1 000 runs, seed 7, the two rings left out for their time; the four O-REKEY on shapeOracle.test.ts alone). FINER-BENDS and TWICE survived
their first trial: the pins 'a finer vertex the farthest from the segment splits no span' and 'a second role … through the same own point' were added for them.

### Notes for the session

| id | note | for |
|---|---|---|
| N-s21-1 | THE GAP LINE 1's loan names: a loaded subdivision carries no mark on its own points until the loader writes the row (Q298). `loadSubdivision` has no caller under any src/. | M0-a-07 S5, before the first caller |
| N-s21-2 | An entity given again with a point more than 36.8 cm from every vertex of its own older run splits that run there and leaves a FLAGGED vertex between its own rows alone (support.ts's `dissolvableProblems` names it: c0 (200, 2000) – (3800, 1944), then (385, 1996) – (1561, 1979), leaves (385, 1997)). A later removal that touches it dissolves it. The base does the same; `ownShapeVertex` reads this op's own pairs only, and the entry keeps it unchanged; the row does not apply (no other entity is there). Nothing drawn commits an invalid arena for it. | the session: Q-row or no work |
| N-s21-3 | One insertion of the 351-point ring across 351 short lines takes 22 s, base and tree alike (the ring alone 0.05 s). | whoever takes Q130's residue |
| N-s21-4 | buffer.test.ts (M0-a-08), 'Q211: the chain the scratch overlay finds no route on gives one ring …': red since M0-a-05 S18, on the base as on the tree; the overlay rung now returns ok where the test expects `insert: no route from …`. | M0-a-08's test, or S18's list of re-pins |
| N-s21-5 | The records of the four loaned test files (M0-a-06's and M0-a-07's) are not written by this lane. | the managing session |

### Gates (the tree, this round's final files)

- `install --frozen-lockfile`, `lint` (its probe-red check with it) and `build`: exit 0. Content scan: 0 unreviewed.
- NEAR at full strength, PLAT_FUZZ_SEED=664714501, on a copy of the tree (`run/near`: this folder, shape.test.ts, removals.test.ts, netRecord.test.ts and the
  two loadSubdivision files): 1 178 passed, 2 red, both the family's one case (one a project), the oracle's error above. After the cure the whole folder again in
  the tree, same seed, full strength (`run2/near`): 1026 / 1026, the family green in both projects.
- THE UNDO ORACLE (PLAT_UNDO_ORACLE=1, seed 20261225, 1 000 runs) over the folder with the door's two tests: 524 / 524 (`n7/undo.log`; before the cure, which is test code).
- THE SCAN TESTS (38 files at 1 000, seed 20261225): 962 / 969. The 7 red: the six of derived, ladder and ladderfuzz.test.ts and vertexcontact.test.ts 'draw 1525', below.
- RELATED@1000 (PLAT_FUZZ_SEED=20261225, 574 files): 9 229 passed, 19 red, none this round's:
  - THE LANDING OF M0-a-05 S18, six source-reading tests of arr/bands: derived.test.ts (Q191's fixed case) [100, 79, 343, 1394, 194, 195]; ladder.test.ts LINE 4 (i)
    main 222 bandUnion 'the second rung did not run', (iii) 1 for 2, (v) 3 for at least 4; ladderfuzz.test.ts LINE 6 (A) 0 for above 0, and [] for the five rows
    from [222, bandUnion, null].
  - S18's declared shift: hardening.test.ts 'Q58's partner', vertexcontact.test.ts 'draw 1525'. (layout's q133.test.ts, declared with them, is green on this base and on the tree.)
  - S18 on M0-a-08 S6's later pin: buffer.test.ts 'Q211: the chain the scratch overlay finds no route on …' — the router now finds the route, so the refusal the test asks
    for first is gone. On no declared list: FOR THE SESSION, N-s21-4.
  - Q152's six (closing ×2, dryrun, hardening-s15, restage ×2); Q296's two (trim.test.ts); bench/test/site/summary.test.ts's canary.
  - THE COPY'S: ladder-coverage/entry.test.ts asks for a path under plat/; in the tree 6 / 6 green.
  Run alone on the base at the same seed (`run2/base-reds.json`): the bands ones but S18's six, buffer and the canary, 10 red there with the same messages word for word; trim's two likewise (`run2/trim-base.log`).
- Not run: the whole suite; the nightly sizes; Mac-only legs (none is this round's).

A process note: the second seat ran one `git status --short` and one `git log --oneline` before it had read the brief's rule against git; nothing was written by it.
