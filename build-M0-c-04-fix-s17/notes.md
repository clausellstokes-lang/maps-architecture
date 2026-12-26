
## Hardening round S17 (lane `build/M0-c-04-fix-s17`, 2026-12-26) — the builder's row-by-row outcome

The session's hardening round S17 of the item (queue rows Q369, Q361, Q300, Q330, part of J848's one change; J897, J903, J907; J237 (2), J238, J264 / N-58, J290, J263 Q1): the later main roads in the land outside
the walls, on the integration tree 260b53dd. Choices row C-0960, CLEAN-ROOM row L-1600. Read beyond the design, all named by the round's entry: `docs/validation/ribbon-switch-2026-12-25/{round-c04-s17.json,side-by-side.md}`
and its folder `s17-trial/`. Scratch: `/home/user/maps-scratch/waves/build-M0-c-04-fix-s17/` (the count stores `b1` base, `c1` and `c2` round, `l3` without LINE 4; `mut/`; `near5/`, `near/`). All of it is in
growth/mainRoads.ts; no other source is touched, no index or barrel moves. The prototype was taken over in its form and altered in the places N-225 lists.

220. **N-220 LINE 1 — other ground: FIXED (DECLARED SHIFT), PINNED.** `offRoads` in `courses`, `openOn` (the dear ground), `sideRunOf` (the measure, file-level). River CITY 9, 16 and 36 take other ground, no road there ends on another, every gate stands;
    river 1 and 2, flat 1, relief-60 2 are the base's byte for byte.
    * **One pin of the line cannot be built as it is worded.** 'One standing road due east on open ground and a gate 200 m beside it whose bearing is east too: the later road leaves the 130 m within 400 m': on open ground the rule frees no road from a straight one. The dear ground ends three
      steps from the road (some 75 m), the run is read within 130 m, and the node of the frame it goes to is the nearest that stands beside no road, some 80 m from that road's end. Such a road runs on at 80 m and ends on the standing one (LINE 2). Both are pinned: open ground (it ends on the road), and land that is open along a
      valley and along other ground 300 m to the north (it is clear within 345 m, at 1.38 times the cost). So only land that parts the ways by itself lets the rule act: nine roads of the count (river 9 16 36; relief-60 15 16 25, `coarse` 9 15 16).
    * 390 and 410 m are pinned twice, on the measure alone and on a made town (within 10 m, for a road laid on a lattice has no length to order).
    **PINS** `off-roads.test.ts` (12), `beside-towns-1.test.ts` (7).
