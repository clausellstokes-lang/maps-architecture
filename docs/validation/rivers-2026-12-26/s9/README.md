# M0-e-03, round S9: the trial (2026-12-26, base 07338001)

Two lines, both to build. `round-e03-s9.json` is the entry (validated with compose_entry.py, not appended); `prototype.patch` the code and the tests; `mended.tsv` every mended tributary before and after; `courses-ended.tsv` the 97 courses LINE 2 ends; `mutants.tsv` 28 mutants, all red.

**LINE 1 (N-s6-6).** A corner under 30° is a fold only where the far end of its shorter edge lies within 37 cm of the other edge; any other stays. Only a body that does not stand so is mended with its corners cut off, as today, and then `fallbacks` names their area and place. The order: the two whole-body steps with the corners, the same without them, then the parts with and without.

**LINE 2 (N-s6-3).** A later body whose own last water ends at an earlier body's water, its course coming out on land beyond, has `course`, widths and knots ended a centimetre inside that water and flows to that body. Plain mouths, ends at the map's edge and water of its own beyond the other are left as they are.

| the 4 512 made runs | base | corner rule alone | both lines |
|---|---|---|---|
| tributaries `refused` / `empty` | 27 / 24 | 31 / 24 | 21 / 24 |
| bodies that stood and are refused | | 10 | 0 |
| mended tributaries | 82 | 78 | 88 (21 with corners cut off, named) |
| ... under 96 % of their water, loss not named | 27 | 0 | 0 |
| new ends in dry land, hard rows broken, S1 refusals | | 0, 0, 0 | 0, 0, 0 |
| runs moved | | 74 | 149: LINE 1 74, LINE 2 97, both 22 |
| courses that go on over land where their body is not | 97 | | 0 |

* **"The 41 main cases of S7"**: read as the 41 mended tributaries that stood before S6 (N-s6-6). By ruling they may move: 12 change their rings, none is refused. Census rivers and S7's towns are the ones to stay equal.
* **The census rivers**: 260 of the 4 000 run on both sides (all 56 on the kernel's rings, four named, 200 drawn at random): one body each, `dropFolds` called 0 times (counter), S1's output, report, rings and L0 equal in 260 of 260, and to S6's store. The other 3 740 were NOT run; that they cannot reach the code is read from it: both lines need an earlier body, and the blueprint has one river.
* **The 96 % bar outside the mend** (for mended bodies alone, by ruling). 26 on the fast ring: the measure; the missing piece lies beyond the water they join (shown for five, inferred for the rest). 4 on the kernel's ring: a small real loss, S7's cut of a tip under 1° at the map's edge (some 93 m²) and the edge step (31 m²), not named.
* **Where a rule is wrong.** LINE 1: beside a shore whose vertices stand a metre apart or nearer all along, the kept corner is worn down vertex by vertex (by hand at 20°: whole at 110 cm, 17 % gone at 100 cm, half at 60 cm), as on the base; not met in a made run. LINE 2: where the fast mouth ring lies partly inside an earlier body (5 of some 108 000 random hairpins), the course ends up to 25 m inside that water.
* **One body keeps less than on the base**: `basin` `default` 200° three, seed 1, estuary, tributary 2: 18 364 to 17 371 m², the part left out named.
* **Which tree the bundles read**: esbuild's metafile lists only s9-wt files; the base side equals S6's store in 4 512 of 4 512 (S1's output and L0).

**Tests on the prototype.** `packages/site/test/water` whole at full strength: 219 of 219. `near.sh` at PLAT_FUZZ_RUNS=10, seed 779804154, over site/test/water, site/test/hydro and layout/test/siting: 50 files, 649 passed, 95 red, title for title the base's 95 of `trial/near-reds.txt`. The two layout tests with a tributary (watermask, fields/sources): 15 of 15. `pnpm scan`: 0 unreviewed. `pnpm lint`: 0. `pnpm build`: 0. Two pins of `hardening-s6.test.ts` are re-made, both by LINE 1. NOT run: RELATED, the 3 740 other census rivers.

**Later readers** (none changed): `bench/src/site/receipts.ts` walks the bed under the shorter course and still shows S1 (3)'s own `outfall` of the traced end. No other package reads a tributary's `course` or `flowTo`.

## After the fresh reader (added by the child; it rules over what stands above)

* LINE 1: where the whole body with its corners cut and its parts with them kept both stand, the larger is taken. Else a scrap could stand: 271 of 12 401 m2 where 10 836 can.
* LINE 2: a line two earlier bodies share is no land; a later body traced to one whose course was ended names the body it joins; (iii)'s `flowTo` is a note.
* The 4 512 runs again: `refused` 21, `empty` 24, hard rows 0, no body that stood is refused, 149 runs moved, ground none; against the prototype before, the report's text in 4 runs. site/test/water 221 of 221. All 32 mutants red (`mutants.tsv`). The near run, lint and scan and the 260 census rivers were run on the prototype before these edits, not again.
