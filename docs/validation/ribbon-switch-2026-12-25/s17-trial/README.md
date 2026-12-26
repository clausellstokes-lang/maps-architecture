# The trial of M0-c-04 S17: roads side by side in the land, roads that find no way (Q369, Q361, Q300)

Ran on 2026-12-26, S1 to S5, on 168 towns at CITY: flat 1-15, river 1-60 and 84, relief-60 1-30 and 83, relief-60 `coarse` 1-30, relief-3000 1-30 and 79. First on 05244901, then, the prototype carried over, on the round's base 260b53dd (S16, S20 and M0-c-02 S18 in it). No town was refused on any tree, none was left unrun. All numbers of the rules are OUR OWN CHOICES. Lines and rules in full: round-c04-s17.json.

## The count on the round's base (count.txt; a line a town in base.tsv, all.tsv, forks.tsv)

| | base | lines 1 to 3 (prototype.patch) | all four (with prototype-forks.patch) |
|---|---|---|---|
| pairs within 45 m for over 150 m: towns, metres | 42, 70 433 | 10, 7 599 | 8, 5 688 |
| the same without relief-3000 (137 towns): towns | 18 | 3 | 1 |
| within 100 m for over 400 m | 43, 153 766 | 10, 13 826 | 6, 8 450 |
| within 130 m for over 400 m | 59, 201 767 | 27, 31 768 | 15, 16 737 |
| gates of the second wall, of 897 counted | 863 | 887 | 887 |
| roads left out: walled stage / last stage | 24 / 3 | 0 / 1 | 0 / 1 |
| later roads in the foot of their wall (45 m), over 80 m from a gate | 3 198 m | 1 502 m | 1 502 m |
| two later roads of a stage at one vertex | 1 | 0 | 0 |
| streets through a wall off a gate | 5 | 5 | 5 |
| towns that move | | 47 | 74 |
| S5, ms: median, 9 of 10, most | 6 941, 12 500, 23 429 | 6 752, 9 976, 20 203 | 6 623, 9 402, 20 345 |

The ten gates that lack of 897 are no loss: each of the ten walls shares the older one's line, and that wall's gate serves both. No wall has a gate less than on the base, no road that the base lays is lost. 111 roads end on another in 41 towns, 104 to 7 669 m from their gate (middle 631 m), at 30 degrees or more (middle 56). Every town that moves has a road that ran beside another, found no way, or asked for a taken vertex; the others are the same to the byte. The one road still left out is relief-60 `coarse` 1's, last stage (`invalid`).

The earlier trial on 05244901, by the same count (base / side-by-side.patch / rules 1 to 3; its patch is prototype-05244901.patch, its count count-05244901.txt): towns with a pair within 45 m 45 / 31 / 17, within 130 m 61 / 56 / 25; second walls' gates 876 / 872 / 897; towns that move 111 and 48.

Widths are counted by besidesw.py, besides.py with its numbers free; ground about a common point is left out to 8/3 of the width (120 m at 45 m, 347 at 130).

## The order of the two preferences (where S16 and this round meet)

The plain way is searched as S16 searches it. What is new asks first over the ground off the foot of the wall alone (45 m, the 80 m about the gate free): other ground, then a road to end on. Only where neither gives a road, the same two over all the ground, and there the foot costs three times its own. So a joined road keeps off the foot wherever other ground is left. With the foot not dear in the second search the later roads lay 3 367 m in it, more than on the base; with it, 1 502 m. relief-3000 25 went from 522 m to 0; what is left is relief-60 15 and `coarse` 15, a strip between wall and river. Rule 3's taken vertices are asked in both of S16's searches of the way in.

## Who reads a main road's far end (paths under plat/, lines of the base)

* `Way.to`: growth/mainRoads.ts 1540 writes it, backbone/stage.ts 451 for S4. growth/prune.ts 206-265 and proposals.ts 358 read S5c's own streets' alone; bench/src/determinism/entities.ts 300 takes a junction's id or none.
* The junction of kind `end`: mainRoads.ts 1584. proposals.ts 486 joins a street to a T and never to an `end`. No road starts on either.
* The course's nodes, by `standingCourses` (mainRoads.ts 522): `roadSources`, `ribbonField`, `resettleT` (boundary.ts 125, 181, 447), `placeInList` (wallside.ts 126), `leadsOver`, `unwalledLattice` (mainRoads.ts 1697). None needs the last node on the frame.
* The frame itself: `outerReach` (939) and `spawnPrimaries` (1938) for the picks; clusters.ts 309, 372 follow a road to its end or 1 km.
* shared.ts, capacity.ts, districts/, pipeline/base.ts, the receipts in bench/src/site and bench/src/fusion, testkit's invariants: a way's class, width and line, never where it ends.
* Tests that ask for the frame: test/growth/s5ab/checks.ts 164-210, growth.test.ts 93-98. Both the round's.

