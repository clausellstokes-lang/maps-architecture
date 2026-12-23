# What a planned-first cutting changes on the map (2026-12-22, for the owner's question "Visually what would the difference be?")

The nearest experiment there is: the November prototype P′ (`docs/validation/2b-spec-2026-11-12/measurement/p.diff`, then
`pprime-full.diff`, with `globalThis.__p2bMode = 'lay'`), applied to the seed tree 00a132cf, against the same tree without it.
P′ reads the road edge by laying the exact outline in a scratch arrangement instead of by trial insertions; it still commits one
cut at a time. The build that plans a whole district first and commits once will differ from today's in OTHER back streets than
these; the kinds of difference are what this shows.

| place | blocks today → P′ | blocks with IoU < 0.9 | districts touched | blocks whose plan equals the commit, today → P′ |
|---|---|---|---|---|
| integrated 1, test size | 181 → 178 | 42 (23 %) | 3 of 11 | 174 of 181 → 175 of 178 |
| integrated 2, test size | 178 → 178 | 67 (38 %) | 3 of 12 | 176 of 178 → 178 of 178 |
| integrated 3, test size | 178 → 182 | 58 (33 %) | 3 of 11 | 174 of 178 → 180 of 182 |
| integrated 4, test size | 172 → 171 | 7 (4 %) | 1 of 14 | 169 of 172 → 171 of 171 |
| integrated 4, CITY | 1 423 → 1 423 | 558 (39 %) | 24 of 50 | 1 407 of 1 423 → 1 422 of 1 423 |

Equal in all five: the wall and every district face. Main streets (through, primary, secondary): at most 1.2 cm apart (Hausdorff).
Districts that keep their layout: 88 to 94 % of their blocks move by less than 25 cm, the largest corner by 3.64 m. Block
statistics at CITY, today against P′: area p10 / median / p90 748 / 1 372 / 2 433 against 762 / 1 377 / 2 415 m²; lanes 1 320 (93.4 km)
against 1 314 (92.9 km); compactness (4πA/P²) median 0.693 against 0.694. The IoU counts were taken twice (shapely; a 0.5 m raster: 42, 67,
58, 7, 559). Variant P (the exact outline without the scratch laying) is worse, as in November: 82 of 1 423 plans equal the commit, 318
beyond N-43's bound.

S8 at CITY in source mode, other work running beside each: 156 s today, 70 s under P′. Not a timing result.

Today's trial drawing, counted on integrated 1 at the test size (`count.diff`, two counters, the map unchanged): 374 `kerb` reads for
170 lanes, 8 966 `insertChain` calls inside them that are rolled back; in its largest district 79 reads and 3 475 calls for 35 lanes.

Reproduce: `look.ts.txt` as `bench/src/fusion/zz-look.ts` in a worktree of each tree (P′'s sets the mode before `derive`), run
`tsx --conditions=plat-source bench/src/fusion/zz-look.ts integrated <seed> test|city <out.json>`, then `prep.py`, `main.py`,
`stats.py` and `second.py` on the outputs. The owner's private page is built from them by `build.py` and `play.py`.

## Is there less detail? (the owner's second look, 2026-12-22: "One thing I may have observed is that the faster version provides less detail. Can that be retained?")

`detail.py` and `curves.py` on the same dumps, today → P′:

| | integrated 4, CITY | all five places |
|---|---|---|
| blocks | 1 423 → 1 423 | 2 132 → 2 132 |
| lanes | 1 320 → 1 314 | 1 971 → 1 966 |
| curved lanes (three or more turns of 1° to 15°) | 530 → 535 | 782 → 785 |
| sharp bends in lanes (over 30°) | 134 → 141 | 222 → 236 |
| block outline vertices | 26 335 → 25 234 | |
| … turning less than 1° (invisible) | 5 859 → 4 867 | |
| … 1° to 15° | 13 859 → 13 800 | |
| … over 15° | 6 617 → 6 567 | |

Partly right: single places look plainer (integrated 1: 181 → 178 blocks, a curve that became a sharp bend), others richer
(integrated 3: 178 → 182 blocks, 165 → 170 lanes). The 4 % fewer outline vertices are nine in ten on straight edges: today's trial
insertions leave split vertices there. Sharp bends rise in four of the five places, too few places to call it real. It is a
condition of the plan-first round since (J827): no detail row falls by more than 2 % over a pooled set of towns, and sharp bends do
not rise by more than chance.

## The working prototype against today's map (2026-12-22, evening; the owner's rule: "This level of difference is fine as long as it remains close to this small unless you have guarantee you can match the difference without adding more time to draw speed")

The first page compared today's code with the November prototype P′. Child EY's working prototype changes more. A block counts as different
when its best partner shares less than nine tenths of its ground (`differ.py`; seed tree 00a132cf; test size 900 / 30 ha).

| place | blocks, today → new | full new form | today's S8, only the exact wall strips | today's S8, only the exact road edge | P′ |
|---|---|---|---|---|---|
| integrated 1 | 181 → 178 | 115 (64 %) | 77 (43 %) | 79 (44 %) | 42 (23 %) |
| integrated 2 | 178 → 175 | 114 (64 %) | 77 (43 %) | 112 (63 %) | 67 (38 %) |
| integrated 3 | 178 → 188 | 126 (71 %) | 61 (34 %) | 113 (63 %) | 58 (33 %) |
| integrated 4 | 172 → 171 | 90 (52 %) | 58 (34 %) | 45 (26 %) | 7 (4 %) |
| integrated 4, CITY | 1 423 → 1 432 | 1 072 (75 %) | not run | not run | 558 (39 %) |

- The wall's line is the same in all five; a main street moves by at most 1.0 cm in the four towns and 11.3 cm in the CITY (`main.py`).
- **The cutting is not steady.** The wall strips' edges move by at most 35.6 cm (EY's four towns), and today's own cutting then lays out
  a third to two fifths of the blocks in another way: one choice tips, and the rest of its district follows.
- How far the lanes move (`shift.py`, S8's own lanes, today → the full new form): eight fusion towns at the test size: 43 % of today's lane
  length has a new lane within 36 cm, 72 % within 5 m; median 0.66 m, a quarter beyond 6.2 m, a tenth beyond 12.3 m. CITY fusion 3: 47 %, 73 %,
  0.53 m, 5.5 m, 10.9 m. CITY integrated 4: 33 %, 64 %, 2.43 m, 7.8 m, 13.2 m. Blocks and lane length in the pool: +1.4 % and −0.4 %.

Reproduce: EY's `proto/` with `look-new.diff` on `run.ts`, built as its README says; then `node run.mjs --run integrated --seed <n> --test-size
--frame-ha 900 --walled-ha 30 --out <a.json> --look <b.json>` with `--s8 wavep --load --one --union --locate` (the full new form), `--s8 base --union
--locate` (only the strips) or `--s8 x` (only the road edge); `differ.py today.json,<b.json>`. The owner's page is made of the same dumps.
