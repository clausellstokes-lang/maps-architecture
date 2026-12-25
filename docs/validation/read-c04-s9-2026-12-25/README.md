# The fresh reader's note on M0-c-04 S9 (2026-12-25, tree 60930ffb)

**Verdict.** The order can be built, and the three lines do what they promise: with a working form of LINES 1, 3 and 5 (2 and 4 too, they are small) every one of the ten towns passes S1 to S5, all ten second walls stand on their course, and of the 15 towns the text names as refused on the base (`coarse` 88 left out, for it builds there) all pass.
Four places stop a builder or make him build something wrong: the plain trace's second try inside one open batch, the held enclosure the boundary must carry, the outside road's point handed to `withPins`, and two gates of one road finding one crossing.
Several figures in the pins are another tree's and cannot be met or cannot go red. 25 edits in `edits.json`; each `old` checked by script (once at its place, no overlap).

## The ten towns (S1 to S5 whole, base beside working form)

"Turned" = later-wall gates off by more than 10 degrees outward over 70 m arms, or under 100 degrees at 5, 15 or 70 m. Streets through a later wall off a gate: none on any of the sixteen later walls these runs laid (meetings of the committed `way` edges with the wall's line, 1 cm).

| town | base | base: turned | working form | turned | last stage: roads / short / unserved |
|---|---|---|---|---|---|
| relief-60 `default` 1 | refused, 'touches itself after the union-simplify rung' | - | builds, on its course | 0 of 8 | 3 / 3 / 1 (`inner`) |
| relief-60 `default` 12 | refused, the same | - | on its course | 0 of 8 | 7 / 0 / 0 |
| relief-60 `default` 44 | refused, the same | - | on its course | 0 of 8 | 5 / 2 / 0 |
| relief-60 `coarse` 1 | refused, the same | - | on its course; two gates 1 m apart (two roads that meet there) | 0 of 8 | 6 / 0 / 1 (`outer`) |
| relief-60 `coarse` 88 | **builds** (the text says refused) | 6 of 8 | on its course | 0 of 8 | 6 / 0 / 2 (`outer`) |
| flat 1 | builds | 8 of 8 | on its course | 0 of 8 | 7 / 0 / 0 |
| flat 2 | builds | 8 of 8 | on its course | 0 of 8 | 6 / 0 / 0 |
| river 9 | builds; last edge 603 m beyond the wall | 6 of 8 | on its course; 150 m | 0 of 8 | 7 / 0 / 0 |
| river 16 | builds | 6 of 8 | on its course | 1 of 8 (10.9 degrees, in the course's own `held`) | 6 / 0 / 0 |
| relief-3000 1 | builds; 5 unserved | 4 of 8 | on its course; the course's report has 1 further crossing | 0 of 8 | 6 / 0 / 1 (`invalid`) |

No town fell back to the plain trace. Outward corners over 60 degrees: relief-60 `coarse` 1 (66) and river 9 (62); I did not look whether they stand at a river crossing.
**seams-3 was not laid**: no top-up refused a town. The three times on relief-60 1 and twice on 44 that a road is `short` come from rule (c): on the first, only a bridge leads to the frame between bearings 330 and 90 (read from the candidates; for 44 an inference).

Beyond the ten (S5a and S5b, or S5 whole):
- relief-60 `default` 11, 15, 23, 42, 47, `coarse` 178, 196, 197, 239, river 239 and the small river frame's 9: refused on the base, all build. `coarse` 197 falls back: the course left a gate `far`, turning 88 degrees, and `laidLine` refuses it.
- Unserved later roads, relief-3000 1 to 15: 45 on the base, 6 with the form (seed 22: 4, then none). River 1 to 15: none in either.
- Flat 240 ha frame, 1 to 30: none refused on the base (S5 whole) nor with the form (S5a and S5b).
- relief-3000 11: `gate:7` and `gate:8`, both of `way:1`, committed on ONE vertex until I added 'two gates, one crossing: course not taken'. The runs of the other towns were made before that rule; only this town and relief-60 `coarse` 1 were run again. That it touches no other is an inference from their gate distances.

## Readings taken, and what the other would break

1. The plain trace's second try is a third batch. In one open batch it is refused with the first try's words (run on second-try.test.ts's case); with a third it commits.
2. `StageBoundary` gains `held`, by identity. A copy lays the same set but misses `levelSet`'s memory (read, not timed).
3. An outside road's way to the frame is searched first, the approach second, off the first's nodes. The other order may serve other picks; not tried.
4. The outline test on an unwalled stage is 'at most one crossing, anywhere', not 'one, at the destination', which refuses every outside road.
5. Re-draws: three outside the floor, then three inside; 'four lattice steps' a straight-line distance between points; only a routed candidate has failed; a pick once made is never `short`.
6. Further crossings are counted on every standing way, not on the streets with a gate alone.
7. Two gates on one crossing: the course is not taken. One gate for both would keep the wall's course and break 'as many gates as crossings'. **The session's to choose.**

## Pins and mutants tried

| tried | result |
|---|---|
| refused strips fall back, arena equal to the course switched off (levels 0 and 1, after S5b) | equal on relief-60 1, river 9, flat 1 |
| second-try.test.ts re-stated with a line of its own | 5 of 5 green, its cases as they stood (in the diff) |
| river 9, last edge | 150 m; `withPins` without the reach: 631 m, red |
| `withPins` without the rounding | throws on the first pin, flat 1 and river 9 |
| the water not held; the selection alone held | relief-60 156 changes (without the water: course 'over water'); `coarse` 242, relief-60 1, river 9 do not |
| the enclosure not held | no change on three towns |
| the edge's crossings for the course's points | flat 1 falls back (a vertex 34 m off) |
| the band held against the line | flat 1 and relief-60 1 still build on their course; only figures of the report differ |
| the 100 m rule off | no change on five towns, the order's two among them |
| the floor dropped, or binding, on a walled stage | relief-3000 1: one gate at 150 for 153; binding changes no second wall of three |
| the deck edges left in the reach | river 16 and relief-60 1 change; no gate lost |

`growth/s5ab` with the working form (checks.ts not re-stated): 27 of 119 red. Over the 100 bar seeds checks.ts gives three kinds of line: 807 gates off the edge (the 53 cm), 518 outside points that are no contour vertex, one unserved road. Red and on no list of the order: `ways.test.ts`, and all eight runs of `q173.test.ts`. Of seven of these files run on the base, five tests are red there already: growth 2, later-gates R4/R5, boundary 1, held-unit 1.

## Not run

LINE 4's own pins; checks.ts's new lines; the made cases (islands, one lawful sector, first four neighbours, a made river); the mutants 'roads' crossings to `laid`', 're-draw against earlier picks only', 'outside start on a walled stage', '100 m in the first pass only', 'strips' refusal returned'; the 12 m of a bank point and the nudge's 35.6 cm; the first walls' bars; the censuses at 300 and 400 ha and at the test size; `test/{enceinte,backbone,growth/s5cd,pipeline,siting}`, testkit and lint.

`base-reds.txt` in this folder is not mine: it appeared at 14:01 while I worked.

Scripts, logs and records: /home/user/maps-scratch/waves/reader-c04s9/ (`town.ts` one town a process, `mut.py` the mutants, `out/` a record a run). Started 13:31, ended before 14:35 UTC.
