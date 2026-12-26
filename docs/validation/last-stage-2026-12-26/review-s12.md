# Review of the draft order M0-c-03 S12 (LINE 1), narrowed form

Read: `spec-M0-c-03-S12.json` as of 06:05, and the diff that lay in `re1-wt` at that time (cut at the first rim node unless the way there is over 100 m). Tried in a worktree of its own at 73647546 (`/home/user/maps-scratch/ref12-wt`). The direction holds: I found no road lost by it, no turn back and no crossing. The text needs seven changes.

**1. "Byte-identical where no road had more than 100 m at the edge" is false; roads that go straight out move too.** `frameEnds`' new places hold where the side is more than one lattice step (25 m) away, and the text says that is "a road cut under (a)", "and only there". But rim nodes stand up to 29.6 m inside the frame: on flat 1, 54 of 858 stand 25 m or more in. Three roads of flat 1 to 6, all cut at a rim node with 19 to 72 m of way at the edge, take a new end:

- flat 1, gate 4: node 27.0 m in, 72 m of way; the last piece is 53.3 m, on the base the foot, 27.0 m.
- flat 3, gate 0: node 27.3 m in, 54 m of way; 53.8 m for 27.3 m.
- flat 5, gate 1: node 26.9 m in, 51 m of way; 53.2 m for 26.9 m.

A builder who does exactly what is asked then meets a failing line. The other way round the claim fails as well: the base cuts a run of more than eight nodes at its first node, and the new rule goes on to a rim node within 100 m (`turning(100_000, 30)` in outward.test.ts: 19 nodes on the base, 21 now).
*Text, (b):* "where the nearest side is MORE THAN ONE AND A HALF LATTICE STEPS away (a rim node stands up to 30 m in)", in place of "MORE THAN ONE LATTICE STEP away"; `far(side) > 1.5 * spacingCm` at both places. *Text, session:* "A town is byte-identical where on the base every main road ends at its course's first rim node, with at most 100 m of way at the edge before it and dry ground there within eight nodes." The 1.5 is my proposal and has not been run.

**2. The bar "no main road beside the edge for 60 m or more" contradicts the rule.** A course may keep up to 100 m of way at the edge. On flat 1's own lattice I built courses that come from beyond 60 m, follow one row for at least 60 m and step out to the rim: `toEdge` keeps 399 of 836 whole, the longest with 79 m along a row 40 m inside. These are made courses, not least-cost ones; the wide form's count (77 towns: 0 and 0) does not carry over to the narrowed form.
The finished count of the 77 towns shows it (`edge.py r0 r1 --list`): 113 runs on the base, 10 left, of 64 to 84 m, on flat 12, 17 and 41, relief-3000 17, relief-60 5, relief-60c 5 and river 1, 28, 41 and 76. None is over 100 m.
*Text:* "no main road beside the edge for more than 100 m; those of 60 to 100 m are listed", in the bar and in the pins of the named towns. If 60 m is to stand, `OUT_CM` has to be smaller, and that needs its own count.

**3. The same bar has no exception for water, which the rule makes needful.** The search for dry ground now has no bound. A course of 30 nodes 50 m inside, with a strip of water between it and the frame, is cut at its 16th node: 350 m beside the edge, as asked.
*Text, added to the bar:* "but where water lies between the road and the edge all along that run; each named".

**4. One case to restate is missing, and it stands in another file.** The five of outward.test.ts that the text now names are the five I find (5 reds on the base, 10 with the change; flat CITY 61 with a last piece of 94.9 m, relief-60 with 104.6 m). A sixth is in meet.test.ts: `toEdge: cut at a rim node with water before the frame the road goes on to the next of its nodes beside the frame that is dry, at most eight on`. This is M0-c-03 S8's own pin ("the eighth node on is taken, the ninth is not").
*Text:* "CASES THAT CHANGE" for "CASES OF THE FILE THAT CHANGE", and added: "in meet.test.ts S8's case 'at most eight on' says now that the ninth is taken too". For "120 m, long": "121 m" (the slanted piece is 118, twice the side is 120, and the points are rounded).

**5. A course that begins on the rim is cut to its kept nodes, though it goes in and comes out.** The text counts the first node AT THE EDGE from the first node that is farther in, but not the first RIM node. A made course (rim, three nodes in, out to the rim) is cut to 1 node at `keep` 1 and to 4 at `keep` 4. The base does the same, but the draft's pin "one that begins at the edge, goes in and comes out" is red for it.
*Text:* "Both the first node at the edge and the first rim node are counted from the first node that is not at the edge, where there is one." In code: `nodes.findIndex((n, i) => i >= inner && rim[n] === 1)`.

**6. Near a corner "twice as far as the side" is not 30 degrees.** The place straight on may lie on another side than the nearest. From a node 58 m from the east side and 115 m from the north side, heading north, it is 115 m on, at 2.3 degrees to the east side; the test takes it as near enough. The run beside the east side is then at most 60 m, so the harm is small, but the reason in brackets is wrong and a pin at a corner would show it.
*Text:* "… or at most twice as far as the side and on that same side".

**7. The comments that state the old rule.** The header of stage.ts (lines 14 and 15: "long run beside the edge", "its next few nodes") and `frameEnds`' own comment ("at most `FRAME_RUN_STEPS` lattice steps away … then the foot") still tell it.
*Text, added:* "The file's header and the comments of both functions say the new rule."

**For M0-c-04 S8, not for this round.** `forkTo` (growth/mainRoads.ts) calls `atEdge(…, 1)` and gives the road up below three nodes. A fork that starts 62 m from the edge and runs along it is cut to 2 nodes, one that starts 50 m from it to 1: the fork is null. With `keep` 3 both keep 3 nodes. In the 77 towns of the wide form no road was lost by it.

## Tried and not refuted

- The sign of the slanted place, on all four sides and in both directions; the corner's bound.
- A second cut of a cut course: read, it changes nothing (mainRoads.ts cuts, calms and cuts again).
- Turns and crossings, wide form, 77 towns: of 930 ends none turns by more than 60 degrees at its last piece, and no last piece crosses another main road; the longest is 107 m. Roads by stage (856, 323, 263), gates (854) and unserved (10) are the base's.
- Narrowed form, 77 towns: roads by stage (856, 309, 260), gates (840), unserved (41) and ends at the edge (953) are the base's; no last piece turns by more than 60 degrees or crosses another road. The four loose ends short of the edge (94 m together) are the base's four; whether every way there is water I did not look. All 77 towns move, so the byte-identical town has to come from l160.txt.
- `rimByGround`'s test of dry ground calls `frameEnds` without a direction and is untouched. Nodes on a deck lie in water and are passed over.
- later-roads.test.ts, meet.test.ts and frame.test.ts were started in one run that my time limit cut off: the red in meet.test.ts is certain, the rest of that run is not known.

## What was taken over (child HV)

All seven. 1: 1.5 steps, laid and being counted. 2: the managing session ruled the 60 m, so the way allowed at the edge falls from 100 to 75 m and not the bar; counted anew. 3 to 7: in the text and, where they are code, in the prototype. The last paragraph goes to M0-c-04 S8.