So a far end on a road needs NO line of code outside mainRoads.ts. The design's sentence is laid by the managing seat.

**A bridge is never an end, as the code is.** S4 makes both ends of a bridge junctions (`bridgehead`), no vertex stands between (looked up on river 20, 84 and relief-60 16), and `roadFault` refuses a road that ends in mid-stream or on the shore (a made river; both `obstacle`), and takes one 20 m before the bank.

## Rule 1 needs a bound

Other ground cost 1.02 to 3.5 times the plain way's, over 1.5 times in 48 of 105 roads asked. `nearestReached` takes the node nearest in a straight line to the bearing's, never more than 102 m farther from it than the plain way's. side-by-side.patch had no bound and sent three roads round relief-3000 3. The width and length (130 m, 400 m) were tuned on 28 towns of the earlier tree (tuning.txt); 100 and 400 leave more, 130 and 250 join two roads more that would have parted again.

## The red test of later-towns, 'relief-3000 CITY 6 to 10'

It is red on this base for its second half alone: no two roads leave one vertex, but seed 6's pick 2 of stage 3 is left out. The fork always starts from one vertex of `way:1` and its first 25 m lie on that way (0.02 cm off its next vertex), so no line is lawful, and no other start was looked for. That no two roads leave one vertex does not close it. LINE 3 (b) does: such a vertex falls out, up to eight times, and only for a pick that is otherwise left out. Red on j-base, green on j-wt. It also lays the fork of relief-3000 11 that the base leaves out; that one then runs 1.6 km beside another at under 45 m.

## The last stage's forks (LINE 4, prototype-forks.patch)

A fork is measured from its start on, the 60 m about the start left out, against every standing main road, the one it leaves too. Of 43 pairs at 130 m 23 are left, 13 with a last-stage road; no road is lost. Without a bound four forks came out over twice as long (relief-60 20: 3.4 km for 0.6) and 12.7 km of pairs were left for 16.7. With it one is over twice as long as before, river 21's (2.1 km for 1.0), whose own plain way moved with an earlier road. By eye river 84 and river 16 are better: the fork leaves on the free side. relief-3000 22 is as before: one valley, three forks in it.

## What looks wrong (pictures: base left, lines 1 to 3 right; river-84-forks-q.png: lines 1 to 3 left, all four right; black S4's roads, blue stage 2, green stage 3)

* River 20 and 84: good.
* relief-3000 1, 3, 9, 16: a ring road round the second wall, now clear of its foot (accepted, no cap). In relief-3000 16 one gate's road goes 5.2 km round the town before it ends, on a hill the longest 7.7 km.
* relief-3000 8 keeps 950 m of two second-stage roads 27 m apart: no better vertex was found.
* About half of the joined roads end on the way they left inside the wall: a second gate on one road.

## Not run, not sure

S8 not at all; S6 on twelve moved towns with all four lines, none refused. Towns with three later stages, TOWN and METROPOLIS: none. Eleven test files of s5ab ran on both trees: 16 reds on j-base (later-roads.test.ts does not load there: 'router' before its initialization), 15 on j-wt with either patch, the same ones but later-towns' title above, now green. The rest of the folder and the other folders did not run. The counts ran with counters in the code; prototype.patch without them gave the same 28 towns to the byte, and with prototype-forks.patch the same stages on twelve.

## Held against the code and the runs by the child's own session (the earlier trial, 05244901)

besides.py itself on the 168 towns of each tree: 87 534, 66 482 and 8 672 m, as above. prototype.patch gives the tree that was counted. Lint finds nothing in the code. `pnpm scan` has one unreviewed hit, packages/layout/src/pipeline/base.ts:728, and the untouched base has it too. Two roads on the two banks of one river would count as side by side: over the 137 towns without relief-3000 no pair has water between its roads. Seven sentences of round-c04-s17.json were made narrower after the trial; none asks for other code than the prototype's.
