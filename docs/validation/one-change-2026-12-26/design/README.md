# The design's text for the one change: the joined lists (2026-12-26)

| file | holds |
|---|---|
| `fragments.json` | 170 replacements in `docs/ARCHITECTURE.md`, in the order of the file |
| `fragments-m0.json` | 76 replacements: `plat/docs/build/M0.md` 15, `plat/docs/build/M0-work.json` 53, `plat/packages/kernel/API.md` 8 |
| `names.md` | the names that come with the change, those that leave, and the ones to rule |
| `brief.md` | what the lists were written and checked by |

An id's letter is its part: A rivers, sites, first walls; B main roads, later walls, side streets; C quarters and the block
cutter; D the kernel and the build plan; E mended or added while joining. The numbers 81 and up came with the second reading.
Every verdict rests on reading the source and the tables; no test and no build was run.

## 1. What the lists change, by section

- **§1.1, §4.2 S2, D-2** (A-01, A-04 to A-07, A-24): a CITY draws one wall or two, their growth and the share of land outside.
- **§2.2, §2.5, §3.1 to §3.4, §3.6, §3.10** (D, C-02 to C-04): two doors for new edges; the planned sub-division: read, cut on
  a copy, proved, written once; the seed clip is one cut; `minEdge` holds in an arena, a region's ring is a value; three new warnings.
- **§3.7, §13.1** (D-13 to D-19, D-21 to D-25): one region engine, one exact pass, nothing attracted; the road edge read from a
  plain record and its necks closed; the oracles judge every region strictly.
- **§4.1** (C-05 to C-07): S8 runs eagerly, by groups of districts that share no corner; S6 writes a ribbon town's loose rings.
- **§4.2 S1** (A-02, A-03): a river widens gradually; a water's thin tip at the arena's edge is cut square.
- **§4.2 S3** (A-08 to A-20, A-25, A-82, E-01 to E-04): the land's factor on every edge; twelve directions; a pick keeps its
  radius; a river that stops the walls, its quay and the bridge's one gate; the rounded boundary; gates 100 m apart; courses
  laid again and joined; the wall laid as one course, the plain trace where none holds.
- **§4.3** (B-01 to B-07, B-82): forks at a gate, a shared point where routes meet, where a road out ends and how it leaves the map.
- **§4.4 S5a** (B-08 to B-21, B-81, E-06): `T` made once anew; later boundaries; the ribbon with unequal suburbs, rows along the
  wall and loose clusters; two walls that share a line; a bounding river's side.
- **§4.4 S5b to S5d, regimes** (B-22 to B-31, B-84, B-85, C-08): spacing of new roads, forked roads outside, distances from a
  wall's foot; given lanes, no hooking back, where a street is cut, a ribbon's top-up.
- **§4.5** (C-09 to C-17): a ribbon town's outline, the count inside the last wall alone, seats of the seeds, merges and scraps,
  a district's place in the town.
- **§4.6** (C-18 to C-38, C-81, C-82, C-84): planned on a copy and written once, the floor of a child, the ladder's last cuts, the
  rung `commit`, a kerb in several parts, a refused spine; `cut.flattenM` 1.6 m, `cut.arc.frontageFactor` 1.75.
- **§4.7** (C-39 to C-44): the plot depths as shipped. **§4.8, §4.11, §4.12, §14, II.5** (B-32, C-45, C-46, C-55 to C-58): follow.
- **§5.2, §6.1, §6.3** (A-21, A-22, B-33, B-34, C-47, C-85, C-86, E-07, E-08): F-WALL, F-ROUTE, F-CUT; three stream rows; the keys
  of S8's lanes, portals and blocks hang on the face of the cutting tree.
- **§12.4, §12.7** (B-35, B-36, B-83, D-82): what is computed where; no figure moved.
- **§13.2, §13.5** (A-23, A-81, A-83, C-48 to C-54, C-83): the tests on those rules; T / Y share and dead ends gate from M1; the
  fillet share is 0.464 ± 0.05.
