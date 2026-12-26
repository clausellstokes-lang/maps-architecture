# Review of the draft M0-e-02 S8, 2026-12-26

**In short: the fix shape holds, but the draft must change in four places.** The prototype adds a knot on one of the draft's own pin runs. Pin (d) lets its mutant live as the prototype is built. Cut rivers keep points at seeds the trial did not run. A cut main river has no pin.

All runs are on S7's prototype plus the trial's patch, not on S7 as built. "Run r60/4" means the 60 m relief at CITY, seed 4, river from 270 degrees, side rivers from 0 and 180.

## The four mutants

| mutant, as I built it | runs that change | pin that sees it |
|---|---|---|
| the joint bed's test left out, the prototype's `planCarve` test kept | none of the 480 small runs, none of r60/4, r60/8, r3000/8, r3000/10, r3000/11 | **none**; a made ground is needed, see 2 |
| the knots read after the easing | 6 ridge runs and r3000/8 | (b): 7 knots become 8 |
| the main river's width band for the side river | 17 rivers | (e) only: crater/TOWN fine cells/90/1 and crater/CITY fine cells/270/1 move without a point, and two rivers with a point stay as they were. (a) compares no side course, so it is not sure to see it |
| the corridors already laid not handed over | 91 of the 485 runs stop with "cells lie on a drainage cycle" | (a) at r60/8, (c) and (e) |

## Changes

**1. MUST. The knots of a side river that is refused but not cut.** A side river can fit alone, fail only at its join, and then be laid whole without the join. `fits` is false but nothing is cut. Run r60/4, a run of pin (a), is such a river. The prototype sets no knots there, so `knotsUpTo` runs after the easing: **105 knots before, 106 after**. With the trace's own knots kept, the controls equal the old ones byte for byte. README and draft do not mention it. Put, for the last sentence of (2):

> Its control knots are those the body has today, taken BEFORE the easing: `knotsUpTo` of the cut course, or the trace's own knots where nothing was cut (a side river that fits alone but not at its join; relief-60 at CITY seed 4 is one, 105 knots; the trial's patch gives it 106, a fault not to be copied). `knotsUpTo` is never called with an eased course.

Add to pin (a): "the controls of both side rivers are the same as before, byte for byte".

**2. MUST. Pin (d) and the joint bed's test.** No run refused an easing at the joint bed: not the runs above, not 240 runs with five side rivers. So the case must be made. It can be. In r3000/10, raise by 7 m one raster cell that only the eased course crosses (cell 286202 on the prototype). The uneased course stays as it was, and the easing is refused. But the prototype asks `planCarve` first, and that refuses too, so the mutant lives. `planCarve` is not needed there: a chain that fits the joint bed fits alone. With `planCarve` out, the fix still gives the old course (760 vertices), and the mutant's river is cut to 634 while its outfall still says "join". A test that hands its own check to the easing function proves nothing about runRivers. Put for (d):

> (d) through runRivers, on made ground: relief-3000 at CITY, seed 10, river from 270 degrees, side rivers from 0 and 180; one raster cell that the eased course of the second side river crosses and the uneased one does not is raised by 7 m. That river's course is then the uneased one, byte for byte. The same on a side river cut short (relief-3000 seed 8, or relief-60 seed 4, one such cell raised by 7 m): the river is not cut back further than without the easing. The easing's check for a side river asks the joint bed alone for the cap, not planCarve beside it: a chain that fits the joint bed fits alone, and a second check would hide the mutant.

On relief-3000 seed 8 and relief-60 seed 4 the fix finds another easing that fits (1 809 and 879 vertices). The mutant's rivers are cut to 1 124 and 312.

