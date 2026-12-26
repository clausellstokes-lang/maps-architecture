# M0-b-03 — the check's minor notes (for the hardening milestone M4; none of them fails the item)

These notes come from the independent check of M0-b-03 (lane `check/M0-b-03`, 2026-10-06). The verdict is in
`checks/M0-b-03.md`. Each row below is minor under J180 and J202. It fails safely, it is reported, or it lies outside
the item's listed tests and bars. Each row names its handling and its milestone. "Survivor" means a targeted mutant
of this check that the near set and the related set both left green.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-1 | **All S8 blocks are `deep` under today's tables.** Probe 2 made 20 two-district runs (seeds 7–11 × prosperity 0.1 / 0.3 / 0.6 / 0.9). 957 of their 958 blocks were `deep` (for example seed 7 at 0.3: `"blocks":48,"deep":48`). This is the 0.6 × d̄ test of N-27, applied to blocks that stop at an OBB minor ≥ e_lo = 2·d_lo. The design says the depth rows are re-fitted at M-1 under this reading (§4.6 step 1, E12). Until then the deep test separates nothing. | This is a calibration matter, not a code fault. M0-c-07a / M-1 re-fit the depth rows. M0-c-06's statistics should read the deep share as uncalibrated until then. | M-1 / M0-c-07a |
| N-2 | **About half of the `back_lane` and `through_alley` treatments are refused by the block floor.** The spine halves a deep block, and a child of thickness ≈ ½·t falls below d_lo. Over probe 2's 20 runs, 180 spines were cut and 181 were refused: 167 by `width`, 8 with no candidate (`none`) and 6 by `continuation-class`. Each refused block keeps a `court` and is reported `W_DEEP_SPINE_REFUSED`, so the drawn shares drift toward `court` (§13.5's court-share keep-test). The outcome fails safely and is reported. | Re-read the floor for a spine's children (a half block is one plot row deep), or draw the spine treatments only where t ≥ 2·d_lo + w. This needs a choices row. Re-judge with N-1's re-fit. | M1 (with the court-share row) |
| N-3 | **The substitution rung's area bound has no test (survivor K19).** `area <= run.substitutionMaxCm2` was forced true and every test stayed green. Under C-0085, M0-x-05 owns F-CUT's per-rung ladder coverage. | M0-x-05: add a fixture of a face above 2·e_hi² that reaches (d). It must be cut by (c)'s slide or stand `unresolved`, and never become a court. | M0-x-05 |
| N-4 | **The reflex pre-cut and the antenna split are unit-tested only (survivors K38 and K37).** Disabling either one inside the S8 run leaves every test green. The functions themselves are tested in `ladder.test.ts`. | M0-x-05: add an S8-run fixture for each (an L-shaped face deeper than d̄, and a face wrapped round a cul-de-sac antenna). | M0-x-05 |
| N-5 | **`W_CUT_SLID` reporting on an S8 run has no test (survivor K39).** Probe 2 saw it fire (seed 11 at prosperity 0.1: `"W_CUT_SLID":56`). The slide's order is unit-tested. | M0-x-05: assert the warning and its step count on a slide fixture. | M0-x-05 |
| N-6 | **Step 10's continuation wiring (`nearestJunction` → `continuationVerdict`) has no integration test (survivor K23).** No probe run formed a crossroads: junction kinds over 479 faces were only `T` 10 667 and `end` 6 076. The rule itself is unit-tested. | Add a fixture whose cut lands within attractCm of an interior lane's junction: collinear within 6° admitted, otherwise refused. Add a second fixture on a bounding spine, which is always refused. | M4 |
| N-7 | **`Portal.bearing` direction is not pinned (survivor K44).** The portals test accepts 90° or 270° on either side, so a bearing reversed out of the district passes. The code is right: probe 2 checked each portal's bearing against its district's side and found `bearingWrong` 0 over 207 portals in 20 runs. The field is persisted in the `Seam` record. | Assert 270° for the west district's portals and 90° for the east district's. | M4 |
| N-8 | **`KernelTx.expect` with `BLOCK_FLOOR_ROW` is inert at M0 (survivor K31, equivalent).** The kernel checks a classFloor entry only when `env.floors` is injected (`tx.ts` l. 395). No M0 S8 kernel injects floors, and the code's own `judge` plus the post-split check enforce the floor. C-0237 (2) warns that an env that injects floors must restrict `block` to the batch's district faces. | Integration: when M0-x-04 / the runner inject floors, give `appliesTo` for `block`. | M0-x-04 / M1 |
| N-9 | **S8's stage-end row `seam-portals` is declared but never evaluated.** No check named `seam-portals` exists in the code, and `runS8` does not call `portalInvariant`. The runner's report would show it passing with count 0. S8 also issues its tx through `input.kernel` and draws through its own `createRng`, not through `ctx.batch` / `ctx.stream` (C-0237 (9), (11) declare this). | Wire `portalInvariant` into the stage end, or into the runner's check table. Route S8's batch and draws through the runner when M0-x-04 registers it. | M0-x-04 / M0-c-06 |
| N-10 | **T34-1's commit clause is judged on the stop-test blocks only.** Blocks that are `court` (rung (d)), `unresolved`, `work` or `empty` are not judged. This follows the brief ("rungs (b)–(d) run only on faces whose τ test passed"). A court block comes from a face whose minor was ≥ τ, so the design's "every block S8 commits" cannot hold for it literally. No choices row states the reading in so many words. | Add one sentence to a choices row: the commit clause covers the blocks the stop test made, and a substitution, F-WORK or tier-6 block is exempt by construction. | M4 |
| N-11 | **A failed undo can leave an orphan lane.** If `takeOut`'s `removeEdges` fails after a split, `tryCandidate` returns `floor-undo` / `end-rows-undo` and the ladder continues. The lane's edges may then remain with no `Way` record. No probe reached it (PLAUSIBLE only). | Prefer detect-and-refuse: on an undo failure, abort the district batch (it is rejected and reported). | M4 |
| N-12 | **Fallback constants stand in where a table cell is unreadable.** `continuationCdeg` falls back to 600 and `softShare` to 0.05 when the cut cell is not a number. The cells exist today. | Refuse (`stopError`) the way the other cut cells do. | M4 |
| N-13 | **The superseded `interior.json` `settings.deepFactor` = 2 stays in the table, unread** (C-0237 (6)). M0-c-07a owns the file, but its brief names "the deep-interior shares", not the factor. | Session: put the factor's re-fit in M0-c-07a's hand-over explicitly, or stage the cell. | M0-c-07a |
| N-14 | **The test support `faceCase` cannot always find the district face.** On `round-joined` at seedFamily `check-m0b03/s/round-joined` i = 2 it threw "the district face was not found": the inserted ring's vertices differ from the generator's polygon. The PR sample of 3 faces per kind does not hit it. | Locate the face by a point inside it (`pointLocate`), not by ring equality. | M4 |
| N-15 | **The residue soft bound was exceeded on 24 of 479 one-face districts in probe 1** (share 1.0 on small triangular and curved faces whose one face reached (d)). This is the design's soft bound, and it is reported (`residueSoftExceeded`). | M0-b-04 reports the per-district residue on its 10⁵ run. | M0-b-04 |
| N-16 | **The 'end-rows' touched mark has no test (closing check of fix round S1, survivor K03).** `tryCandidate` marks an 'end-rows' / 'end-rows-undo' refusal `touched`, so the ladder re-locates the face (C-0243 (1)). Removing that mark leaves near (73/73) and related at 1000 green. No honest input reached an 'end-rows' refusal: 0 in 1 000 whole districts at seed 1, 460 at seed 2 and 100 two-district runs (lane `check/M0-b-03-close-s1`). The code is right by reading. | Add a fixture that forces an end row to fail (for example a seam whose portal row is refused) with a later candidate on the same face, and assert no throw and a cut on the live slot. | M4 |
| N-17 | **The detect-and-refuse path of C-0243 (3) has no test (survivors K07, K10, K11, K12).** Mutants that commit an abandoned run, or that let the ladder or the stack go on after abandonment, or that drop the 'floor-undo' abandonment, all stay green: no test reaches abandonment. The checker forced it in probe-only copies (A1: `faceAgain` null; A2: `takeOut` failing) on F-CUT holed #330 and #464 at seed 1. Each run returned a typed `E_INVARIANT` refusal with no throw and 0 lanes / 0 blocks, and the L0–L2 recomputed digests were unchanged (CONFIRMED). | Add a test that injects the failure (a test hook on `faceAgain` / `takeOut`, or a kernel stub whose `removeEdges` refuses) and asserts the refusal, no commit and unchanged digests. | M4 |
| N-18 | **Equivalent survivors of the re-location's guards (K06, K08, K09, K13).** K06: locating from the item's first slot rather than the view's falls to the same seed point. K08 / K09: the ring check and the owner check never fire, because `removeEdges` restores the face (§2.2 rule 3; 20 / 20 floor refusals came back ring-equal). K13: re-locating after an untouched refusal returns the same view. | None (one-line note, J169). | — |
| N-19 | **A refused district batch leaves stale entries in the shared `widths` map.** `tryCandidate` writes each lane's width into `ctx.widths` (the stage's shared map). When the district's transaction is refused (C-0243's abandonment, and before it any kernel refusal of the batch), the arena rolls back but the map keeps widths for lane ids that no longer exist (forced probe: `widths 0->3` on #330, `0->10` on #464, no lane committed). This predates the fix. No reader enumerates the map, and a re-minted id is re-set before use. | Snapshot the map in `partition` and restore it when `k.tx` refuses. | M4 |
| N-20 | **Two equivalent survivors of the N-52 (4) refusal (closing check of fix round S2, lane `check/M0-b-03-close-s2`).** K10 (`makeBlock`'s `if (t.ok && !t.slit)` read as `if (t.ok)`) and K12 (the pre-kernel 'slit' refusal marked `touched: true`) leave near (12 files, 75/75) green. Both are equivalent, by reading: `makeBlock` is the only caller that passes `slitAllowed` false, the refusal returns before `connectHole`, so that call can never return `ok` with `slit` true; and `makeBlock` never reads `touched` (only the ladder does, bentCutFabric.ts ~1077). The `!t.slit` test in `makeBlock` is now dead code that is kept as a guard. | No test needed. If a later change lets `makeBlock` accept a slit (or reuse `tryCandidate` with `slitAllowed` false elsewhere), re-add a pin that the deep spine's `TryResult` is never `ok` with `slit` true. | M4 |
| N-21 | **A deep block whose spine runs onto a hole now keeps a court, even where a parallel spine clear of the hole would halve it.** The fix refuses the slit and does not try again (C-0288 (2)). In this checker's probe (450 holed one-district lands: off-centre holes, two holes, parallelograms; prosperity 0.3 / 0.7; seeds 1–5), 18 of 98 deep rungs are refused 'slit', and every one of them leaves a court. All of these fail safely: no lane stays in the arena, the ways agree with the blocks, and `W_DEEP_SPINE_REFUSED` is counted. | Quality, not safety (N-45). At hardening, try one spine offset off the hole (or a spine parallel to the hole's long side) before falling back to the court, and count how many courts that recovers. | M4 |
| N-22 | **Two detector branches of `portalInvariant` have no pin of their own (closing check of session fix round S3, lane `check/M0-b-03-close-s3`; survivors K15, K21).** (a) K21: the `unresolved` branch replaced by a silent `continue` leaves the near set (13 files, 89/89 at the time of the check, plus `districts/integration.test.ts` and `pipeline/base/run.test.ts`) green. For S8's own records the row still refuses, because a baseLane portal whose vertex does not resolve leaves its lane end without a portal (`lane-end-without-portal`). A planted EXTRA baseLane portal whose `at` resolves to nothing, beside the lane end's real portal, passes the mutated row. That is a deliberate-writer escape on a detector branch that predates the round (the pre-S3 `portalInvariant` had the same branch and no pin). (b) K15: the per-vertex `two-portals` check removed also leaves the near set green. The row's verdict is unchanged for S8's records: two portals at one vertex of a spine are 0 m apart, under the 6 m minimum gap, so the row reports `gap` and refuses (the checker's own runner probe, a phantom portal with a new id at a real portal's vertex, was refused under K15 with `{ pass: false, count: 1 }`). Only the problem's label differs. The one case the gap check cannot see is a non-baseLane portal recorded in a seam whose way chains do not pass through its vertex, which is another stage's wrong record. (c) For the record, with no action needed: when S8 has no input (river seed 2, where S5 is refused before S6), the `seam-portals` line reads `{ pass: true, count: 0 }`. After the round, count 0 means "not evaluated" and says so truthfully, because S8 cut nothing. | In `seamPortalsRow.test.ts`, add two planted-record pins over the honest twin: an extra baseLane portal whose `at` names no vertex must yield `unresolved`, and a second portal with a distinct id at a lane end's vertex must yield `two-portals` (and `gap`). | M0 hardening phase (J237) |
| N-23 | **Seven survivors of the closing check of session fix round S4 (lane `check/M0-b-03-close-s4`; K13, K16, K19, K20, K21, K22, K23): the round's readings are unit-pinned, their call sites and two edge cases are not.** Each survived the whole near set (15 files, 109 / 109), and the related set cannot kill it: over the whole RELATED set at 1000 in the seat's instrumented mirror (215 files) the branches of K13, K16, K19, K21, K22 (at its call site) and K23 never fire, and K20's fires only in `holes.test.ts` (8 times), green under it. The seat's divergence instrumentation (each mutant's branch logged, behaviour unchanged) over base flat / river 1–5 at 900 ha / 30 ha walled, integrated CITY 1, 7, 20, 23, 39, 44, fusion 30 and 360 bentcut family districts at seed 1, and its mutant probes on the integrated seeds, give: **(a) K23** — `continuationRefused` reading `bounding` from the end's spine only (the pre-round call; `continuationBounds` itself is pinned, K08 killed): 0 fires; output on integrated 23 identical to the round. Under it a continuation onto a junction of a district-bounding chain read on an interior spine would be admitted with its portal recorded under that chain (`portalSeamAt`) and the gap kept (the insertion read) — lawful under the row, contrary to N-57 (1)(b)'s chosen refusal. The first check's N-6 class (step 10's wiring has no integration test). **(b) K21** — `portalSeamAt` called without the planned spine (ways at v by id only): 0 fires (no portal is ever recorded under a way other than the planned spine on these runs); output on integrated 23 identical; both orders record a lawful seam. **(c) K13 / K22** — the insertion read's gap without the new lane's width / its `gap` breach ignored: the insertion read fires 0 times on honest runs; it fires only behind a removed tip check (K17: `antenna/refused/portal-gap` 1 / 3 / 3 / 2 on seeds 20 / 23 / 39 / 44, outputs identical to the round), so the tip check and the insertion read are each sufficient there. A breach both missed would be refused by the hard stage-end row (S8 refused whole: fail-safe, but a J264 lawful-input refusal). Outputs on integrated 20 / 39 identical. **(d) K16** — the tip's gap from the portal's width only (not max(portal, the lane band's top)): verdict-equivalent (the insertion read refuses an actual breach); 0 divergences; output on integrated 20 identical. The unit case reads one portal at 44 cm and one at 20 m, both on the same side of either bound. **(e) K19** — an arealess split child given its face's pole: equivalent in practice (a deep-interior spine runs through the block's pole, whose inscribed radius exceeds the spine's half-width, so each child keeps kerb area; 0 fires over 4 382 seeds; fusion 30 identical). **(f) K20** — `kerbSeed`'s pole of the component's outer ring without its holes: fires once — bentcut `holed` #26 at seed 1, `block:c97yq38sxx8sc`'s second seed moves 523.3 cm, (239688, −248276) → (239914, −247804) — and 8 times in the item's own `holes.test.ts` fixtures (moves of 12.2–67.2 m); every moved seed is still strictly inside its kerb's outer ring and in none of its holes (the seat's even–odd property, 0 bad under K20; `inHole=false` on all 8); `seeds.test.ts`'s property runs on the two-district fixture, whose kerbs have no holes, and would catch the move (its 100 cm tolerance) on a holed face. None changes an honest output to an unlawful one or reverts a failing line's evidence (the four seeds commit, fusion 30's kerbReads 0, under every survivor probed). | Add the pins, each small: (a) an S8 fixture whose cut lands within attractCm of a junction of a seam chain of the district read on an interior spine (a T where the bounding arterial bends) — refused `continuation-boundary`; with the arterial in no seam, admitted when collinear within 6° (N-6's two fixtures); (b) an S8 fixture with an end on a vertex shared by two seam chains of the district — the portal under the planned spine's seam; (c) a `portalGapBreach` unit case with the new lane wider than the existing portal, at a distance between the two gaps, and an S8 case where only the insertion read catches a breach (the antenna fixture behind a test seam that disables the tip check, or a portal on a second run of a multi-run chain); (d) a `tipInPortalGap` case at a distance between 2 · the portal's width and 2 · the lane band's top; (e) none needed (one-line note); (f) extend `seeds.test.ts`'s property to the holed fabric faces (bentcut `holed` #26 among them) and assert each split seed equals `kerbSeed` of its face read at the split. | M0 hardening (M0-x-01's census) / M4 |
| N-24 | **The round's one-time shift reaches nearly every integrated CITY seed, not the four the ruling counted (closing check of session fix round S4).** N-57 (1)'s "4 of 50 integrated seeds" was the refused set. The round's readings — the cross-chain portal reserved at the shared vertex (the full gap from the vertex, C-0329's KI) and the antenna tip refused in a gap — also move cuts on seeds whose S8 committed before: integrated 1–7 all move (model roots differ on 7 / 7; lanes 1 375 → 1 382, 1 432 = 1 432, 1 312 → 1 306, 1 367 → 1 362, 1 426 → 1 422, 1 376 → 1 375, 1 352 → 1 329). The harness's refusal census is equal on each; over the 19 runs that commit before and after, rung-(d) courts 57 → 59 (+1 on integrated 1 and 2), deep-spine fallbacks (`W_DEEP_SPINE_REFUSED`) 3 124 → 3 120 and `a/none/failed` 362 → 361 — a redistribution, not a lawful-input refusal. The base fixtures move on flat 4 only (C-0329 (5), stated); the fusion runs (no seams) keep their roots and lanes. Nothing committed moves (RELATED at 1000 green but the foreign edge/standing red). | The session's 50-seed smoke re-run (N-57 (4)'s continuation, M0-c-06) should expect every integrated seed's digest to move once; no re-recording of another item's pin is needed. | M0 (M0-c-06's continuation) |
| N-25 | **The round's declared KI (C-0338: "a parent part on ONE side cut in two by the spine's band … not seen on the registered seeds") occurs on a registered seed (closing check of session fix round S5, lane `check/M0-b-03-close-s5`).** Integrated CITY 5 `block:db2f94wpgb4e9` (back lane, kerb at the cut 2 144 m², spine `way:5c1da9bz2espj` hw 151.8 cm, bent near its end): child face 712's kerb has two components, 431.7 and 42.7 m², both inside the parent's kerb at the cut on one side of the spine; the record holds one seed per L1 face, (49078, 17313) in the 431.7 m² part, so the 42.7 m² piece is seedless and the c-06 harness reads `driftBeyond` 2 (sliver 360.14 cm, one-sided 694.76 cm) — identical before and after the round (the seat's `m0` / `m1` probes). Fusion 28 `block:dbn6qd1cfg269` (one of the residuals the author left to class B) has the same shape: parts 2 244 / 1 656 m² each holding a seed and a 74 m² seedless piece on the 1 656 m² part's side (`driftBeyond` 6 = 6 on the run, with `faxx9e5sqh506` / `7p7p4axr4nw3a`'s 86–88 cm slivers, whose seeds lie in their parts). The committed geometry is right; the record matches its schema (a seed per L1 face); the shortfall is visible to the harness (fails safe at M0, no S9 consumer). | **For the session first:** if M0-c-06's classification (C-0333 (7)) put these blocks in class B (routed to M0-a-09 s5), the mechanism measured here is the record's one seed per L1 face, not the kernel's geometry — re-route before M0-c-06's 50-seed smoke re-runs. Handling options: a seed per kerb component of the child inside the parent (the record's `seeds` as one per part — a record-format change, owner-gated), or the harness's split reading accepting a part of the parent's kerb on a side that holds no seed when the same L1 face holds a seed in another part on that side; correct C-0338's KI sentence (it is seen on integrated 5). | M0 (before M0-c-06's smoke closes); else M4 |
| N-26 | **Survivors of the closing check of round S5 (C04, C11, C12, C13; K09 at the call site).** C04 / C13 (`insidePart` without the parent's holes / the parent passed without them): equivalent — a component of kerb(child) lies in the child face, inside the parent face; a hole of the parent's kerb is another face's island plus its band. C11 (`makeBlock` falls back to `kerbSeed` without the parent when the child has no component inside it): never reached on the 16 registered CITY runs (NO-SHIFT: every split block's non-seed record and seed count identical to the pre-round rule's), so no test sees it; under it a child with no part on its side would record a point of another component — the wrong seed C-0338 (2) refuses. C12 (the parent branch's pole of a component's outer ring without its holes; s4's K20 class): output-identical to the round on fusion 3, integrated 5, fusion 30. K09 re-created at the call site (`breach` forced null) survives NEAR — s4's K22 (N-23 (c)); the function-level form (K09f) is killed. | Pins: (C11) a `makeBlock` case whose child holds no component inside the parent records none (e.g. a test seam over `kerbSeed`'s parent, or a fixture whose spine band swallows one side); (C12) extend N-23 (f)'s holed-face property to the split children. C04 / C13: none (one line here). | M4 |
| N-27 | **An id in the session's brief.** J318's list names integrated 37's class-A block `block:628bxff1f87e33`; the run's id is `block:628bxf1f87e33` (13 characters after `block:`, like every other). The seat's before/after on it: before one seed outside the kerb at the cut, an 817 m² seedless part, `driftBeyond` 2; after both seeds in their parts, `driftBeyond` 0. | Use `block:628bxf1f87e33` in the session's records. | M0 (the session's record) |


## Consolidation round C1 — the builder's notes (lane `build/M0-b-03-consolidate-1`, 2026-10-14)

Round R6 of `consolidation/layout-plan.md` (§1.2.5 – §1.2.14 with §1.1.1's and §1.1.6's equivalences, §2's
`infill/{deepInterior,portals,bentCutFabric,ladder}.ts` rows, §3's `test/infill/fabric/` row, §4; J260, J263 Q1, Q6,
Q8, J264 (5), J270 (a), (b), J290, J302 Q2, Q4, Q5, Q6, Q8, Q12), after R5 (`planner.ts`'s six file-level exports).
Choices row C-0375. No behaviour change.

**Old file → new file (J263 Q8).** No file was renamed, split, merged or added; every describe and `it` title is
unchanged and in its order (13 files, 36 describe, 100 `it` — the plan's 12 · 34 · 94 plus `splitSeeds.test.ts`'s
2 · 6, landed in round S5; the title lines' sha256 801f6d5a279525d4… before and after; 118 tests at run time with
`testkit/test/layout/infill-fabric/`). No case was merged, so every earlier mutant keeps the test that killed it.

| old file | new file | what changed |
|---|---|---|
| `src/infill/ladder.ts` | the same | 1.2.5: its `arrivalDot2`, `arrivesSquare`, `PI`, `RAD_PER_CDEG` deleted, the planner's imported by path; `TOUCH_CM` re-exported from the planner (`import { TOUCH_CM } from './planner.js'` + `export { TOUCH_CM }`: the file reads it too, so a bare `export … from` would not bind it); `spineHit`, `endOf`, `slideEnd` kept with headers saying why (J302 Q2). 1.2.6: `hullOf` exported file-level. 1.2.12: `kerbLength` deleted. 1.2.13: `SCALE` imported from `width.ts` |
| `src/infill/bentCutFabric.ts` | the same | 1.2.6: `hullRing` deleted, `majorExtent` calls ladder's `hullOf`. 1.2.7: `insideRing` deleted, `withHoles` / `insidePart` call `insideFace([ring], p)`. 1.2.8: `RAD_PER_CDEG` the planner's. 1.2.9: `cornerScale` the planner's (and `M_TO_CM`, the planner's one definition, the same 100). 1.2.10: three comparators → `compareKeys`. 1.2.12: `lineLength` for the width law's L. 1.2.14: `kerbSeed`'s, the split seeds' and `faceAgain`'s comments name the registered fixtures (`city-split-seeds.json`, `relocate.test.ts`'s holed #330 / #464) instead of pasting their diagnoses; "refined by" dropped |
| `src/infill/width.ts` | the same | 1.2.13: `SCALE` exported file-level (the fabric's one 2²⁰) |
| `src/infill/portals.ts` | the same | 1.2.10: three comparators → `compareKeys` (`waysAt`, the invariant's spine order and its placed-portal tie-break). 1.2.14: the header's "ladder.ts's mirror" → the one arrival band and the two kept differences |
| `src/infill/stage.ts` | the same | 1.2.10: `runS8`'s district tie-break → `compareKeys`. 1.1.6 (J302 Q6): `GROUND` = `@plat/site`'s `GROUND_KEY` |
| `src/infill/deepInterior.ts` | the same | 1.2.14: the header states the rule (`DEEP_FACTOR` × d̄, 0.6, §4.6, N-27, C-0237 (6)) and that interior.json is read for its shares, reach weights, `densityBase` and `reachRung.*` only; the NG counts, "superseded 2" and the hand-over gone |
| `src/infill/index.ts`, `src/index.ts` | the same | untouched, byte-identical (J263 Q1; the scaffold sentence kept, as every other folder index keeps it) |
| `test/infill/fabric/support.ts` | the same | gains `CELLS` (`cutCells()`) and `arenaWays(plat)` |
| `test/infill/fabric/ladder.test.ts` | the same | its `P` and `CELLS` removed, imported from `./support.js` |
| `test/infill/fabric/deep.test.ts` | the same | its `P` removed, imported from `./support.js` |
| `test/infill/fabric/portals.test.ts`, `sharedVertex.test.ts` | the same | their `CELLS` removed, imported from `./support.js` |
| `test/infill/fabric/holes.test.ts`, `seamPortalsRow.test.ts` | the same | their `arenaWays` removed, imported from `./support.js` |
| the other fabric files, `city-split-seeds.json`, `testkit/test/layout/infill-fabric/` | the same | unchanged (no changed name is read in the testkit folder: grep) |

**§3's twins — which moved and which stayed.** `CELLS` ×4: `ladder`, `portals`, `sharedVertex` declare `cutCells()` —
equal, moved; `width.test.ts`'s is `widthCells('CITY')` — another table's cells, kept. `P` ×3: `deep`'s and `ladder`'s
arrow functions equal `support.ts`'s `P` body — removed, `support.ts`'s kept. `SEED` ×2: `support.ts` 7 (the fixtures'
seed) and `strips.test.ts` 3 (its `flatFixture`'s seed) — unequal, both kept. `arenaWays` ×2: `holes` and
`seamPortalsRow` — the same loop (one names the row key `k`, the other `key`), moved. Kept apart, as §3 says:
`fixture`, `twoDistricts`, `runFixture`, `kerbNow`; the oracles of `seeds.test.ts` and `splitSeeds.test.ts`
(`area2`, `inside`, `segDist`, …) stay the test side's own.

**Equivalences shown (J112).** A probe in the scratchpad ran each deleted helper, copied verbatim from the before-image,
against the kept one it now calls, imported from the tree by path: `hullRing` vs `hullOf` over 100 000 point sets (3 –
40 points, spans 16 cm to 2²⁴ cm, duplicates and lattice-exact collinear points), `insideRing(ring, p)` vs
`insideFace([ring], p)` over 1 000 000 cases (on vertices, on edge midpoints, on a vertex's y, random), the inline
comparator vs `compareKeys` over 100 000 pairs and 1 000 sorts (ASCII ids, prefixes, astral and lone-surrogate code
units, the empty key), the old `arrivalDot2` vs the planner's for every band [lo, hi] with lo = 0, 7, … 18 000 (12 860),
the old `arrivesSquare` and `cornerScale` vs the planner's (100 000 each): **0 differences**; `RAD_PER_CDEG`, `TOUCH_CM`,
`SCALE`, `M_TO_CM` `Object.is`-equal to the deleted constants. Positive controls (the copied `hullRing` popping on `< 0`,
`insideRing` testing `<=`, a length-first comparator) differ on 1 728 / 2 000, 6 694 / 20 000 and 1 399 / 2 000 cases, so
the probe sees a difference when there is one. **1.2.6's bound:** `hullOf` decides with `orient2d` (exact), `hullRing`
with the plain cross `(a.x − o.x)(b.y − o.y) − (a.y − o.y)(b.x − o.x)`; on lattice points (|x|, |y| ≤ 2²⁴, the kernel's
range; `snap` refuses beyond it) each difference is below 2²⁵ in magnitude, each product below 2⁵⁰, their difference below
2⁵¹ < 2⁵³: every intermediate is an integer a double holds exactly, so the cross's sign is `orient2d`'s and the two hulls
are the same list; the two tails were diffed line by line (the same sort `a.x − b.x || a.y − b.y`, the same pops on `≤ 0`,
the same `lower.pop(); upper.pop(); lower.concat(upper)`). **1.2.7:** the same loop (`j` from `length − 1`), the same
`ratio(p.y − a.y, b.y − a.y, 'length')` with the `k.ok ? k.value : 0` fallback, the same `p.x < x`; neither exact on the
boundary; siting's exact `insideRing` not substituted. **1.2.5:** `dmath.cos(lo · RAD_PER_CDEG)` with the same double
`PI / 18000` = 0.00017453292519943294 (never growth's …296, J302 Q8); the same four statements on `sides.ts`'s `unit` /
`dot`. **1.2.10:** `compareKeys` is the inline expression (`kernel/src/arena/keys.ts:13`); `a − b || compareKeys(…)` is
the inline tie-break. **1.2.12:** `kerbLength` was `return lineLength(points)`; it was read by `bentCutFabric.ts` only (no
test or testkit file imports it: grep). **1.2.13:** `width.ts` imports `@plat/kernel` and `@plat/tables` only, so
`ladder.ts → width.ts` makes no cycle. **1.1.6 (J302 Q6):** the kernel keys arenas by value — `facade/kernel.ts`
`platOf` reads `arenas.get(keyName(key))`, `arena/plat.ts` `sameKey` compares `layer` and `part`; S8 reads its key only
as a value (`k.plat`, `lineageHash`, `mint`, `addressOf`, `entityKey`, `pointLocate`, `resolve`, `rebuildAtStageEnd`)
and never writes it, so the frozen `GROUND_KEY` is the unfrozen literal's equal.

**Kept apart, as the plan says.** `spineHit`, `endOf`, `slideEnd` (1.2.5; J302 Q2, queue row L28): the ladder's
`spineHit` divides through `div` (both operands × 2²⁰), so a denominator in [2⁻²⁰, 1) passes where the planner's
`ratio(…, 'length')` refuses (floor 1); where both pass the quotients are bit-equal; `endOf` calls its own `spineHit`;
`slideEnd` re-derives the kerb point on the rings (the planner's on its sides). `generated(epoch)` (1.2.11; J302 Q5,
queue row L30). `SEAM_PORTAL_ROW` (C-0298, C-0316). Every refusal detail text verbatim (J263 Q6): no message string
changed (the diff touches none). Q39 / `BENT_CUT`'s batch path untouched (J302 Q4). `div` stays ladder's (read by
`bentCutFabric.ts` and `deepInterior.ts`); `cosCdeg` stays ladder's (the judge's corner floor reads it).

**API frozen (J263 Q1).** `src/index.ts` and `src/infill/index.ts` byte-identical (sha256 f2349765…, 214be044…). The
TypeScript checker's exported names with value / type flags and types (a scratch script over the before-image and the
tree): package barrel 692 = 692, infill index 120 = 120, identical; file level `ladder.ts` 23 = 23 (`kerbLength` out,
`hullOf` in; `TOUCH_CM` the same name and type `0.5`), `width.ts` 10 → 11 (`SCALE`), every other owned file identical.
Neither new name reaches an index; both are imported by path.

**NO-SHIFT (J260 (3)) and refusals (J264 (5)).** The before-image is the owns at the round's start, equal to `landed/M0-b-03.json`'s hashes (bentCutFabric
3da29477…, ladder 2362e0b6…, portals c61e5af8…, stage ef76fc0f…, width 699ba577…, deepInterior d2635966…, index
214be044…), copied with the tree into a scratch mirror outside the project; the same probe script ran there (before) and
in the tree (after), each run printing its hashes (S8's output whole, the L1 digest, the model root, the stage roots, the
lanes, blocks, infill records and report) and its refusal counts. **The fabric's families** (the bench's bentcut tasks at
seed 1: 300 F-CUT concave / holed, 800 full — 1 100 tasks): every line identical before and after (the result files'
sha256 aa1d4123f81deeaf… both; the 1 100 record hashes concatenated 239333518bc69b14 both), 0 records refused, 0
districts refused, lanes 9 086 = 9 086, blocks 9 344 = 9 344. The plan's `9c0f7288b693ecdf` is b-03 s4's census hash
by its checker's own `fam.ts`, which is not in this tree, and S5 has moved split seeds since, so it is not this round's
before-value; the before / after pair above is. **The base fixtures** (`runBase` flat and river, 900 ha / 30 ha walled,
seeds 1 – 5): the 10 runs byte-identical (model root, stage roots, S8's root, lanes, blocks, infill, report), bugs 0 = 0,
S8's two rows identical, districts refused 0 = 0, rung refusals 1 439 = 1 439. **The integrated CITY seeds** 1 – 7, 20,
23, 39, 44 (`runBase(FLAT_BLUEPRINT)` at the full CITY size): the 11 runs byte-identical (same fields), bugs 0 = 0,
`block-floor` and `seam-portals` rows identical, districts refused 0 = 0, rung refusals 8 731 = 8 731, warnings
(`W_CUT_SLID`, `W_DEEP_SPINE_REFUSED`) equal. **Fusion 1, 2, 11, 30** cannot run here: `bench/src/fusion/` is the
scaffold's empty index (M0-c-06's harness is not built in this tree); fusion 30's face 197 runs as `seeds.test.ts`'s
fixture (green). **Refusals (J264 (5), J290):** over the item's registered families 0 before, 0 after — no stage or
district refusal in any run; the rung refusals are the ladder's typed moves to its next rung (§4.6 step 8), counted
equal; none is a lawful-input refusal of the stage. Every refusal code and detail text verbatim (no string literal in a
refusal path changed: the diff touches none).

**Self-check (J183): the targeted mutants.** 32 targeted mutants in the lane's one mirror (`vitest run --maxWorkers=1 --bail=1` over
`test/infill/fabric/` and `testkit/test/layout/infill-fabric/`, the item's NEAR set, 16 files, 118 tests), each file
restored from the tree and `cmp`-checked, the mirror diffed clean and deleted at the end. **The earlier rounds' killed
mutants, re-created on the consolidated code, all killed:** s4's sixteen — K01 – K08, K09 (as K09f, the function-level
form s5's check used), K10 – K12, K14, K15, K17, K18 — and s5's C06; K19 / K20 and K37 / K38 stay the recorded
survivors (N-23, N-4; not re-run). **This round's lines:** X01 (`hullOf` returns its lower chain: 1.2.6), X03 (the
inverted `insideFace` in `withHoles`: 1.2.7), X05 (`SCALE = 1`: 1.2.13), X06 (the ladder's centidegree conversion
doubled: 1.2.8), X08 (the width law's L halved: 1.2.12), X10 / X11 (the planner's `arrivalDot2` / `arrivesSquare`
always pass, through the import: 1.2.5) killed; X12 (the planner's `TOUCH_CM = 1`, which ladder.ts re-exports) survives
this folder and is killed by b-02's pin in `planner/sides.test.ts` (1 failed | 8 passed). **The moved test support:**
S01 (`CELLS` with no gap and a full band), S02 (`arenaWays` empty), S03 (`P` with x, y swapped) killed. **Four
survivors, each on code the round did not change (pin gaps that held before it too; rows C1-1 – C1-4):** X02 (`hullOf`
keeps collinear points on its lower chain), X04 (`boundaryWays` in reverse key order), X07 (the continuation
tolerance's conversion × 10 — N-6's class: step 10's wiring has no crossroads fixture), X09 (`faceSides` given a corner
scale of 0). The round's own swaps are proved by value instead: `compareKeys` is the inline expression, `cornerScale`
the same loop, `RAD_PER_CDEG` `Object.is`-equal (the equivalence probe above), and the NO-SHIFT runs are identical.

**Fixed-round lines (the brief's C1 list) and where each stands.** 1.2.5 / 1.2.8 / 1.2.9: the planner's `arrivalDot2`,
`arrivesSquare`, `cornerScale`, `RAD_PER_CDEG`, `TOUCH_CM`, `M_TO_CM` read by path; `PI` is no longer spelt in the
fabric (the ladder's conversion reads the planner's `RAD_PER_CDEG`, which reads siting's `PI`); `spineHit`, `endOf`,
`slideEnd` kept with their headers. 1.2.6 / 1.2.7 / 1.2.12 / 1.2.13: one hull (`hullOf`), one point-in-face test
(`insideFace`), `lineLength`, one `SCALE`. 1.2.10 / 1.2.11: seven comparator sites → `compareKeys` (the plan's six plus
`portalInvariant`'s placed-portal tie-break, the same expression); `generated` kept. 1.2.14: the comments of §2's four
infill rows; no refusal detail text changed; `SEAM_PORTAL_ROW` kept. §3: equal twins into `support.ts` (above); no merge;
titles kept; the folder has 13 test files (36 describe / 100 `it`) because `splitSeeds.test.ts` (2 / 6) landed in S5 after
the plan counted 12 · 34 · 94 — unchanged by this round. API: identical (above). NO-SHIFT: identical (above).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| C1-1 | **`hullOf`'s collinear rule is unpinned (self-check X02 survives NEAR 118/118).** Popping on `< 0` instead of `≤ 0` keeps exactly collinear points on the lower chain; the OBB of `majorExtent` is the same box, but `reflexVertices` could stop a lid walk at a ring vertex lying exactly on a lower hull edge and measure a shorter depth. The code is the same before and after the round (the deleted `hullRing` popped on `≤ 0` too, and was equally unpinned). | A `ladder.test.ts` case: a ring with a vertex exactly on a hull edge and a notch beside it; `reflexVertices`' depth equals the distance to the whole lid. | M4 |
| C1-2 | **The spine order of `kerbFace` is unpinned (X04: `boundaryWays` in reverse key order survives NEAR).** The order fixes each `KerbSpine`'s index (an `EndPlan.index`, the ties of `spineHit`'s first-best); the run stays deterministic under the reversal, so it is a pin gap, not a fail-safety one. The round's `compareKeys` is the inline expression (probe: 100 000 pairs and 1 000 sorts equal) and the NO-SHIFT runs are identical. | An S8-run pin of the spine ids' order on a face bounded by three or more ways. | M4 |
| C1-3 | **Step 10's tolerance conversion at its call site is unpinned (X07: `continuationCdeg × RAD_PER_CDEG × 10` survives NEAR) — N-6's class.** No fixture forms a crossroads; `continuationVerdict` is unit-tested with its tolerance given. The round's `RAD_PER_CDEG` is `Object.is`-equal to the deleted constant. | N-6's fixture (a cut landing within attractCm of an interior junction, collinear within 6° admitted, otherwise refused). | M4 |
| C1-4 | **The corner scale `faceSides` reads in the fabric is unpinned (X09: a corner scale of 0 survives NEAR).** The planner's tests pin `cornerScale`'s value (b-02's R5 mutants); the fabric's call site reads the same function now, by path. | A fabric case whose kerb's round-joined corner merges two runs only under the spine's half-width. | M4 |
| C1-5 | **Fusion 1, 2, 11, 30 were not run before / after.** `bench/src/fusion/` holds the scaffold's empty index (M0-c-06 is not built in this tree), so the plan's fusion digests have no harness here; fusion 30's face 197 runs as `seeds.test.ts`'s fixture. | The closing check, or M0-c-06's own round, re-runs the four seeds against this round's tree once the harness lands. | M0 (session note) |

## Consolidation round C1 — the closing check's notes (lane `check/M0-b-03-consolidate-close-1`, 2026-10-18)

The verdict is `checks/M0-b-03-c1.md` (PASS). The rows below are minor under J180 / J202 / J273: each lies on code
whose behaviour the round did not change (the swaps are value-equal and the before / after runs byte-identical), fails
safely, or tightens a claim. "Survivor" means a targeted mutant of this check that the item's NEAR set (16 files,
118 tests) left green.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| C1-6 | **The orders behind the round's `compareKeys` sites are unpinned (survivors X12, X13, X14; X08 is C1-2; X10 equivalent).** Reversing `portalInvariant`'s spine order (X12), its placed-portal tie by id (X13) or `runS8`'s district tie by id (X14) leaves NEAR green. X12 / X13 change only the order of the row's problem list, which reaches `seamPortalDetail`'s text on a breached run with two or more problems (a refusal path no lawful run takes); X14 fires only for two districts of equal lineage. X10 (`warningList` reversed) is equivalent: `report.ts` counts warnings by code and writes them through `sortedRecord`. The swaps themselves are proven by value (this check's probe: 200 000 pairs, 2 000 key sorts and 2 000 `(s, id)` tuple sorts, 0 differences) and the 21 base / CITY runs and 700 family tasks are byte-identical before / after. | A `seamPortalsRow.test.ts` case with two planted breaches on two spines pinning the detail's problem order; a two-district fixture of equal lineage is not constructible from S6 and needs no pin. | M4 |
| C1-7 | **The ladder's slide reads its arrival band unpinned in the fabric (survivor X16), and `runS8`'s default key is read by no caller (survivor X20).** X16: `slideEnd`'s bound forced to 1 (any arrival passes) leaves NEAR green; the band's function is the planner's `arrivalDot2` / `arrivesSquare` (bit-equal by this check's probe, pinned by b-02's tests), but no fabric case has a gap edge whose arrival leaves the band. X20: `stage.ts`'s `input.key ?? GROUND` with `GROUND` set to part 1 leaves NEAR green — `runBase`'s S8 adapter (`base.ts`, `key: GROUND`) and the fabric's `support.ts` (`key: GROUND`) always pass the key, so the default (now `@plat/site`'s value-equal `GROUND_KEY`) is unexercised. | A `sharedVertex.test.ts` / `portals.test.ts` case where the gap's near edge is off-band and the slide takes the far edge or the next rung; a `runS8` call without `key` in one stage test. | M4 |
| C1-8 | **The plan's 1.2.8 ORACLE over-reads ladder.test.ts's 'step 10' pair (survivor X18), and the hull's collinear rule is equivalent in practice (survivor X02).** The 'step 10' tests pin `continuationVerdict` with its tolerance given; the fabric's conversion `dmath.cos(continuationCdeg(run) × RAD_PER_CDEG)` doubled at its call site leaves NEAR green — the same gap as C1-3 / N-6 (no fixture forms a crossroads). X02 (`hullOf` popping on `< 0` in both chains; C1-1) run on flat 900 ha 1 – 5, river 900 ha 1 – 2 and this check's 700 family tasks gives output byte-identical to the round's. | N-6's crossroads fixture covers X18; C1-1's ring case covers X02. | M4 |
| C1-9 | **N-4's two survivors are now killed (K37 antenna split off, K38 reflex pre-cut off).** On the consolidated tests both go red in `sharedVertex.test.ts`'s S8 runs (the antenna case 'S8 commits and its row holds …: the tip is refused, no lane starts there'; the bend case at seed 7). The S4 round's run-level pins close N-4's S8-run gap for these two rungs. | The hardening pass reads N-4 as closed for K37 / K38 (M0-x-05's per-rung coverage stands for the others). | M4 |

## Hardening round S7 — the builder's notes (lane `build/M0-b-03-fix-s7`, 2026-10-25 – 26)

The session's hardening round of M0-b-03 (J237 (2), J186, J192; the particulars J489 (a)–(g)): first the six lines the
session added (L20, L25, L28, Q65, Q70, Q87), then the twelve FIX-NOW rows of `checks/hardening-inventory.md`
(N-6, N-7, N-10, N-12, N-14, N-16, N-17, N-19, N-21, N-22, N-25, N-26). Choices row C-0426. Q39 is not this round's
(J489 (b): M0-x-04's façade door); Q60's rider is not in play (J489 (f)).

**The before-state (J489 (a); Q18 / Q19 landed at f849488c).** Taken on the tree at the round's start (the owns'
hashes `bentCutFabric` a9436ef2…, `ladder` 8b3ac4ea…, `portals` 6e8da98a…, `stage` 6a47ce45…, kept as the lane's
before-image) by scratch probes in the lane's mirror (`runBase` and `runS8` through the bench's own builders; nothing of
the probe in `plat/`): base flat / river 900 ha / 30 ha walled seeds 1–5 — 0 bugs, 0 districts refused, `unresolved`
3 (flat 1, flat 3, river 3); the integrated CITY seeds 1–7, 20, 23, 39, 44 (`runBase(FLAT_BLUEPRINT)`) — 0 bugs, 0 districts refused, `unresolved` 2 (CITY 3, 7), courts 60, rung (a)'s antenna corner refusals `antenna:refused:angle` 592 (32 – 80 a seed) against 204 antenna cuts;
F-CUT's 10⁵ faces at seed 1 (M0-b-04's `fcutTasks` / `runTask`) — cut 72 879, slit 4 454, block 21 241, court 1 367,
**unresolved 59**, at most 3 kernel calls; the residue family (1 000 whole districts at seed 1) and the M0 (b) family
(5 × 100 whole districts) — unresolved 1 + 1, 0 refused, 0 threw. The fusion harness (`bench/src/fusion/`) is still
the scaffold's empty index in this tree (C1-5), so fusion 1, 2, 11, 30 and 49 do not run here; the smoke's face 479
enters as a fixture rebuilt from the diagnosis's recorded coordinates (`diagnosis-c06-smoke.md` §2).

### The session's lines

* **L20 — the needle (FIXED, DECLARED shift).** §4.6 step 8 rejects a split whose child violates "minEdge, min angle
  or the class's minimum block width"; the fabric read the min angle at the cut's own corners and the floor on the L1
  child, so a cut whose band runs nearly parallel to another spine's — the smoke's 0.8° wedge, a 16 m kerb needle
  10–26 cm wide — passed. Now, once the insertion stands whole (its junction and portal rows written), each child's
  kerb is read and a cut leaving a **needle** is refused `needle` like a child below the floor (the lane taken out, the
  ladder goes on): a convex corner of an outer ring of kerb(child) whose two sides, read **along the ring** over the
  plot's minimum width (`faces.plot.minPlotWidthM`, 2.5 m — the "minimum usable width at the tip"), meet below the
  plot's minimum corner (`faces.plot.minInteriorAnglePlotCdeg`, 12°), lying on the cut's band (within its half-width
  and 2 · attractCm). A cheap exact pre-test (`needleSuspect`: some L1 edge of the child within 15° of parallel to a cut
  segment and nearer than the two half-widths and the margin) decides whether the kerb is read at all. Two readings were
  measured wrong on the way and corrected before landing: a check on the kerb before the end rows (a junction's wedge
  only appears once its row stands) and sides read at the first ring point 2.5 m away (a square end whose short side
  turns at once read as 9°). Pins: `needle.test.ts` (12): the pre-test passes an edge 3°, 8°, 11° and 14° off the cut and near it, and not 20°, nor 8° beyond the reach, nor the cut's own edge (a 5° pre-test is red: M38); the smoke's 0.8° tip a needle on the cut's band and not
  elsewhere; a square, an 80° corner and a hole none; the floor 12° vs 8°; base flat 2's junction-wedge spur none;
  bentcut round-joined #20's square end none (the along-the-ring read); S8 on a 10° wedge (an antenna split converging
  on a lane): the antenna rung refused `needle`, the face cut by a later rung, no recorded block kerb with a tip below
  12° on an S8 lane's band. Exactness: the pre-test switched off gives byte-identical S8 output and report on the ten
  base runs and 200 family districts. Census and shift below.
* **L25 — the S4 pins and KIs (FIXED / PINNED; one sub-item REPORTED).** Pins, each red on its mutant (table below):
  K13 (`portalGapBreach` gap from both widths: a 3.4 m lane 6.4 m from a 3 m portal is a breach), K16 (`tipInPortalGap`
  from max(portal, the lane band's top): 8 m from a 2 m portal is in the gap), K19 (a split child read against no part
  of the parent records no seed — the `noParentPart` test seam), K20 (every seed's clearance against its kerb
  component's best, holes counted, on the holed lands, and `kerbSeed`'s unsplit pole on a land holding a reservation
  hole: `holes.test.ts`), K21 (an antenna split landing on the vertex two
  seam chains of the district share goes under the PLANNED spine's seam, not the lower id's: `sharedVertex.test.ts`),
  K22 / K12 (the insertion read REACHED: with the planner's and the ladder's portal readings switched off by the
  `portalsUnread` seam, only the insertion read keeps the antenna's tip lane out — refused `portal-gap`, S8 commits, the
  row holds), K23 (`continuation.test.ts`: L in no seam, B through J the district's seam — refused
  `continuation-boundary`). The exactly-collinear antenna cut is **ADMITTED** (R-26, MAKE-IT-SUCCEED): at a landing on
  an antenna's tip (a spike of the ring) the judge reads both children's corners against the antenna's edge, so a cut
  continuing the antenna is two straight corners, never the 0° corner of a fictitious continuation (`ladder.test.ts`'s
  spike cases; the continuation and K21 fixtures cut by the antenna split); census below. The fewer-seeds case is
  pinned (K19's fixture; `splitSeeds.test.ts`) and measured: 0 occurrences before and after on every registered run.
  **REPORTED for M0-b-02:** the clipped cross-chain portal still reserves the full gap from the shared vertex
  (`spinePortals` places it AT the vertex; the planner's slide and `lengthAt` read one gap per `KerbPortal`, which has
  no reach of its own) — sizing it to what the row needs (an end AT the vertex only) needs a per-portal reach in the
  planner's `KerbPortal` and its slide (`planner.ts`, M0-b-02's owns); the ladder alone sizing it would make the
  planner's and the ladder's slides disagree. Fails safe (more reservation than needed).
* **L28 — the ladder half (FIXED, NO shift measured).** `spineHit` (ladder.ts) reads the planner's floor: plain
  `ratio(…, 'length')` on both quotients, so |cross(dir, e)| < 1 is no hit (J424); the 2²⁰-scaled `div` is gone from
  the reach rule. Pin: `ladder.test.ts` — a ray with |cross| ≈ 0.8, its crossing 375 cm out inside the 426 cm reach
  (which the old floor admitted): a kerb end; a crossing with |cross| ≥ 1 still a spine end. Sweep (the old floor
  swapped back into the final sources): the ten base runs, CITY 1 – 3 (with the Q70 pair's runs) and 200 family districts byte-identical to the final run (model root, S8's output, its report); F-CUT's 59 and the families' numbers unchanged by it — no changed outcome to declare.
* **Q65 — rung (c) completes (FIXED, MAKE-IT-SUCCEED, DECLARED shift).** The 59 F-CUT faces failed because their every
  end is a kerb end (a boundary with no spine) that must arrive square (C-0237 (10), §4.6 step 7: it "stays there,
  square to the line"), and the perpendicular from the longest run meets no side square. The slide's straight pass is
  unchanged; on a face above the substitution bound whose every straight foot was refused, each foot refused
  `kerb-arrival` is tried again in the slide's order **ending square** (`squaredFarEnd`: at each kerb end not square
  the cut stops a third of the cut or e_lo / 2 short and a stub leaves it square to the boundary — the foot of its
  perpendicular on the L1 edge it lies on). A face within (d)'s bound keeps its court; every face the straight slide
  cuts is as before. The 59 replayed: **59 cut, 0 unresolved, at most 2 kernel calls**; F-CUT's 10⁵: cut 72 840, slit 4 492, block 21 241, court 1 427, unresolved 0, at most 5 kernel calls (≤ 6), 0 refused, 0 setup refusals.
  Pins: `squared.test.ts` (7) — six of the 59 at depth 0 (the bench's F-CUT run) cut by rung (c), ≤ 6 calls; x05's
  round-joined #25 (M0-x-05's cut/court face) still a court with no squared end tried. The L20 needle rule is not the
  cause on any of the 59 (each is cut, none refused `needle`).
* **Q70 — the mint's live set (FIXED, NO-SHIFT).** `Run.live` is a `LiveIndex`: the list plus an address index and a
  lineage index, kept as the run pushes and pops; `mintOne` hands the mint only the entries on its record's `dup` chain
  and its address's `~k` chain (the mint reads only the set's contents), and the whole live list is checked once per
  district (`mint([], ctx.live, …)`, the mint's own check). No change to `mint.ts` was needed. NO-SHIFT: the old
  whole-list mint swapped back into the final sources gives byte-identical model roots, S8 output and reports on
  the ten base runs, the integrated CITY 1 – 3 and 200 family districts. Pins: `mint.test.ts` — the run beside its own identities (same lineages, same addresses) takes a
  free dup for each; a third time beside both earlier runs it walks the dup chain on to dup 2; beside squatters on its addresses it keeps its lineages and takes `~1` each. Timing (informative,
  KI-12; never a bar): quiet runs in the lane's mirror, one process at a time, the before-image's four sources swapped in and out (each run's model root equal to the census's): S8's wall time on base river 2 16.8 s before → 18.7 s and 18.5 s after (the needle reads and the squared second pass), on the integrated CITY 1 224.5 s → 218.3 s and 220.3 s (within run-to-run noise; the mint's share on a mid-round CPU profile of river 2, `mintOne` inclusive, 0.33 s → 0.07 s). The census's own runs (three probes side by side on the four cores) are not a timing.
* **Q87 — the lifecycle builder (FIXED, NO-SHIFT).** The hand-written `generated(epoch)` is gone; every lane, block and
  junction S8 writes takes `@plat/model`'s `generatedLifecycle(epoch)` (the same object, keys in §2.8's order). Proven
  with Q70 (both swapped back together: identical) and pinned (`mint.test.ts`: every record's stamp equals the
  builder's at epochs 0 and 3).

### The inventory's rows

* **N-6 (PINNED).** `continuation.test.ts` (4) drives step 10 through S8 with the antenna split continuing a dead-end
  lane to an interior lane L at J where B leaves J on the far side: collinear — admitted, a lane ends at J (a
  crossroads); 9° off — refused `continuation-angle` (inside 12° and 60°, so the tolerance's conversion doubled or ×10
  is red: C1-3, C1-8's X07 / X18); L the district's boundary — refused `continuation-boundary`; L in no seam but B the
  district's seam through J — refused `continuation-boundary` (K23).
* **N-7 (PINNED).** `portals.test.ts`: the west district's portals bear 270°, the east's 90°, within 6°.
* **N-10 (TEXT).** C-0426 states it: T34-1's commit clause covers the blocks the stop test made (`how` 'stop'); a
  court of rung (d), a work block of F-WORK, an `unresolved` block (tier 6) and an `empty` one are exempt by
  construction — none passed the stop test, so "below the τ drawn for its face" cannot hold for it, and the clause's
  other half (every face the ladder cut at or above its τ) reads every face that went on to the ladder.
* **N-12 (FIXED).** `continuationCdeg` and `substitutionSoftShare` are read once per district run and refused like
  every other cut cell (`BentCutFabric: cut/settings/continuationCdeg is not a number`, `… cut/ladder/
  substitutionSoftShare …`); no stand-in constant. Pin: `cells.test.ts` (3). The needle's plot width cell
  (`faces/plot/minPlotWidthM`) is refused the same way.
* **N-14 (FIXED).** The testkit support's `faceCase` finds the district face (and each hole's) by a point inside it
  (the drawn polygon's pole), never by ring equality. Pin: `facecase.test.ts` (5) — the note's round-joined face 2 at
  `check-m0b03/s/round-joined` and four one-face draws there (3, 18, 26, 34) that threw before.
* **N-16 (PINNED).** `abandon.test.ts`: the `endRowsFailAt` seam fails the first end rows on F-CUT holed #330 and
  #464 — no throw, the district commits, the face cut by a later candidate on its live slot; and the touched mark itself
  (K03): on the two-district case the first end rows failing with the face then not found abandons the run naming
  "was not found as it was after a 'end-rows' refusal" (an untouched refusal never re-reads the face: red, M18).
* **N-17 (PINNED).** `abandon.test.ts`: `takeOutFails` and `faceLost` on holed #330 — E_INVARIANT `S8 <district>: …`
  naming the cause, no lane, no block, no district report, the arena's version and its L0–L2 digests recomputed from
  nothing unchanged.
* **N-19 (FIXED).** `partition` snapshots the shared width map and restores it when `k.tx` refuses. Pinned in the same
  cases (the map equals its before-state, a foreign entry kept).
* **N-21 (FIXED, DECLARED shift).** A deep block whose spine the judge reads as a slit now tries the spine offset clear
  of the hole (the band of offsets where the line comes within the spine's half-width + 2 · attractCm of a hole of the
  block's kerb, the line just outside it on each side, the nearer first), before the court. Recovered (scratch scans
  of `holes.test.ts`'s land generator, before → after): 3 of 6 slit refusals over 240 thicker lands with a 2 m hole;
  0 of 8 over 216 lands with centred 2 – 10 m holes and 0 of 6 over 432 off-centre lands — there either offset leaves
  one child below the block floor (d_lo), which is N-2's floor reading (carried to M-1's re-fit), not this rule. Pin: `holes.test.ts` — the 120 × 48 m land with a 6 × 2 m hole (seed 1, slit
  before): the offset back lane cuts, two faces with a seed each, the hole in one, no slit, no court. No carry-forward.
* **N-22 (PINNED).** `seamPortalsRow.test.ts`: an extra baseLane portal whose vertex role names no vertex →
  `unresolved` (K21); a second portal with its own id at a lane end's vertex → `gap` and `two-portals` (K15).
* **N-25 (TEXT + harness reading; the record format WAITS, J489 (d)).** C-0426 corrects C-0344's KI sentence: the case
  (a parent part on one side cut in two by the spine's band, one part seedless) IS seen on a registered seed —
  integrated CITY 5 `block:db2f94wpgb4e9` (and fusion 28 per N-25). `seedless.test.ts` names and counts it: the
  block's kerb at the cut less its back lane's band, read side by side (a 50 cm raster), holds two parts on one side,
  one seedless (≈ 43 m²) — count 1; an ordinary split (the two-district fixture) none. The block record keeps one seed
  per L1 face (M1's records).
* **N-26 (PINNED).** C11: `splitSeeds.test.ts` — a split child read against no part of the parent records no seed (the
  fallback to the unsplit pole is red). C12: `holes.test.ts`'s N-21 case — the offset spine's child holds the hole, and
  its seed's clearance is the component's best with the hole counted (the parent branch's pole without holes is red).
  C04 / C13: equivalent, as recorded.

**The test seam.** `DistrictContext.faults` / `S8Input.faults` (`FabricFaults`, bentCutFabric.ts, not in an index):
`takeOutFails`, `faceLost`, `endRowsFailAt`, `portalsUnread`, `noParentPart` — each forces one path no honest input
reaches; no stage, runner or bench sets it, and absent the run is byte-identical (every probe here runs without it).

**The refusal census (J264 (4), N-58; J290), before → after, every run without the test seam.**

| family | stage / district refusals | `unresolved` (a stage FINAL outcome on lawful input) | other |
|---|---|---|---|
| F-CUT 10⁵ faces, seed 1 (depth-0 ladders) | S8 0 → 0, setup 0 → 0 | **59 → 0** | court 1 367 → 1 427, cut 72 879 → 72 840, slit 4 454 → 4 492; max kernel calls 3 → 5 (≤ 6) |
| residue family, 1 000 whole districts, seed 1 | 0 → 0, threw 0 → 0 | 1 → 0 | courts 85 → 90; S8-made needle tips 31 → 2; `needle` refusals 0 → 38 |
| M0 (b) family, 5 × 100 whole districts, seed 1 | 0 → 0, threw 0 → 0 | 1 → 0 | courts 25 → 25; S8-made needle tips 8 → 1; `needle` 0 → 7 |
| base flat / river 900 ha / 30 ha walled, seeds 1–5 | bugs 0 → 0, districts 0 → 0 | 3 → 0 | courts 22 → 22; `antenna:refused:angle` 4 → 0; needle tips 4 → 0 |
| integrated CITY 1–7, 20, 23, 39, 44 | bugs 0 → 0, districts 0 → 0 | 2 → 0 | courts 60 → 61; **`antenna:refused:angle` 592 → 0** (antenna cuts 204 → 371); needle tips (CITY 1 – 3) 6 → 1; `needle` 0 → 41 |

Every refusal class met, classed (N-58): **the stage's and the districts' refusals** — none before or after.
**`unresolved` (R-27)** — LAWFUL, MAKE-IT-SUCCEED: 0 remain on any registered family. **The antenna corner check
(R-26)** — LAWFUL (a lawful cut the judge misread), MAKE-IT-SUCCEED: 0 remain. **`needle` (new)** — a rung-level
refusal of a candidate S8 itself planned (OUR OWN INTERMEDIATE, never the input): §4.6 step 8's "reject if either child
violates … min angle", the ladder's designed move to its next rung like `floor` and `width`; no face is left uncut by
it (every face it touches is cut by a later rung or, within (d)'s bound, becomes the designed court). The rung-level
refusals in all (the ladder's typed moves) on base + CITY 10 281 → 9 438; on the families 6 349 → 6 408 and 2 816 →
2 833 (the `needle` lines). **Residual needle-like tips** (a block kerb's corner below 12° over 2.5 m on the band of a
lane minted before it): 1 + 2 + 1 remain on CITY 1 – 3 and the families (and 0 – 2 on CITY 4 – 44, not measured
before), each a short spur of the kerb at a T-junction's wedge on the block's bounding lane — bentcut holed #95's
`block:etg099rnfyfq0` (a later lane's T 2.4 m off, in the face across the lane) and holed #304's `block:7vrffpcmjtrme`
(a kerb vertex ON lane `way:d7x8egs6c96pv`'s centreline at the junction of `way:ayf3tjd6v65bp`) — the kernel's kerb
wedge geometry (C-0422's `corridor_split` wedges), not two bands converging; it fails safe (S9 commits the same kerb)
and is REPORTED for M0-a-09 (the kerb) with those fixtures.

**The DECLARED shift (rule (3)).** Model roots move on 20 of the 21 base / CITY runs (flat 4 byte-identical), and on
the families' aggregate hashes (residue fc3add20d3b51d7c → bcf4350cd86b6ebc, M0 (b) bc566d97f5e8a8d1 → 3213f64d559a8e5c):
lanes 16 845 → 16 910 and blocks 16 275 → 16 322 over the 21 runs — the formerly unresolved faces cut (flat 1: 154 →
166 lanes, flat 3: 134 → 167, river 3: 165 → 180, CITY 3: 1 319 → 1 357, CITY 7: 1 336 → 1 357), the antenna cuts
admitted (+167), the needle cuts refused and re-cut (+43 refusals), the offset spines (N-21) where a hole stood in the
way. The digests and goldens this moves: none of this item's (its tests read the fabric's fixtures, re-pinned here
where they named an old outcome: none needed); of other items' committed pins, RELATED at 1000 is red only where it is
red on the before-image (below) — M0-x-05's `cut/court` and `cut/slide` fixtures keep their outcomes (the squared ends
run only as rung (c)'s second pass above the substitution bound); M0-c-06's 50-seed smoke (not in this tree) should
expect every integrated seed's digest to move once more (as N-24 said of S4).

**The self-check (J489 (g); the mutants).** 39 targeted mutants, each applied alone in the lane's one mirror and run
against the item's two test folders (`--maxWorkers=1 --bail=1`), the mutated file restored from the tree and compared
after each. 35 were killed on the first pass; M09, M18, M33 and M38 survived it and each gained the pin named in its
row (the mint's third run, the K03 two-district case, `kerbSeed`'s unsplit pole with a hole, the pre-test's angles),
then was killed on a second pass with the pins in place; M17 survives as an EQUIVALENT mutant.

| mutant | the change | file | outcome | the first red test (or why it survives) |
|---|---|---|---|---|
| M01 | L20 needle rule off | bentCutFabric.ts | killed | the antenna split that would leave the needle is refused ‘needle’; the face is cut by a late… |
| M02 | L20 needle near-check off (any tip) | ladder.ts | killed | the smoke’s 0.8° tip is a needle when it lies on the cut’s band, and not when the cut lies e… |
| M03 | L25/R-26 spike corners off | ladder.ts | killed | the antenna split that would leave the needle is refused ‘needle’; the face is cut by a late… |
| M04 | L28 old ladder floor (div) | ladder.ts | killed | a near-parallel end is no spine hit: it stays a kerb end on its kerb point |
| M05 | Q65 squared ends not tried | bentCutFabric.ts | killed | F-CUT concave #106 (seed 1; before: unresolved, every rung refused): the depth-0 ladder cuts… |
| M06 | Q65 the stub not square (its foot 3 m along the edge) | ladder.ts | killed | F-CUT concave #106 (seed 1; before: unresolved, every rung refused): the depth-0 ladder cuts… |
| M07 | Q70 mint reads no live entry | bentCutFabric.ts | killed | the same run again beside its own entities (same lineages, same addresses): every entity tak… |
| M08 | Q70 address chain unread | bentCutFabric.ts | killed | beside entities holding the run’s addresses under other lineages: every entity keeps its lin… |
| M09 | Q70 dup chain stops at the first lineage | bentCutFabric.ts | killed | a third time beside both earlier runs (the lineages of dup 0 and dup 1 both taken): every en… |
| M10 | Q87 hand-written stamp (seq 1) | bentCutFabric.ts | killed | at epoch 0: every lane, block and junction carries generatedLifecycle(0) |
| M11 | N-12 continuation fallback 600 | bentCutFabric.ts | killed | cut/settings/continuationCdeg not a number: the run is refused, naming the cell |
| M12 | N-12 softShare fallback 0.05 | bentCutFabric.ts | killed | cut/ladder/substitutionSoftShare not a number: the run is refused, naming the cell |
| M13 | N-19 widths not restored | bentCutFabric.ts | killed | F-CUT holed #330 with takeOutFails: E_INVARIANT 'a lane refused by the floor could not be ta… |
| M14 | N-17 K07 abandoned run commits | bentCutFabric.ts | killed | F-CUT holed #330 with takeOutFails: E_INVARIANT 'a lane refused by the floor could not be ta… |
| M15 | N-17 K12 floor-undo not abandoning | bentCutFabric.ts | killed | F-CUT holed #330 with takeOutFails: E_INVARIANT 'a lane refused by the floor could not be ta… |
| M16 | N-17 K10 ladder goes on after abandonment (rung a) | bentCutFabric.ts | killed | F-CUT holed #330 with takeOutFails: E_INVARIANT 'a lane refused by the floor could not be ta… |
| M17 | N-17 K11 stack goes on after abandonment | bentCutFabric.ts | survived | EQUIVALENT: `ladderOn` on an abandoned run returns no children at once and the run's report is dropped with it, so the guard only saves pops |
| M18 | N-16 K03 end-rows not touched | bentCutFabric.ts | killed | the two-district case, the first end rows failing and the face then not found: the run is ab… |
| M19 | N-7 K44 bearing reversed | bentCutFabric.ts | killed | a portal’s bearing points out of the arterial into its own district: 270° for the west distr… |
| M20 | N-14 faceCase by ring equality (the old support) | support.ts | killed | round-joined, the note’s face 2: the case builds, its district owns the face the polygon dre… |
| M21 | N-22 K21 unresolved branch silent | portals.ts | killed | an extra baseLane portal whose vertex role names no vertex, beside its lane end’s real porta… |
| M22 | N-22 K15 per-vertex two-portals off | portals.ts | killed | a second portal with its own id at a lane end’s vertex (its vertex role the real one’s): two… |
| M23 | N-6 K23 bounding from the end spine only | bentCutFabric.ts | killed | L in no seam, but B — through J — the district’s seam: the end read on the interior spine L… |
| M24 | N-6 X07 tolerance x10 | bentCutFabric.ts | killed | 9° off the arrival (beyond 6°, inside 12° and 60°): refused continuation-angle, and the face… |
| M25 | N-6 X18 tolerance x2 | bentCutFabric.ts | killed | 9° off the arrival (beyond 6°, inside 12° and 60°): refused continuation-angle, and the face… |
| M26 | N-6 bounding never | bentCutFabric.ts | killed | L bounds the district (its east half the second district’s): refused continuation-boundary |
| M27 | L25 K13 insertion gap without the new lane | portals.ts | killed | the insertion read: a new lane wider than the portal it meets widens the gap (K13) — 6.4 m f… |
| M28 | L25 K16 tip gap from the portal width only | ladder.ts | killed | the antenna’s tip: a gap is max(6 m, 2 × max(the portal’s width, the lane band’s top)) (K16)… |
| M29 | L25 K12/K22 insertion breach ignored | bentCutFabric.ts | killed | with the planner’s and the ladder’s portal readings switched off (a test seam), only the ins… |
| M30 | L25 K21 portal under the ways by id only | bentCutFabric.ts | killed | the antenna’s lane ends on V and its portal is in way:b’s seam (the planned spine first), no… |
| M31 | N-26 C11 fallback to kerbSeed without the parent | bentCutFabric.ts | killed | fixture seed 4: every back-lane / through-alley block records no seed, every other block its… |
| M32 | L25 K19 a seedless child given its face pole | bentCutFabric.ts | killed | fixture seed 4: every back-lane / through-alley block records no seed, every other block its… |
| M33 | L25 K20 the unsplit pole without holes | bentCutFabric.ts | killed | a land holding a reservation hole, before S8: kerbSeed of its face lies in no hole and has t… |
| M34 | N-26 C12 the split pole without holes | bentCutFabric.ts | killed | over holed lands that stop as one deep block (two lengths, two depths, two holes, four seeds… |
| M35 | N-21 offset spines never tried | bentCutFabric.ts | killed | the 120 × 48 m land with a 6 × 2 m hole: the offset back lane cuts, two faces with a seed ea… |
| M36 | L25 K20 at makeBlock: the stop seed without holes | bentCutFabric.ts | killed | the 120 × 45 m land with a 6 × 10 m hole at seed 1: the spine runs onto the hole, is refused… |
| M37 | L20 sides read at the first ring point (Euclidean), not along the ring | ladder.ts | killed | a square end whose short side turns within the arm is no needle: the sides are read along th… |
| M38 | L20 pre-test at 5 degrees | ladder.ts | killed | an edge 8° off the cut and near it is suspect |
| M39 | Q65 squared ends below the bound too | bentCutFabric.ts | killed | a face within (d)’s bound (x05/round-joined #25, M0-x-05’s cut/court face): (c)’s straight f… |


**Gates (this machine: linux:Intel(R) Xeon(R) Processor @ 2.80GHz:4cpu:16gib, Node 24.12.0; W = 1).**
`PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile` exit 0; `corepack pnpm lint` exit 0
(eslint 1 178 files, 0 errors, 0 warnings; `lint: probe-red ok`); `corepack pnpm build` exit 0; NEAR at full strength
(`corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/fabric packages/testkit/test/layout/infill-fabric`)
exit 0, 24 files, 179 / 179. RELATED at 1000 (`PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest related --run` over the four changed
sources, on the final sources: the four's hashes unchanged since) — 224 files,
2 795 passed, 3 failed, exit 1; none is the item's (rule (3): no test of its own; no file on their import paths that
existed before the item), each a note for the session: (a) testkit `ladders/rungs-s8.test.ts` cut/antenna (M0-x-05's,
the small flat town seed 6: `{ 'S8 F-CUT antenna': 1 }` against the recorded `a@attempt>=1` line) — red identically on
this round's before-image; moved by M0-a-09's round S9 kerb and classed foreign there (M0-a-09-notes, reported to
M0-x-05); (b) testkit `runner/constructive.test.ts` kernel-reads-no-model from `testkit/dist` — the dist was not built
when RELATED ran; green replayed after the build gate; (c) bench `scan/scan.test.ts` K6-6 (M0-k-06's) — vitest's 5 s
default timeout on a whole-tree scan of plat/: 4 979 / 5 128 / 4 994 ms on the before-image, 5 035 – 5 465 ms after
(a timing, never a bar here; for M0-k-06: the case needs its own timeout). The tests added after RELATED ran (the
needle pre-test's, the mint's third run, `kerbSeed`'s hole, K03) are in the item's two folders and ran in NEAR at full
strength.

## Hardening round S7 — the closing check's notes (lane `check/M0-b-03-close-s7`, 2026-10-26)

The verdict is `checks/M0-b-03-s7.md` (FAIL on three pins: L20 / Y04, Q65 / Y19, Q70 / Y23 — the failing lines are
there, not here). The rows below are the check's other new findings; none is a blocker under the brief's rule (each
fails safely, is equivalent in practice on every honest run the seat measured, or tightens a claim). "Survivor" means
a targeted mutant of this check that the item's NEAR set (24 files, 179 tests) left green.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| S7-1 | **`squaredFarEnd`'s strict foot is unpinned (survivor Y18, equivalent in practice).** The stub's foot must be the perpendicular's foot strictly inside an L1 edge (`t > 0 && t < 1`; "a nearest point at a ring vertex is no square foot: null"). Read as `t >= 0 && t <= 1`, the committed lanes, blocks, block faces and S8 report are identical on the 16 formerly unresolved F-CUT faces the seat replayed (`fcutg` hashes): a vertex foot inside its normal cone arrives non-square and the judge refuses it `kerb-arrival` (at most an extra refused rung line). | One `squaredFarEnd` unit case whose stub point's nearest ring point is a vertex: null. | M4 |
| S7-2 | **N-21's "the nearer first" is unpinned (survivor Y37, equivalent in practice).** With the farther offset tried first, NEAR stays green and the 1 000 residue districts at seed 1 are byte-identical (lanes, blocks, block faces, report); on base 10 and CITY 1 no offset spine fires (the seat's counters in `mi`). | A `holes.test.ts` case whose hole lets both offsets cut, asserting the nearer one is the committed spine. | M4 |
| S7-3 | **`squared.test.ts` asserts "every end square" only through the judge.** Its titles say "≤ 6 kernel calls, every end square"; the body checks the outcome, the rung and the face counts, and the squareness of the committed lane's kerb ends is held only by the judge's own `kerb-arrival` check. | Assert `kerbEndsSquare` (or each end's arrival within the band) on the committed lane. | M4 |
| S7-4 | **N-25's pin is the before-image's record; after S7 the case is gone from integrated CITY 5.** `seedless-part.json` equals `block:db2f94wpgb4e9`'s record on the before-image (`m0`) exactly (27 kerb points; seeds (49617, 21756), (49079, 17316); a back lane). On the tree after the round the same block is `interior: court` with one seed (49865, 18401): its back lane is no longer cut. C-0426 (13)'s "is seen on a registered seed" therefore holds for the before-image only, and the round's own shift may have removed or moved the case. | The next round's choices row restates it ("seen on integrated CITY 5 before S7"); recount seedless split parts over the registered seeds on the tree (with the fusion harness when M0-c-06 lands). | M0 (with the fix round) |
| S7-5 | **RELATED's two reds predate the round.** (a) testkit `ladders/rungs-s8.test.ts` cut/antenna (M0-x-05's): `{ 'S8 F-CUT antenna': 1 }` against the recorded `{ …, 'S8 F-CUT a@attempt>=1': 1 }`, red identically in `m0` (the before-image) and `m1`; its import path runs through `bentCutFabric.ts`, which the round changed, but the red is not the round's (the builder classes it as moved by M0-a-09's S9 kerb). (b) bench `scan/scan.test.ts` K6-6 (M0-k-06's): vitest's 5 s default timeout on the whole-tree scan — 5 822 ms in the tree, 6 367 ms in `m0`, 6 152 ms in `m1`. | Session: cut/antenna to M0-x-05 (re-record or re-pick its fixture after M0-a-09's kerb); K6-6 to M0-k-06 (its own timeout). | M0 (session) |
| S7-6 | **The census's antenna count.** The seat's runs give `antenna:refused:angle` 592 → 0 over base + CITY (CITY 588, flat 4 / 5: 4), where C-0426 writes "596 → 0 (base + CITY)" and the notes "592 on CITY". Every other census number the seat re-measured equals the round's (F-CUT 72 840 / 4 492 / 21 241 / 1 427 / 0; residue 1 → 0, `needle` 0 → 38; M0 (b) 1 → 0, `needle` 0 → 7; base + CITY `needle` 0 → 43). | Restate in the next round's row. | M0 (the round's record) |

## Hardening round S8 — the builder's notes (lane `build/M0-b-03-fix-s8`, 2026-10-26)

Fix round S8 of the session's hardening round: the closing check of S7 (`checks/M0-b-03-s7.md`, lane
`check/M0-b-03-close-s7`) failed the round on three pins — L20 (survivor Y04), Q65 (Y19), Q70 (Y23) — and confirmed
every other line. Each line now has a pin red under the checker's mutant; the code of the three rules is unchanged (the
check found each rule right). Choices row C-0427.

| line | outcome | evidence |
|---|---|---|
| **L20** — the needle's "minimum usable width at the tip" (the sides read 2.5 m along the ring, C-0426 (1)) | **PINNED** | `needle.test.ts` 'a blunt-tipped needle is a needle …': a kerb whose sides converge 3° apart to a tip cut off square 30 cm wide — `needleTips` reports both tip vertices (0, 0) and (0, 30) (10.7° over the arm); the river 900 seed 2 figure (an end 42 cm wide, the sides 0.3° apart) reports both too; an end 3 m wide reports none. **Y04** (the sides read at the adjacent ring vertices) is red there (`expected [] to deeply equal [ { x: +0, y: +0 }, { x: +0, y: 30 } ]`): each tip reads about 90° at its neighbours. |
| **Q65** — the blocks the squared faces now get, recorded | **PINNED** (the DECLARED shift of C-0426 (2) recorded in this round) | `squared.test.ts`'s six faces (F-CUT concave #106, 748, 1274, 1361, 1920, 2015 at seed 1) each assert the one committed lane's chain (read from the arena's own tables by the test's `chainOf`, from the end with the smaller (x, y)), its width (to 10⁻⁶ cm), 2 blocks and 2 block faces, recorded from the tree as S7 landed it (table `SQUARED`). Each chain is three points: the straight cut, its corner K and the square stub. **Y19** (the leg L / 2) is red there on #106 (`expected [ [ -242122, 151783 ], …(2) ] to deeply equal [ [ -242097, 151990 ], …(2) ]`). |
| **Q70** — NO-SHIFT on the take-out path | **PINNED** | A test seam `FabricFaults.wholeLiveMint` (every mint reads the whole live list, the reading before Q70; no stage, runner or bench sets it — grep of `packages/*/src` and `bench/src`) and `mint.test.ts` 'a run that takes a lane out again …': the needle wedge (`support.ts`'s `needleWedge`, moved from `needle.test.ts` unchanged) refuses its antenna split 'needle' — the lane, its junction and its portal taken out — and a later rung mints at the same creation index; the run's minted entities, lane ids and block ids equal the whole-list run's, and no address takes a `~k`. **Y23** (`LiveIndex.pop` leaves both indexes holding the entry) is red there (`expected [ …(242) ] to deeply equal [ …(241) ]`: the stale lineage moves the re-mint to dup 1 and the run on). |

**Self-check (J183).** One mirror, `/home/user/maps-scratch/waves/selfcheck-build-M0-b-03-fix-s8` (`cp -a`; no
absolute link into the tree; `@plat/kernel` resolved inside it; deleted after). Y04, Y19 and Y23, the checker's
mutants as its verdict states them, each applied alone, run with `--maxWorkers=1 --bail=1` first on the pin's file and
then over the item's two folders, each restored by copy and `cmp -s`: 3 of 3 killed, each by its new pin (the first red
file in the folder run is the pin's). Without a mutant the pins are green (NEAR).

**Census (J264 (4), N-58).** No outcome moves: the round's one source change is a branch taken only when a test sets
`wholeLiveMint`, and the three pins assert today's outputs. The census is therefore the closing check of S7's after-
state, unchanged: `unresolved` F-CUT 0, residue 0, M0 (b) 0, base 0, CITY 0; `antenna:refused:angle` 0; stage /
district refusals 0. **Timing** (Q70, KI-12): none taken; the seam adds one comparison per mint.

**The closing check's other rows (S7-1 – S7-6).** Not this round's lines (none a blocker). S7-4 and S7-6 ask for a
restatement in the next round's row; C-0427 (4) restates both.

## Hardening round S9 — the builder's notes (lane `build/M0-b-03-fix-s9`, 2026-12-23)

The session's hardening round S9 of M0-b-03 (J237 (2), J238, J567; J832), the third leg of the merged round M0-x-04 S4 →
M0-b-02 S3 → M0-b-03 S9: queue rows Q39 (the fabric half, RL3), Q108 (the fabric half, RL7), Q199, Q102 with Q117's two
(i) cases (RL6), Q109, Q92 (a) and Q176 (b). Sources changed: `bentCutFabric.ts`, `ladder.ts`, `portals.ts`; `index.ts`
and every barrel untouched. Choices row C-0570.

| line | outcome | the change | pin (red without it) |
|---|---|---|---|
| **1 — Q39** S8's batches past the runner's door | **FIXED + PINNED** | `partition` sends the district batch through `sc.batch` when the stage's context carries the runner's door (`FabricStageContext.batch`, an optional member of the type), else to `k.tx` as before; the door takes the batch's own `workLimit` and charges it under `cut.kernelCalls`; a refusal restores the width map on both ways | `batchDoor.test.ts` (new, 6 tests; the two-district fixture under the runner's `run`): with a floor for `block` the row reads pass, count 2 = the committed batches; with a floor no face meets both districts are refused `E_BELOW_MIN_AREA`, nothing committed, the row reads failed, count 2 (x-02 note 32); door and façade give equal output, root and stage roots, S8's faces alone carrying S8's rank; the batch's own limit passed is two counted hits; the base run flat 1; a door that runs the callback and refuses leaves the width map entry for entry |
| **2 — Q108** (a) the distance past the vertex; (b) the ladder's own-gap rounding | **FIXED + PINNED** | (a) `spinePortals` writes `pastCm`, `at` stays the vertex; `slideEnd` and `tipInPortalGap` (ladder.ts) read M0-b-02's `portalReach`; (b) `slideEnd` tests an edge against the other gaps only (C-0406 (3)). `portalGapBreach` and the stage-end row untouched | `sharedVertex.test.ts`: the five cases re-recorded on the rule — the distance from the end TO THE PORTAL, through V, is the gap within 2 cm for an end that slid and never less for any; the tip 970 cm along with `pastCm` 44 free, refused without it; a portal 990 cm past V: an end planned 5 cm before V slides to 28 cm, S8 lays no lane at V (seeds 7, 13) and the row holds; 600 straight cuts beside a portal 76 – 81 m along a sloped spine all take the nearer edge |
| **3 — Q199** a refused kerb read taken for no needle | **FIXED + PINNED** | the cut is refused under its own cause, `kerb-unread`, the lane taken out, the ladder going on; the abandonment names it. A deep block's own spine goes through the same function: its block then keeps a court, as for any refused spine (0 cases on the registered seeds). Test-side fault `needleReadFailsAt` | `needle.test.ts`: the needle wedge with the second read refused — one rung line differs, by its cause; records, L1 digest, ways, widths equal the fault-free run's; with `takeOutFails` the district is refused `E_INVARIANT` with the cause in its text |
| **4 — Q102, Q117 (i)** a split child in two parts, one seed | **FIXED + PINNED** | `partSeeds(rings, parent, floor = LATTICE.attractCm)`: the pole of every component of the child's kerb inside the block's at the cut, the largest first, none thinner than 26 cm; `kerbSeeds` reads the kerb once (the one `const kr = kerb(o, face, …)` of the file) and `makeBlock` records them all; `kerbSeed` is its first. Both exported by path only | `partSeeds.test.ts` (new, 5 tests): the hand face at seed 263 — three seeds, each part of a child's kerb inside the block holding exactly one; hand rings: crumbs of 1 × 200 and 5 × 33 cm none, another block's part none, two parts both, the larger first. `splitSeeds.test.ts`'s `noParentPart` cases stay |
| **4 — Q109** the recount | **DONE (text)** | seedless parts of split children on the 16 CITY derivations: four before (fusion 25 `block:ebxh7bh5a96d2` 172 m² and `block:9gc9nk37y8egh` 47 m², fusion 6 `block:dqhgx522t7094` 29 m², integrated 38 `block:4wrpx01r22ktq` 200 m²), **0 after**; components under the floor 0 before and after on the served read; no split child lost its last seed. C-0426 (13) now reads: *seen on integrated CITY 5 before round S7; four on the 16 CITY derivations before round S9; 0 after it* | — |
| **5 — Q92 (a)** does a holed face with a refused plan end its ladder? | **PINNED; one FINDING FIXED** | yes: over this seat's own draw every such face ended cut, slit or court (below). The finding: a face left `unresolved` for another reason — see "The finding" | `holedStars.test.ts` (new, 3 tests): eleven stars under both contexts, `planCut` seen through `vi.mock`; star 281 by a test of its own |
| **6 — Q176 (b)** the order `LiveIndex.relevant` hands over | **PINNED, no source change** | — | `live-subset.test.ts` (P-c): every one-record mint's list equals the first-reach order, worked out in the test from the live list as it stands at that call (the same run under `wholeLiveMint`), entry by entry; a fifth case, survivors with the next address held by a stranger, gives lists with an entry on each chain ALONE, which tell the chain that leads |

**The finding of LINE 5 (rule (4): shown, made to succeed).** Star 281 of this seat's draw, under the MFCG preset: a slit
onto the hole and one cut leave a face lying round the slit like a C, 8 812 m², above rung (d)'s bound (8 502 m²). Rungs
(a) and (b) are refused `kerb-arrival` (they end on the district's bound, no spine there, not square); every foot of the
slide on the longest run leaves a child under the floor's width; none is refused for its arrival, so C-0426 (2)'s squared
ends had nothing to square, and the face stood `unresolved`. On the base too. Fix: when the slide and its squared feet
leave a face above the bound uncut, rung (b)'s cut and then rung (a)'s, refused only for their arrival, are tried ending
square by the same `squaredFarEnd`. Only a face that would otherwise stand unresolved reaches this, so nothing the ladder
settles today moves (0 such faces on every registered family).

**REPORTED for the session's ruling, not built — the judge reads a landing on a doubled ring edge on the wrong walk half the
time.** A slit lane, or an antenna, is walked twice by its face's L1 ring. `judge` (ladder.ts) takes the first nearest
edge, so a cut landing on one from the other side is judged with its children's rings swapped across it: lawful cuts
refused `width`, and unlawful ones passed on to the kernel, which refuses them `floor` and takes the lane out again (2
calls each). It fails safe — the floor is read again on the real children — but it costs cuts and calls: star 340 (MFCG)
took 87 kernel calls on one face, star 281 19, against F-CUT's 6 (the registered F-CUT faces stay within the bar). Reading
the edge with the cut on its left (a 15-line helper, tried in a mirror as vJ) brings both to 1 call. It moves output:
flat 1 – 6 and river 1 – 3 (900 ha) identical, fusion CITY 25 from 1 141 to 1 142 lanes, integrated CITY 20 from 1 396 to
1 394 lanes and 1 314 to 1 311 blocks. LINE 5 asks for no shift and nothing is left refused by it, so it is left as it is
and routed: a row for this item's next round, with a declared shift.

**DECLARED SHIFTS.** (a) LINE 1: S8's L1 faces carry S8's rank, 5, where they inherited S6's 4 (flat 1: L1 ranks
`{0:1, 1:1, 3:14, 4:185}` → `{0:1, 1:1, 3:14, 4:15, 5:170}`); no root or stage root moves, a saved arena's bytes do.
(b) `stages[S8].work['cut.kernelCalls']` is the batches' charged kernel work (flat 1, 2, river 1, 2: 0 → 11 203, 10 832,
11 369, 12 712); it is NOT in the unit the law is fitted in — the district report's `work.kernelCalls` stays the count of
cuts — and a hit is reported against `districtTxLimit`. (c) A work-limit hit of S8 is now counted. (d) An S8 commit's
kernel warnings are counted in `kernel.warnings` (0 on the measured runs) and `RunOptions.observe` sees S8's commits. With
no floor injected the block-floor count stays 0: the kernel evaluates no such row. (e) LINE 2, on the integrated CITY runs
alone (a fusion run has no seam): table below. (f) LINE 4: the infill record's seeds of the four blocks above.

| CITY integrated | lanes | blocks | what moves |
|---|---|---|---|
| 1 | 1 376 → 1 377 | 1 299 → 1 298 | roots, records |
| 3 | 1 356 = 1 356 | 1 300 = 1 300 | roots, records (one slide shorter) |
| 4 | 1 373 → 1 375 | 1 310 = 1 310 | roots, records |
| 20 | 1 396 = 1 396 | 1 314 = 1 314 | roots, records |
| 38 | 1 381 → 1 379 | 1 310 → 1 308 | roots, records |
| 2, 5, 23 | equal | equal | roots and records equal; one deep spine's refusal line, `none` → `width` |
| 6 | equal | equal | nothing |

Fusion CITY 1 – 6 and 25: roots, lanes, blocks and rungs identical; the seeds of 25's two blocks and of 6's one. Flat, river W
and river N × seeds 1 – 6 (900 ha, 30 ha walled): everything identical but S8's entry of the report and the ranks.

**The refusal census (J264, N-58), before → after.** Before = the tree before the round's first edit, in a mirror
(`waves/b03-s9-work/base`), M0-a-05's router files in it; after = the round's sources; probe `probe/census.mts`, one record per
run in `before/` and `after-vF/`.

* 16 CITY derivations (integrated 1 – 6, 20, 23, 38; fusion 1 – 6, 25; 19 084 → 19 081 blocks, 2 296 → 2 300 split) and 18
  base runs (flat, river W, river N × 1 – 6): stage refusals 0 → 0, districts refused 0 → 0, `unresolved` 0 → 0, the
  seam-portals row failed 0 → 0, `portal-gap` and `portal-two-portals` 0 → 0, `needle` 61 → 61, `floor` 3 → 3,
  `kerb-unread` – → 0. The harness's reading: S8 ≡ S9 beyond 0 → 0, `driftBeyond` 4 → 0 (fusion 25, integrated 38),
  `driftSeedless` 2 → 0 (fusion 25, fusion 6), S9 refused and kerb reads refused 0 → 0.
* `bench bentcut` (seed 1; F-CUT 20 000 faces, 1 000 whole districts, 500 signature faces, T34-1 on 10 000 draws): the two
  reports equal but for their times; `unresolved` 0 → 0, ≤ 5 kernel calls, every bar holds.
* This seat's holed stars (1 000 stars × two contexts, a family of no register): faces with a hole refused `flatten` 65
  (18 cut, 27 slit, 20 court), `far run` 227 (54 cut, 154 slit, 19 court); `unresolved` **1 → 0**; districts refused 0 → 0.
  Input LAWFUL, verdict MAKE-IT-SUCCEED, done. More than 6 kernel calls on one face: stars 47, 281, 340, 799 and 985, all
  under MFCG, before and after (the REPORTED row above).

**Self-check (J183).** One mirror, `/home/user/maps-scratch/waves/selfcheck-build-M0-b-03-fix-s9/plat` (`cp -a`; no link out of
it; `@plat/kernel` resolves inside it; removed). `b03-s9-work/mutants.py` restores the five sources and both test folders
from the tree, compared, before each mutant, and runs the pin's file at one worker, `--bail=1`; L2-M6
and L4 were run again after `partSeeds`' own-part test was simplified and the 990 cm case added. L6-M2 SURVIVED its first run
(in every case of (P-c) each listed entry stood on the `~k` chain, so leading with that chain's entries changed no list); the
fifth case was added for it, and L6-M1 – M3 were run on the final test. Control: the item's two folders, 207 / 207.

| mutant | the fault | first red |
|---|---|---|
| L1-M1 | the door never taken | the row's count: 0 commits seen |
| L1-M2, M2b | the batch's own limit dropped; 1 000 times it | the law asked for a count it has not; `E_WORK_LIMIT` never met |
| L1-M3 | the width map not restored on the door's refusal | 66 entries for 1 after the unmet floor |
| L1-M4 | the door hands the kernel an empty `expect` (x-02 note 32; runner.ts) | no district refused |
| L2-M1 | `pastCm` not written | the bend's `spinePortals` |
| L2-M2 | the ladder's slide on the full gap | the slid end 1 044 cm from the portal |
| L2-M3 | the tip on the full gap | the tip at 970 cm |
| L2-M4 | the `own` exemption dropped | the sloped spine: 75 of 600 lose the nearer edge |
| L2-M5 | the distance counted twice | the bend's `spinePortals` |
| L2-M6 | M0-b-02's floor dropped (planner.ts) | the portal 990 cm past V |
| L3-M1 – M3 | the refused read passed; the cause written `needle`; the lane left in | the wedge's rung line, twice; the district gone |
| L4-M1 – M5 | the first component only; the parent's test dropped; the component's own dropped (at floor 0, the 1 cm triangle — with the shipped floor equivalent: a pole 13 cm deep cannot round out); the order reversed; the floor dropped | the hand face; another block's part; the triangle; the order; the 5 × 33 cm crumb |
| L5-M1, M2 | the ladder ended after rung (a) on a failed plan; `flatten` turned into an ok cut (planner.ts) | `unresolved`; the case no longer met |
| L5-M3 | the planned cuts not squared | star 281 `unresolved` |
| L6-M1 – M3 | an entry met again moved last; the `~k` chain's entries put before the others; the `~k` chain walked first | (P-c)'s order, all three |

**For other items (nothing here is built).** M0-c-06: `bench/test/fusion/drift.test.ts` 'flat fusion seed 5 (test size): a
seedless stop part counted …' asserts at least one seedless part and now reads 0 — a DECLARED foreign red, to be
re-recorded at the landing. `bench/src/profile/analyse.ts` `NAMED_FNS`: the function on S8's path is now `kerbSeeds` (with
`partSeeds`); `kerbSeed` is called by tests only; the driver's one armed statement still stands on S8's path.
`kerbSeeds`' own refused read (a split child then records no seed) is REPORTED as asked: 0 refused of the 4 600 reads of the 2 300 split blocks' children on the 16 CITY derivations after the round (4 592 before), read back at the stage's end.

**Gates on the final files** (`tools/test_budget.py` read before each run): `install --frozen-lockfile` 0; `build` 0; `lint` 0
(eslint 1 330 files, 0 errors, 0 warnings, `probe-red ok`); NEAR — `packages/layout/test/infill/fabric` and
`packages/testkit/test/layout/infill-fabric` at the PR size (seed -1404737885; before the fifth case, seed 272726738, the same) — 207 / 207, exit 0; the scan tests of
`test/infill` (J812; `PLAT_FUZZ_RUNS=1000`) 6 files 34 / 34, exit 0. RELATED@1000, once for M0-b-02 S3 and this round, over
`planner.ts`, `bentCutFabric.ts`, `ladder.ts` and `portals.ts` (`PLAT_FUZZ_SEED=709314526`, 25 chunks of 12 files):
293 files, 3 653 passed, 2 failed, both on the declared list and neither from M0-b-02's `planner.ts`: (i)
`bench/test/fusion/drift.test.ts` 'flat fusion seed 5 (test size): a seedless stop part counted …', 0 where it asks for at
least 1 — LINE 4's declared shift, M0-c-06's pin (27 / 27 on the round's base in a mirror); (ii)
`bench/test/site/summary.test.ts`'s canary (relief-60 coarse seed 46; J772 (7)), FOREIGN: red on the round's base too, with
the same record hash `4c9647bf1591…`. After it `live-subset.test.ts` alone was changed (LINE 6's fifth case): NEAR is the run
on the final files, that file was run again at 1 000 under the same seed (5 / 5), and so was `lint`. Logs, stores and exit codes in `/home/user/maps-scratch/waves/b03-s9-work/` (`D/` the final runs).

## Hardening round S9 — the closing check's notes (lane `check/M0-b-03-close-s9`, 2026-12-23)

The verdict is `checks/M0-b-03-s9.md` (PASS). The rows below are the check's new findings; none is a blocker under the
brief's rule. "Survivor" means a targeted mutant of this check that the item's NEAR set (28 files, 207 tests) left green.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| S9-c1 | **LINE 3's pin holds the fault seam, not a real refused read (survivor L3-M5).** `tryCandidate` reads `const unread = !kc.ok \|\| run.faults.needleReadFailsAt === run.needleReads`. With the real branch put back to the old line (`if (!kc.ok) continue;`) and only the test fault refusing, `needle.test.ts` (15 / 15) and NEAR (207 / 207) stay green: no test makes a child's kerb read really refuse inside the needle floor. The source line is right by reading, and the brief prescribes the seam as the pin's form (no stage, runner or bench sets it; a real refusal is met 0 times in 5 008 needle reads at CITY), so this is a deliberate-writer escape, not a fail. | A case whose child's kerb read really refuses in the needle floor (round 2B's lay makes the refusal the door's own, so a construction that refuses on demand comes with it): the cut refused `kerb-unread`. | with round 2B (M0-a-09 S22 / S23), else M4 |
| S9-c2 | **Integrated CITY 4 moves under LINE 2, beyond the brief's prototype list (1, 3, 20, 38).** Lanes 1 373 → 1 375, blocks 1 310 = 1 310, root and records moved (`deep:cut` 113 → 115, `deep:refused:none` 13 → 11); S8 refused nowhere, `unresolved` 0, the seam-portals row holds. C-0570 (2) declares it. The check's attribution (one sub-change off per mirror): with the `own` exemption of the ladder's `slideEnd` alone dropped the run equals the before; with `pastCm` not written, or the tip read on the full gap, it equals the after — the move is LINE 2 (b), a deep spine that lost its rung to the rounding keeping it. With `ladder.ts` and `portals.ts` of the base under the round's `bentCutFabric.ts`, integrated 1, 2, 3, 4, 5, 20 and 23 equal the before in every field and 38 in all but its seeds. Rung (a)'s `refused:E_NOT_TWO_CROSSINGS` reads 68 → 70 over the 24 runs (one more on integrated 1 and on 4, in the moved layouts; the ladder goes on, no face left uncut). | None in the item. For the session's re-recording at the landing: the CITY seeds whose roots move are integrated 1, 3, 4, 20 and 38; 2, 5 and 23 move one rung line each. | — (the landing) |
| S9-c3 | **The components under LINE 4's floor are counted by the round's census only.** `partSeeds` drops a component thinner than `LATTICE.attractCm` in silence; the builder's census and this check's own recount read 0 such components inside a split block's stop kerb before and after on the served read (16 CITY derivations), and no child lost its last seed (no split block under 2 seeds; `partSeeds.test.ts` holds the floor on hand rings). No test and no field of a report counts them on a run, and round 2B's exact region is where the brief expects them (crumbs of 0.004 – 0.028 m² on 7 of the 16 seeds). | Round 2B's census of the fabric counts the components under the floor per seed and asserts that no split child loses its last seed to it (a census reading, or a count in the district report if the session rules a report field). | with round 2B (M0-a-09 S22 / S23), else M4 |

## Hardening round S10 — the builder's notes (lane `build/M0-b-03-fix-s10`, 2026-12-23)

One line, for the plan-first form of S8 (J824, J848): what the layout's side adds to the kernel's net. In the dark: new
files, no caller outside their tests, no standing source touched. Choices row C-0572.

| line | outcome | evidence |
|---|---|---|
| **LINE 1** — the kernel's net knows no street | **FIXED, PINNED** | `src/infill/plan/town.ts` (`readDistrict`, `cutLane`, `undoLane`; the readings `linesAt`, `lineEnds`, `runPortals`, `seamAt`), `plan/parts.ts` (`PlanParts`). Pins: `test/infill/plan/town.test.ts` (8 tests on a hand town, every value written out) and `bench/test/plan-first/` (48 towns). |

**The import, tried first (the entry asks).** `parts.ts` names the kernel's types by a type-only path import. The layout
package's `tsc -b` takes it (the declarations keep the path) and so does the linter; nothing is restated.

**What was compared on the towns** (900 ha, 30 ha walled; seeds 1 to 12; NEAR, seed 2026122310). Every reading twice: as the
district's batch comes, and with the batch's lanes on the copy against the arena that has committed them.

| | fusion | fusion, river | integrated | integrated, river | all |
|---|---|---|---|---|---|
| districts; gone through to the end | 94; 94 | 227; 227 | 150; 150 | 348; 348 | 819; 819 |
| lines that bound or touch (lines read for a far end alone) | 2 491 (218) | 2 866 (398) | 3 454 (438) | 3 667 (674) | 12 478 (1 728) |
| ends of lines; of them junctions; on a line of level 0 | 4 982; 4 321; 0 | 5 732; 4 973; 21 | 6 908; 6 080; 0 | 7 334; 6 420; 46 | 24 956; 21 794; 67 |
| seams; portals in them | 0 | 0 | 2 370; 2 975 | 6 652; 3 924 | 9 022; 6 899 |
| runs that bound; portals on the runs | 0 | 0 | 1 833; 2 921 | 2 097; 3 428 | 3 930; 6 349 |
| the seam of a lane end asked; not the first of several | 0 | 0 | 43 028; 561 | 44 417; 1 555 | 87 445; 2 116 |
| junction rows | 3 657 | 4 066 | 5 102 | 5 028 | 17 853 |
| cuts S8 made: lanes, taken out again, refused by both | 1 337, 1, 2 | 1 524, 4, 1 | 2 036, 5, 2 | 1 975, 7, 1 | 6 872, 17, 6 |
| of the lanes: slits; portals they left | 0; 0 | 0; 0 | 0; 439 | 1; 434 | 1; 873 |
| random sequences; lanes in them; arms on a junction of the plan's | 1 504; 8 813; 1 594 | 3 632; 20 814; 5 186 | 2 400; 14 089; 2 329 | 5 568; 31 981; 8 059 | 13 104; 75 697; 17 168 |

**Differences: none. Cuts of the four named kinds (Q284): 0. Slips of `splitFace` (Q283): 0.** So no district's comparison
stopped before its last lane.

**What the towns do not hold, and the hand town does:** a way of level 0 with a width (0 met in 48 towns), a lane onto a
crossing that lanes of the same plan made (S8 made none; the random sequences make 17 168), a closed way whose first point
moves, and all but one slit. The fusion run has no seams: its districts stand in for S6's.

**How the cuts and the planned spines are known (a reading of this seat).** `PartitionResult` holds neither: a committed
chain has its points where they landed and the vertices later lanes put into it, and cutting that chain would put a
landed point to the placement rule. So the test passes `splitFace`, `connectHole` and portals.ts's `portalWaysAt` through a
recorder (`spy.ts`, by `vi.mock`), beside the wrapper of the façade's `tx`; S8 gets the kernel's own answers. Each cut S8 put
to the kernel is made on the copy, those refused or taken out again too, and the parts are compared after each.

**Self-check (J183).** One mirror, `selfcheck-build-M0-b-03-fix-s10` (`cp -a`; no link into the tree; `@plat/kernel` resolved
inside it; removed at the end). Each fault alone, one worker, `--bail=1`, the source restored and compared after each. The three
the line names are marked ●.

| id | the fault | hand town | towns |
|---|---|---|---|
| M1a ● | a row of level 0 counts at a line's end | KILLED: 'a shore, the north street: [true, true]' | survives, integrated with a river 1 to 12 too: at none of its 46 ends on a line of level 0 does that line decide the state (each is compared with the kernel's) |
| M1b ● | a shore is a line | KILLED: `water:sea` among the lines | KILLED (integrated, river) |
| M2a ● | the portals of the district's own lanes alone | KILLED | KILLED |
| M2b | a portal round a far corner not read | KILLED | KILLED |
| M2c | the lines at a far end not read | KILLED | KILLED |
| M3 ● | the undo leaves a junction's arm | KILLED | KILLED |
| M4 | the first of several seams, always | KILLED | KILLED |
| M5 | no far district at a vertex a lane made | KILLED | KILLED |
| M6 | the undo leaves the lengthened lines | KILLED | KILLED |
| M7 | a closed way keeps its first point | KILLED | survives: no town has one |
| M8 | a split edge's end read as it is now, not as it was | KILLED | survives: the case needs a lane with both ends on one edge |
| M9 | the undo leaves the portal | KILLED | KILLED |
| M10 | a way that ends beside a passing one ignored | KILLED | KILLED |
| M11 | a lane's line in the cut's direction | KILLED | KILLED |
| M12 | the arena's junction gains an arm | KILLED | KILLED |
| M13 | the planned spine asked last | KILLED | KILLED |
| M14 | a way of level 0 without a width a line | KILLED | survives: no such way on those towns |

The towns column is integrated 1 to 4 where nothing else stands. 17 of 17 are killed on the hand town; the four faults the towns let
through are of shapes they do not hold.

**Refusals (J264, N-58).** Before = after: no standing source changed and nothing under `packages/*/src` or `bench/src` imports
`plan/`. S8 refused none of the 819 districts. `cutLane` refuses what `cutNet` refuses, and nothing of its own.

**Gates** (linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0; three workers; PLAT_FUZZ_SEED 2026122310; a
container restart between them, the logs kept). `install --frozen-lockfile`, `lint` (probe-red ok) and `build` exit 0 on the final
sources. NEAR at full strength (the item's two folders, `test/infill/plan`, `bench/test/plan-first`): 30 files, 246 / 246, exit 0;
`town.ts` was saved while its first file ran, so integrated with a river and the hand town were run again on the final source:
exit 0, the same counts. RELATED at 1000 over the two sources: 5 files (the new ones alone reach them), 60 / 60, exit 0. The tests under
`test/infill` that read sources from disk, at 1000: 5 files, 28 / 28, exit 0. `corepack pnpm scan`: 0
unreviewed, after one comment line of `town.ts` was reworded; that rewording is the only change after the runs above, and lint, build,
the scan and the hand town were run once more on it: exit 0.

**For the session.**

* **N-s10-1 — the owns.** `M0-work.json` does not name the two folders of this round yet, so `landed -- M0-b-03` cannot claim
  them. They and `bench/manifest.json` are recorded under `build-M0-b-03-s10` with declared paths; once the owns stand, a
  re-landing of the item claims them.
* **N-s10-2 — left to the planner's round.** `cutLane` does not judge: the class floors, the needle and
  `portalGapBreach`'s reading (a second portal on a vertex, a portal inside another's gap) are read on the copy by its caller,
  who then takes the lane out. The copy holds all they need. A lane's class is not on a line either: the round's signature hands
  in widths alone, and step 10's continuation will need the classes of the ways.
* **N-s10-3 — a street longer than the district.** The lines at a far end are read because `spinePortals` reads them today.
  It moves a plan only by a street's `bounding` flag, or where the far end stands within a portal's gap of the district's
  outline; it is kept so that the two readings are equal.

## Hardening round S10 — the closing check's notes (lane `check/M0-b-03-close-s10`, 2026-12-23)

The verdict is `checks/M0-b-03-s10.md` (PASS: LINE 1 confirmed, the three mutants the line names killed, every gate exit 0).
The rows below are the check's new findings; none is a blocker under the brief's rule. "Survivor" means a targeted mutant
of this check (43: 41 on `plan/town.ts`, 2 on the pin's harness) that the hand test and the town pin both left green: five
of them, K1d, K1e, K4b, K6b and K8i. Scratch: `/home/user/maps-scratch/waves/check-M0-b-03/s10/` (`mutants.py`, `mut/`,
`diff/`, `probes/`).

**Counts of the check's own runs (an empty pass is no pass).** The 48 towns of the pin at full strength, seed 731906: 819
districts, all gone through to their last lane; 12 478 lines that bound or touch (1 728 more read for a far end alone);
24 956 ends compared with the kernel's, 21 794 of them junction ends; 9 022 seams and 6 899 portals; 3 930 bounding runs with
6 349 portals on the runs; 87 445 askings of a lane end's seam; 17 853 junction rows; 6 895 cuts made again on the copy, of
them 6 872 lanes that stand, 17 taken out again, 6 refused by the arena and the copy alike; 873 portals the lanes left;
13 104 random sequences of 75 697 lanes, each taken out again. **Stops at a named cut (Q284) by kind and district: none.
Slips (Q283): none. Differences: none.** Twenty towns the round does not name (integrated 13 – 18 and fusion 13 – 16, each
also with a river): 378 districts, 2 901 lanes, 6 032 seams, 3 524 portals; 0 differences, 0 stops.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| S10-1 | **'Another line passes' is pinned for ways alone (survivor K4b, not equivalent).** `junctionAmong` asks that some other key of level 1 stand on two edges at the end. Read as 'on one edge', the hand test and the towns stay green: where another WAY merely ends, the second clause still answers (K4a dies), but a level-1 row that is no way and merely ENDS at a street's end is in neither. A differential run of the whole pin found the two readings equal at each of 23 718 calls on the 48 towns. On the seat's own case — a dead-end street of level 1 inside the district whose tip is where a wall of level 1 ends — the tree's copy reads `[true, false]`, as `kerb.ts` `readFace` does, and K4b reads `[true, true]`. The source is right. | Add that case to `town.test.ts`'s 'an end is a junction …' (the seat's `probes/zz-probe-shapes.test.ts` has it written out: `way:stub` from (0, 24 000) to (4 000, 24 000), `wall:w` on to (4 000, 27 000)). | M4 |
| S10-2 | **'A portal of another street of the seam is not on this one' has no hand case (survivor K8i, not equivalent).** `portalsOnLine` keeps a seam's portal only where it stands on a run of the line (`kerbPortals`' rule). Without the filter both pins stay green: each seam of the hand town holds one street, and on the 48 towns the filter removed nothing at any of 16 466 calls. On the seat's own case — `seam:ab` over the arterial and `way:mid`, the portal on the arterial 50 m from their meeting — the tree's copy gives `way:mid` `[true, []]`, as `spinePortals` does, and K8i gives it the arterial's portal. The source is right. | Add that case to `town.test.ts`'s 'the seams that hold a line …'. | M4 |
| S10-3 | **The ordinal clauses.** `waysOf`'s `ordinal === 0` (survivor K1d) is equivalent: `way` is not an indexed role and `rows.ts:115` asserts ordinal 0 for such a role. `junctionAmong`'s (survivor K1e) can only matter for an indexed edge role of level 1; the registry has one, `gate_opening`, and nothing under `packages/*/src` or `bench/src` writes it. The clause repeats `junctionEnd`'s own. | When a writer of `gate_opening` rows lands: one hand case with such a row of ordinal 1 at a line's end, held to `readFace`. | the milestone of that writer |
| S10-4 | **`lengthened` orders several runs; a committed way has one.** The function re-sorts a line's runs 'by their first two points' (survivor K6b), and `TownLine.runs`, `chainLine`'s 'runs end to end' and the comment of `lengthened` speak of several. The kernel allows a way one simple chain or ring: `tx.ts` `LINEAR_PARTS.way = 1` with the role-consistency row (no vertex of degree 3, one part). The seat's probe built a way with a loop hanging off its own branch vertex: refused, `E_INVARIANT (way, way:loop) branches`. On the 48 towns lines = runs (12 478), `lengthened` met no line of two runs in 62 528 calls, and of 390 ways handed to S8 none has a second run or is closed. So the re-sort is the identity, and the reading this check first planned to probe — that `lengthened` turns a hanging loop the arena would not — has no input. A closed way (a ring) is held by the hand town's `way:isle` (K6a dies). | Say in `lengthened`'s comment that a way is one run by the kernel's role consistency, or assert `runs.length === 1` in `readDistrict` and drop the sort. | M4 |
| S10-5 | **The builder's ledger row L-0982 discloses a listing.** It says the brief's named folder `docs/validation/s8-plan-first-2026-12-22/` was listed, the second time with the file names of its `look/`, none of them opened. The round's rule (8) permits that folder's `README.md` and `proto/` and says nothing else there is 'opened, listed or searched'. The folder is the managing seat's own diagnosis of `plat/`, not reference material, and the row discloses the listing; this seat did not open or list the folder and cannot say what the names are. | The session rules whether the disclosed listing needs anything more; this check does not judge it a breach of §17.1 (1). | session |
| S10-6 | **N-s10-1 seen again.** `M0-work.json`'s owns of M0-b-03 do not name `packages/layout/src/infill/plan/`, `packages/layout/test/infill/plan/` or `bench/test/plan-first/`; the round's eleven files are attributed by `build-M0-b-03-s10` with declared paths (`landed:verify … --item build-M0-b-03-s10: ok`). | The session adds the folders to the item's owns, as its brief says; a re-landing of the item then claims them. | session |
| S10-7 | **The pin's allowance for stops.** `towns.ts` accepts up to a fiftieth of a file's districts stopping at a named cut or a slip (`stopped.length <= districts / 50`). Measured: 0 of 819 on the pin's towns, 0 of 378 on the twenty others. | With the kernel's round for Q283 and Q284: 0. Until then the allowance stands; the notes of each run state the count. | M0, that round |
| S10-8 | **Two facts for the builder's mutant table.** (a) Its M1a ('a row of level 0 counts at a line's end') is written as surviving the towns; this check's K1c, the same fault, is red on fusion with a river at seeds 2 and 12 ('the ends of way:… the copy [[true,true]], the arena [[false,true]]'): the builder's towns column ran the integrated files only. (b) K1a ('a shore is a line') dies on integrated with a river, seed 2, by `lengthened`'s own `RangeError` ('no line of the edge a lane ends on holds it: (-51486, -9201)') while a lane is made on the copy, before any comparison; on the hand town it dies by a comparison ('water:sea' among the lines). | None needed; the pin is stronger than the table says. | — |

## Hardening round S11 — the builder's notes (lane `build/M0-b-03-fix-s11`, 2026-12-23)

The plan-first form of S8 (J824, J848): the ladder on the copy, in the dark. New files with their tests and no caller outside
them; the one standing source touched is `bentCutFabric.ts`, lent for a test-side switch (`FabricFaults.kerbRead`, read at the
kernel's three calls; absent, the expression is `kerb` as it was). No root, record or export moves. Choices row C-0580.

| file | what it holds |
|---|---|
| `src/infill/plan/ladder.ts` | `planDistrict`: §4.6's ladder on a district's copy, S9's rules among it; the switches (`PlanHow`), `AS_THE_ARENA` (all off) and `AT_THE_SWITCH` (all on); the keys of the cutting tree; the parts of a face; `settle`; `readEntry` |
| `src/infill/plan/judge.ts` | the judge, the largest circle, the pole, the short side, the needle's pre-test, on scalars; Q290's reading (`landingOnLeft`) |
| `src/infill/plan/edge.ts` | the record of a face for `exactRegionOfRecord`; the reader with and without `closeNecks`; the parts of an edge |
| `src/infill/plan/refused.ts` | the one function asked for the spines, the end and the landing: `todaysSpines`, `fallingSpines` (`alleys.md`, form H) |
| `src/infill/plan/groups.ts` | the groups, the stage's order over them, the reading at the stage's end |
| `src/infill/plan/{parts,town}.ts` | `PlanParts` gains `exactRegionOfRecord` and `closeNecks`; the points and runs of a line are frozen; `wholeLine` keeps a line's length per array |

| line | outcome | evidence | pins (red without it) |
|---|---|---|---|
| **1 — the ladder runs only in the arena** | **FIXED, PINNED** | With every switch off the plan is the arena ladder's on the exact edge, record for record: blocks, ways, junctions, seams, portals, `blockFaces`, the report whole (rungs with their draws' keys, stops, the three work counters, L_ref, limits, warnings), what was minted, and S8's root. Fusion and integrated 1 to 12, each without and with a river, and 500 stress faces a kind (six kinds) under the shipped limits and with each of the three set low: **0 differences** (the table below) | `bench/test/plan-first/ladder-*.test.ts` (8 files); `ladder.test.ts` 'the count of a face', 'what is read, and what is named'; `groups.test.ts` 'at each district's turn … the pair is the arena ladder's' (six slanted pairs; in some the first district moves the second's L_ref); `town.test.ts`'s three cases of S10's check and 'the points and the runs of a line are frozen' |
| **the count of a face** | **BUILT, dark** | `ownCount`: a face's `kernelCalls` is 0 or 1; the tries stay in the rungs and the counters, the largest number on one face is `counts.most`. The wedge: 3 off, 1 on, the same cut | `ladder.test.ts` 'the needle wedge's first face …' |
| **2 — two districts share a street** | **FIXED, PINNED** | `planInGroups`: the sentence of the amendment; the groups from the copies' vertices as the stage begins, L_ref and the limits read there too | `groups.test.ts`: the groups by hand; three districts round one crossing give three, two that share a corner alone are never in one; one town for the districts in lineage order, turned round and shuffled; the slanted pair. `switched.test.ts`: four towns in other orders, one root each |
| **3 — a block judged before the net round it is complete** | **FIXED, PINNED** | `settled`: read again when the district's net is complete, and at the stage's end where a later group's lane has reached a corner; a split block records the edge of every part of its halves. Cause and census below: **0 beyond** | `groups.test.ts` 'a street that ends at a stopped block's corner later …', 'the same from a later group's lane …'; `refused.test.ts` 'laid there, one half has no edge of that street …'; `switched.test.ts` (12 towns, every recorded edge against the arena's) |
| **4 — the judges** | **FIXED, PINNED** | to the bit on 10⁵ stress faces and on every call of twelve towns; cost below | `judge.test.ts` in both folders, `judge-towns.test.ts` |
| **4 — Q290** | **BUILT, dark, PINNED** | `cutOnLeft`. The hand ring as the line writes it, and each width the short side of the part `cutNet` makes. Stars 281 and 340: 19 and 87 calls on one face off, at most 1 on | `judge.test.ts` 'a landing on a lane the face walks twice'; `ladder.test.ts` 'Q290, line 4' |
| **5 — the keys of the cutting tree** | **BUILT, dark, PINNED** | `byTree`: every id is what its place says (`PLACE`); on twelve towns no lineage twice, no name the mint had to change (`counts.renamed` 0) | `ladder.test.ts` 'the keys of the cutting tree' (3 tests); `switched.test.ts` |
| **6 — Q220** | **BUILT, dark, PINNED** | `allLand`; the counts of the census below | `ladder.test.ts` 'a face whose road edge stands in several parts' (4 tests) |
| **7 — a refused spine** | **BUILT, dark, PINNED** | `fallingSpines`, rules 1 to 4 of form H; today's answer is the arena ladder's by line 1 | `refused.test.ts` (9 tests, the arm among them) |

**What line 1 compared** (the full-strength runs, seed 2026122311).

| inputs (12 towns a row, or 500 faces a kind) | districts; refused | blocks; lanes | slits; spines; courts; portals | tries; refused `width`; `contact`; `kerb-arrival`; `needle`; `floor` | districts a limit stopped |
|---|---|---|---|---|---|
| 500 faces a kind | 3 000; 0 | 32 853; 32 507 | 261; 2 393; 209; 0 | 50 272; 12 343; 967; 3 239; 219; 31 | 0 |
| 500 faces a kind, cut.candidates 9 | 3 000; 0 | 12 281; 9 835 | 143; 411; 79; 0 | 16 242; 2 958; 296; 1 395; 134; 14 | 1 122 |
| 500 faces a kind, cut.kernelCalls 6 | 3 000; 0 | 11 672; 9 126 | 141; 313; 112; 0 | 16 583; 3 325; 313; 2 075; 133; 16 | 1 080 |
| 500 faces a kind, cut.recursionDepth 2 | 3 000; 0 | 8 140; 5 921 | 89; 692; 72; 0 | 10 822; 1 526; 139; 2 667; 122; 0 | 1 659 |
| fusion river | 227; 0 | 1 631; 1 537 | 0; 133; 7; 0 | 2 486; 466; 71; 292; 7; 0 | 0 |
| fusion | 94; 0 | 1 337; 1 356 | 0; 113; 6; 0 | 2 052; 343; 36; 222; 4; 0 | 0 |
| integrated river | 96; 0 | 2 147; 1 993 | 0; 64; 31; 317 | 3 522; 691; 78; 479; 11; 0 | 0 |
| integrated | 96; 0 | 2 083; 2 004 | 0; 69; 19; 364 | 3 603; 648; 149; 544; 14; 0 | 0 |

The judge: 100 002 stress faces of 6 kinds, two cuts a face; calls held on the twelve towns: `interiorOf` 1 674, `judgeCut` 2 684, `shortSide` 3 328, `needleSuspected` 3 322, `poleOf` 200.
`switched.test.ts`: 12 towns, up to 6 groups, 1 892 recorded edges (420 of halves) held against the arena's: 0 beyond.

**The cause of the split block's drift (line 3), found first.** Read with the prototype's form (necks closed, today's keys and
spines) on the four towns the entry names, the stop edge less the spine's band against the halves on the finished map. (a) Fusion
48, `block:42nbxhfy512nf`, 77 cm: the case of FN's rule 4 — the back lane lands 28 cm from the end of `way:63`, 6 m wide,
whose round end stood in the edge the block stopped on; the half that has no edge of that street is read without it. (b) Fusion
36, `block:4wmka3nd4ftkz`, 142 cm: no street ends near either landing. The spine ends on a corner of the district no
street runs along; the harness takes a round band off the stop edge there, the kernel a flat one. That is a reading of the
clause and not land that moves. (c) Integrated 10 and 17 show none in this build. So the record cannot be mended by the landing
alone, and each half records its own edge.

**The census of line 3** (`driftBeyond`; probe `b03-s11-work/probe/census.mts`, one record a derivation in `census/`; every
switch on, groups, written by `insertChain`; the flag of line 7 handed in below the cut 0.674). Each recorded edge — a block's,
a half's, a further part's — against the edge read from the ARENA at the end (`exactRegionOfFace`, `closeNecks`), by the
harness's own clause (`blockDrift`).

| towns | spines | districts; refused | blocks | recorded edges | moved; the largest (cm) | **beyond** | lost; parts without a seed | read again; changed | further parts: stopped; cut; under the bound | blocks with a further part | back lanes; alleys |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 64 fusion, CITY | the ruled answer | 2 068; 0 | 66 692 | 87 531 | 4 352; 194 | **0** | 0; 0 | 5 032; 303 | 2; 0; 298 | 2 | 5 669; 15 193 |
| 64 fusion, CITY | today's | 2 068; 0 | 66 703 | 78 567 | 3 875; 194 | **0** | 0; 0 | 3 570; 241 | 2; 0; 298 | 2 | 5 702; 6 187 |
| 60 integrated, CITY | the ruled answer | 1 140; 0 | 79 062 | 97 760 | 3 396; 3 | **0** | 0; 0 | 4 899; 208 | 3; 2; 553 | 3 | 3 413; 15 302 |
| 60 integrated, CITY | today's | 1 140; 0 | 79 076 | 85 625 | 2 853; 157 | **0** | 0; 0 | 3 144; 139 | 3; 2; 551 | 3 | 3 440; 3 128 |
| 1 fusion with a river, CITY | the ruled answer | 48; 0 | 1 118 | 1 464 | 58; 1 | **0** | 0; 0 | 86; 5 | 0; 1; 4 | 0 | 91; 265 |
| 1 fusion with a river, CITY | today's | 48; 0 | 1 118 | 1 311 | 57; 1 | **0** | 0; 0 | 63; 2 | 0; 1; 4 | 0 | 93; 110 |
| 1 integrated with a river, CITY | the ruled answer | 19; 0 | 1 349 | 1 640 | 63; 150 | **0** | 0; 0 | 74; 3 | 0; 0; 8 | 0 | 39; 256 |
| 1 integrated with a river, CITY | today's | 19; 0 | 1 347 | 1 440 | 46; 150 | **0** | 0; 0 | 48; 3 | 0; 0; 8 | 0 | 39; 58 |
| 1 fusion, test size | the ruled answer | 9; 0 | 113 | 132 | 4; 1 | **0** | 0; 0 | 8; 0 | 0; 0; 2 | 0 | 5; 16 |
| 1 fusion, test size | today's | 9; 0 | 113 | 120 | 4; 1 | **0** | 0; 0 | 5; 0 | 0; 0; 2 | 0 | 5; 4 |
| 1 fusion with a river, test size | the ruled answer | 26; 0 | 153 | 172 | 0; 0 | **0** | 0; 0 | 5; 0 | 0; 0; 0 | 0 | 1; 19 |
| 1 fusion with a river, test size | today's | 26; 0 | 153 | 158 | 1; 1 | **0** | 0; 0 | 4; 0 | 0; 0; 0 | 0 | 1; 5 |
| 1 integrated with a river, test size | the ruled answer | 11; 0 | 190 | 211 | 6; 1 | **0** | 0; 0 | 7; 1 | 0; 0; 3 | 0 | 2; 21 |
| 1 integrated with a river, test size | today's | 11; 0 | 190 | 195 | 6; 1 | **0** | 0; 0 | 5; 1 | 0; 0; 3 | 0 | 2; 5 |

258 derivations; seeds 1 to 60 a kind at CITY and, named by the entry, fusion 83, 87, 92 and 118, the river towns of seed 2 and fusion 61 at the test size. Largest number of tries on one face: 5. Names the mint had to change: 0. Bug entries: 0. Faces left unresolved: 0. No case beyond the bound, none lost, no part of a half without a seed, with either answer.
An edge 'moved' by 1 or 2 cm has gained a lane's end on a slanted street since it was read; the larger ones are needles at an acute tip, whose width the clause measures and not their length. Fusion 23, 25, 83, 87, 92, 118 and integrated 38, 57, the places found before, are among the towns and hold none.

*What the census ran on.* It began before the last edit of `judge.ts` (its searches' work space, for speed; the other two files saved
later changed in comments alone). So 38 of its derivations were run again on the final sources (`census-final/`: every town the entry
names, the rivers and the test size, seeds 1 to 6; 38 330 blocks, 47 649 recorded edges): every record is the first one's in every
field but the times, S8's root among them. The other 220 rest on that and on line 4's pin, which holds the final `judge.ts` to the originals bit
for bit.

**The cost of the judges, before and after** (a CITY plan, every switch on but Q290's, three passes each in turn, on a box
running two other derivations; informative). The five judgements together, originals against `plan/judge.ts`: fusion 3
506 – 588 ms against 315 – 389; integrated 4 606 – 691 against 358 – 437. Of it the circle 298 – 371 against 187 – 218, the
cut's judgement 148 – 230 against 76 – 146; the short side is even. The whole plan reads 5.3 – 6.2 and 6.7 – 7.8 s in the same runs,
4.7 s for fusion 3 on a quieter box under the profiler: **the exact edge is some 60 % of it** (`arrange` alone 40 %), the cuts
on the net 14 %, the planner 4 %, the judges 7 %. Line 4's sentence that the judges cost as much as the planner was read
before M0-b-02 S4: its scalar `sides.ts` took most of what this line was to save. The next gain is the kernel's arrangement.

**Readings of this seat** (none changes a contract).

* *The plan's input* is S8's own `DistrictContext` without its faults: its `ways` carry the classes step 10 reads, its `widths`
  the widths. The band's flag of line 7 is one more optional member (`laneFallsToAlley`), false where none is handed in.
* *A stopped block is read again* where the number of streets at a corner that stood has changed, and where its face was cut
  again (a further part's cut, line 6). The part read is the one that holds the block's seed, not the largest.
* *`settled` keeps no list for line 1's comparison*: with it off a split block's list is empty, as today.
* *Further parts.* A face whose recorded land is left out and whose rest is under the bound has no block and no line in the
  report; its rest is counted. Where a further part is cut, the further parts in that face go with the children; those in the
  other half of a block its own spine split still take their turn, with their own rank.
* *Rule 1's line past a hole.* Today's two lines beside a hole follow the line through the circle's centre alone; the box's
  line has that one after it.
* *Rule 4 is taken by its letter*: the end of any wider street of the face, with or without a round end; a landing on no
  street counts as a street of no width.
* *A lane's name* is its lineage hash's address, looked up against the ids and lineages alive; where one is taken the model's
  mint is asked, over the whole list (`ladder.test.ts` holds the two equal).
* *The arena ladder's `portalIndex`* runs on after a refused candidate; the plan does the same under the count keys.

**Self-check (J183).** One mirror, `selfcheck-build-M0-b-03-fix-s11` (`cp -a`; no link into the tree; `@plat/kernel` resolves inside
it; removed at the end). Each fault alone, one worker, `--bail=1`, the source restored and compared after each. The faults the
entry names are marked ●. L1-8 and L2-1 survived their first run: the stars are held to the arena now, and the slanted pair
runs over seeds, in some of which the neighbour moves L_ref. The four of line 4 were run again on the final `judge.ts`, and L1-4, L1-8, L2-1, L6-3 and L6-4 on the final tests
(`mut-final/`): all killed.

| id | the fault | killed by |
|---|---|---|
| L1-1 ● | a try counted as a kernel call with the argument on | `ladder.test.ts` 'the needle wedge's first face: 3 calls as the arena counts them, 1 by …' |
| L1-2 ● | a draw keyed by attempt + 1 | `ladder-fusion.test.ts` 'seed 1' |
| L1-3 ● | the needle refusal charged | `ladder.test.ts` 'the needle wedge's first face: 3 calls as the arena counts them, 1 by …' |
| L1-4 ● | L_ref read once for all districts | `groups.test.ts` 'at each district's turn, in lineage order, the pair is the arena ladde …' |
| L1-5 | the count of portals taken back with a refused lane | `ladder-integrated.test.ts` 'seed 1' |
| L1-6 | the running count not taken back | `ladder.test.ts` 'the needle wedge's first face: 3 calls as the arena counts them, 1 by …' |
| L1-7 | a lengthened line left open to an edit | `town.test.ts` 'the points and the runs of a line are frozen, as read and as a lane le …' |
| L1-8 | S9's squared cuts of rungs (b) and (a) not tried | `ladder.test.ts` 'Q290, line 4: stars 281 and 340 under the MFCG preset cost at most one …' |
| L1-9 | an unread edge taken for no needle | `ladder.test.ts` 'a child whose edge cannot be read refuses its cut as `kerb-unread`, a …' |
| K4b ● | a wall that ends makes a junction | `town.test.ts` 'a wall of level 1 that merely ends at a street's tip makes no junction …' |
| K8i ● | another street's portal | `town.test.ts` 'a seam of two streets with a portal on one: the other carries none of …' |
| L2-1 ● | L_ref read at the group | `groups.test.ts` 'L_ref and the work limits are those of the district as the stage began …' |
| L2-2 ● | sharing tested by edge alone | `groups.test.ts` 'three districts round one vertex make three groups; two that share a c …' |
| L2-3 | the order handed in | `groups.test.ts` 'the town is one and the same for the districts handed over in lineage …' |
| L3-1 ● | the reading at the stage's end dropped | `groups.test.ts` 'the same from a later group's lane: read again on the finished map at …' |
| L3-2 ● | the reading at the district's end dropped | `groups.test.ts` 'a street that ends at a stopped block's corner later in the same distr …' |
| L3-3 | the halves' edges not recorded | `refused.test.ts` 'a wedge, its circle off its middle: the alley stands through the centr …' |
| L4-1 ● | one sum's order swapped | `judge.test.ts` 'the inscribed circle, its pole and the interior drawn; the short side; …' |
| L4-1b | an edge left out that can be nearest | `judge.test.ts` 'the inscribed circle, its pole and the interior drawn; the short side; …' |
| L4-2 ● | the walk with the cut on its right | `judge.test.ts` 'down at 25 m: 60 and 25 m wide' |
| L4-3 ● | the first visit of a doubled vertex | `judge.test.ts` 'down at 25 m: 60 and 25 m wide' |
| L5-1 ● | the place dropped from the key | `ladder.test.ts` 'a face's key is its parent's and its place; a block is its face; a lan …' |
| L5-2 ● | the count mixed in | `ladder.test.ts` 'a face's key is its parent's and its place; a block is its face; a lan …' |
| L5-3 ● | the portal left on the district's count | `ladder.test.ts` 'a face's key is its parent's and its place; a block is its face; a lan …' |
| L5-4 ● | a junction given index 1 | `ladder.test.ts` 'a face's key is its parent's and its place; a block is its face; a lan …' |
| L6-1 ● | the second part's seed dropped | `ladder.test.ts` 'the largest is cut: the other goes with the child face that holds it a …' |
| L6-2 ● | the block judged a second time in the child that holds it | `ladder.test.ts` 'the largest stops: it is the block, whole and recorded once; the other …' |
| L6-3 ● | the bound taken from the largest part | `ladder.test.ts` 'the largest is cut: the other goes with the child face that holds it a …' |
| L6-4 | a cut across recorded land let through | `ladder.test.ts` 'a cut that would cross land recorded already is refused `part`' |
| L7-1 ● | the order of an alley's two lines | `refused.test.ts` 'a hook, the centre of its box outside it: today's line alone' |
| L7-2 ● | the inside test dropped | `refused.test.ts` 'a hook, the centre of its box outside it: today's line alone' |
| L7-3 ● | the exchange for any cause | `refused.test.ts` 'only `width` leads to the exchange, only after the last try, and once' |
| L7-4 ● | the exchange tried twice | `refused.test.ts` 'only `width` leads to the exchange, only after the last try, and once' |
| L7-5 ● | the flag ignored | `refused.test.ts` 'a back lane refused because a half would be too narrow becomes an alle …' |
| L7-6 ● | the record left `back_lane` | `refused.test.ts` 'a back lane refused because a half would be too narrow becomes an alle …' |
| L7-7 ● | the width left a lane's | `refused.test.ts` 'a back lane refused because a half would be too narrow becomes an alle …' |
| L7-8 ● | rule 4 dropped | `refused.test.ts` 'laid there, one half has no edge of that street and grows past the bou …' |
| L7-9 ● | rule 4 on the landed street's width | `refused.test.ts` 'measured against both ends of every street wider than the one landed o …' |
| L7-10 ● | one seed a half | `refused.test.ts` 'an alley past the tip of a notch cuts an arm off one half: it stands, …' |
| L7-11 | a court at the end | `refused.test.ts` 'a back lane refused because a half would be too narrow becomes an alle …' |

**Refusals (J264, N-58).** Before = after for S8 as it runs: its one changed file reads the kernel's `kerb` where no test hands
a reader in. The plan: 0 districts refused, 0 plans refused by the arena at the write and 0 faces unresolved in every run above.
Its refusals of a cut are the arena ladder's, by line 1; `part` is the one new reason (line 6; 0 met on a town). A kerb that
cannot be read is LAWFUL input's refusal by the kernel, handed on as `kerb-unread` or `unresolved`: 0 met.

**Gates** (linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0; sources and tests final before every run of this
paragraph). `install --frozen-lockfile`, `build` and `lint` (`probe-red ok`) exit 0; `corepack pnpm scan` 0 unreviewed. NEAR at full
strength (`tools/session/near.sh`: `test/infill/plan`, `test/infill/fabric`, the testkit's `infill-fabric`, `bench/test/plan-first`; seed
2026122311): 48 files, 417 passed, 0 failed. The tests under `test/infill` that read sources from disk, at 1000: 6 files, 34 / 34, exit 0.
RELATED at 1000 over `bentCutFabric.ts` and the seven sources of `plan/` (seed 709314527, chunks of twelve): 319 files, 3 978 passed,
**8 failed, none of them this round's**. Four are on the head's declared list: `bench/test/site/summary.test.ts`'s canary, `s5ab/held.test.ts`
seed 13, `s5ab/q173.test.ts` twice. Four are on no list and were run on the round's base in a mirror (`plan/` away, `kerbRead` taken out;
`chain/base-four.log`), where they are red with the same values: `s5cd/trim.test.ts`'s two derived runs and `siting/selection.test.ts`'s
two source readings (N-s11-6, N-s11-7). Logs, stores and exit codes under `/home/user/maps-scratch/waves/b03-s11-work/` (`chain/`, `near/`,
`related/`, `census/`, `census-final/`, `mut/`, `mut-final/`).

**For the session.**

* **N-s11-1 — line 6 finds little under the ruled bound.** Of the 120 parts Q220 counted 12 were over 100 m², and the
  bound is the square of twice the band's shallowest plot; the census has the counts. What stays under it is counted
  (`further.under`), not recorded.
* **N-s11-2 — for S12.** The writer of the pins (`bench/test/plan-first/fabric.ts`) is a test's: no commit rung, no refusal of a
  single lane. `resultOf` there makes S8's `PartitionResult` of a plan and may serve as the reference; `planInGroups` returns a
  plan the write refused with its code and goes on.
* **N-s11-3 — for S13.** `PlannedBlockFaces.land` is the list line 6 asks for: `half` in the order of the seeds, then `further`.
  Read by today's clause (the stop edge less the spine's band) a town can still show a half beyond the bound; read by the list
  it does not.
* **N-s11-4 — the harness's round end** (cause (b) above): `drift.ts` `bandPolygon` rounds the band where the spine ends on no
  street. It matters to whoever keeps the old clause beside the list.
* **N-s11-5 — S10-1, S10-2 and the third shape** of the closing check are in `town.test.ts`; K4b and K8i die there.
* **N-s11-6 — two landings crossed; red on the base** (M0-c-01's folder with M0-b-02's source): `siting/selection.test.ts` 'no source of the
  package writes …' and 'it finds each planted write …'. Its reading `kept-arrays.ts` lists every `x` or `y` assigned anywhere as a point
  moved, and `infill/planner.ts`'s constructor assigns its two work arrays `this.x = a()`, `this.y = a()`. No point is moved there; either the
  reading passes over a class's own arrays or the planner names them otherwise. `vitest related` shows it only to a round that reaches the
  file, so every later round will meet it until then.
* **N-s11-7 — `s5cd/trim.test.ts`'s two derived runs are red on the base**: the trims and prunes of stage 3 read [14, 11] for [13, 11] (site
  fixture, 2 000 ha, seed 5) and [8, 6] for [9, 9] (CITY, seed 8 under `{ S5: 1 }`). The checks before them hold (no refusal counted); those
  after them are not reached. The cause is upstream of S8 and was not looked for here.

## Hardening round S11 — the closing check's notes (lane `check/M0-b-03-close-s11`, 2026-12-25)

The verdict is `checks/M0-b-03-s11.md`: **FAIL on one point of LINE 3** (the seed of a piece read again has no pin; row
N-s11-c1); lines 1, 2, 4, 5, 6 and 7 confirmed, 44 of the check's 45 targeted mutants killed, every gate exit 0 or red
only where the head declares it or the round's base is red with the same values, the refusal census not risen. The rows
below are the check's findings; but N-s11-c1 none is a blocker under the brief's rule. Scratch:
`/home/user/maps-scratch/waves/check-M0-b-03/s11/` (`plan.md`, `mutants.py`, `mut/`, `probes/`, `p1/` – `p5/`, `near/`,
`scans/`, `related/`, `alone/`).

**Counts of the check's own runs (an empty pass is no pass).** NEAR at full strength, seed 58120713: 48 files, 417 tests
passed, 0 failed; the plan against the arena ladder on 3 000 stress faces (32 853 blocks, 32 507 lanes, 50 272 tries), the
same with each of the three limits set low, and on 48 towns (513 districts), 0 districts refused. The disk readers of
`test/infill` at 1000: 6 files, 34 / 34. RELATED at 1000, the same seed: 319 files, 3 978 passed, 8 failed in 5 files
(three files on the head's declared list; rows N-s11-c5 and N-s11-c6 for the other two). Own probes: P1 towns 13 – 16
of four kinds (155 districts) and 360 stress faces of face seed 3, plan equal to arena; P2 towns 7 – 10 switched, every
order one root; P3 the census on the 17 derivations line 3 names, each answer: 0 beyond in 34 runs (20 516 recorded pieces
at CITY with the ruled answer); P4 the judge on 20 004 faces of face seed 5, bit for bit; P5 the recorded seeds of four
towns under M3c.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| **N-s11-c1** | **The seed of a piece read again has no pin (LINE 3's failing point; mutant M3c).** `record` (plan/ladder.ts:1110) takes the pole of the finished part. With `const seed = s.seed` there the five hand tests and `bench/test/plan-first/switched.test.ts` (13 / 13) stay green: `heldToMap` and `recordsHold` find the finished part BY the seed and compare its edge. Not equivalent: on four towns with every switch on, 7 of 4 716 rows of recorded seeds differ, 5 pieces, by 1 cm, 6 cm, 8 cm, 17 cm and 42 m (`p5/pristine.json`, `p5/M3c.json`; S8's root is the same, for it holds no seed). The code is right | **the round's next fix seat, not deferred**: a hand fixture in which the reading again moves the pole of a block and of a half; the recorded seed (`seeds`, and the half's entry of `land`) equals `poleOf` of the finished part and differs from the seed it stopped with; red under `const seed = s.seed` | this round |
| N-s11-c2 | A piece whose seed lies in no part of the finished edge keeps its stop edge, silently: `record` returns false where no part holds `s.seed`; `settle` and `settleOnMap` pass over a piece whose face is not found or whose edge cannot be read; none is counted. 0 met: 0 beyond in P3, 0 'lost' in the builder's 258 derivations | a count beside `settled.read` / `moved` and a warning at the switch, with the readers of the list | M0-b-03 S13 |
| N-s11-c3 | `reachedLater` asks the corners a face had when it stopped (or was last read). A later group's lane that lands on the shared street BETWEEN two of them makes a vertex the stopped face did not have; such a piece is not read again at the stage's end. Read, not shown: no case beyond the bound in P3 or the census | at the switch, ask the ring of the finished face | M4 unless S13 meets it |
| N-s11-c4 | For the session: the builder's second seat ran `git status` and `git log` once (its own ledger row L-1012 says so; nothing was changed). Against the working rule that no seat runs git; no clean-room breach | the session's note | — |
| N-s11-c5 | `growth/s5cd/trim.test.ts`, two derived runs red at 1000, seed 58120713, in the tree and on the round's base alike: the site fixture at 2 000 ha / 160 ha walled, seed 5, `[14, 11]` for `[13, 11]`; at CITY, seed 8 under `{ S5: 1 }`, `[8, 6]` for `[9, 9]`. On no declared list; not the round's (stage 3 runs before S8; the builder's N-s11-7 has the same values) | for the session, with M0-c-04 / M0-c-05's rounds; the head's declared list should name it meanwhile | the owning item's round |
| N-s11-c6 | `siting/selection.test.ts`, two source readings red in the tree and on the base alike: the reading of kept arrays lists `infill/planner.ts: this.x = a()` and `this.y = a()` as points moved; they are the work arrays of a class of M0-b-02 S4. On no declared list; `vitest related` shows it to every round that reaches the file (the builder's N-s11-6) | for the session: the reading passes over a class's own arrays, or the planner names them otherwise; the declared list should name it meanwhile | M0-c-01's or M0-b-02's next round |
| N-s11-c7 | The round moved the star fixture out of `fabric/holedStars.test.ts` into `fabric/star.ts` for line 4's pin (the item's own folder; L-1012). No seat runs git and the S10 mirror predates the file, so that the test's assertions are unchanged was read from its text and its green run at full strength, not shown by a diff | the steward's commit diff shows it at a glance | — |

## Hardening round S12 — the builder's notes (lane `build/M0-b-03-fix-s12`, 2026-12-25)

The plan-first form of S8 (J824, J848): the write and the commit rung, in the dark. New files with their tests and no caller outside
them; no standing source outside `plan/` is touched. No root, record or export moves. Choices row C-0639.

| file | what it holds |
|---|---|
| `src/infill/plan/prove.ts` (new) | `recordOfPlan`: the kernel's record of a plan with the lanes' vertex rows; `provePlan`: every face answered for, then the kernel's `proveSubdivision`; `laneOf`: the lane a refusal belongs to, off its text and the record |
| `src/infill/plan/write.ts` (new) | `loaderOf`: several plans in one batch by `loadSubdivision`; `resultOf`: `partition`'s result made of the plan; `handOn`: the widths, the live list, the sink's warnings; `townStage`: the stage of a grouped run, with today's form as its member |
| `src/infill/plan/groups.ts` | the commit rung; a group is one batch; `Planned` gains `commit` and `today`, and its plan is null where today's form cut the district |
| `src/infill/plan/ladder.ts` | `DistrictPlan.ended`: each face as it ended; the bar list, one more argument of `planDistrict` |
| `src/infill/plan/parts.ts` | `PlanParts` gains `proveSubdivision` and `loadSubdivision` |

| line | outcome | evidence | pins (red without it) |
|---|---|---|---|
| **1 — the records are pinned by no digest** | **FIXED, PINNED** | S8's output (lanes, blocks, infill with seeds, stop records, seams, report and live list) deep-equal, `Object.is` at the leaves, to the arena ladder's on the exact edge, the plan proved and loaded at each district's turn, no `entry` handed in: fusion and integrated 1 to 12, each without and with a river, and 500 stress faces a kind (six kinds) under the shipped limits and with each of the three set low: **0 differences**, the list `land` empty throughout. The loader's root is the root of the oracle's writer on the 48 towns, as the arena cuts and in groups with every switch on | `bench/test/plan-first/ladder-*.test.ts` (8), `written-*.test.ts` (4, new); by hand `write.test.ts` (two districts with a seam, the wedge; the sink's warnings; the batch `partition` asks for) |
| **1 — the allowance for stops** | **0** | `towns.ts` asks for no district stopped, and prints the kind and the district of one that is. Met: 513 of 513 districts replayed whole, `stopped []` in all four files | `bench/test/plan-first/town-*.test.ts` (4) |
| **2 — a lane refused at the write has no rung** | **FIXED, PINNED** | the rung as the entry has it. Uses on the towns and the stress faces of this round's pins: **0** (`firstPlans` asks for it on every grouped run); the bar itself is read at the switch (S13) | `commit.test.ts` (new; every case alone and in a group of three), `write.test.ts` 'the layout's own two tests …', `groups.test.ts` 'a district planned again … keeps them too', `ladder.test.ts` 'every face is written down as it ended' |
| **3 — the seed of an edge read again** | **PINNED**, no change of the source | by hand both forms of a record: a field of twelve sides stops, the neighbour's back lane reaches into its corner, the pole moves. On the 48 towns every piece whose edge was read again and changed: 15 of 7 964 pieces, 3 of them with another seed (one of them on integrated 4), each the pole of the finished part; every other recorded seed is the pole of the edge recorded beside it | `ladder.test.ts` 'the seed of a piece whose edge is read again' (2 cases); `written-integrated.test.ts` seed 4 |

**What the towns gave** (`written-*.test.ts`, 12 towns a row at the test size; five derivations a town: at each district's turn by the loader and
by the oracle's writer, the districts asked for, in groups by the loader, in groups by the oracle's writer without the reading at the end).

| towns | districts; in a later group | lanes | groups at most | pieces of land | edges read again and changed; of these with another seed | changed once more since |
|---|---|---|---|---|---|---|
| fusion | 94; 69 | 1 449 | 6 | 1 540 | 1; 0 | 0 |
| fusion, river | 227; 137 | 1 623 | 6 | 1 821 | 3; 1 | 0 |
| integrated | 96; 70 | 2 153 | 5 | 2 300 | 4; 1 | 0 |
| integrated, river | 96; 65 | 2 105 | 5 | 2 303 | 7; 1 | 0 |

Two of the CITY towns the entry names, looked for again by the same test in the mirror (a run, no pin): fusion 87 has 7 edges changed and 3 seeds moved, as the entry counts them;
integrated 10 has 2 edges changed and no seed moved, so its one case is not met in this build. The two forms of the write gave one map there too.
The live list compared on line 1's runs: 28 825 entries on the towns, 248 884 on the faces.

**Readings of this seat** (none changes a contract).

* *The rung comes after the group's other writes*, district by district in lineage order: the proved plans go in one batch, a refused batch
  is written plan by plan, and only then is a refused district planned again. The plans of a group read nothing of each other, so the map is the same as if each took its turn.
* *A bar holds for a chain laid either way round*: the same cut from the other end is the same lane, and would be refused again.
* *The bars add up*: each new plan is made without every lane barred before it.
* *Which lane, where several end on a point named*: the points in the order of the text, and of several lanes at a point the last
  laid, for the others stood when it came. A lane that only passes a point does not end there.
* *Any refusal of a write takes the rung*: the proof's, the door's (`outline`, `far`, `row`, `bend`, E_KEPT, E_WORK_LIMIT) and the commit's. One that
  names no point a lane ends on leads to today's form at once.
* *A face taken up again by a further part's cut ends twice*, and the older entry names it as it was. So the test asks for one entry a face
  only where no further part was cut, as the entry says.
* *The batch* is `partition`'s own: the block-floor row, the sum of the kernel counters' laws over the land, the runner's door where the
  context has one. Of several districts its scope is the stage's, for a `BatchScope` names one district.
* *The report names the district* by `Planned.job`, with the refusal in `Planned.today`. `S8Report` and `RungUse` are standing records
  and have no field for either; S13 adds it.
* *§4.6 step 8, "no rung restarts anything above F"*: the commit rung plans a district again. It is the round's ruling and not a
  restart of the pipeline: it stays in the district's batch, draws nothing new (the streams hang on the faces) and ends after eight.

**Self-check (J183).** One mirror, `selfcheck-build-M0-b-03-fix-s12` (`cp -a`; no link into the tree; `@plat/kernel` resolves inside it;
removed at the end). Each fault alone, one worker, `--bail=1`, the source restored and compared after each. ● the faults the entry names.
L1-11, L2-2b, L2-9 and L2-16 survived their first run; each got a test (`groups.test.ts` 'S8's result of a district …', `commit.test.ts`
'a record the door refuses' and a fault that reaches today's form, `write.test.ts` 'of several lanes …') and was run again.

| id | the fault | killed by |
|---|---|---|
| L1-1 ● | a seed dropped from the records | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-2 ● | a stop record's threshold swapped with the minor extent | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-3 ● | the live list left empty | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-4 | the widths not handed on | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-5 | the warnings not handed on | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-6 | a portal's row left out of the record | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-7 | a junction's row at every end, fresh or not | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-8 | a junction's row left out of the record | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds  …' |
| L1-9 | a portal's bearing read from its other neighbour | `ladder-integrated.test.ts` 'seed 1' |
| L1-10 | a group's limit that of its first district | `write.test.ts` 'the batch is the one `partition` asks for, through the runner's door w …' |
| L1-11 | a district's result with its faces as they were written, not as the stage left them | `groups.test.ts` 'S8's result of a district has its faces as the stage's end left them,  …' |
| L2-1 ● | the bar list not handed on | `commit.test.ts` 'two new points of a lane drawn within the attraction: the proof names  …' |
| L2-2 ● | the roll-back of one lane only: the old plan without it, not the district planned again | `commit.test.ts` 'two new points of a lane drawn within the attraction: the proof names  …' |
| L2-2b ● | the batch keeps what it wrote before the refused record | `commit.test.ts` 'after the others of its batch: the batch is rolled back whole, no lane …' |
| L2-3 | the last lane barred alone | `commit.test.ts` 'a proof that refuses every record by an edge of its first lane: eight  …' |
| L2-4 | seven plans made again | `commit.test.ts` 'a proof that refuses every record by an edge of its first lane: eight  …' |
| L2-5 | what is read as the stage begins read again | `groups.test.ts` 'a district planned again after a refusal keeps them too (round S12, li …' |
| L2-6 | every try for the first lane barred, whatever its chain | `groups.test.ts` 'a district planned again after a refusal keeps them too (round S12, li …' |
| L2-7 | a refusal at the commit names no lane | `commit.test.ts` 'a lane's end 24 cm from a way outside the district: refused at the com …' |
| L2-8 | a refused batch charged to every plan of the group | `commit.test.ts` 'a lane's end 24 cm from a way outside the district: refused at the com …' |
| L2-9 | today's form handed a test's faults | `commit.test.ts` 'a proof that refuses every record by an edge of its first lane: eight  …' |
| L2-10 | the widths and the live list entered a second time for today's form | `commit.test.ts` 'a proof that refuses every record by an edge of its first lane: eight  …' |
| L2-11 | a barred try not charged | `commit.test.ts` 'a try on a barred chain, laid either way round, is charged as a candid …' |
| L2-12 | the half a spine cut off not answered for | `groups.test.ts` 'the same from a later group's lane: read again on the finished map at  …' |
| L2-13 | the faces not asked in the proof | `write.test.ts` 'every face is answered for: one left out, one named twice, a block the …' |
| L2-14 | the proof left out | `groups.test.ts` 'a district planned again after a refusal keeps them too (round S12, li …' |
| L2-15 | a batch a district in a group | `commit.test.ts` 'a lane's end 24 cm from a way outside the district: refused at the com …' |
| L2-16 | the first laid of the lanes that end on a point | `write.test.ts` 'of several lanes that end on one point the last laid, of several point …' |
| L2-17 | the edge's row set not read | `write.test.ts` 'the lane a refusal belongs to: by the row set of the edge named; for a …' |
| L2-18 | a bar holds one direction alone | `commit.test.ts` 'a try on a barred chain, laid either way round, is charged as a candid …' |
| L3-1 ● | `record` leaves the seed as it stopped | `ladder.test.ts` 'a block's own: a cut of the neighbour moves the edge after the piece s …' |
| L3-2 | the same for a further part alone | `ladder.test.ts` 'one of its further parts of land: a cut of the neighbour moves the edg …' |
| L3-3 | the same for a block's own alone | `ladder.test.ts` 'a block's own: a cut of the neighbour moves the edge after the piece s …' |
| L3-1t ● | as L3-1, on the towns | `written-integrated.test.ts` 'seed 4' |
| L1-1t ● | as L1-1, on the towns | `ladder-fusion.test.ts` 'seed 1' |
| L1-3t ● | as L1-3, on the towns | `ladder-fusion.test.ts` 'seed 1' |

**Refusals (J264, N-58).** Before = after for S8 as it runs: no file it reads was changed. The plan: 0 districts refused, 0 plans refused by
the proof, by the door or at the commit, so 0 uses of the commit rung and none of today's form, on the 48 towns in groups with every switch on, on
the same towns at each district's turn, on `switched.test.ts`'s twelve, on 12 000 stress districts and on the two CITY towns. Its refusals of a cut are the arena ladder's (the tables of S11,
whose counts this round's runs give again); `barred` is met in the hand tests alone. A refusal that reaches the rung is of OUR OWN
INTERMEDIATE, a plan of ours, and its verdict is MAKE-IT-SUCCEED: the rung is that.

**Gates** (linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0). `install --frozen-lockfile`, `build` and `lint` (`probe-red ok`) exit 0;
`corepack pnpm scan` 0 unreviewed. NEAR at full strength (`tools/session/near.sh`, a job a file: `test/infill/plan`, `test/infill/fabric`, the testkit's
`infill-fabric`, `bench/test/plan-first`; seed 2026122512): 54 files, 495 passed, 0 failed. The tests under `test/infill` that read sources from disk, at
1000: 6 files, 34 / 34, exit 0. RELATED at 1000 over the nine sources of `plan/` (seed 709314528, chunks of twelve): 26 files, 288 passed, 0 failed; no file
outside the two test folders reaches them. The sources were final before every one of these runs; `writtenTowns.ts` was tightened after its own NEAR run
(line 3 holds every piece, not the changed ones alone) and its four files ran again whole in RELATED. Logs, stores and exit codes under
`/home/user/maps-scratch/waves/b03-s12-work/`.

**For the session.**

* **N-s12-1 — for S13.** `townStage` (`plan/write.ts`) is what the switch calls: S8's shared maps in, `planInGroups` over it, `result` out, the shape of
  `groupedFabric` in `bench/test/plan-first/fabric.ts`. Still to do there: the rung's name in `RungUse` and in the coverage table, and its bar (0 uses on every
  registered family), read from `Planned.commit` and `Planned.today`.
* **N-s12-2 — for S13.** A grouped run enters the live list as its districts are written: group by group, a district of the rung after the others of its
  group. I know of no reader of that order; the list is part of S8's output.
* **N-s12-3 — the towns move few seeds.** At the test size 15 of 7 964 pieces are read again and changed, and 3 get another seed. The pin
  of line 3 is the hand case; the towns are a census.

## Hardening round S12 — the closing check's notes (lane `check/M0-b-03-close-s12`, 2026-12-25)

The verdict is `checks/M0-b-03-s12.md` (FAIL on one line, a pin: what a grouped run hands on is held only against a second run of
the same stage; no change of the source asked). The rows below are the check's other findings; none is a blocker under the brief's
rule. "Survivor" means a targeted mutant of this check (42 on the round's five sources, two follow-ups) that the four hand files and
the town pins left green. Scratch: `/home/user/maps-scratch/waves/check-M0-b-03/` (`plan.md`, `mutants.py`, `mutants-table.md`,
`mut/`, `abs/`, `probe/`, `city/`, `near/`, `related/`, `re1/`).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| S12-c1 | A plan without a lane that opens a batch which writes nothing is not seen: with `const laid = items` in `loaderOf` (W14) the four hand files, `ladder-integrated` seed 1 and `written-integrated` seed 4 stay green. `write.test.ts` 'a plan without a lane writes nothing: no batch' reads the arena's version alone, and an empty batch leaves it | hand the loader a door that counts its calls (the test beside it already has one) and ask for none | M4 |
| S12-c2 | Today's form's result not entered into the stage's seams and ways is not seen (W18: `townStage.today` without `enter`): the squares of `commit.test.ts` have no seam, and nothing planned after today's form reads its ways | in the fix round of the verdict's line (its pin (c)): `asToday` once on a fixture with a seam | the round's fix |
| S12-c3 | `writtenTowns.ts` counts a piece read again whose recorded part is not the finished part that holds the old seed (`since`) and does not hold the count. The count was 0 on the 48 towns of the check's NEAR run and on its 12 CITY towns | hold `since` to 0 on the pins' towns, or to the pieces a later group's lane end reached, named | M4 |
| S12-c4 | For the session: the builder's ledger row L-1159 discloses one `git --version`, against the rule that no seat runs git; nothing of the repository was read or changed | the session's | — |

**Counts of the check's own runs (an empty pass is no pass).**

* NEAR at full strength (seed 918273645): 54 files, 495 passed, 0 failed. The tests that read sources from disk at 1000 (seed
  564738291): 6 files, 34 passed. RELATED at 1000 over `plan/{prove,write,groups,ladder,parts}.ts` (seed 564738291): 21 files, 230 passed.
* Line 1 on the towns (`ladder-*`): 513 districts, refused 0, 28 825 live entries compared; on the stress faces 4 × 3 000 districts,
  refused 0, 248 884 live entries. `town-*`: 513 districts replayed, `stopped []`.
* The write on the towns (`written-*`): 513 districts, 7 330 lanes, 6 groups at most, 341 districts in a later group; 7 964 pieces,
  15 read again and changed, 3 with another seed, `since` 0; 0 uses of the commit rung.
* The checker's 12 CITY towns (fusion and integrated 21 to 24; 31 and 32 with a river; a probe in a mirror, no pin): line 1's
  comparison 0 differences over 332 districts, refused 0, 61 887 live entries; in groups the loader and the oracle's writer give one
  map and one output of S8 on each, 16 875 lanes, 6 groups at most, 0 districts refused, 0 uses of the rung, 17 421 pieces, 46 read
  again and changed, 14 with another seed, each the pole of the finished part, `since` 0; everything the plans minted is on S8's
  live list, once.
* The failing line's probes: on four towns at the test size (integrated 1 to 4, in groups) the grouped write with the live list left
  empty loses 675, 653, 857 and 664 minted entries from S8's live list; by hand (`twoDistricts`, back lanes) 662 minted and 0 on
  the list, and with the sink not told `{}` where the plans hold `W_DEEP_SPINE_REFUSED` 73 and `W_CUT_SLID` 111. The source as
  landed is green on both probes.

## Hardening round S12, second pass — the builder's notes (lane `build/M0-b-03-fix-s16`, 2026-12-25)

The closing check of round S12 (`checks/M0-b-03-s12.md`) failed one part of LINE 1: what a grouped run hands on was held against a
second run of the same stage alone. **No source is changed**; the round adds pins. No root, record or export moves. Choices row C-0640.

| line | outcome | evidence | pins (red without it) |
|---|---|---|---|
| **1 (a) — on the towns** | **PINNED** | in the grouped run by the loader, S8's `infill.live` is what the stage was handed and beside it every entry the plans minted (id, lineage), each once; the portals of `infill.seams` are, seam by seam, those handed and those of the plans' lanes, each once. Over the 48 towns (12 seeds each of fusion and integrated, with and without a river; 513 districts, 7 330 lanes) 29 790 minted entries are all on the list; the integrated towns hold 946 seams, and the 724 portals of their plans' lanes are all there (503 and 374 without a river, 443 and 350 with one). | `bench/test/plan-first/writtenTowns.ts` (the four `written-*.test.ts`); `fabric.ts` `groupedFabric` hands out what S8 gave it at its first call (`Handed`) |
| **1 (b) — by hand** | **PINNED** | `twoDistricts` (seed 3) under back lanes, as the arena's ladder cuts and with every switch on: the shared live list has grown by the plans' `minted` and nothing else, the sink was told the sum of the plans' `report.warnings` (under the first: `W_DEEP_SPINE_REFUSED` 86, `W_CUT_SLID` 32), the seam holds the portals of both plans (10 and 6; with every switch on 10 and 9); the widths and the ways too. Each is read off the plans | `commit.test.ts` 'what a grouped run hands on (line 1)', 'two districts with a seam, back lanes …' (2 cases) |
| **1 (c) — today's form beside a seam** (row S12-c2) | **PINNED** | the same two districts, today's form cutting the first of them, whose neighbour is planned after it, and the second. The twin is no stage: the two in turn on a map of their own, `BentCutFabric.partition` for the one, plan, writer, `resultOf` and `handOn` for the other, each handed what the one before returned. Equal: each district's result, the seams, the ways, the live list in its order, the widths, the warnings, the map; and today's portals and ways are looked up in the stage's records by themselves | `commit.test.ts`, there, 'today's form cuts the first / second of two districts with a seam …' (2 cases) |

* *A case of its own, not `asToday` itself:* `asToday` asks for one group and lays the others first, and two districts at a seam are in two
  groups. With today's form first, the neighbour's plan reads its portals, which `asToday` could not show.
* *The fusion towns have no seam*: S8 is handed none there (`bench/src/fusion/runs.ts`), so the seams' half of (a) is seen on the integrated towns; the count is
  asked for on those and asked to be 0 on the others.
* *The order of the live list* on the towns is not held (note N-s12-2 stands); in (c) it is, against the twin's.

**Self-check (J183).** One mirror, `selfcheck-build-M0-b-03-fix-s16` (`cp -a`; no link into the tree; `@plat/kernel` resolves inside it; removed at the
end). Each fault alone in `plan/write.ts` `townStage`, one worker, the source restored and compared after each; the base green. ● the faults the verdict names.
A: as the arena's ladder cuts, W: with every switch on, F / S: today's form for the first / the second.

| id | the fault | red in `commit.test.ts` | on the towns (`written-integrated` seeds 1 and 4) |
|---|---|---|---|
| W3c ● | `write`: the live list left empty | A W F S | both red |
| W5c ● | `write`: the sink not told | A W F S | — |
| W18 ● | `today`: its result not entered (seams and ways) | F S | — |
| W18s | `today`: its seams alone not entered | F S | — |
| W18w | `today`: its ways alone not entered | F S | — |
| W3d | `write`: handed on to the district's own context | A W F S | — |
| W3e | `write`: the minted entered twice | A W F S | — |
| W5e | `write`: the sink told twice | A W F S | — |
| W4c | `write`: the widths not handed on | A W F S | — |
| E1 | `write`: the seams with the new portals not entered | A W F S | both red |
| E2 | `write`: the ways not entered | A W F S | — |

**Refusals (J264, N-58).** Before = after: no source was changed. 0 districts refused, 0 plans refused and 0 uses of the commit rung on the towns of this round's runs
(the refusals of (c) are the test's own).

**Gates** (linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0). `install --frozen-lockfile`, `build` and `lint` (`probe-red ok`) exit 0;
`corepack pnpm scan` 0 unreviewed. NEAR at full strength: 54 files, 499 passed, 0 failed (seed 2026122516).
The six tests that read sources from disk, at 1000: 34 / 34. RELATED at 1000 over every file of `src/infill/plan/` (no source changed; the round's S12 files are among them):
26 files in three chunks, 292 passed, 0 failed (seed 709314516). No red, so none of the declared list was met. Logs, stores and exit codes under `/home/user/maps-scratch/waves/b03-s16-work/`.

Rows S12-c1 and S12-c3 of the closing check stay as routed (M4). S12-c2 is closed by (c).

## Hardening round S12, second pass — the closing check's notes (lane `check/M0-b-03-close-s16`, 2026-12-25)

| id | observation | suggested handling | milestone |
|---|---|---|---|
| S16-c1 | Of a batch of several districts, warnings told for the first alone are not seen (`townStage.write` with the sink handed only to `items[0]`: the four hand files and `written-integrated` seed 4 green). The two districts of the hand case are in two groups, and the towns do not hold the sink. The source is right: counted in a mirror on `written-integrated` seeds 1 and 4, the sink is told the plans' sums | in `writtenTowns.ts`, hand `groupedFabric` a sink that adds up and hold it to the plans' `report.warnings` | M4 |

## Hardening round S13 — the builder's notes (lane `build/M0-b-03-fix-s13`, 2026-12-25)

THE SWITCH (J824, J827, J848): S8 plans every district on a copy and writes it once. The working form `docs/validation/s8-switch-2026-12-25/working-form.diff`
was laid first and then worked over: every module text, the pins, `ground`'s lost pieces, the commit lines, the harness and the test repairs are this
round's. Choices row C-0781. The map moves from S8 on; S6's root moves by the one field `order`; S1 to S5 keep theirs.

| line | outcome | what was done | pins |
|---|---|---|---|
| **1** the map comes from the arena's ladder (Q257) | **FIXED, PINNED** | `plan/fabric.ts` (`PlannedFabric`, `partitionAll`), registered in `BASE_FABRICS` and by the base; `runS8` hands a fabric that has `partitionAll` all of its own districts at once; `PARTS` is the source's; the rung 'commit'; `FabricFaults.prove`, `laid` | `test/infill/plan/fabric.test.ts` (new, 7), `commit.test.ts`, `groups.test.ts`, `write.test.ts`, `test/pipeline/base/table.test.ts` |
| **2** the corner rule (Q271) | **FIXED, PINNED** | `CutCells.frontageFactor`, multiplied once at the top of `filletOf`; `bench/test/bentcut/planner-old/` and `planner-scalars.test.ts` deleted | `planner/fillet.test.ts`, `plan/ground.test.ts` (a corner planned through `planDistrict`) |
| **3** the band's flag, the ground, nothing lost (Q270, Q291, Q286, Q284, Q311) | **FIXED, PINNED** | `laneFallsToAlley` read at the band's cut; `PlanHow.ground`: the circle of 0.58 of the floor beside the box, the ground of a face without a readable edge, `W_BLOCK_EDGE_UNREAD`; `record` answers 'same', 'moved' or 'lost', `W_BLOCK_SEED_LOST` told once; 'off-rings', 'across-tip' | `plan/ground.test.ts` (new, 11) |
| **4** the coverage row and the fixtures (Q257) | **FIXED, PINNED** | the row and the fixture 'cut/commit' (`commit` 1 and one turned frame); turned frame curved #3, mean normal round-joined #130, court curved #5, the yard 1.4 times as large | `testkit/test/ladders/{rungs-s8,table,coverage}.test.ts`; `docs/build/summaries/M0-x-05.json` written again |
| **5** a quarter's place in the order (Q279) | **FIXED, PINNED** | `placeInOrder`, `quarterOrder`; `FieldBands.order` on the prosperity record, written by `fieldsPass1`, in the schema's list and in the digests; `baseS8Input` hands on the place; the fusion harness labels by it | `fields/cuts.test.ts`, `pipeline/base/{table,quarters}.test.ts`, `testkit/test/ladders/chain.test.ts`, `model/test/{schema,digest}`, `bench/test/fusion/derive.test.ts` |
| **6** the harnesses (Q220's record) | **FIXED, PINNED** | `replayDistrict` runs `runS8` with the `laid` ear; `s8s9` compares piece by piece (`landPieces`) | `bench/test/bentcut/signature.test.ts`, `bench/test/fusion/pieces.test.ts` (new, 2) |
| **7** the old ladder's tests, the census | **DONE**, one bar missed on this tree (below) | the lists and tables below | — |
| **(G)** of the addendum: S16-c1, N-s12-2 | **PINNED** | `groupedFabric` hands on a sink that adds up; what it was told is the sum of the plans' warnings; the live list in the order of the writes, by one assertion | `bench/test/plan-first/writtenTowns.ts` |

Q241, Q290 and Q312: the keys of the cutting tree run in the map now (`derivation-unit.test.ts` walks the tree); stars 281 and 340 cost at most one lane a face;
Q312 is not read here (its small first wall is not on this tree). Q305 is counted below.

**The mutants** (47 of 47 red, each alone, in the one mirror, restored and compared after each; the mirror is removed). Two pins were sharpened by the sweep: each result of
`partitionAll` holds the seams as the whole town left them (L1-2 was green), and L5-5 is seen by `table.test.ts`, which the first run had not in its list.

| id | the fault | red |
|---|---|---|
| L1-1 | a second call of `partitionAll` | `fabric.test.ts` 'the output is that of the grouped run over the same districts, in line …' |
| L1-2 | the seams of the first group handed out | `fabric.test.ts` 'the output is that of the grouped run over the same districts, in line …' |
| L1-2e | the seams of the first district written alone | `fabric.test.ts` 'the output is that of the grouped run over the same districts, in line …' |
| L1-3 | the live list left empty | `fabric.test.ts` 'the output is that of the grouped run over the same districts, in line …' |
| L1-4 | the warnings not told | `fabric.test.ts` 'the output is that of the grouped run over the same districts, in line …' |
| L1-5 | `partitionAll` given districts of another fabric | `fabric.test.ts` 'a fabric without `partitionAll` beside it gets its own district at its …' |
| L1-6 | the commit line left out | `fabric.test.ts` 'the proof refused once at the first lane: one line, the barred chain o …' |
| L1-7 | `today` called for a district whose plan stands | `fabric.test.ts` 'the output is that of the grouped run over the same districts, in line …' |
| L1-8 | the arena's ladder registered in S8's own map | `fabric.test.ts` 'the output is that of the grouped run over the same districts, in line …' |
| L1-9 | the arena's ladder registered by the base | `table.test.ts` 'terrain 'base' and 'flat', river 'base', enceinte 'base', network 'bas …' |
| L2-1 | the factor on the chance alone | `fillet.test.ts` 'a way cut rounds some kept corners on the face set and keeps the rest  …' |
| L2-2 | the factor on the chord alone | `fillet.test.ts` 'a way cut rounds some kept corners on the face set and keeps the rest  …' |
| L2-3 | the factor twice | `fillet.test.ts` 'a way cut rounds some kept corners on the face set and keeps the rest  …' |
| L2-4 | the caller's `minFrontageM` multiplied as well | `ground.test.ts` 'a kept corner's chance to stay sharp takes 1.75 times the band's least …' |
| L3-1 | the flag of the nearer band centre | `ground.test.ts` 'it is the row's of the quarter's own band, and changes at that band's  …' |
| L3-2 | the flag read at a poorer band | `ground.test.ts` 'it is the row's of the quarter's own band, and changes at that band's  …' |
| L3-3 | 0.58 as 1 | `ground.test.ts` 'by its box's short side as before, and by its largest circle: 0.58 of  …' |
| L3-4 | the circle in place of the box | `ground.test.ts` 'by its box's short side as before, and by its largest circle: 0.58 of  …' |
| L3-5 | the circle of the outer ring alone | `ground.test.ts` 'by its box's short side as before, and by its largest circle: 0.58 of  …' |
| L3-6 | the area of an unread edge left 0 | `ground.test.ts` 'has the ground of its face in the built area and in the residue, and a …' |
| L3-6r | its ground not in the residue | `ground.test.ts` 'has the ground of its face in the built area and in the residue, and a …' |
| L3-7 | 'lost' counted as 'same' | `ground.test.ts` 'read again as the district's net is complete: one warning, one count,  …' |
| L3-8 | a seed in no face passed over, by the plan | `ground.test.ts` 'read again as the district's net is complete: one warning, one count,  …' |
| L3-8e | a seed in no face passed over, at the stage's end | `ground.test.ts` 'read again at the stage's end: told to the sink then, once, and to the …' |
| L3-9 | the warning on the plan's own settling alone | `ground.test.ts` 'read again at the stage's end: told to the sink then, once, and to the …' |
| L3-10 | the stage's end told to the report and not to the sink | `ground.test.ts` 'read again at the stage's end: told to the sink then, once, and to the …' |
| L3-11 | the two names not given | `ground.test.ts` 'off-rings' |
| L3-12 | the flag not handed to the plans | `ground.test.ts` 'through S8: a back lane too wide for its block becomes an alley below  …' |
| L4-1 | the reader counts a refused line | `rungs-s8.test.ts` 'readS8 counts a rung where it took: refusals, attempt-0 cuts and the d …' |
| L4-2 | the row without its fixture | `coverage.test.ts` 'every built stage rung is reached by its fixture (≥ 1) and left nowher …' |
| L4-3 | the fixture's refusal never made | `coverage.test.ts` 'every built stage rung is reached by its fixture (≥ 1) and left nowher …' |
| L5-1 | the mean handed on | `quarters.test.ts` 'on an integrated town each quarter is handed over at its place in the  …' |
| L5-2 | the ramp left out | `quarters.test.ts` 'on an integrated town each quarter is handed over at its place in the  …' |
| L5-3 | the own land counted whole | `quarters.test.ts` 'on an integrated town each quarter is handed over at its place in the  …' |
| L5-4 | the own land not counted | `quarters.test.ts` 'on an integrated town each quarter is handed over at its place in the  …' |
| L5-5 | the recorded mean handed to `placeInOrder` | `table.test.ts` 'each district: S6's lineage, the town root's S8 reroll, its place amon …' |
| L5-6 | the own land by the ramp | `cuts.test.ts` 'within the hysteresis the land of one counts for the other by a linear …' |
| L5-7 | the order on the density field | `cuts.test.ts` 'the record: every district with its mean and its land in cells, as the …' |
| L5-8 | the order left out of the schema's list | `schema.test.ts` 'each kind's order is the design's field list in its order, less the he …' |
| L5-9 | the town's own cuts handed on as well | `quarters.test.ts` 'on an integrated town each quarter is handed over at its place in the  …' |
| L6-1 | the ear left out of the stage | `signature.test.ts` 'a hand-built rectangle through S8: every planner cut replayed, its arr …' |
| L6-1p | the ear not handed to the plans | `signature.test.ts` 'a hand-built rectangle through S8: every planner cut replayed, its arr …' |
| L6-2 | a lane of a refused plan measured | `signature.test.ts` 'a lane of a plan that was refused is not measured: the one laid in its …' |
| L6-3 | the halves handed out in the other order | `pieces.test.ts` 'a block split by a back lane: each half with its own edge' |
| L6-4 | the further parts skipped | `pieces.test.ts` 'a block with a further part: the block with its own edge, the part wit …' |
| L6-5 | every piece compared with the block's own edge | `pieces.test.ts` 'a block split by a back lane: each half with its own edge' |
| G-1 | of a batch of several districts the first one's warnings told alone | `written-fusion.test.ts` 'seed 1' |

**The tests of the old ladder** (LINE 7 (a)). A test of its faults or of its count of calls hands `runS8` the constant `ARENA`: layout `batchDoor` (one case each way), `live-subset`,
`needle`, `sharedVertex` (`portalsUnread`), `splitSeeds` (`noParentPart`), `seeds` (its definition of a seed beside the plan's), `plan/ladder` and `commit` (the arena's side);
testkit `abandon`, `relocate` (the two drawn faces; the property over 24 draws runs on the switched stage and holds the bar of 6 on draw 21); bench `fcut` (one case each way) and the watchers of `plan-first`.
The others run on the switched stage and hold what they held.

**Faces drawn again, by search** (each had lost its case to the depths of M0-s-02 S2; none of the sentences is looser).

| test | was | is |
|---|---|---|
| `fabric/holedStars` | stars 10, 23, 57, 76, 78, 81, 89, 124, 138, 175, 281 | 23, 33, 68, 76, 89, 124, 138, 144, 407, 708, 961 |
| `fabric/holedStars`, a face no foot of the slide cuts | star 281 under MFCG | a hand face: a field with a rough edge and an arm 3.5 m wide and 124 m long (no star of 1 to 6 000 has the case, at three sizes and depths; drawn from 1 200 such fields) |
| `fabric/holes`, the offset back lane | 120 × 48 m, seed 1 | 120 × 59 m, seed 12 |
| `fabric/partSeeds`, three seeds | a notched face 41 m deep, seed 263 | the same 55 m deep, seed 12; the old one is held to its alley |
| `fabric/splitSeeds` | a face 45 m deep, seeds 4 (an alley) and 2 (a back lane) | seed 4 as it was; for the back lane the face 55 m deep, seed 24 (of 150 seeds none lays one on the 45 m) |
| `fabric/sharedVertex` | seeds 7 and 13 | 6 and 10 |
| `plan/ladder`, Q290 | stars 281 and 340 at the table's depths (19 and 87 calls) | the same stars at the depths the row was found with, handed to both ladders (35 and 87) |
| testkit `squared` | concave #106, #748, #1274, #1361, #1920, #2015; the court curved #5 | #309, #1274, #1920, #2123, #4144, #4259; the court curved #47 |
| testkit `abandon` | holed #330, #464 | #185, #1305 |
| testkit `relocate` | holed #330 (cut by (b)), #464 (by (c)) | #194 (by a turned frame), #185 (by (c)); of the first 2 900 none is cut by (b) after an undone lane |
| testkit `rungs-s8`, `ABOVE_BOUND_FACE` | curved #4, round-joined #35 and #25, concave #106 (2.08 × e_hi²) | curved #3, round-joined #130, curved #5, concave #1920 (3.92 × e_hi²) |
| bench `fcut`, a deeper ladder dearer than the first | holed #28 of seed 5 | holed #1 of seed 5 |
| bench `signature`, a lane of rung (c) | concave #106 | concave #1920 |

**Written again** (LINE 7 (b); before → after). The leaf of a `FieldBands` record bd44817d… → c42ddebce9deef6d44f8c9ed8393020e, the schema's list with `order` last; `API.md` Appendix B, 673 → 697 names (437 values, 260 types); the chains of `squared.test.ts`; EP-01/S8/zero-length at 2521534151: the rungs `S8: a:none:nextRung, a:refused:width, deep:refused:portal-gap, deep:refused:width` → `S8: deep:refused:width`;
`docs/build/summaries/M0-x-05.json`: built rows 28 → 29, the plain town's `pre` 29 → 16, `antenna` 24 → 28, `a@attempt>=1` 97 → 86, `W_CUT_SLID` 95 → 0, `d` 4 → 10, `commit` 0;
`plain.test.ts`: the plain town reaches neither the slide nor the commit rung; `coverage.test.ts` 28 → 29; `hausdorff.test.ts`: `driftMaxCm` is reported, `driftBeyond` 0 and the widest sliver are the clause.
A block whose spine is refused keeps rear plots, no court (`holes.test.ts`).

**The census** (LINE 7 (c); CITY, this tree, the harness of the entry's folder with four counts added; two towns at a time beside a test run, so the seconds of the table are informative).
**THE TIME BAR** (8 s) by itself, cold, a fresh process each and nothing else running, three times: fusion 3 4.62, 4.58, 4.39 s; flat (integrated) 4 5.33, 5.43, 5.34 s.
A quarter in `relief-60c` and `relief-3000c` has the coarse river.

| town | S8 s | quarters | blocks | block land ha | a hectare | middle m2 | over 7 000 m2 | their land | courts, ha | uncut, ha | no edge | far from a road | refused | commit | lost | off-rings, across-tip | most tries | S9 beyond, drift |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| flat 1 | 5.93 | 19 | 904 | 223.09 | 4.052 | 2140 | 10 (1.11 %) | 8.83 (3.96 %) | 10, 3.64 | 0, 0 | 0 | 0 | 0 | 0 | 0 | 0, 0 | 3 | 0, 0 |
| flat 2 | 5.3 | 19 | 934 | 222.66 | 4.195 | 2123 | 11 (1.18 %) | 10.07 (4.52 %) | 3, 0.92 | 0, 0 | 1 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| flat 3 | 5.07 | 19 | 928 | 222.1 | 4.178 | 2075 | 12 (1.29 %) | 9.92 (4.47 %) | 4, 0.76 | 0, 0 | 0 | 0 | 0 | 0 | 0 | 0, 0 | 3 | 0, 0 |
| flat 4 | 7.04 | 19 | 963 | 221.95 | 4.339 | 2021 | 9 (0.93 %) | 6.94 (3.13 %) | 4, 1.13 | 0, 0 | 0 | 0 | 0 | 0 | 0 | 0, 0 | 3 | 0, 0 |
| flat 5 | 5.23 | 19 | 905 | 223.8 | 4.044 | 2140 | 10 (1.10 %) | 8.13 (3.63 %) | 10, 4.03 | 0, 0 | 1 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| flat 6 | 4.97 | 19 | 954 | 222.66 | 4.285 | 2056 | 21 (2.20 %) | 16.96 (7.62 %) | 9, 3.58 | 0, 0 | 2 | 0 | 0 | 0 | 0 | 0, 0 | 4 | 0, 1 |
| river 1 | 7.62 | 19 | 941 | 223.58 | 4.209 | 2020 | 17 (1.81 %) | 14.43 (6.45 %) | 5, 1.92 | 0, 0 | 3 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| river 2 | 5.25 | 19 | 913 | 222.24 | 4.108 | 2135 | 13 (1.42 %) | 11.92 (5.36 %) | 6, 2.24 | 0, 0 | 4 | 1 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| river 3 | 5.06 | 19 | 916 | 221.43 | 4.137 | 2087 | 13 (1.42 %) | 11.61 (5.24 %) | 10, 5.56 | 0, 0 | 3 | 0 | 0 | 0 | 0 | 0, 0 | 3 | 0, 0 |
| river 4 | 6.48 | 19 | 969 | 221.58 | 4.373 | 1989 | 12 (1.24 %) | 10.66 (4.81 %) | 9, 2.39 | 0, 0 | 4 | 0 | 0 | 0 | 0 | 0, 0 | 3 | 0, 0 |
| river 5 | 5.13 | 19 | 926 | 221.74 | 4.176 | 2140 | 10 (1.08 %) | 8.76 (3.95 %) | 7, 2.23 | 0, 0 | 3 | 1 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| river 6 | 5.25 | 19 | 932 | 221.73 | 4.203 | 2053 | 12 (1.29 %) | 10.73 (4.84 %) | 7, 4.05 | 0, 0 | 7 | 0 | 0 | 0 | 0 | 0, 0 | 3 | 0, 0 |
| relief-60 2 | 6.18 | 19 | 945 | 222.31 | 4.251 | 2011 | 15 (1.59 %) | 12.09 (5.44 %) | 5, 2.5 | 0, 0 | 6 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 1, 0 |
| relief-60 3 | 6.42 | 19 | 1002 | 221.12 | 4.532 | 1882 | 15 (1.50 %) | 12.37 (5.59 %) | 8, 2.69 | 0, 0 | 5 | 1 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| relief-60 4 | 4.98 | 19 | 916 | 221.03 | 4.144 | 2080 | 9 (0.98 %) | 8.31 (3.76 %) | 5, 0.91 | 0, 0 | 3 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| relief-60 5 | 6.27 | 19 | 987 | 222.15 | 4.443 | 1958 | 14 (1.42 %) | 12.13 (5.46 %) | 4, 1.76 | 0, 0 | 3 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| relief-60 6 | 6.92 | 19 | 970 | 221.83 | 4.373 | 1964 | 16 (1.65 %) | 13.94 (6.28 %) | 13, 5.22 | 0, 0 | 4 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| relief-60 7 | 6.06 | 19 | 1015 | 220.91 | 4.595 | 1920 | 6 (0.59 %) | 5.44 (2.46 %) | 12, 5.14 | 0, 0 | 5 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 1, 1 |
| relief-60 8 | 5.78 | 19 | 980 | 219.94 | 4.456 | 1947 | 7 (0.71 %) | 5.52 (2.51 %) | 7, 2.44 | 0, 0 | 5 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| relief-60 9 | 5.21 | 19 | 972 | 223.21 | 4.355 | 1997 | 9 (0.93 %) | 7.65 (3.43 %) | 11, 5.12 | 0, 0 | 7 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| relief-60c 18 | 5.88 | 19 | 928 | 221.93 | 4.181 | 2120 | 12 (1.29 %) | 10.65 (4.80 %) | 7, 2.01 | 0, 0 | 5 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| relief-60c 39 | 5.42 | 19 | 930 | 221.19 | 4.204 | 2072 | 11 (1.18 %) | 10.26 (4.64 %) | 4, 1.07 | 0, 0 | 4 | 0 | 0 | 0 | 0 | 0, 0 | 3 | 0, 0 |
| relief-60c 89 | 6.73 | 19 | 1005 | 220.56 | 4.557 | 1920 | 8 (0.80 %) | 7.26 (3.29 %) | 8, 3.79 | 0, 0 | 7 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| relief-60c 100 | 5.97 | 19 | 985 | 221.74 | 4.442 | 1975 | 16 (1.62 %) | 14.17 (6.39 %) | 8, 3.34 | 0, 0 | 2 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| relief-3000 1 | 6.8 | 18 | 861 | 225.46 | 3.819 | 2270 | 18 (2.09 %) | 18.45 (8.18 %) | 6, 2.3 | 0, 0 | 9 | 0 | 0 | 0 | 0 | 0, 0 | 3 | 0, 0 |
| relief-3000 3 | 8.55 | 17 | 950 | 221.71 | 4.285 | 1989 | 17 (1.79 %) | 16.82 (7.59 %) | 7, 4.75 | 0, 0 | 13 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 2, 0 |
| relief-3000 7 | 6.54 | 17 | 920 | 228.06 | 4.034 | 1972 | 16 (1.74 %) | 31.53 (13.83 %) | 6, 1.72 | 4, 21.63 | 14 | 0 | 0 | 0 | 0 | 0, 0 | 3 | 2, 0 |
| relief-3000 16 | 7.89 | 17 | 932 | 225.52 | 4.133 | 2031 | 17 (1.82 %) | 23.31 (10.34 %) | 14, 4.95 | 3, 11.96 | 7 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 1, 0 |
| relief-3000 26 | 8.67 | 17 | 925 | 228.47 | 4.049 | 2115 | 13 (1.41 %) | 17.18 (7.52 %) | 6, 2.89 | 1, 6.28 | 6 | 0 | 0 | 0 | 0 | 1, 0 | 2 | 2, 0 |
| relief-3000 98 | 6.42 | 19 | 932 | 224.36 | 4.154 | 2043 | 15 (1.61 %) | 17.49 (7.80 %) | 7, 2.61 | 1, 5.42 | 14 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |
| relief-3000c 49 | 9.19 | 17 | 878 | 226.09 | 3.883 | 2147 | 17 (1.94 %) | 25.53 (11.29 %) | 5, 2.16 | 2, 12.54 | 2 | 0 | 0 | 0 | 0 | 0, 0 | 4 | 2, 1 |
| relief-3000c 100 | 8.97 | 17 | 973 | 223.79 | 4.348 | 1978 | 13 (1.34 %) | 17.96 (8.03 %) | 14, 7.63 | 1, 3.3 | 11 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 2, 0 |
| fusion 3 | 6.8 | 32 | 812 | 172.98 | 4.694 | 1907 | 4 (0.49 %) | 3.25 (1.88 %) | 4, 0.92 | 0, 0 | 0 | 0 | 0 | 0 | 0 | 0, 0 | 2 | 0, 0 |

| together | towns | blocks | block land, ha | blocks a hectare | over 7 000 m² | of the land | courts | lanes, km |
|---|---|---|---|---|---|---|---|---|
| flat | 6 | 5 588 | 1 336.3 | 4.18 | 73 (1.31 %) | 4.55 % | 40, 14.1 ha | 445 |
| river | 6 | 5 597 | 1 332.3 | 4.20 | 77 (1.38 %) | 5.11 % | 44, 18.4 ha | 441 |
| relief-60 | 8 | 7 787 | 1 772.5 | 4.39 | 91 (1.17 %) | 4.37 % | 65, 25.8 ha | 600 |
| relief-60, coarse river | 4 | 3 848 | 885.4 | 4.35 | 47 (1.22 %) | 4.78 % | 27, 10.2 ha | 295 |
| relief-3000 | 6 | 5 520 | 1 353.6 | 4.08 | 96 (1.74 %) | 9.22 % (6.08 % without the uncut) | 46, 19.2 ha | 470 |
| **the thirty** | 30 | 28 340 | 6 680.1 | 4.24 | 384 (1.35 %) | **5.59 %** (4.95 % without the uncut) | 222, 87.7 ha | 2 251 |

Over all 33: no district refused; no use of the commit rung and no district cut by the arena's ladder; no seed lost and no edge unread (`W_BLOCK_SEED_LOST`, `W_BLOCK_EDGE_UNREAD` never told); 1 'off-rings' (relief-3000 26), no 'across-tip'; 477 plans refused
`E_NOT_TWO_CROSSINGS` under every name; at most 4 lanes tried on one face (2 on 22 towns, 3 on 9, 4 on 2) and one written; 4 to 7 batches a town; no bug entry. The 160 blocks without an edge are faces that lie wholly under their streets ('empty'). No block of this tree
is a row along a wall outside it (J889): the houses outside the walls are not on it.
Blocks over 20 000 m² are the twelve uncut faces and three more: a court of 3.33 ha (relief-3000 coarse 100, (−217.9, −627.3) m), a court of 2.12 ha (river 3, (−48.3, −717.9) m) and a block of 2.01 ha with a back lane (relief-60 coarse 100, (−359.1, −463.0) m).

**Uncut land (Q305).** Nine faces of relief-3000 (7: four, 16: three, 26 and 98: one each; 45.3 ha) and three of relief-3000 with the coarse river (49: two, 100: one; 15.8 ha) end `unresolved`.
The arena's ladder was run on the same input of all eight towns of the family. Eight of the twelve faces it leaves too, to within 7 m² (7: three, of 3.41, 4.76 and 7.25 ha; 16: 2.20 ha; 26: 6.28 ha; 98: 5.42 ha; 49: 8.17 ha; 100: 3.30 ha).
Of the other four it cuts more: 1.91 ha are left of 6.22 (7), 3.48 of 6.50 and nothing of 3.26 (16), 2.45 of 4.37 (49). On coarse 100 it is the other way round: it leaves one more face, of 26.84 ha, that the plan cuts. Together 75.5 ha on twelve faces
against the plan's 61.1 on twelve; 1 and 3 have none by either. So most of it is the outline and not the cutter: each face is a strip whose outline runs 600 to 2 570 m along the wall's setback line and 300 to 1 160 m along the wall, and 100 to 800 feet
of rung (c) are refused `crossing`, `landing`, `width` or, on one face of 7, `E_NOT_TWO_CROSSINGS`. The walls and roads of this tree are not
those of the one change (M0-a-05 S21, M0-a-07 S5 and the new walls are not in it), where the entry's trial counted two such faces in 33 cities. **THE BAR of 5 % is missed on this tree for that reason alone: 5.59 % of the block
land of the thirty towns lies in blocks over 7 000 m², 4.95 % without the uncut faces, 4.67 % without relief-3000.** It is to be read again on the merged tree.

**S8 and S9** (`beyond` and `driftBeyond`). Of 37 252 pieces 36 538 are equal and 13 beyond the bound, 3 have an edge beyond S8's own working edge; no union of S9 is refused. THE BAR is the block named with both readings, and in every case the edge S8 recorded is the exact region of the same face
on the finished map, so what differs is the served edge or S9's block (M0-a-09 S23's side, as on the working form):

| town | block; seed, cm | recorded against the exact region | S9's block against it |
|---|---|---|---|
| flat 6 | `block:chkrgnwqmmt5q`; −24358, 85145 | equal to the region with its necks closed; without that a tip of 9 m² behind a neck, 979 cm long | S9 and the served edge keep the tip (drift alone) |
| relief-60 2 | `block:3kaedn70e53c4`; 42775, 79278 | equal | a tip cut 417 cm short, 4 m² |
| relief-60 7 | `block:aq7zm7wp0akg6`; 20298, 88325 | equal (0.4 m² of a face of 17 m²) | the served edge is empty, S9 keeps the whole face |
| relief-3000 3 | `block:at7cet4216jfg`; 63853, 18334 | equal | a tip cut 12.1 m short, 103 m² |
| relief-3000 3 | `block:3qp54p9x8gwtd`; 56625, −35134 | within 1 cm | S9's block is 546 m² smaller of 4 989 |
| relief-3000 7 | `block:aawjwdhc5ry3c`; −58043, 23472 | equal | a tip 103 cm longer |
| relief-3000 7 | `block:11hr3dawna7c5`; 17195, −62360 | equal (1.3 m²) | equal by this reading; the harness says 107 cm |
| relief-3000 16 | `block:ep458kwyzksx5`; −65336, −7388 | equal | S9's outline touches itself: 112 corners for 48, 52 m² apart |
| relief-3000 26 | `block:aym6t75cymd7h`; −53302, −5016 | equal | 5 cm short of it, spurs of 8 m beyond, 6 m² |
| relief-3000 26 | `block:93qwn9ck373ks`; 62630, −10205 | equal (3.9 m²) | 9 cm |
| relief-3000 coarse 49 | `block:d0a23das4bw2h`; 43007, −81236 | equal (0.3 m² of 23 m²) | the served edge is empty, S9 keeps the whole face |
| relief-3000 coarse 49 | `block:18cqj9tddym5p`; −32058, 49292 | equal | S9 holds 3.68 of the 4.37 ha of an uncut face |
| relief-3000 coarse 100 | `block:4kf434xjfbwrf`; −62092, −19899 | equal | a tip of 175 cm, 4 m² |
| relief-3000 coarse 100 | `block:dq5e600thx98t`; 4910, −55246 | equal | a tip of 209 cm of the court of 3.33 ha |

**Against the arena's ladder** on the same cells (J827; 40 paired towns at the test size, flat, river, relief-60 and fusion 1 to 10, the same input to the root of S6; the range from drawing the towns again).
The figures are those of the entry's working form to the last block, so what this round wrote over it moved no street.

| row | arena's ladder | switched | change | range |
|---|---|---|---|---|
| blocks; lanes that are no alleys | 4 884; 4 414 | 4 913; 4 416 | +0.6 %; 0.0 % | −1.3 to +2.6; −2.1 to +2.2 |
| lane length, km | 317.2 | 332.9 | +4.9 % | +3.1 to +6.8 |
| sharp bends, all streets | 2 024 | 2 023 | 0.0 % | −4.9 to +5.1 |
| curved lanes; lanes with one sharp bend | 1 022; 1 772 | 1 041; 1 753 | +1.9 %; −1.1 % | −4.3 to +8.5; −7.1 to +5.6 |
| turning points on the blocks' outlines | 67 219 | 81 747 | +21.6 % | +19.9 to +23.5 |
| blocks under 600 m²; under 400 m² | 183; 114 | 181; 110 | −1.1 %; −3.5 % | −14 to +14; −14 to +7 |
| back lanes and alleys together | 243 | 694 | × 2.9 | the ruled alley (Q270) |
| courts and rear plots together; back lanes alone | 4 254; 122 | 3 851; 94 | −9.5 %; −23 % | those that have an alley instead |
| four-armed junctions | 112 | 187 | +67 % | alleys that meet |
| land in uncut courts, ha | 36.7 | 31.1 | −15 % | −38 to +21 |
| refused; commit rung; uncut; beyond S9's bound | 0 | 0 | | |
| S8, s (beside other runs) | 249 | 40 | −84 % | |

No kind of detail is down by more than 2 % by the method: the two rows that are (courts with rear plots, back lanes alone) are the ruled alley's, and the blocks under 400 m² are four fewer of 114, inside their range.

**The comparison harnesses** (`bentcut-ng` phases a and b at seeds 1 to 5, `fusion-ng` phases a and b, never `--apply`), with the bars of this tree, that is without `bars.diff` (addendum (D)).
Every run: 0 faces refused, 0 of about 3 000 to 3 750 planner cuts missed by the replay, T34-1 to T41-1 0 failed, the corner (at least 0.967) and the arrival (at least 0.997) inside their bars.

| run | clause | band | read | verdict |
|---|---|---|---|---|
| bentcut a, seeds 1 to 5 | spread of the start, ring | 0.074 to 0.114 | 0.068, 0.075, 0.073, 0.082, 0.078; mean 0.075 | seeds 1 and 3 miss |
| bentcut b, seeds 1 to 5 | the same | 0.074 to 0.114 | 0.070, 0.113, 0.103, 0.105, 0.103; mean 0.099 | seed 1 misses |
| bentcut a, b | spread, plain | 0.064 to 0.104 | 0.082 to 0.087 | pass |
| bentcut b | rounded corners | 0.488 to 0.588 as coded; 0.414 to 0.514 by `bars.diff` (J857) | 0.473, 0.478, 0.477, 0.465, 0.488 | four miss as coded, all pass by `bars.diff` |
| bentcut b | one-bend share, the search for `flattenM` | 0.702 ± 0.027 | 0.696 to 0.708, best at 1.7, 1.8, 1.6, 1.5, 1.6 m | pass |
| fusion b, 100 hoods | block area; four arms; angles, median and p5 | | 0.135; 0.046; 90.8, 86.8 | pass, 0 refused |
| fusion a, 10 cities | blocks a hectare; court share; four arms; angles, median and p5 | 1.83 to 3.48; 0.266 to 0.596; 0.023 to 0.085 | 2.99; 0.547; 0.040; 91.4, 83.9 | pass |
| fusion a | T share; dead ends a km | 0.379 to 0.531; 1.00 to 1.95 | 0.976; 3.71 | miss; reported only by `bars.diff` (Q272) |

The spread on ring faces is NOT covered by `bars.diff`. The entry's folder read the same three misses on the working form (comparison.md: 0.068 and 0.073 in a, 0.070 in b, "chance"). It is not of this round's making: the round's base, on the old ladder, reads 0.072, 0.081, 0.075, 0.068, 0.068 in a (three of five miss) and 0.070, 0.113, 0.111, 0.105, 0.103 in b (seed 1 misses);
a run of a holds about 180 cuts of ring faces, one of b 26. For the session: the clause wants a ruling (the mean of the seeds, or a band for its number of cuts). The rounded corners in b came down from 0.691, 0.690, 0.685, 0.677, 0.662 on the base (LINE 2).

**Refusals (J264, N-58).** Before (the round's base, 40 towns at the test size: flat, river, relief-60 and fusion 1 to 10): 0 districts refused, 0 faces unresolved, 0 unions refused by S9, one block with a drift beyond the bound (river 7).
After, the same 40 towns: 0, 0, 0 and no such block; the 33 cities: 0 districts refused, 0 uses of the commit rung, 0 unions refused, the twelve uncut faces above. The base was not run at CITY (60 to 414 s a town). A refused plan of a lane is a step of F-CUT's ladder and no refusal of input; no lawful district, face or town is refused anywhere, so no class is left to a verdict.

**The tests of other items** (addendum (B)). 380 files that the changed sources reach outside the round's folders, once at `PLAT_FUZZ_RUNS=10`, seed 20261225: 5 503 passed, 20 red, each accounted for and none left to repair here:

| red | tests | class |
|---|---|---|
| bench `bentcut-ng/{cells, entry, ngruns, phase-a}` | 2, 1, 1, 2 | B of reds.md (table versions, the hand-over date); left alone by addendum (D) |
| bench `fusion-ng/{phase-a, phase-b, tables}` | 1, 1, 4 | B (the versions, the court share 0.457); left alone by addendum (D) |
| bench `fusion-ng/planted`, 'the real hood run records S8's refusal' | 1 | A (it plants the refusal by a fault of the old ladder); left alone by addendum (D) |
| bench `site/summary`, the canary | 1 | declared (J772 (7)); red on the base too |
| layout `growth/s5cd/trim`, 'the site fixture at 2 000 ha …' and '… at CITY …' | 2 | declared (Q296); both red on the base too |
| kernel `faces/net` (2), `faces/netLand`, `tx/oracle` | 4 | not in reds.md: each counts the cases it met, and ten runs meet too few. The same four with the same numbers are red on the round's base; at 1000 runs all 56 tests of the three files are green |

`layout/test/infill/plan/judge`, one test, is red at 10 runs on the base too (reds.md) and green at full strength.

**Gates** (linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0). On the tree as it lands: `install --frozen-lockfile`, `lint` (with its probe-red check, 9 whole-tree checks), `build` and `scan` (0 unreviewed) exit 0.
NEAR at full strength, a job a file, seed 2026122513: 118 of 118 files, 1 166 passed, 0 failed (one case skipped by its own rule: `live-subset` (P-c) speaks of the arena's mint and runs on that form alone; `plan-first/judge-towns` was run again after its watcher was pointed at `underFloor`,
which the ladder now asks for `shortSide`). The six files of `layout/test/infill` that read sources from disk, at 1 000: 38 passed. RELATED at 1 000, seed 709314513, the round's 117 files: 1 164 passed, 0 failed.
After those runs the scan asked for five of the round's own texts in other words: a comment of `bench/src/fusion/runs.ts`, a comment of `bench/test/fusion/pieces.test.ts`, a title of `bench/test/fusion/derive.test.ts`, the text of the row 'cut/commit' in `ladders/table.ts`
(the entry's sentence ends '… is barred and its district planned again', the row's '… is barred and the plan made again without it') and that of its fixture. No code moved. Run again at full strength: testkit `test/ladders/` whole, bench `fusion/{derive, pieces}` and `ladder-coverage/`: 13 files, 101 passed, 0 failed.

**For the session.**

* **N-s13-1 — roots and goldens, for the last tree** (the entry: written once, by the managing seat). No test of the tree holds the root of a whole map as a literal: `packages/model/test/digest/roots-golden.json` is taken over
  hand-made records and did not move. What was measured on the old cutter and is not written again here: the summaries `docs/build/summaries/M0-b-04.json` (F-CUT, signature, residue), `M0-c-06.json` (the fusion towns), `M0-x-06.json` (the EP cells at S8),
  `M0-f-03b.json` (its S8 rows are read from M0-c-06's) and `M0-d-09.json` (the whole-map digests, whose Mac legs stand open). The canary of `M0-e-06.json` is one of the head's declared reds and was not taken again.
* **N-s13-2 — the loans.** Files of other items' owns are changed by the entry's loan and stand in no record of this lane: kernel `src/{faces,arr}/index.ts`, `API.md`; layout `src/infill/planner.ts`, `src/pipeline/base.ts`, `src/fields/{cuts,pass1}.ts` and their
  tests; model `src/records/districts.ts`, `src/schema/order.ts`, `test/{schema,digest}`; testkit `src/ladders/{table,fixtures,readers,declared}.ts`, `test/ladders/`, `test/edge/repins.test.ts`; bench `src/{fusion,bentcut}/`, `test/{fusion,bentcut}/` with the two deletions;
  `docs/build/summaries/M0-x-05.json`. The owners' records (M0-a-01, M0-a-07, M0-a-09, M0-b-02, M0-x-04, M0-e-05, M0-m-01, M0-x-05, M0-x-06, M0-b-04, M0-c-06) want a landing for them.
* **N-s13-3 — two stale sentences in kernel files outside the loan:** `src/arr/necks.ts` and `src/arr/exactPlain.ts` still say that the index and the barrel do not export them and that nothing but tests reads them.
* **N-s13-4 — tiny pieces far from a road.** Three blocks of the 33 cities stand over 15 m from every street: 2 m² (river 2), 13 m² (river 5) and 180 m² (relief-60 3), each a face no lane reached because it stopped whole. They were not made by a cut.
