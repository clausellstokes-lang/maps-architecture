# The one change: what its landing holds and owes (2026-12-26)

The list the managing seat works off when the integration tree (`wip/wall-joined-3`) is complete. `docs/TAKEOVER.md` section 6 says what stands on it and what still joins.

## 1. Before it is laid on the working line

- **Read on the finished tree, by hand:** hill200 5 and relief-3000 14 (no two gates of the finished first wall nearer than 60 m); relief-3000 79, 89, 96, 31, 39, 40, `coarse` 1, 17, 88, relief-3000 11, 16, 1 (few gates), 3 and 4 (loose strips); relief-60 44, 62 and small river 93 (land gates); the towns of N-s9-1; relief-60 `coarse` 114, 156, 178, 196, 203, 233, 239, 381, 439, relief-3000 56; flat 37, 76, 78, 81, 92, 100, 117, 129; relief-60 84, 95; river 25, 31, 84, 190, 239, 413; relief-3000 10, 22, 27, 96; relief-60 1 and `coarse` 1, 20; river 8 and relief-60 8 (rows and shared walls together); river 11, 38, 47, relief-60 23, 38, `coarse` 23, 47 (the square and the gates); flat 86 and 31 (side streets outside); streets through a wall off a gate on flat 6, relief-60 15, `coarse` 1, 15, 88, river 239; roads side by side (`docs/validation/ribbon-switch-2026-12-25/side-by-side.md`, relief-3000 22, 24); the 13 small river frames (30 ha: 6 22 49 64 70 103 160 177 188 208 252; 120 ha: 22 27); eight towns with a suburb at the map's border (flat 22, relief-60 17, 19, relief-3000 5, 6, 9, 10, 11); the square beside the first wall on river 23, relief-60 47, `coarse` 38 and 23 (M0-c-01 S21); a street the wall's course cuts off on relief-3000 34 and the small frame 64 (M0-c-02 S20); the shared line kept in both passes on the river town 25 with its centre moved to 25 and 45 m, river 114 at 30 ha, relief-60 8 (M0-c-04 S25); 0.05 ha of the last stage outside its own edge on relief-60 1 (Q409); river 76 (a main road that leaves the map on an even slant, M0-c-03 S12); METROPOLIS at 640 ha.
- **Counted:** 300 to 560 towns S1 to S6 with drawn rings (none refused that had a map before, every refusal named), the bounded river towns S1 to S8, crossings longer than 60 m, S5's and S8's time at the share outside of 0.25 to 0.45 (S8 bar 8 s), blocks over 7 000 m² at most 5 % of the block land with rows along walls and clusters counted apart, Q312.
- **Reds by kind:** the lists `docs/validation/ribbon-switch-2026-12-25/reds-*.txt`; recorded digests and named towns are renewed by the rules of `docs/validation/named-towns-2026-12-26/rules.md`; never loosened, never skipped.

## 2. The pieces with their last commits

| piece | commit | what its landing needs beside itself |
|---|---|---|
| M0-e-03 S7 | 270529a8de80c1ab99443b9c16bf42f93031d4d2 | with M0-e-02 S6, never alone; batch 3's import line of `packages/site/src/water/faces.ts` stays |
| M0-e-02 S6 | cab35db19905b181742ab17e2c0edf23bc83efd8 | the sentence on the river's easing in §4.2 S1 (3); C-0608's row gains the bank outfalls (109 962 → 109 958) |
| M0-a-08 S7, S8 | 1249368bc0 (wip/child-a08s7) | five test files leave by name (`packages/kernel/test/arr/booleans-buffers/{growth,inset-bisection,second-try}.test.ts`, `packages/testkit/test/kernel/arr-booleans-buffers/{callers,exact}.test.ts`); loans of M0-a-09, M0-c-02, M0-k-04, M0-d-07, M0-a-06, M0-e-04, session-appendix-b, session-profile-tool; 13 declared reds recorded anew; §3.4, §3.7, §13.1 and M0-a-08's entry in M0-work.json |
| walls and gates | on the integration tree | never without M0-c-04 S9; S14 never without S16; C-0567's cites become C-0610's landed number |
| M0-s-02 S2 | 30a9fa0433003593aefe5653adaa7223f3ee3cef | record build-M0-s-02-notes landed again |
| M0-b-03 S13 | wip/child-b03s13 | three-way in layout/src/pipeline/base.ts, testkit/test/edge/repins.test.ts, testkit/src/ladders, kernel/src/{arr,faces}/index.ts, kernel/API.md; deletes M0-b-02 S4's frozen planner `bench/test/bentcut/planner-old/`; the hand pin of Q278; the antenna fixture picked again; a sweep that skips rings of fewer than six corners (notes row 249) ruled there |
| batch s5-speed-2 | `docs/validation/s5-s4-speed-2026-12-22/batch-5.md` | five rows, same map to the byte; last of all |

