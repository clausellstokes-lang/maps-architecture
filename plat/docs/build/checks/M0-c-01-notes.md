# M0-c-01 — the checker's minor notes for the hardening milestone M4 (lane `check/M0-c-01`, 2026-10-05)

None of these notes fails the item; the blockers are in `checks/M0-c-01.md` (B-1, B-2). Each note is numbered for M4.

1. **N-1 `gatesOnBoundary`'s signature.** The item lists `gatesOnBoundary(routes, t1)`. The code is
   `gatesOnBoundary(routes, t1, set)`, with the level set required, because T and the selection are not in the routes.
   The extra parameter is the least the function needs, but no choices row names it. A line in the next choices row,
   or a signature that takes the `Field` and re-derives the selection, would close it.
2. **N-2 The outline's Chaikin passes are a code constant.** `OUTLINE_CHAIKIN_PASSES = 2` in `levelset.ts`, while
   `ways.json` already holds `graph.chaikinPasses` (2, `architecture 2026-09-25`), and C-0201 (5) says the outline
   reads "§4.3's two passes of a way's chain". Reading the cell would keep one source.
3. **N-3 Several rings: the largest wins without a report.** When the selection has more than one component, `levelSet`
   keeps the largest ring by area. The nodes of the other components then lie outside `contour`, and only `rings`
   counts them. No probe produced one (P1–P6 all gave `rings 1`), but nothing reports it either, for example as a
   `requestedVsBuilt` row or a typed warning. A relief or river fixture (M0-e-06) could reach it.
4. **N-4 Filled pockets count as land.** `levelSet.landCm2` counts the filled pocket nodes, while `threshold.landCm2`
   does not. With a pocket, the boundary's land exceeds the stage's share by `filled` cells, and no report row says so.
   (On the fixture `filled` is 0 on every seed probed.)
5. **N-5 A route with no gate stays in T's road set.** A route that never leaves the selection (`gatesOnBoundary` →
   null) stays in `routes` and in T's road set. `report.gatesDropped` counts it but names no ordinal; `unserved` and
   `gateRungs` do not list it.
6. **N-6 The `taken` exclusion in `gatePicks` (mutant K06) survives.** It is equivalent in practice: a taken node's gap
   term is 0, so it scores at most 0.05, and probe P9 found no duplicate in 30 streams even with two equal requested
   bearings. A test that forces the case, for example a contour of two candidates, would hold the guard.
7. **N-7 The duplicate-route subtest of the field's permutation test** does not catch a parity mutant (K09: a duplicate
   route resets one direction of each of its edges). The reset directions in the fixture are the inward ones, so T
   does not move (P8: the road set goes from 1 459 to 1 395 directed edges with T unchanged). The stated promise, order
   independence, is held: K09b is killed. Comparing `roadSet` itself for `[...r, r[0]]` would pin the set semantics.
8. **N-8 The side check after `simplify` (mutant K19) survives.** It is redundant with `simplify`'s guard obstacles on
   every tested input. A fixture where the kernel's simplify would carry a guard node across the ring would hold it,
   or a comment could record why it is belt and braces.
9. **N-9 `GATE_REDRAWS` is not what caps the re-draws in the tests (mutant K25).** The fwall fixtures run out of ranked
   candidates (four entries) before the cap. For every drawn pick the cap is also `PICK_RANKED = 4`, so the mutant is
   equivalent there. Probe P9 shows that an injected pick with six ranked entries is re-drawn four times under the
   mutant. A fixture with more than four coinciding entries would test the cap itself (named as optional in B-2).
10. **N-10 The plaza's area bands and compactness floor are held in `plaza.ts`** (declared in C-0201 (3)), as are the
    pick-score weights. M1's reservation rows and a rule table should take them over.
11. **N-11 (session) testkit red outside this item.** `testkit/test/kernel/arr-booleans-buffers/agreement.test.ts`
    fails 2 tests (the buffer agreement and the offsetFace agreement; the errors quoted include `insert: the router planned
    an edge (-65090, -64455)–(-65128, -64489) crossing …` and `expected [ Array(1) ] to deeply equal []`) in the tree at 06:55–07:38. The file does not import
    `@plat/layout`. The kernel's `insert/` and `arr/` files are changed by other seats of this flow.
12. **N-12 Relief: the smoothing guard may refuse every pass.** On two of four bumpy reliefs (probe P3, amplitudes 50
    and 80 m) the outline kept 0 and 1 Chaikin passes, because the guard refused a deeper pass. The outline is then
    the simplified marching ring. This is correct by C-0201 (5), but worth a look when M0-e-06 runs relief, since the
    trace (M0-c-02) smooths again.

## Closing check (lane `check/M0-c-01-close-r1`, 2026-10-05) — notes added; none fails the item

13. **N-13 A bridgehead gate can stand in the river, up to half a spacing from the bank.** C-0204 (2) records the
    open case. Where the stage-1 selection spans a river along a deck, a route's first exit is the edge between the
    deck's last water node and the far bank. The gate is then that edge's midpoint, which is the contour's own crossing
    (C-0017). In this check's sweep of 460 river layouts (probes R2 and R3: 6 seeds × 5 river positions × 2 directions ×
    5 deck layouts, plus diagonal and CITY-frame rivers), 6 gates were bridgehead gates. For 3 of them the gate point
    lies inside the water face. The depths measured were 10.11 m and 12.40 m into a 40 m band, with a 25 m spacing
    (probe R4). The fixer's river test pins the case exactly (`heads` is 1 for seed 25 and 0 for seed 21). That
    replaces the first check's requested assertion that no gate's inside node is water. This check accepts it as a
    declared choice (J156) and not as a wrong result, because the gate is where the route first reaches T = t₁.
    *Suggested handling:* M0-c-02, which commits the trace, or M0-e-06, which runs this slice on a river, decides
    whether such a gate snaps to the bank or becomes C-0087's water gate. A test should then bound the gate's distance
    from the bank, and the `heads` pin in `picks.test.ts` should be updated to match. *Milestone:* M0-e-06 (earlier
    than M4).
14. **N-14 The status of earlier notes after fix round 1.** N-9 is closed: the fixture `GATE_REDRAWS itself caps the
    re-draws` kills the K25 shape. This check's mutants X06 (`tried <= GATE_REDRAWS`) and X07 (no cap, only the
    list's length) are both killed. N-3 has new evidence and stays open: every one of the 460 river layouts gave
    `rings` 1, so no probe has yet produced a second component. *Suggested handling:* none for N-9; N-3 as before.
    *Milestone:* M4.
