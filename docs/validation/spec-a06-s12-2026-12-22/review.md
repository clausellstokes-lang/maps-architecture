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

# Second pass: the added lines

Runs against `spec-wt` are on the unmodified source, read only; "with the changes" means mut3 carrying a06-s12-source.diff, the arena/debug.ts line and facade-stubs.diff. The scripts named stand in /home/user/maps-scratch/mut3/plat/fz/ (run from mut3/plat: `node_modules/.bin/tsx --conditions=plat-source fz/<script> spec-wt …`).

**Verdicts.** M0-a-16 S5 LINE 2 and M0-a-06 S12 LINE 4 survive. M0-a-02 S5 LINE 4 survives but for one cite. M0-a-15 S3 LINE 2's argument is false (change 7). M0-a-06 S12 LINE 3 claims more than it does (change 10); LINE 5 leaves out a rekey case (change 11).

**7. M0-a-15 S3, LINE 2: "no dissolution can take" a ring's corners is false. A lawful removal makes the ring. CONFIRMED.**
- The on-run test is not collinearity. It has a 0.71 cm tolerance, so on a finely drawn curve every corner passes. Own points that landed on crossing chains carry the split flag. When the crossing chains leave, the ring's own points dissolve.
- Run: `SMIN=30 TOL=0.2 … fz/ring.mts spec-wt 0 1800 one 3`. Steps, all L1 but the riders: 351 short radial lines, all `invisible` of one entity; a closed `way` through a point on each (radius 18 m, points 30 to 66 cm apart); three L2 kerbs ending on the ring between its points; then `removeEdges` of the radial entity. The removal THROWS: `tx 8/L1/callback/removeEdges: index: the L1 run through half-edge 1782 has no endpoint of its level`. Every L1 vertex of the ring had dissolved.
- What stays true: I found no COMMITTED arena of this class. The index refuses it inside the batch and the batch is rolled back. checkCI and allProblems were clean before the removal.
- A neighbouring state does commit. With `WIN=0.7072 TOL=0.12 SMIN=30 … fz/ring.mts spec-wt 0 1500 one 3` (287 points, radius 15 m) the ring kept 2 L1 vertices. checkCI and allProblems report nothing, and encodeArena throws `two level-1 route edges join vertices 864 and 578`. That is the LENS of roundtrip.test.ts, made by lawful operations.
- The cause is a defect of M0-a-06's dissolution, not of the encoder: a chain loses its own shape. An open curved way crossed by 29 lines of one entity (`fz/arc.mts`) goes from 31 route vertices to 16 when the lines leave. The `shape` row does not guard it: its write asks for another chain on BOTH edges. With leg3-emulation.diff applied the 351-point ring throws the same way.
- Change asked:
  (a) strike "a ring has at least three corners that no dissolution can take, because none lies on the line of its neighbours" from the evidence and from the choices row the line dictates;
  (b) say instead: "an invalid arena: no committed arena is known to hold one, because the index refuses the ring inside the batch that would make it (`has no endpoint of its level`)";
  (c) the pin and mutant A8 stay as they are, both sound;
  (d) say that census-ring.mts does not draw this class (short edges on a curve, crossed at each point by one entity);
  (e) a queue row for M0-a-06: own points at crossings dissolve inside the tolerance and the error adds up over a chain; it causes a throw on lawful input, and an arena that cannot be saved. It belongs beside Q181.

**8. M0-a-02 S5, LINE 4: one cite. CONFIRMED by reading.**
- The evidence names `probe/arena-flag.test.ts`; the file is `probe/arena-flag.test.ts.txt`.
- The bundle-hash claim holds as far as I searched: no 64-digit hash of a bundle in a test, in bench, packages or tools, or in a registered JSON file; the bundle names that carry one are source files in the landed records and the vendored d3 fixtures. production.test.ts builds its before image from the same tree.

**9. M0-a-02 S5, LINE 4: a consequence to state. REASONED.**
- After it, `if (!DEBUG_BUILD) setDebugAssertions(false)` in invariants/debug.ts does nothing, so a mutant that drops it becomes equivalent. debug.test.ts's "turns the arena's switch off" then passes through the arena's own line. The comment above that line goes stale.
- Change asked: one sentence saying so, and a note to M0-a-14 (not a row).

