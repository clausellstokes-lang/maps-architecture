# M0-c-02 S9, the walls' part of the one change (child FQ, 2026-12-22 and 23)

**The walls can be laid anew once and made steady in the same move.** Today a centimetre at the outline of a wall under repair moves 4 % of the wall's length by more than 35.6 cm, at places by up to 34 m.
With the form drafted here it is 0.08 to 0.17 %, and at most 7.8 m at one place in five of 64 towns.
No town was refused, no gate moved, and the worst hill town's S3 wall and S5a take @SECS@.

The tree measured on: 2859ae94 with M0-c-02 S7 (wip/child-c02s7b @ 81291c55), M0-a-08 S6's engine as FK's branch had it (wip/child-a08s6b @ 101e1936), S8's prototype (its lines 1 to 3, 6 and 7, and M0-c-01 S7's gate), and batch 5's distance grid (same map, faster).
Neither S7, S6 nor S8 was landed when this was measured. M0-e-03 S7 (Q261) is not in it: it moves rivers, so single towns of these tables will differ, not the pooled figures' nature.

| file | what it is |
|---|---|
| `spec-M0-c-02-S9.json`, `round-c02-s9.json`, `make-round.py` | the entry, its source, and what writes the source |
| `review.md` | the refuter's changes; section 9 says what became of each |
| `pictures/` | `refused-two.png` (section 2), `six-a.png` to `six-f.png` (section 4) |
| `evidence/` | the tables quoted here, wall by wall |
| `probe/` | the prototype (`prototype.diff`, on the tree above) and the probes; section 8 |

## 1. The answers in short

| line | what | result |
|---|---|---|
| 1 | tests for an exact setback line | drafted as before; **not worth a landing of its own**: it changes no source and would cost a whole check. It goes first inside the round |
| 2 | the strips' switch | drafted as before; measured on FK's engine with line 3: 106 whole towns, none refused, all checks pass |
| 3 | the repair, exact and steady | the loops are cut off first, the points are set by length from the middle of each stretch between two gates, and two readings that hung on a centimetre are made exact |
| 4 | what goes | the 40 m fill (`reoffset`) and the retry on the unsmoothed boundary: never used in @CENN@ walls |

## 2. Why the merged outlines were refused (LINE 3 (a))

The first repair fills every notch of the town with a disc of 40 m. Merging near points cures one false reading (two sides beside a very short one look like a touch). What is left is real:

| 132 walls at CITY: 116 need a repair | relief-3000 (40) | relief-60 (39) | river (37) |
|---|---|---|---|
| the filled and merged outline holds | 26 | 2 | 0 |
| a gate or bank point is no longer on it | 8 | 33 | 26 |
| it leaves the 40 m band | 4 | 4 | 11 |
| a gate's angle falls under its floor | 2 | 0 | 0 |

The line that is filled may already stand 40 m from the boundary (the pull puts it there), and the fill adds to that. `pictures/refused-two.png`: river seed 7, filled to 44.7 m; relief-60 seed 2, filled past a gate by 2.6 m.
Of FA's test-size towns, river 5's second wall is refused for the same reason, at 40.25 m. I replayed un-nudged walls, not FA's own 36 repairs.

**So the cause is one statement: a closing with the band's own radius, on a line that has used the band up.** And it is not needed. The touches are small loops, 1 to 60 m of line, tied by our own pull where vertices 10 m apart move up to 40 m along their normals in a bend. Cutting the loops off is enough.

## 3. The bar (LINE 3 (b))

44 hill towns (relief-60 and relief-3000, both configurations, seeds 1 to 11), 20 river towns, fusion 3 and integrated 4, all at CITY, both walls; relief-60 seeds 1 and 2 are among the hill towns. Every point of the outline but the gates and bank points moved by −1, 0 or 1 cm in x and in y, three draws. `evidence/bar.txt` has every wall.
relief-3000's two configurations give the same walls in every seed looked at, so its 22 towns are 11 different ones.

