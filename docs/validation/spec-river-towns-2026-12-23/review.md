# The refuter's review of the three drafted rounds (2026-12-23)

Tree 0164e91a. I read the drafts as they stood at 02:25Z; c01-s9 LINE 3, c04-s9 LINE 5 and README §6, §7 and §9 were filled in later and only read over once. "All switches" is the prototype with ROUND=15000, KEYED=2, BWIDE=1, BGAP=50, WSHARE=150, run in my own copy (`/home/user/maps-scratch/ref-wt`). Paths are under `plat/packages/layout/` unless they say otherwise. **RUN** marks what I ran or counted myself; **READ** is from reading. The town counts under RUN read the session's own finished runs (`maps-scratch/out/both.jsonl`, `final.jsonl`, `final2.jsonl`, `f3.jsonl`, `b1.jsonl`), with a later file replacing an earlier one for the same town.

## Changes asked, most serious first

### 1. c04-s9 LINE 3 (a): the wide start lays roads that cross their own stage's edge again and again
**RUN.** I counted how often each later road of the unwalled stage crosses that stage's outline.

| | roads | more than once, today | roads | more than once, new | most, new |
|---|---|---|---|---|---|
| flat (23) | 144 | 8 | 147 | 114 | 9 |
| river (23) | 171 | 9 | 147 | 99 | 7 |
| relief-60 (15) | 123 | 1 | 100 | 70 | 7 |
| relief-3000 (15) | 78 | 5 | 85 | 36 | 6 |

The wide start is the cause. In the single-switch river trials (`b1.jsonl`), BWIDE alone gives 24 of 33 roads crossing more than once and BGAP alone 1 of 25.
The reason: the inner search may now run outside the edge and come back in to the destination's inside node, and `roadFault` tests the outline only where one is handed to it, which an unwalled stage never does (`src/growth/mainRoads.ts`, `attempt`: `outline = !walled ? null : …`).
§4.4 S5b has each spawned primary cross the boundary at the destination it was picked for. The drafted pins and `test/growth/s5ab/checks.ts` see none of this: CITY flat 1, 2, 3 and 8 give 0 violations with all switches. README §8 lists "a later road runs along the outside of the wall" as an old fault; this rule feeds it.
**Change:** say what a road that starts outside the edge does. Either it does not enter the town at all (junction, then frame; then its "destination" needs a new meaning), or its inner course may not cross the edge except at the destination. Add a check of the number of crossings to checks.ts and a pin that is red on the prototype. Measure README §3 again after that, because its road figures stand on these courses.

### 2. c04-s9 LINE 3: two walled towns lose a gate, and the draft does not say so
**RUN.** River 16 and relief-3000 1, wall 2: `N_k` = 8 and 8 gates today; new, 7 gates, with one pick `unserved` (`outer` and `invalid`). No walled stage of the 76 towns has an unserved pick today. `evidence/shape.txt` carries it (edge, wall 2: river gates 184 → 183, relief-3000 120 → 119), but README §3 gives `unserved` only as a sum over all stages, and §7 says "gates dropped none", which is S3's count alone.
In river 16 the pick moved from bearing 215 to 317 and none of its re-draws reached the frame. River 16 also loses the gate with the draw by node (`full.jsonl`). Relief-3000 1 keeps 8 with the rounding alone (`h1.jsonl`). I did not find which rule is to blame in each.
§4.4 S5b makes the crossings the stage's `N_k` gates, and §5.2 F-WALL names "fewer arterial crossings than N" as a failure. checks.ts goes red on such a stage ("primaries added for N_k …"), and the draft re-states only the `short` line.
The floor adds a second way to lose a gate: (b) as written applies to walled stages, whose mask stays the ring's islands, so a walled stage may lawfully end `short`. That happened on none of the 76 towns (both `short` are unwalled: river 2 and 7, stage 3).
**Change:** on a walled stage the floor is a preference and never a reason to lay fewer gates: when no candidate outside it is left, or its re-draws are used up, the best candidate inside it is taken. Pin river 16. Correct README §3 and §7.

