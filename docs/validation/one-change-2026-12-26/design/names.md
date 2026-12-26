# Names that come with the one change

Held against the lists "Accepted so far" and "To rule" of one-change.md section 4. *Public* means: in the `index.ts` of the package. The kernel is not here: its 24 new names (all of the plan-first family) are in API.md, Appendix B.

## 1. Public names, new

| name | package, file | kind | what it is | on the list | proposal |
|---|---|---|---|---|---|
| `AskedDistrict` | layout, infill/bentCutFabric.ts | interface | a district as S8 hands it to its fabric with the others | accepted (plan-first family) | keep |
| `SharedRecords` | layout, infill/bentCutFabric.ts | interface | the maps and lists the districts of a run share | accepted (plan-first family) | keep |
| `BlockLand` | layout, infill/bentCutFabric.ts | interface | a further piece of land of a block, beside its one edge | accepted (plan-first family) | keep |
| `PlannedFabric` | layout, infill/plan/fabric.ts | const | the fabric `bent-cut` as S8 runs it: planned on a copy, written once | accepted (plan-first family) | keep |
| `laneFallsToAlley` | layout, infill/deepInterior.ts | function | may a back lane too wide for its block be tried as an alley in this quarter | accepted (plan-first family) | keep; it reads as a statement, which is the house's form for a yes or no |
| `stageReach` | layout, growth/capacity.ts | function | the farthest point of the land of stage k from the centre | accepted (for `stageOneReach`) | keep |
| `LongSteps` | layout, siting/types.ts | interface | the long steps of a lattice, to the second neighbours | on neither list (only the field `Lattice.long` is) | keep: it is the type of an accepted field |

`packages/site`, `packages/tables`: no public name is new (196 and 83, as before). The bench's index exports nothing.

`packages/testkit` (dev only, no product reads it): new `fuzzJudgeRegion`, `fuzzNeckCap` and *FuzzRegionJudgement* (invariants/regionJudge.ts), the judge of a region operation; `fuzzTouchMergedRelaxed` leaves. On neither list; proposal: keep, and let the old one go, since the region judge takes its place.

## 2. Public names that leave `packages/layout`

| name | why | on the list | proposal |
|---|---|---|---|
| `stageOneReach` | now `stageReach` | accepted | leaves |
| `CostField` | the type of the old wall pull's cost; its reader `costField` leaves | not named (the function is) | leaves |
| `terrainCost`, `pullAndPin`, `Pulled`, `PULL_STEPS`, `outwardNormals`, `reoffset` | the old pull of a wall onto the ground, which the laid course replaces | on no list | let them leave; rule it, because the index loses them |

## 3. The names to rule

None of them is in a package's index; a public record at most carries the field. So a better name costs no public interface.

