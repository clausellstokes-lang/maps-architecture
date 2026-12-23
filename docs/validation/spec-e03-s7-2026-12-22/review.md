# Review of the draft M0-e-03 S7 (the refuter, 2026-12-23)

Run on a worktree of 3d9361aa with probes/prototype.diff.txt applied (`ref-wt`; its water sources were compared equal to `fix-wt` before I added env knobs for mutants). Probes: /home/user/maps-scratch/ref (named in brackets). "Base" is the same tree with all switches off. The '@@' slots were ignored.

## Changes asked, by severity

**1. LINE 4: a mended tributary can cost the town its standing river ring and its ESTUARY, and the tributary is lost all the same.** The weld can leave a fold that runs back along the shore. Every end of it is on the shore and `clearRing` exempts the one-ring, so `proveRings` passes it. The kernel then refuses the batch, and `runS1` runs the whole water again `slowOnly`, which takes the kernel's ring for the river and never splits an estuary.
Evidence [est.mts, c70.mts]: a straight river 20 m wide, `mouth: 'estuary'`, and a tributary of half-width 214 cm running 40 cm beside its shore. The welded ring holds (3339,1533) (4734,1505) (4641,1507), a 93 cm fold on the shore.

| | tributary | `retried` | `fallbacks` |
|---|---|---|---|
| base | dropped `refused` | false | tributary only; river and estuary stand |
| prototype | dropped `refused` | **true** | **"estuary not split: slow only"**, river "slow only" |

Without the estuary the river moves by up to 20 cm for the same reason. In random tributaries laid 20 to 80 cm beside a shore this was 1 of 25 mended (seed 31); 0 in 61 others (seeds 77, 9). With the retry planted (a kernel refusal of the first water batch) another case, 33 cm beside the shore, was also refused at commit. The T2 census has none, so the draft's "every run stays ok" is true and does not see it.
Change: after the weld, a vertex off the arena's edge whose two edges fold back within NEEDLE_COS goes, welded or not (in `cleanRing` a `fixed` vertex never does), or the mend is refused. Tried as an env switch: this town then has river, estuary and tributary, `retried` false; seed 31 has 18 of 18 good; three new seeds 44 of 44; the T2 family still mends. Add this course as a pin (tributary stands, estuary stands, `retried` false; mutant: the fold step removed). Add to the census: `retried` and "estuary not split" never rise.

**2. LINE 1: three tests of the item's own folder go red, and the draft names none of them.** `vitest run packages/site/test/water`, SEGFIX=1 with the whole round: 3 failed, 88 passed. The first two were re-run with SEGFIX=1 alone (red) and with every switch off (18 of 18 green); exit-bar.test.ts was run with the whole round only.
- rings.test.ts, "a keyhole loop keeps its pocket as a hole": two rings expected, one now. The pinned hole IS the false cut: the KEYHOLE's neck has 2 m of open land; base fast ring 21 741 − 11 108 m², the kernel's own ring one ring of 10 565 m², corrected 10 600 m². The test needs a keyhole that really closes; its second half (`meets an earlier body` across the hole) needs that hole too.
- hardening-s4.test.ts, Q122, relief-3000 seed 184: `fallbacks` is now []. The test no longer takes the kernel's ring, so its reason (the sliver hole dropped before the proofs) is no longer exercised through S1. It must force the slow path.
- exit-bar.test.ts, the three CITY frames ("among them a ring the fast path refuses"): frame 4 or 10 loses `water:river:0: offset: a pocket inside a pocket`, and its tributary's text becomes `meets an earlier body`.

Change: list the three with before and after, say what each becomes, and require that Q122's mutant still dies.

**3. A missed second site of LINE 4's defect: the kernel's clip leaves vertices up to 26 cm beside the ARENA'S EDGE, and a river on the kernel's ring silently loses the reach where it enters or leaves.** `fixedVertices` reads the edge by `onRing`, which is exact. A tip vertex 26 cm off is therefore not `fixed`, and `cleanRing` drops it as a needle, with all the water behind it. LINE 3 does not reach these rings: there is no edge vertex left to test.
Evidence, census towns on the kernel's ring before and after LINE 1 [sl2.mts, sl3.mts]:

