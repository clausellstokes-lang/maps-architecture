# M0-e-04 S9, neighborhoods: the trial (STEP 0, 2026-12-26)

Measured on the base bd838664 unless a figure is said to be read. 425 whole towns, S1 to S6: S8's list (`all.txt`; 425 lines), every one, so the hundred
others are in it. No town is refused, on the base or with any cure (S8's three refusals of S5 are gone on this base). The one file changed is
`plat/packages/layout/src/districts/grow.ts`.

| fault | base | with its cure | towns the cure moves | towns moved without the fault | line |
|---|---|---|---|---|---|
| Q376 (a) a loose group with a main road is more than one quarter | 641 of 1 502 groups, 243 towns | 0 | 243 | 0 | LINE 1 |
| Q376 (c), N-s8-3 a quarter outside above top + floor | 83 on 77 towns, most 39.4 ha | 12 on 12 towns, each ONE coarse face | 72 | 0 | LINE 2 |
| Q376 (b) a row of plots at the wall with no quarter | 2 (flat 9; relief-60 78, drawn rings) | 0 | 2 | 0 | LINE 3 |
| Q306 a scrap beside the market is a quarter | 5 on 5 towns | 0 | 5 | 0 | LINE 4 |
| Q305 ground left uncut beside a main road or a wall | 0 uncut on the 9 towns run to S8, the three named places among them | — | — | — | none: closed |

All four together: 425 towns, every quarter one face-connected piece, no land without an owner, the quarters inside the last wall within one of N_d on
all 425 (175 even, 155 one below, 95 one above before; 175, 157, 93 after); quarters outside 5 219 before, 4 610 after; two runs one digest on 425 of 425 (S6's batch twice on one arena; on 109 of them again in a process of its own).
"Moved" is read off a digest of S6's whole output and one of the arena's levels L0 to L2. Names and figures town by town: `trial/towns.tsv`.
`census2` was run with an earlier form of LINE 3 in its all-four column, which differs from the last one on two towns (relief-3000 14 with drawn rings, with and without
`coarse`); on those the last form was run, and both keep the base's bytes.

## The causes, as read in the code (line numbers of the base's grow.ts)
* **(a)** `goes`, line 373: `isAlone(d) ? undefined : holeless(…)`: the floor's merge across a street is off in a loose ring. 702 groups have a main road in or at them; on
  61 of them the plots stand on one hand, one quarter already. One group (relief-60 64, drawn rings) was three quarters. The largest whole group is 4.8 ha.
* **(c)** `goes`, line 365: the merge takes the longest shared edge and reads no top. One small neighbour after another goes to the same quarter.
  **The brief's and the row's premise does not hold: a quarter INSIDE is not cut either where the top is passed.** The same merge makes 322 quarters above top + floor inside the wall on 238 towns
  (27 of them one coarse face). Nothing in S6 cuts a quarter. LINE 2 is therefore a bound on the merge, outside alone. The same bound inside, tried
  (switch I): 322 to 149, all 425 still within one of N_d, but 224 towns move. Not proposed; the session's to decide.
* **(b)** `meetsWall`, line 304: a contact of any length with the wall's line asks 20 m of width. Flat 9's row meets it for 7.2 m.
  **N-124's cure (count a contact only above some 20 m) is wrong by the counts:** it makes quarters of 79 bare corners of 1 000 to 6 300 m² on 70 towns.
  The corners have no lane; the two rows have. But the lane alone lets a strip 957 m along the wall stand (relief-3000 14). So both: a lane, and a short contact.
* **Q306** `goes`, line 382: no rule takes a scrap over a reservation's line. All five scraps lie between the market's line and the river.
* **Q305** by place: relief-3000 `coarse` 100 at (446.6, 824.5) lies in a piece of 0.28 ha; `coarse` 49 at (871.5, 50.6) in open ground, no part of the town; relief-60 4 at
  (-518, 781) in one of 0.12 ha (0.26 with drawn rings); relief-3000 1 at (-180, 468) in one of 0.13 ha. No face is `unresolved` and no district refused on relief-3000 1, 3, 6, 8, 13 (drawn), 49 and
  100 (`coarse`), relief-60 4 twice. The second cause (a line of the outline in a road's corridor) can still be seen: 3 222 m on the 22 towns S8 named (S8's notes, read:
  4 354), 811 m of it along a road and not across it; on all 425 towns 193 have such a stretch, the longest 84 m. It leaves no uncut ground on the towns run, those with the
  longest stretches among them (relief-60 10 and 14, relief-3000 1 and 13). If it ever does, the line is the ribbon's edge, M0-c-04's, not this item's.

## The cures and what they cost
One diff each in `trial/`, `all-four.diff` together; they do not lean on each other. The plain diffs were run on 109 towns (every town LINES 3 and 4 move, 25 of LINE 2, 35 of LINE 1, 40 that none
moves): the switches' digests on all 109.
* **a** two or three names fewer a town outside the walls. Two pins of `ribbon.test.ts` say the opposite and are restated.
* **b** bound = top + floor. 31 more quarters outside on 425 towns, 3.1 ha and more. Tighter forms, counted on 73 towns: 'the union within the top' moves 46 (33 without the fault), 'a taker above the top takes no
  more' 26 (14 without it). Left: relief-3000 14 (twice, 32.9 ha) and 20 (30.3), river at the test size 1, 8, 12, 13, 20, 21, 25, 28, 29: one coarse face
  each, land with no street through it. S6 cuts no face; that is the growth's (M0-c-05), named here and no line.
* **c** two quarters more. Flat 9's row is one block of 2 461 m², relief-60 78's two of 1 575 and 531. 74 of 76 rows on 41 towns had a quarter, 76 with it (relief-60 78 was picked for the fault).
  `growth/s5ab/towns-case.ts` pins flat 9's fault (`way:19`): it goes red, and is M0-c-04's file.
* **d** five quarters fewer. Not taken: 22 m² on relief-60 197 (`coarse`), water and open ground alone round it; 33 m² on relief-60 1 (drawn), the river bank's own seed on a sliver (`seeds.ts`).

To S8 with all four: flat 2 and 9, river 5 at 400 ha, 13 (drawn), 22 at the test size, relief-60 10, 14, 64, 78 (drawn): nothing refused, no face `unresolved`.
`packages/layout/test/districts` with all four, 20 runs a property: 197 of 201 green; red are the two pins of LINE 1 and two that are red on the base too
(`integration.test.ts` river at seed 2; `loose-check.test.ts`).

## Seen besides
* relief-3000 13 (drawn, base): one block of 1.67 ha inside the wall, box (-836, -485) to (-587, -90) m; the cutter STOPPED there by its own test, it is not Q305's kind. M0-b-03's.
* The queue row's '30 towns' is 77 now: S8 counted before the loose groups and the rows stood, and I did not trace which change of the base made the rest.

## Not checked
RELATED tests, other folders than `districts`, and those at full strength. S8 on the base for the nine towns run with the cures, and S8 on 407 towns. The mutants of the lines were not run as such; the counts for
C (contact alone), E (lane alone), T and U (tighter bounds) are measured. A town with loose groups and NO last wall (none is made today). What names and typing do with the larger groups. The 154 lanes to loose groups that
run through open ground are bare there; I read that as their nature, not as a fault. Whether M0-b-03 S13's cutter leaves uncut ground: this base does not have that round.

## The scratch
/home/user/maps-scratch/waves/trial-e04s9: `census2/` (425 records), `verify3/`, `rows2/`, `s8base/`, `s8all/`, `s8row/`, `v3/plat` the plain cures, W the switches. `trial/probe/s9.mts` runs S1 to S5 once and S6's
batch once a switch, rolled back; `run.sh` a store; `fold.py` the counts (`trial/fold.txt`); `look2.py` the pieces (`trial/pieces.txt`). Switches: A = LINE 1, B = 2, F = 3 (C, E its rejected forms), D = 4, T, U, I as above.
