# M0-e-04 S10: why quarters inside the wall are too large (part 1, 2026-12-26)

425 whole towns, S1 to S6, with LINES 1 to 4 (they change nothing inside but the market's scraps). Each quarter's merges were replayed from the grower's own
log. **322 quarters inside are above top + floor, on 238 towns; 47 above twice the top.** One by one: `causes-s10.tsv`.

| cause | quarters | cured by the bound inside |
|---|---|---|
| **one coarse face alone is already above top + floor** | **149, on 135 towns** | no |
| — of these it stays alone | 27 | |
| — of these the floor's merge adds small ones | 122 | the additions go, the face stays |
| **the floor's merge carries it over** (`goes` in grow.ts, no top read) | **173** | all 173 |
| — by a merge over an open edge | 128 | |
| — by a merge across a street | 45 | |
| the count step towards N_d | 0 (it makes 19 merges on the 425 towns) | |
| the grower's own stop | 0 | |
| seeds missing or bunched | none found as a cause of a quarter above the bound | |
| the law's number | 0 (N_d times the top is 1.5 times the land by its own definition) | |

* **With the bound inside every one of the 149 left is ONE coarse face, the quarter's seed face** (0 of more than one face; 23 above twice the top). So the first
  half of the bar is met by the bound alone, and the rest cannot be met by any rule that hands out whole faces.
* **The grower's stop** measures the patch's area with the next face, against the top (`admissible`). It holds for every face but the first: the seed face
  itself is never asked. A grower whose seed face is above the top takes nothing more. No kind escapes: river banks are 3 of the 149, markets 28, remainder seeds 115, leftover 2, gate 1.
* Of the 173, 123 begin with a seed face between the top and top + floor, 50 within the top. 59 are one merge, 82 two, 32 three to six.
* **Bunched seeds** I did not measure by a distance; what I can say is that no quarter above the bound needs them for its explanation.

## The brief's 'none is one coarse face' does not hold
The same towns, read after S6 and before S8:
| town | HQ table's reading (faces) | here | of which one face | merges |
|---|---|---|---|---|
| river 47, riverbank | 93.2 ha (257) | 92.8 ha, **1 face** | 92.8 | none |
| river 3 | 49.4 (217) | 49.3 ha, 3 faces | 42.0 | 2 |
| flat 44 (drawn), market | 44.5 (127) | 44.5 ha, 3 faces | 39.3 | 1 (two faces) |
| river 62 | 40.8 (195) | 40.5 ha, 3 faces | 34.2 | 2 (not in the 425) |
The areas agree within 0.4 ha, the counts of faces do not: 257, 217, 127 and 195 were counted after S8 had cut the quarters into blocks. That was my inference in part 1; the
managing session has confirmed it. A face here is a live face of level 1 as S6's own graph has it.

## What these faces are
Looked at on 34 towns, 36 different faces: each has one outline and no hole. 21 lie between the first and the last wall, 15 inside the first. They are land no street divides:
* 22 of the 36 hold more than 500 m of streets that END inside them (up to 4 066 m, 36 streets, relief-3000 10): dead ends part no face.
* 6 hold no street at all. Among them river 47 (92.8 ha) and river 2 at 300 and 400 ha (91.5 and 102.7): land along the river inside the wall, bounded by the river, the wall's strip and, on river 2 at 300 ha, one main road.
By family (135 of 425 towns): relief-3000 30 of 39, river 44 of 96, flat 35 of 133, relief-60 24 of 87, the test size 2 of 70.
Nothing in S6 cuts a face; the lines are laid by the growth's streets (M0-c-05) before S6 runs.

## What part 2 has to know
* The bound inside: 322 to 149, and 47 to 23 above twice the top; N_d within one on all 425. On 6 towns the smallest quarter inside becomes smaller than today (README-s10.md). CORRECTED in part 2: I first wrote 11; five of them were towns LINE 4 mends, compared with a run that had the bound but not LINE 4.
* For the 149 there are two ways and they are not the same work: S6 cuts such a face itself (a new step before the seeds: lines in the arena, in this item's folder), or the growth
  leaves none that large (`growth/`, not this round's). Which one is a ruling for the managing session; I have tried neither.

## Not checked
The HQ table's towns that are not among the 425, but for river 47 and 62. Whether the later base 260b53dd8 differs. What the faces are was looked at on 34 towns only (every one
above twice the top with the bound, the HQ's four, a few more), not on all 135.
Probes: /home/user/maps-scratch/waves/trial-e04s10/probe (`cause.py`, `s10.mts`), store `first/`.
