# M0-e-04 S10: quarters inside the wall that are too large (STEP 0b, 2026-12-26)

**The cure is one filter:** in `goes` (districts/grow.ts) the bound LINE 2 sets outside the last wall, top + floor together, holds for every small quarter that looks for one to join, inside too.
`trial-s10/bound-inside.diff` on LINES 1 to 4; `with-lines-1-to-4-from-the-base.diff` all five on the base bd838664. The causes: `causes-s10.md`.

Measured, S1 to S6: the 425 towns, and the 158 of the HQ table's 300 that are not among them (its towns read as drawn rings, `coarse`, and its 'river 30x6' as this trial's test size: my
reading of its names; river 3, 47, 62 and flat 44 have its areas within 0.4 ha). 583 towns.

| | 425: before | after | 158: before | after |
|---|---|---|---|---|
| quarters inside above top + floor | 322 | 149 | 138 | 63 |
| — of more than one coarse face | 295 | **0** | 128 | **0** |
| — above twice the top | 47 | 23, each one face | 21 | 14, each one face |
| quarters outside above top + floor | 12, each one face | 12 | 4, each one face | 4 |
| number inside less N_d: -1 / 0 / +1 | 157 / 175 / 93 | 129 / 188 / 108 | 63 / 67 / 28 | 56 / 70 / 32 |
| refused; not one piece; land without an owner | 0; 0; 0 | 0; 0; 0 | 0; 0; 0 | 0; 0; 0 |
| two runs one digest | | 425 of 425 | | 158 of 158 |
| quarters inside below the floor, gate wards and other features aside | 120 | 130 | 52 | 49 |

326 of 583 towns move, each of them one with such a quarter; no other town moves a byte. N_d can hold the land on every town (N_d times the top is 1.5 times the land by its definition).

## The bar in words, and what stays above it
**No quarter of more than one coarse face is above top + floor, inside or outside.** The largest of several faces is at 0.9998 of it. What is above is ONE coarse face each:
212 inside on 190 towns, 16 outside on 16; 37 and 6 of them above twice the top. All 228 with town, side, area, box in metres, their share of the walled land and the length
of streets that end in them: **`trial-s10/one-face-quarters.tsv`**, for the growth's round. Largest: outside 130.1 ha on relief-3000 21 (drawn); inside 102.7 on river 2 at 400 ha. Towns run in two forms
(`coarse`, drawn and not) can show the same face twice.

## The smallest quarter: the bar's other half does not hold on 9 towns
I first wrote 11 of the 425; five of those were LINE 4's. It is 6 of the 425 and 3 of the 158. On each the small quarter's merge is refused because every quarter it may join would
pass the bound, so no rule that hands on whole faces can keep both; none is proposed, as ruled.