| share of wall length beyond 35.6 cm, nudged before / after the repair | today | the form | asked |
|---|---|---|---|
| hill towns, 88 walls | 4.04 / 4.13 % | **0.14 / 0.17 %** | 1 % |
| river towns, 40 walls | 4.25 / 3.40 % | **0.08 / 0.08 %** | 1 % |
| the worst single wall (its three draws together) | 41 % | **1.1 %** | 3 % a town |
| the farthest place | 34.3 m | **7.8 m** | 5 m |
| walls with a place beyond 5 m | 59 of 128 | 7 of 128 | none |

**The last figure is not reached.** The seven walls are five towns. In four the outline and the divided points hardly move (under a metre at the place) and the last thinning takes one corner more, by the 20 m or the 100 degree rule. In one (river 8) a loop is cut in one draw and only nearly touches in the other.
Halving the 20 m rule removes most of these jumps but doubles the number of sides under 20 m, against §4.4 (3). I did not take it.

How the form was found, on 21 to 24 towns' first walls each; the figure is the worst of the two families, before the repair:

| step | beyond 35.6 cm | what it showed |
|---|---|---|
| today's order and thinning, exact engine | 5.9 % | the engine alone cures nothing |
| loops cut first, points set evenly by a rounded count, near points merged | 4.5 % | where the verdict does not flip, almost nothing moves; but merging pushes sides out of the band |
| not merged; every fallback cut and divided alike | 0.13 % | a flip no longer lays another town wall |
| the same with other spacings | 2.0 % | luck: a rounded count, the band's bound and a gate's floor still flip whole walls |
| points set from the middle, exact distance | 0.17 % | the form, but for the half degree at a gate: 3 of 768 runs over all towns still flipped there |

Tried and left: points closer together in bends, and points slid toward the bend's centre. Both make side lengths as uneven as today's (section 4), both are less steady (0.3 to 0.6 %).

## 4. Against today's walls (LINE 3 (c) and (d))

128 hill and river walls at CITY, each repaired from the same input by today's code and by the form (`evidence/against-today.txt`):

| | hill | river | asked |
|---|---|---|---|
| corners | −2.1 % | +1.8 % | 2 %: hill just over; pooled −0.9 % |
| length | −0.3 % | −0.2 % | held |
| area | 0.0 % | −0.1 % | held |
| sharp corners (a turn over 80 degrees) | 104 → 90 | 55 → 44 | fewer |
| gates | all 869 on both walls, where they were | | held |

- By family relief-3000 loses 5 % of its corners, relief-60 gains 1 %. What relief-3000 loses is partly sides under 20 m along the band's edge (1 236 → 1 136).
- **How far the walls move:** 33 to 59 % of the length by more than 35.6 cm, 1 to 2 % by more than 5 m (river first walls 5.5 %, because of seed 17). That is more than FA's pictured form moved (10 to 27 % at the test size).
- **Beyond 20 m, for the owner's sake:** river 17 41 m, river 18 34 m, river 19 30 m, relief-60 2 29 m, relief-3000 4 28 m, relief-3000 3 27 m, river 11 24 m, relief-60 7 22 m, river 4 21 m, relief-60 1 and river 8 20 m; at the test size one relief-60 town 40 m.
  **River 17's first wall is another wall:** today it gave up the pull and followed the boundary; now it keeps to the ground the pull chose, as every other town does.
- **The pictures** (`six-a` relief-60 2, `six-b` relief-3000 4, `six-c` river 17, `six-d` relief-60 1 second wall, `six-e` relief-3000 7 second wall, `six-f` river 19): the same towns with the same character. I see no rhythm of corners. The figure behind it: side lengths spread by 24 to 31 % of their mean on river and relief-60 walls, today 34 to 39 %. So the sides ARE more alike, and somebody who looks for it at a straight stretch can find it.
  The new wall follows small inlets that today's wall cuts across (six-a at the left, six-f at the lower left, 30 m beside a gate).