### 3. c04-s9 and c01-s9: a town that stands today is refused, and an existing test shows it
**RUN.** `test/growth/s5ab/growth.test.ts`, "a capped stage that still adds land …" (240 ha frame, flat seed 1), passes today. With all switches it is refused: `E_SELF_INTERSECT F-WALL: the trace crosses the core …`. The fold test on the same frame fails for the same town at stage 2's trace.
Switch by switch on that frame (flat, 240 ha):

| seed | today | rounding alone | draw by bearing alone | all switches |
|---|---|---|---|---|
| 1 | stands | stands | stands | **refused** (so is rounding + bearing; rounding + floor stands) |
| 2 | refused | refused | stands | stands |
| 3 | stands | stands | stands, one gate short | stands |
| 4 | stands | stands | **refused** | **refused** |

So one of four is refused today and two of four with all switches; 300 and 400 ha, seeds 1 and 2, stand both ways. Four towns are no proof that refusals rise. The draw by bearing deals the gates anew, and on so tight a frame some deals cannot be walled. It does show that README's "no town is refused that is not refused today" holds for the 76 CITY towns and not for the frames the tests use. c01-s9 has a refusal census; **c04-s9 has none**, though the refusal is at its stage.
**Change:** a before-and-after refusal census in c04-s9 too, over small and tight frames (240, 300 and 400 ha) as well as CITY. Name this test, and say what the builder does when it is refused (J264). Limit README's sentence to what was run.

### 4. c01-s8 LINE 1: the land cannot be held as the line says, and two pins contradict the measured function
**RUN**, on made flat lattices, reach 150 m. For the neck I tried every level there is, not the prototype's search alone.
- **The neck pin asks for something no level gives.** Seed disc of radius 250 m, second disc at the end of a neck 60 m wide, land in cells:

| neck | second disc | second disc kept | land less asked | nearest any level gives, below / above |
|---|---|---|---|---|
| 150 m | 100 to 250 m | yes, all four sizes | 0 to +2 | – |
| 300 m | 80 m | no | 0 of 438 | 0 |
| 300 m | 150 m | no | −85 of 528 | −85 / +85 |
| 300 m | 250 m | yes | +120 of 765 | −322 / +120 |
| 500 m | 80 m | no | −18 of 461 | −18 / +46 |
| 500 m | 150 m | yes | +71 of 552 | −109 / +71 |
| 500 m | 250 m | yes | +108 of 791 | −348 / +108 |

  When the level falls far enough for the seed's part to hold all the land, the other part joins again and the land jumps. So "become the one that holds the seeds, its land what was asked" is false in six of these seven rows as a rule, and "to one cell or to the tie" leaves out the jump, which is not a tie.
- **The text and the prototype differ at the jump.** The line says "the level goes down until the connected part holds the land" (+85 in row 3). The prototype takes the nearer side (−85). It also never tries the last rank when the land cannot be reached (`hi = order.length` is not evaluated), so "all of it is taken" can come out short (READ).
- **"`keep` nodes far outside stay chosen" is red on the prototype.** All 16 held nodes of a separate patch were lost: held nodes pass the level, but the part must still be connected to `seeds`. The sentence says both "connected to `seeds`" and "held whatever their share". If separate held nodes were kept, the contour would have two rings and `levelSet` would outline the larger one only.
- **"Equal to one cell on 200 drawn fields" depends on how the fields are drawn.** Red on 7 of 200 unions of discs (worst −31 cells) where parts may stand apart; green on 200 of 200 where the choice is connected.

**Change:** state the land rule as: the nearest land any level gives; say which side wins an equal miss; name the jump as the third case beside the tie and the shortage. Require the drawn fields to be connected. Say that held nodes not joined to the seeds are dropped, or that they count as seeds, and pin the one chosen. Give the neck pin its sizes (neck 300 m, second disc 80 m works). README §2's "the part with the plaza keeps the land" needs the same limit.

