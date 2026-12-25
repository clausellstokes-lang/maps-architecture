
## Hardening round S15 (lane `build/M0-c-01-fix-s15`, 2026-12-25) — the builder's outcome

The session's round on the courses of the main streets, the second link of the chain that lands as one piece (J848, J878); the chain's other
orders and its design sentences call it M0-c-01 S10. Choices row C-0603; ledger row L-1106. Sources read beyond the design:
`docs/validation/spec-river-towns-2026-12-23/C/README.md`, `C/prototype-courses.diff` and `design-sentences.json`, named by the brief. Mutants ran only
in the lane's mirror; probes, logs and stores: `/home/user/maps-scratch/waves/build-M0-c-01-s15/`.

### LINE 1 — a road leaves along its own radius, and no twin gates: FIXED (DECLARED SHIFT), PINNED

* **The radius.** `gateRoutes` lays the cheapest way out as before; where that ends 500 m or more from the pick, `alongRadius` searches from the pick
  to the one rim node at the pick's bearing from the nucleus (`RouteOptions.centre`, the slice's `site.centre`), the inward nodes closed. It is taken at
  up to 2.5 times the first one's cost for each metre of straight distance. Its nodes are charged; cut at the limit, it leaves the first course and refuses
  nothing. `resolveOffDecks` takes the centre too. `rerouteOutside` aims at the end the route had; with no way there, at all the rim.
  A road with a requested bearing that is re-routed keeps its end as well: the line names no exception there, and its end is the requested one.
* **No twins.** `coincidence` reads `gateLaw.apartM`. `nextPlace` picks the place: of the list's entries not yet offered, the first at least 180 degrees ÷ n
  from every other standing gate, else the first. "Offered" is kept by the place's position in the list and not by its node: so the two pins the line
  does not name as changed ('a pick whose 3 re-draws all coincide', 'fewer ranked candidates than the cap'), whose made lists repeat one node, stay as they were.
* **Measured.** Outer courses within 5 degrees of an axis: CITY flat 150 → 15 of 161, river 147 → 22, relief-60 88 → 11 of 105, relief-3000 37 → 15. On the frames of
  240 and 300 ha no bearing changes (89 of 210, 82 of 140): there no pick has 500 m of open ground. Flat CITY 1 – 10 with two walls and growth 1.6: the pin's 12 of 70 holds.
* **Twins.** 40 of 40 towns (flat and river CITY 1 – 20) hold no two gates within 100 m with the cell at 0, and all 40 slices are the same at 0 and at 100. Of the 1 748
  towns of the census ONE re-draws (relief-3000 13, gates then 175 m apart) and none drops a gate; the least distance over all of them is 161 m.
  Made small towns with more gates than the law gives them do it often (67 of 320 tilted sites with 5 or 7 gates hold twins at 0).

### LINE 2 — a street that doubles back is laid again: FIXED (DECLARED SHIFT), PINNED

