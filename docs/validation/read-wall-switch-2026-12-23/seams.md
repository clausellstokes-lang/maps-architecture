# The managing seat's own edits, as a patch (child GH, part 2, 2026-12-23)

Base a5db35e3. `seams.diff` is all of it; `seams-1.diff`, `seams-2.diff`, `seams-3.diff` are the same in the three pieces that can be laid, one on top of the other. Each applies cleanly on the one before.

| piece | when | moves a map |
|---|---|---|
| **seams-1** | now, before any of the five orders | no: 3 small flat and 3 small river towns, S1 to S6, equal arena digests before and after |
| **seams-2** | in the SAME commit as M0-c-02 S10; it does not compile without it (`report.course`, `traceWithStrips` without `costField`) | nothing by itself |
| **seams-3** | in the SAME commit as M0-c-04 S9; it does not compile without it (`spanReachCm`) | unwalled last stages that take a top-up beside water |

## seams-1, now
1. **walls.json `trace`** (M0-s-02): `edgeReachM` 150, `pointSpacingM` 70, `crossingSlideM` 40, `turnWeight` 1, `departureWeight` 1, `heightCapM` 1; provenance `own`, a note naming the measurement, not calibratable. The version STAYS 1 and golden.json's hash is re-pinned: the hand-over test refuses a higher version of a table that no run item receives. `tables.hash` moves (it is meant to); no test holds its value. Test: tables.test.ts reads the six cells.
2. **`S3Commit.slice`** (enceinte/commit.ts, M0-c-02's file; one field): the slice as its wall was laid, today the one that was given. `traceStage1` and `commitS3ThenStage1` (growth/boundary.ts) hand it on.
3. **Who reads it:** pipeline/base.ts and testkit's ladders/chain.ts put `commit.slice` into the model; nine test files of other items take it too. M0-c-02 S10 then changes only what the field holds. Test: pipeline/base/handed.test.ts (the commit hands back a slice of its own identity; the model and S4 must hold that object). Red when base.ts hands on its own slice (run).
4. **`costField` out of growth/boundary.ts** (two option types, two calls; one call passes `undefined` until seams-2).
5. **A new case for `union_simplify`** in testkit's fixtures: a 6 m slot that turns at its foot, no side nearer another than 6 m, which its own smoothing closes, a gate on its wall. It needs no pull, so it holds today (after the re-offset loses the gate), and on the joint tree without the pull.

## seams-2, with M0-c-02 S10
1. 'reoffset' leaves the ladders of pipeline/base.ts and growth/mainRoads.ts, testkit's table, declared rungs, fixture and tests (28 built rows become 27); `RIDGE` and `CostField` go with it.
2. **EP-01 reads the fallback** (testkit/src/edge/ep01.ts, M0-x-06; in no entry before): a refused batch at S3 or S5a is 'laddered' when `report.course` says `laid: false` with a `why`, else 'off' as today. Before: 8 cells red. After, on the joint tree with a stand-in for `report.course`: both files green, 10 seeds a cell. THE EIGHT KNOWN REFUSALS GO WITH IT: S3 and S5a refused these four planted walls whole on 1 000 of 1 000 seeds; now the stage gives up the wall's own line and builds on its edge. So their eight pins leave ep01.ts, the 'rolled-back' cells in handling.test.ts are two in place of six, and repins.test.ts holds the same eight seeds as 'laddered' (36 of 37 green on the joint tree; the one red is a named town, below). The stand-in took the course's second try in the narrower band out, as S10 rules; with it two cells stay red on six states.
3. run.test.ts: S3's batches of S5a are one, and the first wall is a laid one.
4. `traceStage1` calls `traceWithStrips` without the cost field.

M0-c-04 S9's text says that IT takes 'reoffset' out of mainRoads.ts and `costField` out of boundary.ts, "not the session". One of the two must go: strike it there if this patch is laid.

## seams-3, with M0-c-04 S9
The top-up hands on the reach the stage's boundary carries. **It needs two names that M0-c-04 S9 leaves open:** `spanReachCm` as an option of `stageBoundary` AND as a field of `StageBoundary`. Test: growth/s5cd/reach.test.ts, on the joint tree green with the line, red without.

**EP-04/S5b** (testkit/src/edge/rows.ts, M0-x-06) demands today that a stage with no new road owed does not draw from its stream; M0-c-04 S9 LINE 4 makes every call draw its block of 11 520. The row now asks for exactly that block. Ten of ten seeds red before, green after, on the joint tree.

## Tried on the joint tree
FR's D on this base, its commit made to COPY the slice and hand the moved one back, base.ts reading `commit.slice`, the map's border as a law: flat 1 and 2, river 2 and 3, relief-3000 7 build; every first main gate stands on both its ways (7 of 7 in each), every later gate on its way, no street off a gate. With base.ts handing on the old slice, flat 1 builds WITHOUT A REFUSAL and 7 of 7 first gates miss their outward road. relief-60 5 and 13 were built before the border law only.

## Not in the patch, and owed
- New seeds for tests that hold named towns (red on the joint tree): testkit ladders cut/antenna, growth/re-propose, route/another-site, route/slope, route/unserved, work/route-s4, plain.test.ts's list; testkit edge/repins.test.ts 'cell/bridge x frame at 22' (no bridge there any more); testkit test/layout: districts/collinear-chain.test.ts (3) and growth-s5cd/intermediates.test.ts (4), which count things on named seeds; pipeline/base/run.test.ts lines 151, 251, 379, 425, 549. They depend on the final towns.
- docs/build/summaries/M0-x-05.json still holds the 'reoffset' row: it is a run's output, to be made anew.
- docs/ARCHITECTURE.md's sentences (FQ's README section 8).
- (testkit's baselines/denylist-allow.json is IN seams-1: seven words of the new case; `pnpm scan` reads 0 unreviewed after each piece.)
