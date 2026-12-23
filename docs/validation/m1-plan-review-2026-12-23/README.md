# The review of M1's plan (2026-12-23)

Five readers, one refuter, one writer over `docs/build-prep/M1/` (245 items). **Verdict: the order is sound; do not start it as written.** 117 findings, none refuted whole, merged into
93 corrections: 11 blockers, 56 faults, 26 improvements.

- `review.md`: one page first, then every correction with its evidence and its exact edit; section 3 = what M1 must re-read when M0 closes; section 5 = how to apply; section 6 = the plan with everything applied (256 items, 1 679 hours, 13 waves, longest chain 93 hours).
- `corrections.json`: the same 93, one object each (id, severity, items, file, change).
- `owner.md`: the page for the owner, to be told once the plan holds OW-01, -02, -08, -11, -14 and -15.
- `index-edits/`: the scripts with which the index edits were tried in memory (paths of the review's own scratch folder stand in them).
- `pic/`: M0's towns drawn from its base run (`look.mts`), the counts at the river gates, the roads and the walls (`offgate.*`, `roads*`, `walls*`), six pictures.

## What it found in M0 (the session's rulings, J855, each vetoable)
| what | where it goes |
|---|---|
| PIC-08: in river towns the wall runs out to some gates in a sharp point and the main street crosses the wall beside its own gate (5 of 10 river towns, 0 of 10 flat ones) | Q265 with Q268, the owner's word on the shape of walls (docs/validation/wall-shape-2026-12-23/): the edge rounded by child FR, the wall laid on it by child FQ (M0-c-02 S9, LINE 5), in the one change |
| PIC-24 (b): a later wall follows the river for hundreds of metres, one wall on each bank | Q266; child FR (docs/validation/spec-river-towns-2026-12-23/), in the one change |
| PIC-24 (a): later main roads leave in one bundle | Q267; child FR |
| OW-01: a missed time target would move the streets a second time (`plat/bench/src/fusion/timing.ts:20`, C-0080) | session batch 3, before the Mac timing |
| A2-13: the first rung of a district's commit has no stop of its own | a line of M0-a-09 S23 |
