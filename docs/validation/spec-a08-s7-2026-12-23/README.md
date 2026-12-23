# M0-a-08 S7 — the switch: one exact engine, the overlay deleted (child ER, 2026-12-23)

`spec-M0-a-08-S7.json` is made by `round.py`. Measured on origin/wip/seed-router @ 00a132cf in a probe worktree (`probes/`), each gate's corridor united to one region (Q244's
form). Not measured: S7 to S9 of any town, the wall's steadier line (M0-c-02 S9), this round's code (there is none yet).

## The callers of today's overlay (product code; 80 CITY towns, S1 to S6)

| caller | stage, file, item | what it does with the result | seconds, 80 towns: today → exact | wrong labels today | when it says exact |
|---|---|---|---|---|---|
| `slowRings` | S1, site/water/polygons.ts, M0-e-02 | cleaned, proved, then the water's edge | 244 → 2.3 | 72 in 25 towns | S1 moves in 33 towns, 0.52 m at most, but relief-3000 35's mouth (86 m, a repair) |
| `reoffset` | S3, S5, enceinte/rungs.ts, M0-c-02 | the wall's 40 m repair: judged, smoothed, inserted | 2 999 → 57 | 1 520 in 79 | alone, with `unionOuter`: walls of 63 towns move, 1.3 m in the median, 49 m at most |
| `unionOuter` | the same | the second repair | 17 → 0.2 | 2 in 2 | with the above |
| `lines` | S3, S5, enceinte/strips.ts, M0-c-02 | the setback lines: cut, inserted | 226 → 1.4 | 22 in 18 | FA's trial: no first wall moves |
| `corridorRings` | the same | read: where a road cuts a strip | 262 → 1.8 | 1 | with the above |
| `overlayRing` | S6, districts/perimeter.ts, M0-e-04 | the settlement's perimeter, inserted | 121 → 0.4 | 68 in 19 of the 26 towns that reach it | those perimeters, 253 and 476 with them |
| `bufferRing`, the frame clip | the same | S6's last rung; the clip | not reached | – | the rung is dead |

No other product caller: S8's cutter and the band union read M0-a-09's own arrangement; `offsetFace` serves the bench's S11 workload, `insetRing` and `tileRings` nobody yet.
The first two rows together answer "S1 first in 31, S3 first in 46" (now 33 and 47 of 80).

**Q260.** With no caller on the overlay the class is gone: the exact pass labels by the operands' own windings, and nothing is attracted.

## What the change does to the maps

Points every 5 m: first walls 16.3 % by more than 35.6 cm, 2.7 % by more than 5 m; later walls 12.5 % and 4.0 %; main ways 3.7 % and 3.3 %.
**Four towns become other towns**: relief-60 9, 12, 15, 25 (`measured/main-ways-by-town.txt`, `what-tips.txt`). The water moves by 0.45 m at most and a later choice tips: in 12 and 15 the number of
candidates changes and gates.ts:69 draws one number per candidate, so all seven gates are drawn anew; in 9 one gate stands 63 m further; in 25 picks and gates hold and S4's spines differ.
It is the class of Q241 one stage earlier. The round takes this list again with M0-e-03 S7 in the tree.
**The new outline is the definition's** (577 of 593 sampled points where the two differ). relief-3000 35: today's ring stands 14 cm outside the arena's edge, the clean drops its corner, the river lacks a corner of its mouth.
**Test size, 80 towns** (`measured/test-size-80.txt`): relief-3000 26 is the only new refusal (Q239); relief-3000 1 is refused before and after.

## What is deleted, and what stays

| | |
|---|---|
| kernel, deleted | winding.ts: the overlay, some 600 of 728 lines; buffer.ts: the tree, some 40; kerb.ts: S22's own arrangement, some 500; tileRings.ts: its tracer; four names and `UNION_FAN_IN` from the arr index |
| kernel, stays | `Ring`, `canonicalRing`, `compareRings`, `dropStraight`, `simpleLoops`, `emptyResult`; `bufferParts`, `ringEdgeParts`; the insertion's rungs — made for overlays as much as for ways, but the ways still use them (M0-a-05's to look at after this round) |
| moves to a test folder | nothing: the judges are the two oracles and the definition |
| rungs and errors that go | every E_INVARIANT of these operations; S6's buffer rung and `W_PERIMETER_BUFFER` (M0-e-04's own small round after this one); 'the overlay's' texts in perimeter.ts |
| public signatures | nothing is left of `by` |

**The three withdrawn overlay entries.** M0-a-08's line 1 (faces read once): nothing to keep. M0-a-03 S3 and M0-a-05's line 3: I have not read them; what they hold for scratch arenas alone goes with this.

## For M0-c-02 S9 (the wall's own line)

All six calls of enceinte/rungs.ts switch, in that round. What their caller must do: a result holds edges shorter than the touch distance, and `defectOf` reads the two sides beside such an edge as touching.
So points nearer than that are merged before the test (FA's first form). `unionOuter` hands on the crossing points of the line itself, rounded once. Nothing else is asked.

## Ruled by the managing session (2026-12-23)

The four towns are covered by the owner's one move (J854) and named in the one judgement; the water switches with the rest. Order: M0-e-03 S7 LINE 1 and M0-c-02 S9 first; this round only checks that rungs.ts has no call left.
kerb.ts and tileRings.ts are loans here. The five names leave the barrel, API.md with them. Nothing is owed on the withdrawn entries.

## The refuter's 18 changes (`review.md`)

All folded in. The ones that changed the order: the crossing check stays on in every build (1); one list of the engine's own failures and one place that turns them into E_INVARIANT (2); `exactRegion` stays as a thin wrapper, so six test files
of bands/ stay as they are (4); a face-by-face area rule at every seed, because the whole area let a lost face of 33 m² pass (5); the shard rule's place after the two present steps (6); `kerb` keeps `minEdge` in the runner (7);
`insetRing` near the inradius is a declared change (9); the range check gets a home (10). Change 16 falls away with the wrapper.
Not verified by anyone: s3seeds.test.ts and the testkit agreement files with the engine in place; a boundary within the offset of the lattice's edge.
