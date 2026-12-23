# The refuter's report on M0-e-04 S7 (Q217), 2026-12-22

**Verdict: not ready to bind. Six blocking findings (1 – 6); each has a small fix.** With the fixes for 1 and 2 tried
together, both bars still pass on the 31 towns, so the form itself stands.

What was run: my own copy `/home/user/maps-scratch/mut-wt/plat` (the final prototype, with the wall-line bit), one process at
a time. "Replay" is the 31 dumps of `/home/user/maps-scratch/out` through the copy's real `placeSeeds` and `grow`. My replay of
the unchanged prototype gives the README's figures: 31 of 31 and 30 of 31. Items marked *read* were not run. RELATED@1000, S8
and the `bench -- site` harness were not run by me. My probe scripts are in `mut-wt/plat/bench/src/rv/` (a.ts, b.ts, d.ts).

## Blocking

**1. LINE 3 (a): a gate's ward can sit hundreds of metres from its gate, which C-0257 already refused, and no ruling asks for it.**
- Ran (replay, `a.ts`), distance from the gate's vertex to the nearest point of the seat, 182 gate wards: 125 touch the gate,
  34 are over 50 m away, 15 over 200 m, the farthest 679 m (relief-3000-default-6). Measured to the *finished* ward, 40 of 182
  still do not touch their gate, 13 are over 50 m away and 10 over 200 m.
- Cause: the walk has no bound. It goes on through every compartment below the floor and then takes the smallest seat found
  anywhere, not the nearest.
- Read: C-0257 (1) says "never seeded across another wall nor away from its gate". It rejected exactly this form: "Sides alone
  moved them to the right side but up to 1.47 km from their gates … the same silent wrong". The entry cites C-0257 for the
  sides only. The restated walls.test.ts case ("or is reached from it through compartments below the floor") would pass at any distance.
- Ran (`b.ts`): with candidates no more than 50 m from the gate, all 186 wards are still seated, the count is 31 of 31 and the
  wards 30 of 31. The bound costs nothing on these towns.
- **Change:** bound the seat's distance from the anchor by a cell of `s6.json` (50 m was tried; 100 m with the fix of finding
  2). No seat within it: dropped and reported. Pin a seat beyond the bound. walls.test.ts asserts the bound. Ask the ruling:
  "a ward may stand off its gate by at most this much; refines C-0257 (1)".

**2. LINE 2: a pocket is given to the strip on the other side of the wall.**
- Ran (replay): of 531 pockets given to a strip, 95 (18.2 ha over the 31 towns) go to a strip they meet *only* across the wall
  line; 82 of these have no strip on their own side at all. Ground inside the wall becomes `wall_strip:<n>-outer`, or the reverse.
- Ran (hand case): a 10 m face, an outer strip across a `wall` chain on its left, a district across a `setback` line on its
  right. The prototype gives it to the outer strip.
- Cause: the entry says "when it meets a wall-strip face" and "the strip they share the longest boundary with"; neither
  excludes the wall line. The draft corrected this for districts (its 23 cases) and not for strips.
- Ran (`b.ts`): own-side strip first, then own-side district, then a strip across the wall as the last resort, with the 100 m
  bound of finding 1 and pockets first (finding 3): 31 of 31 and 30 of 31, 457 pockets. With the 50 m bound: 31 and 29.
- The last resort is needed. Without it 7 scraps of 2 to 42 m² on 3 towns, between the wall line and the river, stay districts.
- **Change:** write that order into the line. The last resort is counted apart in the report. Pin the hand case; mutant: a
  strip taken across the wall line.

**3. LINES 1 (b) and 2: the stop counts pockets that are about to vanish, so the count can fall far below N_d − 1.**
- Ran (hand case): six cells of 0.20 ha between primaries and three 15 m ribbons of 0.31 ha beside strips, N_d 6. The town
  ends with **2** districts. The small cells merge until five stand, three of those five are pockets, then the pockets leave.
