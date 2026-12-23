# Child GI: the four orders on insertion and removal, read by someone who did not write them (2026-12-23)

Base: 667e6177 (the managing branch with M0-a-05 S18 as built). Each `<order>.json` holds the edits; every `old` stands exactly once
in its field of the round file. Diffs are relative to plat/. `run/` holds the scripts.

| part | order | state |
|---|---|---|
| 1 | M0-a-05 S21 | read; ready with the 18 edits, once the question on the loader is ruled |
| 2 | M0-a-05 S22 | read; ready with the 10 edits, on S21's tree |
| 3 | M0-a-06 S13 (LINES 1, 2) with M0-a-13 S4 | not read yet |

## Part 1: M0-a-05 S21

I wrote the change anew (`s21.diff`, with 28 pins and the loan's edits) and did not copy the prototype. It does what the entry promises:
rows and nothing else. Three things in the entry would have cost the builder a day:

- **A coarse row on a finer vertex.** The entry reads edges and rows in the batch's level view, but not the vertex. Where a finer vertex
  is the farthest point of the path, it gets an L1 row on an L3 vertex. Every oracle passes, and the saved arena does not load.
- **A pin that is red with the round built right.** The `pass4` lane pin holds at 2 of that chain's 17 own points on split vertices. At 14 the
  lane's removal still clears the flag; that is Q181, the next round's.

- **The loader's oracle (found with the runs of part 2; a ruling is needed).** `faces/loadSubdivision.ts` (M0-a-07) promises exactly the arena
  that insertChain leaves, and refuses a `shape` row in a record. With S21 in, three of its test cases are red, and 203 of 4 544 batches of the
  doors hold such a row. The loader has no caller under any src/ yet, but the plan-first S8 will be one. I recommend: the loader writes none
  for now, its two test files leave the rows out (in `s21.diff`; the folder is then as green as on the base), and M0-a-07 gets a line before
  the first caller comes. The other way, a record that names each line's own points, changes a record's format in this round.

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

**Not run in part 1**: S4a to S4c of the Q181 review with this write alone; the nightly sizes; the refusal census over 32 seeds.

**The other packages' tests** at 100 runs, seed 7, on S21's tree (S22 and S21's last edits came in while it ran, both without effect on the
arena): bench and kernel are through. Their reds are the base's own (host and timing; the arr/bands cases, `net.test.ts` and `chains.test.ts` at so
few runs), the three of the loader above, and `bench/test/site/summary.test.ts`, which no seat re-runs. One bench red was NOT run on the
base: `planner-scalars.test.ts` 'C-shaped …'. Layout, site, model and testkit are still running; layout's `trim.test.ts` shows two reds that I
have yet to compare with the base.

## Part 2: M0-a-05 S22

Both lines are built on S21's tree (`s22.diff`) and change nothing but the reading: 7 087 random chains equal bit for bit, work counts
and refusals for the work limit included; sixteen towns through S8 equal in every root, record, report and arena.

| town (CITY) | S4 before / after | S5b before / after | S5 before / after |
|---|---|---|---|
| fusion 3 | 0.55 / 0.30 s | 1.15 / 0.85 s | 4.51 / 4.28 s |
| integrated 4 | 0.57 / 0.30 s | 1.04 / 0.68 s | 4.23 / 4.02 s |
| relief-60 2 | 0.83 / 0.41 s | 1.46 / 0.80 s | 34.98 / 33.15 s |

One run each on a loaded machine, one after the other; the halving of S4 showed in two earlier pairs of runs as well, S5's few per cent lie
within the noise. Index queries on fusion 3: S4 26 798 to 2 300, S5b 25 967 to 1 985, S5a 160 815 to 142 900.

**So the round serves Q130 (S4) and hardly Q129 (S5).** What stands in src/insert after it, as a list for a later round. Shares are of the
insertion's own time in that step (CPU profile, after S22):

| where | fusion 3 | relief-60 2 | what it is |
|---|---|---|---|
| the walls' scratch overlays, S3 and S5a | 1.7 of 2.7 s and 1.7 of 2.8 s | 17.9 of 22.4 s and 23.1 of 28.9 s | thousands of chains of two points; the short way never takes them |
| of that, `rewalk` | 38 and 44 % | 66 and 73 % | every chain walks the growing outline again; the overlay reads its faces once at the end (M0-a-08's row Q222 would leave it out) |
| of that, the router (`routeOne`, `readings`) | 35 and 32 % | 20 and 16 % | segments that do meet something |
| of that, `land` and `wholeBreach` | 16 and 15 % | 8 and 8 % | |
| S5c, the streets' insertions | 0.15 of 0.39 s | 0.14 of 0.36 s | half of it `rewalk`, a sixth to a fifth `land` |
| S4 and S5b, arena | 0.11 and 0.09 s | 0.09 and 0.10 s | `rewalk` 35 to 40 %; nothing large is left |
