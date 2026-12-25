# Subject O: roads that run on along the map's edge (N-s7-1, N-s7-2 of M0-c-03 S7)

**What was seen.** A road out of a town ends where the ray of its last lattice step meets the map's edge. Where that step runs
nearly along the edge, the ray meets it far away: of 3 948 roads kept as S3 gave them the last piece is longer than 50 m on 137,
than 500 m on 43 and than 1 km on 18 (flat CITY 61, `gate:1/out`: 4 097 m). And the course itself does it: a road whose own end
lies farther along the border runs to it node by node, beside the edge. From 43 of 101 rim nodes that LINE 2's bank rule gives,
the last metres to the edge are water, so the road ends on the bank 3 to 30 m short of it.

**The cure tried.** `road-ends.diff`, from the repository's root, against the chain's trial tree (`wip/trial-j2` @ 51ed48e08); its
part of `backbone/stage.ts` applies to M0-c-03 S7's build (9f3b0f77b) and its part of `growth/mainRoads.ts` to M0-c-04 S9's
(7d41009d8). Three parts: `frameEnds` (straight on where the edge is at most two lattice steps away, else to the side nearest to the
node; the first of the two whose way is dry), `toEdge` (a course ends where it first comes to the edge, or where a run of more than
eight nodes beside the edge begins; the gate's held corridor stays), and `rimByGround` with a question for dry ground.

**Measured**, 64 towns S1 to S5 with and without it (flat 1 to 21, 23, 24, 61; river 1 to 12, 20, 190, 239, 413; relief-60 1, 6, 12,
44, 64, 95; `coarse` 1, 9, 15, 20, 88, 197; relief-3000 1, 11, 12, 13, 14, 16, 24, 27, 79, 96), read with `ends.py`:

| | without | with |
|---|---|---|
| road ends (streets of S4 and S5b) | 910 | 915 |
| ends short of the map's edge by more than 0.5 m | 25 | 0 |
| roads that run within 60 m of the edge for more than 150 m | 82 | 16 |
| the longest such run | 1 878 m | 505 m |
| towns refused | 0 | 0 |
| later roads that find no way | 29 | 25 |

Gates and walled land are the same on all 64, the walls to the last bit on 61; on three towns the second wall follows a later road
that ends elsewhere. What is left of the runs lies 45 to 56 m from the edge, just inside the two lattice steps (50 m), and swings
out and in again; on a map 5 km wide that is a road that leaves at a slant. Small frames (30 ha, 6 ha walled: river 9, 45, flat 4,
relief-60 9, 22) build, none short, none along the edge.

**Not done here:** the pins and mutants (LINE 4 of M0-c-03 S7), the pin for the later roads (the session's seam on the next common
base), a census over the 1 493 towns of the round.
