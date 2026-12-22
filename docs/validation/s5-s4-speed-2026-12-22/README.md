# How fast can the walls, the main roads and the street growth be made? (child FA, 2026-12-22)

> **Correction, 2026-12-22, 21:30 (UTC).** The first version of this page said that in the faster-still form "the wall's edges move by centimetres". **That was false.** I had compared counts and widths, not places.
> - With only the *strips* cut exactly, a town's first wall stays. The second wall, which is drawn against the first one's strip, moves by a few tenths of a metre in ten of 172 towns, and by 6.8 m in one. The strip's edge stays within 36 cm but for 41 of about 130 000 points, once a fault of today's code is repaired (section 4a).
> - With the wall's *repair* cut exactly too, **the walls themselves move in 34 of 50 further hill towns and 17 of 48 river towns, by up to 19 m.** That form is taken out of the proposal.
>
> The "same map" column is not touched by this: that map is identical.

## 1. For the owner

**Much faster, and most of it without changing the map at all.** These are the steps that draw the town walls, the main roads and the
way the town grows outward. Times are on the test machine, and for these steps alone (the town's other steps
are not in them; the worst hill town needs about another half minute for those):

| | today | faster, the same map | faster still, **another map**: waits for the owner's yes |
|---|---|---|---|
| a town on flat land | 3.7 seconds | **1.5 seconds** | **1.2 seconds** |
| a town in the hills | 30 seconds | **3.5 seconds** | **1.9 seconds** |
| the worst hill town we have | over 2 minutes | **12 seconds** | **4.5 seconds** |

**What was wrong.** To draw the strip of open ground along a wall, the program built a small throw-away map and put the strip's
edges into it one at a time, and after each one it walked round everything again. In the hills the wall often needs a repair, and the repair
did this thousands of times. Now it looks once, at the end.

**What changes in the map.** In the first step, nothing: 38 test towns came out exactly the same. The last column is another map: the walls of many hill and river towns run elsewhere, by up to 19 m, and by
their figures are not worse, only different. Gates stay where they are.

**The rule for such changes** is the owner's, in their words: "This level of difference is fine as long as it remains close to this small unless you have guarantee you can match the difference without adding more time to draw speed".
And a few centimetres at a wall do not stay a few centimetres everywhere: the managing session measured that they make the cutting of the blocks lay out 43 % and 34 % of the back-street blocks differently in two small towns.
The owner has since said yes to the back streets being laid out anew one time. That yes is not for walls.

**What it costs.** Two batches of small edits and up to four larger pieces of work. The first batch (five edits) is already being built.

**What is not possible.** A tenth of a second. On flat land these steps still need more than one second here, and I would guess a third to a half of a second on
a Mac. That last figure is an estimate; nobody has measured it.

**What I advise.** Take the first step for all of it. Take the exact strips with the one change of the back streets. Leave the wall's repair as it is, unless you say that the walls of hill and river towns
may be drawn anew one time too: `wall-question.md` shows what that would look like. A flat town's walls would not move.

**A fault found on the way.** In 31 of the 172 towns tried, all of them small and very steep, the strip beside the wall ends in a wrong straight line, up to 279 m long. A repair of a few lines removed it in all of them (`corridor-repair.md`).

---

## 2. The table

Production bundle, one process at a time, nothing else running, a fresh process a run, three runs, four forms in turn: median (least –
most), in **ms**. MEASURED on the cloud box, one-minute load 1.0 – 2.0, which is the run itself. `measured/timeall.txt`, `proto/sumall.py`.
*Same map* = form N. *Exact strips* = N with the setback lines and corridors cut exactly. *Exact strips and repair* = the wall's 40 m repair too.

