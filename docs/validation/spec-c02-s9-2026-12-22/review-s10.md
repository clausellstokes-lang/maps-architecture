# Review of M0-c-02 S10, "the switch" (the refuter, 2026-12-23)

RUN means I ran it or computed it from the stored records; READ means I read it. Read on `origin/claude/youthful-rubin-nvkvm0` at 7ff2a9e5 (called "the tree" below) and on the prototype tree wt7 at 3dd01da7. My copies and probes are in /tmp/refute10: `bars.py` and `w1.py` (the bars, from the finished rings), `proto/` (the prototype with a planted refusal in `layStrips`), `probe/town.ts` (whole towns, with the arena's edges hashed and each batch listed).

## Findings, gravest first

**1. A caller that hands S4 the old slice is not refused: it builds a town whose outward main roads do not reach their gates. Nothing in the entry catches this, and more callers do it than the entry names.** RUN, READ.
- I let the prototype move the gates, then gave S4 the slice with the old ones. Flat 1 and flat 2 ran through S5 with no refusal. On flat 1 all 7 outward roads of the first gates have no vertex on the wall; with the moved slice all 7 have one.
- "The slice returned with its old gates" is on the list of mutants that must die, but no PIN of LINE 3 kills it. M0-c-01 S9's pins read its function's output, not what S4 receives.
- The entry names one place that hands the slice on, pipeline/base.ts. The others in the tree:
  - packages/testkit/src/ladders/chain.ts `s3With`, a copy of base's S3 body that returns `'s3.slice': sl`. The seam for that folder speaks of the rung only.
  - growth/boundary.ts `traceStage1` and `commitS3ThenStage1` (M0-c-04's). The first calls `traceWithStrips`; the second builds an `S3Commit` field by field, so a new required field does not compile and an optional one is lost silently.
  - Tests that call `commitS3Slice(slice, k)` and then pass the same `slice` to `runS4`: layout/test/growth/s5ab/support.ts, growth/s5cd/support.ts, backbone/support.ts, districts/support.ts (twice), and testkit/test/layout/growth-s5cd/support.ts. I read these five. ways, span, proof and stage1 in s5ab, backbone/water and stage, pipeline/base/run, infill/fabric/strips and growth-s5cd/derivation-unit also call `commitS3Slice`; look at each.
*Change:* name the field of `S3Commit`; list these callers with their owners; add the pin "every main gate's vertex is an end of both its ways, in the base run and in testkit's chain".

**2. "WATER GATES, 2 of 38" counts second walls only, and the sentence on river 20 is false.** RUN.
- `town.ts` reads the gates from the model after S5. There stage 1's list is S4's, which keeps main gates only (backbone/stage.ts, `kind === 'main'`). Every first wall therefore shows no water gate: all lines of evidence/walls-amended.txt that name a water gate say "wall 2".
- I counted sides of the finished ring that lie over water. In out/N1.d the first walls hold 32 and the second walls 42, exactly the numbers of crossings `layCourse` returned. In the 80 towns that is 30 and 38, so 68, not 38.
- A third one turns outward: river 20's first wall, by 25.3 degrees, over a side 21 m long. The entry says "the finished wall holds no water gate there". The side is on the finished ring and over the water. The course's own list of reasons also names it.
*Change:* "3 of 68", river 20 as an exception with its cause, the README's table corrected, and the closing checker told to read water gates from S3's commit, not from the model's `gates`.

**3. Four of the bars are broken by towns that the entry itself requires, without a word.** RUN (finished rings; the two corner counts of `coarse` 1 and the pair 330 and 343 also with the author's own 25 m arms).

| bar | broken by |
|---|---|
| no outward corner over 60 degrees | relief-60 156 first wall 73; `coarse` 1 second wall 65 and 68; `coarse` 330 first wall 62; `coarse` 343 second wall 65 |
| no street through a wall off its gate ("none") | relief-3000 307 second wall, `default` and `coarse`: way:14 at (-446, -826) m |
| no point of the wall within 12 m of a bank point | relief-60 15 second wall 10.5 m; `coarse` 91 second wall 11.65 m; relief-60 156 second wall 0.60 m; `coarse` 1 second wall 4.65 m, and a gate at 11.65 m |
| each gate outward over 10 degrees named with its angle | `coarse` 330 first wall: the gate "that keeps its place" turns outward by 61.9 degrees; the entry gives no figure, and its floor angle is 118 |

- The first two rows of the bank bar are in the 80 towns. Whether the 0.60 and 4.65 m are the insertion's own points I did not trace; the entry says such points are "counted and named", and names none.
- Seam (iii) says that a street crossing once more is "no ground to fall back". The bar says there is none. Both cannot be judged by one checker.
*Change:* list these as known exceptions with their causes, or change the bars; make (iii) and the bar say the same.

**4. testkit loses the fixture of the rung that stays.** RUN.
- `wall/union-simplify` (testkit/src/ladders/fixtures.ts) reaches its rung only because the pull, fed by the made field `RIDGE`, closes a notch. With the pull off and the slim trace it leaves `{}`; today it leaves `union_simplify: 1`.
- So the built row F-WALL `union_simplify` is reached by nothing. coverage.test.ts ("every built stage rung is reached by its fixture") and rungs-river.test.ts go red. rungs-route.test.ts `RIVER_BASE` also expects one `union_simplify` of a whole river town.
- The seam says only that this folder "loses the rung 'reoffset'". fixtures.ts also imports `CostField` from @plat/layout and passes `costField`; both go in LINE 4, so it does not compile.
- packages/testkit/baselines/denylist-allow.json holds the words of fixtures.ts, "reoffset" among them; READ, not run.
*Change:* the seam to M0-x-05 needs a new fixture for `union_simplify` (LINE 4's hand case), the removal of `CostField` and `RIDGE`, and the baseline.

**5. The form "the course in the band less its slack" does nothing.** RUN, READ.
- With `laid` the line is taken as it is. The slack (`bandSlackCm`, S8) reaches only the crossings' routes, the pull, the smoothing, the rung and the thinning, and all of them are skipped. Both proofs hold the whole band.
- I refused the first try once with S8's tag. The second try, with 74 cm of slack, committed the same arena edge for edge, with the same roots. A real refusal would come back unchanged.
- 74 cm is not idle here: the finished `coarse` 239 stands 39.98 m from its edge, relief-60 13 39.70 m.
*Change:* either lay the course again with the narrower band handed to `layCourse`, or drop this form and go straight to the plain trace. Say which, and pin it.

**6. The planted kernel of LINES 2 and 5 sees nothing.** READ.
- rungs.ts, strips.ts and trace.ts import `booleans`, `buffer` and `simplify` from '@plat/kernel' as functions. They never call them on the `Kernel` they are handed.
- LINE 5's "a planted refusal of the engine (a wrapped kernel)" therefore never fires. LINE 2's count through "a wrapped kernel" is always 0, so its mutant lives. The tree has no counter in `buildOverlay` that I could find.
*Change:* say that the test replaces the module '@plat/kernel' (as proof.test.ts replaces strips.js), or name the counter and who adds it.

**7. LINE 5's rule contradicts its own pin.** RUN, READ.
- "Only `outerOf`'s null is 'empty' … any other refusal of the kernel keeps its code and refuses the stage." But the kernel's `booleans` and `buffer` themselves refuse an empty region with E_DEGENERATE `empty`, under the exact engine too (I called the union of a flat ring). The pin asks that "an empty region still says 'empty'".
- In strips.ts `lines` the same refusal of `buffer` must still become 'collapsed'. The entry says `lines` returns the kernel's refusal.
- A fourth place exists. In strips.ts, inside the batch, `if (r.code === 'E_DEGENERATE' && r.detail === 'empty') continue;` drops a setback chain with no trace of it. It is lawful (C-0474), but LINE 5 calls `simplifyInBand` "THE THIRD PLACE" and stops there.
- `simplifyInBand` is called twice. Only the last thinning has a `skipped` to stand beside; the call inside the rung (`?? un.value`) has none.
*Change:* name the kernel's `empty` as an empty region at both places; name the fourth place; say where the rung's thinning reports.

**8. One batch in place of two breaks a test of another item that no seam names.** RUN, READ.
- packages/layout/test/pipeline/base/run.test.ts (M0-x-04) pins S3's batches of S5a as `[[1, true], [1, true]]`. After this round there is one, and one more with `false` for each form refused before it.
- C-0452 (14) itself holds: `traceStage` counts its own seam's batches, still one each. span.test.ts "one callback batch and the strips one" holds only if the outer batch is opened in `traceStep`, as in the prototype, not in `traceStage`. Neither entry says where.
*Change:* name both tests, and say where the outer batch of a later wall is opened.

**9. "For S5a the same holds and is M0-c-04 S9's to write" leaves out what S5a needs.** READ.
- `traceStage` starts with a gate plan: a batch that always refuses, so that its splits are undone. In a kernel whose inner `tx` runs on the open batch, that refusal undoes nothing, and `traceStage` does not pass it on. The splits stay, and the second placing finds them. The prototype's outcome is right (see below), but the plan's comment "the arena untouched" is then false, and "a refusal of either part is returned by the outer callback" does not hold for it.
- M0-c-04 must import the kernel-of-parts from enceinte/commit.ts. The entry gives it no lasting name and does not say that it is exported. M0-c-04 S9 LINE 5 does not mention it, nor one batch at all.
*Change:* name the export, rule on the plan, and put the same sentence in both entries.

**10. "The reason goes into the report" has no place to go.** READ.
`TraceReport` has no field for it, and none for the course's list of reasons, a street's further crossings or `simplify`'s refusal. `report.pull`, `smoothPasses` and `simplify` lose their meaning with `laid`; `WallRung.radiusCm` was the re-offset's. M0-c-04 S9 writes into the same report. Two pins and one mutant ("the reason of a fallback dropped") read it.
*Change:* give the fields and their values with and without `laid`.

**11. The seam with M0-a-08 S7 does not fit that round's draft, and places-in-fr.json does not touch it.** READ (`docs/validation/spec-a08-s7-2026-12-23/spec-M0-a-08-S7.json` on the main branch).
- That draft waits for "M0-c-02 S9 (the wall's own line, on the exact pass)", says `reoffset` and `unionOuter` were "switched by M0-c-02 S9", and edits rungs.ts "the choice's word at its calls". S9 is now the dark function and switches nothing.
- S10 says that S7 "touches no file of enceinte/", and in the same sentence that "the calls here lose" the option if S7 removes it. It does not say who edits them.
*Change:* add that entry to the replacements (S9 to S10 in five places) and name one editor for the option's removal.

**12. A pin of LINE 3 is red on right code.** RUN.
"The arena holds no vertex of the first line": on river 9's second wall one of the 86 points of the refused course is a vertex of the right arena, because it stands there anyway. On flat 1 and river 9's first wall there is none.
*Change:* ask that the arena equals, digest for digest, the one built with the course switched off. That holds (see below).

**13. The census figures are older than the function this round lands on.** READ.
LINE 4 rests on "s5seeds 15 of 15, s3seeds 122 of 122, q173sites 8 of 8 (run before the last three small changes to the course)". The 21 amendments came after that. The entry does not say so. The run on the amended form was still going when I wrote this.
*Change:* put the new figures in, or say plainly that they are of the first form.

**14. Two owners for one edit.** READ.
S10 gives the `ladder` of growth/mainRoads.ts and `costField` in growth/boundary.ts to the session, "landed before the merged round is judged". M0-c-04 S9 LINE 5 gives both to its own leg. If the session takes `costField` out first, nothing breaks; if both edit, they collide.
*Change:* one owner, the same in both.

**15. LINE 3's call of `layCourse` cannot be written from LINE 3.** READ.
It names the outline, the gates and their routes. The function also needs all standing ways, the water rings, the core (the plaza), the height function, the five numbers, the band and the arena's vertices. The prototype cuts each street to five route nodes either side of its gate; the entry does not say how much of a route is "its polyline near it", and a gate may slide 120 m. That every street must cross at its own gate (seam iii) is not among LINE 3's grounds for falling back.
*Change:* list the inputs with where each comes from, and the length of street.

**16. Smaller.** READ.
- With trace and strips in one batch the kernel's own check of the wall ("(wall, enceinte) branches") runs after both. The trace's `wallInPieces` ("the inserted trace is not one closed run") now speaks first for some of those towns. trace.ts's comment promises the other order, and the new seed relief-3000 307 is described by the old words.
- "`traceWithStrips`, which only a walled stage reaches": the code has no such guard. It is true at M0 only because the first regime is always the walled core. M0-c-01 S9 gives an unwalled first stage no rounding, and on such an edge LINE 3 "must not run".
- LINE 4 deletes "what only they use" without a list. By my search: `smoothKeptSimple` goes; `pinFloors`, `keepsFloor` and `smoothPinned` stay. `outwardNormals` and the type `Pulled` are index exports that need a word. `mergedNear` goes while "points nearer than the touch distance merged" stays: a new, simpler merge that nothing describes.
- commitS3Slice's own option `costField` (commit.ts, three places) is not named; it is inside the item.
- The seam paragraph in S10 and in the two neighbours differs by "from M0-c-02 S9 on" in (v) and by "M0-c-02 S10's" before "LINE 4" in (iv). Same sense, not the same words.

## The earlier review's findings on the old LINES 2, 4, 5 and 6
Answered: 5 (the plain trace was run alone and both refusals are named), 13 (60 cm), 15's first half (either side empty), 17 (the 5 m bar is back), and 12 but for findings 9 and 14 above. Partly answered: 14 (finding 4), 15's second half (finding 7), 16 (finding 16), 18 (the 12 m is measured on the finished wall, its exceptions are not named: finding 3). 20's first point is answered by a pin.

## Tried and not refuted
- **The way back.** RUN on flat 1 and river 9, the refusal planted in `layStrips` after its own batch part was written (on flat 1's first wall also before), once for the first wall and once for the second. The plain trace commits. The arena has the same edges, the same version, the same roots at every stage and the same count of warnings as the run with the course switched off for that wall. The gates of the first wall go back. A refusal of every form gives the plain trace's own refusal, and S3 is rolled back.
- **Work limits.** The outer batches charge 3 000 to 5 200 of 10 000 000. `expect` is empty and `prepared` is not used by either part. The kernel's one map kept by version and slot counts (geom/neighbours.ts) checks the faces' anchors before it answers, and enceinte/ does not call it.
- **Road gates.** By my own code over the 80 towns: 1 of 1 200 outward over 10 degrees (relief-60 15, 11.7); the least floor angles 165, 165 and 159 at 5, 15 and 70 m; turning at the median 1.54, 1.64, 1.78 and 1.08. The five gates of the small river frame are the ones named. relief-60 156, one of the two hard ones, has 163.8 degrees at 5 m.
- **Steadiness.** 0.00 % on the four sets; `coarse` 239 by 4.3 % and 0.98 m.
- **Fallbacks.** 0 of 160 walls. The two in out/N1.d are `coarse` 197 before the last change; out/R1.d lays it.
- **The two refusals of the plain trace alone**, relief-60 156 and `coarse` 197, are the only ones in out/FB3.d. I found no town laid today and refused by the whole new form.
- **places-in-fr.json.** Each of the 12 old texts occurs exactly once, and each new one makes sense where it stands. The places left at S9 speak of the function and are right.
- **No unfilled mark**, and nothing named from research/, captures/ or reference/.
- **LINE 1** can be built as written.

## Not checked
- That LINE 1's 3 cm holds on its five hand rings; the exact engine is not in the tree yet.
- The hard seeds on the amended function; S6 and S8; the times.
- The 60 cm rule for the first wall: the prototype does not test it there, so "0 of 160 fell back" was measured without it.
- Which of the item's tests go red beyond the author's list of 24.
- A planted refusal on a town where the strips refuse by themselves, or together with the insertion.
