
## Hardening round S11 (lane `build/M0-c-01-fix-s11`, 2026-12-25) — the builder's outcome

The session's round on the character of the land, the third link of the chain that lands as one piece (J848, J878). Choices row C-0604; ledger row
L-1107. Sources read beyond the design, all named by the brief: `F/README.md`, `design-sentences.json`, `CENSUS/results/`, `CENSUS/joint.diff`, `M/README.md`,
`M/cure-clean.diff`, `M/cure-test.diff` and `M/pin.mts.txt` of `docs/validation/spec-river-towns-2026-12-23/`. Mutants ran only in the lane's mirrors; probes, logs and
stores: `/home/user/maps-scratch/waves/build-M0-c-01-s11/`.

### LINE 1 — the land has a grain, and its ground is not equally good: FIXED (DECLARED SHIFT), PINNED

* **land.ts** (`landOf`): the furlongs, their directions, the ground, drawn once from `site.land` in the order the line gives; `buildLattice` multiplies each edge's cost, and each
  long step's, by the factor at its midpoint, and nothing else does. With both strengths 0 it returns null and no stream is opened.
* The factor equals the trial's to the last bit on four sites of 30 to 2 500 ha (`probe/landcmp.mts`). The furlong of a point is looked for two squares each way: a neighbour's point can
  lie 1.20 squares off and one two squares away 1.15.
* **Measured** (flat CITY 1 to 30, the rings drawn; base → tree): length over width of the first wall 1.04 → 1.38, outer roads over 20 degrees off their gate 0 → 3 of 170.
* **ONE PIN DOES NOT HOLD AS WRITTEN: no sector of a first wall without a gate wider than 120 degrees.** It holds for 29 of the 30 towns (110 at most). On flat 3 the
  sector is 183 degrees: its second pick stands 302 m east of the plaza on dear ground, its own radius is 2.94 times as dear a metre as the cheapest way out (2.56 with the
  latter over six directions, as the trial had it), over S15's 2.5, and the road leaves to the west beside the first one. The trial, rebuilt here from `joint.diff` on S9's tree with its
  switches, has the same 183 degrees on the same town, so the line's figure of 111 is of an earlier form. The pin names flat 3 and holds the others to 120 (N-s11-1).

### LINE 2 — courses over twelve directions: FIXED (DECLARED SHIFT), PINNED

* **wide.ts:** the long steps (`Lattice.long`), the least-cost search, the exact cost to go, the course written as short steps, `straighten`. `GateRoute.middles` carries the middle nodes with a
  course through every cut and join. `turnCourse` equals an exhaustive search over (node, direction) states on 60 pairs, every turn from 0 to 120 degrees among them.
* **Who searches so** is as the line says. The way in to a pick is its own search over twelve steps; where that is cut at route.nodes' limit the tree's way stands, so it refuses nothing.
  `resolveOffDecks` drops the long steps and keeps its six.
* **After the move** the slice's lattice is a new object with new points, lengths and bounds, in every field; the field is new too, so the selection remembered for the old one cannot be read
  again. The lattice the routes were solved on is not written.
* `meetsWater` reads a face by its rows, kept by face.
* **Read into the line:** a course that comes over one of its own middle nodes a second time is cut there to a simple path (steep ground alone); a course's bends are measured with its middle nodes
  on their steps' lines, else every turn of 90 degrees would read as a turn-back; the minimum for a triangle is asked on the points as moved so far.
* **Measured:** within 7.5 degrees of the axes, flat CITY 1 to 30: country 0.28, streets 0.30; river 1 to 20: 0.26 and 0.27.
* **On steep ground more legs stand near than after S15:** relief-3000 (17 towns) 32 of 116 gates, 77 m each in the mean (S15: 7 of 105, 50 to 56 m). The guess that two turns of 90 degrees at half
  the price each leave them does not hold: with 90 degrees at the full price only three of the gates of relief-3000 1, 2, 4, 5 and 6 lose theirs. On 4 and 6 the turn search takes 300 to 980 m of near legs a part down to 0 to 120 m
  and one long step of 43 m often stays at four times the price; on 6 the join adds 110 m at one gate. Counted, refused nowhere (N-s11-2).

