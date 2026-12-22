# Part 2 (M0-a-06 S12)

Verdict: LINE 1's fix holds (0 throws over about 8 000 fuzzed cuts), but its text has four statements or pins that are wrong or cannot be met, and the fuzz found two wrong-profile defects in the same planner that exist today. LINE 2's move holds; as drafted it turns `kernel/test/tx/oracle.test.ts` RED.

The probes were run in q194b (prototype), spec-wt (base) and s22; the scripts were scratch files and are not kept, so each case is written out whole below. q194b and s22 are restored.

## Numbered changes

**1. LINE 2 — the new frame kind breaks the oracle fuzz. CONFIRMED. Blocks the line as drafted.**
`test/tx/support.ts` exports `FRAME_KINDS`, and the prototype adds `'lay'` to it. `test/tx/oracle.test.ts:402` runs `for (const k of FRAME_KINDS) expect(st.compared[k]).toBeGreaterThan(0)`, and the oracle opens no lay.
Run on s22 with the prototype, `PLAT_FUZZ_RUNS=1000 … vitest run --project kernel … test/tx/oracle.test.ts`: `AssertionError: marks compared for lay frames: expected 0 to be greater than 0` (compared: batch 1453, op 2978, dry-run 328, lay 0).
Ask: add to THE FRAME CLASSIFIER: "`FRAME_KINDS` gains `lay`, and test/tx/oracle.test.ts (whose header says it opens every frame the kernel opens) opens one: `layView(t, 'lay')`, `opSave` on the view, an `insertChain` on it, `rollback`, the view closed. Its loop over `FRAME_KINDS` stays." Name oracle.test.ts in the evidence. I tried exactly this at the start of `runAll`: green at 1000. The file is inside the owns.

**2. LINE 1 — "every refusal is still decided before the first write" is false. CONFIRMED.**
`removeEdgesIn` and `retypeEdgesIn` call `promoteEnds` and then `if (!rewriteRows(…)) return overLimit(t)`; `rewriteRows` charges work as it writes. Way (0, 2000) – (4000, 2000) at L1, L2 kerb at (1000, 2000), far part removed, work limits 2 to 32: each returns E_WORK_LIMIT with the end already at level 1 and `log.promoted` of length 1. `tx` then undoes the batch (bits equal).
Ask: "The order of the writes does not change: every refusal but the work limit's own inside `rewriteRows` is decided before the first write, as today; that one dooms the batch, which `tx` undoes." Give the reason against promoting first as "it would write before E_LEVEL, E_KEPT and the entry work check".

**3. LINE 1 — a stretch that holds ALL the knots gives both remaining parts one scalar. A wrong profile, silent, on the head today, at own-level ends too. CONFIRMED.**
`planPart`: `if (… scalars.every((s) => s !== null)) return { …, scalar: scalars[0] }`. L1 chain x = 500, 1000, 1600, 2600, 3000, 4000, knots at 1600 (400) and 2600 (800), remove 1000 – 3000: both trees return the scalar 400; the right part sampled 800 before. §2.2 rule 5 gives each part its own constant.
It matters here because LINE 1's "both ends finer" pin and its sample property meet it (3 of 2 857 fuzzed cuts, linear) and then cannot hold.
Tried fix: the scalar only where all are equal (`s !== null && sameValue(s, scalars[0])`); otherwise the cut knots are placed. The 16 cases do not change and the fuzz's linear mismatches go from 6 to 0.
Ask: take it into LINE 1 as a second declared result change, with that case as pin and `scalars[0]` as mutant; or open a queue row and restrict the pins to stretches that leave a knot outside.

**4. LINE 1 — a `step` profile reads differently after a cut when the remaining part's chain order turns round. On the head today, own-level ends too. CONFIRMED.**
`step` holds to the NEXT knot in chain order, and an open run is ordered from its lower (y, x) end, so a part can run against its old chain. L1 chain (500, 1000), (1500, 3000), (2500, 2000), (3500, 1500), step values 100, 200, 300, 400, remove the first edge: the result is [400, 300, 200], so the stretch between two knots now reads the other knot's value. Rings do the same. In the fuzz: 42 mismatched samples of 2 857 cuts, all of the remaining kind once change 3 is made.
Ask: limit the sample-equality pin to `linear`; say under NOT ITS ROWS that a step profile on a part whose order turns is a separate defect; open a queue row for it.