### 5. c01-s8 LINE 1: five of the nine named mutants die under no named pin
**RUN.** I wrote the named pins as a script (all but the one on node order) and applied each mutant to the prototype's `rounded.ts`. Three pins were already red without a mutant (change 4). These five changed no pin's colour:
- **the plain count** (weight constant);
- **the rim counted**: every pin stands far from the frame, and "all land" comes back whole either way;
- **the level one rank off**: the search looks for the rank by its land, so an offset corrects itself; I take this one to be equivalent;
- **the second water value left out**, read as `spannedWater` alone: the line's own reason, corners along a bank, has no pin in this round;
- **`crossingAt` always 0.5**: no pin of the line reads `crossingAt`.

Killed: water counted, one bank enough, the share alone over open water, `keep` dropped. The seeds mutant lives on my first neck (two equal discs, 200 m apart, which no reach cuts) and dies on one that really is cut (300 m, second disc 80 m).
**Change:** add pins that read numbers: `landShare` at three nodes against sums worked out by hand (one near the rim, one near water); `crossingAt` against a hand value, at both ends of [0.1, 0.9], and at a held node; the outward corners along a bank. Drop "one rank off" or define it as the chosen level itself being off.

### 6. c04-s9 LINE 1: the pins it leans on never look at the rounded edge
**READ, and confirmed by RUN.** `test/growth/s5ab/checks.ts` recounts the land from `T[i] <= b.threshold.t || prevSel[i] === 1`, never from `b.set.selected`, and compares it with `b.landCm2`, which `stageBoundary` copies from the threshold. `recountC` rebuilds the outline with `levelSet(b.field, b.threshold.t)`, without the rounding. So "the nesting, the land and the gates checks hold" would hold for a rounded set of any size: those checks were green on flat CITY 1, 2, 3 and 8 with all switches. Only the nesting check reads the new set.
`StageBoundary.landCm2` is then no longer the land inside the edge. Relief-60 15, wall 2: the record says 220.02 ha and the set holds 224.68 (+2.13 %); relief-60 1: +1.19 %. Today has gaps of the same kind (up to 3.01 %, `evidence/land.txt`): S3's selection fills pockets of land the threshold did not count. c01-s8 aims at the land of `chosen`, pockets included; c01-s9 LINE 1 pins "the threshold's". The two disagree wherever a pocket exists, and "the land as asked" in c01-s8's evidence is not true of these two towns.
**Change:** one target in both rounds; I ask for the threshold's land, which would cure the +2 %. Add to the pins: the land counted from `set.selected`, and `recountC` over the rounded outline. Say what `landCm2` means, and that `mainRoadCount` reads it.

### 7. c04-s9 LINE 3 (b): "the same floor holds for its re-draws" is not what was measured
**RUN.** With all rules on, 20 roads (10 pairs) still stand nearer to a neighbour than the floor, all in stage 3: flat 8 (6 degrees where 12.9 is the floor), river 8 (1 of 12.0) and 12 (2 of 12.0), relief-60 2, 9, 11, 12, relief-3000 2 and 3 among them. The drafted pin "no two later roads of a stage nearer than the floor" would be red on the prototype.
The cause: a pick's `alternatives` are filtered against the picks before it only. A re-draw is taken later, when later picks also stand. The filter also shortens the lists: relief-60 1 has lists of 16, 16, 13, 8 and 1, and its one failed pick there is `unserved`.
**Change:** the floor for a re-draw is read when it is taken, against every crossing, every road already laid in the stage and every pick still to be laid. Say that a pick whose re-draws all fall inside the floor is `short` or `unserved`, whichever is meant.

### 8. c04-s9 LINE 2: the water rule can cut a town in two; it leaves holes; and nobody hands it its reach
**RUN**, on a made lattice, T the distance from the nucleus, the prototype's rule at 150 m:

| water | rings, today / new | land inside the outline, today → new |
|---|---|---|
| river 100 m | 1 / 1 | 112.7 → 112.5 ha |
| river 140 m | 1 / 20 | 112.6 → 111.4 |
| river 200 m | 1 / 3 | 112.6 → **68.2** (the far bank is gone) |
| lake 200 m inside the town | 1 / 3 | 112.8 → 112.8 |

