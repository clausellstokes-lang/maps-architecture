# S5 and S4: what child EY measured and read, for child FA (2026-12-22)

Measured on `wip/seed-router` @ 00a132cf, production bundle, idle cloud box, three plain runs, the median. fusion 3 / integrated 4 at CITY. EY stops here.

## Today (seconds)
S5 3.92 (3.65 – 4.14) / 3.52 (3.37 – 3.70). S4 0.35 (0.34 – 0.37) / 0.34 (0.30 – 0.42). S3 1.9 – 2.3 in the split runs.

## The split (ms, exclusive wall time, cold, median of three; `split.ts`)

| | geometry | writes that stood | transaction + code inside it | refused writes | overlay unions |
|---|---|---|---|---|---|
| S5a | 564 / 645 | 183 / 132 | 97 / 74 | 6 / 7 | **1 253 / 1 026** |
| S5b | 487 / 536 | 227 / 177 | 35 / 26 | 0 | 0 |
| S5c | 37 / 36 | 157 / 102 | 118 / 91 | 0 | 0 |
| S5d | **590 / 558** | 0 | 0 | 0 | 0 |
| S4 | 89 / 111 | 218 / 202 | 26 / 23 | 0 | 0 |

Counts on fusion 3: S5a 24 writes, 10 unions, 1 rejected batch (the gate plan); S5b 7; S5c 396; S4 14. There is next to nothing to roll back.

## Prototype 1: a buffer's union as one exact arrangement (`proto/s5.ts` `unionFlat`, `proto/region2.ts`)
In place of `unionParts`' tree of scratch arenas. Unions 1 253 → 11 ms in S5a, ≈ 1 180 → 17 ms in S3. **A shift:** the boundary moves by up to 35.6 cm against the tree's (largest on
fusion 3, integrated 4, fusion 1 and integrated 2 at test size), so every later stage's root moves. Index and whole-arena checks: 0 problems on the four towns.

## Prototype 2: S5d's cells against one list of face edges (`proto/s5.ts` `locator`)
In place of `pointLocate` per lattice cell. S5d 590 → 43 ms. **No shift:** 0 of 26 093 answers differ on the same four towns; S5's root is unchanged on fusion 3. The one trap: where two edges leave a common lower
vertex, take the one that leaves it further to the right.

With both, S5 is 1.86 (1.61 – 2.05) / 1.71 (1.68 – 1.75).

## What is left, by profile (warm, fusion 3)
- S5a: smoothing (`smoothPinned`, mostly `sideHolds` → `segmentDepartureBound`) 38 %, the other departure checks (`bandBreaches`, `simplifyInBand`) 19 %, the batches 27 %, self-touch tests 4 %. The departure checks read every
  stretch against the whole ring: boxes would prune them.
- S5b: the batches 37 % (seven roads; the index queries of the insertion), routes 24 %, crossings 13 %, the level set 12 %, `withPins` 11 %.
- S4: two thirds is 14 – 16 insertions.

## Commands (after copying `proto/` to `plat/bench/src/ey/`, from `plat/`)
```
node bench/src/ey/build.mjs bench/src/ey/split.ts split.mjs --split
node bench/src/ey/build.mjs bench/src/ey/run.ts run.mjs
node split.mjs --run fusion --seed 3 [--union] [--locate] [--warm 2]
node run.mjs --s8 wavep --load --one --union --locate --s5check --check --run fusion --seed 3 --out /dev/null
```
`--s8 wavep --load --one` only makes S8 fast, so that a run takes seconds. `--s5check` compares both prototypes with today's functions; its times are not to be used.
`tools/timing.sh <list> <dir>` runs a list three times on both towns, one process at a time, and `tools/tab.mjs <dir>` prints medians and spreads. Both hold absolute scratch paths at the top: change them.