- On the 31 towns it does not show (the lowest is −1), because pockets there are mostly smaller than the land beside them.
- "A pocket of LINE 2 excepted" does not cover it: it exempts the pocket from the stop, not the count from the pocket.
- **Change:** settle the pockets first, or count only districts that are not pockets when the stop is read. Pin the case above.

**4. ANOTHER ITEM'S FILES: M0-x-05's ladder goes red, is not named, and is not a plain re-pin.**
- Ran: `packages/testkit/test/ladders/chain.test.ts` ("S8's district filter keeps the named district alone") and
  `rungs-s8.test.ts` (`cut/slide`, `cut/antenna`): 3 red with the prototype, all green in the same copy with `EX_OLD=1`.
- Cause: `packages/testkit/src/ladders/fixtures.ts:191` and `:194` pin two district addresses. `district:1cjkxbz67mrwc` no
  longer exists on the small flat town at seed 2, so the rung `W_CUT_SLID` is not forced at all (`{}`). The antenna's
  counts move (`a@attempt>=1` 3, was 1).
- So M0-x-05 needs a new seed or district that forces `cut/slide`, and its coverage summary loses that rung until it has one.
- The README says "the ladder and re-pin tests 12" green; the files that pin districts were not among those run.
- **Change:** name M0-x-05's src/ladders, test/ladders and summary in the entry. The round reports a replacement seed and
  district for `cut/slide`. The session decides who lands it, and when.

**5. LINE 2: merging a pocket across a setback line needs a ruling, and contradicts LINE 1.**
- Read: C-0245 (3) counts the strips' `setback` as the wall trace, and the item's test line says no district crosses "a wall
  trace". LINE 1 (a) says the wall is never crossed. The README's rulings cover streets (1) and the strip's owner (2), not this.
- stage.test.ts:147 lists `setback` among the roles no district may hold inside. It stays green only because its towns have
  no strips. It is not among the tests named for restating.
- **Change:** add it to ruling 2, name C-0245 (3) in the choices row, and restate the stage case with its exception.

**6. LINE 4 (a): which of the two districts survives is not said, and the pin hides it.**
- It decides the id, lineage, seed face, `growthStage`, `namingFeature` and the turn log that remain.
- Ran (hand case): cells of 3.0, 0.1, 3.9 and 5.0 ha at N_d 2. The 3.0 ha district is merged *into* the 0.1 ha one and takes
  its id. The prototype always absorbs the lower seed order.
- q217.test.ts's `row` sorts each pair (`[m.from, m.into].sort()`), so either direction is green.
- **Change:** say it. I suggest that the smaller goes into the larger, ties by seed order, and that a feature's district always
  survives. Pin the direction unsorted.

## Not blocking, but to be fixed in the text

**7. LINE 3: a bridgehead's walk crosses walls.** Its anchor has no `within` or `outside`, and the walk stops only at water.
Ran (hand case): the seat lands across a `wall` chain. On relief-60-coarse-1 a bridgehead's seat is 1 162 m from its deck end.
**Change:** the walk crosses neither water nor the wall line; the bound of finding 1 applies to bridgeheads too.

**8. LINE 3: a taken seat is not dealt with.** The prototype skips seats other wards picked, but not a seat the market took. Ran
(hand case): market and gate touch the same two faces; the market takes one and the gate is *dropped* though the other is free
(today it is seated there). The entry says only "the SMALLEST of those". **Change:** "the smallest *free* one", with the order
in which features pick, and a pin.

**9. LINE 3 (b): "derived, not tuned" rests on a premise the data deny.** "Wards hold little land" is the premise; bars.txt gives a
median ward of 10.23 ha against a mean district of about 14.6, so six wards hold roughly 23 % of the land. ⌊N_d ÷ 3⌋ is
the limit that is safe if wards held *nothing*; with their real share the same arithmetic allows about 8 or 9. The number may
stand as a safe bound. **Change:** say that. The arithmetic itself is right, and N_d × (1 − 1 ÷ 1.5) floors to the same value as N_d ÷ 3 for N_d 1 to 399 (ran).

