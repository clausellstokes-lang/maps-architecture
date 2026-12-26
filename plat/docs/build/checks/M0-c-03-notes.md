# M0-c-03 — the checker's minor notes (lane `check/M0-c-03`, 2026-10-06), for the hardening milestone M4

These notes are minor under J180 and N-45. Each one fails safely or lies off the item's stated promises. None of them
fails the item. The blockers are in `checks/M0-c-03.md`.

1. **`report.offGate` has no positive control (mutant X29 survives).** Removing the outward part's `partLeavesWall`
   count changes nothing a test reads. The count is 0 on every fixture. The bar it reports on ("every route committed
   through its gate") is asserted directly from the arena: way–wall shared vertices equal the gate points. Harden: add a
   synthetic `routesFromSlice` case whose part meets the wall off its gate and assert `offGate` = 1. PLAUSIBLE that it
   would catch a regression; CONFIRMED that X29 survives.
2. **`stretchShared` mixes way–way braids with a way sharing a non-way ring.** On `smallSite(5)` the count is 1. The
   cause: way:4's spine leaves the plaza's attach point (3 921, 3 037) toward (3 939, 2 667), 18 cm off the plaza
   ring's side x = 3 921. Attraction lays it along that side, so the edge (3 921, 2 667)–(3 921, 3 037) carries both
   `way/way:4` and `reserved/plaza:0`, a 3.7 m run of street hugging the square. The commit is valid and no way–way
   braid exists. Harden: count only shares between way rows for the item's measure, or keep a chain's second vertex at
   least `attractCm` off the plaza ring next to its attach end. CONFIRMED (probe P11, `logs/probe2.txt`).
3. **The search band bounds the "another site" rung only as an existence check.** After an approach is given up, the
   re-solve excludes the given-up decks only. With a second in-band deck present, the search may still cross at a
   usable deck outside the band. That deck is then reported `another_site, held: true, to: null`. It needs three decks
   (one bad, one in band but unreachable or worse, one beyond the band). Harden: exclude decks beyond the band on the
   re-solve. PLAUSIBLE (read from `route.ts:331–343`, not run).
4. **`foldParallel` does not cut a loop it might splice in.** The splice `[...pts.slice(0, j), ...along,
   ...pts.slice(k + 1)]` can revisit a point when the earlier part doubles back toward the later part's kept stretch.
   `arterialGraph` cuts loops only when a junction merge happens. Not seen on the 12 CITY seeds or the 10 other sites.
   Harden: run the same repeat/loop cut on the folded route. PLAUSIBLE.
5. **The F-ROUTE rungs' path into `S4Report.rungs` from the slice is untested.** `route.test.ts` drives `routeLadder`
   directly. No slice fixture reaches the re-solve with its inward and outward masks, so `runS4`'s `rungs:
   built.rungs` handoff is untested. M0-x-05 owns the per-rung fixtures on the real stages through `runBase` (C-0085).
   PLAUSIBLE.
6. **§4.3 *Test*'s second clause, "every deck's way angle is within ± 10° of the channel normal", has no test here.**
   It is not in the item's list. The hand-built site is square to its river, so the clause holds trivially there.
   M0-e-06's river fixture is the place for it. PLAUSIBLE.
7. **Y→T is never applied on the CITY fixture.** On seeds 1–12 it was tried once (seed 1, refused by the radius check).
   The rule is exercised on synthetic graphs only (`junctions.test.ts`; mutants X07 and X36 are killed there).
   Informational. CONFIRMED (probe P7).
8. **`backbone.test.ts`'s §13.2 walk follows arena edge order, not the way's order.** A run's length is summed over
   consecutive edges in half-edge order. On seeds 1–12 this gave the same worst run as an ordered walk (probe P2), but
   a later split or re-insertion could reorder the edges and hide or invent a run. Harden: walk `wayLine(...)`.
   CONFIRMED (equal on the seeds run), PLAUSIBLE (the risk).

## The closing checker's notes (lane `check/M0-c-03-close-r1`, 2026-10-06), for M4

The blockers B-6 and B-7 are in `checks/M0-c-03.md`. The notes below are minor under N-45 and J180.

9. **The T band's edges are not pinned (mutant N04 survives).** Widening the band from 75°–105° to 70°–110°
   (`commit.ts:247`) changes no kind on CITY seeds 1–12 or `smallSite` 1–6, because none of them has a three-arm
   junction within 5° outside the band. It survives near (63/63), the seeds 4–12 probe (73/73) and related at 1 000
   (356/356). Harden: a synthetic `commitRoutes` fixture with branches at 74° and 76°, and at 104° and 106°, from a
   straight through pair, asserting Y, T, T, Y. CONFIRMED (survival), PLAUSIBLE (the fixture).
10. **A way whose first chain is not its highest, and a class run of several chains before a change, never occur on
    the honest sites (mutants N08 and N09 survive).** N08 sets a way's class to its first chain's (`commit.ts:431`).
    N09 puts the knot pair on the end of the run's first chain instead of its last (`commit.ts:448`). Both survive
    near, seeds 4–12 and related. `backbone.test.ts`'s assertions on the class and the knot vertex are general (they
    walk the chains in way order), so they would catch either mutant on an input with that shape. No such input lies
    in the 18 sites run. Harden: a synthetic `commitRoutes` fixture where two inward routes share only their gate end,
    so one way runs primary → through, with a two-chain run before the change. CONFIRMED (survival), PLAUSIBLE (the
    fixture).
11. **`stretchShared = w.count` versus `+= w.count` (mutant N12) is equivalent.** The kernel's `addWarning`
    (`kernel/src/insert/classes.ts:164`) merges a transaction's warnings by code, so the batch carries at most one
    `W_STRETCH_SHARED` entry. No test is needed.
12. **The junction kinds are read from the smoothed courses even when the batch falls back to the lattice courses.**
    `junctionKind` runs on `finalPolys`, built from `course()` (`commit.ts:400–417`), before the batch. When the kernel
    refuses the smoothed batch and the re-run on `raw` succeeds (`commit.ts:534–541`), the committed arms are the
    lattice courses, and a T or Y can disagree with the arena's arms. The fallback is rare: no run here took it. Its
    result is otherwise valid, so this is a quality shortfall that fails safely. Harden: recompute the kinds from the
    committed courses after a fallback, or report the fallback's kinds as provisional. PLAUSIBLE (read, not run).

## The closing checker's notes (lane `check/M0-c-03-close-s1`, 2026-10-09), session fix round S1 (Q24, N-54 (2)), for M4

Mutants run in this seat's own mirror `~/maps-scratch/waves/check-M0-c-03/close-s1/mut`, one at a time, `--maxWorkers=1`,
against the backbone folder (NEAR) and against the related tests that run S4 through the chain (`testkit/test/ladders/`,
`ladders/rungs-route.test.ts`, `ladders/chain.test.ts`, `layout/test/pipeline/base/run.test.ts`,
`testkit/test/edge/control.test.ts`, `PLAT_FUZZ_RUNS=1000`). "Honest seeds" means the 61 seeds of the 1 000-seed plain
small-river chain (`edgeSeed('cell/bridge×frame', 0..999)`, through S4) that fire an F-ROUTE rung or build a span.

13. **Note 3 above is closed by this round.** C-0297 (2) makes every deck beyond the band of the first deck given up
    impassable to the ladder's later searches. Mutant Z04 (that exclusion removed) is killed by `route.test.ts` 'no
    other site within the band … then unserved'. The 1 000-seed population is unchanged by it. CONFIRMED.
14. **The band is measured once, from the first deck given up (mutant Z10 survives).** A second give-up on the same
    part, for example at a second river, adds only that deck to the excluded set. The exclusions stay those of the
    first deck's band. Z10 recomputes the band about each deck given up. It changes no honest seed and survives NEAR
    and the S4 subset. §5.2 reads the band per crossing ("another crossing site on the reach within its search band"),
    so a course with two failing approaches on two reaches can lose a usable site on the second reach. Harden: a
    synthetic two-river part whose second crossing fails its approach, with a usable site within the second deck's
    band but beyond the first's, served after the fix. CONFIRMED (survival), PLAUSIBLE (the effect).
15. **The band rule's details are unpinned: Z09, Z11 and Z16 survive.** Z09 keeps every other crossing of the course,
    usable or not. Z11 makes the band's edge strict (`<` for `<=`). Z16 measures the band to a deck's end `a`
    instead of its midpoint. None of them changes an honest seed, and each needs a contrived layout: two failing
    crossings on one course, a deck midpoint exactly on the band's edge, or a deck whose end and midpoint straddle the
    edge. Harden: one synthetic fixture each. CONFIRMED (survival).
16. **The slope rung after a failed band search is unpinned: Z17 and Z18 survive.** Z17 skips the slope rung once a
    deck has been given up. Z18 keeps the given-up deck after `another_site` fails, so the rung is reported again after
    the slope rung. M0 runs with no grade limits (C-0158, C-0236 (2)), so neither path runs on an honest input. Z17
    also survives `rungs-route.test.ts` 'route/slope'. Z18's subset run was cut, and its result is not claimed.
    Harden: a synthetic part with grade limits whose given-up deck has no usable site in the band and whose relaxed
    class reaches the destination. CONFIRMED (Z17 survival; unreachable at M0 by C-0158), PLAUSIBLE (Z18).
17. **The run's report never receives S4's unserved parts or its F-ROUTE rungs.** `runS4` ignores its
    `StageContext`, and the base registration (`pipeline/base.ts` `stageS4`) writes `s4` to the model without calling
    `ctx.report.unserved` or `ctx.report.ladderUse`; only S1's river report is forwarded (`forwardRiverReport`). On seed
    3207739920 the run's `report.unserved` is `[]` and S4's `ladderUses` is `[]`, while S4's own report holds
    `unserved: ['gate:1/out']` and its three rungs (probe `zz-c03s1-report.ts`, after mirror). The outcome is reported
    and counted in S4's output in the model, which the ladder readers (`ladderReadModel`) and the tests read, so it fails
    safely. The forwarding belongs to the base registration (M0-x-04's `pipeline/base.ts`), not to M0-c-03's files; `stageS3`
    reads the same way (code read, PLAUSIBLE). Suggested handling: a fix-queue row for the session (forward
    S3's and S4's rungs and unserved parts to the run report), M4 at the latest. CONFIRMED for S4 (probe output).

## The builder's notes, consolidation round C1 (lane `build/M0-c-03-consolidate-1`, 2026-10-12): R7 of `consolidation/layout-plan.md` §1.4, §2, §3

The round changes no behaviour: the backbone adopts siting's, plane's and the kernel's helpers by path, exports
`heightsOf` file-level for R11, folds three test helpers into `test/backbone/support.ts`, and rewrites the comments that
narrated rounds. No folder index or barrel changed (`src/backbone/index.ts` and `src/index.ts` byte-identical; exported
names with their types: barrel 692, backbone index 83, identical before and after; the only new name is the
file-level `stage.ts` `heightsOf`).

**Old → new map (J263 Q8).** No file was renamed, split, merged or moved; the map is per helper.

| old (before this round) | new |
|---|---|
| `src/backbone/junctions.ts` private `PI` (3.141592653589793), `CDEG_PER_RAD` (5729.5779513082325) | `src/siting/geom.ts` `PI`, `CDEG_PER_RAD` (file-level, the same literals), imported by path |
| `src/backbone/route.ts` private `COS30` (0.8660254037844387) | `src/siting/lattice.ts` `COS30` (the same literal) |
| `src/backbone/route.ts` private `class WorkLimitReached` | `src/siting/routes.ts` `WorkLimitReached` (the bodies identical: `constructor(readonly count: number) { super('route.nodes reached'); }`, no other member) |
| `src/backbone/route.ts` private `dist(a, b)` | `src/enceinte/plane.ts` `dist` |
| `src/backbone/graph.ts` private `footDist` | `src/siting/geom.ts` `distToSegment` |
| `src/backbone/graph.ts` private `orient` and the body of `meets` | `src/siting/geom.ts` `segmentsMeet`, called by `meets`, now a two-line `Seg` adapter |
| `src/backbone/stage.ts` private `unit` | `src/enceinte/plane.ts` `unitOf` |
| `src/backbone/stage.ts` private `heightsOf` | the same function, exported file-level (R11's) |
| `src/backbone/commit.ts` the `Junction.arms` comparator `(a < b ? -1 : a > b ? 1 : 0)` | `@plat/kernel` `compareKeys` (`kernel/src/arena/keys.ts`, the same body) |
| `test/backbone/{classify,junctions,route}.test.ts` `const T = tableView()` | `test/backbone/support.ts` `T` |
| `test/backbone/{backbone,water}.test.ts` `key`, and `support.ts` `wayLine`'s inner `key` | `test/backbone/support.ts` `key` |
| `test/backbone/route.test.ts` `nearest(lattice, p)`, `span.test.ts` `nearest(points, p)` | `test/backbone/support.ts` `nearest(points, p)` (route.test passes `lattice.points`) |

**Kept, because the bodies differ** (the plan's §3 row moves only equal bodies): `FAR` ×3 (`route.test.ts` `bridge:2` at
y −40 000; `span.test.ts` `bridge:1` at y 60 000; `water.test.ts` `bridge:1` at (40 000 … 44 000, 26 000)); `SITE` ×2
(`span.test.ts` (50 000 … 54 000, 0); `water.test.ts` (44 000 … 46 000, 0)); `route` ×3 (`classify.test.ts` takes `to`
and `from`; `graph.test.ts` defaults `inward`/`primary` and ends at `gate:<id>`; `junctions.test.ts` pins its first
point `attach` and its last `gate`); `CACHE` ×2 (`support.ts` `Map<string, Run>` keyed `city:<seed>` for `cityRun`;
`span.test.ts` `Map<number, Run>` for its `riverRun`). The oracles `segDist`, `insideRing`, `segsMeet` and `angleDeg`
stay in `support.ts`, independent of the code; `runSite`, `cityRun`, `handBuildRiver` and `wayLine` stay.

**Equivalence, finding by finding.**
* 1.4.1, 1.4.2: the same literals. 1.4.3: the class bodies are identical; `solve` throws and catches inside one
  function, so `instanceof` matches the one imported class.
* 1.4.4: `distToSegment` runs the same operations in the same order (`t` through `quot(…, 'area', …)`, clamped to
  [0, 1], `fx`, `fy`, `Math.sqrt`); the guards `l2 > 0` and `len2 === 0 ? 0 :` agree on every length; the `quot` texts
  ('foot', 'segment foot') are unreachable, `l2` being an integer ≥ 1 on lattice ends (J302 Q10).
* 1.4.5: on lattice points (integers below 2²³) every difference is below 2²⁴ and every product below 2⁴⁸, so the double
  determinant of `orient` is exact and its sign is `orient2d`'s; `meets`' five clauses are `segmentsMeet`'s in the same
  order. Confirmed lattice-only: the `avoid` sides are the plaza's, wall's and water's rings (`LatticePoint[]`,
  `commit.ts` `ringSegs`), the route points `LatticePoint`s; an instrumented mirror run over the backbone folder and the
  NO-SHIFT probe saw 6 419 `meets` and 3 867 fold-distance calls, every coordinate an integer below 2²³ (0 others).
* 1.4.6: `unitOf` is `unit`'s statements; its `quot` text ('unit' for 'last edge') is unreachable behind `l < 1 → null`.
* 1.4.7: `dist`: `(a − b)²` and `(b − a)²` are the same double (IEEE subtraction is sign-symmetric); `compareKeys` is the
  comparator's body; `heightsOf` gains the `export` keyword only.

**NO-SHIFT.** The before-image is the tree at the round's start, whose owns equal M0-c-03's s2 landed record (21/21
hashes). A probe in the lane's mirror ran S4 before (the s2 owns) and after (this round's owns) on: the CITY flat
fixture seeds 1–12 and `smallSite` 1–6 (ways, junctions, bridges, report, routes, the S4 output's SHA-256 and the
arena's `arenaPrint` SHA-256), C-0076's hand-built river seeds 1–3, and the base chain through S4 (S5 idle, as
`frame.test.ts`) on M0-x-06's small river frame at seeds 1–30 and the registered 3535584350, 1192931101, 3207739920,
3418200249 (S4's output and the model root). 359 lines, byte-identical (SHA-256 8c84e01f19ea3822…). Describe/it titles:
22/61 before and after, identical.

**Refusals (J264 (5), N-58).** S4 refused 0 of 54 runs before and 0 after. One run refuses upstream of S4, identically
before and after: the base chain on the small river frame at seed 27 stops at S3 with `E_INVARIANT` (bug row
`S3@town:10bqcwtcw044g`); S4 never runs. Input LAWFUL (a registered blueprint and seed), verdict MAKE-IT-SUCCEED, owner
S3 (M0-c-01's slice, M0-c-02's `commitS3Slice`), routed to the session with its seed (N-c1b-3). F-ROUTE's `unserved`
outcomes (seed 26 and 3207739920 `gate:1/out`) are the ladder's designed rung (C-0304), not refusals; equal before
and after.

**Gates** (the tree, this round's final files): `install --frozen-lockfile` 0; `lint` 0 (eslint 1 154 files, probe-red ok, 9 whole-tree checks); `build` 0; NEAR `packages/layout/test/backbone/` 11 files 88/88 at full strength; RELATED at `PLAT_FUZZ_RUNS=1000` over `graph.ts`, `junctions.ts`, `route.ts`, `stage.ts`, `commit.ts`: 217 files, 2 628/2 628, 0 red.

**Mutants** (targeted, in the lane's mirror, `vitest run --maxWorkers=1 --bail=1 packages/layout/test/backbone/`, each
file restored and `cmp`-checked):

| id | where | the fault | result |
|---|---|---|---|
| A01 | junctions `directionCdeg` | × 0.99 | survives, before and after (N-c1b-1) |
| A02 | junctions `angleBetweenCdeg` | `CDEG_PER_RAD` ÷ 1.2 | killed (backbone 'junctions — …') |
| A03 | junctions `rotate` | π ÷ 9 000 (the rotation doubled) | survived before and after; killed by the new bound in junctions 'deflects … to just over 30°' |
| A04 | route `routeGraph` | its own cone 60° | survives, before and after (N-c1b-2) |
| X38 | siting `COS30` (now read by `routeGraph` too) | 0.5: the shared deck cone 60° | survived; killed by the new 30° assertion in route 'every edge that carries the deck meets a water face' |
| A05 | route `routeGraph` | cone 15° | killed (frame 3418200249) |
| A06 = X22 | route `solve` | `count > nodeLimit` | killed ('route.nodes reached …') |
| A07 | route `solve` | catches `RangeError` | killed (same) |
| A08 | route `solve` | `charged: e.count + 1` | killed (same) |
| A09 | graph `foldParallel` | `distToSegment(a, p.at, b)` | killed |
| A10 | graph `meets` | the adapter's x and y swapped | killed (graph 'leaves runs …') |
| A11 | graph `meets` | never met | killed (same) |
| A12 | graph `meets` | the side degenerate | killed (same) |
| A13 | stage frame stub | direction reversed | killed (backbone 'roads leaving …') |
| A14 (≈ X16) | stage frame stub | no stub | killed (backbone 'through-roads …') |
| A15 | route ladder | the band never empty | killed |
| A16 (≈ X20) | route ladder | a new crossing's band unchecked | killed |
| A17 | commit `Junction.arms` | `compareKeys` reversed | survived before and after; killed by the new order assertion in backbone 'the Way and Junction records (§2.4)' |
| X01, X02, X03, X07, X08, X23, X25, X35, X36 | graph, junctions | the first check's mutants | killed |
| N02, N14, N15, N07, N07m | commit, junctions | B-6, B-7's mutants | killed |
| Z20 | route `routeGraph` | `deckOf` on dry edges | killed (frame 3418200249) |

Three assertions were added inside existing `it`s (no title changed): the deflected angle below the minimum plus twice
`DEFLECT_MARGIN_CDEG`, each junction's arms in code-unit order, and each deck-carrying edge within 30° of the deck.

**Notes for M4 (hardening; no change here).**
* **N-c1b-1** `directionCdeg`'s scale is unpinned (A01 survives before and after). Its one reader sorts arms by it, which
  a positive scale leaves unchanged, so the code's outcome is equivalent; the exported value (§4.3's arm bearing) has no
  test. Harden: assert `directionCdeg` on the four axis directions. CONFIRMED (survival).
* **N-c1b-2** `routeGraph`'s own 30° cone is redundant with the lattice's (A04 survives before and after): a wet edge is
  passable only along a deck within 30° (siting `alongDeck`), so the backbone's check changes `deckOf` only where two
  decks within one spacing of an edge lie more than 30° apart. Harden: a two-deck synthetic lattice. CONFIRMED (survival),
  PLAUSIBLE (the case).
* **N-c1b-3** (for the session, J264) the base chain on M0-x-06's small river frame (CITY, 30 ha, 6 ha walled, the river
  from the west), S5 idle as in `frame.test.ts`, refuses at S3 with `E_INVARIANT` at seed 27 (bug row
  `S3@town:10bqcwtcw044g`), before and after this round. A lawful input: MAKE-IT-SUCCEED, S3's owners. CONFIRMED (probe).

## The closing checker's notes, consolidation round C1 (lane `check/M0-c-03-consolidate-close-1`, 2026-10-13), for M4 and the session

The verdict is in `checks/M0-c-03-c1.md` (PASS). The mutants ran in this seat's own mirrors under
`scratchpad/waves/check-M0-c-03/` (`m1` after, `m0` before), one at a time with `--maxWorkers=1 --bail=1`, against
`packages/layout/test/backbone/`. "The 55 probe runs" are `zz-c1close-probe.test.ts`'s cases:

* CITY flat 1 – 12;
* `smallSite` 1 – 6;
* the base chain through S4 on the small river frame, seeds 1 – 30 and the four registered seeds;
* `runBase` FLAT 900 / 30 ha seed 1 and RIVER 900 / 30 ha seeds 1 and 5.

Each case records the arenas' `bits` / `contentPrint`, S4's output and report, and the model and stage roots.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-c1c-1 | **The fold's nearness measure is unpinned.** Mutant R04 survives NEAR (88 / 88) on the consolidated sources and, as `footDist` → the same, on the pre-round ones. It replaces `graph.ts` `foldParallel`'s `distToSegment(p.at, a, b)` with the distance to the segment's first vertex, `a`. Under it the 55 probe runs are byte-identical. C-0236 (16) reads "within the class separation … of an earlier part", which is the distance to the part's segments. Only the fold's outcome on the CITY seeds is pinned (X23 is red), not its measure. The round did not create the gap: its change on this line is bit-identical over 400 000 cases. CONFIRMED (survival, both images; probe identity). | Add a `graph.test.ts` fold fixture whose later part runs parallel to the middle of an earlier part's long segment. The later part should be within the separation of the segment but beyond it from both of the segment's vertices, and the test asserts the fold. | M4 |
| N-c1c-2 | **`routeGraph`'s own 30° cone is redundant with the lattice's** (confirms N-c1b-2 with this seat's evidence). Mutant X38 at `route.ts:78` (`< 0.5 *`) survives NEAR before and after the round, and under it the 55 probe runs are byte-identical. A wet edge is passable only along a deck within 30° (siting `alongDeck`, the same `COS30`), and `routeGraph` skips impassable edges. So the backbone's cone matters only where two decks within one spacing of an edge lie more than 30° apart. The plan's oracle "X38 (60° deck cone) killed" names a mutant that no c-03 check record defines. In the form this round created (the shared siting `COS30` = 0.5, X38s), it is red on the new 30° assertion in `route.test.ts`. CONFIRMED (survival, probe identity); PLAUSIBLE (the two-deck case). | A synthetic lattice with two decks less than one spacing apart at more than 30° to each other. Assert `deckOf` names the deck each edge runs along. | M4 |
| N-c1c-3 | **For the session.** (a) J264 / N-58: the base chain on M0-x-06's small river frame (CITY, 30 ha, 6 ha walled, the river from the west, S5 idle) refuses at S3 at seed 27, identically before and after this round. The refusal is `E_INVARIANT` "trace: gate gate:1 is not on the committed trace at its point (§4.2 S3 (9))". The input is LAWFUL and the verdict MAKE-IT-SUCCEED, owned by S3 (M0-c-01's slice, M0-c-02's `commitS3Slice`). This independently confirms N-c1b-3. (b) The builder's L-0482 discloses one grep of `docs/PROGRESS.md` for the ruling ids J260 – J302, whose output was cut to a preview. `docs/PROGRESS.md` is on neither of rule 1's lists, and nothing from rule 2's list was read. Following `checks/M0-a-01-notes.md` N-c3c-4, this seat does not judge it a breach of the item. CONFIRMED (a: probe); PLAUSIBLE (b: the classification). | (a) a fix round for S3's owners with the seed; (b) the session decides whether ruling-log lookups are added to rule 1's read list. | session |

## Hardening round S3 (lane `build/M0-c-03-fix-s3`, 2026-10-14 and 2026-10-18): the builder's row-by-row outcome

The session's hardening round S3 of M0-c-03 (J237 (2)): the refusal census's line Q52 A / R-35 first, then the
fourteen FIX-NOW rows the inventory (`checks/hardening-inventory.md`, J355) assigns to the item. Choices row C-0403,
ledger row L-0613. The seat ran in two parts in Claude Code cloud containers: 2026-10-14 06:13 – 11:04 (the
reproduction, the fixes, the pins, the mutants, the census before and after, the NO-SHIFT probe and RELATED) and, after
its container was replaced, 2026-10-18 (the gates, the mutant table re-run, an instrumented attribution probe, e-06's
seeds, an edge sweep, RELATED again, these notes). The first part's mirror and drafts went with its container; its
numbers are quoted from its lane-events lines and marked (L 10-14). No before-image of the sources exists in the
second part (no git), so its probes ran on the round's code with each behaviour-changing branch instrumented in the
mirror (a counter where it fires); a case where none fires runs as before the round, and the first part's
byte-for-byte NO-SHIFT comparison names the same shifted cases.

**Q52 A / R-35 — FIXED (make it succeed).** All seven census seeds reproduced (L 10-14), each through the base chain
(M0-x-04's registration, S5 idle) on its fixture's frame at the fixture seed. The input is lawful, and the branching
geometry is OUR OWN INTERMEDIATE (S4's route parts), so the verdict is MAKE-IT-SUCCEED. There are two causes, both
inside c-03's owns:
* **A1, the attach end** (EP-01/S4/self-touching 4078456246, EP-01/S5a/zero-area 1104735897, EP-01/S6/zero-length
  2787492733, EP-05/S5d 1625622056; the small flat frame). The inward part leaves the plaza's attach point for a
  lattice node beyond it, and its next segment passes the attach point within `attractCm` (≤ 22 cm). §3.6 step 3's
  attraction routes that segment through the attach point, so the way meets itself there (`(way, way:n) branches`).
  The fix: `commitRoutes` cuts each spur before the graph (`withoutSpurs`). A free point is dropped when one of its
  neighbours lies within `attractCm` of its segment to the other, unless the shortcut would meet the plaza's, the
  wall's or the water's sides off its ends.
* **A2, the gate end** (EP-20/M0 1334794515, 3068986432, 3296267945; and e-06's relief-3000 seed 8 in both
  configurations, whose inward parts held 4 nodes beyond the trace). The inward part's corridor node next to its gate
  lies beyond the wall S3 committed, so its last edges ran along the wall's and the setback's lines and folded onto
  them. The fix: `routesFromSlice` holds each gate part to its side of the committed wall at its gate (`onGateSide`).
  The points next to the gate that lie on the wrong side, or on the wall, are dropped. The gate is joined to the first
  point on its side, where that segment meets the wall at the gate only.

The design text taken: §4.3 *One graph, then one smoothing* (each chain inserted once "as a spine — a mandatory chain
carrying the way role"), §3.10's role consistency (a linear role forms simple chains or rings), §4.3 *Routes* and
C-0236 (1), (9) (each gate route split at its gate into the street in and the road out). Of the brief's options the
round takes **route around**. The part is cleaned deterministically before the graph, so each way stays one simple
chain. No way is split or merged, and the Way and Junction records and the batch's form are unchanged.

The pins:
* `spines.test.ts` (new): the seven seeds through the base chain. Each asserts that S4 commits with no bug, that every
  way walks as one simple open path (`wayLine`), and that the class's precondition holds (A1: a spur at an attach point
  in S4's routes, its node absent from the graph's course; A2: a gate route's corridor node beyond the trace, no inward
  point keeping it).
* `commit.test.ts` 'a route part's spur is cut before the graph': the smallest synthetic. The attach point sits on the
  plaza's side, the first node 9 m beyond it, and the edge back passes 23 cm below it.

Both are red under QA1 / QA2 (the table below) and green after.

The census (J264, N-58):
* x-06's five class-A fixtures at 1 000 seeds each, before and after (L 10-14, mirror, W=1): class A **7 → 0**
  (EP-01/S4/self-touching 1 → 0, EP-01/S5a/zero-area 1 → 0, EP-01/S6/zero-length 1 → 0, EP-05/S5d 1 → 0, EP-20/M0
  3 → 0). Class B (M0-c-02's `layStrips`) is 2 = 2, and every other outcome of the 5 000 runs is unchanged.
* Two S4-only 300-seed sweeps (L 10-14; the line names their frames 'mid' and 'river'): S4 refusals 0 = 0, S3's 4 = 4
  on the river frame. The seeds with `offGate` > 0 went 2 → 0 ('mid') and 109 → 32 ('river').
* This part: every built edge fixture (72) at the PR size, 10 seeds each, after the round with the branches
  instrumented. Of the 720 runs, refused-lawful 0, problems 0, throws 0 (refused-safe 140, laddered 213, absorbed 257,
  left-out 20, defined 90). A branch fires on 73 of them: the report-only count (`stretchShared`) on 47, the fallback's
  kind re-read on 20, the gate-side hold on 7 and the spur cut on 1 (EP-04/S5b 3264554892); two runs fire two.
* e-06's relief-3000 fixture (bench `spikeRegistry`, S5 idle, S6 dropped; CITY seeds 1 – 8 × default and coarse): S4
  refused seed 8 before, in both configurations (L 10-14; the census's 1 of 8), and **0 of 16 after**. S3 refuses seeds 1 (`E_INVARIANT`) and
  4 (`E_SELF_INTERSECT`) in both configurations, upstream of S4. These are e-06 finding 6's S3 refusals, S3's owners'
  (M0-c-01 / M0-c-02), and are unchanged by this round. The e-06 instance is this class (A2), fixed here.

No count rose. The full x-06 bar (72 fixtures × 1 000 seeds, about 78 worker-hours at fix round 2's rate) was not run
on this 4-core machine. The scope taken is the class's five fixtures at 1 000, every fixture at 10, and RELATED's edge
suite. The whole bar is the milestone seat's (N-s3-5).

**The declared shift (rule (3)).**
* The seven census seeds now commit, where before they were refused. Their S4 output on the small flat frame
  (4078456246, 1104735897, 2787492733, 1625622056) is 4 ways each; on EP-20 (1334794515, 3068986432, 3296267945) it is
  14 ways each. Every one has `offGate` 0, `stretchShared` 0, `unsmoothed` 0 and no part unserved; the probe prints
  (SHA-256 of the way edges, the network and the report, 16 hex) are 828c24f4f2a05e30, 6f44f1e071845952,
  bd4016e0b6954544, a7d6567f277ab925, e427e9b67ddb68fe, a77ddf6ea2584941 and 4fb32e1fd08abb2a.
* Elsewhere, the first part's NO-SHIFT probe (L 10-14, before against after, 125 cases) found 101 cases byte-identical
  and 2 report-only (`stretchShared` 1 → 0 on small:5 and smallFlat:7). It found 22 arena shifts: the 7 census seeds,
  smallFlat:26 (a spur cut) and 14 gate-side repairs.
* This part's attribution probe ran on 122 cases: CITY 1 – 12, `smallSite` 1 – 6, the hand-built river 1 – 3, the
  small river frame 1 – 30 and its 4 registered seeds, the small flat frame 1 – 30 and the 4 census seeds, and EP-20
  1 – 30 and its 3. An arena-changing branch fires on exactly 22 of them: the 7 census seeds, smallFlat:26 (the spur,
  `gate:0/in`), and the gate-side hold on small river 8, 9, 14, 16, 19, 20, 21, 24, 29 and 3207739920, small flat 6, and
  EP-20 4, 12 and 29. Report-only: small:5 (1 → 0), smallFlat:7 (1 → 0) and EP-20:23 (2 → 0). The fold's loop cut, the
  per-crossing band and the fallback's kind re-read fire on none of the 122.
* On the brief's NO-SHIFT set (CITY 1 – 12, small 1 – 6, river 1 – 3, small river 1 – 30): CITY, small and river are
  identical except small:5's report count. On the small river frame, 9 seeds move by the gate-side hold (8, 9, 14, 16,
  19, 20, 21, 24, 29). Each is a seed that committed before with a part meeting the wall off its gate, now held to its
  side: the defect fixed, not a seed refused before. Seed 27 refuses at S3 before and after (N-c1b-3's).
* No golden or digest in the owns records S4's output (the backbone's tests assert properties), so none is re-recorded.

**The fourteen rows.**

| row (source note) | outcome | evidence |
|---|---|---|
| 1 (note 1) `report.offGate` positive control | PINNED | `stage.test.ts` 'counts each outward part … and each inward one': S3's committed wall scaled about its centre by 1.02 (every gate inside it: every outward part's first segment meets it off its gate) and 0.98 (every inward part's), `wallCrossings` = every main gate's `/out`, then `/in`; 0 on the wall as committed. X29 (the outward count removed) and X29i (the inward one) red. |
| 2 (note 2) `stretchShared` mixes shares with a non-way ring | FIXED | The first alternative, the count of way–way shares: the report now counts the way edges two or more ways share, read from the arena after the batch (`k.resolve` of each way's runs). The second alternative (keeping the chain's second vertex `attractCm` off the plaza ring) would move geometry §3.6's attraction lays by design. §4.3's "never braided near-duplicates" is a way–way measure. Pins: `commit.test.ts` 'counts only the shares between ways … (smallSite 5)' (precondition: an edge carries a way row and the plaza's reserved row; no edge two ways' rows; the count 0) and the positive control now asserting the count equals the shared edges. S2 (the old warning count) red. The field's meaning narrows as the row asks; its name and type are unchanged (J263 Q1). |
| 4 (note 4) the fold's splice can make a loop | FIXED | `foldParallel` cuts a loop its splice makes (the merge's `cutLoops`, when the spliced course revisits a point not in place). Pin: `graph.test.ts` 'cuts a loop the splice makes …'. F4 (no cut) red. Live on e-06's relief-3000 (seeds 2, 3, 5, 6, 7), on none of the 122 probe cases. |
| 6 (note 6) §4.3 *Test*: every deck's way within ± 10° of the channel normal | PINNED | `frame.test.ts` '<seed>: every deck's way — its span — within ± 10° of the channel normal' on x-06's small river frame (the base chain's S1 river from the west) at 22 and 3418200249. The normal is that of S1's course chord at the vertex nearest the span's midpoint, and each span is its way's one edge between the deck ends, its bridge built with that way. Not on M0-e-06's fixture, as the inventory reads: that fixture is bench code, and a layout test reads only its own package (C-0114, C-0122). The clause is the same, on the same S1 river law, at plain relief. D6 (the span's far end moved to the dry node after the run) and D6b (its near end to the node before) red there and in `span.test.ts`. |
| 8 (note 8) §13.2's walk follows arena edge order | FIXED (test) | `backbone.test.ts` `worstParallelRun` walks each way's `wayLine(...)`. Pin: 'a run is summed along the way, whatever order the arena lists its edges in' (two 10 m near runs split by a far middle, listed first, last, middle). W8b (the walk over the edge list in its order) red. W8, a flattened point-list walk, survives: its doubled-back stretch ends at the other way's end, which the measure excludes (N-s3-3). |
| 9 (note 9) the T band's edges | PINNED | `commit.test.ts` 'a branch 74° or 106° … is a Y; 76° or 104° a T': [Y, T, T, Y]. N04 (70° – 110°) red. |
| 10 (note 10) class from the first chain; knot on the run's first chain | PINNED | `commit.test.ts` 'a primary run of two chains, then a through chain …': three inward parts, the first way's chains primary, primary, through. The way is through, its profile [primary, through], and its two knots on the vertex (100 m, 0) where the class changes. N08 (the class from the first chain) and N09 (the knot pair on the run's first chain) red. The fixture shares its gate end (r1, r2) as the inventory asks, and a third part (r3) crossing r1 makes the two-chain run. |
| 12 (note 12) junction kinds from the smoothed courses after a fallback | FIXED | After the kernel refuses the smoothed batch and the lattice courses commit, the kinds are re-read from the lattice courses (`junctionsOn(raw)`). Pin: `commit.test.ts` 'junction kinds after the fallback …': a 45° branch the Y → T rule bends is a T when the smoothed batch commits, and a Y when a planted refusal of the first S4 `tx` sends it to the lattice courses (two `tx` calls). K12 (no re-read) red. Live in the edge sweep: EP-01/S4/zero-length and self-touching, 20 of 20 runs (S4's home plants a degenerate chain the smoothed batch refuses), every outcome within its home's allowed handlings. |
| 14 (note 14) the band measured once from the first deck given up | FIXED | §5.2 read per crossing: every crossing of the course whose approach cannot meet the radius is given up at once. A deck is impassable beyond the band of each deck given up so far, except the decks the course crossed with a usable approach (`route.ts` `routeLadder`). Pin: `route.test.ts` 'two rivers, both crossings failing their approach …'. The second river's usable site lies in its own crossing's band and beyond the first's; the course takes the usable site on each river, the rung `another_site` held. ZB (the band from the first deck only, Z10's form) red. It fires on none of the 122 probe cases or the 720 sweep runs. |
| 15 (note 15) Z09, Z11, Z16 | PINNED (Z11, Z16); Z09 EQUIVALENT | `route.test.ts` 'the band's edge is inclusive …' (a site exactly the band away is taken; Z11 `>=` red) and 'the band is measured between the decks' midpoints …' (Z16, the distance to the deck's end `a`, red on both). Z09 ('keep every crossing of the course passable') survives and is equivalent under the per-crossing rule. Every crossing whose approach fails is given up after the kept set is filled, so the kept set is the same on every input. No test is needed. |
| 16 (note 16) the slope rung after a failed band search | PINNED | `route.test.ts` 'after a failed band search the slope rung runs …'. The river stops short of the frame's north edge, the ground beyond its end stands 1 m higher (too steep for through at 0.01, not for primary), and the only other site lies beyond the band. The rungs are exactly another_site (held: false, 'no other site in the band'), extra_bridge (notBuilt(M1)), slope through → primary (held). Z17 (the slope rung skipped once a deck is given up) and Z18 (the given-up deck kept, so the rung is reported again) red. |
| N-c1b-1 `directionCdeg`'s scale | PINNED | `junctions.test.ts` 'is counter-clockwise from +x in cdeg …': 0, 9 000, 18 000, 27 000 on the axes, 31 500 on (1, −1). A01 (× 0.99) red. |
| N-c1b-2 / N-c1c-2 `routeGraph`'s own 30° cone | PINNED | `route.test.ts` 'two decks 10 m apart at their west ends, 45° to each other: every carried edge within 30° of its own deck', each deck carrying ≥ 2 edges. A04 (the cone 60°) red. |
| N-c1c-1 the fold's nearness measure | PINNED | `graph.test.ts` 'measures the run's nearness to the earlier part's segments, not its vertices …': a part 20 m off the middle of a 200 m segment, beyond the 40 m separation from both its ends, folds. R04 (the distance to the segment's first vertex) red. |

**Mutants** (targeted, re-run in this part in the lane's one mirror
`scratchpad/waves/selfcheck-build-M0-c-03-fix-s3`, isolation proved, each run over the backbone folder with
`--maxWorkers=1`, without `--bail` so that every red test is named, then each file restored and `cmp`-checked; the
unmutated folder 113/113). The first part's line (L 10-14) records the same kills.

| id | where | the fault | result (passed / 113, the reds) |
|---|---|---|---|
| QA1 | commit `commitRoutes` | no spur cut | 108: `spines` 4 attach-end seeds, `commit` spur synthetic |
| QA2 | stage `onGateSide` | returns the part as given | 110: `spines` 3 gate-end seeds |
| X29 | stage `routesFromSlice` | the outward part's off-gate count removed | 112: `stage` off-gate count |
| X29i | stage `routesFromSlice` | the inward part's removed | 112: same |
| S2 | commit report | `stretchShared` = the kernel's `W_STRETCH_SHARED` count | 112: `commit` smallSite 5 |
| F4 | graph `foldParallel` | no loop cut after the splice | 112: `graph` note 4 |
| D6 | stage `pointsOf` | the span's far end at the dry node after the run | 108: `frame` 22, 3418200249; `span` 1 – 3 |
| D6b | stage `pointsOf` | the span's near end at the node before | 109: `frame` 22; `span` 1 – 3 |
| W8b | test `worstParallelRun` | the walk over the arena's edge list in its order | 112: `backbone` note 8 |
| W8 | test `worstParallelRun` | the walk over the flattened edge list | survives (N-s3-3) |
| N04 | commit `junctionKind` | the T band 70° – 110° | 112: `commit` note 9 |
| N08 | commit way record | the class from the first chain | 112: `commit` note 10 |
| N09 | commit way record | the knot pair on the run's first chain | 112: same |
| K12 | commit fallback | the kinds not re-read | 112: `commit` note 12 |
| ZB | route `routeLadder` | the band from the first deck given up only | 112: `route` note 14 |
| Z09 | route `routeLadder` | every crossing kept passable | survives, equivalent (row 15) |
| Z11 | route `routeLadder` | the band's edge strict | 112: `route` note 15 (Z11) |
| Z16 | route `routeLadder` | the band to the deck's end `a` | 111: `route` note 15 (Z11, Z16) |
| Z17 | route `routeLadder` | the slope rung skipped once a deck is given up | 112: `route` note 16 |
| Z18 | route `routeLadder` | the given-up deck kept after the failed band search | 112: same |
| A01 | junctions `directionCdeg` | × 0.99 | 112: `junctions` N-c1b-1 |
| A04 | route `routeGraph` | its cone 60° | 112: `route` N-c1b-2 |
| R04 | graph `foldParallel` | the distance to the segment's first vertex | 112: `graph` N-c1c-1 |

**API (J263 Q1, Q6).** No export of `src/backbone/index.ts` or `src/index.ts` was added, removed or renamed. Both files
are byte-identical to the C1 landed record (`7d48495b…` for the folder index). `S4Report.offGate` and `stretchShared`
keep their names and types; their doc comments now say what they count. No row asks for a message change, and none
was made for one.

**Gates** (the tree, this round's final files; 2026-10-18): `install --frozen-lockfile` 0; `lint` 0 (eslint 1 162
files, 0 errors, probe-red ok, 9 whole-tree checks); `build` 0; NEAR `packages/layout/test/backbone/` 12 files 113/113 at
full strength (W=1); RELATED@1000 over `commit.ts`, `graph.ts`, `route.ts`, `stage.ts`, `types.ts` (the tree, W=1, 2026-10-18 22:49 –
2026-10-19 00:25, 5 757 s; a first attempt from 22:11 was killed by a container restart and gave no verdict): exit 0,
219 test files / 2 662 tests passed, no red (none of the J176 bench files or the known foreign reds failed), on the
final sources (SHA-256 of the nine backbone sources checked unchanged before and after the run).

**Notes for the session and M4.**
* **N-s3-1** (for S3's owners; fails safe) `offGate` stays above 0 after the gate-side hold where the committed trace
  lies far from the lattice route at the gate: 32 of 300 small-river seeds (L 10-14), small river 21 (1), and e-06's
  relief-3000 seeds 2 – 8 (4 – 6 parts each). The parts commit valid and are counted, and none is refused. The shape is
  S3's trace and S3's gate route split at different places. One fix shape is the trace's gate vertex and the route's
  split agreeing (M0-c-01 / M0-c-02); another is S4 re-solving a part's stretch beyond the corridor against the
  committed wall (a later hardening of c-03). CONFIRMED (the counts), PLAUSIBLE (the cause beyond the A2 seeds).
* **N-s3-2** (for the session) e-06's recorded summary (`summaries/M0-e-06.json`, e-06's file) is stale for S4's
  output on relief-3000. Seed 8 now commits, and seeds 2, 3, 5, 6 and 7 shift (the gate-side hold, and on 2, 3, 5, 6, 7
  the fold's loop cut). It is not edited here, and e-06's next run re-records it. Likewise x-06's EP-01/S4 outcomes
  (`testkit/src/edge/ep01.ts`) quote `stretchShared` in their rung text, which now reads the way–way count: 0 where the
  kernel's warning count read 1 – 11 (zero-area, collinear, coincident). Their handling is unchanged (absorbed), and
  x-06's summary does not record the count.
* **N-s3-3** (M4) W8 survives row 8's pin. A walk over the flattened edge list doubles back over a way's end stretch,
  and in the pin's fixture that stretch ends at the other way's end, which the measure excludes. The code walks
  `wayLine`. The note's fault (W8b) is red. A second fixture with the other way's ends far from the runs would kill W8.
  CONFIRMED (survival).
* **N-s3-4** (for the session; disclosure) In this seat's second part the seat ran four read-only git commands before
  it re-read the working rules: `git status --short`, `git log --oneline | head`, and a `git log` and `git diff --stat`
  against `23d13d5` (both refused: bad revision). The rules forbid any git command. Nothing was written, and their output
  (the tree's modified-file list and main's last five subjects) shaped no change. It is recorded in L-0613.
* **N-s3-5** (for the milestone seat) the x-06 edge bar at 1 000 seeds over all 72 fixtures was not run (scope above).

## Closing check of S3 (lane `check/M0-c-03-close-s3`, 2026-10-19), for M4 and the session

The verdict is `checks/M0-c-03-s3.md`: FAIL, on two blockers in the gate-side hold, B-N1 and B-N2, which go back to the
fix round. The rows below are this seat's non-blocking findings (ledger L-0614).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-c3-1 | **The spur cut's side guard is unpinned (QA1g survives).** QA1g drops `withoutSpurs`'s `if (!avoid.some((side) => meetsOff(a, b, side, [a, b])))`, so a spur is cut even when the shortcut meets the plaza's, the wall's or the water's sides. NEAR stays 113 / 113. It is byte-identical to the tree on NO-SHIFT's 122 cases and on e-06 relief-3000 seeds 2, 3 and 8, and no honest probe reaches it. It fails safe: a lattice course that crosses one of those sides after the fallbacks is refused `E_INVARIANT` (`commit.ts` header, `:446`). CONFIRMED (survival, the probes); PLAUSIBLE (fail-safe, by reading). | A synthetic `commitRoutes` part whose spur's shortcut would cut the plaza's corner, asserting that the point is kept | M4 |
| N-c3-2 | **`partLeavesWall` excuses every segment that meets the wall on the gate's own wall edge.** That covers a segment running along that edge, or within cm of it, from the gate. So neither the gate-side hold's guard nor `offGate` sees a gate street laid along the wall. The function predates S3 (main's text is the same). The round's hold made it live on honest seeds (B-N1: small river 9, EP-20 3068986432). CONFIRMED (the committed edges); PLAUSIBLE (the mechanism). | Close it with B-N1's fix: count a segment that overlaps, or runs within `attractCm` of, the gate's wall edge beyond the gate. If the fix round closes B-N1 another way, this row stays for M4 | with B-N1; else M4 |

## Hardening round S4 (lane `build/M0-c-03-fix-s4`, 2026-10-19 and 2026-10-20): the builder's outcome on B-N1 and B-N2

The fix round of the closing check of S3 (`checks/M0-c-03-s3.md`: FAIL on B-N1 and B-N2, both in the gate-side hold
`stage.ts` `onGateSide`). Choices row C-0404, ledger row L-0615. The seat ran in two parts. The first part ran on
2026-10-19 from 12:11 until the account's five-hour window stopped it at about 15:05 (its CHECKPOINT lines; marked
(L 10-19)): the reproduction, the fix, the pins, red-before, NO-SHIFT, the census, the sweep and e-06. Its mirror and
logs went with it. The second part ran on 2026-10-20 from 15:27 in a fresh child (J408 (3) (b)) under the CONTINUE
RULE: it read the tree's `stage.ts`, `stage.test.ts` and `spines.test.ts` whole, kept them, rebuilt the mirror, re-ran
the self-check mutants and the red-before, added one pin (below), ran the gates and RELATED, and wrote these notes. No
source file was edited in the second part. The first part's lines record no source edit after 12:24, so the census,
sweep and e-06 figures below are quoted from them (L 10-19); their logs are gone, and that identity rests on the lines
(PLAUSIBLE), while the pins below were re-run in the second part (CONFIRMED).

**B-N1 — FIXED (the hold made it; the count missed it).** Two changes, both in `stage.ts`:
* *The hold's guard.* `onGateSide` joins the gate to the first point on its side only where that segment meets the
  wall at the gate alone (`partLeavesWall`, as in S3) **and** keeps `attractCm` clear of it beyond the gate
  (`joinNearWall`, new): the far point not within `attractCm` (`TOUCH_CM` = `LATTICE.attractCm`, 26 cm) of any wall
  side, and no wall vertex farther than `attractCm` from the gate within `attractCm` of the segment. §3.6's insertion
  lands a point that near on the wall and routes a segment through every wall vertex it passes that near, so such a
  join would be laid along the wall. Otherwise the part is kept as given (the brief's second alternative: detect and
  keep, not make a new course). On small river 9 the join from the gate (15278, 2087) to the first node inside passed
  the wall vertex (11522, 1159) 15 cm off (L 10-19); it is refused now, and `gate:1/in` keeps its nodes beyond the
  wall next to the gate (… 9693,-175 → 12749,386 → 13861,2083 → 15278,2087), crossing the wall off its gate and
  counted, `offGate` 1, as before S3.
* *The count.* `report.offGate` is now the number of parts that meet the wall off their gate (`partLeavesWall` on the
  course, as before) **or** whose committed way runs along the wall: a way edge that carries the wall's row too, read
  from the arena after the batch (`partsAlongWall`; the edge matched by its id, `⌊h / 2⌋`, whichever way the way and
  the wall run it), the part being the way's first route. EP-20 3068986432's `gate:0/out` is of the second kind and
  not the hold's: its first corridor node lies 16 cm outside the wall's side, and the insertion lays the outward way
  along it (L 10-19). It commits as before and is counted now (`offGate` 0 → 1).
* N-c3-2 (the gate-edge loophole of `partLeavesWall`) is closed for both uses where it bit: the hold's join is judged
  by `joinNearWall` too, and the committed result by the arena read. `partLeavesWall` itself is unchanged.

**B-N2 — PINNED.** QA2g (the hold's `partLeavesWall` guard deleted) is red on two tests: `spines.test.ts` 'small river
1192931101: a join crossing the wall elsewhere is refused, the part kept as given and counted' (its `gate:0/in` ends
… -7669,4665 → -9873,4587 → -11202,6534 → -12082,7651, no way edge on the wall, `offGate` 1) and `stage.test.ts`
'keeps the part as given when the join meets the wall elsewhere (a dent between the gate and the point)', the
synthetic the brief offers, which `joinNearWall` does not catch (the dent's vertices lie 164 cm and more from the
join), so it holds the `partLeavesWall` guard alone.

**The pins** (`stage.test.ts` "onGateSide's hold and its guard (c-03 S3, S4)": the hold on a square wall, the dent,
a wall vertex 5.6 cm from the join against 30 cm, the far end within `attractCm` of a side; `spines.test.ts` "the gate
end's hold never lays a way along the wall uncounted": small river 9, small river 1192931101, EP-20 3068986432, and —
added in the second part — small river 36 and EP-20 121). Red before the fix: mutant G12 (the S3 code's behaviour:
no `joinNearWall` guard and `offGate` the course count only) gives 6 reds over the two files without `--bail`: small
river 9, EP-20 3068986432, small river 36, EP-20 121, the vertex-near and the end-near synthetics; green on the fix
(21 / 21 in the two files, 122 / 122 in the folder).

*Why small river 36 and EP-20 121.* Mutant A-halfedge (the arena read matching half-edges, not edges) survived the
folder: on every seed the pins named, the way runs the wall's edges in the wall's own direction. A probe in the mirror
(small river 1 – 60, small flat 1 – 60, EP-20 1 – 150; `partsAlongWall` instrumented) found ways laid along the wall at
EP-20 65 and 121 and small river 32, 36, 43 and 52, every one counted (`offGate` 1), small flat none; on small river
36 and EP-20 121 the way runs against the wall's direction and no point or segment of its course meets the wall off
its gate, so only the arena read counts it. Both are pinned; A-halfedge is red on both. Small river 27 stops at S3
(N-c1b-3's, unchanged).

**The declared shift (restated, rule (3)).**
* NO-SHIFT, the 122 cases of the S3 checker's set (L 10-19, mirror, byte-for-byte against the S3 tree): 120
  byte-identical. Small river 9 changes the arena: the hold's join is refused and `gate:1/in` is kept as given,
  crossing the wall at its gate's spike, `offGate` 0 → 1 — **not** "the defect fixed", as S3's notes called it: S3's
  hold had laid that part on the wall uncounted (B-N1), and this round returns it to the course the slice gave,
  counted. That course still crossing the wall is N-s3-1's class (S3's trace and its gate route split apart; S3's
  owners'). EP-20 3068986432 is report-only: the arena is unchanged and `offGate` 0 → 1 (the outward way on the wall,
  now counted).
* Beyond that set: the along-wall parts the probe found (EP-20 65, 121; small river 32, 36, 43, 52) are counted now;
  under G12 small river 36 and EP-20 121 report `offGate` 0 (their red above), so the S3 code left them uncounted.
* No golden or digest in the owns records S4's output, so none is re-recorded. e-06's relief-3000 S4 digests are
  unchanged against S3's (below), so N-s3-2's note on e-06's summary stands as it was.

**Refusals (J264, N-58), before (the S3 tree) → after.** Every figure is S4's lawful refusals on lawful input; no count
rose.
* x-06's five class-A fixtures × 1 000 seeds (L 10-19, mirror, W=1, 12:29 – 13:47): identical to S3's after on 5 000 /
  5 000 (handling, rung, lawful list): class A 0 = 0; class B 2 = 2 (S5 `layStrips` `E_INVARIANT` 35167633 and
  1908460072: M0-c-02's, routed, LAWFUL, MAKE-IT-SUCCEED at its owner).
* Every built edge fixture (72) × seeds 10 – 19 (L 10-19, mirror, W=1): 720 runs identical to S3's after (handling,
  rung, judge, lawful refusals 0 = 0, problems).
* e-06 relief-3000 × seeds 1 – 8 × default / coarse (L 10-19, mirror, W=1): S4 digests identical to S3's after on
  16 / 16; S4 refused 0 = 0; S3 refuses seeds 1 and 4 in both configurations, upstream, unchanged (e-06 finding 6's,
  S3's owners').
* NO-SHIFT 122: S4 refusals 0 = 0. The second part's probe (270 runs): S4 refusals 0; one S3 stop (small river 27).

**Mutants** (the second part, the lane's one mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-c-03-fix-s4`,
isolation proved, W=1, `--bail=1` over the backbone folder, each `stage.ts` restored and `cmp`-checked; the
unmutated folder green). The first part's 8 mutants (L 10-19) went with its mirror and were re-run.

