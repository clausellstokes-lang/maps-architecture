# Steps in the river's width (queue row Q281; child FY, 2026-12-23)

Asked: is the sudden step in a river's width, beside which 37 of the 47 places of M0-e-03 S7's list stand, itself a fault a
person sees? **Yes.** One river in six (64 of 400) grows by more than 1.6 times at one point of its course, up to 3.5 times,
and in these towns nothing drawn joins it there. Measured on S7's tree (wip/child-e03s7b @ 270529a8); nothing under plat/ changed.

## (1) How often

Seeds 0 to 99 of each family. A step is a growth of the half-width between two places of the course no more than one
half-width (the smaller) apart. The width never shrinks (0 of 400): the law forbids it.

| family | rivers > 1.3x | > 1.6x | largest step |
|---|---|---|---|
| relief-60 default | 33 | 10 | 2.06x, seed 7, 26 to 54 m |
| relief-60 coarse | 31 | 6 | 3.13x, seed 5, 19 to 60 m |
| relief-3000 default | 49 | 26 | 3.51x, seed 13, 13 to 44 m |
| relief-3000 coarse | 37 | 22 | 3.36x, seed 13, 13 to 44 m |
| all 400 | **150** (168 steps) | **64** (67 steps) | 3.51x |

- **Where:** 47 of the 168 steps (13 of the 67 larger) lie inside the 5 km frame, the rest in the margin round it.
- **All seeds, 0 to 1 000** (S7's captures, 4 004 rivers): 1 548 over 1.3x, 770 over 1.6x, the largest 4.34x.
- **Drawn mouths:** the census fixtures ask for no tributary, so none of the 168 has a mouth near it. The same towns with
  tributaries asked for, from the north, then from the north and the south (river's steps only):

| tributaries asked for | steps > 1.3x, mouth within 50 m | steps > 1.6x, mouth within 50 m | largest |
|---|---|---|---|
| 1 | 30 of 177 | 19 of 71 | 5.35x |
| 2 | 50 of 189 | 28 of 77 | 5.35x |

So 49 of 77 large steps have no drawn mouth within 50 m even with two tributaries. (table.txt; flow.mts, table.py)

## (2) Why (site/src/hydro/strategy.ts, `widthProfile` and `widthCm`: M0-e-02's)

1. The width at a course vertex is w0 * acc^0.4, `acc` the count of ground cells draining through the course's cell, never
   less than upstream, held to 10 to 60 m.
2. The river enters where the descent passes nearest the frame's centre, not where most water comes in; its own basin beyond
   the map is not counted. So it often starts on a small arm.
3. Where a larger arm of the same ground drains in, `acc` jumps by the whole arm between two cells, and the width with it at
   one vertex. At all 67 steps over 1.6x (160 of 168 over 1.3x) that arm carries more water than the river; at 164 of 168
   one arm is at least 80 % of the jump. Median length of the arm 3 to 4 km.
4. No water is dropped from the count. What is dropped is the arm: it gets no course, no body and no report row, unless the
   request asked for a tributary that happens to follow it.
5. Nothing spreads the jump along the course, so the bank turns out square.

## (3) Pictures, today and eased

`relief-3000-default-13.png`, `relief-60-coarse-5.png`, `relief-60-default-20.png` (the last is inside the frame, 2 km from its
centre). Water is the committed face of the arena; red dots are the arm in the ground's flow, not on the map.

The easing (patch.py, on the bundle only): one pass from the mouth up, each half-width at least the next one less 1/8 of the
course between. A doubling takes eight of the smaller half-widths, a 3.5x step twenty. Every width at and below a step stays.

- The three towns: S1, S3 and S4 pass before and after, fast ring standing, nothing dropped. (The registry runs no S2 stage.)
- All 400 towns eased, S1 through the runner: 400 ok, 0 dropped, 0 retried; one on the kernel's ring (relief-60 default 96),
  which S7's own list of slow rivers already holds.
- **Q281's 39 rivers** (gaps.jsonl; the judge's own three islets left out): 44 places over 5 m today, **7** eased, none over
  7.1 m. Those 7 are the four at the arena's edge, the two mitres and the one bend with no step (relief-60 default 554).
  relief-3000 default 351 leaves the fast ring when eased (`near-touch`) and stands on the kernel's; S1 ok.

## (4) The smallest repair

**That pass, in `widthProfile`, plat/packages/site/src/hydro/strategy.ts, M0-e-02's, with the 1/8 as a named constant in
params.ts**, before the estuary's widening. Pins: seed 13 by hand; no step over 1.3x in the census; widths never fall downstream.

- **It moves** 339 of the 400 rivers, 289 by more than 1 m, 128 by more than 5 m, 48 by more than 10 m; a bank by 3.9 m in
  the median and 21.1 m at most, along 53 m of course in the median and 175 m at most. Water area grows 0.11 % in the
  median, 4.67 % at most. The largest step left is 1.125x. Courses do not move.
- **Eased only at steps over 1.3x** it would touch 150 rivers and leave the smaller notches. Not built or run.
- **It does not explain the growth.** The river still doubles over about 100 to 250 m with nothing joining. The full cure is to
  draw the larger arm as a tributary, or to let the river follow it; both move courses, and neither was measured.

**Not measured:** S5 and later on eased towns; eased towns with tributaries or an estuary; the moved crossings. The carve reads
the same widths, so ground beside the eased stretch moves too.

## Files

flow.mts, table.py, table.txt (1, 2); town.mts, patch.py, draw.mjs, *.png (3); gaps.mts, q281.list, gaps.jsonl (Q281); ease.py,
ease.txt (4); bundle.sh.txt, census.sh.txt, queue.sh.txt (how they ran). Raw runs: /home/user/maps-scratch/river-steps, this container only.
