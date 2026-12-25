| id | line | the mutant | tests | rc | result | red tests |
|---|---|---|---|---|---|---|
| CTRL | - | no edit (the control: green) | graph commit stage frame bend | 0 | GREEN | 0 of 85 |
| L1a | LINE 1 | the filter back: runS4 hands commitRoutes the main gates alone | stage frame bend | 1 | killed | 3 of 33 |
| L1b | LINE 1 | the other gates put before the main ones | stage frame bend | 1 | killed | 3 of 33 |
| L1c | LINE 1 | the other gates in the reverse order | stage frame bend | 1 | killed | 3 of 33 |
| L1d | LINE 1 | commitRoutes drops a gate that no node carries | stage frame bend | 1 | killed | 3 of 33 |
| L1e | LINE 1 | commitRoutes gives such a gate a way | stage frame bend | 1 | killed | 2 of 33 |
| L2a | LINE 2 | cutLoops: the condition removed | graph commit stage | 1 | killed | 5 of 64 |
| L2b | LINE 2 | cutLoops: the condition asks for pins only | graph commit stage | 1 | killed | 5 of 64 |
| L2c | LINE 2 | cutLoops: the condition asks for held points only | graph commit stage | 1 | killed | 3 of 64 |
| L2d | LINE 2 | the second visit carries nothing | graph commit stage | 1 | killed | 4 of 64 |
| L2e | LINE 2 | the second visit carries its pin only (not its hold) | graph commit stage | 1 | killed | 4 of 64 |
| L2f | LINE 2 | the second visit takes the place of a pin the first visit has | graph commit stage | 1 | killed | 1 of 64 |
| L2g | LINE 2 | an unmoved route is cut without the condition | graph commit stage | 1 | killed | 1 of 64 |
| L2h | LINE 2 | an unmoved route is given up (does not end: the outer limit is the red) | graph | 137 | killed (did not end: the outer limit) |  |
| L3a | LINE 3 | the reach at 25 cm (graph.ts) | graph commit stage | 1 | killed | 7 of 64 |
| L3b | LINE 3 | the reach at 27 cm (graph.ts) | graph commit stage | 1 | killed | 9 of 64 |
| L3c | LINE 3 | the exact test back for two segments apart | graph commit stage | 1 | killed | 9 of 64 |
| L3d | LINE 3 | the exact test back for two segments that share an end | graph commit stage | 1 | killed | 3 of 64 |
| L3e | LINE 3 | the boxes of two segments compared without the reach | graph commit stage | 1 | killed | 3 of 64 |
| L3f | LINE 3 | a short segment read as a segment (laidPoints keeps every point) | graph commit stage | 1 | killed | 3 of 64 |
| L3g | LINE 3 | the unpinned point kept before a pinned one | graph commit stage | 1 | killed | 2 of 64 |
| L3h | LINE 3 | the two ends of a course not pinned | graph commit stage | 1 | killed | 2 of 64 |
| L3i | LINE 3 | the held and pinned points of a part not pinned (withoutCrossings) | graph commit stage | 1 | killed | 1 of 64 |
| L3j | LINE 3 | the loop counted from the first point of a short stretch | graph commit stage | 1 | killed | 1 of 64 |
| L3k | LINE 3 | the loop counted to the first point of a short stretch | graph commit stage | 1 | killed | 1 of 64 |
| L3l | LINE 3 | the third argument left out at the fold | graph commit stage | 1 | killed | 1 of 64 |
| L3m | LINE 3 | the third argument left out at the merge | graph commit stage | 1 | killed | 1 of 64 |
| L3n | LINE 3 | the third argument left out at the hold | graph commit stage | 1 | killed | 1 of 64 |
| L3o | LINE 3 | a meeting passed over where only one of the two segments was given | graph commit stage | 1 | killed | 14 of 64 |
| L3p | LINE 3 | one smoothed chain read exactly | graph commit stage | 1 | killed | 3 of 64 |
| L3q | LINE 3 | two courses read exactly (segments apart) | graph commit stage | 1 | killed | 3 of 64 |
| L3r | LINE 3 | two chains not read | graph commit stage | 1 | killed | 3 of 64 |
| L3s | LINE 3 | the boxes of two chains compared without the reach | graph commit stage | 1 | killed | 1 of 64 |
| L3t | LINE 3 | any point in common taken for a shared end, in one course | graph commit stage | 1 | killed | 1 of 64 |
| L3u | LINE 3 | any point in common taken for a shared end, between two courses | graph commit stage | 1 | killed | 1 of 64 |
| L3v | LINE 3 | the reach between two chains of one way at 26 cm | graph commit stage | 1 | killed | 2 of 64 |
| L3w | LINE 3 | that reach asked of every two chains | graph commit stage | 1 | killed | 2 of 64 |
| L3x | LINE 3 | two ways of one street read as one way | graph commit stage | 1 | killed | 1 of 64 |
| L3y | LINE 3 | no two chains read as one way | graph commit stage | 1 | killed | 1 of 64 |
| L3z | LINE 3 | the points laid into the shared end counted | graph commit stage | 1 | killed | 4 of 64 |
| L3A | LINE 3 | the fourth argument left out at the merge | graph commit stage | 1 | killed | 2 of 64 |
| L3B | LINE 3 | the fourth argument left out at the fold | graph commit stage | 1 | killed | 1 of 64 |
| L3C | LINE 3 | the fourth argument left out at the spur cut | graph commit stage | 1 | killed | 1 of 64 |
| L3D | LINE 3 | no second reading at the spur cut | graph commit stage | 1 | killed | 1 of 64 |
| L3E | LINE 3 | the first end of the fold's stretch left out | graph commit stage | 1 | killed | 1 of 64 |
| L3F | LINE 3 | the last end of the fold's stretch left out | graph commit stage | 1 | killed | 1 of 64 |
| L3G | LINE 3 | the joint's reach at 26 cm | graph commit stage | 1 | killed | 4 of 64 |
| L3H | LINE 3 | the joint's points read only as the earlier of the two | graph commit stage | 1 | killed | 1 of 64 |
| L3I | LINE 3 | the joint's points read only as the later of the two | graph commit stage | 1 | killed | 3 of 64 |
| M12 | LINE 4 | withoutSpurs hands withoutCrossings `() => true` for `clear` (both readings) | graph commit stage | 1 | killed | 2 of 64 |
| M21 | LINE 4 | withoutSpurs keeps a span's old index after a cut | graph commit stage span water | 1 | killed | 1 of 75 |
| M22 | LINE 4 | onGateSide keeps a span's old index after a cut | graph commit stage span water | 1 | killed | 1 of 75 |
| M24 | LINE 4 | rewrite hands every route to the cut, moved or not (does not end: the outer limit is the red) | graph | 137 | killed (did not end: the outer limit) |  |
| M24b | LINE 4 | the same in round S5's form, without the course given (does not end) | graph | 137 | killed (did not end: the outer limit) |  |
| L5a | LINE 5 | the pair left out is not listed | graph commit stage | 1 | killed | 6 of 64 |
| L5b | LINE 5 | the pair is listed as 'both_pinned' | graph commit stage | 1 | killed | 6 of 64 |
| L5c | LINE 5 | a gate near such a junction is listed as 'crossing' (the new reason asked first) | graph commit stage | 1 | killed | 1 of 64 |