15. **N-15 The `deckOf` pin in M0-c-03's `backbone/route.test.ts` is still missing (lane `check/M0-c-01-close-s1`,
    2026-10-08).** N-54 (2) names two pins: one in `siting/lattice.test.ts` and one in `backbone/route.test.ts`
    (`deckOf` −1 for a deck beyond the frame, seed 2220711574). Round S1 added only the first. The second file belongs to
    M0-c-03, and C-0289 reports it for M0-c-03. M0-c-01's own pin already checks `routeGraph(L).deckOf` and `rg.decks`
    from the lattice side. This check's mutants Y03 – Y05 show that test is red when the stored costs and the weights
    disagree. *Suggested handling:* M0-c-03 adds the pin in its own file, and the session puts a row in
    docs/M0-FIX-QUEUE.md for it. *Milestone:* M0 (M0-c-03's next round), earlier than M4.
16. **N-16 Only `buildLattice` applies the frame rule; `edgeCost` does not.** `edgeCost` is exported, and it reads
    whatever `Costs` a caller gives it. `framedCosts` cuts the decks only inside `buildLattice`. Today `buildLattice` is
    the only caller in any package's `src/` (`siting/lattice.ts:165`), and `slice.ts:93` is the only caller of
    `buildLattice`, so nothing goes around the cut. A later caller that builds costs itself would. *Suggested
    handling:* a source-scan test that `edgeCost` is called only from `buildLattice`, or `edgeCost` taking the frame.
    *Milestone:* M4.
17. **N-17 The frame test and the fixture's test differ, but not yet in practice.** C-0289 tests the frame ring
    (`insideRing(…, true)`). M0-x-06's `cell/bridge×frame` tests the ring's bounding box (`ringBox`/`inBox`). They give
    the same answer while every frame is an axis-aligned rectangle, which is true of every M0 frame
    (`fixtures/flat.ts:70`). This check's own probe also uses the box. With a frame of another shape, a deck end could
    be inside the box but outside the ring. The lattice would then cut a deck that the fixture still calls in-frame,
    which is the safe direction. *Suggested handling:* the fixture reads the ring when frames of other shapes arrive.
    *Milestone:* M4.

## Consolidation round C1 (R1; lane `build/M0-c-01-consolidate-1`, 2026-10-12) — the builder's map and notes

The round applies `consolidation/layout-plan.md` §1.0 (1.0.1 – 1.0.7), §2's rows for `siting/routes.ts` and
`levelset.ts` and §3's `test/siting/` row inside the owns (`src/fixtures/`, `src/siting/`, `test/siting/`). No behaviour
changes; no folder index or the barrel changes (`siting/index.ts`, `fixtures/index.ts`, `src/index.ts` byte-identical;
runtime export names 375 / 35 / 2 identical before and after); the new names are file-level exports reached by path.

**What changed, file by file** (no test file merged, renamed, split or moved; every `describe`/`it` title kept, five
`it`s and two `describe`s added — 92 runtime tests before, 97 after):

| old | new |
|---|---|
| `src/siting/geom.ts:17` private `CDEG_PER_RAD` | the same constant, exported file-level (1.0.1) |
| `src/siting/slice.ts:40` private `HA_CM2`; `src/siting/plaza.ts:64` the literal `100_000_000` | `geom.ts` exports `HA_CM2 = 100_000_000` file-level; `slice.ts` and `plaza.ts` import it (the same double: `x * 100_000_000` ≡ `x * HA_CM2`) |
| `geom.ts` `distToSegment` (one body ending `Math.sqrt(fx * fx + fy * fy)`) | `distToSegment2(p, a, b)` = that body without the `Math.sqrt`; `distToSegment` = `Math.sqrt(distToSegment2(p, a, b))` — the same operations in the same order |
| `src/siting/lattice.ts:14` private `COS30`, `:48` private `boxOf` | exported file-level, bodies unchanged |
| `src/siting/routes.ts:32` private `WorkLimitReached`, `:62` private `rimAtBearing` | exported file-level, bodies unchanged |
| `routes.ts` `gateRoutes` `:96–97` and `rerouteOutside` `:181–182` (the rim list); `:116–123` and `:183–189` (the counting heuristic) | private `rimNodes(lattice)` and `outwardHeuristic(lattice, target, limit)` → `{ h, count }`, one header each (1.0.2); the graph (`lattice.graph`, `blockedGraph(lattice, blocked)` for C-0249's re-solve, `blockedGraph(lattice, selected)` for C-0201 (6)'s reroute) and the targets stay at each call site; the re-solve reuses the first search's object, so its count accumulates as the shared `let count` did |
| `geom.ts` header | names the file as the package's exact-plane-geometry home and its shared constants |
| `src/siting/levelset.ts:287` (the second `pinIndices` call, uncommented) | one comment line: the pins are located again on the simplified ring because the simplify drops vertices (1.0.3 — two inputs, kept) |
| `test/siting/lattice.test.ts` | + describe 'the segment distance (geom.ts distToSegment, distToSegment2)' (2 its: the folder's fixtures, a fast-check sample at the PR size); + describe "the shared constants and a ring's box (geom.ts, lattice.ts)" (2 its) |
| `test/siting/gates.test.ts` | + it "a requested bearing is measured from the pick: …"; the spur `it` ('a pick whose least-cost way … simple path') gains the route.nodes count pin (both searches' labelled nodes) |
| `test/siting/fwall.test.ts` | the reroute `it` ('a route that re-enters the stage … roads leaving = N (C-0201 (6))') gains the route.nodes identity (settled + the routes' charges) |

Kept as the plan says: `levelset.ts`'s two `pinIndices` calls (1.0.3); `growth/mainRoads.ts`'s copies of `rimAtBearing`
and `boxOf` (1.0.4, 1.0.5: R11's); the two radians-per-centidegree doubles (1.0.6, J302 Q8) — siting's inline
`PI / 18_000` is untouched; `HALF_SQRT3` (0.8660254037844386) beside `COS30` (…387) — two different doubles, not unified;
`fixtures/flat.ts` untouched (1.0.7); every rule citation (C-0289, C-0249, C-0201 (6), C-0204, C-0085) kept. No message
text changed.

**Mutant-kill map** (by title; nothing moved). Round 1's K01 – K44 and fix round 1's X06/X07 → the same files under the
same titles; S1's Y01 – Y12 → `lattice.test.ts` 'a deck with an end beyond the frame (N-54 (2), C-0289)', untouched.
Re-killed in this round's mirror with the consolidated tests (`--bail=1`, the siting folder): K27 (no reroute: fwall
'… roads leaving = N (C-0201 (6))'), K28 (reroute on the unblocked graph: same), K35 (tree not charged: gates 'charges
route.nodes …'), K34 (the route's bearing from the frame centre: gates 'seed 1: the inward part …'), K18 (gates not
pinned: levelset 'seed 1: the outline … pins the gates').

**This round's targeted mutants** (22 in the mirror, one at a time, restored by copy and `cmp`): L1 (the second
`pinIndices` call replaced by the first's result — the 1.0.3 "de-duplication") killed; H2 (no count), H3 (`>` for `>=`
at the limit), H6 (the route's count not charged), H7 (the rim inset dropped from the heuristic) killed; H1 (the target
branch of the heuristic ignored), H5 (the re-solve counted afresh), H8 (the reroute's count not added to the route's
charge) killed by the two count pins above (survivors before them); G1 (the foot's x reassociated), G2 (no clamp at 1),
G3 (no `Math.sqrt`), G4 (`HA_CM2` 99 · 10⁶) killed; G5 (`CDEG_PER_RAD` 5729.6) and X1 (`boxOf`'s maxX from y) killed by
the constants/`boxOf` pins (survivors before them: a 4 · 10⁻⁶ scale moves a rounded bearing by ≤ 0.14 cdeg, and every
folder box is square or taller than wide); K34a (`rimAtBearing` called from the frame centre) killed by the new bearing
`it` (before it: a requested-bearing pick lies near the centre's ray at its bearing); X2 (`COS30` 0.5) killed. H4 (the
rim targets reversed) survives as **equivalent**: under a heuristic the kernel's `astar` reads its targets into a
bitmask (`kernel/src/geom/path.ts` `search`), so their order is never read.

**NO-SHIFT evidence.** A probe (mirror only) over the pre-round sources and the consolidated ones — 446 lines: the flat
fixture's slice at the registered seeds 1, 7, 20251005 and seeds 2 – 6, 8 – 10; `smallSite` seeds 1 – 40; 20 sites
with four requested bearings; 20 at a small `routeNodesLimit`; 20 river sites with a deck (requested N 3); each slice's
picks, routes, plaza, outline, selection, `T` bytes, threshold, gates, gate sites, destinations, report, pick outline
and lattice (points, weights, rim, water), and `gateRoutes` again at limits 40 / 400 / 4 000; 20 000 seeded
`distToSegment` values — **byte-identical** (sha256 4223543f…). The new count pins and the bearing `it` are green on the
pre-round sources too.

**Refusals** (J264 (5), N-58): 0 before, 0 after — no `s3Slice` threw over the 111 probe slices or the folder's
registered seeds. The 28 `work_cut` routes, the same before and after, all come from the probe's deliberately small
`routeNodesLimit` (F-WORK's designed rung under a caller's limit, C-0085: not a refusal of lawful input at the law's
limit); at the law's limit every route is served.

* **N-c1-1 The plan's count.** §3 counts `test/siting/` as 17 describe / 73 it by source; the runner reports 92 tests
  before this round (the seed loops expand), 97 after.
* **N-c1-2 H4 is equivalent** (above); no pin is needed.

## Closing check of round C1 (lane `check/M0-c-01-consolidate-close-1`, 2026-10-12) — notes added; none fails the item

The mutants named below are this checker's (verdict `checks/M0-c-01-c1.md`). Each survivor also survives the pre-round
sources with the pre-round tests, so the round lost no kill. Each is also run on `test/siting`, `test/backbone` and
`test/enceinte` at `PLAT_FUZZ_RUNS=1000` and survives there. None is in code whose behaviour the round changed: this
checker's probe shows the consolidated functions byte-identical to the pre-round ones. They are test gaps for the
hardening pass (N-45, J273, the plan's Q12), not fails.

* **N-c1c-1 `boxOf`'s minimum y is not pinned for a ring wholly north of y = 0 (mutant X3).** X3 makes `boxOf` take
  `y0` only from negative ys, `if (p.y < y0 && p.y < 0) y0 = p.y`. A water face or a reservation lying wholly at
  y > 0 then gets a box whose `y0` is +∞. The quick reject would pass an edge that crosses that face. No test or
  probe input has such a face: every synthetic band in `test/siting/` spans y = 0, and the new `boxOf` pin's two rings
  both have a negative y. *Suggested handling:* add a `boxOf` case with a ring wholly in x > 0, y > 0. Add a water-rule
  case (C-0076) whose band lies wholly north of the nucleus. R11 imports `boxOf` (1.0.5), so its oracle should also
  include such a ring. *Milestone:* M4, or R11's round if that seat takes it.
* **N-c1c-2 No input reaches the reroute's work-limit exit (mutant H13).** H13 lets `WorkLimitReached` escape
  `rerouteOutside`, by catching `RangeError` in place of `WorkLimitReached`. No test or probe case reaches the reroute's
  limit, including the probe's tilted sites at limits 200, 900 and 9 000, so H13 survives. Under H13 such a reroute
  would throw from `s3Slice` instead of reporting `reroute` with `to: -1`. *Suggested handling:* add a `fwall.test.ts`
  case with a tilted site and a `routeNodesLimit` that the first routes clear and the reroute's search reaches. It
  asserts the `reroute` rung with `to: -1`, no throw, and the route kept. *Milestone:* M4.
* **N-c1c-3 The reroute's outward stretch is not pinned as least-cost (mutant H14).** H14 aims the reroute's
  heuristic at the old route's end, `outwardHeuristic(lattice, <old end>, limit)`. That heuristic is inadmissible for
  the other rim targets. It changes 7 of this checker's 264 probe cases, the tilted sites with a `reroute` rung: their
  outward stretches and charges differ. Every test stays green, because `fwall.test.ts` checks the reroute's structure
  (it leaves once, ends on the rim, and the charge identity holds) and not its cost. The same mutation of the
  pre-round inline heuristic survives the pre-round tests too. *Suggested handling:* add a pin that the rerouted
  outward cost equals a Dijkstra on the selection-blocked graph to the rim set, from the node after the gate (C-0201
  (6)). *Milestone:* M4.
* **N-c1c-4 The reroute's first rim target is not distinguished (mutant H15, near-equivalent).** H15 drops the first
  rim node from the reroute's targets. No probe case changes: the output is byte-identical. It would matter only when
  the least-cost exit is that one node. *Suggested handling:* none beyond N-c1c-3's pin, which would cover it if a
  fixture's exit were that node. *Milestone:* M4.
* **N-c1c-5 The rim targets' order is equivalent (mutant H1).** Reversing `rimNodes`' list changes nothing.
  `kernel/src/geom/path.ts` `search` reads the targets into a bitmask (`isTarget`). Its no-path fallback takes the
  minimum over the targets, which does not depend on their order. The probe is byte-identical under H1. This agrees with
  the builder's N-c1-2; no pin is needed. *Milestone:* none.
* **N-c1c-6 `geom.ts`'s header states the role the plan gives it.** The header calls the file "the package's one home
  of exact plane geometry". That is the role §1.0.1 assigns, but copies of the segment predicates and distances remain
  in `backbone/`, `enceinte/`, `districts/` and `growth/` until rounds R7 – R11 replace them with path imports. The
  claim is about the file's role and matches the plan, so it is not a stale comment. *Suggested handling:* R11's
  closing check (the last unifying round) re-reads the header. If a planned copy stays, the header says "the shared
  home". *Milestone:* M0 (R11).

## Hardening round S2 (lane `build/M0-c-01-fix-s2`, 2026-10-14 – 2026-10-18) — the builder's row-by-row outcome

The session's hardening round of M0-c-01 (J237 (2), J264, J290 / N-58): first the refusal census's slice line (R-28 /
R-31, `checks/refusal-census.md`), then the inventory's four FIX-NOW rows (`checks/hardening-inventory.md`
M0-c-01:162, :169, :175, :191). Begun 2026-10-14 in one Claude Code cloud container; that container's RELATED run never
reported and its scratch drafts were lost; finished 2026-10-18 in another under the CONTINUE RULE, which kept the
tree's edits as they stood and re-ran every probe, mutant and gate below on this machine (Linux x64, Intel Xeon 4 cpu,
16 GiB, Node 24.12.0, W = 1). The pre-round sources were rebuilt byte-exact from the committed tree (each SHA-256 equal
to `landed/M0-c-01.json`'s); the before side of every probe ran on them in the lane's scratch mirror. Choices row
C-0397.

Files: `src/siting/slice.ts`, `routes.ts`, `lattice.ts`, `geom.ts` (header only); `test/siting/decks.test.ts` (new),
`picks.test.ts`, `fwall.test.ts`, `lattice.test.ts`. No folder index and not the barrel changed (`siting/index.ts`
byte-identical, J263 Q1); the new names are file-level: `routes.ts` `resolveOffDecks`, `lattice.ts` `meetsWater` and
`inWater`. No message text changed.

### R-28 / R-31 — the slice's share: FIXED (R-28, and R-29 at the same seeds); R-31 and KI-10's seed REPORTED

**Where each seed leaves the trace** (probe `seeds.mts` / `refusals.mts`: `runBase` and the edge chain to S8 with the
registered S5, before on the pre-round sources, after on the tree; the refusal's detail as the stage returned it):

| seed (blueprint) | before | cause | after |
|---|---|---|---|
| 1409296145 (small river frame, CITY 30 ha; x-06 cell/bridge×frame, Q52 C) | S3 `E_INVARIANT trace: gate gate:0 is not on the committed trace at its point (§4.2 S3 (9))` | SLICE: gate 0's route first reaches T = t₁ on a deck edge (the far bridgehead), its point in the river; no trace pins a point in the water | S3 commits, 0 bugs to S8 |
| 27 (small river frame; c-03 c1 N-c1c-3) | S3 R-28 `gate:1` | SLICE, the same shape | 0 bugs to S8 |
| 12 (RIVER 900 ha, 30 ha walled; c-02 N-33) | S3 R-28 `gate:2` | SLICE, the same shape | 0 bugs to S8 |
| 396602230, 765046355, 914597522, 3484178840 (small river frame; x-06 Q52 D, census R-29) | S3 `E_INVARIANT water: the crossing … has no clear chord between its two bank pins (a main gate stands in the water between its banks)` | SLICE: the same deck-edge gate in the river, met by the trace's water row before its pin check | S3 commits on all four; 765046355 and 914597522 clean to S8; 396602230 and 3484178840 then refuse at S5 `E_SELF_INTERSECT F-WALL: the trace touches itself after the re-offset and union-simplify rungs; the later rungs are M1's` (census Q52 E, M1's rungs; c-04's S5a) |
| 1933152649 (small river frame; x-06 bridge×frame, Q52 F, census R-31) | S3 `E_DEGENERATE empty` | TRACE side (strips; c-02's files): the 2026-10-14 instrumented run (CHECKPOINT 06:50) found the refusal in the insert of `layStrips`' inner sliver chain (~15 cm), which `insertChain` rejects as empty for a mandatory chain, not at a gate; on this machine the refusal is byte-for-byte the same before and after the rule (PLAUSIBLE for the layer, CONFIRMED for the unchanged outcome) | unchanged: S3 `E_DEGENERATE empty` — REPORTED for c-02's round (shape: drop or merge a strips chain below the insertion's floor before the mandatory insert) |
| 5 (RIVER 900 ha, river from the north; KI-10) | S5 `E_INVARIANT S5a's strips: a setback vertex of enceinte:2 (-31971, -10722) lies in water:river:0 (§4.8: the strips end at the banks)` | not S3: S3 commits with three dry gates before and after; the refusal is stage 2's strips (S5a, c-04 / c-02). The R-28 message x-04's note quotes for this seed (S5, `gate:5`) is a stage-2 trace's, from an earlier tree | unchanged — REPORTED (census KI-10 → c-04 / c-02; not R-28 on this tree) |

**The fix (inside the item's owns): §4.2 S3 (7)'s deck rule**, in its basic case. A route whose first point at T = t₁
falls on a deck edge with the gate's point in the water (`inWater`, the shore included) is re-solved whole as (5) solves
it — the plaza-rooted tree to its pick, heap A* beyond — with every deck edge whose ends straddle the stage-1 boundary
excluded (`resolveOffDecks`: an edge with one end selected and one not, passable, meeting a water face); its gate is the
re-solved route's first point at T = t₁, on ground. T and the boundary keep (5)'s routes and are not re-derived for it
(the design's own words); ≤ 3 re-solves per route, and a route the re-solve cannot serve takes F-ROUTE's `unserved`
(§5.2), reported; the re-solve is charged to route.nodes (its blocked tree's settled nodes plus its A*). A gate on a
deck edge whose point is DRY stands as before: the first draft re-solved every deck-edge gate and turned seed 299 of the
small river frame from committed into F-WALL (the trace had pinned that dry gate), so the rule was narrowed and pinned
(picks `a gate on a deck edge whose point is dry stands …`). The rule's fuller reach — a gate anywhere on a raised
stretch, or nearer one than the gatehouse's foot (§2.7's laws' gatehouse and band rows) — is M1's (C-0397 (3)).

**Pins** (each red on the pre-round sources, the control run: 11 of 109 red, every other test green):
`decks.test.ts` (new; the seven S3-refused seeds above commit at S3, every gate off a deck edge and out of the water);
`picks.test.ts` `§4.2 S3 (7)'s deck rule excludes a straddling deck edge in both directions` (two its) and the river
layouts' its (seed 25's bridgehead route re-solved, T as (5) solved it, the re-solve's route.nodes charge; seed 21
untouched).

**NO-SHIFT and the census.** The small river frame (CITY 30 ha, 6 ha walled, the river from the west) at seeds 1 – 1 000
through S3 (probe `noshift.mts`: the edge chain to S3; per seed the S3 refusal and a SHA-256 of the slice — picks,
routes, gates, threshold, report, outline and T's bytes): **995 seeds byte-identical; 5 differ, and they are exactly
the seeds S3 refused before** — 27 and 145 (R-28 `trace: gate gate:1 is not on the committed trace`), 128, 436 and 506
(R-29 `water: the crossing … has no clear chord … (a main gate stands in the water between its banks)`) — each
committed after. Seed 299 (the narrowing's witness) is byte-identical. **S3 refusals over the 1 000 seeds: 15 → 10**
(R-28 2 → 0, R-29 3 → 0; F-WALL `E_SELF_INTERSECT` 8 → 8 and `layStrips: a side's lines closed no strip face` 2 → 2,
the same seeds, neither the slice's). No probe run threw. Before/after files: SHA-256 f89317a7… / 2926880a… (the
10-14 run recorded the same counts, CHECKPOINT 09:40). **The census seeds:** R-28 3 → 0 and R-29 4 → 0 at S3 (two of
them then at S5, N-s2-4); R-31 1 → 1 and KI-10's seed 1 → 1, both REPORTED (not the slice). **The item's registered
families** (the folder's fixtures, seeds and edge states): 0 refusals before, 0 after — no `s3Slice` throws in
`test/siting/`. The census never rises; it falls by the lawful inputs this round makes succeed.

### N-c1c-1 (`boxOf`'s minimum y, mutant X3): PINNED

`lattice.test.ts`: `boxOf` on a ring wholly in x > 0, y > 0 and one wholly in x < 0, y < 0; and `a band wholly north of
the nucleus (every y > 0): the edges across it impassable but along its deck, its nodes water` (C-0076's water rule with
every y of the band positive). X3 (`if (p.y < y0 && p.y < 0) y0 = p.y`) is red on both. No code change: the code was
right, the row is a test gap. The note's last clause (R11's oracle importing `boxOf`) is another item's file — REPORTED,
not built.

### N-c1c-2 (the reroute's work-limit exit, mutant H13): PINNED

`fwall.test.ts` `a reroute whose search reaches route.nodes' limit is reported \`reroute\` to −1 and the route kept: no
throw`: the tilted site at seed 5 with each pick carrying its route's own bearing, so the first routes' A* label at most
3 230 nodes while ordinal 2's reroute labels 6 781; at a limit of 5 000 every first route is served, the reroute rung is
`{ rung: 'reroute', ordinal: 2, attempt: 1, from: 126, to: -1 }`, nothing is unserved, the routes are (5)'s and every
gate stands. H13 (`catch` `RangeError` in place of `WorkLimitReached`) is red on it.

### N-c1c-3 (the reroute's outward stretch least-cost, mutant H14): PINNED

`fwall.test.ts` `a rerouted outward stretch is least-cost outside the stage: its cost is the selection-blocked Dijkstra
to the rim`: on the tilted site at seeds 5 and 6, every rerouted route's cost from the node after its gate equals the
least over the rim of a Dijkstra on the graph with every selected node impassable (C-0201 (6)), within 1e-12 relative.
H14 (the heuristic aimed at the old route's end) is red on it (seed 6: 243 599 against 243 572). N-c1c-4 (H15) rides on
this pin, as the inventory says.

### N-c1c-6 (`geom.ts`'s header): FIXED (comment only)

The header now says "the package's shared home of exact plane geometry" and names the copies that stay after the
consolidation rounds: `enceinte/plane.ts`'s own segment helpers (`footOn`, `segD2`, `crossParams`) and
`infill/bentCutFabric.ts`'s private even–odd `insideRing` (both read in the tree on 2026-10-18), so a change in
`geom.ts` does not reach them. Comment only: no pin; the text is the deliverable.

### The round's mutant table (the lane's scratch mirror, one at a time, `vitest run --maxWorkers=1 --bail=1 packages/layout/test/siting`; each file restored from the tree and `cmp`-checked)

| id | file | the fault | verdict (first red test) |
|---|---|---|---|
| D1 | slice.ts | the deck rule never fires (the pre-round behaviour) | killed — decks `seed 1409296145` |
| D2 | slice.ts | the rule fires for every gate, dry ones too | killed — picks `holds on the flat fixture's own pick contour` |
| D3 | routes.ts | a straddling deck edge excluded in one direction only | killed — picks `a pick reached only across a deck that enters the selection from outside …` |
| D4 | routes.ts | every straddling edge excluded, deck or not | killed — picks `seed 25, … deck at y 0 m` |
| D5 | slice.ts | T re-derived from the re-solved route | killed — picks `seed 25` (T as (5) solved) |
| D6 | slice.ts | the ≤ 3 re-solve cap removed | survives — equivalent: a re-solved route's first exit is a passable straddling edge that meets no water (the rest are excluded), so its gate is never in the water and no route is re-solved twice; the cap is a guard |
| D7 | slice.ts | the re-solve not charged to route.nodes | killed — picks `seed 25` (the charge) |
| D8 | lattice.ts | `inWater` without the shore line | survives — a gate exactly on a shore line (measure zero on a jittered lattice); a hardening KI, below |
| D9 | routes.ts | the re-solve's tree settled nodes not charged | killed — picks `seed 25` (the charge) |
| X3 | lattice.ts | `boxOf` takes y0 only from negative ys | killed — lattice `a band wholly north of the nucleus` |
| H13 | routes.ts | `WorkLimitReached` escapes `rerouteOutside` | killed — fwall `a reroute whose search reaches route.nodes' limit …` |
| H14 | routes.ts | the reroute's heuristic aimed at the old route's end | killed — fwall `a rerouted outward stretch is least-cost …` |

X3, H13 and H14 survive the pre-round tests (the c1 closing check's own runs, its N-c1c rows); D1 is the pre-round code.

### Notes of this round

* **N-s2-1 (KI, hardening pass) D8: a gate exactly on a shore line.** `inWater` counts the shore (`insideRing(…, true)`),
  matching `meetsWater`'s closed test, so a gate on the shore line is re-solved. No input puts a gate exactly there
  (D8 survives every test and the 1 000-seed probe). A synthetic pin would need a hand-placed lattice. *Milestone:* M4.
* **N-s2-2 N-13 (not a row of this round).** N-13's bridgehead gate in the river is the case this rule re-solves: on
  the river layouts the slice now places no gate in the water (picks' river its, `decks.test.ts`), and the `heads` pin
  is updated as N-13 asked (it counts (5)'s bridgehead gates, 1 at seed 25, 0 at seed 21). The inventory's row
  M0-c-01:49 is the session's to close or route.
* **N-s2-3 R-31 and KI-10 for c-02 / c-04** (above): 1933152649's `E_DEGENERATE empty` is the strips' chain in the
  trace's insert; KI-10's seed 5 is S5a's strips with a setback vertex in the river. Neither reaches the slice.
* **N-s2-4 Q52 D's two seeds now at S5.** 396602230 and 3484178840 commit S3 and refuse at S5 with F-WALL's
  `E_SELF_INTERSECT` (the later rungs M1's, census Q52 E). A refusal moved from S3 (a lawful-input class, R-29) to a
  class the census already names; the run's bug count is the same (1 → 1).

### The round's gates (this machine, W = 1; after the last source edit)

install --frozen-lockfile 0; lint 0 (eslint 1141 files, 0 errors, 0 warnings; probe-red ok; 9 whole-tree checks);
build 0 (tsc -b ok); NEAR `packages/layout/test/siting` 9 files 109/109 at the PR size; RELATED@1000
(`vitest related --run --maxWorkers=1` over `src/siting/{slice,routes,lattice,geom}.ts`, started 2026-10-18 23:11,
5 614 s) 220 files 2 693/2 693, exit 0 — no red, the J176 bench files not selected. The item's registered families:
0 refusals before → 0 after; the census seeds as the R-28 / R-31 table above states.

## Closing check of hardening round S2 (lane `check/M0-c-01-close-s2`, 2026-10-19) — the blocker in the verdict, one note here

The verdict is `checks/M0-c-01-s2.md`: FAIL on one blocker, mutant M8. M8 keeps the deck rule's stored route across an
F-WALL re-draw, against C-0397 (1). It survives the folder's tests and is reachable. That line is the verdict's, not a
note. M15 (= H15) and M16 (= the fixer's D8) survive as N-c1c-4 and N-s2-1 already say. M18 (no box quick-reject in
`meetsWater`) is equivalent.

* **N-s2c-1 No input reaches the deck re-solve's unserved branch (mutants M9, M10).** The branch is in `s3Slice`'s deck
  rule, `again.routes.length !== 1`. There `resolveOffDecks` finds no route off the straddling decks, or the cap of 3 is
  spent. M9 drops the `unserved` report and M10 keeps the dropped route's pick. Both survive `test/siting`. The
  checker's reach probe never enters the branch: 5 700 synthetic river slices on the small site, with the deck rule
  firing 244 times, and 590 family cases (the small river frame at seeds 1001 – 1400, RIVER 900 W / N at seeds 1 – 20,
  flat at seeds 1 – 150). `picks.test.ts` pins `resolveOffDecks`' own unserved result, but only by a direct call. The
  slice's handling of that result (F-ROUTE's `unserved` reported, the pick dropped, T and the boundary rebuilt without
  the route) has no input. *Suggested handling:* build a slice whose pick lies on a bank reachable only across a deck
  that the stage-1 boundary straddles. Assert the `unserved` row, the dropped pick and that nothing throws; M9 and M10
  should then be red. *Milestone:* M4, or the fix round that closes M8 if it takes this too.

## Hardening round S2, fix round S3 (lane `build/M0-c-01-fix-s3`, 2026-10-19) — the closing check's M8 line: PINNED

The closing check of round S2 (`checks/M0-c-01-s2.md`) failed the round on one line: mutant **M8** removes
`solvedAs.delete(later);` from F-WALL's re-draw branch of `s3Slice` (`siting/slice.ts`). It survived `test/siting` and
was reachable on lawful input, against C-0397 (1) "A re-draw replaces the route T reads" and C-0201 (6). The tree's
behaviour was right, so this round changes no source file. It adds the missing pin.

* **The pin.** `test/siting/decks.test.ts`, describe `F-WALL's re-draw of a route the deck rule re-solved: the re-draw
  replaces the route T reads (C-0397 (1); C-0201 (6))`. The site is the checker's witness: `smallSite(3)`, a river band
  at x 200 – 220 m with its deck at y 100 m, `requestedN: 6`. The test states the premise step by step:
  * (5)'s first routes give six gates, no two at one point, and gate 5 stands in the river (`inWater`). So the deck
    rule fires first.
  * `resolveOffDecks` re-solves gate 5's route, and the re-solved route's gate meets gate 0 at one point. That is
    F-WALL's coincidence on a route the deck rule re-solved.

  It then asserts:
  * exactly one rung, `{ rung: 'redraw', ordinal: 5, with: 0, attempt: 1, from: 3562, to: 3722 }`, so no second re-draw
    follows;
  * the standing routes are (5)'s routes of the standing picks, with the re-drawn route as (5) solves it;
  * T is the field of those routes, byte for byte;
  * six gates, all on ground, nothing unserved.
* **Mutant (this lane's mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s3`, deleted after).** M8 was
  applied with `sed` (one line removed; `cmp` showed the file differed) and run as `vitest run --maxWorkers=1 --bail=1
  packages/layout/test/siting`. Result: `Tests 1 failed | 109 passed (110)`, and the red test is the new pin (a second
  `redraw` rung, `attempt: 2`). Restored from the tree and `cmp`-checked. **KILLED.** Re-killed after the container
  restart (CONTINUE RULE), in a fresh mirror at the same path after the gates: `Tests 1 failed | 7 passed (8)` under
  `--bail=1`, the red test the pin again (`attempt: 2`); restored, `cmp`-checked, mirror deleted.
* **N-s2c-1 (M9 / M10, the deck re-solve's unserved branch).** That pin was optional for this round and was not built.
  The note stands at M4.
* **Census and NO-SHIFT.** No source file changed, so output cannot move. The item's registered families: 0 refusals
  before, 0 after. The census seeds stand as round S2's table states them.
* **Gates (W = 1).** `install --frozen-lockfile` 0; `lint` 0 (eslint 1141 files, 0 errors, 0 warnings; probe-red ok;
  9 whole-tree checks); `build` 0; NEAR `test/siting` 9 files, 110/110; RELATED@1000 over
  `siting/{slice,routes,lattice,geom}.ts` (W = 1, started 11:27 after the container restart; the 08:37 run's log
  stopped mid-run): 220 files, 2694/2694, exit 0. Re-run after the restart: `install --frozen-lockfile` 0, `lint` 0
  (the same counts), `build` 0, NEAR `test/siting` 9 files 110/110 (W = 1, 180 s).

## Hardening round S4 (lane `build/M0-c-01-fix-s4`, 2026-11-10) — the builder's row-by-row outcome

The session's hardening round S4 of the item (J237 (2), J238, J750) on the two rows the second re-triage found open:
Q99-c01 and Q122-S3-c01. Choices row C-0496 names both; ledger row in `CLEAN-ROOM.md` §2. Mutants and probes ran only in
the lane mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s4/` (isolation proved before the first one:
no link into the tree, `@plat/kernel`'s realpath inside the mirror); each mutated or instrumented file was restored from
the tree and `cmp`-checked; the mirror is deleted at the end.

### Q99-c01 (queue row Q99, RL8's c-01 line): FIXED, PINNED

* **The defect.** `fixtures/flat.ts` built its view with a bare `tableView()` when the caller passed none, while the
  runner gives every stage the registered view `tableView(TABLE_IDS, [s6Table()])` (M0-x-02 S3). A bare fixture and a
  run read two views with two hashes.
* **The fix.** The default is the registered view, `opts.tables ?? tableView(TABLE_IDS, [s6Table()])`. A caller that
  passes a view keeps it unchanged. No export added, removed or renamed.
* **The pin.** `test/siting/fixture.test.ts`, describe "the fixture's tables view (Q99 …)": a bare `flatFixture(1)` (and
  a small one) reads `REGISTERED.hash`, never `tableView().hash`, and carries `s6`. A passed view is the same object.
  Mutant **MQ99** (the default back to `tableView()`): killed, `fixture.test.ts` red.
* **NO-SHIFT.** No source file reads a view's `hash`. Both views hold the same shipped tables, and S6's reader
  `s6TableIn` gives `s6Table()` with either. So no committed record moves; only `site.tables` identity and its hash
  change for callers that pass no view. Those callers are this item's tests and other items' test helpers
  (`testkit/src/edge/rows.ts`, `testkit/src/ladders/fixtures.ts`, the growth / enceinte / backbone / districts test
  supports). The run's own site (`baseSite`) already passes `ctx.tables`.

### Q122-S3-c01 (queue row Q122, the siting's share of S3; M0-c-02 S6's N-61): FIXED (MAKE-IT-SUCCEED), PINNED

* **The cause (re-derived in the mirror; probe on the slice S3 handed to the commit).** Cell `cell/bridge×frame` at
  1918289972 is M0-x-06's Q52 E, on the small river frame (CITY, 30 ha frame, 6 ha walled, river from the west). There the
  river runs under the main plaza: two of the plaza's seven reserved nodes are water. Node 295 lies just outside the
  plaza's north-east side, between that side and the river's north bank. The plaza's ring and the river cut it off from
  the sources, so T = 8 772 cm > t₁ = 7 737 cm, and it is unselected. The contour therefore crossed the lattice edge from
  plaza node 294 to node 295. Its midpoint (2403, 1983) lies inside the plaza ring. The exact contour had 2 points inside
  the plaza and the outline 3 (4 sides meeting it). S3's trace then refused with F-WALL `E_SELF_INTERSECT` "the trace
  crosses the core …", the boundary as given included. Input kind: **OUR OWN INTERMEDIATE** (the slice's stage-1
  boundary from a lawful site). Verdict: **MAKE-IT-SUCCEED**. The cause lies in this item's level set, not in the
  plaza's geometry or S3's reading of it, so nothing is reported against another item for it.
* **The fix (`siting/levelset.ts`, `siting/slice.ts`).** `levelSet` takes an optional `keepClear` list of rings, and
  `selectNodes` takes it as an optional third argument. After T's selection and the spread over water, every interior
  vertex of a lattice triangle within §3.6's attraction distance (`LATTICE.attractCm`, 26 cm, plus the snap's
  centimetre) of such a ring is selected. Then the pocket fill runs as before. A mixed triangle, where the contour runs,
  therefore never comes that near the ring, so the exact contour keeps the ring strictly inside and clear by 26 cm. The
  simplify and the Chaikin passes are kept only when they keep it so (`keepsClear`, inside `keepsSides`). Otherwise the
  unsimplified contour, or fewer passes, is taken, as for a guard node. `s3Slice` passes the lattice's reservations
  (the main plaza) for the stage-1 boundary, in `boundaryOf` and in `finish`, so the gates and the outline read one
  selection. The pick contour (a = 1) and S5's boundaries are called without it, so they are unchanged. T and t₁ are
  unchanged. Where T alone already selects every such node (every flat CITY seed), the selection, outline and gates are
  identical.
* **After, on the cell.** The cell's run (`edgeChain` to S4) is now `defined`, with `lawful` [] and `tries` 1 (before: a
  lawful refusal on the first state). Through `runBase` (all stages), S3 commits. The run then refuses at S5 with
  `E_SELF_INTERSECT` "F-WALL: the trace crosses the core after the re-offset and union-simplify rungs on the pulled line,
  the pull untangled and the boundary as given; the later rungs are notBuilt('M1') (§5.2; C-0085)". That is the stage-2
  trace, the anchor rung's class of c-02 S6's N-58 / N-60 (M1, the stage-2 boundary c-04 picks). It is REPORTED below,
  not this item's.
* **The pins (`test/siting/clear.test.ts`).**
  * "Q52 E's cell 1918289972 …": `runBase` on the small river frame (testkit's `SMALL_RIVER` built from
    `RIVER_BLUEPRINT`). It checks: no S3 bug, `s3.commit` written, the river under the plaza, the outline with no point
    inside the plaza, keeping it clear (all plaza vertices strictly inside, 26 cm), no gate in it. It also pins the
    declared shift: the selection is T's plus exactly one node, `landCm2 = threshold.landCm2 + one cell`, and T's own
    outline is not clear. Red without the fix (S3 refused).
  * "the item's small flat frame (30 ha, 6 ha walled), seeds 81 and 136": T's own contour has one vertex inside the
    plaza; the boundary keeps it clear, one cell added.
  * The property over the item's small sites (`smallSite` at 30 ha / 6 ha and 400 ha / 30 ha, 40 runs): no outline
    point, contour point or gate inside the plaza; the outline keeps it clear; T's selection held.
  * `keepsClear`'s predicate (27 cm clear, 25 cm not, on, across, outside) and "the outline's smoothing is not kept where
    it would cut into a ring kept clear".
* **Mutant table (J183; `vitest run --maxWorkers=1 --bail=1 packages/layout/test/siting` in the mirror; each restored and
  `cmp`-checked).**
  | mutant | file | the fault | result |
  |---|---|---|---|
  | MQ99 | fixtures/flat.ts | the default view the bare `tableView()` (Q99's fault) | killed, 149 s — `fixture.test.ts` "a bare flatFixture reads the registered view …" |
  | MK1 | siting/slice.ts | `reservedRings` returns [] (no ring kept clear: Q122's fault re-introduced) | killed, 150 s — the cell test (S3 refused) |
  | MK2 | siting/levelset.ts | the clearing of the selection removed, the outline check kept | killed, 17 s — the cell test |
  | MK3 | siting/levelset.ts | the outline's clear check removed from `keepsSides` | SURVIVED the first pins (no input's simplify or smoothing came near the plaza) → two pins added (`keepsClear`; the smoothing over a ring kept clear), then killed, 21 s |
  | MK4 | siting/slice.ts | `finish` re-derives the level set without `keepClear` | killed, 124 s — the cell test |
  | MK5 | siting/levelset.ts | `CLEAR_CM` 0 | killed, 19 s — the cell test (T's own outline then reads "clear") |
  Six mutants, six killed (MK3 after the added pins). Every pin is green without its mutant (NEAR below).
* **The refusal census (J264 (4), N-58), before → after.**
  | family | runs | before | after |
  |---|---|---|---|
  | the item's own families (`test/siting`: flat CITY seeds, the small sites' properties, the river small frames of `decks` / `picks`) | — | 0 | 0 (the slice refuses nothing; NEAR green) |
  | Q52 E, `cell/bridge×frame` 1918289972 (to S4) | 1 | 1 (S3 F-WALL "crosses the core", LAWFUL / our own intermediate) | **0** (`defined`, lawful [], tries 1) |
  | `cell/bridge×frame`'s family, indices 0 – 99, through S3 (the chain run twice, the clearing off and on) | 100 | 0 at S3 | 0 at S3 |
  | SMALL_FLAT (`EP-01/S3/zero-length`'s family 0 – 99), RIVER 900 ha / 30 ha seeds 1 – 20, MID_FLAT and EP-20 (20 each), through S3 | 160 | 0 at S3 | 0 at S3 |
  The census never rises: Q122's siting share falls 1 → 0. The cell's full run moves its refusal from S3 to S5 (above).
* **DECLARED SHIFT (the committed stage-1 boundary moves; before → after, the chain run twice in the mirror).**
  * `cell/bridge×frame` 1918289972: S3 refused → committed. Selection +1 node (node 295); outline 94 → 22 points.
  * `cell/bridge×frame`'s family index 39 (1220771869): +1 node, outline 78 → 70 points. Index 59 (658724323): +1 node,
    86 → 78. Index 72 (2973157694): +1 node, 86 → 86 (moved). The refusals are unchanged through S5: none, none, and S5
    `E_SELF_INTERSECT` before and after on 2973157694.
  * The small flat frame (30 ha / 6 ha, `flatFixture`) seeds 81 and 136: +1 node, outline 82 → 74 points.
  * SAME on every other seed measured: the flat CITY fixture 1 – 150, the small site (400 ha / 30 ha) 1 – 150, the small
    flat frame 1 – 150 but 81 and 136, the cell family 0 – 99 but the three above, SMALL_FLAT 0 – 99, RIVER 900 / 30 1 – 20,
    MID_FLAT and EP-20 1 – 20 each. `repins.test.ts`' bridge × frame seeds 22, 3418200249 and 2148998138 are also SAME
    (to S4, no refusal).
  * This item's goldens: none move (the CITY seeds' slices are identical, so `test/siting` needed no re-record).
  * Other items' files for the session: `testkit/test/edge/repins.test.ts` names no 1918289972 (`grep` finds the seed
    nowhere in `packages/`), so no pin there moves; its bridge × frame block's three seeds are SAME. The cell's family
    is 0 lawful refusals before and after in x-06's 1 000-seed census, since the cell's refusal was recorded as a
    `lawful` entry of its first state. `docs/build/summaries/M0-x-06.json` (Q148's re-run) and the census lists that
    name 1918289972 (`checks/M0-x-06-notes.md`'s Fix round 2 table, `checks/refusal-census.md` R-30,
    `checks/M0-c-02-notes.md` N-59 / N-61) go stale for this cell; the 1 000-seed family re-run would show indices
    beyond 99 that shift as above (+1 node). The site spike (e-06) and the base sets were not swept at CITY (stage 1
    137.5 ha, its plaza far inside T's selection); RELATED's run covers their pinned tests.

### Reports for the session (rule (3); not this item's files)

* **M0-c-04 / M1 (the anchor rung, c-02 S6's N-58 – N-61 class).** Cell 1918289972 on the small river frame, through
  `runBase`, now commits S3 and refuses at S5: `E_SELF_INTERSECT` "F-WALL: the trace crosses the core after the
  re-offset and union-simplify rungs on the pulled line, the pull untangled and the boundary as given; the later rungs
  are notBuilt('M1') (§5.2; C-0085)". This is the stage-2 trace against the stage-1 wall and the plaza. The x-06 cell
  stops at S4 and is unaffected.
* **The seam of `repins.test.ts`.** The brief names that file as holding the cell's refusal as a pin. On this tree it does
  not name the seed, so nothing there needs a re-pin for this round. The cell's after state is pinned here instead.

### The round's gates (this machine, W = 1; after the last source edit)

`install --frozen-lockfile` 0; `lint` 0 (eslint 1295 files, 0 errors, 0 warnings; probe-red ok, every planted line
reported; 9 whole-tree checks); `build` 0 (tsc -b, the bundles). NEAR `packages/layout/test/siting`, full strength:
10 files, 117/117 (159 s). RELATED@1000 (`PLAT_FUZZ_RUNS=1000 vitest related --run --maxWorkers=1` over
`src/siting/levelset.ts`, `src/siting/slice.ts`, `src/fixtures/flat.ts`; started 05:41, 9 808 s): 268 files,
3 401/3 401, exit 0. No red, no J176 bench file failing. The bench harnesses' printed "FAIL" verdicts inside passing
tests are their test-size reports, as before. The lane mirror is deleted at the end.

## Closing check of hardening round S4 (lane `check/M0-c-01-close-s4`, 2026-11-10 – 2026-11-12) — the blockers in the verdict, the notes here

The verdict is `checks/M0-c-01-s4.md`: FAIL on two blockers, both missing pins (no source change). This checker's mutants
K11 (`clearNodes` without its (i, ne, nw) triangles) and K12 (`within` without its side-gap test) survive NEAR whole and
RELATED@1000 and are not equivalent on honest seeds of the registered `cell/bridge×frame` family (index 39 = 1220771869
under K11, index 72 = 2973157694 and the 30 ha / 6 ha flat seed 19818 under K12: C-0496's declared "+1 node" reverts,
every test green). Those two lines (F1 with K13 riding on its pin, F2) are the verdict's, not notes. Both rows of the
round are confirmed FIXED and PINNED, the census did not rise, every gate exits 0. The rows below fail nothing.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s4c-1 | This checker's mutant K4 (`boundaryOf` calling `levelSet` without `keepClear` while `finish` keeps it — the gates then read T's own selection) survives NEAR whole (117 / 117) and is unobserved on every honest slice swept (30 ha / 6 ha seeds 1 – 30 000, 400 ha / 30 ha 1 – 500, the `cell/bridge×frame` family 0 – 399 and the three E cells: 0 digest differences, 0 throws). An instrumented NEAR (PR size) and RELATED@1000 log no slice on which it could be seen: the two selections differ in four test files (layout `enceinte/corridor`, `siting/clear`; testkit `edge/repins`, `edge/standing`), but on none do the gates differ, lies a gate in the water (`resolveOffDecks` reading `b.set.selected`) or re-enters a route (`rerouteOutside`). Read from the code it can differ only when a route's first exit from T's own selection ends on a node the clearing adds — then the gate is no contour vertex and `levelSet` throws on the pin in `finish`. No witness at the interface. | one call site for the stage-1 set (a helper both `boundaryOf` and `finish` read), or a constructed site with a deck beside the plaza as the pin; the fix round that pins F1 / F2 may take it too | M4 |
| N-s4c-2 | C-0017's "land within one cell of the stage's share" is now "t₁'s land plus the added cells" on the stage-1 boundary (C-0496 says so, "one cell on every seed measured"): this checker's sweep finds `added` 2 on one 30 ha / 6 ha seed of 1 – 4 000 (seed 2643, land 1.718 cells over the share), on 10 more of seeds 4 001 – 30 000 (19818 among them) and on `cell/bridge×frame`'s index 256; `added` 1 on 17 of 1 – 4 000. Fails safe (a closed simple boundary, the plaza clear, 0 violations in 31 494 slices on this checker's own geometry). | none at M0; if a later stage reads the stage land as exact, take the added cells from t₁'s accumulation | M4 |
| N-s4c-3 | The property "every slice of the item's small sites keeps its plaza inside and clear" draws 40 random seeds; the clearing acts on about 0.45 % of the 30 ha / 6 ha seeds (18 of 4 000) and on none of the 400 ha / 30 ha ones, so a run rarely meets a seed where it matters — the fixed seeds (the cell, 81, 136) carry the pin. The 30 ha / 6 ha seeds of 1 – 4 000 on which T's own contour met the plaza before the round: 81, 136, 1229, 1484, 1902, 2402, 2466, 2643, 3529, 3716 (on 2402 and 2643 the outline too; 81 and 136 are pinned). | add the BEFORE-crossing flat seeds as fixed cases (the fix round's slice pins for F1 / F2 are of the same kind) | M4 |
| N-s4c-4 | For the session (not this item's): cell 1918289972 on testkit's `SMALL_RIVER` now commits S3 and ends at S5 `E_SELF_INTERSECT` "F-WALL: the trace crosses the core after the re-offset and union-simplify rungs on the pulled line, the pull untangled and the boundary as given; the later rungs are notBuilt('M1')" — the stage-2 trace; input kind OUR OWN INTERMEDIATE, verdict MAKE-IT-SUCCEED; owner M0-c-04's boundary pick / M1's anchor rung (M0-c-02 S6's N-58 / N-60 class). Through S5 the refused runs of the three E cells are 2 of 3 before and after (1918289972 at S3 → at S5; 3360356802 at S5 both sides); index 72 (2973157694) refuses at S5 both sides. `repins.test.ts` names no 1918289972 and is green in the gate RELATED@1000 (268 files, 3 401 / 3 401), so the seam re-pins nothing for it. | route to M0-c-04's next round with the seeds | M1 |
| N-s4c-5 | For the session — the declared shift's audit, beyond the builder's measured ranges (C-0496 declares the rule and "every other seed measured"; these move by the same rule, each by its added node(s); not an undeclared shift): the 30 ha / 6 ha flat frame's seeds 1229, 1354, 1484, 1595, 1883, 1902, 2203, 2226, 2402, 2466, 2643, 2734, 3001, 3512, 3529, 3716 (of 151 – 4 000); testkit's `SMALL_FLAT` on the bridge × frame family's seed of index 37 (1980917108 — before the round its committed outline crossed the plaza on two side pairs, gap 0, and S3 committed it; now clear by 2 928 cm); `cell/bridge×frame` on `SMALL_RIVER` indices 157, 256 and 333 (= 1918289972) of 100 – 399. Flat CITY (1 – 40, 20251005) and the 400 ha / 30 ha site (1 – 1 000): none. | a 1 000-seed family re-run or a summary that names these seeds will show them moved; no file of this item to change | M0 (the session's seam) |

## Hardening round S4, fix round S5 (lane `build/M0-c-01-fix-s5`, 2026-11-12) — the closing check's F1 / F2: PINNED

The closing check of round S4 (`checks/M0-c-01-s4.md`) failed the round on two lines, both missing pins of C-0496 (2)
("every interior vertex of a lattice triangle within `LATTICE.attractCm` (26 cm, plus the snap's 1 cm) of such a ring is
added"): **F1** — its mutants K11 (`clearNodes` without the `tri(i, ne, nw)` line) and K13 (without `tri(i, e, ne)`)
survived NEAR whole and RELATED@1000; **F2** — K12 (`within`'s side-gap test `< c2` → `< 0`, containment only) did too.
The tree's behaviour was right, so this round changes **no source file**; it adds the pins (choices row C-0497; ledger
row in `CLEAN-ROOM.md` §2). Mutants ran only in the lane mirror
`/home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s5/` (a `cp -a` copy; isolation proved before the first one:
no link into the tree, `@plat/kernel`'s realpath inside the mirror); each was applied by a script to the `clearNodes`
body or the `within` line only, restored from the tree and `cmp`-checked; the mirror is deleted.

### F1 (K11 / K13, `clearNodes`' two triangle orientations): PINNED

* **The interface pins** (`test/siting/clear.test.ts`, describe `the clearing's contract at the interface (C-0496 (2);
  round S5's pins of the s4 check's F1 / F2)`): on the flat fixture's 400 ha / 30 ha slice (seed 1), at the node nearest
  the lattice's middle whose east, north-east and north-west neighbours (and theirs) are interior, `selectNodes(field,
  −1, [ring])` with a 1 m ring about a triangle's centroid selects exactly that triangle's three vertices — the upward
  (i, e, ne) and the downward (i, ne, nw). Each selection is also equal to an independent reading of C-0496 (2) written
  in the test: the lattice's triangles enumerated from the adjacency alone (both orientations, each once), the gap of a
  triangle's and a ring's closed regions computed there, reach `LATTICE.attractCm + 1` = 27 cm.
* **The slice pin:** the registered `cell/bridge×frame` family's index 39, `runBase(SMALL_RIVER, 1220771869)`: the
  stage-1 selection is T's at t₁ plus exactly one node (T's never lost), the plaza clear (describe `the clearing on the
  registered family's slices …`).

### F2 (K12, `within`'s side gap — the attraction distance itself): PINNED

* **The interface pins** (same describe): a ring inside the upward triangle whose gap to the shared side (i, ne) is in
  (26, 27) cm also selects the downward triangle's far vertex nw; one whose gap is in [27, 28) cm does not (the rings are
  found by stepping the offset along the side's normal by ¼ cm, the gap measured exactly in the test); a 2 cm sliver ring
  across four cells selects every triangle it crosses whole — 11 nodes, equal to the independent reading, strictly more
  than containment alone would select, at least one crossed triangle with no vertex of either inside the other.
* **The slice pins:** the family's index 72, `runBase(SMALL_RIVER, 2973157694)`: T's selection plus exactly one node;
  `s3Slice(smallSite(19818, { frameAreaHa: 30, walledHa: 6 }))`: T's selection plus exactly two nodes; the plaza clear.

### The round's mutant table (mirror; `vitest run --maxWorkers=1 --bail=1 packages/layout/test/siting`, then `clear.test.ts` whole without `--bail`)

| id | the fault (`siting/levelset.ts`) | `test/siting --bail=1` | `clear.test.ts` whole: the red tests | result |
|---|---|---|---|---|
| K11 | `clearNodes`: `if (ne !== -1 && nw !== -1) tri(i, ne, nw);` removed | rc 1 (the down-triangle ring: `[]` vs `[3712, 3792, 3793]`) | 3 of 12: down-triangle ring; 26 cm side ring; index 39 slice | **KILLED** |
| K12 | `within`: `segmentGap2(…) < c2` → `< 0` | rc 1 (the 26 cm side ring: `[3712, 3713, 3793]` vs `[3712, 3713, 3792, 3793]`) | 4 of 12: 26 cm side ring; sliver; index 72 slice; flat seed 19818 | **KILLED** |
| K13 | `clearNodes`: `if (e !== -1 && ne !== -1) tri(i, e, ne);` removed | rc 1 (the up-triangle ring: `[]` vs `[3712, 3713, 3793]`) | 3 of 12: up-triangle ring; 26 cm side ring; sliver | **KILLED** |

Every restore `cmp`-equal (six restores). Without a mutant (the tree): `clear.test.ts` 12/12.

### Census, shift, notes

* **NO SHIFT.** No source file changed; no output, golden, digest or summary of any item moves. Nothing for the
  session's seams.
* **Census** (J264 (4)): unchanged by construction — the item's registered families 0 → 0; Q52 E's cell 1918289972
  committed at S3 before and after this round (round S4's 1 → 0 stands).
* **N-s4c-1 – N-s4c-5** stand as the closing check wrote them (K4, the added-cells reading, the property's reach, the
  S5 class, the shift audit); this round adds no note.

### The round's gates (this machine, W = 1; after the last edit)

`install --frozen-lockfile` 0; `lint` 0 (eslint 1295 files, 0 errors, 0 warnings; probe-red ok, every planted line
reported; 9 whole-tree checks); `build` 0. NEAR `packages/layout/test/siting`, full strength: 10 files, 124/124 (171 s,
seed −1936390103). RELATED@1000 (`PLAT_FUZZ_RUNS=1000 vitest related --run --maxWorkers=1` over round S4's sources
`src/siting/levelset.ts`, `src/siting/slice.ts`, `src/fixtures/flat.ts` — this round changed none): started 2026-11-12 00:40 (W = 1), 268 files, 3408/3408 passed, exit 0 (9005 s, seed 1574139750); no red (round S4's 3401 plus this round's 7 tests in `clear.test.ts`).

## Hardening round S6 (lane `build/M0-c-01-fix-s6`, 2026-11-13) — the builder's row-by-row outcome

The session's hardening round S6 of the item (J237 (2), J238, J567; queue row Q190; leg 3 of the merged round M0-a-04 S7
→ M0-a-13 S3 → M0-c-01 S6, J443) on the three rows the closing check of round S4 wrote: N-s4c-1, N-s4c-3, N-s4c-2.
Choices row C-0523 names all three; ledger row L-0886 in `CLEAN-ROOM.md` §2. Probes and mutants ran only in the lane
mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s6/` (a `cp -a` of `plat/`; isolation proved before
the first one: no link into `/home/user/maps-architecture`, `@plat/kernel`'s realpath inside the mirror); each mutated
file was restored from the tree and `cmp`-checked (every restore 0); the mirror is deleted at the end, its logs kept
under `/home/user/maps-scratch/waves/build-M0-c-01-s6/evidence/`.

### N-s4c-1 (Q190 (a); the check's mutant K4): FIXED (one source change, NO SHIFT), PINNED

* **The defect.** `boundaryOf` (the gates, and the selection the deck rule and the reroute read) and `finish` (the
  committed outline, the gates its pins) each called `levelSet` with its own options, so one call site could drop
  `keepClear` while the other kept it (K4) and the gates and the outline would read two selections. No honest slice
  showed it (the check's 30 903 slices), but the two call sites held one rule.
* **The fix (`siting/slice.ts` only).** One file-local helper, `stageOneSet(lattice, field, t, pins = [])` →
  `levelSet(field, t, { pins, keepClear: reservedRings(lattice) })`, is the only derivation of the stage-1 set; both
  `boundaryOf` and `finish` call it (`finish` with the gates as pins). `levelSet` reads absent pins as `[]`, so
  `boundaryOf`'s call is unchanged in effect. K4 can no longer be written as one call site's slip: dropping the rings
  for one reader means calling something other than the helper. No export of `siting/index.ts` changes (the helper is
  not exported; API frozen, J263 Q1).
* **The pin.** Round S4's cell test (`clear.test.ts`, "Q52 E's cell 1918289972 …": S3 commits, the plaza clear). The one
  mutant left of the class, **S6H** — the helper without the rings (`levelSet(field, t, { pins })`) — is red there: S3
  refuses `E_SELF_INTERSECT` ("expected [ { cls: 'E_SELF_INTERSECT', … } ] to deeply equal []"), as round S4's MK1.
* **NO-SHIFT shown (the mirror; BEFORE = the tree's `slice.ts` before this round, kept beside it as
  `slice-before.ts` for the probe only; digests of the outline, the gates, the selection and the rest of the slice —
  contour, land, passes, filled, threshold, gate sites, destinations, routes, picks, report):**
  | family | slices | BEFORE → AFTER |
  |---|---|---|
  | the 30 ha / 6 ha flat frame (`flatFixture(seed, { frameAreaHa: 30, walledHa: 6 })`), seeds 1 – 4 000 | 4 000 | identical (0 differ, 0 throw) |
  | the 400 ha / 30 ha site, seeds 1 – 500 | 500 | identical |
  | the flat CITY fixture, seeds 1 – 40 | 40 | identical |
  | `cell/bridge×frame` on the small river frame (testkit's `SMALL_RIVER`), indices 0 – 399 (`edgeSeed`; `edgeChain` to S3, the pipeline's own slice; two runs, `slice.ts` swapped between them) | 400 | identical (0 differ; 0 S3 refusals either side) |
  The flat families ran both versions on the one site; the cell family ran twice because the pipeline's site carries
  the runner's streams (a second `s3Slice` on it draws other values). No golden, digest or summary of any item moves.

### N-s4c-3 (Q190 (b); tests only): PINNED

* **The pins** (`clear.test.ts`, describe "the clearing on the small flat frame's fixed seeds (round S6's pins of
  N-s4c-3; 30 ha, 6 ha walled)", one test per seed): seeds 1229, 1484, 1902, 2402, 2466, 2643, 3529, 3716 of the small
  flat frame. Each: T's own selection at t₁ (`levelSet(field, t₁)`) has a contour point in the plaza, and on 2402 and
  2643 its outline too (points inside, `keepsClear` false); the committed boundary has no outline, contour or gate point
  in the plaza and keeps every plaza vertex strictly inside, 26 cm clear; the selection is T's (none lost) plus exactly
  the nodes the clearing adds — one, two on 2643 — and the land t₁'s plus those cells; the pocket fill adds none
  (`filled` equal to T's own) and every added node lies in the clearing's own selection of the plaza
  (`selectNodes(field, −1, [plaza])`).
* **Mutants (mirror; `clear.test.ts` whole without `--bail`, then the folder with `--bail=1`):** round S4's **MK1**
  (`reservedRings` returns [], no ring kept clear): red on each of the eight (13 of 20 red: the cell, 81/136, indices 39
  and 72, 19818 and the eight). **S6C1** (the clearing capped at one node per `clearNodes` call): red on 2643 —
  `filled` 1, expected 0 — and on the other seven and the four interface pins (13 of 20). Its first run, before the
  test carried the `filled` and clearing-own assertions, was green on 2643: under the cap the clearing adds node 230
  and the pocket fill then takes node 251, so the count alone came out two; the assertions were added for that
  reason (a pin made stronger, recorded here). Without a mutant: 20 / 20.

### N-s4c-2 (Q190 (c); text only): the choices row

* **The text.** Choices row C-0523 states the stage-1 boundary's land as measured: T's selection at t₁ plus the cells
  the clearing adds — one on most seeds where it acts, two on the seeds named (2643; `cell/bridge×frame` index 256) —
  and names C-0017 and C-0496 as the sentences it refines. The ledgers are append-only; no old row is edited.
* **As measured here** (selection-based: the stage-1 selection less T's own at t₁): the 30 ha / 6 ha frame, seeds
  1 – 4 000: 17 seeds add one node, one seed (2643) adds two (its land 1.718 cells over the stage-1 share, T's own
  0.282 cells under it), the rest none; the 400 ha / 30 ha site 1 – 500 and flat CITY 1 – 40: none; `cell/bridge×frame` 0 – 399:
  indices 39, 59, 72, 157 and 333 (= 1918289972) add one node, index 256 (3745180060) adds two (1.718 cells over the share), the rest none. No selection lost a node of T's. The closing check's own sweep (31 494 slices) found never more than two.
  No pin of its own (LINE 2's case on 2643 holds the figure).

### The round's mutant table (the lane mirror; each restored from the tree, `cmp` 0)

| id | file | the fault | `test/siting --bail=1` | `clear.test.ts` whole | result |
|---|---|---|---|---|---|
| S6H | siting/slice.ts | `stageOneSet` without the rings (`{ pins }` only) — the one mutant left of K4's class | rc 1 (the Q52 E cell: S3 `E_SELF_INTERSECT`; 117 s) | 13 / 20 red | **KILLED** |
| MK1 | siting/slice.ts | `reservedRings` returns [] (round S4's) | rc 1 (the Q52 E cell) | 13 / 20 red, each of the eight seeds | **KILLED** |
| S6C1 | siting/levelset.ts | `clearNodes` adds at most one node | rc 1 (the up-triangle ring) | 13 / 20 red, 2643 among them | **KILLED** (after the pin's strengthening, above) |

### Census, behaviour, notes

* **Refusal census (J264 (4), N-58), before → after:** the item's own families (`test/siting`) 0 → 0;
  `cell/bridge×frame` 0 – 399 through S3, 0 → 0 (both sides committed every slice); Q52 E's cell 1918289972 committed at
  S3 before and after. The census does not rise.
* **Behaviour:** NO SHIFT (above); no export added, removed or renamed; no message text changed.
* Not this round's (the brief): cell 1918289972's refusal at S5 (N-s4c-4) and the stale census lists (N-s4c-5).

### The round's gates (this machine, W = 1; after the last source edit)

`install --frozen-lockfile` 0; `lint` 0 (eslint 1311 files, 0 errors, 0 warnings; probe-red ok, every planted line
reported; 9 whole-tree checks); `build` 0. NEAR `packages/layout/test/siting`, full strength: 10 files, 132 / 132
(121 s, seed 539026010; round S5's 124 plus the eight). RELATED@1000 (`PLAT_FUZZ_RUNS=1000 vitest related --run
--maxWorkers=1 packages/layout/src/siting/slice.ts`): started 2026-11-13 04:57 (W = 1), 275 files, 3 477 / 3 478 passed, exit 1 (10 831 s, seed -1110696821); the one red is bench/test/site/summary.test.ts's canary ('the canary CITY record re-derived on this tree is the run's', relief-60 coarse seed 46: `4c9647bf…` vs the summary's `eb2046dd…`) — a declared red of the head (J772 (7)), not this round's: no test of the item's own and no other test failed. After the RELATED run (a fresh seat of the lane, the tree unchanged since 04:55): install --frozen-lockfile 0, lint 0 (probe-red ok, 9 whole-tree checks), build 0, NEAR `packages/layout/test/siting` re-run at full strength: 10 files, 132 / 132, exit 0 (132 s, seed -1641821302).

## Closing check of hardening round S6 (lane `check/M0-c-01-close-s6`, 2026-11-13 – 2026-12-22) — notes added; none fails the item

The verdict is `checks/M0-c-01-s6.md`: PASS. The three rows of the round (N-s4c-1 FIXED with NO SHIFT and PINNED, N-s4c-3
PINNED, N-s4c-2 stated in choices row C-0523) are confirmed with this checker's own mirrors, mutants and sweeps; the
census did not rise (0 → 0); every gate exits 0. The rows below fail nothing.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s6c-1 | The helper `stageOneSet` makes K4 unwritable as a dropped option of one call site, and "the helper without the rings" (this checker's M1) is red on round S4's cell test. The class can still be re-made by a deliberate writer, and both forms survive NEAR whole (132 / 132): M4 — `boundaryOf` calling `levelSet(field, threshold.t)` in place of `stageOneSet` (the old K4 exactly, now a call of another function) — and M3 — the helper keeping the rings only when pins are given (`keepClear: pins.length > 0 ? reservedRings(lattice) : []`). Neither is observable on any honest slice swept: each mutant's mirror against the unmutated one over the 30 ha / 6 ha flat frame seeds 1 – 4 000 and `cell/bridge×frame` indices 0 – 399 on the small river frame — 4 400 slices each, 0 records differ in any digest (outline, gates, selection, contour, routes, report), as the S4 check found for K4 on its 30 903 slices. A deliberate-writer escape with no honest witness: not a blocker. | a source-shape pin (`slice.ts` holds exactly one `levelSet` call beside the pick contour's, inside `stageOneSet`, and no branch on the pins there), or the S4 check's constructed site with a deck beside the plaza, on which the two selections differ | M4 |
| N-s6c-2 | Text, the builder's notes only (not C-0523): 'Hardening round S6' says of seed 2643 "its land 1.718 cells over the stage-1 share, T's own 0.718". T's own land there is 0.282 cells UNDER the share: the stage-1 land is T's plus two cells (the round's own pin on 2643, `(levelSet.landCm2 − threshold.landCm2) / cellAreaCm2` = 2) and 1.718 cells over the share, so T's own is 1.718 − 2 = −0.282 (measured so by this lane's first sitting on flat30 2643 and 19818 and on the cell family's index 256; seed 81: −0.282 → +0.718). C-0523's own sentences ("1.718 cells over the share"; T's selection "within one cell of the share") are right. | none (a later round touching that section may correct the parenthesis) | M4 |
| N-s6c-3 | For the session (not this item's files): the author's ledger row L-0886 discloses one non-recursive `ls` of the project root and one of `docs/` (names only, piped to `head`) while locating the lane log. No forbidden folder was entered, listed or searched and no name was used; the brief's rule names recursive searches from the root and listing the forbidden folders themselves — disclosed, judged no breach. | the session may name the lane log's path in the brief so no seat looks for it | M0 (the session's) |
| N-s6c-4 | For the session — RELATED@1000 over `siting/slice.ts` (this check's run in the tree: 25 chunks, 275 files, 3 478 tests, `PLAT_FUZZ_SEED=713061127`, three workers for chunks 01 – 24): 3 475 passed, 3 red. One is the head's declared red (bench/test/site/summary.test.ts's canary, J772 (7): relief-60 coarse seed 46 `4c9647bf…` vs the summary's `eb2046dd…`). Two are off the declared list and are NOT reds — each replayed ALONE at one worker under the same seed and green: (a) bench/test/timing-phase/script.test.ts "the detector (C-0103) … a real python3 child …" — "process: MainThread (pid 4325) at ≥ 10 % CPU: named, yet neither the child, the launch chain nor a prior offender": the detector saw a sibling vitest worker of the same three-worker run; alone 19 / 19 — a load flake; (b) packages/testkit/test/runner/constructive.test.ts "the static reading from the built bundle (N-7) …" — "packages/testkit/dist/index.js — run corepack pnpm build first": the container had come back from disk without the build's outputs (no `dist/` under any package; the build gate had exited 0 on 2026-11-13 and the tree is byte-identical since); after `corepack pnpm build` (rc 0, the same six bundle sizes) alone 154 / 154 — an artefact of the restored container, not of the tree. Neither is a test of this item nor fails for a reason on `slice.ts`'s path. | (a) the detector test is sensitive to sibling workers at W > 1 — the session may add it to the head's known load flakes beside Q153; (b) a seat that resumes after a return from disk runs `corepack pnpm build` before any chunk that reads a `dist/` bundle | M0 (the session's) |

## Hardening round S8 (lane `build/M0-c-01-fix-s8`, 2026-12-23) — the builder's outcome

The session's round on queue row Q268 (J855), one line, built in the dark (J848): a new file,
`packages/layout/src/siting/rounded.ts`, and its test, `packages/layout/test/siting/rounded.test.ts`. No stage calls the
file and no index exports it. Choices row C-0566; ledger row L-0964, which discloses what this seat opened beyond the
brief. Probes, logs and mutants: `/home/user/maps-scratch/waves/build-M0-c-01-s8/`.

### LINE 1 (Q268, the rounded selection): FIXED (new file, NO SHIFT), PINNED

* **What stands.** `landShare`, `spannedWater`, `roundSelection` and `crossingAt`, by the line's rules, with what the
  rules left open decided in C-0566. The level is not searched for: two walks over the lattice give each node the level
  at which it joins the seeds and the level at which it is inside, so the land at every level is a count.
* **On the 76 CITY towns** the line names (flat and river seeds 1 – 20, 101, 202, 303; relief-60 and relief-3000 1 – 15;
  the reach 150 m, walls 1 and 2, 152 selections; `probe/towns2.mts`, `towns2/`): the land is the land asked, to the
  cell, on all 152, in one ring each, and 1.03 % of the land changes sides at the median, 1.93 % at most. The nodes, the
  shares and the level are those of the trial in the folder the brief names, bit for bit, on all 152.
* **The corners there.** Read along the marching line before it is thinned and smoothed, with arms of 25 m, outward turns
  over 60 degrees go from 2 903 to 2; after the thinning and the smoothing (no gate pinned) to 1. **One tooth is left:**
  relief-60 seed 1, wall 1, 80 degrees at (503, −306) m, one node wide, where the line comes down to a river bank between
  dry nodes at 0.490 and wet ones at 0.474 about a level of 0.482. The second place (relief-60 seed 12, wall 1, 64
  degrees) goes with the smoothing. The session's figure of 0 on its own outlines was not reproduced on this one town;
  its base, its gates and its measure are others, and the shares are the same, so it is the rule's and not this file's.
* **On made lattices** corners of 60 to 129 degrees stand where a town on one bank ENDS at its bank, the line leaving the
  shore for dry ground, and a few of 61 to 78 degrees along the shore, where one node of the lattice stands out (36
  banks tried, `probe/banks.mts`, `banks2.mts`). The pin reads the 800 m of the shore amid the town. See N-s8-1.
* **The pins and their mutants** (one mirror, the item's file restored after each; `rounded.test.ts` is the only test that
  reaches the file, so each mutant ran against it alone, whole, seed 20261223): 30 of 30 red, the unmutated file 23 / 23.

| mutant | the fault | red |
|---|---|---|
| M01 | a plain count for a weight | the hand values of `landShare`; the jump; the tie; the notch; the wide neck; the bank; the flat fixture |
| M02 | water counted as unchosen land in the land share | the hand value beside water; −1 over a lake; the river 75 m wide on one bank |
| M03 | the rim counted as ground | the hand value beside the rim |
| M04 | the seeds ignored | the 200 choices; the jump; the two discs; the held part apart |
| M05 | `spannedWater` with one bank enough | its own two tests; the river 75 m wide on one bank; the bank that curves |
| M06 | the second water value left out: open water never taken | the bank that curves |
| M07 | the land share alone over open water | the island; the river 75 m wide on one bank |
| M08 | `keep` dropped | the held finger; the crossing beside a held node |
| M09 | `crossingAt` always 0.5 | nine tests, its own first |
| M10, M11 | one stop towards the rim for both stages: 0.1, or 0.5 | towards the rim, a first and a later stage |
| M12, M13 | the larger miss at the jump: always more land, or always less | the 200 choices; the jump; the tie |
| M14 | of two equally near the smaller land | the tie; the jump; the 200 choices |
| M15 | the land asked ignored for the land chosen | the 200 choices; the jump; the tie |
| M16 | the pockets left open | the 200 choices |
| M17 | the level at the next value, not midway | the island; the bank that curves |
| M18 | a held node chosen, its value not 1 | the crossing beside a held node; the 200 choices |
| M19, M20 | `spannedWater` at once the reach; on one axis | its own two tests |
| M21, M22 | no lower, no upper bound of a crossing | the hand values of `crossingAt` |
| M23 | a filled node interpolated | the hand values of `crossingAt` |
| M24 | sums that are not whole numbers | the same nodes in another order |
| M25 | the reach unguarded | the refused reaches |
| M26 | `filled` not counted | the 200 choices |
| M27 | selected water counted as chosen land | the hand value beside water |
| M28 | the short cut taken on water beyond any ground | −1 over a lake |
| M29 | cells narrower than the reach | six tests, the finger first |
| M30 | spanned water read as open water | the rivers taken from both banks |

  The eleven mutants the line names are M01, M02, M03, M04, M05, M06, M07, M08, M09, M10 with M11, and M12 with M13.
* **Time**, one call at CITY, the median of 20, on this container (linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib;
  informative, no gate): 21.8 ms on the flat fixture seed 1 (46 201 nodes; the first call 58.6 ms), 60.8 ms with a river
  80 m wide laid across it.

### Census, behaviour, notes

* **Refusal census (J264, N-58), before → after:** nothing calls the file, so the item's families are what they were: no
  test of `test/siting` changed and all are green (0 → 0). `roundSelection` refuses no selection; a reach that is no
  whole number of centimetres from 1 up is a RangeError, a programming error.
* **Behaviour:** NO SHIFT. No export added, removed or renamed; no message changed; `levelset.ts`, `gates.ts`,
  `slice.ts` and `index.ts` untouched.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s8-1 | Where the line reaches or leaves a bank the value changes from the land's rule to the water's within one lattice edge, and a tooth one node wide can stand there: 1 of 152 CITY lines (relief-60 seed 1, wall 1, 80 degrees). It fails safely: one ring, the land asked. | the switch's round (this item with M0-c-04) reads the outline of relief-60 seed 1 with its gates pinned; if the tooth stands, the trace moves the crossing, as the README recommends for rivers | the switch |
| N-s8-2 | A town on both banks of a river about twice the reach wide or wider loses its far bank whole, by the rule's own words (`spannedWater`): with the reach at 150 m a town of 500 m radius keeps both banks at 290 m of water, in one ring and with the land asked, and at 300 m only the bank with the seeds, 812 of 909 cells (`probe/wide.mts`). M0's rivers are far narrower. | a ruling before a town stands on so wide a water: the far bank held, or a town of its own | M1 |

### The round's gates (this machine, three workers; after the last source edit; one fuzz seed, 748120923)

`install --frozen-lockfile` 0; `lint` 0 (probe-red ok, 9 whole-tree checks); `build` 0. NEAR `packages/layout/test/siting`,
full strength: 13 files, 169 / 169 (161 s). RELATED@1000 (`vitest related packages/layout/src/siting/rounded.ts`): one file,
23 / 23: nothing else reaches it. The scan tests of the folder at 1 000 (`one-selection.test.ts`, the one that reads
sources): 2 / 2. `scan`: 119 hits, 119 allowed, 0 unreviewed.

## Closing check of hardening round S8 (lane `check/M0-c-01-close-s8`, 2026-12-23) — the blocker in the verdict, the notes here

Verdict `checks/M0-c-01-s8.md`: LINE 1 confirmed (own oracles, 12 000 drawn cases and 9 192 selections of derived
towns, 0 faults; the line's eleven mutants red; gates green; census 0 → 0); FAIL on B1 alone, the reads L-0964
discloses under `docs/validation/` beyond the files the brief names, which is the session's to rule. Evidence under
`/home/user/maps-scratch/waves/check-M0-c-01/s8/` (`mutants.md`, `figures-*.txt`, `probe/`). None of the rows below
fails the item.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s8c-1 | **The value towards water beyond the reach of all land is unpinned.** There the land share reads −1, so the lesser value of `roundSelection` is −1 and not the all-ground share's 0. My mutant X1 (the all-ground share alone on water that is not spanned) survives `rounded.test.ts` whole (23 / 23): the selection, the land and `filled` are the same at every level, and only `crossingAt` from a spanned or held node towards such a node moves, (s − level) / (s + 1) against (s − level) / s. No such crossing on 9 192 selections of derived towns (flat and river CITY, 30 ha, 400 ha, the full frame); 42 975 of 984 348 crossings on drawn lattices, most at a reach near the spacing. It needs a river about twice the reach wide. | the switch's round says which end value a crossing reads there (0 reads as a share; −1 is a mark) and pins `crossingAt` towards such a node by hand | the switch (this item with M0-c-04) |
| N-s8c-2 | **No test hands seeds in two parts.** My mutant C36 (`roundSelection` joins from the first seed only) survives: every test hands one seed, or the flat fixture's sources, which stand together about the plaza. The file is right — 800 of my 12 000 drawn cases have several parts, each with its seed and its ring, all as two floods give them. | a pin: two discs apart with a seed in each, both stay, two rings; and one disc without a seed goes | M1 (the second nucleus), earlier if the switch hands several sources that can stand apart |
| N-s8c-3 | **A second town of N-s8-1's kind.** River CITY seed 23, wall 1: an outward turn of 64° at (−451, 351) m, 29 m from the nearest water node, where the line meets the river (the raw crossing line, arms of 25 m, read every 5 m). The land is exact, one ring, 104 water nodes taken, 103 of them spanned. The other 25 river towns stay at or under 52° on wall 1 and 49° on an emulated wall 2; 40 flat CITY towns under 29°. | with N-s8-1: the switch's round reads this outline with its gates pinned; if the corner stands the trace moves the crossing | the switch |
| N-s8c-4 | **A town that fills its frame keeps the frame's corners.** Flat, 240 ha frame, 220 ha walled, seeds 1 – 30: the rounded line runs along the rim (19 first lines and all 30 later ones cross towards rim nodes, at 0.1 and 0.5 as the rule says) and turns there by up to 96° on a first line and 117° on a later one — the frame's own corners, not the roads' points. The land is exact and each line one ring. | the switch's round reads whether the trace wants those corners eased where §4.2 S3 (6) runs the boundary along the frame's inner line; no change of this file | the switch |

## Fix round S10 (lane `build/M0-c-01-fix-s10`, 2026-12-23) — the one failing line of `checks/M0-c-01-s8.md`

### B1 (the clean room, ledger row L-0964): REPORTED, not fixed — it waits on the managing session's ruling

* **Why no change.** The line is about what the build seat of round S8 read, not about its code; its own required change
  says that nothing inside the item's owns clears it. `rounded.ts` and `rounded.test.ts` were NOT edited: their SHA-256
  are those of round S8's record (`e54982c1…`, `f9bf1ea1…`). There is no pin and no mutant, because there is no
  behaviour to pin.
* **What this seat does not say.** It does not rule the reading lawful, and it did not open the two files or the folder
  to see. That they are the session's own measuring scripts, with no reference data in them, is still L-0964's word alone.
* **What is owed, by the session.** Read `probe/turn.py` and `probe/town.mts`, then either (a) rule L-0964's disclosure
  lawful, on which the closing check's technical findings stand with no run repeated; or (b) rule it a breach, on which
  the two files of round S8 are written again by a seat that has read neither those scripts nor, it follows, the two
  files as they stand. This seat has read L-0964 and parts of round S8's notes, so it is not the seat for (b).
* **Census, behaviour.** No source changed: the refusal census is what it was (0 → 0, not measured again), NO SHIFT. No
  choices row: nothing was decided and no row is closed.
* **Gates**, run again on the unchanged files (three workers): `install --frozen-lockfile` 0; `lint` 0 with its
  probe-red lines; `build` 0; NEAR `packages/layout/test/siting` at full strength 13 files, 169 / 169, seed 811598309;
  RELATED@1000 over `rounded.ts` one file, 23 / 23; the scan tests at 1 000, 2 / 2. Logs:
  `/home/user/maps-scratch/waves/build-M0-c-01-s10/gates/`.

## Hardening round S7 (lane `build/M0-c-01-fix-s7`, 2026-12-23) — the builder's outcome

The session's hardening round S7 of the item (J237 (2), J238, J567): one line, a gate within the attraction distance of a
shore, found on relief-60 `coarse` seed 239, a lawful town whose first wall S3 refused. Choices row C-0601; ledger row
L-1102. The source read is `docs/validation/spec-c02-s8-2026-12-22/` (README, the siting part of `probe/prototype.diff`,
`probe/pins-gate-draft.test.ts.txt`), named by the brief. Mutants and probes ran only in the lane's mirror; logs and
stores are kept in `/home/user/maps-scratch/waves/build-M0-c-01-s7/`.

### LINE 1 — a gate within the attraction distance of a shore: FIXED (MAKE-IT-SUCCEED), PINNED

* **The defect, reproduced on the base.** The slice asked only whether a gate's point is in the water. Seed 239's gate 2
  at (−82912, 15018) stands 24.7 cm from the shore edge (−81695, 14980) → (−83341, 14998). The insertion lays a wall vertex
  within 26 cm of an edge on that edge (§3.6 step 2), so S3 refused `E_INVARIANT`. On the hand site (small site 2, a pond
  20 – 24 cm beside a gate) all three gates were refused: gates 0 and 1 with `trace: gate gate:n is not on the committed
  trace at its point (§4.2 S3 (9))`, gate 2 with F-WALL's `the trace touches itself …`.
* **The fix (`siting/` only).** `GATE_CLEAR_CM` = `LATTICE.attractCm` + 1 = 27 cm. A gate within it of a planned water
  face's line (`nearShore`, lattice.ts) moves along its own lattice edge to the nearest point, by whole centimetres in both
  directions, that is farther than 27 cm, not in the water, and at which the outline keeps every node on its side
  (`clearPoint`, gates.ts; `movedOutline`, levelset.ts, which asks `keepsSides`). `pinGates` (slice.ts) makes the outline
  with the gates its pins and moves the vertex; `finish` takes the outline, the gates, the gate sites and the destinations
  from it. The loop asks the same question after the deck rule's: where no point of the edge holds, the route is re-solved
  by `resolveOffDecks` with that edge shut, under the same cap of three; every edge shut for a route stays shut; T and the
  boundary keep the route as (5) solved it. The gate's point is read as handed in, never as the midpoint.
* **Seed 239 after:** gate 2 stands at (−82830, 15020), 82 cm along its edge, and S3 and S4 commit.
  S5 then refuses `E_SELF_INTERSECT` (F-WALL), as the round's entry says: M0-c-02 S8's line 2, the merged round's second leg.
* **Where the code goes past the line's words:** (a) of two holding points equally far, the one towards the inside node is
  taken; (b) the wet gates are re-solved first, and the shore question is asked only when no gate stands in the water, so the
  outline it checks never has a pin in a river; (c) a dry gate on a deck edge beside the bank falls under the rule too: it
  moves inland on that edge, and is re-solved off it where the dry part has no clear point.
* **The pins** (`test/siting/shore.test.ts`, new, 36 tests; the first 13 red on the base's sources, the last 23 green on
  both sides): P1 — gates 0, 1 and 2, the shore leaving the road outwards, and gate 0 inwards: the slice commits with the
  gate's vertex at its point, the point is the one this test's own walk finds, the same in `gates`, `gateSites`, the
  destination and the outline, and everything else of the slice is the dry site's; every gate beside a pond of its own; the
  27 cm bound from both sides; the two deck-edge cases; small site 7, where the nearest clear point fails the outline's
  check and the next that holds lies the other way, and where none holds. P2 — a pond along the whole edge: another edge,
  the number of gates kept, T equal; ponds laid beside each edge the route turns to, until the cap makes it `unserved`. A
  property over random small sites and ponds. P3 — the digests of 23 small-site slices (18 dry, 5 on a river), recorded on
  the base; `decks.test.ts` holds the base's digests of its seven river cells.

### The round's mutant table (the lane's mirror; each source restored from the tree and compared)

| id | file | the fault | red |
|---|---|---|---|
| D25 | gates.ts | the distance compared with 25 cm | 13 of shore.test.ts's 36 |
| D26 | gates.ts | the distance compared with 26 cm | 12 |
| OUT | slice.ts | the outline's vertex left behind | 8 |
| OUT1 | slice.ts | the outline holds the last moved gate alone | 1 (every gate beside a pond) |
| SITE | slice.ts | the gate site left behind | 8 |
| DEST | slice.ts | the destination left behind | 8 |
| DIR− / DIR+ | gates.ts | the inward direction only / the outward only | 5 / 3 |
| FALL | slice.ts | the fall-back to the re-solve dropped | 4 |
| OPEN | slice.ts | the hugging edge not shut in the re-solve | 3 |
| LAST | slice.ts | only the last edge kept shut | 1 (the cap case) |
| KEEPS / GUARD | slice.ts / levelset.ts | the outline's check dropped at the caller / in `movedOutline` | 2 / 2 |
| WET | gates.ts | the point may stand in the water | 1 (the second deck-edge case) |
| SOLVED | slice.ts | T reads the re-solved route | 2 |
| CLEAR | slice.ts | `movedOutline` called without the plaza's rings | 2 of one-selection.test.ts |
| LROW | lattice.ts | `buildLattice` reads every side of every ring | 1 of lattice-rows.test.ts |

Not mutated: the edge shut in one direction only. A gate's edge is walked from its inside node to its outside node, so the
other direction changes nothing for the gate; both are shut as the deck rule shuts its own.

### Census, behaviour, notes

* **Refusal census (J264 (4), N-58), before → after, each side derived in the mirror through S3:** relief-60 `coarse`
  239: refused → committed (LAWFUL input, MAKE-IT-SUCCEED). The small river frame (30 ha, 6 ha walled), seeds 1 – 1 000: S3
  refusals 0 → 0. The 900 ha river frame, seed 12: 0 → 0. The item's own families 0 → 0. The census falls by one.
* **DECLARED SHIFT:** only a slice that holds such a gate. On the 1 000 small river seeds and river900's 12 the digest of
  the whole slice (picks, routes, T, threshold, selection, contour, outline, gates, sites, destinations, report) is equal
  on every seed. No golden, digest or summary of any item was re-recorded. The 406 relief-60 first walls of the README hold
  one such gate, seed 239's (the session's count; not re-run here).
* **API (J263 Q1):** `siting/index.ts` and the barrel unchanged; the new names are file-level. No message text changed.
* N-s7b-1, **a red of the base in this folder, repaired here (tests only):** `lattice-rows.test.ts` 'the river on rolling
  ground …' failed on the round's base (156 153 against a floor of 1 000 000). It counted orientation tests, and since the
  speed batch `session/s5-speed-1` `insideRing` and `segmentsMeet` pass over a side whose box lies apart without one. It
  now counts the reads of the rings' vertices: 7.9 against 105.9 million, and the bound is a tenth where it was a
  twentieth. Mutant LROW is red on it (4 363 million). It was not on the head's list of declared reds.
* N-s7b-2: a re-solve for a hugging edge also shuts the deck edges that straddle the boundary, as the deck rule's own
  re-solve does. The reroute's bearing (C-0201 (6)) is still taken from the contour's crossing, not from the moved gate.
  Neither is a refusal; S9, which slides gates along their roads, may read the bearing from the final point.

### The round's gates (this machine; after the last source edit)

`install --frozen-lockfile` 0; `lint` 0 (eslint 1389 files, 0 errors, 0 warnings; probe-red ok, every planted line reported;
9 whole-tree checks); `build` 0. NEAR `packages/layout/test/siting`, full strength (`tools/session/near.sh`): 16 files,
200 / 200, exit 0, seed 461714943. The scan tests (J812; `one-selection.test.ts`, and `selection.test.ts`, which reads through
`kept-arrays.ts`) at 1000: 11 / 11, exit 0. `corepack pnpm scan` (J844): exit 1 on one unreviewed hit, not this round's text:
list 154 at `packages/layout/src/districts/s6.json:7`, M0-e-04's file; 0 unreviewed in what this round adds.
RELATED@1000 over the six changed sources of `siting/`, 295 files in 25 chunks of 12, one worker each: 3 746 passed,
10 failed, no file missing, seed 224614950. None is charged to this round:
* four are on the head's declared list: `bench/test/site/summary.test.ts`'s canary (J772 (7)), `growth/s5ab/held.test.ts` seed
  13 and `growth/s5ab/q173.test.ts` twice (Q173's old pins). They were not run on the base here;
* six are not on the list, N-s7b-3: each was run again alone, one worker, the same seed, in the tree and on the round's base
  (the lane's mirror with the base's `siting/` sources and tests). All six are red on both sides, and all four files give the
  same outcome and the same message test by test.

* N-s7b-3, **six reds of the base outside this item, not on the head's list (for the session):**
  `packages/layout/test/pipeline/base/run.test.ts`, the two cases on bridgehead seeds at seed 5 (no `bridge:8` ends; `bridge:19`
  where four ends from `bridge:18` on are expected); `packages/layout/test/growth/s5cd/trim.test.ts`, the two site runs ([14, 11] for [13, 11];
  [8, 6] for [9, 9]); `packages/testkit/test/ladders/coverage.test.ts` 'every built stage rung …' (`S8 F-CUT antenna` not
  covered) and `rungs-s8.test.ts` 'cut/antenna …' (rung (a) at attempt ≥ 1 three times for one). The cause was not sought.
  Logs and JSON reports of both sides: `/home/user/maps-scratch/waves/build-M0-c-01-s7/reds/`.

## Closing check of hardening round S7 (lane `check/M0-c-01-close-s7`, 2026-12-23) — notes added; none fails the item

Verdict PASS in `checks/M0-c-01-s7.md`. Stores and logs: `/home/user/maps-scratch/waves/check-M0-c-01/s7/` (`store/`, `store2/`,
`mut/`, `replay/`, `summary.txt`; the probes `probe/own.test.ts`, `probe/own2.test.ts`).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s7c-1 | **A finding for the session (J264: lawful-input refusals that remain on hand sites).** With the gate moved as C-0566 says (27.0 – 27.9 cm from the shore, on its own edge, one point in every record), `commitS3Slice` still refuses 8 hand slices of this check's stores, all refused before the round too: `p1/9/1/1` — the round's own pin construction (a pond corner 20 – 24 cm beside the road) on small site 9, gate 1: `E_INVARIANT` `trace: gate gate:1 is not on the committed trace at its point (§4.2 S3 (9))`, seed 239's own message; the outline's two sides at the gate pass 24.96 and 23.74 cm from a vertex of the pond, inside the attraction distance, and cross no shore. `hand/3/0/c12out`, `hand/5/2/c10wide`: `E_INVARIANT` `(wall, enceinte:1) branches: a linear role forms simple chains or rings (§3.10 role consistency)`. `hand/3/0/c20in`, `hand/3/0/c10wide`, `hand/5/2/r20out`, `hug/3/1/0`: `E_SELF_INTERSECT`, F-WALL's `the trace touches itself after the re-offset and union-simplify rungs …`. `hand/11/1/c10wide`: seed 239's message again. The first seat's `diag` mode on small site 3, gate 0 (three quad shapes, 12 and 20 cm off the road) shows the same six ways and their controls: the same ponds 60 cm and 3 m off the road commit on both sides, and with `GATE_CLEAR_CM` = 60 in a scratch run all six commit. Counts: the pin construction on small sites 1 – 14, 83 of 84 commit (before: 0 of 60 on sites 1 – 10); own quad ponds on sites 3, 5, 11, 13, 42 of 48 commit (before: 0 of 48). Input: hand sites (LAWFUL, laid to find it); the refused boundary is OUR OWN INTERMEDIATE; verdict MAKE-IT-SUCCEED. No regression, nothing wrong is committed, the census does not rise. The rule clears the gate's POINT from the shore's line; it does not ask how near the outline's two SIDES at the gate pass to the shore's vertices. | The session's ruling on the owner. Measure again after M0-c-02 S8 (its water lines change what stands beside the gate) and at M0-c-01 S9 (the rounded edge re-asks this rule). If it remains: `clearPoint`'s `keeps` also asks that the two sides of the outline at the gate keep the attraction distance from the shore vertices they do not cross, or the trace's splice at a pinned vertex is M0-c-02's. Reproducers: `probe/own.test.ts` modes `p1` (9,9), `hand`, `diag`; stores `store/p1x-ma.jsonl`, `hand-ma-*.jsonl`, `diag-ma*.jsonl`. | the session (J443's second leg, or S9); else M4 |
| N-s7c-2 | The pin P1 of `shore.test.ts` commits on small site 2 alone (and site 7 for the outline's check). This check's 84 slices on sites 1 – 14 hold the same statement on 83. | A wider commit pin (a handful of other seeds) when the folder is next touched; site 9, gate 1 becomes one once N-s7c-1 is settled. | M4 |
| N-s7c-3 | **Survivor M18** (`clearPoint`'s `if (s >= (step < 0 ? inward : outward)) continue;` removed) lives through `shore`, `decks`, `one-selection`, `picks` and `gates.test.ts`. C-0566 says "strictly between the edge's nodes" and "the gate's point as handed in, never as the midpoint"; no test hands `clearPoint` a gate off the midpoint, and on a snapped midpoint the two half-edges differ by under a centimetre, so the mutant is equivalent on every gate the slice makes today. The tree holds both clauses: 18 of 18 direct calls with the gate 10 cm short of a node and a sliver that makes the nearest clear point of the LINE lie past that node return this check's own walk's point from the handed point, inside the edge; the mutant returns a point 79 – 82 cm past the node on 18 of 18 (`probe/own2.test.ts` mode `offmid`, `store2/offmid-ma.jsonl`, `offmid-M18.jsonl`). | A unit test of `clearPoint` with a gate off the midpoint (the `offmid` construction), due with S9, which makes such gates. | M0-c-01 S9 |
| N-s7c-4 | `movedOutline`'s check (`keepsSides`) asks a simple ring, the guard nodes' sides and the plaza's clearance; it does not ask how near the moved vertex comes to another vertex of the outline. Measured: the nearest other outline vertex to a moved gate is 858.8 cm (48 own-pond slices); to any gate 735.5 cm (river 1 – 400) and 834.5 cm (river 401 – 520). | None now (far above `minEdge` on everything measured); a bound if S9's sliding gates bring vertices together. | M4 |
| N-s7c-5 | **Survivors M14 and M19.** M14 (`[-s, s]` → `[s, -s]`, a tie taken outwards) lives through the same five files. C-0566 (1): "Of two points equally far the one towards the inside node is taken". The tree holds it: on a triangle pond whose corner stands abeam the gate (15, 20 and 18 cm off the road, the corner at −1, 0, +1 cm along it; small sites 3 and 5), 10 of 54 slices are exact ties by this check's own walk, the tree takes the inside point on 10 of 10 and the mutant the outside one on 10 of 10 (`own2.test.ts` mode `tie`, `store2/tie-ma.jsonl`, `tie-M14.jsonl`). No other slice measured has a tie. M19 (the shore asked while a gate still stands in the water, `k` overwritten) is unobserved: 0 of 400 river digests differ (`store2/river-M19.jsonl`); a witness needs a gate in the water and a stuck gate in one round of the loop. | A pin for the tie (the `tie` construction: a corner abeam, the inside point asserted). For M19 a hand site with a deck-edge gate in the water and a hugged edge of another route, asserting the order of the re-solves — or leave it as a deliberate writer's rewrite. | M0-c-01 S9 (tie); M4 (order) |
| N-s7c-6 | **For the session: six reds of the base outside this item, not on the head's declared list** (the builder's N-s7b-3, confirmed here with this check's own replays: each file alone at one worker, PLAT_FUZZ_RUNS=1000, PLAT_FUZZ_SEED=823190477, in the tree and on the round's base, the same message on both sides): `packages/layout/test/growth/s5cd/trim.test.ts` — the site fixture at 2 000 ha / 160 ha, seed 5 (`expected [ 14, 11 ] to deeply equal [ 13, 11 ]`) and at CITY, seed 8 (`[ 8, 6 ]` for `[ 9, 9 ]`); `packages/layout/test/pipeline/base/run.test.ts` — the two bridgehead cases at seed 5 (`[ 'bridge:19/end:1' ]` for four ends from `bridge:18`; `[]` for `bridge:8`'s two ends); `packages/testkit/test/ladders/coverage.test.ts` (`[ 'S8 F-CUT antenna', false ]`); `packages/testkit/test/ladders/rungs-s8.test.ts` cut/antenna (rung (a) at attempt ≥ 1 three times for one). The four declared reds of the run (the summary's canary, `held.test.ts` seed 13, `q173.test.ts` twice) are red on the base with the same messages, the canary with the same re-derived digest. | the session's queue | — |
| N-s7c-7 | N-s7b-1 (the builder's test-only repair in `lattice-rows.test.ts`) confirmed: the base's test on the base's sources is red (`expected 156153 to be greater than 1000000`), so the red came with an earlier landing, not with this round; the restated test is green on both sides. The restated case counts another thing (reads of the rings' vertices, not orientation tests) and its bound went from a twentieth to a tenth (the builder measured 7.9 against 105.9 million, 7.5 %). | for the session: a landing that left a red in another item's folder; and whether a tenth is the bound it wants there | — |
| N-s7c-8 | A tool note: `tools/session/near.sh` handed an ABSOLUTE test path runs every chunk (exit 0 each, 200 / 200 here) and then prints `near rc=1 … 0 of 16 files` with every file `not run`: its summary compares the reports' file names, cut at `/plat/`, with its own file list, which `find` then gives as absolute paths. A second call with the relative path reads the same finished reports and prints `near rc=0: 16 of 16 files`. | Make the file list relative to the plat directory in the script (outside plat/; the session's). | — |
| N-s7c-9 | `corepack pnpm scan` (J844) ends with one unreviewed hit, in neither this round's nor this check's text: check `list` (list 154), `packages/layout/src/districts/s6.json`, line 7. | the owner of that file | — |

## Hardening round S9 (lane `build/M0-c-01-fix-s9`, 2026-12-23 to 25, two seats) — the builder's outcome

The session's round on queue row Q268 (J855) and on the finding about the gate picks' draws, the first of a chain that lands
as one piece (J848, J878). Choices row C-0602; ledger row L-1103. Sources read beyond the design: the README,
`design-sentences.json` and `probe/prototype.diff` of `docs/validation/spec-river-towns-2026-12-23/`, named by the brief.
Mutants ran only in the lane's mirror; probes, logs and stores: `/home/user/maps-scratch/waves/build-M0-c-01-s9/`.

### LINE 1 — stage 1's edge is the rounded one, its gates on it: FIXED (DECLARED SHIFT), PINNED

* **What stands.** `LevelSetOptions.round` (`reachCm`, `keep`, `first`) and `LevelSet.rounded` (the shares, the level, the
  rim's end value). `levelSet` rounds `selectNodes`' selection with the triangles of `keepClear` held beside `round.keep`
  (copied, never written), and asks for the dry nodes with T ≤ t. Contour and gates read one function, `crossingPoint`
  (levelset.ts), so a gate is the contour's vertex by construction. `movedOutline` reads its guard nodes from the set it is
  given and no longer asks for the selection again: asked without the rounding it would have checked another line.
* **The regime** is read once a slice (`stageOneRound`): `walls.json` `trace.edgeReachM` where `regimes.json` says stage 1 is
  walled, else nothing. `stageOneSet` holds no branch; one-selection.test.ts keeps its force, `round` in its list.
* **The one remembered selection** has the reach, the held nodes (by identity), first or later, and `spanReachCm` in its key;
  the options object is copied. The reading of the sources for writes (kept-arrays.ts) covers the held nodes, the shares, the
  rim and the nodes the town grows from.
* **N-s8c-1 decided:** the value of a node with no land within the reach is 0, a share like any other, not `landShare`'s
  mark −1 (`roundSelection`; pinned by hand in rounded.test.ts). It moves no town of the lists: no crossing meets such a node.
* **Promises stated anew:** clear.test.ts (the slice holds every node near the plaza and has t₁'s land exactly, no longer T's
  selection plus one node; seed 136 of the small frame lost its case when the picks moved, 164, 1445, 1785 and 2689 have it),
  levelset.test.ts (each promise for T's own set and for the slice's), gates.test.ts, picks.test.ts (the dry gate on a deck
  edge), selection.test.ts, rounded.test.ts (the slice stands on the rounding computed beside it).
* **New made towns:** the reroute, tilted sites (seeds 9 and 8 at 8 % east and 3 % north, 17 at 12 % and 5 %, 11 at 20 % and
  5 %; 36 of 160 tilted sites reroute); the deck rule, the river at CITY seed 62 (the one town of 1 – 120 it acts on; none of
  the seven old seeds puts a gate on a deck any more, nor do seeds 1 – 400 of the small river frame) and small site 2; the
  shore sites 100, 16, 3 and 4.
* **Digests recorded again** (all of this item): the 23 of shore.test.ts and the seven of decks.test.ts, one added.

### LINE 2 — a pick's number hangs on its place: FIXED (DECLARED SHIFT), PINNED

`bearingDraws` (gates.ts, a file export): 360 uniforms a pick, one per whole degree of bearing from the nucleus. Pins in
picks.test.ts: the count, whatever the number of candidates; the first pick stands in the degree with the greatest number;
a candidate added beside a pick already taken changes no pick, over 200 keys.

### LINE 3 — a slice takes its gates' new places: FIXED (a new function, NO SHIFT by itself), PINNED

`withGatesAt(slice, points)` (slice.ts, a file export), a `KernelResult`: `E_INVARIANT` for a point more than 60 cm from its
gate's route and for a list of another length. Nothing calls it yet; M0-c-02 S10 imports it from the file. moved-gates.test.ts.

### LINE 4 — the water of an unwalled stage: FIXED (an option, NO SHIFT), PINNED

`spanReachCm`, by the line's words: water already chosen STAYS only where both hold. The trial also ADDED water that the
selection had not reached; on nine made rivers (60, 100 and 200 m wide, three places each) the two give the same nodes. The
triangles of `keepClear` are laid again after it, else the outline could cross a ring it was asked to keep clear.
span-water.test.ts.

### The round's mutant table (the lane's mirror; each source restored from the tree and compared)

Each ran against the test files that hold its line, and against the whole folder where those stayed green.

| id | the fault | red in |
|---|---|---|
| A1, A1k, A1f, A1r, A1c | the memory's key: without the rounding; without the held nodes; without first or later; without the reach; the options object kept instead of copied | selection (four), stage-edge (A1r) |
| A2 | the gate at its edge's midpoint | stage-edge |
| A3 | `clearNodes` left out of the held nodes | clear |
| A4 | the chosen land asked for in place of the threshold's | clear |
| A5, A10 | the contour at the midpoints; the committed outline without the rounding | clear; shore |
| A6, A7, A8 | an unwalled stage 1 rounded too; the reach a constant; the first wall taken for a later one | stage-edge (two); shore |
| A9 | `movedOutline` checks against an unrounded line | shore |
| A11 | the pick contour rounded | shore |
| A12 | the value −1 kept towards water beyond all land (N-s8c-1) | rounded |
| A13, A14 | the caller's held nodes written; the slice without `round` | selection |
| B1, B2, B3, B4 | the draw per candidate; keyed on the candidate's index; the next degree's number; one set of draws for all picks | picks |
| C1 to C9 | the destination left; `routeIndex` left; `edge` left; the site left; the higher of two edges; no bound; the given slice written; a short list taken; 63 cm for 60 | moved-gates |
| D1, D2, D3, D4 | one bank enough; the pockets not filled again; the land share not asked; the enclosure's water dropped | span-water |
| D5, D8 | the triangles of `keepClear` not laid again; a pocket of both fills counted twice | span-water |
| D6, D7 | read with `round` too; the memory's key without it | selection |
| E1, E2 | no deck rule; a re-drawn route's old course kept for T | decks |
| E3, E4 | no reroute; the reroute's bound taken to the route's end | fwall |

43 of 43 red. D8 survived the first run; the lake whose middle the town had not reached was added for it, and it is red.

### Census, behaviour, notes

**Refusals (J264 (4), N-58), S1 to S5 but where S3 is named, before → after, both sides derived here:**

| family | towns | before | after |
|---|---|---|---|
| CITY: flat and river 1 – 20, 101, 202, 303; relief-60 and relief-3000 `default` 1 – 15 | 76 | 0 | 0 |
| relief-60 `coarse` 197, 239 (CITY) | 2 | 1 (239, S5 `E_SELF_INTERSECT`) | 0 |
| flat, 220 ha walled in a frame of 240 ha, 1 – 30 | 30 | 5 (3, 4, 5, 7, 23; S5 `E_SELF_INTERSECT`) | 0 |
| the same in 300 and in 400 ha, 1 – 20 each | 40 | 0 | 0 |
| the small river frame (30 ha, 6 ha walled), 1 – 1 000, S3 | 1 000 | 0 (2 gates dropped `unserved`) | 0 (none dropped) |
| relief-60 at the test size (900 ha, 30 ha walled), 1 – 40 | 40 | 0 | **2** (12 at S3, 23 at S5) |
| the same, 41 – 300, S3 | 260 | 0 | 0 |
| river at the test size, 1 – 300, S3 | 300 | 0 | **2** (149, 280) |

Over CITY and the frames the count falls from 6 to 0. **AT THE TEST SIZE IT RISES FROM 0 TO 4.** The round's entry allows relief-60 12
by name (it expected the refusal at S5; it falls at S3); 23, 149 and 280 it does not name, so by its words they are for the closing check
and the session to judge. The input is LAWFUL in all four; what is refused is OUR OWN INTERMEDIATE; the verdict is MAKE-IT-SUCCEED.
None is mended here, because the fault stands in another item's file each time:

* **12, 149, 280** (S3 `E_INVARIANT`, the guard in `enceinte/trace.ts`: "the trace's side … lies over water … and is no water gate's
  course"). The rounded edge follows a river's bend from one shore to the other, a long slanting crossing. `bankRoute`
  (`enceinte/water.ts`, C-0324) walks it along the shore to a pair of shore points whose chord holds, and `settleChord` then moves one end
  of that chord onto a shore vertex of the OTHER bank which the chord grazes; the side from there to the next shore point spans the river.
  This is what the README (section 6) calls M0-c-02 S8's line 1, the chord settled onto the wrong bank. Proved in the mirror: with `bankRoute` taking only a pair whose
  settled chord keeps both its ends, `siting/` untouched, all three build S1 to S5 with no bug.
* **23** (S5 `E_SELF_INTERSECT`, the second wall). The second wall's edge is still unrounded on this tree; beside its river crossing the
  spliced ring comes back to 24 cm from itself. Proved in the mirror: with that edge rounded too (150 m, the enclosure held), as M0-c-04 S9
  will, it builds S1 to S5 with no bug.

**The edge.** Outward corners over 60 degrees (25 m arms, at the outline's vertices) on the first edge: none on the 78 CITY towns (every one but two
relief-3000 before), worst 57.5 (relief-60 1); 0 of the 40 in 300 and 400 ha. The land is the threshold's to the node on every town, no gate is
dropped. What stays: 4 of 1 600 smaller towns with one tooth (relief-60 38: 60.4, the only one of its 300; river 2: 72.4, the only one of its
300; small river 103: 69.9 and 952: 62.4), each 3 to 31 m
from a shore, N-s8-1's kind; and 15 of the 30 towns that fill a 240 ha frame (worst 96.8), each at the east or west rim, where the edge runs along the
lattice's last nodes (N-s8c-4).

**DECLARED SHIFT:** every town's gates and first wall move, walled or not (LINE 2); a walled stage 1's edge is another line (LINE 1). LINES 3 and
4 move nothing. API: no index export added, removed or renamed; `LevelSetOptions` and `LevelSet` gain optional fields.

**The four neighbour folders** (`packages/layout/test/{enceinte,backbone,growth,pipeline}`, once at 10 runs, seed 326566654): 74 files, 717
passed, 49 red. On the base, by the managing seat's line, `enceinte`, `backbone` and `pipeline` were green and `growth` had two (Q296's
trims, below). All 49 are DECLARED, none mended here (not this item's files):

| file (reds) | why it is one of the declared kind |
|---|---|
| `backbone/backbone` (2) | seed 1's three junctions by kind; seed 5's longest stretch of two close spines, see (ii) |
| `backbone/frame` (3) | three towns named for a bridge the frame spoils or for its points; the new gates ask no such bridge |
| `backbone/spines` (12) | towns named for a spur at an attach point (4), a node beyond the wall (3), a way along the wall (5); the new towns have none, or have it elsewhere |
| `enceinte/bend`, `commit`, `corridor` (1, 2, 1) | a crossing point to the centimetre; a 3 ha town the pull took to its plaza, and a count of one attraction; a named cell whose cap met a vertex |
| `enceinte/strips` (4) | seeds 3 and 5 held to 690 and 1 485 cm, see (iii); the too-small frame, whose rounded wall no longer comes so near the border |
| `enceinte/trace` (1) | see (vi) |
| `enceinte/water` (3) | see (iv) |
| `growth/s5ab/boundary` (1) | asks that stage 1's edge be `stageBoundary`'s, which is not rounded before M0-c-04 S9 |
| `growth/s5ab/growth`, `held` CITY 1 (1, 1) | the junctions of seed 2 by number; a town named because its wall stood outside the next edge, and it no longer does |
| `growth/s5ab/held` 12 (1) | the refusal above |
| `growth/s5ab/held-unit` (1) | the node cut off from T (union value ∞, so not held) has all six neighbours in the stage now and is filled as a pocket |
| `growth/s5cd/capacity` (1) | see (v) |
| `growth/s5cd/rim`, `trim` (4, 3) | streets by number and point; two of the trims are Q296's, red on the base |
| `pipeline/base/run` (7) | flat and river 1 and the composition at 900 ha, which no longer grow a street (below); three bridge cases by number; a river from the north that the wall no longer crosses |

Six were read on the town itself, base against tree:
* (i) `held` 12: above. (ii) **Close spines:** the bar of 25 m never held over random towns: flat CITY 1 – 96, over it on 13 before (worst 59.3 m)
  and 18 now (worst 52.3 m); on the two looked at (5, 7) it is beside the plaza, where two roads part. (iii) **Strips:** 40 small flat towns; a strip vertex nearer than 690 cm to a
  gate's way on 5 before (lowest 678.7) and 7 now (685.2); an outer point nearer than 1 485 cm to the wall on 27 before and 36 now.
* (iv) **River 4 has no water gate** because it holds no land beyond the river, on either side of the round (nor does 12): the old edge ran 50 m past
  the far bank and crossed twice for nothing. The other red lines are wall edges that lie ON the west shore, which the test's half-open inside counts as wet.
* (v) **The capacity split:** the stand-in ramp of `growth/capacity.ts` (C-0034) falls to 0 at the farthest vertex of stage 1's edge. Without the points along
  the roads that is nearer, 24 to 32 % of the built land stands beyond it with the one value 0, and the first cuts fall together: 6 of 6 flat towns.
* (vi) **Nothing to simplify:** the rounded outline has 94 to 102 vertices (11 of 12 flat towns; 459 to 507 before) and the trace's simplify takes none.

**Notes for the session**

* N-s9-1: the four refusals at the test size; owners M0-c-02 (S8 LINE 1, or the crossing step that replaces that walk) and M0-c-04 S9. The four seeds
  belong in those rounds' lists: the last tree of the chain owes them S1 to S5.
* N-s9-2, for M0-c-05: the stand-in ramp's reach, (v). Not a refusal; the household bands of the poorest quarter of the land are not told apart.
* N-s9-3, for M0-c-05 or the session's mending: **small towns grow almost no S5c street any more.** Flat, 900 ha with 30 ha walled, seeds 1 – 24: 16 grew one or two in
  stage 1 before, 1 does now. At CITY nothing of the kind: 53 to 60 before, 49 to 59 now (six towns). `run.test.ts` needs a town of another size to see S5c commit. Not looked into further.
* N-s9-4: the teeth at a bank (N-s8-1, N-s8c-3): five known towns with the two above, each one ring with its land; the trace moves the crossing.
* N-s8c-2 (seeds in two parts) stays as it is: M0 has one nucleus.

### The round's gates (this machine; after the last source edit)

`install --frozen-lockfile` 0; `lint` 0 (eslint 1429 files, 0 errors, 0 warnings; probe-red ok, every planted line reported; 9 whole-tree
checks); `build` 0. NEAR (`packages/layout/test/siting` with `packages/tables/test`, full strength, `tools/session/near.sh`, three workers): 32
files, 563 / 563 (`siting/` 292), exit 0, seed 69879539. The scan tests (J812; `one-selection.test.ts` and `selection.test.ts`, which reads
through `kept-arrays.ts`) at 1000: 14 / 14. `corepack pnpm scan`: 120 hits, 120 allowed, 0 unreviewed. RELATED@1000 is not run by this round's
seats (its entry); the four neighbour folders at 10 runs stand above. They ran on these sources: only `span-water.test.ts` changed after them.

## Hardening round S15 (lane `build/M0-c-01-fix-s15`, 2026-12-25) — the builder's outcome

The session's round on the courses of the main streets, the second link of the chain that lands as one piece (J848, J878); the chain's other
orders and its design sentences call it M0-c-01 S10. Choices row C-0603; ledger row L-1106. Sources read beyond the design:
`docs/validation/spec-river-towns-2026-12-23/C/README.md`, `C/prototype-courses.diff` and `design-sentences.json`, named by the brief. Mutants ran only
in the lane's mirror; probes, logs and stores: `/home/user/maps-scratch/waves/build-M0-c-01-s15/`.

### LINE 1 — a road leaves along its own radius, and no twin gates: FIXED (DECLARED SHIFT), PINNED

* **The radius.** `gateRoutes` lays the cheapest way out as before; where that ends 500 m or more from the pick, `alongRadius` searches from the pick
  to the one rim node at the pick's bearing from the nucleus (`RouteOptions.centre`, the slice's `site.centre`), the inward nodes closed. It is taken at
  up to 2.5 times the first one's cost for each metre of straight distance. Its nodes are charged; cut at the limit, it leaves the first course and refuses
  nothing. `resolveOffDecks` takes the centre too. `rerouteOutside` aims at the end the route had; with no way there, at all the rim.
  A road with a requested bearing that is re-routed keeps its end as well: the line names no exception there, and its end is the requested one.
* **No twins.** `coincidence` reads `gateLaw.apartM`. `nextPlace` picks the place: of the list's entries not yet offered, the first at least 180 degrees ÷ n
  from every other standing gate, else the first. "Offered" is kept by the place's position in the list and not by its node: so the two pins the line
  does not name as changed ('a pick whose 3 re-draws all coincide', 'fewer ranked candidates than the cap'), whose made lists repeat one node, stay as they were.
* **Measured.** Outer courses within 5 degrees of an axis: CITY flat 150 → 15 of 161, river 147 → 22, relief-60 88 → 11 of 105, relief-3000 37 → 15. On the frames of
  240 and 300 ha no bearing changes (89 of 210, 82 of 140): there no pick has 500 m of open ground. Flat CITY 1 – 10 with two walls and growth 1.6: the pin's 12 of 70 holds.
* **Twins.** 40 of 40 towns (flat and river CITY 1 – 20) hold no two gates within 100 m with the cell at 0, and all 40 slices are the same at 0 and at 100. Of the 1 748
  towns of the census ONE re-draws (relief-3000 13, gates then 175 m apart) and none drops a gate; the least distance over all of them is 161 m.
  Made small towns with more gates than the law gives them do it often (67 of 320 tilted sites with 5 or 7 gates hold twins at 0).

### LINE 2 — a street that doubles back is laid again: FIXED (DECLARED SHIFT), PINNED

* **course.ts:** `bendsOf` (the measure), `turnCourse` (the search over directions), `calmCourse` (the prices and the choice; M0-c-04 S9 LINE 6 imports it from the
  file), `layCourses` (every gate's street in two parts), `meetAgain`. `finish` calls it after `pinGates`. `S3Slice.solvedRoutes` is the very list `boundaryOf` was
  last given. The report gains `nearCm` (one a gate, over its whole route) and `meetAgain`. No index export is added.
* **Two readings.** The search ends as soon as nothing left can be cheaper than the course found, by its bound. At the limit the tries end and the best so far stands, which is the
  course as given when the first try is cut.
* **Measured** (S3 of the census towns; the hills with the trial's six):

| | towns | near, m, as solved → laid | turn-backs | gates with near length |
|---|---|---|---|---|
| flat, river, relief-60 (CITY, 63 with `coarse`) | 63 | → 0 | | 0 of 441 |
| the smaller towns | 1 670 | → 0 | | 0 |
| relief-3000 | 15 | → 375 | (1, 2, 3: 1 082 → 26) | 7 of 105, 50 to 56 m each |
| hills of 100 and 200 m, seeds 1 and 3 | 4 | 0 → 0 | 280 → 2 | 0 |
| hill of 400 m, seeds 1 and 3 | 2 | 503 → 78 | 492 → 6 | 1 of 14 |

  Level ground is not quite free of turn-backs: on the tight frames a road can turn back at its pick, just inside the gate. So 11 roads on 10 of the 30 towns of 240 ha and 12 on 12 of the first
  100 small river towns are laid again, each losing its one turn-back; on flat CITY none of 23 towns.

  Pairs of streets that meet, part and meet again: 106 over the 15 relief-3000 towns (3 to 15 each), none on flat, river or relief-60.

* **THREE OF THE LINE'S PINS, as the code shows them.** (i) *Climbs at no more than 1.3 times today's steepest edge* holds for the town's steepest edge on the pin's
  slope of 30 % (seeds 2 and 10: 1.19 and 1.06). It is no law: over 12 cones each, by town, 1.01 – 1.24 at 20 %, 1.06 – 1.33 at 30 %, 1.09 – 1.41 at 60 %; by single street the median
  is 1.26 to 1.31 and the worst 1.62. So the README's "not a steeper one" is too strong: a street laid again is about 12 % shorter at 20 and 30 %, costs 5 to 19 % more at the
  lattice's weights (medians), and climbs more steeply. The pin asks what the line asks, on that slope. (ii) *60 degrees no more often than twice the turn-backs plus one for every 100 m* holds on a
  plane that rises north (pinned: 7 towns) and not everywhere: on a cone a street turns with the hill (up to 1.5 times the bound at 30 and 60 %), and on level ground a course between two
  of the lattice's directions steps from one to the other (2 to 3 times). It does not catch a price on the 60 degree turn, which makes FEWER such turns; the pin
  *sixty degrees are free* does. (iii) *Legs under 40 m apart* does not occur on a plane, for by the measure two legs must lie over 100 m apart along the course;
  the made slope is a cone, and each pinned town has one.
* A made town for each remaining pin: the gate's edge (cone 30 %, seeds 1 – 4), the river (x 150 m, two decks, seed 8), the search that returns a node twice (rolling ground; loops at the first
  price, at the first two, and at all three, where the course given stands), the road that would go back through the stage (level ground, a pick asking for the far side).

### The round's mutant table (the lane's mirror; each source restored from the tree and compared)

| id | the fault | red in |
|---|---|---|
| N1, N1b | twins read as one point; the 100 m in the code and not the cell | fwall; apart |
| N2, N3, N4, N5, N20 | dropped without a re-draw; the fallback at `tried + 1`; the spacing left out; the first best offered again; what was offered not kept | fwall |
| N14, N15 | the spacing from the twin's gate alone; from the gates that stand and not those asked | fwall |
| N6, N7, N8, N9 | no radius (all rim nodes); 1.5 for 2.5; no 500 m floor; whole cost for cost a metre | radius (N6, N7 in fwall first) |
| N10, N12, N13 | the bearing from the frame's corner; the nucleus not handed on by the slice, by the deck rule | radius |
| N11, N19 | the reroute to the nearest side; without its fallback | radius |
| N16, N17, N18 | the inward nodes left open; the second search not charged; its limit a refusal | shore, course; fwall; radius |
| K1 | `solvedRoutes` the new courses | fwall, course |
| K2, K22 | a node visited twice let through; a turn of 180 degrees at a price | course |
| K3, K4, K6 | the bound not scaled; the price in flat metres; the 60 degree turn priced | course |
| K5, K23 | the turn at the gate's edge not counted; in the search alone | course |
| K7, K26 | the near length without the 100 m; at 60 m for `primary`'s 40 | course |
| K8, K9, K18 | the outer part allowed inside; the water edges open; the streets in the list's order | course |
| K10, K10b, K11, K11b, K25 | the worst kept; every price tried; the third price left out; only the dearest; turn-backs not compared | course |
| K12, K13, K14, K19, K20 | the pick's index, the cost, the gate's index left; the near length of the outer part alone; the states not charged | course |
| K15, K24 | no limit; a shared stretch read one way only | course |
| K16, K17 | no extra cost beside the boundary; no saving on a standing street | course |

48 of 48 red. K2 survived the first run and K8 was red only by a recorded digest; a case was added for each.

### Census, behaviour, notes

**Refusals (J264 (4), N-58), S1 to S5 but where S3 is named.** BEFORE is S9's census-after (three towns derived again: same digests), AFTER this round's, on the round's final sources:

| family | towns | before | after |
|---|---|---|---|
| CITY: flat and river 1 – 20, 101, 202, 303; relief-60 and relief-3000 1 – 15; relief-60 `coarse` 197, 239 | 78 | 0 | 0 |
| 220 ha walled in 240 ha (1 – 30), 300 and 400 ha (1 – 20 each) | 70 | 0 | 0 |
| relief-60 at the test size, 1 – 40; 41 – 300 at S3 | 300 | 2 (12, 23) | 2 (12, 23) |
| river at the test size, 1 – 300, S3 | 300 | 2 (149, 280) | 1 (149) |
| the small river frame, 1 – 1 000, S3 | 1 000 | 0 | 0 |

**4 → 3, none new.** The three are N-s9-1's, with the same texts: LAWFUL input, OUR OWN INTERMEDIATE, MAKE-IT-SUCCEED, by M0-c-02's next rounds and M0-c-04 S9. River 280 builds because its gates moved.

**Stage times** (one process, quiet machine, seeds 1 – 3 of each site fixture; informative): mean seconds S3 / S5, before → after: flat 1.4 → 1.4 / 3.0 → 2.9; river 1.2 → 1.2 / 29.6 → 29.5; relief-60 2.2 → 2.5 / 61.5 → 71.4; relief-3000 8.3 → 8.8 / 39.6 → 39.9.

**DECLARED SHIFT:** every town's main roads outside the town, and with them T, the first wall and all after it; on slopes the streets inside too. Recorded again: 23 digests of
`shore.test.ts`, eight of `decks.test.ts`; three new in `course.test.ts`. API: no index export added, removed or renamed; `S3Slice`, `S3Report` and `RouteOptions` gain fields.

**Promises stated anew:** fwall.test.ts (the two the line names; the reroute's sites, its least cost to its OWN end; the limit inside the reroute, on a made road), gates.test.ts (the outward part is least-cost to the rim node
on the radius; the first search's own count is the limit that refuses; the second exit found on whichever gate has one), picks.test.ts (seed 3 for 25, whose third road now meets the second at the one bridge and is dropped; a gate 13 cm on), decks.test.ts (the re-draw of a route the deck
rule re-solved: picks given, for no town with drawn ones was found in some minutes' search), moved-gates.test.ts (two slides of 20 m for 10).

**The four neighbour folders** (`packages/layout/test/{enceinte,backbone,growth,pipeline}`, once at 10 runs, seed 326566654, S9's): 814 tests, 52 red: the base's 49, and three more. All DECLARED, none mended here (not this item's files):

| test | why it is one of the declared kind |
|---|---|
| `backbone/backbone` 'seed 2: through-roads run to the frame's edge …' | named beforehand by C/README §5: a road that ends less than 1 m from the map's edge, M0-c-03 S7's line |
| `growth/s5ab/growth` 'a destination whose every course meets a standing way … (400 ha, seed 3)' | a town named because it had such a destination; the new roads leave it none |
| `growth/s5cd/seeds` 'seed 2: no stage holds a seed …' | a town named because no main road of its last stage lies clear by 33 m; one now does, by 34 |

**Notes for the session**

* N-s15-1, for M0-c-04 S9: later main roads left `unserved` in S5 rise on relief-3000 from 18 (S9's tree) to 41 of its 15 towns, and at the relief-60 test size from 2 to 8 of 40; flat and river the same. No refusal. The first
  streets now wind through the ground the later ones want; that round's LINE 6 (a road parts out in the open) is the place to look.
* N-s15-2: on the small site 25 of picks.test.ts, two roads that must share one bridge give one gate and a `drop`: all four ranked places stand side by side, so three re-draws change nothing. By the line's words; at the law's own sizes it occurs in none of 1 748 towns.
* N-s15-3: `pinGates` may still move a gate beside a shore up to about 12 m along its edge after the 100 m are read; the least distance in the census is 161 m.
* The hill of 200 m, seed 5, and relief-3000 14 are the session's to look at on the chain's last tree (the line's words).

### The round's gates (this machine; after the last source edit)

`install --frozen-lockfile` 0; `lint` 0 (eslint 1433 files, 0 errors, 0 warnings; probe-red ok, every planted line reported; 9 whole-tree checks); `build` 0. NEAR (`packages/layout/test/siting` with
`packages/tables/test`, full strength, `tools/session/near.sh`, three workers): 35 files, 603 / 603 (`siting/` 331), exit 0, seed 317496452. The scan tests (J812; `one-selection.test.ts` and
`selection.test.ts`) at 1000: 14 / 14. `corepack pnpm scan`: 120 hits, 120 allowed, 0 unreviewed; one comment of `apart.test.ts` was reworded for it after NEAR, and that file and `lint` ran again (5 / 5; 0).
RELATED@1000 is not run by this round's seats (its entry); the four neighbour folders stand above. The census ran on the sources that landed.

## Closing check of hardening round S9 (lane `check/M0-c-01-close-s9`, 2026-12-25) — the two failing lines in the verdict, the notes here

Verdict in `checks/M0-c-01-s9.md` (F1, F2: two promises of the lines without a pin that bites; no source at fault). Stores and
logs: `/home/user/maps-scratch/waves/check-M0-c-01/` (`mut/`, `mutant-table.md`, `census/`, `own.log`, `span.log`, `steady.log`,
`filled.log`, `d07-tree.log`, `d07-mutant.log`; the probes in `probe/`).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s9c-1 | **For the session (the picks).** LINE 2's rule stands as written and its pins bite (mutants B01 – B05 red). The picks are steadier, not steady: flat CITY 1 – 10 with the walled land at 220 and at 222 ha, 22 of 70 picks stand at another bearing by more than 3 degrees (by ordinal), and 18 of 70 gates stand farther than 3 degrees from every gate of the other town. Two causes seen (`steady.log`): 176 to 183 candidates stand in 174 to 183 of the 360 degrees, so about half the degrees hold no candidate, and 7 to 16 of the degrees that hold one differ between the two contours — where the winning degree loses its candidate the pick goes elsewhere (seed 2: the first pick moves by 94 degrees) and every later pick follows it through the gap term; and two gaps nearly as wide are taken in the other order (differences near 90 and 180 degrees by ordinal on seeds 1, 8, 10: the same places, other ordinals). | The session's call whether this is steady enough for what leg 2 builds on; no rule is proposed here. | the chain, or M4 |
| N-s9c-2 | **For the session (a lawful town, our own intermediate, no refusal).** Small river frame (30 ha, 6 ha walled) seed 386: gate 0's route re-enters the stage after its gate, the reroute rung finds no way outside (`reroute`, attempt 1, `to` −1) and the route stays as (5) solved it; the slice reports the rung, S1 to S5 build with no bug. Before the round the town had no reroute (the builder's store). It is the one such town of the 1 000 (seed 923 reroutes and is served), and of the 560 test-size towns read at S3 none has it. §13.2's "roads leaving the walled stage = N" is not held on that slice. | A further re-solve or a typed outcome where the reroute finds none; the seed to M0-c-01 S10 / S11's lists. | the chain, or M4 |
| N-s9c-3 | The census' BEFORE side could not be derived on this container (no tree of the round's base; no git in a seat): the builder's store was read for it. | For the session: a base mirror kept beside a round's build lets the closing check derive both sides. | — |

## Hardening round S11 (lane `build/M0-c-01-fix-s11`, 2026-12-25) — the builder's outcome

The session's round on the character of the land, the third link of the chain that lands as one piece (J848, J878). Choices row C-0604; ledger row
L-1107. Sources read beyond the design, all named by the brief: `F/README.md`, `design-sentences.json`, `CENSUS/results/`, `CENSUS/joint.diff`, `M/README.md`,
`M/cure-clean.diff`, `M/cure-test.diff` and `M/pin.mts.txt` of `docs/validation/spec-river-towns-2026-12-23/`. Mutants ran only in the lane's mirrors; probes, logs and
stores: `/home/user/maps-scratch/waves/build-M0-c-01-s11/`.

### LINE 1 — the land has a grain, and its ground is not equally good: FIXED (DECLARED SHIFT), PINNED

* **land.ts** (`landOf`): the furlongs, their directions, the ground, drawn once from `site.land` in the order the line gives; `buildLattice` multiplies each edge's cost, and each
  long step's, by the factor at its midpoint, and nothing else does. With both strengths 0 it returns null and no stream is opened.
* The factor equals the trial's to the last bit on four sites of 30 to 2 500 ha (`probe/landcmp.mts`). The furlong of a point is looked for two squares each way: a neighbour's point can
  lie 1.20 squares off and one two squares away 1.15.
* **Measured** (flat CITY 1 to 30, the rings drawn; base → tree): length over width of the first wall 1.04 → 1.38, outer roads over 20 degrees off their gate 0 → 3 of 170.
* **ONE PIN DOES NOT HOLD AS WRITTEN: no sector of a first wall without a gate wider than 120 degrees.** It holds for 29 of the 30 towns (110 at most). On flat 3 the
  sector is 183 degrees: its second pick stands 302 m east of the plaza on dear ground, its own radius is 2.94 times as dear a metre as the cheapest way out (2.56 with the
  latter over six directions, as the trial had it), over S15's 2.5, and the road leaves to the west beside the first one. The trial, rebuilt here from `joint.diff` on S9's tree with its
  switches, has the same 183 degrees on the same town, so the line's figure of 111 is of an earlier form. The pin names flat 3 and holds the others to 120 (N-s11-1).

### LINE 2 — courses over twelve directions: FIXED (DECLARED SHIFT), PINNED

* **wide.ts:** the long steps (`Lattice.long`), the least-cost search, the exact cost to go, the course written as short steps, `straighten`. `GateRoute.middles` carries the middle nodes with a
  course through every cut and join. `turnCourse` equals an exhaustive search over (node, direction) states on 60 pairs, every turn from 0 to 120 degrees among them.
* **Who searches so** is as the line says. The way in to a pick is its own search over twelve steps; where that is cut at route.nodes' limit the tree's way stands, so it refuses nothing.
  `resolveOffDecks` drops the long steps and keeps its six.
* **After the move** the slice's lattice is a new object with new points, lengths and bounds, in every field; the field is new too, so the selection remembered for the old one cannot be read
  again. The lattice the routes were solved on is not written.
* `meetsWater` reads a face by its rows, kept by face.
* **Read into the line:** a course that comes over one of its own middle nodes a second time is cut there to a simple path (steep ground alone); a course's bends are measured with its middle nodes
  on their steps' lines, else every turn of 90 degrees would read as a turn-back; the minimum for a triangle is asked on the points as moved so far.
* **Measured:** within 7.5 degrees of the axes, flat CITY 1 to 30: country 0.28, streets 0.30; river 1 to 20: 0.26 and 0.27.
* **On steep ground more legs stand near than after S15:** relief-3000 (17 towns) 32 of 116 gates, 77 m each in the mean (S15: 7 of 105, 50 to 56 m). The guess that two turns of 90 degrees at half
  the price each leave them does not hold: with 90 degrees at the full price only three of the gates of relief-3000 1, 2, 4, 5 and 6 lose theirs. On 4 and 6 the turn search takes 300 to 980 m of near legs a part down to 0 to 120 m
  and one long step of 43 m often stays at four times the price; on 6 the join adds 110 m at one gate. Counted, refused nowhere (N-s11-2).

### LINE 3 — streets that have met stay one: FIXED (DECLARED SHIFT), PINNED

* **join.ts** (`joinCourses`), after `layCourses`: inside, outside, in the land. Over flat CITY 1 to 10 and relief-3000 1 to 3 no pair meets, parts and meets again inside, nor outside. `S3Report.meetAgain`
  still counts whole routes: a pair that is one inside, leaves by two gates and is one again in the land counts there.
* **Read into the line:** the step from one street to one beside it must be open and dry, inside as in the land; a course whose node lies ON the earlier road goes on along it from there, and does not
  look for the farthest node in reach, which could lead round the other side of a long step.
* **S4's own folds** (flat 1 to 20, all with an inward part): 41 of 2 677 m without this line, 41 of 2 207 m with it (S15: 23 of 1 222 m); river 1 to 10: 18 of 1 111 m → 16 of 883 m (S15: 14 of 617 m).

### LINE 4 — four tests: PINNED (no source change)

`shore.test.ts` 'the step of a gate along its edge' (both), `stage-edge.test.ts` 'the pockets it counts …', `selection.test.ts` 'beside the rounding …'. With the land on, the two towns of S9's check no longer
tell the rules apart; on level ground without it they do (filled 1 against 0; nine water nodes), so the tests take the same two towns there.

### LINE 5 — water between two banks of the rounded town: FIXED, PINNED

The working form as given. On this round's base with the line alone: relief-60 CITY 96 and 97 byte-identical, 95 moves. **The refusal itself is no longer there on the base:** since S15's roads relief-60 95 goes through S3, its
selection still leaving four such nodes out (none now). 150 random cases with land bitten out, straight and bent rivers.

### Three things the census and the neighbour folders asked for, beside the lines

* **A road runs straight through its gate** (`straightOn`, course.ts). The first census refused four towns of the small river frame that S15 built (400, 409, 690, 759: `layStrips`): the gate's edge is half of a long
  step, its middle node stays beside the boundary, and the road bends by 60 degrees inside a strip. Where a course goes the way of its gate's edge again within four steps, that step now comes first; its length is
  the same. All four build. It touches the ways through 226 of 350 gates (flat and river 1 to 20, relief-60 1 to 10).
* **No pick inside the plaza** (`pickCandidates`, gates.ts). On dear ground the pick contour of a small town can run past the plaza's own side; a node inside the plaza was then a candidate, no route leads out of it, and the
  town lost a gate (small river 121, 619, 917). Nodes of a reservation are no candidates now. It moves 11 of the 1 000 small river towns (the three have
  their gates again) and none of the other families.

* **A course keeps off the boundary** (`calmCourse`'s `amiss`, `CORRIDOR_NODES` 5, the inner guard of `straightOn`; course.ts). `backbone/backbone.test.ts` run over flat CITY 1 to 70 (its own seeds are four) broke two rules of the design that the
  base keeps on all of them: a way inside a wall strip away from its gate (13, 33) and a way that touches the wall beside its gate (37, 50, 53). The grain leads a road along the edge for up to 400 m. A course with a node beside the boundary beyond the fifth
  from its gate is now laid again as one with near legs is; over flat CITY 1 to 40 five roads had such nodes (2, 6, 13, 32, 33), none has now. And the street INSIDE is not made straight through its gate where that puts more of its nodes beside the
  boundary (50, 53); outside it is, for without it the small river towns 400 and 690 are refused again. **Left: 4 of flat CITY 1 to 190** (37, 78, 117, 129; base 0), N-s11-5.

### The round's mutant table (the lane's mirrors; each source restored from the tree and compared)

| id | the fault | red in |
|---|---|---|
| A1 | 1.5 for S15's 2.5 | land |
| A2 | the grain on the routes and not on T | land |
| A3, A4 | the factor below 1 along the grain; the direction read at the edge | land |
| A5, A5b, A6 | the draw from `route`; the stream shared with the jitter's; a stream opened at both strengths 0 | land |
| A7 – A10 | the ground not read aside; a linear blend; the point's own square alone; no land on the long steps | land |
| B1, B2, B2b, B8 | the lengths, the two bounds left; the field on the old lattice | wide |
| B3, B4, B12 | a long step beside a closed edge, beside a deck; one closed on its other side taken | wide |
| B5, B6, B6b, B15, B22 | the middle node moved where another course bends; the edge read after the move; a node beside the edge moved; no least triangle; folds let through | wide |
| B7, B9, B9b, B10, B11 | six directions in the turn-price search; 90 degrees at the full price, free; the bound beyond 1.15 doubled; the mean factor | wide, course |
| B13, B14, B17, B21 | the deck rule's re-solve over twelve; the way in, the reroute over six; the higher direction of a tie | wide, gates, fwall |
| B18, B19, B20 | no straight way through the gate; two steps for four; its new edges not asked | course |
| C1, C2, C9, C10, C11, C12 | the join in the land left out; from the gate's first node; 60 m in the code; the nearest node along; over a deck; a node twice | join |
| C3, C4, C5, C7, C8, C13, C14 | searched from the plaza; the attach point left; the outside rule inside; the node farthest from the plaza; beside at any place; the middle nodes left; the list's order | join |
| C6 | the outside rule left out | join |
| D1, D2, D3, D4 | LINE 4's four | shore, stage-edge, selection |
| E1 – E4 | LINE 5's four | rounded |
| F1, F5, F6 | the nodes beside the boundary not asked, not compared, no fault of their own | course |
| F2 | a corridor of 20 nodes | course |
| F3, F4 | the street inside made straight along the wall; the road outside not made straight where it stands beside it | course |
| P1 | a pick inside the plaza | picks |

64 of 65 red. B16 (a long step's own cost asks about water and reservations too) changes no byte: with the four edges about it open and dry neither can meet it. B12 and C11 survived the first run; a case was added for each.

### Census, behaviour, notes

**Refusals (J264 (4), N-58), S1 to S5 but where S3 is named.** BEFORE is S15's census-after (four towns derived again on the base: same digests).

| family | towns | before | after |
|---|---|---|---|
| CITY: flat and river 1 – 20, 101, 202, 303; relief-60 and relief-3000 1 – 15; relief-60 `coarse` 197, 239 | 78 | 0 | 1 (relief-3000 10, S5) |
| 220 ha walled in 240 ha (1 – 30), 300 and 400 ha (1 – 20 each) | 70 | 0 | 1 (240 ha 15, S5) |
| relief-60 at the test size, 1 – 40; 41 – 300 at S3 | 300 | 2 (12, 23) | 0 |
| river at the test size, 1 – 300, S3 | 300 | 1 (149) | 0 |
| the small river frame, 1 – 1 000, S3 | 1 000 | 0 | 1 (242) |

**3 → 3.** The three declared ones build. **THREE NEW ONES ARE NOT MENDED HERE**, all LAWFUL input, OUR OWN INTERMEDIATE, MAKE-IT-SUCCEED, each inside a file of another item:

* small river 242, S3, `layStrips` 'a side's lines closed no strip face — the outer side': the street inside passes 7 m from the wall that the trace pulled 22 m in; its corridor meets the trace a second time and the outer line's
  end at the gate is closed on the wrong one of two corridors. With two gates one such end opens the whole outer side. It built in the first census with a bend at its gate (M0-c-02).
* relief-3000 10, S5, stage 2: 'the inserted trace departs from its boundary by more than 4000 cm from 14777,79565' (M0-c-02's trace, M0-c-04 S9 LINE 5).
* flat 240 ha 15, S5: 'the trace crosses the core after the re-offset and union-simplify rungs …; the later rungs are notBuilt('M1')': stage 2's edge is not rounded before M0-c-04 S9.

**The five towns of the hunt:** river 190 and 413, relief-3000 27 and 96 build to S5; **river 239 is refused at S3**, 'band: the trace departs from its boundary by more than 4000 cm on 3 side(s), first from 15632,5049' (Q317).

**Gates and roads:** relief-3000 loses three gates over 17 towns (F-WALL's twins; S15 none), 65 reroutes and 24 re-draws (S15 one each); every other family keeps all. Later main roads `unserved` in S5: flat 0 → 1, 240 ha 1 → 10,
river 1 → 11, relief-60 1 → 16, relief-3000 41 → 65 (N-s15-1's kind, M0-c-04 S9).

The table is of the last sources: every CITY family and frame of 240 to 400 ha derived again to S5 (`census-5`), every family at S3 (`census-3`, 1 996 towns).

**CITY towns no census had: relief-60 16 to 100, river and flat 21 to 100, S3 (245 towns): 0 → 1.** Relief-60 84 is refused, 'water: the trace's side 9225,57691 → 1871,63771 lies over water …': the kind of N-s9-1 (a chord settled onto the wrong bank),
and it builds S1 to S5 with that round's proof change in a mirror (M0-c-02 S8 LINE 1). Three gates are dropped there (one on relief-60, two on river).

**Stage times** (S3 alone, a process a run, quiet machine, three runs; base → tree, s): flat 1 1.9 → 1.9, river 16 2.0 → 2.5 (the bar: plus 1 and plus 2); relief-60 2 4.3 → 3.7; relief-3000 1 12.9 → 25.8, all of it in the commit of the strips.

**DECLARED SHIFT:** every town's roads, T, first wall and all after it. Recorded again: 23 digests of `shore.test.ts`, eight of `decks.test.ts`, three of `course.test.ts`; two new in `land.test.ts`. API: no index export added, removed or renamed;
`Lattice` gains `long`, `GateRoute` `middles`, both read by `src/siting/` alone.

**Promises stated anew:** the tests that measure on level or made ground run with the land's two strengths 0. What a test derives again of T, the selection or the routes it derives on the lattice before the move (`support.ts` `unlaid`, `solvedField`), and it judges the
searches against the kernel's own over a graph of twelve steps (`twelve`). New towns for old premises: fwall 7, 10, 19 and small site 1; radius and course 9; decks river 900 ha 290 for CITY 62; shore small site 16; span-water seed 4; clear 118 and the list of 11.

**The four neighbour folders** (`packages/layout/test/{enceinte,backbone,growth,pipeline}`, once at 10 runs, seed 326566654): 838 tests, 72 red: 43 of S15's 52 and 29 more. All DECLARED but where a note above takes them up, none mended here (not this item's files). What is new against S15's
and the base's:

| test | why it is one of the declared kind |
|---|---|
| `backbone/backbone` 'through-roads run to the frame's edge …', seeds 3 and 5 | the test holds a road within 2 degrees of its gate's bearing: a premise of straight roads. LINE 1 lets a road stand up to 20 degrees off (17 of flat CITY 1 to 20; base 6) |
| `backbone/backbone` 'junctions …' and '§13.2 …', seed 2 | N-s11-7; the base breaks both on other seeds (5, 6, 7, 13, …) |
| `backbone/backbone` 'junctions …', seed 5 | a town named because it had a junction with no through pair |
| `backbone/frame` 3418200249, 3535584350; `backbone/water` seeds 1, 2 (three) | towns named for a road over a certain bridge, to the west rim, or into a made pocket; the roads now go elsewhere |
| `backbone/route` 'a crossing … is kept …', 'two rivers …' | a made pair of rivers whose square bridge a straight course reaches at a usable angle; the made site has the land, and its course bends there |
| `backbone/graph` 'any two simple lattice courses …' | red on the round's base too at 10 runs: its count of what it met |
| `enceinte/strips` 'each strip is one L1 face …', seeds 3 and 5 | the test's own 2 cm: a corner of a strip's line stands 8.03 and 8.08 m from the wall for 8.02. The base passes them on other seeds (5 of the small sites 1 to 40, up to 8.06 m; now 15, up to 8.14 m): the wall has more corners |
| `growth/s5ab/bar-1` to `bar-5`, `growth` (three), `resettle` (two) | they compute T again from `slice.routes`; T's roads are `solvedRoutes` (C-0603 (4)), and on level ground the two differ since this round. With `solvedRoutes` in a mirror `resettle`, `bar-1`, `bar-3` and those of `growth` pass, and what is left of `bar-2`, `bar-4`, `bar-5` is N-s11-6 |
| `growth/s5ab/held` relief-60 84 at CITY | S3 refuses it: 'water: the trace's side 9225,57691 → 1871,63771 lies over water …', N-s9-1's kind (a chord settled onto the wrong bank). Proved in a mirror: with `bankRoute` taking only a pair whose settled chord keeps both ends, as M0-c-02 S8 will, it builds S1 to S5 |
| `growth/s5cd/draws` seeds 2 and 4, `seeds` seed 6 | towns named because their stages hold seeds, or none |

**Notes for the session**

* N-s11-1: the 120 degrees of LINE 1 and flat 3, above. A cure would be another factor than 2.5 or a rule of its own for a road that leaves by the far side of the town; neither is this round's.
* N-s11-2: the legs one step apart on steep ground, above. What leaves them is measured in part only; dearer turns of 90 degrees are not the cure.
* N-s11-3: a pond smaller than the space between four short edges (about 15 m) would not be seen by a long step. No site of the families has one.
* N-s11-5, for M0-c-02 S10: on 4 of 190 flat CITY towns a way still touches the wall (37, 78, 117) or a strip line (129) at one point 2 to 23 m from its gate: the gate's edge crosses the boundary at a flat angle, and the line, pulled up to a few metres off the
  boundary, runs over the street's next node. As with small river 242, the trace does not know the streets' nodes. No refusal; the road's own gate stays the only one.
* N-s11-6, for M0-c-04 S9: growth over flat CITY 1 to 100 leaves one or two main roads of stage 3 `unserved` on seven towns (22, 37, 65, 76, 81, 92, 100; base none), N-s15-1's kind, and on 92 the length N_k reads (6.92 km) is not that of the boundary as pinned (6.53 km).
* N-s11-7, for M0-c-03 S7: over flat CITY 1 to 70 streets run nearer than their separation for more than one step on 15 towns (base 13), up to 107 m (base 52), and on 4 (base 1) a vertex where three ways meet is no T, X or Y of the network (counted before the last edit of course.ts). Both are what S4's folds leave.
* N-s11-4, for M0-c-04 S9 LINE 6: `calmCourse` and `turnCourse` keep their arguments (`calmCourse` has two more, `middles` and `amiss`, both optional) and return `middles` too; `leastCourse`, `shutAt` and `leastPerCm` (wide.ts) are the search without a price; a course laid on the slice's lattice may take its long steps, whose
  middle nodes S5b lays in its own line.

### The round's gates (this machine; after the last source edit)

`install --frozen-lockfile` 0; `lint` 0; `build` 0 (it found three type errors in `join.test.ts` that `tsc -p packages/layout` does not see; mended). NEAR (`packages/layout/test/siting` with `packages/tables/test`, full strength,
`tools/session/near.sh`, three workers, seed 804886497): 38 files, 653 cases (`siting/` 381), 648 green and five at vitest's 5 000 ms on a machine that ran the census beside it; they have limits of their own now, and their files and `rounded.test.ts` ran again
alone, 72 / 72. The scan tests (J812; `one-selection.test.ts` and `selection.test.ts`) at 1000: 15 / 15. `corepack pnpm scan`: 120 hits, 120 allowed, 0 unreviewed (comments of `join.ts` and `land.ts` reworded for it after NEAR). RELATED@1000 is not run by this round's
seats (its entry).

## Closing check of hardening round S15 (lane `check/M0-c-01-close-s15`, 2026-12-25) — one failing line in the verdict, the notes here

Verdict in `checks/M0-c-01-s15.md` (F1, TEST ALONE: LINE 1's `<=` in `coincidence`, "a cell of 0 is today's rule", has no pin; mutant M12
survives the whole siting folder; no source at fault). Stores and logs: `/home/user/maps-scratch/waves/check-M0-c-01/` (`mut/`, `after/`,
`cs/`, `own/`, `s95-base/`, `s95-tree/`; the probes in `probe/`).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s15c-1 | The pin 'flat CITY 1 to 10: at most 12 of 70 outer courses within 5 degrees of an axis' counts where the picks stand, not what the roads do: on seeds 11 – 20 of the same fixture 20 of 70 lie so, each within 0.8 degrees of its own radius (the first four picks of a town stand 90 degrees apart: a town gives none or three to four). Seeds 1 – 10: 8; 21 – 50: 24 of 210; 1 – 50: 52 of 350 against 39 for an even spread. | Pin the gap between a course's bearing and its pick's radius (where 500 m of open ground lie ahead) beside the count, or widen the count to 50 towns. | M4 |
| N-s15c-2 | **For the session (a lawful town one gate short, no refusal).** Relief-3000 CITY seed 22: pick 6 is re-drawn three times against gate 0 and dropped (`redraw` ×3, `drop`); 6 gates of 7, S1 to S5 build, S5 leaves 4 main roads `unserved` in its last stage. By LINE 1's words. The builder's census of 1 748 towns held no drop. | The seed to M0-c-04 S9's list (the later stage lays the road the first lacks). | the chain |
| N-s15c-3 | Small river frame seed 386 (N-s9c-2) is as it was: `reroute` to −1, the route as (5) solved it comes back into the stage after its gate; it has no bend, so it is not laid again. LINE 2's "crosses the edge once, at its gate" does not hold on that one slice, nor did it before the round. | With N-s9c-2. | the chain, or M4 |
| N-s15c-4 | **For M0-c-04 S9.** LINE 2's clause on `test/growth/s5ab/checks.ts` (its two 'T differs from a full recompute' read `solvedRoutes` until LINE 7) is not built — not this item's file — and the builder's notes do not name it. Lines 55 and 194 read `slice.routes`. No test is red by it at the strengths run (the growth tests stand on flat towns); on a town with a street laid again (58 of 628 census towns) `violations` would report it. | M0-c-04 S9 LINE 7 lays the two lists. | the chain |
| N-s15c-5 | **For the session (Q316).** Relief-60 `default` 95 at CITY builds on this round's tree (S1 to S5, 7 gates, no rung) and is refused at S3 (`E_SELF_INTERSECT`, F-WALL) on the base's layout sources: the gates moved, the knot of the edge is not met there any more and is not mended. | M0-c-01 S11 needs another town for its pin, or this one on the base's gates. | the chain |

## Closing check of hardening round S11 (lane `check/M0-c-01-close-s11`, 2026-12-25) — the two failing lines in the verdict, the notes here

Verdict in `checks/M0-c-01-s11.md` (F1, F2: two promises of LINE 3 without a pin that bites; no source at fault). Stores and logs:
`/home/user/maps-scratch/waves/check-M0-c-01/` (`plan.md`, `gates/`, `near/`, `mut/`, `mutant-table.md`, `census/`, `probe/`, `probe2/`).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s11c-1 | **SEAM FINDING, for the session (M0-c-03 S7, M0-c-04 S9 LINE 6).** After `straighten` (wide.ts) the slice's lattice can hold a short edge at a moved middle node that is open by its weight while its line, as moved, meets water off a deck or the plaza's ring: `edgeCost` on the new points would close it. A middle node moves about 12 m onto its step's line and the weights stay as priced, as LINE 2 words it; the five exceptions of the move ask nothing about the other four edges at the node. Counted on the check's census (`census/*/*/*.json`, `inv.openOverWater`): 6 of 812 towns, one edge each — river CITY 18 (8.8 m of a 34 m edge over water), relief-60 CITY 9 (8.8 m), 15 (4.6 m, both nodes the town's), 88 (13.9 m), river at the test size 130 (9 cm), small river 631 (the plaza's ring); 0 of the 83 towns of the check's own, 0 of the flat ones. No committed route of S3 lies on such an edge in any of the 812; no long step's line is shut (0 of 2.2 million over ten river towns, `probe2/long-*.json`); all six towns build S1 to S5 with no bug and no refusal (`probe2/*.json`). S4 (`overWater`, `partMeetsWater`) and S5b (its obstacle list) test water on their own lines, so a search that took the edge would end typed (a rung, `unserved` or a refusal), not as a road over water. The source is as the line words it: no failing line. | In `straighten`: a node stays where an open edge at its new place would meet water off a deck or a reservation (the lattice's own rule, read by rows as `edgeCost` reads it), with a pin on river CITY 18 and relief-60 CITY 88; or the session rules that a reader of the slice's lattice asks the line itself. Until then a search over the slice's lattice does not read 'open by weight' as 'clear of water' at a moved node. | the chain (before M0-c-04 S9 LINE 6 lands), or M4 |
| N-s11c-2 | **For the session (a lawful town, our own intermediate, no refusal): N-s9c-2's kind stands, at another seed.** Small river frame (30 ha, 6 ha walled) seed 670: gate 1's route leaves by its gate, comes back into the stage for three nodes (dry land, about 70 m) and leaves again; the reroute rung finds no way outside (`reroute`, attempt 1, `to` −1) and the route stays; the slice reports the rung, S1 to S5 build with no bug (`probe2/smallriver-670.json`). It is the one such town of the builder's 1 995 at S3 (its store, read; seed 386 of S9's check has none now) and of this check's 812; `joinCourses`' premise 'each crosses the boundary once, at its gate' and §13.2's 'roads leaving the walled stage = N' are not held on that slice. The rung is written before `finish`: the course is the solve's, not the join's. | As N-s9c-2: a further re-solve or a typed outcome where the reroute finds none. | the chain, or M4 |
| N-s11c-3 | The BEFORE side was not derived (no tree of the round's base on this container, no git in a seat): the census' before column, 'both strengths 0 give the bytes of the tree without LINE 1', 'relief-60 CITY 96 and 97 byte-identical' and the stage times are the builder's, read and PLAUSIBLE; `land.test.ts` holds the first by every open edge costing `edgeCost` alone, no stream opened, and two digests that the builder recorded on this round's tree with the two factors of `buildLattice` taken out. No timing was taken (this is not the timing reference). | As N-s9c-3: a base mirror kept beside a round's build. | — |
| N-s11c-4 | Mutants of this check that fall to another test than their sentence's own under `--bail=1`: L3a (the join in the land left out) and L3b (from the gate's first node) are red first in 'outside: … it takes the earlier one's way between the first and the last node they share'; the pins of 'in the land' were not run against them alone. | None asked: the builder's C1 and C2 are the same two. | — |

## Hardening round S18 (lane `build/M0-c-01-fix-s18`, 2026-12-25) — the builder's outcome

The session's round on walls at rivers (queue rows Q339 and Q349, ledger rows J896 and J897), the first of three: each town has one limit, and a river at least so wide stops its walls. Choices row C-0800; ledger
row L-1350. Read beyond the design, all named by the round's entry: `docs/validation/walls-at-rivers-2026-12-25/README.md` (the section 'The trial') and `probe/trial-form.diff`, and the list of the base's own reds,
`docs/validation/ribbon-switch-2026-12-25/reds-j2-final.txt`. Probes, stores and logs: `/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/`; mutants ran in the lane's mirrors alone.

### LINE 1 — one limit a town, one draw for what lies between two walls: FIXED, PINNED

`drawRings` takes five uniforms; the pair of `gateLaw.riverLimitM` is its optional third argument. `Site.land` has `riverLimitM` and `between`, the town's own draw wherever the given walls do not name them. The three older numbers of
seeds 1 to 60 are those of the base by digest (`rings.test.ts`); each of the five is read there against the stream itself.

### LINE 2 — which rivers bound the town, and its own bank: FIXED (DECLARED SHIFT), PINNED

* **siting/bank.ts** (`bankOf`, once a slice). `S3Slice.bank`, `S3Slice.bankLater`, `S3Report.river`. The report is absent on a site without water; the tests' digest of a slice leaves it out.
* **Read into the line:** a face whose decks the plaza cannot reach at all counts as one with no deck; a pocket of the level set that no road leads to (T infinite) is no piece beyond a river that has a deck; a town whose FIRST
  stage has no wall is bounded by none (no M0 regime gives one).
* **A river that ends inside the map** (made water alone; every river of M0's own runs from rim to rim) does not part the banks: both sides are the plaza's own, no piece lies beyond, and a wall that comes to it stops at it. The line
  words `own` so. The test site of `enceinte/water.test.ts` was such a river and runs out of the frame now (N-s18-1).

### LINE 3 — a walled stage on its own bank behind a strip of quay: FIXED (DECLARED SHIFT), PINNED

* `walledView` gives `room`, the closed nodes as water and the river's edges shut; the level set and the rounding read it by one predicate, `isClosed` (rounded.ts). Measured on the made river: 30 m at the middle, 185 m
  with town between, nine points in ten within a metre of it, on eight seeds of eight.
* The line at a rim node beyond the quay is the lesser of the frame's place and the room's end.
* On the towns censused the committed wall never stands nearer than 15.0 m to a bounding river; the edge itself comes to 12.0 m at one place of relief-60 23 at 45 m (a sharp bend, cut by the smoothing).

### LINE 4 — the gates by the river and the bridge's: FIXED (DECLARED SHIFT), PINNED

* `frontShare`, `gatesByWater`, `pickCandidates` (`cornerCm`), `gatePicks` (`made`), `landLattice`, `bridgeOf`. `layCourses` and `joinCourses` run on the land's lattice too, so that no course laid again or joined runs on the quay.
* `bridgeOf` asks S4's own functions for the approaches (`crossingsOf`, `approachUsable`), on the points as found and as `straighten` will lay them, **and one law more of S4's**: from the deck's end to the dry node beside it the road
  meets no water (`meetsWaterOff`). Without it river CITY 151 had a bridge gate whose road S4 gave up as wet.
* **ONE PIN AT ITS EDGE.** "No gate of the first wall but the bridge's nearer than 100 m to the front" holds on S3's slice of river CITY 25 at 60 m (100.8 m); once the wall's course has slid the gates it is 93 m there, and on river 20 at
  45 m 90 m on S3's slice. The rule is on the picks, which keep 100 m of room everywhere; the test holds the gates to 90 m.
* **Where the front is the last wall's alone, one front node a deck is tried, as the line says, and it finds few:** in M0's own place 6 of 49 bounded CITY towns have no bridge gate (river 127, 151, relief-60 9, 13, 16, 83; on 13 the first
  wall alone is bounded and its front is empty). Six front nodes would find relief-60 9 one (N-s18-2).

### LINE 5 — the approach read over the whole road: FIXED (DECLARED SHIFT at S4), PINNED

* `LadderOptions.lead`, handed by `outwardCourse` to every rung and target and read by `simple`; the held stretch ends at the dry node before the first deck beyond the gate.
* **Built beside the line, for the same end: a deck that begins on the gate's own edge.** The course of a wall that stands 15 m from the bank slides the bridge's gate past the last dry node (river CITY 25 with a limit of 15, centre moved: node at 15.9 m,
  wall at 15.0 m). The dry node before the deck is then INSIDE the gate, the part beyond began in the river, and S4 gave it up. The outward part now goes from the gate to the deck's end and over, where S4's approach law allows it.
* **The whole road is stricter too.** Of 688 censused towns with no bounding river eight lose a bridge at S4 whose approach, read back through the gate, lies inside a turning circle: river CITY 59, relief-60 38, small river 6, 22, 45, 53, 105 and
  145. Each road is laid all the same, along its own bank. No part committed before is given up, in any town.

### LINE 6 — the wall's course keeps off the bank: FIXED, PINNED

`CourseInput.apart`, `nearnessOf`, `withoutFingers` (course.ts), `courseInputOf` (commit.ts). A finger is told by the measure `selfTouches` has, two sides within 26 cm. The pin's finger with a gate at its tip is 120 m long: at 90 m the
course with that gate touches nothing. The eighty nudged courses are held by ten digests of the base's.

### LINE 7 — a moved node's open edges: FIXED (DECLARED SHIFT), PINNED

Of the six towns the closing check of S11 names, one still has such an edge on this round's base (relief-60 15); the tables have moved since. Looked for on the base: river CITY 11, 25 and 59, relief-60 11, 15, 34 and 64, the test size's 2, 72 and
387, one or two edges each. All are clear now, and the pin names nine of them beside the check's six.

### The refusal census (J264; S1 to S4, base → tree, 860 towns)

| family | towns | refused | bounded by a river | with a bridge gate | S4 parts unserved in the bounded ones | S3 byte-identical elsewhere |
|---|---|---|---|---|---|---|
| river CITY 1 – 200 | 200 | 0 → 0 | 24 | 22 | 11 → 0 | 176 of 176 |
| relief-60 CITY 1 – 120 | 120 | 0 → 0 | 25 | 21 | 16 → 0 | 95 of 95 |
| flat CITY 1 – 20 | 20 | 0 → 0 | – | – | – | 20 of 20 |
| river, 400 ha, 1 – 150 | 150 | 0 → 0 | 19 | 16 | 2 → 0 | 131 of 131 |
| river, 30 ha, 1 – 150 | 150 | 0 → 0 | 25 | 7 | 0 → 0 | 125 of 125 |
| river CITY 1 – 40, centre 60 to 300 m from the bank, at 25, 45, 60, 110 m | 160 | 5 → 0 | 53 | 53 | 41 → 0 | 107 of 107 |
| relief-60 CITY 1 – 30, so, at 45 and 110 m | 60 | 5 → 1 | 26 | 26 | 25 → 0 | 34 of 34 |

The one left, relief-60 25 at 110 m, has its plaza too near the river for a wall between (`near`) and is refused as before: LAWFUL, MAKE-IT-SUCCEED, by the centre's place (M1). In every bounded town no node of the first stage stands beyond the river, no
point of its line or wall lies over it, no land road crosses it or runs on its quay, and each bridge gate's road holds its span at S4. Seven of the 172 fall back from the course to the trace (small river 9, 27, 35, 46, 114, 400 ha 6, relief-60 20 at
110 m; base: none of them), each at 15 m from the bank or more (N-s18-3).

### The tests that move with the shift

**The six neighbour folders at ten draws** (seed 779804154, `near10/`, 135 files, in a copy of the tree): 177 red, 173 of them the base's own. The four new ones: `backbone/frame.test.ts` 22 (its road loses the bridge by LINE 5; small river 100 now),
`backbone/water.test.ts` seed 2 (its U-shaped river stopped the town; 24 ha now) and `growth/s5ab/stage1.test.ts` 'with a river band given' (the band ran out inside the map) are put right and green; **`backbone/outward.test.ts` 'river CITY 9 …' is
named and not edited** (M0-c-03 S7's town: its river bounds it now, `piece`, and its one road over the river is the bridge's, held; the session chooses a town whose bridge is too tight). Five of the base's reds are green.

**NEAR at full strength** (seed 460932783, `nearfull/`: `test/siting` whole, seven files of `test/backbone`, seven of `test/enceinte`, 42 files): 576 green, 105 red: 104 of the base's list and `outward` CITY 9. The tests that read sources, at 1000: 2 of 2.

**Tests of made sites put right here**, each by naming that no river stops its walls, by one wall in place of two, or by a river that runs out of the frame: siting `support` (`smallSite`), `apart`, `course` 'beside a river …', `picks` seed 21, `span-water`,
`stage-edge` (the new cell), `rings`, `wide`; backbone `support` (`smallSite`), `frame`, `water`; enceinte `support` (`RIVER`, `riverCommitted`), `bend` (45 ha for 30); growth `s5ab/stage1`.

**The base's own reds that fail on another figure now, each because a river or pond bounds its town:** siting `shore` (the five river sites and 'a dry gate on a deck edge'), `picks` 'a gate on a deck edge whose point is dry', `levelset` 'spans a river',
`selection` 'beside the rounding …', `decks` (four small river frames), `rounded` relief-60 95, `stage-edge` river 9 and 23, relief-60 1 and 12; backbone `spines` small river 9, `frame` 3535584350 (LINE 5); enceinte `banks` relief-60 121, `laid` river 13;
growth `held` relief-60 156, `later-towns` river 9; pipeline `run` seed 5; districts `integration` river 2. They wait for the session's choice of towns with the others.

### The round's mutant table

Each ran on the pins of its line (`bank`, `rings`, `wide`, `course`, `bridge` `.test.ts`, `--bail=1`, one worker) in the lane's mirrors, each source restored from the tree and compared: 63 mutants, 62 red, one alive. Nine lived through the first
pass (L2m a fault that changed nothing, put right; L3h, L3j, L4j, L4k, L4l, L4n, L6a, L6d); their pins were added and they are red now.

| id | the fault | first red in |
|---|---|---|
| L1a | the fourth number drawn before the third | `rings`: the limit from which a river stops the walls, and whether town stands between two walls… |
| L1b | u in place of u squared | `rings`: the limit from which a river stops the walls, and whether town stands between two walls… |
| L1c | the limit drawn only where the rings are | `rings`: is the town's own whatever its size and its frame, and the run's as the bare fixture's… |
| L1d | the fifth number drawn before the fourth | `rings`: the limit from which a river stops the walls, and whether town stands between two walls… |
| L2a | the narrowest deck's width for the river's | `bank`: it is as wide as the deck the town reaches first, and that one width holds for all of it… |
| L2b | the limit read as 'more than' | `bank`: a river as wide as the limit bounds, one a centimetre under it does not… |
| L2c | 'wet' asked of the nodes | `bank`: the plaza's own bank: no node beyond, though an edge spans a river of 18 m from dry node… |
| L2d | a face with no deck taken for a brook | `bank`: one no deck leads over is wider than any limit… |
| L2e | the plaza's room not asked | `bank`: 38 m between plaza and bank for the quay and the wall: at 37 m the river is crossed, at… |
| L2f | the reach not asked | `bank`: one the last wall does not come to bounds nothing: the town as with no limit at all, its… |
| L2g | the hectares asked and not the depth | `bank`: or where all of it lies within 100 m of the river, however long it is… |
| L2h | the depth asked and not the hectares | `bank`: a river of 20 m under a limit of 40: crossed where the town holds land beyond, bounding… |
| L2j | a river that bounds the first wall alone left out of its bank | `bank`: relief-60 CITY 20 with a limit of 40: it bounds the first wall alone, behind 30 m of qua… |
| L2k | the first wall's own river kept off by the stage's quay | `bank`: the room of a node: its distance less the quay on its own bank, less than none in the ri… |
| L2l | the reserved nodes not of the own bank | `bank`: one the last wall does not come to bounds nothing: the town as with no limit at all, its… |
| L2m | the distance grid stops a square early | `bank`: each distance to a bank is exact up to 300 m and Infinity beyond, and read again for the… |
| L3a | the closed ground left as land the rounding counts as not chosen | `bank`: the room of a node: its distance less the quay on its own bank, less than none in the ri… |
| L3b | closed nodes joined by the rounding (the water of the hairpin) | `bank`: relief-60 CITY 20 with a limit of 40: it bounds the first wall alone, behind 30 m of qua… |
| L3c | the crossing at the share alone | `bank`: relief-60 CITY 20 with a limit of 40: it bounds the first wall alone, behind 30 m of qua… |
| L3d | the open field handed to the level set at the end | `bank`: relief-60 CITY 20 with a limit of 40: it bounds the first wall alone, behind 30 m of qua… |
| L3e | the plaza's nodes closed | `bank`: with the centre 80 m from the bank the plaza stands inside and clear, the line nearer th… |
| L3f | the distances not read again on the moved points | `bank`: the slice hands on T over every deck as its own field, and the walled one with its level… |
| L3g | the room for the town between not asked | `bank`: two walls: 185 m where town is to stand between them, 30 m where not, or where the plaza… |
| L3h | closed nodes stay chosen where the plaza's triangles hold them | `bank`: no closed node is chosen, whatever reached it: not by a ring the stage keeps clear that… |
| L3i | the spread over water passes the river to a brook beyond | `bank`: a brook beyond the river is never reached, though the pick contour is not rounded… |
| L3j | a closed node held, or read as water | `bank`: in the rounding a closed node keeps its plain land share, held or not, though a brook ru… |
| L3k | one quay for every wall | `bank`: two walls: 185 m where town is to stand between them, 30 m where not, or where the plaza… |
| L3l | the pick contour over every deck | `bank`: a brook beyond the river is never reached, though the pick contour is not rounded… |
| L4a | the front's nodes left to the picks | `bank`: no land pick within 100 m of the river's line where another place is left; in a town all… |
| L4b | the corner's 100 m left out | `bank`: fewer gates where a tenth of the edge runs along the water: of those above two a quarter… |
| L4c | the corner kept where nothing else is left | `bank`: no land pick within 100 m of the river's line where another place is left; in a town all… |
| L4d | the reduction applied to a requested N | `bank`: fewer gates where a tenth of the edge runs along the water: of those above two a quarter… |
| L4e | the bridge counted beside N | `bank`: fewer gates where a tenth of the edge runs along the water: of those above two a quarter… |
| L4f | the land roads on the open lattice | `bank`: river CITY 190 with a limit of 15, its first wall far from the river: gate 0 leads over… |
| L4g | the reach asked of the far end | `bank`: fewer gates where a tenth of the edge runs along the water: of those above two a quarter… |
| L4h | the first wall's front alone | `bank`: river CITY 190 with a limit of 15, its first wall far from the river: gate 0 leads over… |
| L4i | the approach not asked | `bank`: river CITY 84 and 9 and relief-60 CITY 9 with a limit of 40, in M0's own place: the rive… |
| L4r | the shore beside the deck's ends not asked | `bank`: river CITY 151: a deck whose dry node on the far bank lies round a corner of the shore i… |
| L4j | the bridge's course laid again by layCourses | `bank`: river CITY 84 and 9 and relief-60 CITY 9 with a limit of 40, in M0's own place: the rive… |
| L4k | a land road joined to the bridge's | `bank`: river CITY 84 and 9 and relief-60 CITY 9 with a limit of 40, in M0's own place: the rive… |
| L4l | no node barred at a deck | `bank`: the nodes about a deck that no approach may pass are kept off from the start: two towns… |
| L4m | the picks do not see the bridge's | `bank`: the picks count from the bridge's and draw what they draw without it… |
| L4n | the pick of the last wall's bridge left at the river | `bank`: river CITY 190 with a limit of 15, its first wall far from the river: gate 0 leads over… |
| L4o | a bridge asked though the picks are given | `bank`: with picks given no bridge is asked for… |
| L4p | the river crossed beside any deck | ALIVE: see below |
| L4q | the front's tenth read as more than | `bank`: fewer gates where a tenth of the edge runs along the water: of those above two a quarter… |
| L5a | the lead without the gate's own nodes | `bridge`: seed 5, a deck of 45 m: the outward way holds the span, the bridge is built, no part is… |
| L5b | the crossing's index not moved | `bridge`: seed 1, a deck of 45 m: the outward way holds the span, the bridge is built, no part is… |
| L5c | the held stretch ends on the deck | `bridge`: seed 1, a deck of 110 m: the outward way holds the span, the bridge is built, no part is… |
| L5d | a deck that begins on the gate's own edge | `bridge`: a gate the wall's course has slid onto the lattice edge the deck begins on: the road goe… |
| L5e | no lead handed | `bridge`: seed 1, a deck of 45 m: the outward way holds the span, the bridge is built, no part is… |
| L6a | the finger's longer way dropped | `course`: a finger of the edge narrower than two sides falls out at its neck, every gate on the li… |
| L6b | the law asked in the pull alone | `course`: an edge that stands nearer than asked: the wall keeps what the edge keeps, less half a m… |
| L6c | asked at the wall's points and not of its sides | `course`: an edge 30 m behind a waving bank: 15 m at the least, on level ground and on ground that… |
| L6d | the edge's own distance not read | `course`: an edge that stands nearer than asked: the wall keeps what the edge keeps, less half a m… |
| L6e | a finger with a gate on it dropped | `course`: a finger of the edge narrower than two sides falls out at its neck, every gate on the li… |
| L6f | a finger dropped though no line is named | `course`: a finger of the edge narrower than two sides falls out at its neck, every gate on the li… |
| L6g | one clearance for every wall | `bank`: 15 m from the bank for the last wall and for one whose line the next shares; 180 m where… |
| L6h | the law asked in the cut alone | `course`: an edge 30 m behind a waving bank: 15 m at the least, on level ground and on ground that… |
| L7a | the water alone asked, not the reservation | `wide`: a middle node stays where an open edge would then meet water off a deck, or a reservatio… |
| L7b | every edge asked, the closed ones too | `wide`: a middle node stays where an open edge would then meet water off a deck, or a reservatio… |
| L7c | the neighbour's place before the move read | `wide`: a middle node stays where an open edge would then meet water off a deck, or a reservatio… |
| L7d | the rule left out | `wide`: a middle node stays where an open edge would then meet water off a deck, or a reservatio… |

* **L4p, alive:** the way from the front node to the far one may then take another deck near by. It leads S4 to a lawful bridge all the same and the report names the deck the road takes (`deckTaken`), so no law is broken; on the towns tried
  it moves the gate by the distance of the two decks at most.

### Notes

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s18-1 | A river or pond with a deck that ends inside the map leaves its far bank the plaza's own by the walk round its end, so `piece` reads nothing beyond and the wall stops at it, whatever land it would take there. No river of M0's own does so. | The piece read as the land the stage loses with the face shut, when M1 draws ponds with bridges or rivers with a source on the map. | M1 |
| N-s18-2 | Where only the last wall comes to the river, one front node a deck is tried for the bridge's way; relief-60 CITY 9 would have a gate with six. A town without one has its N land gates and crosses by S5b's roads. | Six there too, if M0-c-04 S14's towns miss the bridge. | the chain |
| N-s18-3 | On frames of 30 ha the bridge's gate and a land gate stand 100 m apart on a wall of 60 m radius, and in seven towns the course is refused beside the bridge's gate ('the street of gate 0 does not cross the line at its own gate' five times, a gate's angle and a strip once each); the trace stands in its place and holds. | With the course's next round. | M0's hardening |
| N-s18-4 | A pond with no deck bounds a town however small it is, as LINE 2 words it: 30 m of quay about a pool of a few square metres. M0 draws none; the hand-laid ponds of `shore.test.ts` are such, and with their towns' old walls (two, a growth of 1.6) three more of its cases would turn red. | A least size for a water that stops a wall, when M1 draws ponds; or the shore tests' ponds with a rule of their own. | M1 |
| N-s18-5 | Where the edge turns from the land to the quay it can turn by more than 60 degrees over arms of 25 m: 71 on river CITY 23, 94 on relief-60 12 (`stage-edge.test.ts`'s bound for a rounded edge). The wall's course rounds it. | The bound read off the river front, with those towns. | the chain |

## Closing check of hardening round S18 (lane `check/M0-c-01-close-s18`, 2026-12-25) — two failing lines in the verdict (one in the source, one a missing test), the notes here

Verdict in `checks/M0-c-01-s18.md`: FAIL on LINE 4 (d). F1, a fault in the SOURCE: `siting/bank.ts` `bridgeOf` ranks the front nodes to the point 30 m out ON the
deck, where the line says the point `quayCm` BEFORE its near end (one token). F2, a MISSING TEST: no test holds "no edge over a bounding river but those whose two
ends lie within one spacing of this deck's segment"; the builder's alive mutant L4p is not equivalent. Everything else of the seven lines stands on this check's own
evidence. Stores and logs: `/home/user/maps-scratch/waves/check-M0-c-01/` (`plan.md`, `gates/`, `near/`, `mut/`, `mutant-table.md`, `census/`, `probe/`, `pin/`).

**The test owed, whole (F1 and F2 together; for `packages/layout/test/siting/bank.test.ts`, inside 'the gates by the river and the bridge\'s (LINE 4)'; `made`,
`deck`, `P`, `s3Slice`, `DeckSegment` and `S3Slice` are that file's own).** Tried in this check's mirrors as `pin/bank-s20.test.ts`: on the tree's source both cases
are red (23.2 m at seed 1; 26.1 m at seed 5); with `beyond(near, far, quay)` in `bridgeOf` both are green (0.1 to 4.7 m); with that change and L4p (`overDeck` left as
`quayside` alone) the second is red (20.3 m at seed 5).

```ts
  /** How far (cm) the bridge's pick stands beside the line of the deck its road takes. */
  const besideItsDeck = (s: S3Slice): number => {
    const d = s.lattice.costs.water.decks.find((k) => k.id === s.report.river?.gates?.bridge) as DeckSegment;
    const p = (s.picks.find((q) => q.ordinal === 0) as S3Slice['picks'][number]).at;
    return Math.abs((d.b.x - d.a.x) * (p.y - d.a.y) - (d.b.y - d.a.y) * (p.x - d.a.x)) / Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y);
  };

  it('of the front nodes the one nearest the point 30 m before the deck is tried first: the pick stands within 10 m of the deck\'s line, not a row to the side', () => {
    // Ranked to the point 30 m out on the deck instead, the first is a node of the front's nearest row, 18 to 26 m beside the line.
    for (const seed of [1, 2, 4, 5, 6, 7]) for (const w of [4_000, 6_000]) {
      const s = s3Slice(made({ seed, w }));
      expect(s.report.river?.gates?.bridge).toBe('bridge:0');
      expect(besideItsDeck(s)).toBeLessThan(1_000);
    }
  });

  it('the way over the river takes the deck it is looked for at, though a second one lies 25 m beside it: the pick stays at the first deck\'s line', () => {
    // With every deck's edges open to the way, the road found from the node at deck 0 runs over deck 1; it is refused and the pick moves 20 m off.
    for (const seed of [5, 6, 7]) {
      const s = s3Slice(made({ seed, decks: [deck(0, P(15_000, 0), P(21_000, 0)), deck(1, P(15_000, 2_500), P(21_000, 2_500))] }));
      expect(s.report.river?.gates?.bridge).toBe('bridge:0');
      expect(besideItsDeck(s)).toBeLessThan(1_000);
    }
  });
```

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s18c-1 | **F1, for round S20 and for the rounds built on `bridgeOf` (M0-c-04 S14, S16).** `bank.ts` line 563: `nearestFirst(s.front.filter(…), beyond(near, far, -quay))`. `beyond(end, other, cm)` goes `cm` beyond `end` AWAY from `other`, so `-quay` lies 30 m towards the far end, in the river; the line and the trial form (`on = near − axis × quayCm`, the axis from near to far) put it on the land. The front's nearest row then wins over the node on the deck's line. Measured (`probe/sign.*`, `census/p1-inland.jsonl`): made towns, seeds 1 to 12, decks of 40 and 60 m: 15 of 24 change, the pick 17.7 to 26.1 m beside the deck's line today, 0.1 to 4.7 m with the sign as worded (seed 3: 24.0 → 19.3 m; seeds 9 and 12 keep their node 17.3 and 19.9 m off, five towns have no bridge gate either way). 71 bounded towns (62 of the builder's census, 9 of this check's own): 29 S3 digests move; river 400 ha 141, small river 27 and relief-60 29 at 110 m take the deck before the one they take today (`bridge:7` → `bridge:6`, `bridge:1` → `bridge:2`, `bridge:18` → `bridge:13`), river 400 ha 114 gains its bridge gate (62 → 63 with one); no town refused, no S4 part lost, no course turned to the trace, no point of a line, wall or land road at the river. | `beyond(near, far, quay)`; the pin above; a DECLARED SHIFT for the bounded towns that have a bridge gate, said in the round's choices row. No test of `bank.test.ts` or `backbone/bridge.test.ts` moves with it (43 of 43 green on the changed source). | S20 |
| N-s18c-2 | **F2.** The builder's L4p ("the river crossed beside any deck") is alive here too (`bank.test.ts`, `backbone/bridge.test.ts`: 43 of 43) and is not equivalent: on 100 made towns with two decks 25 to 100 m apart (`probe/twodecks.*`) the slice differs in 12, the bridge's pick at another node in 10 and the report's deck another in one (today's sign; 11 and 9 with the sign mended). "No law is broken" holds, and the promise of LINE 4 (d) still has no test. | The second case of the pin above. | S20 |
| N-s18c-3 | Mutant 2k (`PIECE_HA` 9 for 7) lives: the pins hold 'crossed' with far more than 9 ha beyond (x = 150 m) and 'piece' between 5 and 7 ha (x = 400 m); nothing stands between 7 and 9. The source has 7, as the line says. | A third made river at the x where 7 to 8 ha lie beyond: `crossed`. | M4 |
| N-s18c-4 | Mutant 3b (`spannedWater`'s `wet` without `!isClosed`) lives and changes no slice of stage 1: a closed node's value never reads `spanned` (its plain land share comes first), and a run of water that passes closed nodes can mark open water only where a crossed brook lies in one lattice row with the quay between two chosen banks 300 m apart or less. No town censused has it. | A made brook that meets the bounding river inside a bend, when the later walls are pinned. | M4 |
| N-s18c-5 | **For M0-c-04 S14.** Mutant 3f (`keep` read before `isClosed` in the rounding's share) lives. On stage 1 nothing moves by it (54 made towns with the plaza 50 to 100 m from the bank, `probe/keep.*`): every node the plaza's triangles hold lies within 30 m of its ring and is opened by `walledView`, so `keep` meets no closed node there. The test 'in the rounding a closed node keeps its plain land share, held or not' has its held nodes on the quay with a share of 1, where the two orders agree. A later wall's `held` enclosure can hold closed nodes with a lesser share. | A held closed node whose plain share is under 1 in that test (a ring kept clear at the quay's far end, where the town does not reach), with S14's pins. | the chain |
| N-s18c-6 | The stage-1 line comes nearer a bounding river than the wall's 15 m in 2 of 71 bounded towns: 12.0 m on relief-60 23 with its centre moved to a river of 45 m, 12.5 m on small river 9 (the smoothing cuts a sharp bend of the quay; the builder's LINE 3 says the first). The committed wall stands at 15.00 m or more in all 71, and no point of a line or wall lies in a river. | The smoothing kept only where it keeps half the quay, with N-s18-5. | M4 |
| N-s18c-7 | The BEFORE side is the builder's store, read and not derived (no tree of the round's base on this container; no git in a seat): `b0/base-0.jsonl`, a third of its census. Against it the tree gives 225 of 225 towns without a bounding river the same S3 digest and 1 → 0 refusals (relief-60 23 at 110 m, `E_INVARIANT` on the base). The other two thirds and 'the three older numbers of seeds 1 to 60 are the base's' (a digest in `rings.test.ts`) are the builder's, PLAUSIBLE. | None asked. | — |
| N-s18c-8 | **For the managing seat (J825 (3), J871): a reading beyond the rule, by this check.** Looking for the words 'before its near end', this seat printed about 1 100 characters of `docs/validation/walls-at-rivers-2026-12-25/round-c01-s18.json`, a file the entry does not name: they were LINE 4's own words, as the brief has them. Nothing else of the file was read; it is the round's order and holds no research, capture or reference data. The folder's names were listed. | The managing seat's to weigh; said in ledger row L-1460. | — |
| N-s18c-9 | **For the session (lawful towns a gate or two short, no refusal).** In three of the 62 bounded towns of the third censused F-WALL drops a land gate that stood on the base: relief-60 CITY 44 (7 asked, 5 stand: picks 3 and 6 re-drawn three times against gates 1 and 4, 22 to 72 m on, and dropped), relief-60 CITY 62 (5 asked, 4: pick 3 against gate 2), small river 93 (2 asked, 1: pick 1 against gate 0). The base's store has every gate in all three (8, 6 and 2 of N before the count by the water). The land picks stand on less of the edge now (none on the front, none within 100 m of it) and their roads keep to the land's lattice, so two can leave by one place; the rungs are reported, S1 to S4 build with no bug. With F1 mended the three are the same. The builder's notes name no drop. | The re-draw's places for a bounded town (the first well apart on the land side), or N's count read after the picks that are left; with the chain's towns. | the chain |

## Fix round S20 (lane `build/M0-c-01-fix-s20`, 2026-12-25) — the two failing lines of `checks/M0-c-01-s18.md`

Two files of code: `siting/bank.ts` (one token in `bridgeOf` and a comment line) and `test/siting/bank.test.ts` (three cases). Choices row C-0880, ledger row L-1461. Stores and logs: `/home/user/maps-scratch/waves/build-M0-c-01-fix-s20/`.

* **F1 — FIXED (DECLARED SHIFT), PINNED.** The front nodes of a deck are ranked to `beyond(near, far, quay)`, the point on the deck's line the quay's width before its near end. Held by 'of the front nodes the one nearest the point 30 m before the
  deck is tried first …', the check's own case as it stands in its notes (seeds 1, 2, 4, 5, 6, 7, decks of 40 and 60 m), and, as the managing seat asks, by 'so too at a deck that runs along no axis …': a deck of 69 m aslant over the
  straight river, up it and down it, and decks of 54 m over a river that leans by one in two to either side, each with its ends named in both orders in the plan. S18's source has the pick 24.3 to 32.8 m beside those decks' lines, this one 0.6 to 6.3 m.
* **F2 — PINNED, no change of source.** 'The way over the river takes the deck it is looked for at …', the check's second case as it stands.

| mutant | red in (LINE 4's 13 cases of `bank.test.ts`, one worker) |
|---|---|
| S18's sign, `beyond(near, far, -quay)` | all three cases (23.2 m, 24.9 m, 26.1 m) |
| the ends turned, `beyond(far, near, quay)` and `beyond(far, near, -quay)` | all three, the same figures |
| the near end read as the one the plan names first | the case of the slanted decks, and 'river CITY 25 at 60 m …' (no bridge gate) |
| L4p, the river crossed beside any deck | the second deck's case alone (20.3 m) |

### The towns (S18's source → this one, S1 to S4)

Every town a river bounds in S18's census and in the closing check's forty (181, and relief-60 25 at 110 m), on both sources; the 256 towns with no bounding river of the check's two stores on this one.

| | S18 → S20 |
|---|---|
| refused (J264) | 1 → 1, the same: relief-60 25 with its centre moved, 110 m (LAWFUL, MAKE-IT-SUCCEED, M1's siting, as S18 has it) |
| bounded towns with a bridge gate | 153 → 155 of 181: relief-60 CITY 9 and river 400 ha 114 gain theirs, none loses one |
| S3 digest moved | 72 of 181; 0 of 256 with no bounding river (every figure of the census as the check has it) |
| S4 parts unserved, bounded | 0 → 0 |
| a line, wall, land road or gate in or over a bounding river, or a bridge's road without its span at S4 | 0 → 0 |
| the trace for the course | 7 → 8: small river 32 (N-s20-1) |

In 29 of the 72 the bridge's gate stands where it stood and the road to it, or a land gate drawn after it, has moved.

**For M0-c-04 S14 and S16: every town whose first bridge gate moves by more than 5 m** (38; the gate as it stands on the wall's course, metres in the frame; 'centre moved' as in S18's census). Four take another deck, two gain a gate.

| town | S18 | S20 | m |
|---|---|---|---|
| relief-60 9 | none | bridge:18 (-79.3, -438.0) | – |
| relief-60 20 | bridge:19 (166.6, -359.7) | bridge:19 (147.9, -352.5) | 20.0 |
| relief-60 11 centre moved, 45 m | bridge:13 (-1145.8, 411.1) | bridge:13 (-1135.1, 429.2) | 21.1 |
| relief-60 17 centre moved, 45 m | bridge:16 (-989.2, 497.8) | bridge:16 (-984.1, 499.4) | 5.3 |
| relief-60 20 centre moved, 45 m | bridge:23 (1210.5, -234.5) | bridge:23 (1191.9, -238.0) | 19.0 |
| relief-60 23 centre moved, 45 m | bridge:28 (-90.2, 499.2) | bridge:28 (-109.0, 497.4) | 18.9 |
| relief-60 26 centre moved, 45 m | bridge:11 (-1221.0, 1162.6) | bridge:11 (-1230.7, 1160.4) | 10.0 |
| relief-60 29 centre moved, 45 m | bridge:15 (-350.6, -777.6) | bridge:15 (-361.6, -758.4) | 22.1 |
| relief-60 29 centre moved, 110 m | bridge:18 (-177.2, -1388.2) | bridge:13 (-683.4, -700.5) | 853.9 |
| river 13 | bridge:22 (-112.9, -232.5) | bridge:22 (-79.0, -266.2) | 47.7 |
| river 20 | bridge:19 (229.2, -427.0) | bridge:19 (251.0, -437.1) | 24.0 |
| river 95 | bridge:14 (-945.6, -81.7) | bridge:14 (-960.8, -67.3) | 20.9 |
| river 96 | bridge:20 (380.2, -654.4) | bridge:20 (359.3, -664.8) | 23.4 |
| river 153 | bridge:17 (-93.9, -116.3) | bridge:17 (-55.7, -143.4) | 46.9 |
| river 207 | bridge:15 (-437.0, 582.0) | bridge:15 (-451.2, 558.9) | 27.2 |
| river 20 centre moved, 25 m | bridge:22 (1242.4, -238.7) | bridge:22 (1264.3, -233.4) | 22.5 |
| river 31 centre moved, 25 m | bridge:18 (401.0, 475.6) | bridge:18 (378.7, 464.9) | 24.7 |
| river 34 centre moved, 25 m | bridge:14 (-718.0, 13.4) | bridge:14 (-737.8, 26.4) | 23.7 |
| river 11 centre moved, 45 m | bridge:11 (-990.9, 502.1) | bridge:11 (-1004.7, 487.2) | 20.3 |
| river 13 centre moved, 45 m | bridge:27 (-1050.3, -1172.2) | bridge:27 (-1067.9, -1184.4) | 21.3 |
| river 31 centre moved, 45 m | bridge:18 (487.7, 541.5) | bridge:18 (502.9, 552.5) | 18.8 |
| river 34 centre moved, 45 m | bridge:15 (-382.4, 89.0) | bridge:15 (-388.4, 69.2) | 20.6 |
| river 38 centre moved, 45 m | bridge:15 (-984.4, 529.6) | bridge:15 (-969.7, 533.1) | 15.1 |
| river 13 centre moved, 60 m | bridge:27 (-1103.0, -1202.0) | bridge:27 (-1087.3, -1190.7) | 19.3 |
| river 20 centre moved, 60 m | bridge:23 (1359.2, -150.5) | bridge:20 (563.3, -495.6) | 867.5 |
| river 23 centre moved, 60 m | bridge:24 (-295.0, 424.4) | bridge:24 (-277.3, 432.8) | 19.6 |
| river 29 centre moved, 60 m | bridge:14 (-487.5, -975.1) | bridge:14 (-506.7, -957.5) | 26.0 |
| river 38 centre moved, 60 m | bridge:17 (-362.9, 257.4) | bridge:17 (-373.8, 257.0) | 10.9 |
| river 11 centre moved, 110 m | bridge:10 (-1352.4, 225.6) | bridge:10 (-1374.2, 213.2) | 25.1 |
| river 16 centre moved, 110 m | bridge:21 (732.6, 942.7) | bridge:21 (766.5, 963.9) | 40.0 |
| river 29 centre moved, 110 m | bridge:14 (-534.4, -967.3) | bridge:14 (-521.9, -981.2) | 18.7 |
| small river (30 ha) 27 | bridge:1 (-32.3, -56.3) | bridge:2 (59.3, 20.9) | 119.8 |
| small river (30 ha) 32 | bridge:1 (-59.5, 3.2) | bridge:1 (-104.6, 22.7) | 49.1 |
| river, 400 ha, 58 | bridge:7 (73.2, 216.3) | bridge:7 (106.9, 208.3) | 34.6 |
| river, 400 ha, 64 | bridge:12 (77.5, -83.9) | bridge:12 (72.9, -110.3) | 26.7 |
| river, 400 ha, 109 | bridge:6 (-115.5, 191.7) | bridge:6 (-69.7, 209.9) | 49.3 |
| river, 400 ha, 114 | none | bridge:6 (2.9, 131.2) | – |
| river, 400 ha, 141 | bridge:7 (-94.6, -128.5) | bridge:6 (-156.7, -1.3) | 141.5 |

* **Six bounded CITY towns in M0's own place have no bridge gate now** (51 read): river 127, 151 and 208, relief-60 13, 16 and 83. S18's list had relief-60 9 in 208's place, which its census did not hold. N-s18-2's example (relief-60 9 with six front nodes) is served with the one.

### The tests

* **NEAR at full strength** on this source (`nearfull/`, seed 138102053): `test/siting` whole and the rest of the fourteen files the launch names (`backbone/{bridge,frame,water}`, `enceinte/{course,bend}`, `growth/s5ab/stage1`), 34 files: 432 green, 97 red, each of
  the 97 a row of `reds-after-s18.txt`. One of them stops at another assertion's figure than in S18's store: `decks.test.ts`, 'the small river frame at seed 27', the town that takes another deck now. `bank.test.ts` (38 cases) was run once more after a last word in a comment.
* **`enceinte`, `backbone`, `growth`, `districts`, `pipeline` at ten draws** (`near10/`, seed 779804154, the list's own), for S18's stores were made on S18's source: 107 files, 1 178 green, 82 red, each on the list; no new red (the cases skipped are the files' own at reduced strength, as in S18's run). The test that reads sources, at 1000: 2 of 2.


| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s20-1 | On small river 32 the bridge's gate comes to stand 49 m on, and the course is refused beside the next gate (`layStrips`: "a side's lines closed no strip face — the inner side: vertex (5353, -57) is gate:1's gate vertex (the face crosses its corridor)"); the trace stands in its place, off the bank, S4 whole. N-s18-3's kind: gates near one another on a wall of 60 m radius. | With N-s18-3. | M0's hardening |

## Closing check of fix round S20 (lane `check/M0-c-01-close-s20`, 2026-12-26) — PASS, the notes here

Verdict in `checks/M0-c-01-s20.md`. F1 and F2 are mended and pinned. Two mutants of this check's own live; both are tightenings of a promise that has a test now, and no failing lines. Logs and stores: `/home/user/maps-scratch/waves/check-M0-c-01/s20/`.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s20c-1 | Mutant g (the front nodes ranked to the point 60 m before the deck for the 30 m of the line, `beyond(near, far, 2 * quay)`) lives: LINE 4's 13 cases of `bank.test.ts` are green. It is not equivalent: 29 of 61 bounded towns have another S3 digest, and river CITY 9 at 45 m with its centre moved takes another deck. The cases ask for a pick within 10 m of the deck's line, which both points give. The source has 30 m, as the line says. | The first half of the test below. | M4, or with the next change of `bank.test.ts` |
| N-s20c-2 | Mutant f (an edge over a bounding river allowed where ONE of its ends lies beside the deck, for the two of the line) lives too. It moves 3 of 100 made two-deck towns (two of them by the pick's node) and none of the 61 bounded towns. L4p, the restriction left out whole, is red. | The second half of the test below. | the same |
| N-s20c-3 | Made towns with the river turned about them in steps of 30 degrees (seeds 1 to 6, one deck of 60 m square to it, 72 towns): 24 have no bridge gate, by the bearing 0 to 5 of six. S18's source gives the same 24, so S20 did not make it. LINE 4 (d) allows it ("no lawful way either: no bridge gate"), and of the census's real towns 155 of 181 have one. Why the count hangs on the bearing was not looked into. | A look at which of the three parts or which approach fails at those bearings. | M4 |

The test for N-s20c-1 and -2, whole (for `packages/layout/test/siting/bank.test.ts`, after 'the way over the river takes the deck it is looked for at …'; its names are that file's own). Tried in this check's mirror: green on the tree, red under f (25.3 m) and under g.

```ts
  it('the point the front nodes are ranked to lies the quay\'s 30 m before the deck, no more; and both ends of an edge over the river lie beside the deck', () => {
    // At 60 m for 30 the pick of seed 3 is another node of the front, which lies farther from the point 30 m before the deck.
    const s = s3Slice(made({ seed: 3 }));
    const room = s.levelSet.field.lattice.room as Float64Array;
    const toPoint = (p: XY): number => Math.hypot(p.x - 12_000, p.y);
    const front = s.levelSet.contourEdges.filter(([, v]) => room[v] <= 0).map(([u]) => toPoint(s.lattice.points[u]));
    expect(toPoint(s.picks[0].at)).toBeLessThanOrEqual(Math.min(...front) + 1);
    // With one end enough, the way from the node nearest deck 0 runs over the second deck; it is refused and the pick moves on.
    for (const seed of [6, 7]) {
      const two = s3Slice(made({ seed, decks: [deck(0, P(15_000, 0), P(21_000, 3_000)), deck(1, P(15_000, 3_000), P(21_000, 3_000))] }));
      expect(two.report.river?.gates?.bridge).toBe('bridge:0');
      expect(besideItsDeck(two)).toBeLessThan(1_000);
    }
  });
```

## Named towns, batch 1 (lane `session/named-towns-1`, 2026-12-26) — the builder's table

Tests that hold a named town, a digest or a site made by hand, put right against the tree as the wall group left it: `shore.test.ts` (31 titles) and `clear.test.ts` (15), and one property of the latter that was red at full strength.
No source file changed. Choices rows C-1020 to C-1022, ledger row L-1720. The probes, their stores and `mutants.py` lie in `/home/user/maps-scratch/batch/`: `digest-probe*`, `pond-probe*`, `shore-search*`, `deck-*`, `clear-probe.test.ts` with
`clear-head.tsv` (its columns), `clear-flat*.tsv`, `clear-river*.tsv` and `clear-pick.py`, `clear-old*`, `mutants-shore.tsv`, `mutants-clear.tsv`; `report.py` makes this table from them.

**The one cause of nearly all of it is the switch of the rings (Q293):** a town draws one wall or two by its key, where every town had two grown 1.6 times. The first wall of the small site is 6 to 15 ha or 30 for 18.75, that of the small frames 1.2 to 3 ha or 6 for 3.75.
It is proved, not read off: with the walls of before given by hand (`rings: { walls: 2, growth: 1.6 }`) the 18 dry digests of `shore.test.ts` come back to the byte, and all 23 where besides no river bounds the town (C-0800); and each of the 17 old towns of
`clear.test.ts` has its old numbers again. No title is of kind F; one town met by the way is refused and reported (N-nt1-5).

| n | title | kind | cause | before | now | how and where | seeds looked at |
|---|---|---|---|---|---|---|---|
| 1 | river site 21, deck at 0 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) and C-0800 (2), the river bounds the town (`piece`) | 641b4f0c009f5ccb | e5588fcfa7e105da | two walls, the first 18.73 → 8.44 ha; gates (m) 0:(76.3,-0.9) 1:(-260.9,16.7) 2:(-33.9,-355.1) → 0:(76.3,-0.9) 1:(-164.5,23.2) 2:(-47.4,-206.6) | its own seed |
| 2 | river site 21, deck at 200 m | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) and C-0800 (2), the river bounds the town (`piece`) | 371b3d1b5b5a7202 | 99b38e0303921d1e | two walls, the first 18.73 → 8.44 ha; gates (m) 0:(-212.8,195.8) 1:(-30.8,-349.8) 2:(-251.4,-87.7) → 0:(-135.8,105.5) 1:(-44.6,-202.2) 2:(-159.7,-88.6) | its own seed |
| 3 | river site 25 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) and C-0800 (2), the river bounds the town (`piece`) | a6d4d03056e902d5 | 7005a9494d6e779c | two walls, the first 18.73 → 8.71 ha; gates (m) 0:(170.0,3.3) 1:(-369.0,-1.5) 2:(-16.6,-243.9) → 0:(170.0,3.3) 1:(-207.6,19.2) 2:(-13.9,-150.0) | its own seed |
| 4 | river site 3 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) and C-0800 (2), the river bounds the town (`piece`) | a6eb73c62ed0a599 | 4a1a59dc97cb42cd | two walls, the first 18.73 → 7.42 ha; gates (m) 0:(-211.8,19.7) 1:(44.5,249.8) 2:(52.7,-257.2) 3:(-165.3,195.8) 4:(-155.1,-266.8) 5:(-218.2,-131.5) → 0:(-128.0,-88.4) 1:(54.5,144.7) 2:(-110.3,87.5) 3:(52.8,-137.6) | its own seed |
| 5 | river site 4 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) and C-0800 (2), the river bounds the town (`piece`) | 5dc5b9edadfae135 | 2164df52e9e67865 | one wall, the first 18.73 → 29.99 ha; gates (m) 0:(220.0,44.4) 1:(-238.4,-44.6) 2:(-80.6,269.2) → 0:(220.0,44.4) 1:(-310.3,-60.8) 2:(55.8,-376.8) | its own seed |
| 6 | small flat frame 1229 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 5a349590a8550041 | 0468c5ae8c09e852 | one wall, the first 3.73 → 6.01 ha; gates (m) 0:(-61.0,-89.2) 1:(32.9,96.1) → 0:(126.8,64.9) 1:(-135.3,-68.3) | its own seed |
| 7 | small flat frame 136 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | f0f7327047a72a89 | c8f6343ad2cf9af7 | two walls, the first 3.73 → 2.44 ha; gates (m) 0:(-97.2,35.6) 1:(113.6,-41.7) → 0:(51.8,65.5) 1:(-76.2,-45.0) | its own seed |
| 8 | small flat frame 1484 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 101c99c36e4dc1ec | 8b132e6e44b96d53 | two walls, the first 3.73 → 1.24 ha; gates (m) 0:(10.5,105.9) 1:(-3.1,-129.5) → 0:(-55.0,53.8) 1:(31.3,-53.1) | its own seed |
| 9 | small flat frame 1902 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | e981a536badba6d8 | 0d66b161019cb6fc | two walls, the first 3.73 → 1.41 ha; gates (m) 0:(72.4,-88.9) 1:(-112.0,22.0) → 0:(-39.8,-65.5) 1:(82.6,20.9) | its own seed |
| 10 | small flat frame 19818 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | f2aa4347ddf84dbc | 6eadbfc4e16074d8 | two walls, the first 3.73 → 1.24 ha; gates (m) 0:(-5.1,-119.4) 1:(17.3,101.1) → 0:(44.6,75.4) 1:(-46.0,-55.6) | its own seed |
| 11 | small flat frame 2402 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 9be2a93cc15f7f0a | c1ee75d337891738 | two walls, the first 3.73 → 1.57 ha; gates (m) 0:(-123.2,43.4) 1:(100.8,-47.7) → 0:(-11.7,65.4) 1:(56.2,-67.6) | its own seed |
| 12 | small flat frame 2466 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 7dc82fe27869d207 | 79564311cac5f8b6 | one wall, the first 3.73 → 6.01 ha; gates (m) 0:(53.9,-85.2) 1:(-69.1,89.7) → 0:(125.8,-43.1) 1:(-154.3,41.9) | its own seed |
| 13 | small flat frame 2643 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | e3632e56582c3810 | ded0284b92b07d4b | two walls, the first 3.73 → 1.62 ha; gates (m) 0:(62.4,117.9) 1:(-30.6,-89.0) → 0:(70.2,29.9) 1:(-41.6,-53.2) | its own seed |
| 14 | small flat frame 3529 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 31a1a4ebde776efd | 8f784cf9b6ade7c6 | one wall, the first 3.73 → 6.01 ha; gates (m) 0:(37.9,111.4) 1:(-39.8,-115.4) → 0:(69.9,127.8) 1:(-83.6,-142.7) | its own seed |
| 15 | small flat frame 3716 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | e029ace8ee9b5fd7 | ef34b59882f126d7 | two walls, the first 3.73 → 2.06 ha; gates (m) 0:(-61.4,-102.3) 1:(53.6,99.3) → 0:(-43.6,-73.2) 1:(24.4,88.1) | its own seed |
| 16 | small flat frame 81 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 60379ac109874ee3 | f23eee288d3a6ac4 | two walls, the first 3.73 → 2.11 ha; gates (m) 0:(-107.0,-20.9) 1:(123.2,21.4) → 0:(44.9,-66.1) 1:(-41.4,76.3) | its own seed |
| 17 | small site 1 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | b2cd2ddc70d495bc | 490fd8a8dcbf3d8e | two walls, the first 18.73 → 14.45 ha; gates (m) 0:(187.8,-152.0) 1:(-180.8,90.2) 2:(211.4,104.4) → 0:(125.0,-192.5) 1:(-115.5,157.8) 2:(191.0,86.1) | its own seed |
| 18 | small site 11 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | b631cdad7bd24b9a | a54ba2be33a05a75 | one wall, the first 18.73 → 29.99 ha; gates (m) 0:(55.8,-293.1) 1:(-45.2,289.3) 2:(185.4,102.8) → 0:(152.4,-396.5) 1:(-145.4,359.8) 2:(-261.7,-129.8) 3:(202.9,176.8) | its own seed |
| 19 | small site 13 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | a651ffe8689fda76 | 7a277b005fa570ba | two walls, the first 18.73 → 7.90 ha; gates (m) 0:(3.9,269.6) 1:(64.2,-215.8) 2:(263.9,17.4) → 0:(-164.4,-39.8) 1:(172.8,61.6) | its own seed |
| 20 | small site 2 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 78dfdef8920b9122 | f2470784a7dfed6c | one wall, the first 18.73 → 29.99 ha; gates (m) 0:(242.0,-160.1) 1:(-209.8,155.8) 2:(-134.2,-193.7) → 0:(294.8,-206.3) 1:(-253.7,178.4) 2:(178.9,302.4) 3:(-169.3,-244.2) | its own seed |
| 21 | small site 3 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 97686d730e85bdc0 | f3f94e3a3b8c0c1c | two walls, the first 18.73 → 7.42 ha; gates (m) 0:(-216.6,29.7) 1:(216.2,1.1) 2:(-29.6,296.5) → 0:(107.9,-97.1) 1:(-120.7,105.7) | its own seed |
| 22 | small site 7 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 6d6cd00cbdede741 | 0fb485de2a4feb17 | two walls, the first 18.73 → 7.42 ha; gates (m) 0:(-182.8,183.3) 1:(179.8,-230.2) 2:(206.0,149.0) → 0:(24.1,135.3) 1:(-12.2,-147.4) | its own seed |
| 23 | the capped site 4 | D | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 0b28ded31dfdef20 | 800b9395b22dddf7 | one wall, the first 91.04 → 91.04 ha; gates (m) 0:(-478.0,-43.0) 1:(477.3,49.1) 2:(36.8,-458.2) → 0:(-478.0,-43.0) 1:(477.3,49.1) 2:(36.8,-458.2); the same gates, the land outside the wall alone differs | its own seed |
| 24 | gate 0, the pond's shore leaving the road outwards: the nearest clear point, one point in every record, committed there | T and L | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`); C-0800 (2): a pond with no deck is wider than any limit and may bound the town; and C-0650 (2): the course slides the gates and the commit hands on the slice that names their places | small site 16, gate 0: beside the pond its road leaves the stage by another edge now: gate 0 stands at (195.03, -20.01) for (194.27, 2.78) | small site 8, gate 0, outwards | the commit is asked for twice: without the course (the gate at the slice's own point) and with it (at the point the slice handed on names, clear of the shore) | 8 (293 looked at in all: on none do the four ponds of the old titles hold together) |
| 25 | gate 1, the pond's shore leaving the road inwards: the nearest clear point, one point in every record, committed there | T and L | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`); C-0800 (2): a pond with no deck is wider than any limit and may bound the town; and C-0650 (2): the course slides the gates and the commit hands on the slice that names their places | small site 16, gate 1: only the committed place differs, (-186.16, 2.54) for (-219.93, 2.93) | small site 8, gate 1, inwards | the commit is asked for twice: without the course (the gate at the slice's own point) and with it (at the point the slice handed on names, clear of the shore) | 8 (293 looked at in all: on none do the four ponds of the old titles hold together) |
| 26 | gate 1, the pond's shore leaving the road outwards: the nearest clear point, one point in every record, committed there | T and L | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`); C-0800 (2): a pond with no deck is wider than any limit and may bound the town; and C-0650 (2): the course slides the gates and the commit hands on the slice that names their places | small site 16, gate 1: only the committed place differs, (-186.86, 2.51) for (-217.90, 2.82) | small site 8, gate 1, outwards | the commit is asked for twice: without the course (the gate at the slice's own point) and with it (at the point the slice handed on names, clear of the shore) | 8 (293 looked at in all: on none do the four ponds of the old titles hold together) |
| 27 | gate 2, the pond's shore leaving the road outwards: the nearest clear point, one point in every record, committed there | T and L | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`); C-0800 (2): a pond with no deck is wider than any limit and may bound the town; and C-0650 (2): the course slides the gates and the commit hands on the slice that names their places | small site 16, gate 2: the trace without the course touches itself there; with it the gate is committed at (-16.02, 183.67) for (-5.22, 209.29) | small site 8, gate 0, inwards | the commit is asked for twice: without the course (the gate at the slice's own point) and with it (at the point the slice handed on names, clear of the shore) | 8 (293 looked at in all: on none do the four ponds of the old titles hold together; by itself the one at gate 2, outwards, holds on 19 of them, first on small site 32; the rule knows no ordinal, and gate 2 is moved outwards and committed on small site 1, row 30) |
| 28 | every gate of the site beside a pond of its own: each moves, and the outline holds them all | L | C-0650 (2): the course slides the gates and the commit hands on the slice that names their places | small site 100, the vertices at the slice's points | small site 100 still: gate 0 at (-198.40, -65.44) without the course, at (-167.38, -64.56) with it | the slice itself is as before; the commit is asked for twice, as above | 1 |
| 29 | a dry gate on a deck edge, 20 cm short of the bank, moves away from the water, never across it | T | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`); C-0800 (2): the river bounds the town and the wall stays on its own bank | small site 4, x0 241.32 m, crossing (241.12, 44.45); gate 1 now at (-343.94, -76.41) | small site 17, x0 39.04 m, crossing (38.84, -153.96), the gate at (38.76, -153.96), 28 cm from the bank | the river under the plaza's corner leaves no room for a quay, so it does not bound the town. Either cause alone moves the old gate (deck-old.json) | 17 of 75 (banks at 30 to 60 m, decks at 80 to 200 m) |
| 30 | small site 3, gate 1: the nearest clear point would carry a node across the outline, so the gate takes the next that holds | T | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`); C-0800 (2) (on the old walls the pond bounds the town; without either cause the old site holds) | small site 3, gate 1 | small site 1, gate 2 | the nearest clear point 318 cm off, the next that holds 617 cm off | 1 |
| 31 | small site 3, gate 1: with clear points on that side alone, none holds and the route leaves by another edge | T | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) (on the old walls the old site holds) | small site 3, gate 1 | small site 1, gate 2 | the nearest clear point 318 cm off, none that holds | 1 |
| 32 | the bridge × frame family's index 39 (runBase(SMALL_RIVER, 1220771869)): T's selection at t₁ lacks exactly one node near the plaza, the slice's none | T | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 1220771869: first wall 3.75 → 1.57 ha, T's set lacks 1 → 5, contour points in the plaza 0 → 8, outline points 0 → 7 | small river 312 | the test asks now that no upward triangle brings the node | 312 of 5 000 |
| 33 | the item's small flat frame (30 ha, 6 ha walled), seed 19818: T's selection at t₁ lacks exactly two nodes near the plaza, the slice's none (F2) | T | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 19818: first wall 3.75 → 1.24 ha, T's set lacks 2 → 10, contour points in the plaza 3 → 11, outline points 2 → 4 | small flat 94 | the test asks now that the triangles which hold a corner bring one of the two only | 94 of 8 000 |
| 34 | seed 1484: T's own contour meets the plaza and its set lacks one node near it; the slice's boundary keeps it clear | T | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 1484: first wall 3.75 → 1.23 ha, T's set lacks 1 → 5, contour points in the plaza 1 → 3, outline points 0 → 2 | small flat 1097 | the first of its form that the rounding alone would leave a node out on, T's set without a pocket, the land t₁'s | 1097 of 3 000 |
| 35 | seed 1603: T's own contour and outline meet the plaza and its set lacks one node near it; the slice's boundary keeps it clear | T | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 1603: first wall 3.75 → 1.30 ha, T's set lacks 1 → 8, contour points in the plaza 2 → 6, outline points 2 → 5 | small flat 573 | the first of its form that the rounding alone would leave a node out on, T's set without a pocket, the land t₁'s | 573 of 3 000 |
| 36 | seed 1635: T's own contour and outline meet the plaza and its set lacks two nodes near it; the slice's boundary keeps it clear | T | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 1635: first wall 3.75 → 6.00 ha, T's set lacks 2 → 0, contour points in the plaza 2 → 0, outline points 1 → 0 | small flat 98 | the first of its form that the rounding alone would leave a node out on, T's set without a pocket, the land t₁'s | 98 of 3 000 |
| 37 | seed 1785: T's own contour meets the plaza and its set lacks one node near it; the slice's boundary keeps it clear | T, the title goes (C-1022) | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 1785: first wall 3.75 → 6.00 ha, T's set lacks 1 → 0, contour points in the plaza 1 → 0, outline points 0 → 0 | none of its own: its form is small flat 1097's | one town a form, as the brief asks | 1097 of 3 000 |
| 38 | seed 1902: T's own contour meets the plaza and its set lacks two nodes near it; the slice's boundary keeps it clear | T | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 1902: first wall 3.75 → 1.42 ha, T's set lacks 2 → 6, contour points in the plaza 1 → 1, outline points 0 → 0 | small flat 66 | the first of its form that the rounding alone would leave a node out on, T's set without a pocket, the land t₁'s | 66 of 3 000 |
| 39 | seed 2126: T's own contour and outline meet the plaza and its set lacks one node near it; the slice's boundary keeps it clear | T, the title goes (C-1022) | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 2126: first wall 3.75 → 6.00 ha, T's set lacks 1 → 0, contour points in the plaza 2 → 0, outline points 2 → 0 | none of its own: its form is small flat 573's | one town a form, as the brief asks | 573 of 3 000 |
| 40 | seed 2402: T's own contour and outline meet the plaza and its set lacks one node near it; the slice's boundary keeps it clear | T, the title goes (C-1022) | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 2402: first wall 3.75 → 1.55 ha, T's set lacks 1 → 7, contour points in the plaza 2 → 8, outline points 3 → 9 | none of its own: its form is small flat 573's | one town a form, as the brief asks | 573 of 3 000 |
| 41 | seed 2466: T's own contour meets the plaza and its set lacks one node near it; the slice's boundary keeps it clear | T, the title goes (C-1022) | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 2466: first wall 3.75 → 6.00 ha, T's set lacks 1 → 0, contour points in the plaza 1 → 0, outline points 0 → 0 | none of its own: its form is small flat 1097's | one town a form, as the brief asks | 1097 of 3 000 |
| 42 | seed 2689: T's own contour meets the plaza and its set lacks one node near it; the slice's boundary keeps it clear | T, the title goes (C-1022) | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 2689: first wall 3.75 → 1.48 ha, T's set lacks 1 → 5, contour points in the plaza 1 → 3, outline points 0 → 0 | none of its own: its form is small flat 1097's | one town a form, as the brief asks | 1097 of 3 000 |
| 43 | seed 2931: T's own contour meets the plaza and its set lacks one node near it; the slice's boundary keeps it clear | T, the title goes (C-1022) | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 2931: first wall 3.75 → 6.00 ha, T's set lacks 1 → 0, contour points in the plaza 1 → 0, outline points 0 → 0 | none of its own: its form is small flat 1097's | one town a form, as the brief asks | 1097 of 3 000 |
| 44 | seed 324: T's own contour meets the plaza and its set lacks one node near it; the slice's boundary keeps it clear | T, the title goes (C-1022) | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 324: first wall 3.75 → 6.00 ha, T's set lacks 1 → 0, contour points in the plaza 1 → 0, outline points 0 → 0 | none of its own: its form is small flat 1097's | one town a form, as the brief asks | 1097 of 3 000 |
| 45 | Q52 E's cell 1918289972 (bridge × frame on the small river frame): S3 commits, its boundary clear of the plaza | T | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 1918289972: first wall 3.75 → 6.00 ha, T's set lacks 1 → 0, contour points in the plaza 2 → 0, outline points 3 → 0 | two towns: small river 2170 (S3 refused without the clearing; T's set lacks three) and 145 (the river under the plaza; lacks two) | no town of 5 000 shows both at once | 2170 and 145 of 5 000 |
| 46 | the item's small flat frame (30 ha, 6 ha walled), seeds 81 and 118: T's own contour cuts a plaza corner; the boundary keeps it clear | T | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`) | 81: first wall 3.75 → 2.11 ha, T's set lacks 1 → 4, contour points in the plaza 1 → 1, outline points 0 → 0; 118: first wall 3.75 → 6.00 ha, T's set lacks 1 → 0, contour points in the plaza 1 → 0, outline points 0 → 0 | small flat 195 and 1183 | the test asks too that the rounding alone would leave a node out | 1 183 of 8 000 |
| 47 | NOT ON THE LIST: every slice of the item's small sites keeps its plaza inside and clear, holds the triangles near it and has t₁'s land | L (C-1020) | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`), meeting C-0602 (1): the nodes near the plaza are held, whatever the land | land = t₁'s; red at full strength on the base (counterexample [1992177, 6]: 1.41 ha for 1.19) | land = the greater of t₁'s and the held nodes' own, to the bit | 395 of 8 000 small flat towns and 250 of 4 999 small river towns have the held nodes' land, every other t₁'s; none any other figure; the town of seed 1992177 is asked in every run | 12 999 |
| 48 | NOT ON THE LIST (green on the base): the same gate with a second shore along the dry part of its edge: never set in the water, its route solved again off the edge | T | Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`); C-0800 (2) | small site 4, whose gate 1 no longer stood on a deck edge | small site 17, the same gate as the title before it | the title speaks of the same gate; without this it held on a gate far from the river | 17 of 75 |
| 49 | NOT ON THE LIST (green on the base): small site 16, gate 0: the gate stands on another edge, no gate is lost, T and the boundary keep the route as (5) solved it | no change of town | C-0650 (4): the course touches itself there and is not taken | the commit | the commit, asked for twice; the report's reason is held | the helper `expectCommits` is shared | 1 |
| 50 | NOT ON THE LIST (green on the base): the bridge × frame family's index 72 (runBase(SMALL_RIVER, 2973157694)): T's selection at t₁ lacks exactly one node near the plaza, the slice's none | premise added | none | 2973157694 | 2973157694 | that only the side gap brings the node is asked now, not only told; the rounding holds that node by itself, so K12 is red on small flat 94 and two pins at the interface, not here | 1 |

### The mutants (in mirrors of the tree alone; each source put back and compared; `mutants.py`)

| id | file | the fault | red in the file |
|---|---|---|---|
| NEAR0 | slice.ts | `pinGates` moves no gate | shore.test.ts: 13 of 38 |
| D25 | gates.ts | the distance 25 cm for 27 | shore.test.ts: 15 of 38 |
| KEEPS | slice.ts | the outline's check dropped at the caller | shore.test.ts: 2 of 38 |
| DIRIN | gates.ts | the inward direction only | shore.test.ts: 5 of 38 |
| GUARD | levelset.ts | `movedOutline` asks for the plaza alone | shore.test.ts: 2 of 38 |
| DIROUT | gates.ts | the outward direction only | shore.test.ts: 6 of 38 |
| WET | gates.ts | the point may stand in the water | shore.test.ts: 1 of 38 |
| OUT | slice.ts | the outline's vertex left behind | shore.test.ts: 8 of 38 |
| FALL | slice.ts | no re-solve where no point holds | shore.test.ts: 4 of 38 |
| OLDSLICE | commit.ts | the course's wall laid with the slice of before | shore.test.ts: 6 of 38 |
| HANDED | commit.ts | the slice handed on names other places | shore.test.ts: 7 of 38 |
| NOCOURSE | commit.ts | the course worked out and reported as laid, the wall built as the trace | shore.test.ts: 6 of 38 |
| ROLE | bank.ts | a wide river far from the town reported as crossed | shore.test.ts: 5 of 38 |
| CAP1 | levelset.ts | the clearing adds one node at most | clear.test.ts: 16 of 19 |
| MK1 | slice.ts | no ring kept clear | clear.test.ts: 11 of 19 |
| K11 | levelset.ts | no downward triangle in `clearNodes` | clear.test.ts: 8 of 19 |
| K12 | levelset.ts | the side gap 0 | clear.test.ts: 5 of 19 |
| K13 | levelset.ts | no upward triangle in `clearNodes` | clear.test.ts: 9 of 19 |
| HOLD | rounded.ts | a held node keeps its own share | clear.test.ts: 10 of 19 |

### Notes

* N-nt1-1: **the rounding holds most of the plaza's nodes by itself** (C-0602), so a town on which T's own set lacks a node need not be one on which the clearing is needed: on the first towns that had the old numbers (small flat 15, 32, 25, 19, 102, 17, 12, small river 23) their titles were green with no ring kept clear at all. Every town newly named is one where the rounding alone leaves a node out, the test asks for that first, and MK1 is red on each. Index 72 (2973157694), a town kept, is not: there the rounding holds the node, and the title is green under MK1 (row 50).
* N-nt1-2: **a first wall can be smaller than the ground about its plaza.** Where the nodes held near the plaza are more than t₁'s land, the land is theirs: 5 in 100 of the small frames' towns, up to 1.7 ha for 1.2. The rule is C-0602 (1)'s and rounded.ts says so (nodes that tie come together); the property asked for t₁'s land alone, and about two full runs in three met such a town. C-1020 states it. Whether a first wall of 1.2 ha is wanted at all is the session's question (6 ha walled and a growth of 5; no CITY town comes near it).
* N-nt1-3: a pond of a few square metres beside a gate counts as a river wider than any limit (no deck leads over it, C-0800 (2)); on some small sites it bounds the town and a gate goes elsewhere (small site 16 with its old walls, gate 2). Declared, and seen on made water alone.
* N-nt1-4: on small site 16 the trace WITHOUT the course refuses `E_SELF_INTERSECT` beside the pond of gate 2 (and, on its old walls, of the inward one of gate 1), where S7's trace held (C-0650 (5) took its retries away). The town commits on its course; the form is met only where the course is not taken.
* N-nt1-5, **for the session: small river 4008 is refused at S3** (`E_SELF_INTERSECT`, the trace crosses the core; a first wall of 1.26 ha), one of seeds 1 to 5 000, met by the search and behind no title. The slice is sound; with the walls of before the town commits. The place and the numbers: `/home/user/maps-scratch/batch/finding-F-1.md`.

### The batch's gates (this machine, three workers)

`lint` 0; `build` 0; `scan` 121 hits, 121 allowed, 0 unreviewed. The two files: 57 of 57, at full strength three times (15 to 20 s each file alone) and at ten draws with seed 779804154. NEAR (`packages/layout/test/siting` and `packages/layout/test/enceinte`, `tools/session/near.sh`, full strength,
seed 952043932): 56 files, 761 green, 57 red, none of them in the two files. 54 stand on `reds-j3d.txt`. Three do not, and are red on a copy of the base with the same words: `siting/bank.test.ts` 'flat CITY 1, 3, 7 and river CITY 1 to 5 and 8 …' (a recorded slice), `siting/selection.test.ts` 'no write to a field's T …'
and 'it finds each planted write …' (one write found that the list does not name). `enceinte/bend.test.ts`'s title has another figure than on the list (h 2598 for 2990), on the base too.
After that run three asks were added to the two files and to nothing else: every gate slid where the course is laid (NOCOURSE), the pond's role 'far' in the report (ROLE), the example of the land property. The two files again: 57 of 57 at full strength and at ten draws; every mutant above run again on them.

## Named towns, batch 2 (lane `session/named-towns-2`, 2026-12-26) — courses, decks, edges and picks of the first wall

Tests alone, no source line: 46 red titles of this item's `packages/layout/test/siting/` read again on the towns as they stand (base `wip/wall-joined-3` @ bd8386643). Kinds: D a digest or figure recorded anew after the town's difference was looked at; T a named town that
no longer shows the title's property, the first seed from 1 upward that does in its place; M a made site built anew; L the pin of a law a later round replaced; F a difference no round declares (left red). Probes and logs: `/home/user/maps-scratch/batch/` (`probe/`, `logs/`, `mut/`).

**The cause of nearly every red of the flat and the made towns is one: the walls a town's key draws** (Q293; ledger row L-1202 (4), of 2026-12-25, after C-0604 had recorded these tests). `flatFixture` without `rings` had two walls and 137.5 of 220 ha in the first; now one wall in three holds all the
walled land and else the first holds a half to a fifth of it, so `smallSite`'s 18.75 ha are 30, or 6 to 15. **Shown by the digests:** with `rings: { walls: 2, growth: 1.6 }` each of the three recorded cones of `course.test.ts` has round S11's digest to the letter, and flat CITY 2, 6, 13, 32 and 33 the
courses beside the edge the title speaks of (`probe/cause1.ts`). Called "the drawn walls" below.

**Reds outside the batch's list** (the first run of the fifteen files, seed 1777514879, `logs/first.json`): `selection.test.ts`, the two titles of 'no source of the package writes what a kept selection stands on'. Both name one line, `growth/mainRoads.ts: source.T[u] = 0`, a write into a copy that the line before it
made (`T: field.T.slice()`): the reading follows names and takes the property for the field's own. They are red on the base alike and were not touched.

### `course.test.ts` (10 titles, all green; 25 s)

| title | kind | cause | old | new | seeds looked at | mutant (all in `src/siting/course.ts`), red |
|---|---|---|---|---|---|---|
| flat CITY …: beyond the fifth node from its gate no course has a node beside the boundary | T | the drawn walls | 2, 6, 13, 32, 33 | 57, 65, 149, 237, 298 (5, 6, 3, 4 and 6 nodes beside it as solved, 0 as laid) | 460; more than two such nodes at 9 of them (also 308, 329, 340, 421) | `amiss` always 0: 7 for 0 |
| flat CITY …: the street inside is not made straight along the wall | T | the drawn walls | 50 gate 2, 53 gate 1 | 2 gate 4, 4 gate 5; the title asks first that the street as solved goes the gate's way again within four steps | 4 | `straightOn` without its reading of `amiss`: true for false |
| 30 %, the plaza at the top … | T | the drawn walls | cones 2, 10 | 3, 10 | 24: near as solved at all 24; every street over 30 turn-backs at 14; at 1 and 8 a leg stays near (50 m) | the first price a tenth: 3 turn-backs for 2 |
| 60 %, the plaza at the top … | T | the drawn walls | cones 1, 4, 6, 10, 12 | 5, 6, 7, 10, 12 | 24: near as solved at all; a leg stays near at 1, 2, 3, 4, 13, 14 and later ones, 48 to 167 m, counted and lawful (C-0603: 'what no price parts is counted by gate') | the same: 8 for 2 |
| on ground of 100 and 200 % the legs part too | T | the drawn walls | cones 100 % 6, 200 % 5 and 8 | 100 % 7, 200 % 5 and 7; the title asks first for near legs at every street as solved | 24 at each grade (on such ground a leg stays near at most seeds: no price parts it, as at 200 % 8, or the search reaches route.nodes' limit and the best course so far stands, C-0603 (3), as at 100 % 6, 1 291 and 855 m near, 200 % 6 and 10; with a limit of 2 000 000 those three part) | the same: 164 m for 0 |
| on tilted CITY ground, a road re-routed outside among them | T | the drawn walls | flat 9 | flat 8 | 24; the first with one reroute and no other rung | the outer search's states not charged: 424 806 for 458 579 |
| the slice reports them, of its routes as laid … | T | the drawn walls | cone 30 % 3 | cone 30 % 1; the title asks first for shared nodes on both sides of the wall | 24; three pairs at 6 of them | three runs asked for two: 0 for 3 |
| the cone at 30 %, seed 2; 30 %, seed 7; 60 %, seed 6 | D | the drawn walls: 18.75 ha → 30, 7.4 and 7.2 ha (3 gates → 4, 2, 2) | b97d73e814379b79, c26681de23437517, dad8020af1ef4b3f | 942ffb861477a69a, d8007f27e7dc9428, 62db440e3c99c7f2 | – | a street already taken at 0.75 for 0.7, and the edge's price 3 for 4: all three red under each |

### `decks.test.ts` (9 titles, all green; 13 s) and the new helper `own-slice.ts`

Two causes and no more: the drawn walls, and the rivers that bound a town (C-0800). **Shown by the digests:** in a mirror whose `bankOf` finds no bounding river, with the first wall at 0.625 of the walled land, S3's own slice of all eight towns has the digest round S11 recorded, to the letter (`probe/decks2.ts`).
Two readings had to follow later rounds (choices row C-1040): the slice a run hands on has its gates where the wall's course laid them (C-0650), so S3's own is made again and read (`s3Own`), and the roads to the land gates of a bounded town are solved again on the lattice they were solved on (`landGates`,
C-0800 (4)). The laws of the title, dry gates on dry edges and none lost, are asked of both slices.

| title | kind | cause | old | new | seeds looked at | mutant (`src/siting/`), red |
|---|---|---|---|---|---|---|
| small river 1409296145 | D | 1.7 ha in the first wall for 3.75, the river bounds it (`piece`, 0 ha beyond): gate 1, which has at most some 75 m of radius to stand on, stands within 100 m of gate 0 at each of three places and is dropped (C-0603 (2)) | e6fdc549170fc38f, two gates | 14cf5e07fe65d385, `dropped: [1]` | – | two gates called twins at 0 m alone: no drop for one; the land roads on the whole lattice: digest |
| small river 27 | D | 1.2 ha, bounded, the gate at bridge:2 (C-0880): gate 0 from (90, 67) to (59, 21), gate 1 from (-95, -64) to (-44, 43) | 4b6a270a5622fa55 | 6bf7a84bb68b0d9b | – | the land roads on the whole lattice: digest |
| 900 ha 12 | D | 10 ha for 18.75, two gates for three, bounded (`wide`, 30.6 m), bridge:12 | 1d4098342351ab16 | 511b6f4a87c16de9 | – | the same |
| small river 396602230 | D | the drawn walls alone (1.2 ha; the walls cross the river): gates (-40, 114), (37, -102) to (-64, -3), (60, -1) | 05cfb37dc0756b84 | f0025e8a4314ef32 | – | a road runs straight through its gate within one step for four: digest |
| small river 765046355 | D | one wall of 6 ha, bounded, bridge:1 | 4a81a4f38879f181 | 71e3288b37345e3c | – | the land roads on the whole lattice: digest |
| small river 914597522 | D | one wall of 6 ha, bounded, no lawful way over a bridge; road 1 came back into the stage and is re-routed (C-0201 (6)), which the title reads now: as solved up to its gate, outside from there on | 8cdd1a155f234fc0 | d0dd27695c179c7b, `rerouted: [1]` | – | no re-route: [] for [1] |
| small river 3484178840 | D | 1.2 ha, bounded, bridge:1 | 6a76a6c1420adb98 | 27405abef1fa9be8 | – | the land roads on the whole lattice: digest |
| 900 ha 290: gate 1 stands in the river as (5) solves its route | T | its river bounds it (`piece`, 2.3 ha beyond), and no land road goes over such a one: the rule needs a river the walls cross | 290 | 53 (12.9 ha; the river, 26.9 m, lies too near the plaza for a wall between: `near`; gate 1 wet as solved) | 53, the first | the deck rule off: the gate's edge meets the water |
| smallSite(3), river at x 200–240 m … | M | the river bounds the site's first wall (`piece`: 1.1 ha beyond), whatever its walls, so the fourth place is a twin too and the pick is dropped | smallSite(3), x 200 to 240 m, one deck | smallSite(6), one wall (30 ha), x 80 to 120 m (`crossed`), decks at y 0 and 280 m; picks 4110, 3251 (the site's own), 4448, and 4847 with 2596 behind it | 6 seeds, five places of the river and four of the second deck each: the first that shows every step of the premise | the re-draw keeps the deck rule's stored route (S2's M8): the standing routes are not T's; the deck rule off, twins at 0 m: no rung |

### `stage-edge.test.ts` (7 titles, all green; 80 s)

| title | kind | cause | old | new | seeds looked at | mutant, red |
|---|---|---|---|---|---|---|
| a river, seeds 1, 9; rolling ground with a river, seeds 1, 2 | L | C-0650 (2): the run's slice has its gates on the wall's line, 5 to 49 m along their roads, and no longer on the edge | the gates of the run's slice on the crossing of the edge | S3's own slice is read for that; of the run's the title asks the same edge and gates, each on its road's edge at most 60 cm off (`GATE_OFF_ROUTE_CM`) and at most 120 m from S3's place, one at least moved | – | no rounding: 111.7, 80.7, 96.2, 95.9 degrees for 60; the gates at the edges' midpoints: the slice is refused |
| a river, seed 23; rolling ground, seed 12 | L | the same, and C-0800: the edge turns off a bounding river's quay by 71.3 degrees at (168, -444) and by 93.9 at (-240, -628) | 60 everywhere | 94 where one of the corner's two arms of 25 m ends within 10 m of the quay's line and the other 15 m or more beyond it, 60 everywhere else; that these two towns have such a corner over 60, and the other four none, is asked | corners of river 1 to 61 and relief-60 1 to 43 read (`probe/edge1.ts`): every town with one over 60 has it at a quay's end; river 42 and relief-60 42 have one on the quay's own line too (below) | no rounding: 86.4 and 100.2 degrees for 60 off the quay |
| the pockets it counts are the rounding's own … | M | the drawn walls: seed 5 has one wall of 100 ha for 62.5, and no pocket | `smallSite(5, …)` | the same with its walls given (`{ walls: 2, growth: 1.6 }`), 1 pocket for 0 before the rounding, as recorded | 12 seeds with drawn walls, one wall and that split; seed 5 with that split alone differs | the count of the set before the rounding: 0 for 1 |

**For the session, no red of the batch:** the 94 degrees do not hold for every bounded town. Two of the 104 looked at turn off the quay more sharply: relief-60 CITY 11 by 107.2 degrees at (750, 394) and relief-60 CITY 15 by 106.2 at (528, -85). Both build S1 to S3; the wall's course rounds its line. And two turn over 60 with both arms on the quay's line, where the bank itself bends: river CITY 42 by 89.7 at (146, 732), relief-60 CITY 42 by 60.7 at (-287, 149); the title's bar of 60 would refuse them. No test names one of the four.

### The eleven files of row 4 (20 titles, all green)

| title | kind | cause | old | new | seeds looked at | mutant, red |
|---|---|---|---|---|---|---|
| `picks`: the flat fixture's own pick contour: the gates' picks extend the first 3 | L | C-0604 (2): the slice's lattice has the roads' middle nodes moved onto their lines, and with the drawn walls one of flat CITY 1's candidates is one of them, now in another degree (picks 1's second place 18888 for 19717) | the picks drawn again on the slice's lattice; 7 gates | on the lattice as solved (`unlaid`), their places those of the slice's; 6 gates (105.8 ha) | flat 1, 2, 3, 7, 20251005: equal on the lattice as solved at all five, on the slice's at three | as many uniforms drawn first as gates are asked: other picks |
| `picks`: draws 360 uniforms …; the degree with the greatest number …; a candidate added … | M | the drawn walls: the contour of `smallSite(3)` went round 7.4 ha for 18.75, with 41 of the 60 degrees and 12 of the 20 tries asked | 30 ha as drawn | 30 ha inside one wall, which the drawing gives one town in three | – | 361 uniforms a pick; the number by the candidate's place in the list: 0.74 for 0.98, and other picks beside the added one |
| `picks`: a gate on a deck edge whose point is dry … | M | C-0800: the river at x 250 to 290 m bounds the site | seed 4, gate 1 at (242.03, 65.46) | seed 15, one wall, the river at x 80 to 120 m (`crossed`), decks at y 0 and -320 m, gate 0 at (73.40, -323.88), 6.6 m before the bank | 15 seeds, four places of the river, 24 plans of decks: the first gate on a deck edge from land into water with its point dry | the rule for every gate on a deck edge: another gate |
| `picks`: seed 3, river at x 200–240 m … | M | C-0800: the same | seed 3, one deck | seed 15, x 80 to 120 m (`crossed`), decks at y 0 and -280 m; gate 0 wet at the far bridgehead as (5) solves it | the same search; seeds 8 and 10 show it too, but a road of theirs is laid again and its states are charged, which the title's count leaves out | the deck rule off: a gate's inside node on water |
| `wide`: the deck rule's re-solve keeps the six directions | T | the drawn walls: the first road of site 3 has 5 middle nodes, not more | 3 | 2 (20 of them) | 2 | the re-solve on the lattice with its long steps: 20 middles for none |
| `wide`: a middle node is laid on the middle of its long step … | M | the drawn walls: site 1 has 23 such nodes for some 40, so the one at the map's rim, which has fewer than six neighbours and never moves (C-0604 (2)), is over 3 in a hundred; and no two roads of the four towns pass a node by other steps | sites 1, 12, flat 3, flat 4 with a growth of 3 | the same and flat CITY 5; a node at the rim is told apart and asked to stay, at least one of them, and the bar of 3 % is read of the rest | shared nodes: 41 small sites (first at 41), flat 4, 5 and 7 of 7 | the two-roads rule left out; the edge's rule left out: a node moved |
| `selection`: with an unwalled stage's reach over water between … | M | the drawn walls: 8.4 ha at seed 21, and two of the three sets are one | seed 21 as drawn | seed 21 with one wall (30 ha): three sets | 7 seeds in three splits | the memory without the water's reach: another record |
| `selection`: beside the rounding the reach over water changes nothing … | T | the drawn walls and C-0800: the river bounds the town and one node of water is left on which the rules part | seed 4 | seed 1 (19 nodes) | 5 | the reach read beside a rounding too: another record |
| `radius`: its one target is the rim node it had; where no way leads there … | T | the drawn walls | flat 9 on the tilt | flat 2 on it (gate 6; another rim node is the nearer) | 40: thirteen towns re-route a road, at 2 and 10 the nearest rim node is another | the road's own end not asked for: rim node 46055 for 46059; no second search: null |
| `fwall`: a route that re-enters the stage … | T | the drawn walls | flat 7, gate 3 | flat 8, gate 5 | 24; 8, 10, 11, 15 and 16 re-route with no other rung | no re-route: [] for [5] |
| `fwall`: a rerouted outward stretch is least-cost … | T | the drawn walls | flat 7, 10, 19 | flat 8, 10, 11 | the same | the search's bound twice too great: 486 m dearer |
| `span-water`: a river 200 m wide … | M | C-0800 gave the site one wall of 100 ha for 62.5: at seed 4 no water between its banks has under half the land about it chosen | seed 4 | seed 9 (240 nodes between banks, 238 chosen) | 20: 9, 12 and 17 show it | 0.4 of the land asked for 0.5: 240 for 238 |
| `rounded`: relief-60 at CITY, seed 95 … | T | C-0800: its river, 43.4 m, bounds it, so its rounding takes no far bank; and its 5.9 km of edge round 220 ha miss the bar at 1 183 pairs of far sides, by 89.5 m at worst (1 365 m apart after 2 930 m of way; by 0.4 m at the first pair the loop meets) | 95 | 188 (32.6 m, `crossed`), the whole bar and the nodes left out: it does not fold without the rule either. 23 beside it, which alone holds the fold (without the rule 24 m apart after 70 m of way), for ways up to 800 m: its own shape misses the bar from 810 m on. The title asks first that by the banks of the threshold's land alone water between two banks stays out, then that none does | 188 (1 to 150 and 151 to 188): six take a bank themselves, 23, 38, 64, 127, 169 and 188; at the first five two far sides of an oblong town, 394 to 1 427 m apart, miss the bar by 20 to 104 m, no fold | the rule off: five nodes (188) and one node (23) left out for none; with that line taken out of the title 188 is green and 23 red on the fold, 2436 for more than 2500 cm |
| `moved-gates`: a list of another length … | D | the drawn walls: flat CITY 1 has 105.8 ha in its first wall | 7 gates | 6 gates | – | only a shorter list refused: ok |
| `levelset`: spans a river … | M | C-0800: a town of 8.4 to 30 ha holds no real piece beyond the river and stops at it | site 21 as drawn | site 21, one wall of 40 ha, the same river (`crossed`); 55 nodes of water chosen | 21, 1, 2, 3 at five sizes | water counted as land: 4.30 for 4.00 · 10⁹ cm² |
| `land`: both strengths 0 … | D | the drawn walls (with the old split both recorded digests come out) | 9e8233640c542191, 07151603a00a19ce | 8bb502c8035f66f6, b40fc33643fd449e, recorded in a mirror whose `buildLattice` has no factor of the land | – | the stream opened at strengths 0: not null; the way through the gate within one step: digest |
| `gates`: F-WORK (C-0085) … | T | the drawn walls: at flat CITY 1 the way out of pick 3 steps back onto its way in and is searched twice, both searches on the one limit (C-0249) | 1 | 4; the title asks first that no way out steps back | 4: 1, 2, 3 and 5 have such a pick | a search stopped one label late: 51 for 50 |

`wide.test.ts` runs 230 s, as on the base: three green titles of it (river CITY 1 to 20, the towns of LINE 7, flat CITY 1 to 20) take 224 s. None is of the batch and none was touched.

### The batch's gates

* **NEAR at full strength** (`near-build-1/`, seed 927501316: `test/siting`, `test/enceinte`, testkit's `test/ladders`, 66 files): 828 green, 75 red. 72 of them stand with the same words on the base's list (`reds-j3e.txt`; for the ladders, which it leaves out, `logs/ladders-base.json` of a copy of the base). The other three, each run
  again on a copy of the base: `clear.test.ts` 'every slice of the item's small sites …' is red there under the same seed with the same case, `[1999006, 6]` (135 316 469 for 129 903 811 cm²); `bank.test.ts` 'so too at a deck that runs along no axis …' and `laid.test.ts` 'trace and strips are one batch …' end after 4.9 to
  5.7 s in both trees, on either side of their limit of 5 s, and are green with a longer one.
* **The batch's fifteen files at ten draws** (seed 779804154): 235 green, 2 red, the two readings of sources in `selection.test.ts` named above, which `reds-j3e.txt` has too.
* `lint` 0, `build` 0, the content scan 0 unreviewed.