Roots and goldens are written once, on the last tree. `ENGINE_VERSION` rises once.

**The merge with the working line, tried on paper on 2026-12-26 (`git merge-tree`, eb6b5101b with 847523fdf):** nine files conflict and none of them is source: docs/ARCHITECTURE-FULL.md (made anew by `tools/bundle_architecture.py`), CLEAN-ROOM.md and choices.md (both sides stay), five landed records (made anew), testkit's `denylist-allow.json` (both sides, one by one). The working line is merged into the integration tree once M0-a-05 S22 stands on it, so that the last trees are tested with the kernel they land with.

**Beside the table:** the choices row for the switch to drawn rings (Q293) stands as C-1320 on the integration tree since L-1218.

## 3. The design's sentences

**SINCE 2026-12-26 THEY STAND AS LISTS OF REPLACEMENTS: `docs/validation/one-change-2026-12-26/design/`** (fragments.json 170 for the design, fragments-m0.json 76 for M0.md, M0-work.json and API.md; README.md says what each part changes, how to apply them, which sentences wait for which later round, and what was ruled; names.md the names). Written and read by a second reader against the tree with every piece built by then (5c2905ac4 and M0-c-03 S8). Everything the next paragraph names is in them; it stays as the list of sources.

`docs/validation/spec-river-towns-2026-12-23/design-sentences.json` (28), E/README.md section 6 there (the ribbon), L/README.md and P/README.md (rows, loose groups); `docs/validation/walls-at-rivers-2026-12-25/design-sentences.json` on `wip/child-river-walls` (rivers, the shared line); M0-c-04's notes N-142 (what S14 changes in §4.2 S3 (4), (6), §4.4 S5a, S5b, *Between stages*); §13.5: rounded corners compared at 0.464 ± 0.05, T share and dead ends reported at M0; §4.5 and §13.2, `M0.md` §1 (e) and three places of M0-work.json: the gate wards' bar is read inside the last wall; the town's outline is the union of the last edge and the last wall's land; no road past a wall's foot except about its gate; the near miss is read from the last crossing (M0-c-05 S10); a river is crossed by the short way, at most one and a half times its width (M0-c-02 S18); S5b, lines 6843 and 6847: a later main road runs to the frame "or, where it has no way there of its own or would run side by side with a standing main road, to a junction on that road". Laid with `tools/session/apply_fragments.py`, then `tools/bundle_architecture.py`.

## 4. Names

The full list with a proposal for each: `docs/validation/one-change-2026-12-26/design/names.md`; six better names go in by one script on the last tree (J913).

The kernel's public names are frozen; a change of a name anywhere else is ruled once for the whole one change. Accepted so far: `costField` leaves growth/boundary.ts; `FieldBands.order`, `placeInOrder`; `stageOneReach` → `stageReach`; `Lattice.long`; `GateRoute.middles`; `S4Output.outward`; `RouteRung.target`; `setAsked`, `planGates`, `forkCourse`, `frameEnds`, `toEdge`; `GrowthState.outward`; `ribbon`, `lanes`, `loose` of `StageBoundary`; `S6Input.ribbon`, `S6Input.loose`; `S6Report.apart`, `leftOpen`; `TraceOptions.bandSlackCm`; `StripsLaid.loose`; the plan-first family; five names leave with M0-a-08 S7 (`buildOverlay`, `windingLabels`, `ScratchOverlay`, `WindingLabels`, `UNION_FAN_IN`). To rule: `S3Slice.bank`, `bankLater`, `S3Report.river`, `CourseInput.apart`, `LadderOptions.lead`, `Site.land.{riverLimitM, between}`, `Lattice.room`, `LongBridge`, `GrowthStage.longBridges`, `RibbonField`, `GivenLane`, `StageBoundary.looseCm2`, `S5cRecord.given`, `OutsideRoad`, `OutsideReport`, `SharedWall`, `GrowthStage.shared`, `SharedStretch`, `Waist`, `NearReading`, `JoinedLine`, `riverWidth`, `squareCrossing`, `CourseHeld` 'slant', `easeWidths`, `BANK_EASE_SHARE`, `nearestReached`, `MainRoad.to`.

## 5. What M1 takes over

The draw of rings, share outside (of HOUSEHOLDS, with the town's total land held) and river limit moves from the fixture to S2; a "town between" sets its centre 250 m or more from the bank; METROPOLIS' last step of 1.47 lies under the least growth between two walls; a centre 110 m from a river can refuse at S3 (river CITY 51, relief-60 25); a walled part on the far bank in about one town of four, end towers with a chain, small gates to the quay, a fort at the bridge's far end; `for-m1.md` on `wip/child-river-walls`.
