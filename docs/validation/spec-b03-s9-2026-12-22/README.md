# M0-x-04 S4, M0-b-02 S3, M0-b-03 S9 — the spec work (child ES, 2026-12-22)

**BOUND 2026-12-22 (J832), with the five questions answered as recommended; the two lines the rulings touch say so (`rounds/M0-b-03.json`, edited after `build.py`), and the entries were composed again with the standing text of the day. Leg 3 starts on the managing seat's word.** Three entries, one merged child, in this order: `spec-M0-x-04-S4.json` (one line), `spec-M0-b-02-S3.json` (one
line), `spec-M0-b-03-S9.json` (five lines). `rounds/build.py` writes the round files, tools/session/compose_entry.py the entries. `review.md`
is the refuter's. Measured on eb44e7de: 16 CITY derivations (fusion 1 – 6, 25; integrated 1 – 6, 20, 23, 38), S8 watched by
`probes/instrument.diff`, which changes nothing it does; `measured/city.json` has one record a run.

## Can round 2B make the row moot, or change its answer?

| row | 2B | what was run | here |
|---|---|---|---|
| Q39, fabric half | no | the door and the watcher in a prototype, flat 1, 2 and river 1, 2: roots, stage roots, lanes, blocks, seeds and rungs equal; S8's reported work and the ranks of its faces move | b-03 LINE 1, x-04 LINE 1 |
| Q108 | no: it reads L1 chains, no kerb | the bend fixture; CITY with the prototype | b-02 LINE 1, b-03 LINE 2 |
| Q199 | no: the statement is wrong under any read | 5 008 needle reads and 37 483 face reads, 0 refused; a fault seam on `needleWedge` | b-03 LINE 3 |
| Q102, Q117 (i) | THE TWO NAMED BLOCKS perhaps; THE DEFECT no | see below | b-03 LINE 4 |
| Q109 | no | the recount | b-03 LINE 4, text |
| Q92 (a) | no: the ladder's logic | the star probe, 8 000 runs, `unresolved` 0 | b-03 LINE 5, tests only |
| Q119 | no, but it needs a ruling on the design | below | left out |

**Q102.** Four split children in 2 296 stand in two parts. In the exact region the two named ones (fusion 25 ebxh…, integrated 38 4wrp…) are one
part; the other two keep two. What 2B serves is the door's lay of that region, which was not run here, so for the named blocks
the honest word is 'may'. The rule drafted — a seed in every part at least 26 cm thick — holds for either read; the floor is the refuter's finding 6: the exact
region leaves crumbs under 0.03 m² that a bare rule would seed. Its pins are hand faces and hand rings.
The parent's rule sends a line 2B can change to S10; I drafted this one because only two instances can change, not the line.

**Q39.** With the prototype's watcher flat 1 and 2 and river 1 and 2 list 11, 12, 17 and 41 S8 batches (10, 11, 12 and 16 committed), as the head does. A base run injects no class floor, so its block-floor count stays 0 after the fix, honestly: the kernel evaluates no such row there.

**Q108.** On the bend fixture (a portal 44 cm past V, gap 10 m) the planned end moves from 1 000 to 956 cm before V: 10.00 m from the portal round
the corner. At CITY four of seven integrated or fusion seeds re-run move their roots (`measured/city.json`, `prototype`).

**A second site, found on the way.** The ladder's `slideEnd` still has the rounding fault the planner lost in C-0406 (3)
(`probes/edge.mts`: 1 028 of 4 000 candidates lose the nearer edge). It is in b-03 LINE 2.

## Q119 — the court share

`measured/court-share.json`, 18 749 deep blocks: the table asks 0.514, the draw gives 0.513, the blocks end at 0.757. Neither the
band table nor the draw is off. The FALLBACK is: 4 573 of 6 869 back lanes and through alleys drawn are refused, 3 668 of them because
a half would fall under the minimum block width, and `makeBlock` then writes `court` (C-0237 (8)). Recommendation, for S10: change
what a refused spine leaves. `rear_plots` would put the share back on the drawn one; whether a block that thin holds a second row of plots
is S10's plot stage to say, so it wants a ruling first. The table is not to be re-tuned.

## Questions for the parent

1. **Three legs?** The base's watcher is M0-x-04's file; without that leg S9 turns run.test.ts red. Recommended: yes, x-04 first.
2. **Q108's reach:** the gap less the portal's distance past the vertex (drafted), or only an end AT the vertex? Recommended: the first;
   it keeps two lanes a whole gap apart round the corner, and N-57 (1) already puts the portal on the spine's own line.
3. **Q102 now or in S10?** Recommended: now. J489 (d) held 'a seed per kerb component' for M1's records; RL6 came later and allows it.
   The list's form does not change. Please confirm that RL6 supersedes J489 (d).
4. **A foreign pin:** bench/test/fusion/drift.test.ts 'flat fusion seed 5 …' (M0-c-06) expects at least one seedless part and will read 0.
   Recommended: the session re-records it at the landing.
5. **A new row, not drafted:** an UNSPLIT block's face can hold a second kerb part that no seed names and no later cut looks at — 120 parts
   on the 16 seeds, 12 of them over 100 m², the largest 1 765 m² (integrated 3 block:4j65bbzbzzdft). Under the exact region most
   remain. A seed there is not enough: the stop kerb holds one ring and the fusion harness would read the part as drift.
   Recommended: a queue row for M0-b-03, designed after 2B.

## The review

`review.md`: no blocker, nine must-fix findings, eight notes. All seventeen stand and are folded; 17 is question 3, and LINE 4 is not to be
bound before its answer. On the prototype, at 50 fuzz runs: layout pipeline and districts/integration, testkit ladders, bench determinism,
worklimits and fusion-ng green (398 cases); red only the five sharedVertex pins of LINE 2 and the foreign pin of question 4. LINE 4's floor and its one
function over rings were prototyped after the review: `probes/seeds-rings.mts` gives one seed beside either triangle and two beside a real part; the infill,
testkit fabric and profile folders are red on the same five pins alone (207 of 212); at CITY fusion 6 and 25 and integrated 38 record the third seed on all
four children, `driftBeyond` and `driftSeedless` 0. NOT run: the other new pins (refuter's 1 – 4, 9) as tests; anything at 1 000 fuzz runs;
bench/test/bentcut and site/compose.

## Left out

Plan rows S7-1 – S7-3 (three thin pins) are open and were not in the parent's list; they can ride as one tests-only line if wanted.
`kerbSeed` on a refused read records no seed: 0 of 4 592 reads, reported in LINE 3. Q92 (b)'s seeds 1, 2 and 11, 30: 1 and 2 derive now; the floor
count was not run.
