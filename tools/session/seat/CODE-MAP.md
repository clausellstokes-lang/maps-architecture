# Where things stand in the code (integration tree `wip/wall-joined-3`, 2026-12-26)

For the managing seat: enough to read a child's report, to place a fault, and to settle a join. Paths are relative to `plat/packages/` unless they begin otherwise. Read the source before you write an explanation of it.

## Who owns what (`python3 owners.py <path> …` answers for any file)

layout/src: siting/ and fixtures/ M0-c-01 · enceinte/ M0-c-02 · backbone/ M0-c-03 · growth/{boundary,mainRoads,clusters,shared,wallside}.ts M0-c-04 · growth/{capacity,proposals,prune,legality,heading,index}.ts M0-c-05 · districts/ M0-e-04 · pipeline/base.ts M0-x-04 · infill/plan and the ladder M0-b-03 · kernel: arr/bands M0-a-09, arr/booleans-buffers M0-a-08, faces M0-a-07, insert M0-a-05, tx M0-a-06, warp M0-a-13, invariants M0-a-14, io M0-a-16 · site: hydro/ M0-e-02, water/ M0-e-03 · tables: ladder.json, walls.json, golden.json M0-s-02 · testkit: src/invariants, test/runner M0-k-04; edge/ M0-x-06; baselines/denylist-allow.json M0-k-07 · bench: bentcut-ng M0-b-05, fusion-ng M0-c-07, fusion M0-c-06, site M0-e-06, determinism M0-d-09 · concerns.json M0-d-01 · tools/lint M0-d-07.

## S1 to S4: ground, edge, first wall, main streets

