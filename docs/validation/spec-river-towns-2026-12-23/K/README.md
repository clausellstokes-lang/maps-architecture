# Subject K: buildings outside the walls, gathered at the gates (child FR, 2026-12-23)

The owner, 11:25Z: "Walls shouldn't be the end of a settlement buildings and lots. There should be building that grow beyond walls more concentrated at gates right?" Picture: `outside-the-walls.png` (today above, the form below, one scale).

**The form** (ruled J881 and after): the share of the town outside its last wall is drawn a town, s even over [0.05, 0.25], the walled land staying at 220 ha. The roads that leave the last wall share that land by rank: the old roads first, then the later ones, by a drawn number within each group; each takes the land of the one before times r, one r a town in [0.40, 0.75]; a part under 1 ha goes to the others and its gate stands bare.

| file | what |
|---|---|
| `k-edits.json` | exact edits on the masters of 141bf5e3 (`edits`), and the new LINE 3 of M0-c-04 S10 (`add_line`) |
| `seams-k.diff` | the concern `growth.weight` (95), the cells, the third number of the rings; on 141bf5e3 with `seams-4b.diff`; 315 tests of the touched folders green |
| `results/` | the tables, written by themselves while the queue runs: `rank.txt` (65 towns), `rank-more-seeds.txt` (70), `blocks.txt` (S8, twelve), `share-30.txt`, `share-35.txt`, `blocks-share.txt` |
| `fourth-power.txt` | the first form (land as the fourth power of a drawn number), dropped: a search for faults |
| `../H/joint-on-cdfba8c5.diff` | the trial tree; switches `UNEVEN=3,RSHARE=1` (`OUTS=30` fixes s at 0.30) with `APARTL=1` |

## Measured: flat, river, relief-60 1 to 20 and relief-3000 1 to 5, S1 to S6 (median, middle eight tenths)

| | old towns, counted | even gates, 0.12 | the form |
|---|---|---|---|
| refused, short of land | | 0, 0 | 0, 0 |
| share outside | 0.16 to 0.28 of the land (three towns) | 0.12 | 0.16 (0.08-0.24) |
| the largest road's part | 0.37 to 0.61 | 0.21 (0.17-0.30) | 0.44 (0.30-0.66) |
| the two largest | 0.65 to 0.86 | 0.39 (0.32-0.47) | 0.71 (0.54-0.89) |
| bare gates | some | 0 | 2 of 8 |
| the largest suburb reaches, m | 300 to 600, along one great road 1 000 to 1 500 | 438 | 730 (590-1 100) |
| the others, m | 100 to 350 | | all strips 391 (173-797) |
| land within 100 m of a main road | | 0.96 | 0.85 (0.67-0.93) |
| quarters outside, ha each | | 8, 3.4 | 7, 6.0 (1.2-13.2) |
| wards at the gates below the middle quarter | | 33 of 34 | 58 of 65 (58 of 60 without relief-3000) |
| S5, ms | | 4 084 | 4 688 (more land; other runs beside it) |

- **Nothing inside moves:** walls, gates and older roads are the same on the 34 towns run both ways. Quarters inside differ by a few hundred square metres along the wall (once a gate's ward and another quarter change names).
- **How large do quarters outside get?** The two sides of a strip are cut further by the leftover rule: flat 3 has seven for 70 ha, the largest 18.3. Largest seen: 30.2 ha on relief-3000 5, 22.7 on relief-60 17.
- **relief-3000 (five towns):** one road takes 0.56 to 0.98 of the land whatever the draw, for only one valley has room. Its wards fail on five of five; three of the five failed before.
- **Two pieces under 1 000 m2** became quarters in the trial; M0-e-04 S8's rule leaves them open.

## Seen before building
`placeSeeds` would hand some of the law's seeds to a suburb above 7 ha, and the walled town would lose quarters. Cured in M0-e-04 S9's text and in the trial: the seeds stand inside alone, and the floor's stop does not hold small pieces outside.

## The queue is through (12:33Z)
**70 more seeds** (21 to 40 of flat, river, relief-60; relief-3000 6 to 15): none refused, none short. Largest road's part 0.54 (0.39-0.74), two largest 0.78 (0.64-0.90), three of eight gates bare, largest suburb 726 m out (513-1 248; one of 1 910 on relief-3000), wards right on 68 of 70. With the first 65: 135 towns, none refused, wards right on 126.

**S8, twelve towns, 30 to 69 ha outside:** no district refused, 153 to 421 blocks outside a town, their middle 1 220 to 1 420 m2, the largest 6 215; no block outside over 7 000 m2, none without a road. Inside nine such blocks, six of them on relief-3000 1 (Q305's town). **One uncut place:** relief-60 4 keeps 1.5 ha in no block beside the wall at (-518, 781), with one face the cutter left `unresolved`: Q305's kind, on a gentle town.

**A larger share, ten towns with one wall** (flat 2, 4, 5, 10, 11, river 2, 4, 5, relief-60 2, 5), three of them through S8:

| s fixed at | 0.30 | 0.35 |
|---|---|---|
| ha outside | 94 | 118 |
| refused, short | 0, 0 | 0, 0 |
| largest suburb out, m | 1 182 (966-1 507) | 1 334 (1 083-1 735) |
| within 100 m of a main road | 0.66 | 0.61 |
| quarters outside, the largest | 9, 26.6 ha | 10, 28.4 ha |
| blocks outside, middle, largest (3 towns) | 541 to 563, 1 260, 6 990 m2 | 680 to 703, 1 280, 6 388 m2 |
| blocks outside over 7 000 m2, without a road, uncut land | 0, 0, 0 | 0, 0, 0 |

Both are sound ground. At 0.30 the great suburb stays within the 1 to 1.5 km of the longest ones known; at 0.35 some pass it. So 0.30 is the highest end I would take before suburbs have lanes of their own. Tried with one wall only.

## Not proven
The type check of `seams-k.diff` over all packages; TOWN and METROPOLIS; the pins as tests.
