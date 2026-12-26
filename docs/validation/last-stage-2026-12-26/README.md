# The last round of the later walls and main roads: M0-c-03 S12 and M0-c-04 S8 (child HV, 2026-12-26)

**PAUSED 2026-12-26 07:55Z; goes on in a fresh session from workflows/lane-prompts/session-seats/children/resume/hv.md.** S12's build stands in the tree without its record; S8's LINE 5 must be mended first (review-2.md, points 1 and 2).

**M0-c-03 S12** (Q392, the cut at the map's edge; spec-M0-c-03-S12.json, review-s12.md, trial/s12-prototype.patch) is being built on 73647546. **M0-c-04 S8** (spec-M0-c-04-S8.json, review.md, trial/s8-prototype.patch) waits for the tree with S17, S23 and S12. Three lines went to M0-c-04 S18, child HE (for-M0-c-04-S18.json).

## S12: a main road that has come to the map's edge leaves the map there

Cause: `toEdge` cut a road only at an outermost lattice point or after a run of more than eight nodes at the edge. 237 towns on 73647546 (trial/count-s12.txt, moved-s12.txt): runs of 60 m and more beside the edge 118 to 6 for later roads, 34 to 0 for first ones. Three of the six are even slants out of the map; three start on a standing road at the edge and are S8's LINE 5. Six steep towns change their number of later roads or gates; with S17's prototype under both no gate is lost (count-s12-on-s17.txt).

## S8: five lines

1 Q381, 2 Q302, 3 Q375, 4 Q135, 5 Q392's other half: no later road starts or ends on another within 60 m of the edge. Tried on wip/whole-ahead-3 @ 23751bfe with S12's prototype, 69 chosen towns (trial/lp.txt): road ends stopped short of the edge by water 8 to 0, starts at the edge 10 to 0, roads left out 2 to 0 (relief-3000 44 has its road again), gates 732 and 732, 23 towns move. The count of all 237 runs.

## The other rows

* **Q375, second half: closed.** A far bank that no road reaches is no land of the last stage: river on 400 ha, seed 203: 0 cells beyond the river, 600 before (trial/far.mts, eb6b5101).
* **Q375, `coarse` CITY 23: no line here.** Laid on M0-c-01 S21's growing tree (12d26e2a): the second wall crosses the river and takes land where no road, no bridge and no gate is (picture coarse-23-and-relief-60-8.png, left). M0-c-01 S25 LINE 4 asks for that bank's road; if it gets none there, the later wall has to stay on the near bank, a line of growth/ then.
* **Q394 (b): closed.** Flat 15's group stood 53 m from the edge where the rule says 60; none of the count's towns has a group nearer than 60 m on 260b53dd or 73647546, for the ring itself is read.
* **Q384: no line.** 96 later walls by water: the wall keeps the bank to under 1 cm; its edge dips into the water along a shared bank on a few towns, 0.4 to 4 m deep. Deeper places, 7 to 14 m on seven towns, are likely where the edge crosses a small river; I did not look at each. The cause is `CROSS_MIN` in siting/rounded.ts (M0-c-01's): the edge may not come nearer to a point than a tenth of a lattice step. Whether a later stage reads the edge there I did not follow. Relief-60 38 has 28 m of wall in the water: Q380's town. Accepted (J910).
* **Q402: closed (ruled 07:43Z).** The ruling means the land that stands there when the later wall is laid. In none of the 237 towns does anything stand outside at that hour: the walled stages come first and the one unwalled stage last, so no suburb has grown before a later wall (trial: the order of the stages in every town on 73647546). What stands against a shared stretch in the end is a gate suburb of the last stage and lawful: relief-60 8 (21 ha, way:11) and relief-60 38 (8 ha, way:5).
* **Q403 (b), a broad part off the wall:** relief-3000 18, 22 and 23. On the steep hill the road coils along the wall's foot for up to a kilometre, and the suburb broadens only where the road reaches gentler ground; the steep strip between stays empty. S12 and S8 do not cure it (laid with both); the rule on thin ends was not laid on them. Accepted (07:43Z); the round on steep roads (M0-c-01 S25) may change them.
* **Q403 (c), the town cut off along the map's edge:** relief-60 52 and river 52. Their gate stands 1.1 to 1.2 km from the edge and a suburb may reach 1.2 km, so it runs into the frame, whose outermost points are never land. S12 and S8 do not cure it. A cure: a suburb's reach ends 150 m or more before the edge (`suburbReach`'s caller, `outsideWall`): given to child HE's S18. 2 towns.

picture-for-the-owner.png: three towns before and after S12. The refuters' findings and what was taken over: review-s12.md, review.md. Raw lines: branch wip/child-c04s8-runs, hv/.

* **Q326 is no row of S8:** all 25 places of the list lie on first roads (of S4), none on a later one; given to child HW's S13.
* **A pocket that a joined road shuts off (HG's S17): no line (ruled 07:43Z).** Over 100 last stages laid with and without S17's prototype the places that lack fall from 36 to 20; one town has more, relief-60 `coarse` 20 (0 to 2). Relief-3000 19 is not among the 100.
