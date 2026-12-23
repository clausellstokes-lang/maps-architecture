# The shape of a town wall (2026-12-23, J855)

**The owner's word (2026-12-23, about 00:35Z):** "Hey when it comes to walls don't discount the geometry of turns and curves. You have a lot of sharp curves but the point is defense so most would try to maximize that dispersion if force wouldn't it?" and, at about 00:37Z, "Do you agree?" The answer was yes, with two limits (below).

## What was measured
One measure for every wall line (`measure.py`; `wallturn.mts` derives our walls): the turn at each vertex between the chords to the points 25 m back and 25 m ahead, so that a corner spread over two vertices counts once; the line's total turning over 360 degrees, read every 25 m (1 = a line that only ever turns one way); its length over its convex hull's.

| CITY, the innermost wall (median) | towns | corners pointing out by more than 60 degrees, per km | sharpest outward corner, inside angle | total turning | length over hull |
|---|---|---|---|---|---|
| reference towns of the size that §13.5 pairs with CITY | 11 | 0.19 (nearly all where a castle joins the wall) | 97 | 1.6 | 1.013 |
| the same, three sizes together, p10 to p90 | 37 | – | 67 to 142 | 1.3 to 2.1 | 1.00 to 1.03 |
| ours, flat | 14 | 0.98, all but one at gates | 63 | 6.2 | 1.052 |
| ours, river | 5 | 1.14 | 31 | 8.7 | 1.112 |

Our later walls: flat (4) 0.43 a km, turning 7.3, over hull 1.053; river seed 303: turning 8.8, over hull 1.22, with a tongue of 600 m up the river.

## Why
1. **The points.** A stage's land is `T <= t`, and the travel time runs faster along the main roads (§4.2 S3 (6)), so the edge reaches out along every one of them. The gate is pinned at the tip, the smoothing and the pull move everything but the pin, and §4.4 S5a (3)'s "no interior angle < 100 degrees" cannot act on a vertex that may never move.
2. **The wobble.** The edge is the staircase between chosen and unchosen lattice nodes (`marchingRings`, siting/levelset.ts), smoothed by two short Chaikin passes; the wall keeps a vertex about every 31 m of it.

