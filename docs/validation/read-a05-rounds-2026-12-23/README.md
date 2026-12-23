# Child GI: the four orders on insertion and removal, read by someone who did not write them (2026-12-23)

Base: 667e6177 (the managing branch with M0-a-05 S18 as built). Each `<order>.json` holds the edits; every `old` stands exactly once
in its field of the round file. Diffs are relative to plat/. `run/` holds the scripts.

| part | order | state |
|---|---|---|
| 1 | M0-a-05 S21 | read; ready with the 16 edits |
| 2 | M0-a-05 S22 | not read yet |
| 3 | M0-a-06 S13 (LINES 1, 2) with M0-a-13 S4 | not read yet |

## Part 1: M0-a-05 S21

I wrote the change anew (`s21.diff`, with 28 pins and the loan's edits) and did not copy the prototype. It does what the entry promises:
rows and nothing else. Two things in the entry would have cost the builder a day:

- **A coarse row on a finer vertex.** The entry reads edges and rows in the batch's level view, but not the vertex. Where a finer vertex
  is the farthest point of the path, it gets an L1 row on an L3 vertex. Every oracle passes, and the saved arena does not load.
- **A pin that is red with the round built right.** The `pass4` lane pin holds at 2 of that chain's 17 own points on split vertices. At 14 the
  lane's removal still clears the flag; that is Q181, the next round's.

**Q236 is healed by this write alone**: both rings (351 and 287 points) equal the ring inserted alone. On the base the first throws and the
second commits an arena that cannot be encoded.

**Cost and rows**, CITY, production bundle through S8, seconds, base / tree, the two run side by side on the same machine (one run each):

| town | S4 | S5 | S8 | rows | first root moved |
|---|---|---|---|---|---|
| fusion:3 | 0.42 / 0.39 | 3.58 / 3.23 | 62.53 / 64.24 | 71 | S4 |
| integrated:4 | 0.52 / 0.54 | 3.69 / 3.86 | 66.61 / 67.20 | 68 | S5 |
| river:5 | 0.52 / 0.47 | 36.19 / 33.51 | 63.34 / 67.04 | 84 | S5 |
| relief-60:2 | 0.52 / 0.51 | 28.93 / 27.30 | 64.58 / 64.89 | 79 | S5 |
| integrated:1 | 0.44 / 0.44 | 2.36 / 2.45 | 55.51 / 56.66 | 62 | S5 |
| fusion:1 | 0.43 / 0.45 | 2.34 / 2.45 | 58.44 / 58.00 | 62 | S5 |
| relief-60:3 | 0.74 / 0.59 | 36.75 / 35.84 | 65.86 / 69.70 | 85 | S4 |
| relief-60:1 | 0.80 / 0.87 | 129.65 / 131.04 | 70.94 / 69.68 | 147 | S3 |
| fusion:4 | 0.34 / 0.40 | 3.19 / 3.35 | 60.65 / 62.44 | 68 | S5 |

On all nine every vertex, edge, flag and other row, the records and the report are equal; all rows are of level 1.

**New faults**, both class 2 (rare or hidden) and on the base too; no stage writes one key at two levels:

1. `insertChain` given a key at a coarser level over that key's own finer run commits an arena whose level-consistency row fails.
2. The rest of Q233: a stretch's removal and a rekey of a key at two levels still throw (38 of 1 500 random sequences).

**Not run in part 1**: S4a to S4c of the Q181 review with this write alone; the nightly sizes; the refusal census over 32 seeds. The tests of
the other packages were still running when this was written.
