# The session's sixth batch of small edits (lane `session/s1-speed-1`, 2026-12-22): the towns by the water, the same map

Three edits that read less and answer the same (queue row Q240). **Nothing may move:** no stage root, record, report, digest, golden, refusal, warning or exported folder index. "Red" means: the
named mutant, tried in a mirror, makes the pin fail. Base: `claude/youthful-rubin-nvkvm0` @ 0222a6f4 or later. It waits for nothing. One build seat makes the edits, one independent seat checks them.

## Why

A town with a river or a sea spends most of its first stage asking, for every cell of the resource grid, which ground face holds the cell's centre; each question walks the whole ring of every water
face its point falls in the box of. On the hill town that is slowest the lattice of the wall's stage then tests every edge against every side of the shore. Profiled on 0222a6f4 with the production bundle
(CITY, the profiler on, a busy box: read the shares, not the seconds; `tree.mjs` in this folder reads a profile written by the driver named below):

| town | S1 whole | of it `waterMask` | S3 outside the wall | of it `buildLattice` → `edgeCost` |
|---|---|---|---|---|
| relief-60 seed 1 | 28.4 s | **22.0 s** | 18.9 s | **17.8 s** |
| relief-60 seed 2 | 6.2 s | **4.3 s** | 0.8 s | 0.3 s |
| relief-3000 seed 1 | 3.4 s | **2.0 s** | 0.5 s | – |

On relief-60 seed 1 `outfalls` spends 1.6 s more in the same way, 1.3 of it in `insideRings`.

| # | item | file | the edit | the pin | the mutants that must be red |
|---|---|---|---|---|---|
| 1 | M0-x-04 | packages/layout/src/pipeline/base.ts, `waterMask` | the centres of one row of cells share one y. Walk each L0 face a water body owns ONCE (`faceWalk`, outer ring and holes), list its edges by the rows of cells their heights span, and decide each centre from its own row's edges alone: strictly inside a water face → WATER_CELL; on an edge or a vertex of a water face, and everywhere else → as today. The test stays exact (`orient2d`, the half-open rule in y for the crossings, a horizontal edge read as "on the edge" along its length). A file-local function; no new file, no export, no change to the kernel | equal arrays to the present function, kept in the test as the oracle, over: the item's own fixtures with water; a lake with an island; two bodies that share an edge (a centre ON the shared edge is land today: it stays land); a centre on a vertex, on a slanted edge, on a horizontal edge, level with a vertex and right of it; a body whose face no cell centre falls in; no body at all (`undefined`). COUNT: no call of `pointLocate` from `waterMask`, and one walk a face for the whole grid | the crossing rule closed at both ends (a vertex level with a centre counted twice); a hole's edges left out (the island turns to water); a centre on an edge read as water; the last row of an edge's span left out |
| 2 | M0-c-01 | packages/layout/src/siting/lattice.ts, `edgeCost` and the loop of `buildLattice` that calls it | a ring that `buildLattice` tests its edges against (each water face, each reservation) gets its sides listed by rows of height once; an edge then reads the sides of its own rows in place of every side: for the two "inside" tests the sides whose heights span the end's y, for the "meets" test the sides of the rows between its two ends. The tests on a side are the present ones (`orient2d` through `insideRing`'s rule, `segmentsMeet`), so the answer is the same yes or no. `edgeCost` without the prepared rings (any other caller) stays as it is | every weight, length, `passable` flag and `minCostPerCm` of the lattice equal to the present function's, kept in the test as the oracle: over the item's fixtures, a hand site whose shore has a horizontal side, a spike narrower than a lattice edge, a side longer than ten edges, a reservation inside the frame, an edge that ends on the shore, one that touches a shore vertex. COUNT: sides tested for the relief-60 seed 1 site at the test size: under a twentieth of today's | the edge's upper row left out; the row index taken from the edge's first end alone; the "on the ring" answer of an end dropped (`onRing` false); a horizontal side left out of the rows |
| 3 | M0-e-03 | packages/site/src/water/outfalls.ts, the loop that fills `bodyOf` | the same reading: a body's sides listed by the rows of the hydrology grid once, each cell centre decided from its row's sides with the present expressions of `insideRings` (plain doubles, the same order of operations, `o === 0` read the same way), in body order as today. `insideRings` itself and its other callers stay as they are | `bodyOf` read through the present outcome: `outfalls` equal to the present function's, kept in the test as the oracle, on the item's fixtures, with two bodies one over the other (the first in body order wins), with a hole, with a cell centre on a side (outside today) and level with a vertex. COUNT: no call of `insideRings` from that loop | the half-open rule turned (`>=` for `>`); the hole's ring left out; the later body winning; the row of a side's upper end left out |

## What the check seat repeats: the same map

```
bash docs/validation/s5-s4-speed-2026-12-22/proto/roots.sh <base plat dir> <tree's plat dir> <scratch dir>
bash docs/validation/s5-s4-speed-2026-12-22/proto/roots.sh <base plat dir> <tree's plat dir> <scratch dir> relief-60:1 relief-60:2 relief-3000:1 river:1     # with LAST=S5 before `bash`
```

The first must print `38 and 38 of 38 towns run; 0 differ`, the second `4 and 4 of 4 towns run; 0 differ`; both exit 0. The driver (`proto/drv.ts`, bundled by `proto/build.mjs`) prints a town's stage times: the notes give S1 and S3 of these four towns
before and after, each the median of three runs with nothing else running. **Speed is pinned by counts, never by a clock** (C-0047), and equal towns do not replace the pins: one form of another edit of
the speed trial gave 38 equal towns and was wrong.

NEAR (from plat/): `packages/layout/test/pipeline packages/layout/test/siting packages/layout/test/backbone packages/site/test/water`

CHECKER: the stronger seat (stage source changes). NOT ITS OWN: any other file under src/ — geom.ts, levelset.ts and field.ts of siting/ are in another batch's hands (session/s5-speed-1), base.ts outside `waterMask` is in
M0-x-04's own round S4 —, any folder's index, every golden and summary. A refusal that comes or goes is a shift: stop and report it.

Provenance: one row in plat/CLEAN-ROOM.md for the lane, naming this file as the managing session's own; one choices row for the three edits together (what each rests on: a water face's walk holds every L0 edge a centre
inside it can lie on; a ring is not edited after `buildLattice` has listed it). Landed records: M0-x-04, M0-c-01, M0-e-03, re-landed under the lane by the managing session, after M0-x-04's round S4.
