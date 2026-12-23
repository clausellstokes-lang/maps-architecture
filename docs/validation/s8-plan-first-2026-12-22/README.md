# The block cutting planned first and written once: what it gives, and how to build it (child EY, 2026-12-22)

## 1. For the owner

**The slow step can be made about twenty times faster.** Cutting a city into blocks takes 60 to 70 seconds today. A working prototype does it in
**about 3 to 3.6 seconds**, or half a second less once the program has already drawn a town or two.

**How.** Today the program tries every new lane in the full map, looks at the result, and takes the lane out again if it does not fit.
The prototype plans a whole district on a plain sketch of its outline, and writes the finished plan into the map once.

**Is there less detail? Not that I can measure, with two small doubts.** I compared 240 cities with today's, about 280 000 blocks. There are slightly more blocks (+0.6 %), slightly more lanes (+0.5 %) and just as many
crossroads where four streets meet. On a smaller set of 296 towns, curved lanes are unchanged. The two doubts come from that smaller set: sharp corners in lanes may be a few per cent more, and narrow alleys through deep blocks about 3 % fewer. Both
differences are near the edge of what chance alone would give, so they have to be counted again on the finished version.

**What changes.** The rules for cutting are the same and the towns have the same character, but the back streets are laid out anew, once. The managing seat compared three small
test towns: 64 to 71 of every 100 blocks are different from today's. The November prototype differed in 23 to 38 of 100. A block counts as different when no block of the
other map covers at least nine tenths of the same ground.

**Why so many, when the road edges move only by centimetres?** The program draws random numbers one after another as it cuts. One small difference early on, and every later block in
that part of the town gets other numbers. I tried a fix: each block's numbers depend only on where it stands in the order of cutting. When the town wall's strips move by a few
centimetres, 10 of 100 blocks then change instead of 31 (12 cities; in 40 small towns 15 instead of 32). It cannot save today's layout, but it makes the next small change much less visible.

**What it costs.** Eight pieces of work. Seven of them are built and tested beside today's code and change nothing on the map; the eighth, a small one, switches over. Some planned work is no longer needed.

**What can go wrong.** The map can refuse a lane that the sketch had accepted. An independent check found one such case, and I fixed its cause. Since then there has been none
in about 3 900 test districts and 140 test towns. If it happens again, the district is planned once more without that lane, and this is tested.

**What is not possible.** The first goal was a tenth of a second for this step and two others together. Thinking out the lanes alone takes more than a second here, so
that goal is out of reach on this machine, and I do not expect a Mac to reach it either. My estimate for a finished version is 1 to 1.5 seconds here and about half a second on a Mac.

---

## 2. The figures

S8 at CITY, seconds, **fusion 3 / integrated 4**. MEASURED: cloud box, production bundle, one process at a time, nothing else running, today's code and the prototype in turn in the
same hour; the median of three runs (lowest – highest). One-minute load before each run 1.0 – 2.6, the harness's own previous run. *Cold* is the first town of a process, *warm* the third.

| form | fusion 3 | integrated 4 |
|---|---|---|
| today | **59.6** (58.0 – 59.9) | **68.6** (65.4 – 70.1) |
| after the rounds in flight (ESTIMATED: their exit bar) | ≤ 10 | ≤ 10 |
| plan first, written by `insertChain`, one batch a district | 5.25 (4.96 – 5.72) | 6.58 (6.16 – 6.61) |
| plan first, the loader, one batch a district | 3.60 (3.56 – 3.62) | 4.15 (4.02 – 4.34) |
| **plan first, the loader, districts in groups, one batch a group** | **2.54** (2.47 – 2.70) | **3.31** (3.09 – 3.35) |
| the same, warm | 1.96 (1.86 – 2.20) | 2.30 (2.22 – 2.31) |
| the same, warm, 2 workers | 1.45 (1.37 – 1.50) | 1.91 (1.82 – 1.96) |
| the same, warm, 4 workers | 1.51 (1.47 – 1.53) | 1.91 (1.90 – 2.21) |
| **the form I recommend: the same without the short road-edge formula** | **3.00** (2.83 – 3.18) | **3.62** (3.60 – 3.76) |
| the recommended form, warm | 2.64 (2.61 – 2.70) | 3.25 (3.04 – 3.28) |