| id | the fault (`stage.ts`) | result |
|---|---|---|
| G1 | `joinNearWall` guard deleted from `onGateSide` | red: `spines` small river 9 |
| G2 | `offGate` = the course count only (no arena read) | red: `spines` EP-20 3068986432 |
| G12 | both (the S3 code's behaviour) | red: 6 without bail (above) |
| QA2g | `onGateSide`'s `partLeavesWall` guard deleted (B-N2) | red: `spines` small river 1192931101; `stage` the dent (both, without bail) |
| QA2g+G1 | both guards deleted | red: `spines` small river 9 |
| J-vertex | `joinNearWall` without its wall-vertex clause | red: `spines` small river 9 |
| J-end | `joinNearWall` without its far-end clause | red: `stage` far end within `attractCm` |
| J-r1 | `joinNearWall`'s radius 1 cm | red: `stage` vertex within `attractCm` |
| J-gate | the vertex clause without the gate's own `attractCm` excluded | red: `stage` vertex within `attractCm` |
| A-halfedge | `partsAlongWall` by half-edge | survived the folder; after the pins red: `spines` small river 36, EP-20 121 |
| QA2 | `onGateSide` returns the part as given | red: `spines` EP-20 1334794515 |

**API (J263 Q1).** `src/backbone/index.ts` and `src/index.ts` unchanged. `S4Report.offGate` keeps its name and type;
its meaning widens as C-0236 (9) reads it (a part laid along the wall is a part meeting it off its gate).
`joinNearWall` and `partsAlongWall` are module-private.

**Gates** (the tree, the final files, 2026-10-20): `install --frozen-lockfile` 0; `lint` 0 (eslint 1 162 files, 0
errors, probe-red ok, 9 whole-tree checks); `build` 0 (`tsc -b` ok); NEAR `packages/layout/test/backbone/` 12 files
122 / 122 at full strength (W=1); RELATED@1000 over `commit.ts`, `graph.ts`, `route.ts`, `stage.ts`, `types.ts` (the
tree, W=1, 2026-10-20 15:54 – 17:38, 6 240 s): exit 0, 219 test files / 2 671 tests passed, no red (none of the J176
bench files or the known foreign reds failed), on the final sources (SHA-256 of the nine backbone sources checked
unchanged before and after the run).

**Notes for the session and M4.**
* **N-s4-1** (M4; fails safe) A part laid along the wall by the insertion is counted, not re-routed. C-0236 (9) reads
  "counted … and its chains fall back as in (12)", and (12)'s fallback runs before the batch on the course, which
  meets the wall at the gate only; the attraction lays it on the wall inside the batch, so no check of the course
  sees it, and a fallback after the batch would be a second batch (new machinery). The probe's rate: 6 of 270 runs
  (EP-20 2 / 150, small river 4 / 60, small flat 0 / 60). Each commits valid, every way one simple path, and counted.
  A fix shape: the validation of (12) judging a course within `attractCm` of the wall off the gate, then the
  lattice course, then the count. CONFIRMED (the counts), PLAUSIBLE (the mechanism beyond EP-20 3068986432).
* **N-s4-2** (for the session) The census, sweep and e-06 figures are quoted from the first part's CHECKPOINT lines
  (their logs went with the stopped container); no source edit is recorded after 12:24 and none was made in the
  second part. A closing checker re-measures them under its own CONFIRM.

## Hardening round S5 (lane `build/M0-c-03-fix-s5`, 2026-12-22): the builder's row-by-row outcome

The session's hardening round S5 (J237 (2), J238, J567, J820) on Q187 (b) and the closing check of S3's rows N-c3-1 and
N-c3-2. Choices row C-0554, ledger row L-0935. One Claude Code cloud container, linux:Intel(R) Xeon(R) Processor @ 2.30GHz:4cpu:16gib,
Node 24.12.0. One mirror (`selfcheck-build-M0-c-03-fix-s5`, isolation proved).

**How the towns were compared.** S1 – S3 are not touched by the round, so each town was derived once to S4's entry, S4's
whole input stashed (the slice, S3's commits, the water, the arena), and S4 run on the stash with the base's sources and
with the round's. In every stashed cell of the site bench the base S4 ran live in the pipeline too, and its record equals
the stash's (arena edges and vertices with their rows, network, gates, bridges, spines, classes, report, warnings).

| row | outcome | evidence |
|---|---|---|
| LINE 1, Q187 (b): S4 refuses a lawful town because a folded street crosses itself | **FIXED** (make it succeed; the crossing was OUR OWN INTERMEDIATE) | `graph.ts` `crossingOf` and `withoutCrossings` (one helper, exact predicates, not in the index), used by `foldParallel`; the pins and mutants below. relief-3000 seed 109 commits S4, S5 and S6 in both configurations with no bug entry. |
| LINE 1 (b): the same defect's other doors | **FIXED** at the four that can | the table below |
| LINE 2, N-c3-1: the spur cut's side guard | **PINNED** (tests only) | `commit.test.ts` 'keeps the spur point where the shortcut would cut the plaza's corner …', with its control; QA1g red there and only there. The fallbacks do not hide it: with the point kept the smoothed way leaves the attach point clear of the corner, with it dropped the lattice course itself runs 5 cm inside the plaza and is committed. |
| LINE 3, N-c3-2: `partLeavesWall`'s gate edge | **CLOSED by reading** | below; one sentence in the function's comment, no code moved |

**LINE 1, the fix.** After the splice and `cutLoops`, the course's first segment that meets an earlier one off an end they
share is found, with the last such earlier one (the innermost loop, as `cutLoops` closes the first loop it meets); the
points between the two go and the first segment's start joins the second's end, when they hold no pin and no held point
and the new join meets none of `avoid`'s sides; repeated until none is left. Where a crossing cannot be cut so, the fold
is not taken: the part stays as routed, byte for byte, and the next run is looked at. A shared end is no crossing; two
segments that run back over each other from a shared end are one (they meet off it), so the property "a way never meets
itself but at its ends" holds without a special case.

**LINE 1 (b), the doors.** The brief's `mergeShared` is no function of the head; `cutLoops`' other caller is `rewrite`,
the merge's, and that is the door read here.

| door | can it make a course cross itself? | what the round does |
|---|---|---|
| `rewrite` (the junction merge) | Yes. A merged point moves up to `junctionMergeM` (8 m), so its two segments sweep over whatever runs between it and its keeper: (6 000, 300) → the bend at (3 000, 0), its keeper (3 000, 600), the part's own first segment on y = 300 between them (`graph.test.ts` 'a merge that makes a route cross itself'). | Cut by the helper; where it cannot be cut, the merge is not made (the points of that route it would move take part in no merge, and the routes stay as given). `arterialGraph` takes the sides as an optional third argument. |
| `onGateSide` (the gate-side hold) | Yes. A stretch of the part reaching between the join and the nodes the join replaces: (9 500, 3 500) against the join (8 000, 3 000) → the gate (10 000, 5 000) (`stage.test.ts`). | Cut by the helper, its new join held to the hold's own two tests (`partLeavesWall`, `joinNearWall`); else the part is returned as given, as the hold does already. |
| `withoutSpurs` | Yes. A stretch reaching into the sliver (at most 26 cm wide) between the spur's long edge and its shortcut: (5 000, 6) (`commit.test.ts`). | Cut by the helper under the spur cut's own guard; else the part is returned as it is. The same call covers a part given with its segment from the attach point, or its stub to the frame, across its own course: these two are laid off the lattice (`routesFromSlice`). |
| the smoothing | Yes. `simplify` never does (it refuses a removal that touches the chain or changes a side), but Chaikin's corner cutting and the curvature limit know no obstacle, and `junctions.ts` `crosses` leaves the bent arm's own chain out: a held point standing in a corner is crossed by the cut corner (`commit.test.ts` 'the corner cut across a held point …'). | Validated with the others before the batch: a chain whose course crosses itself falls back to its simplified course, then to its lattice course, alone. Before, the kernel refused the batch and every chain of the town went to its lattice course. |
| the lattice-course fallback | No. A chain's lattice course is a stretch of one route part, simple after the cuts above. | the comment says so |

**The pins** and what each is red under are in the mutant table. The property (`graph.test.ts` 'any two simple lattice
courses …') draws two self-avoiding walks on a jittered hexagonal lattice, S4's courses in small, at PLAT_FUZZ_RUNS;
`simple.test.ts` 'at any seed of the small sites and frames' runs the folder's fixtures at random seeds and reads the
arena, the inserted courses and the graph's; its two relief-3000 seed 109 cells run at full strength only.

**Mutants** (the lane's mirror, W = 1, PLAT_FUZZ_RUNS=1000, seed 20261222, over `graph`, `commit` and `stage.test.ts`
without `--bail` so every red is named; each file restored from the tree and compared).

| id | the fault | red |
|---|---|---|
| C0 | `foldParallel`: the crossing cut left out (the head's code) | 6: every fold pin, seed 109's parts, the property |
| C1 | `foldParallel`: the new join not tested against `avoid` | 1: 'does not take the fold …' |
| C2 / C3 | a pin / a held point in the loop ignored | 2 / 5 |
| C4 | only the first crossing cut | 1: 'cuts two crossings of one fold' |
| C5 | a shared endpoint taken for a crossing | 24 |
| C7 / C7b | a run back over a shared end not counted / going straight on through one counted | 1 / 12 |
| C8 | after a fold not taken the next run is not looked at | 1 |
| C9 | the outermost loop cut, not the innermost | 3 |
| M1 / M2 / M3 | the merge: no cut / the crossing course kept where it cannot be cut / the new join not tested | 3 / 2 / 2 |
| M4 | `commitRoutes` hands the graph no sides | 1 |
| S1 / S3 | `withoutSpurs`: no crossing cut / a part given crossing itself left alone | 2 / 1 |
| S2 | the smoothed course's own crossing not looked for | 1 |
| O1 / O1b | `onGateSide`: the held-loop case joined all the same / no cut at all | 1 / 1 |
| O2 / O3 | `onGateSide`: the new join not tested by `joinNearWall` / by `partLeavesWall` | 1 / 1 |
| QA1g | the spur cut's side guard dropped (N-c3-1) | 1: LINE 2's pin, and only there |

No survivor.

**LINE 3, the three call sites** (N-c3-2: a segment from the gate that runs along the gate's own wall edge).
* *The hold's guard* (`onGateSide`): a join whose far end lies on the edge fails the side test (`sideOfRing` is null
  there); one that runs past the edge's other vertex meets the next wall side, which does not hold the gate; one within
  `attractCm` of the edge or of a wall vertex beyond the gate, touching neither, is refused by `joinNearWall` on the next
  line. None passes. The crossing cut's new joins are held to the same two tests.
* *The two counts* (`routesFromSlice`, inward and outward): the course's count does pass a segment within `attractCm` of
  the gate's edge, on its side of it. The report does not: §3.6's step 2 lands a point that near on the wall (held points
  too: `pinned` exempts from decimation, not from attraction) and step 3 routes a segment through a wall vertex that
  near, so the committed way carries the wall's row there, and `partsAlongWall` counts it from the arena; `offGate` is
  the union of the two. A segment that is not within `attractCm` at its far end nor of a vertex does not run along the
  wall. Measured on the stashes: the site bench's 242 cells, 3 348 route parts, 736 counted by the course, 30 gate segments within
  `attractCm` of the wall beyond the gate, of those uncounted 0; the 122 NO-SHIFT cases 954 / 4 / 1 / 0; the 180 more 1 915 / 8 / 6 / 0.
* So no segment along the gate's edge passes uncounted: the row is closed, and the function's comment says who judges it.

**The declared shift (rule (3)).** The site bench's seeds 1 – 60 in relief-60 and relief-3000, default and coarse, and relief-3000
seed 109 in both: 242 cells, S4 before and after. Four cells move, two towns; the other 238 are identical (arena and record).
A second run of the round's S4 with every cut printed: `withoutCrossings` finds a crossing in those four cells and in no
other, always from `foldParallel`, and every one is cut (no fold was given up, and the merge, the hold and the spur cut met none).
* relief-3000 seed 109, default and coarse: refused at S4 before (`(way, way:13) branches`); after, `gate:6/in`'s fold is cut
  at the brief's crossing (the points (-10823,32321) and (-13899,32039) go) and S4, S5 and S6 commit.
* relief-3000 seed 18, default and coarse: `gate:2/in`'s fold crossed its kept course, (-2193,16963) → (-5470,17216)
  against (-3319,19269) → (-6052,15440); the two points between go. It committed before: `gate:2/in` and `gate:5/in`
  each crossed themselves once in the graph and the smoothing hid it. Chains, ways, folds and `offGate` are as before; the
  arena and the courses move. S4, S5 and S6 commit after the round in both configurations, with no refusal and no bug
  entry (a scratch copy of `simple.test.ts`' cell at seed 18).
* NO-SHIFT, the item's 122 cases (CITY 1 – 12, `smallSite` 1 – 6, the hand-built river 1 – 3, the small river frame 1 – 30
  and its 4 registered seeds, the small flat frame 1 – 30 and the 4 census seeds, EP-20 1 – 30 and its 3): 122 / 122 identical. Beyond it,
  small river 31 – 60, small flat 31 – 60 and EP-20 31 – 150 (180 cases): all identical.
* No golden or digest in the owns records S4's output; none re-recorded.

**The refusal census (J264, N-58).**

| family | S4 refusals before | after | input kind, verdict |
|---|---|---|---|
| the site bench's 242 cells | 2 (relief-3000 seed 109, both configurations) | 0 | LAWFUL town, the crossing OUR OWN INTERMEDIATE: MAKE-IT-SUCCEED, done |
| the 122 NO-SHIFT cases | 0 | 0 | – |
| the 180 further small-frame cases | 0 | 0 | – |
| x-06's class-A fixtures `EP-01/S4/self-touching`, `EP-01/S5a/zero-area`, `EP-01/S6/zero-length`, `EP-05/S5d`, `EP-20/M0`, 1 000 seeds each | as after (below) | 0 of lawful input, 0 throws, 0 problems | `EP-01/S5a/zero-area` is refused by design at all 1 000 (`refused-safe`: UNLAWFUL input, REFUSE; unchanged) |

For x-06 the round's sources ran with a counter in `crossingOf`, to be run again with the cut switched off wherever a
crossing was found; none was found in the 5 000 runs, so nothing was run twice, and "before" there is by that argument, not by a run of
the base. The counter is live: each fixture calls it (8 – 29 calls a run), and on seed 109's stash it counts one crossing,
S4 committing with the cut and refusing with `(way, way:13) branches` with it switched off.

**API (J263 Q1).** `src/backbone/index.ts` and `types.ts` are unchanged. `arterialGraph` gains an optional third argument
(`avoid`, default none). `crossingOf` and `withoutCrossings` are exported from `graph.ts` for `commit.ts` and `stage.ts`,
not from the index. No message text changed.

**Gates** (the tree, the final files): `install --frozen-lockfile` 0; `lint` 0 (probe-red ok, 9 whole-tree checks); `build` 0; NEAR
`packages/layout/test/backbone/` at full strength: 13 files, 141 / 141 (`simple.test.ts` cell by cell, its two seed 109 cells 234 s and 214 s); RELATED@1000 over `graph.ts`, `commit.ts`, `stage.ts`
(PLAT_FUZZ_SEED=20261222, chunks of 12 files): 280 files, 3 506 passed, 1 failed. The red is `bench/test/site/summary.test.ts`' canary (relief-60 coarse seed 46), on the
brief's declared list (J772 (7)) and not re-run on the base; S4's record of that very cell is identical before and after this round. The tests that read sources from disk (J812): 13 files, 164 / 164.

**Notes for the session and M4.**
* **N-s5-1** (M4; fails safe) The cut is exact: a fold's join that passes a kept point or segment within `attractCm`
  without meeting it is not seen, and §3.6's attraction would lay the way onto itself there (the kernel refuses such a
  way, typed). Not met: S4 refuses none of the towns above after the round. PLAUSIBLE (by reading).
* **N-s5-2** (M4) `cutLoops`, unlike the new cut, does not look for a pin or a held point in the loop it cuts. A
  constructed pair loses one (an earlier part passing through a later part's own held node or gate; the property's
  generator met it, and the property asserts the pins on the courses that share the attach point alone). In the 6 217 route
  parts of the stashed towns none was lost to it (six held points were dropped, each by the spur cut). CONFIRMED (the
  construction), and unchanged by this round.
* **N-s5-3** (for the session's ruling) A merge not made because its crossing cannot be cut is listed neither in the
  report's `merges` nor in `keptApart`, whose `why` knows `both_pinned` and `gate` only; a third value is a change of the
  report's format, so it is documented on `arterialGraph` and left. No town above meets the case.
* **N-s5-4** (for the session) M0-e-06's summary is stale for the site-bench towns named under the declared shift; its
  next run re-records them (J772 (7): not edited here).
## Closing check of S5 (lane `check/M0-c-03-close-s5`, 2026-12-22 and 2026-12-23), for M4 and the session

The verdict is `checks/M0-c-03-s5.md` (PASS). The rows below are this lane's non-blocking findings (its mutants in its own
mirror `/home/user/maps-scratch/waves/check-M0-c-03/s5`, PLAT_FUZZ_RUNS=1000, PLAT_FUZZ_SEED=20261223; ledger row in
`CLEAN-ROOM.md`).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s5c-1 | **The spur door's crossing cut has an unpinned guard (M12 survives).** M12 replaces the `clear` that `withoutSpurs` hands `withoutCrossings` by `() => true`, so the cut is made even where its new join meets the plaza's, the wall's or the water's side. `graph`, `commit`, `stage` and `simple.test.ts` stay 42 / 42. The fold's, the merge's and the hold's guards are each pinned (M02, M23, M14a, M14b red). No honest town reaches it: the base / head twin of S4 is equal on every census cell that is no fold mover (538 of 542), and on the two movers (relief-3000 seeds 109 and 18) every cut is called from `foldParallel`. CONFIRMED (survival, the census); PLAUSIBLE (that a crossing join can be built: LINE 2's corner under `poked()`'s sliver). | A synthetic `commitRoutes` part as `commit.test.ts` 'a shortcut that crosses the part's own course is cut there' with the plaza's corner across the new join (the part kept as given), and its control | M4 |
| N-s5c-2 | **A deck span's index after a cut before it is unpinned (M21, M22 survive).** M21 keeps `withoutSpurs`' spans at their old indices after a cut, M22 does the same in `onGateSide`; `graph`, `commit`, `stage`, `simple`, `water`, `span`, `spines` and `backbone.test.ts` stay 99 / 99. `stage.test.ts`' span case has its span BEFORE the loop, where the index does not move. The head's `indexOf` is right and the base's index map was as unpinned: no defect, the round rewrote both lines. CONFIRMED (survival); PLAUSIBLE (correct, by reading). | An outward part with a deck span after a hold at its gate, and a part with a span after a spur: the span's `at` moves down by the points cut | M4 |
| N-s5c-3 | **`rewrite`'s `moved` is unpinned (M24 survives).** M24 hands every route to the cut, moved by the merge or not. With it a route that already crosses itself where the crossing cannot be cut (a part `withoutSpurs` returned as given) would be refused on every pass while adding nothing to `alone`: `arterialGraph`'s retry loop would not end. On the head such a route is never handed to the cut, and each failing pass adds a moved node, so the loop ends. No test holds either. CONFIRMED (survival); PLAUSIBLE (termination, by reading). | A graph test with a merge beside an unmoved route that crosses itself at a held point: the merge is made, the route as given, the call returns | M4 |
| N-s5c-4 | **The builder's ledger row L-0935 discloses one read-only `git status --short`** by the lane's second seat, against the no-git rule; nothing was changed by it, and nothing it lists lies outside rule 1 of the clean room. Not a clean-room breach by this seat's reading (a working-rule slip, disclosed). | The session's ruling | the session |
| N-s5c-5 | **relief-3000 seed 109, now reaching S6, fails the bench's `countLaw`, `gateWards` and `corpus` bars** in both configurations (countLaw off by 83, 121 district faces with 10 roof downgrades: 3 `notSimple`, 7 `sharpCorner`). Seed 18 fails the same three bars on the base and on the head alike, so it is the family's state on relief-3000 (M0-e-06's bars, the districts' items'), not the round's; before the round seed 109 left them unobserved. CONFIRMED (the bench's own harness in this seat's mirrors, `--seeds 1 --first 109 / 18 --fixture relief-3000 --config both`). | M0-e-06's next summary run re-records the town (the builder's N-s5-4); the bars' owners read it there | the session |
| N-s5c-6 | **`simple.test.ts`' coarse cell is not the bench's whole coarse configuration**: it registers the coarse RiverStrategy and runs the base's S6, where the bench's `coarse` also switches S6's second half (`composedS6Run(true)`, `fieldsCoarsen`). S4's input is the same either way, and the bench's own harness commits S6 on seed 109 coarse. A tightening of the claim "in both configurations", not a gap in the fix. CONFIRMED (the test's text, the bench's run). | Say so in the test's header, or compose S6 as the bench does when the layout package may read it | M4 |
| N-s5c-7 | **RELATED@1000's three reds at PLAT_FUZZ_SEED=20261223, all on the head's declared list, none the round's.** (1) `bench/test/site/summary.test.ts`' canary: 'relief-60 coarse seed 46 moved: re-run the summary (Q36)', derived digest `4c9647bf…` against the summary's `eb2046dd…` — the SAME red with the same derived digest on the round's base (this lane's `mirror-base`), and the canary's town is equal on the base / head twin of S4: the summary was stale before the round (J772 (7)). (2) `bench/test/timing-phase/script.test.ts`' real-detector case named another worker of its chunk ('MainThread … at ≥ 10 % CPU'); alone at one worker and the same seed 19 / 19 (Q209's load flake). (3) `bench/test/ladder-coverage/entry.test.ts`' summary-path assertion, red from a mirror only (the path holds no `/plat/`). CONFIRMED (the three runs and the two re-runs). | (1) M0-e-06's next summary run; (2) M0-t-00 S2, in flight; (3) none | the session |

## Hardening round S6 (lane `build/M0-c-03-fix-s6`, 2026-12-23): the builder's row-by-row outcome

The session's hardening round S6 (J237 (2), J238, J567, J858, J859) on rows Q275 and Q274 (a) to (e). Choices row C-0578,
ledger row L-1004. One Claude Code cloud container, linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0. The change
is the round's prototype (`docs/validation/spec-c03-s6-2026-12-23/prototype.patch`), read whole against the entry before it was
taken; nothing of it was altered. Every figure below was measured by this seat on its own base, the head that holds the wall group's
two seams, unless it says otherwise.

| row | outcome | evidence |
|---|---|---|
| LINE 1, Q275: the first wall's water gates lose their records at S4 | **FIXED** | `stage.ts`: `runS4` hands `commitRoutes` the whole of `input.commit.gates`; three comments. Pins: `stage.test.ts` "hands on every gate of S3's commit …", `frame.test.ts` seed 6, and the loan `test/enceinte/bend.test.ts`. |
| LINE 2, Q274 (a), N-s5-2: a cut loop loses a pin or a held point | **FIXED** | `graph.ts` `cutLoops`: null where a point between the two visits is kept (`isKept`, read by `withoutCrossings` too); the first visit takes the second's pin or hold unless it has a pin. `rewrite` gives no unmoved route up. |
| LINE 3, Q274 (b), N-s5-1: a street that passes itself within `attractCm` | **FIXED** (make it succeed; OUR OWN INTERMEDIATE) | `graph.ts` `laidPoints`, `passNear`, `crossingOf`, `coursesMeet`, `withoutCrossings`' third and fourth arguments; `commit.ts` (the ways' block moved up, the check of two chains, the spur cut's two readings); `stage.ts` (the hold's course as given). |
| LINE 4, Q274 (c), N-s5c-1 to N-s5c-3: three guards without a test | **PINNED** (tests only) | four pins: M12 and M21 in `commit.test.ts`, M22 in `stage.test.ts`, M24 in `graph.test.ts`. |
| LINE 5, Q274 (d), N-s5-3: a merge left out stands in no list | **FIXED** | `JunctionKeptApart.why` gains 'crossing'; `mergePlan` lists such a pair after the two older reasons. |
| LINE 6, Q274 (e), N-s5c-6: the coarse cell's header | **DONE** (text only) | `simple.test.ts`. |

**The pins on the base.** The new tests over the base's four sources (PLAT_FUZZ_RUNS=1000, seed 20261223): 24 red, 61 green. Red are all the pins
the entry names red; green there, as it says, are LINE 4's M12, M21 and M22, and the street with a held spur of its own, folded and merged beside it.
`bend.test.ts` is red there too, with the list of two gates.

**Mutants** (the lane's mirrors, each file restored from the tree and compared; `graph`, `commit` and `stage.test.ts`, for LINE 1 `frame` and
`bend.test.ts` as well; one worker, PLAT_FUZZ_RUNS=1000, seed 20261223, no `--bail`; the control without a mutant green, 64 / 64).

| the fault | red |
|---|---|
| LINE 1: the filter back / the others before the main ones / in the reverse order / a gate no node carries dropped / such a gate given a way | 3 / 3 / 3 / 3 / 2 |
| LINE 2: the condition removed / pins only / held points only | 5 / 5 / 3 |
| the second visit carries nothing / its pin only / it takes the place of the first visit's own pin | 4 / 4 / 1 |
| an unmoved route cut without the condition / given up | 1 / does not end (killed at 75 s, no worker left) |
| LINE 3: the reach at 25 / at 27 cm | 7 / 9 |
| the exact test for two segments apart / for two that share an end / the segments' boxes without the reach | 9 / 3 / 3 |
| a short segment read as a segment / the unpinned point kept / the ends not pinned / a part's held points not pinned | 3 / 2 / 2 / 1 |
| the loop from the first point of a short stretch / to the first point of one | 1 / 1 |
| the course as given left out at the fold / the merge / the hold; passed over where only one segment was given | 1 / 1 / 1; 14 |
| one smoothed chain read exactly / two read exactly / two not read / the chains' boxes without the reach | 3 / 3 / 3 / 1 |
| any point in common taken for a shared end, in one course / between two | 1 / 1 |
| two chains of one way at 26 cm / that reach asked of all / two ways of one street as one / none as one / the points in the shared end counted | 2 / 1 / 1 / 1 / 4 |
| the junctions left out at the merge / the fold / the spur cut; no second reading at the spur cut | 2 / 1 / 1; 1 |
| the stretch's first end left out / its last / the junction's reach at 26 cm / its points read as the earlier only / as the later only | 1 / 1 / 4 / 1 / 3 |
| LINE 4: M12 / M21 / M22 / M24 | 2 / 1 / 1 / does not end (killed at 75 s) |
| LINE 5: the pair unlisted / listed 'both_pinned' / a gate near it listed 'crossing' | 6 / 6 / 1 |

54 mutants, no survivor.

**The towns.** `towns.mts` on the base and on the tree, the 459 towns of its header, through S4: 456 have the same roots, level
digests, refusals, bugs and main gates. Three move, all relief-3000 at 900 ha, all for LINE 3's defect:

| town | S4, base to tree | S5, base to tree | the street read as meeting itself | chains unsmoothed |
|---|---|---|---|---|
| seed 6 | a692cd85e521 to fea173beb70d | ada81f74eb33 to 06e7832cc629 | `gate:1/in`: smoothed (-725, -4213) (-218, -4194) (-415, -4225), the third point beside the first segment; the first batch was refused | 7 of 7 to 2 |
| seed 41 | 6f4b4fb66d71 to 92cdc6df4d01 | 8fc8b19bf85d to 25c74cdceeb4 | `gate:1/in`: (-3970, -616) (-4301, -142) (-4268, -191) (-3979, -605), back over its first point, smoothed and simplified | 3 of 11 to 4 |
| seed 91 | d58472c1cd8d to 5d064191fd77 | refused before and after | `gate:0/in`: (3832, -2082) (3905, -1987) (3752, -2213) (3400, -2728), the same | 1 of 7 to 2 |

No other town moves. No merge was given up in any (no pair 'crossing').

**The list of records.** 27 of the 459 towns have a first wall that crosses the river (small river 10, relief-60 6, river 900 ha 4,
river from the north 4, river at CITY 3). In each of them the run's `gates` and the list inside the record `s4` gain that wall's water gates, after the main ones,
and nothing else of the run moves; on the base each of these walls names gates without a record, on the tree none does.
Twenty-two towns derived through S5 on both sides (the three movers; river 900 ha 2, 5, 17, 22; the ten small river frames; river at CITY 303 and 307; flat 900 ha 1;
north 900 ha 1; relief-60 900 ha 2): the nineteen that are no movers have equal roots and level digests at S5 too, and the seventeen of them whose first wall crosses the river
show the first wall's `w0` and `w1` in the list (before the second wall's `w2` and `w3` where a second wall stands), each gate a wall names with its record. Four are refused at S5
with the same words on both sides, over the second wall and not this round's: relief-3000 seed 91 ('band: the inserted trace departs …') and the small frames 6, 22 and 49 (F-WALL, M1's rungs).
Row Q275 says that the model's digest moves with the list. At M0 it does not: every stage root and the run's root are read from
the arenas alone, and no stage puts a record into `ModelDigest`.

