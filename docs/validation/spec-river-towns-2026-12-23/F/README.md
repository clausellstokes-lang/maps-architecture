# Subject F: the character of the land (child FR, 2026-12-23)

The owner: roads and walls shall look grown, not drawn from a centre. Picture: `four-towns.png` (today above, the form below). Entry: `spec-M0-c-01-S11.json`, with LINES 6 and 7 of `spec-M0-c-04-S9.json`. Trial code: `land.diff` against 0164e91a, everything of subject D in it.

## 1. The form
1. **The grain of the land.** The ground is a patchwork of furlongs about 250 m wide, each with a direction that turns slowly from one to the next. Going across costs twice what going along costs (k = 1). Roads take over the old field lines and turn from patch to patch.
2. **Good and poor building ground.** The land's quality changes slowly over the whole town (strength 0.3, squares of 1.5 km). The town grows longer toward the better ground and the market ends up off the middle.
3. **Twelve directions for the courses of the roads,** so that the lattice does not show. The town's outline is still read over six.
4. **Streets that meet, or run side by side, are one from there to the market.** New roads outside are kept from running beside old ones.

Both strengths at 0 give the towns without the land.

## 2. The figures (eight towns: flat 1, 3, 7, 101, river 2, 9, 101, relief-60 4; median and middle half)

| | study, 20 grown towns | today | the form |
|---|---|---|---|
| detour of a main road | 1.13 (1.09-1.16) | 1.07 | **1.12** (1.09-1.14) |
| its swing off the straight line | 0.12 (0.10-0.14) | 0.11 | **0.14** (0.09-0.19) |
| long through streets | 1.12 (1.05-1.16) | 1.08 | **1.14** (1.10-1.22) |
| roundness of the plan | 0.85 (0.82-0.88) | 0.93 | **0.89** (0.87-0.90) |
| length over width | 1.44 (1.27-1.66) | 1.07 | **1.32** (1.15-1.51) |
| most central junction off the middle | 0.19 (0.13-0.26) | 0.03 | **0.20** (0.08-0.25) |
| order of street directions | 0.26 (0.15-0.36) | 0.11 | 0.13 (0.07-0.16) |
| between two junctions | 1.04 | 1.00 | 1.00 |
| T share of the junctions | 0.81 | 0.96 | 0.97 |
| road length within 7.5 degrees of a lattice axis (even: 0.25): country roads, main streets | - | 0.55, 0.37 | **0.32, 0.29** |

"Today" is the same eight and river 6. Full tables with every strength tried: `seven.txt`, `grown-form.txt`, `grown.txt` (today, C and D, 61 towns).

**How the strength was chosen.** The weakest that holds every figure asked for (detour 1.09 to 1.16, swing 0.10 to 0.14, length over width 1.27 or more, axis share at most 0.33). k = 1 with 0.2: too round (1.14). k = 1.5 and k = 2 with 0.2: swing 0.16 and 0.15 to 0.19. The plain random factor (F1) reaches the detour only
with a round town, or with lobes.

## 3. What still differs from the study
- **Order of the side streets,** 0.13 against 0.26. S5c does not read the land. Every side street already swings back to a goal heading, today square off its parent; taking the furlong's direction or its normal as that goal, read at each step, would do it (growth/proposals.ts, M0-c-05; the lattice hands on the direction). Not built.
- **The worst road,** 2.03 in the worst sixth of a town against 1.25. Five of 60 roads pass 1.6, all of them roads of the second stage: they start on an old road inside the ring between the two walls and run along the ring to their gate. None of the 52 first roads does. It hangs on the ring's shape, so on the walls' shares.
- Main streets are still straight between two junctions, and nearly every junction is a T.

## 4. Refusals
None on any run with the land: 51 towns at CITY with a land twice as strong (23 flat, 23 river, 5 relief-60), the eight of the form, and @@HARD. Not run with it: the small frames, relief-3000 but for 15 and 307, most of relief-60.

## 5. Two things found on the way
- **S5a's field did not know the real roads.** With the land the second stage's edge moves by up to 107 m (form) when it does. M0-c-04 S9 LINE 7.
- **Two streets on neighbouring lattice rows** ran 25 m apart for 350 m on river 9 and S4 merged them in patches. Hence 'or run side by side' in the rule.

**Time.** S3 on flat 1: 3.8 s with the land and twelve directions, 3.4 s for the tree of today, side by side, two other towns running.

## 6. The design's sentences, drafted
**§4.3 *Lattice and costs***, in the list of an edge's factors, after the slope term:
> × the land (1 + `grainAcross` · sin² of the edge's angle to its furlong's direction, times the ground's quality, exp of a slow smooth field: the older field lines and the good and poor building ground that bend roads and lengthen towns where the ground is flat; both drawn once from the frame's own stream, strengths 0 for none)

**§4.3 *Routes***:
> Gate routes and S5b's roads are searched over twelve directions, the six neighbours and the six second neighbours; the course is kept as lattice steps, the middle node of a long step laid onto its line. The field `T` reads six.

**§4.2 S3 (7)**, after the sentence on courses laid again:
> Two gate routes that meet inside the boundary, or run on neighbouring nodes, are one from there to the plaza.

**§4.4 S5a**, where "`T` is one field: computed at S3":
> computed at S3 and made once anew when S5 begins, from the roads as S3 and S4 laid them; stage 1's boundary stays S3's
