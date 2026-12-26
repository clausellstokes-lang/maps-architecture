# What was changed in the four texts, and why (fresh reader, 2026-12-25)

Old names on the left: S11 = round-c04-s11.json, S10 = round-c04-s10.json, E8 / E9 = round-e04-s8.json / -s9.json of spec-river-towns-2026-12-23. New places: M0-c-04 S10 LINES 1 to 6 (S11 L2, S11 L1, S10 L1, L2, L3, L4) and M0-e-04 S8 LINES 1 and 2 (E8, E9).

## A. A builder who follows the old words builds something wrong

| place | was | now | seen on |
|---|---|---|---|
| S10 L2, now LINE 4 | N_k is read off the wall, the crossings c taken off it are not: `mainRoadsStep` counts every way across the ribbon's outline, side streets too | c on the same edge as N_k, main roads alone | c was 8 to 16 on towns of 8 gates; 3 of 11 towns got no new road. Now 8 on every gentle town, 4 to 6 new roads |
| E9, now LINE 2 | the scrap's width reads the district's whole edge; a row's lane ends inside the row's own face and counts twice | an edge with the same face on both sides is no edge of an apart district | flat CITY 4, 9, 10: a whole row (1.2 to 1.8 ha) went to the wall's strip and stood in no district. now none on 35 towns, nor on 14 at the larger share; the three cut into blocks, nothing left uncut |
| S10 `this`, seams-5a.diff | the top-up grows over `b.source` | and keeps `ribbon` on the boundary it makes anew | read in the code (`grownFull`), no town of 35 was topped up; without it S6 lays the 50 m strip again and the law reads all land |
| S11 L1, now LINE 2 | standing roads are "the primaries" | classes `primary` and `through` | S4's roads outside the gates are `through`; a one-wall town had no start |
| S10 L4, now LINE 6 | the queue grows from the lanes "as from any street", side streets on the field side | no street starts on a lane | the author's trial seeds nothing there, and a row one plot deep has no room; J889 keeps it one block |
| S10 L4, now LINE 6 | the nodes of a patch: within its depth of the wall | and beside the patch's own length | by the words each patch was a ring round the whole wall |

## A2. Seen, not mended (they are asked for in README.md)

- LINE 6: a row begins 30 m or more from its gate, its lane at the gate: 33 of 74 lanes run up to 50 m outside the stage's edge.
- LINE 2 and finding N-86 of M0-c-04 S9 (two roads of one stage from one vertex): the threefold price makes it rare and does not forbid it: 1 of 237 roads on the 35 towns, 5 of 123 on relief-3000 1 to 15.

## A3. From the managing session, 25 December

- `stageRows.outsideShare` [0.25, 0.45] written in; every figure that rests on the old range says how many hectares it was measured at.
- LINE 5: nothing is said of the bridge's road. Its place among the first two (J881) belongs to M0-c-04 S14, the river's round; the sentence and its pin were written and taken out again on the managing session's word (17:58Z).
- LINE 2: the end at the frame is S4's `frameEnds` and `toEdge`; the line's own rule for the last metre is gone. The two are not on this tree: the build has the old words' form.

## A4. How LINE 6 hands on lanes of other kinds