**The refusal census (J264, N-58).** S4 over the 459 towns: 0 before, 0 after, no bug entry on either side; first batches the kernel
refused 1 before (seed 6), 0 after. Constructed streets, handed to `commitRoutes` by a generator of this seat's own (two or three walks on a jittered lattice
of 25 m, some points held):

| 2 000 towns each | first batch refused, base / tree | the town refused, base / tree |
|---|---|---|
| plain streets | 23 / 0 | 0 / 0 |
| the first street led back to a held point 20 to 45 cm beside a point of its own, a road ending there | 1 398 / 1 187 | 1 376 / 1 187 |

In the second kind 299 towns of the base's refusals commit and 110 that the base committed are refused (N-s6-1).

**Gates** (the tree, the final files): `install --frozen-lockfile` 0; `lint` 0 (probe-red ok, 9 whole-tree checks); `build` 0. NEAR, `packages/layout/test/backbone/`
and `bend.test.ts` at full strength: 14 files, 179 / 179. RELATED@1000 over `graph.ts`, `commit.ts`, `stage.ts` and `types.ts` (PLAT_FUZZ_SEED=20261223, 26 chunks of 12 files):
306 files, 3 895 passed, 3 failed. The three stand on the brief's declared list, and each was run on the round's base too, with the same values there:
`bench/test/site/summary.test.ts`' canary (J772 (7); relief-60 coarse seed 46, derived digest 50a5ae29… on both sides) and two of `test/growth/s5cd/trim.test.ts`, 'the trim on the runs
the closing check met' (Q296; seed 5: 14 trims and 11 prunes on both sides; CITY seed 8: 8 and 6 on both). The 17 files that read sources from disk (J812): 210 / 210.
The content scan: 0 unreviewed.

