# seams-4: one wall or two, and how far apart (child GH, 2026-12-23)

Base 5a0b6558; `seams-4a.diff` also applies on seams-1.

## (a) dark
| what | item |
|---|---|
| concerns.json 93 `site.land`, 94 `stages.walls` (both cap `default`, not rerollable), registry version 2, ids.ts generated, registry.snapshot.json, registry.test.ts | M0-d-01 |
| ladder.json CITY `stageRows.oneWallShare` 0.3333333333333333 (the double 1/3) and `stageRows.wallGrowth` [2, 5]; golden hash; `StageRowRef`; ladder.test.ts | M0-s-02 |
| fixtures/flat.ts: `rings`, `drawRings`, `ringStages`; test/siting/rings.test.ts | M0-c-01 |
| pipeline/base.ts: `BaseBlueprint.rings` | M0-x-04 |
| bench fusion/runs.ts `FixtureSize.rings`; bench determinism/spike.ts `SpikeSize.rings` (not in the JSON size file of a cross-host fixture) | the two benches' items |
| testkit baselines/denylist-allow.json: 35 words | the scanner's |
| docs/ARCHITECTURE.md §6.1: `seams-4-architecture.json`, one replacement | the managing seat |

**The draw.** `drawRings(townKey, rows)`: stream (town key, S2, 94), first uniform under `oneWallShare` = one wall, second gives growth lo + (hi - lo) x u, always both taken. Seeds 1 to 8: 2.0785, one, 4.0348, one, one, 4.1825, 4.0456, 2.1362. FR can hold its joint tree against these.

**Which key.** The fixture's own, `entityKey(seedKey(seed), [0, 0], GROUND_KEY)`, in a run too: `baseSite` takes the fixture's land. So a bare fixture and a run of one seed have the same walls, and a re-roll of a stage does not change them.

**No map moves.** Three small flat and three small river towns, S1 to S6: equal arena digests before and after. `tables.hash` moves.

## (b) the switch: `seams-4b.diff`, base 2d9b3dad WITH seams-7.diff on it

`rings` absent now reads 'drawn'. `{ walls: 2, growth: 1.6 }` gives the land of the old row to the last bit at every size a test uses (3, 6, 12, 20, 30, 40, 50, 60, 90, 160, 220 ha), so a test that asks for it keeps its old town.

| file | what it needs | item |
|---|---|---|
| src/fixtures/flat.ts, test/siting/{rings,fixture,levelset,field}.test.ts | the default; four tests read the town's own land and gates in place of 137.5 ha and seven | M0-c-01 |
| src/pipeline/base.ts (a comment), test/pipeline/base/run.test.ts | the test size: at 30 ha a smaller first wall grows no side street | M0-x-04 |
| test/growth/s5ab/{sitefix.ts, growth, held-unit, boundary}.test.ts | a second wall, a third stage, refusals found at the second wall (site, held, held-coarse, q173 read sitefix.ts) | M0-c-04 |
| test/growth/s5cd/{support.ts, through.ts, capacity, prune, trim}.test.ts | a third stage | M0-c-05 |
| test/enceinte/{bend, commit, corridor, strips, q173sites, s5seeds, s3seeds}.test.ts | stage 2's strips and water gates; refusals found on first walls of 0.55; a town that overfills its frame | M0-c-02 |
| testkit src/edge/{chain,rows}.ts | the matrix' frames plant at stages 2 and 3; on 6 ha a growth of 5 leaves 1.2 ha | M0-x-06 |
| testkit src/ladders/support.ts | rungs forced at stage 3 | M0-x-05 |
| bench determinism: src/spike.ts (a comment), src/stages.ts, src/sizes/test.json, test/support.ts, stages.test.ts | the size file takes `rings`; on 12 ha a smaller first wall grows no side street, and the pair's re-draw of S5 then moves nothing | M0-d-09 |
| bench fusion: src/runs.ts (a comment), test/support.ts, stagework.test.ts | the test size, for the same reason; stagework compares with the harness, whose sizes name no walls, so it stays on the drawn ones | M0-c-06 |
| bench site: src/fixtures.ts | the test size | M0-e-06 |
| testkit test/layout/growth-s5cd/{bar.ts, derivation-unit.test.ts} | the bar asked for stages 1, 2, 3: a town with one wall has two | M0-c-05 |

