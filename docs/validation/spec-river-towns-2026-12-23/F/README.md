# Subject F: the character of the land (child FR, 2026-12-23)

The owner: roads and walls shall look grown, not drawn from a centre. Picture: `four-towns.png` (today above, the form below). Entry: `spec-M0-c-01-S11.json`, with LINES 6 and 7 of `spec-M0-c-04-S9.json`. Trial code: `../CENSUS/joint.diff` against 0164e91a.

## 1. The form
1. **The grain of the land.** The ground is a patchwork of furlongs about 250 m wide, each with a direction that turns slowly from one to the next (over 3.6 km). Going across costs twice what going along costs (k = 1). Roads take over the old field lines and turn from patch to patch, and the town grows longer along them.
2. **Good and poor building ground.** The land's quality changes slowly over the whole town (strength 0.3, squares of 1.5 km). The market ends up off the middle.
3. **Twelve directions for the courses of the roads,** so that the lattice does not show. The town's outline is still read over six.
4. **Streets that meet, or run side by side, are one from there to the market.** New roads outside are kept from running beside old ones.
5. **A road keeps its own radius** unless that costs more than 2.5 times as much a metre as the cheapest way out (S10 LINE 1).

Both strengths at 0 give the towns without the land. The land comes from the stream `site.land`, the rings from `stages.rings`, as the round will draw them, so these towns are the towns that get built.

## 2. The figures (52 towns with the rings of Q293 and the ribbon: flat 1 to 30, river 1 to 10, 13, 16, relief-60 1 to 10; median and middle half)

| | study, 20 grown towns | bar | the form | flat | river | relief-60 |
|---|---|---|---|---|---|---|
| detour of a main road | 1.13 (1.09-1.16) | 1.09 to 1.16 | **1.08** (1.06-1.11) | 1.09 | 1.07 | 1.08 |
| its swing off the straight line | 0.12 (0.10-0.14) | 0.10 to 0.14 | **0.11** (0.09-0.13) | 0.12 | 0.10 | 0.11 |
| long through streets | 1.12 (1.05-1.16) | | 1.10 (1.07-1.13) | 1.10 | 1.09 | 1.09 |
| roundness of the plan | 0.85 (0.82-0.88) | | 0.85 (0.82-0.88) | 0.86 | 0.85 | 0.85 |
| length over width | 1.44 (1.27-1.66) | 1.27 or more | **1.31** (1.15-1.50) | 1.31 | 1.24 | 1.40 |
| most central junction off the middle | 0.19 (0.13-0.26) | | 0.22 (0.15-0.30) | 0.22 | 0.23 | 0.20 |
| order of street directions | 0.26 (0.15-0.36) | | 0.08 (0.06-0.12) | 0.08 | 0.12 | 0.09 |
| worst road in a sixth of the town | 1.25 | 1.6 at most | 1.35 (1.21-1.47) | 1.35 | 1.31 | 1.32 |
| T share of the junctions | 0.81 | | 0.99 | 0.98 | 0.99 | 0.98 |
| main road within 7.5 degrees of a lattice axis (even: 0.25): country, in town | - | a third | 0.34, 0.29 | 0.34, 0.28 | 0.34, 0.31 | 0.34, 0.30 |

Today (nine towns): detour 1.07, swing 0.11, length 1.07, off the middle 0.03, axis 0.55 and 0.37.

**What it misses:** the detour by 0.01 (on flat ground it holds), the country roads near an axis by 0.01, and river towns' length by 0.03.

**How the strength was chosen** (30 flat towns each, rings and ribbon on):

| the ground's quality, the grain turns over | detour | swing | length | off the middle | worst sixth | axis |
|---|---|---|---|---|---|---|
| 0.3, 1.2 km | 1.09 | 0.10 | 1.09 | 0.19 | 1.36 | 0.33, 0.29 |
| 0.35, 1.2 km | 1.09 | 0.11 | 1.12 | 0.21 | 1.38 | 0.35, 0.29 |
| 0.4, 1.2 km | 1.11 | 0.11 | 1.16 | 0.23 | 1.48 | 0.33, 0.29 |
| 0.5, 1.2 km | 1.11 | 0.12 | 1.16 | 0.27 | 1.44 | |
| 0.3, 2.4 km | 1.10 | 0.13 | 1.20 | 0.22 | 1.41 | 0.36, 0.29 |
| 0.4, 2.4 km | 1.10 | 0.12 | 1.23 | 0.22 | 1.44 | 0.37, 0.29 |
| **0.3, 3.6 km** | 1.09 | 0.12 | **1.31** | 0.22 | 1.35 | 0.34, 0.28 |

