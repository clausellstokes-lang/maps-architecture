# M0-e-02 — the closing check's notes (not failing lines)

These notes come from the closing check of item M0-e-02 (lane `check/M0-e-02-close-r1`, 2026-10-04). Under the
session's rulings J162 and J169, the closing check fails the item only on a blocker. The finding below is not a
blocker. It is a hardening test for a rule the fix round recorded (C-0175 (5)), found while the closing round confirmed
line 3. Its row names its handling and where it belongs. The verdict and its evidence are in `checks/M0-e-02.md` (the
closing round is at the top).

The first check's notes (the "60 m relief" fixture's range, the stale step-1 comment in `trace.ts`, the corridor's D8
from the planned bed, the M0-e-06 dependency) are bullets in `checks/M0-e-02.md` round 1 and carry no ids. This file
starts the numbering at N-1.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-1 | **C-0175 (5)'s closing of a line-fault's cells has no test that fails without it.** When a re-trace finds that the course through the descent line itself fails the same check, `traceRiver` marks the failing cells closed (`trace.ts` 465, `for (const c of shut) closed[c] = 1;`), so the re-run descent can take another way. Mutant L3e keeps the event but drops the effect (`closed[c] = 0`). It survives the item's whole hydro set: `56 passed (56)`, exit 0, on the scratch mirror with `--maxWorkers=1` (CONFIRMED, executed). The ridge test (`river.test.ts` 454, line 2 (d)) asserts only the event's `closed?.length` of 1. Its ridge spans the arena, so the trace fails on the carve whether or not the cell is closed. No fixture has a line-fault that a detour can cure. The kept code does what C-0175 (5) says (by reading; PLAUSIBLE). Whether the closing changes any relief-fixture outcome was not measured. This is not one of the three parts of route (i) that line 3 named (the carve-bounded surface, the halving re-trace and the nearest-descending inlet), and all three are pinned (L3f, L3d and L3g are red). | Add a fixture whose descent line crosses one over-cap cell (a one-cell pit or a short ridge stub on the raster, invisible to the hydrology grid) with a detour beside it. Assert that the trace re-routes (`ok`, `end.kind` `frame`) and that its course avoids the closed cell. L3e must go red on it. | M4 (hardening), or earlier at the next touch of `site/src/hydro/trace.ts` |

## Consolidation round C1 (R2 of `consolidation/site-plan.md`; lane `build/M0-e-02-consolidate-1`, 2026-10-12) — the builder's map and notes

The round applies `consolidation/site-plan.md` §1.2 H-1 – H-14, §2 C-hydro-1 – 3 and §3.2 T-hydro inside the item's
owns (`site/src/hydro/`, `site/test/hydro/`), after R1 (M0-e-01 C1, choices C-0334) homed `rasterGrid`, `cellCentre`,
`PI`, `RAD_PER_CDEG`, `generatedLifecycle` and `isBaseRung` in `site/src/terrain/`. Every file of `site/src` and
`site/test` outside the two hydro folders is byte-identical to the before-image (39 files, `diff -rq`). The
before-image is the pre-round tree: its 12 `src/hydro` and 7 `test/hydro` files have the SHA-256 that
`landed/snapshots/flow-7.json` records (19 of 19 equal), copied at the round's start to the lane's scratchpad.
Water's own copies (`reachOf`, `segDist2`, `segSeg2`, `footOn`, `cellOf`, …) stay until R3 adopts R2's homes (J270 (b)).

**What changed, file by file.** No file was merged, split, renamed or moved: the folders keep 12 and 7 files. Every
`describe`/`it` title is kept verbatim (13 describes and 53 `it` call sites, 66 title lines, identical before and
after; vitest runs 56 tests before and after — `relief-bar.test.ts` makes 3 + 2 of its tests in loops).

| old | new |
|---|---|
| H-1: `src/hydro/strategy.ts:28–29` private `PI`, `RAD_PER_CDEG` | `RAD_PER_CDEG` imported from `../terrain/primitives.js` (the same `PI / 18000` of the same literal; `PI` itself has no reader here, so it is not imported) |
| H-1: `strategy.ts:95–97` private `generated(epoch)` | `generatedLifecycle(ctx.epoch)` from `../terrain/heightfield.js` (the identical literal and key order, a fresh object per call) |
| H-1: `strategy.ts:99–101` private `isBaseRung` | `isBaseRung` from `../terrain/strategy.js` (`BASE_RUNGS.includes`); `@plat/tables` is now imported for the `BaseRung` type only |
| H-1: `strategy.ts:401` the inline reach `{ x: ⌈w · (½ + m)⌉, y: ⌈h · (½ + m)⌉ }` | `arenaReach(frame.value)` from `../terrain/grid.js` (the same two `Math.ceil` products) |
| H-1: `carve.ts:34–36` `rasterGeom`'s five-field literal | `export function rasterGeom(t: Terrain): GridGeom { return rasterGrid(t); }` — name, signature and return type kept; `GridGeom` stays an interface (J301 Q5) |
| H-1: `trace.ts:290–294` `centreOf`, `trace.ts:128–131` `edgePoint`'s centre, `trace.ts:505–508` `lineFault`'s raster-cell centre, `strategy.ts:128–131` `lineApproach`'s centre | `cellCentre(g, c, invOfCols(g.cols))` / `cellCentre(g, c, inv)` from `../terrain/grid.js` (`i = c % cols`, `j = Math.round((c − i) · inv)`, `origin + (i + ½) · cell`: the same expressions). `carve.ts:102, 106` (the channel loop's row and column centres) read `centreY(g, j)`, `centreX(g, i)` — the terrain index's own public readers of the same `origin + (i + ½) · cell`. |
| H-2: `d8.ts:15–18` and `trace.ts:152–155` two `slopeKey`s | one, exported from `d8.ts` (file level); `trace.ts` imports it by path (`d8.ts` imports nothing from `trace.ts`) |
| H-2: `d8.ts:30–44` `flowCode`'s first loop (a verbatim copy of `steepest`) | `const steep = steepest(f, cols, rows, c, i, j); if (steep >= 0) return steep;` — then the border phase and the flat phase as before, the flat phase's `best` starting at −1 as the first loop left it (the plan's `best`, renamed `steep` so the flat phase keeps its own `let best = −1`) |
| H-3: `trace.ts:145–149` `invOf(cols)` (`'trace: a grid of no columns'`) and `field.ts:63–67` `invCols(g)` | `field.ts` `invOfCols(cols)` (file level; field's message `` `hydro grid: ${cols} columns` ``); `invCols(g)` is `return invOfCols(g.cols)` (public name and signature kept); `trace.ts` imports `invOfCols`; `invOf` is gone |
| H-4: 22 sites of `Math.round((c − i) · inv)` | `field.ts` `rowOf(c, i, inv)` (file level), with the exactness explanation moved onto it from `invCols`; adopted at `trace.ts` (descentLine, inletMasks, traceRiver's end), `strategy.ts` (descends, inletOf's `q0`, corridorOf, connect ×2) and `d8.ts` recomputeCorridors (×4); the per-cell inner loops `flood.ts:91, 141`, `flats.ts:117, 169`, `d8.ts:106` (accumulate) and `surface.ts:104` keep the inline form marked `// rowOf`; the centre sites are `cellCentre`'s (H-1) |
| H-5: `cellAt` + `j · cols + i` at `trace.ts:472–473`, `trace.ts:508–509`, `strategy.ts:641–643` | `course.ts` `cellIndexAt(g, x, y)` (file level: `cellAt`'s clamp, then the same index). `trace.ts:472` still computes the index before the `kept.length === 1` choice, as `kc` was. `rasterise`'s own `push` (`course.ts`) and `inletOf`'s edge-pinned `cellOf` keep their forms (not in the plan's list); the two cell-index arithmetics (`cellAt`'s ratio vs the sampler's reciprocal) are not unified (plan §4) |
| H-6: `course.ts:87–101` `pointSegDist2`'s parameter | `course.ts` `segParam(p, a, b)` (file level: `len2 = dx² + dy²`; t = 0 unless `len2 >= 1`; else `ratio(dot, len2, 'area')`'s value, 0 when refused; clamped to [0, 1]); `pointSegDist2` reads it and keeps the distance arithmetic `a + d · t − p`; the `len2 >= 1` guard is kept |
| H-7 | nothing in R2 (`segSegDist2` unchanged; R3 delegates `segSeg2`) |
| H-8: `d8.ts:143–160` class `Counts` (`add`, `get`, `take`) | a `Uint32Array` `into` in `accumulate`: `into[t] += 1`, `into[c] === 0`, `into[t] -= 1; if (into[t] === 0)` — the same counts, the same Kahn queue order, the same `cycle` throw and count |
| H-9: `strategy.ts:35–39` `quotient` (`'river: a divisor of …'`) and `course.ts:21–25` `q` | `course.ts` exports `q` from the file as `lengthQuotient` (its message `` `course: a length of ${den} cm` ``; its six readers in `course.ts` renamed); `strategy.ts`'s two ray divisions call it; `quotient` is gone; water's `quot` (refusal → 0) stays |
| H-10: `strategy.ts:303–306` private `better` | `betterRiver` (rename only) |
| H-11, H-12 | kept apart: the two bucket floods; `edgeCells`/`EDGE_CODE`/`edgeSurface` and `inletMasks` (a comment at `edgeSurface`: the masks are read through the edge's middle cell, never a corner) |
| H-13 / C-hydro-1 – 3 | `surface.ts:1–3` "(M0-e-02; … C-0173 (3) as refined by C-0175 (1) – (3))"; `strategy.ts` `lineApproach`'s comment says it returns the squared distance only; the terrain-record comment says `undefinedCells` is recounted after the corridors' D8, equal to `d8`'s count on every resolved field, 0 by §13.1; `edgeSurface`'s comment (H-12); `index.ts`'s scaffold sentence replaced by "This index and its folder are M0-e-02's." and the file-level helper line (`invOfCols`, `rowOf`; `slopeKey`; `segParam`, `cellIndexAt`, `lengthQuotient`); the `Counts` comment gone with it; each new file-level export carries its one-sentence comment ending "File-level: shared by path inside `@plat/site`, not part of the package's API (J263 Q1's convention)"; `segParam`'s carries the exactness note (plan §2 (c)) |
| H-14 | no change (comments of the attempt loop, the degraded pick, the corridor and the width profile stand) |
| T-hydro: `test/hydro/support.ts` | gains `CITY` (`hydroParams(TABLES, 'CITY')`), `gridOf(cols, rows, cellCm = 2500, originX = 0, originY = 0)`, `fieldOver(g, h)` (from `surface.test.ts:18–20`), `fieldFrom` = `fieldOver(gridOf(…), h)` (the same values in the same row-major order), `D8_STEPS` (the test-side `dx`/`dy` table, never `src`'s `D8_DX`/`D8_DY`; `drainPath` reads it), `courseOf`, `cityHydrology(terrain, grid?)`, `northInlet(grid, reach)`, `traceOpts(terrain, clearanceCm, params = CITY, reach = reachOf(frameOf(SMALL)))` and `carveBars(before, after, bodies, carveMaxCm, rivers = [])` |
| T-hydro: `river.test.ts:44, 61–79, 130–149, 190–202, 235–250, 285, 374, 446, 460–465` | `CITY`, `courseOf` (the local `course()` gone), `expectCarveBars` = `carveBars(r.before, r.terrain, r.bodies, cap)` (the same three checks: no cell raised, the deepest cut ≤ cap, every body's bed longer than one cell and non-increasing), `cityHydrology` ×6, `northInlet` ×4, `traceOpts` ×6 (the hairpin's `opts`, the ridge test's `opts(terrain)`) |
| T-hydro: `relief-bar.test.ts:48–49, 53–61, 70, 137–138, 162` | `D8_STEPS` for the inline table; the cap part of `expectBars` is `carveBars(before.heightCm, after, [], cap, report.rivers)` — no cell raised, the deepest cut ≤ cap, every river's `maxCarveCm` ≤ cap; no bodies passed, so no new bed check enters the TOWN switch test (the bed stays `expectFrameRiver`'s); `courseOf` ×2; the comment "(checks/M0-e-02.md line 3; route (i), C-0175 (1) – (6))" → "(C-0175 (1) – (6))"; `expectBars`' own comment no longer claims a bed check it never made |
| T-hydro: `surface.test.ts:1–6, 13–20, 171–174` | the header and the regression comment as C-hydro-3 says; `centred(cols, rows)` is `gridOf(cols, rows, 2500, −1250 · cols, −1250 · rows)` (kept as a local for its name); `fieldOver` from `support.ts` |
| T-hydro, kept apart | `referenceFill`, `brute`, `rolling`, `Left extends MeanderDraws`, `reachOf`, `terrainOf`, `clone`, the fixtures of `fixtures.ts`, `bedAlong`'s grid literal (`support.ts`, the bed oracle's own statement of the raster grid), `pipeline.test.ts` and `strategy.test.ts` (unchanged files) |

**The two dropped throw texts (J301 Q1).** `grep -rn "a grid of no columns\|a divisor of" plat/ --include=*.ts
--include=*.mts --include=*.mjs --include=*.js --include=*.json` (outside `node_modules` and `dist`) finds no pin, before
or after; before, the only occurrences were the two throw sites (`trace.ts:147`, `strategy.ts:37`). *Unreachable from the
package's doors:* `invOf(cols)` refuses only when `cols < 1` (`ratio`'s count floor), and every hydrology grid the package
builds has `cols ≥ 1` (`hydroGridOver` reads `coveringGrid`, whose `ceilDiv` of a positive extent by a positive cell is
≥ 1; the raster's `heightGrid` takes `Math.max(1, …)`; `runRivers` refuses a terrain under 2 × 2 first); `quotient`'s
divisors are `ax · 2²⁰` or `ay · 2²⁰` on the side the ray hits, where `|component| ≥ 1 ÷ √5` at every frame aspect in
[½, 2] (`strategy.ts`'s own comment), so the divisor is ≥ 4.6 × 10⁵ cm. *Reachable only by hand-built unlawful
input to a public helper:* the NO-SHIFT probe shows the four places: `inletMasks` and `edgePoint` on a hand-built
0-column grid (before `'trace: a grid of no columns'`, after `'hydro grid: 0 columns'`), `inletOf` with a zero
reach (before `'river: a divisor of 0'` / `'… of 2.97e-10'`, after `'course: a length of 0 cm'` / `'… of 2.97e-10 cm'`)
— the same `RangeError` class, the same trigger, at the same call; only the unpinned text differs.

**NO-SHIFT (J260 (3)).** A probe (a vitest file placed only in the lane's mirror, never in the tree) printed 18 164
lines before and after: the runtime names of `src/index.ts` (raw), `hydro/index.ts` (raw), `terrain/index.ts` and
`water/index.ts`; the hydrology (heights, filled surface, flatRank, flowDir, flowAccum, flood, flats, d8) of the relief
fixtures at TOWN, CITY and METROPOLIS × 60 m and 3 000 m × the rung's and the coarse cell (12 runs); 215 `runRivers`
runs — the relief bars' CITY rivers ± `hydroCoarsen`, the valley along its bearing ± the switch, the TOWN switch pair,
16 more relief seeds and bearings with tributaries, the seven small fixtures × seven requests × three seeds plus F-WORK
and the switch, 20 valley seeds, ten bearings with a tributary — each run's bodies (course, controls, nextControl,
widthProfile, lifecycle), report and terrain arrays after the carve; direct traces, knotVertices, widthProfile, planCarve,
inletOf (5 bearings × 4 shifts × 2 excludes), edgePoint at every border cell × 9 codes, inletMasks, riverSurface,
descentLine, recomputeCorridors with accumulate, flowCode samples on each fixture; 400 random small fields through the
pipeline and the river surface; 20 000 point–segment and segment–segment distances on integer and double inputs
(degenerate segments and segments below the 1 cm² floor included); 300 random walks through `firstSelfTouch`, `chaikin`,
`rounded`, `pointAtArc`, `rasterise`, `cellAt`; `widthCm`; and 21 throw and refusal texts. Before (the pre-round
mirror): sha256 `ed69022a1db2de26…`; after (the round's sources): `4f15104d9b7c945a…`; 18 160 lines identical, the 4
that differ are the dropped texts above. The pre-round tests pass on the round's sources (56/56) and the round's
tests on the pre-round sources (56/56). The non-comment lines of `hydro/index.ts`, and `src/index.ts`,
`terrain/index.ts`, `water/index.ts` whole, are byte-identical; the runtime names of the barrel (raw in the probe) and of
every folder index are identical (API frozen, J263 Q1).

**Refusals (J264 (5), J290).** Over the probe's 215 river runs (the relief bars' family and the seed sweeps):
`runRivers` refusals 0 → 0. Delivered tiers identical before and after: `river` full 125, degraded 90 (the declared core
miss and the degraded stubs of C-0173 (6) / C-0175 (8) — a delivery tier, not a refusal), tributaries full 60,
`river.islands` omitted 21 (M1, §4b). No refusal to class.

**Mutant-kill map** (by title; nothing moved): as plan §3.2 lists — K01 → "the inlet rung moves the inlet …"; K02 →
"knots sit mostly on alternating sides …"; K03 → "re-trace from the last good knot (rung 2) …"; K04, K05 →
`pipeline.test.ts` tie order / away term; K06 → "equals the exact minimal depression-free surface …"; K07 → "types a
depression deeper than the lake threshold …"; K09, K10, K25 → the width law, the control knots; K11 → "carveCourse
refuses …"; K12 → "F-WORK: …"; K13, K23 → the corridor tests; K14 → "the switch changes only the cell size"; K15, L3c →
`surface.test.ts`; K17 → "a sink in the course …"; K18 → "with no bearing the inlet lies on the highest edge …"; K19 →
"the inlet rung (rung 3, an attempt) …"; K20, F1 → "a degraded river reports reachesCore …"; K21 → "the basic estuary
widens …"; K22 → "a tributary from the east edge joins the river"; K24 → "a self-touching course is re-traced …"; L3a,
L3b, L3d, L3f, L3g → `relief-bar.test.ts`; L3e survives (N-1, hardening). This round re-introduced 41 targeted mutants
in its mirror (`--bail=1`, the whole `test/hydro` folder, W = 1), each against the consolidated tests:

| id | aimed at | mutation | first red title |
|---|---|---|---|
| A1 | H-1 `arenaReach` | reach.y − 100 | relief-bar "CITY: a river from the highest edge …" |
| A2 | H-1 `cellCentre` (`centreOf`) | x + 100 | "knots follow the descent line's bends …" |
| A3 | H-1 `cellCentre` (`lineApproach`) | cell c + 1 | "with no bearing the inlet lies on the highest edge …" |
| A4 | H-1 `generatedLifecycle` | epoch + 1 | strategy "returns the input water with the rivers appended …" |
| A5 | H-1 `isBaseRung` | never refuse | strategy "refuses a rung outside the base ladder …" |
| A6 | H-1 `RAD_PER_CDEG` | × 1.05 | "the inlet rung delivers: attempt 1 …" |
| A7 | H-1 `rasterGeom` delegation | originY + 800 | "a river from the north edge runs down the valley …" |
| B1 | H-2 `slopeKey` | orthogonal × 2 dropped | "with no bearing …" |
| B2 | H-2 `steepest` strict `>` (K04) | `>=` | pipeline "D8's tie order is E, NE, N, NW, W, SW, S, SE …" |
| B3 | H-2 `flowCode`'s first phase | only on the border | pipeline "every flat drains to its spill point …" |
| B4 | H-2 corridor neighbours (K23) | never re-pointed | pipeline "a corridor drains along itself …" |
| B5 | H-2 the descent's `slopeKey` | code k + 1 | relief-bar "the switch changes only the cell size …" |
| C1 | H-3 `invCols` | reads rows | pipeline "equals the exact minimal depression-free surface …" |
| C2 | H-3 `inletMasks`' row | rows' reciprocal | surface "outlets are the open border …" |
| D1 | H-4 `rowOf` | `Math.floor` | **survived** — note N-c1-1 |
| D2 | H-4 `rowOf` (corridor neighbours) | row + 1 | **survived** — note N-c1-2 |
| D3 | H-4 `rowOf` (`descends`) | row − 1 | relief-bar "CITY: a river along a valley on its bearing …" |
| D4 | H-4 `rowOf` (`descentLine`) | row − 1 | surface "the descent is steepest …" |
| E1 | H-5 `cellIndexAt` | i, j swapped | relief-bar "CITY: a river along a valley on its bearing …" |
| E2 | H-5 `widthProfile`'s cell | y + one cell | "a river's width profile follows its corridor's accumulation …" |
| F1s | H-6 `segParam` | upper clamp dropped | "a river from the north edge …" (the carve bars) |
| F2s | H-6 `segParam` | lower clamp dropped | "a river from the north edge …" (the carve bars) |
| F3s | H-6 `segParam` | guard `len2 > 0` | **survived: equivalent** (plan H-6's argument: `ratio`'s 1 cm² floor refuses 0 < len2 < 1 and gives t = 0); the NO-SHIFT probe is identical under it, 0 of 18 164 lines |
| G1 | H-8 in-degree | capped at 1 | relief-bar "CITY: a river from the highest edge …" |
| G2 | H-8 cycle refusal | dropped | pipeline "refuses a field whose directions hold a cycle …" |
| H1 | H-9 the ray's divisor | unscaled (`ax`, not `ax · 2²⁰`) | **survived** — note N-c1-3 |
| K01, K02, K03, K11, K13, K17, K18, K21, K22 | round 1's mutants | as `checks/M0-e-02.md` | each red on its mapped title |
| K20 | round 1's degraded pick | `a.dist2 > b.dist2` | **survived** — note N-c1-4; its other half K20b (`return b.trace.ok`) red on relief-bar "CITY: a river from the highest edge …" |
| F1, L3a, L3c, L3g | close-r1's | as `checks/M0-e-02.md` | "a degraded river reports reachesCore …", "a river from the north edge …", surface "outlets are the open border …", "with no bearing …" |

36 red, F3s equivalent, D1 D2 H1 K20 the notes below. D2, H1 and K20 were each also replayed on the pre-round sources
with the pre-round tests (the same mutation at the same pre-round line: `Math.round((c − ci) · inv) + 1`;
`quotient(reach.x · dy, ax)`; `a.dist2 > b.dist2` in `better`): each survives there too, 56/56 — inherited pin gaps,
not this round's. Each of D2, H1, K20 is non-equivalent: the NO-SHIFT probe sees it (83, all-throw, 259 differing
lines). D1 is identical on the probe.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-c1-1 | **`rowOf`'s rounding has no fixture where it matters.** Mutant D1 (`Math.round` → `Math.floor` in the shared helper) survives the hydro set (56/56) and leaves the NO-SHIFT probe identical: no grid the tests or the probe build has a width where `j · cols · fl(1 ÷ cols)` falls below j. Up to 600 columns 37 widths do (49, 98, 103, 107, 161, …; `49 · fl(1 ÷ 49)` = 0.9999999999999999), and there `Math.floor` would give row j − 1 — the reason C-0044's form rounds. Inherited (the 22 inline sites were equally unpinned). | A property test: `rowOf(c, c % cols, invOfCols(cols)) === Math.floor(c / cols)` for every c of grids of 1 – 5 000 columns, 49 among them. D1 must go red. | hardening (with N-1) |
| N-c1-2 | **`recomputeCorridors`' neighbour scan has no fixture that sees a shifted row.** Mutant D2 (the neighbour loop's row + 1) survives (56/56), and the same mutation survives on the pre-round sources and tests; the probe sees it (83 lines: the relief runs' bodies and terrains). The pipeline fixture's corridor spans the whole column, so a one-row shift still meets every neighbour. | A corridor that stops short of the border in `pipeline.test.ts` "a corridor drains along itself …", asserting the cells beside its last cell re-point. D2 must go red. | hardening |
| N-c1-3 | **No test casts the inlet's ray onto an east or west edge at an oblique bearing.** Mutant H1 (the divisor `ax` unscaled, so `ratio`'s 1 cm floor refuses it and `lengthQuotient` throws) survives (56/56), and survives on the pre-round sources (`quotient`); the probe's bearing sweep throws on it. The tests' bearings are 0, 2363, 4000, 9000 and 18000 (three onto the north edge, the two axes). | An `inletOf` case at a bearing of 60° (and 240°) on the 32 × 32 plane of "the inlet rung moves the inlet …", asserting the point on the east (west) edge at reach · cot. H1 must go red. | hardening |
| N-c1-4 | **The degraded pick's distance order is unpinned.** Mutant K20 (`betterRiver`'s `a.dist2 < b.dist2` → `>`) survives (56/56), and survives on the pre-round sources and tests (`better`); round 1's table listed a K20 as killed against round 1's code, before fix round 1 rewrote the pick (C-0175). Its fitting-first half (K20b) is red. The probe sees K20 (259 lines). The fixture of "a degraded river reports reachesCore …" fails all three attempts with stubs on one side of the ridge, so any pick satisfies its assertions. | Assert, on that fixture, that the delivered attempt is the one whose delivered course passes nearest the centre (`centreDist2` recomputed by the test over the three attempts' traces). K20 must go red. | hardening |

### The closing check's notes (lane `check/M0-e-02-consolidate-close-1`, 2026-10-12; verdict `checks/M0-e-02-c1.md`)

None of these is a blocker. Each surviving mutant below also survives the pre-round tests on the pre-round sources
(56/56; the same mutation at the same pre-round line), so this round lost no kill. The checker confirms N-1 (L3e) and
N-c1-4 (K20) with its own runs.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-c1-5 | **The course's Chaikin smoothing has no test that fails without it.** K24 makes `traceRiver`'s course `rounded(chaikin(knots, 0))`. K24c sets `CHAIKIN_ROUNDS = 0`, which also covers `lineFault`. Both survive the hydro set (56/56) before and after. The NO-SHIFT probe sees them (598 lines differ). Round 1's record lists K24 ("no Chaikin smoothing") as killed, but that was against round 1's code. The pre-round tree (after fix round 1, C-0175) already lets it pass, and the plan's §3.2 still maps K24 to "a self-touching course is re-traced …". | A test that the delivered course is the knots' three-round Chaikin smoothing: the course equal to `rounded(chaikin(knots.at, 3))`, recomputed by the test from the trace's knots with `params.ts`'s three rounds written as a literal (never `CHAIKIN_ROUNDS` read from src). K24 and K24c must go red. Correct the plan's map row. | M4 (hardening) |
| N-c1-6 | **`inletMasks`' wall on the inlet's own edge has no direct test.** K15′ makes the inlet edge's cells neither walls nor outlets. It survives before and after, and the probe differs on 652 lines. L3c (the same cells made outlets) is red, but the "walled, not merely closed to outflow" half is unpinned. `surface.test.ts` hands `riverSurface` its own walls, never `inletMasks`'. | Assert `inletMasks(g, inlet, undefined)` on a small grid: every border cell of the inlet's side (both sides at a corner) is `edge = 1, outlet = 0`, every other border cell is `outlet = 1`, and `stop` cells are added as outlets. K15′ must go red. | M4 (hardening) |
| N-c1-7 | **`edgePoint`'s row on an east or west border cell is unpinned.** N02 reads the row with 1 ÷ (cols + 1). It survives before and after (the same mutation of the pre-round `invOf(cols + 1)`), and the probe differs on 238 lines. The tests' inlets and outfalls lie on the north and south edges, where the row is overwritten by `±reach.y`. This sits beside N-c1-3 (no oblique ray onto an east or west edge). | One `edgePoint` case per side on a non-square grid: an east cell gives `{ x: reach.x, y: round(centre y) }`, a west cell gives `−reach.x`. N02 must go red. | M4 (hardening) |
| N-c1-8 | **Two helper comments name readers that R3 will add.** `course.ts` `segParam`'s "(the water folder's segment predicates)" and `hydro/index.ts`'s "helpers for the sibling folders to import by path" describe the plan's R3. Today no file outside `src/hydro/` imports `segParam`, `cellIndexAt`, `rowOf`, `invOfCols`, `slopeKey` or `lengthQuotient` (`water/` imports `arcLengths`, `pointAtArc`, `cellAt`, `rasterise`, `XY`, `D8_DX`/`D8_DY`). This is not a mismatch with the code: the exports exist for that purpose (J270 (b)). | Nothing if R3 (M0-e-03's consolidation, plan §1.3) lands and adopts them. If R3 is dropped or deferred past M0, reword the two comments to "shared by path inside `@plat/site`". | R3 (M0-e-03 C1) |

