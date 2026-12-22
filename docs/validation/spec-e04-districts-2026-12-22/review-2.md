# The second reader's report on M0-e-04 S7 (Q217), 2026-12-22

**Verdict: not ready to bind. Three blocking findings (1 – 3), all in the wording; the prototype needs no change for them.**
The six blocking findings of `review.md` are gone from the prototype. In the entry they are gone too, but the cure of its
finding 2 was written too narrowly and makes finding 1 below.

How it was checked. The copy `/home/user/maps-scratch/mut-wt/plat` holds exactly `prototype.diff` and this folder's
`q217.test.ts` (compared). "Replay" is the 31 dumped towns: the prototype against a copy with one rule changed, a fresh `load`
for every run (an `Rng` hands back the same stream when asked twice, so a shared one gives false differences); the prototype
against itself differs on 0 towns. "Map" compares which faces lie together, "ids" the seed order that holds each face. The
replay covers `placeSeeds` and `grow`, not `stage.ts`. All source edits and the probe are removed. RELATED@1000, S8, the
`growthRun` bars and the site harness were not run.

## Blocking

**1. LINE 2 (i): "to the wall strip it meets across a SETBACK line" is not what the prototype does, and the pins refute it.**
- Read: `grow.ts`, `sides`: a strip is on the scrap's own side when the link carries no `WALL_LINE` bit, whatever else it carries.
- Run (replay): of the 457 scraps given to strips, 215 meet an own-side strip across a setback line and **235 only across
  a street**; the other 7 are those across the wall line. None meets its strip across water or across an edge with no barrier.
