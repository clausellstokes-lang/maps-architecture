# The trial of M0-c-02 S18: a wall crosses a river by the short way

Trial seat, 2026-12-25 to 26, on 95423756. `prototype.patch` is the working form (water.ts, course.ts, plane.ts of enceinte/; it type-checks and passes lint); `figures.txt` has
every wall that moves, `walls.png` the 15 walls with a long crossing (grey and orange: today; black and red: the prototype; pink: the edge). The round's text is `../round-c02-s18.json`.

## The form: a third one, in the course alone

`layCourse` lays the wall as today. Only if a crossing of the finished course is longer than 1.5 times the river there is it TURNED about its own middle until it is short enough; before and
after it the wall walks the banks on land, 15 m off where the water lies outside and 8 m where it lies inside, drawn taut; the walked bank is told in `shores`. Then the course is laid once more.
Where the middle costs a gate its place or makes a gate or a crossing turn outward, a quarter and three quarters of the chord are tried and the best stands. Where nothing holds, the crossing stays and is told ('slant').

- **Not form 1** (routing in `crossWater`, built first). It moves the plain trace's ring too: 17 frozen cases of three test files went red. The plain line is the last a town has, so a change
  that can be refused may cost a town its map; and no town of the count has a slant on it. Its pick from a grid of shore points let the wall jump by up to 29 m when the edge moves by 1 cm.
- **Not form 2 as drafted** (a longer slide). A slide goes to the shortest chord: square to the bank, so a corner of 71 degrees. The turn stops at 1.5.
- It needs **no line in trace.ts**, siting/, growth/ or districts/.

## The river's width

`riverWidth`: oblique.py's measure, in one function, with one change. The least of the shortest chords through the quarter, middle and three-quarter points, **read on the outer ring alone**. Tried on made shapes:
a bend, a slant, a mouth and the river above it give the true width; beside an island's tip 5 m off, oblique.py's reads 17.6 m for a square crossing of 30, the outer ring gives 30.
A pond is never a crossing by the rule that stands (its shore is at most twice the chord: a graze). Weak: a notch narrower than the river in the very bank where the wall crosses (12 m read for 30);
such a crossing is squared for nothing. The middle one of the three would mend that, but it let river 11 keep a crossing of 61 m where the river is 31.

## The count

504 walls: river CITY 1-120, 190, 239, 413; relief-60 `default` 1-60, `coarse` 1-60, 88, 114, 156, 233, 381, 439; relief-3000 1-30; the small river frame (30 ha, 6 walled) 1-20. The base ran S1 to S5 on all.
The prototype's `layCourse` was laid on every wall's stored input; S1 to S5 on the 48 towns with a wall over water or a wall that moves.

| | base | prototype |
|---|---|---|
| crossings; longer than 1.5 widths; longest ratio | 112; 16 on 15 walls; 10.3 | 112; **0**; 1.48 on the walls that move |
| crossings over 60 m | 14 | 5 (rivers of 42 to 54 m) |
| towns refused | 0 | 0 |
| walls without a course | 1 (river 9, small frame: a street in a crossing) | the same 1 |
| corners over 60 degrees | 53 | 49 |
| gates / crossings that turn outward by over 10 degrees | 34 / 4 | 33 / 2 |
| gates left at their old place | 14 | 12 |
| streets through a wall off a gate (the 48 towns) | 2 (river 239) | the same 2 |
| walled land, largest change of one wall | | 0.39 % (relief-60 23) |
| walls that move | | 15 with a long crossing, 5 by the class 2 rows |
| the other 29 of the 48 towns: walls, streets, stages | | the same to the byte |
| S5, mean of the 15 towns with a long crossing | 7.2 s | 10.9 s |

TIME is the price: a wall with a long crossing is laid two to four times (0.4 to 2.5 s becomes 1.1 to 4.3 s); `coarse` 233, whose edge is slow today, goes from 5.7 to 20 s and its S5 from 14 to 36. Without it the mean is 6.7 to 9.2 s. Other towns pay nothing.