| town (CITY) | step | today | faster kernel engine and readings, same map (N) | exact strips (`lc`) | exact strips and repair (`1`) |
|---|---|---|---|---|---|
| **fusion 3** | S3's wall | 1 611 (1 579 – 1 907) | 633 (614 – 687) | 355 (303 – 383) | 330 (309 – 388) |
| flat | S4 | 334 (328 – 367) | 164 (161 – 176) | 189 (185 – 243) | 170 (163 – 176) |
| | S5a | 1 767 (1 717 – 2 127) | 592 (592 – 639) | 369 (305 – 393) | 346 (295 – 349) |
| | S5b | 727 (709 – 897) | 360 (335 – 495) | 364 (348 – 468) | 357 (327 – 382) |
| | S5c | 364 (302 – 375) | 339 (337 – 384) | 333 (325 – 398) | 320 (309 – 341) |
| | S5d | 546 (537 – 661) | 49 (47 – 49) | 47 (43 – 54) | 45 (41 – 48) |
| | **S5 whole** | **3 406** (3 284 – 4 069) | **1 348** (1 323 – 1 578) | **1 095** (1 058 – 1 328) | **1 050** (1 011 – 1 126) |
| **integrated 4** | S3's wall | 1 571 (1 506 – 1 826) | 605 (553 – 610) | 317 (305 – 348) | 309 (287 – 314) |
| flat | S4 | 363 (342 – 401) | 199 (173 – 201) | 205 (187 – 217) | 190 (189 – 208) |
| | S5a | 1 980 (1 842 – 2 056) | 592 (568 – 593) | 303 (291 – 344) | 322 (322 – 332) |
| | S5b | 710 (668 – 741) | 357 (339 – 376) | 375 (370 – 394) | 362 (338 – 379) |
| | S5c | 233 (224 – 237) | 233 (205 – 262) | 249 (239 – 259) | 238 (220 – 295) |
| | S5d | 497 (478 – 555) | 47 (44 – 50) | 48 (47 – 54) | 51 (47 – 52) |
| | **S5 whole** | **3 433** (3 235 – 3 586) | **1 242** (1 191 – 1 264) | **985** (956 – 1 063) | **984** (965 – 1 043) |
| **relief-60 seed 2** | S3's wall | 20 954 (19 425 – 21 488) | 2 544 (2 544 – 2 695) | 2 478 (2 256 – 2 539) | 787 (765 – 856) |
| hills | S4 | 458 (455 – 527) | 264 (227 – 301) | 245 (243 – 297) | 288 (267 – 309) |
| | S5a | 28 076 (27 000 – 30 533) | 2 623 (2 409 – 2 715) | 2 330 (2 281 – 2 401) | 840 (762 – 908) |
| | S5b | 833 (723 – 899) | 324 (324 – 358) | 346 (338 – 351) | 397 (354 – 424) |
| | S5c | 273 (270 – 317) | 255 (244 – 268) | 271 (268 – 271) | 298 (285 – 322) |
| | S5d | 958 (900 – 1 011) | 42 (39 – 44) | 43 (39 – 44) | 44 (38 – 46) |
| | **S5 whole** | **30 027** (29 073 – 32 725) | **3 253** (3 088 – 3 335) | **2 997** (2 939 – 3 075) | **1 581** (1 465 – 1 718) |
| **relief-60 seed 1** | S3's wall | 2 102 (2 007 – 2 282) | 937 (907 – 1 094) | 681 (605 – 714) | 645 (606 – 652) |
| hills, the worst | S4 | 769 (742 – 805) | 450 (442 – 476) | 469 (421 – 515) | 425 (422 – 451) |
| | S5a | 125 549 (118 398 – 137 988) | 10 071 (9 944 – 10 700) | 9 869 (9 458 – 10 493) | 2 755 (2 739 – 3 056) |
| | S5b | 1 541 (1 481 – 1 632) | 872 (770 – 903) | 861 (835 – 874) | 782 (753 – 817) |
| | S5c | 313 (303 – 320) | 307 (296 – 337) | 320 (311 – 334) | 298 (298 – 320) |
| | S5d | 1 504 (1 485 – 2 013) | 214 (185 – 218) | 211 (207 – 252) | 194 (187 – 206) |
| | **S5 whole** | **128 854** (121 787 – 141 979) | **11 489** (11 225 – 12 184) | **11 331** (10 835 – 11 941) | **4 053** (4 004 – 4 425) |

- **S5c is not faster.** A proposal costs 0.6 – 0.9 ms and none of the changes touches what it spends that on.
- *Warm* (the fourth to sixth town in one process, fusion 3, the middle one; `measured/warm.txt`): S5 0.89 s in N and 0.69 s with the exact strips; S4 0.10 s in both; S3's wall 0.36 and 0.17 s.
- The box drifts by 10 – 20 %: part A's own runs, two hours earlier, gave S5 3 370 where this set gives 3 406, and S5a of relief-60 seed 1 116 s where this gives 126 s. Compare along a row, not between sets.

## 3. What was changed, and where the gain comes from

1. **The scratch overlay** (M0-a-03, a-05, a-08): a one-level index for an arena that is thrown away; no re-walk of the faces after each segment; the
   faces read once at the end. This is the whole gain in the hills. Growth law before: segments × ring.
2. **`insertChain` over empty ground** (a-05): one query shows that nothing is near, and the segment is written. About fifty queries a segment before.
   S4 and S5b gain by it. The router's five passes are not touched.