**10. M0-a-06 S12, LINE 3: the sweep is free of slots, but refusals are not. CONFIRMED.**
- For the sweep's rows the claim holds: position, rank, entity, ordinal is total on live vertex rows, and the index query it feeds sorts by position.
- Twin test (`fz/slot.mts`: each operation on the arena and on its compactSlots copy, details compared). Among E_INVARIANT refusals other than the index-freshness one: 8 seen, 0 differ. That is a thin sample.
- The index-freshness refusal prints slot numbers, and which write it names first differs too: `an L4 batch wrote the L1 index (delete of vertex 7 (L1)) …` against `… (tombstone of vertex 5 (L1)) …` on the copy. In the seed-5 run 271 of 291 E_INVARIANT refusals differed with LINE 3 applied, 270 of 290 without. Those I read are of this kind, a finer batch asked to rewrite a coarser chain. The text comes from `checkIndexBatch` in src/index/, not this item's file.
- Change asked: title and evidence say "the problem the SWEEP's rows make a refusal name"; add "the index-freshness detail names slots and is M0-a-03's: a note". Do not let the choices row say that a refusal's detail no longer depends on slots.
- No test I ran pins a detail that moves. The recorded `r2` text names (500, 500) and stays.

**11. M0-a-06 S12, LINE 5: the rekey side loses a constant in a second way. CONFIRMED.**
- `retypeEdges` reads `moved.at` and uses `moved.scalar` only when the `to` chain ends with no knot at all. When `to` has knots, a moved part that lies before the first or after the last knot loses its constant.
- Run (`fz/rekey.mts`): `a` through x = 500 … 3700, knots 400 at 2600 and 800 at 3000; `b` through 100, 300, 500, knots 600 at 100 and 700 at 500. Rekey a's 500 – 1600 to b. The result for b is [600, 700]: the moved part read 400 and now reads 700. §3.4 says every remaining sample is unchanged. The same with `step`. The LINE 5 change does not touch it: identical before and after.
- Change asked: either LINE 5 takes it (where `to` keeps knots, the moved part places its constant as cut knots at its ends; pin the case above, sampled on both sides of x = 500), or the session names it as a fourth neighbouring defect with its own queue row. It must not go unnamed.
- The rest of LINE 5 holds. The rekey whose middle holds every knot gives the remaining parts [400, 800] with the change, where it gave the scalar 400. I found no lawful cut whose result gets worse: a part that has a constant and no knot was cut, so it has a cut vertex to take a knot (REASONED).

## The decode refusals: a defect of the removal, not of the decoder. CONFIRMED on the unmodified source.

- Reproduce: `fz/dec.mts spec-wt 1 0 100000` finds three in 9 026 sequences of seed 1 (sequences 3375, 8213, 9025), each cut to FOUR operations. `fz/dec.mts spec-wt replay fz/dec-1-8213.json f` prints every step. The generator is a rewritten one, so its sequence numbers are not those of the first pass.
- The smallest, on `framed()`, rederivesFrom 0:
  1. L1 `district_bound` c:0 (1900,400) – (3200,500);
  2. L2 `district_bound` c:1 (1100,1000) – (903,1223);
  3. L3 `kerb` c:3 (1900,400) – (3200,500), along c:0;
  4. L1 `removeEdges` of c:0.
- After steps 1 – 3: round trip ok, checkCI none, allProblems []. After step 4, which COMMITS: decodeArena(encodeArena(p)) refuses with `corrupt-cache: two L2 face rows claim one ring`.
- Is the arena valid? NO. checkCI reports nothing, but allProblems says: `two L2 records share one view face`; `L2 face 1's holes are not its view face's (0 recorded, 1 in the view)`; `L3 face 0's holes are not its view face's (1 recorded, 2 in the view)`.
- What happens: L2 already has its own record of the outer face. The removal demotes c:0's edge to L3, and a second L2 record of the same face appears; the L3 record becomes a child of the L1 one. That points at the materialisation in tx/relevel.ts (`materialise` with the face pass) (REASONED; not traced). It also happens with a06-s12-source.diff applied, so the new round does not mend it.
- Two consequences: a town saved in this state cannot be loaded, and §3.10's suite is silent on it. Asked: a queue row for M0-a-06 with the four steps as its pin, and one for M0-a-14 (checkCI does not see two records on one view face). I did not look at whether a CITY derivation reaches it.

## Tried and not broken (second pass)

- With the changes: tx source, savepoint, clauses, expect, record, records, removals, hardening, profiles, write-door, the LINE 3 and LINE 4 pins, the arena flag pin and invariants/debug, 263 of 263; tx forms, order, chains and shape, 80 of 80. crosshost/production, timing-phase bundle and groups, tools/lint/rules, 78 of 78. eslint on arena/debug.ts, tx/tx.ts and tx/writers.ts: clean.
- M0-a-16 LINE 2: the list equals the table as it stands; every cited id exists in choices.md; facade/stubs.test.ts green, 12 of 12, the late alias included.
- M0-a-15 LINE 2's pin: green, 2 of 2, with the text as given.
- Not finished: tx fixtures, oracle, readable, restore, door and io/roundtrip (killed at my time limit, no result). The added mutants were not re-run; evidence/mutants-additions.txt is the authors'.