**Notes for the session and M4.**
* **N-s6-1** (M4; fails safe, typed) *Constructed streets that the base commits and the tree refuses.* Of the 2 000 constructed towns above,
  110: in 45 the base had cut a pin or a held point out of a street to get there (LINE 2's defect, so the refusal is the ruled outcome). In 65 it had not: in
  58 of these the spur cut leaves a part as given that the base's cut mended, in three it cuts more, in four it does the same and a fold is not
  taken. Read through in seed 97 of the generator, one of the 58: the course (-4501, 4927) held, (-3459, 6632), … (-255, 4200), (-3484, 6647) held, (1116, 2094)
  held crosses itself outright, and S5's exact reading cut that loop and was done; the reading within 26 cm finds the smaller loop back to (-3459, 6632) first, cuts it, and then
  stands before a loop that holds the held point, so `withoutSpurs` returns the part as given, the crossing with it. The way out would be the next larger
  loop where the innermost cannot go, or a third, exact reading at the spur cut. Not built: the entry fixes the pair and the cut, and no town meets it (none
  of the 459 is refused; in the 176 towns of N-s6-2 `withoutCrossings` gave no part up). CONFIRMED (the runs, seed 97's reading); PLAUSIBLE (the way out).
* **N-s6-2** (M4; not met) *A smoothed chain is read with its two ends pinned, the insertion pins its held points as well.* `opsFor` lists every held point that is
  still on the course; `crossingOf(course(i))` and `coursesMeet` pin the ends only, as the entry says. The two differ where a point of the smoothed course
  stands within 26 cm BEFORE a held one. Read in 176 of the towns, 912 chains with 3 725 held points inside: none stands so, and no answer differs. CONFIRMED (the count).
* **N-s6-3** (the session; M0-e-06) Three comments of the site bench are untrue now and were left alone, as the entry says: the doc of `waterGateReceipt`
  (`bench/src/site/receipts.ts`) and two in `bench/test/site/spike.test.ts` ("S4's gates … hold the main gates only", "S5's gates hold no
  stage-1 water gate"). No number changes there. For M0-e-06's last round, which runs the summary anyway.
* **N-s6-4** (the session; M0-c-04) `roadFault` (`growth/mainRoads.ts`) reads a later main road against itself exactly, and S5b has no second try: LINE 3's gap,
  not met. That file was not touched; `crossingOf` can be taken from `backbone/graph.ts` by path.
* **N-s6-5** (the session; row Q301) Two main streets that cross off the lattice with no junction there: the entry's own finding, the same before and
  after this round, left alone.
* **N-s6-6** (the session) The loan `packages/layout/test/enceinte/bend.test.ts` (one expectation, its comment, one added check) lies outside this item's
  owns: `landed` refuses it here, so the managing session writes M0-c-02's record at the landing.

## Closing check of S6 (lane `check/M0-c-03-close-s6`, 2026-12-25), for M4 and the session

The verdict is `checks/M0-c-03-s6.md` (PASS). The rows below are this lane's non-blocking findings (its mutants, census and
made towns in its own scratch `/home/user/maps-scratch/waves/check-M0-c-03/s6`, PLAT_FUZZ_RUNS=1000, PLAT_FUZZ_SEED=20261225;
ledger row in `CLEAN-ROOM.md`). 56 mutants of its own, no survivor.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s6c-1 | **N-s6-1 measured on another generator, and read town by town.** 6 000 made towns to `commitRoutes`: one simple street on a 25 m lattice, one later inner point moved to stand 20 to 45 cm beside an earlier point of the street (held in half of the towns), in half a road ending on that earlier point. Refused: base 789, tree 351; a second batch after a refused first: base 94, tree 0; 515 of the base's refusals commit on the tree. **77 towns that the base commits are refused on the tree** ('(way, way:0) branches …; on the lattice courses too'), every one with the moved point HELD and more than 26 cm from the earlier point. Read in seeds 89 and 379: the reading within 26 cm cuts the loop back to the earlier point; the street then runs earlier point, held point, and on past the earlier point within `attractCm` (11 cm and 0.7 cm); that loop of two points holds the held point, `withoutCrossings` answers null in both readings of the spur cut, and `withoutSpurs` returns the part as given, the first loop with it. The base's exact reading made the one cut, and its smoothing then happened to round the earlier point away. Of the 77 the base's town was right in 44; in 27 its way did not pass the held point; in 4 its cut had taken the junction out of the street, so that the road ended 26 to 45 cm beside it (seed 35); in 2 its way began at the hook's tip (seed 1864). MADE input; fails safe, typed; S4 refuses 0 of the 459 towns of the census before and after. CONFIRMED (the counts, the six towns read). | With N-s6-1. Where the spur cut's last loop is the unpinned point and the held point beside it, let the held point take the unpinned point's place when no other part ends there (as `laidPoints` reads it within 26 cm), or keep the cuts already made instead of the part as given; PLAUSIBLE, not tried. Verdict by N-58: MAKE-IT-SUCCEED. | M4 |
| N-s6c-2 | **A pin of one street within `attractCm` of ANOTHER street's segment is laid onto that street, and nothing reports it.** In 4 of the 6 000 towns above (seeds 444, 1698, 5997, 4423) the road passes the street's gate, or the attach point, at 13 to 25 cm. Both chains fall back to their lattice courses (they meet on every course they have), the kernel takes the batch, and the way ends on the road beside its pin: seed 444, `way:0` ends at (-15000, 2513) for the gate at (-15000, 2500); seed 5997, `way:0` begins at (7, 4) on the road for the attach point (0, 0). No junction is written there. The same on the base in the three towns it commits (it refuses 4423 for LINE 3's reason). MADE input: the road passes the pin by chance. The near relative of N-s6-5 / Q301 (two streets that meet off the lattice with no junction). CONFIRMED (three of the towns read on the tree, the rows of all four on both sides). | With Q301's round: two chains of two ways that still meet on their lattice courses are given their junction or are reported, never taken silently. | M4 (with Q301) |

## Hardening round S7 (lane `build/M0-c-03-fix-s7`, 2026-12-25): the builder's line-by-line outcome

The session's round on what S4 does with S3's courses, the fourth link of the chain that lands as one piece (J848, J878). Choices row C-0605, ledger
row L-1108. Built on M0-c-01 S11's tree, which is "the base" below. One container, linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0.
Sources read beyond the design, all named by the brief: `C/README.md`, `design-sentences.json` and `M/fork-clean.diff` of
`docs/validation/spec-river-towns-2026-12-23/`. Mutants ran only in the lane's mirror; probes, logs and stores: `/home/user/maps-scratch/waves/build-M0-c-03-s7/`.

| line | outcome | where |
|---|---|---|
| 1: a through-road that ends less than 1 m from the map's edge | **FIXED** (declared shift), PINNED | `stage.ts` `frameEnd` and its call |
| 2: a road S4 solves again keeps its own end at the frame | **FIXED** (declared shift), PINNED | `stage.ts` `outwardCourse`, `rimByGround`, `S4Output.outward`; `types.ts` `RouteRung.target` |
| 3: a fork less than 1 m from a gate is the gate | **FIXED** (no town of this base has one), PINNED | `graph.ts` `mergePlan`, `GATE_FORK_CM`; the comment on `JunctionKeptApart` |
| 4: a road that has come to the map's edge leaves the map there (second leg of the lane) | **FIXED** (declared shift), PINNED | `stage.ts` `frameEnds`, `toEdge`, `cutAtEdge`, `rimByGround`'s question; the last subsection |

`commit.ts`, `route.ts` and the folder's index are as they were.

### LINE 1

* A node outside the frame goes to its foot on that side, however far out it lies; one inside takes the frame point's place where that is nearer than 100 cm in both axes.
  Where the way there would cross water the road ends at its node, as C-0250 has it. Read into the line: the new last segment, from the node before, is asked about water
  as well, off a deck end where that node is one. Rounding could lay it on a shore the two pieces clear, and the whole part would then be `unserved`.
* **Measured** (1 493 towns, below; road ends less than 1 m from the edge, base → tree): 93 → 0 of 4 078 (flat CITY 27 of 490, river CITY 8 of 160). **None lies beyond the edge on this base:**
  the 4 and 21 the line counts are gone with M0-c-01 S11, so that half stands on the made route and the unit case alone.

### LINE 2

* The three targets in turn; a target that serves the road writes its rungs after those on the way to its own end, each with `target` 'bank' or 'rim'. Where none does the record is
  as before, its last word `unserved`. The way to the 'bank' node is searched over no deck at all.
* **Read into the line:** a search cut at route.nodes ends the ladder at once, `work_cut` then `unserved` (C-0085), with no second target. The class grade limit is no part of "what
  the ground reaches"; the ladder's slope rung runs on each target.
* `S4Output.outward` holds a row for each gate whose outward part S4 committed: a part left out (`unserved`) has none.
* **Measured** (tree): 130 roads are solved again; 29 end at their own node and 101 at the bank's; no town of the families takes the third target. 115 roads end elsewhere than on the base.
  Within 5 degrees of due east or west, of the roads solved again, base → tree: river CITY 3 → 0 of 12, relief-60 2 → 2 of 14, river at the test size 14 → 7 of 67, relief-60 at the test size 4 → 2 of 10.
  River CITY 9: `gate:1/out` ended at 268 degrees and ends at 248; its own end stands across the river at 192.

### LINE 3

* As the working form has it, with the test of `alone` for both of the pair. The merge is by the pair's own distance and takes the fork's root with it.
* The count of forks under 1 m from a gate over the 1 493 towns: 0 before and after, as the line says. The merges are the same number in every family.

### Mutants (each file restored from the tree and compared; `--bail=1`, one worker)

| id | the fault | red in |
|---|---|---|
| A1, A2, A3 | the node's place kept; the frame point pushed as a second point; the water rule dropped | outward |
| A4, A5, A6, A7 | the bound at 1 m inclusive; no foot for a node beyond the line; one axis enough; the new last segment not asked about water | outward |
| B1 | all rim nodes first (the base) | outward |
| B2, B3, B13, B14 | the nearest rim node, not asked whether it is reached; decks open in that question; nearest to the start; closed edges open | outward |
| B4, B5 | the recorded nodes S3's; without the node inside the edge | outward |
| B6 | decks open in the search for the bank's node | outward |
| B7, B8, B9, B10 | the target not said; no third target; `unserved` left in a served road's record; a cut search goes on | outward |
| B11, B12 | the mask not read; the higher index of a tie | outward |
| C1, C2, C3, C4 | the gate merged into the fork; two pins merged; the bound at 8 m; a merge not recorded | graph, commit |
| C5, C9 | the test of `alone` left out; asked of one of the two | does not return (killed at 150 s) |
| C6, C7 | the bound inclusive; no merge (the base) | graph, commit |
| C8, C10 | the pair's own node moved and not its root; the roots' distance read | graph |

31 mutants, 31 red. Two more on the pins of C-0250 as mended: the corridor left open to a new search, and the water rule dropped, each red in `water.test.ts`. B6 and C8 survived the first sweep: a case was added for the one, the case of the other sharpened; those run while a test file was being edited were run again.

### Census (J264, N-58)

S1 to S4 of 1 493 towns on the base and on the tree (`census.sh`, `cmp.py`): flat CITY 1 to 70, river CITY 1 to 23, relief-60 and relief-3000 CITY 1 to 15, 220 ha walled in 240 ha 1 to 30, relief-60 at the test
size 1 to 40, river at the test size 1 to 300, the small river frame 1 to 1 000.

| | base | tree |
|---|---|---|
| towns refused | 1 (small river 242 at S3, `layStrips`, S11's note; never reaches S4) | 1, the same |
| parts `unserved` | 39 | 39, the same ones |
| roads leaving, all families | 4 078 | 4 078 |
| parts off their gate / chains unsmoothed | 267 / 232 | 263 / 228 |

162 towns move and no other. No new refusal, no bug entry.

### The neighbour folders and NEAR

**NEAR** (`packages/layout/test/backbone`, full strength, `near.sh`, seed 771203): base 13 files, 134 green and 31 red; tree 14 files, 157 green and 26 red, every one of them red on the base. The three of
`water.test.ts` were then put on level land and are green (that file and `outward.test.ts` again alone: 20 / 20), so **23 are left**. No file of the folder reads sources from disk (J812).

Mended here, for they name no town: `backbone.test.ts` 'through-roads run to the frame's edge …' (seed 2 is LINE 1; the bound of 2 degrees between a road and its gate's bearing, seeds 3 and 5, is 20 now: C-0604's
land bends the roads, 10 degrees at most on these four); two made pairs of rivers in `route.test.ts` and the three made sites of `water.test.ts` on level land, the U on seed 2, where its pin still turns red with the corridor left open.

Left for the session's last tree, none edited; each holds a named town by its numbers or needs a town with a certain fault, and the walls and gates of all of them move once more with M0-c-02 S10:

| test | the clause |
|---|---|
| `backbone` 'junctions …' seeds 1, 5 | named for their junctions: two T and one Y; one with no through pair |
| `backbone` '§13.2 …' seeds 2, 5; 'junctions …' seed 2 | N-s11-7: counted, not a line |
| `frame` 22, 3207739920, 3418200249 (two), 3535584350 | towns named for a road over, or given up at, a certain bridge |
| `simple` relief-3000 109, both cells (full strength only) | the fold of `gate:6/in` by its points; on the base the same |
| `spines`, eleven | towns named for a spur at an attach point (4), a node beyond the wall (2), a way along or across the wall (5) |

**The four neighbour folders** (`packages/layout/test/{siting,enceinte,growth,pipeline}`, once at 10 runs, S11's seed 326566654): 88 files, 966 green, 42 red. **None is new and none is gone:** the 42 are those of S11's own
run on the base in `enceinte/`, `growth/` and `pipeline/`; `siting/` has none. They stand with their clause in `checks/M0-c-01-notes.md` (the tables of S9, S15 and S11): towns named by their numbers, and the growth tests that compute T from
`slice.routes`. By file: enceinte `strips` 4, `commit` 2, `water` 2, `bend`, `corridor`, `trace` 1 each; growth/s5ab `growth` 5, `held` 2, `resettle` 2, `boundary` and `bar-1` to `bar-5` 1 each; growth/s5cd `rim` 4, `trim` 3, `draws` 2, `seeds` 2;
pipeline `base/run` 5. Two of them now stop at another number, both named towns: one of `rim` (small fixture, seed 1: six provisional streets for seven) and `run`'s two bridges at seed 5 (`way:6` for `way:7`).

**Gates** (after the last edit): `install --frozen-lockfile` 0; `lint` 0 (probe-red ok); `build` 0; `corepack pnpm scan` 120 hits, 120 allowed, 0 unreviewed. RELATED@1000 is not run by this round's seats (its entry).

### Notes for the session

* **N-s7-1 (LINE 4 since; built, below).** A road whose last lattice edge runs nearly along the map's edge goes on along it: the frame point is where that edge's ray meets the frame.
  Of 3 948 roads kept as S3 gave them the last piece is longer than 50 m on 137, than 500 m on 43 and than 1 km on 18: flat CITY 61 `gate:1/out` 4 097 m (its gate looks north-west, 327 degrees; the road ends on the east side, at 57), relief-3000 14 three roads 2 239 m each, flat CITY 2 `gate:2/out` 563 m (its node
  stands 15 m inside). The same on the base. LINE 1 says "2 m inside gets the extra point as today", so it stays. The cure would be the foot in place of the ray's point where the latter is
  farther than, say, two lattice steps; one line in `frameEnd`. I would take it into the chain.
* **N-s7-2 (LINE 4 since; built, below).** The rim node nearest to a road's lost end is as a rule the last one before the river, and from 43 of those 101 nodes the last few metres to the frame are water: the road ends on the bank,
  3 to 30 m short of the map's edge (C-0250). Asking for a rim node whose way on to the frame is dry would put them on it.
* **N-s7-3.** On small river 45 the river takes both roads' common end, and the road of the south-east gate goes round the town to the west bank (its bearing 122 → 273 degrees): the line's rule,
  on a town whose S3 had sent both roads to one end north-west.
* **N-s7-4 (for M0-c-02 S10 and M0-c-04 S9).** After LINE 3 a gate may carry three ways or more, and a way may run from gate to gate. A reader that counts two ways a gate will find such a town once the gates move.
  §4.3's "each gate carries one road out and one street in" has no new text in `design-sentences.json`.
* N-s11-7 (streets nearer than their separation) is not touched.

### LINE 4 (the lane's second leg, 2026-12-25; choices row C-0606, ledger row L-1109)

Built on the tree of LINES 1 to 3, "before" here. The four subsections above are the first leg's and stand as they were, but for `frameEnd`, which is `frameEnds` now, and `outward.test.ts`, whose cases follow. Read outside plat/: the folder
`docs/validation/spec-river-towns-2026-12-23/O/`, which the line names. The `stage.ts` part of its `road-ends.diff` is taken as it is; its `mainRoads.ts` part is the session's and is not touched.

* **(a) `frameEnds`** gives the places in order: straight on along the last edge where that is at most two lattice steps away, then the foot on the nearest side; the caller takes the first with a dry way, else the road ends at its node (C-0250).
* **(b) `toEdge`** ends the course at its first rim node, or where a run of more than eight nodes beside the edge begins, never inside the gate's corridor of four nodes. `S4Output.outward` holds the course as cut.
* **(c) `rimByGround`** asks `dry` of each rim node: the way to the frame's nearest side. A dry one goes before a nearer wet one.
* **Added to the working form:** `cutAtEdge`. A cut by `toEdge` can fall on a node in the middle of a bridge of two edges or more (a river near the map's side); the part would then turn back from the deck's far end to a node over the water.
  The cut moves on to the bridge's far bank. None of the 101 towns of the census with a road over a bridge needs it; the pin is a made one. **For the seam:** `growth/mainRoads.ts` in `road-ends.diff` calls `toEdge` alone; where a later road can cross a deck near the frame it wants the same.

**Census** (S1 to S4, the 1 493 towns of the first leg, the same command with four more figures a road, `l4-census.sh`; the "before" run gives every digest of the first leg's census again). A run is the length of the road's points within 60 m of a side, counted back from its end.

| | before | tree |
|---|---|---|
| towns refused | 1 (small river 242, at S3) | 1, the same |
| parts `unserved` | 39 | 39, the same ones |
| roads leaving | 4 078 | 4 078 |
| ends short of the map's edge | 82 | 25 |
| runs beside the edge over 150 m | 250 | 36 |
| the longest such run | 4 341 m | 342 m |
| last piece over 60 m | 126 | 0 |
| the longest last piece | 4 097 m | 49.9 m |
| ends of the 101 roads led to the bank's node, short of the edge | 43 | 1 |
| parts off their gate / chains unsmoothed | 263 / 228 | 263 / 226 |

By family, short of the edge and runs over 150 m, before → tree: flat CITY 0 → 0 and 63 → 7; river CITY 7 → 0 and 24 → 2; relief-60 CITY 4 → 0 and 16 → 3; relief-3000 CITY 7 → 0 and 36 → 14; 220 ha in 240 ha 0 → 0 and 2 → 0; relief-60 at the test size 7 → 0 and 12 → 1;
river at the test size 21 → 3 and 97 → 9; the small river frame 36 → 22 and 0 → 0. 378 towns move, no other; S3's routes and gates are the same on all; 648 courses are cut and 20 take another course to the bank. No town has more unsmoothed chains, and no road that reached the edge stops short of it now.

* **What is left.** The 25 short ends stand at a node from which every way to the frame is water, 3 to 30 m from it: 24 at the node S3 gave the road, kept as it was, and one (river at the test size, 30) see N-s7-5. The 36 runs swing out and in again just inside the 60 m, as the measurement in `O/README.md` has it.
* Of the ends on the frame's line, 60 (54 before) are no vertex of the arena: beside a river's mouth the committed border lies some centimetres off the line (7 to 26 on the ten looked at), and the road ends on the border's vertex there, within `attractCm`.

**Pins** (`outward.test.ts`): LINE 1's unit cases restated for `frameEnds`, results kept, and P(9900, 2000), P(9937, 5000) as the line says; `frameEnds` at 25 and 26 m, slant, on each side; `toEdge` in the line's cases, on all four sides; `rimByGround` with water before the nearest, the nearest five and all;
a route whose way straight on is wet and whose foot is dry; the bank's node with a pool before the frame; the cut on a bridge; flat CITY 61; flat, river and relief-60 CITY 1 to 5, each road's end and last piece and its record. LINE 2's first case asks for the road's own node or the rim node beside it: the course comes to that one first.

**Mutants** (25, all red; `l4-mut.py`):

| id | the fault |
|---|---|
| D1, D2, D3 | the ray's point however far; the foot first; the dry question asked of the first place alone |
| D4, D5, D6, D12, D13, D14 | `toEdge` without the run beside; without the first rim node; without `keep`; at eight nodes; the run though the rim comes first; beside within one step |
| D7, D15 | the record `outward` uncut; the course not cut at all |
| D8, D9, D10, D11 | `dry` ignored in `rimByGround`; the bank's node by distance alone (not asked at the call); a dry node not displaced by a nearer dry one; a dry one displaced by a nearer wet one |
| D16, D17, D18 | a cut on a bridge stays there; a node on the frame given a place; no foot at all |
| A2b to A5b, B1b, B12b, B13b | the first leg's A2 to A5, B1, B12, B13 on the lines this leg rewrote |

D9 survived the first sweep (the foot alone brings those roads of CITY towns to the edge); the pool before the frame was added for it.

**NEAR** (`packages/layout/test/backbone`, full strength, `near.sh`, seed 771203, on the final bytes): 14 files, 170 green and 23 red, the 23 of the table above and no other, with the same words. **The four neighbour folders** (10 runs, seed 326566654): 88 files, 966 green and 42 red,
the same 42 as before; four of them stop at another number, all on named towns: `draws` (seed 4), `rim` (small fixture, seed 1, two cases), `trim` (site fixture, seed 5). No golden or digest is re-recorded. RELATED@1000 is not run (the round's entry).

**Gates** (after the last edit): `install --frozen-lockfile` 0; `lint` 0 (probe-red ok); `build` 0; `corepack pnpm scan` 0 unreviewed.

* **N-s7-5 (not built).** `toEdge` cuts at the FIRST rim node, whatever stands before the frame there. On river at the test size 30, `gate:2/out` is led to a dry bank node, passes a rim node with 29 m of water before the frame one step earlier, is cut there and ends short, as it did before. One road of 4 078; a cut that asked `dry` too would end it on the edge, but `toEdge` is shared with the later roads as the line words it.

## Closing check of S7 (lane `check/M0-c-03-close-s7`, 2026-12-25), for the further round, M4 and the session

The verdict is `checks/M0-c-03-s7.md`: FAIL, on two missing tests and on nothing else (ledger L-1110). The source of the four lines is right, the pins the lines
list are there and green, 47 mutants of the check's own are red, the gates are 0, the refusals stand at 1 as on the base. The first two rows are the failing
lines, for the further round; the others are notes, none a failing line.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| B-s7-A | **No test holds the first dry place at the frame where the foot is wet (mutant X-1 survives).** `routesFromSlice` takes the first place of `frameEnds` whose way from the node is dry; that is right. A place taken only where the foot is dry too leaves `outward.test.ts` 23 of 23 green and NEAR at 170 green and 23 red, the tree's own. On the 1 393 census towns with water it ends 11 roads of 11 towns 9.8 to 28.4 m short of the edge, each with a dry way straight on: river CITY 10 `gate:5/out`, river at the test size 86 `gate:2/out`, small river 46, 162, 193, 290, 537, 541, 618, 701, 966. `readEnds` asks only whether the foot is across water, and on flat, river and relief-60 CITY 1 to 5 no road ends off the line. CONFIRMED. | Tests only, `outward.test.ts`: a made case with the way straight on dry and a pool before the foot (the road ends straight on); `readEnds` asks every place of `frameEnds`; river CITY 10, every road out on the frame's line. | the further round s9 |
| B-s7-B | **No test holds that `outward` has no row for a road given up for water (mutant X-2 survives).** The row is pushed inside `if (dry(part))`; that is right. Pushed behind it, `outward.test.ts` and NEAR stay as on the tree. Small river 233, 319 and 797 have such a part (`unserved`, why 'water'); the tree gives them no row, and only the check's census says so. M0-c-04 S9 LINE 7 and S10 read the standing roads in that record. CONFIRMED. | Tests only, the same file: a made road out whose own course meets water: no row of its ordinal, the other gates keep theirs; wherever a town's S4 is read, the ordinals of `outward` are those of the outward parts of `routes`. | the further round s9 |
| Q-1 | **A question for the managing seat (J825 (3), J871), about ledger row L-1108.** The builder's row says it ran one text search over `docs/validation/spec-river-towns-2026-12-23/M/README.md`, "run by mistake", which "returned no line". LINE 3 names one file of that folder, `M/fork-clean.diff`. Neither seat of this check opened the file. | The managing seat says whether that file holds research, capture or reference data. The verdict on every line of code stands without it. | the session |
| K-s7-1 | Confirms the builder's N-s7-5: `toEdge` cuts at the first rim node whatever stands before the frame there, so a road led to a dry bank node can be cut one node earlier at a wet one and end short of the edge. One road of 4 078: river at the test size 30, `gate:2/out`, its rung `target: 'bank'`, 29.3 m short on the tree as on the base; the other 100 roads led to a bank's node end on the line. Fails safely (C-0250). | A cut that asks `dry` of the rim node, in `stage.ts` and in the later roads alike (the seam of M0-c-04 S9). | M4, or the seam |
| K-s7-2 | `frameEnds` gives the foot on the nearest side even where the last edge leads away from it (prev (9990, 5000), last (9000, 5000) in a 100 m frame: the foot (10000, 5000) lies back over the road's own last piece). A course cut by `toEdge` comes towards the frame at its last node; no town of the census has it. Contrived. | A test that a road's last piece turns by a right angle at most; or the side the last edge leads to. | M4 |
| K-s7-3 | Where the place under 1 m is refused because the new last segment, from the point before, would cross water, the road ends at its node; the second place is not tried. Contrived (a shore within 1 m of the frame). | As it is; a note. | M4 |
| K-s7-4 | Straight on is taken up to exactly two steps even where the road runs along the frame less than 1 m inside it (prev (9950, 2000), last (9950, 5000): 50 m along the border, 50 cm inside). As the line words it; a node that near the frame is a rim node and the course is cut at the first. Contrived. | As it is; a note. | M4 |
| K-s7-5 | The census of the check, its own driver and measures (S1, S3, S4; 1 493 towns; base to tree): refused 1 to 1 (small river 242 at S3, the same text); unserved parts 39 to 39, the same; roads out 4 078; ends off the frame's line 137 to 25, of them with a dry way to it 108 to 0; under 1 m short 93 to 0; outside the frame 0 and 0; last piece over 60 m 124 to 0 (the longest 4 097 m to 49.9 m); runs within 60 m of the edge over 150 m 237 to 36 (the longest 4 341 m to 342 m); no road on the line on the base and off it on the tree; S4 differs on 413 towns, the S3 slice on none; the S4 digests equal the builder's store on 1 493 of 1 493. Of the 172 rungs taken on a road solved again, 101 are to the bank's node on the tree and none to any rim node. The record `outward`: rows = outward parts and ordinal order on 1 492 of 1 492 towns, no bad row. The four neighbour folders at 10 runs: 42 red, by name the 42 of the base lane's own run at that seed. | None; the figures for the session. | the session |

## Hardening round S7, the further round (lane `build/M0-c-03-fix-s9`, 2026-12-25): rows B-s7-A and B-s7-B

Tests only, all in `packages/layout/test/backbone/outward.test.ts` (23 cases before, 26 now). No byte of `packages/layout/src/` is changed, so no output moves and the refusal census stands as the closing check measured it (1 493 towns, 1 refused on the base and on the tree).
LINES 1 to 4 stay as built. The round's choices row is C-0607.

| row | outcome | the pins | mutant |
|---|---|---|---|
| B-s7-A (FAILING LINE A) | PINNED | 'dry straight on, across water to the nearest side': a road that ends 2 m short of the east side, a pool of 10 cm half way to its foot: it ends at the point straight on, every point as with no water. `readEnds` asks of a road that ends off the line that EVERY place `frameEnds` gives from its last two points is across water, and that there is one. River CITY 10: every road out ends on the frame's line, and at least one of them straight on, dry, with its foot across water (`gate:5/out`), so the case stays live there. | X-1 (a place is taken only where the foot is dry too): 2 red of 26, the made case and river CITY 10 (`readEnds`: the place (-250000, -243354) of `gate:5/out` is dry) |
| B-s7-B (FAILING LINE B) | PINNED | 'a road out given up for water has no row in the record `outward`': a pool of 10 cm on the middle of the road's own last edge: one rung more, `unserved`, why 'water', the part gone from `routes`, its row gone from `outward`, every other gate's part and row as with no water. `rowsAreRoads`: the rows of `outward` are the outward parts of `routes`, in their order; asked in `readEnds` (flat, river and relief-60 CITY 1 to 5, flat 61, river 10), on river CITY 9, on the route kept as given and in the made case. | X-2 (the row pushed whether the part was kept or given up): 1 red of 26, the made case |

The mutants are the check's own, word for word, each alone in the lane's mirror, the source restored and compared after each. The file on the tree: 26 of 26.

**NEAR** (`packages/layout/test/backbone`, full strength, `near.sh`, seed 697821214, the closing check's seed, on the final bytes): 14 files, 173 green and 23 red, by name and with the same words the 23 that stand on the base. **The four neighbour folders** (10 runs, seed 326566654): 88 files, 966 green and 42 red,
the 42 of the closing check's run by name. RELATED@1000 is not run (the round's entry). No test of the folder reads sources from disk (J812).

**Gates** (after the last edit): `install --frozen-lockfile` 0; `lint` 0 (probe-red ok); `build` 0; `corepack pnpm scan` 0 unreviewed.

## Hardening round S8 (lane `build/M0-c-03-fix-s8`, 2026-12-26): the builder's line-by-line outcome

The session's round on five rare faults of the first main streets (queue rows Q301, Q308, Q324, Q347, Q362). Choices row C-1000, ledger row L-1680. One container, linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0.
Read outside plat/, both named by the brief: `docs/validation/first-streets-2026-12-26/` (`trial/`, whose `prototype.patch` is the starting form) and the names in `docs/validation/spec-c03-s6-2026-12-23/`. Base: the integration tree before this round, a copy of it in
`/home/user/maps-scratch/waves/build-M0-c-03-s8/base/`; probes, counts and logs in that folder; mutants only in the lane's mirror.

| line | outcome | where |
|---|---|---|
| 1, Q301: two streets that meet off the lattice have no junction | **FIXED** (declared shift), PINNED | `graph.ts` `joinMeetings`, `meetingOf`, `withPoint`; `commit.ts`, before each of the two graphs |
| 2, Q308: two streets that share an end, read as the kernel lays them | **FIXED** (no town moves), PINNED | `graph.ts` `laidCourse` for `laidPoints`, `crossingOf`, `coursesMeet` |
| 3, Q324: a loop that holds a held point | **FIXED** (no town moves), PINNED | `graph.ts` `withoutCrossings`' `free`, `turnedOver`; `commit.ts` `withoutSpurs` |
| 4, Q347: a road that goes round the town | **FIXED** (declared shift), PINNED | `stage.ts` `rimByGround`, `ROUND_WAY` |
| 5, Q362: a road cut at a wet node of the map's edge | **FIXED** (declared shift), PINNED | `stage.ts` `toEdge` |

LINES 2, 4 and 5 are the prototype's code; LINE 3 is too, its call written anew. No export of an index is added, `joinMeetings` is reached by path only.

### LINE 1: where the build differs from the prototype

* **A crossing whose rounded place stands within 26 cm of an end takes that end's place**, as (3) of the line says. The prototype laid nothing there, and the two streets kept a crossing without a junction: an end 26.0 to 26.7 cm off the other street is no point of (2), but the rounding may bring the
  crossing to within 26 cm of it. Found on made pairs: (-5067, -1320) (4203, 1001) and (-22, -30) (1036, -3875). No town of the count has one.
* **A place that gave way laid again:** the line asks what breaks without that rule. I found nothing that breaks: 450 000 made sets of two to seven streets through one small spot all ended without it, and one of them came out differently. Cut down, it is the pin: five streets, where the place (3, 0) gives way to (2, -30), and
  the crossing of the second and the last street rounds to (3, 0) again. With the rule that crossing stays without a point; without the rule it gets one. The rule stays because the proof that the reading ends rests on it: each point laid is one more place on a street or takes a place away for good, and both are finite. See N-s8-1.
* The boxes of two segments are read by one function now (`boxesApart`), for `passNear` and for `meetingOf`.

### LINE 3: the property, and what stays

* `made.mts` of the trial, seeds 1 to 6 000, on the base and on the tree: refused 463 -> 153, of which one (seed 85) the base commits, with a crossing of the road and the street that has no junction. The property in `meet.test.ts` runs the first 1 200: 90 refused on the base, 32 on the tree, named there one by one; each of them has a road that ends on the
  point that would have to go, or turns back over its own pinned end.
* **The line's sentence on the held point holds but for a spur's tip.** Of those 1 200 towns 46 lose their held point to the spur cut, which is older (c-03 S3) and drops a held point as it drops any that is not pinned; they are the same 46 on the base, named in the test. Not changed: the line leaves the spur cut alone. See N-s8-2.

### The count (S1 to S4 of the 1 280 towns, `trial/count.mts`, base and tree)

| | base | tree |
|---|---|---|
| towns refused / parts `unserved` / bug entries | 0 / 21 / 0 | 0 / 21 / 0 |
| crossings of two streets without a junction | 1 | 0 |
| ends of a chain within 26 cm of a chain that does not hold them (towns) | 6 (3) | 0 |
| way vertices of two ways without a junction row | 0 | 0 |
| roads led to a point of their own: how many, the longest against the straight line | 77, 6.29 times | 77, 1.67 times (relief-3000 CITY 52) |
| roads that end more than 1 m short of the map's edge | 7 | 5: small river 2, 8, 13, 170, 227, as S3 gave them |
| chains laid unsmoothed | 51 of 12 875 | 41 of 12 868 |

**Moved: 8, every other town the same to the byte by S4.** Digest base -> tree (first 8 hex):

| town | line | what moves | digest |
|---|---|---|---|
| relief-3000 at the test size 61 | 1 | `gate:0/in` runs through gate 2; unsmoothed 3 -> 1 | 94389752 -> ac99f927 |
| relief-3000 at the test size 64 | 1 | a street of gate 2 runs through gate 0; 3 -> 1 | d1718582 -> 49ba4bf7 |
| relief-3000 at the test size 81 | 1 | `gate:0/in` runs through gate 2; 3 -> 1 | fcc4057e -> cda9a324 |
| relief-3000 at the test size 89 | 1 | `gate:1/in` runs through gate 2, no crossing beside it; 3 -> 0 | d9ced655 -> 3368b5ea |
| relief-3000 at the test size 19 | 1 | no fault by the counter: `gate:2/in` came in with a node 20 cm beside another gate and, smoothed, passed it 11.4 m off; it runs through that gate now | 0b2b9855 -> e59153ff |
| small river 58 | 4 | `gate:0/out` ends on the west side; 1 161 m -> under twice the straight line; chains 6 -> 4, unsmoothed 1 -> 0 | 970b9a06 -> 874cd9a6 |
| river CITY 21 | 5 | `gate:4/out` 29.3 m short -> on the edge | 864db58b -> a4760700 |
| river at the test size 30 | 5 | `gate:2/out` 29.3 m short -> on the edge | 8ac63438 -> b5614ee9 |

The base was counted by the round itself; it equals the trial's count of the base in every digest, and the tree equals the trial's mended prototype in the 258 towns that has.

**The later main roads (M0-c-04).** S1 to S5 on both sides over 216 towns (at the test size relief-60 1-60, river 1-60, relief-3000 1-20; small river 1-60; river CITY 1-10 and 21; flat 1-5), 307 later roads, none refused on either side.
S5 moves in the four of these towns whose S4 moves (relief-3000 19 and river 30 at the test size, small river 58, river CITY 21). One later road is another: river CITY 21 `way:67` ends 29.3 m short of the map's edge, 0 on the base. S4's road of gate 4 stands now on the dry node it ended at, and S5b's search takes the wet rim node beside it.
Relief-60 at the test size 11 `way:6` stays 9 m short: its course ends at the wet node. No test of `growth/` is edited.

### Pins and mutants

`meet.test.ts` is new (25 cases). In `graph.test.ts` the pins of LINE 2. Rewritten, as the lines say: in `commit.test.ts` the positive control of `W_STRETCH_SHARED` (the points of both held), 'a shortcut that crosses the part's own course …' and 'of another street, though the boxes of the two stand apart'; in `outward.test.ts` the made lattices (their water) and the cut on a bridge.
The case of the boxes keeps its old pin by a new pair: two streets 27 cm apart as they come, nearer than 26 once the one is smoothed.

Mutants, 61, all red (`mut.py`; at 10 runs, seed 1, on `meet`, `commit` and `graph`, which are green without a mutant):

| ids | the faults |
|---|---|
| A1, A18, A19 | the routes not joined; joined before the second graph alone; before the first alone (the made town whose shared street is promoted) |
| A2, A3, A4, A21, A22, A25 | crossings alone; the reach at 25, at 27 (the three places together); the farther of two ends first; the next end not tried; of two as near the upper |
| A5, A6, A7, A24 | a held point never gives way; a pin does; the pin not copied; the hold copied |
| A8, A9, A10, A11, A12 | a deck's span read; the places of the spans not moved; a shared end passed over; one meeting a pair; the pairs read once |
| A13, A14, A15, A16, A20 | gives way in one route alone; a place that gave way laid again; the first end and not the nearer; a place laid twice; one route alone asked whether the point may go |
| A17, A23, A26 | the crossing rounded down; a crossing near an end not laid (the prototype), for either street |
| B1 to B9 | LINE 2: step 1 at 26 cm; no point on its own vertex; the last point like any other; the first vertex within reach; the upper of two; 26 cm between two chains of one way; one order alone; the vertices it lies on not counted; the reach asked of every two chains |
| C1 to C12 | LINE 3: the loop whole or not at all; `free` not asked, always yes, always no; only the point before, only the one after; an end may go; the readings with `free` first; the joins round a held point, and past a neighbour, not asked for `clear`; a held neighbour goes; `free` not asked of a neighbour |
| D1 to D6 | LINE 4: the way round not asked; dry before it; counted in edges; decks open; the factor at 8, at 1.2 (the made case at 1.82 times) |
| E1 to E7 | LINE 5: the cut does not move; one node at most; no bound; the whole course; nodes far from the frame; the foot alone; the first nodes cut |
| X1 | the boxes of two chains compared without reach (`commit.ts`) |

### NEAR and the neighbour folders

**NEAR** (`packages/layout/test/backbone`, full strength, `near.sh`, seed 326566654, on the final bytes but for two comments of `meet.test.ts`, which was run again: 25 of 25): 16 files, 203 green and 26 red. The same run on the base has the same 26 with the same words: the 24 of the folder on `base-reds-j3d.txt`, and the two of `simple.test.ts` on relief-3000 109, which run at full strength only.
No test of the folder reads sources from disk (J812).

**The five neighbour folders** (`packages/layout/test/{siting,enceinte,growth,pipeline,districts}`, once at 10 runs, seed 779804154): 140 files, 1 602 green and 163 red (siting 94, enceinte 8, growth 54, pipeline 6, districts 1). All the reds of these folders on `base-reds-j3d.txt` are among them, 148.
The 15 that are not on it and 19 with other words were run on the base, same strength and seed: every one is red there too, with the same words. They are the join of M0-c-04 S15, one before this base: `growth/s5ab` `later-bank` (12), `towns-relief-60` (3), `later-towns` (1), `growth/s5cd` `capacity` (4), `edge` (2), `prune` (2), `rim` (2), `seeds` (3), `trim` (3), and `siting/selection` (2: a write to `source.T` in `growth/mainRoads.ts`).
No red is the round's: no named town moved here, and no rule of the design broke.

**Gates** (after the last edit): `install --frozen-lockfile` 0; `lint` 0 (probe-red ok); `build` 0; `corepack pnpm scan` 121 hits, 121 allowed, 0 unreviewed. RELATED@1000 is not run (the round's entry).

### Notes for the session

* **N-s8-1 (rare, fails safely).** Two streets can keep a crossing without a common point where three streets or more each bring a point of their own to one spot of some 35 cm: 34 of 40 000 made triples (the trial had 28 of 20 000), and the five streets above. No town has it. The kernel lays the crossing, and both streets fall back to their lattice courses.
* **N-s8-2 (older than the round).** The spur cut takes a held point that is the tip of a spur, though the comment on `isKept` says no cut may take one from a course. Made streets alone; no town of the count was looked at for it.
* **N-s8-3 (M0-c-04's).** A search in S5b that prefers a dry rim node, as `rimByGround` does in S4, would mend river CITY 21 `way:67` and relief-60 11 `way:6` (above).
* **N-s8-4.** `joinMeetings` moves a street by at most 26 cm and does not ask whether the moved piece meets the water, the plaza or the wall, as `arterialGraph`'s merge, which moves by up to 8 m, does not. A street moved over a shore would fall to the refusal of C-0250. None of the 1 280 towns is refused.
* The four things the round's text leaves alone stand as it says: the gates left `unserved` in eleven towns (S3's plaza in the river), N-s11-7, the five roads of small river that S3 ends on a wet bank, the long roads down the 3 000 m hill.