3. **The departure check** (c-02): a grid over the ring's sides, and samples passed over that a neighbour's distance already clears.
4. **Plain readings** (a-13, c-01, c-04, c-05): kept areas in the simplifier, one level set a field, crossings by rows, S5d's cells from one list.
5. **The exact cut** (a-08 line 2, c-02 lines 4 and 5): strips, corridors and the repair as one arrangement on plain arrays. **The map moves.**

**Of child EY's two S5 prototypes I use both, one of them changed** (`s8-plan-first-2026-12-22/part-c-for-FA.md`):
- *S5d's face list*: EY's, taken over. My own sweep left S5d at 180 – 220 ms, EY's at 49 – 61 ms on the same town, with the same roots.
- *The exact union*: EY's `region2`, with its two all-pairs scans put on grids; 2 000 random regions cut alike. EY puts it in the place of `unionParts` for every
  buffer. I use it only where the rings are the input of a later insertion, so `buffer`'s other callers do not move, and I add the ladder below it.
- EY's rounds 1, 2 and 7 (its `rounds.md`) are the same work as mine on a-08, c-05 and c-02 / c-04. **Bind one set, not both.**

## 4. The map

**Form N is today's map.** Every stage root S1 – S5, the records and the run's report are equal on 38 towns: fusion 3 and integrated 4 at CITY,
fusion 1 – 8 and integrated 1 – 8 and twenty site towns (relief-60, relief-3000, seeds 1 – 10) at the test size; also relief-60 seeds 1 and 2 at CITY, and S8's root on fusion 3 at CITY.

