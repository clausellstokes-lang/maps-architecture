# M0-a-08 S7 — the switch: one exact engine, the overlay deleted (child ER, 2026-12-23)

`spec-M0-a-08-S7.json` is made by `round.py`. Measured on origin/wip/seed-router @ 00a132cf in a probe worktree (`probes/`), each gate's corridor united to one region (Q244's
form). Not measured: S7 to S9 of any town, the wall's steadier line (M0-c-02 S9), this round's code (there is none yet).

## The callers of today's overlay (product code; 80 CITY towns, S1 to S6)

| caller | stage, file, item | what it does with the result | seconds, 80 towns: today → exact | wrong labels today | when it says exact |
|---|---|---|---|---|---|
| `slowRings` | S1, site/water/polygons.ts, M0-e-02 | cleaned, proved, then the water's edge | 244 → 2.3 | 72 in 25 towns | S1 moves in 33 towns, 0.3 m in the median; one bend 86 m (relief-3000 35) |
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
**Four towns become other towns**: relief-60 9, 12, 15, 25 (`measured/main-ways-by-town.txt`). The water moves by centimetres and a later choice tips. It is the class of Q241 one stage earlier.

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

All six calls of enceinte/rungs.ts switch. What their caller must do: a result holds edges shorter than the touch distance, and `defectOf` reads the two sides beside such an edge as touching.
So points nearer than that are merged before the test (FA's first form). `unionOuter` hands on the crossing points of the line itself, rounded once. Nothing else is asked.

## Questions

1. **The four towns.** The leave was for lines that move by metres. These get other main roads. My recommendation: switch the water with the rest — it is the last caller, and keeping it keeps 600 lines and 3 s a town —
   but name the four towns in the one judgement. The other way: hold `slowRings` back on the overlay until S3's choice is steady; then LINE 2 waits too.
2. kerb.ts's section and tileRings.ts as loans here (LINES 3 and 4), or as M0-a-09's own round after this one? Here: they are the same change and move no map.
3. Is `buildOverlay` leaving the barrel yours to grant (J263)? LINE 2 asks for it.
