# M0-e-04: minor notes for the hardening milestone M4 (check/M0-e-04, 2026-10-06)

Under J180 and N-45 none of these notes fails the item; the blockers are B-1 and B-2 in `checks/M0-e-04.md`. Each note is a
KI row for the hardening pass. The probes and mutants live in `~/maps-scratch/waves/check-M0-e-04/` (mirrors only).

1. **KI — `quarterTree`'s shape differs from the brief's `quarterTree(districts): QuarterNode`.**
   * The code is `quarterTree(leaves, adjacency, opts): QuarterTree`, whose `root` is the `QuarterNode` and whose
     `nodes` and `cut` carry the rest. The adjacency and the options (N_q, the two penalties, the node ids) cannot be
     derived from district records alone, so the extra arguments are needed. No choices row names the shape, and no M0
     item consumes the function (S6 calls it and hands `quarters` on).
   * **Hardening:** a sentence in a choices row naming the signature (or a thin `quarterTree(districts)` wrapper).
2. **KI — the edge test's water clause and the water seeds have no test on a water fixture.**
   * §4.5's edge test refuses water, and `siteFeatures` seeds `riverbank` (the longest bank) and `bridgehead` (each
     built bridge of class ≥ primary). No item fixture carries a river, so no listed test reaches the `WATER` bit, the
     `shore` anchor or the bridge anchor.
   * Probe P6 (this seat): a `bank` chain laid over the middle line of a 4 × 1 grid stops a grower at the line (its
     district holds cells 0 – 1; the leftover rule seeds cells 2 – 3), and the `shore` anchor seeds a cell on the bank.
     The code honours the clause. **CONFIRMED.**
   * Mutants M09 (the `WATER` bit dropped from the edge test) and M10 (the `RESERVED` bit dropped) survive. Both are
     equivalent on every M0 input, which is why they are notes: a water body and a reservation are always faces S6
     does not claim (a water face is the body's, or lies over its L0 face; a reservation's barrier face keeps its
     owner, C-0245 (2)), so a `shore`, `bank` or `reserved` edge always has an unclaimable side and never separates two
     claimable faces. **PLAUSIBLE** (reasoned from `faces.ts` and `stage.ts`; P6 shows the bit acts when a bank does lie
     between two land faces).
   * **Hardening test:** the stage on a fixture with a river and a built bridge (M0-e-06's site spike has both):
     no district holds both sides of a shore or bank, one `riverbank` seed per river, two `bridgehead` seeds per
     qualifying bridge.
3. **KI — three tuning constants live in code.** `LLOYD_ROUNDS` (4, seeds.ts), `UNLOOP_WINDOW` (64, perimeter.ts) and
   `PREFER_PENALTY` (10¹⁶, seeds.ts) are algorithmic constants of C-0245's readings, not §4.5's rates or laws (every
   one of those is a `district.json` cell, CONFIRMED in law.test.ts and by reading `table.ts`). They could become
   cells with `unit`, `provenance` and `calibratable`.
4. **KI — `s6.json` sits outside the run's TableView.**
   * `s6Table()` parses `s6.json` with `parseTable` (so every cell carries unit, provenance and calibratable), but the
     table is not in `@plat/tables`' registry: `typingCells(s6Table())` and `minBarrierClass()` in `s6Batch` and in
     `siteFeatures` read the default table and ignore `input.tables`, and the cells do not enter the run's table hash.
   * **Effect:** a calibration or a test variant of the synthetic demand table cannot be handed in through the run's
     tables. The table is C-0035's stand-in, replaced by the roster at M1.
   * **Hardening:** register `s6` with the tables or thread `input.tables` through `typingCells` and
     `minBarrierClass`.
5. **KI — F-WORK's work-cut runs and the degenerate-face merge use a one-edge test.**
   * At `grower.turns`' limit every unowned claimable face joins the run it reaches across one passing edge; the
     grower's own rule (every edge shared with the patch passes) is not applied, so a run could hold a barrier edge
     between two of its members (an arterial dead-ending at a secondary junction, say). Probe P5 (seed 4 at limits
     0, 1, 60 and 200; seed 4 is the stage test's): 0 districts hold an arterial, the wall, a reservation boundary
     or the border. **CONFIRMED on the fixture.** It fails safely: containment holds (`unowned` 0).
   * **Hardening test:** a grid whose arterial dead-ends inside a compartment, under a turn limit of 0.
6. **KI — the merge rule does not re-run the patch test's hole check.**
   * A district merged into a neighbour sharing two disjoint boundary pieces with it would enclose a hole. Probe P13:
     0 final districts with more than one boundary loop and 0 below compactness 0.5 over seeds 1 – 12 and seed 4 at
     four F-WORK limits. **CONFIRMED on the fixture.** §4.5 names the patch test for growth, not for merges.
7. **KI — C-0245 (18)'s disclosure names only the −2 misses.** On seeds 101 – 200 (probe P2) the count law holds on 99
   of 100 seeds; the miss is seed 121 at **+2** (19 districts against N_d 17, with 5 districts left below the floor —
   slow gate wards kept by the seed-rate exception or districts with no neighbour across a passing edge). The gate
   bar holds on 97 of 100. The bar's own 100 seeds pass (bars.test.ts). M0-e-06 re-judges both bars on the
   integrated pipeline.
8. **KI — `settlementPerimeter`'s frame test uses the frame's bounding box.** `within` compares the ring with the
   frame's bounding box, so a non-rectangular frame would skip the clip. Every M0 frame is a rectangle (§3.2 (9)).
9. **KI — no fixture has an outside region cut off from the frame (mutant M38 survives).** `faceGraph` marks a face
   *outside* when it is reachable from the margin without crossing the perimeter. M38 also blocks that walk at
   arterials; it survives because every outside region of the fixtures touches the frame (the through roads run to
   the frame). A ring road or a wall loop outside the perimeter that encloses land would separate such a region.
   Under the item's rule it is still outside (correct); no test holds it. **Hardening test:** an arterial loop between
   the perimeter and the frame; its enclosed faces take the hinterland's id.

## Closing round 1 (check/M0-e-04-close-r1, 2026-10-06): KI notes 10–15 under N-45 (J202) and N-48 (J214)

B-1 and B-2 are fixed, and the item passes (`checks/M0-e-04.md`). Each row below fails safely or is a test gap on code
this seat's probes confirm correct. The probes and mutants are in `~/maps-scratch/waves/check-M0-e-04/close-r1/`, in
mirrors only.

10. **KI — the sum check falsely refuses correct overlay rings on boundaries with collinear vertices (route: M0-e-06 /
    the M0 close, before S6 meets real stage outlines; M4 at the latest).**
    * **The cause.** `isSumRing` passes a ring edge only when both its ends lie within d + tol of *one* boundary edge.
      The overlay's arrangement merges collinear ring vertices, so one ring edge can run 50 m beside several collinear
      boundary edges. Then no single edge is near both ends, and `settlementPerimeter` refuses `E_INVARIANT` ("the
      overlay's outer ring is not the boundary's offset"). For example, comb 9 has a 684.59 m ring edge beside its
      subdivided bottom (`pB2.txt`).
    * **The rings it refuses are right.** On every refused case, the overlay's own outer ring and
      `settlementPerimeterByBuffer` are right by the sum's definition: 0 boundary-land points outside, 0 near points
      outside and 0 far points inside, on about 59 000 samples each. **CONFIRMED.**
    * **Measured rates** (`pB1.txt`, `pB3.txt`):
      * ribbon-finger outlines with each edge split in two: **18 of 18** refused, against 0 of 18 unsplit;
      * combs with collinear-subdivided edges: 16 of 60, against 0 of 60 with the collinear vertices removed;
      * stars with each edge split in two: 4 of 40; split in three: 3 of 40;
      * flat-fixture outlines 1–30 at 50 m, 24 grown outlines, 90 jittered rings and towns 1–20: 0.
    * **It fails safely.** The refusal is typed, and nothing wrong is committed. The fast rings are unaffected, because
      the convolution keeps a vertex at every boundary vertex. It also contradicts C-0252's sentence that no overlay
      ring fails the check (B1g "equivalent").
    * **Suggested handling:** in `isSumRing`, merge collinear consecutive boundary edges before the near test, or test
      the upper bound against the nearest boundary edges along the ring edge (split at most d apart). Add finger-split2
      and comb rings to `perimeter.test.ts`, each asserting `ok` and the definition.
11. **KI — the refusals at a large offset (C-0252 (5), confirmed).** At an offset of 180 m, 6 of 30 flat outlines (3,
    8, 9, 10, 11, 16) refuse `E_INVARIANT` (`pB4.txt`). One dense slit blob (seed 22) at 50 m is refused by the
    union's clearance rule (N-43): "no route … keeps clearance (§3.10) within the fidelity bound". Both are typed.
    S6's 50 m cell is unaffected on every natural outline measured. **Hardening (M4):** a calibrated
    `district.perimeter.offsetM` far above 50 m needs the overlay path to succeed.
12. **KI — no test isolates three clauses of the sum check (mutants N02, N03, N04b survive).**
    * The three clauses are the enclosure clause (the boundary's first vertex inside the ring), the crossing test
      `meet`, and the lower bound's boundary-vertex-to-ring-edge terms.
    * Each is a defence. The fast and overlay constructions never trip it on any ring measured, so the survivors are
      equivalent at those inputs. That is PLAUSIBLE for N03 and N04b.
    * Probe P5 confirms the enclosure clause. A C-shape whose mouth is 90 m has a hole in its sum. That hole's ring,
      reversed, has every vertex 49.72–50.01 m from the boundary. The real code refuses it; under N02 P5 fails
      ("expected true to be false").
    * **Hardening test (M4):** P5's hole ring; a ring edge passing 30 m from a spike tip with its ends near one
      boundary edge; an X crossing of a long ring edge and a long boundary edge.
13. **KI — the run-unit keys have no pinning test (N21, N25, N26, N27 and N28 survive).**
    * The keys are C-0245 (17)'s: the hinterland is (the town, S6, 2³² − 1); the seams are under (the town, S6,
      2³² − 2), indexed by their run's lowest-then-leftmost vertex; the quarter nodes are under (the town, S6,
      2³² − 3).
    * `renumber.test.ts` holds them slot-free, but no test pins the key itself.
    * Probe P5 (`pB5.txt`) derives every id from the arena on seeds 4 and 121, and all match. There are 0 mismatches
      over 43 and 52 seams (ties matched as sets), and every one of the 33 and 37 quarter nodes is under its unit.
      **CONFIRMED.**
    * **Hardening (M1, when the hinterland unit lands; else M4):** P5's derivations as a stage test.
14. **KI — `largestOuter`'s choice of the largest ring is untested (N14 survives).**
    * The union of the boundary and the full convolution has one outer ring, so on the overlay the mutant is
      equivalent (PLAUSIBLE).
    * A frame clip can split the perimeter into pieces when it leaves the frame and re-enters it. The code then keeps
      the largest piece. No test reaches that case, and dropping the smaller pieces is itself unspecified.
    * **Hardening test (M4):** a boundary hugging the frame with a notch, so the clip splits the perimeter, together
      with the rule for the pieces it drops.
15. **KI — the overlay's outer ring is not checked for simplicity.**
    * `isSumRing`'s argument (a simple ring in the shell, enclosing the boundary, is the sum's outer ring) assumes a
      simple ring. The fast rings pass `simpleCcw`. The overlay's ring is trusted to `booleans`' contract.
    * No failure was seen. PLAUSIBLE.
    * **Hardening (M4):** apply `simpleCcw` to the overlay's ring as well.

## Session fix round S1 closing check (check/M0-e-04-close-s1, 2026-10-07): KI note 16 under N-45 (J202)

The N-51 fix passes (`checks/M0-e-04-s1.md`). The row below is a test gap on code that this seat's probe confirms
correct. The probe and the mutants are in `~/maps-scratch/waves/check-M0-e-04/close-s1/`, in mirrors only.

16. **KI — no committed test pins the wall strips' exclusion when S1's `land:<n>` owners are present.**
    * `land.test.ts`'s fixture (`support.ts` `town` with `landOwner`) has the plaza's reservation but no wall strips.
      Its reservation test therefore covers the C-0245 (2) exclusion for the plaza only. `run.test.ts` (M0-x-04's)
      asserts nothing about owners.
    * Probe (this seat): `base.ts`'s S6 adapter was instrumented in a mirror to sum the area of each owner at L0 and L1
      before and after S6's run, on the base run (900 ha, 30 ha walled), flat seeds 1–3 and river seeds 1 and 3. In
      every run, each L1 area of `wall_strip:1-inner`, `-1-outer`, `-2-inner`, `-2-outer`, `plaza:0` and (river 1)
      `water:river:0` was equal before and after S6. The L0 owner areas were identical. No owner other than the
      districts and the hinterland appeared. **CONFIRMED.** Mutant K06 (`s6Takes` accepting any owner) is killed only
      through the plaza.
    * **Hardening test (M4, or M0-e-06 on the integrated pipeline):** a `land.test.ts` case on `cityRun` or
      `growthRun` (both carry c-04's strips) with the land owner set, asserting that every strip face keeps its owner.

## Session fix round S2 closing check (check/M0-e-04-close-s2, 2026-10-11): KI note 17 under N-45 (J202)

The N-56 (2) Q21 fix passes (`checks/M0-e-04.md`, top section). The row below is the hardening step the ruling named,
recorded here as the ruling (N-56 (2)) and C-0305 (5) ask. The probes are in this seat's mirrors under the session
scratchpad (`waves/check-M0-e-04/`), in mirrors only.

17. **KI — a non-simple boundary the kernel's union cannot insert is refused, not absorbed (the optional union-outer
    pre-step).**
    * After the round, S6 still refuses the coincident ring (the outline given twice round) on SMALL_FLAT seed
      2708765650 with `E_INVARIANT settlementPerimeter: the union: insert: no route from (-20142, 2587) to (-20177,
      2577) keeps clearance (§3.10) within the fidelity bound (N-43)`, and nothing is committed (this seat's chain
      probe, with the fix and with the pre-round code: the same refusal). This is typed and fail-safe, a refusal of an
      unlawful input (N-56 (2): lawful). CONFIRMED.
    * The self-touching ring on 2191303060 is now absorbed. Its refusal was the collinear defect (C-0305 (4)): this
      seat planted the same self-touching ring on the outline with its two collinear vertices removed by the probe's
      own merge, and the pre-round code then commits it with the fix's exact S6 output. CONFIRMED.
    * **Hardening (M4):** an optional pre-step that reads a non-simple boundary as the outer ring of its own union
      before the convolution (the ruling's union-outer pre-step) would let S6 absorb more self-touching and coincident
      rings. Test: the coincident and self-touching kinds of M0-x-06 on the SMALL_FLAT seeds, each either absorbed with
      a sum-checked perimeter or refused typed, never committed wrong.

## The builder's notes, consolidation round C1 (lane `build/M0-e-04-consolidate-1`, 2026-10-13): R9 of `consolidation/layout-plan.md` §1.6, §2, §3

The round changes no behaviour. The districts read siting's geometry helpers and constants and the kernel's
`compareKeys` by path. S6 reads the typing table's cells once. The folder's tests share their equal helpers from
`test/districts/support.ts`, and the comments that narrated rounds now state the rules. No folder index or barrel
changed: `src/districts/index.ts` and `src/index.ts` are byte-identical to main's blobs. The file-level export names of
the six changed sources are identical before and after. One file-level form changed: `perimeter.ts` `meet` became
`export { segmentsMeet as meet } from '../siting/geom.js'`. The name is kept and its parameters widen from `LatticePoint`
to siting's `XY`, of which every `LatticePoint` is one. `districts/index.ts` does not list `meet`, and no file imports it.
The before-image is main's committed files, read from `.git/index` and the pack by a Python reader with no git command
run. It equals M0-e-04's s2 landed record, 20 of 20 owns hashes.

**Old → new map (J263 Q8).** No file was renamed, split, merged or moved, so the map is per helper.

| old (before this round) | new |
|---|---|
| `src/districts/perimeter.ts` private `segDist2(px, py, ax, ay, bx, by)` (`isSumRing`'s four distances) | `src/siting/geom.ts` `distToSegment2(p, a, b)`, called with the points themselves: the point first, then the segment, as before |
| `src/districts/seeds.ts` private `segDist2(p, a, b)` (`faceDist2`, `ringDist2`) | `src/siting/geom.ts` `distToSegment2` |
| `src/districts/perimeter.ts` `meet`'s body (exported file-level, not listed by the index) | `export { segmentsMeet as meet } from '../siting/geom.js'`. Perimeter's own three callers (`isSumRing`, `simpleCcw`, `unloop`) call `segmentsMeet`. |
| `src/districts/quarters.ts` private `HA_CM2`; `stage.ts`'s four `100_000_000` literals | `src/siting/geom.ts` `HA_CM2` |
| `src/districts/stage.ts` private `GROUND = { layer: 'ground', part: 0 }` | `@plat/site` `GROUND_KEY` (the same value, frozen) |
| `src/districts/stage.ts` `typingCells(s6Table())` read twice (the typing, then the families) | one `const demand = typingCells(s6Table())` read by both |
| `src/districts/faces.ts` `polsbyPopper`'s literal `3.141592653589793` | `src/siting/geom.ts` `PI` (the same literal) |
| `src/districts/typing.ts` and `quarters.ts` comparator `(a < b ? -1 : a > b ? 1 : 0)` | `@plat/kernel` `compareKeys` (`kernel/src/arena/keys.ts:13`, the same body) |
| `test/districts/collinear.test.ts` and `perimeter.test.ts` private `kernel()` | `test/districts/support.ts` `kernel()` |
| `test/districts/grow.test.ts` `graphOf`, `cell`, `claimableOf`; `seeds.test.ts` `graphOf`, `cell`, `land` | `support.ts` `graphOf`, `cell` (grow.test's form), `claimableOf` |
| `integration.test.ts` `RUNS` + `city`, `stage.test.ts` `RUNS` + `run`, `walls.test.ts` `RUNS` + `run` | `support.ts` `bySeed` (a per-file cache keyed by seed). The S6 call with its refusal throw went to `s6Run`, whose text `S6 refused: <code> <detail>` is unchanged. |
| `quarters.test.ts` and `typing.test.ts` `const HA = 100_000_000` | `support.ts` `HA` |
| `law.test.ts` `districtWith(row, cell, value, base)` | `support.ts` `tableWith('district', row, cell, value, base)`: the same body, with the table id as a parameter (`perimeter.test.ts` already read it) |

**Kept because the bodies differ** (§3's row moves only equal bodies):
* `stage.test.ts` keeps its `graphOf(t)`, which reads `t.out.hinterland` as the perimeter, where support's reads `'none'`.
* `SEEDS` differs between `bars.test.ts` (1 – 100) and `stage.test.ts` ([4, 11]).
* The two `run`s are now both `bySeed`, each with its own maker: `townS6`, and `growthRun` followed by S6.

The oracles `area2Of`, `insidePoly`, `ringDist` and `hullArea` stay in `support.ts`, independent of the code. So do `town`,
`cityRun`, `growthRun`, `gridArena` and `rectArena`.

**One nuance in the test move.** For a cell centre no graph face holds, `seeds.test.ts`'s old `cell` returned
`findIndex`'s −1. The shared form (grow.test's) throws 'no cell index' instead. It is stricter only: no case reaches the
branch (mutant S06, which drops the throw, survives), and every `seeds.test.ts` assertion is unchanged.

**Equivalence, finding by finding.**
* **1.6.1.** Both helpers compute `t = quot((p − a)·(b − a), |b − a|², 'area', …)` and clamp it to [0, 1]. They return
  `ex² + ey²`, where `e = a + t·(b − a) − p`.
  * The guards agree. `l2 > 0` and `len2 === 0 ? 0 :` are the same on lattice ends, whose squared length is an integer
    ≥ 1 or exactly 0.
  * The clamps agree except on −0. The if-chain keeps a −0 where `Math.max(0, −0)` gives +0. That adds ±0 to a
    coordinate, which the square equalises.
  * The `quot` text 'a segment projection' becomes siting's 'segment foot'. It is unreachable behind the guard (J302 Q10).
  * The earlier container's direct check found 0 mismatches over 1 000 000 random cases.
  * `isSumRing`'s two-object call measured 2 010 ms against the six-number form's 2 176 ms (informative, this machine),
    so no wrapper was kept.
* **1.6.2.** `segmentsMeet` is `meet`'s statements, with the final `||` chain written as four `if`s in the same order.
  The earlier container's direct check found 0 mismatches over 1 000 000 cases.
* **1.6.3.** The same integer, 10⁸.
* **1.6.4.** No call mutates the table's object, so one object is the same as two.
  * `typingCells` (`table.ts:47`) builds a fresh object per call.
  * `typeDistricts` (`typing.ts:41 – 89`) reads `demand.kinds` through `for … of` and `find`, and reads the three
    scalars. It writes only its own `remaining` map and `out` array.
  * `familyOf` maps `demand.kinds`. These are `stage.ts`'s only two reads of `demand`.
* **1.6.5.** `PI` is the same literal. `compareKeys(a, b)` is the inline body.
* **1.6.6, kept apart.**
  * `perimeter.ts` `crossing` (`den === 0 → null`) and `plane.ts` `crossParams` (`|den| < 1 → null`) are untouched.
    So is `seeds.ts` `d2`.
  * For `GROUND` → `GROUND_KEY` (J302 Q6), the kernel keys arenas by value. `kernel/src/facade/kernel.ts:105`
    `platOf` does `arenas.get(keyText(key))`, and it backs `plat`, `tx` and `index.rebuildAtStageEnd`.
    `kernel/src/arena/plat.ts:248` `sameKey` compares layer and part.
  * Otherwise S6 reads the key only as a value, into `lineageHash`, `townLineage` and `entityKey`. No reader keys by
    identity, and S6 never writes the key.
* **1.6.7.** The comment changes:
  * `mergeCollinear`'s header keeps its rule (N-56 (2), C-0305 (2)) and drops ": zero shift".
  * `isSumRing`'s header names the two helpers.
  * The test headers' round narration became the rules they pin: `collinear.test.ts` "session fix round S2 … before the
    round"; `land.test.ts` "session fix round S1"; `walls.test.ts` "integration fix round 1: the stage-group-13 check's
    B-1"; `perimeter.test.ts` "fix round 1 of the first check's B-1", now C-0252; `stage.test.ts` "fix round 1 of the
    first check's B-2".
  * Two "zero shift … before the round" goldens are now "the golden". Their values are unchanged.
  * `isS1LandOwner`/`s6Takes` (N-51, C-0265) are untouched.
  * `LLOYD_ROUNDS` and `UNLOOP_WINDOW` stay as they are (note 3).
* **1.6.8.** As the map shows. The folder has 12 files with 27 describe and 94 it, the same titles before and after,
  read by a title extractor over both images. Titles that name a round (`perimeter.test.ts` 'the first check's B-1',
  `walls.test.ts` 'the g13 integration check's B-1', `collinear.test.ts` 'Q21', 'unchanged by the round') stay verbatim
  (§3).

**NO-SHIFT.**
* This seat's probe ran in the lane's mirror on main's blobs and then on the round's owns. Both runs give 48 lines,
  byte-identical (sha256 6beddf2a6fd1fa10…). The probe covers:
  * towns 1 – 40: the perimeter, S6's output and the committed L1 owners, digested;
  * the flat CITY fixture 1 – 4 (`cityRun`) through S6;
  * `growthRun` 1 – 2 through S6;
  * `polsbyPopper` over 100 000 cases.
* The earlier container's probe (lane log, 08:05) gave 406 lines, byte-identical (sha256 e6e99725…). It covered the 1 M
  + 1 M direct cases, 330 perimeters with `isSumRing`'s truth tables, the unit functions, and S6 on towns 1 – 100,
  F-WORK limits, `land:0`, seed 121, CITY 1, 2 and 4, growth 1 – 4 and `runBase` flat/river × 3. Its cross runs gave
  new tests on old sources 99/99 and old tests on new sources 99/99.
* The goldens pinned in `collinear.test.ts` are green in the tree's NEAR: the 100 perimeters' digest 0617ad24… and seed
  1165799859's perimeter 6455a8e4….

**Refusals (J264 (5), N-58).** S6 refused 0 runs before and 0 after (this seat: towns 1 – 40, CITY 1, 2 and 4, growth
1 – 2; the earlier container: towns 1 – 100, CITY 1, 2 and 4, growth 1 – 4). One fixture run refuses upstream of S6,
identically before and after, and S6 never runs on it (N-c1b-5).

**Gates** (the tree, this round's final files, on this container):
* `install --frozen-lockfile` 0.
* `lint` 0: eslint 1 155 files, probe-red ok, 9 whole-tree checks.
* `build` 0.
* NEAR `packages/layout/test/districts/` + `packages/testkit/test/layout/districts/`: 14 files 99/99 at full strength.
* RELATED at `PLAT_FUZZ_RUNS=1000` over `faces.ts`, `perimeter.ts`, `quarters.ts`, `seeds.ts`, `stage.ts` and
  `typing.ts`: 218 files, 2 637/2 637, exit 0 (7 883 s, one worker).

**Mutants.** The earlier container's sweep (33 mutants, 10:02) was lost with its mirror and definitions. This seat
re-ran a targeted sweep in a rebuilt lane mirror (`vitest run --maxWorkers=1 --bail=1 packages/layout/test/districts/`,
each file restored and `cmp`-checked). The ids below are this seat's: the recorded ids keep their check-table meanings,
and the rest are defined here. A twin (`…b`) is the same fault on the pre-round image (main's blobs swapped into the
mirror's owns).

| id | finding | where | the fault | result |
|---|---|---|---|---|
| N04 | 1.6.1 | perimeter `isSumRing` | the lower bound removed | killed: perimeter 'where the fully mitred ring fails the check … (stars 2, 3, 7)' |
| N04b | 1.6.1 | perimeter `isSumRing` | the lower bound without its two boundary-vertex terms | survives, as recorded (note 12) |
| N13 | 1.6.1 | perimeter `isSumRing` | the grid search not widened by d + tol | killed: integration 'every land face held …' |
| M34 | 1.6.1 | perimeter `settlementPerimeter` | the offset × 90 | killed: perimeter 'every perimeter vertex lies 50 m from the boundary …' |
| K06s2 | 1.6.1 | perimeter `mergeCollinear` | near-collinear merged (\|orient2d\| ≤ 2·10⁶) | killed: perimeter 'equals §3.4's buffer …' |
| D01 / D01b | 1.6.1 | seeds `faceDist2` | the distance to the nearer endpoint for the segment's | killed on both images: seeds 'a point anchor's side (C-0257) …' |
| D02 / D02b | 1.6.1 | seeds `ringDist2` | the distance to the side's first vertex | killed on both images (same) |
| N03 | 1.6.2 | perimeter `isSumRing` | the crossing test removed | survives, as recorded (note 12) |
| B01 | 1.6.2 | perimeter `simpleCcw` | never meet | killed: perimeter 'the raw curve folds in a narrow concavity …' |
| B02 | 1.6.2 | perimeter `unloop` | never meet | killed (same) |
| M22 | 1.6.3 | law `countLaw` | floor for round | killed: law 'N_d = round(…)' |
| M23 | 1.6.3 | stage | one remainder seed too many | killed: bars 'containment 100 % …' |
| H01 | 1.6.3 | quarters | `familyCost` at 10⁶ cm² per ha | killed: quarters 'kinds of different families cost 1 000 ha more …' |
| H02 | 1.6.3 | stage | `landHa` at 10⁶ cm² per ha | killed: integration 'every land face held …' |
| M31 | 1.6.4 | typing | typed from the smallest | killed: walls 'extramural …' |
| M33 | 1.6.4 | stage | typing on `district.seed` | killed: walls 'extramural …' |
| N23 | 1.6.4 | typing | two uniforms per kind | killed: walls 'extramural …' |
| M14 | 1.6.5 | grow | the compactness test removed | killed: grow '… compactness … (an L-shaped corridor)' |
| M29 | 1.6.5 | quarters `lessId` | ties by the larger id | killed: quarters 'ties by id …' |
| Q01 / Q01b | 1.6.5 | quarters | `members` in reverse `compareKeys` order | killed on both images: quarters 'the smallest combined area merges first' |
| P01 / P01b | 1.6.5 | faces `polsbyPopper` | π → 3 | **survives on both images** (N-c1b-1) |
| T01 / T01b | 1.6.5 | typing | the tie order by id reversed | **survives on both images** (N-c1b-2) |
| G01 / G01b | 1.6.6 | stage `s6Batch`, `runS6` | the default key { ground, 1 } | **survives on both images** (N-c1b-3) |
| S01 | 1.6.8 | support `graphOf` | `minBarrierClass` 'secondary' | killed: grow 'a round gives every unfinished grower one turn …' |
| S02 | 1.6.8 | support `claimableOf` | the margin clause dropped | killed: grow 'a primary or through line stops growth …' |
| S03 | 1.6.8 | support `HA` | 10⁷ | survives: equivalent (N-c1b-4) |
| S04 | 1.6.8 | support `bySeed` | every seed answers the first run | killed: stage 'N_d seeds in all …' |
| S05 | 1.6.8 | support `kernel()` | a 1 km arena for 10 km | survives: equivalent (N-c1b-4) |
| S06 | 1.6.8 | support `cell` | the 'no cell index' throw dropped | survives: equivalent (the nuance above) |
| S07 | 1.6.8 | support `s6Run` | S6 at epoch 1 | killed: walls 'two runs of one seed on two enceintes are identical …' |

Tally: 30 after-image mutants, 22 killed and 8 surviving. Two survivors are as recorded (N04b, N03), three are
inherited (P01, T01, G01: their twins survive the pre-round tests too), and three are equivalent test-helper faults
(S03, S05, S06). Of the six twins, three are killed and three survive.

**Notes for M4 (hardening; no change here).**
* **N-c1b-1 — `polsbyPopper` has no reader and no pin.** P01 and P01b survive. The function is exported by
  `districts/index.ts`, and no source, test or bench file reads it. Its header says "reported beside the patch test's
  measure", but no report carries it. This round changed only its π, to the same literal, and left the header. Harden
  M4 in one of two ways: pin it (a square's π ÷ 4, a disc's 1 within the chord error), or drop the header's report
  claim and name its reader when one exists. CONFIRMED (survival; grep).
* **N-c1b-2 — typing's tie order by id is unpinned.** T01 and T01b survive. Two districts of equal area are typed in
  `compareKeys` order of their ids. No test builds an equal-area pair, and the registered fixtures' areas are distinct.
  Harden: a `typing.test.ts` case of two equal-area districts competing for one kind's demand. CONFIRMED (survival).
* **N-c1b-3 — S6's default arena key is unpinned.** G01 and G01b survive: every test and the composer pass
  `key: GROUND`. The earlier container's probe found S6 with no key equal to the keyed runs on towns 1 – 10. Harden:
  one `stage.test.ts` case with `key` omitted, equal to the keyed run. CONFIRMED (survival).
* **N-c1b-4 — two equivalent test-helper faults.** Both are equivalent on the folder's tests. PLAUSIBLE (the reasons);
  CONFIRMED (survival).
  * S03: `quarters.test` and `typing.test` read `HA` only through orders and shares that scale with it. The quarter
    penalties are 1 000 ha and 10 000 ha in the code's own `HA_CM2`, so smaller leaves keep every merge order.
  * S05: the perimeter's overlay reads the lattice, not the arena's frame size.
* **N-c1b-5 — for the session (J264, N-58).** `cityRun`'s fixture at seed 3 refuses before S6 runs, identically
  before and after this round. CONFIRMED (probe, both images).
  * **The refusal.** The fixture grows stage 1's outline by 180 m through `settlementPerimeter`, used as a fixture
    tool. That call refuses with `E_INVARIANT settlementPerimeter: the union: insert: no route from (77760, -15539)
    to (77930, -15099) keeps clearance (§3.10) within the fidelity bound (N-43)`. At 50 m, S6's own offset, the
    same outline gives a ring of 1 140 points, and seeds 1, 2 and 4 pass at both offsets.
  * **Its class.** The input is LAWFUL: the flat CITY fixture's S3 outline. The verdict is MAKE-IT-SUCCEED. This is
    note 11's class (C-0252 (5): the overlay path at an offset far above 50 m) and note 17's union clearance.
  * **Who reaches it.** No registered S6 run does, and no test runs `cityRun(3)`. Route it with the seed to note 11's
    M4 hardening.

## Closing check of consolidation round C1 (lane `check/M0-e-04-consolidate-close-1`, 2026-10-13): KI notes N-c1c-1 – N-c1c-5

None of these fails the round (J302 Q12, J273: a consolidation round's closing check notes a survivor it meets and adds
no pin). The evidence is in `checks/M0-e-04-c1.md`; the mirrors were `waves/check-M0-e-04/c1/{before-m,after,mut}` in
the session's cloud scratchpad.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-c1c-1 | **KI — S6's hand-over of the band top and of the quarter families is unpinned (this checker's A08 and A14 survive, before and after the round).** A08 (`stage.ts` `bandCm2`'s top × 10) changes S6's output on 152 of the probe's 160 towns (grow, report, districts, seams, quarters, arena), and A14 (`familyOf` mapping every kind to one family) changes the quarters on 198 of its runs (the District records on 185); both leave NEAR green at full strength on the consolidated image and, as twins A08b and A14b, on main's pre-round image. The unit tests pin the band top inside `grow` (grow.test 'the band top stops a grower', M13) and the family penalty inside `quarterTree` (M26), not S6's wiring of them. The round's edits on those two lines are equal by value (`HA_CM2` is 10⁸; `demand` is one object no reader writes) and the NO-SHIFT probe is byte-identical, so no shift is hidden. CONFIRMED (survival; probe). | Two `stage.test.ts` pins: a town whose band binds, read back from S6's districts (no district above `law.bandHa[1]` unless it is a merge's); and a quarter adjacency across two families whose cost carries `familyCostHa`, read from S6's typing. | M4 |
| N-c1c-2 | **KI — `isSumRing`'s nearness clause is not isolated at its "both ends" (A02 survives, before and after).** A02 reads `dq` at `p`, so a ring edge needs only one end near a boundary edge. NEAR stays green and the 522-line NO-SHIFT probe is unchanged under it (0 lines differ; N03 likewise 0). N04b changes only `isSumRing`'s own verdict at a 1 cm tolerance on direct calls (200 lines), never a perimeter. This joins note 12's class. CONFIRMED (survival; probe). | Note 12's hardening tests plus one more: a ring whose edge chords a notch, its two ends near two different boundary edges and its middle farther than d + tol (refused). | M4 |
| N-c1c-3 | **Independent confirmation of N-c1b-1 – N-c1b-3.** This checker's A13 (`polsbyPopper` 2π), A12 (typing's tie order reversed), A15 and A16 (the default key of `runS6` and `s6Batch`) survive, and so do their twins on the pre-round image. A12 is live, changing 52 of the probe's 60 typing cases with equal areas. The default key gives the explicit key's output and arena on towns 1 – 12, through `runS6` and through `s6Stage().run`, before and after. CONFIRMED. | As N-c1b-1 – N-c1b-3. | M4 |
| N-c1c-4 | **Test-side faults of the consolidated support.** S01 (`bySeed`'s cache never hit) is equivalent: every call rebuilds the same deterministic run. S04 (`s6Run` returning on a refusal) is equivalent on the folder's fixtures, where S6 refuses nothing. S05 (the tests' `HA` at 10⁷) survives. `quarters.test` and `typing.test` read `HA` only through relative areas and shares. S01b (`bySeed` answering every seed with the first run) is killed by stage.test 'N_d seeds in all …'. `seeds.test.ts`'s `cell` now throws where it returned −1, which is stricter; no case reaches it. PLAUSIBLE (S05's reason); CONFIRMED (the runs). | None needed. A pin on `HA` would test the tests. | — |
| N-c1c-5 | **For the session.** (a) J264 / N-58: the perimeter at a 180 m offset refuses `E_INVARIANT` ("the union: insert: no route … keeps clearance (§3.10) within the fidelity bound (N-43)") on the flat fixture's outlines 3, 8, 9, 10, 11 and 16 of 1 – 30. This is note 11's six, byte-identical before and after. At S6's 50 m all 30 commit, and S6 refuses 0 of the probe's runs. The input is LAWFUL and the verdict MAKE-IT-SUCCEED, through note 11's M4 hardening (`cityRun(3)` is N-c1b-5's instance). (b) The builder's L-0501 discloses one read-only `git log --oneline -3` against the no-git working rule. It changed no state and named no file outside `plat/`. Following the precedent of `checks/M0-c-03-notes.md` N-c1c-3 (b), it is not judged a breach of the item. CONFIRMED (a: probe); PLAUSIBLE (b: the classification). | (a) the session, with the seeds, to note 11's hardening; (b) the session decides. | session |

## Hardening round S3 (lane `build/M0-e-04-fix-s3`, 2026-10-14 – 2026-10-19): the FIX-NOW rows of `hardening-inventory.md` §M0-e-04

The session's hardening round (J237 (2), J186, J192) on the inventory's sixteen FIX-NOW rows of this item. Each row's
source note was read whole; the inventory's fix shape was followed except where a line below says otherwise. The
round's choices row is C-0388. The work spanned three containers: the evidence below was re-run on the second (2026-10-18)
and, for W01 and W02, on the third (2026-10-19), because the first container's mirror and logs did not survive.

**Edited (all inside the owns).** Sources: `src/districts/grow.ts` (rows 5, 6), `perimeter.ts` (rows 14, 15),
`table.ts` and `stage.ts` (row 4), `faces.ts` (N-c1b-1's header). Tests: `test/districts/grow.test.ts`,
`integration.test.ts`, `land.test.ts`, `perimeter.test.ts`, `stage.test.ts`, `typing.test.ts`, `support.ts` (new
helpers `layChain`, `withS6`, `s6With`; `cityRun` gains an optional `landOwner`). No folder index or barrel export
changed (J263 Q1): `districts/index.ts` is byte-identical; `table.ts` gains one file-level export, `s6TableIn`, which
no index lists.

| row | outcome | the change | the pin (red without the fix or on its mutant) | mutant(s), killed |
|---|---|---|---|---|
| 1 (note 1) | fixed (text) | C-0388 (1) names the shape `quarterTree(leaves, adjacency, opts): QuarterTree` (`root` the brief's `QuarterNode`, or null for no leaves) and why the brief's one-argument form cannot carry it; no wrapper (a wrapper would add an export, J263 Q1) | — (a choices row) | — |
| 2 (note 2) | pinned | none in source: the code already honoured the clause (note 2's P6) | `grow.test.ts` 'a bank line between two land cells stops a grower; the shore anchor seeds the first face along the bank' (P6 as a test); `integration.test.ts` 'river at seed 2 (900 ha, 30 ha walled): …' — no district holds both sides of a shore or bank (> 100 water edges, > 100 beside a district), one `riverbank` seed per river, both deck ends of each built arterial bridge seeded or dropped-and-reported | M09 (the `WATER` bit out of `EDGE_TEST_BARRIERS`), W01 (`siteFeatures` seeds no `riverbank`), W02 (one deck end per bridge, `[0, 1]` → `[0]`): killed. M10 (the `RESERVED` bit) stays equivalent on every M0 input for note 2's reason (a reservation's barrier face keeps its owner, C-0245 (2)): one-line note, no test |
| 3 (note 3) | fixed (text) | C-0388 (2): `LLOYD_ROUNDS` (4) and `UNLOOP_WINDOW` (64) stay code constants, stated algorithmic (an iteration count of Lloyd's relaxation and a search window of the un-looping pass, neither a §4.5 rate or law); `PREFER_PENALTY` no longer exists in `src/districts/` (grep: no such name; the gate's side is a filter, `seeds.ts` `outside`) | — (a choices row) | — |
| 4 (note 4) | fixed (threading); the hash half REPORTED | `table.ts` `s6TableIn(tables)`: the run's `s6` when its TableView carries one, else this folder's; `s6Batch` reads it once for `typingCells`, the face graph's `minBarrierClass` and `rosterBuildings`; `siteFeatures` takes an optional `tables` for its bridge class. Registering `s6` with `@plat/tables` (so its cells enter the table hash) is the tables' owner's step — reported, not built (the round's rule (1)) | `stage.test.ts` 'the run's tables carry S6's own table: an `s6` whose edge test starts at secondary stops growth at every grid street' and 'each district's family reaches the quarter tree …' (handed in through `withS6`); `integration.test.ts`'s `siteFeatures` clause (at `through` the primary bridge seeds no bridgehead) | T4a (the face graph back on `minBarrierClass()`), T4b (`typingCells(s6Table())`): killed; the river test's tables clause red on the pre-round sources |
| 5 (note 5) | fixed | `grow.ts`: a face joins an F-WORK run, and a degenerate face joins a district, only when every edge it shares with that district passes the edge test (`passesAll`, the grower's own rule); a face a barrier keeps out starts its own run | `grow.test.ts` 'an arterial dead-ending inside a compartment, under a turn limit of 0: no run holds both its sides; containment holds' and 'a degenerate face joins only a district whose every edge with it passes; with none it stays unowned' | F5a (`passesAll` out of the run walk), F5b (out of the degenerate merge): killed |
| 6 (note 6) | fixed | `grow.ts` merge rule: the longest-shared-edge neighbour first (ties by seed order), passed over where the union would have more boundary loops than the two less one (`enclosesHole`) — the patch test's hole check applied to the merge | `grow.test.ts` 'a district meeting its only neighbour along two disjoint pieces stays below the floor, reported; one piece merges' | H6 (the `enclosesHole` skip removed): killed |
| 9 (note 9) | pinned | none in source | `stage.test.ts` 'a primary ring road between the perimeter and the frame: every face it encloses outside the perimeter takes the hinterland's id' | M38 (the outside walk also blocked at arterials): killed |
| 12 (note 12; N-c1c-2) | pinned | none in source | `perimeter.test.ts` 'the sum check's clauses, each alone': the C's hole ring reversed (enclosure), a chord 30 m from a spike's tip (the boundary-vertex terms), a zigzag crossing a boundary edge (the crossing test), a chord over a notch with its ends near two different edges (nearness at both ends) — each refused | N02, N04b, N03, A02: killed |
| 13 (note 13; C-0245 (17)) | pinned | none in source | `stage.test.ts` 'the hinterland (the town, S6, 2³² − 1); each seam under (the town, S6, 2³² − 2) by its run's lowest-then-leftmost vertex; each quarter node under (the town, S6, 2³² − 3) in creation order' | N21, N25, N26, N27, N28: killed |
| 14 (note 14) | pinned; the rule stated | `settlementPerimeter`'s header: the clip keeps the piece of largest area (the first of equal ones) and drops the others, whose land lies outside the perimeter and so is the hinterland's (C-0245 (2)); a boundary inside the (convex) frame gives one piece | `perimeter.test.ts` 'a boundary leaving the frame and re-entering it: the clip splits the perimeter in two and keeps the larger, either side' | N14 (on `largestOuter`'s choice of the largest ring): killed |
| 15 (note 15) | fixed | `perimeter.ts`: the overlay's outer ring is held to `simpleCcw` before `isSumRing`; a non-simple ring refuses `E_INVARIANT` with the text "settlementPerimeter: the overlay's outer ring is not a simple counter-clockwise ring (the sum check reads a simple one)" (pinned verbatim, J263 Q6) | `perimeter.test.ts` 'an overlay handing back a ring that retraces an edge is refused E_INVARIANT, never returned' | S15 (the `simpleCcw` check removed): killed |
| 16 (note 16) | pinned | none in source (`support.ts` `cityRun` takes an optional `landOwner`) | `land.test.ts` 'the CITY run with land:0: every strip face keeps its owner through S6, beside the land S6 re-owns' | K06 (`s6Takes` accepting any owner): killed (first by `integration.test.ts`'s strips assertion under `--bail`; red on the land pin alone) |
| N-c1b-1 | pinned; header fixed | `faces.ts` `polsbyPopper`'s header drops the report claim: an exported measure no S6 report carries at M0 | `grow.test.ts` 'a square gives π ÷ 4, a regular n-gon π ÷ (n · tan(π ÷ n)) — 1 in the limit of a disc; a zero perimeter gives 0' | P01 (on `polsbyPopper`'s formula): killed |
| N-c1b-2 | pinned | none in source | `typing.test.ts` 'greedy ties by id: of two districts of equal area the smaller id scores first, whatever the input order' | T01 (on typing's tie order by id): killed |
| N-c1b-3 | pinned | none in source | `stage.test.ts` 'the arena key defaults to the ground arena: S6 with `key` omitted equals the keyed run, by runS6 and by the Stage' | G01 (on S6's default arena key): killed |
| N-c1c-1 | pinned | none in source | `stage.test.ts` 'the band's top reaches the grower: no district it held without a merge into it ends above law.bandHa[1]' and 'each district's family reaches the quarter tree: one family for every kind gives the tree of no family penalty, not the shipped one' | A08 (`bandCm2`'s top × 10), A14 (`familyOf` one family for every kind): killed |

**Mutant table (J183, the lane mirror `waves/selfcheck-build-M0-e-04-fix-s3`, isolation proven: no link into the tree,
`@plat/kernel`'s realpath in the mirror).** 26 targeted mutants, each run alone as `vitest run --maxWorkers=1 --bail=1
packages/layout/test/districts/`, each file restored by copy and `cmp -s` before the next: M09 W01 W02 T4a T4b F5a F5b
H6 M38 N02 N03 N04b A02 N21 N25 N26 N27 N28 N14 S15 K06 P01 T01 G01 A08 A14 — **26 killed**, each by its row's pin
(2026-10-18; W01 and W02 re-run 2026-10-19 under the definitions above: both red on `integration.test.ts`'s river pin, 1 failed of 4 in that file, the other files green). The **cross run** (the round's test
files on the pre-round sources, in the mirror): exactly the seven fix pins red — row 4 × 2 and the river test's
`siteFeatures` tables clause, row 5 × 2, row 6, row 15 — and 107 green; the pins of the pin-only rows are green on the
pre-round sources, as a test of correct code must be.

**Behaviour (rule (3); a DECLARED shift).** Rows 4, 14, N-c1b-1 move nothing (`s6TableIn` answers this folder's table
under the registry's view, which does not list `s6`). Rows 5 and 15 move nothing on the census below (no run reaches a
barrier-split F-WORK run, a barrier-blocked degenerate face or a non-simple overlay ring). Row 6 moves the ORDER of
`grow.merges` and of `grow.grown`'s face appends on towns 12 21 26 38 55 66 81 84 86 89 92 98 of 1 – 100 (a merge that
would enclose a hole at its turn waits until another merge has filled it); the merges are the same as sets, and the
districts, seams, quarters, typing, report, perimeter and L1 owners are byte-identical on all 105 runs. No golden or
digest of the folder records `grow`'s order, so none is re-recorded; NEAR's goldens pass unchanged.

**Refusal census (J264, N-58; before → after, the same probe on both images).** S6 over towns 1 – 100 (`town`, the
stage tests' fixture), the CITY runs 1, 2, 4 and the growth runs 1, 2: refused **0 → 0** (105/105 committed on both).
The perimeter probe (towns 1 – 100 at 50 m and 180 m in their frames, 60 split stars at 50 m; 260 lines): byte-identical,
0 refused. The flat fixture's outlines at a 180 m offset (note 11): refused on outlines 3, 8, 9, 10, 11, 16 of 1 – 30,
**6 → 6**, the same six — input LAWFUL, verdict MAKE-IT-SUCCEED, owned by `insertChain`'s router (refusal census R-06,
Q64); `cityRun(3)`'s fixture refusal before S6 (N-c1b-5) is the same class, unchanged. Q64 is not merged here: the
census names the router, not the perimeter, as the owner. No lawful class is left at REFUSE by this item's code.

**Gates (this sitting, 2026-10-19, in the tree).** `install --frozen-lockfile` 0; `lint` 0 (eslint 1141 files, 0
errors; `probe-red` reports the probe's planted lines, so the probe is red); `build` 0; NEAR
`vitest run --maxWorkers=1 packages/layout/test/districts/ packages/testkit/test/layout/districts/` 14 files 119/119 at
full strength (314 s); RELATED@1000 over `districts/{grow,perimeter,stage,table,faces}.ts` (W=1, after the last source
edit): 209 files 2583/2583 exit 0 (5416 s, 2026-10-18; the known foreign reds absent).

**For the session.** (a) Row 4's second half: `s6` registered with `@plat/tables`, so its cells enter the run's table
hash — the tables' owner's step (REPORTED). (b) Note 11 / Q64's six flat outlines and `cityRun(3)` stay with the
router's hardening. (c) The round ran no git; the before-image was read from `main`'s objects by a read-only Python
reader of `.git/objects` (no git command), equal to the landed record's 29 hashes.

## Closing check of hardening round S3 (lane `check/M0-e-04-close-s3`, 2026-10-19): KI notes N-s3c-1 – N-s3c-3

None of these fails the round. Each is a test gap on code this seat's probes confirm correct, or a note for the
session (the blocker rule, J162; N-45). The evidence is in `checks/M0-e-04-s3.md`. The mirrors were
`waves/check-M0-e-04/s3/{after,bef,mut}` in the session's cloud scratchpad.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s3c-1 | **KI — the roster's B through the run's `s6` is unpinned (this seat's T4e survives).** Row 4's fix reads `s6` from the run's tables for three things: `typingCells`, the face graph's `minBarrierClass`, and `rosterBuildings` (C-0388 (3); `stage.ts`). Note 4 and the inventory row name only the first two, and both are pinned (T4a – T4d killed). T4e puts `rosterBuildings(input.rung)` back on this folder's table. It survives `stage.test`, `integration.test` and `land.test` (37/37). This seat's probe shows the code is right and T4e is live. On town 4, an `s6` with `roster` `buildings.CITY` = 100, handed in through `withS6`, moves N_q from 13 to 5 and changes the quarters. Under T4e, N_q stays 13. CONFIRMED (survival; probe). | One `stage.test.ts` case: the run's `s6` with a smaller `buildings.<rung>`, and S6's quarters (or the report's N_q) differ from the shipped run's. | M4 |
| N-s3c-2 | **KI — the merge rule's fall-through to the next neighbour is unpinned (this seat's H6d survives).** Row 6's rule (C-0388 (5); `grow.ts`'s module comment) is: take the neighbour with the longest shared edge whose union with the district encloses no hole. H6d stops at the first neighbour that would enclose a hole (`break` for `continue`). It survives `grow.test` and `stage.test` (48/48), because the row's pin district has only one neighbour. This seat's probe: a 3 × 4 grid with the centre (1, 2) reserved and a primary line under columns 0 and 2 between rows 0 and 1. S at (1, 1) is cut at turn limit 0. Its longest neighbour, the seven-cell run (200 m shared), would ring the reservation. Its next neighbour, the bottom row (100 m), would not. The round's code merges S into the bottom row, and every district keeps one boundary loop. Under H6d, S stays below the floor. Over this seat's census probe (towns 1 – 100, `land:0` towns 1 – 6, CITY 1, 2 and 4, growth 1 and 2), H6d's output is byte-identical to the round's (192 lines), so no registered family reaches the difference. CONFIRMED (survival; probe; census). | The probe as a `grow.test.ts` case. | M4 |
| N-s3c-3 | **For the session — a variant `s6` now changes S6's output without changing the view's hash.** Since row 4, S6 reads a TableView's `s6` when the view carries one. The view's `hash` does not cover `s6` (the registry does not list it; the support's `withS6` keeps `base.hash`). Two runs that differ only in their `s6` therefore have one table hash. No honest run reaches this: no registry view carries `s6`, and `pipeline/base.ts` (another item's) calls `siteFeatures` and S6 with the default tables. A future composer that hands a run `s6` must also pass it to `siteFeatures` (its optional `tables`), or the bridge class and the edge test would read two tables. CONFIRMED (reading; `view.ts` `table()` throws `TableError` only for "not in this view"). | Row 4's REPORTED half (register `s6` with `@plat/tables`, so its cells enter the hash). Then the composer's owner threads one view through `siteFeatures` and S6. | session (the tables' owner); M1 at the roster |

## Hardening round S4 (lane `build/M0-e-04-fix-s4`, 2026-10-31): Q133, Q122's S6 class, Q86, Q99's e-04 half

The session's round S4 (J670; J186, J192) on four queue rows. The round's choices row is C-0458. The work spanned two
sittings on one container (the first stopped on a usage limit at 03:32); the second re-ran every gate, the census,
the perimeter probe and all ten mutants. Probes and mutants ran only in the lane mirror
`/home/user/maps-scratch/waves/selfcheck-build-M0-e-04-fix-s4/` (isolation checked: no link out, `@plat/kernel`'s
realpath inside) and in the seat's scratchpad. Every timing below is from this container, contended, and informative
only.

**Edited (all inside the owns).** Sources: `src/districts/perimeter.ts` (Q133 A / B1 / B2, Q122), `stage.ts` (the
report line), `types.ts` (Q86). Tests: `test/districts/perimeter.test.ts`, `stage.test.ts`, `support.ts` (Q99's
`withS6`), and the new `q133.test.ts` with its fixture `fixtures/q133-inputs.json`. Also
`packages/testkit/test/layout/districts/collinear-chain.test.ts` (in the owns): its coincident 2708765650 clause now
expects S6 to commit. No folder index or barrel export
changed (J263 Q1): `districts/index.ts` and `src/index.ts` are byte-identical. Three file-level exports are new and no
index lists them: `settlementPerimeterRung` and `PerimeterRung` (perimeter.ts), and `W_PERIMETER_BUFFER` (stage.ts).
`runS6`'s signature and `settlementPerimeter`'s signature are unchanged.

**The perimeter's constructions after the round (C-0458).** `settlementPerimeterRung` tries these in order. The first
that stands gives the ring:

1. `fast`: the mitred curve, its folds cut (`unloop`). It is held to `simpleCcw` and to `isSumRing` at 5 cm.
2. `onSegments`: the curve mitred only where the miter lies on both offset segments. It is held to the same checks.
3. `overlay`: the boundary united with its full convolution through one `booleans` union. It is held to `simpleCcw` and
   to `isSumRing` at 104 cm.
4. `buffer` (NEW; the declared fallback rung): §3.4's buffer of the closed ring (round joins and ends) united with the
   boundary. It is held to the overlay's two checks. It is taken only when the overlay refused or its ring failed a
   check, and only for a boundary with a region reading (`regionLoops`). S6 writes `W_PERIMETER_BUFFER` to its report
   once for each run that takes this rung, so the rung is never silent. A ring that no rung stands is refused with the
   overlay's code and text, followed by `; the buffer rung: <its text>`. That text is pinned verbatim.

Per-construction timings on the captured inputs (ms, contended; the `timing.mts` probe):

| input | vertices | fast | onSegments | overlay | buffer | whole (rung) |
|---|---|---|---|---|---|---|
| integrated 73 | 676 | 83 ✗ | 50 ✗ | 2 484 refused | 13 885 ✓ | 15 052 (buffer) |
| integrated 195 | 676 | 54 ✗ | 48 ✗ | 6 140 ✓ | 11 670 ✓ | 5 812 (overlay) |
| integrated 243 | 687 | 68 ✗ | 65 ✗ | 3 446 refused | 11 494 ✓ | 14 838 (buffer) |
| integrated 253 | 676 | 44 ✗ | 46 ✗ | 5 650 ✗ (sum) | 11 616 ✓ | 17 128 (buffer) |
| integrated 310 | 670 | 54 ✗ | 45 ✗ | 1 994 refused | 11 157 ✓ | 14 400 (buffer) |
| integrated 476 | 655 | 42 ✗ | 42 ✗ | 4 620 ✗ (sum) | 10 236 ✓ | 14 263 (buffer) |
| integrated 751 | 683 | 61 ✗ | 58 ✗ | 5 439 refused | 11 597 ✓ | 17 666 (buffer) |
| integrated 999 | 704 | 43 ✗ | 47 ✗ | 2 404 refused | 11 912 ✓ | 13 961 (buffer) |
| relief-60 172 | 703 | 43 ✗ | 45 ✗ | 4 716 ✓ | 11 416 ✓ | 5 276 (overlay) |
| relief-60 183 default | 355 | 77 ✗ | 79 ✗ | 1 061 refused | 8 853 ✓ | 10 434 (buffer) |
| relief-60 183 coarse | 355 | 80 ✗ | 84 ✗ | 905 refused | 9 567 ✓ | 11 387 (buffer) |
| relief-3000 77 | 613 | 39 ✗ | 37 ✗ | 1 425 refused | 11 527 ✓ | 13 009 (buffer) |
| x-06 plant 3009257304 | 111 | 9 ✗ | 12 ✗ | 418 ✗ (sum) | 1 198 ✓ | 1 820 (buffer) |

The buffer rung costs about 2 to 5 overlays here. It runs only on the rung. On every input that stood before the round
it never runs, so no committed run pays for it.

| row | outcome | the change | the pin (red without the fix or on its mutant) | mutant(s), killed |
|---|---|---|---|---|
| Q133 (A: 73 243 310 751 999; B2: 253 476) | fixed | The buffer rung, the alternative the brief offers as a declared fallback rung. The design supports it: §4.5 says the perimeter is the boundary "offset outward … and rounded", and §3.4's round buffer is that form; C-0245's `settlementPerimeterByBuffer` reference builds the same region. Two alternatives were not taken. Cutting the folds before the union (closing `unloop`'s windowed cut) would be new fold geometry, and the overlay's interior-fold refusal belongs to the router (R-06). Unioning in pieces would also be new design. | `perimeter.test.ts` › 'the buffer rung …' (the overlay refused: the rung stands, equals the reference's region (xor 0), and `settlementPerimeter` returns the same ring; a buffer 2 m short is refused with the pinned text; the fast rings and the overlay come first; note 15's retrace test extended). `q133.test.ts` › the captured inputs of 253 and 751 and of the site's A seeds stand on the buffer rung. The eight seeds derive through S6 and commit, with 7 buffered. | R1-norung, R4-bufnocheck, R5-buffirst (the note-15 pin); W-noreport (q133's derivation: no `W_PERIMETER_BUFFER` lines) |
| Q133 B1 (195) | fixed | `isSumRing`'s upper bound now reads the boundary as a whole. A ring edge whose ends are not both near one boundary edge is halved, up to `NEAR_HALVINGS` = 32 times. A piece passes when one edge is near both its ends, or when its midpoint's distance plus its half-length is within d + tol. It fails when its midpoint lies beyond the bound. The lower bound and the crossing test are unchanged. | `perimeter.test.ts` › 'the sum check's upper bound reads the boundary as a whole' (a near-collinear block: a correct ring passes; a ring with two notches 3 m out and one 2 m too far or bowed are refused). `q133.test.ts` › B1: 195's and 172's captured inputs stand on the overlay. | B1-edgeonly, B1-nohalve (the near-collinear pin); B1-midonly (the notch pin) |
| Q133 x-06 S1's 3009257304 | fixed (REPAIR) | This is not class A. The input is x-06's planted self-touching boundary (UNLAWFUL): S5's ring visits (3680, −17496) twice, with two counter-clockwise lobes. The overlay's ring fails the sum check at 104 cm and passes it at 200 cm, a B2-like sliver. The rung's gate `regionLoops` reads such a pinched ring as the union of its lobes. The repair is deterministic and documented, and it is reported through `W_PERIMETER_BUFFER`. An antenna (a two-point lobe), a clockwise lobe, or a touch at a point that is not a vertex has no region reading and keeps the typed refusal. | `perimeter.test.ts` › 'a boundary pinched …' (the pinched C takes the rung; the antenna and the clockwise lobe keep the overlay's text). `q133.test.ts` › the plant stands on the buffer rung. The edge fixture probe: EP-01/S6/self-touching 3009257304 is now absorbed. | R3-oldgate (pinched pin), R2-nogate (the touch pin) |
| Q133 pin | pinned | `q133.test.ts` (C-0458 (4)) has two parts. (a) `deriveThroughS6`: the eight seeds through the base pipeline with S8 dropped. Each run has no bug, more than 20 districts, 0 unowned, more than 200 ha of land and a simple perimeter, and the buffered list is exactly [73 243 253 310 476 751 999]. This part costs about 250 s at W=1. (b) The fixture `fixtures/q133-inputs.json` holds S5's last boundary and the frame as S6 received them, for all 13 runs and the plant (captured by an instrumented copy of perimeter.ts in the mirror). This part costs about 90 s. The file takes about 340 s, the slowest in the folder. | itself | W-noreport (a), R1 to R5 (b) |
| Q122's S6 class | fixed (all in Q133's family) | The S6 messages of `summaries/M0-e-06.json` are 5 runs at 3 seeds. relief-60 default 172 is B1 (the sum check refused the overlay's correct ring) and now stands on the overlay. relief-60 183 (default and coarse) and relief-3000 77 (default and coarse) are A (the router finds no route for the full convolution's interior fold) and now stand on the buffer rung. The seeds join line 1's pin as the fixture's `site-*` inputs. Census per class: A 4 → 0 runs, B1 1 → 0. | `q133.test.ts` › the B1 and site-A cases | B1-edgeonly (172), R1-norung (183, 77) |
| Q86 | fixed | `types.ts` imports `QuarterNode` from `@plat/model` and re-exports it (`export type { QuarterNode }`). The folder's structural copy is gone, and `districts/index.ts`'s re-export line stays. There is no behaviour change. | the build (`tsc -b` 0). The folder has no types test, so the row adds none, as the row says. | — (type-only; no runtime test can tell two structurally equal types apart) |
| Q99 (e-04's half) | fixed | `withS6(variant?)` is now `tableView(TABLE_IDS, [variant])`, or `tableView()` with no variant. The view carries the registered `s6`, and its hash covers it. The helper loses its unused `base` parameter (no caller passed one). x-02's `runner.ts`, x-04's `base.ts` and c-01's `fixtures/flat.ts` were not touched, and the helper needs none of them. | `stage.test.ts` › 'the test helper's view registers S6's own table': the hash differs from the registry view's with a variant and between variants, equals it with none, and the shipped tables read as the registry's | Q99-basehash |

**Refusal census (J264; N-58), before → after.** "Before" is the lane mirror before any edit. "After" is the tree.

* e-04's census (`census.mts`, 365 lines): S6 over the stage tests' towns 1 to 100, `cityRun` 1 2 4 and `growthRun` 1 2;
  the perimeter alone on the towns' boundaries at 50 m and 180 m; the flat fixture's S3 outlines 1 to 30 at 50 m and
  180 m. Refused 6 → 0: Q64's six flat outlines at 180 m (3 8 9 10 11 16), class A, now stand on the buffer rung.
  Every other line is byte-identical: S6's perimeter, districts, seams, quarters, typing and report, and every ring.
* Q133's eight integrated seeds: 8 → 0 (the derivation pin). Q122's site runs: 5 → 0. The fixture pins them, and the site
  spike's derivations on the tree (`deriveSpike`, the `capture.mts` probe) end with no bug and S6 ok: relief-60 172 and
  183 default (48 districts each), 183 coarse (48), relief-3000 77 default and coarse (100 each).
* The perimeter probe (`perim.mts`) on 65 captured inputs: the integrated seeds 1 to 40, the 13 runs and x-06's 12
  S6-plant calls. 46 are byte-identical: every input whose perimeter stood before, including all 40 integrated seeds.
  16 that were refused now stand. 3 are still refused, and these are the zero-area plant's antenna (3899199413), the
  same calls before and after.
* M0-x-06's EP-01/S6 plants (the edge fixture probe, unlawful input): self-touching 4101706098, 2461000155 and
  3009257304, and coincident 2708765650 and 14238338, go from refused-safe to absorbed. Three of them stand on the
  overlay because B1's bound now passes their correct rings; 3009257304 and 2708765650 stand on the buffer rung through
  `regionLoops`. zero-area 3899199413 stays refused-safe (REFUSE: an antenna has no region reading, and a repair would
  have to guess whether the spike is land; the plant is a test injection, and no user reaches it through §11.4's doors).

**Declared shift (J676, the session's ruling of 2026-10-31 08:09Z).** No committed golden moves: every ring that stood
before is byte-identical (the census and the probe above), and output moves only where S6 refused before: the 13 runs,
Q64's six at 180 m, and the five x-06 plants above. One pinned verdict moves, and it is DECLARED. x-06's EP-01/S6 replays
in `testkit/test/edge/repins.test.ts`, **'EP-01/S6/self-touching at seed 4101706098'** and **'EP-01/S6/coincident at
seed 2708765650'**, go from the old verdict `refused-safe` to the new verdict `absorbed`. J676 (1) rules this a declared
shift and not a block. S6's input is S5's boundary, OUR OWN INTERMEDIATE under N-58, so the verdict for a pinched or
self-touching boundary reaching the perimeter is (b) REPAIR, and the buffer rung and B1's whole-boundary bound do that
repair: the plant commits, repaired and reported (`W_PERIMETER_BUFFER`). x-06's N-56 (2) reading still holds for the
kernel's EP-01/S1 plants and no longer holds for the S6 rows. The two pins are stale pins of this shift. Their owner
x-06 re-pins them (Q106's pattern): the session applies the two-row seam (expected `absorbed`) and re-lands x-06's
record at this round's landing (queue row Q140, which `ep01.ts`'s stale S6 pins join). This round edits neither
`repins.test.ts` nor `ep01.ts`.

**Reported, not built (another item's files).**

* To Q64 / R-06 (M0-a-05's router, insertChain), as evidence rows: the overlay's union still refuses the full
  convolution's interior fold on integrated 73 243 310 751 999, relief-60 183 (both configurations), relief-3000 77
  (both), x-06's coincident 2708765650 and the flat outlines 3 8 9 10 11 16 at 180 m. e-04 now commits every one of
  them on the buffer rung, and the router's refusal is a-05's to fix. B2's sliver (253, 476 and the plant 3009257304:
  the overlay's ring lies 106 to 108 cm inside, past the 104 cm tolerance) is the overlay's (booleans / winding, read
  only).
* To M0-x-06 and the session, a RELATED red this round cannot clear inside its owns. `testkit/src/edge/ep01.ts`'s S6
  pins for self-touching [4101706098, 2461000155] and coincident [2708765650, 14238338] (and x-06 S1's 3009257304 on
  its branch) now absorb. The cells' judge allows `absorbed`, so `ep01-s6-s8.test.ts` stays green, but the pins'
  `share` and `seeds` are stale. `testkit/test/edge/repins.test.ts` (x-06's, which "fails the day the stage changes")
  replays two of these seeds and expects refused-safe: **'EP-01/S6/self-touching at seed 4101706098'** and
  **'EP-01/S6/coincident at seed 2708765650'** are red after the round and green on the before image. That was checked
  by a fresh lane mirror with the three round sources put back: there, repins and `ep01-s1-s3-s4.test.ts` show exactly
  the three foreign reds below. The first red comes from B1's whole-boundary bound, which this row requires: the
  overlay's ring is correct and now passes. The second comes from the rung's region reading, which line 1's 3009257304
  requires. Both turn N-56 (2)'s "self-touching/coincident pins stay (lawful)" from refused-safe to absorbed for S6.
  The re-pin is x-06's file. The first sitting reported this for the session's ruling and stopped at a CHECKPOINT
  BLOCKED. **J676 resolved it: a declared shift (above), re-pinned by x-06 through the session's seam, queue row
  Q140.** The round is no longer blocked on it.

**Gates (this container, W=1).** install --frozen-lockfile 0; lint 0 (eslint 1268 files, probe-red ok, 9 whole-tree
checks); build 0. RELATED@1000 over `districts/{perimeter,stage,types}.ts`: 254 files, 3 232 passed and 6 failed in 3
files (9 808 s). Three of the reds are foreign and are red on the before image too: repins 'EP-01/S1/self-touching at
seed 2651453823', repins 'EP-01/S5a/coincident at seed 1658509524' (Q106), and `ep01-s1-s3-s4` 'EP-01/S1/self-touching'.
These are S1 and S5a cells, judged before any S6 code runs; M0-c-04 S4 found the same on 2026-10-30. The other three
reds are this round's. Two are the repins above (REPORTED). The third was the owned `collinear-chain.test.ts`'s
coincident clause, now updated. Under J676 the closing checker reads RELATED's two declared reds (the S6 repins) and
three foreign reds as stated. NEAR (`packages/layout/test/districts/` and `packages/testkit/test/layout/districts/` at
full strength): 15 files, 135 of 135 passed, exit 0 (638 s, W=1). `landed:verify flow-7 --item M0-e-04`: ok.

**Reported rows, summarised (J676 (3)).** (a) To Q64 / R-06, for a-05's router round: the interior-fold seeds above
(integrated 73 243 310 751 999; relief-60 183 default and coarse; relief-3000 77 default and coarse; x-06's coincident
2708765650; flat outlines 3 8 9 10 11 16 at 180 m), with B2's sliver (253, 476, 3009257304) for the overlay. (b) To
x-06 and the session: the stale S6 pins, `repins.test.ts`'s two replays and `ep01.ts`'s S6 `share` and `seeds`,
declared above and carried by Q140. (c) N-s4-1: the buffer rung's cost, 10 to 14 s on most rung inputs here (up to
18 s), in the table below. (d) N-s4-2: the upper bound's halving has no bound on its recursion width, in the table
below.

**Self-check (J183).** Ten targeted mutants ran in the lane mirror, one at a time (`--maxWorkers=1 --bail=1`, over
`packages/layout/test/districts/` and `packages/testkit/test/layout/districts/`). All ten were killed, each by its
row's pin: R1-norung (the rung removed), R2-nogate (the region gate removed), R3-oldgate (the gate back to
simple-only), R4-bufnocheck (the buffer's ring unchecked), R5-buffirst (the buffer before the overlay), B1-edgeonly
(the whole-boundary bound removed), B1-midonly (the midpoint without its half-length), B1-nohalve (no halving),
W-noreport (no report line) and Q99-basehash (the view keeps base's hash). Each mutated file was restored from the tree
and was cmp-equal afterwards.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s4-1 | **KI — the buffer rung is slow.** On the rung, a perimeter of 650 to 700 vertices takes 10 to 18 s here, against 2 to 6 s for the overlay. The rung runs only where the overlay fails: 8 of 1 000 integrated seeds, 3 of 200 site seeds, Q64's six at 180 m. It fails safely and commits right. | When the router absorbs the interior fold (Q64 / R-06), the A class leaves the rung. Measure again then. | M4 |
| N-s4-2 | **KI — the upper bound's halving has no bound on its width.** `nearAlong` recurses on both halves up to 32 levels. On every input here it stays near linear: only pieces that straddle a distance ridge keep splitting. A contrived ring that lies exactly on d + tol along a long ridge could split widely. | Make the recursion iterative with a piece budget, and refuse when the budget is spent. | M4 |

### The closing check of round S4 (lane `check/M0-e-04-close-s4`, 2026-11-01; verdict `checks/M0-e-04-s4.md`, L-0719)

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s4c-1 | **Hardening test — the sum check's halving is pinned one level deep.** Mutant M11 (`nearAlong` accepts a piece on its midpoint once two halvings are spent, in place of halving on to 32 and refusing at the limit) survives the B1 pins 'two shallow notches …' and 'bowed 2 m out …': their deviations sit at the quarter points, found at depth 1. The checker's probe (the pin's 800 m block with two 40 m-wide notches 3 m deep moved along the bottom side) shows the code as it stands refusing the straight ring with the notches at the quarter, eighth and sixteenth points, at x = 2 500 and at x = 35 000 (`isSumRing` false at 5 cm and at 104 cm), and the mutant accepting the last three. The code is right; the pin reads one level. | Add the probe as a case of 'the sum check's upper bound reads the boundary as a whole': the two notches at the sixteenth points (x = 5 000 and 75 000) and one at x = 35 000, refused. | M4 |
| N-s4c-2 | **Hardening test — `NEAR_HALVINGS` = 32 is pinned to depth 2.** Mutant M12 (`NEAR_HALVINGS` = 2, the refusal at the limit kept) survives every pin, q133's B1 fixture cases (195, 172) included: on the 13 captured inputs and the pin's four-edge block two halvings suffice. The checker's probe (a block whose bottom side is N near-collinear edges, a wobble of 2 – 4 cm never exactly collinear, under one straight ring edge 50 m below) shows the code as it stands passing the correct ring for N = 4, 8, 16, 32 and 64, and the mutant refusing it from N = 8 on — B1's own class, a correct ring refused. The depth needed grows as log₂ N, so 32 is ample. | Add the probe's N = 16 block (and N = 64) as a case of the same describe: the correct ring passes at 5 cm and 104 cm. | M4 |
| N-s4c-3 | **The bare `runS6` carries no sign of the rung.** `runS6` (`stage.ts:464`, the entry `townS6` and the census probes call) runs `runS6Reporting` without a sink; the perimeter's `rung` is not on `S6Output` and `settlementPerimeterRung`'s result carries no warning. The pipeline's path reports it (the Stage callback hands `warningSink(ctx)`; M5-noreport is killed through the eight-seed derivation), so a committed run is never silent as C-0458 promises; a bare caller cannot tell the buffer rung from the overlay. | A warning `W_PERIMETER_BUFFER` on `runS6`'s `KernelResult` (its `warnings`), or `rung` on `S6Report`; the exports are frozen (J263 Q1), so the session rules the shape. | M4 |

## Hardening round S5 (lane `build/M0-e-04-fix-s5`, 2026-11-09): Q143 (N-s4c-1 – N-s4c-3), Q141 (N-s4-2)

The session opened this round on the four rows its second re-triage found still open (J722). Each source was read whole
before the fix: the notes rows N-s4-2 and N-s4c-1 – N-s4c-3 above, and the queue rows Q141 and Q143
(`docs/M0-FIX-QUEUE.md`). The rulings followed are R11 (the rung's sign on a bare `runS6`) and Q141's (the budget set
so no input of the item's families reaches it; its code and message a choices row, pinned verbatim). The choices row is
**C-0471**. No export of a folder index or the barrel changed, and no exported type changed (rule (5)). N-s4-1 (the
buffer rung's cost) is the session's measurement, not this round's.

| row | outcome | the change | the pin (red without the fix, or on its mutant) | mutant, killed |
|---|---|---|---|---|
| Q143 / N-s4c-1 (the halving pinned one level deep) | pinned | None (a pin only). | `perimeter.test.ts` › 'the halving reads past its first levels: two 3 m notches at the sixteenth points (50 m, 750 m), or one at 350 m, are refused at both tolerances': the S4 block's 800 m ring edge over the notched bottom side, `isSumRing` false at 5 cm and at 104 cm for both boundaries. The notches are found only at the halving's fourth level (the pieces [0, 100 m] and [300 m, 400 m]). | M11-accept-depth2 (`nearAlong` passes a piece whose midpoint is within the bound once two halvings are spent): killed by this pin. |
| Q143 / N-s4c-2 (`NEAR_HALVINGS` pinned to depth 2) | pinned | None (a pin only). | `perimeter.test.ts` › 'a ring edge beside 16 or 64 near-collinear boundary edges passes at both tolerances': the probe's block (bottom side N edges with a 2 – 4 cm wobble, `mergeCollinear` keeping every vertex, no boundary edge near both ends of the ring edge), `isSumRing` true at 5 cm and 104 cm for N = 16 and N = 64. | M12-halvings2 (`NEAR_HALVINGS` = 2): killed by this pin. |
| Q143 / N-s4c-3 (a bare `runS6` carries no sign of the rung) | fixed (R11) | `runS6` (`stage.ts:470`) gives `runS6Reporting` its own sink. Where the perimeter stood on the buffer rung, the result's `warnings` carry `{ code: 'W_PERIMETER_BUFFER', count: 1 }` after the batch's own. The result type is unchanged. S6's code is not a member of §3.1's closed `WarningCode` union (the kernel's file, not touched), so it is widened to that type at the one line that builds it (`stage.ts:480`, `as string as WarningCode`); the closing check may judge that widening. The Stage path (`s6Stage().run`) is unchanged on purpose: the runner counts a stage result's warnings as §3.1's kernel warnings (`runner.ts`, `builder.kernelWarnings(r.warnings)`), so there the code goes only to the stage's report, as before. The queue row's other shape (`rung` on `S6Report`) would move an exported type and was not taken. | `stage.test.ts` › 'a bare runS6 signs the perimeter's buffer rung on its result': the C in a 1 km frame on a kernel whose overlay union is refused. The bare result carries 'W_PERIMETER_BUFFER 1' on the buffer rung and nothing on the overlay. The Stage with a report sink writes it to the sink once and not to its result's warnings. | R11-bare-nosign (`runS6` back to `runS6Reporting(input)`): killed by 'on the buffer rung the bare result carries …'. R11-stage-result (the Stage returns `runS6(input)`): killed by 'the Stage writes it to the stage's report …'. |
| Q141 / N-s4-2 (no bound on the halving's width) | fixed | `isSumRing`'s upper-bound halving is now iterative (`perimeter.ts:425`): a stack of pieces, with the left half popped first. That is the recursion's order, so every verdict the recursion reached is reached again. It tests at most `NEAR_PIECES` = 4 096 pieces of one ring edge (`perimeter.ts:354`), and `NEAR_HALVINGS` = 32 is kept. A ring edge that needs more is UNPROVEN. The check's verdict is internal (`sumVerdict`): the exported `isSumRing` keeps its boolean (false). A fast ring so judged falls to the next rung. The overlay's or the buffer's ring is refused `E_WORK_LIMIT` (§3.1: "an operation-count budget was exhausted — counted in operations"; the skeleton's event limit is the same form) with the text, pinned verbatim, `settlementPerimeter: the overlay's outer ring is unproven: the sum check's halving of one ring edge spent its budget of 4096 pieces`. Where the buffer rung runs, C-0458's form appends `; the buffer rung: the buffer's outer ring is unproven: …`. The budget comes from measurement. The census's most pieces on one ring edge is 3 (q133's B1 inputs 195 and 172). The folder's pins need at most 127 (the 64-edge block), 31 (the 16-edge block) and 7 (S4's four-edge block). 4 096 is 32 times the largest lawful pin. | `perimeter.test.ts` › 'the sum check's halving is bounded …' (two tests). The RIDGE block is 7.2 km long: its bottom is a chain of 3 m edges on y = 0 and 1 cm out, and the C's bay sits at its right end so the fast rings fail and the overlay is asked. Its sum ring is drawn by hand, with the bottom ONE edge 51.03 m below the ridge, 1 cm inside the overlay's bound at every ridge vertex (5 567 pieces by the before image's count). The ring lies in the shell (sampled every metre), passes split every 50 m, and as one edge is not passed. `settlementPerimeterRung` on a kernel handing that ring from its unions refuses `E_WORK_LIMIT` with both texts verbatim, while the split ring stands on the overlay. Both tests are red on the before image (its instrumented NEAR: exactly these two failed). | Q141-nobudget (the budget check removed) and Q141-budget-pass (a spent budget read as near): killed by 'the ridge ring lies in the overlay's shell …'. Q141-text (the message changed): killed by 'settlementPerimeter refuses the ridge ring E_WORK_LIMIT …'. |

**Refusal census (J264; N-58), before → after.** "Before" is the lane mirror built as a real copy of the tree before
any edit (with a piece counter added); "after" is the mirror with the tree's two changed sources. The probe covered 378
lines: S6 on the stage tests' towns 1 – 100, `cityRun` 1 2 4 and `growthRun` 1 2; the perimeter alone on the towns'
boundaries at 50 m and 180 m, on the flat fixture's S3 outlines 1 – 30 at 50 m and 180 m, and on q133's 13 captured
inputs. **Refused 0 → 0.** All 378 lines are byte-identical: each ring's hash, each S6 output's hash and each bare
result's warning codes (no S6 run of the census stands on the buffer rung, so no bare result gains the warning there).
Rungs: fast 230, onSegments 2, overlay 24, buffer 17 (flat outlines at 180 m: 6; q133: 11). The new refusal class (a
ring edge past the budget) is met by no family; it exists only for the pin's ridge ring, a constructed ring handed
through a wrapped kernel. Its input kind is CONSTRUCTED (a test injection), and the verdict is REFUSE (unproven,
detect-and-refuse, the session's ruling). No user reaches it through §11.4's doors. Were our own overlay ever to hand
such a ring for a lawful boundary, it would be OUR OWN INTERMEDIATE and a MAKE-IT-SUCCEED finding for the session (a
larger budget, or the edge split before the check).

**Declared shift (rule (3)).** No committed golden or digest moves: every ring and every S6 output of the census is
byte-identical, and `isSumRing`'s verdicts are unchanged wherever the budget is not reached (the iterative order is the
recursion's). The bare `runS6`'s result now carries `W_PERIMETER_BUFFER` where the buffer rung stood (R11): before, the
warnings were the batch's only; after, the same plus that one entry. Its readers are the folder's tests and testkit's
edge rows (`rows.ts`), which read no warning codes. The pipeline's path (the Stage) is unchanged.

**Self-check (J183).** The lane mirror was `/home/user/maps-scratch/waves/selfcheck-build-M0-e-04-fix-s5/plat`. It was a
real copy of the tree; `find … -lname '/home/user/maps-architecture*'` printed nothing, and `@plat/kernel` resolved inside
it. Seven targeted mutants ran one at a time in the foreground of their driver (`vitest run --maxWorkers=1 --bail=1
packages/layout/test/districts packages/testkit/test/layout/districts`). All seven were killed, each by its row's pin
(table above). Each mutated file was restored from the tree and was cmp-equal afterwards. A first run of the three Q141
mutants and the two R11 mutants met an earlier draft of the ridge pin, whose top slot let the fast ring stand (it was red
on the tree too). The pin was rebuilt with the C's bay, and those five mutants were run again: all killed by the pins
named above. M11 and M12 were killed in the first run by their own pins, which come before the ridge pin in the file.
The mirror was deleted when the round ended.

**Gates (this container, W = 1).** install --frozen-lockfile 0; build 0; lint 0 (eslint 1 277 files, 0 errors, 0
warnings; probe-red ok; 9 whole-tree checks), re-run after the round's last test edit. NEAR
(`packages/layout/test/districts/` and `packages/testkit/test/layout/districts/`, full strength): 15 files, 141 of 141
passed, exit 0 (439 s). RELATED@1000 over `districts/{perimeter,stage}.ts`: 259 files, 3 316 passed, 0 failed, exit 0
(6 076 s). No red: none of round S4's five RELATED reds recurs on this tree. Only the choices id in two comments and
two describe titles (C-0471) changed after NEAR started. `landed:verify flow-7 --item M0-e-04`: ok.

### The closing check of round S5 (lane `check/M0-e-04-close-s5`, 2026-11-10; verdict `checks/M0-e-04-s5.md`)

None of these rows is a blocker by the closing check's rule. Each is a hardening row or a ruling for the session.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s5c-1 | **A ruling — `NEAR_PIECES` is a module constant, not a `workLimits.json` row.** The sum check's piece budget (4 096, `perimeter.ts:354`) refuses `E_WORK_LIMIT`, and C-0471 states it. C-0021 and M0.md §2.2 say a counter an item needs beyond the listed ones is a new row of `tables/data/workLimits.json`, amended by M0-f-03b. That table is not this item's file. No registered family reaches the budget (the checker's census: the halving runs on 2 of 378 lines, 3 pieces each). | The session rules whether the budget is a C-0021 counter (then a row by M0-f-03b and the constant read from it) or stays a geometric guard like `NEAR_HALVINGS`, with a line in C-0471 saying so. | M4 |
| N-s5c-2 | **A ruling — `W_PERIMETER_BUFFER` is cast into §3.1's `WarningCode`.** The bare `runS6` builds its sign with `as string as WarningCode` (`stage.ts:480`); the kernel's closed union (`kernel/src/num/result.ts:28`) does not list the code. R11 forbids a type or export change in this round, and C-0471 declares the cast. No reader of a bare `runS6`'s warnings switches on the union today (`testkit/src/edge/rows.ts` reads no code), and the Stage path, which the runner counts as kernel warnings, never carries it (the checker's probe P2 and the round's second pin). A later exhaustive `switch` over `WarningCode` would meet a value outside its type. | Add the code to the union in a kernel round, or rule the cast standing and name it in §3.1's notes. | M4 |
| N-s5c-3 | **Hardening test — the bare sign's pin does not read the batch's own warnings.** Mutant m09 (`runS6` returns `ok(r.value, [{ W_PERIMETER_BUFFER }])`, the batch's warnings dropped where the sign is added) survives `stage.test.ts` (28 of 28) and the whole NEAR set (15 files, 141 of 141): the pin filters the codes to the sign. The code is right — on q133's captured buffer-rung inputs a bare `runS6` returns `[W_STRETCH_SHARED:1708, W_PERIMETER_BUFFER:1]` and `[W_STRETCH_SHARED:1421, W_PERIMETER_BUFFER:1]` (P2, a real kernel). C-0471's "after the batch's warnings" is the unpinned clause. | In the pin 'on the buffer rung the bare result carries …', assert the bare result's warnings equal the Stage result's warnings followed by the sign. | M4 |
| N-s5c-4 | **KI — the budget's reach grows with the length of one straight ring edge.** The checker's probe P1 (one straight ring edge 50 m below N near-collinear boundary edges, the piece counter added in the mirror): the pieces saturate with N and grow with the side's length — 800 m: at most 511 at 5 cm and 127 at 104 cm; 4 096 m: 2 047 at 5 cm and 511 at 104 cm. By that slope a hand-drawn fast ring with one edge past about 8 km would be judged unproven at 5 cm and fall to the next rung (no refusal), and an overlay ring with one edge past about 32 km beside such a run would be refused `E_WORK_LIMIT`. No family comes near either: the real construction puts the same boundaries on `fast` or `onSegments` with no halving at all, and in the census the halving ran on 2 of 378 lines, 3 pieces each. | Measure again when a fixture's frame passes 8 km (M1's B-CITY-lite sizes); if a lawful ring ever meets the budget it is OUR OWN INTERMEDIATE and a MAKE-IT-SUCCEED finding (split the ring edge before the check, or raise the budget). | M4 |
| N-s5c-5 | **A tightening — the refusal's code is the overlay's when both rungs refuse.** `settlementPerimeterRung` returns `err(o.code, o.detail + '; the buffer rung: ' + f.detail)` (`perimeter.ts:119`, C-0458's form, unchanged by this round). So an overlay ring failing the sum check with a buffer ring unproven reports `E_INVARIANT` with the budget's text in the detail, and the reverse reports `E_WORK_LIMIT`. The pin holds the case where both are unproven. Both codes are typed, visible refusals; neither case is met by a family. | State the rule in C-0471 or C-0458 (the overlay's code leads; the detail carries both), and pin one mixed case with the wrapped kernel of the ridge pin. | M4 |

## Hardening round S6 (lane `build/M0-e-04-fix-s6`, 2026-12-22): Q209 (b), the load-sensitive perimeter test

One line, tests only. The source is the queue row Q209 (`docs/M0-FIX-QUEUE.md`), which quotes the gate's failure
("Test timed out in 5000ms"). The gate-log folder the line also names lies under `docs/validation/`, which the
clean-room rule closes to this seat, so its files were not opened. The choices row is **C-0548**. No source file, no
index, no barrel export and no assertion's expected value changed.

| row | outcome | the change | the pin | mutant, killed |
|---|---|---|---|---|
| Q209 (b) / LINE 1 | fixed | `{ timeout: 120_000 }`, the figure `stage.test.ts` and `land.test.ts` state, on 'equals §3.4's buffer of the closed ring united with the boundary …' (`perimeter.test.ts`), with a comment saying what it covers. By the census below, the same on six more tests: 'an overlay handing back a ring that retraces an edge …', 'the overlay refused (Q133 A) …', 'the ridge ring lies in the overlay's shell …', 'a boundary with a vertex given twice …' and 'a boundary pinched at a vertex …' (`perimeter.test.ts`), and 'seed 1165799859 …' (`collinear.test.ts`). | The stated timeout itself. `vitest run --testTimeout=1` sets the default to 1 ms, so a test is green only if it states its own: with the round, the seven pass. | m1 – m7 (one of the seven timeouts removed in each): each run has exactly that test red, 'Test timed out in 1ms', and the other six green. |

**(a) The measurements** (this container, 4 CPUs, 1 worker; ms; the test filtered alone in its file).

| what | runs | figures |
|---|---|---|
| the test, nothing else running | 10 | 1 465, 1 638, 1 707, 1 751, 1 754, 1 798, 1 960, 1 997, 2 088, 2 326 |
| the test beside three busy loops | 10 | 1 971, 2 014, 2 072, 2 077, 2 114, 2 169, 2 253, 2 324, 2 468, 2 525 |
| the test inside the folder's run, three workers beside three busy loops | 3 | at most 3 009 |
| the same, the fifty runs of (d) | 50 | 2 126 – 4 638, median 3 310 |

One `town(seed, { noGrid: true })` build takes 54 and 21 ms (seeds 1 and 2), and 77 and 20 ms beside the loops. With
the street grid it takes 110 – 124 ms, and 115 – 164 ms beside the loops. **The queue row's reading of the cause is
corrected:** the towns' builds are not the cost. The cost is §3.4's reference form, `settlementPerimeterByBuffer`, at
699 and 797 ms for the two towns (879 and 669 beside the loops); `settlementPerimeter` takes 6 – 34 ms. A memo of the
towns would save under 0.1 s. No other test of the file reads them, so none was added.

**(b) The derivation.** 120 000 ms is 47 times the largest loaded figure of the test alone (2 525) and 25 times its
largest in a loaded three-worker run (4 638, one of the fifty). The line asks for at least ten times.

**The failure, reproduced.** Beside 24 busy loops the old form fails with 'Test timed out in 5000ms' (11 221 ms). The
new form passes beside the same 24 loops (9 722 ms).

**(c) The census of the folder.** The folder has 136 tests. Each was timed in one run alone, one run beside three busy
loops (one worker) and three runs with three workers beside three busy loops, all with the default timeout lifted.
"Loaded" is the largest of those three-worker runs; "fifty" is the largest over the fifty runs of (d), read afterwards:
the tests ran slower in them, and two more came to the line. Read before the edit, these tests ran under the default
timeout with a time beside the loops of 1 000 ms or more (within a factor of five of 5 000), or close under it:

| test | alone | loaded | fifty | outcome |
|---|---|---|---|---|
| perimeter 'equals §3.4's buffer …' | 1 438 | 3 009 | 4 638 | treated |
| collinear 'seed 1165799859 …' | 995 | 1 885 | 3 550 | treated |
| perimeter 'the overlay refused (Q133 A) …' | 836 | 1 526 | 2 431 | treated |
| perimeter 'an overlay handing back a ring …' | 770 | 1 175 | 2 002 | treated |
| perimeter 'the ridge ring lies in the overlay's shell …' | 541 | 949 | 1 424 | treated |
| perimeter 'a boundary pinched at a vertex …' | 305 | 565 | 1 159 | treated after the fifty runs |
| perimeter 'a boundary with a vertex given twice …' | 264 | 494 | 896 | treated after the fifty runs: 10 % under the line |

The largest of those left under the default, as measured (alone / fifty): perimeter 'the buffer's ring is held to the sum
check too …' 256 / 774, 'a boundary leaving the frame and re-entering it …' 235 / 515, 'the enclosure clause …' 213 / 454,
'where the fully mitred ring fails …' 151 / 352 and 'the fast rings and the overlay come first …' 73 / 320; stage 'the
Stage: id S6, callback form …' 223 / 661; grow 'a patch never absorbs …' 168 / 375 and 'a round gives every unfinished
grower one turn …' 136 / 309. Every other one is under 300 ms.

Three tests that run S6 are among those left. Only one of them builds a town: stage 'the Stage: id S6, callback form …'
(223 / 661 ms in the folder's run, where the file's cached town is already built). The others run S6 on a bare grid:
stage 'a settlement with a single coarse face …' (26 / 88) and 'a way row naming no way …' (27 / 88). Every other test
that builds a town or runs a stage already states a timeout. Of the stated ones, the nearest to its limit is q133's
eight-seed derivation: 257 505 ms at the largest of the fifty against 900 000 (3.5 times). Next come q133 'A and B2 on
the long run' (4.4 times) and 'B1 …' (4.5 times). They state their limits already, so they were not part of this line.

**(d) Green under load.** The folder ran 50 times in a row, each run beside three busy loops of its own, with three workers
(the budget's number): `corepack pnpm exec vitest run --maxWorkers=3 packages/layout/test/districts`. All 50 exit 0, with
6 800 of 6 800 tests passed (136 a run; 16:54 – 21:52 UTC, about six minutes a run). The Q209 test's largest time was
4 638 ms, 362 ms short of the old limit. These runs stood on the tree with the first five timeouts. The two of 'treated
after the fifty runs' were added from their figures; until then both passed all fifty under the default 5 000 ms, and a
longer limit changes nothing else. NEAR below ran on the final tree.

**Refusal census (J264; N-58).** Untouched: tests only, no source file changed, so no run is owed. No refusal was met.

**Self-check (J183).** The lane mirror was `/home/user/maps-scratch/waves/selfcheck-build-M0-e-04-fix-s6/plat`, a real
copy of the tree. `find … -lname '/home/user/maps-architecture*'` printed nothing and `@plat/kernel` resolved inside it.
m1 – m5 and the reproduction ran there. After the fifty runs the mirror was rebuilt, proved isolated again, and m1 – m7 ran
on the final tests (seven green unmutated). Each file was restored from the tree and was cmp-equal; the mirror is deleted.

**Gates (this container, three workers).** install --frozen-lockfile 0; build 0; lint 0 (probe-red ok; 9 whole-tree
checks). NEAR (`packages/layout/test/districts/` and `packages/testkit/test/layout/districts/`, full strength): 15
files, 141 of 141 passed, exit 0 (259 s). RELATED@1000: no source file changed, so `vitest related` was given the two
changed test files and selects only those two; seed 661042364, 34 of 34 passed, exit 0. No declared red was met.

### The closing check of round S6 (lane `check/M0-e-04-close-s6`, 2026-12-22; verdict `checks/M0-e-04-s6.md`)

None of these rows is a blocker by the closing check's rule.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s6c-1 | **One test under the default timeout reaches the folder's line when it runs alone.** `stage.test.ts` 'the Stage: id S6, callback form …' takes at most 661 ms in the fifty loaded folder runs, where the file's cached town is already built. Run by a name filter it builds that town itself: 853 ms alone, and 856, 822 and 1 046 ms beside three busy loops. C-0548's line is 1 000 ms. | State `{ timeout: 120_000 }` on it, as its siblings do, when the file is next opened. | M4 |
| N-s6c-2 | **The largest stated timeout has the least room.** `q133.test.ts`'s eight-seed derivation took 257 505 ms at most in the fifty loaded runs against its stated 900 000 (3.5 times); 'A and B2 on the long run' and 'B1 …' stand at 4.4 and 4.5 times. All were green in every run. The round's notes already name them as outside its line. | Raise the three limits to ten times their loaded figures, or split the eight seeds into one test each. | M4 |
| N-s6c-3 | **For the session — the brief's evidence points into a closed folder.** The line names `docs/validation/j795-gate83-2026-11-13/` as evidence to read, and the same brief closes `docs/validation/` to implementer-side seats. The builder listed the folder (four file names, disclosed in L-0924) and opened nothing. This seat did not list it. | Quote the evidence in the queue row, as Q209 does, and leave closed paths out of a line's evidence. The session rules whether the listing needs more than its disclosure. | next binding |

## Hardening round S7 (lane `build/M0-e-04-fix-s7`, 2026-12-22): Q217 (the count law and the gate wards on real CITY towns); N-s5c-3, N-s5c-5; the rulings R1, R2

The session opened this round on queue row Q217 and two notes of round S5's closing check. The sources read are the
spec folder `docs/validation/spec-e04-districts-2026-12-22/` (the managing seat's own measurement, handed to the lane by
its brief), the queue row, C-0245, C-0252, C-0257, C-0265, C-0458, C-0471 and the notes rows N-s5c-1 to N-s5c-5. The
choices row is **C-0565**. The base is 0dc914fa with round S6's two test files.

| line | outcome | the change | the pins (`q217.test.ts` unless named) | mutants, each red |
|---|---|---|---|---|
| 1: the floor's merge | fixed | `grow.ts`: with N_d given (`count`), a remainder or leftover district below the floor with no neighbour across passing edges merges across streets alone, the longest edge first, the hole check kept. Scraps and other small districts are one list, read again after each that goes. The stop: no merge of a district that is no scrap once N_d − 1 such districts stand. Without `count` the old rule stands | 'LINE 1' (7 cases); `growthRun` 1, 2, 3 | L1a no street, L1b shortest first, L1c a feature's too, L1d every barrier, L1e no stop, L1f the stop counts scraps, L1g a hole, L1h a street before a passing edge, L1i without N_d too |
| 2: the scraps | fixed | `s6.json` `scrap.widthM` 20; `BARRIER.WALL_LINE` beside `WALL`, outside `EDGE_TEST_BARRIERS`; the order own side's strip, district across a setback line or a street, strip across the wall line. `stage.ts` gives the faces the strip's owner in the same batch; `report.scraps` counts scraps and faces, those across the wall apart | 'LINE 2' (9 cases); 'a scrap at the stage' (3 cases: owner, `unowned` 0, containment, one-sided seams, S8 cuts nothing in it) | L2a no rule, L2b every partnerless district, L2c across the wall line, L2d street and setback both, L2e the strip across the wall first, L2f the district first, L2g a strip across a street refused, L2h the owner not set (at the stage), L2i across water, L2j and L2k the hole order, L2l the most links, L2m the tie, L2n a second pass, L2o a feature's, L2p `unowned`, L2q the two counts, L2r the setback line read as the wall |
| 3: the wards | built as written; its bar is not met (below) | `placeSeeds` takes the rule as an option (`WardRule`): the other features' faces first, each ward the smallest free face within `ward.reachM` (100 m) in a compartment that reaches the floor, met through compartments below it on its own side. `wardLimit` (`law.ts`) reads the band's top: ⌊N_d × (t − 1) ÷ t⌋, at least one | 'LINE 3' (6 cases); `walls.test.ts` and `integration.test.ts` (the lawful seats read from the arena alone, `wardSeatsOf`) | L3a a speck, L3b the largest, L3c no reach, L3d the wall, L3e water, L3f the side, L3g the market's face, L3h two a seat, L3i no limit, L3j seed order, L3k no 'at least one', L3l a constant third, L3m a dropped seat kept, L3n stops at a setback line, L3o last to first |
| 4: the count step | fixed | `grow.ts`, after the walk: while more than N_d + 1 stand, the best pair merges, the smaller into the larger, a feature's district surviving | 'LINE 4' (4 cases); the three `growthRun` towns; `bars.test.ts` unchanged and green | L4a no step, L4b to N_d, L4c the largest, L4d blind to the top, L4e blind to wards, L4f the lower order survives, L4g every barrier, L4h a hole |
| 5 (a), N-s5c-3 | pinned | tests only | `stage.test.ts` 'the bare result's warnings are the batch's own, entry for entry, followed by the one sign'. The old fixture's batch has no warning of its own, so the pin runs q133's captured input `edge-3009257304` (W_STRETCH_SHARED) | L5a (m09) |
| 5 (b), N-s5c-5 | pinned | tests only; the comment above `NEAR_PIECES` gains R1's sentence | `perimeter.test.ts` 'where both rungs refuse, the overlay's code leads and the detail carries both' (both ways round, verbatim) | L5b `err(f.code, …)` |

**Against the prototype.** The code was written anew. Replayed on the spec's 31 dumped towns it gives the prototype's
result on 31 of 31 (every face's holder, the seeds, the dropped features, the merges): 31 within ± 1, 30 with the wards
below the town. One thing is not copied, as the line asks: the strip is chosen by the boundary's length, not by links.

**Readings.** "Any edge that is not the wall line" (LINE 2 (i)) is taken as written, so a strip met across a bank line
would count; no town measured has one. A merge records what let it go (`MergeRecord.by`: 'street', 'scrap', 'count'),
which the restated tests read.

**Restated tests.** `stage.test.ts`'s two edge-test cases and the `s6` variant assert that no grower holds both sides of a
barred way and that every such edge inside a district is a recorded merge's; a setback line inside one is a scrap's
(`innerEdges`, `growersOwn` in `support.ts`). `walls.test.ts` no longer asks five outer wards a town: the limit is six, and
on seed 3 the six smallest seats all lie inside the inner wall (seed 1: four and two). `q133.test.ts`: N_d ± 1 on the eight
integrated seeds, green.

**Small census (107 inputs: towns 1 – 100 and 121, `cityRun` 1 2 4, `growthRun` 1 2 3), base → round.** Refused 0 → 0;
unowned 0 → 0; within ± 1: 103 → 107; wards below the town's median: 99 → 107. Every output moves (107 of 107):
the wards' seats and their limit change the seeds on each.

**The measurement of the round (LINE 4 (c) – (e)), 40 seeds a group, base → round.**

**The ward bar is NOT met.** `gateWards` asks the wards' median below the town's on 90 % of the seeds. The round gives
87.5 % (35 of 40) on relief-60 and 82.1 % (32 of 39) on relief-3000. `countLaw` is met on every derivation that reaches S6.
Q217 is therefore closed for the count and open for the wards; the cause and what was tried are below the table.

The records: `waves/e04s7/line4/round` against the spec folder's `line4/base`, by its `run.sh`, 160 derivations and four S8 towns each.

| 40 seeds a group | relief-60 default | relief-60 coarse | relief-3000 default | relief-3000 coarse |
|---|---|---|---|---|
| S6 not reached | 0 → 0 | 0 → 0 | seed 32 → seed 32 | seed 32 → seed 32 |
| count within ± 1 | 0 → **40** of 40 | 0 → **40** of 40 | 0 → **39** of 39 | 0 → **39** of 39 |
| off N_d by | 19 to 63 → −1 to 1 | 19 to 64 → −1 to 1 | 57 to 102 → −1 to 1 | 57 to 102 → −1 to 1 |
| wards' median below the town's | 0 → **35** of 40 | 0 → **35** of 40 | 4 → **32** of 39 | 4 → **32** of 39 |
| the seeds that miss | 12, 13, 14, 16, 33 | 1, 9, 13, 14, 15 | 13, 15, 20, 29, 30, 33, 38 | the same |
| samples contained; unowned | all; 0 → all; 0 | all; 0 → all; 0 | all; 0 → all; 0 | all; 0 → all; 0 |
| districts below the floor, in all | 1 587 → 100 | 1 684 → 99 | 3 186 → 56 | 3 194 → 56 |
| scraps to a strip of their own side (faces); to one across the wall line | 383 (418); 21 | 421 (459); 28 | 723 (924); 0 | 723 (924); 0 |
| wards; touching their gate; over 50 m; farthest | 591; 570; 19; 1 490 m → 240; 238; 0; 31 m | 623; 595; 23; 1 330 m → 240; 237; 0; 46 m | 561; 559; 2; 730 m → 234; 171; 17; 98.5 m | 559; 559; 0; 0 m → 234; 171; 17; 98.5 m |
| districts above the band's top, a town | 0.8 → 1.1 | 0.5 → 0.9 | 2.3 → 3.0 | 2.3 → 3.0 |
| largest ÷ mean, worst town | 3.67 → 3.67 | 4.52 → 4.52 | 2.89 → 3.07 | 2.89 → 3.07 |
| `waterGates`: strip faces met | 1 495 → 1 934 | 1 549 → 2 037 | 1 462 → 2 386 | 1 462 → 2 386 |
| skeleton downgrades of district faces, roof; spine | 93; 5 → 58; 5 | 97; 5 → 60; 5 | 297; 77 → 240; 74 | 297; 77 → 240; 74 |
| S6, median ms (contended; informative) | 1 399 → 1 453 | 1 467 → 1 318 | 1 266 → 1 121 | 1 209 → 1 020 |

Every other `waterGates` figure is unchanged (gates, wall over water, ends, vertices in water 0). relief-3000 seed 32 is
refused in S5 (`E_INVARIANT`, 'gate gate:7 is not on the committed trace'), before S6 and on the base alike: OUR OWN
INTERMEDIATE, not this item's.

**Why the wards miss.** The rules were shaped on relief-60 seeds 1 – 11 and relief-3000 seeds 1 – 12, where 30 of 31 towns
pass. All twelve default towns that miss are seeds the spec had not seen: of those later seeds 24 of 29 pass on relief-60
and 20 of 27 on relief-3000. The twelve were dumped and read (`waves/e04s7/diag.py`; the replay equals the stage's owners on
each).

* **relief-60: the merges fill the wards.** A missing town's ward ends at 14.2 ha on average: 6.7 ha at the end of growth
  and 7.5 ha merged into it, 5.9 of them by the count step. Its second rank (a union with a ward inside the band's top)
  comes before any union past the top, and the feature's district survives.
* **relief-3000: the seat is the ward.** 28 of the 42 wards stand in a compartment of one coarse face. Such a ward has the
  size the streets gave that face (14.2 ha of its 15.3), whatever its rate. S6 cannot cut a face.

LINES 1, 3 and 4 fix the merge order, the seat and the limit, and the session's rulings bind them, so none of this was changed.
What-ifs on the dumps, for the next ruling. They are picked after seeing these towns, and the 44 later default towns that pass
were not replayed, so none of these is a measured share for the bar:

| tried | the spec's 31 | the 12 that miss |
|---|---|---|
| as built (at most N_d ÷ 3 wards) | 30 | 0 |
| the floor's merge takes a ward last | 30 | 3 |
| the count step takes a ward last, after a union past the top | 31 | 4 |
| both take a ward last | 31 | 7: all five of relief-60, two of relief-3000's seven |
| at most N_d ÷ 4 | 29 | 8 |
| at most N_d ÷ 6 | 29 | 11 |
| both take a ward last, at most N_d ÷ 4 | 30 | 10 |

The count stays within ± 1 in every cell. The merge order answers relief-60's cause, a lower limit relief-3000's, at the price
of more gates without a ward. A form chosen here needs seeds past 40 for its bar.

**S8 on the four towns, base → round.** No district refused, no bug, no work cut.

| town | districts | blocks | built, ha | residue, ha | districts over the soft share |
|---|---|---|---|---|---|
| relief-60 seed 1 | 81 → 19 | 1 463 → 1 417 | 230.3 → 231.1 | 1.98 → **3.40** | 2 → 1 |
| relief-60 seed 2 | 44 → 19 | 1 349 → 1 323 | 215.9 → 216.3 | 2.04 → **2.70** | 2 → 1 |
| relief-3000 seed 1 | 83 → 19 | 1 252 → 1 203 | 220.9 → 221.8 | 3.26 → 3.07 | 3 → 1 |
| relief-3000 seed 3 | 93 → 18 | 1 236 → 1 237 | 210.4 → 209.4 | 3.50 → 2.45 | 4 → 1 |

**Why the residue of the two relief-60 towns rises.** Both were run again on each tree and the courts compared by place
(`waves/e04s7/res`, `resfold.py`). The residue is a handful of `court` faces of 0.1 to 0.9 ha: 6 before and 10 after on both
towns. They are not the same faces: of the 12 before, one is a court after, and of the 20 after, 17 stand where the base
cut ordinary blocks. A face's draws are keyed by its district's lineage, the districts moved, so S8 draws every cut anew
and other faces reach rung (d). Over the four towns the residue goes 10.8 → 11.6 ha, two up and two down. Two towns do not
tell whether 6 → 10 is more than the redraw. As a whole each town's residue is at most 1.5 % of its built land; §4.6's soft 5 % is a
district's, and one district a town is over it (2 to 4 before).

**The small river town is off the count on five seeds of 30** (`RIVER_BLUEPRINT` at 900 ha, 30 ha walled; met while looking
for the seams' seeds, not one of M0-e-06's fixtures). N_d is 7: seeds 2, 17 and 23 end at 11 districts, 18 and 22 at 9. The
other 25 are within ± 1. The river and the walls cut 40 ha into about ten pieces. Read from the dumps (`riv.py`), every pair of districts still
standing meets across the wall line or a reservation, or both are a feature's; one pair on seed 18 meets across a street, and
its union would enclose three holes. So LINE 4's 'no such pair: the count stays' holds, and the report shows it. The
leftovers under the floor there measure 20.0 to 76.7 m by the scrap's measure, so none is a scrap, but for one of 0.07 ha
between the plaza and the river that no strip touches. Eighteen of those 21 lie between 20 and 37 m, the gap `scrap.widthM` was set in on the 31 CITY towns: on a
small walled river town the cell decides the count, and the session may want it measured there.

**Seams for the session (reported, not edited).**

Each red of RELATED was expected by the brief or has the same cause as one that was. All are M0-e-04's declared shift.

1. **M0-x-04, `layout/test/pipeline/base/run.test.ts`, two cases.** Both ask a bridgehead's ward at every deck end. The limit
   (2 wards at N_d 7, 6 at N_d 18) and the smallest seats now drop most. No river seed 1 – 30 (900 ha, 30 ha walled) and no
   `south` seed 1 – 10 keeps a ward at every deck end; only two keep any. `south` seed 5: bridges 18 and 19, the ward
   `bridge:19/end:1`. River seed 11: `bridge:17` on a through way, the ward `bridge:17/end:0`. So the river case can move to
   seed 11 with 'the ward at end 0 stands, `bridge:17/end:1` is in `seedsDropped`'; its second half (no `bridges` key, no
   bridgehead) has something to observe there, not run here. The order S6 is handed the deck ends in stays pinned by the case
   above them, which is green.
2. **M0-x-05's ladder, four cases:** `chain.test.ts` (1), `rungs-s8.test.ts` (`cut/slide`, `cut/antenna`) and `coverage.test.ts`
   ('every built stage rung is reached'; the brief did not name this one, its cause is the same two addresses).
   Run through M0-x-05's own `ladderChain` with the district filter, no bug:
   * slide: **seed 25, `district:2s9ett3zhrda8`**: two slid faces, 2 steps after 2 refused feet and 11 after 11, neither with
     a (d) line; `W_CUT_SLID` 13. Seed 2 itself still slides (`district:2kzjx10xn4yk5`, 9 steps) but meets no refused foot first.
   * antenna: **seed 6, `district:eew8m6z8ykfep`** (the same seed, a new address), or seed 5, `district:47xb61jjvvnpd`; both
     give `pre` refused, then `antenna` cut. Their other rung counts differ from the pinned ones.
3. **M0-e-06, `bench/test/site/summary.test.ts`,** the canary: a declared red of the head (J772 (7)); the summary is the
   session's to re-run. By the 40 seeds its `gateWards` bar will still fail in all four groups.

**Self-check (J183).** Mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-e-04-fix-s7/plat`, a real copy, isolation
proved. 52 mutants, all red (table above; the 21:05Z checkpoint line said 53), the control green; each file restored from the tree and cmp-equal. L2j and L2k
survived a first form of the hole pin, whose arena made no hole; the pin was rebuilt and both are red.

**Gates.** `install --frozen-lockfile` 0; `lint` 0 (`probe-red ok`, every planted line reported); `build` 0. NEAR at full strength in one run
(`packages/layout/test/districts`, `packages/testkit/test/layout/districts`): 16 files, 176 of 176. The scan tests of
`packages/layout/test` at 1000: 14 files, 193 of 193. RELATED at 1000, seed 1222202607, 280 files in 24 chunks: 3 536 tests,
3 529 green, 7 red: the seven named above (M0-x-04 two, M0-x-05 four, the summary's canary). Logs, JSON reports and exit
codes: `/home/user/maps-scratch/waves/e04s7/{near,related,gates}`.

### The closing check of round S7 (lane `check/M0-e-04-close-s7`, 2026-12-23; verdict `checks/M0-e-04-s7.md`)

None of these rows is a blocker by the closing check's rule. The first is a ruling the session owes Q217.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s7c-1 | **A ruling: the `gateWards` bar is still not met.** The bar asks 90 % of the seeds; the round gives 35 of 40 on relief-60 and 32 of 39 on relief-3000, in both configurations. The code is the entry's text (the checker's own rewriting gives the same districts on all twelve default towns that miss), and the spec's 31 towns still give 30. On seeds the spec had not seen, 24 of 29 and 20 of 27 pass. On relief-60 the count step adds 5.9 ha to a ward that ended growth at 6.7. On relief-3000, 40 of 42 wards hold one coarse face, so the streets set their size. | Q217 stays open for the wards. The builder's what-ifs (above) were chosen after seeing the towns that miss: whatever form is ruled needs its bar on seeds past 40. | M0, the session's ruling |
| N-s7c-2 | **The small walled river town ends over the count on five seeds of 30** (read from the builder's records, not re-run): `RIVER_BLUEPRINT` at 900 ha, 30 ha walled, N_d 7; seeds 2, 17, 23 end at 11 districts, 18 and 22 at 9. LINE 4's 'no such pair: the count stays' is the lawful outcome, and the report shows it. It is not one of M0-e-06's fixtures. | Measure `scrap.widthM` on small river towns before it is taken as calibrated: 18 of the 21 leftovers there lie between 20 and 37 m, inside the gap the cell was set in. | M4 |
| N-s7c-3 | **A small walled town can lose every gate ward.** `town` with 8 ha walled and 14 ha in all, seeds 1 – 60: no ward stands on any (4 to 6 a town before), because no compartment within reach of a gate reaches the band's floor. LINE 3 states that as lawful, the drops are in `seedsDropped`, and the count went from 0 to 60 of 60. | The session says whether a small walled town may have no gate ward at all; if not, a fallback seat below the floor. | M4 |
| N-s7c-4 | **A town with fewer coarse faces than N_d stays under the count.** `town` without its grid, seeds 1 – 60: 10 to 14 districts at N_d 17, base and round alike. S6 cannot cut a face, so no rule of this round reaches it. The harness's CITY towns do not meet it. | Nothing here; a note for whoever reads `countLaw` on towns with few streets. | M4 |
| N-s7c-5 | **An upstream refusal, on both trees:** relief-3000 seed 32, default and coarse, is refused in S5 with `E_INVARIANT` before S6 runs. OUR OWN INTERMEDIATE; MAKE-IT-SUCCEED. | A queue row for S5's owner, if none stands. | M0 |

## Hardening round S8 (lane `build/M0-e-04-fix-s8`, 2026-12-25 and 26): the land outside the last wall (LINES 1 and 2; Q217's wards, J879 (3)); Q305 counted

The session's hardening round S8 of the item, a leg of the merged round on M0-c-04 S10's tree, with a loan from M0-x-04 of
`pipeline/base.ts` and `test/pipeline/base/run.test.ts`. Choices row **C-0791**, CLEAN-ROOM row L-1331. Scratch:
`/home/user/maps-scratch/waves/build-e04s8/` (`probe/six.mts`, S1 to S6 of one town and what S6 made of it, read from the arena;
`probe/mut.py`; `census-final`, `census-base`; `near/`, `six/`). The reader's build (`reader-build.diff`, `edits.md`) stayed shut.

| line | outcome | the change | the pins (`ribbon.test.ts` unless named) | mutants, each red |
|---|---|---|---|---|
| 1: the perimeter | fixed | `S6Input.ribbon`: the offset is 0, the ring is the boundary itself | 'the boundary itself …' (no overlay, no buffer), 'the same boundary round no ribbon …'; `ribbon-towns.test.ts` seed 1 (area, open strip, no scrap), the grown ribbon; `q133.test.ts` (eight cities) | 0 for every town; the 50 m kept (made ground, real town); the mark lost in the top-up; the mark not read, or always set (`run.test.ts`); collinear vertices kept |
| 1: a ring that is none | fixed (not in the entry, N-s8-1) | `regionRing`: with no offset an unlawful boundary gives its region's outline or is refused | 'with no offset a boundary that is no simple ring …'; `collinear-chain.test.ts` (testkit) | returned as it is; no region read; one lobe kept; crossing lobes passed |
| 1: loose groups | built | `S6Input.loose`: each ring a closed chain of the hinterland's role; `grow`'s `alone`: no merge across a street there; `landLeftUnder` reads the rings | 'two loose rings …', 'in a loose ring …'; `loose-check.test.ts` | one hull; the rings left out; a street in a ring crossed; `alone` not handed; a ring in the count step; the soft check blind, or asking every ring |
| 1: slivers | fixed | `s6.json` `open.leastM2` 1 000; the parts by `compartments`; their faces the hinterland's in the one `setOwner`, `sideOf`, the tree; `S6Report.leftOpen` | 'a part under 1 000 m² …', 'two districts that meet across such a part …', 'a small part inside the wall …' | no rule; face by face; parts inside too; unowned; no side; the tree across one; claimable still |
| 2: the law inside the last wall | fixed | A, N_d, the band, the floor, the wards' limit and every seed read off the claimable faces inside the last of `walls`; `grow`'s `apart`; `S6Report.apart` | 'LINE 2' (8 cases), 'the districts beside N_d …' (4); `ribbon-towns.test.ts` seeds 1 and 3; `q217.test.ts`'s three towns | seeds over all; A over all; the stop held outside; the strips in the stop; in the count; moved by the count; a district into one; the wards of the whole; the first wall; apart with no wall; apart round no ribbon |
| 2: a feature outside | fixed | a point feature more than 1 m outside the last wall is not handed to the seeder and is named in `seedsDropped`, in the features' order | 'a bridgehead outside …'; the loan's two cases | taken over the wall; one on the line dropped; not named |
| 2: the scrap outside | fixed | `scrap.apartWidthM` 10; 20 at the wall's line; its own outline (`spurCm`) | 'the scraps outside the last wall' (2), 'a row of plots …' (the stage) | 20 m for a row (grower, stage); 10 m at the wall; a setback read as the wall; the lane counted, or counted once; the outline inside too |
| the loan | fixed | `baseS6Input` sets `ribbon` from the last boundary's own word | `run.test.ts` 'flat: S6's input …' | above |

46 mutants, 46 red. A first pass of 41 left four alive (parts inside the wall, a district into an apart one, the lane counted once; the
fourth, one hull, had died of a fault in the mutant), each closed by a pin of its own before the second.

**Decided where the text was silent, or against its letter.**
* *A loose ring's main road.* The text says the two sides of it end as two districts 'for it has no neighbour to go to'. The grower's floor merge does
  cross a street (S7 LINE 1), so they had one: each other. The rule is laid as the pin asks (`alone`). A ribbon's two sides still go together when
  small, as in the trial (three strips, three districts).
* *A bridgehead beside the wall.* 'Finds no face' holds only for one farther than 100 m from the walled land: the seeder takes the nearest face,
  and with the inside faces alone that lies across the wall. So a point outside the wall is not handed over. On the line it is.
* *A scrap in a loose ring* is one like any other: 'no apart district is under 1 000 m²' rules over 'every face in one is claimable'.
* *`ribbon` with no line in `walls`:* LINE 1 holds, LINE 2 and the scraps' rule do not (there is no last wall).
* The soft check's rings are pinned through S6's stage wrapped, for the base hands none over yet and its exports are frozen.

**N-s8-1 With no offset nothing checked the ring.** The offset's rungs refuse a ring that is no sum; an offset of 0 returned whatever S5 gave. M0-x-06's planted
rings (`collinear-chain.test.ts`, red on the base for its seeds' numbers) showed it: the ring given twice came back twice, a spike as a spike, where the base
committed the first and refused the second. Now the outcomes are the base's, kind by kind, on seeds 1165799859, 2191303060, 2708765650 and
3009257304: collinear, self-touching and coincident committed, zero-area refused `E_INVARIANT` (UNLAWFUL; REFUSE, as before: no user's door gives S6 a boundary). No lawful boundary
meets it.

**Every other town is byte-identical.** `town` 1 to 60, `cityRun` 1, 2, 4 and `growthRun` 1 to 3 told of no ribbon: every record, the turn log and the
digests of L0 to L2 equal on base and tree, 66 of 66 (`ab-base.txt`, `ab-tree.txt`).

**The refusal census (J264): 425 towns, base → round: 3 refused → the same 3.** `flat` 8, `river` 1 and `river` 8 at 240 ha, S5's
`E_SELF_INTERSECT`, before S6 and on both trees: LAWFUL input, OUR OWN INTERMEDIATE of S5, MAKE-IT-SUCCEED, S5's owner's. S6 refuses none.
The towns: 265 CITY towns (flat, river, relief-60, relief-3000, `coarse` among them), 70 at the test size, 87 with a frame of their own.

| 422 towns that reach S6 | base | round |
|---|---|---|
| districts within one of N_d | 421 (all districts) | 421 (those inside the last wall) |
| the one off | `river` 2 at the test size | the same: 4 for 6 (N-s8-4) |
| inside the last wall at CITY, median | 14 | 16 |
| land of the districts outside ÷ the last stage's land, CITY: least, median, most | median 1.63, most 2.77 | 0.94, 0.98, 1.08 |
| a perimeter that needed a buffer rung (S6 warnings) | 6 | 0 |
| a district on two sides of the last wall; land with no district; work limit met | 0; 0; 0 | 0; 0; 0 |
| least district outside | 9 m² | 1 012 m² |
| scraps left to the hinterland a town (`leftOpen`), median and most | — | 3 and 31, 0.57 ha at most in a town |

**The wards (the builder's one measurement).** Flat and relief-60 CITY 41 to 80, seeds nobody fitted on, at the drawn share: the wards'
median is below the walled town's on **79 of 80** (base 78 of 80), 4.2 against 13.0 ha; the 80 are within one of N_d inside (32 one
below, 26 even, 22 one above), with 7 to 17 districts outside, 11 at the median. The one miss is N-s8-5. Over all CITY towns: flat 73 of 73, river 66 of 66,
relief-60 84 of 87, relief-3000 35 of 39. No town is without a gate ward.

**A bridgehead withheld costs no gate its ward** (the session's question): on the 80 towns with a dropped bridge end, 154 ends stand outside the last
wall (8 of them within 100 m of it) and the wards standing are the limit's full number on every one; the two gates beside such an end that have no
ward (`relief60` 38 at the test size, `river` 10 at 300 ha) lost it to the limit, which keeps the smallest seats. A gate stands on the line and is never withheld.

**The session's rulings on this round (2026-12-25):** N-s8-2's land is accepted as it is; an unlawful boundary at offset 0 stays refused; the loose ring's
main road that parts it without a street merge is lawful while no town hands loose rings on; the bridgehead dropped beside the wall is lawful.

**What the seam of M0-e-06 meets** (its receipts and report, the session's): `apart` for the two bars; for the containment the faces of `leftOpen` are the
hinterland's inside the perimeter; and N-s8-2's land is the hinterland's outside it.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s8-2 | **Land inside the last wall and outside the perimeter is the hinterland's.** The ribbon's edge runs up to 38 m inside the wall's course, and no offset covers it now (base: 0 ha on every town). Median 0.24 ha a town (0.37 at CITY), at most 1.80; more than 1 ha on 24 of 422. **The three worst: `relief60` 58 with drawn rings (1.80 ha), `relief60` 67 with drawn rings (1.57), `relief60` 38 at the test size (1.50, with the largest single piece, 1.01 ha).** | Ruled: the perimeter becomes the outline of the union of the last stage's edge and the last wall's line, on the joined tree. | M0-c-04 S20 |
| N-s8-3 | **A district outside above the band's top and floor together: 30 of 422 towns**, 26 to 32 ha on 28 of them, 34.8 on `relief3000` 5 with drawn rings and 43.6 on `river` 5 at 400 ha (top 20.1). The grower stops at the top; then several small neighbours, each below the floor, go one after another to the one district with which they share the longest edge (six there). It is S7's merge rule, which reads no top; the text asks an apart district to merge 'as any small one'. | A top for the merge's taker, if the session wants one: a change of the law, not this round's. | M0 or later |
| N-s8-4 | **`river` 2 at the test size: four districts for the law's six.** The wall holds four coarse faces and S6 cuts none: N-s7c-4's kind. | None; ruled no failing line. | M4 |
| N-s8-5 | **`relief60` 67 with drawn rings: the wards' median equals the median inside (11.06 ha both)**, the one miss of the 80; five wards there. | None: a miss is no failing line. | — |
| N-s8-6 | **Q305: the perimeter still runs inside main roads' corridors, on all 22 towns.** 'None is expected' does not hold. Together 4 354 m for the base's 6 895; every town has some, for a ring that crosses a road is inside it for a road's width. What runs ALONG a road (no crossing, or longer than four widths): 1 507 m for 3 624, longest single run 96 m for 166. Metres, base → round, relief-3000 with drawn rings: 1 341 → 233; 2 84 → 57; 3 157 → 302; 4 122 → 164; 5 307 → 108; 6 503 → 329; 7 337 → 125; 8 356 → 288; 9 437 → 140; 10 194 → 141; 11 344 → 85; 12 305 → 124; 13 188 → 550; 14 145 → 146; 15 446 → 256; 16 226 → 95; 17 266 → 138; 18 144 → 90; 19 987 → 161; 20 425 → 241; 49 (coarse) 140 → 423; 100 (coarse) 441 → 158. More than on the base: 3, 4, 13, 14 and 49. S8 was run on 1, 3, 6, 8, 13, 49 and 100: no bug, nothing refused in its report. The two towns' uncut pieces (4.6 and 1.4 ha) were not looked for by place. | The queue row stays open with these figures; the ribbon's edge beside a road is M0-c-04's. | M0 |
| N-s8-7 | **Four reds of `run.test.ts` stand, all the base's and none in the loan:** the op forms of flat and river, `river` 5's bridge order, `river` from the north at seed 1. | M0-x-04's owner, on the chain's last tree. | M0 |
| N-s8-8 | **FOR THE SESSION: the new perimeter parts water gates' chords in two, on 45 of the 61 census towns that have a water gate (72 of 208 gates; base: none on those 45).** Where the last stage's edge runs from outside the wall to inside it over the river, it crosses the gate's one chord (C-0226) and the insertion sets a vertex there: `river` 11, `relief60` 1 and 17, `river` 5 from the south among them. Kernel and later stages read the run whole (`resolve`, the seams, the fields' sources), and S5's own check of a chord runs before S6, so nothing is refused. But M0-e-06's `waterGates` bar asks one edge a gate (`gatesWithOneEdge`, `wallOverWaterGated` in `receipts.ts`, `report.ts`) and by its code turns red on these towns. It is LINE 1 as asked, 'the boundary itself'; an exception over water would be a design of its own. | A third seam in M0-e-06, beside the containment and the two bars: read the gate's chord as the run of edges between its two ends. S20's union, whose outline is the wall's own line there, takes the crossing away. | M0-e-06; M0-c-04 S20 |

**Restated tests.** `q217`: N_d inside the last wall, the wards against the median there. `q133`: the apart ones off; the perimeter is the
last stage's own edge on all eight, so no buffer rung stands (253 and 476 before; the captured inputs keep the rungs). Red on the base and mended here: `walls` (a ward's
stage is the first whose edge holds its seat's centroid, and the wall runs up to 38 m beside that edge), `integration`
(river 2 with two walls: it builds a bridge again; over 50 shore edges for 100, for no strip of town runs along the river), `collinear-chain` (the numbers of its
seeds; seed 322 for 103). The loan: `south` seed 5 with today's way ids, `bridge:19/end:0` its ward; river 11's `bridge:16` stands 250 m outside the last wall, so both ends are
named and the town is the same without the bridge; that withholding moves S6 is read on `south` 5.

**Gates, on the final files.** `install --frozen-lockfile`, lint (with its probe-red check), build and scan (0 unreviewed) exit 0. **NEAR at full strength**
(`test/districts`, `test/pipeline/base`, testkit's `test/layout/districts`; seed 228927640): 28 files, 261 passed, 4 red, N-s8-7's. **The scan tests**
(`stage`, `q133` at 1 000 runs): 37 passed.

**The six neighbour folders** at 10 runs (seed 779804154): 147 files, 1 560 passed, 60 red. 58 stand in the runs of M0-c-04 S10 or in the base's list, title for title:
`backbone` 22, `enceinte` 7 (`banks`, `corridor`, `laid` ×2, `strips` ×2, `water`), `growth/s5ab` 7 (`held` ×4, `held-coarse`, `later-course`, `later-towns`),
`growth/s5cd` 18 (`capacity`, `city` ×3, `draws` ×3, `prune`, `rim` ×4, `seeds` ×3, `trim` ×3), `pipeline/base` 4. S10's section names
that list and the clause of each red new against it (N-97). The other two were run alone at the same seed on both trees:
* `infill/plan/judge.test.ts` 'the inscribed circle …': red on the base too. Its counter wants more than ten splits and gets one from ten draws; at full strength it is green.
* `enceinte/bend.test.ts` (M0-c-02's), `river` 2 at 900 ha with two walls: **this round's, by LINE 1**: green on the base; `gate:w2`'s chord is two edges, for the perimeter crosses it in the river, 4.2 m from one end (N-s8-8). A named town's gate read as one edge: the session's to mend.

### The closing check of round S8 (lane `check/M0-e-04-close-s8`, 2026-12-26; verdict `checks/M0-e-04-s8.md`)

None of these rows is a blocker by the closing check's rule. Rows 2 to 4 are tests that are missing where the code is right
(the session's ruling (8): their text is here, the session lays them). `S/` is `/home/user/maps-scratch/waves/check-M0-e-04/s8/`.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s8c-1 | **The pin of the count step in a loose ring marks every cell alone.** `ribbon.test.ts` 'in a loose ring the two sides of a main road stay two …' hands `alone: (i) => i > 0`; the predicate reads face indices, the grid's face 0 is the margin's and its three cells are faces 1, 2, 3. So the count step's check of the district that goes (`isAlone(d)`) and its check of the one that takes (`isAlone(t)`) each pass every test of the folder when dropped alone (the checker's M27b; the other by `S/probe/p27.mts`). On lawful rings each is the other's shadow: a ring is a closed chain of the hinterland's, so a district in it meets only districts of the same ring, and in a town with a wall they are apart and not counted at all. Equivalent there; no wrong town. | The pin with `alone` over the second and third cell by their own indices (`cell(a, g, 1, 0)`, `cell(a, g, 2, 0)`), widths 600, 100, 110, N_d 1, band [0, 9 ha]: no merge on the tree, `[[1, 0]]` with either check dropped. | M4 |
| N-s8c-2 | **No test holds the frame clip with no offset** (LINE 1: 'clipped to the frame'). The clip is the base's line after the rungs and runs with an offset of 0 too; with it skipped there (M39) every test of the folder stays green. No lawful boundary reaches it: every stage's lies in the frame. | The test: `settlementPerimeterRung` of the rectangle (20, 20) – (140, 80) m with `offsetCm: 0` and the frame (0, 0) – (100, 100) m gives the ring (20, 20), (100, 20), (100, 80), (20, 80) m, rung `none` (so the tree does; without the clip the rectangle comes back whole). | M4 |
| N-s8c-3 | **No test holds the floor of a seeded compartment to the law inside the wall** (LINE 2: 'the floor of a compartment that gets a remainder seed'). Read off all the land instead (M44), every test stays green, the real towns of `ribbon-towns.test.ts` too. The code reads it inside (`law.bandHa[0]`). | The test, on `madeTown`: the suburb of 90 ha of 'a suburb of 30 ha or of 90 …' and a `primary` line (0, 200) – (250, 200) – (250, 0) m that cuts a corner of 5 ha off inside the wall; the law inside gives a floor of 4.55 ha, all the land one of 6.33. A seed that is no leftover stands in the corner (tree: one `remainder`; with the floor of all the land: none, the corner is a leftover's). `S/probe/p44.mts`. | M4 |
| N-s8c-4 | **The order of `seedsDropped` is held only where the feature outside the wall comes first.** In 'a bridgehead outside the last wall …' nothing is dropped by the seeder, and in the loan's two towns the ends outside precede the others; with the outside ones written first and the seeder's after (M41) every test stays green. The code keeps the features' order. | The test: the nine gates of 'the wards’ limit …' and, last of the features, a bridgehead 20 m outside the east wall: `seedsDropped` is `gate:3` … `gate:8`, then the bridgehead (so the tree; the other order puts the bridgehead first). `S/probe/p41.mts`. | M4 |
| N-s8c-5 | **Five towns of 422 hold an open part of 1 or 2 m² that the checker's side test reads inside the last wall** (`flat` 5 and 13, `flat` 15 at 400 ha, `flat` 20 at 240 ha, `river` 7 at 300 ha): slivers on the wall's line, outside by `faceInRing` (exact, the farthest sample), inside by a floating-point reading of the same sample. Every other open part lies outside by both, and their area equals `leftOpen` to the square metre on all 422. | None. | — |
| N-s8c-6 | **Confirmed for the session, each measured again by this lane.** N-s8-2: `relief60` 58 with drawn rings 1.80 ha, 67 with drawn rings 1.57 ha, 38 at the test size 1.50 ha with one piece of 1.01 ha, 0 on the base (`S/n2-tree`, `S/n2-base`). N-s8-3: `river` 5 at 400 ha holds a district of 43.6 ha outside the wall, `relief3000` 5 with drawn rings one of 34.8 (band's top 20.1 and 19.9). N-s8-8: `enceinte/bend.test.ts` is red on this round's tree and green on its base (read from the build lane's store, `new/bend-tree.rc` 1, `new/bend-base.rc` 0); C-0226 (1) itself says a water gate's 'edge(s)', the test holds a named town to one. N-s8-6: 6 895 m on the base, 4 354 m on the tree over the 22 towns (the build lane's stores, folded again). | The session's: S20's union for the first and the third, a top for the merge's taker if it wants one, M0-e-06's seam for the water gates. | M0-c-04 S20; M0-e-06 |

**The refusal census (J264), measured again:** the 425 towns through the checker's own probe (`S/probe/cen.mts`, `S/census-tree/`): 3 refused, `flat` 8, `river` 1 and `river` 8 at 240 ha, each S5's `E_SELF_INTERSECT` before S6; the same three on the base (a sample of 51 run again, `S/census-base/`; the build lane's base store of 425 folded with the checker's lines). 3 → 3: not risen. LAWFUL input, OUR OWN INTERMEDIATE of S5, MAKE-IT-SUCCEED, S5's owner's; S6 refuses none.

## Hardening round S9 (lane `build/M0-e-04-fix-s9`, 2026-12-26): the small districts (LINES 1 to 4; Q376 (a) to (c), Q306, N-s8-3)

The session's hardening round S9 of the item, one file of the grower: `districts/grow.ts` (`goes`, `thin`); the comments of `stage.ts`, `types.ts` and
`table.ts` say what a loose ring, a row of plots and a merge outside give now. Choices row **C-0792**, CLEAN-ROOM row L-1334. Scratch:
`/home/user/maps-scratch/waves/build-e04s9/` (`census/` 425 towns, S1 to S6, S6's batch once for each line alone and once for all; `fold.py`, `named.py`;
`mut.py`, `mut/`; `nb/`, `near/`, `scan.*`). The session's trial (`docs/validation/neighborhoods-2026-12-26/`) was opened whole, as the round allows; the cures are its
cures, but for LINE 3's measure (below).

| line | outcome | the change | the pins (`ribbon.test.ts`; `ribbon-towns.test.ts` for the real towns) | mutants, each red |
|---|---|---|---|---|
| 1: a loose group is one district (Q376 (a)) | fixed | `goes`: the floor's merge crosses a street in a loose ring too; `alone` holds the count step alone | restated: 'two loose rings, 1 ha and 0.4 ha …', 'in a loose ring the two sides of a main road go together …'; new: flat CITY 9 and 2 and relief-60 CITY 64 with drawn rings, every group one district | the street off in a ring; allowed on one hand alone (either); the count step moving one (from, into, both) |
| 2: the bound outside (Q376 (c), N-s8-3) | fixed | `goes`: a neighbour of a district outside counts only where the two stay within the band's top and floor together | 'the most a district outside the last wall takes in …' (4 cases); flat CITY 2 | no bound; at the top; the taker alone (twice); inside too; read once before the walk; the exact union refused; the longest alone asked; a scrap not bounded |
| 3: a row of plots at the wall (Q376 (b), N-124) | fixed | `thin`: 10 m and not 20 for one that holds a lane of its own AND meets the wall's line for 20 m or less (`wallCm`) | 'a row of plots 20 m deep …', 'inside the last wall a row …'; flat CITY 9's row at (−416, 800) m | no change; the length alone; the lane alone; the whole boundary with the strip; 10 m for all; inside too; face by face; under 20 for at most 20 |
| 4: a scrap beside the market (Q306) | fixed | `goes`: last of all ways, the district of the longest shared boundary, a reservation's line between or not | 'a scrap with no other way crosses a reservation’s line' (4 cases); relief-60 CITY 64 with drawn rings | left out; the shortest; the lowest order; across water, the wall's line, the perimeter; before the strips' two rules; what is no scrap too; the hole not asked, or refused |

34 mutants, 34 red. A first pass left two alive (what is no scrap taken across; the rule before the strip across the wall): the pin of the first had its district above the floor and then held by
the stop at N_d − 1, the second had no case; both cases were laid and the eleven of LINE 4 run again.

**Decided where the text was silent, or against its letter.**
* *LINE 3, the length on the line itself.* Read edge by edge off the arena's rows (`wall`, `wall_gate`), not off the graph's links: a link's bits are the union over the whole boundary with a
  neighbour, so a strip that a row meets on its setback line and for some metres on the wall would count whole. The trial's switch read the links; no census town tells the two apart.
* *LINE 2 and a scrap.* The bound is read before every way, the scraps' last one too. A scrap that is left with none stands (made ground alone; no town).
* *LINE 1, a group in a town with no wall* (no such town is made): its small parts go only while the floor's stop lets them, like any small district of the town.

**Measured on 425 whole towns** (S1 to S6, the session's list; `fold.py`, `named.py` over `census/`; S6's batch six times on each town's arena). Every line alone has the trial's digests on all 425;
so have all four together on 423, and on the other two (relief-3000 14 with drawn rings, with and without `coarse`) the trial's all-four column holds an earlier form of LINE 3 (its README): here they keep the base's bytes.

| | base | LINE 1 | LINE 2 | LINE 3 | LINE 4 | all four |
|---|---|---|---|---|---|---|
| groups of two or three districts, of 1 502 | 641 | 0 | 641 | 641 | 641 | 0 |
| districts outside above top + floor (towns) | 83 (77) | 83 (77) | 12 (12) | 83 (77) | 83 (77) | 12 (12) |
| the largest outside, ha | 39.4 | 39.4 | 32.9 | 39.4 | 39.4 | 32.9 |
| districts inside under 1 000 m² | 7 | 7 | 7 | 7 | 2 | 2 |
| districts outside | 5 219 | 4 577 | 5 250 | 5 221 | 5 219 | 4 610 |
| districts inside | 5 954 | 5 954 | 5 954 | 5 954 | 5 950 | 5 950 |
| inside against N_d: even / one below / one above | 175/155/95 | 175/155/95 | 175/155/95 | 175/155/95 | 175/157/93 | 175/157/93 |
| towns moved (with the fault) | — | 243 (243) | 72 (77) | 2 (2) | 5 (7) | 275 |

No town moves without the fault of the line that moves it. Every district is one connected piece, no land is without an owner, on all.

**The named bars.**
* *LINE 1:* flat 9 outside 22 → 16 by this line alone (6 groups in parts → 0), flat 2 17 → 15 (2 → 0), relief-60 64 with drawn rings 22 → 19 (2 → 0).
* *LINE 2,* the largest outside in ha: river 5 at 400 ha 32.1 → 25.5 (bound 26.8), flat 2 27.8 → 23.8 (26.7), relief-60 70 with drawn rings 33.8 → 25.9 (26.6), relief-3000 13 with drawn rings 39.4 → 23.0 (25.8).
  Inside the wall not one figure moves by it.
* *LINE 3:* flat 9's row, 2 873 m² at (−416, 800) m, 19.2 m wide by its own outline, 7.2 m on the wall's line, is a district and S8 cuts it: one block of 2 461 m². Relief-60 78 with drawn rings, 3 104 m² at
  (−11, −856) m: two blocks of 1 575 and 531 m². On both towns S8 refuses nothing and leaves no face `unresolved` (`s8/`). Flat 2, 50 and 56 and relief-60 10 keep every byte by this line, relief-3000 14 too.
* *LINE 4,* the least district inside in m²: relief-60 64 with drawn rings 134 → 16 836 (17 districts → 16 for 16), river 22 at the test size 731 → 26 378 (7 → 6 for 6), relief-60 2 at the test size 23 → 25 302 (5 → 4 for 5),
  river 2 at 240 ha 165 → 9 082 (16 → 15 for 16), river 6 at 240 ha 226 → 21 326 (17 → 17 for 16).

**The same bytes twice.** 19 of these towns were run once more on the plain tree, in a process of their own: the census's digests on 19 of 19 (a twentieth, flat 1 with drawn rings, is not on the list). 66 made towns that are told of no
ribbon: the base's output on every one (`ab-base.txt` = `ab-tree.txt`).

**The refusal census (J264)** on the 425 towns, S1 to S6: 0 → 0, and no bug recorded; the six batches of each town commit too. No lawful class is left refused in S6.

**What stays, known to the round and no failing line.** The 12 single coarse faces outside above the bound (relief-3000 14 twice and 20, with drawn rings; river at the test size 1, 8, 12, 13, 20, 21, 25, 28, 29); inside, 22 m² on
relief-60 197 (`coarse`, drawn rings), with water and open ground alone round it, and 33 m² on relief-60 1 with drawn rings, a river bank's own seed.

**THE SEAM FOR THE SESSION** (LINE 3; not edited here). In `packages/layout/test/growth/s5ab/towns-case.ts` the three lines
```
        // Flat 9's third row, 65 m long: its ground touches the wall's line for a few metres beside the gate, so that S6 asks 20 m of
        // width of it and not 10, and at 19.5 m the wall's strip takes it (M0-e-04's rule; told in the item's notes).
        expect(open).toEqual(name === 'flat' && seed === 9 ? ['way:19'] : []);
```
become the one line
```
        expect(open).toEqual([]);
```
With it `towns-flat.test.ts` is green in the lane's mirror (11 of 11, `pin.log`); without it 'flat 9' is this round's one red.

**Gates, on the final files.** `install --frozen-lockfile`, build, lint (with its probe-red check) and scan (0 unreviewed) exit 0. **The scan tests** (every test file of `packages/layout/test` that reads sources; 1 000 runs, seed
779804154): 21 files, 260 of 260. RELATED@1000 is not run (the session's rule).

**NEAR at full strength** (`test/districts`, `test/pipeline`, testkit's `test/layout/districts`; seed 24978439): 33 files, 364 passed, 10 red, all the base's. The eight of layout stand in `reds-j3e.txt` with the same words; the list does not
cover testkit, so its two were run on the base's sources in the mirror at the same seed: red there with the same words (`collinear-base.log`).
* `districts/integration.test.ts`:
  * river at seed 2 (900 ha, 30 ha walled in two walls): no district holds both sides of a s … — *expected false to be true*
* `districts/loose-check.test.ts`:
  * no ring, a ring off the map, a ring round the whole frame: 0, 0, every face of the open … — *expected 4 to be greater than 5*
* `pipeline/base/run.test.ts`:
  * flat: the stages in §4.1's order, each once, ranked by it; every batch through the façad … — *expected false to be true*
  * river: the stages in §4.1's order, each once, ranked by it; every batch through the faça … — *expected false to be true*
  * river at seed 5 with a second S1 site built on S4’s through way: the bridgehead features … — *expected undefined to be 'bridge:8'*
  * the CITY frame with a river from the south at seed 5 (S8 left out): S4 builds two bridge … — *expected [ [ 'bridge:18', 'way:1', 'through' ] ] to deeply equal [ …(2) ]*
  * river at seed 11: S4 builds bridge:16 on a through way outside the last wall, both deck … — *expected [ [], [], [] ] to deeply equal [ [ 'bridge:19/end:0' ], [], [] ]*
  * river from the north at seed 1: the trace crosses the river and S3 commits its water gat … — *expected 0 to be greater than 0*
* `testkit layout/districts/collinear-chain.test.ts`:
  * seed 1165799859: the collinear kind is taken — S6 commits the clean outline’s perimeter — *expected [ 116, 163 ] to deeply equal [ 34, 46 ]*
  * a natural outline with two collinear vertices (seed 322): S6 commits the merged outline — *expected +0 to be 2*

**The neighbours** (`test/growth`, `test/infill`; 10 runs, seed 779804154): 100 files, 1 008 passed, 57 red. 55 stand in `reds-j3e.txt` with the same words, and none of that list's reds of these folders is missing. The other two:
`towns-flat.test.ts` 'flat 9' is LINE 3's, the seam above; `infill/plan/judge.test.ts` (that folder is not in the list) is red on the base too at this seed with the same words, for its counter wants more than ten splits and ten draws give
one, and green on the tree at full strength (`judge-10-base.log`, `judge-full.log`).
* `growth/s5ab/foot.test.ts`:
  * its ring shut, each road leaves a standing road outside and stays 45 m clear of the wall … — *expected [ { x: -13784, y: 36914 }, …(2) ] to deeply equal []*
* `growth/s5ab/growth.test.ts`:
  * the stages: walled core, walled rings, ribbon; stage 2 walled with one gate per crossing … — *expected 7 to be 8*
  * N_k ≤ c: a walled stage whose arterials already cross it as often as its gate law asks s … — *expected 1 to be 5*
  * a capped stage that still adds land runs S5b and reports the destinations no candidate w … — *expected [ Array(1) ] to deeply equal []*
* `growth/s5ab/held-coarse.test.ts`:
  * relief-60 coarse seed 197: S5 commits, every walled stage's boundary holding the wall be … — *TypeError: .toMatch() expects to receive a string, but got object*
* `growth/s5ab/held.test.ts`:
  * relief-60 default at the test size, seed 12: stage 2's edge holds stage 1's wall and kee … — *expected 0 to be greater than 0*
  * the small river frame, seed 9: stage 2's edge holds stage 1's wall and keeps off it, and … — *expected 0 to be greater than 0*
  * RIVER at the test size, seed 2: stage 2's edge holds stage 1's wall and keeps off it, an … — *expected undefined to be 15000*
* `growth/s5ab/later-bank.test.ts`:
  * the field is T's twin on the stage's own view: the same road set and 1/a, the quay its o … — *expected Float64Array[ 239099.1579495589, …(-222712.05298951967) ] to deeply equal Float64Array[ 239099.1579495589, …( …*
  * the made town: no node of the stage between the wall and the river, town at the far end … — *expected 31 to be less than or equal to 1*
  * a town with one wall: its last stage, the second, keeps off that wall's quay the same way — *expected 0 to be greater than 0.5*
  * a bridge of 310 m gives the far bank no land, and the stage names its road and its lengt … — *expected 31 to be less than or equal to 1*
  * beyond a long bridge the far bank is land where another standing bridge of 300 m or less … — *expected 0.3247595264191645 to be greater than 0.5*
  * flat CITY 1 — *expected { lattice: { …(19) }, …(4) } to be { lattice: { …(19) }, …(3) }*
  * flat CITY 2 — *expected { lattice: { …(19) }, …(4) } to be { lattice: { …(19) }, …(3) }*
  * flat CITY 3 — *expected { lattice: { …(19) }, …(4) } to be { lattice: { …(19) }, …(3) }*
  * river CITY 1 — *expected { lattice: { …(19) }, …(4) } to be { lattice: { …(19) }, …(3) }*
  * river CITY 2 — *expected { lattice: { …(19) }, …(4) } to be { lattice: { …(19) }, …(3) }*
  * river CITY 3 — *expected { lattice: { …(19) }, …(4) } to be { lattice: { …(19) }, …(3) }*
  * river CITY 4 — *expected { lattice: { …(19) }, …(4) } to be { lattice: { …(19) }, …(3) }*
  * river CITY 5 — *expected { lattice: { …(19) }, …(4) } to be { lattice: { …(19) }, …(3) }*
* `growth/s5ab/later-course.test.ts`:
  * relief-3000 at CITY, seed 8: the road that crosses it once more has no gate on this wall — *expected +0 to be 1*
  * relief-3000 at CITY, seed 1: a road runs 2.8 m along the wall into its gate, and is not … — *TypeError: Cannot read properties of undefined (reading 'held')*
  * relief-3000 at CITY, seed 29: a road the insertion laid along the wall for 11 m passes i … — *TypeError: Cannot read properties of undefined (reading 'held')*
  * two gates of one road that find the same crossing, relief-3000 at CITY, seed 11: a gate … — *expected { laid: true, why: null, …(2) } to match object { laid: false, …(1) }*
* `growth/s5ab/later-roads.test.ts`:
  * a re-draw is measured against the picks still to be laid, as against the crossings and t … — *expected [] to deeply equal [ Array(1) ]*
* `growth/s5ab/later-towns.test.ts`:
  * river CITY 9: the last edge stands more than 200 m beyond the last wall along the main r … — *expected 31740.05119718618 to be less than or equal to 30000*
  * river CITY 16 with two walls, the second 1.6 times the first and let over the river: eig … — *expected 6 to be 8*
  * the flat town that fills its frame (240 ha, 220 ha walled), seeds 1 to 30: none is refus … — *seed 1: expected [ Array(1) ] to deeply equal []*
* `growth/s5ab/q173.test.ts`:
  * relief-60 default seed 118 (was E_INVARIANT (wall, enceinte:2) branches): the boundary h … — *expected 'core' to be null*
* `growth/s5ab/shared-towns.test.ts`:
  * no place of a later road on the stretch nor within 60 m of its ends, and none of the sta … — *expected 5 to be greater than 15*
  * what its course is asked: the crossings off the stretch, the plaza alone for a core, the … — *expected '6d8109b46e7c' to be 'e28b451230a5'*
  * a town of 30 ha whose larger edge would hold far more than was asked keeps its first one … — *expected 2608901528.900622 to be less than 2498612960.603619*
* `growth/s5ab/towns-flat.test.ts`:
  * flat 9 — *expected [] to deeply equal [ 'way:19' ]*
* `growth/s5ab/towns-named.test.ts`:
  * river 8: no land of a road farther out than 1 225 m, and none short — *expected 16915010330.371056 to be greater than 17800000000*
* `growth/s5ab/towns-relief-60.test.ts`:
  * relief-60 8 — *expected 100216.47220392464 to be less than or equal to 98140.61037485817*
  * together: rows on most, five or more clusters a town, 0.05 to 0.12 of the land outside a … — *expected 9 to be 10*
* `growth/s5ab/towns-river.test.ts`:
  * river 8 — *way:165: expected 585.6325122712888 to be less than or equal to 500*
* `growth/s5cd/city.test.ts`:
  * seed 1 {"frameAreaHa":400,"walledHa":60,"rings":{"walls":2,"growth":1.6}}: streets in th … — *expected false to be true*
  * seed 2 {"frameAreaHa":400,"walledHa":60,"rings":{"walls":2,"growth":1.6}}: streets in th … — *expected false to be true*
  * seed 1 {}: streets in their stage, no wall crossed, records = arena — *expected false to be true*
* `growth/s5cd/draws.test.ts`:
  * seed 1: no stage holds a seed, so neither S5c nor S5d draws (the {S5: 1} pair's moves th … — *expected [ [ 1, +0, +0 ], [ 2, +0, +0 ], …(1) ] to deeply equal [ [ 1, +0, +0 ], [ 2, +0, +0 ], …(1) ]*
  * seed 4: no stage holds a seed, so neither S5c nor S5d draws (the {S5: 1} pair's moves th … — *expected [ [ 1, +0, +0 ], [ 2, +0, +0 ], …(1) ] to deeply equal [ [ 1, +0, +0 ], [ 2, +0, +0 ], …(1) ]*
  * seed 9: no stage holds a seed, so neither S5c nor S5d draws (the {S5: 1} pair's moves th … — *expected [ [ 1, +0, +0 ], [ 2, +0, +0 ], …(1) ] to deeply equal [ [ 1, +0, +0 ], [ 2, +0, +0 ], …(1) ]*
* `growth/s5cd/ribbon.test.ts`:
  * any other unwalled stage: T; no ribbon — *expected { lattice: { …(19) }, …(3) } to be { lattice: { …(19) }, …(3) }*
* `growth/s5cd/rim.test.ts`:
  * the trim runs on the rim's record, which holds provisional streets, each on its own one- … — *expected [ 'way:48', 'way:49', 'way:50', …(8) ] to deeply equal [ 'way:22', 'way:23', 'way:24', …(4) ]*
  * the trim cuts each at the GROWN boundary and leaves none provisional; the prune then tak … — *expected [ …(11) ] to deeply equal [ …(7) ]*
  * seed 28: way:23 — *expected [ undefined, undefined ] to deeply equal [ 59826, 9609 ]*
  * seed 54: way:23 — *expected [ undefined, undefined ] to deeply equal [ -55601, 19040 ]*
  * seed 31: 'way:55', a lane that the trim cuts to 32 cm, stays: for their length secondari … — *expected undefined to deeply equal { x: 61851, y: -7252 }*
* `growth/s5cd/seeds.test.ts`:
  * seed 2: no stage holds a seed, each for its stated reason; S5c draws nothing and grows n … — *expected 51 to be +0*
  * seed 3: no stage holds a seed, each for its stated reason; S5c draws nothing and grows n … — *expected 44 to be +0*
  * seed 6: no stage holds a seed, each for its stated reason; S5c draws nothing and grows n … — *expected 67 to be +0*
* `growth/s5cd/trim.test.ts`:
  * the site fixture at 2 000 ha / 160 ha walled, seed 5: stage 3's way:65 is final, its pru … — *expected [ 46, 15 ] to deeply equal [ 13, 11 ]*
  * the site fixture at CITY (2 500 ha / 220 ha walled), seed 8 under { S5: 1 }: stage 3's w … — *expected [ 11, 8 ] to deeply equal [ 9, 9 ]*
  * flat CITY, integrated seed 2: 'way:83' is cut at the boundary, then pruned, and nothing … — *expected 2293.1465180567866 to be close to 3013.81, received difference is 720.6634819432134, but expected 0.05*
* `infill/plan/judge.test.ts`:
  * the inscribed circle, its pole and the interior drawn; the short side; the cut's judgeme … — *split: expected 1 to be greater than 10*

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s9-1 | **`collinear-chain.test.ts` has two cases red on the base** (testkit, this item's own folder): the boundary S5 hands on is another one now (seed 1165799859: 116 points and 163 planted for 34 and 46; seed 322: no collinear vertex for two), and each case stops at that count. In the mirror, with the counts written anew, all three cases are green (`collinear-read-anew.log`): S6 takes the planted ring as before, but seed 322 then tests nothing. | The first case's counts read anew on the joined tree; for the second another seed, or an outline laid by hand that does not follow the growth. | M0 |