- **The short formula** lies up to 2.3 cm from the exact edge. It saves 0.3 – 0.9 s and moves the map, so I do not recommend it (ruling 3 in `rounds.md`). The rows above the last two use it, except those of one batch a district. The detail table was made with it.
- After these timings two small changes went in: necks are measured exactly, and crumbs under 2 m² are dropped. The two towns' digests did not change; the last two rows were timed with both.
- Every prototype row includes the plan's proof (31 – 58 ms) and the second reading of late corners.
- Starting the workers is not in the table: 0.23 – 0.26 s for two, 0.41 s for four, once a process (the refuter's measurement, on a loaded machine).
- An earlier set taken in a slower hour read today's code at 75.0 / 84.6 s. That is why the final set alternates the two.
- The three steps together: S5 and S4 are child **FA**'s. With today's S5 (3.0 / 3.2 s) and S4 (0.3 / 0.3 s) the sum goes from 63 / 72 s to 6.4 / 7.2 s, cold, in the recommended form.
- **Mac, ESTIMATED** at the ledger's ≤ 3× factor: the recommended form cold ≥ 1.0 / 1.2 s, warm ≥ 0.9 / 1.1 s.

## 3. The map

**Planning first changes nothing by itself.** With the same district order and the same exact road edge, the plan gives the arena ladder's town: the level digest is equal on 146 towns and 3 888 stress
districts (section 4). What moves the map is the exact road edge (65 – 85 % of blocks beyond N-43's 73.5 cm against today's own map); the grouping changes some lane choices on top.

**The detail table (J827).** Change against today, with the 95 % interval (towns resampled as pairs).

| row | 240 CITY towns, against the run children's records | 296 towns (56 CITY, 240 small), both forms run here |
|---|---|---|
| blocks | 281 781 → 283 382, **+0.6 %** [0.4, 0.8] | +0.7 % [0.4, 1.0] |
| lanes | 307 611 → 309 277, **+0.5 %** [0.3, 0.8] | +0.5 % [0.2, 0.8] |
| lane length | **+0.3 %** [0.1, 0.4] | +0.3 % [0.1, 0.5] |
| four-arm junctions | 20 124 → 20 138, **+0.1 %** [−1.7, 1.8] | −1.2 % [−4.1, 1.5] |
| their share | 4.02 → 4.01 %, **−0.3 %** [−2.1, 1.4] | |
| junctions of three arms or more; of three | +0.4 % [0.2, 0.6] | +0.4 % [−0.1, 0.8] |
| dead ends | | +1.1 % [0.6, 1.6] |
| blocks under 600 m² | +2.8 % [0.2, 5.3] | +4.8 % [1.4, 8.4] |
| blocks under 400 m² | +4.2 % [−0.8, 9.4] | +4.1 % [−1.6, 9.8] |
| curved lanes | | +0.2 % [−0.6, 1.0] |
| straight lanes | | +0.2 % [−0.5, 0.8] |
| **sharp bends in lanes** | all streets, turns over 30° in 10 m: +1.1 % [−0.2, 2.5] | **+3.6 % [1.3, 5.9]** |
| back lanes | | −0.9 % [−3.9, 2.2] |
| **through alleys** | | **−3.0 % [−5.9, 0.4]** |
| the two together | | −1.9 % [−3.8, −0.1] |
| courts | | +1.1 % [0.6, 1.6] |
| outline vertices turning < 1° / 1 – 15° / over 15° | | −41 % / +64 % / +52 % |

Against the bar "no row falls by more than 2 %, sharp bends do not rise by more than chance":

- **Four-arm junctions: met.** The fall I first reported (4.2 to 3.4 %) came from small towns with few such junctions; over 240 small towns it still reads −7 %. On 240 cities, with seventeen times as many, it is gone. No rule makes them:
  lane ends lie 0 – 2 m apart as often as 8 – 10 m, in both forms.
- **Sharp bends: open.** The two samples disagree about whether this is chance. I looked for a rule and found none: of 6 281 bends both forms drew from the same uniform, 75 turn from a curve into a corner and 65 the other way, and
  five curves are dropped because the arc no longer fits. The chance of a sharp corner grows as the legs get shorter, and the blocks are slightly smaller, which explains under a third of it.
- **Alleys: not settled.** 5 110 alleys are too few to see 2 %.
- The outline's visible vertices rise by half: today's trial insertions flatten the rounded corners the exact edge keeps.

**The gate's bands** (§6.5, `report.ts`), today / proposed, 240 CITY towns: lowest p5 of a town's junction angles 83.2 / 83.4° (bar ≥ 30°); town medians 91.08 – 91.43 / 91.07 – 91.45° (85 – 95°); highest four-arm share of a town 5.9 / 6.1 % (≤ 15 %).
All pass in both forms, the six towns of the brief among them. Turn cliffs 0, lanes in wall strips 0, bug entries 0 and refusals of S8 and S9 0 on 95 of the 96 towns where the whole gate was run on the final code; on the other (fusion 59, small) S9 refuses a district, as the refuter saw it do in today's form. Growth drift, roads and the skeleton corpus are read before S8 and do not change.

**S8 against S9** (the hard clause: 0 beyond, 0 drift). **Not met at 0; about as often as today, and the cause is mostly S9's present read.** On the final code:

| | blocks | beyond the bound | drift |
|---|---|---|---|
| today, 240 CITY towns (your run) | 281 781 | 4 | 13 on 8 places |
| 24 CITY towns nobody had chosen (seeds 41 – 52) | 28 290 | 0 | 1 |
| your twelve towns | 13 584 | 2 (fusion 24, integrated 11) | **0** |
| 60 small towns (seeds 31 – 60) | 8 764 | 10, nine or more of them on fusion 59, which S9 refuses | 2, on 2 towns |

- **The thirteen-block class is gone** on its eight places: a stopped block is read again when a street reaches its corner later.
- **Beyond the bound:** both distances lie between two of today's own reads in S9. S9's commit from exact regions (M0-a-09 S23) has to clear them.
- **Necks.** The exact edge keeps a neck where two streets' edges almost touch; the insertion closes it. The plan closes every neck up to 26 cm. Today's S9 read was seen to close one of 27.9 cm and to leave some of 26.3 and 26.7 cm open,
  so no rule can match it on every town. When S9 reads the same function, the two agree by construction. That is the reason to put the rule in the kernel.
- **Open: a block split by its own back lane.** On a few towns (integrated 10 and 17, fusion 36 and 48) one half stands 0.8 – 1.4 m wider than the edge the block stopped on. My reading, not proved: the back lane's end removes the round cap of another
  street at that corner. The second reading skips split blocks today; line 3 of M0-b-03 S11 asks for it.

## 4. Is the prototype right?

- Checked on every plan before a write: rings of positive area, exact tiling in integers, no two edges meeting off a vertex, no two lane points within 26 cm, every new vertex and edge 25 cm clear. After the write: the index and the whole-arena checks, 0 failures.
- **Equal to the arena ladder**, digest for digest, by both writers: the 6 towns of the brief; 140 more (60 plain, 80 with a river); 3 888 stress districts, and 540 more after the last change (648 with a hole, 263 with a slit, 232 with a court, 249 stopped by one of the three work limits). 0 refused.
- **It took six corrections to get there**, each a rule of the insertion the plan had missed: lane points within 26 cm; a lane end on a shore; one work-limit count; an end nearest to another face's street; the placement rule's fallback to a street's end; necks under 26 cm. Comparison on more towns found the first three and the first form of the last; the refuter found the fourth, the fifth, and that my neck rule was too narrow.
  Another may exist. That is why today's form must stay as a test, and the commit rung must exist.
- **The commit rung**, provoked by leaving the 26 cm rule out: 4 districts of fusion 3 refused by the proof, planned again (0.3 – 0.5 s each, four runs side by side), the town's digest unchanged, in the grouped form with the loader. **Not built:** the last resort after eight refusals.
- **The same map** for 0, 1, 2 and 4 workers and for a first or a later town of a process (the refuter: 10 towns, 7 variants, one root each).

## 5. Districts side by side

A plan **does** read its neighbour: lanes that end on a shared street leave portals there. Planned all at once, 4 of 32 and 16 of 30 districts clash. **Is there an order-free rule?** A ring along the shared street
reserved for one side would be one, but it forbids lawful portals and so costs detail. Groups need no such rule and no repeat: the grouping sentence is in `amendment-draft.md` 1 (d). It depends on the town alone, and it changes no row of detail (every row within 1.5 % on 120 towns).

| warm planning time, ms | f3 | i4 |
|---|---|---|
| main thread | 1 337 | 1 439 |
| 2 / 4 workers, transfer included | 821 / 844 | 973 / 1 007 |
| transfer alone | 57 – 62 | 72 – 86 |
| perfect workers, computed from each district's time (an earlier build): 1 / 2 / 4 | 1 120 / 601 / 369 | 1 326 / 717 / 463 |

**Lost to the largest district** on four perfect workers: about 90 ms and 130 ms (computed). Four workers give no more than two here; the box behaves like two real cores (my inference).

## 6. S5 and S4

Child FA's. What I had measured, with two prototypes, is in `part-c-for-FA.md`.

## 7. The floor

**A tenth of a second for the three steps is reachable on neither machine.** Planning alone, one warm thread, fastest form: 1.34 / 1.44 s (MEASURED), over ten times the goal; at ≤ 3× a Mac still needs ≥ 0.45 s (ESTIMATED).

| share of S8, warm (a profile, a separate run of an earlier build) | f3 | i4 |
|---|---|---|
| the road edge of each face, necks included | 37 % | 30 % |
| the planner | 12 % | 12 % |
| judging a lane, contact with the outline | 8 % | 7 % |
| deep interior and seeds | 7 % | 5 % |
| **the level digest at the commits** | **13 %** | **19 %** |
| commit checks, index, loader | 8 % | 8 % |
| reading the outlines, the stage's end | 4 % | 7 % |
| the rest | 11 % | 12 % |

After every round, ESTIMATED: S8 1 – 1.5 s here, warm, and 0.35 – 0.5 s on a Mac.

## 8. The files

`amendment-draft.md`, `rounds.md` with `rounds/*.json`, `review.md`, `part-c-for-FA.md`, and `proto/` (never in `plat/`). To run it: `wip/seed-router` @ 00a132cf, `pnpm install`, copy `proto/*.ts` and `proto/build.mjs` to `plat/bench/src/ey/`; from `plat/`,
`node bench/src/ey/build.mjs bench/src/ey/<file>.ts <out>.mjs`. No source file is edited: the hooks are put in while bundling. The scripts in `proto/tools/` hold absolute scratch paths at the top.

| figure | command |
|---|---|
| section 2 | `tools/final.sh` with `tools/Lf`, then `tools/tab.mjs <dir>`; the proposed form is `run.mjs --s8 wavep --load --one --guard --run fusion --seed 3 --out f.json` |
| section 3, 240 cities | `tools/dcity.sh`, then `tools/city.py` (reads the run branches' `results.tgz`) |
| section 3, 296 towns | `detail.mjs --modes base,wavep --run fusion --from 1 --n 5 [--city]`, then `tools/dtab.mjs <dirs> base wavep` |
| the bends | `fil.mjs --from 1 --n 10` |
| the gate's record | `gate.mjs --s8 wavep --run integrated --seed 4` |
| equal to the ladder | `tools/big.sh`; one case: `stress.mjs --what faces --seed 13 --from 57 --n 1`, `stress.mjs --what towns --river --from 23 --n 1` |
| the commit rung | `run.mjs --s8 wave --load --one --guard --no26 --check --run fusion --seed 3 --out f.json` |

In `--s8` names: `plan2` today's district order, `wave` groups; `x` the exact edge, `p` necks closed, `xp` both.
