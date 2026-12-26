
## Hardening round S23 — builder (lane `build/M0-a-09-fix-s23`, 2026-12-26 on the container's clock)

SEVEN LINES, the first of two legs (the second, S28, on the tree of the one change). NO MAP MOVES: the construction stays served, the
exact read stays behind the debug switch, and every result the construction committed is byte-equal but one declared shift,
bandUnion's face labels (LINE 2), which no stage of M0 reads. Base copy (never written): `/home/user/maps-scratch/waves/s23/base/plat`;
scratch: `/home/user/maps-scratch/waves/s23/`.

275. **LINE 1 — FIXED (Q329; N-57 (2)).** bandUnion.ts: (a) `routeVertex`: a tip that is a vertex of F's own route is closed; (b) a
     tip left across F's boundary that no other outline reached is named to be pinned first on the op's next run, before any
     refusal; (c) `slidContact` in `insertPinned`, `Closing` kind `slid`. PINS, hardening-s23.test.ts: 4319 and widened 7 nos 571,
     796, 1265 commit on the construction's reading; 362, 636, 379 and 4319 on rung 1, 362 and 636 with no closing; 4319's end at
     (259, 0) on both readings, 379's at (594, 487); every commit healthy, tiled exactly, no spur. The refusals' texts are unchanged.
     THREE READINGS, each narrower than the prototype. (1) *A sliver folds before it is pinned*: at a tip left across the boundary
     the fold is asked first, as the base asks it, so what the base folds it folds still. (2) *The stretch is read step by step*:
     every step's place and the middle of the stretch before it must lie on the kerb's outline (the prototype read the middle of
     the whole boundary edge once, which can lie on the outline though the run ends before it, or off it though the run holds).
     (3) *`slid` carries `next`*, the vertex kept, so that `closingsBeyond` can read its width; `dropped` holds every vertex left out.
     THE THREE SURVIVORS of the evidence are killed by hand-made calls: `routeVertex` on a point 1 cm from a vertex and on the
     boundary between two (1a-on); `slidContact` on an outline that leaves the boundary at (300, 0) (1c-out), and with two vertices
     nearer than the new end (1c-drop). The fold before the slide has its own pin (1c-first): a planted piece 20 cm from the
     boundary folds, one 60 cm from it slides, through `bandCore`'s seams; network 921 (bandUnion, rung 1) folds with or without
     the guard now, for its kerb's run ends before the first step (reading (2)).
     LEFT: 'cannot pin its contact' at main 20261112 no 1526 and main 3 no 7293, on the construction alone (both commit on rung 1): the
     slide stops there by its width at the third and the second step.