| town | clip | kept | near x = −400 000, clip | kept | edge vertices snapped first, then proved |
|---|---|---|---|---|---|
| relief-3000 `coarse` 712 | 30 349 m² | 29 680 | 26 cm in at y −226 299, 2 cm out at −238 010 | the first is gone | 30 287 m², both on the edge |
| relief-60 `coarse` 420 | 153 909 | 152 833 | 26 cm in at 62 799 | gone; the nearest vertex is 46 cm off | 153 707, one on the edge |

By hand (10 m river, slope 0.0125, SMALL arena) [lost.mts]: clip 20 735 m², kept 16 833. S1 is ok and reports only `near the edge`. 45 of the 49 rivers that stay slow after LINE 1 are `near the edge`, so this is what is left of the class. Of the 23 of the 49 I got through, 20 have a clip vertex that is off the edge but within 60 cm of it (most lose little; `coarse` 712 loses 2.2 %).
Change: rule on it. Either a line (vertices of `slowRings`' result within the overlay's reach of the edge go onto it before the clean; a DECLARED shift of at most the 49 and of slow tributaries), or an open row with these two towns. In either case LINE 1's "the 49 … keep the kernel's ring they have" must not read as "are right", and LINE 3 must say that it does not cover kernel rings.

**4. LINE 3: the mutant "cut's depth 10 cm" is killed by no listed pin.** [mut.mts, g2.mts] At 10 cm slices 708 and 126 both give a skeleton (tips lose 0.5 and 0.4 m² in place of 48.5 and 35.3), 251 and 298 keep their bytes, and hand rivers at the inlet, outlet, mirrored in x and in y, on the y edge, with an estuary and as a tributary all pass S1 with 0 hard failures. The proof does not refuse it: the edge segment beside the new vertex is in its one-ring.
Change: a pin that asserts the cut itself: no vertex off the edge within RING_CLEAR_CM of it, and the new side 100 cm long.

**5. LINE 2: the mutant "step 2 entered on every river (c red)" is equivalent on (c).** Step 2 widens only beside pairs under 60 cm; at 70 cm of land there is none. Run on the three 70 cm courses that take the kernel's ring: "no near pair, half-widths unchanged", same bytes [nk.mts, M_ALL=1].
Change: replace it by "the near-pair bound of step 2 at 80 cm for 60", or by "the half-widths widened without a near pair".