221. **N-221 LINE 2 — a road that ends on a standing main road: FIXED (DECLARED SHIFT), PINNED.** `joined`, `mayStop`, `courseTree`; `MainRoad.to`; the far junction a `T`, `Way.to` that junction; `roadFault` and `smoothestLawful` take the end. All a pick's places are tried for a way of its own first, then all once more.
    * **113 roads end so in 42 towns** (21 of them relief-3000), 53 on the way they left inside the wall: 104 to 7 670 m from their gate, 643 m in the middle (26 under 250 m, 11 over 2 km), at 30 to 90 degrees, 55 in the middle. 112 are of a second wall, one of a last stage (river 43: a fork found no way, its own place's did run beside).
    * **Metres of later roads of walled stages in the foot of their wall**, farther than 80 m from its gates: 3 198 → 1 514. What is left lies in relief-60 `coarse` 15 (424 m), relief-60 15 (349), 16 (100) and `coarse` 16 (96): a strip between wall and river. relief-3000 25: 522 → 0; relief-60 16: 360 → 100.
    * **'A gate shut in from frame to frame' is said to the router, not drawn:** a place no way leads on from when the stage begins is offered to no pick (`outerReach`), so a made standing road can shut in no gate; only the roads of the same stage do, and the named steep towns have that. The hand towns switch the way out off.
    * **A bridge:** its two ends are junctions and a vertex in mid-stream has no lawful line; the next vertex on the bank is taken. No line of code was needed.
    * **By eye** (pictures of both trees): relief-3000 1, four of the second wall's gates open on one road that runs half round the wall at 200 to 300 m and ends on the old road in the east; on the base two roads ran round the whole hill side by side. relief-3000 9, three short links; the two roads that ran out west beside each other are gone. relief-3000 16, a ring
      about the wall made of five gates' roads, and one gate's road 5.2 km round the hill before it ends: accepted by the line, and still odd to look at. relief-3000 24, three roads end within 200 to 600 m, the one that ran beside the old road for 2.5 km in the north ends where it came to it; good.
    **PINS** `on-road.test.ts` (17), `beside-towns-2` and `-3.test.ts`.
222. **N-222 LINE 3 — one vertex, one road; another start for a fork: FIXED (DECLARED SHIFT), PINNED.** (a) `attemptBy`, (b) `forkTo`. Over the count no two later roads of a stage share a vertex, starts and ends together (1 → 0); it acts in river 19 and relief-3000 8, both with eight gates of eight. `later-towns.test.ts`, 'relief-3000 CITY 6 to 10', is green and
    unchanged. A fork from another start is laid in relief-3000 11 of the count, and in seed 6 at the growth of 1.6 that test takes. `checks.ts` asks its promise of every stage.
    * **A hand town cannot offer nine starts:** they stand 60 m or more beyond the edge and 500 m or more from the frame, eight nodes of a row. 'Left out with none lawful' is pinned with all of them; the number eight itself has no pin.
    **PINS** `own-vertex.test.ts` (6), `beside-towns-2`, `-3`, `-4.test.ts`.
223. **N-223 LINE 4 — a fork goes to another place at the map's edge: FIXED (DECLARED SHIFT), PINNED.** `forkedBy`. 48 towns have a fork that would run beside a road; with the line off (`l3`) and on: 24 → 13 towns and 29.9 → 16.3 km within 130 m, the same number of last roads in every one. relief-3000 5 and 22 and relief-60 `coarse` 18 find no
    better place and are as without it. **River 21's fork, 1.0 → 2.1 km, is this line's own, not an earlier road's** (it is 1.0 km without the line on the round's tree): the bound is read on the lattice's cost, and the longer way lies on ground that costs less a metre. relief-3000 21's, 1.4 → 3.3 km, is not: its second wall's roads moved.
    * 'Two nodes as near: the lower' is `nearestReached`'s own rule, pinned in `wall-foot.test.ts` since S20.
    **PINS** `fork-ends.test.ts` (5), `beside-towns-2`, `-3`, `-4.test.ts`.