- Near one bank the other bank is farther than the reach, so `spannedWater` fails there although the river is only 200 m wide. The far bank is still in `selected` and `landCm2` but outside the outline. The table's widest river is 60 m (`tables/data/terrain.json`, `widthBandM.river`), and all 76 towns have one ring, so M0's rivers do not show it. A lake, a confluence or a broad mouth would.
- The prototype drops water **after** `selectNodes` has filled the pockets and does not fill them again. The line does not say which comes first. If they are filled again, the pin "no node of the water farther than the reach from chosen land" is false for a lake inside the town.
- `spannedWater` "within the reach" needs a reach, but LINE 1 hands the reach over only when the stage is **walled**. The top-up (`src/growth/capacity.ts:354`) calls `stageBoundary` with no reach and is outside the owns. "`stageBoundary` sets it" and "capacity.ts calls it as before" together give the top-up the rule without a number, or not at all.
- The rounded edge has the wide-water fault in part: river 200 m, land 96.9 ha where 90.2 was asked; river 340 m, the far bank dropped.

**Change:** give the rule its reach by name in the options, for both regimes. Measure the span from bank to bank, not from the node. Fill pockets after it. Pin one ring on a 200 m river with land on both banks. Say in one sentence what the top-up does.

### 9. c04-s9 LINE 2 with c01-s8 and c01-s9: a needed change is in no round of its owner
**READ.** The change is in `src/siting/levelset.ts`, leg 1's file. c04-s9 says it is "laid in leg 1 … or reported to the session as the seam", which can be read two ways, and c01-s9 does not mention it. c01-s8 says `rounded.ts` "holds three functions"; LINE 2 needs a fourth, `spannedWater`, exported from that file.
**Change:** put the option in c01-s9 as its own line with its own pin (unset: byte-identical), and list `spannedWater` among c01-s8's functions.

### 10. c01-s9 LINE 1: "goldens and digests re-recorded" is not what goes red
**RUN.** `test/siting` with all switches: 34 of 134 tests fail in 7 of 11 files. (`stageOneSet` hands the reach over without asking the regime in the prototype, so tests on unwalled sites, if any are among them, count too.) Most are written promises, not digests:
- `clear.test.ts`, 14: "T's selection plus exactly one node", and nodes of T's selection that are no longer chosen. The line says "C-0496's cell test unchanged".
- `levelset.test.ts`, 9: the selection is {T ≤ t}, the crossings are midpoints, `smoothPasses` is 2. With the rounding fewer than two passes are kept on 20 of 23 flat first walls (`evidence/land.txt`); README does not say so.
- `gates.test.ts`, 3: `T[v] > t` on the gate's edge, the midpoint.
- `fwall.test.ts`, 3, and `decks.test.ts`, 1: the made town no longer re-enters its stage, or no longer puts a gate on the deck. Re-recording these would leave the reroute rung and the deck rule untested.
- `one-selection.test.ts`: it reads the source of `stageOneSet` and allows exactly `pins` and `keepClear` and **no branch**. "Passes the reach when walled and nothing when it is not" is a branch.
- `picks.test.ts`, 2: the count of draws (named in the draft) and the dry deck gate (not named).

**Change:** name these files with what each promise becomes. Ask for new made towns for the reroute and the deck rule. Decide where the regime is asked, so that `one-selection` keeps its force.