**6. LINE 2 contradicts the round's own bounds on the `fallbacks` text.** It asks for one entry that says "mended" after the fast cause, for a stage detail that then names "the fast ring's cause alone", and (session) that stage.ts is not edited. `runS1` cuts `why` only at KERNEL_RING. With the river's batch planted refused on a neck river the detail reads "(the fast ring: near-touch; the kernel's ring mended (neck)); no further rung …" [g2.mts].
Change: ask for TWO entries, the fast cause as today and then the mend. `runS1` and `water()` take the first by `find`, `slow` is a set of ids, and a dropped part already adds a second entry. Pin the detail with that plant.

**7. LINE 1, pin (b) is green on the base as written.** "One ring, no hole" holds on the base for every direction I tried: axis-parallel and 45° limbs have den exactly 0, and slanted ones (30 : 7, 1 234 : 30 011, 23 456 : −17 891) are refused `not simple` and the kernel's ring is one ring too [fold.mts].
Change: limbs in a slanted direction, e.g. (30 000, 7 000), and the assertion that `fallbacks` is empty.

**8. LINE 1: the mutant "floor a thousand times higher" needs a crossing no lattice pair gives.** It is told apart only where 1 ≤ |den · 1024| < 1 000, that is |den| < 0.98 cm²; on integers |den| is 0 or at least 1. (0,0)(1000,0) against (0,−1)(1000,1) has den 2 000 and passes the mutant.
Change: give the numbers, e.g. (0,0)(20,0) against (0,−0.01)(20,0.01), den 0.4.

**9. LINE 1, pin (e): "`isSimple`'s collinear reading removed" names two places, and one is equivalent.** With the adjacent fold test removed both rings are still not simple: the shorter arm's end lies on the longer arm, and `meets` sees it through a segment that is not adjacent, for any ring of four or more vertices. Only `meets`' four `on(…)` readings can be the mutant.
Change: name them. Also, the course that runs twice is refused `hole outside`, before `proveRings`, and not by `isSimple` as the text says.

**10. LINE 2, pin (b)'s recipe throws.** In probes/neck.mts.txt every river that stands ends in "RangeError: outfalls: the terrain carries no hydrology for its grid" (81 of 81 in measured/neck-mended.txt), so no S1 of a cut neck had been seen.
Change: say "on a terrain with its hydrology (`terrainFrom` and `runRivers`, the river's body put in place)". Done so, the claim holds: 3 land components and 0 hard failures on all 22 mended of 27 courses (28, 40 and 58 cm; the three widths).

**11. LINE 3: a bank vertex exactly 100 cm deep makes the cut fail.** The new vertex falls on it, the ring has a repeated point, the proof refuses, and the uncut ring stands with its `sharpCorner` [tipx.mts, "bank vertex depth 100"; 99, 101 and 102 are cut].
Change: a bank vertex at the cut's own point is taken with the tip. Add it to the pins by hand.

**12. LINE 4: two bodies that stand today are dropped.** `bowlR` 200° `coarse` 2, without a mouth and with an estuary: `water:tributary:1` is newly `refused` because tributary 0 now stands. The net count hides it.
Change: name them in the shift; the census lists newly dropped bodies, not only totals. The three-tributary "after" is not measured whole: fixrun/S3.jsonl holds 333 of 1 296 runs. Say so or finish it.

**13. LINE 2: "the bank moves by less than 60 cm at that vertex and nowhere else" is not a bound of the rule.** The step runs again on what it left. On random jagged banks 80 of 1 838 mended rings moved by more than 60 cm, at most 65 cm, with up to 3 vertices dropped [jog.mts]. And step 2 is not only for necks: with step 1 off, slice 980 is mended by step 2, 34 m² larger.
Change: say "under 60 cm per vertex dropped", or refuse beyond 60 cm from the ring before the step; say that step 2 may widen a bank at a jog.

**14. Smaller.**
- "16 of them by more than 1 % of their area" holds against the corrected area; against the base's own area it is 18.
- LINE 1's pins (c) and (d) are whole CITY courses, but fixtures/ holds only slices, and LINE 2 says the folder keeps no long cases. Say how the course is made, as hardening-s4 makes seed 184.
- "Within its attraction (26 cm on each axis)" and "attractCm · √2" as a reason: the kernel's attraction is Euclidean (num/direction.ts) and the design's bound is 2 · √2 · attractCm (§3.6). Call 37 cm a measured reach.
- README.md is named in the session text and is not in the folder yet.
- LINE 2's pin (f) and LINE 4's by-hand pins need the steps exported at file level (never from the index). Say so.

## Tried and not refuted

- The corrected `segCross`: true crossings at angles down to 1e-9 rad are lost only where the ends lie under 0.0005 cm apart; no false crossing in 200 000 parallel pairs 3 m apart. Collinear overlaps and folds return null.
- LINE 1's census figures, recounted from the session's own run data (not re-derived): 4 000 rivers, 1 768 move, 2 183 keep their bytes, 49 stay slow. No corrected ring is under 93 % of its course's nominal area; two shrink, by under 1 %.
- "No other fault" among the uses of `quot`: I read the list and found no other divisor that can be refused with harm.
- The necks: every one of the 27 courses I ran at 28, 40 and 58 cm stands through S1 (25 are cut; two at 58 cm, half-width 24 m, stand uncut and lawful); at 70 cm none is cut.
- The jog slices: both `refused` on the base, both mended. Either 60 cm threshold at 30 turns slice 411 red.
- The tip cut with two tips on one edge, beside a frame corner, with the tip AT a corner, grazing both edges of a corner, on a tributary, on an estuary's outlet and mirrored: one lawful cut each. A tip whose edge stretch is too short, or that is nowhere 1 m deep, stays as it was, as the line says. The bound at 5° moves 251 and 298; the forward direction alone cuts the slices, the other alone does not.
- A crossing deck near the tip: read, not run. A deck end keeps 10 m from the arena's ring, and the cut reaches 1 m in.
- LINE 4's four named runs: `refused` on the base, standing after; 102 → 7 `refused` and 6 → 7 `empty` on the whole round; `retried` unchanged on that family. A tributary near two earlier bodies gave no new fault beyond change 1.
- Round S6: no contradiction with its two lines beyond change 6. Owns: every file named to be edited is inside them.
- Not tried: tests outside packages/site/test/water, and any whole CITY town through S1 to S6.
