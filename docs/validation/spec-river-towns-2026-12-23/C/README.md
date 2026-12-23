# Subject C: the courses of the main streets (child FR, 2026-12-23)

The managing session's five points of 05:00Z. Everything here is measured on the prototype of the accepted entries (edge rounded at 150 m, picks by bearing, wide starts), CITY, 76 towns: flat 23, river 23,
relief-60 15, relief-3000 15. BEFORE is that prototype, AFTER the same with C's rules. The trace is today's; where that matters a third column has it without its pull, which stands in for child FQ's line.

**The entries:** `spec-M0-c-01-S10.json` (two lines: the radius; the turn-backs), LINE 6 of `spec-M0-c-04-S9.json` (a later road parts out in the open), and `spec-M0-c-03-S7.json`, two small lines (LINE 2, added with subject D: a road S4 solves again keeps its own end; LINE 1: a road that ends less than 1 m from the map's edge, an old fault the new courses make
more frequent: 6 of 499 road ends today, 25 of 542 after).
**The courses are not M0-c-03's, against what was asked, and this is why:** S4 commits S3's routes as they stand; the strips are cut along S3's corridors before S4 runs. A course repaired in S4 leaves its corridor. The repair has to be in siting/.

## 1. Answers in short

| | cause | repair | holds? |
|---|---|---|---|
| (a) zigzags | the cheapest grade is 10 %; on a steeper slope every zigzag at that grade costs the same, so the path takes the shortest legs | a price on turn-backs, only for a course that needs it | yes on hills of 100 to 400 m; nearly on relief-3000 |
| (a) streets through a wall off a gate | the trace's PULL of the wall toward its gates, not the streets: 107 with it, 0 without it, on the same 15 towns before any rule of C | child FQ's line | see §5: my README §9.4 blamed the zigzags, and that was wrong |
| (b) roads due east and west | a road makes for the frame's NEAREST side, and the frame is a square; the lattice's axis adds little (north and south are no lattice axis, and are as crowded) | each road goes on along its own radius | yes |
| (c) roads along the wall | the road is laid to a point on the edge first and out from there after | it parts from a standing road out in the open | yes |
| (d) the turn inside a gate (relief-60 1) | the same as (a), on one course | the same as (a) | yes: hairpins 4 to 1; no turn over 60 degrees at its gates (1 before) |
| (e) the thin last ring | §6 | none proposed | - |

Picture `courses.png`: flat 101, river 7, relief-60 1, relief-3000 3, before above, after below (relief-3000 after: without the pull). Brown the first roads, red stage 2's, violet the last stage's.

## 2. (a) and (d): legs a few metres apart

Near = metres of street within 40 m of another leg of the same street more than 100 m away along it. Turn at a gate = the sharpest turn within 60 m of it, on 20 m arms.

| | towns | near, m | hairpins | gates turning > 60 / > 90 degrees | way in, against the straight line, median / worst |
|---|---|---|---|---|---|
| flat before / after | 23 | 314 / **0** | 106 / 0 | 8 / 5 and 0 / 0 of 161 | 1.05 / 1.04; 1.1 / 1.1 |
| river | 23 | 220 / **85** | 83 / 3 | 9 / 8 and 0 / 0 of 156 | 1.05 / 1.04; 1.4 / 1.4 |
| relief-60 (after: with seed 42) | 15 / 16 | 230 / **0** | 58 / 1 | 10 of 99 / 4 of 105; 0 / 0 | 1.05 / 1.04; 1.3 / 1.1 |
| relief-3000, without the pull before and after | 15 | 9 903 / **832** | 500 / 78 | 83 / 46 and 83 / 42 of 105 | 1.49 / 1.18; 3.1 / 3.2 |
| relief-3000, today's trace (one town refused after) | 15 / 14 | 18 250 / 609 | 904 / 55 | 83 of 105 / 43 of 98; 80 / 31 | 1.58 / 1.20; 3.9 / 3.2 |
| hills of 100, 200, 400 m (seeds 1, 3) | 6 | 2 408 / **0** | 150 / 2 | 22 / 17 and 18 / 5 of 42 | |

**relief-3000 is a hill 3 000 m high on a radius of 1 200 m.** No town stands on such a slope, and no street up it can look right. So I built the same town on hills of 100, 200 and 400 m, which a person knows (`hills.png`: today above, new
below). There the saw-teeth are gone and the streets climb in a few clean bends. I suggest judging the look on those and keeping relief-3000 as the test of what holds.