* **course.ts:** `bendsOf` (the measure), `turnCourse` (the search over directions), `calmCourse` (the prices and the choice; M0-c-04 S9 LINE 6 imports it from the
  file), `layCourses` (every gate's street in two parts), `meetAgain`. `finish` calls it after `pinGates`. `S3Slice.solvedRoutes` is the very list `boundaryOf` was
  last given. The report gains `nearCm` (one a gate, over its whole route) and `meetAgain`. No index export is added.
* **Two readings.** The search ends as soon as nothing left can be cheaper than the course found, by its bound. At the limit the tries end and the best so far stands, which is the
  course as given when the first try is cut.
* **Measured** (S3 of the census towns; the hills with the trial's six):

| | towns | near, m, as solved → laid | turn-backs | gates with near length |
|---|---|---|---|---|
| flat, river, relief-60 (CITY, 63 with `coarse`) | 63 | → 0 | | 0 of 441 |
| the smaller towns | 1 670 | → 0 | | 0 |
| relief-3000 | 15 | → 375 | (1, 2, 3: 1 082 → 26) | 7 of 105, 50 to 56 m each |
| hills of 100 and 200 m, seeds 1 and 3 | 4 | 0 → 0 | 280 → 2 | 0 |
| hill of 400 m, seeds 1 and 3 | 2 | 503 → 78 | 492 → 6 | 1 of 14 |

  Level ground is not quite free of turn-backs: on the tight frames a road can turn back at its pick, just inside the gate. So 11 roads on 10 of the 30 towns of 240 ha and 12 on 12 of the first
  100 small river towns are laid again, each losing its one turn-back; on flat CITY none of 23 towns.

  Pairs of streets that meet, part and meet again: 106 over the 15 relief-3000 towns (3 to 15 each), none on flat, river or relief-60.

* **THREE OF THE LINE'S PINS, as the code shows them.** (i) *Climbs at no more than 1.3 times today's steepest edge* holds for the town's steepest edge on the pin's
  slope of 30 % (seeds 2 and 10: 1.19 and 1.06). It is no law: over 12 cones each, by town, 1.01 – 1.24 at 20 %, 1.06 – 1.33 at 30 %, 1.09 – 1.41 at 60 %; by single street the median
  is 1.26 to 1.31 and the worst 1.62. So the README's "not a steeper one" is too strong: a street laid again is about 12 % shorter at 20 and 30 %, costs 5 to 19 % more at the
  lattice's weights (medians), and climbs more steeply. The pin asks what the line asks, on that slope. (ii) *60 degrees no more often than twice the turn-backs plus one for every 100 m* holds on a
  plane that rises north (pinned: 7 towns) and not everywhere: on a cone a street turns with the hill (up to 1.5 times the bound at 30 and 60 %), and on level ground a course between two
  of the lattice's directions steps from one to the other (2 to 3 times). It does not catch a price on the 60 degree turn, which makes FEWER such turns; the pin
  *sixty degrees are free* does. (iii) *Legs under 40 m apart* does not occur on a plane, for by the measure two legs must lie over 100 m apart along the course;
  the made slope is a cone, and each pinned town has one.
* A made town for each remaining pin: the gate's edge (cone 30 %, seeds 1 – 4), the river (x 150 m, two decks, seed 8), the search that returns a node twice (rolling ground; loops at the first
  price, at the first two, and at all three, where the course given stands), the road that would go back through the stage (level ground, a pick asking for the far side).

### The round's mutant table (the lane's mirror; each source restored from the tree and compared)

| id | the fault | red in |
|---|---|---|
| N1, N1b | twins read as one point; the 100 m in the code and not the cell | fwall; apart |
| N2, N3, N4, N5, N20 | dropped without a re-draw; the fallback at `tried + 1`; the spacing left out; the first best offered again; what was offered not kept | fwall |
| N14, N15 | the spacing from the twin's gate alone; from the gates that stand and not those asked | fwall |
| N6, N7, N8, N9 | no radius (all rim nodes); 1.5 for 2.5; no 500 m floor; whole cost for cost a metre | radius (N6, N7 in fwall first) |
| N10, N12, N13 | the bearing from the frame's corner; the nucleus not handed on by the slice, by the deck rule | radius |
| N11, N19 | the reroute to the nearest side; without its fallback | radius |
| N16, N17, N18 | the inward nodes left open; the second search not charged; its limit a refusal | shore, course; fwall; radius |
| K1 | `solvedRoutes` the new courses | fwall, course |
| K2, K22 | a node visited twice let through; a turn of 180 degrees at a price | course |
| K3, K4, K6 | the bound not scaled; the price in flat metres; the 60 degree turn priced | course |
| K5, K23 | the turn at the gate's edge not counted; in the search alone | course |
| K7, K26 | the near length without the 100 m; at 60 m for `primary`'s 40 | course |
| K8, K9, K18 | the outer part allowed inside; the water edges open; the streets in the list's order | course |
| K10, K10b, K11, K11b, K25 | the worst kept; every price tried; the third price left out; only the dearest; turn-backs not compared | course |
| K12, K13, K14, K19, K20 | the pick's index, the cost, the gate's index left; the near length of the outer part alone; the states not charged | course |
| K15, K24 | no limit; a shared stretch read one way only | course |
| K16, K17 | no extra cost beside the boundary; no saving on a standing street | course |

48 of 48 red. K2 survived the first run and K8 was red only by a recorded digest; a case was added for each.

### Census, behaviour, notes

**Refusals (J264 (4), N-58), S1 to S5 but where S3 is named.** BEFORE is S9's census-after (three towns derived again: same digests), AFTER this round's, on the round's final sources:

| family | towns | before | after |
|---|---|---|---|
| CITY: flat and river 1 – 20, 101, 202, 303; relief-60 and relief-3000 1 – 15; relief-60 `coarse` 197, 239 | 78 | 0 | 0 |
| 220 ha walled in 240 ha (1 – 30), 300 and 400 ha (1 – 20 each) | 70 | 0 | 0 |
| relief-60 at the test size, 1 – 40; 41 – 300 at S3 | 300 | 2 (12, 23) | 2 (12, 23) |
| river at the test size, 1 – 300, S3 | 300 | 2 (149, 280) | 1 (149) |
| the small river frame, 1 – 1 000, S3 | 1 000 | 0 | 0 |

**4 → 3, none new.** The three are N-s9-1's, with the same texts: LAWFUL input, OUR OWN INTERMEDIATE, MAKE-IT-SUCCEED, by M0-c-02's next rounds and M0-c-04 S9. River 280 builds because its gates moved.

**Stage times** (one process, quiet machine, seeds 1 – 3 of each site fixture; informative): @TIMES@

**DECLARED SHIFT:** every town's main roads outside the town, and with them T, the first wall and all after it; on slopes the streets inside too. Recorded again: 23 digests of
`shore.test.ts`, eight of `decks.test.ts`; three new in `course.test.ts`. API: no index export added, removed or renamed; `S3Slice`, `S3Report` and `RouteOptions` gain fields.

**Promises stated anew:** fwall.test.ts (the two the line names; the reroute's sites, its least cost to its OWN end; the limit inside the reroute, on a made road), gates.test.ts (the outward part is least-cost to the rim node
on the radius; the first search's own count is the limit that refuses; the second exit found on whichever gate has one), picks.test.ts (seed 3 for 25, whose third road now meets the second at the one bridge and is dropped; a gate 13 cm on), decks.test.ts (the re-draw of a route the deck
rule re-solved: picks given, for no town with drawn ones was found in some minutes' search), moved-gates.test.ts (two slides of 20 m for 10).

**The four neighbour folders** (`packages/layout/test/{enceinte,backbone,growth,pipeline}`, once at 10 runs, seed 326566654, S9's): 814 tests, 52 red: the base's 49, and three more. All DECLARED, none mended here (not this item's files):

| test | why it is one of the declared kind |
|---|---|
| `backbone/backbone` 'seed 2: through-roads run to the frame's edge …' | named beforehand by C/README §5: a road that ends less than 1 m from the map's edge, M0-c-03 S7's line |
| `growth/s5ab/growth` 'a destination whose every course meets a standing way … (400 ha, seed 3)' | a town named because it had such a destination; the new roads leave it none |
| `growth/s5cd/seeds` 'seed 2: no stage holds a seed …' | a town named because no main road of its last stage lies clear by 33 m; one now does, by 34 |

**Notes for the session**

* N-s15-1, for M0-c-04 S9: later main roads left `unserved` in S5 rise on relief-3000 from 18 (S9's tree) to 41 of its 15 towns, and at the relief-60 test size from 2 to 8 of 40; flat and river the same. No refusal. The first
  streets now wind through the ground the later ones want; that round's LINE 6 (a road parts out in the open) is the place to look.
* N-s15-2: on the small site 25 of picks.test.ts, two roads that must share one bridge give one gate and a `drop`: all four ranked places stand side by side, so three re-draws change nothing. By the line's words; at the law's own sizes it occurs in none of 1 748 towns.
* N-s15-3: `pinGates` may still move a gate beside a shore up to about 12 m along its edge after the 100 m are read; the least distance in the census is 161 m.
* The hill of 200 m, seed 5, and relief-3000 14 are the session's to look at on the chain's last tree (the line's words).

### The round's gates (this machine; after the last source edit)

`install --frozen-lockfile` 0; `lint` 0 (eslint 1433 files, 0 errors, 0 warnings; probe-red ok, every planted line reported; 9 whole-tree checks); `build` 0. NEAR (`packages/layout/test/siting` with
`packages/tables/test`, full strength, `tools/session/near.sh`, three workers): 35 files, 603 / 603 (`siting/` 331), exit 0, seed 317496452. The scan tests (J812; `one-selection.test.ts` and
`selection.test.ts`) at 1000: 14 / 14. `corepack pnpm scan`: 120 hits, 120 allowed, 0 unreviewed; one comment of `apart.test.ts` was reworded for it after NEAR, and that file and `lint` ran again (5 / 5; 0).
RELATED@1000 is not run by this round's seats (its entry); the four neighbour folders stand above. The census ran on the sources that landed.
