
## Hardening round S10 (lane `build/M0-c-05-fix-s10`, 2026-12-25): S9-1 — a street does not hook back over a way it has crossed

| line | outcome | what changed | pins | mutants |
|---|---|---|---|---|
| 1, S9-1 | **FIXED** | `growth/legality.ts` alone (`attempt`, `squareFoot`): behind a crossing, the near miss, its square foot and the square foot of a meeting are read from the last crossing on, as if the step began there (C-0821) | `test/growth/s5cd/crossed.test.ts` (new, 22 tests; 18 red on the base) | 25 of 25 red; 3 equivalent, named below |

**What the rule reads on the leg from the last crossing** (its lattice point): the length, which is what is left of the step; the reach,
0.35 of it; the side; the greatest turn; the legal angle; `blocked`; the ways ignored; the heading. The clearance asks each leg of the
path as it is laid. A step that crosses nothing is judged as before to the last bit.

**Where the tree goes beyond the managing side's trial (`line.patch`).**
- *The legal angle at the crossing.* The trial asks the angle of the leg at the way it joins, not at the way it has crossed. Four
  streets of the 99 towns (flat 1 `way:54`, 31 `way:75`, 53 `way:312`, 58 `way:121`) would then leave the crossed way at less than 30
  degrees. The rule's own words are 'as if the step began there', and a step that begins on a way is refused under that angle, so such a
  foot is not taken: `leavesFlat`, the step's start check made a function. It is why eight of the trial's ten towns move here and not
  flat 31 and 58.
- *The line that the turn is read off.* A step that runs to a junction (a snap) and meets a way before it arrives at the crossing on
  that line, up to 6 degrees off its heading. The turn is read off the line.
- *The clearance's two excuses* (C-0260 (1), C-0263 (1)) are read for each leg, not on the straight line from start to foot.

**The three points to settle.**
1. *A crossing and a foot within a metre.* It still comes about. Two ways nearly parallel, some 27 to 43 cm apart at the street, are laid the
   other way round by the insertion, and the T asked for behind the crossing stands before it: 12 of 60 000 areas crowded on purpose
   under the rule alone, 11 of them with a foot behind a crossing. Closed for these without a new number: `armsSquare` already reads 52
   cm, twice the attraction distance, and a foot nearer than that to its crossing is none; the step ends in a T on the way that it would
   have crossed there. After it 1 of 90 000 areas is left (state 49191 of the sweep `tight2`), a T on the step's own line 36 cm behind its
   crossing, where nothing moved the end; the base has the same state. See S10-1.
2. *Flat 31 `way:75`.* The turn was the near miss's square foot on `way:68`: a first step of 33.1 m, crossed at 10.3 m, so 22.8 m are
   left and a secondary may turn by 22.8 / 25 = 0.91, 52 degrees; it turned by 46. That is within what a step of 22.8 m without a
   crossing can make. But the leg left `way:73`, which it had just crossed, at 13 degrees. With the angle asked there the foot is not
   taken, the street goes on over `way:73`, and flat 31 is the base's town again, root for root.
3. *A crossing at the step's very end.* `left` is held at nothing (the lattice can put the crossing up to 0.7 cm beyond the end). The
   reach and the greatest turn are then 0, no foot is found, and the walk goes on from the crossing. Pinned.

**Pin 2 of the order ('as before').** The code reading of the order holds, not 'as before': the base refuses every foot ahead of a
crossing, since the straight path to it meets the crossed way. The rule joins it.

**THE COUNTS**, S1 to S5, the trial's 99 towns, counted again (`c-base` is the trial's; its other rows were run again or read again):

| | base | smaller form | `line.patch` | **the tree** |
|---|---|---|---|---|
| 99 towns: turns at an X of its own over 90 / 60 / 45 degrees | 4 / 4 / 6 | | 0 / 0 / 2 | **0 / 0 / 1** |
| ends beside another way with no junction, within 5 m | 934 | | 937 (+0.32 %) | **935 (+0.11 %)** |
| within 10 m | 1283 | | 1290 (+0.55 %) | **1282 (-0.08 %)** |
| dead ends | 21 974 | | 21 953 (-0.10 %) | **21 957 (-0.08 %)** |
| streets; km | 24 290; 2804.3 | | 24 279; 2804.3 | **24 288; 2804.1** |
| T's | 27 359 | | 27 358 | **27 372** |
| X's with an arm under 29 degrees | 5 | | 5 | **4** |
| refusals; F-NUM `reject` | 0; 24 | | 0 | **0; 24** |
| towns that move | | 4 | 10 | **8** |
| the trial's ten: over 90 / over 45 | 4 / 5 | 0 / 1 | 0 / 1 | **0 / 0** |
| within 5 m; within 10 m | 93; 132 | 92; 125 | 96; 139 | **94; 131** |
| dead ends; streets | 2323; 2577 | 2318; 2584 | 2302; 2566 | **2306; 2575** |

The one turn over 45 that stays is the base's: flat 51 `way:34`, a piece of 0.3 m that the attraction makes. The four X's with a flat arm
are the base's too (S9-2's kind).

**Ends beside a way of the line's own making: two.** Flat 149 `way:65` now stops 2.9 m beyond `way:18`, which it crossed, and flat 53
`way:312` 3.2 m from `way:209`; on the base each hooked back to a T there or at `way:0`. (At flat 1 `way:19` another street has since
joined the tip.) The others stand in streets drawn anew after the first moved one.

**THE SHIFT, base against tree.** The 99 towns, and the item's 44 registered runs with ten rims (plain 1 to 20 are in both). Each run's
steps were written down on both sides in order; the first that differs has the same start, heading and length on both. S1 to S4 are equal
everywhere. Every run without such a step has the same record of S5 and the same roots. **No run moves without one.** S5's root before and after, first
eight digits (the fixtures have none):