- **Registers** (C-01, C-59, D-26, E-05): the rows that repeat a rule.
- **M0.md, M0-work.json** (C-60 to C-72, C-87 to C-96, D-27 to D-60, D-84, E-11 to E-20): the same rules in the items' words; the
  three run items after M-1 record or confirm and write no table.
- **API.md** (D-61 to D-67, D-83): the 24 new names, the second door, the counts of Appendix B.

## 2. How the parts were joined

No two parts replaced the same words, and no two stand closer than whole phrases. Where they met on a rule, W settled it:

1. **Which search gives the gate routes** (A-13, B-82, and old words of §4.2 S3 (4), (5)): `wayIn` in siting/routes.ts searches
   twelve directions; the plaza's tree is S4's. E-01 and E-02 mend the old words.
2. **What a stage outside the walls reads** (A-14 said `T`, B-14 a field of its own): `ribbonField` in growth/mainRoads.ts; A-14
   now points to §4.4 S5a.
3. **The ratio `a`** (B-08 against §4.4's list): every walled stage reads the first stage's `a`; E-06 says so beside the 1.8.
4. **The cell of the waterfront share** had two names in one paragraph: `gateLaw.waterfrontShare`, as in walls.json, everywhere.
5. **The 40 m of the trace** (A-20, A-81), **the reduced gate count** (A-09, A-12, A-83, B-22), **the share outside a CITY's walls**
   (A-05, A-06, C-54) and **the road edge S8 plans on** (C-20, C-31, D-15) are said alike; one home each, the others point there.
6. **The run items** (C-91 to C-96 against their own titles, tests and checkers): C-0780; E-11 to E-20 make them agree.
7. Said more plainly after reading in place: A-12, A-17 (the price on turns), B-04, B-05, B-14 (which row goes first).

## 3. How to apply

    python3 tools/session/apply_fragments.py <this folder>/fragments.json <this folder>/fragments-m0.json          # reads only
    python3 tools/session/apply_fragments.py <this folder>/fragments.json <this folder>/fragments-m0.json --write

Tried on a fresh copy of the text as it stands after the merge of the two lines: 246 replacements, 0 failures, M0-work.json parses.
On the working line of today D-65 and D-67 (API.md) do not find their words: they need the region engine's landing first, whose
text the merged copy holds; the other 244 apply. Apply all or none: the parts point to one another. The content scan of the new
texts, of the grounds and of names.md: 0 hits. The `old` of C-01 holds a reviewer's name, for that word leaves the design by it. Afterwards: the validator of M0-work.json and a pass over line references.

## 4. What is later, by round

| round | sentences it will touch |
|---|---|
| M0-c-04 S17, main roads side by side | §4.2 S3 (7) *Joined* (A-17); §4.3 *Result* (B-07); §4.4 S5b: where a road starts and ends, the rule of one vertex, "to the frame at its bearing", "the existing arterials all continue to the frame" (B-24, B-84); §4.5 the outline (C-11); names.md, `MainRoad.to` |
| M0-c-04 S23, walls that come near | §4.2 S3 (6) "both walls stand on one line at the river" (A-14); §4.4 S5a *Two walls* (B-15), the ribbon (B-14); §4.5 the outline (C-11) |
| M0-c-01 S21, the square on dry ground, roads over a bounding river | §4.2 S3 (4) *The river that stops a wall* (A-12); §4.4 S5a at such a river, S5b's candidates (B-11, B-20, B-24); §4.5 the water beyond a chord (C-11) |
| M0-c-02 S20, the wall's own line | §4.2 S3 (9) the points, the price of standing off, what is reported (A-19); §4.4 *Trace* (2), (3) (B-17, B-18) |
| M0-e-04 S9, S10, quarters outside and inside | §4.4 rows, clusters, the ribbon's row (B-14, B-31); §4.5 *Outside the last wall*, *Merges and scraps*, the seeds, the count (C-15); M0.md §1 (e), M0-e-04 and M0-e-06 (D-56 to D-59) |
| M0-c-05 S11, S12, side streets, undivided faces | §4.4 S5c (B-26 to B-29); §4.6 the faces S8 starts from, step 11 (C-18, C-35) |
| M0-e-03 S6, what is left of the rivers | §4.2 S1 (3), (8) (A-02, A-03); §4.4 *Water and the waterfront* (B-19 to B-21) |
| M0-b-03 S14, the longest blocks | §4.6 steps 1 and 8, §13.5 blocks, §4.7's 5 % sentence (C-44); M0.md §2 and M0-b-03: a length limit of 160 m (D-33, D-51) |
| M0-a-09 S23 with M0-a-08 S9, one kerb for both stages | §3.7 *The kerb*, §13.1, §13.2 S8 = S9, M0-a-08 and M0-a-09 (D-15, D-24, D-45, D-48) |
| M0-a-07 S6, what the loader proves and refuses | §3.4 *A planned sub-division* (D-09, D-34) |
| M0-a-05 S24, M0-a-06 S15 | §3.4 *The doors*, §3.6, §3.10, §2.2 rule 3 (D-08, D-12, D-20, D-23) |

## 5. Doubts for the managing session

**RULED (J913): every proposal below is taken as it stands**, with these words more. On 2: the bar is 8 s for S8 at CITY on the cloud machine (J827's switch); the 20 ms stay the aim and are called out of reach by today's design. On 5, 9, 23 and 24: child HU's round (M0-a-09 S23 with M0-a-08 S9) reads them, counts 23 and 24 on the towns of its census, and writes what it finds into its own sentences. On 8 and 16: with the sentences of M0-c-04 S23 and M0-c-01 S21, at their landing. On 28: with M0-b-03 S14's. On 25: a test when the working line is merged into the integration tree. On 3, 6, 7, 26, 27, 29, 31, 32: class 3, one pass on the last tree (the end-of-phase batch). On 30: the better names of names.md section 3 (`laterBank`, `clearOf`, `betweenWalls`, `sharedWall`, `crossingWidth`, `nearestEnd`) are put in by one script on the last tree, when no round writes in those files any more; the names that leave the index of packages/layout and the testkit's four are accepted. On 10, 11, 12, 13, 15, 20, 22: M1.

**Bars**

1. §1.1 criterion of "walls, gates, castle", §13.5, §15 O8 (e), §16 M1: a walled share of about 0.9 names no rung, and a drawn CITY
   has 0.55 to 0.75. *Proposal:* at CITY read it on the preset with the fixed shares alone.
2. §12.4 row S8 (20 ms), §4.4 and §16 M0 (c) (100 ms): S8 takes seconds at CITY, and the ruled bar of 8 s stands nowhere in the
   design. *Proposal:* write the ruled bar beside the 20 ms, which stays the aim.
3. §12.4 row S2 / S3: no word of the new searches (courses, joining, the bridge's road, the rounding). *Proposal:* measure, then write.
4. §13.2 T47-1, §16 M0 (e), M0.md (e): 90 % of gate wards below the median is missed on one relief (35 of 39). *Proposal:* keep the
   bar and list the miss as known until M0-e-04 S9 and S10 stand.
5. §4.6, §13.2, M0-c-06: S8 = S9 stands as Hausdorff 0, while the harness fails a block only beyond 2 · √2 · `attractCm` and reports
   the exact share. *Proposal:* keep 0 as the bar with M0-a-09 S23, the wider one until then, said in M0-c-06.
6. §4.6 step 8, M0-b-03, M0-b-04: six kernel calls hold trivially, since a try on the copy is none. *Proposal:* a bound on tries a
   face, set from a measured run.
7. §3.7 the miss rule, §12.4, M0.md §1 (a), (b), M0-b-03: `splitFace` per bent cut is timed, though S8 calls it in the last resort
   alone. *Proposal:* time the planned cut and the load of a record in its place.
8. §13.2 has no bar for rows, clusters, shared walls and forked roads; tests alone hold them. *Proposal:* one line with M0-c-04 S23.
9. §3.7 *Oracles*: the design caps the necks in every run, the bench's fuzz bar only counts them. *Proposal:* the bench takes the cap.

**Rules**

10. §4.4 regimes: 1.8 for the walled rings has no reader (E-06 says so). *Proposal:* keep the cell until M1 and rule it there.
11. §4.2 S3 (4), the harbour pick: its bearing is the least-cost way out, and "its gate route's inward part is `L*`'s own prefix"
    cannot hold once gate routes run over twelve directions. No harbour is built. *Proposal:* let it follow its radius as other
    picks do, and say "runs to that node" for the prefix.
12. §4.2 S3 (4) *Closed arcs*: the approachable share calls only a sea or lake shore priced already; a bounding river's front would
    be reduced twice. *Proposal:* add the river there when closed arcs are built.
13. §4.4 *Water and the waterfront*: the default `open` and "a water gate at every quay access" stand beside a river side that is
    walled with the bridge's gate alone. *Proposal:* the `waterfront` row holds for coasts and rivers that do not bound; say it at M1.
14. §4.4 S5b, B-22: only a bounding river's reduction is read today, the sea's and a lake's not. *Proposal:* leave the full rule.
15. §4.4 S5b: F-ROUTE's extra-bridge rung is named, while later roads take no new deck at M0 (C-0244). *Proposal:* leave it for M1.
16. §4.4 S5a, B-11: a later stage's rounded edge may lie in the river's margin while its wall keeps to the bank; and a far bank that
    a bridge of up to 300 m reaches is the town's. *Proposal:* accept both; add the first with M0-c-01 S21.
17. §4.2 S3 (1): a centre at least 100 m from a bounding river has no source in the tree and is left out. *Proposal:* leave it out.
18. §4.2 S2: shares of TOWN and METROPOLIS are of buildings, CITY's draw is of land. *Proposal:* one measure for all three, land.
19. §4.2 S3 (2): a plaza of 4 to 6 vertices with compactness of at least 0.8, while a square has 0.785. *Proposal:* 5 or 6 vertices, as the tree makes.
20. §4.5 *Grower*: a "density-guided remainder" is placed by land alone at M0 (C-15 says so). *Proposal:* rule at M1.
21. §4.5 *Merges*: outside the wall they have no top (26 to 44 ha seen); a few small towns stay off the count or lack a gate ward.
    *Proposal:* M0-e-04 S9 and S10 decide.
22. §4.6 step 9: no table holds the lane length band, so no cut becomes `secondary`. *Proposal:* a row for the open list, M1.
23. §3.7: a neck in a ring of five corners stays open (C-0560 (3)). *Proposal:* rule with M0-a-09 S23.
24. §3.4: `tileRings` also refuses a hole only the rounding makes, while the text calls each such refusal a caller's bug.
    *Proposal:* let the sentence except it.
25. §3.4 *The doors*, D-08: that `loadSubdivision` writes the `shape` row holds on the working line and not yet in the tree of the one
    change. *Proposal:* a test at the merge.

**Names and records**

26. Old sentences write `wall.barrierReachM` and `wall.smoothPasses`; the cells stand in the row `trace` of walls.json. The source's
    comments say `wall.` too. *Proposal:* one pass by script over both.
27. M0-b-05a, M0-b-05b, M0-c-07a still own the tables they no longer write, and M0-s-02 hands them over; M0-b-05 and M0-c-07 still
    describe the writer. C-0780 (8) keeps the chain. *Proposal:* leave `owns`; one sentence on it in M0.md §2.
28. M0-work.json M0-b-03: "each district's S8 transaction" in its builds and tests is the last resort, S8 writes groups.
    *Proposal:* mend it with S14's round.
29. API.md: 54 of 99 line references no longer meet their line. *Proposal:* a pass by script when the tree stands still.
30. names.md: the index of packages/layout loses seven names and gains one without a ruling, the testkit's four are on no list, and
    six names carry a better proposal. *Proposal:* rule section 3 there in one row.
31. interior.json: `settings.deepFactor` is 2 and read by nothing, the code uses 0.6; granularity.json tags our own two-thirds step
    as a fit. *Proposal:* both cells in M0-s-02's next round.
32. Head comments of arr/tileRings.ts and faces/loadSubdivision.ts quote §3.4's old words, and arr/necks.ts says that the index does
    not export it. *Proposal:* mend them when this lands.
