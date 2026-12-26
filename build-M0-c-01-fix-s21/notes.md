
## Hardening round S21 (lane `build/M0-c-01-fix-s21`, 2026-12-26) — the builder's outcome

The session's round on the square, the gates and the roads by a river: queue rows Q380 (class 1), Q377 with Q371, Q370, Q385, Q320 and Q350. Choices row C-1100; ledger row L-1880. Read beyond the design,
named by the round's entry: the folder `docs/validation/walls-and-gates-2026-12-26/m0-c-01/`. The build began from its `prototype.patch`, held line by line against the text. Mirrors, probes, stores and logs:
`/home/user/maps-scratch/waves/build-M0-c-01-fix-s21/`; mutants ran in the lane's mirrors alone. All measured on the round's own base (eb6b5101).

### LINE 1 — the square stands whole on dry ground (Q380, Q385): FIXED (DECLARED SHIFT), PINNED

* bank.ts `wallClearCm` (read by `bankOf` at both places), `squareClearCm`, `deckClearCm`; plaza.ts `onDryGround`; `s3Slice` passes the drawn square through it on a site with water alone. Pins: `square.test.ts`, 12 tests.
* River CITY 47, the bar's case: eight gates, the four on the west bank (0, 3, 4, 7) each with a main street to the square, over bridges whose two ends lie inside the wall.
* **Q385.** River CITY 51, relief-60 CITY 25 and 59 with the river 110 m wide and the centres of `moved-pins.json` are laid, the river `wide`. @@MOVED@@
* A pond has no deck over it, so by the text's own rule a square keeps 38 m from it, not 25.

### LINE 2 — a street S4 would give up at a bridge inside the walls is laid again (Q380): FIXED (DECLARED SHIFT), PINNED

* streets.ts `servedStreets`, called in `finish` between `joinCourses` and `straighten`. Pins: `streets.test.ts`, 4 tests: river CITY 11 (every gate's point and the edge as on the base, by digest), three made towns with a brook of
  18 m and an askew deck in which the base has seven streets S4 gives up, two made towns that S4's ladder serves by itself.
* A street the ladder serves stands untouched, but its question is charged: the slice is the base's but for `route.nodes` (84 353 to 85 489, 90 402 to 92 176). The pin sets the base's number in and asks the base's digest.

### LINE 3 — a bounded town with no road over its river looks a second time (Q377): FIXED (DECLARED SHIFT), PINNED

* bank.ts `BridgeSearch.taken`, `reachCm`, `bridgeOf`'s `near`, `contourNodes`, `lastFront`'s level set; slice.ts `bridgeGate(…, again)`. Pins: `second-look.test.ts`, 3 tests. The look is asked of the ground already read; the prototype read the
  rivers and the contour a second time for it.

### LINE 4 — a deck the lattice has no way over is threaded (Q371, Q377): FIXED (DECLARED SHIFT), PINNED

* thread.ts `threaded`; `s3Slice` tries the decks of the second look's `near`, each on the lattice as built. Pins: `thread.test.ts`, 5 tests: 72 made towns (48 by the base's digest, 24 threaded), 123 decks askew by up to 45 degrees.
* **ONE STEP CLOSER THAN THE PROTOTYPE (N-s21-1).** A node of the water is taken into the chain only where its foot lies between the deck's two ends. The prototype left out those beyond the far end and took those before the near one: such a node is laid on
  dry ground, its edge to the dry end was shut before and stays shut, and the chain has no way over. 10 of the 123 decks came out so; of these 4 are threaded whole now and 6 not at all. No town of the census moves by it.
* **Said, not done:** one deck in five can be used by no road; only the ones a bounded town asks for are threaded. Threading all where the lattice is built would move most towns with a river: for the managing seat.

### LINE 5 — a pick that would be dropped is drawn again on the land side (Q370, Q320, Q350): FIXED (DECLARED SHIFT), PINNED

* slice.ts `freshPlaces`, `drawAfresh`; `GateRung.attempt` counts on past 3 and `with` is −1 for a pick drawn again for its road, as their comments say. Pins: `fresh.test.ts`, 7 tests.
* **The step for a road that comes back is met by none of the 499 towns now:** river CITY 208, the one town of the base that had it, has a bridge by LINE 3 and other picks. It is pinned on that town with its decks cut short in
  mid-river, so that no bridge's gate stands: the base leads gate 3's road back through the town there, the tree draws it again and none comes back.

### The census, S1 to S4, the 499 towns of `jobs-all.txt` with `s21.mts` and `count.py`

Every town's S3 and S4 digest equals the trial's `final.tsv`: 76 towns moved, 423 as on the base to the byte. (The run was made before N-s21-1; the 159 bounded towns, the only ones that thread, were run again after it: the same.)