| name | file | kind | what it is | proposal |
|---|---|---|---|---|
| `S3Slice.bank` | siting/types.ts | field | the rivers that bound the first walled stage | keep |
| `S3Slice.bankLater` | siting/types.ts | field | the rivers that bound the later walled stages | `laterBank`: a noun with its adjective before it |
| `S3Report.river` | siting/types.ts | field | what the town made of its rivers | keep |
| `CourseInput.apart` | enceinte/course.ts | field | lines the wall must stay a distance from | `clearOf`: the accepted `S6Report.apart` means something else (districts beside the count) |
| `LadderOptions.lead` | backbone/route.ts | field | the nodes of the road before this part | keep |
| `Site.land.riverLimitM` | siting/types.ts | field | the river width from which the walls stop | keep: the name of its cell |
| `Site.land.between` | siting/types.ts | field | is town to stand between two walls that end at such a river | `betweenWalls`: alone the word does not say between what; `S3Report.river.between` with it |
| `Lattice.room` | siting/types.ts | field | how far a node stands inside the line kept from a river | keep |
| `LongBridge` | growth/mainRoads.ts | interface | a bridge too long for town at its far end | keep |
| `GrowthStage.longBridges` | growth/mainRoads.ts | field | those bridges of a stage | keep |
| `RibbonField` | growth/boundary.ts | interface | the cost field of a ribbon, with the road of each node | keep |
| `GivenLane` | growth/boundary.ts | interface | a lane laid before the queue of side streets starts | keep |
| `StageBoundary.looseCm2` | growth/boundary.ts | field | the area of the loose clusters | keep: beside the accepted `loose` |
| `S5cRecord.given` | growth/proposals.ts | field | what became of the given lanes | keep: beside `GivenLane` |
| `OutsideRoad` | growth/mainRoads.ts | interface | a main road that leaves the last wall | keep |
| `OutsideReport` | growth/mainRoads.ts | interface | how the land outside was shared out | keep |
| `SharedWall` | growth/mainRoads.ts | interface | what a wall shares with the wall before it | keep |
| `GrowthStage.shared` | growth/mainRoads.ts | field | the `SharedWall` of a stage | `sharedWall`: a stage could share much |
| `SharedStretch` | growth/shared.ts | interface | one shared stretch as laid | keep |
| `Waist` | growth/shared.ts | interface | a near place too short to share | keep, internal |
| `NearReading` | growth/shared.ts | interface | where a line stands near the older wall | keep, internal |
| `JoinedLine` | enceinte/trace.ts | interface | a wall's line that runs along an older one | keep |
| the function of the width of a river (enceinte/water.ts:710) | enceinte/water.ts | function | the width of a river at a crossing | `crossingWidth`: the content scan stops the present name in a document, so it is not written here |
| `squareCrossing` | enceinte/water.ts | function | takes a long crossing the short way | keep, internal: read "to square a crossing" |
| `CourseHeld` 'slant' | enceinte/course.ts | value | a crossing left on the slant | keep: beside `SLANT_RATIO` |
| `easeWidths` | site, hydro/strategy.ts | function | eases a river's widths upstream of a growth | keep, internal to the package |
| `BANK_EASE_SHARE` | site, hydro/params.ts | const | what each bank may give up, as a share of the course | keep, internal to the package |
| `nearestReached` | growth/mainRoads.ts | function | the node of the frame, of those that can be reached, nearest to a node | `nearestEnd`: the thing is missing in the name; `ends` is what its parameter is called |
| `MainRoad.to` | growth/mainRoads.ts | field | not in the tree yet (the record has `end`) | rule it with the round that brings it, M0-c-04 S17 |

## 4. Names exported by a module and not by its package

Internal; they need no ruling but where a row of section 3 names them. *accepted* marks a name of the first list. The list is read from the files; the last column is the first sentence of the comment there, shortened.

