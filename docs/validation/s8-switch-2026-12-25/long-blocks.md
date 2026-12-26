# The largest blocks: their length is the cause (2026-12-26)

Read on `wip/whole-ahead` @ 5c2905ac4, the first tree on which every piece of the one change built so far stands together, over twelve whole towns S1 to S8 (river 20, 31, 84, 190, 207; flat 3, 5, 8; relief-60 1, 11; relief-60 `coarse` 12; relief-3000 98). Limit: blocks over 7 000 m² hold at most 5 % of the block land, rows along a wall and loose groups counted apart (J865).

| | over 7 000 m² | towns above 5 % (worst) | blocks | lanes | median, p90, p99 m² | longer than 200 m | land no cut was found for | S8, twelve towns together |
|---|---|---|---|---|---|---|---|---|
| as built | 5.55 % (rows and groups 18.9 %) | 6 (river 207: 7.9) | 13 619 | 1 062.8 km | 2 175, 4 397, 7 876 | 79 | 29.7 ha | 83.2 s |
| plot depths one step smaller (nine towns) | 5.80 → 5.73 % | | | | | | | |
| no block longer than 200 m | 4.87 % (3.1 %) | 4 (river 207: 6.9) | 13 721 | 1 067.0 km | 2 175, 4 361, 7 478 | 33 | 37.5 ha | |
| no block longer than 160 m | 3.18 % (1.7 %) | 0 (river 207: 4.7) | 13 910 | 1 077.0 km | 2 166, 4 295, 6 908 | 33 | 46.3 ha | 85.7 s |

- **Depth is not the lever any more.** §4.6 step 1 stops a face on its MINOR extent alone (the drawn threshold lies between twice the shallowest and twice the deepest plot). So a strip 65 m wide is a finished block at any length: the largest are 71 × 157 m in the middle, up to 347 × 65 m without a cross street (flat 3 at (43, 570)), often beside a wall.
- **Where 160 m comes from.** 7 000 m² at the wanted depth of 45.5 m is 154 m. It is our own choice, held by the trial above; no source gives a length, and it is never told as history.
- **What the trial does not do yet.** A face that is only too long and that no lawful cut divides must stay an ordinary block; the prototype books it as land no cut was found for (29.7 → 46.3 ha).
- **Prototype**, one line in `plat/packages/layout/src/infill/planner.ts` (the stop test): `if (minorCm < stop.tauCm && box.value.majorCm <= longCm) return ok({ kind: 'block', … })`.

**The pieces no cut was found for** (twelve towns: 85 pieces, 29.7 ha, 0.87 % of the block land). The largest lies in the middle of a town: river 190 at (−238, −244), 2.3 ha, refused `kerb-arrival` in all three frames, in step b and in step c; most others are refused `width` everywhere. Over 5 000 m²: relief-3000 98 (867, 373) and (413, 264); river 20 (623, −472), (−573, 1138), (1375, 1379); river 207 (−789, 1170), (−372, 578); flat 3 (−221, −526); river 31 (1349, 527), (−913, 283); flat 8 (277, 486); river 84 (−591, 533); relief-60 `coarse` 12 (260, 496); relief-60 11 (−839, 317).

Readers: `tools/session/seat/{whole3.sh,readwhole7.py,bigblocks.py,longblocks.py,depthcmp.py,cropblocks.py,whyuncut.py}`.