| row | base | tree |
|---|---|---|
| square partly in the water, or nearer than its distance | 5 of 325 cities, 6 of 102 small | 0, 0 |
| gates with no street to the square | 16 in 8 towns | 2: small 64, relief-3000 CITY 34 (the wall's line takes the street; S4 reports it served) |
| bounded cities with no bridge gate | 8 of 67 | 0 of 67 |
| small bounded towns; made sites | 11 of 18; 24 of 72 | 9 of 20; 0 of 72 |
| cities short of a gate | 27 of 325 | 2 of 325 (relief-60 CITY 44 five of seven, `coarse` CITY 44 six of seven) |
| a road back in the stage | river CITY 208 | none |
| **refused (J264 / N-58)** | **0 of 499** | **0 of 499** |
| Q385, the river 110 m wide | 3 of 44 refused | @@W110@@ |

### NEAR, the six folders, the gates

@@NEAR@@

### Mutants (39, one mirror each time restored and compared; the file of the line's own test, full strength)

| line | mutant | red in |
|---|---|---|
| 1 | the distance 0; 2 400; 3 800 for every river; 2 500 for every river | the distances, 38 / 25 m, the named towns; the last also Q385's pins; the third river CITY 47 |
| 1 | the decks not asked | the made squares, the named towns, river CITY 47 |
| 1 | "a face holds the square" left out; "the square holds a face" left out | the ponds (the first the dry strip too) |
| 1 | the second choice left out; the third; the frame not asked | the bridge sites in every place's way; the dry strip; the dry strip |
| 1 | the first in row order; the tie turned north; turned east | seven tests; the two ties each |
| 2 | the ladder not asked | the towns S4 serves |
| 2 | the ring of nodes open; the deck never shut; no LINE 2 | river CITY 11 (the first and the last the made towns too) |
| 2 | the held nodes open | the route that comes to a node twice (made, seed 2) |
| 2 | the judge without the dry stretches | **NONE: it changes nothing that can be reached (N-s21-2)** |
| 3 | (b) with one front node; (c) left out; its reach 100 m; `taken` ignored | the named towns; all but the first the deck at 140 m too |
| 3 | the 150 m of detour left out | river CITY 127 in `thread.test.ts` |
| 3 | the second look first | the towns that have their bridge at the first |
| 4 | the dry end at its own place; the long steps kept; an edge's price kept unasked; no LINE 4 | the 72 made towns (and the askew decks) |
| 4 | the fold test left out; a node of the water before the deck's start taken | the askew decks |
| 4 | the square's nodes offered | the square 25 m from the bank |
| 5 | the places offered before not left out; two places in place of five | relief-3000 CITY 22 (seven gates of eight) |
| 5 | the exit not asked; the way back not asked | the number of re-draws of river CITY 62 and `coarse` CITY 44 |
| 5 | the spacing not preferred | relief-3000 CITY 29 |
| 5 | no re-draw at a drop; none at a way back | the towns with their gates; river CITY 208 with its decks cut |

### Findings of the round

* **N-s21-1** (thread.ts): above; the text's words are kept, the prototype's one-sided test is not.
* **N-s21-2** (streets.ts, an equivalent mutant): `approachUsable` asks the dry stretch beside a deck already (`crossesWaterOff`). `meetsWaterOff` differs from it only for a road that runs within a centimetre along the very side of the shore the deck
  ends on. The question is kept, as in `bridgeOf`: it is S4's own law.
* **N-s21-3** (where the text's figure is of the trial's first base): river CITY 25 is bounded by no river on this base (its digest is pinned all the same); with two places in place of five river CITY 62 stands with its five gates, so that mutant is
  pinned by relief-3000 CITY 22; `coarse` CITY 44 without the way back asked ends at the same six gates, after ten re-draws in place of five.
* **N-s21-4** (streets.ts, KI): in made towns whose one deck lies 54 degrees askew over a brook some streets stay with S4's refusal after six tries (six of the 72 made towns probed; the base has the fault in 24). They are reported by name, as before; no town of the census is one.
* **N-s21-5, told to others, not built:** `coarse` CITY 23's second wall takes 57 ha of the far bank with no street and no gate (growth/). The course slides two gates of relief-3000 CITY 34 to 44 m, and gate 0's street and small 64's are cut by the wall's line
  (enceinte/, M0-c-02 S20). relief-60 CITY 44 with its centre 110 m from the river is refused at `layStrips` by 9 cm, before and after (Q366). The first walls that pass under 60 m from the square: river CITY 23 (59.2 m), relief-60 47 (26.7), `coarse` 38 (11.9) as
  before, relief-60 23 now 100 m, `coarse` 23 now 22.7.
