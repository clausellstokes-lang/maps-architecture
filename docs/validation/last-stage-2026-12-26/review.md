# Review of the draft order M0-c-04 S8

LINE 1 is now the order M0-c-03 S12; its review is `review-s12.md`. This one covers LINES 2 to 6 and the two changes of `trial/lanes-and-tails.patch`. Tried in `/home/user/maps-scratch/ref-wt`: 260b53dd with `fix-wt`'s changes and `rows-3-to-5.patch`.

**1. LINE 6: more tests go red than the one the line names.** The evidence says "span.test.ts is green but for the one case that pins the refused batch". Two other files count `tx` calls with the plan as the first. With the prototype, second-try.test.ts has 4 of 5 cases red ("expected 3 to be 4", "expected 2 to be 3", and the two that refuse the n-th batch), and later-course.test.ts has one: "the plain trace's second try is a batch of its own …" (`batches` 1 for 2; its comment says the gate plan's batch "comes first and is let through"). Both lie in the round's own folder.
*Text:* "The cases that count S5's batches with the plan as the first are restated, named: one of span.test.ts, four of second-try.test.ts, one of later-course.test.ts; each keeps what it says of the trace's batches, its count one lower."

**2. LINE 6: "byte for byte as today" fails at the work limit.** `dryRun` words it "the dry run exceeded its work limit", `tx` "the batch exceeded …" (kernel/src/tx/tx.ts). Today a plan made over the limit is also handed back, for `plan` is set before the limit is read; after the change it is refused. The limit is 10 000 000 (enceinte/trace.ts, `l1Spec`) and I know of no town that comes near it.
*Text, added:* "but at the work limit, where the text is the dry run's own and the plan is refused; today it is handed back."

**3. LINE 2: a fork can lose its road.** The line says no road is lost, because the plain way's last search takes every rim node. `forkedBy` has no such last search. Its ends are the dry nodes beside no road, and the bearing's node. Where the open steps reach none of these, `nearestReached` gives −1 and the fork is null; the base would have taken a node with water before it. `take` then calls a pick on a shut edge, or one outside with fork starts, `invalid`, and the road is not laid. Found by reading; the 77 towns lose none.
*Text:* "In `forkedBy` too: where the open steps reach none of those nodes, the ends are all rim nodes, as on the base." *Pin:* a fork whose reachable dry nodes all stand beside a road. *Mutant:* that fallback left out.

**4. LINE 2 moves towns that the session's bar forbids.** "A town that moves although no road of it comes within 60 m of the edge before its end is a failing line" is written for LINE 1. LINE 2 changes the node a road is led to, so the whole course may move. With LINE 1 gone to S12 the bar does not fit this round.
*Text:* "A town moves by LINE 2 only where, on the base, the rim node at a later road's bearing, or the node it was led to, had water before the edge; the builder lists them."

**5. The session text still speaks of LINE 1.** The loan from M0-c-03, the prototype for "LINES 1 and 2", the bar on roads beside the edge and the shift "by LINES 1 and 2" go. LINE 2's text stands on `frameEnds` alone, so it holds without the callback; in the prototype, `endsDry` must say "no place, or one place without water". As written, a rim node that stands exactly on the frame has no place and counts as wet.
*Text, LINE 2:* "(`frameEnds` read from the node itself gives no place, for it stands on the frame, or one place without water)".
Added, from S12's review: "`forkTo` keeps three nodes at the edge (`atEdge(…, 3)`), for below three it gives the road up." *Pin:* a fork that starts 62 m from the edge and would run along it: the road is laid.

**6. LINE 4: the cases to restate stand in two files.** Besides far-bank.test.ts (290 m with land, 310 m without) there are two cases of later-bank.test.ts: "a bridge of 310 m gives the far bank no land …; one of 290 m does" and "beyond a long bridge the far bank is land where another standing bridge of 300 m or less leads there" (its second bridge is 290 m).
*Text:* "The cases that say 290, 300 or 310 m in far-bank.test.ts and later-bank.test.ts are restated, named." And the evidence, "one part at 60 to 260 m", holds for one place of the river only: 260 m has a second part of 2.2 ha with the near bank at 273 m. *Text:* "250 m holds with the near bank at 260, 267, 273 and 281 m; 260 m does not at 273". Pin 250 m at 273 m as well.

**7. `onLane` (lanes-and-tails.patch) stops too early.** The loop goes on only while a side is `ACROSS`. The first place past the suburb's tip is as a rule refused for another reason ("at a suburb", "the lane barred"), and the loop breaks there. On six towns it broke so 8 times past the first step, and in 7 of them a place farther out on the same road stands: 1, 3, 5, 5, 28, 29 and 30 steps on (river 30 four times, flat 21, river 21 and flat 9 once each). Nine lanes did find a place farther out.
*Change:* once a lane was refused as `ACROSS`, go on to the road's end whatever the later refusals are, or name those that go on ("at a suburb", "the lane barred"). Bound the way out and say the bound: 30 steps are 600 m. The first turn of the loop also asks again what was just asked at `plan.atCm`; start one step on.

**8. The same change turns two cases of clusters.test.ts red.** "A side lane that leaves its road inside a suburb has its plots 60 m or more beyond that suburb's flank" and "a lane keeps 30 m from every lane given before it …": no cluster is laid in either. Both are green without the patch. They pin the behaviour the change takes away, so the line has to say so and restate them.
The two tests of "across" differ as well: the first takes the farthest point inside any suburb within 500 m, though the lane may run through open ground before it, and the second counts the metres inside.
*Text:* "A lane whose way to its plots lies inside suburbs for more than 20 m in all", read once, by the second.

**9. `outsideWall`'s tails: the top-up is a second site.** S5d's top-up solves the stage's edge again by `stageBoundary` over `b.source` (growth/capacity.ts, `const wider = …`) and never asks `tails`, so a wider edge may grow new ones. By reading, not met. capacity.ts is not in the round's owns.
*Text:* "S5d's top-up is not covered: reported", or the helper goes to boundary.ts and a loan is named for capacity.ts.

**10. The same change turns one case of shares.test.ts red, and has two loose ends.** "Shared evenly, with no reach, no row and no cluster, it is the plain ribbon to the last bit" compares `source.T`, which now holds the barred nodes at infinity; restate it, named. `edged` returns `of`, which nobody reads. The six turns are a limit without a word on what happens at it; two were enough on the six towns.
*Text:* "At most six turns; a tail left then stays and is told in the stage's record." *Pin:* every road with a weight keeps land (`landHa` over 0): relief-3000 6 has a road that keeps 3 cells.

## Tried and not refuted

- LINE 3: `roadFault` with the reading gives `self` at 20 cm and 26 cm, null at 30 cm, and `self` for a point 20 cm from a side. A first step of 10 cm, and one of 30 cm with a square turn, are lawful; a first step of 50 cm that turns back by 150 degrees is `self`, rightly, for the way comes within 25 cm of its vertex. backbone/graph.ts imports nothing of growth, so there is no cycle.
- LINE 4: 250 m gives one part with the near bank at 260, 267, 273 and 281 m, with 2.4 to 5.7 ha beyond; 270 m gives two.
- LINE 5: `field.T` is infinite at a node with a road's name exactly where the reach shut it. Every named node was settled at a finite cost, and a road of weight 0 names none. No other reader of the record was found in src.
- LINE 6: the contract of `dryRun` allows what `placeGateVertices` does: no ops, no expectations, no level digest read; it reads by `plat` and `resolve` and splits on the run's overlay. A refusal inside it comes back with its code and detail.
- Tails on six towns: no water node and no far bank was cut off, no tail was left, at most one barred node stood in a notch, and the asked land was reached. ribbon.test.ts is green.
- Not settled: far-bank-towns.test.ts has 4 of 6 cases red in my tree, which holds S17's prototype, the old LINE 1 and all patches at once. I did not ask which of them causes it. I ran no test outside packages/layout; that no other package has a test that watches the plan's batch rests on a search of the sources.

## What was taken over (child HV)

All ten, in the text and in trial/s8-prototype.patch (on 73647546 with S12's and S17's prototypes); the lines have new numbers: 2 is 1, 3 is 2, 4 is 3, 5 is 4, 6 is 5, the lanes are 6 and the tails 7. Of point 9 the top-up is told as not covered.