### LINE 3 — streets that have met stay one: FIXED (DECLARED SHIFT), PINNED

* **join.ts** (`joinCourses`), after `layCourses`: inside, outside, in the land. Over flat CITY 1 to 10 and relief-3000 1 to 3 no pair meets, parts and meets again inside, nor outside. `S3Report.meetAgain`
  still counts whole routes: a pair that is one inside, leaves by two gates and is one again in the land counts there.
* **Read into the line:** the step from one street to one beside it must be open and dry, inside as in the land; a course whose node lies ON the earlier road goes on along it from there, and does not
  look for the farthest node in reach, which could lead round the other side of a long step.
* **S4's own folds** (flat 1 to 20, all with an inward part): 41 of 2 677 m without this line, 41 of 2 207 m with it (S15: 23 of 1 222 m); river 1 to 10: 18 of 1 111 m → 16 of 883 m (S15: 14 of 617 m).

### LINE 4 — four tests: PINNED (no source change)

`shore.test.ts` 'the step of a gate along its edge' (both), `stage-edge.test.ts` 'the pockets it counts …', `selection.test.ts` 'beside the rounding …'. With the land on, the two towns of S9's check no longer
tell the rules apart; on level ground without it they do (filled 1 against 0; nine water nodes), so the tests take the same two towns there.

### LINE 5 — water between two banks of the rounded town: FIXED, PINNED

The working form as given. On this round's base with the line alone: relief-60 CITY 96 and 97 byte-identical, 95 moves. **The refusal itself is no longer there on the base:** since S15's roads relief-60 95 goes through S3, its
selection still leaving four such nodes out (none now). 150 random cases with land bitten out, straight and bent rivers.

### Three things the census and the neighbour folders asked for, beside the lines

* **A road runs straight through its gate** (`straightOn`, course.ts). The first census refused four towns of the small river frame that S15 built (400, 409, 690, 759: `layStrips`): the gate's edge is half of a long
  step, its middle node stays beside the boundary, and the road bends by 60 degrees inside a strip. Where a course goes the way of its gate's edge again within four steps, that step now comes first; its length is
  the same. All four build. It touches the ways through 226 of 350 gates (flat and river 1 to 20, relief-60 1 to 10).
* **No pick inside the plaza** (`pickCandidates`, gates.ts). On dear ground the pick contour of a small town can run past the plaza's own side; a node inside the plaza was then a candidate, no route leads out of it, and the
  town lost a gate (small river 121, 619, 917). Nodes of a reservation are no candidates now. It moves 11 of the 1 000 small river towns (the three have
  their gates again) and none of the other families.

