
## Hardening round S9 (lane `build/M0-c-05-fix-s9`, 2026-12-25): Q276, Q264 with Q345, Q277, Q229 (a), N-s8c-1 to N-s8c-4

Base: commit ccc53f28 (`wip/wall-joined-2`). Sources: `growth/proposals.ts`, `growth/legality.ts`, `growth/prune.ts`; on loan from
M0-c-06 `bench/src/fusion/measure.ts` and one test of `bench/test/fusion/derive.test.ts`. No folder index and no barrel changed.
Choices row C-0820, ledger row L-1370. The change is the session's `prototype.patch` with its reader's `on-top.patch`, read line by line
against the five lines and taken; this seat added the town pin of Q345, the module comments, and the measurements below.

| line | outcome | what changed | pin | mutants |
|---|---|---|---|---|
| 1, Q276 | **FIXED, PINNED**, a declared shift | `streetLine` reads a street from its `from` junction (S8's block, now one reader); `deadEnd` asks what stands on the last vertex: the street's own crossing is the T it ends in, another way gives a T of its own, nothing gives an `end`; `falseCrossings` at the close and after the trim; `joinEnds` after the prune; a street cut on its own origin goes whatever has met it; a crossing on a step's last point takes its X where the walk goes on | `ends.test.ts` (16 states), `edge.test.ts` *a cut on the vertex of an arterial …*, *two streets cut on one vertex …*, *a street cut on its own origin …*, *a cut beside a crossing …*; `bar.ts` on every street of plain 1 to 24; `intermediates.test.ts` | 31 of 31 red |
| 2, Q264, Q345 | **FIXED, PINNED**, a declared shift | the forgiven centimetre is for ways alone; `meeting` reads the path as asked and, for what is no way, as laid, the first centimetre included; `blocked` asks it for the square foot and the near miss; `exits` ends a step in a bay, midway; the trim cuts where the last step left (`exitOf`, a list of rings) and on the last crossing that names the street | `edge.test.ts`, `legality.test.ts` (*met twice by one step*, *the exact side of a line no street passes*); flat CITY 86 and 31 | 29 of 29 red |
| 3, Q277 | **FIXED, PINNED** | `vertexOf`, `fromOrigin` (testkit), `originOf` (layout's tests and, on loan, `measure.ts`) | `bar.ts`; `city.test.ts` *the seeds*; `derive.test.ts` on seed 2 | 4 of 4 red |
| 4, Q229 (a) | **FIXED** | 60 s for the two tests of sixteen hand areas | none: no assertion changes, the limit is a guard | none |
| 5, N-s8c-1 to 4 | **PINNED** (1, 4), **SAID** (2, 3) | a sentence at `stands` in `prune.ts`; the one under *The record's points* below | `trim.test.ts` *two other chains …*; `rim.test.ts` seed 31 | 2 of 2 red |

**The record's points (N-s8c-3, under Q277).** The record keeps the LAST point a street asked for as it keeps the first, also where the
trim makes the street final whole. Whoever wants the place in the arena reads it there: the end off the line (`streetLine`, LINE 1), the
start off the `from` junction (LINE 3).

**What still lies outside a stage.** A cut rounded to the lattice, by less than a centimetre; the end of a step that stops less than
26 cm beyond the edge, which the trim keeps as it stands (round S4); a vertex that the insertion laid on what stands just beyond the
edge, by up to 26 cm, 36.8 cm at an edge's end; a cut on such a vertex, by up to 52 cm.

**Red without the round.** The new tests on the base's three sources: 38 red (`ends` 13, `edge` 19 with both towns, `legality` 6), 92
green.

**THE SHIFT, base against tree.** Each run through S5 on both sides, S1 to S4's roots equal in every town; compared: S5's root, S5's whole
record, every way's line, every junction's kind, arms and place. The eight signs of the round's rule were read on the base run itself
(a copy of the base's sources that writes each step and each trim down; its records equal the plain base's).

| family | runs | root moves | record alone | as before |
|---|---|---|---|---|
| flat CITY, integrated | 1 to 150 | 65 | 7 | 78 |
| river CITY, integrated | 1 to 12 | 5 | 1 | 6 |
| plain fixture | 1 to 80 | 29 | 11 | 40 |
| 900 ha | 1 to 10 | 3 | 0 | 7 |
| small (400 / 60) | 1 to 10 | 0 | 0 | 10 |
| S5d's rim (small, stage 3 at four times its land) | 1 to 60 | 6 | 1 | 53 |

(The last four write no root: *moves* means a line, or a junction's number or place.) **EVERY ONE OF THE 128 RUNS THAT DIFFER SHOWS ONE OF
THE EIGHT SIGNS.** 65 flat towns, not the 19 of the older base, because on this base 59 of 150 towns have an unmarked end: more walls and
more main roads, the same rule. S5's root before and after, first eight digits:
- (a), an end marked, every line equal: flat 9 `way:202` (aa3a9ae7, 71cf2135); flat 10 `way:241` (1e98d124, 2b4221f1); flat 15 `way:108` (b53f66b3, 5a1efd49); flat 24 `way:41` (6d66f6f2, d0f5453d); flat 33 `way:197` (8c0f6ac7, 35a45a74); flat 36 `way:27` (a933b593, 864d8ac4); flat 40 `way:20` (40602386, cfa7feb5); flat 41 `way:52` (a T) (ee30e303, 96d1e3cb); flat 43 `way:126` (19b4e7e0, f8d6e458); flat 44 `way:190` (e2f8bd98, 7896e056); flat 46 `way:196` (329d4b29, e52f751b); flat 47 `way:50` (9eed36a6, f7bbe870); flat 49 `way:109` (0fc4a363, 5b4191a9); flat 50 `way:20` (a T) (c5c7c40b, 6a1ae6f2); flat 55 `way:49` (5bdd6666, 27cd18db); flat 56 `way:33` and `way:211` (e8cfa84e, df0ebb15); flat 61 `way:294` (0b69aaae, 98b5d6a2); flat 62 `way:52` (ba30b00d, 60b8fc4c); flat 64 `way:52` and `way:129` (50d1a662, fe07de47); flat 67 `way:57` (17f883b8, 23946ef7); flat 68 `way:190` (e00b1c29, 73896f12); flat 69 `way:178` (0b938f23, d9e84162); flat 70 `way:34` (43bb0803, d7b3a5c5); flat 74 `way:210` and `way:221` (2bf1e502, 89ad826e); flat 75 `way:142` and `way:188` (d98ed67a, 889833ee); flat 76 `way:37` and `way:224` (f67b5e87, 22da558a); flat 79 `way:91` and `way:210` (8662e3fd, 279ce401); flat 81 `way:180` (c22f3eac, b97791ed); flat 85 `way:291` (57a9cfce, 778265a0); flat 87 `way:116` (f61cabaf, 157a3c59); flat 91 `way:171` (6274f230, e5e4685b); flat 94 `way:126` (6abc6e61, 81a9ec52); flat 95 `way:82` (191f9a11, 256ffcee); flat 97 `way:258` and `way:269` (fc7bd258, 405763f0); flat 101 `way:40` (8fc713cb, 67394ef5); flat 102 `way:237` (a T) (d67121f2, 26fa6332); flat 104 `way:145` (bef040d6, a603fbc7); flat 105 `way:244` (29928b0a, ebbb1334); flat 110 `way:156` (da4f6eb6, 5d749dcf); flat 112 `way:164` (c2306bd8, 7394afc1); flat 113 `way:130` (24f484a7, f8cc4a22); flat 119 `way:109` (bd117a38, 79063a77); flat 120 `way:207` (729c70ce, 3f31ca14); flat 126 `way:119` and `way:121` (ac87bbe6, 40b58864); flat 127 `way:222` (3d70211e, 87d3ddf5); flat 129 `way:42` and `way:199` (443c09ca, 622f40b7); flat 131 `way:54` (290ead1e, 99e35b78); flat 132 `way:123` (880efbdd, ef682dc6); flat 133 `way:284` (4ac5ca52, 86edade4); flat 135 `way:66` (a91ff74e, e866b8e2); flat 141 `way:151` (252873e0, 4740863e); flat 142 `way:174` (a T) (85774e05, b10db2c8); flat 143 `way:164` and `way:168` (1418bd21, 49048a55); flat 145 `way:105` (44f17aa5, 7072bef8); flat 147 `way:262` (1417bb9a, d9bda03c); flat 148 `way:168` (bf3d952a, bf265ed8); flat 149 `way:48` and `way:174` and `way:270` (576e305d, b0fdea1e); river 1 `way:102` (e265084d, 89be316c); river 5 `way:290` (b4cb3099, 266b0947); river 10 `way:95` and `way:218` (a4f8cb78, ba0f1d39); river 11 `way:87` and `way:89` (a T) and `way:220` (2fe842e3, f80592f9).
- (d), and lines move: flat 22 `way:243` (2087c0be, 969a766e), 29 `way:40` (67a309dd, 3ae31966), 48 `way:214` (2e297f6c, f6bbe049), 82
  `way:109` (d40a778b, 12a87bca): a knot on the wall's setback line or within a centimetre of it, from which the street went on
  through the band to the wall; now it ends there. River 4 `way:26` (1f54568b, 9156bc83): the same in stage 1, so later draws fall
  elsewhere, 255 ways to 247. **Flat 86 (9d55e1db, 70cc5e82): 591 ways to 200, 86 349 m of streets in the fields to 0; flat 31
  (b55b9abf, b5cbe3ce): 274 to 271, 286 m to 0 (Q345).** Flat 80 (b393b2e5, 02ebcd71): `way:94`, one step of 33 m from (104134, 84777), is
  not laid: its path as laid touches the edge's corner (102512, 87631), where one side stands at 27.8 degrees to it, under the legal
  angle; the later numbers fall by one.
- (c), (f) and (h) without (a), every line equal: 98 (c91c53e2, 531a5263): the last step of `way:163` passes a tip of the edge, 7 cm out and in again; it ends
  between the two, so close to the edge that the trim leaves it and makes no new `end`; the later junction numbers fall by one.
- The record alone: 4 and 123 (f), 53 (e), 89, 39, 107 and 150 (c, a shorter part for the trim to take); river 2 (c).
- The fixtures: plain (a) 2 `way:240`; 6 `way:152`; 14 `way:47`; 15 `way:12` `way:71`; 16 `way:124`; 20 `way:96`; 26 `way:164`; 31 `way:230`; 33 `way:35` `way:148`; 36 `way:20`; 40 `way:57`; 43 `way:72` (a T); 44 `way:188`; 45 `way:127`; 46 `way:182`; 52 `way:187`; 59 `way:216` `way:294`; 61 `way:266`; 65 `way:176`; 66 `way:121` `way:149`; 70 `way:101` `way:149`; 72 `way:14`; 74 `way:213`; 78 `way:88`; 80 `way:32`; 28 (c, d); lines move in 18 (`way:135`, as in flat 22) and 57 (one lane more, `way:128`), and in 21, where a street
  went on from a knot less than a centimetre from the edge: its stage 3 is drawn anew, 274 ways to 268; the record alone 3, 5, 19, 27, 39, 47,
  55, 62, 73 (f, three of them with (c)), 13 and 68 (c). 900 ha: 3 and 6 (a), 1 (d), 190 ways to 188. Rims: 11, 21, 25, 39, 48, 50 (a); 32, a street that the
  trim had left provisional is final (g).

Of the 119 unmarked ends 111 are now an `end`, seven a T (flat 41 `way:52`, 50 `way:20`, 102 `way:237`, 142 `way:174`, river 11 `way:89`,
plain 43 `way:72`, rim 21 `way:13`) and one street is no longer grown (flat 86 `way:250`).

**THE LATER STAGES on the tree**: @LATE@

**Refusals (J264, N-58), before and after.** No run refused, 0 of 322 on both sides.

| | the 44 registered runs | all 322 |
|---|---|---|
| S5c, rim, trim and prune `refused` | 0 → 0 | 9 → 0 (`E_LEVEL`, flat 86, streets out in the fields) |
| `W_END_UNMARKED` | 11 → 0 | 119 → 0 |
| F-NUM `reject`, `E_BELOW_MIN_EDGE` (§5.2's report line, no refusal) | 15 → 17 | 144 → 147 |
| streets left provisional | 0 → 0 | 1 → 0 |
| false crossings; ends on another way with no T | | 37 → 0 |
| arms that hang loose | 0 → 0 | 0 → 0 |

The intermediates of the registered runs fall from 26 to 17. The three rejects more are in towns whose growth is drawn anew (plain 21
two, flat 31 one), of the class that was there: the two of plain 21 are streets whose last knot stands 11 and 22 cm before a wall's
setback line, so that the step to it is shorter than `minEdge`. Every other run keeps its own.
Class: OUR OWN INTERMEDIATE.

**A sweep of this seat's own** (an edge with wedges and bays whose tips stand within 60 cm of a street's line, two ways with a corner
within half a metre of it; S5c's batch, the trim; nothing taken from the session's generator): 3 790 areas on both sides. Base: 393 knots
inside the stage taken by the trim, 245 false crossings, 4 loose arms, 3 streets left provisional, 3 unmarked ends, 3 ends without
their T. Tree: none. 14 922 further areas on the tree: one state of the class *left* below, and two of S9-1.

**Mutants.** The lane's mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-c-05-fix-s9/plat` (a copy, no link into the tree, each
file copied back and compared), the 128 tests of `ends`, `edge`, `legality` and `trim` that derive no town. Control 0.

| LINE 1 | reds | LINE 2 | reds |
|---|---|---|---|
| the vertex asked at the recorded point | 8 | the first centimetre left out of the hits | 5 |
| the own crossing not looked for | 3 | the centimetre forgiven for every kind | 5 |
| any own junction taken for it | 1 | for all but the edge | 2 |
| the way that stands there not looked for | 3 | a way met at its start | 58 |
| the ways its junctions join not left out | 1 | the end as laid not read | 5 |
| the first way not by id | 1 | a touch of the laid path read at the step's end | 3 |
| the T written as an `end` | 3 | a line run along met at the step's end | 1 |
| the T not offered to the snap | 1 | the path to a foot asked of nothing | 3 |
| `ends`, `meets` not written | 6 | the square foot's alone; the near miss's alone | 1; 3 |
| the crossing left an X at the close; after the trim | 6; 2 | stopped by what stands at its own end | 1 |
| a T only where neither way runs through; every X a T | 8; 8 | the bay not seen | 6 |
| the crossing on the last point left out | 1 | the last meeting for the next; on the second | 1; 3 |
| an X beside a snap | 1 | a second meeting at the step's own end left | 2 |
| the bare `end` laid with the chain | 1 | the middle taken once | 1 |
| the refused mark not counted | 1 | a side run along no exit; from its far end | 1; 1 |
| `snapArm`'s arms not sorted | 1 | the exit the first meeting; the last | 2; 1 |
| the ends not read again; before the prune | 4; 3 | from the whole line; from the last piece's end | 1; 1 |
| a T for each of two ends | 4 | a first point beyond the edge not counted | 1 |
| there: not by id; arms not sorted | 1; 1 | a last point inside not asked for | 1 |
| there: `ends`, `meets` not written | 3 | a crossing beyond the cut left; on the first | 1; 1 |
| there: the junctions not asked | 4 | its own end counted among them | 36 |
| a street without a line kept | 1 | laid back inside, left provisional | 2 |
| its junctions, the other's `meets` left | 1; 1 | `settle` without the way's flag | 27 |
| a street that others meet pruned for length | 2 | **LINE 5** the farthest vertex | 1 |
| the line in the arena's order; from the other end | 13; 59 | the class not asked (`rim`, 4 red on the base too) | 5 |

LINE 3: the record's first point in `metricDoc` 7 of `bar-1`'s 7; the run never turned 7 of 7; the record's point in `city.test.ts` 4 of 11
(2 red on the base too); in `metricDocOf` 2 of 12.

**Gates.** install 0; lint 0 (`probe-red ok`); build 0; content scan @SCAN@. NEAR at full strength (24 files, seed 381601226): 259
green, 15 red, **every one red on the base with the same sources of its town** (`capacity` 1, `city` 2, `draws` 2, `rim` 4, `seeds` 3,
`trim` 3: pins of single towns that the joined walls and roads have moved; the round adds none and cures the six of `intermediates`
and `derive`). @NB@

**Found beside the lines, reported and not built (the walk's own rule, on the base as here).**

| id | observation | suggested handling |
|---|---|---|
| S9-1 | **A street can hook back over a way it has just crossed.** A step crosses a way and then takes the near miss of another way whose foot lies BEFORE that crossing: `attempt` keeps the crossing (`crossings`) though the path to the foot does not reach it, and `tryInsert` lays the street over the crossing and back, at more than 90 degrees. 11 streets of some 50 000 in the 322 runs, base and tree alike: flat 3 `way:202`, 21 `way:244`, 65 `way:96`, 83 `way:219`, 116 `way:46`, 144 `way:118`, 149 `way:65`, plain 8 `way:149`, 10 `way:265`, 11 `way:78`, river 2 `way:177` (flat 144: … (-74653, 24899), (-72440, 26886), (-72522, 24815)). Where the crossing and the foot lie within a metre the insertion turns the two round, and the street's `to` stands inside its line (2 of 14 922 hand areas). | A line of the item's next round: the near miss is asked only of a foot beyond the last crossing, or the crossings that the path to it does not make are dropped. It moves streets, so it needs a declared shift of its own. |
| S9-2 | LEFT, as the round's order names it: two ways that share a piece of 37 cm (flat CITY 5 `way:41` and `way:71`) or 47 cm (107 `way:31` and `way:46`, both on the older base) pass both its ends and their X stands on one alone; and a crossing or a T laid on a vertex that the way it names passes 25 to 35 cm off (§3.6), on a setback line beside it or on the crossing before it, where the two are asked for less than 25 cm apart, or, as in this seat's sweep, where the insertion of a street laid before moved the way. None in the 322 runs; `junction-arms` (M0-x-04 S5) would be red there. | The managing seat's queue. |
| S9-3 | `refusal-census.md:117` and `:194` still count the unmarked ends. | The managing seat's file. |
| S9-4 | Whether a lane of 2 m, or of 32 cm (rim 31 `way:55`), beyond a rim should stand is §4.4's question. | As ruled: the item's round after this one, with Q310. |