**The exact forms are a declared shift, and the repair is ruled OUT.** Counts of detail, pooled against form N (which is today's map). `lc` is the exact strips, `1` the strips and the repair. In per cent; `lc` / `1`:

| row of detail | 50 further hill towns, S1 – S5 | 80 further flat and river towns, S1 – S5 | 39 towns, the whole pipeline |
|---|---|---|---|
| wall vertices (no tower is built on this tree) | +0.08 / −0.12 | −0.05 / +0.11 | +0.13 / +0.63 |
| gates | 0 / 0 | 0 / 0 | 0 / 0 |
| main ways, secondaries | 0 / +1 way in one town | 0 / 0 | +1 way in one town / +3 ways in two towns |
| way vertices | +0.03 / 0.00 | 0.00 / +0.02 | +0.07 / +0.12 |
| junctions | 0 / +0.26 | 0 / 0 | +0.36 / +0.90 |
| districts | – | – | +1.36 / +2.61 |
| blocks | – | – | −0.10 / −0.64 |
| lanes, their vertices | – | – | +0.32, +0.20 / −0.69, −0.83 |
| sharp lane bends | – | – | +10 of 588 / −17 of 588 (root of the summed squares of the towns' own changes: ± 18, ± 27) |
| *setback-line vertices* | *−3.58 / −4.49* | *−3.66 / −3.61* | *−3.90 / −3.94* |

- **One row falls by more than 2 %: the points of the setback line**, a row J827's list does not name. The points lost are the overlay's wobble: section 4a says where the lines lie.
- The refuter's 52 further towns: `lc` moves no way, gate or junction; `1` loses a secondary in two towns, so over all 221 towns that row stands at 209 → 211.
- **Two CITY towns through the whole pipeline** (fusion 3, integrated 4; `lc`, `measured/city-full-*.jsonl`): wall vertices, gates, ways, secondaries, junctions and districts 0; way vertices +0.06; blocks +0.46; lanes +0.40, their vertices +0.56; sharp lane bends 152 → 145; setback points −3.98; no failed check.
- **Refusals (J264).** The 130 further towns: 0 refused in all three forms. Of the 40 towns of the whole pipeline today refuses one (relief-3000 seed 1: "(wall, enceinte:2) branches"), and so does every form.
  On the way the exact form refused two towns; a second try lays both (relief-3000 seeds 5 and 26: section 5). The refuter's 52 further towns: 0 refused, 0 failed checks in all three forms.
- **Checks** on every town of these sets, all passed: the whole arena and its index, faces tiling the ground to the unit, walls closed and simple, gates on their wall.
- No stage here uses workers, so the worker count does not enter.

**The repository's own tests on the prototype tree (form N), property runs set to 100**: insert step 3 – 5, warp, arr's booleans and buffers, index, siting, backbone, enceinte and growth pass. Three files
report failure on the prototype and report the same on today's tree at this strength: `bfuzz`, `tx/oracle` (each counts a rare event that 100 runs do not reach) and `s5seeds` (its unreduced
groups are empty). `index/fuzz` counts a random event against a floor of 128 and misses it now and then: on fresh seeds 0 of 6 runs on the prototype, 1 of 6 on today's tree. **Not run: the other kernel folders, the gate, the full property strength.**

## 4a. Where the exact strips lie

Measured after the refuter, with each road's corridor listed once (the repair of `corridor-repair.md`) in both forms, 172 towns.
- **41 of about 130 000 points of today's lines lie farther than 35.6 cm from the exact lines**, the farthest 1.83 m; relief-3000 seed 26, whose second wall is another wall, is left out. Without the corridor repair it was 414 points on the hill set alone, up to 10.9 m.
  By class (`measured/strips-far-classes.txt`): 18 at the edge of a road, both points at their width, where the line ends at a slightly other place of a slanting edge; 14 where today's line is 15 cm to 59 cm off its width and the exact one within 2 cm: a repair;
  5 elsewhere with both at their width; 4 where neither is exact (relief-3000 seed 35, three points; relief-60 seed 31), the exact line 22 to 26 cm off. I did not look further into those four.
- **No first wall moves.** Second walls are traced against the first one's lines and move by up to 0.3 m in eight towns, 0.4 m on relief-3000 seed 20, 0.6 m on seed 27, 6.8 m on seed 26.
- Away from every road, 97 to 99 % of the exact points lie within 3 cm of the stated width, against 93 to 96 % today; the rest stand at water, the frame or another line (`measured/offroad.txt`).
- The largest excess, 7.8 m today and 14.4 m in the exact form, is one fault of today's code: the straight chord of `corridor-repair.md`. With the repair the farthest point stands 0.2 m beyond its width on those two towns.

## 5. What the trial found besides

1. **Each main road is handed to the strips twice** (Q244): `corridor-repair.md`.
2. **A lawful town can be refused because the insertion moves the wall** (Q239), latent today. The wall is traced to within a centimetre of its 40 m band, and the insertion may then move a side by up to 73.5 cm.
   relief-3000 seed 26 is refused as soon as an older line lies a few centimetres elsewhere. A second trace in the band less 74 cm lays it. The prototype does this in form N too: it changes no town that today lays. S3's trace takes the same check and has no second try.
3. **A centimetre at the repaired outline moves a hill town's wall by up to 17 m** (Q246), in today's code: `wall-question.md`. So whatever changes under `buffer` or `booleans` must leave `rungs.ts` on today's overlay, or the walls move.
4. **My first form of the faster re-walk was wrong, and 38 identical towns did not show it.** The item's own test did (round S16, line 7). My clear-ground edit was wrong too, in the work it charges; the refuter's fuzz showed it. Equal towns are not enough for a kernel round; its pins are.
5. No trim or prune was refused at its commit (`PruneRecord.refused` empty) in 54 CITY towns: fusion, integrated, river and relief-3000 seeds 1 to 12, relief-60 seeds 1 to 6.

## 6. The kernel's own share

The engine that carries most of what was left is **the scratch overlay**, and stage S6 pays for it too. One run each, by profile, or the medians above:

| | today | N | its overlay, today → N |
|---|---|---|---|
| S3's wall, fusion 3 / relief-60 2 | 1.61 / 20.95 s | 0.63 / 2.54 s | 1.25 / 17.2 s → not split again |
| S4 | 0.33 – 0.77 s | 0.16 – 0.45 s | none: the gain is the empty-ground insertion |
| S5, fusion 3 / relief-60 2 | 3.41 / 30.0 s | 1.35 / 3.25 s | 1.28 / 21.3 s → not split again |
| **S6, integrated 4** | **5.29 s** (5.03 – 5.78) | **0.69 s** (0.65 – 0.74) | **4.20 → 0.17 s** |
| S6, relief-60 1 | 9.59 s (9.54 – 11.66) | 0.92 s (0.92 – 0.95) | not split |
| S6, fusion 3 | 0.77 s | 0.47 s | none to begin with |
| S8, fusion 3 (one run each) | 73.6 s | 71.9 s | no gain to speak of: S8 is EY's |
| S9 | not built on this tree | – | a commit there that buffers will gain in the same way; no figure |

The owners: **M0-a-08** (the overlay), with **M0-a-03** (its index) and **M0-a-05** (the insertion). ET's index round is for the living arena and stays useful: S5c and S6 write into it.
**Outside my subject:** relief-60 seed 1 spends 21 – 26 s in S1 and 8 – 9 s more in S3 outside the wall, in every form. Nobody's round covers that as far as I know.

## 7. The floor

With the exact strips (`lc`), one thread, cold, flat towns: S4 + S5 = **1.28 / 1.19 s** (fusion 3 / integrated 4), today 3.74 / 3.80 s. In the same map (N) 1.51 / 1.44 s. Warm, fusion 3: 0.99 s in N, 0.79 s with the exact strips.
In the hills: relief-60 seed 2 3.24 s (today 30.5), seed 1 11.8 s (today 129.6).
With EY's S8 beside it (2.21 / 2.80 s cold, 1.72 / 2.23 s warm, its README): **about 3.5 / 4.0 s cold**, about 2.5 s warm on fusion 3. The two were measured apart; nobody has run them in one bundle.

What stands before 100 ms, S5 with the exact strips on fusion 3 (one profile run, 1 083 ms):

| | share |
|---|---|
| plain geometry (routes and level sets of the main roads, the wall's trace and smoothing, the strips) | 51 % |
| writing chains into the arena | 28 % |
| the rest of the commits (checks, digests, registers) | 14 % |
| the collector, index reads, key look-ups | 7 % |

No single cause is left. S5c alone (300 ms, 370 proposals) is three times the goal. **100 ms is out of reach by these means.**

**Mac (ESTIMATED at the ledger's ≤ 3 ×, not measured):** S4 + S5 at best 0.43 s cold and 0.26 s warm; with EY's S8 at best 1.2 – 1.3 s cold.

## 8. The rounds, as ruled

| what | where | map |
|---|---|---|
| BATCH 4: M0-c-05, M0-a-13, M0-c-01 (three edits) | `batch-4.md`, `batch-4.patch`; in build. Proof on 932b63b9: S1 – S8 equal on 39 towns, three of them CITY | same |
| BATCH 5: M0-c-02, M0-c-04 (four edits) | `batch-5.md`; waits for M0-c-02 S7 and S8, M0-c-04 S7 | same |
| M0-a-05 S22: sixteen edges at once; clear ground | `spec-M0-a-05-S22.json`; after S18 | same |
| M0-c-02 S9: the exact strips, one line in the dark, one the switch | `spec-M0-c-02-S9.json`; on M0-a-08's engine, after M0-c-02 S8 | the one change |
| One corridor a road; the second trace | `corridor-repair.md`; M0-c-02 S8 (child FF) | a repair |
| WAITING: the faster scratch overlay (M0-a-03 S3, M0-a-08 S7 line 1, M0-a-05's old line 3) | `spec-M0-a-03-S3.json`, `spec-M0-a-08-S7.json`, `held/`. The way for hill towns if their walls stay: S5 30.0 → 3.3 s and 128.9 → 11.5 s | same |
| OUT: the exact repair (M0-c-02's old line 5) | `wall-question.md` | walls |

M0-a-08 S7's line 2 is superseded: the exact engine is child ER's, one for the whole kernel. The first drafts of the lines now in the batches are in `rounds/superseded/`. The amendment draft's sentence (a) is ER's to settle with the engine: §3.7 says today that
no second geometry engine ships, and that clause has to change with it.

**Left out, and why.** Faster weights in the route solver (M0-c-03, in the patch, about 10 ms): too small for a round. S5c: no change found that keeps the map. A second thread in S5: not tried.

## 9. What I decided

- The prototype is a patch on the real packages, not a separate program, so that the repository's tests could judge it.
- The first aim was the same map; the exact forms are switches on top (`FA_PLAIN`), so each can be taken or left.
- Both hill towns stand in the table beside the flat ones, because that is where the time was.

## 10. The refuter, and what is not shown

`review.md`: seven findings on batch 4 and twelve on the rest. Folded in: all of batch 4's; 1 (the entry of M0-a-05), 2 (warm runs made again), 3 (page one), 4 (section 4a), 5 (CITY rows; how the bands are taken), 6, 7 (section 5), 8 and 9 (batch 5), 10, 11, 12 (section 4).
Not folded: that stage 1's trace has no second try is said in section 5 and left to M0-c-02 S8.

Not shown: the exact form in the full property strength of the repository's tests; any figure on a Mac; the exact strips on ER's engine (these figures are on my own copy of EY's region cut); S9, which this tree does not have.

## 11. The one question left, for the owner

**May the walls of hill and river towns be drawn anew one time too?** My advice: yes, if a picture of the six towns looks as harmless as its figures (length and area within a quarter of one per cent, as many corners, the gates where they were), because the present course is
no more right than the new one: a centimetre upstream already moves it. If no, the faster overlay gives the hills most of the gain with the same walls.