* **A course keeps off the boundary** (`calmCourse`'s `amiss`, `CORRIDOR_NODES` 5, the inner guard of `straightOn`; course.ts). `backbone/backbone.test.ts` run over flat CITY 1 to 70 (its own seeds are four) broke two rules of the design that the
  base keeps on all of them: a way inside a wall strip away from its gate (13, 33) and a way that touches the wall beside its gate (37, 50, 53). The grain leads a road along the edge for up to 400 m. A course with a node beside the boundary beyond the fifth
  from its gate is now laid again as one with near legs is; over flat CITY 1 to 40 five roads had such nodes (2, 6, 13, 32, 33), none has now. And the street INSIDE is not made straight through its gate where that puts more of its nodes beside the
  boundary (50, 53); outside it is, for without it the small river towns 400 and 690 are refused again. **Left: 4 of flat CITY 1 to 190** (37, 78, 117, 129; base 0), N-s11-5.

### The round's mutant table (the lane's mirrors; each source restored from the tree and compared)

| id | the fault | red in |
|---|---|---|
| A1 | 1.5 for S15's 2.5 | land |
| A2 | the grain on the routes and not on T | land |
| A3, A4 | the factor below 1 along the grain; the direction read at the edge | land |
| A5, A5b, A6 | the draw from `route`; the stream shared with the jitter's; a stream opened at both strengths 0 | land |
| A7 – A10 | the ground not read aside; a linear blend; the point's own square alone; no land on the long steps | land |
| B1, B2, B2b, B8 | the lengths, the two bounds left; the field on the old lattice | wide |
| B3, B4, B12 | a long step beside a closed edge, beside a deck; one closed on its other side taken | wide |
| B5, B6, B6b, B15, B22 | the middle node moved where another course bends; the edge read after the move; a node beside the edge moved; no least triangle; folds let through | wide |
| B7, B9, B9b, B10, B11 | six directions in the turn-price search; 90 degrees at the full price, free; the bound beyond 1.15 doubled; the mean factor | wide, course |
| B13, B14, B17, B21 | the deck rule's re-solve over twelve; the way in, the reroute over six; the higher direction of a tie | wide, gates, fwall |
| B18, B19, B20 | no straight way through the gate; two steps for four; its new edges not asked | course |
| C1, C2, C9, C10, C11, C12 | the join in the land left out; from the gate's first node; 60 m in the code; the nearest node along; over a deck; a node twice | join |
| C3, C4, C5, C7, C8, C13, C14 | searched from the plaza; the attach point left; the outside rule inside; the node farthest from the plaza; beside at any place; the middle nodes left; the list's order | join |
| C6 | the outside rule left out | join |
| D1, D2, D3, D4 | LINE 4's four | shore, stage-edge, selection |
| E1 – E4 | LINE 5's four | rounded |
| F1, F5, F6 | the nodes beside the boundary not asked, not compared, no fault of their own | course |
| F2 | a corridor of 20 nodes | course |
| F3, F4 | the street inside made straight along the wall; the road outside not made straight where it stands beside it | course |
| P1 | a pick inside the plaza | picks |

64 of 65 red. B16 (a long step's own cost asks about water and reservations too) changes no byte: with the four edges about it open and dry neither can meet it. B12 and C11 survived the first run; a case was added for each.

### Census, behaviour, notes

**Refusals (J264 (4), N-58), S1 to S5 but where S3 is named.** BEFORE is S15's census-after (four towns derived again on the base: same digests).

| family | towns | before | after |
|---|---|---|---|
| CITY: flat and river 1 – 20, 101, 202, 303; relief-60 and relief-3000 1 – 15; relief-60 `coarse` 197, 239 | 78 | 0 | 1 (relief-3000 10, S5) |
| 220 ha walled in 240 ha (1 – 30), 300 and 400 ha (1 – 20 each) | 70 | 0 | 1 (240 ha 15, S5) |
| relief-60 at the test size, 1 – 40; 41 – 300 at S3 | 300 | 2 (12, 23) | 0 |
| river at the test size, 1 – 300, S3 | 300 | 1 (149) | 0 |
| the small river frame, 1 – 1 000, S3 | 1 000 | 0 | 1 (242) |

**3 → 3.** The three declared ones build. **THREE NEW ONES ARE NOT MENDED HERE**, all LAWFUL input, OUR OWN INTERMEDIATE, MAKE-IT-SUCCEED, each inside a file of another item:

* small river 242, S3, `layStrips` 'a side's lines closed no strip face — the outer side': the street inside passes 7 m from the wall that the trace pulled 22 m in; its corridor meets the trace a second time and the outer line's
  end at the gate is closed on the wrong one of two corridors. With two gates one such end opens the whole outer side. It built in the first census with a bend at its gate (M0-c-02).
* relief-3000 10, S5, stage 2: 'the inserted trace departs from its boundary by more than 4000 cm from 14777,79565' (M0-c-02's trace, M0-c-04 S9 LINE 5).
* flat 240 ha 15, S5: 'the trace crosses the core after the re-offset and union-simplify rungs …; the later rungs are notBuilt('M1')': stage 2's edge is not rounded before M0-c-04 S9.

**The five towns of the hunt:** river 190 and 413, relief-3000 27 and 96 build to S5; **river 239 is refused at S3**, 'band: the trace departs from its boundary by more than 4000 cm on 3 side(s), first from 15632,5049' (Q317).

**Gates and roads:** relief-3000 loses three gates over 17 towns (F-WALL's twins; S15 none), 65 reroutes and 24 re-draws (S15 one each); every other family keeps all. Later main roads `unserved` in S5: flat 0 → 1, 240 ha 1 → 10,
river 1 → 11, relief-60 1 → 16, relief-3000 41 → 65 (N-s15-1's kind, M0-c-04 S9).

The table is of the last sources: every CITY family and frame of 240 to 400 ha derived again to S5 (`census-5`), every family at S3 (`census-3`, 1 996 towns).

**CITY towns no census had: relief-60 16 to 100, river and flat 21 to 100, S3 (245 towns): 0 → 1.** Relief-60 84 is refused, 'water: the trace's side 9225,57691 → 1871,63771 lies over water …': the kind of N-s9-1 (a chord settled onto the wrong bank),
and it builds S1 to S5 with that round's proof change in a mirror (M0-c-02 S8 LINE 1). Three gates are dropped there (one on relief-60, two on river).

**Stage times** (S3 alone, a process a run, quiet machine, three runs; base → tree, s): flat 1 1.9 → 1.9, river 16 2.0 → 2.5 (the bar: plus 1 and plus 2); relief-60 2 4.3 → 3.7; relief-3000 1 12.9 → 25.8, all of it in the commit of the strips.

**DECLARED SHIFT:** every town's roads, T, first wall and all after it. Recorded again: 23 digests of `shore.test.ts`, eight of `decks.test.ts`, three of `course.test.ts`; two new in `land.test.ts`. API: no index export added, removed or renamed;
`Lattice` gains `long`, `GateRoute` `middles`, both read by `src/siting/` alone.

**Promises stated anew:** the tests that measure on level or made ground run with the land's two strengths 0. What a test derives again of T, the selection or the routes it derives on the lattice before the move (`support.ts` `unlaid`, `solvedField`), and it judges the
searches against the kernel's own over a graph of twelve steps (`twelve`). New towns for old premises: fwall 7, 10, 19 and small site 1; radius and course 9; decks river 900 ha 290 for CITY 62; shore small site 16; span-water seed 4; clear 118 and the list of 11.

**The four neighbour folders** (`packages/layout/test/{enceinte,backbone,growth,pipeline}`, once at 10 runs, seed 326566654): 838 tests, 72 red: 43 of S15's 52 and 29 more. All DECLARED but where a note above takes them up, none mended here (not this item's files). What is new against S15's
and the base's:

| test | why it is one of the declared kind |
|---|---|
| `backbone/backbone` 'through-roads run to the frame's edge …', seeds 3 and 5 | the test holds a road within 2 degrees of its gate's bearing: a premise of straight roads. LINE 1 lets a road stand up to 20 degrees off (17 of flat CITY 1 to 20; base 6) |
| `backbone/backbone` 'junctions …' and '§13.2 …', seed 2 | N-s11-7; the base breaks both on other seeds (5, 6, 7, 13, …) |
| `backbone/backbone` 'junctions …', seed 5 | a town named because it had a junction with no through pair |
| `backbone/frame` 3418200249, 3535584350; `backbone/water` seeds 1, 2 (three) | towns named for a road over a certain bridge, to the west rim, or into a made pocket; the roads now go elsewhere |
| `backbone/route` 'a crossing … is kept …', 'two rivers …' | a made pair of rivers whose square bridge a straight course reaches at a usable angle; the made site has the land, and its course bends there |
| `backbone/graph` 'any two simple lattice courses …' | red on the round's base too at 10 runs: its count of what it met |
| `enceinte/strips` 'each strip is one L1 face …', seeds 3 and 5 | the test's own 2 cm: a corner of a strip's line stands 8.03 and 8.08 m from the wall for 8.02. The base passes them on other seeds (5 of the small sites 1 to 40, up to 8.06 m; now 15, up to 8.14 m): the wall has more corners |
| `growth/s5ab/bar-1` to `bar-5`, `growth` (three), `resettle` (two) | they compute T again from `slice.routes`; T's roads are `solvedRoutes` (C-0603 (4)), and on level ground the two differ since this round. With `solvedRoutes` in a mirror `resettle`, `bar-1`, `bar-3` and those of `growth` pass, and what is left of `bar-2`, `bar-4`, `bar-5` is N-s11-6 |
| `growth/s5ab/held` relief-60 84 at CITY | S3 refuses it: 'water: the trace's side 9225,57691 → 1871,63771 lies over water …', N-s9-1's kind (a chord settled onto the wrong bank). Proved in a mirror: with `bankRoute` taking only a pair whose settled chord keeps both ends, as M0-c-02 S8 will, it builds S1 to S5 |
| `growth/s5cd/draws` seeds 2 and 4, `seeds` seed 6 | towns named because their stages hold seeds, or none |

**Notes for the session**

* N-s11-1: the 120 degrees of LINE 1 and flat 3, above. A cure would be another factor than 2.5 or a rule of its own for a road that leaves by the far side of the town; neither is this round's.
* N-s11-2: the legs one step apart on steep ground, above. What leaves them is measured in part only; dearer turns of 90 degrees are not the cure.
* N-s11-3: a pond smaller than the space between four short edges (about 15 m) would not be seen by a long step. No site of the families has one.
* N-s11-5, for M0-c-02 S10: on 4 of 190 flat CITY towns a way still touches the wall (37, 78, 117) or a strip line (129) at one point 2 to 23 m from its gate: the gate's edge crosses the boundary at a flat angle, and the line, pulled up to a few metres off the
  boundary, runs over the street's next node. As with small river 242, the trace does not know the streets' nodes. No refusal; the road's own gate stays the only one.
* N-s11-6, for M0-c-04 S9: growth over flat CITY 1 to 100 leaves one or two main roads of stage 3 `unserved` on seven towns (22, 37, 65, 76, 81, 92, 100; base none), N-s15-1's kind, and on 92 the length N_k reads (6.92 km) is not that of the boundary as pinned (6.53 km).
* N-s11-7, for M0-c-03 S7: over flat CITY 1 to 70 streets run nearer than their separation for more than one step on 15 towns (base 13), up to 107 m (base 52), and on 4 (base 1) a vertex where three ways meet is no T, X or Y of the network (counted before the last edit of course.ts). Both are what S4's folds leave.
* N-s11-4, for M0-c-04 S9 LINE 6: `calmCourse` and `turnCourse` keep their arguments (`calmCourse` has two more, `middles` and `amiss`, both optional) and return `middles` too; `leastCourse`, `shutAt` and `leastPerCm` (wide.ts) are the search without a price; a course laid on the slice's lattice may take its long steps, whose
  middle nodes S5b lays in its own line.

### The round's gates (this machine; after the last source edit)

`install --frozen-lockfile` 0; `lint` 0; `build` 0 (it found three type errors in `join.test.ts` that `tsc -p packages/layout` does not see; mended). NEAR (`packages/layout/test/siting` with `packages/tables/test`, full strength,
`tools/session/near.sh`, three workers, seed 804886497): 38 files, 653 cases (`siting/` 381), 648 green and five at vitest's 5 000 ms on a machine that ran the census beside it; they have limits of their own now, and their files and `rounded.test.ts` ran again
alone, 72 / 72. The scan tests (J812; `one-selection.test.ts` and `selection.test.ts`) at 1000: 0 red. `corepack pnpm scan`: 120 hits, 120 allowed, 0 unreviewed (comments of `join.ts` and `land.ts` reworded for it after NEAR). RELATED@1000 is not run by this round's
seats (its entry).
