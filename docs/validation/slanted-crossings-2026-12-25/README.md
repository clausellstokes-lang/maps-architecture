# Walls that cross a river at a slant (queue row Q365, class 1)

Seen by the managing seat on 2026-12-25 while it read river towns on the integration tree `wip/wall-joined-3`. The measure and the drawing are
`oblique.py` and `slantdraw.py` here; they read the town measurer's lines (`tools/session/seat/town.mts`).

## What is seen

Where a wall crosses a river that lies along its way, it stands in the water lengthwise for 80 to 210 m, though the river is 20 to 55 m wide there.

| tree | towns | water gates | longer than 1.5 times the river there | over 60 m |
|---|---|---|---|---|
| 954237561 (with M0-c-01 S18, without M0-c-04 S14 and S16) | 57 river towns, CITY | 46 | 6 | 5 |
| bdad0996c (before M0-c-01 S18) | 41 towns, CITY | 34 | 7 | 6 |

On 954237561: river 190 second wall 207 m for 42; relief-60 23 first wall 190 for 35; river 11 its one wall 118 for 21; river 413 second wall 102 for 54;
relief-60 20 second wall 80 for 22; relief-60 38 first wall 46 for 28. On bdad0996c: relief-60 `coarse` 88 second wall 213 for 40 and 117 for 40; river 91 first
wall 155 for 34; relief-60 1 first wall 82 for 38; relief-60 `coarse` 15 first wall 81 for 31, second wall 66 for 36 and 49 for 31.
The rounds of walls at rivers (J896) take some of these away (a river of 40 m or more is no longer crossed); a river under the town's limit is still crossed,
and a slant there stays: river 11 and relief-60 20 above.

## Why

On the lattice the edge of the walled land is square at a river: along one bank, across, along the other. The rounding of 150 m draws that S out into
one slant through the river's bed. The wall's course takes the crossing where the edge has it (`crossWater`) and slides each end along its bank by at most
`trace.crossingSlideM` = 40 m, and only while the straight line to the wall's next point stays dry (`slideCrossing` in enceinte/course.ts). A slant of
100 m and more is out of its reach.

## What is asked (ruled, vetoable)

A WALL CROSSES A RIVER BY THE SHORT WAY: a crossing is at most 1.5 times as long as the river is wide there. That leaves the wall a turn of about 42 degrees at
each bank, so the law on corners (60 degrees) holds, and with no river of 40 m or more crossed no water gate is longer than 60 m, the most that arches with
portcullises are drawn for in M1 (J858). Between the place where the edge comes to the river and the crossing the wall keeps to one bank or the other, dry, as
C-0324's route along the banks does already for a bend. The edge itself stays as it is (J868: the trace squares a crossing, not the edge).

## What must not be said

That medieval walls always crossed rivers at a right angle, or that a source gives 1.5: the number is our own choice.
