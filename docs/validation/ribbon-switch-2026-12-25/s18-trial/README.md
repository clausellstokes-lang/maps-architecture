# M0-c-04 S18: the trial. PAUSED 2026-12-26 07:53Z — read STATE AT THE PAUSE (at the end) first

Everything above that section is LINE 1 alone on the OLD base 7e56dc1b.

Base 7e56dc1b; 106 towns of S1 to S6 (flat, river, relief-60, both with the coarse river, relief-3000), ten of them also to S8. Everything with a figure is from a run; what is read from the code alone says so. Raw lines, sheets and pictures: /home/user/maps-scratch/waves/s18/ (`base-`, `final-`, `out-`, `ten-`). LINES 2 and 3 are not in line1-trial.patch.

| 106 towns | base | trial | the draft's rule (farther out only) |
|---|---|---|---|
| lanes of groups over 30 m through other quarters (13s) | 131 of 845, 70 towns | **0 of 844** | 0 of 836 |
| loose groups | 636 | **645** (+1.4 %) | 638 |
| their land, all / middle town | 961 / 9.8 ha | 958 / 9.5 ha | 953 / 9.6 ha |
| towns refused; warnings; later roads left out | 0; 0; 1 | 0; 0; 1 | not read |

The bar (one lane in fifty; groups not fewer by more than 2 %; land in the same band, 0 to 17.5 ha) is met. Every gate stands where it stood, under the same id; the earlier stages' edges are the same; walls and earlier roads differ by under 1 cm, where a new junction splits them. 20 towns have the same quarters, vertex for vertex. S6 commits in all 106, S8 in all ten.

## The draft (hv/for-M0-c-04-S18) and this trial

Taken over from it: 20 m for 30 (with 30, lanes of 31 and 32 m were left on the finished map), and that the walk goes on past any later refusal. Different here: the row is asked at the nearest places on its road *either way*, not farther out alone, for it places more groups and needs no bound of its own (the draft: 800 m); and the length is measured exactly, not by 5 m steps.

## What got worse

* Dead ends under 12 m: 431 to 470. None is a group's; 24 of the 39 are streets of a suburb cut off by its edge. With the draft's rule 467. The cause is not proved; by reading, the given lane used to stand where a street of the suburb now grows and is trimmed.
* Land too thin for houses along a road (13r): 1 956 to 2 089 m. LINE 3's subject.
* The groups stand nearer to each other (nearest neighbour, middle: 363 to 292 m; the least 80, the rule's own) and farther from the wall (649 to 686 m): several now sit off the tip of a suburb.
* River 39 falls from 5 groups to 3, flat 11 from 8 to 6; nine more towns lose one, sixteen gain.
* Ten towns to S8 (too few to tell chance from cause): land no block holds 1.7 to 3.4 ha, blocks over 7 000 m2 2 to 6, blocks under 12 m thin 45 to 65. None of the first two lies in a group: they lie in suburbs laid anew or inside the walls, where the streets are the same and only S8 differs.

## Pins and mutants

Eleven pins on the made round town, 13 mutants, all red; the trial's tests are not in the patch (sources only): /home/user/maps-scratch/s18-trial/plat/packages/layout/test/growth/s5ab/lane-through.test.ts. Two cases of clusters.test.ts say the old rule and are restated there; the order names them. The named-town pins were not written as tests: their figures are the sheet's.

Standing tests, old base, trial against base (run in part only: towns-flat, towns-river, towns-relief-60; the rest NOT FINISHED): flat 8, river 1 and relief-60 4 are red in the trial alone; river 8 and relief-60 8 are red on both; relief-60's 'together' is red on the base and green in the trial. Flat 8 and river 1 fail one assertion (towns-case.ts line 113): a lattice node inside a group's ring has no quarter. Flat 8 was looked at: the group moved, and the 409 m2 its ring reaches over the main road, to the side without plots, stay open land; river 1's place was not looked at. relief-60 4 was not opened. Three cases of s5cd (trim on two site fixtures and flat 2) and three others were red in the trial in a run that was stopped; they were not run on the base.

## Left out, and why

* Joining a street of the suburb: there is none when the lane is laid (S5c lays the given lanes before its queue; read in growth/proposals.ts `growStreets`). It would need the groups' lanes to be laid after the queue, in proposals.ts, not this round's file.
* Going round the suburb with a longer lane: not tried; moving the place on the road reaches the bar.
* A row refused as `the lane too long` because of a deep suburb still falls, as on the base.

## Open questions

1. Should the groups keep more than 80 m from each other, now that they gather at the tips? Recommendation: no change now; look again after leg two, which moves the tips.
2. S8's figures on ten towns. Recommendation: lay towns40.txt to S8 on both trees before the closing check, not in this round.

## New faults met

None of class 1 beside those of the queue. Class 3: `sheet.py --town` tells a lane's hit but not which group it serves, so a lane cannot be named by its row.

## STATE AT THE PAUSE (the order is now ONE leg, three lines, on bd6f6f764ac725f692a22eecea6288acb45c53a8)

**round-c04-s18.json still holds LINE 1 alone with figures of the old base, and s18-prototype.patch is LINE 1 alone.** Both must be rewritten. The code of all three lines is wip-lines123.patch (applies on bd6f6f764); its tests are lane-through.test.ts.txt, thin-ends.test.ts.txt and clusters-restated.patch.

COUNTED on bd6f6f764: the base is laid, 106 of 106 (waves/s18/base2-raw), not yet measured by sheet.py. The trial with the three lines stands at about 38 of 107 (waves/s18/trial2-raw), not measured. River 52 on the base stands in waves/s18/two-base2. NOT COUNTED there: LINE 1's bar, the dead ends, 13r and 13q over the list, S8, walls and gates, any drawing.

**LINE 1**: the same patch, no change. The managing seat accepted the walk either way along the road. The dead ends' cause is to be looked for only if they stand more than 5 % above the new base.

**LINE 2 (Q394 (a))**, growth/mainRoads.ts `outsideWall`, the loop over `field.from`: a node counts for its road only where `field.T[u] <= boundary.threshold.t`. The level set also chooses nodes it fills between a row and the enclosure; they carry a road's name though the reach shut them. Flat 21: 1 007 m recorded for a reach of 850, river 21: 968 for 850; in the 7 towns read with the new rule none is over. The draft asks only that T is finite; mine also leaves out filled nodes within the reach.

**LINE 3 (Q403 (a))**, growth/boundary.ts `ribbonField`, not a repair in `outsideWall` as the draft has it. Cause: an edge along a road costs 1/a, so the land runs ahead on the road's own nodes. Rule: when all is settled, a road's node takes the larger of its own cost and the least cost among the nodes on no road that were settled by way of it; with none it is no land. A bridge or a neck that leads to broad land stays with it. The hectares stay asked. BY READING: S5d's top-up (capacity.ts) grows over `b.source`, which is this field, so it cannot grow a thin end again; the draft's way leaves that open. Seen on seven towns: river 30 and flat 28 are cured; relief-3000 5 keeps two pieces, 98 and 57 m, at (-820, -63) and (571, -706). Those are no ends: the main road runs along the wall at its own gate, with the wall's strip on its other side. That is another cause; name them.

**Q403 (c)**, `outsideWall` with the new `reachToEdge` (mainRoads.ts). The cause is as the row says: the reach is 1 200 m and the edge is nearer (relief-60 52 by its road north, river 52 by its second road). BUT THE RULE AS RULED DOES NOT CURE THEM: with the way's own length less 100 m, 13q goes 204 to 206 m and 139 to 163 m, for a reach is read in a straight line from the gate and the way bends (river 52: 1 250 m long, so nothing is cut). Read straight from the gate to where the course ends at the edge, less 100 m, 13q is 0 in both (reaches 1 200 to 1 060 and 1 041 to 979). THE MANAGING SEAT HAS TO CONFIRM THIS CHANGE OF ITS RULE. The hectares stay asked: the threshold rises, and all roads that are not at their reach take them, this one in breadth too (relief-60 52 80.9 to 79.3 ha on that road, river 52 65.7 to 65.0, both readings with LINE 3's rule in). A course that does not end at the edge has no bound. A town with no wall never comes to `outsideWall`; a road with no gate of its own is no source there.