| run | street, step from | base | tree | S5 |
|---|---|---|---|---|
| flat 1 | `way:19`, (-27499, 31469) | near miss before the crossing of `way:31`, then refused as parallel | hook refused; goes on over `way:31` | 0cac5979, e5247b2f |
| flat 45 | `way:178`, (7715, 94325) | the foot ahead refused, the step refused as parallel | a foot ahead of `way:119` joined: T on `way:118`, turn and reach those of what is left | 6e51b532, bce0d184 |
| flat 53 | `way:312`, (95343, -48185) | T on `way:209` behind `way:328`, a turn of 56 degrees | not taken: the leg would leave `way:328` flat; goes on | 4730105f, 98731d65 |
| flat 59 | `way:22`, (27683, -22276) | as flat 1, at `way:56` | hook refused; goes on | 9a0046ab, 1d48b493 |
| flat 65 | `way:96`, (20263, 7244) | hook over `way:49` to `way:94`, 97 degrees | hook refused; goes on | e93b8538, 6d9be426 |
| flat 149 | `way:65`, (-40464, 8590) | hook over `way:18` to `way:0`, 108 degrees | hook refused; goes on | 9ebebac0, 9852d279 |
| river 8 | `way:263`, (69114, -95771), a first step | hook over `way:261` to `way:207`, 121 degrees | hook refused; the straight step is parallel to a way and refused, no street | e315a519, 830b0eff |
| plain 11 | `way:78`, (-26952, -45619) | hook over `way:26` to `way:96`, 111 degrees | hook refused; goes on | |
| 900 ha 4 | `way:56`, (24729, 18566) | hook over `way:83` to `way:18` | hook refused; the straight step is parallel to a way and refused | |

No named town or golden of the item's tests moves. The seven integrated towns commit S6 with an empty `bugs` list, no refusal and no
loose arm; flat 45, flat 149 and river 8 run to the end of S8 as well.

**Verdicts on areas drawn at random**, the base's `legal` against the tree's: 400 000 areas, 38 093 with a crossing; every one of
the 11 339 that differ has a foot that the base or the tree takes behind a crossing. None differs without.

**REFUSALS (J264, N-58)**, before and after: 0 to 0 runs refused; on the 44 registered runs `refused` 0 to 0, `W_END_UNMARKED` 0 to 0,
F-NUM's `reject` 8 to 8; over the 99 towns 0, 0 and 24 to 24.

**Mutants.** The lane's mirror (a copy, no link into the tree, each file copied back), `crossed`, `legality`, `ends`, `edge` and `ribbon`.
Control 0.

| mutant | reds | mutant | reds |
|---|---|---|---|
| length: the whole step | 6 | the first crossing for the last | 4 |
| reach: of the whole step | 6 | clearance: on the straight line | 5 |
| side: the meeting's square foot is the start's | 7 | clearance: the second leg alone | 4 |
| side: the near miss's square foot is the start's | 5 | clearance: the first leg alone | 5 |
| turn: the whole step's | 6 | clearance: the crossing not in the box | 1 |
| turn: off the heading, not the line | 1 | clearance: the side left read at the end for both legs | 1 |
| angle at the way joined: from the start | 2 | clearance: the way between read on the straight line | 1 |
| angle at the crossing not asked | 4 | too near: joined all the same | 2 |
| angle at the crossing: from the start | 4 | too near: asked of every foot | 15 |
| blocked: from the start | 15 | too near: the crossing kept | 2 |
| blocked: not asked behind a crossing | 4 | too near: said a near miss | 1 |
| heading: from the start | 13 | no foot behind a crossing at all | 15 |
| heading: the step's | 13 |  |  |

Three more change nothing that can be reached. *The side of the near miss read from the start*: a foot within 0.35 of what is left lies at
least 0.65 of it beyond the crossing. *`left` not held at nothing*: a length of -0.7 cm finds no foot either. *`nearSide` asked from the
crossing* (the trial's): the start and the crossing lie on one side of the way joined, for the leg meets it at 30 degrees or more; the
code keeps the start.

**Gates.** install 0; lint 0 (`probe-red ok`); build 0; content scan 0 (0 unreviewed). NEAR at full strength (26 files, seed 284413344): 275
green, 23 red, **each red on the base at the same seed with the same words** (`capacity` 1, `city` 3, `draws` 3, `prune` 1, `rim` 5,
`seeds` 3, `trim` 3, `intermediates` 4: pins of single towns that the base's walls and roads have moved). SCANT NEIGHT RELATED@1000 is
the managing seat's (the round's addendum (ii)). No timing taken.

**Found beside the line, reported and not built.**

| id | observation | suggested handling |
|---|---|---|
| S10-1 | **A T that a step makes on its own line less than half a metre behind its crossing can be laid before the crossing**, so the street's `to` stands inside its line. Base and tree alike; 1 of 90 000 crowded areas, none in the towns read. The arena holds the two ways the other way round than the features S5c keeps of its own streets (the points asked for, not those laid), so no order of the points asked for is right. The order's pin 7 keeps such a step as it is. | The managing seat's queue, with S9-2: the `to` read in the arena when a T ends a street, as `deadEnd` reads it (`proposals.ts`). |
| S10-2 | A street's line can turn by more than 90 degrees over 25 to 35 cm where the crossed way has a vertex that near to the crossing: the insertion leads the line through it (§3.6). 266 of 90 000 crowded areas on the tree; the base has them beside its hooks (about 110 of 30 000 at other knots). Flat 51 `way:34` is a small one. | With S9-2 and N-s9c-2. |