- **siting/**: `slice.ts` `s3Slice`; `plaza.ts` `plaza(centre, stream, opts)` (the market square, 5 or 6 corners, its corners are where streets begin); `lattice.ts` `edgeCost` (water costs +∞ except along a planned deck); `field.ts` `fieldT` (how far a place is by road: the town's edge is a level line of it), `stageThreshold`; `levelset.ts` `choose`, `fillPockets`, `spanWater`; `rounded.ts` `roundSelection`, `crossingAt`; `gates.ts` `gateCount` (round(1 + 0.47·√ha)), `gatePicks`, `gatesOnBoundary`, `gatesByWater`; `bank.ts` `bankOf` (which rivers bound the stage: a river is "wide" from the town's own limit, 15 to 40 m, where the last wall reaches it and no real piece of the far bank, 7 ha and 100 m deep, would lie inside), `bridgeOf`, `quayCm`, `frontShare`, type `Bank {own, off, wet, shut, rivers, between}`; `routes.ts` `gateRoutes`, `rimAtBearing`; `join.ts` `joinCourses` (roads that run side by side become one).
- **enceinte/**: `course.ts` `layCourse(input): Course | {why}` lays the wall with gates and crossings first, then even points (`groundOf`, `slideCrossing`, `crossingsOf`, `putGate`); `trace.ts` is what it falls back to; `water.ts` `crossWater`, `squareCrossing`, `waterGates`, `bankRoute`; `strips.ts` `layStrips` (8 m inside, 15 m outside the line); `commit.ts` `commitS3Slice`, `streetCrossings`, `roadOf`. Cells: tables/data/walls.json `trace`, `gateLaw`.
- **backbone/**: `graph.ts` `mergePlan`, `foldParallel`; `stage.ts` `frameEnds`, `toEdge`, `routesFromSlice`, `S4Output.outward`.
- How many walls: tables/data/ladder.json `stageRows`; in M0 only `flatFixture(seed, opts)` in layout/src/fixtures/flat.ts reads it (`rings: 'drawn' | {walls: 1} | {walls: 2, growth}`; third number of the stream = share outside, fourth = river limit, fifth = "town between").

## S5: later stages, main roads, side streets (layout/src/growth/)

- **boundary.ts**: `stageBoundary(T, k, quotas, opts)` the stage's edge; `ribbonField` the last stage's own field, `roadOrder`, `roadWeights`, `suburbReach`; `withPins`, `placeGateVertices`; `StageBoundary {outline, lanes, loose, looseCm2, …}`.
- **mainRoads.ts**: `mainRoadsStep` → `laidOrTraced` (0: course joined to the older wall, 1: the course, 2: trace on the edge, 3: with slack) and `courses` (the roads of the stage: `attempt`/`attemptBy`, `forked`/`forkedBy`, `take`; re-draws 3), `spawnPrimaries` (which places become roads), `forkStarts`, `forkCourse`, `outsideWall` (rows, loose groups, weights outside the last wall), `unwalledLattice`, `walledField`, `beyondLongBridges`, `footOf` (45 m off a wall's foot), `commitRoads`; reasons for a road left out: invalid, outer, inner, obstacle, twin. `Way.to = {kind: 'bearing' | 'junction', …}`.
- **shared.ts**: `readNear`, `shareLine`, `jointAt`, `gatesOf`: the stretch a later wall shares with the older one; constants STEP 5 m, EYE 150 m, LEAST_RUN 100 m, LEAST_OLDER 200 m, WEDGE_LEAST 45°, four PASSES.
- **clusters.ts, wallside.ts**: loose groups and rows along the wall.
- **S5c** (side streets): `proposals.ts` `growthArea`, `deadEnd` and the features 'band', 'shore', 'reservation', 'boundary'; `legality.ts` `attempt`, `armsSquare`, `squareFoot`; `prune.ts` `pruneAndTrim`, `exitOf`, `joinEnds`, `falseCrossings`; `heading.ts`. **S5d**: `capacity.ts` `capacityCheck`, `capacityStep`, `stageReach`.

## S6 to S8: quarters, blocks

- **infill/stage.ts**: `BASE_FABRICS` (S8 reads this map, not the registry). **pipeline/base.ts**: `baseS6Input`, `growthOutlines`, `landLeftUnder`, `baseArena`, `registerBase`.
- **districts/**: `perimeter.ts` `settlementPerimeterRung`, `regionRing`; `faces.ts` `BARRIER`; `grow.ts` (`isApart`, `isAlone`); `stage.ts` (count law `N_d = round(3.5·√(ha/10))`, floors, gate wards); a quarter outside the last wall is counted beside the law.
- **infill/**: today's `bentCutFabric.ts`, `ladder.ts`; the new cutter `plan/{ladder,judge,groups,refused,edge,parts,town,write,prove}.ts`, `townStage` in write.ts is what the switch calls; M0-b-03 S13 adds `plan/fabric.ts`.

## The kernel (packages/kernel/src)

- `tx/tx.ts` one batch; `insert/insertChain.ts` (`run`, `attempt`, `inBound`, `portRoute`, `rollback`), `insert/snapRound.ts` (`portSearch`), `rewalk.ts`; `tx/relevel.ts` (`settleShapeRows`; `runsOf` and `mayLeave` on the working line only, the integration tree is older there); `faces/{loadSubdivision,net,netLand}.ts`; `index/{spatial,fresh}.ts`; `arr/{bands,booleans-buffers}`, `skeleton/`; `io/` is M0-a-15's.
- Numbers: unit 1 cm, `minEdgeCm` 25, `attractCm` 26, `minFaceAngleCdeg` 500, range 2^23 cm. A chain vertex within 26 cm of an existing vertex moves onto it; a segment that passes within 26 cm of one is routed through it; the result lies within 2·√2·26 ≈ 73.5 cm of the chain asked, both ways. A mandatory chain is refused only where no such route keeps the clearance (`E_INVARIANT`).
- `booleans` and `buffer` have ONE engine since M0-a-08 S7: no `{ by: … }` option.
- The public names are frozen in M0 (`kernel/API.md` Appendix B, `kernel/test/num/api-surface.test.ts`).

## Running a town by hand

Plain Node with the source condition: from `plat/bench`, `node --max-old-space-size=3500 --conditions=plat-source --import tsx <file.mts>`. A town: `derive('integrated'|'fusion', seed, opts)` of `plat/bench/src/fusion/runs.ts`, or `createRegistry` / `registerBase` / `run(registry, {...blueprint, seed}, {kind: 'all'}, {arenas: () => [baseArena(base)]})` of @plat/layout with FLAT_BLUEPRINT, RIVER_BLUEPRINT or `riverOn(RELIEF_60|RELIEF_3000)` of `plat/bench/src/site/fixtures.ts`. A scratch test `zz-….test.ts` beside a test's support file in a worktree of your own works well; remove it afterwards.