IN THE PATCH TO TAKE OUT: the block `const old … (globalThis as any).__REC` at the end of `outsideWall`; it feeds rec.py by town-rec.diff (laid into s18-trial2's town.mts only). No other switch is left.

OPEN IN THE TESTS: (1) lane-through and clusters.test.ts are green on the old base; on the new one not run to an end. (2) thin-ends has one red case, and mut2.py cannot be judged until it is mended: on the even made ground the land misses what was asked by 2.5 cells where I allow 2, for a chain of road nodes now comes in at one cost. By off.py no town misses by more than a cell from this cause (30 trial towns read), but towns-case.ts asks one cell exactly: watch it. (3) Mutants 21 and 24 to 28 turn a further case red; 22 (a node past the reach let back) and 23 (the chain not carried on) turn none but that red one, so they are NOT held. 22 is a real fault: I made it myself, and only rec.py on whole towns showed it. The pin 'a node past its road's reach stays shut' must be made sharper. (4) ribbon, shares, boundary and top-up tests: started, stopped, no result.

DEAD ENDS: 30 m as LINE 1's limit (31 and 32 m on the finished map); the outward walk alone (fewer groups); the way's own length for Q403 (c); asking that no chosen node at all has one chosen neighbour (a side node at a tip may).

NEXT THREE STEPS, W=/home/user/maps-scratch/waves/s18, S=/home/user/maps-architecture/tools/session/towns:
1. Finish the trial (resumable, about 7 minutes): `bash $S/lay.sh /home/user/maps-scratch/s18-trial2 $W/trial2-raw 3 $W/all107.txt`; the base's last town: `bash $S/lay.sh /home/user/maps-scratch/s18-base2 $W/base2-raw 1 $W/two.txt`.
2. `cd $S; python3 sheet.py $W/base2-raw $W/base2-sheet --jobs 3; python3 sheet.py $W/trial2-raw $W/trial2-sheet --jobs 3; python3 sheet.py --compare $W/base2-sheet $W/trial2-sheet`; then in $W `python3 count.py base2-raw trial2-raw; python3 geo.py base2-raw trial2-raw; python3 lanes.py trial2-raw; python3 ends.py base2-raw trial2-raw; python3 thin.py trial2-raw v; python3 rec.py trial2-raw; python3 off.py base2-raw trial2-raw`; draw five towns with draw.py --near.
3. Mend thin-ends.test.ts, run `python3 $W/mut2.py`, take the `__REC` block out, run build and lint, then write the order (edit $W/mk.py, which makes round-c04-s18.json), the prototype (`git -C /home/user/maps-scratch/s18-trial2 diff -- plat/packages/layout/src`) and this page anew.