| town | smallest before, m² | after, m² | where, m | the merge refused | the neighbours it may join |
|---|---|---|---|---|---|
| flat 47, drawn | 20 487 (a gate's) | 18 879 | (233, -235) | into 28.8 ha, bound 26.7 | 28.8 and 28.8, one face each |
| relief-3000 18, drawn | 19 588 | 14 118 | (-188, -287) | into 37.8, bound 26.5 | 37.8 and 34.5, one face each |
| relief-3000 26, drawn | 22 933 (a gate's) | 13 629 | (-283, -245) | into 28.7, bound 26.5 | 28.7 and 25.5, one face each (25.5 + 1.4 is 0.3 over) |
| river 4, 240 ha | 17 672 (a gate's) | 5 529 | (-216, -183) | into 38.2, bound 26.4 | 38.2 alone, all round it |
| river 15, test size | 17 532 | 16 166 | (225, -192) | into 6.6, bound 7.05 | 6.6 alone (two faces); the other small one that went there, 14 128, has no other either, so the best of the two orders stands |
| relief-3000 20, drawn | 34 017 (a gate's) | **65** | (-175, 338) | into 75.6, bound 26.3 | 75.6 alone |
| relief-3000 6, drawn, and `coarse` | 19 416 (a gate's) | **121** | (-155, -351) | into 32.6, bound 25.8 | 32.6 alone |
| relief-3000 25, drawn | 10 216 (a gate's) | **1** | (425, -64) | into 35.9, bound 25.7 | 35.9 alone |

**The last four towns are scraps** of 1 to 121 m² that would become quarters with a name: see 'The scraps' below.
relief-3000 25 was run to S8 with the bound: 1 384 blocks, no face `unresolved`, nothing refused.

## The scraps: the last way past the bound (`trial-s10/scrap-last.diff` on `bound-inside.diff`)
The ruled form: a quarter under 1 000 m² that no rule within the bound takes goes past it, to the neighbour with the least excess over top + floor.

**FIRST: ON RELIEF-3000 6 (DRAWN, AND `coarse`) THE TOWN MOVES IN ANOTHER WAY TOO, SO THE FORM GOES BACK FOR A RULING.** With the bound alone the scrap of 121 m² is counted as a quarter: 18 inside for a law
of 16, so the count step joins two whole quarters (8.4 and 10.8 ha) into one of 19.3. With the scrap gone it is 17, the count step does nothing, and the two stay two, as they are with LINES 1 to 4 and no bound; two
quarters get back the kinds they have there (craft and central). It is a knock-on of the scrap, and it puts right what the scrap had done. Against the bound alone it is a second move.

Five towns take a scrap, not four: the fifth is outside the wall, which my table of the smallest inside could not show.

| town (all drawn rings) | scrap, m², at | taken by | over top + floor by, before → after, m² | smallest inside, bound alone → with it | inside, bound alone → with it, N_d | moves only by its scrap |
|---|---|---|---|---|---|---|
| relief-3000 20 | 65, (-175, 338) | 75.56 ha, one face | 492 717 → 492 782 | 65 → 34 017 | 16 → 15, 16 | yes |
| relief-3000 25 | 1, (425, -64) | the market's 35.95 ha, one face | 102 158 → 102 159 | 1 → 10 216 | 16 → 15, 16 | yes |
| relief-3000 6, and `coarse` | 121, (-155, -351) | the market's 32.61 ha, one face | 67 765 → 67 886 | 121 → 19 416 | 17 → 17, 16 | **no** |
| relief-60 36, OUTSIDE | 90, (-1773, 613) | 28.08 ha, one face | 19 278 → 19 369 | 16 393 → 16 393 | 16 → 16, 16 | yes |

Each had one neighbour it may join. No piece above 1 000 m² is taken. After it 5 quarters of two faces are above top + floor on the 583 towns, these five.

**How far this is measured: run on 23 towns** (the five and 18 others: the 18 keep the bytes of the bound alone; two runs one digest on 23), **deduced for the other 560** from their stored runs of the bound alone
(`trial-s10/counts-scrap-deduced.txt`): the way acts only on a quarter under 1 000 m² that the walk could not place; such a one stands at the end, or shows in the merge log out of order, for the walk takes the smallest
first. Seven stand on all 583, these five and two that may join nobody (22 m² on relief-60 197, `coarse`; 33 m² on relief-60 1, a river bank's own); none is out of order, none went by the count step.
I stopped the run of all 583 when the second move showed, for the form may change.

**The first form, not taken** (`scrap-last-rejected-form.diff`: a scrap by `isScrap` goes through all rules once more without the bound): on the 23 towns the same five move, by the same merges into the same quarters; only
the reason recorded differs (`street`, or none, for `scrap`).
**The record:** the merge is written as `scrap`. A reason of its own (`past`) would widen the exported type `MergeRecord.by` by one word, a change of contract; without it the note tells it from the areas in the merge log.
**The lines:** `trial-s10/two-lines-draft.json` holds LINE 1 adjusted and LINE 2, in the round's form. `round-e04-s10.json` is NOT changed: it waits for the ruling.
**The pin** has two cases now (`trial-s10/pin.test.ts`); nine mutants of LINE 2 were run on it, all red. The districts' tests with this form: 197 of 201 green, the same four red as before.

## Names and kinds
By S6's typing, quarters that stand before and after: 7 of 294 change kind on ten towns (flat 9: 2; flat 21 and 44: 0; river 3 and 7: 0; river 5: 3; relief-60 26: 1, 46: 1; relief-3000 1 and 9: 0).
On all 583: 271 of 15 482, on 149 towns, at most 4 a town.

## Tests
`packages/layout/test/districts`, 20 runs a property: 197 of 201 green, the same four red as with LINES 1 to 4 alone (S9's two pins of ribbon.test.ts, the base's two). **No pin turns red by the bound, so none
guards it.** A pin was made and tried: `trial-s10/pin.test.ts`, the case 'TRIAL: …' in the grower's block; green with the bound, red without.

## Not checked
RELATED, full strength and other folders. S8 but on relief-3000 25. S9's landed tree: all this stands on bd838664 with the trial's own LINES 1 to 4. The later base of the HQ table (260b53dd8). The count step reads no
bound: it may join two quarters past the top when nothing else is left; its 32 merges on the 583 towns made none above top + floor.
Scratch: /home/user/maps-scratch/waves/trial-e04s10 (`all/`, `hq/`, `s8/`, `tests.log`; `probe/report.py all hq` makes the counts and the list again).
