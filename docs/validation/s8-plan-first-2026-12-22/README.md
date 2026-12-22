# How fast can the three main layout steps be made? (child EY, 2026-12-22)

## 1. For the owner

**Yes, it can be made much faster.** On the test machine, a city's three slow steps (main routes, walls and growth, cutting the blocks) take about
80 – 90 seconds together today. A working prototype does them in **about 4 – 5 seconds**, or about 3 – 4 seconds
when the program has already drawn a town or two.

**What makes the difference.** Today the program tries every new lane in the full map, reads the result, and takes it back out if it does not fit.
The prototype plans a whole district on a plain sketch of its outline, and writes the finished plan into the map once.

**What changes in the map.** The rules for cutting stay the same. But most blocks move a little and some are cut differently, because
the edge of the road is now calculated exactly. That change was already decided for another reason. The town keeps its character: the number of blocks,
their sizes, the lane lengths and the street angles stay close to today's. One figure moved: crossroads where four streets meet were slightly
rarer on small test towns (3.4 % against 4.2 % of junctions). It comes from the exact road edge, and should be judged on many towns.

**What it costs.** Eight pieces of work, four of them for the block cutting itself. Two planned pieces become unnecessary. One new thing can go wrong: the
map may refuse a lane the sketch had accepted. That did not happen on any of the test towns. When it was provoked on purpose, planning the
district again without that lane solved it.

**What is not possible.** The original goal was a tenth of a second for the three steps. This machine will not reach it, and I do not expect a
Mac to. Thinking out the lanes alone takes more than a second here, before anything is written.
A realistic hope after more work is one to two seconds here and roughly half a second on a Mac. That is an estimate, not a measurement.

---

## 2. The figures

Production bundle, one process at a time, nothing else running, three plain runs: the **median** (lowest – highest), in seconds. *Cold* = the first town of
a process; *warm* = the third. All MEASURED on the cloud box unless the row says ESTIMATED. Towns: **fusion 3 / integrated 4** at CITY.

| | today | after the rounds in flight (ESTIMATED) | plan first, `insertChain` | plan first, loader | loader, one batch a group, short edge (cold) | the same, warm | warm, 2 workers | warm, 4 workers |
|---|---|---|---|---|---|---|---|---|
| **S8** f3 | 75.0 (72.4 – 75.5) | ≤ 10 (their exit bar) | 4.77 (4.76 – 4.84) | 3.06 (3.01 – 3.11) | **2.21** (2.20 – 2.34) | 1.72 (1.64 – 1.74) | 1.31 (1.26 – 1.40) | 1.31 (1.22 – 1.44) |
| **S8** i4 | 84.6 (80.9 – 86.3) | ≤ 10 | 5.67 (5.37 – 5.76) | 3.95 (3.84 – 4.00) | **2.80** (2.71 – 2.99) | 2.23 (2.23 – 2.25) | 1.78 (1.75 – 1.83) | 1.65 (1.60 – 1.68) |
| **S5** f3 | 3.92 (3.65 – 4.14) | not known: ET's figures | – | – | **1.86** (1.61 – 2.05) ¹ | 1.78 (1.62 – 1.83) | 1.52 ² | 1.42 ² |
| **S5** i4 | 3.52 (3.37 – 3.70) | not known | – | – | **1.71** (1.68 – 1.75) ¹ | 1.68 (1.66 – 1.76) | 1.36 ² | 1.40 ² |
| **S4** f3 / i4 | 0.35 / 0.34 | not known | – | – | 0.32 / 0.32 (unchanged) | 0.24 / 0.24 | 0.24 / 0.23 | 0.23 / 0.24 |
| **sum** f3 / i4 | **79 / 88** | – | – | – | **4.4 / 4.8** | **3.7 / 4.2** | **3.1 / 3.4** | **3.0 / 3.3** |

¹ With the two S5 prototypes of section 6. ² S5 does not use the workers. It ran faster in the runs that had them, and I have not found out why, so do not count the
difference as a gain.

