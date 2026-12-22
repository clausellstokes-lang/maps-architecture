# A first look at the re-fitted plot depths on five towns (2026-12-22, J852, queue row Q250)

The same town derived twice on db09b102 (this seat's branch): with the shipped tables, and with the design's cells in `granularity.json` (poor 16–32 m, modest 24–48, prosperous 33–64, rich 40–96) and `regimes.json` (`dense_core` floor 37–45). Nothing else changed. Depth and length are the short and the long side of each block's smallest enclosing rectangle, in metres. All derivations ended without a refusal; walls, gates and main streets are the same to the point where S8 begins (read off the drawn pictures, not compared by digest: child FN owes that proof).

| | integrated 1, test size | integrated 2, test size | integrated 3, test size | integrated 4, test size | integrated 4, CITY |
|---|---|---|---|---|---|
| blocks | 181 → 89 (-51 %) | 178 → 89 (-50 %) | 178 → 88 (-51 %) | 172 → 95 (-45 %) | 1423 → 831 (-42 %) |
| built ha | 32.12 → 33.58 (+5 %) | 32.3 → 33.89 (+5 %) | 32.2 → 33.0 (+2 %) | 32.27 → 33.49 (+4 %) | 214.64 → 223.43 (+4 %) |
| blocks a ha | 5.64 → 2.65 (-53 %) | 5.51 → 2.63 (-52 %) | 5.53 → 2.67 (-52 %) | 5.33 → 2.84 (-47 %) | 6.63 → 3.72 (-44 %) |
| median block m2 | 1633 → 3217 (+97 %) | 1666 → 3325 (+100 %) | 1668 → 3161 (+90 %) | 1599 → 2949 (+84 %) | 1372 → 2448 (+78 %) |
| depth p10 | 24.6 → 34.0 (+38 %) | 24.2 → 33.7 (+39 %) | 24.0 → 34.5 (+44 %) | 25.2 → 30.9 (+23 %) | 20.9 → 29.9 (+43 %) |
| depth p50 | 35.5 → 51.9 (+46 %) | 37.4 → 52.0 (+39 %) | 36.9 → 51.3 (+39 %) | 36.9 → 48.4 (+31 %) | 32.4 → 44.9 (+39 %) |
| depth p90 | 49.3 → 70.7 (+43 %) | 47.7 → 70.8 (+48 %) | 48.1 → 66.1 (+37 %) | 50.2 → 70.8 (+41 %) | 45.1 → 60.2 (+33 %) |
| length p50 | 58.3 → 85.2 (+46 %) | 58.9 → 85.3 (+45 %) | 58.4 → 93.3 (+60 %) | 58.9 → 88.5 (+50 %) | 54.2 → 73.2 (+35 %) |
| lanes | 166 → 78 (-53 %) | 163 → 77 (-53 %) | 165 → 74 (-55 %) | 157 → 79 (-50 %) | 1320 → 755 (-43 %) |
| lane km | 10.88 → 6.25 (-43 %) | 10.89 → 6.07 (-44 %) | 10.65 → 6.59 (-38 %) | 10.52 → 6.45 (-39 %) | 93.36 → 64.31 (-31 %) |
| lanes with a bend over 5 deg | 64 → 31 (-52 %) | 70 → 30 (-57 %) | 90 → 28 (-69 %) | 65 → 27 (-58 %) | 463 → 213 (-54 %) |
| corners over 15 deg | 927 → 532 (-43 %) | 899 → 490 (-45 %) | 957 → 523 (-45 %) | 898 → 542 (-40 %) | 6617 → 4011 (-39 %) |
| whole derivation, s (a loaded container) | 45 → 30 | 47 → 27 | 40 → 22 | 35 → 21 | 305 → 190 |

Beside it, the reference block depths of digest entry 2 (p10 / p50 / p90): the neighbourhood generator pooled 27.8 / 39.0 / 57.0, its `area` template 30.0 / 39.7 / 54.6; the town generator's blocks inside the walls 28.9 / 45.5 / 70.3.

What it says, and what it does not:
- At CITY today's blocks are shallower than every reference (median 32 m against 39 to 46 m); with the cells they lie inside the references' range (30 / 45 / 60 m).
- At the test size the cells overshoot (median 48 to 52 m): the small walled core is mostly floor-bound and its share of rich and prosperous land is another. CITY is the size to judge on.
- The change is far larger than "about 40 % deeper" sounds: at CITY 42 % fewer blocks and 31 % less lane, at the test size half the blocks. It is no part of the difference the owner called small on 2026-12-22, and J827's detail bar cannot be read across it: the bar compares two methods at the SAME cells.
- Not looked at: hill and river towns, the fusion runs, statistics against the reference's own figures (phases a and b of both harnesses), refusals over many seeds, pins. All owed by child FN.
