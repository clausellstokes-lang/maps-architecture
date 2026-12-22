# Part 1

Refuter's review of the five drafts, on mut3 (prototype source and the current probe pins; the later round emulated with the insertChain part of leg3-emulation.diff). CONFIRMED = run; REASONED = read only.

**Verdicts.** M0-a-04 S9 and M0-a-15 S3 survive unchanged. M0-a-14 S5 needs change 1 before it binds, and changes 2, 3. M0-a-02 S5 and M0-a-16 S5 need changes 4 and 5; M0-a-02 S5 also needs change 6.

## Numbered changes

**1. M0-a-14 S5, LINE 1: the clause reports a lawful arena once insertChain writes the row as ruled. CONFIRMED.**
- What is wrong: the clause reads "another chain" and "its chain's edges" in the row's level view. The write W (J776 R2; amendment ab item 997; rq2-spec-2026-11-11/spec-a05-s15.json) names no level, and the emulation reads every level. They disagree when ONE ENTITY is inserted a second time at a point while a finer chain, or that entity's own finer rows, run there. J777 (R3, M1) treats a later chain of the same entity as lawful.
- Smallest case, framed arena, each step a committed batch with rederivesFrom 0: `shore` e:R L1 (3142,2862)–(499,2966); `kerb` x:F L2 on the same two points; `bank` e:R L1 (3142,2862) (1800,2915) (499,2966). The arena then holds (shape, e:R) L1 and checkStageEnd says: `references-resolve: the shape row of e:R at (1800, 2915) (L1) guards nothing: no other chain is at the vertex`. It says the same after compactSlots. The same shape at L2 with an L3 rider is reported too. Without the finer rider: no row, no report.
- Second text, same cause: `its chain is on 0 (or 1) of the vertex's edges`, e.g. e at L3 along A, then e again at L1 with an own point.
- Fuzz (my own generator, 2D: insert, remove, stretch, rekey, retype, setOwner, clearFiner, mergeFaces, splitThrough, warp, compact, decode; several roles, two entities on a chain, re-used entities; L1–L4):

| W reads | entities re-used | sequences | commits on an arena with rows | problems |
|---|---|---|---|---|
| all levels (as ruled) | yes, seed 3 | 7 058 | 20 183 | 119 (first per sequence) |
| all levels (as ruled) | no, seed 2 | 8 931 | 27 205 | 0 |
| all levels, mixed stage and rederivesFrom | no, seed 11 | 6 234 | 19 445 | 0 |
| edges and rows of level n or coarser | yes, seed 3 | 6 621 | 18 974 | 0 |
| same, mixed stage and rederivesFrom | yes, seed 12 | 7 560 | 22 005 | 0 |

- Why the count missed it: census.mts gives every inserted chain a new entity (`c:${next++}`), so "0 problems" does not cover this class.
- Which side is wrong: W, not the clause. `settleShapeRows` M3 would strip such a row and clear the flag at the next batch that touches the vertex, so W writes a row the maintenance rule calls idle.
- Change asked:
  (a) keep the clause;
  (b) add to the session text: "It holds on the later round's arenas only if that round's write reads e's edges, their rows and the other entity's rows in the level view of the batch (level n or coarser). As ruled at R2 it does not, and the clause then reports a lawful arena." ;
  (c) outside this entry, the session amends R2 / item 997 and M0-a-05 S15's BUILD sentence to that level view, with the case above as a pin;
  (d) state in the evidence that the 3 500-sequence count never inserts one entity twice.
- Reach: on today's head no writer exists, so this round alone breaks nothing. I did not find a stage that makes the class (S1's `bank` is a retype of its `shore`, not a second insertion).

**2. M0-a-14 S5, LINE 1, pins: the edge-level mutant survives one natural reading of the listed fixture. CONFIRMED.**
- "An L1 row where the only other chain is an L2 rider" does not say where the rider goes. With the L2 rider along C on both sides (no edge of its own), dropping the edges' level filter stays GREEN (1 of 1 passed). It dies in the prototype only because that rider leaves v on a third edge.
- Change asked: "an L1 row where the only other chain is an L2 rider that LEAVES at the point on an edge of its own (degree 3; this is what kills the edges' level view)". A rider on both sides may be a second case.

**3. M0-a-14 S5, LINE 1: wrong stage. CONFIRMED by reading.**
- "packages/site/src/water/stage.ts refuses S3 when it fails": the file is S1's stage (`REFERENCES_ROW`, "S1's declared stage-end hard row"; layout/test/pipeline/core/rows-base.test.ts lists it under S1). `S3` does not occur in it.
- Change asked: S3 → S1.

