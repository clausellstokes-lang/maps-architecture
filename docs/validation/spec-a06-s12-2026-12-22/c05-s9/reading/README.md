# The fresh reading of round-c05-s9 on ccc53f28 (2026-12-25)

**Verdict: no line is wrong; the round can go out once `edits.json` (12 edits) is folded.** LINE 2 closes the leak, and its change in legality.ts alone holds both towns that leak on the base. The text had one weak place (it never says that the exclusion of the step's first centimetre goes), and three pins name towns that have moved on this base. `on-top.patch` goes on prototype.patch.

**(a) The text against the tree.** Every line number that the text gives for proposals, legality, the tests, the notes and measure.ts was looked up and stands. prototype.patch applies; ends, edge and legality: 83 of 83 green with it, 35 of them red without it. Red on the base without the round: trim 3, rim 4, city 2, intermediates 4, derive 2. With it trim, rim and city keep those nine; the pin of LINE 5 at seed 24, three of the four towns of intermediates and the seed of derive do not have their state here. New ones: rim seed 31 (green with and without the round, red under its mutant), plain 43, 6, 20, derive seed 2 (12 of 12 green, 2 red under its mutant). growth.test 22 of 22, bar-1 to bar-4 28 of 28, intermediates 4 and derive 12 green with on-top.patch.

**(b) The six repairs, by hand inputs on the prototype** (about 25 states).
| repair | tried | came out |
|---|---|---|
| a bay whose far side is at the step's end | a corner at the end; two bays; far side 0.5 cm before the end; bays of 1 cm and less | ends in the first bay, or on its edge; nothing inside is cut |
| a side run along | a notch beside the line, back inside after it; leaving along a side; a side up to the step's end and beyond; a side 1 cm off | ends on the corner where the side starts; the last is refused as `parallel` |
| the cut where the last step left | the first point laid beyond the edge | cut there and gone; without the round it stays provisional for ever |
| a first or last point laid across the edge | the pins alone; my own state (going back in) grew no street | as pinned |
| a street cut on its origin | pin 17, and with the street left a lane | goes; the other's T is with the way it left. Two others ending there: not reached, my second street was refused |
| a crossing a hair beyond the cut | a second way 36 and 45 cm out | ends on the crossing, no loose arm |

§4.4 S5c (a street ends at the band, a shore, a reservation; only provisional spines are trimmed at the boundary) agrees with all six. No input was found on which a repaired rule is wrong.

**(c) The leak.** Streets of the last stage, `primary` and `through` apart, more than 5 m outside the outline and the walls, and the time of S5 (single runs, other work on the machine):
| town | the knot before the edge | without | with | S5 without, with |
|---|---|---|---|---|
| ccc53f28, flat 86 | 0.909 cm | 86 341 m | 0 | 12.3 s, 6.4 s |
| ccc53f28, flat 31 | 0.999 cm | 285 m | 0 | 11.1 s, 10.1 s |
| suburbs, flat 6 | 0.419 cm | 285 169 m | 0 | 28.9 s, 9.1 s |
| suburbs, river 1 | 0.167 cm | 185 m | 0 | 7.9 s, 9.5 s |

Each has one street vertex within 1 cm inside the edge from which the street walks out, and with the round none has. No other town of the 44 has such a vertex, so the others prove only that nothing else breaks. No town was refused on either side. On ccc53f28 the other twelve towns, flat 5 and river 9 among them, are equal way by way, vertex by vertex (S5's record was not compared). With suburbs 26 of 30 are equal; river 4 and 8 move by LINE 2 at a setback line (a laid end touches it; a knot 0.25 cm before it). All of S5: 219 s without, 207 s with; without flat 6 it is 190 s and 198 s.
*What the round leaves on both sides:* flat 9 (26 m) and river 7 (24 m and 31 m) are lanes that run at most 16.6 m outside the outline, first or last point outside; none has a vertex within 1 cm of the edge. Eleven more lanes in nine towns run 2 to 13 m so. These three are no grown streets: their pieces are 39 to 79 m long, a grown lane's step 15 to 25 m. So they are the lanes handed over with the suburbs' rows, laid before the queue without a legality test (reader-build.diff; its README, point 4); the eleven were not looked at one by one.
*The order of the text matters:* with `ignored` changed and the guard at line 600 kept, flat 6 is vertex for vertex the unrepaired town.

**(d)** `exitOf` as written takes one ring; with `rings` a list (on-top.patch, today a list of one) it takes several that lie apart, at no cost; rings that overlap would need their union first. No town with several rings was run.

**Not done:** the lists of 150 flat towns, the 780 rims and the random areas were not run again on this base; most mutants of the text were not repeated (four were run: the guard at 600, the centimetre for every kind, the class not asked, the record's point in measure.ts).

**Looked at afterwards (the session, 25 December): flat 9 and river 7 on the suburb trees.** What stands outside is no grown street. It is way:79 of flat CITY 9 (a lane 95.5 m long, 26 m of it more than 5 m outside), and way:71 and way:72 of river CITY 7 (137 m and 206.5 m, 24 m and 31 m outside). Every vertex of all three, taken to the metre, lies within 0.6 m of a line of the stage's `boundary.lanes`, the lanes along the wall's face that S5c lays before its queue. LINE 2 does not reach them, and they are the same with and without the prototype.