224. **N-224 THE COUNT, 168 towns, S1 to S5, base and round run anew** (the base is the trial's to the byte).

    | | base | round | bar |
    |---|---|---|---|
    | towns refused | 0 | 0 | 0 |
    | second walls' gates, of 897 counted | 863 | 887 | the ten share the older wall's |
    | roads left out: walled stage / last stage | 24 / 3 | 0 / 1 | 0 / 1 |
    | pairs within 45 m for over 150 m: towns, km | 42, 70.4 | 7, 5.6 | 8, 6 |
    | the same without relief-3000: towns | 18 | 1 | 1 |
    | within 130 m for over 400 m: towns, km | 59, 201.8 | 13, 16.3 | 15, 17 |
    | in the foot of the own wall, km | 3.2 | 1.5 | 1.6 |
    | streets through a wall off a gate | 5 | 5 | 5 |
    | S5, ms, the middle (one chain, one after the other) | 10 159 | 9 093 | base + 10 % |

    **Refusal census (J264):** 0 → 0; destinations unserved 27 → 1, relief-60 `coarse` 1's last stage, `invalid`, there on the base too (LAWFUL; MAKE-IT-SUCCEED; the shut start, eight more tried).
    **75 towns move, each for a reason of a line; 93 are the same, three of them though asked** (relief-3000 5 and 22, relief-60 `coarse` 18).
    * *a road of a walled stage beside another* (LINE 1, then 2), 25: river 8 9 25 36 48; flat 8; relief-60 25 27 29, `coarse` 25 27 29; relief-3000 3 6 7 9 12 13 15 20 21 23 27 28 30.
    * *that, and a fork beside a road* (LINE 4), 16: river 16 20 21 43 84; flat 3; relief-60 1 15 16, `coarse` 9 15 16 20; relief-3000 17 24 25.
    * *a fork beside a road alone*, 26: river 3 5 24 28 30 31 32 35 38 47 49; flat 9 13; relief-60 3 5 9 11 12 20 30, `coarse` 3 5 11 13 30; relief-3000 79.
    * *a pick with no way of its own* (LINE 2 (i), 3 (b)) beside these: relief-60 `coarse` 1; relief-3000 1 8 11 16 19 29. *A taken vertex* (LINE 3 (a)): river 19, relief-3000 8.
    The prototype moved 74; the one more (relief-60 `coarse` 9, 430 m beside a road), and 26 towns that come out otherwise than there, are N-225's.
    **Six towns have fewer last roads than the base, none for want of a way:** relief-3000 8 (4 → 1), 13 (5 → 4), 16 (4 → 3) and 29 (6 → 4), where the second wall has one to six gates more, so that the last stage owes less; relief-3000 19 (4 → 3) and relief-60 `coarse` 20 (6 → 4), where it is `short`: a road that ends on another shuts a pocket
    off from the frame, and no place in a pocket is offered. In the trial it was the first five. Over all towns the last stages are short of 17 places, 40 on the base.
225. **N-225 WHAT DIFFERS FROM THE PROTOTYPE, and why.** (a) *The run is measured in metres, not in steps:* the trial counted 5 m for every step of a side, and a smoothed line's sides of 5 to 12 m made that some 4 % short: 410 m passed for 390. So relief-60 `coarse` 20's other ground, 414 m beside a road, is no longer free, and
    its road ends on another. (b) *The 60 m about a shared point are left out at the start of every road*, not only of one that starts outside. (c) *The way to an end is laid again where it doubles back with the gate's inside node before it*, as the way out always was. (d) *Ties in case (i) go by the distance from the node reached.* (e) The end of a road of the
    same stage at the frame is a junction too. (f) A forked road's pick is no gate. (g) What a pick's searches came to is told once in the report, though it is asked twice.
226. **N-226 two tests of the folder besides.** `later-roads.test.ts` loads (its mocks' state is hoisted) and is green; its case of the three re-draws is restated (seven places, then the same seven in the same order), one is new (with the ways in open the second time the road ends on a standing one), and 'a re-draw is measured …' makes its first
    place fail at both askings. `growth.test.ts` and `checks.ts` read a road's far end as the frame or a T on a main road that stood before it. `hand-town.ts` has `gateTown`: places at given spots, the land open along given strips; a hand town with two walls, whose road is in T from inside the first.
227. **N-227 the mutants: 43, all red**, each on the pins of its line in the lane's mirror (`--bail=1`, one worker), the source restored from the tree and compared (`mut/`). Four lived at first and have a named town's digest now (the foot not dear; another start at the first asking; a node beside a road; the order by cost), three a sharper made town (the gate's own ground,
    the angle, the vertex an earlier road ended in). 'A forked road let end so' has no line of code to break: `stop` comes from `joined`, asked by `attemptBy` alone; `checks.ts` and the named towns hold it.

    | line | the faults |
    |---|---|
    | LINE 1 (11) | every road of the stage laid off the roads; the bound left out; read with the factor; the gate's own ground dear; the frame's node beside a road; the stage's own roads not standing; the run read inside the edge; all the ground first; the foot not dear in the second search; the 60 m counted; the ground beside a road not dear |
    | LINE 2 (16) | case (i) at each place at once; the 60 m, the gates' distance, the junctions' and the angle, each left out; the stage's own roads no places; the kind `end`; `Way.to` a bearing; the vertex free for a later road; an earlier segment let meet the end; a last-stage road left out; no place tried; the dearest place first; what was asked twice told twice; the second asking in another order; the last side within the way's reach |
    | LINE 3 (7) | the vertex free again; the 40 m of every road; left out; the pick given up at once; one start alone; the vertex not dropped; the starts at the first asking |
    | LINE 4 (9) | the bound left out (a made town and relief-60 20); the 60 m; the 250 m; a node beside a road; the road it leaves not standing; the pick left out where none serves; the order by cost; the first node alone |
228. **N-228 the gates and the tests that move:** see the end of this section's work; the runs are under way (`chain/`).
229. **N-229 for the session.** (1) *A pocket has no place:* where a joined road shuts a piece of land off from the frame, the next stage offers no destination there (`outerReach`), though a road from it could now end on a standing one, and a fork does not even pass its place. relief-60 `coarse` 20 and relief-3000 19 are short of two each for it. Offering
    them would move every town with such a pocket: not this round's. (2) §4.4 S5b's sentence on the junction stands in no file yet; it is the managing seat's. (3) LINE 1's 75 m and 130 m do not fit each other on open ground (N-220): with the dear ground as wide as the run's 130 m a road could be free there too; a choice of numbers, not of this round.