## The ruling (J855, vetoable)
**A walled stage's line is ROUNDED: the same amount of land, inside a line that nothing narrower than twice a rounding radius sticks out of or cuts into.** Gates stand where the main streets cross that line. Between gates the wall runs in straight lengths of about two tower spacings with wide turns. The radius is a cell of the walls table, chosen by measurement against the reference figures above.
- It holds for every town, flat ones too: all walls move ONE time, in the one change (J848, J854 and this word).
- **Two limits.** The wall still follows a bank, a ridge or a cliff where that is its defence, and may turn there, but never in an outward corner under 100 degrees; where a castle joins it, the castle's own corners stand. A pointed trace is right for a wall built against cannon (bastions): that is an era's kind (§4.8's tower kind `bastion`), a later milestone's, never this default.
- Round towers (M1, §4.8: at every turn above the threshold and along the straight runs) stay as planned. They are what spreads the force of a blow; the line's part is that defenders see and cover each other and that there is less wall to man.

## The sketch
`sketch.py` and `draw.py` lay a rounded line (tips and notches narrower than 2 x 100 m removed, area kept, a point about every 70 m between the crossings of the main roads) over two towns drawn from M0's base run (`today-and-rounded.png`, shown to the owner). River CITY 303: 12.7 km of wall become 10.3, 18 sharp corners become 0. Flat CITY 101: 10.5 km become 10.0, 7 become 0.
At a radius of 40, 60, 80, 100, 130 m the innermost wall of flat 101 turns 2.9, 2.8, 2.9, 2.8, 2.4 times (6.2 today), river 303's 4.0, 3.8, 3.2, 2.7, 2.3 times (11.8 today); at most 2.1 % of the land changes sides. The sketch knows no water, no ground and no streets: it shows that the rule works, not the form to build.

Who builds it: docs/validation/spec-river-towns-2026-12-23/brief.md (the edge itself, S3 and S5a) and docs/validation/spec-c02-s9-2026-12-22/brief.md, LINE 5 (the wall laid on it).

## The owner's second word (2026-12-23, 01:09Z, J857)

"One other thing. Shouldn't walls be at minimum straight or convex ( I mean curving inward) to repel attacks outside of it. Aren't your walls in your example having structural weaknesses by curving outward? Is that historically accurate?"

**The answer: yes between the towers and at the gates; no for the ring as a whole.** A closed ring has to turn outward by one full circle. What matters is where it turns and what covers the turn.
- Vegetius, De re militari IV 2 (thelatinlibrary.com/vegetius4.html): the ancients did not want the circuit straight; winding bends, more towers at the corners, so that whoever brings ladders is hemmed in from the front, the flanks and almost from behind.
- Tacitus, Histories V 11: Jerusalem's walls were "skilfully obliqued or bent inwards" so that an assailant's flank lay open.
- Vitruvius I 5: corners that jut out protect the enemy; towers project beyond the line of the wall; round towers stand a ram better than square ones. So an outward curve is no weakness of the masonry; the weakness is of cover: nobody sees the foot of the wall round an outward bend without a tower.
- Not found: what Philo of Byzantium says of his six outlines (the two papers that treat them answer 404).

**Measured on the example** (`gates.py`, `gates-out.txt`): all 7 gates of flat 101's inner wall and 6 of the 7 of river 303's stand on a tip turning 23 to 152 degrees outward over 35 m arms; the straight line between the wall's points on either side lies 7 to 34 m behind them.

**The ruling, added to J855's (vetoable):**
1. Between two towers the wall is straight, and EVERY outward bend carries a tower, however slight. (M1's rule takes turns over 25 degrees only: to be changed there.)
2. No gate stands on an outward bend: over 70 m arms its turn is at most 10 degrees outward, and inward is free up to the 100-degree rule. It slides along its street to the line between its neighbours, which carry the turn, and a tower stands on each side of it (M1).
3. Broad inward curves of the edge stay. The rounding fills only what is too narrow; it never makes the ring convex, and length over hull is a report, not a target.
4. The radius is 150 m (child FR's table over 38 CITY towns).

## The owner's third word (2026-12-23, 01:32Z, J858): the same over water

"Should be the same for portcullises on water ways: No gate sits on an outward bend. Each stands on a straight stretch or slightly set back, with a tower on each side. In those two towns, that moves the gates about 7 to 34 m along their streets."

**What today's code does right:** the wall crosses the water in one straight edge between two bank points (C-0300 (3)). **What it does wrong:** how it gets there. `watergates.mts` reads the heading of the wall over the 70 m before one bank and the 70 m after the other. Integrated river CITY 303, second wall: two crossings, rivers 37 and 59 m wide, the wall turns 155 and 177 degrees outward across them: both sit on the tip of a tongue, where the wall runs out along one bank and comes back along the other. Its first wall crosses at 12 and 21 degrees outward, but slanting: it bends by 21 to 54 degrees at each bank. In eight more river towns (seeds 1 to 7, 101) no wall crosses a river, so the trial set for this rule must be picked by hand (watergates-out.txt).

**The ruling (vetoable):**
1. Across the whole crossing the wall turns at most 10 degrees outward; inward is free up to the 100-degree rule. The crossing is one straight edge, as squarely over the river as the band allows, and slides along the river as a road gate slides along its street.
2. A tower stands on each bank (M1). The bank points stay vertices of the line; no other vertex stands within 12 m of them.
3. M1 draws the wall over the water on arches, each closed by a portcullis, up to 60 m of water; over a wider river the wall stops at the two bank towers and a chain hangs between them.
4. A river bend between the banks that leaves no straight chord in the water (C-0324) is the one lawful exception: counted, by name.

**Is it how it was done?** Two towers facing each other over the river are well attested: at York a chain hung over the Ouse between Lendal Tower and Barker Tower (en.wikipedia.org/wiki/Lendal_Tower); at Nuremberg the walls of 1320 to 1325 crossed the Pegnitz, and towers that closed the river with chains still stand (en.wikipedia.org/wiki/City_walls_of_Nuremberg). No source read here says how the arches themselves were closed; the portcullis in each arch is the owner's word.
