# The gate route ends a chain beside the vertex it was asked on (2026-12-25)

Queue row Q346. Found by gate main8, traced by one reader, tried again by a second who set out to refute the first. Trees: 0d734b500 (with M0-a-05 S18) and 14300c137 (without it).
No file of plat/ was changed; the two diffs here are trials.

## What happens

M0-a-05 S18 gave `insertChain` a last way out: a search through the gates of a segment's band (`portSearch` in insert/snapRound.ts, `portRoute` in insert/insertChain.ts). An end that is
not joined yet is looked for at its input point, then within 36.8 cm, then within 73.5 cm (`PORT_RINGS`). Nothing says that an end asked exactly on a standing vertex must land there, and the
judge reads clearance, the frame and the distance alone. So the route may commit such an end up to 73.5 cm away, across standing edges. §3.6 step 2 does not allow it.

The buffer's scratch overlay asks for just that: where two neighbouring sides of a ring end on different vertices it lays a bridge from the one to the other (`bridgeGaps`, arr/winding.ts) and
takes the commit for a joined pair. A bridge that ends elsewhere leaves the ring open; the gap is then closed by the shortest walk, back along the ring itself, and the ring's area is lost.

## Figures

| case | exact | with S18 | without S18 |
|---|---|---|---|
| three triangles with sides over 1 m (`rings2-5.json`), united | 682 701 cm² | 190 418.5 | 682 701 |
| one chain of nine points, buffered (`case2-7.json`) | 9 471 202.5 | 8 473 345.5 | 9 471 202.5 |
| the gate's case: two chains (`case0.json`) | 26 936 038 | 23 716 087 | 26 936 038 |

- Ring sets drawn round the triangles (`sweep.mts.txt`): with S18 257 of 590 have a bridge that ends beside its vertices and 222 a wrong area, every one of them with such a bridge. With `cure-end.diff` 0 and 0 of 628; on 3 000 star-shaped sets 0 and 0.
- Both halves are needed: the start alone cured leaves 124 of 455 areas wrong, the end alone leaves 8 bridges of 458 beside their vertices.
- Through the door of a transaction (`door.mts.txt`) such a chain commits as a `way` too, and no row of §3.10 at the batch, the stage's end or the save objects. Asked the other way round, both its ends leave their vertices.
- Towns: 24 CITY towns (flat, river, relief-60, relief-3000, seeds 1 to 6), S1 to S5, 2 404 209 insertions: the route is not used once. Flat CITY 751 uses it once at S6, in the union that makes the settlement's outline: the outline lies up to 41 cm off the exact one, a false hole of 0.12 m² is dropped before anybody reads it. With the cure the outline is the one from before S18.

## The cure (`cure-end.diff`, six lines, on 0d734b500; it applies on 656df5f8c too)

An end asked exactly on a standing vertex is looked for on that vertex alone; where no path reaches it the route gives nothing and the base's refusal stands. packages/kernel/test/insert at 200 runs:
607 passed, 2 red, both of them pins of the very commit that is wrong (integrated-751 in gates.test.ts and router.test.ts). The agreement test at seed 1798215468 with 1 000 runs: green.

Not run with the cure: the bands and kerb folders, the booleans and faces agreement tests, other seeds, B-FUZZ's census, whole towns, lint and types.

## What it does not touch: a vertex left on the other side of a line (queue row Q357)

A committed course may pass a standing vertex on the other side than the asked line does. The gate route does it once in S18's register (trio-classC-capture: vertex (10467, -11989), 5.9 cm to one
side of the asked line, 32.6 cm to the other side of the course), but the ordinary passes do it as well: 76 of 25 663 commits on town-like ground, 79 of 3 891 on ground crowded with lines 26 to
55 cm apart; the vertex lies within 16 cm (32 on the crowded ground) of the nearer of the two lines. `cure-side.diff` closes it for the gate route alone and is kept for that row.