`lanes` is now a list of given lanes: line, way it leaves, kind of land; `growthBatch` reads the first two alone. So a lane need not run along the wall: one that leaves a road inside a suburb (a cluster's, at most 400 m) is laid the same way. Only rows have been laid so; the points below are what such a lane still needs. For what is to come:
- **One producer a kind, one place that adds them up.** Each gives nodes, lanes and a report; `heldBoundary` takes the nodes of all at value 0 and calls `stageBoundary` once. A cap a kind, then the order of dropping between kinds.
- **THE STAGE'S EDGE IS ONE RING** (`levelSet` keeps the largest, the threshold counts all): a cluster that touches neither the town nor a suburb is counted as land and lies outside the edge, so no street, district or block comes there. A loose cluster needs a strip of nodes along its lane back to the land that stands, or an edge of several rings, which S5c, S5d and S6 do not read.
- **A lane that leaves another given lane** cannot name its way: ids are given as they are laid. Let `way` also be a place in the list, earlier ones only.
- **The draw** reads on after the 193; a kind takes a whole block whatever it uses.
- **`taken` reads LINE 5's boundary B0.** A second kind must read B0 and the first kind's nodes, or two kinds take one place.
- A cluster on a road beyond the suburb's end stands where LINE 2's later roads fork: its nodes must be known before the forks are laid (they are, if made in `heldBoundary`).

## B. A pin or a figure that is false on this tree or on any

- S10 L1 (LINE 3): "length `a` times half width" is 4.9 to 5.0 at `a` = 4, and `a` = 1 gives half a hexagon, not half a circle: across a lattice row a way costs 1.15 times its length. Restated.
- S10 L1: 0.9 of the land within 100 m of a road at equal weights: 0.99, 0.93, 0.96 on flat 1, 7, 101, but 0.80 on flat 3 with its 88 ha and 0.67 to 0.81 on all four at the new share. Pinned at a given `outside` of 0.12.
- S10 L1: the bridge's pin written out, with widths and hectares.
- S10 L3 (LINE 5): the four-road pin is red on the third road (4.4 for 4.0 is 11 %); now two within a tenth, two within a fifth.
- S10 L3: flat CITY 3 has no bare gate, not two, and new hectares, with the new share.
- S10 L3: no pin killed "the number read by rank" where every road leaves; a list whose second road stays was added.
- S10 L3: "to the vertex": the last stage's streets put vertices on older roads; lines agree to 0.6 cm.
- S10 L4 (LINE 6): flat 3's row is 210 m, flat 5 has two of 85 and 290 m, not three: the suburbs are wider. The least bare part of the free face is 0.54, not 0.63.
- S11 L1: a fork's angle. The 20 to 80 degrees came from a tree without the drawn land. Even ground 57 to 98, median 74 (32 roads); drawn land 43 to 115 for the middle eight tenths (96 roads). Pinned on even ground, reported on drawn.
- S11 L1: at 240 ha no road forks (no 60 m of road is left beyond the ribbons); the pin moved to 400 ha.
- E8: "no district touches the strip between two ribbons" excepts the rows. E9: flat 3 has 14 apart districts, not 7.

## C. Two readings, one written in

| sentence | taken | the other would break |
|---|---|---|
| 60 m "along its road from its last vertex inside" | over the main roads as one network | a road that joins another outside has no vertex inside: no start on it |
| "no edge over a bridge that no standing road takes" | the very edge the road takes | by bridge: needs S4's deck table in `ribbonField`; same land in the made towns' shape, not run |
| forked course through the turn-back function "with the lattice's own weights" | without the threefold price beside a road | not run |
| fork or LINE 3 (a) first at a re-draw | fork, then (a), candidate by candidate | all forks first: a farther bearing before a near one; not run |
| `weights`, "one number for each road that leaves" | one a place of the list, 0 for no source | numbers slip by one where a road stays (relief-3000 CITY 1) |
| the face line "along the bisector by 16.6 m" | both sides move by it | at a corner the lane's edge cuts the clear ground |
| "one a road" of the crossings | one a committed way | S4's courses and the ways are two lists; the place in the draw needs a rule, now written |

## D. Out of date or unnamed

`shores` stands on the base; the cells and `growth.weight` stand (names, values, 95 checked); LINE numbers and "S9 LINE 6 / 7" replaced; the function on turn-backs is `calmCourse`, the outside map `Routing.outsideSourceOf`; `leastCourse` takes no price at a start, so the search is mainRoads.ts's own; `GrowthState.outward` is new; growth.test.ts and ways.test.ts change with LINE 1 besides stage1.test.ts and checks.ts; picks are pinned in the outline before any road is laid today; the new arguments of `mainRoadCount` and of the ribbon's stage.

## E. The cut into three rounds (25 December, on the managing session's rulings)

- **M0-c-04 S10** = LINES 1 to 4. **M0-e-04 S8** = its two lines. **M0-c-04 S15** (draft) = the old LINE 5 as LINE 1 and the old LINE 6 as LINE 2; the cap on a suburb's reach goes into its LINE 1, the loose clusters become a line of their own. Everything above this section and README.md use the old numbers.
- S10: capacity.ts (its top-up) and s5cd/ribbon.test.ts on loan, the mark `ribbon` kept, with pins and mutants. LINE 2: a vertex left once is no start again in the stage, for both kinds of road of an UNWALLED stage, with a made pin and two mutants.
- S8: pipeline/base.ts and run.test.ts on loan. The rows' pin is made: 331 m by 20 m clear of the wall's line, the same at the line, 331 m by 42 m at the line with its lane inside (331 m by 43 m, the first wording, reads 20.2 m with the lane counted and could not go red).
- S15: `outsideLeastHa` 3: the made pin of 16, 8, 4 and 2 ha keeps 1 ha in a table made for the test, with 3 ha five of eight roads are bare, by the rule; flat 2, 3 and 5 are to be measured anew. A row's land begins at its lane's start. Nothing keeps its plots 30 m from the gate (ruled: the wall's strip and the road's own ground are what is kept).