- Load: the one-minute load before each run was 0.9 – 2.7 with the harness's own previous run as its source. Nothing else ran.
- The box's speed moves by about 20 %: a single early run of today's S8 on fusion 3 gave 62.1 s.
- "Today" with only the exact road edge and no other change: S8 16.2 s (15.5 – 16.8) / 22.4 s (21.9 – 22.5).
- **S3 gains too**, from the same union prototype: 1.9 – 2.3 s → 0.8 – 1.0 s. It is outside the three steps.
- The plan's own proof (section 4), run on every district, adds 27 / 43 ms and is not in the table.
- **Mac (ESTIMATED, at the ledger's ≤ 3× factor):** the cold sum would be ≥ 1.5 – 1.6 s, the warm sum ≥ 1.2 – 1.4 s.

## 3. The map

| compared, blocks | fusion 3 | integrated 4 |
|---|---|---|
| plan first (exact edge, today's district order) against **today's ladder on the exact edge** | 1 061 of 1 061 identical | 1 328 of 1 328 identical |
| today's ladder on the exact edge against **today's own map** | 0 – 1 identical on every town; 65 – 85 % beyond N-43's bound (73.5 cm) | the same |
| + short road edge | 1 019 identical, 42 within the bound, 0 beyond | 1 210 / 61 / 57 |
| + districts in groups | 953 / 40 / 68 | 815 / 63 / 450 |

So planning changes nothing by itself: lane for lane and digest for digest it is the arena ladder. The exact edge moves the map; the short edge and the
grouping move it a little more.

The gate's own record (`bench/src/fusion/measure.ts`):

| | blocks | area p5 / p50 / p95 m² | lane p50 m | angle median ° | four-arm share | S8 stops beyond S9 (`driftBeyond`, must be 0) |
|---|---|---|---|---|---|---|
| f3 today | 1 057 | 642 / 1 480 / 2 965 | 54.5 | 91.23 | 4.75 % | 0 |
| f3 proposed | 1 053 | 640 / 1 477 / 3 078 | 55.7 | 91.21 | 4.46 % | 0 |
| i4 today | 1 310 | 691 / 1 511 / 2 990 | 57.2 | 91.32 | 3.93 % | 0 |
| i4 proposed | 1 320 | 652 / 1 536 / 2 966 | 57.5 | 91.29 | 4.39 % | 0 |
| 24 small fusion towns, today | 2 639 | means 673 / 1 634 / 3 888 | 54.7 | 91.57 | **4.16 %** | 0 |
| 24 small fusion towns, proposed (without the wall union) | 2 676 | 679 / 1 625 / 3 829 | 54.0 | 91.58 | **3.41 %** | 0 |

No turn cliff, no lane in a wall strip, no refusal of S8 or S9, no bug entry on any of them. One block of the 24 towns lies 81.1 cm from S9's
committed block, over the 73.5 cm bound (`beyond`, a hard bar). Both of those readings are the kernel's present construction, not the plan's, and the
arena ladder on the exact edge has the same block; round 2B-B must clear it.

**A finding for round 2B.** With the exact road edge a block can keep a neck under 26 cm wide where two streets' edges almost touch. S8 stops on
ONE block; S9's insertion closes the neck and commits TWO. That fails the gate on 3 blocks of integrated 4 and 9 blocks of 24 small towns. The plan now closes such
necks itself (`proto/pinch.ts`), and the count is 0 everywhere measured. An arena ladder served with the exact edge needs the same rule.

## 4. When the writer refuses

- **Checked before the speed was believed:** every ring simple, no two edges crossing, the faces tiling the district exactly in integers, every face in one block, then the
  kernel's whole-arena and index checks after the write. Both writers give the same level digest.
- **How often:** 0 refusals on the 6 reference towns, on 40 further towns (16 with a river) and on 1 056 stress districts (176 with a hole, 67 with a slit, 58 with a
  court, 125 stopped by a work limit). All of them equal the arena ladder's result.
- **What it took.** Three places where the plan first differed from the insertion, each found by comparison and fixed: two points of a lane within 26 cm; a lane end on
  a shore, which keeps its round cap; a kernel call counted once too often at a tight work limit. A fourth may exist. The oracle test must stay.
- **The handling** (`proto/stage.ts`, `handle`): roll the batch back, bar the refused lane, plan the district again. Provoked by leaving out the 26 cm rule: 5 districts
  of the two cities were refused, all succeeded after 1 or 2 tries at 0.3 – 0.5 s a district (two runs side by side), and the map came out identical.
- **Not built:** the last resort after eight refusals (today's ladder on the arena). The handling works with `insertChain`; the loader cannot name a bad lane,
  so it relies on the proof before it writes.

## 5. Districts side by side

A district's plan **does** need something from its neighbours, against the brief's premise: lanes that end on a shared street leave portals there, and the portal gap binds both
sides. Planning all districts at once left 4 of 32 (f3) and 16 of 30 (i4) to be planned again. Groups of districts that do not touch need no repeat: 5 groups
in each city. The map is the same with 0, 1, 2 and 4 workers.

| warm, planning time in ms | f3 | i4 |
|---|---|---|
| on the main thread | 1 171 | 1 405 |
| 1 / 2 / 4 workers, transfer included | 1 237 / 767 / 736 | 1 405 / 924 / 854 |
| transfer alone | 48 – 53 | 67 – 75 |
| perfect workers, computed from each district's own time (median run): 1 / 2 / 4 | 1 120 / 601 / 369 | 1 326 / 717 / 463 |

- **Lost to the largest district** (4 perfect workers, computed): 369 instead of 280 ms, and 463 instead of 332 ms: about 90 and 130 ms. With four workers each group is as
  slow as its longest district.
- Four workers bring little over two here. The box shows four processors that behave like two cores (my inference). On a machine with four real cores expect
  something near the computed row (ESTIMATED).
- In a cold process the workers bring nothing on f3 and 0.1 s on i4: each has to warm up by itself.

## 6. S5 and S4

One town's split by exclusive time, cold, median of three runs, ms, fusion 3 / integrated 4 (MEASURED, `proto/split.ts`; the instrument adds a little):

| | pure geometry | writes that stood | the transaction and the code inside it | refused writes | overlay unions | sum |
|---|---|---|---|---|---|---|
| S5a wall traces | 564 / 645 | 183 / 132 | 97 / 74 | 6 / 7 | **1 253 / 1 026** | ≈ 2 180 / 1 880 |
| S5b main roads | 487 / 536 | 227 / 177 | 35 / 26 | 0 | 0 | ≈ 740 / 740 |
| S5c growth | 37 / 36 | 157 / 102 | 118 / 91 | 0 | 0 | ≈ 310 / 220 |
| S5d capacity | **590 / 558** | 0 | 0 | 0 | 0 | ≈ 590 / 560 |
| S4 routes | 89 / 111 | 218 / 202 | 26 / 23 | 0 | 0 | ≈ 330 / 340 |

- **There is almost nothing to roll back in S5 and S4.** "Plan on plain geometry, write once" therefore has little to give here: they already write once. Their cost is in two
  computations and in the price of an insertion.
- **Prototype 1, the wall strips' union as one exact arrangement** (`proto/s5.ts`, `unionFlat`): S5a's 1 253 → 11 ms and S3's ≈ 1 180 → 17 ms. The strips' edges move by up to 35.6 cm.
- **Prototype 2, S5d's faces from one list** instead of an index query a cell: 590 → 43 ms; 0 of 26 093 answers differ on four towns; the map is unchanged.
- **What is left of S5, ≈ 1.8 s:** S5a's smoothing and distance-to-boundary checks ≈ 0.55 s, S5b's routes, crossings and level set ≈ 0.45 s, about 0.53 s of writes, the rest transactions.
- **Reasoned floor (ESTIMATED):** the distance checks compare every point with the whole ring; pruned by boxes, 0.1 – 0.2 s. S5b's geometry halved, 0.2 s. Writes after
  the index round, a third, 0.2 s. S5 ≈ **0.6 – 0.8 s**, S4 ≈ **0.15 – 0.2 s**.

## 7. The floor

**A tenth of a second for the three steps is reachable on neither machine.** Planning alone, best form, one warm thread, no write: **1.17 s / 1.40 s** (MEASURED), about 1 ms a lane. That is 12 – 14
times the whole goal. At ≤ 3× a Mac would still need ≥ 0.39 – 0.47 s for it (ESTIMATED).

What S8's time is made of (a profile, a separate run, three towns; shares of the stage):

| | f3 | i4 |
|---|---|---|
| the road edge of each face | 33 % | 27 % |
| closing its necks | 4 % | 3 % |
| the planner (positions, legs, ladder cuts) | 12 % | 12 % |
| judging a lane and its contact with the outline | 8 % | 7 % |
| deep interior and seed points | 7 % | 5 % |
| **the level digest at the commits** | **13 %** | **19 %** |
| commit checks, index, loader | 8 % | 8 % |
| reading the outlines, the stage's end | 4 % | 7 % |
| the rest | 11 % | 12 % |

- About three districts' worth of work out of four is geometry that must be done once per face: ≈ 2 900 faces a city, each with 30 – 60 edges.
- The digest is the largest single thing that is not geometry. It is the first to go after (round 6).
- **After every round (ESTIMATED):** S8 ≈ 1 – 1.3 s, S5 ≈ 0.6 – 0.8 s, S4 ≈ 0.15 – 0.2 s: **≈ 2 s here, ≈ 0.6 – 0.8 s on a Mac**.

## 8. The files

- `amendment-draft.md` — the statements of §3.4, §3.7, §4.6, §5.2, §6.5 and §12.4 that change. `rounds.md` — who, in which order, with which bars, and what becomes moot. `review.md` — the refuter's findings and what was done.
- `proto/` — the prototype, never in `plat/`. To run it: check out `wip/seed-router` @ 00a132cf, `pnpm install`, copy `proto/*.ts` and `proto/build.mjs` to `plat/bench/src/ey/`, and
  from `plat/` build with `node bench/src/ey/build.mjs bench/src/ey/<file>.ts <out>.mjs` (`split.ts` needs `--split`). No source file is edited: the hooks are put in while bundling.

| figure | command |
|---|---|
| today's S8, S5, S4 | `node run.mjs --s8 base --run fusion --seed 3 --out f.json` |
| today's ladder on the exact edge | `--s8 x` |
| plan first, `insertChain` / loader | `--s8 plan2xp` / `--s8 plan2xp --load` |
| the full form, cold / warm / workers | `--s8 wavep --load --one --union --locate` / `+ --warm 2` / `+ --workers 2` |
| the map compared | `node cmp.mjs a.json b.json` |
| the refusal drill | `--s8 plan2x --no26 --check` |
| the plan's proof, timed | `--s8 plan2x --load --guard` |
| the stress population | `node stress.mjs --what faces --seed 2 --n 15` · `--what towns --from 3 --n 3` · `--river` · `--limit 8 --counter cut.kernelCalls` |
| the gate's record | `node gate.mjs --s8 wavep --run integrated --seed 4 --union --locate` |
| S5 and S4 split | `node split.mjs --run fusion --seed 3` (`--union --locate` with the prototypes) |
| the S5 prototypes checked | `--union --locate --s5check` |
| the shares | `node --cpu-prof … run.mjs …`, then `tools/prof4.mjs` |
| the timing table | `tools/timing.sh <list> <dir>`, `tools/tab.mjs <dir>` |

(Rows that begin with `--` go after `node run.mjs`, with `--run`, `--seed` and `--out`. In `--s8` names: `x` exact edge, `p` necks closed, `wave` groups.)
