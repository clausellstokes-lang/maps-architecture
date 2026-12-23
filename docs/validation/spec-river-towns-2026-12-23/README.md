# The edge a wall stands on, rounded; and the bundle of roads (child FR, 2026-12-23)

**STATE 03:10Z: the refuter's changes are folded into the rounds and the prototype; the lists are being run again. The road figures of section 3 and the gate counts below are from BEFORE that and will change.**

**The rounding works on all 76 towns tried.** No walled stage's edge has an outward corner over 60 degrees any more (835 today), no town is refused that
is not refused today, and the land inside is what it was. The corners that remain are on the WALL, not on the edge: the trace makes them when its pull
moves the wall off the edge between gates that may not move (child FQ's part). Later main roads no longer leave in one bundle on river towns. On the
3 000 m hills they still run together outside the town.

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
| relief-60, edge, new | 0 / 0 | 2.1 / 2.3 | 3.5 | 1.037 |
| relief-3000, edge, today | 29 / 56 | 6.0 / 8.0 | 9.1 | 1.081 |
| relief-3000, edge, new | 0 / 0 | 1.1 / 1.3 | 1.4 | 1.001 |
| flat, WALL, today → new | 102 / 62 → 0 / 0 | 6.2 / 7.1 → 1.7 / 2.0 | 8.0 → 2.2 | 1.062 → 1.013 |
| river, WALL | 130 / 125 → 48 / 47 | 8.4 / 10.8 → 2.7 / 3.6 | 14.9 → 7.2 | 1.271 → 1.097 |
| relief-60, WALL | 73 / 100 → 26 / 35 | 8.8 / 10.8 → 2.8 / 3.9 | 17.6 → 6.9 | 1.350 → 1.066 |
| relief-3000, WALL | 127 / 116 → 94 / 115 | 5.9 / 7.0 → 3.1 / 2.8 | 11.7 → 4.1 | 1.098 → 1.018 |

- **Streets through a wall off a gate**, both walls: flat 0 → 0, river 59 → 0, relief-60 40 → 4, relief-3000 169 → 107.
- **A wall within 80 m of another part of itself**: river 3.5 km → 0, relief-60 7.4 km → 0 (sums over the towns).
- **Whose corners.** With the pull switched off and nothing else changed, 21 towns at 150 m (flat 1, 2; river 1-6, 101; relief-60 2, 5; relief-3000 1-10): 0 corners
  on 42 walls, sharpest 139 degrees, 2 off-gate crossings (relief-3000) and turning 1.0 to 2.2. What the pull wins in defensible ground was not measured.
- **At the gates** the edge still points outward along the roads. It stands outside the straight line between its points 35 m to either side by a median of
  5 / 3 m and at most 10 m (today, flat, river and relief-60: 18 to 19 / 14 to 15 and 32 m); by the 70 m arms the turn is 25 / 20 degrees at the median (today 65). Counting the land beside a road
  neither way does not cure it: within 40 m nothing changes, within 80 m the median halves and the worst grows. The gate's slide is the better tool.
- **The parent's bars.** Corners: met on every edge, and on flat walls. Turning at most 3: met on every flat and relief-3000 edge; missed on a few edges that follow a river bank (worst 3.5).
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

| | pairs under 150 m apart, 500 m out | most roads within 30° | widest empty sector, median | short | unserved |
|---|---|---|---|---|---|
| flat (23) | 3 → 1 | 4 → 3 | 45 → 41° | 0 → 0 | 0 → 0 |
| river (23) | 37 → 8 | 8 → 4 | 73 → 55° | 0 → 2 | 2 → 5 |
| relief-60 (15) | 43 → 10 | 9 → 5 | 76 → 65° | 0 → 0 | 3 → 1 |
| relief-3000 (15) | 73 → 52 | 9 → 5 | 97 → 72° | 0 → 0 | 13 → 2 |

  The two rules need each other: on five river towns the floor alone reported 8 roads short and left the widest sector at 76 degrees; the wider start alone brought it to 43 and still left a pair 101 m apart.
  One relief-60 town now has an empty sector of 122 degrees (83 at the worst today); not looked into. On relief-3000 the picks are spread and the roads still meet outside; I take it they share the easiest way down, untested.
- **`N_k`** stays the law's count. The roads laid are `N_k` less `short` and `unserved`; §4.4's test then reads "adds at least one primary, or reports it short".

## 4. The draw of a pick

One random number a candidate, in list order, re-deals the gates when one candidate is added. The walled land from 220 to 222 ha on ten flat towns: 41 of 70 first-wall gates at another bearing (by more than 3 degrees)
and 59 of 74 later roads. With a number per lattice node, 20 and 49 of 79. **With a number per degree of bearing, 8 and 26 of 74.** The bearing is the steady key: a slightly larger edge runs over other nodes.
Rounding itself does not touch the first gates' candidates, because the pick contour is not rounded. The switch does move every town's gates once: 7 % of the land changes sides at the median, against 1.5 % for the rounding alone.

## 5. Rivers crossed

The edge's turn across a whole crossing (70 m arms from each bank): more than 10 degrees outward at 34 of 46 crossings today (worst 179), at 7 of 46 new (worst 52). **It still crosses slanting**: under 60 degrees to the
river at 32 of 46 (today 31), up to 222 m long. With either end slid at most 40 m along its bank, all but 7 stand at 60 degrees or more. So the trace should move the crossing: it has the true banks, and the edge has them only to its 25 m lattice.

## 6. Which waiting repairs are still needed

Seeds of M0-c-01 S7 and M0-c-02 S8 run at CITY with the rounding ALONE (none of the other rules):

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
- Refusals over the 76 towns: none, before or after; warnings none; gates dropped none.
- **Q261** (river outlines cut wrongly): every river and hill figure stands on today's outlines; those in 5 most of all. **Q244** (one corridor a gate): the strips only; no figure here reads them.

## 8. What else a person would call wrong (no cure proposed)

- Stage 2 and 3, every town: the last ring is 50 to 70 m wide outside the second wall, a thin collar and not a suburb.
- S5b, most towns (flat 101, river 7): a later road runs along the outside of the wall for 200 to 500 m before it turns out.
- S4, flat and river: roads leave due east and west for kilometres, dead straight, along the lattice's own axis (5 of flat 101's 7).
- S4, relief-3000 1: main streets climb in dozens of short zigzags a few metres wide, up against the wall.
- S5b, relief-3000 1 today: three gates of the second wall within about 60 m of one another.
- S4, relief-60 1: a road enters a gate, turns back sharply inside it (its north-east gate).
- S1, river 1: the river comes to a sharp point beside the town and doubles back (perhaps Q261).

## 9. Questions

1. **Does the edge or the trace square a river crossing?** I recommend the trace, for the reason in 5.
2. **Where does the reach live?** I recommend walls.json `trace.edgeReachM` = 150, laid by the session before leg 1; the table is M0-s-02's.
3. **Who hands S4 the slice with the moved gates?** pipeline/base.ts makes S3's record and is neither item's (M0-x-04's). I recommend a one-line seam the session lays with leg 1. The two lines on the
   slide (leg 1 LINE 3, leg 2 LINE 5) follow child FQ's prototype of 02:35Z and must be read against M0-c-02 S9's entry before they are bound.