**10. LINE 3 (b): "at least one" ward does not hold in a small town.** Ran (hand case): N_d 1, three equal pieces between
primaries: no compartment reaches the floor and both gates are dropped. N_d 2 and 3 behave (one ward, 3 districts).
**Change:** say "at most max(1, …)", and that a town whose compartments are all below the floor has no ward.

**11. Mutants the pins do not catch.** Ran on the hand pins, all GREEN: the walk crosses water; the walk leaves the anchor's
side; the count step makes a hole; the count step crosses every barrier; two wards share a seat; the limit without "at least
one"; streets tried before passing edges; a pocket joined across water; the street step's hole check dropped. The second,
third and fourth also survive the `growthRun` bars pin. Not run against walls.test.ts, which may catch the second.
**Change:** a pin for each, above all "the count step crosses a barrier" and "makes a hole".

**12. M0-x-04's run.test.ts loses a proof, not only a pin.** Ran: on river seed 5 *both* bridgeheads are dropped (`[]`). Read
(:470 – :473): the case goes on to assert that withholding S4's bridges moves S6 (`seeds − 2`, the districts differ). With no
bridgehead seeded that has nothing left to observe. **Change:** report a seed where a bridgehead survives, not a new list.

**13. LINE 4 (c) should also watch `waterGates` and the strips.** Read: `bench/src/site/receipts.ts:668 – 680` finds strip
faces by owner, after S6, so every pocket now counts in `stripFaces`, and a riverside pocket's vertices in
`stripVerticesInWater`, which must be 0 (`report.ts:275`). They lie on the shore, so I expect no red; it was not measured.
**Change:** add `waterGates` to the figures compared before and after.

**14. Small inaccuracies.**
- LINE 2, "such a neighbour always exists (… none left)": one is left, 180 m² on relief-60-default-3, between the perimeter
  and the river (ran). Say what becomes of it: it stays a district, reported.
- LINE 2, "thinner than a table cell (2 × area ÷ perimeter < 20 m)": for a square this is half its side, so a 39 m square is
  a pocket. Say so, or name the measure.
- LINE 1 (b): the prototype exempts every *thin* district from the stop, even one with a partner across a street. The entry
  exempts only a pocket, which by its own definition has no partner. Choose one.
- LINE 4 (a): "with a district of rate 1" and "with a ward" leave out the riverbank (rate 0.5), which the prototype ranks with the wards.
- LINE 4 (a): "the report says so" names no field.
- mutants.txt lists m16, which `probes/mutants.py` does not contain.
- `growthRun` 1 – 3 has 0 pockets (ran), so the folder has no real-town pin for LINE 2; the arena the line asks for is required, not a fallback.
- The ward bar is thin: 28 of 31 is the least that passes, and the forms I tried range from 28 to 30. The README's own 10 m width gives 24.

## Line by line

**LINE 1 stands, with changes.** The defect and its evidence are real (ran: 36, 35, 34 districts against 18 on the old form;
19, 19, 19 on the new), and the crossing is a fair ruling to ask. The stop must not count pockets (3), and its exemption needs one meaning (14).

**LINE 2 does not stand as written.** The two populations are real (pockets.txt: 727 at most 18.2 m wide, six from 37.4 m), but
one pocket in six goes to the wrong side of the wall (2), and the setback crossing has no ruling (5). It stands with the order in finding 2.

**LINE 3 does not stand as written.** The seat rule passes the bar partly by moving wards away from their gates (1). With a
distance bound it passes the same bar and stands; 7 to 10 are text and pins.

**LINE 4 stands, with changes.** The count step works. It needs the surviving side (6), pins for barriers and holes (11), and
`waterGates` in the measurement (13).

**Tested and not refuted.** The four reds of the item's own folder are the ones the entry names. The cites I checked are right
(strips.ts :782 – :784; the receipts; C-0245 (9)). The files the entry changes lie inside the owns. I found no slot
dependence: every tie ends in face or seed order (read; I did not re-run the renumbering test). The F-WORK rung, EP-01 at
S6 and S8, the infill fabric tests, the bars and `W_LAND_UNCLAIMED`'s guard test are green with the final prototype (ran).