## Hardening round S1 (lane `build/M0-e-02-fix-s1`, 2026-10-14; J237 (2), J263, J264, J290, N-45, N-58) — the builder's row-by-row outcome

The session's hardening round of M0-e-02 on the inventory's FIX-NOW rows (`hardening-inventory.md`: M0-e-02:146 – 149,
159 – 162 = N-c1-1 – N-c1-8) and the queue row L27 (b) (`docs/M0-FIX-QUEUE.md`; site-plan §4 "Two cell-index
arithmetics", §5 Q7 (b)). Every row read whole at its source note above; the inventory's fix shapes taken as written,
except where stated. Inside the item's owns: additions to four test files (`pipeline.test.ts`, `river.test.ts`,
`surface.test.ts`, `strategy.test.ts`) and one comment (`src/hydro/index.ts`); no source behaviour changed, so no
digest, golden, register, refusal code or message text moves and nothing is re-recorded; no export of a folder index
or the barrel added, removed or renamed (J263 Q1: `hydro/index.ts`'s export lines byte-identical, its header comment
alone reworded). The hydro set goes from 56 to 62 tests (5 files), green in the tree and in the lane's mirror.

| row | outcome | the pin (title) and what it asserts | mutant (in the lane's mirror, `vitest run --maxWorkers=1 --bail=1 test/hydro`) |
|---|---|---|---|
| N-c1-1 | **pinned** | `pipeline.test.ts` "recovers floor(c ÷ cols) for every row of grids of 1 – 5 000 columns (49 among them), at the first, middle and last column" (every width 1 – 5 000, ≥ 64 rows and ≈ 204 000 cells' rows each, columns 0, cols ÷ 2, cols − 1; asserts `49 · invOfCols(49) < 1` and that > 1 000 products fall below their row, so the rounding is exercised) and "the property over random cells of random grids up to 5 000 columns" (fast-check, PR size) | D1 (`rowOf`'s `Math.round` → `Math.floor`): **red** on the first title |
| N-c1-2 | **pinned** | `pipeline.test.ts` "a corridor drains along itself and off the grid; …" (title kept) gains a second fixture: a corridor rising at row 3 of a level 7 × 7 field and draining north off the grid — exactly 11 neighbours (rows 2 – 6 beside it), each re-pointed onto it with rank 0, the three below its first cell NE / N / NW, rows 0 – 1 unchanged. The note's "cells beside its last cell": the corridor stops short at its upstream end here (an exit-less corridor must leave by the border); a scan one row off misses (row + 1) or adds (row − 1) a row either way | D2 (the neighbour loop's row + 1): **red**; D2b (row − 1): **red** |
| N-c1-3 | **pinned** | `river.test.ts` "the inlet rung moves the inlet: …" (title kept) gains 60° and 240° on its 32 × 32 plane: `{ edge: 0, inlet: { at: { x: 40 000, y: round(40 000 · cot 60°) }, cell: that row's east cell } }` and its west mirror (cot computed by the test from `Math.cos`/`Math.sin`, not `dmath`) | H1 (the east/west divisor `ax` unscaled): **red** (`lengthQuotient` throws); H1w (the north/south divisor `ay` unscaled, its twin): **red** |
| N-c1-4 | **pinned** | `river.test.ts` "a degraded river reports reachesCore on the course it delivers, …" (title kept) recomputes the three attempts on its fixture (seed 1's streams, the attempt shift, `inletOf`, `traceRiver`, the cut before `cutAt` then back until `planCarve` fits — the test's own `truncated`), measures each delivered course's squared distance to the centre with the test's own point–segment distance, asserts the three are ≥ 1 m² apart, none fits, and the run delivers the nearest attempt's course | K20 (`betterRiver`'s `<` → `>`): **red** |
| N-c1-5 | **pinned** (the plan's map row: **reported**) | `river.test.ts` "the course is the knots' Chaikin smoothing, three rounds, rounded to the centimetre (…)" — 16 traces (valley, sink, ridge, eastward × 4 seeds; re-traces at halved offsets among them, asserted present) and 4 delivered bodies: the course equals the test's own corner cutting of the knots, 3 rounds as a literal, rounded, consecutive repeats dropped, and has > 4 vertices per knot | K24 (the trace's `CHAIKIN_ROUNDS` → 0): **red**; K24c (`CHAIKIN_ROUNDS = 0` in `params.ts`): **red**. The plan's §3.2 map row ("K24 → a self-touching course is re-traced …") lives in `consolidation/site-plan.md`, the session's file: K24 and K24c now map to this title — reported for the session to correct there |
| N-c1-6 | **pinned** | `surface.test.ts` "inletMasks: the inlet's own side is walled (never an outlet), every other border cell an outlet, a tributary's stop cells outlets too (…)" on a 6 × 5 grid: inlets on the north edge's middle, the west edge, the north-east corner (both sides walled), and an east inlet with two interior stop cells (outlets) — every cell's `edge` and `outlet` asserted | K15′ (the inlet side's cells neither walls nor outlets): **red** |
| N-c1-7 | **pinned** | `river.test.ts` "edgePoint: an east or west border cell keeps its centre's row, a north or south one its centre's column, on a non-square grid (…)" — 5 × 9 cells: every east cell (code E) at `{ x: reach.x, y: centre y }`, every west cell (W) at `−reach.x`, and the north/south rows likewise | N02 (`edgePoint` reads the row with 1 ÷ (cols + 1)): **red** |
| N-c1-8 | **fixed (comment)** | R3 (M0-e-03's consolidation, lane `build/M0-e-03-consolidate-1`, closed PASS by `checks/M0-e-03-c1.md`) adopted two of the six helpers: `water/geometry.ts` imports `segParam`, `water/outfalls.ts` `cellIndexAt`; `rowOf`, `invOfCols`, `slopeKey`, `lengthQuotient` have no reader outside `src/hydro/` (grep inside `plat/packages/`). `hydro/index.ts`'s header now names the helpers "shared by path inside `@plat/site`", the two water readers, and the four read by the folder's own files. `course.ts`'s `segParam` comment ("(the water folder's segment predicates)") is now exact and stays | comment-only (the text is the deliverable) |
| L27 (b) | **pinned (measured)** | `strategy.test.ts` "the cell under a point: hydro's cellAt divides through ratio where the sampler's flowAt multiplies by the reciprocal — on CITY's grid they differ a few ulps below 8 of its 63 column boundaries, measured, not assumed (…)": on the SMALL CITY terrain's hydro grid (2 500 cm, 64 × 64, origin −80 000), `flowAccum` holding each cell's index, every point within ±64 ulps of every boundary but the one at 0, on both axes (16 254 points): `cellAt` and `terrainSampler(…).flowAt` disagree at exactly 10 points per axis — boundaries 24, 25, 48 – 52 at 2 ulps below, 26 at 3 – 5 below — each kept in the lower cell by `cellAt` and moved up by the reciprocal. The equality is not assumed and the difference is pinned: a unification of either side empties the list (a declared shift) | L27b (`cellAt` multiplies by `1 ÷ cellCm`): **red**; L27b′ (the sampler's `flowAt` divides — M0-e-01's file, mutated in the mirror only to show the pin sees that side too): **red** |

**Measured, for L27 (b) (scratch measurement, node, the two expressions on the same `x − origin`).** Neither form is
exact against the true column there: the subtraction `x − origin` already rounds (on the same ±64-ulp probe of every
boundary, `cellAt` and the reciprocal each miss the exact column on 195 and 205 of 8 127 points at 2 500 cm; 276 / 277
at 2 000; 168 / 168 at 3 200; 314 / 314 at 1 600). With the origin at 0 and integer centimetre offsets they never
differ at any lawful cell (500, 800, 1 000, 1 600, 2 000, 2 500, 3 200, 4 000 cm; every centimetre over ±200 cells); one
ulp below a boundary at origin 0 they differ at 22 of 1 024 boundaries for 500, 1 000, 2 000 and 4 000 cm, 164 of
9 216 ±4-ulp points at 2 500, and never at 800, 1 600, 3 200. Random near-boundary doubles on the arena origin:
198 of 400 000 at 2 500 cm, 0 at 1 600 / 2 000 / 3 200 / 4 000. So the difference is real only for unrounded points
within a few ulps of a boundary, chiefly at CITY's 25 m cell — a point no record carries (courses are recorded in whole
centimetres): FAIL SAFE NOW holds and no unification is proposed; the pin makes any future one a declared shift.

**Mutant table (12 targeted, all red; each file restored from the tree and confirmed with `cmp -s` before the next).**
Run in the one mirror `waves/selfcheck-build-M0-e-02-fix-s1` (isolation proven: no link into the tree; `@plat/kernel`'s
realpath inside the mirror); the unmutated mirror 62/62 first. D1 → `pipeline` rowOf loop title; D2, D2b → the corridor
title; H1, H1w → "the inlet rung moves the inlet …"; K20 → "a degraded river reports reachesCore …"; K24, K24c → the
Chaikin title; K15′ → the inletMasks title; N02 → the edgePoint title; L27b, L27b′ → the cell-under-a-point title. D1,
D2, H1, K20, K24, K24c, K15′ and N02 each survived the pre-round tests on these sources (the source notes above, 56/56);
each is now killed by its own pin, the first (and, under `--bail=1`, only) failing title.

**Refusals (J264 (5), J290, N-58).** The lane's census probe (a vitest file in the mirror only): the seven small CITY
fixtures × eight requests (bearings 0, 23.63°, 60°, 90°, 240°, the highest edge, an estuary, a tributary from 90°) ×
seeds 1 – 3, plus F-WORK and the `hydroCoarsen` switch — 170 `runRivers` runs. Before (the tree at the round's start)
and after (the round's files): refusals **0 → 0**, the output byte-identical (sha256 `c1fd0692809c4461…`): river full
78, degraded 92 (C-0173 (6) / C-0175 (8)'s delivery tier, not a refusal), tributary full 21. No refusal to class.

**Gates (re-run in a fresh container under the CONTINUE RULE, 2026-10-18; the 2026-10-14 RELATED run never reported).**
install --frozen-lockfile 0; lint 0 (eslint 1 141 files 0 / 0, probe-red ok, 9 whole-tree checks); build 0; NEAR
`packages/site/test/hydro` 5 files 62 / 62 at the PR size (the relief bar inside); RELATED@1000
(`vitest related --run --maxWorkers=1 packages/site/src/hydro/*.ts`, `PLAT_FUZZ_RUNS=1000`) 222 files 2 682 / 2 682,
exit 0. The twelve mutants above are the 2026-10-14 mirror's record (finished, not re-run).

### The closing check's notes on round S1 (lane `check/M0-e-02-close-s1`, 2026-10-19; verdict `checks/M0-e-02-s1.md`)

None is a blocker: each survivor below also survives the pre-round tests (main `8ae5be6`, blob-verified) on the same
sources (56/56), so the round lost no kill; each is a pin gap on behaviour that is correct today (N-45: a further
hardening test).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s1c-1 | **The corridor's last cell's own neighbours are unpinned.** Mutant D2c (`recomputeCorridors`' neighbour scan skips each corridor's last cell: `cor.cells.slice(0, -1)`) survives the hydro set (62/62) and the pre-round set (56/56). It is not equivalent: on a level 7 × 7 field a corridor (3,2) → (3,5) then diagonally to (4,6) on the north border re-points 15 neighbours, D2c 13 — (5,5) keeps E instead of NW and (5,6) N instead of W (this checker's probe). N-c1-2's pin (a corridor ending straight on the border) cannot see it: the last cell's neighbours are all beside the previous cell or off the grid. The round's statement that a corridor short of the border is impossible holds for `exit: -1` only; a tributary corridor (`exit ≥ 0`) ends short of the border. The census (318 runs) is identical under D2c because it digests the water bodies, not the field. | One fixture in `pipeline.test.ts`: a corridor whose last step is diagonal onto the border (or a tributary ending at its exit beside a cell no other corridor touches); assert the two cells beside the last cell only re-point onto it. D2c must go red. | M4 (hardening) |
| N-s1c-2 | **The degraded pick's tie-break ("then the earlier attempt", `betterRiver`'s doc) is unpinned.** K20t (`a.dist2 < b.dist2` → `<=`, the later attempt wins a tie) survives 62/62 and 56/56. Ties occur on lawful input: the census changes on 2 of 318 runs — `valleyFallingEast` and `eastward`, bearing 45°, seed 3: delivered attempt 0 → 2 (water digest `9dd88857…` → `5e7acffd…`). Deterministic either way, so it fails safe. | Assert attempt 0 is delivered on `valleyFallingEast` at 45°, seed 3 (or a hand-built two-attempt tie). K20t must go red. | M4 (hardening) |
| N-s1c-3 | **`edgePoint`'s clamp of the cross coordinate to ±reach is unpinned.** N02c (the `y` clamp removed) survives 62/62 and 56/56; the census is identical. Not proven equivalent: `coveringGrid` can overshoot the height extent by up to one hydro cell, so a corner cell's centre can lie up to half a cell beyond `reach.y`. | An `edgePoint` case on a grid whose corner centres lie beyond reach (an east corner cell gives `y = ±reach.y`). N02c must go red. | M4 (hardening) |


## Hardening round S2 (lane `build/M0-e-02-fix-s2`, 2026-11-10 – 11; leg 2 of the merged round M0-e-01 S2 → M0-e-02 S2 → M0-e-03 S4, J443, J733; J237 (2), J238, J263, J264, J290, N-45, N-58) — the builder's row-by-row outcome

The session's hardening round S2 of M0-e-02 on the rows the second re-triage found still open: the queue row Q123
(`docs/M0-FIX-QUEUE.md`, read whole) and this file's notes N-s1c-1 – N-s1c-3 (the closing check of round S1, read
whole above). Leg 1 (M0-e-01 S2, C-0489) changed `terrain/heightfield.ts`; this leg reads it (`hydro/strategy.ts`
still imports `generatedLifecycle` by path from there) and edits none of it. Inside the item's owns only:
`src/hydro/trace.ts` (the fix and one comment), `src/hydro/params.ts` (one comment), and four test files plus the
fixtures (`fixtures.ts` `gully`; `pipeline.test.ts`, `river.test.ts`, `relief-bar.test.ts`). No export of
`hydro/index.ts` or the barrel added, removed or renamed (J263 Q1); no message text changed. The hydro set goes from
62 to 67 tests (5 files), green in the tree and in the lane's mirror.

| row | outcome | the pin (title) and what it asserts | mutant (the lane's mirror, `vitest run --maxWorkers=1 --bail=1 packages/site/test/hydro`) |
|---|---|---|---|
| N-s1c-1 | **pinned** | `pipeline.test.ts` "the corridor's last cell's own neighbours re-point onto it: a last step diagonal onto the border (…)": the source note's level 7 × 7 field, corridor (3,2) → (3,5) then diagonally to (4,6) on the north border, bed falling 10 cm a cell: `{ corridorCells: 5, neighbours: 15 }`, the corridor's codes N N N NE N, (5,5) → NW and (5,6) → W with rank 0, and each of the 15 cells beside the corridor (counted by the test's own scan) drains onto it | D2c (the neighbour scan over `cor.cells.slice(0, -1)`): **red** (13 neighbours) |
| N-s1c-2 | **pinned** | `river.test.ts` "the degraded pick breaks a tie on the distance by the earlier attempt (…)": `valleyFallingEast` and `eastward` at 45°, seed 3 — the three attempts arrive at one inlet (the corner clamp beside the frame, asserted per attempt), each fits, none reaches the core, all three pass the centre nearest at that inlet (one distance, recomputed with the test's own point–segment distance), attempt 2's course differs from attempt 0's; the run delivers attempt 0 and its course | K20t (`betterRiver`'s `<` → `<=`): **red** (attempt 2 delivered) |
| N-s1c-3 | **pinned** | `river.test.ts` "edgePoint clamps the cross coordinate to the reach where the grid overshoots the arena (…)": 5 × 9 cells of 25 m reaching a whole cell past a reach of (3 750, 8 750) cm, so the corner centres lie 1 250 cm beyond it on both axes (asserted): the four corner cells under E, W, N and S each give the reach's corner; two inner east cells keep their centre's row | N02c (the `y` clamp removed): **red**; N02x (the `x` clamp removed, its twin): **red** |
| Q123 | **fixed** (the trigger was wrong for the degrades whose descent line fits — outcome (a), a declared shift) **and pinned as the fixture's** (the rest — outcome (b), reported) | `river.test.ts` "re-trace at its limit (rung 2): when no halving of the offsets cures the course, the descent line itself is re-traced from the inlet and delivered if it fits — a gully (…)" on the new fixture `gully` (a straight gully along x = 12.5 m, walls 1 : 1): five streams, each three re-traces failing on the carve, then the fourth from the inlet; ok, scale 0, the knots the inlet, one per line cell 25 m apart on the axis with offset 0 and the outlet, the course their Chaikin smoothing (the test's own), within the cap; through `runRivers` at seeds 1 – 3: attempt 0, full at tier 2, no inlet rung, retraces 0 0 0 0, the carve bars. `relief-bar.test.ts` "Q123: on the 3 000 m relief with the river fixture's bearing (from the west) …" (CITY, `RELIEF_3000`, `{ inflowBearingCdeg: 27000, mouth: 'none' }`): keys 2, 4, 8 — degraded before the round — fit, leave by the frame with every bar, the delivered attempt's last re-trace from the inlet, its controls exactly the inlet, the cell centres of the descent line on the surface walled at the inlet's edge alone, and the outlet; keys 12, 14, 28 stay degraded (outfall sink, tier 4, F-RIVER) and for every attempt the descent on the river's surface stalls at the inlet (`[inlet.cell]`, stuck), and on the surface at carveMaxCm itself the line stalls or its course cuts the raster past the cap | Q1 (the last re-trace removed): **red** (gully); Q2 (its carve check removed): **red**; Q4 (its stall check removed): **red**; Q6 (its re-trace event dropped): **red**; Q9 (`scale: 0` → 1): **red**; Q8 (the closed cells walled in it too): **red**; Q10 (a knot every other line cell): **red**; LE1 (`lineEnd` reads a join's end from the last line cell, not the joined cell — the refactor's): **red** (the tributary title, which now asserts the confluence point); Q3 (its touch check removed): **survives** — not proven equivalent; see below |

**Q123 — measured first, then classified (the brief's order; no source change before the classification).**
*The probe* (vitest files in the mirror only): S1 alone through `@plat/layout`'s base registration and runner — the
site spike's `relief-3000` fixture (`bench/src/site/fixtures.ts`: RIVER_BLUEPRINT's river from the west on a 3 000 m
hill of 1 200 m radius under the centre, hilly ground) at CITY, seeds 1 – 200, the default configuration and the
coarse one (`hydroCoarsen` and the `hydro.cells` limit as the spike passes them), the stage's own context with fresh
streams; each attempt replayed with the module's exported pieces (`inletOf`, `traceRiver`) and its failure classed,
then the river stage run on the tree's sources at the round's start (`src/hydro` hash-verified 19 / 19 against
`landed/M0-e-02.json`) and on the round's. *Before:* the river fits on 145 of 200 default seeds and 137 of 200 coarse
(the queue's 144 of 199 and 137 of 200: the spike's one missing default run is its own, after S1), reaches the core
on none (the hill stands on it). Every degraded run is one where all three attempts fail. *Why* (the replay, seeds
1 – 67 / 1 – 66, 133 runs, 399 attempts): two kinds and no other. **(A)** 131 attempts fail after their three
re-traces — on the carve (118), a touch (7) or a line stalled by the cells the re-traces closed (6) — while the
river's descent line from the same inlet, the course through its cells' centres with no offset, fits the cap; 14 of
the 39 degraded runs are of this kind only. **(B)** 75 attempts stall at the inlet itself: on the river's surface
(flooded from the open edges, the inlet's edge walled, C-0175 (1) – (2)) no neighbour of the inlet is admitted, so the
descent has nowhere to go; 25 degraded runs have all three attempts so. Judged against §4.2 S1 (3) and §5.2 F-RIVER:
(A) is a river the rules admit — "a self-touching course is re-traced with the offsets halved", "a course that would
need more [carve] is re-routed by F-RIVER, never trenched", and the descent line is that re-route at the halving's
limit — degraded only because C-0173 (5)'s three re-traces ran out (each keeps the knots before its root at their
offsets): **the trigger was wrong, outcome (a).** (B) is a river the rules do not admit at M0: on relief-bar's keys
12, 14, 28, 29 the surface admits a neighbour of the inlet only at a cap of 250 – 5 000 cm, and even on the surface at
carveMaxCm (F-RIVER's carve rung at its own limit) the line stalls or its course cuts the raster past 400 cm — a
trench, which §4.2 S1 (3) forbids; the design's next rungs, S3's centre to the bank and the lake a sink becomes, are
M1's (§5.2, §4b). Where the land by the requested west inlet sits in a hollow of the hilly ground that drains out by
that walled edge, closed from the open edges by a rim deeper than the cap allows, no lawful course leaves it:
**the fixture's property, outcome (b)** — pinned (keys 12, 14, 28 above) and reported for the session to close the
rest of Q123 as the fixture's. Nothing needs a design-level rule or another item's file (outcome (c) not taken).

**The fix** (`trace.ts`, `traceRiver`): when RETRACE_MAX re-traces leave the course failing, F-RIVER's second rung is
taken to its limit — one re-trace more, whole, from the inlet, with the offsets at their limit, none: the course
through the river's descent line itself (the inlet, the line's cells' centres, its end on the arena's edge or at the
joined cell) on the surface walled at the inlet's edge alone (not the cells the earlier re-traces closed: they were
closed for knot courses, and the 6 class-A attempts that stalled did so on them); delivered when it passes
the same checks (no touch at the class's clearance, no raster cut past carveMaxCm, an outlet reached), its re-trace
reported (rung 2, value 0 — the inlet — with the line's own carve-rung events), `scale` 0; else the last try stands,
degraded, exactly as before. The draws are untouched (no knot of the line draws), so the stream and every later
attempt and tributary read what they read before. The course's end is now read by one helper (`lineEnd`) for every
try — the same three cases as before. A variant also re-tracing the line on the surface at carveMaxCm (rung 1 at its
limit) was measured and dropped: 0 more fits of 400 runs, every output identical.

**Declared shift (C-0104's form).** Only a trace that failed all its re-traces can change, and only where its descent
line fits; nothing else moves. *This item's tests:* no golden or digest — every assertion of the 62 earlier tests
holds unchanged; the relief bar's highest-edge runs (keys 60 and 3 000, ± `hydroCoarsen`), its valley run and its TOWN
switch run keep their water and terrain byte-identical (probe), the 3 000 m runs' report gaining the non-delivered
attempts' line re-traces (ladder uses 226 → 246 default, 355 → 394 coarse). *The census below:* 19 of 440 outputs
move — 16 on the new `gully` fixture (measured, not asserted before) and `valleyWithCrater` at seed 2 (bearing 0, its
estuary, its tributary request; default): attempt 1 at tier 3 → attempt 0 at tier 2, full both. *The spike's S1
(probe above, 200 seeds):* relief-3000 default fits 145 → 173 (rescued seeds 2, 8, 12, 20, 34, 39, 48, 57 – 58, 62,
75, 78, 100 – 101, 104, 114, 121 – 122, 134, 136 – 137, 145, 148, 151, 158, 167, 173, 180), coarse 137 → 152 (12, 31, 34,
63, 80, 103, 122, 145, 151, 158, 167, 175, 181, 183, 186); none lost; the water moves on 68 default and 48 coarse runs
(40 and 33 of them fitting before and after: a newly fitting attempt now nearer the centre), the report alone on 63
and 61 more; reachesCore 0 → 0. Residual degraded: default 27 (9, 28 – 29, 33, 37, 42, 46, 50, 61, 68, 87 – 89, 97, 102,
118, 129, 132, 139, 155, 165, 171, 185, 188 – 190, 194), coarse 48 — every one class (B). relief-60: fits 199 → 199 in
each configuration, reachesCore 55 → 56 default (seed 25) and 54 → 55 coarse (seed 156), the water moving on 16 and
15 runs; its one degrade (seed 46) is class (B). **Other items' files that will move, for M0-e-06 S4's re-run (not
this leg's to edit):** `plat/docs/build/summaries/M0-e-06.json` — relief-3000's `bedMonotone.numbers` (`fits`,
`frameOutfall`, `fittingMonotone`, `degraded`, `degradedMonotone`, `minFittingBedCells`, `minDegradedBedCells`, the
`observed` count) in both configurations, relief-60's `reachesCore` (55 → 56, 54 → 55), and whatever of the carve,
water-gate, span and census figures and the content anchor reads the moved courses; the site spike's refusal census
(the derivations whose river moved run S3 – S6 on another river). M0-e-03's water tests and every later stage that
reads S1's river on a moved seed are on the RELATED path (the gates below).

**The declared shift on the RELATED path: two pinned tests of other items move (named, not edited; rule (1)).** The
round's first RELATED@1000 (2026-11-10, ended unfinished with the seat) showed two red files; each was replayed in the
lane's mirror at `PLAT_FUZZ_RUNS=1000`, `--maxWorkers=1`, on the round's start sources (`src/hydro` hash-verified
against the before-image) — **12 / 12 green** — and on the round's — **6 of 12 red**, the same titles: the shift's,
not a foreign red. (i) `site/test/water/exit-bar.test.ts` (M0-e-03's; leg 3 of this merged round, M0-e-03 S4, reads
this leg's change): "three full CITY frames, …": seed 4's fast-ring fallback texts gain
`water:tributary:0: mouth: a pocket inside a pocket` beside `water:river:0: offset: a pocket inside a pocket` (the
kernel's buffer takes the ring: a fallback, not a refusal — `refused` 0, every hard invariant, deck and shore check
still pass on all three frames); the pin `fallbacks[4]` is the figure that moves. (ii)
`bench/test/site/spike.test.ts` (M0-e-06's; for M0-e-06 S4's re-run): the relief-60 fixture at the test size, seed 2
(900 ha frame; the derivation that three titles of "the river fixture's trace crosses the river only at water
gates …", one of "the water-gate receipt's own readings" and one of "containment never counts an S1 land face as held"
read): before, S1
delivered attempt 2 (full, tier 3, carve 390 cm, ladder uses 84) and S5 refused `E_SELF_INTERSECT`; after, attempt 0
— the course the line re-trace now fits, nearer the centre, so `betterRiver` takes it (full, tier 2, carve 231 cm,
ladder uses 54; water `80a57022…` → `b15aadbd…`, the probe's own hash of the water set) — and S3 refuses
`E_SELF_INTERSECT` on `town:10bqcwtcw044g`, so S3's commit and slice the five titles read are absent. The derivation's
refusals stay one (S5 → S3); relief-60 seed 1 is unchanged (attempt 1, water `422cb5c0…`, no refusal). Both S1
outputs are lawful (each course fits the cap, leaves by the frame, reaches the core); the refusal is S3's on a lawful
river — a downstream class for its owner, with this seed. The spike test's choice of seed 2 for its two-gates
derivation and the M0-e-06 summary figures above are the re-run's. No other red file had been seen when that run
ended; the full RELATED@1000 of this round is in the gates paragraph below.

**Refusals (J264 (5), J290, N-58).** The lane's census probe (a vitest file in the mirror only): the eight small CITY
fixtures (`valley`, `valleyWithSink`, `valleyWithCrater`, `valleyWithRidge`, `valleyFallingEast`, `eastward`,
`valleyWithSide`, `gully`) × nine requests (bearings 0, 23.63°, 45°, 60°, 90°, 240°, the highest edge, an estuary, a
tributary from 90°) × seeds 1 – 3 × {default, `hydroCoarsen`}, plus F-WORK on each — 440 `runRivers` runs, on the
round's start and on its end: refusals **0 → 0**; delivered river full 185 → 190, degraded 255 → 250 (a delivery tier,
not a refusal), tributaries full 48 → 48. The spike's S1 at 2 × 200 seeds × 2 reliefs: refusals 0 → 0. No refusal to
class.

**The surviving mutant.** Q3 — the last re-trace's touch check removed — survives the 67: the course through a descent
line's cells' centres touching itself at the class's clearance (10 m river, 3 m tributary, more than twice that apart
along it) needs the line to cross or double back within a cell, which the steepest strictly-lower step and the
surface's parent chain on a flat (a shortest path) are not seen to make on any fixture of the set (reasoned, PLAUSIBLE;
not measured over the census). Not proven equivalent; it fails safe (a touching
course is never delivered, the last try stands): a note for the hardening pass (N-45), not a fix.

**Mutant table (16 targeted; each file restored from the tree and confirmed with `cmp -s` before the next).** The one
mirror `waves/selfcheck-build-M0-e-02-fix-s2` (a `cp -a` copy; isolation proven before the first mutant: no link into
the tree, `@plat/kernel` and `@plat/layout` resolving inside the mirror), its sources equal to the tree's (`cmp`);
`--bail=1`, so the first failing title is the killer. D2c → the corridor's-last-cell title; K20t → the tie-break
title; N02c, N02x → the edgePoint clamp title; Q1, Q9 → the gully title; Q2 → "re-trace from the last good knot …"
(its ridge is invisible to the grid, so the line's course cuts past the cap and must not be delivered); Q4, Q6, Q8, Q10
→ the relief-bar Q123 title (the first of the two Q123 titles run; the gully title's 25 m knot spacing also asserts
Q10's case); LE1 → the
tributary title. Q3 survives (above). D2c, K20t and N02c each survived the pre-round set (the closing check's notes
above, 56 / 56 and 62 / 62); the gully and relief Q123 titles are red on the round's start (Q1 is that state's trace).

**Seat note.** Twice in this seat a probe and a short pin run of mine overlapped for under a minute (a 3-title
`-t N-s1c` run while the first probe ran; a probe restart whose orphaned worker went on appending until killed —
its mixed rows filtered out by their missing fields); no gate, census or mutant ran beside another run. The seat of 2026-11-10 ended on a usage limit while its RELATED@1000 ran; a
fresh seat continued from the lane's CHECKPOINT lines (2026-11-11): the tree's 19 hydro files hash-equal to the
gates' snapshot, the mutants above not re-run, the mirror rebuilt for the attribution replays above and removed.

**Gates (this round's tree; W=1, rule (6)).** `corepack pnpm install --frozen-lockfile` 0 ("Already up to date");
`corepack pnpm lint` 0 (eslint 1283 files, 0 errors, 0 warnings; `lint: probe-red ok`; the 9 whole-tree checks),
re-run after this paragraph, 0; `corepack pnpm build` 0. **NEAR** at full strength (PR size, `PLAT_FUZZ_RUNS` unset):
`vitest run --maxWorkers=1 packages/site/test/hydro` — 5 files, **67 / 67** (2026-11-11 19:05, seed 1552970066).
**RELATED@1000**: `PLAT_FUZZ_RUNS=1000 vitest related --run --maxWorkers=1 packages/site/src/hydro/trace.ts
packages/site/src/hydro/params.ts` (2026-11-11 19:06 – 21:16, seed 1091786238) — 273 files, 3 459 tests: **271 files
green, 6 tests red in 2 files, exactly the two attributed above** — `site/test/water/exit-bar.test.ts` "three full CITY
frames, …" (`fallbacks[4]` gains `water:tributary:0: mouth: a pocket inside a pocket`; for M0-e-03 S4, leg 3) and
`bench/test/site/spike.test.ts`'s five relief-60 seed 2 titles (S3 refuses `E_SELF_INTERSECT` on
`town:10bqcwtcw044g`, so `s3.commit` / `s3.slice` are absent; for M0-e-06 S4). No other red: none of J176's five
Mac-reference files and no KI red appeared (green or not on the path). By the RELATED rule these two reds are the
item's (`trace.ts`, changed, is on both files' import path), and they can be cleared only in other items' files
(rule (1)): the declared shift's two named re-pins, **for the session's ruling** (let leg 3 and M0-e-06 S4 absorb
them, or narrow the fix). The landed records and `landed:verify` follow this paragraph (the lane's log).

**Session ruling J766 (2026-11-11, on the hand-back of 21:20Z; the block is lifted).** (1) Q123's fix stands as the declared shift stated above (relief-3000 CITY fits 145 -> 173 of 200 default, 137 -> 152 coarse, none lost; refusal census 0 -> 0); the closing check judges it on its own evidence. (2) The six RELATED reds are the shift's, not this leg's failing lines: `site/test/water/exit-bar.test.ts` "three full CITY frames" is M0-e-03's (leg 3 re-pins it as its first act; a declared red through this leg's check) and `bench/test/site/spike.test.ts`'s five relief-60 seed 2 titles are M0-e-06's (re-pinned by the session's seam at the landing, measured on the merged tree). The check confirms the attribution (both files green on the start sources, red on the round's) and that no other test moves. (3) No source change on this re-entry; records re-landed; ready-for-check. (4) Residual class B of Q123 (27 of 200 default, 48 of 200 coarse) is the fixture's property, for the session to close or route at the landing.


## Closing check of hardening round S2 (lane `check/M0-e-02-close-s2`, 2026-11-11) — the checker's notes

The verdict is `checks/M0-e-02-s2.md`. None of the rows below is a blocker of the round (N-45; the blocker rule of the
closing check): N-s2c-1 is older than the round — identical on main `a8011be`'s sources (blob-verified) — and fails
safely; N-s2c-2 – N-s2c-5 are pin gaps on behaviour that is correct today on the round's new path. Probes and mutants
were the checker's own (its mirrors under `maps-scratch/waves/check-M0-e-02/s2/`; `--maxWorkers=1 --bail=1
packages/site/test/hydro` for the mutants; a census of 1 620 `runRivers` runs — ten small CITY fixtures (the item's
eight and the checker's `dome` and `basin`) × nine bearings × {plain, two tributaries, estuary} × {default,
`hydroCoarsen`}).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s2c-1 | **A joining tributary's carve digs a pit in the river's bed at the confluence; the cumulative cut can pass carveMaxCm (older than this round: identical on the round's start sources).** `runRivers` carves the plans in order, each against the raster as the earlier carves left it. A tributary whose own bed (a running minimum along its course) arrives lower than the river's bed at the joined cell lowers the river's channel cells inside its half-width. On the item's registered `valleyWithSide`, river from 90°, one tributary from 180°, seeds 1 and 2: river `fits`, `frame`; tributary `fits`, `join`; at the default cell the river's course and bed alone are monotone (2 940 cm at the confluence), the tributary ends at 2 808 cm and one or two river-bed cells at (5 200, −74 800) cm read 2 808 — a pit of 132 cm, after which the bed rises 116 cm (seed 1) and 90 cm (seed 2); with `hydroCoarsen` the rises are 164 and 122 cm. The test's own reading (`nonIncreasing(bedAlong(terrain, course))`, what `carveBars` asserts) is `false` there. A sweep of 720 tributary runs (ten fixtures × nine bearings × one or two tributaries at ±90° of the river × seeds 1 – 2 × both cells): a rising bed on 63 runs before the round and 66 after (registered fixtures: 5 of 288 one-tributary runs both, 34 → 33 of 288 two-tributary runs; the largest rise 400 cm). The round's rescue moves the count through this older mechanism only (a tributary that was degraded now fits, joins and digs: `basin` +4 runs, `gully` −1). On the checker's `basin` (ground rising 5 % to every edge) the summed cut of two courses on a few raster cells reads up to 430 cm against the cap of 400 (8 of 72 runs before, 6 after); each course's own `maxCarveCm` is ≤ 400, so the report does not show it. No refusal, no throw, deterministic; D8 stays defined on 100 % (the hydrology field is not re-sampled from the raster). The pipeline's fixtures request no tributary, so no committed summary or digest reads it. | Reconcile a later course's carve with the earlier channels (clamp a joining tributary's bed at the joined cell's bed, or lower the joined river downstream of the confluence to keep it monotone; measure the cap against the raster before any carve), with a pin on `valleyWithSide` at 90° / 180°, seeds 1 – 2, and a tributary sweep in the census. A declared shift for every run with a joining tributary (M0-e-03's water tests read some). | the item's next hardening round (M0 — it is the exit bar's own reading on a registered fixture), not M4 |
| N-s2c-2 | **The line re-trace's self-touch check is unpinned** (the builder's Q3, re-run as QB: the `firstSelfTouch` line removed survives 67 / 67). The checker's census is identical under QB (0 of 1 620 outputs move): no descent line's own course touched itself there. Not proven equivalent. | A hand-built field whose descent line doubles back inside the clearance (a hairpin one cell apart at the tributary clearance), asserting the last try stands. QB must go red. | M4 (hardening) |
| N-s2c-3 | **The line re-trace after a touch or a stuck third re-trace is unpinned.** QI (`if (last.ok \|\| last.failure !== 'carve') return last`) and QN (the event's cause written as `'carve'` always) survive 67 / 67; the census is identical under QI. The cases are real: on the spike's relief-3000, 10 of 84 class-A attempts (default; 5 of 43 coarse) end their third re-trace on `stuck` or `touch` and are rescued by the line. | One relief-bar key (or a small fixture) whose delivered attempt's third re-trace failed on `touch` or `stuck`, asserting the fourth re-trace and its cause. QI and QN must go red. | M4 (hardening) |
| N-s2c-4 | **A tributary's line re-trace ending beside the river is unpinned.** QJ (the last `descentLine` called without `opts.stop`) survives 67 / 67 and is not equivalent: 24 of 1 620 census outputs move (23 on `basin`, 1 on `gully`, two-tributary requests) — the rescued tributary runs on to the frame instead of joining. The code as written joins (the census: every rescued tributary `fits`, `join`). | A tributary fixture whose knot courses fail three re-traces while its line fits (a gully running into the river's corridor), asserting `flowTo`, `outfall: 'join'` and the confluence point. QJ must go red. | M4 (hardening) |
| N-s2c-5 | **The delivered line's carve-rung events are unpinned.** QF2 (the `...tried` events dropped, the re-trace event kept) survives 67 / 67; report-only (the ladder uses of rung 1 on the delivered line), no output moves in the census. | In the relief-bar Q123 title, assert the delivered attempt's carve uses after its last re-trace equal the line's own sink crossings. QF2 must go red. | M4 (hardening) |
| N-s2c-6 | **The declared shift moves a downstream refusal from S5 to S3 on one spike derivation (another stage's refusal on S1's river; J264, J290).** The site spike's relief-60 fixture at the test size, seed 2: on the round's start sources S5 refuses `E_SELF_INTERSECT` (the spike test's own title: "S5 refused, S6 not reached"; by the builder's probe S1 delivered attempt 2); on the round's sources S1 delivers another river (by the builder's probe attempt 0, which the line re-trace now fits) and S3 refuses `E_SELF_INTERSECT` on `town:10bqcwtcw044g` (key `S3@town:10bqcwtcw044g`) — read in this check's RELATED@1000 log and in its attribution replay (`bench/test/site/spike.test.ts:179`, five titles red; green 12 / 12 on the start sources). One refusal on the derivation on both sides; S1 itself refuses nothing and commits (the report's S1 entries are empty). Input kind: OUR OWN INTERMEDIATE (S1's river from lawful input); verdict: MAKE-IT-SUCCEED. Not counted in this item's census (0 → 0), which is S1's. The finishing seat also re-ran `site/test/water/exit-bar.test.ts` in its mirror with `fallbacks[4]` given the received text: 2 / 2 green, so the declared red there masks nothing (frames 10 and 3 pass unchanged, `refused` 0). | For S3's owner, with the seed: make S3 commit on this river (the session's seam re-pins the five titles on the merged tree, J766 (2) (ii); the refusal itself is the row). Nothing to change in `hydro/`. | the session's routing (S3's item; M0 if the spike's census reads it, else M4) |

## Hardening round S3 (lane `build/M0-e-02-fix-s3`, 2026-11-12; leg 1 of the merged round M0-e-02 S3 → M0-e-03 S5, J443; J237 (2), J238, J263, J264, J290, N-45, N-58) — the builder's row-by-row outcome

The session's hardening round S3 of M0-e-02 on the five rows the closing check of round S2 wrote above (N-s2c-1 –
N-s2c-5; the session's queue row Q192 and record J786 are not in this tree's `docs/M0-FIX-QUEUE.md` and
`docs/PROGRESS.md` — a grep finds neither — so the brief's text of the rows and the notes rows above are the source).
LINE 1 (N-s2c-1) is the round's one source change and a declared shift; LINES 2 – 5 are tests only.

### LINE 1 (N-s2c-1) — the diagnosis, written before any source change

*Measured* (this seat's probe in its mirror, the start sources): `valleyWithSide`, river 9000 cdeg, one tributary
18000 cdeg. The river enters by the east edge and leaves by the south edge at x = 37.5 m (16 m coarse); the tributary's
inlet is on the SAME south edge (the river's outfall edge is not excluded for a tributary, only its inlet edge), 6 m
east, on the valley floor at 2 808 cm, and its descent on the carve-bounded surface climbs 64 m north (8 raster cells;
13 coarse) to the river's corridor at (62.5 m, −737.5 m). Its bed is the running minimum from its inlet: 2 808 cm all
the way, a cut of up to 159 cm (196 coarse) of its own — it fits. Default seed 1: river bed `2 972, 2 956, 2 808, 2 924,
2 808, 2 898` around river index 218 (a rise of 116 cm); seed 2: 90 cm; coarse: 164 and 122 cm — the checker's figures
reproduced. The worst total cut on these four runs is 336 / 243 / 336 / 325 cm (within the cap).

*The cause*, in `runRivers`' last loop: the plans are carved in order, each by `carveCourse` against the raster as the
earlier carves left it. (1) A later course's running-minimum bed is written on every raster cell of its own path —
including the cells of an earlier course's centreline it crosses or ends on — so a tributary whose bed is lower than the
river's bed there lowers the river's centreline to its own bed (the pit), while the river's bed downstream stays where
the river's own carve put it (the rise). (2) A later course's channel cells (inside its half-width) are lowered towards
its bed with no regard to an earlier centreline: the same pit by another path. (3) Each carve caps its cut against the
raster as it finds it (`now − carveMaxCm`), so two courses on one cell may cut it by up to twice the cap in total (the
census below: up to 440 cm on this seat's `basin`). The per-course report (`maxCarveCm`, the trace's `planCarve` on the
uncarved raster) cannot see either.

*The shape chosen — the receiving course re-levelled below the confluence (the note's second shape).* §4.2 S1 (3): "the
terrain is carved to the course, its bed descending monotonically to the outfall so no depression is created and the
flood is not repeated … tributaries by the same rule". A tributary's outfall is the course it joins; the carve only
lowers ground. Where a tributary arrives LOWER than the receiving bed (the case measured: its ground lies below the
river's bed), the only carve that leaves both beds descending and creates no depression lowers the receiving course
from the joined cell downstream to the tributary's arrival — the river then carries the confluence's level on to its
outfall, within the cap (the cap read against the raster before any carve). The first shape (the tributary's bed
clamped at the joined cell's bed, an earlier channel never lowered) cannot be built by a carve here: the tributary's
ground at its inlet (2 808 cm) lies 132 cm below the clamp, so its bed would have to be raised (a fill, which no carve
makes and §4.2 S1 (3) does not offer) or its bed would rise to the confluence (the depression the sentence forbids);
it would therefore lose every tributary that arrives low — 49 of this seat's 720 sweep runs carry such a rise today —
where the re-level loses a fit only where the re-level itself would cut past the cap (a trench).

*The mechanism (to be built in `hydro/carve.ts` and `hydro/strategy.ts`).* The beds of all delivered courses become one
joint profile on the raster's centreline cells, a pure function of the uncarved raster and the courses: each course's
raster path (a joining course's path followed by the receiving course's centreline cell nearest its end — the joined
cell) is a chain, and the running minimum is applied along every chain, in plan order, until nothing changes (values
only fall; a fixpoint). So every course's bed is non-increasing along its path; a joining course's last bed is ≥ the
receiving bed at the joined cell; the receiving course is re-levelled below it. The cap is read against the uncarved
raster on every cell. The joint check runs where the course is chosen (each tributary attempt, beside the trace's own
checks), so a tributary whose join would need a cut past the cap is a failing attempt and takes F-RIVER's next rung (the
inlet, a later attempt — the draws of that path are the ladder's own), and, when no attempt joins, is delivered
degraded (tier 4, outfall `sink`, no corridor) cut back until its own bed fits beside the others. After the beds are
written, each course's channel cells are lowered towards their segment's bed, never on any course's centreline cell and
never below the uncarved height less the cap. A run with one course reduces to `carveCourse` exactly (byte-identical:
its chain's running minimum is `planCarve`'s bed and its channel floor `now − cap` is the uncarved height less the cap).

### LINE 1 (N-s2c-1) — FIXED (declared shift; the source change of the round)

*Built* as the diagnosis above says, inside `packages/site/src/hydro/` only. `carve.ts` gains `JointBed` (the joint bed:
`add`, `fits`, `has`, `bedOf`, `entries`) and `carveJoint` (the centreline beds written, then each course's channel cells
towards their segment's bed, never on a centreline cell, never below the uncarved height less the cap, never raised);
`carveCourse` and `planCarve` are unchanged. Both are file-level exports of `carve.ts`; `hydro/index.ts` and the barrel
are untouched (J263 Q1). `strategy.ts` (`runRivers`): the raster before any carve is kept; each delivered course's chain
is laid on the joint bed where the course is chosen — the river first (alone, its bed is `planCarve`'s, so it is laid
whole), each tributary attempt that fits on its own tested beside the delivered courses (`joint.fits` on its path plus
the joined cell — the receiving course's chain cell nearest its end, the receiving course read from the corridor that
holds its joined hydrology cell); an attempt whose join would cut past the cap fails as a carve would and the inlet rung
follows (a later attempt; that path's draws are the ladder's own, and only runs whose tributary meets this read them);
with no attempt joining, the tributary is delivered degraded (tier 4, `F-RIVER`, outfall `sink`, no corridor, no
`flowTo`) cut back vertex by vertex until its own chain lies beside the others within the cap. The old carve loop's
cut-back ("a later course meets ground an earlier carve lowered") is gone: the joint bed is decided before the carve.
`RiverOutcome.maxCarveCm` of every laid course is read on the joint bed (the deepest cut along its own path against the
uncarved raster) — on a receiving course it now includes the re-level below a confluence, so the report shows it.

*Which shape, and the other's cost* — above, in the diagnosis: the receiving course re-levelled below the confluence
(supported by §4.2 S1 (3)'s "carved … descending monotonically to the outfall so no depression is created"; a carve only
lowers); the clamp would have to fill the tributary's lower ground or leave its bed rising, and would lose every
tributary arriving low.

*Pins* (`packages/site/test/hydro/`): river.test.ts 'a joining tributary digs no pit in the river …' (`valleyWithSide`,
river 9000, tributary 18000, seeds 1 – 2, default and `hydroCoarsen`: the river fits and leaves by the frame, the
tributary fits and joins with `flowTo`, both beds non-increasing on the FINAL raster, the tributary's last bed (2 808 cm)
≥ the river's bed at the joined cell, the river's last bed ≤ 2 808 cm, each outcome's `maxCarveCm` equal to the deepest
cut along its course on the raster, `carveBars` with the reported cuts); 'two courses never cut one cell past carveMaxCm
in total …' (the new `basin` fixture of `fixtures.ts`, ground rising 5 % to every edge; river 24000, tributaries 33000
and 15000, seed 2 — 440 cm summed on one cell before the round; now both tributaries degraded at tier 4 after the inlet
rung's attempts 1 and 2, no `flowTo`, every cell's total cut ≤ 400, each `maxCarveCm` read on the raster); the joint
bed's own describe — 'JointBed: a joining chain arriving lower re-levels …' (a hand-built row: the re-level from the
joined cell, nothing upstream moved, a chain past the cap not laid and nothing changed) and 'carveJoint: two courses'
channels on one steep wall …' (two parallel courses in a 50 % trough: the total cut is exactly the cap, centrelines
untouched, and one course through `carveJoint` byte-equal to `carveCourse`). `carveBars` is now read with the report's
cuts on every run of `expectCarveBars` (every tributary run of river.test.ts) and on strategy.test.ts's tributary run
(the determinism title). The census below reads `carveBars`' three measures on all 1 160 runs.

*The census (rule (4)), the lane's own probe in its mirror* (a vitest file never in the tree): the item's registered
census of round S2 (eight fixtures × nine requests × seeds 1 – 3 × both cells + F-WORK = 440 runs) and the TRIBUTARY
SWEEP (ten small CITY fixtures — the eight, a `dome` falling 3 % from the centre and the `basin` — × nine bearings
0°, 40°, … 320° × {one tributary at +90°, two at ±90°} × seeds 1 – 2 × both cells = 720 runs), on the round's start
sources (`before-hydro/`) and on its end:

| measure | item census 440: before → after | tributary sweep 720: before → after |
|---|---|---|
| refusals / throws | 0 → 0 / 0 → 0 | 0 → 0 / 0 → 0 |
| D8 undefined (runs) | 0 → 0 | 0 → 0 |
| runs with a course whose bed rises on the final raster | 0 → 0 | **49 → 0** (largest rise 400 cm → 0) |
| runs with a cell cut past the cap in total | 0 → 0 | **1 → 0** (deepest 440 → 400 cm) |
| runs with a joining tributary below the receiving bed at its joined cell (the probe's reading) | 3 → 0 | **133 → 0** |
| runs with a cell raised | 0 → 0 | 0 → 0 |
| river delivered full / degraded | 203 / 237 → 203 / 237 | 72 / 648 → 72 / 648 |
| tributaries full / degraded | 48 / 0 → 48 / 0 | 1 044 / 36 → 947 / 133 |
| outputs moved (sha-256 of raster, bodies and report) | 8 (`eastward` 6, `valleyWithSide` 2 — trib90 runs: the receiving river's cut re-read, no tier moves) | 217 |
| runs with no tributary byte-identical | 392 / 392 | — |

*Every tributary whose delivery tier changed, named* (fixture, request `t1@b` one tributary or `t2@b` two, the river's
bearing b in cdeg, seed, D default / C `hydroCoarsen`, the tributary): all 105 are on `basin`. The probe's own joint
reading on the start sources' output (the running-minimum fixpoint over the delivered courses' paths, each joining course
with its joined cell, measured against the uncarved raster, as each tributary is added) read > 400 cm at all 105 — the
97 lost fits each need a trench to join; the 8 others are second tributaries whose reading included the first's join.
Of the 975 sweep tributaries (of 1 080) that kept their tier, 974 read ≤ 400 cm; the one other (`basin` t2@4000 s2C t1) read
past the cap only through tributary 0's join, which no longer happens — it keeps full tier 2, joining beside the river
alone. A fit is lost only where joining needs a trench.

* `basin`, full2->degraded4 (97): t1@0 s1D t0, t1@0 s1C t0, t1@0 s2D t0, t1@0 s2C t0, t2@0 s1D t0, t2@0 s1D t1, t2@0 s1C t0, t2@0 s2D t0, t2@0 s2C t0, t2@0 s2C t1, t1@4000 s1D t0, t1@4000 s1C t0, t1@4000 s2D t0, t1@4000 s2C t0, t2@4000 s1D t0, t2@4000 s1D t1, t2@4000 s1C t0, t2@4000 s1C t1, t2@4000 s2D t0, t2@4000 s2D t1, t2@4000 s2C t0, t1@8000 s1D t0, t1@8000 s1C t0, t1@8000 s2C t0, t2@8000 s1D t0, t2@8000 s1D t1, t2@8000 s1C t0, t2@8000 s1C t1, t2@8000 s2C t0, t1@12000 s1D t0, t1@12000 s1C t0, t1@12000 s2D t0, t1@12000 s2C t0, t2@12000 s1D t0, t2@12000 s1D t1, t2@12000 s1C t0, t2@12000 s1C t1, t2@12000 s2D t0, t2@12000 s2D t1, t2@12000 s2C t0, t2@12000 s2C t1, t1@16000 s1D t0, t1@16000 s1C t0, t1@16000 s2D t0, t1@16000 s2C t0, t2@16000 s1D t0, t2@16000 s1D t1, t2@16000 s1C t0, t2@16000 s1C t1, t2@16000 s2D t0, t2@16000 s2C t0, t2@16000 s2C t1, t1@20000 s1D t0, t1@20000 s1C t0, t1@20000 s2D t0, t1@20000 s2C t0, t2@20000 s1D t0, t2@20000 s1D t1, t2@20000 s1C t0, t2@20000 s1C t1, t2@20000 s2D t0, t2@20000 s2D t1, t2@20000 s2C t0, t2@20000 s2C t1, t1@24000 s1D t0, t1@24000 s1C t0, t1@24000 s2D t0, t1@24000 s2C t0, t2@24000 s1D t0, t2@24000 s1D t1, t2@24000 s1C t0, t2@24000 s1C t1, t2@24000 s2D t0, t2@24000 s2D t1, t2@24000 s2C t0, t2@24000 s2C t1, t1@28000 s1D t0, t1@28000 s1C t0, t1@28000 s2D t0, t1@28000 s2C t0, t2@28000 s1D t0, t2@28000 s1D t1, t2@28000 s1C t0, t2@28000 s1C t1, t2@28000 s2D t0, t2@28000 s2D t1, t2@28000 s2C t0, t2@28000 s2C t1, t1@32000 s1C t0, t1@32000 s2D t0, t1@32000 s2C t0, t2@32000 s1D t1, t2@32000 s1C t0, t2@32000 s1C t1, t2@32000 s2D t0, t2@32000 s2C t0, t2@32000 s2C t1
* `basin`, full2->full0 (3): t2@0 s1C t1, t2@0 s2D t1, t2@8000 s2C t1
* `basin`, full2->full3 (5): t1@8000 s2D t0, t2@8000 s2D t0, t2@8000 s2D t1, t2@16000 s2D t1, t2@32000 s2D t1

The 3 → full tier 0 and the 5 → full tier 3 are second tributaries (or a first one at a later attempt) whose stop mask
or stream moved when a tributary before them stopped joining. No refusal anywhere: refusals 0 → 0 in both families (no
refusal to class, J290 / N-58).

*Declared shift* (C-row of this round): every run with a joining tributary whose carve met an earlier channel or
arrived lower than it (the raster below the confluence and the reported `maxCarveCm` of the receiving course move;
on `basin`-like ground a tributary that would need a trench is now degraded); no golden or digest of this item; the
pipeline's fixtures request no tributary, so no summary or digest of another item is expected to move; leg 2 (M0-e-03
S5) re-pins its own tests that read such a run as its first act. Tributary-free runs are byte-identical (392 / 392 above).

### LINE 2 (N-s2c-4) — PINNED (tests only, no shift)

river.test.ts 'a tributary down a steep gully into the river …' on the new fixture `valleyWithGully` (`fixtures.ts`: a
straight gully along y = 12.5 m from the east edge to the main trough, walls 1 m per metre): river 0, tributary 9000,
seeds 1, 4, 5 default and 1, 3 coarse — the tributary's attempt 0 fails three re-traces and its line re-trace (the fourth,
from knot 0) is delivered: `fits`, `outfall: 'join'`, `flowTo` the river, tier 2, its knots the hydrology cells'
centres, its end at the centre of a cell of the river's course (the confluence), `carveBars` and the joined-cell bed
(LINE 1 leaves this path's delivery as it was: the tributary arrives at or above the river). Mutant QJ (the line's
`descentLine` without `opts.stop`) red on it.

### LINE 3 (N-s2c-3) — PINNED (tests only, no shift)

relief-bar.test.ts 'Q123: the line re-trace after a third re-trace that failed on a touch (key 19) or on a stuck descent
(key 31) …' — the spike's relief-3000, CITY default, bearing 27000: on both keys runRivers delivers attempt 0, full
bars, four re-trace uses on attempt 0's key; the attempt's trace re-run on its own stream records `[2 carve, 2 carve,
2 carve, 0 touch]` (key 19) and `[3 carve, 3 carve, 2 carve, 0 stuck]` (key 31), `ok`, scale 0, its course the delivered
body's, its controls the inlet, the line's cells' centres and the outlet. Mutants QI (`if (last.ok || last.failure !==
'carve') return last`) and QN (the event's cause always `'carve'`) red on it. (The lane's probe of keys 1 – 80 × both
cells read the causes of every attempt; keys 19 and 31 are the first default ones whose DELIVERED attempt is such.)

### LINE 4 (N-s2c-2) — PINNED (a hand-built field; no shift)

river.test.ts 're-trace at its limit (rung 2): a descent line whose own course folds back within the clearance is never
delivered …'. The diagnosis first, against the code: a descent line never revisits a cell (`visited`); it never crosses
its own diagonal (a strict step P → Q diagonal past an orthogonal later line cell R would have R strictly steeper from P,
the levels along a line being non-increasing; a parent step on a flat would need R, an ancestor, popped before P's own
admitter — the flood admits a cell from its first popped neighbour); so its tightest fold is the 45° hairpin a TIE makes —
P → Q (east) → X (P's north neighbour), Q and X level, the fixed order taking E before N, Q draining by its parent to X.
That fold's course (Chaikin, three rounds, through the cells' centres) touches itself only at a clearance near a whole
cell (the lane's probe at 25 m cells: no touch at 1 – 22 m, a touch at 25 m), and the table's clearances (river 10 m,
tributary 3 m) against its cells (16 – 40 m) never come near — so on the registered grids the check is a guard (as the
builder's Q3 reasoned). A PIN exists all the same on a hand-built field one tributary clearance a cell (64 × 64 cells of
3 m): the trough builds exactly that hairpin; the raster is high except under the line's own course, so three re-traces
fail on the carve and the line is re-traced — its course fits the cap and touches itself at the hairpin, so the last try
stands (`ok` false, `carve`, scale ⅛); on 4 m cells the same hairpin keeps clear and the line IS delivered (four
re-traces, scale 0, the line's course) — the touch check alone decides. Mutant QB (the check removed) red on it.

### LINE 5 (N-s2c-5) — PINNED (tests only, no shift)

relief-bar.test.ts: in the Q123 title (keys 2, 4, 8) and in LINE 3's title (keys 19, 31), the delivered attempt's ladder
uses after its last re-trace are exactly `['carve', 1, depth]` per sink crossing of the line, the crossings counted by the
test's own reading of the river's surface (`sinkCrossings`: each maximal run of line cells inside one filled depression,
its level less the lowest height met), at least one on every key. Mutant QF2 (the line's `...tried` events dropped) red on
the Q123 title.

### The mutant table (the lane's mirror `maps-scratch/waves/selfcheck-build-M0-e-02-fix-s3/`; each `vitest run --maxWorkers=1 --bail=1 packages/site/test/hydro`, the file restored and `cmp`-checked after)

| mutant | change | result |
|---|---|---|
| M1a | the fix removed (`carve.ts`, `strategy.ts` of the start) | **red** — the valleyWithSide pin |
| M1b | `JointBed`'s cap check removed (a chain laid whatever it cuts) | **red** — the basin pin |
| M1b2 | `carveJoint`'s channel floor read on the current raster (`now − cap`) | **red** — the carveJoint pin (survived the first run, before that pin existed; the census reads it equivalent on all 1 160 runs) |
| M1c | the joined cell replaced by the tributary's own last cell | **red** — the valleyWithSide pin |
| QJ | the line's `descentLine` without the tributary's `stop` | **red** — the steep-gully pin |
| QI | the line re-trace only after a `carve` failure | **red** — the keys 19 / 31 title |
| QN | the line's event cause always `'carve'` | **red** — the keys 19 / 31 title |
| QB | the line's `firstSelfTouch` check removed | **red** — the fine-cell hairpin pin |
| QF2 | the line's `...tried` (carve) events dropped | **red** — the Q123 title |

After the mutants one line of `strategy.ts` was re-written for the lint's division rule (the joined cell's row through
`rowOf` and `invOfCols` instead of a division by the column count — the same integer); the census re-run on it: 1 160 of
1 160 outputs identical.

### Gates (M0.md §3 step 3; W from tools/test_budget.py = 1)

`install --frozen-lockfile` 0; `lint` 0 (eslint 1 312 files, 0 errors; `lint: probe-red ok`, every planted line of
`zz-probe.ts` reported; 9 whole-tree checks); `build` 0; NEAR at full strength `vitest run packages/site/test/hydro`: 5
files, 74 / 74 (67 before the round; + 7 titles). RELATED@1000 over `packages/site/src/hydro/carve.ts` and
`strategy.ts` (`PLAT_FUZZ_RUNS=1000 vitest related --run --maxWorkers=1`, in the tree, fast-check seed 50715913 —
`PLAT_FUZZ_SEED=50715913` replays it; 10:16 – 13:37Z, 12 029 s): 290 files, 288 passed, 2 failed; 3 632 tests, 3 630
passed, 2 failed. Each red file was replayed in the lane's mirror at `PLAT_FUZZ_RUNS=1000` on the round's START sources
(`carve.ts`, `strategy.ts` before the round) and on its END sources:

- `packages/site/test/water/exit-bar.test.ts` — 'three full CITY frames …': frame 4's fast-ring fallbacks read
  `water:tributary:0: offset: a pocket inside a pocket` where the pin expects `… mouth: …` (the river's entry unchanged;
  `offFlow`, `offShore` empty and `refused` 0 held on that frame before the failing assertion). GREEN on the start sources,
  RED on the end sources: CAUSED BY THIS ROUND'S DECLARED SHIFT (C-0510: frame 4's tributary joins its river and the joint
  bed re-levels the receiving course below the confluence, so the water stage meets another carved terrain there). It is
  M0-e-03's test under `packages/site/test/water` — the DECLARED red of the merged round: leg 2 (M0-e-03 S5) re-pins it
  as its first act; not edited here (outside the owns). No refusal: the water stage's fallback moved from the mouth ring
  to the offset ring, the kernel's buffer taking it either way.
- `bench/test/site/summary.test.ts` — the canary CITY record (relief-60 coarse seed 46) re-derived reads
  `4c9647bf…665ac05d` against the summary's `eb2046dd…6db6b0e2b0`. RED on BOTH the start and the end sources with the SAME
  received digest: not this round's (the canary does not move with the shift) — the head's declared red of J772 (7), the
  committed site summary stale until the session's re-run; neither re-run nor edited.

No other red: none of the J176 reference-machine files, Q152's bands tests or Q153's flake failed on this run. Every
test of `packages/site/test/hydro` passed. The refusal census stands as measured above (0 → 0).

## Closing check of hardening round S3 (lane `check/M0-e-02-close-s3`, 2026-11-12) — the checker's notes

The verdict is `checks/M0-e-02-s3.md` (**FAIL**, on three missing pins of LINE 1's fix — rows N-s3c-1 – N-s3c-3 below,
tests only, no source change asked; the code is right on all of them). Probes and mutants were the checker's own (its
mirrors under `maps-scratch/waves/check-M0-e-02/s3/`: `mirror` the round's sources, `mirrorB` the start sources of main
`55fb3c9` fetched through the GitHub API and blob-verified, `mirrorC` the start's tests; mutants as `vitest run
--maxWorkers=1 --bail=1` over the five hydro test files; a census of 3 328 `runRivers` runs — twelve small CITY
fixtures (the item's eight and the checker's `dome`, `bowlR` (ground rising 5 % radially), `bowlSq` (square contours)
and `steepGully`) × nine bearings × {plain, estuary, one tributary at +90°, one at −90°, two} × both cells × seeds 1 – 3,
the no-bearing request with two tributaries, and the evidence cases; identical on a second run).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s3c-1 | **The channel half of LINE 1's fix is unpinned (a BLOCKER of the round: a survivor on the fixed line's own promise, not equivalent).** Mutant M1e — `carveJoint`'s channel loop skipping only the course's OWN centreline cells (`if (cells.includes(c)) continue;` for `if (beds.has(c)) continue;`), so a course's channel lowers another course's centreline cells again, the builder's diagnosed mechanism (2) of N-s2c-1 — survives the folder 74 / 74 (and the valleyWithSide pin alone). It is not equivalent: 63 of 3 328 census outputs move under it, a bed RISES on the final raster on 16 runs (largest 333 cm) and a joining tributary ends below the receiving bed on 5 — 7 of the 21 on the item's registered fixtures, each clean on the round's sources: `valleyWithSide` river 8000 / tributary 17000, seed 3, default (the tributary's bed rises 13 cm); `gully` 20000 / 29000, seed 2, `hydroCoarsen` (96 cm); `valleyWithRidge` 4000 / 31000, seed 1, `hydroCoarsen` (the degraded river's bed rises 102 cm); `valleyFallingEast` 20000 / 11000, seed 1, `hydroCoarsen` (tributary's last bed 932 < 948 at the joined cell); `eastward` 20000 / 11000, seed 3, `hydroCoarsen` (3 332 < 3 348). The unit title "carveJoint: … never on a centreline …" does not discriminate (its two courses lie level in a symmetric trough, so neither channel would lower the other's centreline). | TESTS ONLY: `carveBars` and the joined-cell reading on runs where a channel reaches another course's centreline (the five above are measured), and the unit title's two courses at different levels so "never on a centreline" is read. M1e must go red. | this round's fix round (M0) |
| N-s3c-2 | **A tributary received by another tributary is unpinned (a BLOCKER of the round: LINE 1 (ii) on the receiving course when it is not the river).** Mutant M1l — the corridor's owner written as the river for every tributary's corridor cell (`corridorOwner[c] = 0`), so a tributary ending on an earlier tributary's corridor takes its joined cell from the river's chain — survives 74 / 74 and is not equivalent: 62 of 3 328 census outputs move and on 10 runs, all on registered fixtures, the second tributary's last bed lies below the first's bed at its joined cell (0 on the round's sources): `eastward` river 16000, tributaries 25000 and 7000, seeds 1 – 3, both cells (3 436 < 3 442 at seed 1 default; 3 408 < 3 440 coarse); `valleyWithCrater` and `eastward` with `{ tributaries: [{}, {}] }` (no bearings), seeds 2 – 3. The census has 105 such joins (the nearest earlier course at the tributary's end is a tributary); no test of the folder has one whose bed matters. | TESTS ONLY: one of the runs above with the second tributary's last bed ≥ the first tributary's bed at the joined cell (`joinedCellOf` with the first tributary as receiver), both beds non-increasing. M1l must go red. | this round's fix round (M0) |
| N-s3c-3 | **The reported `maxCarveCm` read on the joint bed is unpinned (a BLOCKER of the round: the listed pins' own claim, "its reported deepest cut is the one on the raster").** Mutant M1j — `outcomes[k].maxCarveCm = deepest;` removed, so the report keeps the trace's own `planCarve` cut — survives 74 / 74: both pins assert `maxCarveCm` equal to `deepestAlong` only on runs where the two readings coincide (valleyWithSide 90° / 180°: the river's own cut, 336 / 243 cm, exceeds the re-level's; the basin's tributaries are alone on their cells). Not equivalent: the reported cut moves on 314 of 3 328 census runs, the RIVER's on 169 (134 on registered fixtures) — `valley` river 8000 / tributary 17000, seed 1, default: the river reports 262 cm on the joint bed (the re-level below the confluence; its own cut is 0) and 0 under the mutant; a tributary's: `valley` 20000 / 29000, seed 1: 240 against 0. This is N-s2c-1's "the report does not show it". | TESTS ONLY: the `maxCarveCm` assertion on a run where the re-level is the receiving course's deepest cut (the `valley` run above). M1j must go red. | this round's fix round (M0) |
| N-s3c-4 | **`flowTo` names the river when a tributary joins another tributary (older than this round: `strategy.ts` writes `flowTo: mainId` for every joining tributary, identical on main `55fb3c9`).** On `eastward`, river 16000, tributaries 25000 and 7000 (seeds 1 – 3, both cells): tributary 0 fits and leaves by the frame; tributary 1 fits and ends on tributary 0's corridor (`outfall: 'join'`; the hydrology drains it into that corridor; the round's joint bed takes tributary 0 as the receiving course, rightly) — and its body reads `flowTo: 'water:river:0'`, a course it never meets (410 m – 1246 m from the tributary's end to the river's raster path over the census's 105 such joins, in 105 runs). No refusal, no throw, deterministic. | Write the receiving course's id (the corridor's owner the round now keeps) into `flowTo`, with a pin on the run above; a declared shift for whoever reads `flowTo` (the water stage's `polygons.ts` reads `flowTo`) — the session's ruling whether it is this item's next hardening row or M0-e-03's seam. | the item's next hardening round (M0), by the session's routing |
| N-s3c-5 | **A tributary's reported `maxCarveCm` now includes the receiving course's cut on the cells they share** (the reading "deepest cut along its own path against the raster before any carve"): `valley` 16000 / 7000, seed 1 — the tributary's own carve is 0 cm and it reports 134 cm (the river's cut on the cells of the confluence). True to the raster, and declared in C-0510 only as "each laid course's reported `maxCarveCm` is its deepest cut on the joint bed". | A sentence in the field's doc comment (`types.ts` `RiverOutcome.maxCarveCm`: read on the joint bed, shared cells included), or a second field for the course's own carve if a reader needs it. | M4 (hardening) |
| N-s3c-6 | **A tributary's centreline cells inside the receiving course's channel keep their own bed** (they are on a centreline, so the receiving channel's carve skips them; before the round the channel had lowered them): on `valleyFallingEast` 8000 / 17000, seed 3, `hydroCoarsen`, the tributary's last cell stands at 724 cm where the start sources left 684 cm — 40 cm above the channel floor beside it, the bed still descending to the joined cell. Part of the declared shift (36 census runs move by this alone); cosmetic on the raster, no bar reads it. | None needed at M0; if a later reader of the raster wants a flush confluence, lower a joining course's cells inside the receiving channel to that channel's level (still non-increasing). | M4 (hardening) |

## Hardening round S4 (lane `build/M0-e-02-fix-s4`, 2026-11-12; the further round on the closing check `checks/M0-e-02-s3.md`; leg 1 of the merged round M0-e-02 S3 → M0-e-03 S5, J443; J237 (2), J238, J263 Q1, J264, J758) — the builder's row-by-row outcome

The closing check of round S3 failed the round on three missing pins of LINE 1's fix (rows N-s3c-1 – N-s3c-3 above,
read whole with the verdict's mutant table and failing lines). All three are TESTS ONLY: no file under
`packages/site/src/` is changed by this round, no fixture or support helper is changed, no index or barrel export is
touched (J263 Q1), no message text changes. NO SHIFT: the sources are the round S3 sources byte for byte, so every output
of the census is what the closing check measured on them. The only file changed is
`packages/site/test/hydro/river.test.ts` (one unit title extended, three titles added); NEAR goes from 74 to 77 tests.

The checker's measured runs were re-read first by a probe of this seat (in its mirror, the round's sources and each
mutant applied alone; the probe deleted before any test run of the folder). Every figure of the verdict reproduced:

| run (fixture, river / tributaries cdeg, seed, cell) | round's sources | under the mutant |
|---|---|---|
| `valleyWithSide` 8000 / 17000, 1 tributary, seed 3, default | both beds monotone; tributary joins, last bed 2 964 = the river at the joined cell | M1e: the tributary's bed rises 13 cm |
| `gully` 20000 / 29000, seed 2, coarse | monotone; joins at 6 504 over the river's 6 408 | M1e: the tributary's bed rises 96 cm |
| `valleyWithRidge` 4000 / 31000, seed 1, coarse | both degraded (`sink`), monotone | M1e: the degraded river's bed rises 102 cm |
| `valleyFallingEast` 20000 / 11000, seed 1, coarse | joins, last bed 948 = the river at the joined cell | M1e: last bed 932 < 948 |
| `eastward` 20000 / 11000, seed 3, coarse | joins, last bed 3 349 over 3 348 | M1e: last bed 3 332 < 3 348 |
| `eastward` 16000 / [25000, 7000], seed 1, default | tributary 0 `frame`, tributary 1 `join` on tributary 0's corridor, last bed 3 436 = tributary 0's bed at the joined cell | M1l: 3 436 against 3 442 (the river reports 60 cm, not 1) |
| the same, seed 1, coarse | last bed 3 408 = tributary 0's at the joined cell | M1l: 3 408 against 3 440 |
| the same, seeds 2 and 3, default | 3 387 and 3 430, each = tributary 0's at the joined cell | M1l: against 3 394 and 3 442 |
| `valley` 8000 / 17000, seed 1, default | the river reports 262 cm = its deepest cut on the raster; its own `planCarve` cut 0 | M1j: reports 0 |
| `valley` 20000 / 29000, seed 1, default | the tributary reports 240 cm = its deepest cut; its own cut 0 | M1j: reports 0 |

| row | outcome | the pin (river.test.ts) | mutant (this seat's mirror) |
|---|---|---|---|
| N-s3c-1 | **pinned**, no shift | (a) the unit title "carveJoint: … never on a centreline — two courses at different levels, the higher's centreline inside the lower's half-width: the lower course's channel never lowers it; never raised" now reads its own words: ground rising 20 % eastward and level north–south, two courses one raster column apart (beds 160 cm apart), each 36 m wide each side — the higher course's centreline cells keep their height before (5 080 cm), the lower's too, the higher bed is non-increasing, and the lower course's channel did reach the higher course's far side (the cell east of it lowered 320 cm to the lower bed: the case is the one the words name). (b) "no course's channel lowers another course's centreline: …" over the five measured runs above, each with its outcome asserted (fits / outfall), `expectCarveBars` on the final raster, every body's bed non-increasing, and for a joining tributary its last bed ≥ the river's bed at `joinedCellOf`. | M1e (`carveJoint`'s channel skipping only its own `cells`): red on (a) — "expected 4 920 to be 5 080" — and on (b) — the first run's tributary bed not non-increasing; (b) with only its last two runs (the joined-cell reading alone) also red — "['valleyFallingEast', false]" against true. The whole folder `--bail=1`: red at (a). |
| N-s3c-2 | **pinned**, no shift | "a tributary received by another tributary arrives at or above that tributary's bed at the joined cell; both tributaries' beds descend on the final raster — eastward, river 160°, tributaries 250° and 70°": seeds 1 (default and coarse), 2 and 3; the outcomes `[river fits frame, tributary fits frame, tributary fits join]`, `expectCarveBars`, both tributaries' beds non-increasing, tributary 1's last bed ≥ tributary 0's bed at `joinedCellOf(terrain, [tributary 0], …)`, and every course's reported cut = its deepest cut on the raster. `flowTo` is not read (N-s3c-4, the session's routing). | M1l (`corridorOwner[c] = 0`): red — "[1, false, false]" against "[1, false, true]" (seed 1 default: 3 436 < 3 442). The whole folder `--bail=1`: red there. |
| N-s3c-3 | **pinned**, no shift | "the reported deepest cut is read on the joint bed: where the re-level below a confluence is a course's deepest cut, its maxCarveCm is that cut on the raster, deeper than its own planCarve cut — valley, river 80° / tributary 170° and river 200° / tributary 290°, seed 1": the river's reported `maxCarveCm` = `deepestAlong(before, terrain, river)` = 262 cm > its `planCarve` cut on the raster before any carve (0); the second run the same for the tributary (240 > 0). | M1j (`outcomes[k].maxCarveCm = deepest;` removed): red — "[8000, 0]" against "[8000, 262]"; N-s3c-2's title is also red under it (tributary 0 reports 1, its cut 6). The whole folder `--bail=1`: red at N-s3c-2's title (first in file order). |

*Each mutant* was applied alone in the mirror `maps-scratch/waves/selfcheck-build-M0-e-02-fix-s4/plat` (isolation
proved: no symlink into the tree, `@plat/kernel` resolves inside the mirror), run as `vitest run --maxWorkers=1
--bail=1 packages/site/test/hydro`, exit 1 each, restored by copy from the tree and `cmp`-checked; the clean mirror:
5 files, 77 / 77.

*The refusal census (rule (4)).* Tests only, the sources byte-identical to round S3's: the census is the closing
check's, 0 → 0 refusals on 3 328 runs (no refusal to class under N-58). The probe's eleven runs: 0 refusals, 0 throws.

*Not this round's*, met and left as they stand: N-s3c-4 (`flowTo` names the river for a tributary received by a
tributary — the session's routing; N-s3c-2's pin reads the bed only), N-s3c-5 and N-s3c-6 (M4 notes).

*The gates.* (M0.md §3 step 3; W from tools/test_budget.py = 1.) `install --frozen-lockfile` 0; `lint` 0 (eslint 1 312
files, 0 errors, 0 warnings; `lint: probe-red ok`, every planted line of `zz-probe.ts` reported; 9 whole-tree checks);
`build` 0; NEAR at full strength `vitest run packages/site/test/hydro`: 5 files, 77 / 77 (74 before the round; + 3
titles), fast-check seed 1977644051. RELATED@1000 over `packages/site/src/hydro/carve.ts` and `strategy.ts`
(`PLAT_FUZZ_RUNS=1000 vitest related --run --maxWorkers=1`, in the tree, fast-check seed 1402312788 —
`PLAT_FUZZ_SEED=1402312788` replays it; 14:37 – 18:00Z, 12 206 s): exit 1; 290 files, 288 passed, 2 failed; 3 635
tests, 3 633 passed, 2 failed. This round changed no source file (`carve.ts` and `strategy.ts` are round S3's, last
written before this lane began), so no red can be this round's; both reds are the ones round S3's gates attributed by
replay, identical in what they read:

- `packages/site/test/water/exit-bar.test.ts` — 'three full CITY frames …': frame 4's fallbacks read
  `water:tributary:0: offset: a pocket inside a pocket` where the pin expects `… mouth: …`; `offFlow`, `offShore` empty
  and `refused` 0 held. C-0510's DECLARED shift — M0-e-03's test, re-pinned by leg 2 (M0-e-03 S5) as its first act; not
  edited here (outside the owns).
- `bench/test/site/summary.test.ts` — the canary CITY record (relief-60 coarse seed 46) re-derived reads
  `4c9647bf…665ac05d` against the summary's `eb2046dd…6db6b0e2b0`, the same received digest as round S3's run on both
  its start and end sources: the head's declared red of J772 (7); neither re-run nor edited.

No other red: none of the J176 reference-machine files, Q152's bands tests or Q153's flake failed on this run; every
test of `packages/site/test/hydro` passed. The refusal census stands 0 → 0. `landed:verify -- flow-7 --item M0-e-02`
after both records of this lane were written: exit 0; `lint` re-run after it: exit 0.

## Hardening round S5 (lane `build/M0-e-02-fix-s5`, 2026-11-13; leg 1 of the merged round M0-e-02 S5 → M0-c-05 S6 → M0-t-00 S2 → M0-e-04 S6, J443, J808; queue row Q208; J237 (2), J238, J263 Q1, J264, J290, N-45, N-58) — the builder's row-by-row outcome

The session's hardening round S5 of M0-e-02 on the three closing notes of round S3 (N-s3c-4, N-s3c-5, N-s3c-6 above;
queue row Q208 and the records J800, J805, J808 read whole by their own greps). LINE 1 is the round's one source
change and a DECLARED SHIFT of one field; LINE 2 is a doc sentence; LINE 3 is a pin and a statement — NO change to the
carve (the session's ruling J808 (3)(a)). LINE 4 was ADDED BY THE SESSION at 08:32Z (J812, queue row Q210) while the
build was in its RELATED chain: a second source change, no shift (the corridor owner map's container, for the head's red
of `terrain/range.test.ts`'s one-door scan). Files changed: `packages/site/src/hydro/strategy.ts` (LINE 1, LINE 4),
`packages/site/src/hydro/types.ts` (LINE 2, a comment), `packages/site/test/hydro/river.test.ts` (three titles added, one
comment line of the S4 title N-s3c-2 updated). No index or barrel export added, removed or renamed (J263 Q1); no message
text changed; no fixture or support helper changed.

### LINE 1 (N-s3c-4) — FIXED (declared shift of `flowTo` for a tributary received by a tributary)

*The change.* `strategy.ts` (`runRivers`, the tributary loop): a joining, fitting tributary's `flowTo` is the id of the
plan that owns the corridor its trace ends on — `corridorOwner[best.trace.end.cell]`, the receiving course the joint bed
already reads in `joinedCell` — the river's id where it joins the river (as before), the earlier tributary's where it
joins that tributary (was the river's). A tributary that leaves by the frame or does not fit carries none (as before).
The trace's join cell is always a stop cell (`trace.ts` `joinBeside` returns a cell with `stop[m] === 1`) and every stop
cell's owner is written in the same loop as the stop mask, so a join always names an owner; were it ever absent the field
is left out rather than guessed (no such run met).

*The census (J264 (4)), the lane's probe in the lane's mirror* (a vitest file never in the tree;
`maps-scratch/waves/build-M0-e-02-fix-s5/zz-census-s5.test.ts`): the item's ten fixtures (`valley`, `valleyWithSink`,
`valleyWithCrater`, `valleyWithRidge`, `valleyFallingEast`, `eastward`, `valleyWithSide`, `gully`, `basin`,
`valleyWithGully`) × nine river bearings 0°, 40°, … 320° × {no tributary, one at +90°, one at −90°, two at +90° and
−90°} × default and `hydroCoarsen` × seeds 1 – 3, plus the no-bearing request with two tributaries — 2 220 `runRivers`
runs (1 680 with a tributary, 2 280 tributaries, 541 joining); before = the mirror on the round's start sources
(`strategy.ts` a4c1e0b8…, `types.ts` f48b0aa8…), after = the mirror on the tree's sources (`cmp`-equal):

| measure (2 220 runs) | before → after |
|---|---|
| refusals / throws | 0 → 0 / 0 → 0 |
| raster digest identical | 2 220 / 2 220 |
| flow arrays (flowDir, flatRank, flowAccum, hydro grid) identical | 2 220 / 2 220 |
| report identical (ladder uses, requested tiers, outcomes with every `maxCarveCm`, fits, outfalls) | 2 220 / 2 220 |
| bodies identical with `flowTo` removed | 2 220 / 2 220 |
| bodies identical | 2 115 / 2 220 — the 105 others differ in exactly one field |
| tributaries received by a tributary (the probe's own reading: the course whose raster path holds the cell nearest the tributary's end is an earlier tributary) | 105, in 105 runs |
| `flowTo` moved | 105 tributaries, every one `water:river:0` → `water:tributary:0`, every one a tributary received by a tributary |
| `flowTo` after ≠ the probe's nearest-course reading | 0 of 541 joins |
| `flowTo` after ≠ where D8 drains the tributary (the probe's second reading: the first cell of its drain off its own path lies on, or beside, that earlier course's hydrology path) | 0 of 541 joins |

The 105, by fixture: `eastward` 24, `valley` 12, `valleyWithSink` 12, `valleyWithCrater` 12, `valleyFallingEast` 12,
`valleyWithSide` 12, `valleyWithGully` 12, `gully` 6, `valleyWithRidge` 2, `basin` 1 — every one a two-tributary run
(`t2@0`, `t2@16000`, `t2@28000`, `t2@32000` and the no-bearing request), tributary 1 received by tributary 0. The census
reproduces the S3 closing check's count (105 such joins) on this seat's own sweep.

*Every reader of the field, named and read* (none edited — each is another item's file):
- `packages/model/src/records/site.ts` (M0-m-01), `WaterBody.flowTo?: Id`: an optional id with no constraint on the
  kind it names — a tributary's id is a lawful value.
- `packages/model/src/schema/order.ts` (M0-m-01), `waterBody`'s field order (`'flowFrom', 'flowTo', …`): orders the field
  for the record's form; value-agnostic.
- `packages/site/src/water/polygons.ts` (M0-e-03): `splitEstuary` splits the first `river` body only — a tributary
  passes through unchanged, its `flowTo` copied as it is; `chainOf` (`else if (body.flowTo !== undefined)`) reads the
  field for its PRESENCE only — the joined body is prolonged to the nearest course point over ALL earlier bodies within
  JOIN_REACH_CM, whatever id it names; `estuaryPair` copies the ESTUARY's `flowTo` into the joined river; the
  `waterPolygons` loop pairs a body with the next only when `next.kind === 'estuary'` and `body.flowTo === next.id`, and
  `fastRings` looks up `b.id === body.flowTo && b.kind === 'estuary'` — a tributary's `flowTo` names an estuary neither
  before (the river's id) nor after (a tributary's id). The other water files (`crossings.ts`, `faces.ts`, `outfalls.ts`,
  `stage.ts`) do not read the field (grep). The session's reading CONFIRMED by reading: no polygon should move.
- RUN — the water stage's own path (`runS1` on a fresh ground arena, `mouth: 'none'`) on every census run with a
  tributary received by a tributary (105, the pinned runs among them), before and after: 105 / 105 ok both sides
  (refusals 0 → 0); `dropped`, `fallbacks`, `retried`, `versions`, `stageEnd`, the crossing sites, the land components'
  count, the warnings' count and `terrain.outfalls` identical on all 105; the output bodies identical with `flowTo`
  removed on all 105; the output `flowTo` differs on 102 (tributary 1's, carried through: river → tributary 0) and is
  identical on 3 (tributary 1 dropped `empty` on both sides: `valleyWithGully`, `valleyFallingEast` and
  `valleyWithSide`, the no-bearing request, seed 1, `hydroCoarsen`). So the shift reaches S1's water set as the one field
  and no polygon, fallback or refusal of the water stage moves.
- `bench/src/site/receipts.ts` reads the bodies by kind only. THE BENCH'S SITE SUMMARY: its registered families
  (`bench/src/site/fixtures.ts` `riverOn` over RELIEF_60 and RELIEF_3000) take `RIVER_BLUEPRINT`'s river
  (`packages/layout/src/pipeline/base.ts`: `{ inflowBearingCdeg: 27000, mouth: 'none' }`, no tributaries), as does the
  determinism spike, and testkit's edge rows request none: no registered family holds a tributary, let alone one received
  by a tributary — the committed summary does not move by this line. The only tributary requests outside the item's
  folder (`site/test/water` exit-bar, hardening-s4, references-row, stage; `layout/test/fields/support.ts`) ask ONE
  tributary, which can only be received by the river: no test outside the folder reads the shift.

*A note met, not this round's* (identical before and after; the water stage's, M0-e-03): on `eastward`, river 320°,
tributaries 50° and 230°, seed 3, `hydroCoarsen`, `runS1` drops `water:tributary:0` with reason `refused` (fallbacks:
tributary 0 "meets an earlier body; the kernel's ring: not clear (meets an earlier body)", tributary 1 "mouth: no
mouth"); `valleyWithRidge` the no-bearing request, seed 3, `hydroCoarsen`, falls back on the river ("not simple") and on
tributary 1 ("empty"). Both are the water stage's outcomes on S1 (3)'s lawful output, unmoved by this round — routed to
the session as notes, with their runs.

*Pins* (`river.test.ts`): "a tributary received by another tributary flows to that tributary: its flowTo names the course
whose corridor it ends on …" — `eastward`, river 16000, tributaries 25000 and 7000, seeds 1 – 3 × default and
`hydroCoarsen`: outcomes `[river fits frame, tributary 0 fits frame, tributary 1 fits join]`, `flowTo` `[undefined,
undefined, 'water:tributary:0']`, and the test's own reading of the receiver (the cell nearest tributary 1's end over both
earlier courses' raster paths is on tributary 0's path, not the river's). "a tributary received by the river flows to the
river — alone, or the second of two both received by the river …" — `valleyWithSide`, river 9000 / tributary 18000, seeds
1 – 2 × both cells (round S3's case): `flowTo` `'water:river:0'`; and `valleyWithSide`, river 8000, tributaries 17000 and
35000, seed 1 × both cells: both join the river, `flowTo` `[undefined, 'water:river:0', 'water:river:0']`.

### LINE 2 (N-s3c-5) — TEXT (comment only)

`types.ts`, `RiverOutcome.maxCarveCm`: a doc comment — the deepest cut along the course's raster path, read on the run's
joint bed against the raster before any carve, shared cells included, so it can exceed the course's own carve. The same
sentence is in this round's choices row. COMMENT ONLY: `corepack pnpm build` before the line and after it (LINE 1 not yet
applied) — `packages/site/dist/index.js` SHA-256 `001a22dab7a3d4659745d346c6ddfefa83b483bf6f6d792c3b1bbc4e0fdbc6a8` both
times (158 633 bytes). (With LINE 1 the bundle is `13f0382c…cddd629f`, 158 725 bytes.) No second field: no M0 reader needs
a course's own carve apart.

### LINE 3 (N-s3c-6) — PINNED and STATED (no change to the carve; the session's ruling J808 (3)(a))

*(a) The pin* — "a joining tributary's centreline cells inside the receiving channel keep the joint bed: never below it,
never above the raster before any carve; their step above the receiving channel's floor is at most the receiving
course's cut there, within the cap; both beds non-increasing — valleyFallingEast, river 80°, tributary 170°, seed 3,
hydroCoarsen": the joint bed by the test's own fixpoint (the running minimum of the raster before any carve along the
river's path and along the tributary's path followed by its joined cell, repeated until nothing changes); the river's
channel floor at a cell by the test's own reading of `carveJoint`'s rule (over the river's segments whose half-width
covers the cell's centre, the least of max(the bed at the segment's upstream vertex, the raster before less the cap));
for every tributary path cell inside the river's channel and off the river's path: its height on the final raster EQUALS
its joint bed, is ≤ the raster before, and its step above the floor ≤ the river's cut there ≤ carveMaxCm; the one such
cell is the tributary's last, `[724, 684, 40, 40]` (height, floor, step, cut); `carveBars` and both beds non-increasing
on the final raster.

*The bound, proved from `carveJoint`:* a centreline cell c takes its joint bed `bed(c)` (the first loop) and no channel
writes it (`if (beds.has(c)) continue`); `bed(c)` is a running minimum that starts from the raster before, so
`bed(c) ≤ before(c)`. The receiving channel's floor at c is `L(c) = min over the covering segments of max(bedSeg,
before(c) − cap)` (the level that loop would lay there). So the step `bed(c) − L(c) ≤ before(c) − L(c)` — the receiving
course's cut there — `≤ cap`. The step is not bounded below by 0 in general (a receiving segment's upstream bed can lie
above the joining cell), and it is never negative on the census (it is counted only where positive).

*(a2) The census of the step, on LINE 1's census runs* (no new run; identical before and after — the raster did not
move): a course's centreline cell inside another course's channel standing above that channel's floor —

| relation | runs | cells | largest step | where |
|---|---|---|---|---|
| a joining course inside its RECEIVING course's channel (the note's case) | 34 | 34 (one per run: the joining course's last cell) | 246 cm | `valley`, `valleyWithSink`, `valleyWithCrater`, `valleyWithRidge` — t2@16000 (river 160°, tributaries 250° and 70°), seed 3, default: tributary 1's last cell 3 504 cm over the river's floor 3 258 cm |
| the receiving course's centreline inside the JOINING course's channel | 9 | 11 | 128 cm | `gully` t1m@28000 (river 280°, tributary 190°), seed 2, default |
| two courses not joined to each other | 3 | 3 | 200 cm | `basin` t2@0 seed 3 `hydroCoarsen` (the river inside a degraded tributary's channel; PLAUSIBLE — the probe reads a channel from the body's course and widths and cannot see whether `settled` left a degraded course uncarved, and no neighbour of the cell was lowered) |

46 runs carry a step of any relation. The note's case, by fixture: `eastward` 15, `valleyFallingEast` 8, `gully` 3,
`valleyWithGully` 2, `valleyWithSide` 2, `valley` 1, `valleyWithCrater` 1, `valleyWithRidge` 1, `valleyWithSink` 1;
its steps in 25 cm bins 0 – 24: 8, 25 – 49: 8, 50 – 74: 4, 75 – 99: 5, 125 – 149: 3, 150 – 174: 2, 225 – 249: 4. In
33 of the 34 the cell is uncarved (step = the receiving course's cut there); the step to an 8-neighbour inside the
channel on no centreline, where one was lowered (26 of 34), is at most 246 cm. The bound holds on all 48 cells. The
S3 closing check's figure (36 runs that moved by this alone, one dumped at 40 cm) counted runs that MOVED in round S3;
this census counts the step as it stands — the note's 40 cm case is among the 34 (`valleyFallingEast` t1p@8000 s3C).

*(b) The statement* (in this round's choices row): the step is the designed outcome of round S3's rule (no channel
lowers another course's centreline); it is not made flush at M0 by the session's ruling (no bar and no M0 reader reads
the channel's floor, and a lowering would re-open the joint bed rounds S3 and S4 closed — the unconditional form is the
S3 check's mutant M1e: beds rise, a tributary ends below its receiver); the rule a later reader would take: a joining
course's centreline cells inside the receiving channel lowered toward that channel's level, never below the receiving
bed at the joined cell, never past the cap against the raster before any carve, the joining bed still non-increasing.

*NO-SHIFT of the round's raster:* the census of LINE 1 — every raster digest before = after (2 220 / 2 220).

### LINE 4 (Q210, J812; added by the session) — FIXED (no shift)

*The red.* `packages/site/test/terrain/range.test.ts` 'the one door (the checker's source facts) › no source of
@plat/site writes an Int32Array's cells but range.ts (a type-checked scan)' — M0-e-01's source fact: in @plat/site an
Int32Array is a HEIGHT raster and its cells are written through `terrain/range.ts`'s `heightWriter` alone. Round S3's
`corridorOwner` (the plan whose corridor holds each hydrology cell; the joint bed's `joinedCell` and LINE 1's
`receiver` read it) was `new Int32Array(cellCount(field.grid)).fill(-1)` written in place — three findings of the scan.
`vitest related` cannot select the test (it reads the sources from disk, it does not import them), so round S3's NEAR
(over `test/hydro`) and its landing's gate never ran it. Read on this lane's tree before the line: the mutant ML4 below
IS that tree's strategy.ts (sha256 `d1e79ee0…f0094` — lines 1 – 3 applied), and the scan reports exactly
`hydro/strategy.ts: new Int32Array(cellCount(field.grid)).fill()` and `hydro/strategy.ts: corridorOwner[c]` twice.
(The session's log of its head run, under docs/validation/, is not opened: CLEAN ROOM; the queue row Q210 and the ledger
row J812 were not yet in `docs/M0-FIX-QUEUE.md` / `docs/PROGRESS.md` at 08:40Z by their own greps — the brief's text of
the line is the source read.)

*The fix (in strategy.ts, never in the scan).* `const corridorOwner = new Float64Array(cellCount(field.grid)).fill(-1);`
with a comment saying why: an index into `plans`, not a height, so not the height type. WHICH AND WHY — a Float64Array
rather than a narrower typed array or a plain array: it holds every integer to 2⁵³ exactly, past any count of plans an
array can hold (< 2³²), so the "plan count checked against the type's range before the first write" holds by the type
for every lawful request (the request schema bounds no tributary count; an Int16Array would need a runtime check whose
failure on a lawful request of 32 767 or more tributaries is either a refusal of lawful input or an untested second
container); the −1 sentinel is kept and every read (`owner < 0`, `chains[owner]`, `plans[receiver].id`) is the same
number the Int32Array gave, cell for cell; a typed array keeps the packed, fixed-size layout a plain array would give up.
No cast, no `any`, no union: the receiver is typed Float64Array and the scan's diagnostics-clean precondition holds.
MEMORY (lane probe `zz-mem-s5.test.ts`, mirror only): 8 B per hydrology cell for 4 B before, transient, one map per run;
at the largest registered grid — the bench's site size (900 ha, `bench/src/site/fixtures.ts` TEST_SIZE) at TOWN's 16 m
cell, 300 × 300 = 90 000 cells — 360 000 B → 720 000 B (+ 352 KiB); at the item's census frame (100 ha) CITY 25 m,
64 × 64 = 4 096 cells: 16 384 B → 32 768 B.

*NO SHIFT.* LINE 1's census (the probe `zz-census-s5.test.ts`, 2 220 runs) before = this lane's tree with lines 1 – 3
(`census-after/`, strategy.ts `d1e79ee0…`), after = with LINE 4 (`line4/census-l4/`, strategy.ts `11da3ee6…`): identical
row for row, 2 220 / 2 220 — raster, flow, report, bodies with and without `flowTo`, outcomes, each tributary's `flowTo`
(the 105 received by a tributary among them), the LINE 3 steps and the water stage's path on the 105 runs; the ten
per-fixture files byte-identical (concatenated sha256 `cf3b9915…acca0b7` both sides); refusals 0 → 0, throws 0 → 0. The
site bundle moves by the one declaration: `packages/site/dist/index.js` 158 725 bytes, SHA-256
`13f0382c5c6d04213244e7857fb0c304a1a64b2c69bf7631d6184272cddd629f` (lines 1 – 3, rebuilt in the mirror) → 158 727 bytes,
`55516ea9ad898c33bdd13cf461dcde8ecd08815d9d2e9f8c9daef0d99af23e2f` (with LINE 4; the tree's build and the mirror's agree)
— the two bytes of `Int32Array` → `Float64Array` (the comment is stripped).

*PINS.* `range.test.ts` in the tree, `vitest run --reporter=verbose`: 8 of 8 passed (the one-door scan among them). LINE 1's
two `flowTo` pins and round S4's joint-bed pins read the owner map: green in NEAR below. *MUTANT ML4* (the container an
Int32Array again — the pre-line strategy.ts): `range.test.ts` 1 failed | 7 passed (8), the scan's diff exactly the three
lines of the evidence. *THE SCAN TESTS* (J812: `grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts'
packages/site/test` — `terrain/range.test.ts`, `water/one-door.test.ts`, `water/stage.test.ts`, `water/slow-rings.test.ts`),
`PLAT_FUZZ_RUNS=1000`, one run, W = 1: 4 files, 39 / 39, exit 0 (seed 1244704082). No other disk-reading test of
`packages/site/test` is red on this tree (nothing to report to another owner).

### The mutant table (the lane's mirror `maps-scratch/waves/selfcheck-build-M0-e-02-fix-s5/plat`, isolation proved — no link into the tree, `@plat/kernel` and `@plat/model` resolving inside the mirror; each mutant alone, `vitest run --maxWorkers=1 --bail=1 packages/site/test/hydro`, the file restored by copy from the tree and `cmp`-checked after)

| mutant | change | result |
|---|---|---|
| MA | `flowTo: mainId` restored (`...(joined && fits ? { flowTo: mainId } : {})`) | **red** on the S5 title "a tributary received by another tributary flows to that tributary …" (seed 1 default: `'water:river:0'` received against `'water:tributary:0'`); the S5 title "a tributary received by the river flows to the river …" run alone under it: **green** (1 passed) — the first pin red, the second green, as the line asks |
| MB | the receiver taken as the previous plan (`plans[plans.length - 1].id`) | **red** on "a tributary received by the river flows to the river …" (the two-tributary `valleyWithSide` run: tributary 1 would name tributary 0) |
| M1e | `carveJoint`'s channel skipping only its own cells (`if (cells.includes(c)) continue;`) — the S3 check's mutant, the unconditional lowering | **red** — the folder `--bail=1` at S4's unit title "carveJoint: … never on a centreline …"; run by title: S4's "no course's channel lowers another course's centreline …" (N-s3c-1) red and the S5 LINE 3 title red ("expected [1394, 684] to deeply equal [1394, 724]") |
| ML4 | LINE 4: `corridorOwner` an `Int32Array` again (the tree's strategy.ts before the line, sha256 `d1e79ee0…`) — run `vitest run --maxWorkers=1 packages/site/test/terrain/range.test.ts` (the pin is M0-e-01's scan, outside the item's folder) | **red** — 'no source of @plat/site writes an Int32Array's cells but range.ts' fails with exactly `hydro/strategy.ts: new Int32Array(cellCount(field.grid)).fill()` and `hydro/strategy.ts: corridorOwner[c]` ×2; 1 failed, 7 passed (8); restored, `cmp` clean |

The clean mirror after the mutants: 5 files, 80 / 80. LINE 2 is comment-only (no mutant owed); LINE 3 (b) is text.

### Refusals (rule (4), J264 / N-58)

The item's registered family as this round reads it — the census above (2 220 runs): refusals 0 → 0, throws 0 → 0;
the water stage's path on the 105 shifted runs: refusals 0 → 0; after LINE 4, the same census: refusals 0 → 0, throws 0 → 0. No refusal to class.

### Gates (M0.md §3 step 3; W = 1)

`install --frozen-lockfile` 0 ("Already up to date"); `lint` 0 (eslint 1 324 files, 0 errors, 0 warnings; `lint:
probe-red ok`, the ten planted lines of `zz-probe.ts` reported; 9 whole-tree checks); `build` 0 (the site bundle
158 725 bytes); NEAR at full strength `vitest run --maxWorkers=1 packages/site/test/hydro`: 5 files, 80 / 80 (77
before the round; + 3 titles), fast-check seed 417752367. AFTER LINE 4 (the tree with all four lines, 08:36 – 08:42):
`install --frozen-lockfile` 0; `lint` 0 (eslint 1 324 files, 0 errors, 0 warnings; probe-red ok; 9 whole-tree checks);
`build` 0 (the site bundle 158 727 bytes, `55516ea9…`); NEAR `vitest run --maxWorkers=1 packages/site/test/hydro`: 5
files, 80 / 80, seed 282202412; THE SCAN TESTS at `PLAT_FUZZ_RUNS=1000`: 4 files, 39 / 39 (LINE 4 above). The first
RELATED chain (`maps-scratch/waves/build-M0-e-02-fix-s5/related/`, started 07:07 on the tree before LINE 4) is VOID —
its chunks are kept, never summed (its process could not be stopped: the kill was refused by the platform's permission
system, so the new chain was written to wait for its end; it died with the first container). RELATED@1000: DONE — the
lane's chain `maps-scratch/waves/build-M0-e-02-fix-s5/related2/`, AGAIN FROM CHUNK 0 on the tree with LINE 4 (RELATED's
own list over `hydro/strategy.ts` and `hydro/types.ts`, kept from the void chain: 295 files in 25 chunks of 12 — LINE 4
changes no import; `PLAT_FUZZ_RUNS=1000`, `PLAT_FUZZ_SEED=1113202605`). The first container died before the new chain
finished a chunk; the whole run was made in a SECOND container (linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib,
Node 24.12.0; the same three source files by SHA-256, `install` 0, `build` 0, the site bundle again 158 727 bytes
`55516ea9…`) on 2026-12-22, 16:31 – 18:49, at the budget's 3 workers (J819), not at W = 1. Summed from the chunks' JSON
reports: 295 files, 3 661 tests, 3 659 passed, 2 failed; 23 chunks exit 0, chunks 004 and 005 exit 1. The two reds, both
on the head's declared list, neither this round's:
- `bench/test/site/summary.test.ts` — the canary CITY record (relief-60 coarse seed 46) re-derived reads `4c9647bf…`
  against the summary's `eb2046dd…`: the received digest rounds S3 and S4 read, so this round moved nothing there; the
  head's declared red of J772 (7); neither re-run nor edited.
- `bench/test/timing-phase/script.test.ts` — "a real python3 child of this test, outside ownPids, read by the REAL
  detector …": it named a foreign process (`MainThread`, pid 3991, at ≥ 10 % CPU) beside the child. Q209's declared load
  flake; re-run ALONE at one worker and the same seed: 19 / 19, exit 0 (`related2/alone-script.log`).
Every test of `packages/site/test/hydro` and `packages/site/test/water` that RELATED selects passed. Lint, NEAR and the scan tests above were run in the first container; `lint` was run again in the second,
after this lane's landed records (exit code in the round's result). DISCLOSED: the seat that closed the round ran one
read-only `git status --short` in a survey command, against the working rules; nothing was written by it.

## Closing check of hardening round S5 (lane `check/M0-e-02-close-s5`, 2026-12-22) — the checker's notes

The verdict is `checks/M0-e-02-s5.md` (**PASS**). Probes and mutants were the checker's own (its mirrors under
`maps-scratch/waves/check-M0-e-02/s5/`: `mirror` the round's sources, `mirrorB` the base's `strategy.ts` and `types.ts`
— the head `fe463562` fetched through the GitHub API and blob-verified — `mirrorC` the side censuses; nine mutants, each
`vitest run` over the five hydro test files, no bail; a census of 3 960 `runRivers` runs per state — twelve small CITY
fixtures (the item's ten, `dome`, `bowlR`) × nine bearings × {plain, estuary, one tributary at +90°, one at −90°, two,
estuary with two} × both cells × seeds 1 – 3, plus the no-bearing request with two tributaries — with `runS1` on every
two-tributary run; and 1 368 runs with three tributaries).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s5c-1 | **The `−1` fill of the corridor owner map is never read** (mutant ML4b — `new Float64Array(cellCount(field.grid))` without `.fill(-1)` — survives the folder 80 / 80): the map is read at two places only (`joinedCell`, LINE 1's `receiver`), both at a joining trace's end cell, which is a stop cell (`descentLine`'s `joinBeside`) whose owner was written in the same loop as the stop mask; so the sentinel and the guards `owner < 0` / `receiver >= 0` are defensive. Equivalent: the census under it is identical to the tree's, 3 960 / 3 960, `runS1` rows included. | None (an equivalent survivor needs no test); the comment at the declaration could say the sentinel is defensive. | M4 (hardening) |
| N-s5c-2 | **At a triple confluence the receiver `flowTo` names and the nearest earlier course can differ** (three tributaries — wider than the registered two-tributary form): on 1 368 runs with three tributaries (the round's sources), `flowTo` equals the earlier course whose raster path lies nearest the tributary's end on 1 281 of 1 306 joins; the 25 others are all the no-bearing request `{ tributaries: [{}, {}, {}] }`: tributary 2 reads `flowTo: 'water:tributary:0'` where tributary 1's path lies nearer its end (0.71 – 5.66 m against 6.52 – 13.51 m for tributary 0's), tributary 1 itself received by tributary 0 in every one — e.g. `basin` seed 2 default, `eastward` seeds 2 – 3 default, `gully` seed 1 default, `valleyFallingEast` seeds 1 – 3 default. The trace's end cell (`joinBeside`: the first stop cell among the eight neighbours in D8 order) is tributary 0's, the joint bed takes tributary 0 as the receiver and the field names it — as round S5 defines the field (the owner of the corridor it ends on), a course the tributary does meet. No bar broken (beds non-increasing, no cell past the cap, refusals 0). | If a reader ever needs ONE receiver where two corridors are adjacent at the end cell, state the rule (the join cell chosen by lowest bed, or by the corridor's own exit) and pin it with three tributaries. | M4 (hardening) |
| N-s5c-3 | **The step of N-s3c-6 with an estuary** (C-0545 (3)'s figures are for the item's ten fixtures without an estuary — 34 runs, largest 246 cm — and are reproduced exactly on that form: 46 runs of any relation, 34 / 9 / 3): on the whole census (estuary variants, `dome` and `bowlR` added) 198 runs and 311 cells carry a step; a joining course inside its receiving channel 172 runs / 278 cells, largest **393 cm** (`bowlR`, estuary with two tributaries at 90° and 270°, river 0°, `hydroCoarsen`, seed 3: tributary 1's cell 6 980 cm over the floor 6 587 cm — the estuary's widened channel covers more of the joining course); two courses not joined 15 runs, largest 329 cm; the receiving course inside the joining channel 13 runs, largest 128 cm. The bound (the raster before any carve less the floor ≤ carveMaxCm) holds on all 311 cells. | For the first reader of the raster that needs a flush confluence (C-0545 (3)'s rule): pin the estuary case — it is where the step is largest. | with that reader (M1 or later); M4 otherwise |
| N-s5c-4 | **The water stage on S1 (3)'s output with two or three tributaries (M0-e-03's; unmoved by this round — identical before and after)**: `runS1` is ok on every run (1 347 two-tributary runs, 1 368 three-tributary runs; refusals 0), but a tributary is dropped `refused` in 97 of the 1 347 (`basin` 47, `bowlR` 40, `eastward` 2, `valleyWithRidge` 2, one each on `gully`, `valley`, `valleyWithCrater`, `valleyWithGully`, `valleyWithSide`, `valleyWithSink`) and `empty` in 9; with three tributaries 190 of 1 368. Examples: `basin`, river 0°, tributaries 90° and 270°, seeds 1 – 3, default (fallbacks "hole outside; the kernel's ring: not clear (meets an earlier body)", "offset: a pocket inside a pocket"); `valleyWithRidge`, river 40°, estuary, tributaries 130° and 310°, seed 1, `hydroCoarsen`. Input kind (J290): OUR OWN INTERMEDIATE (courses S1 (3) laid from a lawful request). | The session's routing to M0-e-03 (MAKE-IT-SUCCEED is that item's); the runs are in `maps-scratch/waves/check-M0-e-02/s5/chain/census/S14.*.jsonl` (`water.dropped`). | the session's routing (M0-e-03) |
| N-s5c-5 | **A joining tributary with no corridor of its own**: on 47 of the census's 874 joins the tributary's first hydrology cell already lies on the receiving corridor (`corridorOf` returns no cells): the outcome reads `fits: true`, `outfall: 'join'`, `corridor: false`, the body carries its `flowTo` — 27 on `bowlR`, the others the no-bearing two-tributary request on the item's fixtures (both tributaries take the same edge; e.g. `valley` seed 2, both cells: tributary 1 → tributary 0). Identical on the base (older than the round). | A request's second tributary with no bearing could take another edge than the first's, or the outcome say that the tributary lies on the receiving corridor from its inlet. | M4 (hardening) |
| N-s5c-6 | **The builder's seats ran read-only git commands** (`git status --short` twice, `git log --oneline` once), disclosed in `CLEAN-ROOM.md` L-0918 and in the round's notes: a breach of the working rules (no seat runs git), nothing written; no forbidden folder opened — not a clean-room breach. | For the session (the seats' survey commands). | — |

RELATED@1000 (295 files, 3 661 tests, `PLAT_FUZZ_SEED=1222202601`, 25 chunks): 3 659 passed, 2 failed — both on the
head's declared list and neither a finding of this check: `bench/test/site/summary.test.ts`'s canary ("relief-60 coarse
seed 46 moved: re-run the summary (Q36)"; J772 (7)), red with the same received digest `4c9647bf15914e6d…` on the
base's hydro sources in the checker's `mirrorB` — the round does not move the committed summary's record; and
`bench/test/timing-phase/script.test.ts`'s real-detector case (Q209's load flake: green alone at one worker and the
same seed, 19 / 19). Two seats of the one lane (J714's long-wait hand-off); every mutant restored, the mirrors
`cmp`-checked against the tree.

## Hardening round S6 (lane `build/M0-e-02-fix-s6`, 2026-12-23; the session's round on queue row Q281, one part of the change M0-e-03 S7 belongs to and landing with it; J237 (2), J238, J263 Q1, J264, J290, J567, N-45, N-58; choices C-0608) — the builder's row-by-row outcome

Inside the item's owns only. Source: `hydro/strategy.ts` (`easeWidths`, new, file-level; `widthProfile` calls it),
`hydro/params.ts` (`BANK_EASE_SHARE` = 0.125, file-level), `hydro/index.ts` (the header names the two; no export line
changes). Tests: `widths.test.ts`, new, 16 tests; `RELIEF_60`, `RELIEF_3000` and `terrainOf` moved unchanged from
`relief-bar.test.ts` to `support.ts`, no assertion touched. Built on M0-e-03 S7's tree. In what follows BEFORE is that tree.

| row | outcome | what changed | pins | mutants |
|---|---|---|---|---|
| LINE 1 (Q281) | **FIXED**, a declared shift | After the law is read, one pass from the last vertex but one up to the first: a full width becomes the larger of its own and the eased width of the next vertex less a quarter of the course between them (an eighth on each bank), rounded. The estuary then widens the eased profile by its own rule. River and tributary alike | `widths.test.ts`: (a) seven by hand; (b) one at random; (c) seven on whole runs; (d) one bar over 162 bodies | M0 to M12, all red |

**The pins on whole runs.** The river of the 3 000 m relief steps from 28.22 to 52.17 m between two vertices 5.15 m apart
(default cells) and from 25.93 to 52.17 m, 3.88 m apart (`hydroCoarsen`). Its recorded widths equal the test's own easing of
the test's own reading of the law, vertex for vertex; the raster carved again from the raster before equals the run's cell
for cell, and one carved to the law's own widths does not; with an estuary (the step 231 and 242 m before the end) every
width is the eased one times the factor there. The tributary is `basin`, river 320°, tributary 50°, seed 1: 7.59 to 10.83 m.
The bar (d): of 162 bodies (the ten small fixtures, four bearings, both cells, each with a tributary, and the relief's two
rivers) **26 grew from one vertex to the next by more than a quarter of the course and half a centimetre, now none**; two
places at most a half-width apart differed by more than 1.3 times on 3, now on none.

### The mutants (J169, J183)

In the lane's mirror (deleted), each alone, `packages/site/test/hydro` whole at 1 000 fuzz runs, seed 1223202601, no bail;
the clean mirror 96 / 96. M0 is the fault itself.

| id | mutation | red | among them |
|---|---|---|---|
| M0 | no easing | 6 | (c) both cells, the ground, the tributary, (d) |
| M1 | an eighth of the course taken from the full width | 12 | (a), (b), (c), (d) |
| M2 | the pass run downstream, the lower width lowered | 12 | (a), (b), (c), (d) |
| M3 | the estuary before the easing | 2 | 'the same river with an estuary', both cells, alone |
| M4 | the pass stopped at the first vertex that needs nothing | 9 | 'one step', 'two steps', (b), (c), (d) |
| M4b | the pass stopped where the rounded width falls under a level profile's | 7 | (b), (c), (d) |
| M5 | the law's width of the next vertex read | 12 | (a), (b), (c), (d) |
| M6 | a floor in place of the rounding | 6 | the rounding by hand, (b), (c), (d) |
| M7 | the carve handed the law's profile, the body the eased one | 2 | 'the ground is carved to the eased widths', both cells, alone |
| M7b | the body handed the law's profile, the carve the eased one | 9 | (c), (d), and `river.test.ts`'s estuary |
| M8 | a tributary left out | 2 | the tributary, (d) |
| M9 | the river left out | 5 | (c), (d) |
| M10 | a quarter of the course for each bank | 12 | (a), (b), (c), (d) |
| M11 | the input written in place | 2 | 'a profile without a step …', (b) |
| M12 | the rounding at the end alone | 5 | the rounding by hand, (b), (c), (d) |

### The declared shift: the 400 census towns (CITY, seeds 0 to 99 of each family), S1 through the runner, before and after

| | relief-60 `default` | relief-60 `coarse` | relief-3000 `default` | relief-3000 `coarse` | all |
|---|---|---|---|---|---|
| rivers that move | 94 | 91 | 85 | 69 | 339 of 400 |
| a bank's move: middle / largest, m | 4.5 / 18.3 | 4.2 / 19.7 | 3.1 / 15.5 | 3.0 / 21.1 | 3.9 / 21.1 |
| the course beside which a bank moves by over 10 cm: middle / largest, m | 62 / 155 | 59 / 175 | 46 / 142 | 39 / 172 | 53 / 175 |
| the committed water's area: middle / largest, % | 0.10 / 1.43 | 0.10 / 1.59 | 0.11 / 4.59 | 0.15 / 4.52 | 0.11 / 4.59 |
| rivers with a step over 1.3 times (one half-width of course) | 33 → 0 | 31 → 0 | 49 → 0 | 37 → 0 | 150 → 0 |
| over 1.6 times | 10 → 0 | 6 → 0 | 26 → 0 | 22 → 0 | 64 → 0 |
| the largest step | 2.059 → 1.124 | 3.125 → 1.125 | 3.510 → 1.125 | 3.361 → 1.125 | 3.510 → 1.125 |
| crossing sites | 3 321 → 3 321 | 3 308 → 3 308 | 1 859 → 1 859 | 1 325 → 1 325 | 9 813 → 9 813 |
| S1 refused; bodies dropped; `retried` | 0; 0; 0 | 0; 0; 0 | 0; 0; 0 | 0; 0; 0 | 0; 0; 0, before and after |

Equal on all 400: every course, its control knots and `nextControl`; the river report's rows (attempt, `fits`,
`reachesCore`, the outfall, the deepest cut, the corridor), its requested rows, ladder uses and warnings (none);
`flowAccum`; the frame's outfalls. Every recorded width is the easing of the one before. **No crossing site appears, goes or
changes its type** (matched by search window); 256 stand elsewhere in their window, in 189 towns, by 4.8 m of course in the
middle and 245 m at most (relief-3000 `default` 98). S1 (9) finds one bank outfall more or fewer in 22 towns and two fewer in
one, relief-3000 `default` 51, because the banks move. The 61 rivers that do not move keep their ground, sites, outfalls and area.

**The fast ring and the kernel's.** In the 400 none changes: relief-60 `default` 96 stands on the kernel's before and
after. Of the 39 rivers of `q281.list` one leaves the fast ring, relief-3000 `default` 351, `near-touch`; S1 commits it, nothing
dropped, every stage-end row holding.

**Q281's places** (the 39 rivers, the widths of this tree; M0-e-03 S7's fast ring against the kernel's buffer of the same
course, clipped): 44 places over 5 m → **7**, none over 7.1 m: relief-3000 `default` 593 (7.1), 902 (6.7), 257 (6.5), 655 (5.2),
relief-60 `coarse` 146 (6.9), 768 (5.8), relief-60 `default` 554 (5.3). `default` 351 is not in the second count (no fast ring).
The entry's own figures are reproduced river for river. The 39 rivers' sites: 1 144 → 1 144, none appears, goes or changes type.

**Seven towns S1 to S6** (relief-3000 `default` 13, 351, `coarse` 7; relief-60 `default` 5, 20, 96, `coarse` 5): no stage refuses before or after, no body dropped (S2 is not registered there).

**S1's time** on ten river towns, before and after by turns, three rounds, the middle one summed: 6.09 s → 5.99 s, no
town slower by more than 16 ms. Informative only: this is not the reference machine.

### The small fixtures: two tributaries, an estuary (twelve terrains, nine bearings, both cells, seeds 1 to 3; 648 runs a column)

| | no tributary, no mouth | no tributary, estuary | two tributaries, no mouth | two tributaries, estuary |
|---|---|---|---|---|
| runs in which a width moves | 76 | 76 | 273 | 273 |
| rivers / tributaries that move | 76 / 0 | 76 / 0 | 78 / 327 | 78 / 327 |
| S1 refused; hard rows broken | 0 → 0; 0 → 0 | 0 → 0; 0 → 0 | 0 → 0; 0 → 0 | 0 → 0; 0 → 0 |
| bodies dropped `refused` / `empty` | 0 / 0 | 0 / 0 | 2 / 0, the same | 3 / 7, the same |
| `retried` | 0 → 0 | 0 → 0 | 0 → 0 | 1 → 1 |
| estuary not split | | 13 → 12 | | 12 → 11 |
| crossing sites that appear / go / change type | 0 / 0 / 0 | 2 / 2 / 0 | 0 / 0 / 0 | 2 / 3 / 0 |

Every river report's rows are equal. From the kernel's ring to the fast one: `eastward` 240° estuary `default`, seed 3 without and
seed 1 with tributaries (`near the edge`; the estuary is now split off). None the other way. Three tributaries on the kernel's
ring now need M0-e-03 S7's mend: `gully` 80° estuary `coarse` 2 (tributary 0), `bowlR` 200° `default` 1 without and with an
estuary (tributary 1). The dropped bodies are the same bodies for the same reasons.

### The refusal census (J264 (4), N-58) and verdicts (J290)

3 031 towns and runs above through S1: **0 refused before, 0 after**; dropped bodies 12 → 12, `retried` 1 → 1. `runRivers` itself
refuses nothing there, before or after; no refusal of its own reads a width. The 12 are courses laid on one another (OUR OWN
INTERMEDIATE; C-0229 (2) drops the later one and reports it): M0-e-03's, unmoved by this round.

### What moves in other items' tests — REPORTED, for the session's joint landing (nothing edited)

| test | cause | before | after |
|---|---|---|---|
| `packages/site/test/water/mouths.test.ts` 'a tributary that already stood on the kernel's ring keeps every byte: `basin`, river from 0°, coarse cells, seed 3 …' (M0-e-03 S7's) | the river's and the tributary's eased widths; the case is still the one the title names (a vertex within the weld's reach, `fallbacks` `meets an earlier body` alone) | 48 points, digest `d5ac166a47fd…` | 49 points, digest `06e2916be872…` |

### Not this round's

The river still doubles over some 100 to 250 m with nothing drawn joining it; to draw the arm, or follow it, is the wish the
entry names for after M1 (J156). No source was written for it.

### Gates

`install --frozen-lockfile`, `build`, `lint` (its probe-red lines printed; run again over the finished documents) and `scan`
(0 unreviewed): exit 0. NEAR, `packages/site/test/hydro` at full strength: 6 files, 96 / 96, seed 1223202602 (80 before the
round). The scan tests (J812: `terrain/range`, `water/{hardening-s7,one-door,stage,slow-rings}`) at 1 000 runs: 5 files,
85 / 85. RELATED@1000 over `strategy.ts`, `params.ts` and `index.ts`: 305 files in 26 chunks, 3 827 of 3 830, seed 1223202602.
Its three reds, none of a test of this item:

* `packages/site/test/water/mouths.test.ts`, the seam above.
* `packages/layout/test/growth/s5ab/held.test.ts`, relief-60 `default` seed 13 at CITY: the seam M0-e-03 S7 declared, and this
  round leaves its three values where S7 put them, though this town's river moves (by up to 5.24 m of width): `T3_SEED13`
  82591.08012701783, `OUTLINE3_SEED13` 177, `WALL2_OUTSIDE_SEED13` 4, read alike on the tree before the round and after it.
* `bench/test/site/summary.test.ts`'s canary, on the head's declared list (J772 (7)): the same digest `4c9647bf…` before the round
  and after it; the river of relief-60 `coarse` seed 46 is one of the 61 that do not move.

The last two were run again alone, at one worker and the same seed, on the tree before the round and on the round's sources.
The landed records are written after this section, and `landed:verify` after them.

## Closing check of hardening round S6 (lane `check/M0-e-02-close-s6`, 2026-12-23) — the checker's notes

The verdict is `checks/M0-e-02-s6.md` (**PASS**). Probes and mutants were the checker's own (its mirrors under
`maps-scratch/waves/check-M0-e-02/s6/`: `m1` – `m3` the round's sources, `mB` the three hydro sources of the tree before
the round — the sibling item's checker mirror of 02:40, its `strategy.ts` the `11da3ee6…` this file's S5 section
records; 20 mutants on `widths.test.ts`, all red, a clean control green; the 400 census towns and Q281's 39 rivers to
S1 from two bundles, the towns again with `terrain.outfalls`; the small fixtures through `runRivers` and `runS1` on
three forms — the registered pattern, 2 592 runs a side, and two wider ones of 2 880 and 6 400). RELATED at 1 000 runs (305 files in
26 chunks, seed 1223202602): 3 827 of 3 830; its three reds, each run again alone on the tree and on `mB` at that seed, are
the seam the builder REPORTED (`water/mouths.test.ts` '… keeps every byte …', 48 → 49 points: red on the tree, green on
`mB`) and two of the head's declared list, red on both sides with the same figures (`layout` `growth/s5ab/held.test.ts`
seed 13; `bench` `site/summary.test.ts`'s canary). Two seats of the one lane (J714's long-wait hand-off between them).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s6c-1 | **One tributary stub that stood on a mended ring is dropped after the round** — beyond the registered pattern (there: dropped 12 → 12, the same bodies). `valleyWithCrater`, default cells, river from 270°, tributaries from 0° and 180°, seed 1, with and without an estuary (two runs of this lane's form A: the item's ten fixtures × eight bearings at 45° × no / one / two tributaries × no mouth / estuary × both cells × seeds 1 – 3): `runRivers` equal before and after; `water:tributary:1` is a two-vertex course of 64 m from the south edge, 12.5 m beside `water:tributary:0`'s exit, joining it, both 1 217 cm wide. Before: `fallbacks` 'mouth: no mouth' then 'mended on the kernel's rings: its banks drawn onto the shore they lie beside' — it stood. After: tributary 0's widths above its last growth are eased (901 → 1 061, 901 → 1 139 cm), `fallbacks` 'mouth: no mouth; the kernel's ring: not clear (meets an earlier body)', `dropped` `refused`; S1 ok, every stage-end row holding. Form A: dropped 12 → 14; form B (sixteen bearings, seeds 4 – 8, 6 400 runs): 22 → 22, the same bodies; none the other way. So C-0608's 'dropped bodies 12 → 12, the same ones' and this file's 'unmoved by this round' hold on the pattern, not beyond it | **The session's ruling at the joint landing with M0-e-03 S7.** J290: OUR OWN INTERMEDIATE (a later course laid in an earlier body's channel; C-0229 (2) drops and reports it), MAKE-IT-SUCCEED at its owner — M0-e-03's mend beside a receiver whose bank the easing moved, or `inletOf`'s choice of a tributary inlet beside a delivered course's exit (M0-e-02's, not this round's). Replay: `maps-scratch/waves/check-M0-e-02/s6/out/small/{B,T}.jsonl`, id `valleyWithCrater default 27000 t2 none 1`; `probes/small.mts`. The next writer of C-0608's line states the count's form | the joint landing / M0-e-03's next hardening round (before M4) |
| N-s6c-2 | **S1's kernel notices differ in 3 of the 400 census towns** (relief-60 `default` 12: one `W_ATTRACTED` more; `default` 96: one `W_PLACED` fewer; relief-60 `coarse` 62: one `W_ATTRACTED` fewer): the water stage's insertion notices on the moved banks. The RIVER report's warnings are equal on all 400, which is what the entry asks and what C-0608 says | none; one clause in the declared shift when the row is next written | M4 |
| N-s6c-3 | **C-0608 does not name S1 (9)'s bank outfalls**; this file's S6 section does, and its figures are re-measured to the town: `terrain.outfalls` 109 962 → 109 958 on the 400 towns, the frame's 18 339 → 18 339, the count of bank outfalls different in 23 towns (+1 in 10, −1 in 12, −2 in relief-3000 `default` 51), in none whose river does not move | one clause in the row at its next writer (the session's joint re-recording reads `terrain.outfalls`) | the joint landing |
| N-s6c-4 | **The header of `hydro/index.ts` lists the file-level helpers but not `carve.ts`'s `carveJoint` and `JointBed`** (read by path by `strategy.ts` since S3 and now by `widths.test.ts`); older than this round, which kept the header's list right for its own two names | one clause in the header at the item's next round | M4 |
| N-s6c-5 | **A question on the builder's ledger row L-1112 (J825 (3), J871)**: beside the folder the entry names it reports 'one `ls` of the folder `spec-e03-s7-2026-12-22`' under `docs/validation/` 'with its output thrown away: no name was seen'. No file was opened and nothing of it is used; by rule (8) a listing outside the named folder is a question for the managing seat, not a failing line. This lane opened of `docs/validation/` only `river-width-steps-2026-12-23/` (README.md, the scripts, lists and tables; no picture, not `round-e02-s6.json` beyond its keys) | the managing seat reads the row | — |
| N-s6c-6 | **Two figures of the declared shift depend on the measure, which neither C-0608 nor this file's S6 table states.** (1) 'The course beside which a bank moves by over 10 cm: 53 m in the middle, 175 m at most' (and C-0608's 'beside no river is more than 175 m of course touched') is reproduced to the figure in all four families when a stretch between two vertices is counted with its UPPER vertex alone (62 / 155, 59 / 175, 46 / 142, 39 / 172); counted whenever either end moves it is 72 m in the middle and 192 m at most (relief-60 `coarse` 5), six rivers over 175 m. (2) Crossing sites that stand elsewhere: 256 in 189 towns matched by search window (the builder's) against 246 in 183 towns compared place by place in the report's order (point, arc or span; this lane's). None appears, goes or changes its type on either measure | one clause naming the measure when the row or the table is next written | M4 |