**Places the option does not reach**
- the command lines of bench (`--frame-ha`, `--walled-ha`: fusion, fusion-ng, profile): they take the drawn rings, as a town does. A probe on the old land needs a new flag.
- the edge matrix and the ladders no longer see a drawn town, by the choice above; runBase on the plain blueprints does.

**The reach of the stand-in ramp (ruled 12:08Z), in the patch.** `stageReach(state, k)` takes the place of `stageOneReach` (choices row C-0576, its number is yours): S5d reads it at its own stage, bench's fusion S8 at the last walled stage.
- S5d's half moves no arena: S5's root is equal on flat 1, 2, 3, 4, 5 and 7 (no top-up on any). It holds because M0's demand is the stand-in, spread over the bands as the land is. With a demand BY BAND from a caller the shortfall is counted band by band and would move.
- bench's fusion S8, bands before and after:

| town | walls | faces | at value 0 before, after | moved |
|---|---|---|---|---|
| flat 2, 4, 5 | one | 36, 37, 37 | none | none |
| flat 1 | two | 29 | 12, 0 | stage 1: 4 comfortable to prosperous, 1 modest to comfortable; stage 2: 6 squalid to modest, 6 squalid to comfortable, 4 modest to comfortable |
| flat 3 | two | 32 | 21, 0 | stage 1: 4 comfortable to prosperous; stage 2: 16 squalid to comfortable, 6 squalid to modest, 1 modest to comfortable |
| flat 7 | two | 32 | 19, 0 | stage 1: 5 comfortable to prosperous; stage 2: 14 squalid to comfortable, 5 squalid to modest, 1 poor and 2 modest to comfortable |

- What it costs: no face of the six is squalid or poor any more, where C-0034 wanted the infill tried at EVERY band. In towns with one wall it was so before too.
- Outside the last wall the ramp says little: a face there runs on to the frame and its centroid with it.

**The share outside (child FR's K/seams-k.diff, its live half), in the patch.** `stages.rings` draws a third number, after the two that stood: `outsideShare` [0.05, 0.30] (J884) of ladder.json's CITY. The walls of seeds 1 to 8 stand where they stood and the walled land does not move; `rings` given by hand without `outside` keeps 0.12, so every test that asks for the old split still has its old town. §6.1's row and concerns.json say three uniforms. The determinism bench's size file takes `outside` too. FR's hunks went in as they were; mine are the size file, its test and two comments.
Run with it: siting, s5ab growth, boundary, spawn, stage1, s5cd capacity, city, prune, districts/stage and testkit's bar-1: 281 of 299 green, the 18 red ones all on the list of named towns; tables, kernel's registry and rng tests, rings, fixture and the size file 399 of 399. Whole type check, lint and scan clean.

**Runs, with the rings drawn, before the two pieces above.** Layout: siting, growth, enceinte, backbone, districts, pipeline, but for the files below. Testkit: ladders rungs (four files), layout, edge/repins. Bench: site, fusion, fusion-ng, determinism, plan-first, ladder-coverage. The last run: 366 of 373 green; one of the seven was mended after it (stagework, 6 of 6), the other six are on the list of named towns. Types, lint and the word scan are clean.
**Not run on this patch.** layout: held, held-coarse, site, q173 (growth/s5ab), q173sites, s5seeds, s3seeds (enceinte): they ask for the old split and get the old land to the last bit. growth/s5ab/bar-1 (flat CITY with the drawn rings): stopped unfinished, so NOBODY HAS SEEN IT. testkit: the edge matrix whole, crosshost, constructive, oracles, ladders/coverage, lifecycle and chain. testkit kernel/dmath.kat ran into its 5 s limit twice on the busy machine and was not run alone.
**bench/test/site/summary.test.ts** is red as after every shift: the stored summary wants a new run.

**Laying it.** It is written on 2d9b3dad with seams-7.diff laid first (both write golden.json, concerns.json and §6.1). On M0-c-01 S9's tree (a1205096) one file does not: test/siting/levelset.test.ts, where that round wrote the same lines. The change there is one of sense: the land of stage 1 is `s.site.land.stagesHa[0]`, not 137.5 ha.
