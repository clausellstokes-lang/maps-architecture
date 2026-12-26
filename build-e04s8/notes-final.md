
## Hardening round S8 (lane `build/M0-e-04-fix-s8`, 2026-12-25 and 26): the land outside the last wall (LINES 1 and 2; Q217's wards, J879 (3)); Q305 counted

The session's hardening round S8 of the item, a leg of the merged round on M0-c-04 S10's tree, with a loan from M0-x-04 of
`pipeline/base.ts` and `test/pipeline/base/run.test.ts`. Choices row **C-0791**, CLEAN-ROOM row L-1331. Scratch:
`/home/user/maps-scratch/waves/build-e04s8/` (`probe/six.mts`, S1 to S6 of one town and what S6 made of it, read from the arena;
`probe/mut.py`; `census-final`, `census-base`; `near/`, `six/`). The reader's build (`reader-build.diff`, `edits.md`) stayed shut.

| line | outcome | the change | the pins (`ribbon.test.ts` unless named) | mutants, each red |
|---|---|---|---|---|
| 1: the perimeter | fixed | `S6Input.ribbon`: the offset is 0, the ring is the boundary itself | 'the boundary itself …' (no overlay, no buffer), 'the same boundary round no ribbon …'; `ribbon-towns.test.ts` seed 1 (area, open strip, no scrap), the grown ribbon; `q133.test.ts` (eight cities) | 0 for every town; the 50 m kept (made ground, real town); the mark lost in the top-up; the mark not read, or always set (`run.test.ts`); collinear vertices kept |
| 1: a ring that is none | fixed (not in the entry, N-s8-1) | `regionRing`: with no offset an unlawful boundary gives its region's outline or is refused | 'with no offset a boundary that is no simple ring …'; `collinear-chain.test.ts` (testkit) | returned as it is; no region read; one lobe kept; crossing lobes passed |
| 1: loose groups | built | `S6Input.loose`: each ring a closed chain of the hinterland's role; `grow`'s `alone`: no merge across a street there; `landLeftUnder` reads the rings | 'two loose rings …', 'in a loose ring …'; `loose-check.test.ts` | one hull; the rings left out; a street in a ring crossed; `alone` not handed; a ring in the count step; the soft check blind, or asking every ring |
| 1: slivers | fixed | `s6.json` `open.leastM2` 1 000; the parts by `compartments`; their faces the hinterland's in the one `setOwner`, `sideOf`, the tree; `S6Report.leftOpen` | 'a part under 1 000 m² …', 'two districts that meet across such a part …', 'a small part inside the wall …' | no rule; face by face; parts inside too; unowned; no side; the tree across one; claimable still |
| 2: the law inside the last wall | fixed | A, N_d, the band, the floor, the wards' limit and every seed read off the claimable faces inside the last of `walls`; `grow`'s `apart`; `S6Report.apart` | 'LINE 2' (8 cases), 'the districts beside N_d …' (4); `ribbon-towns.test.ts` seeds 1 and 3; `q217.test.ts`'s three towns | seeds over all; A over all; the stop held outside; the strips in the stop; in the count; moved by the count; a district into one; the wards of the whole; the first wall; apart with no wall; apart round no ribbon |
| 2: a feature outside | fixed | a point feature more than 1 m outside the last wall is not handed to the seeder and is named in `seedsDropped`, in the features' order | 'a bridgehead outside …'; the loan's two cases | taken over the wall; one on the line dropped; not named |
| 2: the scrap outside | fixed | `scrap.apartWidthM` 10; 20 at the wall's line; its own outline (`spurCm`) | 'the scraps outside the last wall' (2), 'a row of plots …' (the stage) | 20 m for a row (grower, stage); 10 m at the wall; a setback read as the wall; the lane counted, or counted once; the outline inside too |
| the loan | fixed | `baseS6Input` sets `ribbon` from the last boundary's own word | `run.test.ts` 'flat: S6's input …' | above |

46 mutants, 46 red. A first pass of 41 left four alive (parts inside the wall, a district into an apart one, the lane counted once; the
fourth, one hull, had died of a fault in the mutant), each closed by a pin of its own before the second.

**Decided where the text was silent, or against its letter.**
* *A loose ring's main road.* The text says the two sides of it end as two districts 'for it has no neighbour to go to'. The grower's floor merge does
  cross a street (S7 LINE 1), so they had one: each other. The rule is laid as the pin asks (`alone`). A ribbon's two sides still go together when
  small, as in the trial (three strips, three districts).
* *A bridgehead beside the wall.* 'Finds no face' holds only for one farther than 100 m from the walled land: the seeder takes the nearest face,
  and with the inside faces alone that lies across the wall. So a point outside the wall is not handed over. On the line it is.
* *A scrap in a loose ring* is one like any other: 'no apart district is under 1 000 m²' rules over 'every face in one is claimable'.
* *`ribbon` with no line in `walls`:* LINE 1 holds, LINE 2 and the scraps' rule do not (there is no last wall).
* The soft check's rings are pinned through S6's stage wrapped, for the base hands none over yet and its exports are frozen.