**The number.** 1.5 costs no wall its course and no wall its corners. At 1.3: 17 walls move, longest crossing 69 m, 3 over 60 m, 9 corners over 60 degrees on the 48 walls over water (8 on the base and at 1.5). At 1.8: 12 walls move, longest 96 m, 11 over 60 m, 8 corners.

## The class 2 rows

- **Q333, proven, on other towns.** `coarse` 156 and 381 have no such corner on this base; the two of `coarse` 233 are 27 and 11 m off the edge, one at the edge's own corner, and stay. River 37 and 44 (87 degrees) and relief-60 32,
  `default` and `coarse` (72, at a gate 'far' because of it) have it and lose it. Worse by it: relief-60 31, gate 0 outward by 28.8 degrees for 25.2.
- **Q337, proven on made squares**; no town has it. Of 900 squares 221 of 3 484 gates are bent without being left themselves, 8 with the rule; no course lost. It is also Q354's first place (N-122).
- **Q334, not reproduced.** `coarse` 439 has its course here; 567 layings of 27 walls with the band moved by up to 30 cm, and 500 made rings beside a pond on steep ground, gave no 'out of the band'. Not in the round.
- **Q354's other two and Q358**: `coarse` 114 has all its gates placed and `coarse` 17's sharpest corner is 28 degrees on this base. N-123's square was not looked for. They stay in the queue.

## What is not proven, and where it is weak

- **Steadiness.** With the edge moved by up to 1 cm the 14 walls (without `coarse` 233) move by at most 26 cm, but for river 190 (1.3 m), relief-60 17 (1.5 m, one of three) and relief-60 38 (**14.6 m**, one of three: another turning point wins); the base's worst
  is 48 cm. Four stored edges of course.test.ts break P6's 50 cm in the same way (0.7 to 13 m).
- **Red tests.** With the prototype 9 of 62 tests of course.test.ts and 17 of 34 of repair.test.ts are red: 20 on stored edges and shore fixtures that move by LINE 1 (points, digests, layings, P6), 6 on made squares that hold a gate
  at its old place (LINES 2 and 3). The other files run (banks, water, crossing, chord, bend, frame, laid, words, later-course; PLAT_FUZZ_RUNS=50) have the base's five reds and no other.
- **The plain trace keeps its slants** (a made river: 144 m for 30). Its walls are few, and none of the 504 had one.
- A made river 60 m wide at 8 degrees leaves a corner of 62 degrees (60 today). Made sites that hold: a gate 90 m off, a road along the bank, a core 12 m inside, the frame 45 m outside, a wavy and a narrowing river. **At the map's edge it does not hold:** with the frame 20 m outside the edge (clearance 15) no turning point holds, and a crossing of 83 m for 30 stays, told 'slant'. An island in the crossing and a river that ends in a lake beside it have no course before or after. A gate whose road meets the edge in the river ('a street in a crossing') has no course before or after.
- The pins' stored walls were not written as fixtures, NEAR was not run at full strength, S6 and S8 not at all. The prototype was built in one night: its text in the entry rules, not its code.

## Added by child HD after the trial

Three conditions were added to the form and to `prototype.patch`: the settled chord is asked again for its length, the walk keeps `apart`'s distance from the wall before it, and 'slant' is told beside another word.
On the 48 walls over water and the five of LINE 2 every answer stays the same to the byte, and so do the made pins. Steadiness was measured again with eight draws a wall instead of three
(`inputs/nudge8.mts`): relief-60 38 14.62 m (2 of 8), relief-60 17 1.52 m (1 of 8), river 190 1.27 m (5 of 8), relief-60 `coarse` 38 0.73 m (1 of 8), the other ten at most 27 cm; base at most 48 cm.
`inputs/` holds the walls' stored inputs and the scripts that read them.