- **Gates and dents:** the wall within 60 m of a gate bends by more than 10 m at 206 of 869 gates, today at 260. It bends more by over 6 m at four gates (three towns, one of them in both configurations).
- **(d) Walls that need no repair keep every byte under line 3:** the traces of fusion and integrated 3 and 4 at CITY and, whole towns through S5, fusion 1, 7 and 8 at the test size are equal. LINE 2 then moves one or two points ON a flat first wall by up to 14 cm in each of the 16 test-size towns: the points where a later road or strip edge meets the wall. The course does not change (0.0 m). Of the hill and river walls 12 of 128 need no repair and are equal too. The steady division does not touch them, and that has a price: **a flat town's wall stays as unsteady as it is** (6.5 % beyond 35.6 cm when its smoothed line is nudged, up to 5 m). Curing that moves every flat town, which the owner has not agreed to.

**Whole towns, S1 to S5** (106 at the test size, lines 2 and 3 on, `evidence/whole-towns.txt`): none refused, every check passed, gates equal. Ways 924 → 922, main junctions 1 565 → 1 561, in 10 towns. Sharp corners 108 → 113.
Two towns lose more: relief-60 2 and 10 have 6 and 7 ways where today has 9 and 10. The suburb stage finds no junction left outside the wall's strip and lays no road (`short` 3 and 1 in its record). The other eight gain or lose one or two ways, five of the ten gain. The rule is M0-c-04's; worth a note there.

## 5. Refusals (LINE 3 (e))

@REFUSALS@
The four rivers S1 refuses (docs/validation/spec-e03-s7-2026-12-22) are no walls' matter.
The repository's hard seeds, full strength, on the prototype: s5seeds and q173sites, 23 of 24 pass. The one red is relief-60 `default` seed 42, whose test expects the refusal S8 removes. q173sites asserts every gate's angle.
The item's own light tests with both deletions made: 186 pass, 3 are red. Two name the re-offset as the rung that holds. The third, a boundary with a slot 20 cm wide and a gate on its wall, expects a refusal; the town is laid now.

## 6. What goes (LINE 4)

@GOES@
S8's third base answers a boundary whose pins stand too close together. The form cannot repair that (a pin never moves), so S8's line 3 stays as it is and comes after the others. In 14 towns the pins stand so close that everything before the merged ring fails; trying that ring first would save time and change nothing else. Not drafted: too small.

**The seam with M0-a-08 S7:** of the six calls in rungs.ts five go and one is switched here (`unionOuter`), with the two in strips.ts. S7 has nothing to do in enceinte/.

## 7. Times (LINE 3 (f))

@TIMES@

## 8. Running the probes

`build.mjs <plat> <x.ts> <x.mjs>` bundles a probe (the `.txt` ending off). `cap.mjs <dir> S3|S5 <kind:config:seed:size>…` stores a town's input to its first (and second) trace; everything after replays those files. `form.json` is the form.
`run.sh <tag> '<form>' <files>` then `bar.py` is section 3; `pair.mjs` section 4; `cen.mjs` and `cen.py` section 5; `check.mjs` (FA's, extended) and `whole.py` whole towns; `why.mjs` section 2; `jump.mjs` says at which step a place jumps.
The largest distances in my first message to the parent (40.1 m and 58 m) were overstated by a fault of the reader above 6 m, since corrected; the shares were right.

## 9. Left out, and the questions

1. **The order of F-WALL's rungs (§5.2) and the end of the fill.** The design names the re-offset first and the union second. The form cuts first, and then the fill is never reached. Recommendation: amend the row so that the re-offset goes, and take line 4 as drafted. Keeping it as a last resort would leave a rung no known town can reach, so M0-x-05's ladder test could not have a fixture for it.
2. **M0-x-05's files** (packages/testkit/src/ladders/ and test/ladders/) name the rung and go red with line 3. Recommendation: a scope loan or a small batch, landed with this round.
3. **The 5 m figure.** Recommendation: accept 7.8 m at one place in 5 of 64 towns.
4. **A row of its own for the pull.** When the BOUNDARY moves by a centimetre, 3 to 5 % of a wall still moves by more than 35.6 cm and single places by tens of metres, today and in this form alike (measured on an earlier spacing of the form, 128 walls). The pull chooses among steps of 5 m by the height of the nearest raster cell; I take that to be the cause and have not proved it. So "a small edit of the ground moves no wall far away" is true after this round for the repair, not for the pull.
5. **Flat towns' thinning** (section 4 (d)): left alone. Recommendation: with that same row, if the owner ever agrees to move flat walls.
