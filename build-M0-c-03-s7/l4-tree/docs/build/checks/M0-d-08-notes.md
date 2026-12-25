# M0-d-08 — the first check's notes (minor findings, for the hardening milestone M4)

These notes come from the independent check of item M0-d-08, the time-dilation shim and the op-order /
slot-renumbering / issue-order harness (lane `check/M0-d-08`, flow flow-7, stage group 9, 2026-10-05). Under J180 none
of them fails the item; the verdict, its blockers and its evidence are in `checks/M0-d-08.md`, whose mutant ids
(C01 – C30, K01 – K11) and probe ids (P1 – P4) these notes use.

| # | finding | evidence | handling |
|---|---|---|---|
| N-1 | `renumberSlots` permutes the role-row slots (C-0199 (2); the renumber test's title says "role row"), but no test can fail when it does not: C21 (`rMap` the identity) survives. The item's own list is vertex, half-edge and face slots, so this is off the item's stated promise. | `C21 SURVIVED rc=0 Tests 36 passed (36) :: role rows not permuted`. | M4: assert that some live role row moves (as the test already does for vertices) and that each row's content lands at `maps.role[row]`. |
| N-2 | `recordPrint` sorts the demoted edges (`r.demoted.edges.map(...).sort()`), so the record's own demoted-edge order (C-0185 (17)) is not compared, although C-0199 (1) says the record's orders are compared. Kernel mutant K11 (demoted edges in slot order) survives; no fixture may demote two edges in one batch, so the sort may also hide nothing today. | `print.ts:320`; `K11 SURVIVED rc=0 Tests 36 passed (36)`. | M4: print the demoted edges in the record's order, and add a fixture that demotes two edges in one batch. |
| N-3 | Kernel slot-order mutants that the bars do not reach: K06 (the record's promoted / unflagged / moved vertex lists in slot order), K07 (a face region's pairs in slot order, `faces/common.ts:117`), K08 (mergeFaces' equal-length tie by face slot, `faces/merge.ts:134`), K10 (the record's role keys left in collection order). They need a batch with two or more such vertices, a merge between two equal-length candidates, or several role keys whose collection order differs from rule 7's; the constructive set's leading insertions do not build one. K07 and K10 may be equivalent (the pairs and keys may be re-sorted downstream, or collected in a slot-free order); PLAUSIBLE, not run further. | `K06/K07/K08/K10 SURVIVED rc=0 Tests 36 passed (36)`; K01 – K05 and K09 KILLED (see the check file). | M4 (or M0-k-04's runner): constructive fixtures with two promotions in one batch, an equal-length merge, a multi-role batch; then re-run K06 – K10. |
| N-4 | The constructive sequences take only a case's leading `insertChain` steps (C-0199 (3)); five cases insert again after another step, so their later insertions — among them the slot-reuse cases — never run under renumbering: `index/slot-reuse-stage`, `index/slot-reuse-districts`, `index/l3-order-after-l4`, `remove/tjunction-profiled-spine`, `limit/data-stale-slot`, `fix/tunnel-corridor`. The constructive arenas also never rebuild a static partition, so their indexes hold only grid items. | Probe P2 (census of `casesAt('M0')` at seeds 1 and 2): `LATER-INSERTS-DROPPED` for the six cases named. | M4: interpret `rebuildPartitions` and later `insertChain` / `removeEdges` steps, so the slot-reuse cases run whole. |
| N-5 | For `geom/cut-through-vertex` the harness's next op throws in the harness, not in the kernel: `constructive.ts` locates the face at the cut's middle point, which in this case is the face's vertex, so `faceHolding` throws and the outcome is `threw` plus the arena; the case's own expectation (a refusal, `E_NOT_TWO_CROSSINGS`) is never reached. | P2: `NONCOMMIT 1 geom/cut-through-vertex #1 next splitFace face by cut threw`. | M4: take an interior point off the cut (the case's `points` or a point beside the cut's first piece). |
| N-6 | "Every declared-form fixture of M0-a-07" is read as two batches the harness builds (C-0199 (3)); M0-a-07's one inline declared fixture (`kernel/test/faces/claim.test.ts`, "a declared batch of a split and a pin commits": `opPinVertices` + `opSplitFace`) and the ops `pinVertices`, `connectHole` and `absorbSliver` are not among them. The kernel passes them: probe P3 ran that fixture and a declared `connectHole` + `splitFace` batch through `permutationCompare` (16 orders) and `runTwiceCompare`. | P3: `PERM {"permutable":2,"orders":17,"identical":true,"div":null}`, `TWICE {"identical":true,"div":null}`. | M4: add the claim.test fixture and the three ops to `partitionerSequence`. |
| N-7 | The exit bar's words "op-order determinism … over the constructive set" are met by the callback issue order (`runTwiceCompare` on every constructive arena); the declared form is permuted only on M0-a-06's and M0-a-07's fixtures, which is how M0.md §1 (a) splits the bar ("the declared form at M0-a-06, the callback issue order and slot-renumbering identity at M0-d-08"). A declared-batch permutation over the constructive set's same-level chains would reach the coincident and overlapping degeneracies that attraction orders. | M0.md §1 (a) bar line; `support.ts` builds one callback batch per constructive chain. | M4: issue each constructive case's same-level chains also as one declared batch and permute it. |
| N-8 | `outcomePrint` prints a refusal by its code alone and no arena, so a refused last batch of a sequence never has its arena compared (a refusal must leave the arena at its version, §2.2 rule 8; an earlier refusal is seen through the next batch's arena). | `print.ts:334`. | M4: append the arena print to a refusal's outcome. |
| N-9 | Housekeeping for the session: a file `plat/undefined.cur` (599 bytes, 2026-10-05 00:09) sits at the root of `plat/`, outside every item's `owns`; it is not this item's (its landed record does not list it). | `ls -la plat/undefined.cur`. | The session attributes or removes it at the wave close. |
| N-10 | (closing check, lane `check/M0-d-08-close-r1`) `permutationCompare` stops at the first diverging variant (`if (divergence !== null) break;`), but no test pins it: without the `break` the report keeps only the LAST variant's comparison, so a fault that diverges in some orders and not in the last would read `identical: true`. The control's fault (issue-order apply) diverges in nearly every order of the crowded batches, so the mutant passes. The true code is right. | Mutant V02 (`permute.ts` the `break` removed): `V02 SURVIVED rc=0 Tests 42 passed (42)`. | M4: a control whose fault diverges in the reversal only (for example a wrapper that applies the ops in issue order only when the first op's index is the largest), asserting `identical: false` and `divergence.run` naming the reversal. |
| N-11 | (closing check) No test asserts that `permutationCompare`'s random orders differ from one another: with every random variant drawn from one seed the bar and the control still pass. The true code draws `seed + 1000 × (k + 1)` per variant. | Mutant V04 (`permutedSequence(seq, seed, 'random')` for every k): `V04 SURVIVED rc=0 Tests 42 passed (42)`. | M4: assert that the variants' op orders for one batch are pairwise distinct (or that `count` random orders give `count` distinct permutations on a batch of 6 ops or more). |
| N-12 | (closing check) The commit outcome without its five level digests passes every test. PLAUSIBLE equivalent for what the bars detect: `recomputeLevelDigest` (`kernel/src/digest/levelDigest.ts`, C-0194) reads only slot-free content — points along each level's walks, kinds, owners' ids, role keys and their pieces — which `arenaPrint` prints too, so a slot dependence the digests see the arena print sees; the digests are kept as a cross-check. No test needed; recorded so a later seat does not re-find it. | Mutant V05 (`outcomePrint` commit line without `levelDigestsHex`): `V05 SURVIVED rc=0 Tests 42 passed (42)`. | None (equivalent); M4 may add a print test that a level digest alone changing changes the outcome, if the digest ever reads something the arena print does not. |
| N-13 | (closing check) A `nothing` outcome (a batch that wrote nothing) without its arena print passes every test; like N-8 for refusals, an arena the batch should have left as it was is then compared only through the next batch's outcome, and not at all when it is the sequence's last batch. | Mutant V09 (`return 'nothing';`): `V09 SURVIVED rc=0 Tests 42 passed (42)`. | M4, with N-8: a print test that `outcomePrint` of a `nothing` result changes when the arena does. |

## Hardening round S1 (lane `build/M0-d-08-fix-s1`, 2026-10-19; J237 (2), J263, J264, J290, N-45, N-58) — the builder's row-by-row outcome

The session's hardening round of M0-d-08 on the inventory's FIX-NOW rows (`hardening-inventory.md` § M0-d-08:
M0-d-08:10 – 17, 19, 20, 22 = N-1 – N-8, N-10, N-11, N-13; N-9 was the session's, DONE; N-12 a NOTE, equivalent). Every
row read whole at its source note above; the inventory's fix shapes taken as written, except where stated. Inside the
item's owns only: `src/determinism/print.ts` (N-2, N-8), `src/determinism/constructive.ts` (N-4, N-5, N-7),
`src/determinism/issue.ts` (its header comment), and the tests `test/determinism/{support,renumber.test,permute.test,
permute-control.test,print.test}.ts`. No export of a folder index or the barrel added, removed or renamed (J263 Q1:
`determinism/index.ts` unchanged; `constructiveSequence(c, seed)` keeps its signature and gains an optional third
argument `{ form }`, N-7). No message text changed. The item's set goes from 42 to 54 tests (6 files), green in the tree
(`vitest run --maxWorkers=1 packages/testkit/test/determinism/`: `Test Files 6 passed (6)`, `Tests 54 passed (54)`).

| row | outcome | the pin (title) and what it asserts | mutant (lane mirror, `vitest run --maxWorkers=1 --bail=1 packages/testkit/test/determinism/`) |
|---|---|---|---|
| N-1 | **pinned** (test only) | `renumber.test.ts` "the role-row slots move too, and each live row's content lands at maps.role[row]": on 8 arenas × (random 11, reverse 12) some live role row moves and every live row's kind, entity, level and ordinal sit at `maps.role[row]` | **C21** (`rMap` the identity): KILLED, `Tests 1 failed \| 1 passed (20)`, that test |
| N-2 | **fixed** (`print.ts`: `recordPrint` prints `demoted.edges` in the record's order, no `.sort()`) and pinned | `print.test.ts` "two demoted edges: their order in the record is the order printed": a lake whose shore removal demotes two quay edges in one batch (`recordOrderSequences()`'s second fixture); the kernel's order `['1000,1000-3000,1000', '1000,3000-3000,3000']`; the record with the two reversed prints them reversed and changes `recordPrint` and `outcomePrint`. The same fixture under `runTwiceCompare` (renumber.test.ts, N-3's test) | **P-N2** (the `.sort()` restored): KILLED (that print test). **K11** (kernel `tx.ts` `assemble`: demoted edges in slot order): KILLED by renumber.test.ts "a batch listing two promoted vertices, two demoted edges, several role keys …"; **K11 with P-N2** (the old sorted print): renumber.test.ts alone passes `Tests 20 passed (20)` — the print fix is what lets the bar see K11 |
| N-3 | **pinned** (fixtures + tests) | `support.ts` `recordOrderSequences()`: two promotions in one batch (two L3 plot-line ends promoted by two L2 chains, §3.6 (b)), two demoted edges in one batch, a removal of a way carrying three `width_knot` ordinals after a multi-role L2 batch (role keys met along the way's rows); `sliverSequence()`: a 60 cm strip between two equal-length (4000 cm) neighbours, `absorbSliver` declared beside a split of a third face. `renumber.test.ts` "a batch listing …" (each list ≥ 2 items, ≥ 4 role keys; `runTwiceCompare` seeds 1, 3, 17 identical) and "absorbSliver between two equal-length neighbours …" (one partition line goes; identical) | **K06** (`byPosition` → slot order): KILLED. **K08** (`merge.ts` `neighbours` tie by face slot): KILLED. **K10** (`roleKeys` left in collection order): KILLED. **K07** (`regionOf` pairs in slot order): SURVIVED `Tests 54 passed (54)` — **equivalent** (PLAUSIBLE by reading, CONFIRMED by the run): every reader of `Region.pairs` is order-free — `planCut`'s loops return one code (`E_NOT_TWO_CROSSINGS`) whichever pair fails first (only the detail's named point moves, and a detail is never compared, C-0199 (1)), `rayHit` takes the minimum, `ringBand`'s `coreClear` an any-of; no test needed |
| N-4 | **fixed** (`constructive.ts`: every later step the harness interprets runs, in order) and pinned | the reading: insertChain (an `arena: 'other'` insertion is the case's second arena's), removeEdges of a named chain, splitFace, setOwner of a ring's L1 face, corridorUnion (the ring's L1 faces in canonical key order, owned first; spines' half-width the case's `halfWidthCm`), and `rebuildPartitions` (all dirty, or one district's) run on the arena just before the next batch, after its renumbering; district rings (`district_bound` with an `owner`) owned `district:<owner>` in their insertion batch, the arena's index then partitioning L2 – L4 items by district (a geometric resolver over the scenario's rings, the owner moved by the scenario's setOwner); read-only steps skipped; any other writer ends the reading; the probe chain appended where no later writer ran or rebuilds are pending. `renumber.test.ts` "a case's later steps run whole under renumbering …": `index/slot-reuse-stage`, `index/slot-reuse-districts`, `index/regroup-block`, `index/l3-order-after-l4`, `remove/tjunction-profiled-spine`, `fix/tunnel-corridor`, `limit/data-stale-slot` at draws 1 and 2 — the later batches by name, every batch committing, partitions rebuilt (≥ 1, ≥ 3, ≥ 2), the L3 district keys present, `runTwiceCompare` seeds 3 and 17 identical; the bar's next kinds now `['next insertChain', 'next probe', 'next removeEdges', 'next splitFace']` | **M-N4a** (only the first later step read): KILLED (the bar's next-kinds assertion). **M-N4b** (the rebuilds dropped): KILLED (the later-steps test). Reading stated: `limit/data-stale-slot`'s second insertion is aimed at the case's other arena on draw 1 (`arena: 'other'`) and at its own on draw 2 — run on draw 2 only; the stretch form of removeEdges (`stretchOf`) and retypeEdges still end the reading (their cases need knots, anchors and parts the harness does not model) |
| N-5 | **fixed** (`constructive.ts`: the split's face found by a lattice point strictly inside the face's ring and off the cut) and pinned | `renumber.test.ts` "geom/cut-through-vertex reaches its own refusal …": draws 1 and 2 give `commit`, then `refused E_NOT_TWO_CROSSINGS` (the case's `expect.code`); no batch of any constructive sequence (draws 1 and 2) is `threw` | **M-N5** (the old cut-middle point): KILLED |
| N-6 | **fixed** (fixtures) and pinned | `support.ts` `claimSequence()` (M0-a-07's inline fixture of `kernel/test/faces/claim.test.ts`: the halves, way:2 with a junction knot, declared `opPinVertices` + `opSplitFace`), `holeSequence()` (`opConnectHole` + `opSplitFace`, hole.test's first arena), `sliverSequence()` (`opAbsorbSliver` + `opSplitFace`); `a07Sequences()` lists them after the partitioners. Separate sequences, not batches appended to `partitionerSequence()`, since their arenas differ (halves, holes, strip) — the inventory's "add them to partitionerSequence" read as "add them to the M0-a-07 declared set the bar runs". `permute.test.ts` "M0-a-07's inline declared fixture … connectHole, absorbSliver": every batch commits, 23 random orders + the reversal identical, one permutable batch each, and the declared op kinds over the set are exactly `absorbSliver, claimSubFace, connectHole, mergeFaces, pinVertices, radialSplit, ringBand, splitFace` | **M-N6** (`a07Sequences()` the partitioners alone): KILLED |
| N-7 | **fixed** (`constructive.ts`: `constructiveSequence(c, seed, { form: 'declared' })` issues each run of leading same-level insertions as one declared batch, one `opInsertChain` per chain, lineage `[step index + 1, 0]`; a run holding an owned district ring stays callback) and pinned | `permute.test.ts` "the constructive set in the declared form …": draws 1 and 2, 166 sequences, `permutationCompare` (reversal + 8 random) identical on each, ≥ 50 permutable batches (59 at the time of writing); each declared batch holds one insertChain op per chain of its run, at its level | **M-N7** (the form ignored): KILLED |
| N-8 | **fixed** (`print.ts`: a refusal prints `refused <code>` then the arena print) and pinned — a **declared shift** of the outcome print: a refusal's print gains the arena's lines (its first line unchanged); no outcome print or digest is persisted or golden anywhere (grep of `plat/` for the harness's consumers: M0-k-04's `primitives.ts` and five testkit tests read `identical` / `divergence` and first lines, never a stored digest), so nothing is re-recorded | `print.test.ts` "a refused batch: its code first, then the arena …": a planted refusal on the grid fixture prints `refused E_DEGENERATE\n<arenaPrint>`; a vertex-flag edit and a stage-rank edit each change the print and its digest | **V-N8** (the code alone): KILLED |
| N-10 | **pinned** (test only) | `permute-control.test.ts` "a fault in the reversal alone: the first diverging order is reported …": the `tx` wrapper applies issue order only to a batch issued in exactly the reverse of its lineage order; on the six crowded batches (`count: 3`) the fault met once each (`fault.declared` = 6), ≥ 3 reported, each `divergence.run` = `<name> (ops reversed)` | **V02** (the `break` removed): KILLED |
| N-11 | **pinned** (test only) | `permute-control.test.ts` "the random orders are pairwise distinct …": the wrapper records the op orders `tx` receives for `crowdedSequence(6, 16)` under `permutationCompare(count 8)`: 11 orders (issued, the count pass, the reversal, 8 random), the 8 random pairwise distinct and none the issued order or its reversal | **V04** (every random order from one seed): KILLED |
| N-13 | **pinned** (test only; the code already printed the arena) | `print.test.ts` "a batch that wrote nothing: `nothing`, then the arena …": a callback writing nothing prints `nothing\n<arenaPrint>`; both edits change the print and its digest | **V09** (`return 'nothing'`): KILLED |

**Mutants:** 17 runs, one at a time in the lane's one mirror (`waves/selfcheck-build-M0-d-08-fix-s1`, isolation proven:
no symlink into the tree, `@plat/kernel` resolving inside the mirror; each mutated file restored from the tree and
`cmp`-checked; the mirror removed after): C21, P-N2, M-N4a, M-N4b, M-N5, M-N6, M-N7, V-N8, V02, V04, V09, K06, K08, K10,
K11, K11 + P-N2 KILLED; K07 SURVIVED (equivalent, above); and K11 + P-N2 on renumber.test.ts alone passing (20/20), the
fix's own evidence. Without any mutant the folder passes 54/54 in the mirror and in the tree.

**Refusal census (J264, N-58)** of the item's registered families — the constructive sequences (M0 cases at draws 1
and 2) and M0-a-06's fixtures — measured by a probe over `runSequenceOutcomes`. Constructive, callback form: **before**
166 sequences, 480 batches: 455 commit, 23 refused (`E_NOT_TWO_CROSSINGS` 13, `E_DEGENERATE` 6, `E_BELOW_MIN_EDGE` 2,
`E_INVARIANT` 2), 2 `threw` (N-5's harness throw); **after** 166 sequences, 492 batches: 467 commit (the 12 new later
batches all commit), 25 refused (`E_NOT_TWO_CROSSINGS` 15, the rest as before), 0 `threw`. Non-commit outcomes 25 → 25:
the two new refusals are `geom/cut-through-vertex`'s own stated refusal, which the harness's throw used to hide (the
kernel's splitFace was never reached before); no refusal class is new and none is of a lawful input. Declared form
(new, N-7): 399 batches, 374 commit, the same 25 refusals. M0-a-06's fixtures: unchanged (their `expect`s asserted by
permute.test.ts). Every refusal classed (input kind / verdict): the grazing and through-vertex cuts, the pinched face and
the min-angle cuts (`E_NOT_TWO_CROSSINGS`; `every-rung` draw 2 a grazing cut) — UNLAWFUL / REFUSE, §3.6 (2)'s stated
outcome (C-0227 (10)); the one-item chains (`E_BELOW_MIN_EDGE`, `E_DEGENERATE`) — UNLAWFUL / REFUSE, the cases' stated
codes; the probe chain after a one-item chain (`E_DEGENERATE`, 2) — the harness's own input, a sub-minEdge probe across
a box that is a point: UNLAWFUL / REFUSE, unchanged; `limit/degen-self-touching-chain` (`E_INVARIANT`, 2) — UNLAWFUL for
a linear role / REFUSE, §3.11's degenerate row (C-0227 (11), the companion `field_bound` run the alternative). Census
not risen in any lawful class: lawful-input refusals 0 → 0.

**For the session (not this round's):** queue Q7 of the inventory (the "no open frame of this kernel" guard touching
`issue.ts runBatch`) is untouched here, awaiting its ruling. The constructive harness still ends its reading at the
stretch form of removeEdges and at retypeEdges / warp / pinVertices (their cases' knots, anchors, parts and drags are
M0-a-14's runner's to model; listed for the M4 hardening pass, not a fail-safety gap: the bar's sequences stop there).
Disclosure: this seat ran one read-only `git status` on the item's two folders before re-reading the working rules (it
printed nothing); no other git command.

## Closing check of hardening round S1 (lane `check/M0-d-08-close-s1`, 2026-10-19) — new notes N-14 – N-18

These come from the closing check of the round (verdict PASS, `checks/M0-d-08-s1.md`, whose mutant ids S-… they use).
None is a blocker under the closing check's rule: no gate fails, no listed interface or test id is missing, and no
honest input gives a wrong result. The mutants ran in the checker's own mirror at W=1.

| # | finding | evidence | handling |
|---|---|---|---|
| N-14 | C-0391 (3) says a district ring (`district_bound` with an `owner`) has its L1 face owned `district:<owner>` in its insertion batch. No test can fail when that ownership is dropped. The index's district partitions come from the geometric resolver over the scenario's rings, which is registered whatever the face's owner. So the later-steps test's district keys hold either way. | Mutant S-N4d (`insertCall`'s `owner` always null): `SURVIVED rc=0 Tests 20 passed (20)` (renumber.test.ts). | M4: in the later-steps test, assert after the leading insertions that each district ring's L1 face is owned by `district:<owner>` (`index/slot-reuse-districts`, `index/regroup-block`). |
| N-15 | C-0391 (3) also says the scenario's `setOwner` moves the district map, so its batch re-homes the face's items into the new district. No test can fail when the map is left as it was. `index/regroup-block`'s block then stays in district A's partition and its regroup is never run under renumbering, but both district keys still exist, which is all the test asserts. | Mutant S-N4f (the `setOwner` step does not move `r.districts`): `SURVIVED rc=0 Tests 20 passed (20)`. | M4: after `index/regroup-block`'s setOwner and rebuild, assert that the block's L3 items sit in `district:B`'s partition (`byKey[3]`), and that S-N4f turns that red. |
| N-16 | Three survivors are equivalent, so no test is needed. **S-K07** (the kernel's `regionOf` pairs in slot order, `faces/common.ts:117`): every reader of `Region.pairs` is order-free. `planCut`'s loops return the one code `E_NOT_TWO_CROSSINGS` whichever pair fails first, and only the detail moves, which is never compared (C-0199 (1)). `rayHit` keeps the minimum, and `coreClear` and `fan.ts:121` are any-of tests. **S-N4e** (the corridor's L1 faces not sorted by canonical key): `bandCore` sorts its faces itself (`arr/bandUnion.ts:527`), and `setOwner` owns a set. **S-N5b** (the interior point not kept off the cut): the face is located on the arena before the split, where the cut is not yet an element, so a point on the cut's line is still strictly inside the face. | S-K07 `SURVIVED rc=0 Tests 30 passed (30)`; S-N4e and S-N5b `SURVIVED rc=0 Tests 20 passed (20)`; the readers by line range. | None. Recorded so that a later seat does not re-find them. |
| N-17 | The census's nine refusals that differ from their case's own expectation are inherited, not new. The exact pre-round census (main's `constructive.ts`) has the same set. They are: `limit/degen-self-touching-chain` E_INVARIANT ×2, ruled by C-0227 (11); `expect/reject-min-angle`, `expect/repair-angle-rejected` (×2 each) and `limit/every-rung` #2, E_NOT_TWO_CROSSINGS, the grazing cut ruled by C-0227 (10); and `limit/one-item-chain-optional` E_DEGENERATE ×2. That last one is the harness's own probe chain across a box that is a single point (the case's one-item chain), so it is a zero-length input the harness itself issues. The kernel's refusal of it is correct (UNLAWFUL / REFUSE), but the batch says nothing about renumbering. | P1: `callback refusal-NOT-expected 9` before and after; the lines `limit/one-item-chain-optional #1 next probe chain L1 refused E_DEGENERATE`. | M4: skip the probe, or give it a minimum length, when the case's box has no extent. That lowers the non-commit census by two and touches no kernel class. |
| N-18 | For the session: the round's author disclosed in L-0589 one read-only `git status` on the item's two folders and one non-recursive `ls` of the project root. The `git status` printed nothing. The `ls` printed top-level names only, and nothing under them was opened. No forbidden content was read, so this is not a clean-room breach. Both are against the working rules and the firewall's letter. | L-0589's text. | The session notes it at the wave's close. Nothing is needed in the item. |

## Hardening round S2 (lane `build/M0-d-08-fix-s2`, 2026-11-13; J237 (2), J238, J263 Q1, J264, N-45, N-58; leg 1 of the merged round M0-d-08 S2 → M0-f-02a S4 → M0-a-11 S8, J443) — the builder's row-by-row outcome

One row: **Q153** (`docs/M0-FIX-QUEUE.md`, read whole by its own grep; J731, J736 read whole), the flake of
`dilation.test.ts` › 'restores every clock on return, on a throw and when a promise settles; nests'. **Tests only: the
shim is not at fault.** Edited: `packages/testkit/test/determinism/dilation.test.ts` alone. Every file of
`src/determinism/` has the sha256 the S1 record `landed/M0-d-08.json` gives it (so `determinism/index.ts`, the barrel,
the census and the bar's digests are unchanged by construction; J263 Q1 holds).

**The reading — CONFIRMED.** Nested shims compose by design: an inner `install` binds the `performance.now` it finds (the
outer's own property), so the inner clock is a + (outer(t) − a) × 10 = × 100 of true time, and the inner restore puts
the outer's descriptor back (undo in reverse order; every clock likewise). The old last assertion (`:111`,
`outer.inner / outer.outer > 5`) divides a × 100 reading of the 2 ms spin by a × 10 reading of the whole outer body:
the ratio is 10 × spin / (spin + everything outside it), so ≥ 2 ms of true time outside the spin (the inner install and
restore, or a preemption) takes it under 5. Shown by a CONSTRUCTED delay (a scratch copy in the lane mirror; a
busy wait on the true clock captured at module load, placed after the inner returns and before the outer's last read,
`PROBE_DELAY_MS`): 0 ms and 1 ms green; **3 ms red** (`expected 3.8995986660479405 to be greater than 5`, 20 ms); 5 ms
red (`2.842441169509161`). The queue row's failure took 32 ms, the same shape. No shim defect: a read answered by the
wrong factor or a clock restored late would make the exact base-clock assertion below red, and it is green 200 times
under load.

**Every other assertion of the folder that compares true-time durations or a duration with a bound** (a grep of the
folder for `performance`, `Date`, `hrtime`, `spin`, `setTimeout` and the comparison matchers: only `dilation.test.ts`
reads a clock; `issue`, `permute`, `permute-control`, `print`, `renumber` compare counts, never times):

| # | assertion (old) | race | shown | fix (same form as the row) |
|---|---|---|---|---|
| R1 | 'restores … nests', `outer.inner / outer.outer > 5` | true time outside the spin ≥ 2 ms | red at a constructed 3 ms (above) | the nest read on a **base clock the test controls** (`withBaseClock`: `performance.now` an own property answering a counter, installed before the shims capture it, removed in a `finally`): 2 ms of base time is exactly 200 to the inner clock and 20 to the outer; `toEqual({ inner: { elapsed: 200, again: 0 }, mid: 20, outer: 30 })` (the outer × 10 while the inner is installed and after it is restored; four 3 ms true-time busy waits inside the nest move nothing). Integers in doubles: exact, no tolerance. |
| R2 | '… run × factor', `v / factor > real × 0.5` and `< real × 1.5 + 5`, `real` the true time of the WHOLE call | the lower bound breaks when the time outside v's window (install, restore, a preemption) exceeds about half the call, ≈ 40 ms | red at a constructed 60 ms busy wait before the first dilated read (`expected 40.151964000000135 to be greater than 50.57363200000009`) | a **bracket**: the true clocks read just before and after the dilated start reads (a0, a1) and the dilated end reads (b0, b1); each clock's v lies in [factor × (b0 − a1) − ε, factor × (b1 − a0) + ε] in its own base clock. ε derived from the granularity: performance.now 2^-18 ms (doubles below 2^31 ms, ulp 2^-21; ≤ 8 ulp over the two reads' roundings, the difference and the product; the premise b1.p < 2^31 asserted); Date.now and new Date() 1 + 2^-7 ms (each dilated read floored to an integer ms, plus ≤ 8 ulp at < 2^42 ms; premise asserted); hrtime and hrtime.bigint 2e-6 ms (each read rounded to an integer ns, plus the ns → ms conversion). The spin's 40 true ms inside [a1, b0] asserted, so the lower bound bites. |
| R3 | 'a dated Date is untouched; the clocks start near the true time', `|Date.now() − new Date().getTime()| < 1000` at × 10 | ≥ 100 ms of true time between the two reads | red at a constructed 110 ms (`expected 1100 to be less than 1000`) | a bracket on the true wall clock: the shim's anchor A is a true read in [r0, r1], a dilated read at true R ∈ [A, r1] is ⌊A + (R − A) × 10⌋ ∈ [r0, r1 + 9 (r1 − r0)] — exact (integers below 2^53), no tolerance; and `new Date()` read after `Date.now()` is not earlier. Stronger than the old form: it reads the start against the TRUE time (mutant MANCHOR below survives the old file). |
| R4 | the negative control (both tests): the planted rung's chain end follows the spins done in a 3 ms TRUE budget | the catch needs ⌊150 log2(n + 1)⌋ to differ between the undilated and the dilated run; a preemption inside the reference's budget can bring n to the dilated count — a coincidence window of about 0.5 % of n, not reachable by a constructed delay with any certainty, so shown by analysis only (PLAUSIBLE) | — | the rung reads a **base clock that steps 1 ms per read** (`stepping`): its spin counts are exact — 2 undilated, 0 at × 10, 29 at × 0.1 — pinned by a new test 'the planted rung reads the clock: its spin count follows the factor exactly'; the control's own assertions unchanged (divergence at each factor, the batch named, reads > 0). |

The test's other claims are unchanged (identity of every clock after return / throw / settle, `Object.hasOwn(performance,
'now')` false, the read count 6, the refused factors). **The bar's test is not touched:** the block from `/** The bar's
fixtures` to the negative control's `describe` is byte-identical to the round's base (sha256 prefix eb24a9f26186097c,
1152 chars), and with `src/determinism/` unchanged its digests do not move; green in NEAR.

**Constructed delays on the new file** (the same positions, the lane mirror, `PROBE1_MS=50 PROBE2_MS=60 PROBE3_MS=110`:
R1 +50 ms before and after the inner nest, R2 60 ms before a0, between the start reads and before the last end read, R3
110 ms between the two reads): `Tests 9 passed (9)` — none turns it red.

**Pinned under load:** the five tests of 'withDilation: every clock …' and the three of the negative control repeated
200 times each in one file (a mirror copy wrapping the two `describe`s in `for (let rep = 1; rep <= 200; rep++)`, the
bar's `describe` skipped) beside four `while :; do :; done` busy loops on the 4-cpu machine: `corepack pnpm exec vitest
run --maxWorkers=1 packages/testkit/test/determinism/dilation-rep.test.ts` → `Tests 1600 passed | 1 skipped (1601)`,
rc 0 — the nest test green 200 times in a row.

**Mutants** (lane mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-d-08-fix-s2/plat`, isolation proved — no
symlink into the tree, `@plat/kernel` resolving inside the mirror; each `corepack pnpm exec vitest run --maxWorkers=1
--bail=1 packages/testkit/test/determinism`, its own exit-code file; `dilation.ts` restored from the tree and `cmp -s`
checked after each; the base run 6 files 55/55 rc 0):

| id | fault in `src/determinism/dilation.ts` | new folder | old test file |
|---|---|---|---|
| MD1 | **the nesting broken** (the brief's (d)): an inner shim scales the OUTERMOST shim's base clock, its factor replacing the outer instead of multiplying it | KILLED rc 1, 'restores … nests' `expected { …(3) } to deeply equal { …(3) }` | killed (`expected 0.995… to be greater than 5`) |
| MDATE | `Date.now` / `new Date()` not dilated | KILLED rc 1, `Date.now × 10: expected 40 to be greater than or equal to 398.9921875` | — |
| MHR | `hrtime` not dilated | KILLED rc 1, `hrtime.bigint × 10: expected 40.111296 to be greater than or equal to 400.448448…` | — |
| MANCHOR | the wall clock not anchored at the install (t ↦ t × factor) | KILLED rc 1, 'the clocks start near the true time' `expected 17945335070710 to be less than or equal to 1794533507071` | **survives** (8/8): the old form compared two dilated reads with each other |
| MPERF | `performance.now` not dilated | KILLED rc 1, `performance.now × 10: expected 400.128… to be greater than or equal to 4000.451…` | — |

**Refusal census (J264, N-58):** unchanged by construction — the round touched no file the census reads
(`src/determinism/*` and `support.ts` have the S1 record's sha256): constructive callback form 166 sequences, 492
batches, 467 commit, 25 refused, 0 threw; declared 399 / 374 / 25; lawful-input refusals 0 → 0; every class as S1
classed it (N-17). The dilation tests register no refusal family.

**Gates** (the tree, W from `tools/test_budget.py` = 1): install --frozen-lockfile 0; lint 0 (`eslint 1316 files, 0
errors`, `lint: probe-red ok`); build 0; NEAR `vitest run packages/testkit/test/determinism` 6 files 55/55 (seed
441049104); RELATED@1000: the round changed no file under `packages/*/src/`, so J193 (3)'s source set is empty; `vitest
related --run` over the round's one changed file at PLAT_FUZZ_RUNS=1000, PLAT_FUZZ_SEED=1753208017 selects that file
alone, 9/9.

**For the hardening pass (KI, not a fail):** R2's and R3's Date brackets assume the wall clock does not step backwards
within the test's 40 ms (an NTP step, not a load race; performance.now and hrtime are monotonic and carry the same
claims). R1's nest is read on `performance.now` alone; Date and hrtime nest by the same capture-what-you-find code and
are not separately pinned.

## Closing check of hardening round S2 (lane `check/M0-d-08-close-s2`, 2026-11-13) — new notes N-19 – N-22

These come from the closing check of the round (verdict PASS, `checks/M0-d-08-s2.md`, whose mutant ids they use). The
mutants ran in the checker's own mirror at W=1, over the folder's six test files and over main b3ed9b2e's old clock
tests. None is a blocker under the closing check's rule: every gate exits 0, no listed interface or test id is missing,
and no honest input gives a wrong result. Every survivor also survives the pre-round test, so none is a regression of
the round.

| # | finding | evidence | handling |
|---|---|---|---|
| N-19 | `dilation.ts`'s header promises that every clock is anchored at the install and "starts near the true time". Only the wall clock's anchor is pinned (by the round's exact bracket). If `performance.now` or hrtime were anchored at 0 (t ↦ t × factor), every elapsed-time claim would still hold, but the first read would sit at 10 × or 0.1 × the true clock. | A-PERF (`scale(0)` for performance.now) and A-HR (`b0 = 0n`): `SURVIVED rc 0`, folder 55 / 55, and both survive main's old test too. | M4: in 'the clocks start near the true time', bracket the first dilated `performance.now()` and `process.hrtime.bigint()` with the true clocks, as the round does for `Date.now`: [p0, p1 + 9 (p1 − p0)] plus the ε of the × factor test. |
| N-20 | Nesting is pinned on `performance.now` alone. `Date` and hrtime nest by the same capture-what-you-find code, but if either nested shim scaled the outermost base clock (its factor replacing the outer's), nothing would fail. The builder declared this in its S2 section; this row records the mutants. | N-NEST-DATE and N-NEST-HR: `SURVIVED rc 0` (folder 55 / 55, main's old test 5 / 5). N-NEST (performance.now) is KILLED by the round's nest assertion. | M4: give `withBaseClock` a `Date.now` and an `hrtime.bigint` stub too (both are writable statics the shim captures), and assert the 200 / 20 / 30 nest on each clock. |
| N-21 | `process.hrtime(prev)`'s nanosecond borrow is pinned only by chance. The × factor test's `hrtime` reading borrows only when the end read's nanosecond field is below the start's: about 40 % of runs at × 10 (400 dilated ms), about 0.4 % at × 0.1. Dropping the borrow is caught only in those runs. | HRPREV (the `ns += 1_000_000_000` dropped): KILLED in this checker's run (`hrtime × 10: expected -599.27961 to be greater than or equal to 400.312398`). The kill depends on where the run's nanosecond fields fall (PLAUSIBLE by the arithmetic). | M4: one deterministic test on a stubbed `hrtime.bigint` base, with a `prev` whose ns field exceeds the current one's, asserting `[s, ns]` exactly. |
| N-22 | The dilated `Date.now` is floored to an integer ms, as the host's own is, but no test asserts that it is an integer. If the floor were dropped, a fractional `Date.now()` would pass every bracket. | FLOOR: `SURVIVED rc 0` (also on main's old test). | M4: `expect(Number.isInteger(Date.now()))` under both factors, in the × factor test. |

## Hardening round S3 (lane `build/M0-d-08-fix-s3`, 2026-12-22; J237 (2), J238, J567, J263 Q1, J264, N-45, N-58; leg 2 of the merged round M0-a-04 S8 → M0-d-08 S3 → M0-f-02a S5, J443) — the builder's row-by-row outcome

Four rows, **N-19 – N-22** (queue row Q214 (a)). **Tests only, no shift:** the one file edited is
`packages/testkit/test/determinism/dilation.test.ts`. No file of `src/determinism/` was written, so no export, output or
digest moves. From the comment `/** The bar's fixtures` to its end (the bar and the negative control) the test file is
byte-identical to the round's base.

| row | outcome | the pin (in `dilation.test.ts`) | mutants, each red on it |
|---|---|---|---|
| N-19 | PINNED | 'a dated Date is untouched; the clocks start near the true time': the first dilated `performance.now()` and `process.hrtime.bigint()` under × 10 lie in [r0, r1 + 9 (r1 − r0)], r0 and r1 the true clocks read before the install and after the dilated reads. performance.now carries the × factor test's 2^-18 ms (its premise, below 2^31 ms, asserted on the bracket's upper end); hrtime is compared in bigint with no tolerance. | A-PERF, A-HR |
| N-20 | PINNED | 'restores every clock …; nests': `withBaseClock` now answers `performance.now`, `Date.now` (ms) and `process.hrtime.bigint` (ns) from one base clock and puts all three back in its `finally`; the nest reads 200 / 0 / 20 / 30 on each clock. `step` advances on `performance.now` reads alone, so the negative control's clock is the one it had. | N-NEST-DATE, N-NEST-HR, N-NEST |
| N-21 | PINNED | new test 'process.hrtime(prev) borrows a second exactly when …': base 2 500 ms, + 10 ms under × 10, reading [2, 600 000 000]; the differences from [1, 900 000 000], [1, 600 000 000] and [1, 100 000 000] are [0, 700 000 000], [1, 0] and [1, 500 000 000]. | HRPREV, HRNS, HRSEC, HRLE |
| N-22 | PINNED, not in the note's form | new test 'the dilated Date.now is floored to a whole millisecond …': base 1 000 ms; + 7 ms × 10, + 7 ms × 0.1, + 13 ms × 0.1 read 1 070, 1 000, 1 001. The note's `Number.isInteger(Date.now())` in the × factor test would pin by chance: that test reads the true clock, whose whole readings stay whole × 10 without the floor, and × 0.1 whenever the elapsed time is a multiple of 10 ms. | FLOOR, ROUND |

**Mutants** (lane mirror, isolation proved: no symlink into the tree, `@plat/*` resolving inside the mirror; W=1). Each
ran three ways: the folder with `--bail=1`; the pinning test alone (`-t`); and the pre-round test file, rebuilt from this
round's edits and equal in sha256 (1cef636d…) to S2's landed record. `dilation.ts` was copied back and `cmp`-checked
after each. Unmutated, the folder is 57 / 57 and the pre-round file green.

| id | fault in `src/determinism/dilation.ts` | folder | pinning test alone | pre-round file |
|---|---|---|---|---|
| A-PERF | `scale(0)` for performance.now | red | red, `performance.now: expected 51755.12087 to be less than or equal to 5188.155821814702` | green |
| A-HR | `b0 = 0n` | red | red, `hrtime.bigint: expected 22573057286170 to be less than or equal to 2257314396662` | green |
| N-NEST | a nested shim scales the outermost base `performance.now` | red | red, `p` 20 for 200, the other two clocks right | red |
| N-NEST-DATE | the same for `Date` | red | red, `d` 20 for 200, the other two right | green |
| N-NEST-HR | the same for hrtime | red | red, `h` 20000000n for 200000000n, the other two right | green |
| HRPREV | the whole borrow dropped | red | red, `[ 1, -300000000 ]` for `[ +0, 700000000 ]` | green in this run (by chance, N-21) |
| HRNS | `ns += 1_000_000_000` dropped | red | red, `[ +0, -300000000 ]` for `[ +0, 700000000 ]` | red in this run (by chance) |
| HRSEC | `s -= 1` dropped | red (first at the × factor test, by chance) | red, `[ 1, 700000000 ]` for `[ +0, 700000000 ]` | red in this run (by chance) |
| HRLE | `ns <= 0` for `ns < 0` | red | red, `[ +0, 1000000000 ]` for `[ 1, +0 ]` | green |
| FLOOR | no floor | red | red, `[ 1070, 1000.7, 1001.3 ]` for `[ 1070, 1000, 1001 ]` | green |
| ROUND | `Math.round` for `Math.floor` | red | red, `[ 1070, 1001, 1001 ]` for `[ 1070, 1000, 1001 ]` | green |

**No race (Q153's rule).** A mirror copy with a true-time busy wait before and after the reads this round added or changed
(the start test, the nest, the borrow, the floor) is green at 0, 60 and 150 ms, 11 / 11 each. The two clock `describe`s
repeated 200 times beside four busy loops on the 4-cpu machine: `Tests 2000 passed | 1 skipped (2001)`.

**Refusals (J264, N-58).** The item registers no refusal census for the shim; `withDilation`'s one refusal (a factor not
finite and > 0: UNLAWFUL input, REFUSE, typed; a test harness no user reaches) is unchanged. The constructive census was not
re-run: no file it reads changed.

**Gates** (the tree): install --frozen-lockfile 0; lint 0 (`eslint 1324 files, 0 errors, 0 warnings`, `lint: probe-red
ok`); build 0; NEAR `packages/testkit/test/determinism` at W=3: 6 files, 57 / 57 (seed -200769905). RELATED@1000: no
source file changed, so the set is the changed test file, which selects itself alone: 11 / 11 (seed 1214090822, W=3).
SCAN: the grep for tests of the folder that read sources from disk is empty, so nothing was run under that name.

**For the closing checker.** The brief names the session's trial of these pins under `docs/validation/`. The same brief's
clean-room rule bars an implementer seat from that folder, so this seat did not open it; the pins and mutants above are
its own, from the notes, the shim and the brief's text. S2's KI on the wall clock stepping backwards (NTP) stands for the
`Date` bracket.