- Run (replay, the entry's words built literally): 226 scraps go to strips instead of 457, 4 stand instead of 1, and the map
  differs on **31 of 31** towns (43.75 ha).
- Run (pins, the same build): two red, "a thin face only a wall strip meets goes to the strip" and "scrap: …". Their arenas have no
  setback line at all.
- A strip across a street falls under none of (i), (ii), (iii) as written.
- **Replace** "(i) to the wall strip it meets across a SETBACK line — its faces take that strip's owner, the longest such
  boundary, by `setOwner` in the same batch, and it is no district;" **with** "(i) to a wall strip it meets across any edge
  that is not the wall line — a setback line, a street or a plain edge (on 31 towns 215, 235 and 0 of the 457) — its faces
  take the owner of the strip with the longest such boundary, ties by the strip's id, by `setOwner` in the same batch, and it
  is no district;". Add the mutant "a strip across a street refused" (it is red on the pins as they stand).

**2. LINES 1 and 2: the entry does not say that scraps and the other small districts go in ONE walk.**
- Read: `grow.ts`, step 2: one list, the smallest first; one district goes, by LINE 1's steps or by LINE 2's (i) – (iii), and
  the list and the stop's count are read again. "When LINE 1 finds it no partner … it goes" reads as well as a second pass
  after LINE 1 has finished.
- Run (replay, LINE 1 to its end, then LINE 2): the map differs on **9 of 31** towns (92.62 ha), 456 scraps to strips. Both bars still pass and
  so nothing would show it. (Scraps wholly first, then the rest: 0 towns differ.)
- **Add** to LINE 1 (b): "ONE WALK: scraps and the other small districts stand in one list, the smallest first, ties by seed
  order. The first that can go goes — across passing edges, else across a street, else, for a scrap, by LINE 2's (i) – (iii) —
  and then the list, who is a scrap, and the stop's count are read again. LINE 2 is no second pass."

**3. LINE 3 (a): the order in which the wards pick, and the seeds' order, are not said.**
- Read: `seeds.ts`: wards pick in the features' given order; the other features' faces are only *reserved* first, and every seed keeps
  the features' order. "The other features take their faces first" reads as well as "are seeded first".
- Run (replay): wards picking last to first: the map is the same, but the ids differ on **19 of 31** towns. The river's seed
  before the wards: the ids differ on **5 of 31**. The seed order gives the district its id and lineage, and the feature its
  `namingFeature`; so these are other districts, although the lines on the map agree.
- **Replace** "The other features take their faces first." **with** "The other features' faces are reserved first; then the
  wards pick in the features' given order, each keeping its face from the later ones even when the limit of (b) drops it. The
  seeds' own order stays the features' given order." In (b), after "the smallest seats first", **add** "(by the seat face's
  area, ties by the features' order)".

## Not blocking

**4. LINE 1's first pin does not pin the longest edge.** The entry says the cell "merges along the longer edge". In the arena both
edges are equal and seed order decides. Run: with the *shortest* edge first, all 11 q217 pins stay green. (`grow.test.ts`'s
"300 m against 100 m" does go red, so a wrong build would be caught, but across a passing edge and not a street.) **Change** the arena to
`rectArena([0, 100, 120, 320], [0, 60, 100], …, [{ i: 0, j: 1, owner: 'plaza:0' }])` and the expectation to `[[1, 2]]`. Run:
green on the prototype, red with the shortest first. Add the mutant "the shortest edge first".

**5. LINE 2: no pin holds (i) before (ii).** Run: with a district across the setback line taken before the scrap's own-side
strip, all 11 pins are green, while on the replay the map differs on 31 of 31 towns (57.94 ha; 151 scraps to strips, not 457). The entry states the
order rightly. **Add** to the PINS: "a scrap with a strip on its own side and a district across a setback line goes to the
strip", and to the MUTANTS: "the district before the own-side strip".

**6. LINE 3: nothing says what a bare `placeSeeds` does.** The prototype gates the new rule behind a seventh argument, which
the pins pass as `true`. Run: with the rule always on, 3 of the 4 cases of `seeds.test.ts` go red, and the entry names none of them. **Add**: "`placeSeeds` takes the rule as
an option, as `grow` takes N_d; without it the old seat rule stands, so `seeds.test.ts` keeps its meaning."

**7. LINE 2 (ii): three cases are left open.** None changes any of the 31 towns (run for the first two; the third read).
- A district met across a setback line *and* the wall line: the prototype refuses it.
- A district met only across a street, or a passing edge, whose union makes a hole: LINE 1 refuses it, and the prototype takes it here
  when the scrap has no own-side strip.
- Ties: by seed order.
- **Replace** (ii) **with** "(ii) with no such strip, to the district with the longest shared boundary, ties by seed order,
  among those whose every shared edge carries no barrier but a setback line or a street; a union without a hole first, and
  with none such the longest although it makes one;".

**8. LINE 2: the report's unit, and the prototype's way of choosing a strip.** Read.
- The entry counts *scraps*; `stage.ts` reports `pocketFaces.size`, which is *faces* (533 faces in 457 scraps on the replay). `unowned` counts faces.
- The count across the wall line is in `GrowResult` only, not in `S6Report`. The entry rightly asks for it in the report.
- `stage.ts` adds 1e12 per link, so of two own-side strips the one with more *links* wins, not the longer boundary. On the 31 towns the
  choice is the same for every scrap (run). The entry is right; the prototype should not be copied here.
- **Replace** "The report counts the scraps given to strips" **with** "The report counts the scraps given to strips and their
  faces, and apart from them those given across the wall line".

**9. The mutants' record.** `mutants.txt` lists m29; `probes/mutants.py` ends at m28. The entry's LINE 2 mutant "the owner not set" is in
neither: it needs the stage arena, which is still to be built. **Add** m29 to the script, and to LINE 2 "(the last one at the stage arena, not yet tried)".

**10. LINE 4 (a): "ties by seed order" for a pair.** The prototype takes the lowest seed order of the remainder or leftover
district, then of its neighbour (read). **Replace** "ties by seed order" **with** "ties by the seed order of the remainder or
leftover district (the lower, where both are), then of the other".

**11. LINE 1 (b): "without it the old rule stands" fails for one unused hook.** `meets` keeps the `WALL_LINE` bit even for a kind that
`allows` lets across a wall, so a bare `grow` would now refuse that merge (read). No kind and no test uses it. **Add**:
"the new bit is read by LINE 2 only".

**12. LINE 3: one more test asserts the old seat.** Read: `integration.test.ts`:41 – 50 also holds every gate ward to its gate's
vertex ("it holds a side of an edge ending at the gate's vertex"). It is not among the four reds the README counts, so today's
seeds satisfy it; it would refuse a lawful ward up to 100 m off. **Add** it beside `walls.test.ts`'s case, restated the same way.

## The three questions

**1. Are the six gone?** Yes in the prototype; yes in the entry, with finding 1 as a new fault in the second.

| `review.md` | the prototype | the entry |
|---|---|---|
| 1, wards far from the gate | gone: replay, 186 wards, the farthest 97.4 m; m22 red | LINE 3 (a), "within 100 m" |
| 2, a strip across the wall | gone: 7 of 457, all without another strip or district; m18 red | the order (i) – (iii); but (i) is too narrow, finding 1 |
| 3, the stop counts scraps | gone: the hand case ends at 5; m17 red | LINE 1 (b), said outright |
| 4, M0-x-05 unnamed | no code | the session text, (ii): the files, the three reds and the lost rung |
| 5, the setback crossing without a ruling | the crossing is limited to scraps (read) | the session's rulings name C-0245 (3); LINE 2 restates `stage.test.ts`:147 |
| 6, the survivor unsaid | gone: the smaller goes in, a feature's district survives; m21 red, the pin unsorted | LINE 4 (a), said outright |

**2. Does the entry say what the prototype does?** Not yet: findings 1 – 3 give other districts, 7, 8, 10 and 11 are open cases
that change nothing on the 31 towns. These points agree, by reading both ways: the scrap's measure and its bound; the stop's count and its bound; the street step's
"every shared edge"; the hole check in both merges; the features exempt; the walk's start, its barriers and its end; the
reach; the free face; the limit, for which N_d × (1 − 1 ÷ 1.5) floors to N_d ÷ 3 for N_d 1 to 399 (run); the count step's three ranks, its direction and its end.
Who is a scrap is read again after every merge; judged once at the start, 0 towns differ (run). After a work cut the same steps
run; the entry implies it by naming the work-cut town among the restated tests.

**3. Do the pins pin what they say?** All but one: finding 4. Finding 5 is an order no pin holds. Every pin the entry calls tried is in the
test. Every mutant it names is in `mutants.txt` but "the owner not set" (finding 9). All 29 mutants were run again: all red, each
in the cases `mutants.txt` gives (m29 by hand, on both sites). **The numbers:** README, `ablation.txt`, `pockets.txt` and `leftovers.txt` bear
out those I checked, and the replay gives the same: 31 and 30 of 31, 135 of 186 at the gate, 13 over 50 m, one scrap standing
(180 m², which only `review.md` states). The growth-stage counts (36, 35, 34) and the S8 figures were compared with the README, not run.
