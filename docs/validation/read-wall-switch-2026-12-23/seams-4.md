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