**The rule in plain metres.** Two legs of one street stand 40 m apart or more. A street that breaks this, or turns back sharply, is laid again, each turn-back costing as much as 150 m of its own way, then 300, then 600; the best is kept. That gives a
longer course with longer legs, not a steeper one. What the ground still forces nearer is counted by gate. On relief-3000, 3 of 210 parts laid again stay near on the lattice; the other near metres above come from two different parts of one street
(the way in, and the gate's corridor of nodes S4 holds unsmoothed). **A stair street does not exist in the design as a class of main street**; I found only stairs of buildings, raised ways and small paths, by a text search and not by reading the volumes.
**A grade limit:** the design has one (§4.3, `rampMaxGrade`), M0 has not, so no street can be 'reported as steeper'. When it comes, it closes edges and works with this rule.

On flat ground no course needs it: 0 parts laid again on 23 flat towns, 2 on river, 5 on relief-60. Those towns move by (b) and (c) alone.

What is left: 42 of 105 gates of relief-3000 still turn by more than 90 degrees. The wall there runs along the slope and the street climbs across it, so it turns to pass the gate square. I have no honest small repair for that slope.

## 3. (b): the headings of the outer courses

Within 5 degrees of an axis, stage-1 roads. An even spread gives 5.6 % for east-west and as much for north-south.

| | courses | east-west, before / after | north-south, before / after | even | off their own radius, median before / after |
|---|---|---|---|---|---|
| flat | 161 | 98 / **7** | 52 / **9** | 8.9 each | 22 / 1 degrees |
| river | 161 / 162 | 97 / **18** | 46 / **16** | 9 each | 22 / 1 |
| relief-60 | 107 / 114 | 55 / **7** | 30 / **9** | 6 each | 21 / 1 |
| relief-3000 | 113 / 174 | 16 / 12 | 18 / 11 | 6 to 10 | 27 / 65: they wind |

The river's 18 and 16 are still twice the even share. CORRECTED (subject D): I wrote that the radius is too dear there. It is S4: where a road's bridge approach is too tight, S4 solves the road again to the frame's nearest side. M0-c-03 S7 LINE 2 cures it.
**A floor of 500 m.** The first form refused 5 of 30 flat towns on the 240 ha frame, all in S5's second wall: the town fills 92 % of that frame and a road into its corner draws the land there. A road now keeps the nearest side where less than 500 m of
open ground lies beyond its pick. With the floor none of 30 is refused at 240 ha, nor any of 15 at 300 and 15 at 400 ha (before: none of 15 and 15).

## 4. (c): later roads along the wall

Metres of the last stage's roads within 80 m outside the last wall, beyond their first 60 m; roads with more than 200 m of it.

| | before | after |
|---|---|---|
| flat | 45 295 m, 112 roads | **0, 0** |
| river | 46 415 m, 126 | **365 m, 0** |
| relief-60 | 28 795 m, 80 | **635 m, 2** |
| relief-3000, without the pull | 27 435 m, 72 | **3 290 m, 6** |

A road's start on a standing road costs 0.87 of the way along it, so it parts from it: over 100 m at a median of 50 degrees, 24 to 79 on flat and river towns (on even ground with straight lines it would be 30; the lattice and the 60 m make it wider). No later road enters the town (it crossed the edge once before in 363 of 483 roads; now in 13 of 480, by the old way where no start exists). None is
short or unserved; the widest empty sector stays (flat 42 to 46 degrees, river 43 to 48). The built land of the last stage is the same within 1 % (flat 1, 2, 3, 7: built 21.1 to 22.0 ha against 21.0 to 21.9; side streets of the stage 5 before, 8 after).
What it costs: near the fork two roads stand close together, so 'the nearest neighbour 500 m out' of README §3 falls from 247 to 69 m on flat towns. That is the fork, not a bundle: the share of roads in the fullest 30 degrees stays (3 at the most, 21 %).

## 5. Refusals, streets off a gate, time

- **CITY:** nothing refused but relief-3000 15 ('the inserted trace departs from its boundary by more than 40 m'), a fault of today's trace: without its pull it builds. FQ's line has to be run on it.
- **relief-60, test size, 40 towns:** one refused, seed 12, the same one as before C (FQ's line holds it).
- **Streets through a later wall off a gate.** relief-3000, 15 towns without the pull: **0 before, 0 after**. With today's pulled trace 107 before and 161 after (14 towns), river 0 and 3, relief-60 3 and 6, flat 0 and 0. So the cause is the pull, not the zigzags, and under today's trace C makes it a little worse. FQ's line has
  no such pull; the count has to be made again on both together before the change lands. I have not run them together.
- **Time.** S3's mean: flat 3.2 to 2.8 s, river 22.2 to 23.3, relief-60 58.5 to 62.6, relief-3000 21.3 to 25.4; S5: 6.0 to 4.7, 6.9 to 6.4, 7.1 to 8.0, 11.4 to 19.1 s (without the pull, in one run on a busier machine, 11.4 before and 12.7 after). Several towns ran at once on four cores, so these are good to about 20 %; the time bar has to be read on a quiet machine.
- **Tests** (test/siting, backbone, enceinte, districts, growth, pipeline, 1 349 tests, every rule on): 98 red with the accepted rules, 98 with C on top. New: gates.test.ts 'takes the first exit when a route leaves, re-enters and leaves again' (its made second exit no longer exists on seed 1) and 'charges route.nodes' (two searches a pick), backbone.test.ts 'seed 2: through-roads run to the frame's edge' (M0-c-03 S7). One more ran out of its 5 seconds on the busy machine. Four that were red are green.
- **One state was not re-run whole.** The rule that a later gate's straight steps stay was added last; relief and river CITY were run again with it, flat CITY and the small frames not (no course is laid again on flat ground; relief-60 at the test size had 4).

## 6. (e): the last ring

The last ring is 12 % of the town's 250 ha, so 30 ha (ladder.json, CITY, `stageRows.ribbonShare` = 0.12; the walled land is 220 ha), spread evenly round the wall: 55 m wide by calculation. **But the cell that makes it a RING is another one.** regimes.json gives each stage a ratio `a`, how much further the
town reaches along a road than across open ground: 1.3 the core, 1.8 the walled rings, **4 the ribbon**. Only stage 1's is ever read (`stageA(site, 0)`; §4.4: '`T` is one field'), so the ribbon grows with 1.3 and lies round the wall like a collar.

- **If `ribbon.a` = 4 were read** for the last stage, the same 30 ha would lie along the seven gate roads: by calculation about 410 m out along each and 210 m wide at the gate. A person would call that a suburb. No share changes. It needs a second field, measured from the GATES outward (from the whole wall it would give a collar again), against the design's one-field sentence.
- **If the ring is to stay a ring**, 100 m wants a share of 0.20, 120 m 0.24, 150 m 0.28, with the 220 ha of walled land kept (276, 288, 306 ha in all).

I recommend the first. These are calculations, not runs.

## 7. What I did not do

The two prototypes, FQ's and mine, were not run together. Two main streets may meet, part and meet again on steep ground, more often than before (refuter's count, relief-3000 1, 2, 3: 2, 1, 2 pairs before, 6, 15, 14 after; the 200 m hill 3: 1 and 4); always at a point, so they are joined, but a small island of land stands between them. Counted, not cured. The later stages grow by the FIRST courses' field, not by the courses laid again (`solvedRoutes` in the entry). The hills are six towns. The 0.87, 1.5, 0.7 and 4 / 2.5 / 2 are single values that worked, not the best of a search; 150 m and the free 60 degree turn were chosen from three tries each (a price on the 60 degree turn made six-sided streets).

## 8. The design's sentences, drafted

**§4.2 S3 (4)**, in place of "the least-cost outward direction from the pick to the frame":
> the direction from the nucleus through the pick, when at least 500 m of open ground lie beyond the pick and the way out along it costs no more than 1.5 times as much a metre as the cheapest way to the frame; else that cheapest way's

**§4.2 S3 (5)**, in place of "S4 commits exactly these routes":
> S4 commits these routes, those laid again by (7) in their new course

**§4.2 S3 (6)**, where `T`'s road set is named:
> `T`'s road set is (5)'s routes as solved, and stays so when (7) lays a course again; the slice keeps both

**§4.2 S3 (7)**, at its end:
> A gate route that comes within 40 m of another leg of itself, or turns back on itself, is then laid again inside its two sides of the boundary, its gate and the gate's edge fixed, at least cost with a price on every turn-back (150 m of the course's own mean cost, doubled at most twice
> while legs stay nearer than 40 m). `T`, the boundary and the gates stay those of the first routes. What still stands nearer is reported by gate.

**§4.4 S5b**, in place of README §10's sentence "in an unwalled stage a road whose destination no junction reaches inside the stage leaves a standing primary OUTSIDE the boundary instead":
> in an unwalled stage a road parts from a standing primary OUTSIDE the boundary, at least 60 m beyond it, on the least-cost course to the frame at its bearing, the way along the standing road counted at 0.87 of open ground; where there is no such primary it starts inside, as in a walled stage
