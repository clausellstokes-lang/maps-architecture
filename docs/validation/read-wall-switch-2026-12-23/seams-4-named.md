# seams-4 (b): the tests that hold a NAMED town and go red with the rings drawn (child GH, 2026-12-23)

Nothing was mended here: the seeds are chosen once, on the chain's last tree. Base c35e6d36 with seams-4b.diff. "Needs" is what the new town must show.

| test (layout/test) | town | needs |
|---|---|---|
| backbone/backbone, junctions | flat CITY 1, 5 | 1: the count of junctions by kind (T 2, Y 1 before); 5: a three-arm junction with no through pair. The 8 m and 30 degree rules hold |
| backbone/backbone, width_knot | flat CITY 3 | a class change along a way |
| backbone/frame, 4 | small river 3535584350, 3207739920, 3418200249, 22 | a bridge site given up with no other in the band; the same and then no path; a span on a deck's wet edges only; any deck's way |
| backbone/span | small river town 2 | a route through a crossing site, its bridge built |
| backbone/spines, 7 | small flat 4078456246, 1104735897, 2787492733; small river 9, 1192931101, 238; EP-20 121 | a spur past an attach point (three); a join along the wall or across it refused; a way laid along the wall against its direction (two) |
| backbone/water | small town 1, made water | the outward part keeps its corridor (a bend beyond 36 000) |
| enceinte/commit, W_ATTRACTED | small town 3 | a way's vertex 10 cm off the edge |
| enceinte/pull, the default cost surface | small town 6 on a slope | a trace with no rung (goes with the pull: seams-1) |
| siting/clear, 12 | flat 1229, 1484, 1902, 2402, 2466, 2643, 3529, 3716; small flat 81, 136, 19818; small river 1220771869, 1918289972 | T's own contour meets the plaza (M0-c-01 S9 re-states these) |
| siting/decks, 2 | small river 3484178840; small town 3, made river | a gate on a deck; one deck re-solve and one re-draw (Q299 changes the re-draw) |
| siting/fwall, 2 | small towns on a slope | a route that enters the stage again (M0-c-01 S9 re-states these) |
| siting/picks, 2 | made rivers, seed 25 among them | a gate on a deck edge; wet nodes in the selection |
| districts/q133 | flat CITY 253, 476 | the perimeter's buffer rung; of the eight towns none is refused |
| infill/fabric/strips | small town 3 | lane ends on the setback, square to it: one stands at 62 degrees. LOOK AT THIS ONE: it may be a fault of S8 beside a small wall, not a number |
| growth/s5ab/growth | none left | |
| pipeline/base/run, two bridges | river from the south, CITY 5 | two bridges built on two ways |

testkit: layout/growth-s5cd/intermediates (flat CITY 9, 17, 20, 23: an unmarked dead end each, a reject on two); ladders/plain (flat CITY 1); layout/growth-s5cd, 'its record - ways keyed by the growth stage' (small towns 2, 3). bench: site, 60 m relief from the north, seed 3 (one bridge built with its span), and the check beside it that reads the same town.

**Red on the base as well, not from the rings:** siting/selection.test.ts, 2 (`this.x = a()` in infill/planner.ts); growth/s5cd/trim.test.ts, 2 (the site fixture, seeds 5 and 8: [14, 11] for [13, 11] and [8, 6] for [9, 9]).
