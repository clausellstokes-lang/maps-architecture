# M0-e-03 S7 — what the draft rests on (spec child FL, 2026-12-22 / 23)

One entry, `spec-M0-e-03-S7.json`, five lines. `round.py` writes it from `lines.py` and `values.json`. Base: 3d9361aa. The refuter's 14 changes (`review.md`) are all folded.

| line | row | defect | shift |
|---|---|---|---|
| 1 | Q248's cause | `segCross` reads two parallel segments as crossing, up to 7.7 km apart; the fast ring is cut at crossings that do not exist | declared, wide: 1 768 of 4 000 hill rivers |
| 2 | Q248 | a jog of three vertices, or a neck of land under 60 cm, refuses the river and the town | rivers refused today |
| 3 | Q249 | a water tip under 1° at the map's edge, so no middle line | four rivers of the 4 000 |
| 4 | N-s5c-4 | the overlay sets a mouth up to 37 cm beside the shore, and the proof reads a crossing | tributaries dropped today |
| 5 | new (the refuter) | the same at the map's edge: slow rivers lose water where they enter or leave | at most the 49 rivers that stay slow, and slow tributaries |

## Are the rows still real?

- **Q248: yes, but not for the reason in the brief.** All four towns are refused on the base. No meander's neck is involved: in each ring two vertices stand 53 to 59.5 cm apart with one vertex between them. Before that, the fast ring failed on false crossings. LINE 1 alone gives all four a fast ring. True necks are refused too, on synthetic courses: 29 of 81 on the base, **45 of 81 with LINE 1 alone**, 0 with LINE 2. So lines 1 and 2 must land together.
- **Q249: yes, all four.** They are at the inlet, not the outlet: 0.590°, 0.604°, 0.812°, 0.899°.
- **N-s5c-4: yes, and it has one cause.** 102 of 102 refused tributaries end in `meets an earlier body`.

## Measurements

| what | before | after | where |
|---|---|---|---|
| rivers on the slow path, of 4 000 | 1 663 | 49 | probes/seg.mts.txt |
| fast rings that stand: same bytes / moved | – | 2 183 / 154 | same |
| the 154, area off the kernel's buffer, worst | 11.9 % | 0.20 % | measured/judge.txt |
| the four towns S1 to S6, refusals | 4 | 0 | measured/eleven-towns-s1-s6.jsonl |
| tributaries refused, two per river (1 296 runs) | 102 | 5 | measured/tributaries.txt |
| the same, three per river | 220 | 38 | same |
| S1 on the ten worst towns | 48 – 109 s | 35 – 83 s | measured/s1-ten-worst.jsonl |
| water lost at the edge by the 49 slow rivers, worst | 2.20 % | 0.54 % | measured/edge.jsonl |

**What LINE 1 does to a town** (measured/cmp-city.txt, cmp-test.txt; 20 CITY and 30 test-size towns whose river moves): the wall, the main roads or the gates move by more than 35.6 cm in 1 of 20 and 3 of 30, and there they move far (walls 4 to 56 m, main roads up to 522 m, gates up to 260 m). In the other 46 none moves by more than 19 cm.

**The tests that move** (measured/tests-that-move.txt; 141 files, 2 136 tests at 20 fuzz runs): three in the item's own folder, re-made in the round (rings, hardening-s4, exit-bar), and one seam, packages/layout/test/growth/s5ab/held.test.ts (relief-60 `default` seed 13, `T3_SEED13` and perhaps the two constants beside it). Three more are red, none of them moved by this round.

## What the figures do not say

- The judge covers all 154 moved fast rings and 1 223 of the 1 614 rivers that leave the slow path (at random; a container restart ended the run). Distances are read up to 20 m.
- The fast ring is coarser than the kernel's at single points: over 5 m from it in 36 of those 1 223 rivers, at tight inner bends and mitred corners. Three of the six beyond 10 m are the judge's own false islets.
- The town comparison ran on LINE 1 before the refuter's changes; those touch only bodies on the kernel's ring.
- relief-60 `coarse` 412 passes the skeleton's contract after LINE 3 and then fails its validator ('face 392 is open at node 393'): M0-a-11 S9's subject. The other three have their middle line.
- The three-tributary family is this child's own (± 90° and 180°), not the closing check's, which its note does not describe.

## Left out, and why

- A repair of the course (route 3 of the brief): no course is unlawful by a sentence of the design.
- The 5 and 38 tributaries still refused: courses laid on one another. C-0229 (2) covers the drop.
- Water tips of 1° to 5° (37 in the 4 000): the contract takes them.
- The four towns as committed tests: the folder has no long cases. Two slices of course show the same fault in under a second.

## The order of landing

LINE 1 before the exact engine (M0-a-08 S7): it takes 1 614 of 1 663 rivers off `slowRings` for good, so the engine then moves at most 49 and some tributaries. The other way round 1 614 rivers move twice. S7 needs nothing of S6 and holds on both sides of it.

## Questions, each with a recommendation

1. **LINE 5 was not in the brief.** Bind it with the rest? Recommended: yes. It is the same defect, it touches at most 49 rivers of 4 000, and hill towns then move once.
2. **The fast ring's coarser shape at tight inner bends** (over 5 m in 36 of 1 223). Accept it in this round? Recommended: yes, with a queue row. It is the shape every fast river has today, and area is never off by more than 0.27 %.