**N-s8-1 With no offset nothing checked the ring.** The offset's rungs refuse a ring that is no sum; an offset of 0 returned whatever S5 gave. M0-x-06's planted
rings (`collinear-chain.test.ts`, red on the base for its seeds' numbers) showed it: the ring given twice came back twice, a spike as a spike, where the base
committed the first and refused the second. Now the outcomes are the base's, kind by kind, on seeds 1165799859, 2191303060, 2708765650 and
3009257304: collinear, self-touching and coincident committed, zero-area refused `E_INVARIANT` (UNLAWFUL; REFUSE, as before: no user's door gives S6 a boundary). No lawful boundary
meets it.

**Every other town is byte-identical.** `town` 1 to 60, `cityRun` 1, 2, 4 and `growthRun` 1 to 3 told of no ribbon: every record, the turn log and the
digests of L0 to L2 equal on base and tree, 66 of 66 (`ab-base.txt`, `ab-tree.txt`).

**The refusal census (J264): 425 towns, base → round: 3 refused → the same 3.** `flat` 8, `river` 1 and `river` 8 at 240 ha, S5's
`E_SELF_INTERSECT`, before S6 and on both trees: LAWFUL input, OUR OWN INTERMEDIATE of S5, MAKE-IT-SUCCEED, S5's owner's. S6 refuses none.
The towns: 265 CITY towns (flat, river, relief-60, relief-3000, `coarse` among them), 70 at the test size, 87 with a frame of their own.

| 422 towns that reach S6 | base | round |
|---|---|---|
| districts within one of N_d | 421 (all districts) | 421 (those inside the last wall) |
| the one off | `river` 2 at the test size | the same: 4 for 6 (N-s8-4) |
| inside the last wall at CITY, median | 14 | 16 |
| land of the districts outside ÷ the last stage's land, CITY: least, median, most | median 1.63, most 2.77 | 0.94, 0.98, 1.08 |
| a perimeter that needed a buffer rung (S6 warnings) | 6 | 0 |
| a district on two sides of the last wall; land with no district; work limit met | 0; 0; 0 | 0; 0; 0 |
| least district outside | 9 m² | 1 012 m² |
| scraps left to the hinterland a town (`leftOpen`), median and most | — | 3 and 31, 0.57 ha at most in a town |

**The wards (the builder's one measurement).** Flat and relief-60 CITY 41 to 80, seeds nobody fitted on, at the drawn share: the wards'
median is below the walled town's on **79 of 80** (base 78 of 80), 4.2 against 13.0 ha; the 80 are within one of N_d inside (32 one
below, 26 even, 22 one above), with 7 to 17 districts outside, 11 at the median. The one miss is N-s8-5. Over all CITY towns: flat 73 of 73, river 66 of 66,
relief-60 84 of 87, relief-3000 35 of 39. No town is without a gate ward.

**A bridgehead withheld costs no gate its ward** (the session's question): on the 80 towns with a dropped bridge end, 154 ends stand outside the last
wall (8 of them within 100 m of it) and the wards standing are the limit's full number on every one; the two gates beside such an end that have no
ward (`relief60` 38 at the test size, `river` 10 at 300 ha) lost it to the limit, which keeps the smallest seats. A gate stands on the line and is never withheld.

**The session's rulings on this round (2026-12-25):** N-s8-2's land is accepted as it is; an unlawful boundary at offset 0 stays refused; the loose ring's
main road that parts it without a street merge is lawful while no town hands loose rings on; the bridgehead dropped beside the wall is lawful.

**What the seam of M0-e-06 meets** (its receipts and report, the session's): `apart` for the two bars; for the containment the faces of `leftOpen` are the
hinterland's inside the perimeter; and N-s8-2's land is the hinterland's outside it.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s8-2 | **Land inside the last wall and outside the perimeter is the hinterland's.** The ribbon's edge runs up to 38 m inside the wall's course, and no offset covers it now (base: 0 ha on every town). Median 0.24 ha a town (0.37 at CITY), at most 1.80; more than 1 ha on 24 of 422. **The three worst: `relief60` 58 with drawn rings (1.80 ha), `relief60` 67 with drawn rings (1.57), `relief60` 38 at the test size (1.50, with the largest single piece, 1.01 ha).** | Ruled: the perimeter becomes the outline of the union of the last stage's edge and the last wall's line, on the joined tree. | M0-c-04 S20 |
| N-s8-3 | **A district outside above the band's top and floor together: 30 of 422 towns**, 26 to 32 ha on 28 of them, 34.8 on `relief3000` 5 with drawn rings and 43.6 on `river` 5 at 400 ha (top 20.1). The grower stops at the top; then several small neighbours, each below the floor, go one after another to the one district with which they share the longest edge (six there). It is S7's merge rule, which reads no top; the text asks an apart district to merge 'as any small one'. | A top for the merge's taker, if the session wants one: a change of the law, not this round's. | M0 or later |
| N-s8-4 | **`river` 2 at the test size: four districts for the law's six.** The wall holds four coarse faces and S6 cuts none: N-s7c-4's kind. | None; ruled no failing line. | M4 |
| N-s8-5 | **`relief60` 67 with drawn rings: the wards' median equals the median inside (11.06 ha both)**, the one miss of the 80; five wards there. | None: a miss is no failing line. | — |
| N-s8-6 | **Q305: the perimeter still runs inside main roads' corridors, on all 22 towns.** 'None is expected' does not hold. Together 4 354 m for the base's 6 895; every town has some, for a ring that crosses a road is inside it for a road's width. What runs ALONG a road (no crossing, or longer than four widths): 1 507 m for 3 624, longest single run 96 m for 166. Metres, base → round, relief-3000 with drawn rings: 1 341 → 233; 2 84 → 57; 3 157 → 302; 4 122 → 164; 5 307 → 108; 6 503 → 329; 7 337 → 125; 8 356 → 288; 9 437 → 140; 10 194 → 141; 11 344 → 85; 12 305 → 124; 13 188 → 550; 14 145 → 146; 15 446 → 256; 16 226 → 95; 17 266 → 138; 18 144 → 90; 19 987 → 161; 20 425 → 241; 49 (coarse) 140 → 423; 100 (coarse) 441 → 158. More than on the base: 3, 4, 13, 14 and 49. S8 was run on 1, 3, 6, 8, 13, 49 and 100: no bug, nothing refused in its report. The two towns' uncut pieces (4.6 and 1.4 ha) were not looked for by place. | The queue row stays open with these figures; the ribbon's edge beside a road is M0-c-04's. | M0 |
| N-s8-7 | **Four reds of `run.test.ts` stand, all the base's and none in the loan:** the op forms of flat and river, `river` 5's bridge order, `river` from the north at seed 1. | M0-x-04's owner, on the chain's last tree. | M0 |
| N-s8-8 | **FOR THE SESSION: the new perimeter parts water gates' chords in two, on 45 of the 61 census towns that have a water gate (72 of 208 gates; base: none on those 45).** Where the last stage's edge runs from outside the wall to inside it over the river, it crosses the gate's one chord (C-0226) and the insertion sets a vertex there: `river` 11, `relief60` 1 and 17, `river` 5 from the south among them. Kernel and later stages read the run whole (`resolve`, the seams, the fields' sources), and S5's own check of a chord runs before S6, so nothing is refused. But M0-e-06's `waterGates` bar asks one edge a gate (`gatesWithOneEdge`, `wallOverWaterGated` in `receipts.ts`, `report.ts`) and by its code turns red on these towns. It is LINE 1 as asked, 'the boundary itself'; an exception over water would be a design of its own. | A third seam in M0-e-06, beside the containment and the two bars: read the gate's chord as the run of edges between its two ends. S20's union, whose outline is the wall's own line there, takes the crossing away. | M0-e-06; M0-c-04 S20 |

**Restated tests.** `q217`: N_d inside the last wall, the wards against the median there. `q133`: the apart ones off; the perimeter is the
last stage's own edge on all eight, so no buffer rung stands (253 and 476 before; the captured inputs keep the rungs). Red on the base and mended here: `walls` (a ward's
stage is the first whose edge holds its seat's centroid, and the wall runs up to 38 m beside that edge), `integration`
(river 2 with two walls: it builds a bridge again; over 50 shore edges for 100, for no strip of town runs along the river), `collinear-chain` (the numbers of its
seeds; seed 322 for 103). The loan: `south` seed 5 with today's way ids, `bridge:19/end:0` its ward; river 11's `bridge:16` stands 250 m outside the last wall, so both ends are
named and the town is the same without the bridge; that withholding moves S6 is read on `south` 5.

**Gates, on the final files.** `install --frozen-lockfile`, lint (with its probe-red check), build and scan (0 unreviewed) exit 0. **NEAR at full strength**
(`test/districts`, `test/pipeline/base`, testkit's `test/layout/districts`; seed 228927640): 28 files, 261 passed, 4 red, N-s8-7's. **The scan tests**
(`stage`, `q133` at 1 000 runs): 37 passed.

**The six neighbour folders** at 10 runs (seed 779804154): 147 files, 1 560 passed, 60 red. 58 stand in the runs of M0-c-04 S10 or in the base's list, title for title:
`backbone` 22, `enceinte` 7 (`banks`, `corridor`, `laid` ×2, `strips` ×2, `water`), `growth/s5ab` 7 (`held` ×4, `held-coarse`, `later-course`, `later-towns`),
`growth/s5cd` 18 (`capacity`, `city` ×3, `draws` ×3, `prune`, `rim` ×4, `seeds` ×3, `trim` ×3), `pipeline/base` 4. S10's section names
that list and the clause of each red new against it (N-97). The other two were run alone at the same seed on both trees:
* `infill/plan/judge.test.ts` 'the inscribed circle …': red on the base too. Its counter wants more than ten splits and gets one from ten draws; at full strength it is green.
* `enceinte/bend.test.ts` (M0-c-02's), `river` 2 at 900 ha with two walls: **this round's, by LINE 1**: green on the base; `gate:w2`'s chord is two edges, for the perimeter crosses it in the river, 4.2 m from one end (N-s8-8). A named town's gate read as one edge: the session's to mend.