276. **LINE 2 — FIXED.** `insideKerb` judges every face by area; `byArea` and the point branch are gone. PINS: widened 20261112 networks
     190 / 0, 332 / 0, 551 / 2, 577 / 4 on rung 1: `wholeBand`, their kerb 1.5, 2.3, 2.9 and 0.4 % of the face; bandUnion on the
     construction: main 3 no 67 face 0, 40.1 % kerb, whole → band, and no 135 face 0, 88.8 % kerb, band → whole; and on all nineteen
     networks of `s23-cases.json`, both readings and both operations, a face in which nothing was written is whole exactly where more
     than half of it is kerb. DECLARED SHIFT, measured: over 58 000 main and widened networks bandUnion's `whole` / `wholeBand` alone,
     1 889 operations; `band`, `strips`, `wedges`, `blocks`, the arena and the closings equal in every one; corridorUnion's labels
     equal. (On the switched arena corridorUnion's labels change too, 1 to 71 a run: the class this line is about.) REPORTED, not
     cured, as the line says: main 20261112 no 3395 face 1, a strip whose face is under half kerb, is called band (`wide` below).
     `interiorPoint` (kerb.ts) STAYS as the line asks, but THE LINE'S REASON DOES NOT HOLD: `insideKerb` was its last reader
     in `plat/`. It leaves the production bundle by itself (1 015 B). For the session: a reader on the tree of the one change, or its deletion in S28.
277. **LINE 3 — FIXED (J842 (6), J893 (8)); Q223 closes with the view.** Deleted from bandUnion.ts: `layOne`, `viewOf`, `VIEW_SHARED`,
     `VIEW_OWN`, `ViewKey`, `SameKeys`, `VIEW_KEYS_CLASSED`, `UNOWNED`, `LayRecord`, `setLayHook`, `walkRings`, EngineSpec's `reads`, `quiet` and
     `refuse`; from kerb.ts: `ladderRead`, `switchedRead`, `ReadShadow`, `setReadShadow`, LadderPlant's `layLimit` and `layRefuses`, LadderLog's
     `lays`, `reads`, `lastRead`. `switchedOn` takes the arena alone. The import cycle kerb.ts ↔ bandUnion.ts is gone with
     `layOne`. On a switched arena `kerb` serves `exactRead`, the construction where that refuses (exactread.test.ts (vi)).
     Deleted tests: lay.test.ts, shadow.ts, shadow.test.ts, observer.ts, observer.test.ts, watch.ts, closedlist.ts, closedlist.test.ts, the
     read-ladder parts of ladder.test.ts, population.ts and ladderfuzz.test.ts; of definition.ts the capped judgement and the truth at
     one point (`judgeCapped`, `truthAtOf`, `cappedTruth`, `gridOfStep`, `CAP_SAMPLES`, their buckets), of relation.ts the CITY readings and the
     local arbitration: no reader is left. `truthOfFace` keeps two readers (derived.test.ts, hardening-s23.test.ts) and stays.
     THE PIN: gone.test.ts, over the syntax tree of every source of `arr/`, the eleven names in no declaration; twelve planted forms found,
     five mentions not.
     EVERY TITLE THAT HELD A RULE STILL IN FORCE, and where the rule is held now:
     | the deleted title | the rule | held by |
     |---|---|---|
     | lay.test.ts (ii) S-2 | a face whose every outline piece collapses is whole | hardening-s23.test.ts LINE 2 'S-2', both readings |
     | lay.test.ts (ix) | kerb.ts and bandUnion.ts evaluate in both import orders | ladder.test.ts (vii) |
     | lay.test.ts (vi) | a walk through a vertex twice is two simple loops | booleans.test.ts 'simpleLoops cuts …', the one copy of the rule |
     | lay.test.ts (i), shadow.test.ts 'every live L1 face …' | a read leaves the arena and the batch as they were | exactread.test.ts (ii); dryrun.test.ts and bfuzz.test.ts for the construction; ladder.test.ts (i) for a first rung undone |
     | shadow.test.ts, the differential pin inside 'every live L1 face …' | X of a face record is X of the face | exactread.test.ts (i), both flags; exactPlain.test.ts |
     | shadow.test.ts 'a widths callback that throws …' | a caller's error propagates | exactread.test.ts (v) |
     | observer.test.ts OB3 | the oracle imports nothing of arr/ but its one constant | derived.test.ts 'OB3' |
     | observer.test.ts 'on every corpus face …', its record-against-arena half | the arena's truth is the record's | derived.test.ts 'truthOfFace reads the arena as the record' |
     | observer.test.ts 'hausdorffFast …' | the fast distance is the plain one | ladder.test.ts (vii) |
     | ladder.test.ts (iii), 'both refuse' | the construction's refusal verbatim | exactread.test.ts (vi) |
     Every other title of the deleted files is a rule of the lay, the view, the read ladder, the shadow, the observer or the
     closed list of causes, and goes with it: 'gone with the lay (S23 LINE 3)'.
     THE BUNDLE (the profile's recipe, no source map): 1 870 382 B → 1 871 166 B. It is NOT smaller as a whole, and the line's sentence
     holds of the deletion alone: LINES 2, 3 and 7 take out 1 449 B, LINE 1 puts in 2 232 B (`slidContact` 1 244, `insertPinned`
     +668, `writeOutlines` +212, `routeVertex` 108). None of exactRead, ladderCore, setServedMode, switchedOn, SERVED, LadderLog is
     declared in it; `readShadow` and `interiorPoint` left it; the `viewOf` in it is levelDigest.ts's own.
     ROWS CLOSED, 'gone with the lay (S23 LINE 3)': 266, 268, 273; Q204 (a), (b), (d); Q204 (c), for `truthAtOf` has no reader left; S9-c1's
     way of a case. Q204 (e): C-1241. Row 270 RESTATED: `readBy` and the two guarded blocks stay in the production code part
     (`bandCore` 235 B, `kerb` 346 B, `engineRun` 1 415 B); `reads`, `quiet` and `refuse` are out of it.
     THE SEAM, printed for the session (`corepack pnpm lint` is red on kernel-boundary ALONE; with these six applied in the mirror it exits 0):
     arr/bandUnion.ts ident `kerb` 15 (row caps 14: LINE 1's `read.kerb`), ident `band` 30 (31), ident `block` 5 (6), string `kerb` 6
     (7); arr/kerb.ts ident `kerb` 23 (24; the line expected 22), the row string `band` matches nothing: remove it.
278. **LINE 4 — FIXED (Q90, Q282, rows 267, 269).** PINS, hardening-s23.test.ts: main 20261112 no 1940, main 1012 nos 3340 and 6166 (KEPT_DEEP on
     the construction) and both curved faces of Q282 (UNLAID_DEEP) commit on rung 1, healthy, tiled, no spur; 2 blocks with 6 and with
     8 band faces; every face's exact read judged clean by definition.ts at its uncapped 20 cm grid (the profiled ways given back their
     two knots), every committed block within the bound of it or off by thin pieces alone.
     THE FIRST-RUNG CENSUS, 74 000 networks, corridorUnion then bandUnion:
     | seed | networks | corridorUnion rungs 1 / 2 / refused | bandUnion rungs 1 / 2 |
     |---|---|---|---|
     | main 3 | 10 000 | 10 000 / 0 / 0 | 8 724 / 2 (nos 931, 2377) |
     | main 7 | 10 000 | 10 000 / 0 / 0 | 8 713 / 1 (no 9995) |
     | main 11 | 10 000 | 10 000 / 0 / 0 | 8 696 / 0 |
     | main 12 | 10 000 | 10 000 / 0 / 0 | 8 739 / 0 |
     | main 13 | 10 000 | 9 999 / 0 / 1 (no 8297) | 8 736 / 1 (no 9735) |
     | widened 3, 7, 11, 20261112 | 6 000 each | all rung 1 | all rung 1 |
     (and main 20261112 and 1012, 10 000 each: all rung 1). The five misses are insertChain's 'no route … keeps clearance' (N-43): M0-a-05's
     (S24), and why the construction stays as the second rung.
     s22-rungs.json RE-MADE: second rungs 0 and refusals 0 (S22's: one read and one operation, 0), mixed faces 0; `elsewhere`, the four
     bandUnions of other seeds; `base` and `unswitched` without widened 85, which LINE 1 commits; `thick` 567 faces (233 main, 132 of them in the
     first 6 000; 334 widened; S22's 20), for its other side is X now and no longer the lay, which made the commit's own mistakes;
     `wide`, the bar: 2 of 23 007 main faces and 0 of 5 675 widened ones hold a difference piece wider than 73.5 cm (nos 3395 / 1 and 7793 / 1).
     THE CONTROLS re-based: ladder.test.ts (i) on the four bandUnions and on planted refusals; the thin measure's on a planted
     refusal of 362 and on bandUnion 931 and 2377 (thin at rest, every face with a block thick when moved 30 cm); the lists asserted not empty.
     Row 267: PINNED, NOT BY THE CASE IT NAMES. closing.test.ts's planted outline of seed 1012 draw 3369 folds its end with
     `offRead` and without it on this tree (so does draw 1263's), so it tells the two apart no more; it is run through `ladderCore` all the
     same. The pin that tells them: widened 3 no 2173, whose construction closes one end along the run, with a read source that answers the
     second look with a kerb that holds no vertex: looked at once, pinned first, folded. Row 269: `EngineSpec.refuse` is gone; `ladderCore`
     takes its own savepoint where its own argument `plant` asks, and undoes the first rung itself.
     Q332 STANDS, declared: at full strength 'main ladder at seed 20261112' is red at network 7988 alone, bandUnion's batch refused at its end
     by the debug build's index check ('an L3 batch wrote the L2 index …', the log of a chain taken back). On the base's ladder too,
     and at 1 to 5 networks a seed, base and tree alike; on the construction at main 7 no 6546. The test asserts it LAST now, so
     every other figure of the run is judged first.
279. **LINE 5 — FIXED (Q295); the test's truth alone.** `spinesOf`: two hot pixels for `carries`, one for `touches`; `cappedTruth` left with LINE 3. The
     two cases of derived40507-cases.json are ONE network (equal chords, lanes and roots) with two failing reads: q295-networks.json,
     whole, both reads named, 24 reads clean. By hand: a chain 0.7 and 1.4 cm beside an edge of F carries it, 1.5 and 2 cm beside it
     carries nothing. The property at seed 40507 at full strength: row 283.
280. **LINE 6 — FIXED (Q191's second form; L10 (ii)).** derived.test.ts `storedRoute` tells a folded way by what the arena holds: its rows walk as one run
     through every placed point, with an end that is no end of them. The distance rule went but for one duty: where a leg passes within
     attractCm of another point and the rows are no such run, the test throws, as before. PINS: two networks of the second form whole, found
     with the property at seeds 300 (no 3, the leg 53.94 cm off) and 548 (no 37, 28.45 cm); 88 000 draws of seeds 21 to 899 gave a third
     (386, no 40, 33.68 cm). C-0742 names no seed of its six. The bound max(1, networks ⁄ 50) is kept. L10: `bandParams` (testkit's arr-bands/support.ts),
     a fixed H32 seed for each of the four properties while PLAT_FUZZ_SEED is unset; harness.test.ts pins the four literals, the replay, and
     that no property of the two files is handed a size without a seed.
281. **LINE 7 — FIXED (rows 182, 184, 196; Q178 (d)).** `straightAt` (kerb.ts) is the one line test of `straightRun` and the ring rule; NO SHIFT:
     X and the construction's read of 3 150 faces (the fixtures, 400 chord networks with three cuts, both flags) one digest, base and tree
     (37ebb745a93d10b4…). Row 184: derived.test.ts, a lane landing on the crossing vertex of two ways of other entities, three quarters by
     hand, all five faces by the oracle, a round cap in its truth a fault. Row 196: PX0a, PX0b and CHK named with their reason at the pixel rule.
282. **THE MUTANTS** (one mirror, `--bail=1`, 1 000 runs, seed 20261226; each file restored and compared): 23 of 23 KILLED.
     | id | the fault put back | red |
     |---|---|---|
     | 1a | the route-vertex test taken out | 571, 796, 1265 refused; 362 on rung 1 with two slides |
     | 1a-on | the route-vertex test by `onBoundary` | routeVertex by hand |
     | 1b | without the retry of a tip across the boundary | 4319 refused |
     | 1c-len | a slide measured by its length | 4319 refused |
     | 1c-out | without the outline test | 'only along the kerb's own run' |
     | 1c-drop | the drop left out | 'the piece's vertices nearer …' |
     | 1c-width | without the width test | the same block of hand cases |
     | 1c-first | the slide asked before the fold | 'the fold comes before the slide' |
     | 1-judge | a slid end read as a pinned one | 4319's and 379's ends |
     | 2 | the point put back for a face without children | 190, 332, 551, 577 |
     | 3-plant | `ladderRead` declared again | gone.test.ts |
     | 4-first | the first rung reading the construction | 362 … on rung 1 |
     | 4-second | rung 2 without its second look | ladder.test.ts row 267 |
     | 4-undo, 4-undo-plant | the undo between the rungs left out: the engine's; the plant's | ladder.test.ts (i) |
     | 4-kerb, 4-kerb-refusal | the switched arena served the construction; no fallback | exactread.test.ts (vi) |
     | 5 | one hot pixel put back | 'a chain beside an edge of F'; the Q295 network |
     | 6-dist | the distance rule alone | the folded networks |
     | 6-seed, 6-family | a property without a seed; one family for all four | harness.test.ts L10 (ii) |
     | 7-strict | the line test without its strict between-ness | 'straightAt' |
     | 7-round | the junction rule off: the literal's end round | the crossing-vertex literal |