### 11. c04-s9: tests of its own folder that go red and are not named
**RUN**, `test/growth/s5ab` with all switches: `boundary.test.ts` "stage 1 is S3's contour" (`stageBoundary(field, 1, land)` is a second derivation of stage 1's edge and does not know the reach); `growth.test.ts` "pins the junction each S5b road leaves on seed 2", the two capped-frame tests of change 3, and "a destination whose every course meets a standing way is unserved" (400 ha, seed 3: the wide start now serves it, so the made case is lost). `spawn.test.ts`'s count of draws is named. I stopped before the 100-seed bars.
**Change:** name them. Say whether `stageBoundary` at k = 1 must still equal S3's set.

### 12. c01-s9: LINE 1 and LINE 2 contradict each other for an unwalled stage 1
**READ.** LINE 1 pins "an unwalled stage 1 is byte-identical". LINE 2 changes the draw of every pick, so an unwalled town's gates, routes and field move as well.
**Change:** pin that `levelSet` without `round` is byte-identical on the same field, and declare the shift for unwalled towns.

### 13. c04-s9 LINE 4: 360 numbers a pick does not part stage 3 from stage 2
**READ.** The line names the fault, "the stream runs on from stage to stage", and cures half of it. Stage 2 now draws 360 numbers for each of its `N_2 − c` picks, and 360 more when it stops early for want of a candidate, so stage 3 is dealt anew whenever stage 2's crossings, `N_2` or `short` change. The pipeline hands both stages the same stream object (`kernel/src/rng/rng.ts`: `stream` returns the one it already made).
**Change:** give each stage a fixed block, or a stream of its own, and pin that one more crossing in stage 2 leaves stage 3's numbers alone. If the rest is accepted, say so.
Also for both lines on the draw: "a candidate added on the far side changes no other pick" holds only if the added candidate can never win and is never re-drawn. Say how the pin makes sure of that.

### 14. c04-s9 LINE 2 evidence: a number the evidence contradicts
**RUN.** "Houses follow it 1 to 1.5 km out on both banks (river CITY seed 303; relief-60 seed 1)". `evidence/last-edge.txt` has river 303 at 305 m and relief-60 1 at 572 m beyond the last wall, the most anywhere being 599 m (river 9). README §3 has 599. The 1 to 1.5 km is the brief's.
**Change:** use the measured figures, and river 9 or 11 as the seed.

### 15. All three: the design text is not carried
**READ.** The brief asks for the changed sentences of §4.2 S3 (6), (7) and §4.4 S5a, drafted. Neither README nor the rounds have them. Today's text contradicts the change: S3 (6) "the stage-1 boundary is that contour", S3 (7) "first reaches `T = t_1`", S5a "that region's outer contour", S5b's start "from the nearest junction" and its Test (≥ 1 primary). A seat that reads the design first will find the line against it.
**Change:** draft the sentences and name them in `this`.

### 16. c01-s9 LINE 3 and c04-s9 LINE 5, as filled in while I was working: the slid gate leaves the edge the other lines pin it to
**READ only; these lines came in at the end and were not tried.**
- c01-s9 LINE 3 says the outline does not change and the gate's `at` does. LINE 1 of the same round pins "each gate is a vertex of the contour and of the outline". Both cannot hold of the slice S4 reads.
- `test/growth/s5ab/checks.ts` says a gate more than 53 cm off the boundary it was picked on is a violation. A gate that slides along its road goes red there. c04-s9 LINE 5 does not name it, and LINE 1 of the same round pins that the gates-on-their-boundary checks hold.
- c04-s9 LINE 5 takes the crossings again on the laid line. Nothing says what happens when that line crosses a road twice or not at all, though `N_k` and the gate count hang on it.
- §4.2 S3 (7) puts the gate "on the boundary by construction"; that sentence changes too (change 15).

**Change:** say which slice each pin speaks of, before the slide or after it. Re-state the 53 cm check against the laid line. Pin that the number of gates is the same before and after the slide.

## Tried and not refuted
- The cites I followed are there and say what the drafts say: `gatePicks`, `spawnPrimaries`, `stageOneSet`, `ringMask`, `innerReach`, `heldBoundary`, `withPins`, `spreadOverWater`, the quoted sentences of §4.4.
- `spannedWater` and the second water value match `rounded.ts` in the prototype, but for the names `radiusCm` / `reachCm`.
- README §1, §3, §4 and §5 against `evidence/`: the sums I took (835 corners; 34 of 46 and 7 of 46 crossings; 31, 32 and 7; the draws; the roads table; 112 of about 570 candidates, least 52) agree.
- The level search ended on the nearest land on every made case where I tried all levels. On connected choices the land was right to a cell, 200 of 200.
- Held nodes joined to the seeds stay, with the land exact, so the stages nest.
- The draw by bearing keeps the smaller count a prefix of the larger: the draws a pick are fixed. Candidates in one degree share a number and are parted by gap, slope, then node. A candidate exactly at the nucleus reads bearing 0. `floor(bearing · 0.01)` is the right degree for all 36 000 centidegrees.
- The floor alone cannot use up a full ring of candidates: fewer than `N_k` points block less than 360 degrees. Only a broken ring can end `short`.
- Roads through the last wall: `checks.ts`'s tests of the previous wall held on every town I ran.
- The refusals over the 76 towns are none, before and after.

## Not checked
- The 100-seed bars of `s5ab`, and the other folders under the prototype (`enceinte`, `backbone`, `districts`, `growth/s5cd`, `pipeline`, `testkit`). They read S3's outline and the roads, and some may go red; c01-s9 speaks of "this folder's tests" only. Somebody should run them before the rounds are bound.
- The gate slide by running it (change 16 is from reading).
- README §6 and the times: they were placeholders until the end; S6 and S8 on the new edge; the drawings; castles, cliffs and a second nucleus.
- Which rule costs river 16 and relief-3000 1 their gate.
- Whether refusals on tight frames rise or are only dealt anew: too few towns.

---

# What became of each change (child FR)

Every change stood. All are folded into the rounds; the lists were run again on the corrected prototype (`probe/prototype.diff`), and README's figures are the new ones.

1. **Folded, and the form changed.** A road starts in the ring as today, or outside and never enters the town; no course may cross the edge twice. New: 0 of 483 last-stage roads cross it more than once (213 of 294 on flat and river towns before). c04-s9 LINE 3 (a).
2. **Folded.** On a walled stage the floor is a preference and never costs a gate; every walled stage of the 76 towns has its `N_k`. River 16's lost gate had a cause of its own: a pick was offered where only a bridge leads to the frame, and these roads take none. LINE 3 (b), (c).
3. **Folded, and repaired.** The refusals on the 240 ha frame had risen: 8 of 52 today, 19 of 46 with the first form. The first edge now stops earlier at the frame's rim: 0 of 60 runs. The census is in c04-s9 as well.
4. **Folded.** The land rule names the nearest level, the side taken and the jump; held nodes not joined to the seeds are dropped; the pins have sizes. The prototype tries the last rank.
5. **Folded.** Pins that read numbers; "one rank off" is gone.
6. **Folded.** One target, the threshold's land; the +2 % is gone (at most 0.01 %). checks.ts gains the set's own land, `recountC` over the rounded outline and the last wall inside the edge.
7. **Folded.** A re-draw is measured when it is taken; no road of an unwalled stage now stands nearer than the floor.
8. **Folded.** The span is measured bank to bank (twice the reach), pockets are filled after it, the reach has a name of its own; the top-up is a seam for the session.
9. **Folded**: c01-s9 LINE 4.
10. **Folded**: c01-s9 LINE 1 names the files and what each promise becomes; the regime is asked outside `stageOneSet`.
11. **Folded**: c04-s9 LINE 1 and LINE 3.
12. **Folded**: byte-identity is pinned on `levelSet` without `round`; the shift is declared for unwalled towns too.
13. **Folded**: a block of 32 rows a stage; the pin on a far candidate says why it cannot win.
14. **Folded**: the measured figures.
15. **Folded**: README section 10.
16. **Folded**: LINE 1 speaks of the slice before the slide; the 53 cm is measured to the laid line; as many gates after as before; the line is taken only when every street crosses it once.

Found while folding, beyond the review: the next stage's edge must hold the WATER inside the last wall (relief-60 `coarse` 242), and the hill towns bunch their gates because the slope term outweighs the gap.
The other test folders were then run on the prototype: README section 7.