| name | file | kind | list | what it is |
|---|---|---|---|---|
| `BAND_MOVED_TAG` | layout, enceinte/trace.ts | const |  | The stable tag of the refusal of a trace the INSERTION moved past its band |
| `BAND_SLACK_CM` | layout, enceinte/trace.ts | const |  | The second try's slack (cm) |
| `Bank` | layout, siting/bank.ts | interface |  | What the rivers that bound a stage part off |
| `BankRiver` | layout, siting/bank.ts | interface |  | One river that bounds a walled stage |
| `Banks` | layout, siting/bank.ts | interface |  | The rivers that bound the first walled stage, and those that bound the later ones |
| `Bends` | layout, siting/course.ts | interface |  | The near length (cm) and the turn-backs of a course |
| `BridgeGate` | layout, siting/bank.ts | interface |  | The bridge's gate |
| `BridgeSearch` | layout, siting/bank.ts | interface |  | What the bridge's gate is looked for with |
| `CLUSTER_DRAWS` | layout, growth/clusters.ts | const |  | (no comment) |
| `CalmOptions` | layout, siting/course.ts | interface |  | How `calmCourse` measures and searches |
| `Cluster` | layout, growth/clusters.ts | interface |  | A loose cluster, laid |
| `ClusterCells` | layout, growth/clusters.ts | interface |  | The cells of walls.json's `gateLaw` the clusters read (areas in cm², lengths in cm) |
| `ClusterKind` | layout, growth/clusters.ts | type |  | A row's kinds, a quarter each, and where each begins on its road, from the wall (cm) |
| `ClusterPlan` | layout, growth/clusters.ts | interface |  | What a row's numbers say of its cluster, the town not asked |
| `ClustersInput` | layout, growth/clusters.ts | interface |  | What `looseClusters` reads |
| `ClustersReport` | layout, growth/clusters.ts | interface |  | What the clusters' report names |
| `Course` | layout, siting/wide.ts | interface |  | A course |
| `CourseHeld` | layout, enceinte/course.ts | interface | to rule | A gate or a crossing left as it was, or one that turns outward on the finished line |
| `CourseInput` | layout, enceinte/course.ts | interface |  | What one course is laid from (cm |
| `CourseLaying` | layout, enceinte/course.ts | interface |  | One laying |
| `CourseReport` | layout, enceinte/types.ts | interface |  | How a stage's wall came by its line where a course was asked for |
| `CourseStreet` | layout, enceinte/course.ts | interface |  | A street through the wall |
| `CourseWeight` | layout, siting/course.ts | type |  | A course's weights |
| `CourseWhy` | layout, enceinte/course.ts | type |  | Why no course is given |
| `DRAW_BLOCK_PICKS` | layout, growth/mainRoads.ts | const |  | The picks a stage draws for whatever it needs (`bearingDraws`, 360 uniforms a pick) |
| `Furlongs` | layout, siting/land.ts | interface |  | The furlongs of a frame |
| `GATE_CLEAR_CM` | layout, siting/gates.ts | const |  | A gate stands farther than this (cm) from every planned shore |
| `GATE_OFF_ROUTE_CM` | layout, siting/slice.ts | const |  | How far from its route's lattice edge a gate's new point may stand (cm |
| `GatePlan` | layout, growth/boundary.ts | interface |  | Where each crossing's gate vertex stands on its way |
| `GivenLane` | layout, growth/boundary.ts | interface | to rule | A lane S5c lays before its queue starts |
| `HeightGrid` | layout, enceinte/course.ts | interface |  | The part of a terrain `heightAt` reads |
| `JoinOptions` | layout, siting/join.ts | interface |  | What `joinCourses` reads besides the courses |
| `JoinedLine` | layout, enceinte/trace.ts | interface | to rule | A later wall's laid line that runs along an older wall's |
| `JointGround` | layout, growth/shared.ts | interface |  | What the joints of a shared line keep clear of |
| `LaidLine` | layout, enceinte/types.ts | interface |  | A line `layCourse` laid, as the trace takes it |
| `LandFactor` | layout, siting/land.ts | type |  | The factor of an edge between two points |
| `LayOptions` | layout, siting/course.ts | interface |  | What `layCourses` reads besides the routes |
| `LongBridge` | layout, growth/mainRoads.ts | interface | to rule | A standing road's bridge over a river that bounds the walls, too long for the last stage to take land at its far end |
| `Loop` | layout, enceinte/plane.ts | interface |  | A closed line read by arc length |
| `LooseRun` | layout, enceinte/types.ts | interface |  | One run of a setback line with the same L1 face on both sides |
| `MainRoadCandidate` | layout, growth/mainRoads.ts | interface |  | A place a spawned road may leave the stage at |
| `NEAR_ARC_CM` | layout, siting/course.ts | const |  | Two points of a course count as near one another only when they lie farther apart than this along it (cm) |
| `NearReading` | layout, growth/shared.ts | interface | to rule | Where a line stands near the older wall (`readNear`) |
| `OWN_CROSSING_CM` | layout, enceinte/commit.ts | const |  | A street's crossing of the wall counts as its gate's this near the gate's point (cm) |
| `OutlineOf` | layout, growth/boundary.ts | interface |  | What `townOutline` reads beside the last stage's edge |
| `OutsideReport` | layout, growth/mainRoads.ts | interface | to rule | How a ribbon's land was shared out |
| `OutsideRoad` | layout, growth/mainRoads.ts | interface | to rule | A main road that leaves the last wall, in the order the roads take the land outside |
| `OutwardCourse` | layout, backbone/stage.ts | interface |  | The outward course S4 committed for a gate, on S3's lattice (c-03 S7) |
| `OutwardSearch` | layout, siting/routes.ts | interface |  | An outward A*'s heuristic and the count of the nodes it has labelled (route.nodes' charge, §5.1 (5), C-0085) |
| `PARTS` | layout, infill/plan/parts.ts | const |  | The kernel's functions a plan runs on |
| `RADIUS_DEARER` | layout, siting/routes.ts | const |  | How much dearer a metre of straight distance the way along the radius may be than the cheapest way out |
| `RADIUS_ROOM_CM` | layout, siting/routes.ts | const |  | The open ground (cm) a road needs beyond its pick to go on along its radius |
| `ROW_DRAWS` | layout, growth/wallside.ts | const |  | The rows' block of numbers |
| `RibbonField` | layout, growth/boundary.ts | interface | to rule | A ribbon's own field, with the road each node was settled from |
| `RiverReport` | layout, siting/bank.ts | interface |  | The slice's rivers as reported (`S3Report.river`) |
| `RiverRole` | layout, siting/bank.ts | type |  | What a river is to the town |
| `RoadDest` | layout, growth/mainRoads.ts | type |  | How a road may meet its stage's outline |
| `RowCells` | layout, growth/wallside.ts | interface |  | The four cells of walls.json's `gateLaw` the rows read (cm) |
| `RowsInput` | layout, growth/wallside.ts | interface |  | What `wallRows` reads |
| `RowsReport` | layout, growth/wallside.ts | interface |  | What the rows' report names |
| `SLANT_RATIO` | layout, enceinte/water.ts | const |  | A crossing is at most this many times as long as the river is wide at it |
| `STEEP` | layout, growth/wallside.ts | const |  | The steepest ground built on outside the wall (rise over run) |
| `STREET_REACH_CM` | layout, enceinte/commit.ts | const |  | How far each way of its gate a street's line reaches at the least (cm) |
| `SharedLine` | layout, growth/shared.ts | type |  | A later line joined to the older wall, or why it is not |
| `SharedStretch` | layout, growth/shared.ts | interface | to rule | One shared stretch as laid |
| `SharedWall` | layout, growth/mainRoads.ts | interface | to rule | What a walled stage's wall shares with the wall before it, where the stage's edge or its wall comes nearer to that wall than `gateLaw.wallsApartM` |
| `ShoreWalk` | layout, enceinte/water.ts | interface |  | One end's walk along its bank |
| `SidePlan` | layout, growth/clusters.ts | interface |  | One side of a cluster |
| `SquareInput` | layout, enceinte/water.ts | interface |  | What a crossing is squared by, besides the line and the water |
| `Squared` | layout, enceinte/water.ts | interface |  | The line with one crossing squared |
| `StepFactor` | layout, siting/wide.ts | type |  | The factor on the lattice's own cost of the short edge `e` from `u` to `v` |
| `StreetLine` | layout, growth/proposals.ts | interface |  | A street's line as the arena holds it, read from its origin |
| `TURN_ABOUT` | layout, enceinte/water.ts | const |  | The points a long chord may be turned about, as shares of it from its entry, in the order they are tried |
| `TURN_PRICE_CM` | layout, siting/course.ts | const |  | The first price of a turn-back |
| `TurnSearch` | layout, siting/course.ts | interface |  | What a search over (node, direction) states joins |
| `Waist` | layout, growth/shared.ts | interface | to rule | A near place too short to share |
| `WallRow` | layout, growth/wallside.ts | interface |  | One row of plots |
| `alongRadius` | layout, siting/routes.ts | function |  | §4.2 S3 (4)'s bearing of a pick that asked for none |
| `bandMoved` | layout, enceinte/trace.ts | function |  | Was the trace refused because the insertion moved it past its band (`BAND_MOVED_TAG`), and for nothing else |
| `bankOf` | layout, siting/bank.ts | function |  | The rivers that bound the town's walled stages (see above) |
| `bearingDraws` | layout, siting/gates.ts | function |  | One pick's draws |
| `bendsOf` | layout, siting/course.ts | function |  | The measure of the course through `points` |
| `bridgeOf` | layout, siting/bank.ts | function |  | The gate a town has at its bridge (§4.2 S3 (4), (5) |
| `calmCourse` | layout, siting/course.ts | function |  | The course `part` (lattice nodes) laid again under `weight` where it comes near itself, turns back or has nodes `amiss`, its ends kept |
| `chordInWater` | layout, enceinte/water.ts | function |  | Does the chord ab keep inside the water (N-10, exact) |
| `clearPoint` | layout, siting/gates.ts | function |  | The point a gate too near a shore moves to (§4.2 S3 (7), (9) |
| `clusterPlan` | layout, growth/clusters.ts | function |  | The cluster of a row's 26 numbers |
| `cosFloorOf` | layout, enceinte/pull.ts | function |  | The cosine of the simplify's angle floor (centidegrees) |
| `costAlong` | layout, siting/wide.ts | function |  | The lattice's own cost along a course's short steps |
| `costToGo` | layout, siting/wide.ts | function |  | What the way from each node to `to` costs over all steps under `factor` |
| `courseCells` | layout, enceinte/trace.ts | function |  | The numbers of walls.json's trace row the course is laid by (cm, m, ratios), as `layCourse` takes them |
| `courseInputOf` | layout, enceinte/commit.ts | function |  | What stage 1's course is laid from |
| `crossedClusters` | layout, growth/clusters.ts | function |  | The clusters with those marked that a main road laid since passes within `PASSED_CM` of, or whose lane it meets |
| `crossingPoint` | layout, siting/levelset.ts | function |  | Where the contour crosses the lattice edge from the chosen node u to the unchosen node v, snapped (§3.2 (7)) |
| `directionOf` | layout, siting/wide.ts | function |  | The direction (0 … 5) in which `v` neighbours `u` on the lattice, −1 where it does not |
| `distance` | layout, siting/wide.ts | function |  | The straight distance between two points (cm) |
| `edgeLength` | layout, districts/faces.ts | function |  | An edge's length (cm), from its half-edge |
| `even` | layout, growth/wallside.ts | function |  | Between the two ends of a cell's pair, at the uniform `u` |
| `faceLine` | layout, growth/wallside.ts | function |  | The wall's ring, counter-clockwise, each vertex moved outward along its corner's bisector so far that both its sides move by `cm` |
| `faceOf` | layout, enceinte/water.ts | function |  | The water face a crossing lies on |
| `falseCrossings` | layout, growth/proposals.ts | function |  | The crossings that are none |
| `forkCourse` | layout, growth/mainRoads.ts | function | accepted | The least-cost course from any of `starts`, each at its price, to the node `to`, over the lattice's twelve steps under `factor`, which is 1 or more |
| `frameEnds` | layout, backbone/stage.ts | function | accepted | The places where a road that comes from `prev` to its last lattice node `last` may end at the frame, the first choice first (c-03 S7) |
| `frontOf` | layout, siting/bank.ts | const |  | The front nodes of a level set taken on `view` |
| `frontShare` | layout, siting/bank.ts | function |  | The share of a contour's length that runs along the river front |
| `gatesByWater` | layout, siting/bank.ts | function |  | §4.2 S3 (4)'s fewer gates by the water |
| `gatesOf` | layout, growth/shared.ts | function |  | A wall's main gates in the order given |
| `heightAt` | layout, enceinte/course.ts | function |  | The ground's height in metres at a point |
| `isClosed` | layout, siting/rounded.ts | function |  | Is the node closed to a walled stage |
| `isLong` | layout, enceinte/water.ts | function |  | Is the crossing a chord longer than `SLANT_RATIO` times the river's width at it |
| `joinCourses` | layout, siting/join.ts | function |  | The gate routes with every later course joined to the earlier ones it meets (see above), and the gates with their places in them |
| `joinEnds` | layout, growth/proposals.ts | function |  | The ends that are none |
| `joinMeetings` | layout, backbone/graph.ts | function |  | The routes with a common point wherever two of them meet (c-03 S8 |
| `laidPoints` | layout, siting/wide.ts | function |  | The points of a course as it will lie |
| `landLattice` | layout, siting/bank.ts | function |  | The lattice as the roads to the land gates have it |
| `lastFront` | layout, siting/bank.ts | function |  | The last walled stage as the terrain alone lays it |
| `lastWalled` | layout, siting/bank.ts | function |  | The number (1 …) of the last walled stage |
| `layCourse` | layout, enceinte/course.ts | function |  | The course of a wall (see the module comment) |
| `layCourses` | layout, siting/course.ts | function |  | The gate routes in the courses S4 commits (§4.2 S3 (7)), and the gates with their places in them |
| `leastCourse` | layout, siting/wide.ts | function |  | The least-cost course from any of `from` to any of `to`, by heap A* with the consistent bound `h`, which is asked once for each label … |
| `leastPerCm` | layout, siting/wide.ts | function |  | The least any step, short or long, costs per cm |
| `longSteps` | layout, siting/wide.ts | function |  | The long steps of a lattice |
| `loopOf` | layout, enceinte/plane.ts | function |  | (no comment) |
| `looseClusters` | layout, growth/clusters.ts | function |  | The loose clusters of a stage (see the header) |
| `meetAgain` | layout, siting/course.ts | function |  | How many pairs of `routes` meet, part and meet again |
| `meetsFace` | layout, siting/lattice.ts | function |  | Does the segment ab meet this one water face of the lattice's |
| `movedBank` | layout, siting/bank.ts | function |  | The bank with its distances read again on the lattice whose points `straighten` has moved from those of `solvedOn` |
| `movedOutline` | layout, siting/levelset.ts | function |  | The outline of `set` with its vertex at `from` moved to `to`, or null where the ring so made does not hold what the outline holds |
| `nearShore` | layout, siting/lattice.ts | function |  | Does the point stand within `cm` of the line of a water face of the lattice's stored costs, on either side of it (§4.2 S3 (7) |
| `nearestReached` | layout, growth/mainRoads.ts | function | to rule | The node of the frame a fork is led to |
| `nodeFinder` | layout, growth/wallside.ts | function |  | The lattice node nearest a point, within one spacing or two of it |
| `offOf` | layout, siting/bank.ts | function |  | Each node's distance to the nearest side of the ring (cm) |
| `onWay` | layout, growth/wallside.ts | function |  | The point of a way nearest `p`, and how far it is (cm) |
| `outwardHeuristic` | layout, siting/routes.ts | function |  | The outward A*'s heuristic |
| `partsOfBatch` | layout, enceinte/commit.ts | function |  | A kernel whose batches are parts of one batch already open, `o` its overlay |
| `placeInList` | layout, growth/wallside.ts | function |  | Which course of the list comes first within two lattice steps of `p`, by its place |
| `placeInOrder` | layout, fields/cuts.ts | function | accepted | A quarter's place in the order of its town's quarters (§4.5), in [0, 1]: the share of the quarters' land that is poorer than it |
| `planGates` | layout, growth/boundary.ts | function | accepted | Where the gate vertices stand |
| `pointOn` | layout, enceinte/plane.ts | const |  | The point of the segment ab at the share t of its way |
| `quarterOrder` | layout, fields/cuts.ts | function |  | The record of the town's quarters beside the cuts they were taken with |
| `quayCm` | layout, siting/bank.ts | function |  | How far (cm) the line of walled stage k keeps from a river that bounds it |
| `readNear` | layout, growth/shared.ts | function |  | Where the closed `line` stands nearer than `nearCm` to the older wall's closed line `older`, whose gates are `olderGates` (none |
| `ribbonField` | layout, growth/boundary.ts | function |  | The field an unwalled stage outside a wall takes its land by (§4.4 S5a |
| `rimByGround` | layout, backbone/stage.ts | function |  | The rim node nearest to the node `end` among those that the ground alone reaches from `from` (c-03 S7) |
| `rimNodes` | layout, siting/routes.ts | function |  | The frame's rim nodes in lattice order |
| `ringDist2` | layout, districts/seeds.ts | function |  | The squared distance of a point to a closed ring's edges (siting's `distToSegment2` per side) |
| the function at enceinte/water.ts:710 | layout, enceinte/water.ts | function | to rule | the width of a river at a crossing (cm); its name is not written, see section 3 |
| `roadOrder` | layout, growth/boundary.ts | function |  | The roads that leave the last wall in the order they take its land in, before any of them falls out |
| `roadSources` | layout, growth/boundary.ts | function |  | The nodes the roads leave `enclosure` by (§4.4 S5a), each with its road's place in the list |
| `roadWeights` | layout, growth/boundary.ts | function |  | The weight of each of `n` roads by its rank |
| `roundOf` | layout, enceinte/plane.ts | function |  | s brought into [0, length) |
| `setAsked` | layout, growth/boundary.ts | function | accepted | What `levelSet` is asked for a boundary beside its field, its threshold and its pins |
| `settleChord` | layout, enceinte/water.ts | function |  | A chord's banks settled on the existing vertices (see the module comment) |
| `shareLine` | layout, growth/shared.ts | function |  | The later line `line` joined to the older wall `older` along each of its near stretches that lies beside a shared one of the stage's edge … |
| `shutAt` | layout, siting/wide.ts | function |  | The factor that closes every node marked in `closed` |
| `sideWeights` | layout, growth/clusters.ts | function |  | The weight of each side of the town from its numbers |
| `squareCrossing` | layout, enceinte/water.ts | function | to rule | A long crossing (`isLong`) taken the short way |
| `stepCost` | layout, siting/wide.ts | function |  | The cost of step `k` from `u` under `factor` |
| `stepEdge` | layout, siting/wide.ts | function |  | The graph edge of a short step of a course |
| `stepEnd` | layout, siting/wide.ts | function |  | The node step `k` leads to from `u`, −1 for none |
| `stepsOf` | layout, siting/wide.ts | function |  | How many steps leave a node |
| `straighten` | layout, siting/wide.ts | function |  | The lattice with the middle nodes of the routes' long steps laid onto the middles of their lines, in the routes' ordinal order, each test read on … |
| `streetAbout` | layout, enceinte/commit.ts | function |  | The part of a street from the last point `STREET_REACH_CM` or more before its side `side` to the first so far after it |
| `streetCrossings` | layout, enceinte/commit.ts | function |  | Where a street passes from one side of a closed line to the other, in its order |
| `streetLine` | layout, growth/proposals.ts | function |  | The arena's run of a street, read from the street's origin (a chain's run order is the arena's, not the insert's) |
| `suburbReach` | layout, growth/boundary.ts | function |  | How far from its gate a road's land may lie (whole cm) |
| `thereAndBack` | layout, enceinte/plane.ts | function |  | An open line as a closed ring that runs there and back over it |
| `thinned` | layout, enceinte/rungs.ts | function |  | The ring with each point nearer than the attraction distance to the one kept before it dropped, never a pin |
| `toEdge` | layout, backbone/stage.ts | function | accepted | A road that has come to the map's edge leaves the map there (c-03 S7) |
| `townOutline` | layout, growth/boundary.ts | function |  | The outline of a town with land outside its last wall |
| `trueMiddles` | layout, siting/wide.ts | function |  | Those of `middles` that still are middle nodes of long steps along `nodes` |
| `turnCourse` | layout, siting/course.ts | function |  | The least-cost course over (node, direction of arrival) states, by heap A* with the exact cost to go without turns as its bound |
| `underFloor` | layout, infill/plan/judge.ts | function |  | Is a child of a cut under the class floor |
| `wallRows` | layout, growth/wallside.ts | function |  | The rows of a town (see the header) |
| `walledView` | layout, siting/bank.ts | function |  | The lattice as a walled stage behind `quay` cm of quay sees it |
| `wayThrough` | layout, enceinte/strips.ts | function |  | The run of the arena's way chain through the vertex at q (the first way, in arena order, one of whose runs has it INSIDE), or null |
| `weightStream` | layout, growth/mainRoads.ts | function |  | The stream the land outside the last wall is shared by, outside the pipeline's runner |
| `widerRibbon` | layout, growth/clusters.ts | function |  | The boundary a ribbon's top-up made anew, with what `b`, the one before it, says of itself |
| `withClusters` | layout, growth/clusters.ts | function |  | A boundary with the lanes and the clusters that stand |
| `withGatesAt` | layout, siting/slice.ts | function |  | The slice with its gates at `points`, one a gate in the gates' order (§4.2 S3 (7), §4.4 S5a *Trace*: the wall's course moves a gate along its route |
| `written` | layout, siting/wide.ts | function |  | The course that takes `steps` (from node, step number) to `end`, written as short steps |
| `BANK_EASE_SHARE` | site, hydro/params.ts | const | to rule | The easing of a growth in the river's width (hardening round S6, Q281 |
| `MENDED` | site, water/polygons.ts | const |  | The `fallbacks` text that opens the second entry of a body whose kernel's rings were mended (`mendedRings`), the steps that changed it following |
| `NEEDLE_COS` | site, water/offset.ts | const |  | cos 30°: a ring vertex whose two edges meet at a sharper angle is a needle |
| `OVERLAY_REACH_CM` | site, water/polygons.ts | const |  | How far the kernel's overlay may leave a clipped or subtracted vertex beside the line it was cut on (cm) |
| `dropFolds` | site, water/polygons.ts | function |  | A ring with every fold dropped, again until none |
| `dropJogs` | site, water/polygons.ts | function |  | A ring with every jog dropped, again until none (each pass but the last drops a vertex, so at most the ring's length of them) |
| `easeWidths` | site, hydro/strategy.ts | function | to rule | A width profile eased upstream of its growths |
| `edgeRings` | site, water/polygons.ts | function |  | The kernel's rings with every vertex within OVERLAY_REACH_CM of a side of the arena, inside it or outside, moved onto that side, square to it, and … |
| `mendStep` | site, water/polygons.ts | function |  | Step 1 of the rung (`mendedRings`) on a body's rings |
| `mendedRings` | site, water/polygons.ts | function |  | The rung after `provedRings`' refusal of the kernel's rings, for the causes `near-touch` and `meets an earlier body` alone |
| `nearMiddles` | site, water/offset.ts | function |  | The ring's near pairs as `clearRing` measures them |
| `provedOnEdge` | site, water/polygons.ts | function |  | The kernel's rings proved (`provedRings`) with their clipped vertices on the arena's edge (`edgeRings`), or, where that is refused, as the overlay … |
| `squareTips` | site, water/polygons.ts | function |  | A ring with each water tip under 1° between a bank and the arena's edge cut off where it is TIP_CUT_CM deep |
| `throughWater` | site, water/polygons.ts | function |  | Does a segment with both ends on an earlier ring run through that body's water — its middle inside it, farther from its rings than the overlay's reach |
| `tipsCut` | site, water/polygons.ts | function |  | A body's rings with their tips cut (`squareTips`), where the cut rings pass the proofs |
| `weldRing` | site, water/polygons.ts | function |  | A ring with each vertex off the arena's edge that lies within OVERLAY_REACH_CM of an earlier ring, and not within FIXED_BAND_CM of it, drawn onto … |
| `LandPiece` | bench, fusion/measure.ts | interface |  | a piece of a block's land with its own road edge |
| `landPieces` | bench, fusion/measure.ts | function |  | the land of a block, piece by piece |

Gone from their modules: `CostField` (enceinte/types.ts), `PULL_STEPS` (enceinte/pull.ts), `Pulled` (enceinte/pull.ts), `outwardNormals` (enceinte/pull.ts), `pullAndPin` (enceinte/pull.ts), `reoffset` (enceinte/rungs.ts), `sideTouchesLine` (enceinte/plane.ts), `sidesTouch` (enceinte/plane.ts), `smoothKeptSimple` (enceinte/pull.ts), `stageOneReach` (growth/capacity.ts), `terrainCost` (enceinte/pull.ts), `touchPairs` (enceinte/plane.ts), `untangle` (enceinte/pull.ts), `contextOf` (bentcut/signature.ts), `kerbFaceOf` (bentcut/signature.ts).
