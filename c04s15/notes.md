
## Hardening round S15 (lane `build/M0-c-04-fix-s15`, 2026-12-25 – 2026-12-26) — the builder's row-by-row outcome

The session's hardening round S15 of the item (Q268, Q314; J848, J855, J886, J888, J889, J897; J237 (2), J238, J264 / N-58, J290,
J263 Q1): how the land outside the last wall is shared out. Base: the integration tree at 1a18eb3a. Choices row C-0860, CLEAN-ROOM row
L-1430. LOANS: of M0-c-05 `growth/proposals.ts`, `prune.ts`, `capacity.ts`; of M0-x-04 `pipeline/base.ts`; `test/pipeline/base/table.test.ts`
(`streamKeys`); of M0-e-04 `test/districts/ribbon-towns.test.ts`. Scratch: `/home/user/maps-scratch/waves/c04s15/` (`tools/census.mts`, one
town a process; `run.sh`, `show.py`, `cmp.py`; `mutants.py`, `mut.py`).

**WHAT THE NEXT ROUND READS.** `StageBoundary` (boundary.ts), all three absent where there is none:
* `lanes`: a list of `GivenLane`, `{ line, way, kind }`, `kind` `'row'` or `'cluster'`, the rows' first; a large cluster has two that begin at one point.
* `loose`: the clusters' rings, counter-clockwise, those alone that stand (one a later road took is gone, with its lane); `looseCm2`, a field the entry does
  not name: the land of the clusters that stand, those joined to the edge by a top-up among them. S5d's quota and the option `lessCm2` read it.
* `source.from`: each node's road by its place in the list. The rows' nodes keep the road they were settled from, their value is 0.
* THE ORDER of LINE 1's roads is a function of its own, `roadOrder(leaving, old, numbers)`: places in the list, before any falls out; `roadWeights` then
  gives the weights by rank. S20 puts the bridge's road in between the two.
* The report is `GrowthStage.outside`: `fall`, `roads` by rank, `rows`, `clusters` (those a road took marked `left: 'road'`, and `fell`, why a row has none).