**3. MUST. Some cut rivers keep their point.** The trial ran the small fixtures at seeds 1 and 2 only. I ran ridge and crater at TOWN and CITY, both cells, four bearings, seeds 3 to 12, two side rivers: 320 runs, 960 rivers. 17 rivers moved, all rightly. **18 rivers still have a drawn point.** 15 are side rivers cut short, one is a main river cut short, two are whole side rivers at 90 degrees. All 16 cut ones are on ridge at CITY; all but one, at 90 degrees, are on coarse cells, 136 to 172 degrees sharp. In most of them an easing was refused because the course would touch itself. So "0 points" holds for the trial's runs only, and a checker with other seeds will call this a failure. Put after the evidence's "With the change: 0 points":

> on these runs. At seeds 3 to 12 the ridge fixture at CITY keeps points on 16 rivers cut short (15 side, 1 main; mostly coarse cells, up to 172 degrees), where no easing fits, mostly because the course would touch itself; for example river from 90 degrees, coarse cells, seed 4, second side river, near (110, 345) m. They stay, as S7's rule says: a stretch nothing fits stays as it is. The notes count them; they are no failing line.

**4. MUST. A cut main river has no pin.** (2) also eases a main river cut short, but the 7 such rivers in the trial have no point, so no named run reaches this code. A builder could leave it out and pass every pin. Runs exist. Put as a new pin:

> (f) a main river cut short: ridge, CITY, coarse cells, river from 0 degrees, side rivers from 90 and 270, seed 4, near (27, 452) m: a point before, none after, its knots and its two ends the same as before. MUTANT: a cut main river not eased (f).

**5. SHOULD. Name the reading of "a point" in the pins.** `m8.py` leaves out 60 m at the map's edge by default and then finds 9 places before, not 17. The 17 need `RIM=2`. A vitest pin cannot run it anyway. The course's own reading (`bankPoints` on the final widths) finds the same 10 small rivers before and 0 after. Put:

> In the pins a point is `bankPoints` on the body's course and final widths, inside the frame, and one drawn place is checked on waterPolygons' ring. m8.py gives the 17 places only with RIM=2 in its environment.

**6. SHOULD. Say what the last two mutants are.** "The main river's widths" can mean the band, the profile or the corridor. "Eased before the main river's corridor is laid" cannot be built as said: the side river is traced to that corridor. Put:

> the main river's width band (riverBandCm) handed over for the side river's (e); the corridors already laid not handed to the easing (a, c and e: the run stops with 'cells lie on a drainage cycle').

**7. SHOULD. The test "ends at the same receiving river" is never used.** It refused no easing in the runs where I logged it (320 with two side rivers, 240 with five, the made grounds). Put in MUTANTS:

> the test of the receiving river left out: no run of the trial or the review reaches it; make a case or say in the notes that none was found.

**8. SHOULD. Places and numbers come from the prototype.** S7 as built may trace other courses. Put before the pins:

> The places and vertex counts here were read on S7's prototype. Where S7 as built has no point at a named run, take another of the 504 that has one, and say which in the notes.

**9. SHOULD. S7's own tests.** S7's pin (c) calls the function whose arguments this line changes, while the clause says S7's lines are not this round's. Put in the clause:

> S7's tests may be fitted to the function's new arguments; what they expect does not change.

## Tried and not broken

* **Side rivers that join side rivers.** 240 runs with five side rivers each (480 joins to a side river): no error, no river lost, the same receiver, outfall and fit. No river without a point moved.
* **Touching another river.** In those 240 runs no eased course crosses another river more often than before, and none covers more of one.
* **Outlines.** Two of the 240 runs have other mending notes from the polygons, both on ridge at CITY. No body was dropped.
* **Ends.** Every one of the trial's 15 moved rivers keeps its first and last vertex.
* **Later rivers and the stream.** The easing draws no number. A later side river could still move if it meets an eased one; I saw none.
* **The trial's counts.** Its saved outputs give 17 places, then 0; 15 rivers moved; deepest cut 600 cm both times.
* **Pins (a), (b) and (c).** The named runs show the points before and none after, with the same ends.
* **Not run:** river mouths (no run asks for one; a side river is always eased without), lakes, whole towns, the hydro and water test folders, seeds past 12.