**4. M0-a-02 S5 LINE 1 and M0-a-16 S5 LINE 1: the new sentence is false in reachable cases. CONFIRMED on the façade.**
- (a) A refused batch on a copy: facade/kernel.ts `runTx` stamps its values `{ key, version: -1 }` with no generation. k.assertCurrent(value) on a compacted arena says `stamped at version -1 in restore generation 0, arena ground/0 is at version 0 in restore generation -1 (a negative restore generation is a copy's, … the slot was read on another arena than this one, or before a savepoint was put back … on this copy)`. Neither happened. On an arena never copied the same value gets the version message.
- (b) A bare index `query` result read on the copy itself, with nothing since: index/query.ts `stamp` writes no generation, so it reads 0 and the same sentence is given. A `Location` and `FaceNeighbours` have the same inline form (REASONED). The arena's `assertStamp`, reached through `debugAssertSlot`, does the same when handed such a stamp (REASONED).
- Change asked, both entries, the same words: `(a negative restore generation is a copy's, compacted or loaded: the slot was read on another arena than this one, or before a savepoint was put back across committed batches on this copy, or its stamp names no generation)`. Update WHY THIS WORDING to match. Add to M0-a-16's pins: a refused batch's value on a copy, whole text. Add to M0-a-02's: a `{ key, version }` stamp on a copy, whole text.

**5. M0-a-02 S5 LINE 1 and M0-a-16 S5 LINE 1: the mutant "`<= 0` for `< 0`" is ambiguous, and one side survives. CONFIRMED.**
- With `g <= 0` on the ARENA's side, the arena pins stay green (4 of 4) and the façade pins too (2 of 2). mutants.py changes the stamp's side only. The arena-side mutant is not equivalent: a generation-1 stamp passed to an arena at generation 0 (two arenas of one key) tells them apart.
- Change asked: name both sides, and add the pin: a stamp taken on p after its restore (generation 1), passed to a fresh arena of the same key at generation 0, keeps the old text whole.
- That old text is itself loose there (the fresh arena had no restore). This predates the round; a note, not a line.

**6. M0-a-02 S5 LINE 3: the header sentence it dictates is false for one folder. CONFIRMED by reading.**
- "whose own comments call them u32 generators": medial/support.ts says "a seeded generator for the sweeps". Only geom, num and skeleton say u32.
- Change asked: "three of whose own comments (geom, num, skeleton) call them u32 generators".

## Tried and not broken

- The prototype pins: 18 of 18 green with the fix. Without it 13 red, 5 green. The 5 are LINE 2 and LINE 3 of M0-a-02 (tests only, no fix) and the three HOLDS cases of M0-a-14.
- Under the emulated write: all current probe pins with test/invariants, 145 of 145; test/io, registry-version, resolve, savepoint and stamps, 139 of 139; testkit/test/kernel/io, 96 of 96; warp and faces, 218 of 218; insert's lifecycle and register, 36 of 36 (at 100 runs). tx/shape.test.ts fails 24, as the drafts say, with 'the element already carries (shape, …)'.
- M0-a-14, lawful arenas with DISTINCT entities per insertion: several roles, two entities on one chain, warp, compaction, decode, clearFiner, mergeFaces, setOwner, stretch, rekey onto a live entity, promotions and demotions, L1–L4: 0 problems (table above). mergeFaces is thinly covered (162 commits in the seed-11 run). L0 was not reached: the generator writes L1–L4 only. No row's settlement was found missing: every writer that clears the split flag at commit logs it (`unflagged` or `moved`); the one that does not (stretch.ts `ownShapeVertex`) acts on a vertex just made (REASONED).
- M0-a-14, a corrupt rotation: `outgoing` throws, but `references` catches it and reports 'the row's walk failed' (REASONED).
- M0-a-15: with the fix and the emulated write together, registry-version.test.ts stays green. No lawful chunk was refused in the io suites or in the fuzz's own copies. The fuzz saw 3 decode refusals of another kind ('two L# face rows claim one ring'), not this check; not examined further.
- M0-a-02 LINE 2: the lifecycle arena builds as stated, also under the emulated write: 4 chunks (routes, L2, L3, L4), 4 vertex rows, generation 1 then negative, every role `since` 1.
- M0-a-02 LINE 3: the four `generator` bodies equal `rng`'s, compared as function text.
- M0-a-04: the only vertex-role doors in src are `planRow`, insertChain's knots and the emulated write. planSplitThrough calls planRow before it writes. Layout's callers name junction or portal. Green in kernel and kernel-tiny.
- No test outside the owned folders pins the changed texts. No test pins `references-resolve`'s clause text.
- The prototype source without the emulation: ten source-scan and register files, tx/shape.test.ts and test/invariants, 232 of 232.
- Owns: every file named by the five lines lies inside its item's owns in M0-work.json.

Not run: tsc and lint, the CITY derivations, insert/step3-5 whole (it passed my time limit), the arr suites, RELATED@1000. I did not re-run the listed mutants beyond those above; evidence/mutants.txt and mutants-rerun.txt show them red.