110. **N-110 LINE 1 — the roads that leave the last wall share the land outside unevenly: FIXED, PINNED.** `roadSources`, `roadOrder`, `roadWeights`,
    `ribbonField`'s `weights` (boundary.ts); `outsideWall` and `weightStream` (mainRoads.ts); `mainRoadsStep`'s fourth argument; `s5bStage` hands on both streams.
    **Read of the text where it was silent:** a road's land in the report is counted without the rows' nodes, which are told apart; a road's edges count as road
    whatever its weight. **Measured** (40 towns of CITY, flat and river 1 to 13, relief-60 1 to 14, drawn walls; the middle, range in brackets): the largest road
    holds 0.43 of the roads' land (0.23 to 0.66), the two largest 0.70 (0.46 to 0.92), 2 of 8 gates are bare (0 to 4); on 10 of 40 the second in rank or a later one holds
    the most, as the entry says it may. Flat CITY 3: r 0.561, eight roads, two bare, the largest 0.40; flat CITY 2: three bare, 0.47.
    **PINS:** `shares.test.ts` (the rank, the weights, the floor read again after each that falls, a shared node; the made town at two turns of the cross: 16.0, 7.5, 4.4, 2.1 and 16.3, 7.5, 4.2,
    2.1 ha; the number read by place on a list whose second road stays; 64 roads; evenly shared it is S10's ribbon to the last bit), `towns-named.test.ts`, `towns-flat`,
    `-river` and `-relief-60.test.ts` (30 towns: the earlier stages as with equal weights), `checks.ts` (the field of every ribbon of the 100-seed bar by a search written anew).
111. **N-111 LINE 2 — a suburb ends at a reach of its own from its gate: FIXED, PINNED.** `ribbonField`'s `reachesCm`, `suburbReach`. The farthest land of a road lies 1 190 m from its
    gate's node at the middle of the 40 towns, never over 1 200; without the line river CITY 4 at a share of 0.45 goes out 1 757. No town is short.
    **ONE FIGURE OF THE PIN IS NOT SO:** with 200 ha asked of the made town the fourth road ends 671 m out and not within two steps of its 812; the first three end at 1 200, 1 024 and
    900. The fourth comes to 812 at 320 ha. The test asks each at the land where it holds. **PINS:** `shares.test.ts` (30 ha: the same edge; 200 ha; the island; one road alone, capped),
    `towns-named.test.ts` (the ten towns at 0.45, 1 225 m read from the roads' first nodes outside: from the wall's own gate it is up to 1 261, for the enclosure's edge stands up to 60 m off the wall).
112. **N-112 LINE 3 — rows of plots along the last wall: FIXED, PINNED.** `wallside.ts` (`wallRows`), `outsideWall`; the loan in `proposals.ts` (`layGiven`, `S5cRecord.given`).
    The 40 towns have 97 rows, five have none, two fell to the share; 215 m long at the middle (64 to 391), 0.032 of the land asked (0 to 0.078); no lane of 84 towns refused; the
    farthest point of a lane outside the stage's edge 19 m; no lane crosses a main road. Flat CITY 3 has one row of 230 m, CITY 5 two of 85 and 280.
    **Read of the text:** good ground is asked from 10 m on; two lanes that leave one point share one T (`snapArm`), and a lane that runs across another way has an X there.
    **ONE ROW OF 97 IS NO DISTRICT'S, NOT MENDED HERE:** flat CITY 9's third, 65 m long. Beside the gate, where the strip stops at the road's corridor, its ground touches the wall's line for a few metres;
    so `grow.ts` asks 20 m of width of it (`scrapWidthCm`) and not the 10 of land that meets no wall (`apartScrapWidthCm`); it has 19.5, and the wall's strip takes it. The lane stands, the
    2 900 m² beside it stay bare. CURE, M0-e-04's: `meetsWall` counts a district only where it shares more than some 20 m with the wall's line. Pinned as it is (`towns-case.ts`).
    **PINS:** `wallside.test.ts`, `given-lanes.test.ts`, the towns.
113. **N-113 LINE 4 — loose clusters: FIXED, PINNED.** `clusters.ts` (`clusterPlan`, a row's numbers alone; `looseClusters`; `crossedClusters`; `withClusters`; `widerRibbon`, the top-up's), `lessCm2`; the
    loans: the rings in `growthArea`'s region, features and box, in the trim, in S6's input; the quota and the top-up in `capacity.ts`. The 40 towns: 270 clusters, 7 a town (4 to 8), 0.080 of the
    land asked (0.045 to 0.142), one 1.4 ha (0.4 to 4.8), 49 of them large, 203 lanes; the farthest house 1 225 m from its gate at the middle, 1 438 at most; no two nearer than 85 m.
    **What differs from the trial's file, the text ruling:** a road's suburb ends where B1 ends, also after a cluster was laid on it; the distances are read on the exact ring and not on points 10 m
    apart; 30 m from every lane given before is asked of the plots too (a cluster would have lain over another's lane); water is asked of the faces beside the nodes. A side's two parts
    overlap by a metre before the union: where they only met along the cut they came apart in the rounding (flat CITY 3). Vertices nearer than a metre are left out of a ring.
    `landCm2` is the ring's own area, the 2 or 3.5 m over the road in it: that is what is taken off the land asked and off the quota.
    The edge taken again for less land may bulge by a few metres where it is smoothed anew: river CITY 9 has a cluster 57.6 m from the edge, 60 from the one it was placed by.
    **THE THREE RULES NEVER TRIED BEFORE** (addendum (5)) each have a made case in `clusters.test.ts`: the 30 m between given lanes, the sharp corner, the lane crossed alone.
    **LEFT OUT FOR A LATER ROAD: 22 of 292** (7.5 in a hundred; the trial 4.4), at most two a town; the stage is that much short, 6 ha at most (addendum (6): accepted).
114. **N-114 A LOOSE RING IN S6 AND S8 (addendum (4)), ten towns to S8** (flat 2, 3, 4, 9, 10, river 4, 8, relief-60 3, 5, 6; S8 refused nothing, no ground left uncut). On the 40 towns every ring with a main road
    through it and plots on both hands is TWO districts (135 of 135), one on a lane, or with plots on one hand, ONE (135 of 135). The two are 0.19 to 2.6 ha each, and the road is
    the border between them: the map shows a road through a hamlet, as it would with one district, and each side is cut into blocks by itself; nothing else is seen. It is no fault, and no rule here can mend it: S6 counts them beside
    the law's number (`report.apart`). Should they be one, the cure is M0-e-04's: within a ring a merge across a street (`alone` in `grow.ts` forbids it). A ring with plots on one hand of a main
    road leaves the 3.5 m over the road open (0.05 to 0.12 ha, under the 1 000 m² of a scrap).
    Blocks: 2 to 17 a cluster, 2 to 3 on a small one. Outside the wall 20 blocks of 8 259 on the ten are over 7 000 m², the largest 10 011: 17 of them one-plot sides of clusters, which S8 does not cut across, as a row (J889).
    M0-e-06 samples the settlement's inside by `S6Output.perimeter`, which holds no ring: its receipts do not see the clusters. Named, no more.
115. **N-115 THE REFUSAL CENSUS (J264 (4), J290), 84 towns, before → after: 0 → 0.** Flat and river CITY 1 to 13, relief-60 CITY 1 to 14, relief-60 at the test size 1 to 20, flat and
    river on 240, 300 and 400 ha 1 to 4 each, drawn walls, S1 to S6. The walls and their gates are the same on all 84, and so are the count of main roads asked, the roads laid (202), `short` (2) and `unserved` (0); the older roads' and
    streets' lines are the same to 2 cm on 30 of them (a new T or X on one is laid on the lattice, and its line with it). The count of districts inside is within one of
    the law's on all 84. Families `growth.*` and the item's registers draw nothing new. No lawful input is refused; a cluster or a row that finds no place, and a lane the arrangement declines, are reported and stop nothing.
116. **N-116 the mutants: 57, 57 red**, in three mirrors (since deleted), each against the file that pins it (`mut/*.rc`, `mut/*.log` in the scratch).

    | mutant | red in |
    |---|---|
    | LINE 1: the weight for its root; the weights on the start values; later roads among the old; the number by rank; the bare part lost; the whole town's land; the picks' stream (7, the entry's) | `shares`, `towns-named` |
    | the stage hands on the picks' stream; a shared node the later road's; the block of 64 (3) | `growth`, `shares`, `towns-named` |
    | LINE 2: from the plaza; the weight for its root; one reach; along the cost; the enclosure's values lost; the cut after the threshold (6, the entry's) | `shares` |
    | no reach asked by the stage (1) | `towns-named`, river 4: 1 757 m |
    | LINE 3: the land from the row's start; on top of the share; the lane at 20 m; after the queue; streets on the lane; the chance anew; the block cut short; the first dropped; the whole town; before its gate; the drawn length (11, the entry's) | `wallside`, `given-lanes`, `towns-flat` |
    | the lane of a road along the face from the crossing; stretch 0 at the ring's first gate; a top-up's lanes (3) | `wallside`, `top-up` |
    | LINE 4: one depth; the whole range; the middle cut; the start; the lane straight; on top of the share; by the count that stand; the gap from the gate; the outline's box; the strip; the seam; the sides alike (12, the entry's) | `clusters`, `top-up`, `towns-flat` |
    | no 30 m between lanes; plots on a lane; the sharp corner; the lane crossed alone; the crossed cluster kept (5) | `clusters`, `towns-flat` |
    | the rings no edge; the trim at the outline; on the quota; the top-up's asking; the rim in the rings; a met ring left; on the water; none large by rule; the 80 m (9) | `top-up`, `clusters` |

    The strip (4k) was laid as the entry describes it, from the middle to each ring: red at `towns-flat` 1, for the edge then lies farther out than it may.