The quality hardly makes a town long; it only moves its middle. What does is how far the fields keep one direction: at 1.2 km the small first walls were long already (1.30) and the big town, wider than one turn, averaged round again (1.07). The eight towns of the first tables were too few to show it.

**2.5 alone or three more rules.** On today's shares (31 flat, 3 river, 1 relief-60) 2.5 alone and 2.5 with three rules (a road leaves within 45 degrees of its side; the first roads keep apart; two gates within 150 m are drawn again) give the same: widest sector of a first wall without a gate 96 degrees both, length 1.13 and 1.12. On nine hard towns 3 of 18 walls have two gates within 150 m either way. The three rules are gone.

## 3. What still differs from the study
- **Order of the side streets,** 0.08 against 0.26. Turning S5c's side streets toward the land changes nothing (../G/); it belongs to S6 and S8.
- **Gates in a valley.** In the hills two gates can stand 25 to 40 m apart where two roads use one valley: relief-3000 307 (first wall), relief-60 9 and `coarse` 330 (second).
- Main streets are still straight between two junctions, and nearly every junction is a T.
- The five roads over 1.6 of the old shares: with the rings no main road of the 30 flat towns is longer than 1.6 times its straight line.

## 4. Refusals
None of 58 towns with the rings (the 52, relief-60 `coarse` 330, relief-3000 1, 2, 15, 307, the 200 m hill 1), and no wall of 99 fell back to the plain trace. Relief-60 1 at a growth of 2.93, refused by today's code at a bridge (N-54 (3)), builds: 5 and 8 road gates, two water gates, no street off a gate. Relief-60 `coarse` 330, refused with today's shares, builds: the least gap between its walls is 197 m. Streets off a gate: 1 on flat 6, 2 on river 16.
**The gap between the walls,** flat 1 to 20, middle of each town: 194 to 394 m, median 340 (155 with today's shares).

## 5. Two things found on the way
- **S5a's field did not know the real roads.** With the land the second stage's edge moves by up to 45 m (eight towns) when it does. M0-c-04 S9 LINE 7.
- **Two streets on neighbouring lattice rows** ran 25 m apart for 350 m on river 9 and S4 merged them in patches. Hence 'or run side by side' in the rule.

**Time.** S3 alone on a quiet machine, the form against the same tree without its switches: flat 1 2.5 s against 2.8, river 16 7.4 against 5.4. It was 90 s on river 16 until the search stopped reading every side of the river for every edge; the towns are the same to the last point. Some relief-60 towns need minutes in S3 today as well (seed 1: 150 s with every switch off, under load).

## 6. The design's sentences, drafted
**§4.3 *Lattice and costs***, in the list of an edge's factors, after the slope term:
> × the land (1 + `grainAcross` · sin² of the edge's angle to its furlong's direction, times the ground's quality, exp of a slow smooth field: the older field lines and the good and poor building ground that bend roads and lengthen towns where the ground is flat; both drawn once from the concern `site.land` of S3 under the town's key, strengths 0 for none)

**§4.3 *Routes***:
> Gate routes and S5b's roads are searched over twelve directions, the six neighbours and the six second neighbours; the course is kept as lattice steps, the middle node of a long step laid onto its line. The field `T` reads six.

**§4.2 S3 (7)**, after the sentence on courses laid again:
> Two gate routes that meet inside the boundary, or run on neighbouring nodes, are one from there to the plaza.

**§4.4 S5a**, where "`T` is one field: computed at S3":
> computed at S3 and made once anew when S5 begins, from the roads as S3 and S4 laid them; stage 1's boundary stays S3's
