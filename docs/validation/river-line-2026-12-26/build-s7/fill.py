W='/home/user/maps-scratch/waves/build-M0-e-02-s7/'
s=open(W+'notes-draft.md').read()
mut='''| id | mutation | red | among them |
|---|---|---|---|
| 1a | a point is a turn of over 60 degrees | 4 | the course of relief-3000c seed 2, which has none; the town of seed 13 |
| 1b | no easing | 6 | the town of seed 13, the stretches' ends, the flow arrays |
| 1c | the fade taken out | 1 | 'at the ends of every eased stretch …', alone |
| 1d | `filledCm` left out of the copy | 3 | 'the flow arrays …'; relief-3000 seed 8 throws 'cells lie on a drainage cycle' |
| 1e, 1e2 | `flowDir`, `flatRank` left out | 1, 1 | 'the flow arrays …', alone |
| 1e3 | `flowAccum` left out | **0** | equivalent: `accumulate` makes a new array and never writes the old one. The copy keeps it, as the entry asks |
| 1f, 1g, 1h | the cap's check out; the touch's; the core's | 1, 1, 1 | 'past the cap …'; 'on the river itself …'; 'out of the core …', each alone |
| 1i | what is off the map read too | 9 | 'off the map nothing is read …' |
| 1j | the trace keeps its own course | 1 | the town of seed 13: other control knots |
| 1k, 1l | the stretch's widths lost; a zero with a sign kept | 1, @@1L@@ | 'a turn of 107 degrees …' |
| 2a | vertices off the map skipped in the raise | @@2A@@ | 'the map decides only whether …' |
| 2b | the limit after the estuary | 1 | 'the limit comes before the estuary's widening …', alone |
| 2c | the raise reads the widths before it | 5 | 'a river of 20 m …', the random profiles |
| 2d, 2g | 1.5 for both numbers; 1.3 for both | 7, 5 | 'the bar is 1.5 times …', the random profiles |
| 2e | no limit | 7 | the town of seed 39, the bar over 162 bodies |
| 2f | rounded, not up | 6 | 'the bar is 1.5 times …', the random profiles |
| 3a | the place that made the bed left out | 7 | relief-60 seed 13 |
| 3b | the whole line goes down | 6 | relief-3000 seed 8 |
| 3c | the course through the centres refused | 8 | the line under 400 m, the bounded redrawings |
| 3d | fresh numbers drawn | 1 | 'the last try draws no number …', alone |
| 3e | no ordinary knots | 8 | both towns, the gully |
| 3f | the bound ignored | 1 | 'the redrawings are bounded …', alone |
| 3g | no least length on the map | 6 | the line under 400 m |
| 3h, 3h2 | one stretch of a touch alone goes down, the later; the earlier | 1, 1 | relief-3000 seed 8's knots, alone |
| 3i | the cells beside a failure left out | 6 | relief-3000 seed 8, the gully |

Four pins were written or sharpened because a mutant lived at first (1k, 1l, 3d, 3h). A last pass over them alone ends the table. For 3d the town of the entry, relief-60 seed
13, does not serve: its re-traces drew as many numbers as the finest knots ask for (960 either way), and so do the twelve
other towns read. Key 31 of the 3 000 m relief does: 90 drawn, 144 asked.
'''
import re
t=open(W+'mutants/table.txt').read()
g=lambda k: re.findall(r'^'+k+r' [^\n]*: (\d+) red',t,re.M)[-1]
mut=mut.replace('@@1L@@',g('1l')).replace('@@2A@@',g('2a'))
s=s.replace('@@MUTANTS@@',mut)
towns='''This lane's own reading of the drawn water (every 4 m; a point: over 90 degrees over arms of 30 m, 60 m and more inside the
map; eight directions: over a third of the bank within 3 degrees of them).

| | 240 river towns, before → after | 400 census towns (four families, seeds 0 to 99), before → after |
|---|---|---|
| rivers that move | 92 (80 in their course, 12 in their widths alone) | 145 (135; 10) |
| a bank that bends to a point | 120 places in 64 of 144 towns with a bank there → 3 in 3 | 193 in 95 of 199 → 8 in 8 |
| a growth of over 1.6 times in 60 m on the map; the largest | 15 → 0; 2.16 → 1.48 | 18 → 0; 2.16 → 1.48 |
| a third of the bank in the eight directions | 10 → 2 (relief-3000 seeds 2 and 8, 0.37 and 0.35; 0.58 and 0.56 before) | 34 → 5 |
| the course's move on the map: middle, nine in ten, largest | 17 m, 57 m, 191 m (relief-3000 8) | 18 m, 64 m, 1 108 m (relief-60c 51, another inlet) |
| crossing sites | 6 344 → 6 320 (17 towns) | 9 813 → 9 767 |
| S1 refused; bodies dropped; `retried`; cuts past the cap; widths that fall | 0; 0; 0; 0; 0, both | 0; 0; 0; 0; 0, both |
| rivers off the core that reached it; `fits`, requested rows | none; equal | none; equal |

A river that does not move leaves S1's whole output equal byte for byte. The trial's 91 moved towns are among the 92; the other is
relief-3000c 12, a last try with 0.44 of its bank in the eight directions. The trial's list ends that family at a lower seed.

* **Another attempt's river.** In relief-60 39 and relief-3000 8 and 27 (16 of the 400) the river enters elsewhere: no attempt
  reaches the core there, F-RIVER takes the one that passes nearest, and a last try with ordinary knots passes at another
  distance than one through the centres.
* **Moved without a fault by this measure:** eleven of the 92 — river 18, 29, 48, 60, relief-60 18, 20, 26, relief-60c 26, 27, 36, relief-3000 27.
  Seven of the entry's eight are among them (relief-60 36 has a point by this lane's reads); river 18 and 48, relief-60 18 and 20
  grow by over 1.5 and at most 1.6 times. The causes are the README's: a point in the outer 60 m of the map, a bend or a growth just at
  the limit, a last try under a third.
* **Eight points left in the 400:** the three named above; relief-60 88, 95, relief-60c 67, 93 (90 to 95 degrees, the course's own
  reading just under 90, as with the entry's two); and **relief-60c 85, 124 degrees near (-1600, 2211) m, 117 before: no bend.** Two limbs of one
  loop pass each other 48 m apart, under the river's width of 53 m, and their banks meet. The self-touch test asks for the
  class's narrowest channel alone. Another cause than this row's; for the queue.
* **A last try left as it was:** relief-3000 58 (0.54), under 400 m of its line on the map.
'''
s=s.replace('@@TOWNS@@',towns)
census='''| | before | after |
|---|---|---|
| 640 towns above through S1 (240 and 400; 160 stand in both lists) | 0 refused, 0 dropped | 0, 0 |
| the ten small fixtures: nine bearings, both cells, no or two tributaries, no mouth or an estuary, seeds 1 to 3; 2 160 runs through `runRivers` and `runS1` | 0 refused; 1 body dropped, `refused` | 0; the same body |

On the small fixtures 116 runs move (46 rivers, 80 tributaries, in 70 runs a tributary alone: its own last try or its own limit);
every river's and tributary's attempt, `fits`, core, outfall and requested row is equal; the growths of over 1.6 times without a mouth go from 19 to 0;
no width falls, no cut passes the cap, D8 stands on every cell. `runRivers` refuses nothing, before or after. The one dropped
body is a course laid on another (OUR OWN INTERMEDIATE; C-0229 (2)), M0-e-03's, unmoved.
'''
s=s.replace('@@CENSUS@@',census)
open(W+'notes-1.md','w').write(s)