**5. LINE 1 — a stretch of a chain whose edges have several levels still throws, and the text does not exclude it. CONFIRMED.**
An L1 part 500 – 1500 and an L2 part 1500 – 3500 of one entity (what rekeyjoin.log's J4 commits, and which `readable` accepts), L3 kerbs at 1000 and 2500. With the prototype, removing or rekeying 1000 – 1500, 1500 – 2500 or 1000 – 2500 throws `a run has route vertices at its own level`; 2500 – 3500 throws `insert: vertex 9 lies on an L2 run, coarser than nothing at L1`.
Ask: add "a stretch of a chain whose edges have more than one level" to NOT ITS ROWS, say the property draws one level per entity and rekeys to a fresh entity, and open a queue row. Also correct "onto a chain of another level … also throws": J4, end to end, commits; J3, apart, throws.

**6. LINE 1 — "the refusal census does not rise" cannot be asked of these inputs. CONFIRMED.**
A cut that threw now reaches the lawful refusals behind the throw. Same 4 000 sequences: role-consistency refusals 59 on the base, 438 with the fix. An L2 batch rekeying an L1 chain at a finer end threw and now returns E_LEVEL.
Ask: "refusals PLUS throws do not rise; an input that refused or committed before and is not cut at a finer end is unchanged; a throw that becomes a refusal is listed by code."

**7. LINE 1 — the symptom is understated. CONFIRMED.**
On the base a profiled finer cut also throws `tx: a part with no knot takes a scalar` (10) and `tx: a part with no knot takes the constant of its profile` (2), and some commits return a profile that `knotLines` / `cutKnot` cannot read back (24 samples throw).
Ask: name the two texts in the line, and in the session's ONE RESULT CHANGES say "loses its cut knot, and may then sample wrongly or not at all".

**8. LINE 1 — pin and claim wording.**
(a) "Cut at any vertex of the chain's route, finer or not": §2.2's route is the own-level vertices alone. Say "any vertex on the chain's edges". REASONED.
(b) Off the line, the other kept samples move too, not only the cut knot: up to 3.1 × 10⁻⁴ cm in 2 116 cuts. Say so beside the fixed case. CONFIRMED.
(c) "The session counted the stretch writers' calls: three a derivation": city-stretch-counts.log shows only `remove`. `layout/src/enceinte/trace.ts:327` and `site/src/water/faces.ts:284` call `retypeEdges`, the first on a stretch. Say "three stretch removals a derivation, on these two fixtures; the retypes carry no rekey and plan no line". REASONED.

**9. LINE 2 — two pins cannot be met as worded. REASONED from the code.**
"Each own one is not [the batch's object]": `failed` is null and `closed` false on both sides, and `level` is equal from 2 up. Say "`work`, `warnings`, `journal` and `log` are not the batch's objects; `level`, `failed`, `closed` and `op` have their stated values". "Exactly the classed keys" needs "less `prepared`, which no M0 batch carries" (`open` refuses it). The prototype's pins already do both.

**10. LINE 2 — the loan is one comment short. CONFIRMED by grep.**
lay.test.ts's header (viii) says `bandUnion.ts VIEW_KEYS_CLASSED`, false after the move, while the loan allows "one import line" and NO SHIFT says "its import line alone changed". Loan "its import (one line becomes two) and one file name in the header comment".

## Tried and not broken

LINE 1, prototype against base:
- 4 000 sequences at seed 7 (2 857 cuts, 2 615 at a finer end, 856 with both ends finer, 1 140 rings; L1 – L3; linear and step; sloped lines; removal and rekey): 0 throws, 0 arena problems, every arena `readable`, the promoted list exactly the finer ends. A further 3 000 at seed 21: 0 throws.
- Every cut that is not at a finer end and that the base commits (229) gives the same content and profiles: no case that commits today changes, but at a finer end.
- An end named by a vertex role; an L1 batch on an L2 chain cut at an L3 vertex; two stretches in turn, the second joining `to` at a finer end; a rekey and its rejoin in one batch (returns [400, 800]); work limits 0 to 40 (the arena unchanged after each refusal).
- "14 of 16 throw" matches the logs. The removal's arena equals the fresh insertion in all 8 removal cases, profile and own-level vertex included.
- No source of layout, site or model passes `rekey`. No second site: `linesOfRuns` is called only by writers.ts and profile.ts; the other `routeLines` caller in src, kerb.ts, plans no cut.
- The 0.71 cm bound: 0.61 at most after 14 crossings on each of 400 chains; an L2 warp did not move the Steiner vertex.
- Mutants: I re-ran none of the listed ones (q194-mutants.txt has them red) but added the missing one, the rekey with `to` alone: red, 4 of 16.
- Six test files of tx/ and facade/ at 300 runs: 97 of 97 green.

LINE 2, on s22:
- `tsc -b` of packages/kernel and of packages/kernel/test: clean. No new import in state.ts, so no new cycle; lay.test.ts's two-order import pin is green.
- lay.test.ts and the draft's view pins: 13 of 13. savepoint, cost, source, forms, exactread, ladder: 114 of 114.
- `mark` in tx/frames.ts is called in src only by `opSave`; the observers are support.ts, savepoint.test.ts (spreads the old one) and cost.test.ts (`marked() {}`), and all accept the third argument. Only lay.test.ts imports the moved names.
- The `lay` tag cannot be overwritten: `asOp` goes through `openTx`, which refuses an unminted view, and acts only on `fn`.
- No other object of `OpenTx`'s shape is built in src outside tx/. kerb.ts's `insertTx` shell is an `InsertTx`, not a view of the batch.
- S11 as specified adds no field to `OpenTx` and does not touch `mark` or the observer. REASONED.

Not run: RELATED, the bands' digests, the city roots, kept content beside a finer end, a knot standing on a finer vertex (the two set-ups I wrote did not build).
