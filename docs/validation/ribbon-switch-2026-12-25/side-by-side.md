# Main roads that run side by side in the land, and later roads that find no way (Q369, Q361, with Q300)

For M0-c-04 S17, the round after S20. All figures: the integration tree at 1caf2109d with the trial of S20 (s20-prototype.patch), S1 to S5.

**What is seen (Q369, class 1).** 103 cities (flat 1 to 12, river 1 to 45, relief-60 1 to 20, relief-60 `coarse` 1 to 12, others by name; relief-3000 5):
in 16 of them two main roads run within 45 m of each other for over 150 m beyond the last wall, 60 m about a common point left out
(tools/session/seat/besides.py): 18.9 km in all. River 16 1 117 m at 29 m, 20 1 899 m at 22 m, 30 888 m, 36, 84, 9; relief-60 1, 15, 16, 83,
`coarse` 1; relief-3000 3 5 111 m at 26 m, 1, 16, 11, 79. No flat town. One of the pair is always a LATER road (stage 1 of two, or stage 2): old
roads that meet or come within 60 m in the land have been one road since M0-c-01 S11 (`joinCourses`), and a last stage's forked road keeps off the ground
beside the standing ones since S10 (`markBeside`, `FORK_BESIDE`); a road of a WALLED stage, or one laid by its own place, asks for nothing of the kind.

**Rule 1, tried (side-by-side.patch, on the prototype).** In a walled stage the ground beside a standing road costs three times its own (`FORK_BESIDE`, as
the forked roads'), and the road goes to the nearest node of the frame that stands beside no road; where there is none, as before. On the fifteen
towns 17.9 km in fifteen → 7.0 km in seven; none left on the six river towns, relief-60 16 and 83:

| town | before | after |
|---|---|---|
| relief-3000 1 | 3 953 m in 3 pairs | 1 076 m |
| relief-3000 3 | 6 050 m in 3 | 3 890 m in 3 |
| relief-3000 11, 79 | 227, 168 m | the same |
| relief-60 1 / 15 | 717 / 274 m | 281 / 568 m |
| relief-60 `coarse` 1 | 1 222 m in 2 | 786 m in 2 |

What is left lies in the hills, where one valley or pass is the only way out. The ground beside a road made impassable instead of dear finds no way there
(tried, dropped). Gates of the second wall that stand: relief-3000 1 4 → 3, relief-3000 3 3 → 4, all others the same.

**Rule 2, not tried: a later road may END ON A STANDING ROAD.** Today every main road must reach the map's edge, and no road crosses another. So each road
that rounds a hill shuts a part of the land off for those after it: later roads left out (`outer`) on the second walls of relief-3000 18 → 24 with S10
(Q361 (a)); relief-3000 1's second wall has 3 of its 8 gates, 3 has 4, 11 2, 16 3, 79 5 (Q300, Q330). A road that joins the next one outside the wall has a way
always, and a pair in one pass becomes one road. That is what the ruling on old roads says already (J879, J880: roads that meet or run side by side are one).

**Rule 3 (Q361 (b)).** In a walled stage two later roads may leave a standing way at one vertex (river CITY 19, flat 9 at 240 ha); in an unwalled one not (S10).

MUST NOT BE SAID: that medieval roads joined so or so far from the gate, or that a source gives 45 m, 150 m or the factor three: these are our own choices.
