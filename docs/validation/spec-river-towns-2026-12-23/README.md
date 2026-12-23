# The edge a wall stands on, rounded; and the bundle of roads (child FR, 2026-12-23)

**The rounding works on all 76 CITY towns of the lists.** No walled stage's edge has an outward corner over 60 degrees any more (835 today), no town is refused that
is not refused today, and the land inside is what it was. The corners that remain are on the WALL, not on the edge: the trace makes them when its pull
moves the wall off the edge between gates that may not move (child FQ's part). Later main roads no longer leave in one bundle. On the 3 000 m hills their
gates are spread now, and the roads still run together outside the town.

Measured on 0164e91a at CITY, S1 to S5 (S6 and S8 handed nothing): flat and river seeds 1-20, 101, 202, 303; relief-60 and relief-3000 `default` 1-15.
"New" is a reach of 150 m with every rule of the three rounds on, under TODAY'S trace. Tables: `evidence/`; probes and the prototype: `probe/`.

| file | what it is |
|---|---|
| `spec-M0-c-01-S8.json` | the function, built in the dark |
| `spec-M0-c-01-S9.json`, `spec-M0-c-04-S9.json` | the switch, two legs of one merged round |
| `round-*.json`, `make-rounds.py` | their sources |
| `review.md` | the refuter's changes, and what became of each |
| `today-and-rounded-1.png`, `-2.png` | eight towns, today and new (yellow: the edge; black: the wall; green: the last stage's edge) |

## 1. The edge and the wall (Q268, Q265)

Walls 1 / 2, medians unless it says otherwise. The measure is `measure.py`'s (25 m arms).

| | corners over 60°, all towns | turning | worst turning | length over hull, worst |
|---|---|---|---|---|
| flat, edge, today | 112 / 130 | 9.3 / 11.8 | 16.6 | 1.153 |
| flat, edge, new | 0 / 0 | 2.0 / 2.3 | 2.4 | 1.017 |
| river, edge, today | 149 / 140 | 9.4 / 11.5 | 20.4 | 1.313 |
| river, edge, new | 0 / 0 | 2.0 / 2.3 | 3.4 | 1.063 |
| relief-60, edge, today | 98 / 121 | 9.9 / 11.6 | 22.6 | 1.469 |
| relief-60, edge, new | 0 / 0 | 2.1 / 2.3 | 3.8 | 1.037 |
| relief-3000, edge, today | 29 / 56 | 6.0 / 8.0 | 9.1 | 1.081 |
| relief-3000, edge, new | 0 / 0 | 1.1 / 1.3 | 1.4 | 1.001 |
| flat, WALL, today → new | 102 / 62 → 0 / 0 | 6.2 / 7.1 → 1.7 / 2.0 | 8.0 → 2.2 | 1.062 → 1.013 |
| river, WALL | 130 / 125 → 48 / 47 | 8.4 / 10.8 → 2.7 / 3.6 | 14.9 → 7.2 | 1.271 → 1.097 |
| relief-60, WALL | 73 / 100 → 26 / 36 | 8.8 / 10.8 → 2.8 / 3.9 | 17.6 → 6.9 | 1.350 → 1.066 |
| relief-3000, WALL | 127 / 116 → 94 / 116 | 5.9 / 7.0 → 3.1 / 2.8 | 11.7 → 4.1 | 1.098 → 1.018 |

- **Streets through a wall off a gate**, both walls: flat 0 → 0, river 59 → 0, relief-60 40 → 3, relief-3000 169 → 107.
- **A wall within 80 m of another part of itself**: river 3.5 km → 0, relief-60 7.4 km → 0 (sums over the towns).
- **Whose corners.** With the pull switched off and nothing else changed, 21 towns at 150 m (flat 1, 2; river 1-6, 101; relief-60 2, 5; relief-3000 1-10): 0 corners
  on 42 walls, sharpest 139 degrees, 2 off-gate crossings (relief-3000) and turning 1.0 to 2.2. What the pull wins in defensible ground was not measured.
- **At the gates** the edge still points outward along the roads. It stands outside the straight line between its points 35 m to either side by a median of
  5 / 3 m and at most 10 m (today, flat, river and relief-60: 18 to 19 / 14 to 15 and 32 m); by the 70 m arms the turn is 25 / 20 degrees at the median (today 65). Counting the land beside a road
  neither way does not cure it: within 40 m nothing changes, within 80 m the median halves and the worst grows. The gate's slide is the better tool.
- **The parent's bars.** Corners: met on every edge, and on flat walls. Turning at most 3: met on every flat and relief-3000 edge; missed on a few edges that follow a river bank (worst 3.8).
  On the wall they are met on flat towns only, until the pull is changed.

**The reach is 150 m** (ruled). Edge turning, walls 1 / 2, at 60, 100, 150, 200 m: flat 3.2/4.1, 2.4/2.8, 2.1/2.3, 1.7/1.9; river 3.2/4.2, 2.3/2.8, 2.0/2.2, 1.6/1.9.
**150 is not a turning point**: the figures go on falling smoothly. What 200 costs is the broad inward curves the owner wants kept: the edge's excess over its hull goes from
about 1.0 / 1.5 % to 0.4 / 0.7 %, and the land that changes sides from 1.5 to 2.3 %. A strip narrower than about 95 m goes at 150 m (calculated for a long straight strip).

**Why relief-3000's S5 is slow at 150 m** (seed 10, profiled): 11 of the 15 s in the trace are `simplifyInBand` proving that each side stays within the band
(`sideHolds`, `segmentDepartureBound`, enceinte/). With the pull off the same town's S5 takes 4.6 s for 16.8. It is the trace's cost, not the rounding's.

## 2. The form, and the one that was not taken

Each land node's share of chosen land within the reach, nearer nodes weighing more, in whole numbers; the line where the share passes one level; the level set by the land.
The other form, exact offsets (in by r, out by 2r, in by r; tried with a drawing library, not the kernel), on today's edges with r = 100 m: no corners either, but turning 4.4 / 5.5
where the shares give 2.4 / 2.8, because the lattice's staircase stays. It needs a new engine besides.

What the shares do to: a **neck** 60 m wide: cut at 150 m, the part with the plaza keeps the land; one 150 m wide stays. A **finger** 60 m wide and 300 m long: from 300 to 50 m. A **notch** as narrow: filled. An **island** or
a **bank**: the shore stays the edge. A **keep-clear ring** (the plaza): held whatever its share. A **castle** standing 100 m out: dropped, unless its ring is handed in as kept. A **cliff arc**: nothing is known
of it here; steep land counts as land, and M0 has no cliff. A **second nucleus**: M0 has one; the function takes several seeds, and two parts that both hold one stay (not tried).

**Water needed two tries.** Judged by the land near it, open water beside a town on one bank was taken up to 150 m out. Judged only by a chosen bank on each side, the edge followed the shore in lattice
steps and corners came back (river 9: 85 degrees). The rule in the entry gives open water the share of all the ground near it, water counted as not chosen.

## 3. The last edge and the roads (Q266, Q267)

- **Q266.** The last edge ran up the rivers because water costs its bare length and the land beside it its slopes. It reached up to 599 m beyond the last wall (more than 200 m on 5 river and 3 relief-60 towns); new, at most 156 m.
- **Q267.** Roads that leave the town, today → new:

| | pairs under 150 m apart, 500 m out | most roads within 30° | widest empty sector, median | short | unserved | last-stage roads nearer a neighbour than half the even spacing | last-stage roads that cross the last edge more than once |
|---|---|---|---|---|---|---|---|
| flat (23) | 3 → 0 | 4 → 4 | 45 → 42° | 0 → 0 | 0 → 0 | 2 → 0 | 8 → 0 |
| river (23) | 37 → 3 | 8 → 3 | 73 → 43° | 0 → 0 | 2 → 2 | 60 → 0 | 10 → 0 |
| relief-60 (15) | 43 → 10 | 9 → 4 | 76 → 51° | 0 → 0 | 3 → 0 | 57 → 0 | 1 → 0 |
| relief-3000 (15) | 73 → 53 | 9 → 5 | 97 → 71° | 0 → 0 | 13 → 0 | 78 → 0 | 5 → 0 |

  Every walled stage has its `N_k` gates. Of 483 new last-stage roads 120 leave a standing road outside the town and never enter it.
- **What the first form got wrong** (the refuter found it): the inner search could wander out of the town and in again, and 213 of 294 roads on flat and river towns crossed the edge more than once. No test and no figure of mine had shown it.
- **Why the hills bunched.** The slope term of a pick's score outweighs the gap: on relief-3000 1 the three new gates of the second wall stood at 147, 149 and 150 degrees beside a road at 148. With the floor as a preference they stand at 106, 175 and 292.
  What still runs together on relief-3000 are the courses outside the town, 53 pairs; I take it they share the easiest way down, untested.
- One relief-60 town (9) has an empty sector of 122 degrees (83 at the worst today); not looked into.
- **`N_k`** stays the law's count. The roads laid are `N_k` less the crossings, `short` and `unserved`; §4.4's test then reads as section 10 drafts it.

## 4. The draw of a pick

One random number a candidate, in list order, re-deals the gates when one candidate is added. The walled land from 220 to 222 ha on ten flat towns: 41 of 70 first-wall gates at another bearing (by more than 3 degrees)
and 59 of 74 later roads. With a number per lattice node, 20 and 49 of 79. **With a number per degree of bearing, 8 and 26 of 74.** The bearing is the steady key: a slightly larger edge runs over other nodes.
Rounding itself does not touch the first gates' candidates, because the pick contour is not rounded. The switch does move every town's gates once: 7 % of the land changes sides at the median, against 1.5 % for the rounding alone.

## 5. Rivers crossed

The edge's turn across a whole crossing (70 m arms from each bank): more than 10 degrees outward at 34 of 46 crossings today (worst 179), at 7 of 46 new (worst 52). **It still crosses slanting**: under 60 degrees to the
river at 32 of 46 (today 31), up to 197 m long. With either end slid at most 40 m along its bank, all but 6 stand at 60 degrees or more. So the trace should move the crossing: it has the true banks, and the edge has them only to its 25 m lattice.

## 6. Which waiting repairs are still needed

Seeds of M0-c-01 S7 and M0-c-02 S8 run at CITY with the rounding ALONE (none of the other rules). With every rule on, 239, 42 and 242 all build.

| town | today | rounded |
|---|---|---|
| relief-60 coarse 239 | S3 refused (gate 24.7 cm from a shore) | builds, S1 to S5 |
| relief-60 default 42 | S5 refused (touches itself) | builds |
| relief-60 coarse 242 | S3 refused (touches itself) | first wall builds; S5 refused, the second wall crosses the first (not the pull's doing: the next edge held only dry ground, and cut the first wall in mid-river; held with the water, it builds) |
| relief-60 coarse 67, 91, 290, default 67, 203, 242; relief-3000 26 | build | build |

**Line by line.** The rounding makes the three seeds miss the faults; it does not take the faults out, and other seeds can still meet them.
- M0-c-01 S7 line 1 (a gate too near a shore): **still needed.** A rounded gate can stand 25 cm from a shore as a midpoint could, and now that gates slide it is asked more often. Its place becomes the crossing, no longer the midpoint.
- M0-c-02 S8 line 1 (the chord settled onto the wrong bank): **still needed**; on 242 only the refused place has changed. Line 2 (a walk back over shore already followed): still needed until child FQ's crossing step replaces that walk.
- M0-c-02 S8 line 3 (an acute corner 32 cm long): **much less likely, still right**; its fixture, default 42, stops being red once the switch lands and must be frozen as an input before that. Lines 4 and 5 are tests and are not touched.
- M0-c-02 S8 lines 6 and 7 (the band's half metre; one corridor a road): not about the edge, nothing here speaks for or against them.

## 7. Costs, and what depends on other rows

- **Time**, one run at a time, each town's best of three: flat 1-6, S3 15.2 → 11.4 s and S5 31.2 → 23.9 s (sums); river 2 and 6, S3 54.6 → 5.0 s and S5 41.5 → 11.9 s. The rounding makes the trace's work
  easier than it costs. Other work ran beside these; the lists' own times (four at a time) point the same way but for flat S3, which read 2.2 → 2.6 s there.
- **Refusals** over the 76 towns: none, before or after, and no gate dropped at S3. **A town that fills its frame** (240 ha frame, 220 ha walled, flat): 8 of 52 seeds refused today, 19 of 46 with the first form of the edge,
  **0 of 60 runs now** (seeds 1-30, the rounding alone and every rule): the first wall's edge stops a little earlier at the frame than a later one, so the two do not run together. Frames of 300 and 400 ha: none of 20 refused (the first form; not run again on the last).
- **Kernel warnings** on 19 of the towns (flat 6, river 5, relief-60 4, relief-3000 4; the run before the refuter's changes), today → new: `W_ACUTE_CORNER` 35 → 20, `W_ATTRACTED` 306 → 273, `W_STRETCH_SHARED` 496 → 417, `W_PLACED` 1 → 0.
  One `W_ACUTE_CORNER` is new on the six flat towns, which have none today. No work limit hit and no bug row either way.
- **Tests on the prototype.** The layout tests (129 of 134 files gave a report; the 100-seed bars of `s5ab` left out; property tests at 10 runs), every rule on, the state of 7765fce2: 97 of 1 348 tests red, in 30 files. By item:
  - M0-c-01 `siting/`: clear 14, levelset 9, gates 3, fwall 3, picks 2, one-selection 2, decks 1. M0-c-04 `growth/s5ab/`: held 5, growth 4, q173 2, spawn 2, boundary 1, held-coarse 1, held-unit 1.
  - **Not this round's items**: M0-c-02 `enceinte/`: strips 4, water 3, commit 2, bend 1, corridor 1, trace 1, and `s5seeds` reported a failure with no test named. M0-c-03 `backbone/`: spines 12, frame 3, backbone 2. M0-c-05 `growth/s5cd/`: seeds 3, capacity 2, rim 2, trim 2, draws 1. `pipeline/base/run` 7. `districts/q133` 1.
  - Most hold one town by its numbers, or need a town that has a certain fault (a spur, a wall crossed, a crossing of the river at a given gate), and the new towns do not have it. I read each message, not each test. **Three were towns refused on my edge that build today**:
    relief-60 156 at CITY (cured: a later edge keeps its clearance from the wall before it), relief-60 `coarse` 197 at CITY and relief-60 12 at the test size. The last two stay refused under today's trace, and **child FQ's new line holds both** (its report of 04:27Z; not run by me): so the legs and M0-c-02 S9 must land together.
  - `testkit/` and `bench/` were not run.
- **At the test size** (relief-60 1-40, 900 ha frame, 30 ha walled): 0 of 40 refused today, 1 of 40 new (seed 12, above).
- **Q261** (river outlines cut wrongly): every river and hill figure stands on today's outlines; those in 5 most of all. **Q244** (one corridor a gate): the strips only; no figure here reads them.

## 8. What else a person would call wrong (cures for S4's and S5b's lines and the thin ring's cause: C/README.md)

- Stage 2 and 3, every town: the last ring is 50 to 70 m wide outside the second wall, a thin collar and not a suburb.
- S5b, most towns (flat 101, river 7): a later road runs along the outside of the wall for 200 to 500 m before it turns out.
- S4, flat and river: roads leave due east and west for kilometres, dead straight, along the lattice's own axis (5 of flat 101's 7).
- S4, relief-3000 1: main streets climb in dozens of short zigzags a few metres wide, up against the wall.
- S5b, relief-3000 1 today: three gates of the second wall within about 60 m of one another.
- S4, relief-60 1: a road enters a gate, turns back sharply inside it (its north-east gate).
- S1, river 1: the river comes to a sharp point beside the town and doubles back (perhaps Q261).

## 9. Questions

0. **The legs and M0-c-02 S9 land together.** Today's trace refuses two hard towns on the rounded edge that child FQ's line holds; FQ reports that its line refuses four hard towns on today's unrounded edge.
1. **Does the edge or the trace square a river crossing?** I recommend the trace, for the reason in 5.
2. **Where does the reach live?** I recommend walls.json `trace.edgeReachM` = 150, laid by the session before leg 1; the table is M0-s-02's.
3. **Who hands S4 the slice with the moved gates?** pipeline/base.ts makes S3's record and is neither item's (M0-x-04's). I recommend a one-line seam the session lays with leg 1. The two lines on the
   slide (leg 1 LINE 3, leg 2 LINE 5) and the paragraph THE SEAM WITH M0-c-02 S9 were made to fit child FQ's entry at 03ebbfbe, in the same words; not run by me.
4. **A street may cross a later wall once more away from its gate** (the seam's (iii)): counted and reported, no gate, no ground to fall back. That leaves some streets through a wall off a gate on relief-3000, against the
   first bar of this brief. I recommend it all the same. CORRECTED (subject C): I wrote here that S4's zigzags are the cause; they are not. Without the trace's pull 2 such streets are left of 107 (C/README §5).

## 10. The design's sentences, drafted (for the session to lay in docs/ARCHITECTURE.md)

**§4.2 S3 (6)**, in place of "and the **stage-1 boundary** is that contour, Chaikin-smoothed and resampled.":
> and the **stage-1 boundary** is that region's contour — for a walled stage the contour of the region ROUNDED: each land node's share of the region's land among all the land within `wall.edgeReachM` (150 m), a node at distance d weighing
> r² − d², and the region those nodes whose share passes one level, the level chosen so that the region connected to the plaza holds the same land (exact to one cell, but for nodes that tie, for land that is not there, and for a part the rounding cuts
> off, which rejoins whole or not at all). Water counts neither way between two banks of the region and as open ground elsewhere, so the line crosses a river once and otherwise keeps to its shore. The rounding takes away what is narrower than about
> 93 m on either side of the line and never makes the line convex: broad inward curves stay. The contour is Chaikin-smoothed and resampled. `t_1` and `A_1` are read before the rounding, and `T` is not re-derived.

**§4.2 S3 (7)**, first sentence:
> Each gate is the **first point at which its solved route, walked outward from its plaza, leaves the stage-1 region of (6)** — on the boundary by construction; the wall's course (§4.4 S5a *Trace*) may then move it along its route within the search band, so that no gate stands
> on an outward bend; the gate keeps the pick's identity, ordinal, bearing and route.

Wherever the rest of S3 (7) and (8) says "reaches `T = t_1`" of a route, it reads "leaves the region of (6)".

**§4.2 S3 (4)**, after the jitter: 
> each pick's jitter is one number per whole degree of bearing from the nucleus, so a candidate's number hangs on where it stands and not on how many others there are.

**§4.4 S5a *Boundary***, in place of "and the boundary is that region's outer contour, Chaikin-smoothed and resampled.":
> and the boundary is that region's outer contour, for a walled stage rounded as §4.2 S3 (6) rounds stage 1's, the enclosure of stage k − 1 and all that lies inside its wall, water included, held whatever its share; Chaikin-smoothed and resampled. An unwalled stage's
> boundary is not rounded (it grows along its roads); it takes water only between two of its own banks, so it does not run up a river.

In the next paragraph, "with every reachable dry node added" becomes "with every reachable dry node, and every water node, added".

**§4.4 S5b**, after "to the frame at its bearing":
> ; in an unwalled stage a road whose destination no junction reaches inside the stage leaves a standing primary OUTSIDE the boundary instead and does not enter the town, and no road crosses its stage's boundary more than once. In an unwalled stage a destination stands at least
> half the even spacing (360° ÷ `N_k`) from every crossing and every other destination; where none is left the road is not laid and is reported (`short`). In a walled stage the same spacing is a preference and never costs a gate.

**§4.4 S5b *Test***: "each epoch stage whose `N_k` exceeds its crossings adds ≥ 1 primary" gains "or reports every one of them short or unserved"; for a walled stage it stands as it is.

**The walls table** (`trace` row): `edgeReachM` 150 m, provenance "the owner's word of 2026-12-23 (J855); measured, docs/validation/spec-river-towns-2026-12-23", not calibratable.
