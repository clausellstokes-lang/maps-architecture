# M0-c-05 — the checker's minor notes (lane `check/M0-c-05`, 2026-10-07)

These notes are for the hardening milestone M4 unless a note names an earlier one. None of them fails the item (J180,
N-45). The blockers are in `M0-c-05.md`, and the mutant and probe names refer to that file.

1. **N-1 M17 is equivalent.** Without the hit's own angle test (`legality.ts:470`), `armsSquare` still rejects the
   step, because it checks the met segment too (it lies within 52 cm of the meeting). No test needed. If `armsSquare`
   ever skips the met feature, restore the explicit test.
2. **N-2 Nothing pins the 30° rule at a meeting on a vertex (M16).** With `armsSquare` always true, every item test
   passes, including the four bar chunks. The checker's probe (`zz-probe16/arms.test.ts`: a step meeting a `primary`
   at a vertex whose other segment runs back at 20°) is accepted as a T with a 20° arm gap. Add a unit test of this
   shape to `legality.test.ts`.
3. **N-3 C-0254 (6)'s Y → T bend on a hit has no pinning test (M18).** `legality.test.ts`, which the row names, never
   puts the hit point off the perpendicular foot, and the junction row holds without the bend on the bar seeds. Add a
   case where the step meets a way obliquely within the curvature limit and must end at the foot.
4. **N-4 The first curvature's concern is pinned by no test (M27).** Drawing it from `growth.heading` instead of
   `growth.curvature` passes all 103 tests. The checker confirmed the concern by reading. Pin it, for example: the
   first proposal's κ equals s × the first normal of `growth.curvature` under S5 for the town key.
5. **N-5 The prune's dangling guard is reached only by rare input (M32).** On 40 fixture seeds, no short secondary is
   met by another way. Add a hand case in which a short secondary carries another street's T and must survive the
   prune.
6. **N-6 The walled top-up is staged without a marker.** C-0254 (11) stages the walled arc's re-trace to M1, and the
   record reports `topUp: 'skipped_walled'` with `why: 'walled'`. Neither says `notBuilt('M1')`. Name the milestone in
   the rung so a reader of the report sees the staging.
7. **N-7 The here-bar's size and its median reading.** The tests run 24 seeds in six-seed chunks (C-0254 (13)). The
   checker's 1 000-seed run holds every per-seed clause. Pooled over the 1 000 seeds, the median is 93.9°. Two of the
   167 six-seed chunks pool a median above 95° (seeds 241–246: 95.12°; 841–846: 95.52°), and per-seed medians run
   90.3–99.6°, so the chunked median clause is fragile. M0-c-06's 1 000-seed reading pools them.
8. **N-8 Header wording.** `proposals.ts:11` says the seeds' proposals run perpendicular "± the branch jitter", but
   the code and C-0254 (3) use no jitter.
9. **N-9 The slope rule is neither built nor declared.** §4.4 *Legality* includes "Slope ≤ the class's grade limit
   (… `rampMaxGrade`)". `legal` has no slope term. On M0's flat fixture it cannot be observed. Declare it for M1's
   relief runs.
10. **N-10 For the session (not this item's file).** `regimes.json` gives `dense_core.blockDepthFloorM` = [30, 45],
    while §4.4's regime table gives the dense core a floor of 37–45 m (to be re-fitted at M-1). The clearance
    (max(30 m, 80 m)) does not depend on it, but the prune's block width (30 m) does.
11. **N-11 The stand-in demand reduces S5d's per-band comparison.** With C-0254 (10)'s stand-in, the shortfall
    Σ_b max(0, d_b − l_b) equals built × max(0, quota ÷ land − 1). The band split only matters for a caller's demand,
    which `capacity.test.ts` drives. This is declared. Re-check it when M1's S2 supplies the demand.

## Closing check `check/M0-c-05-close-r1` (2026-10-07): further notes

These notes are for M4 unless a note names an earlier milestone. None of them fails the item. The blockers B-1 and B-4
are in `M0-c-05.md`.

12. **N-12 `metricDoc`'s origin reading is not pinned on the fixture (R14).** If `support.ts` reads the arena's order
    instead, the four bar chunks still pass. On the fixture, both readings meet the row (1 000 seeds: origin p50 21.15°,
    arena p50 21.08°, 0 above 90° either way). `drift-grown.test.ts` pins the origin reading with its own copy of the
    reader. Share one reader between the two files, or pin `metricDoc` on a street whose arena run is reversed.
13. **N-13 The seeds' quarter-spacing keep-away is not pinned (R15).** With the keep-away removed, `city.test.ts` and
    `growth.test.ts` stay green. It only matters where two arterials' seeds come close (near a junction). Add a hand case
    with two arterials meeting at a shallow angle.
14. **N-14 The dead-end share has moved past its declared figure.** Over the checker's 1 000 seeds, 72.9 % of S5c's
    33 389 streets end `dead`. C-0254 (14) declares about 55 – 65 %, a number from before C-0258's square first step
    and deflection limit. The result fails safe. Update the row's figure when B-1's fix lands, or hand it to M0-c-07a's
    dead-end row.
15. **N-15 The acceptance tally is tied to the GrowthState object (contract for M0-x-04).** `acceptedStreets` and
    `growthRecord` are WeakMaps keyed on the state object. A runner that ran S5d on a different object than S5c (a copied
    model) would read 0 and reuse the stage's lineage keys without saying so. For example: refuse in `capacityStep` when
    `acceptedStreets(state, k)` is 0 but the stage has an S5c record with streets, or carry the tally in the record.
    M0-x-04 should register S5c and S5d on one shared state.
16. **N-16 The fixture's drift pool is thin.** The 1 000 seeds give 59 windows, so the fixture's median rests on few
    streets, and the row is carried by the hand pool (`drift-grown.test.ts`). In that pool the ribbon sits at 0.9 %
    above 90°, against a 1 % limit (C-0258 (5), declared). M0-c-06's integrated run should report the window count with
    the row.

## Closing check r2 (lane `check/M0-c-05-close-r2`, 2026-10-07)

17. **N-17 C-0260 (1)'s "every way segment holding the step's start" is not pinned (S05).** Replacing `every` with
    `some` in `acrossOf` passes the targeted tests. It also changes no fixture output (digest probe P2, 30 runs), because
    a seed rarely lies exactly on an arterial vertex or on two ways. Suggested test: a step that starts at a vertex where
    two segments of the arterial meet at an angle, with a street across one segment's line but not the other's. M4,
    unless B-1's rework of `acrossOf` replaces the per-segment reading.
18. **N-18 S10 and S20 are equivalent.** Dropping or skipping the `Math.abs(e) < 1` guard in `acrossOf` changes nothing.
    A step whose end lies within 1 cm of the line of a way it starts on is already rejected `angle` by the start's
    leaving test (`legality.ts:463–467`), because steps are ≥ 20 m long. No test is needed.
19. **N-19 S19 is equivalent.** In `growthStep`, counting only the grown streets that are still live changes nothing,
    because the prune has not run yet and every grown street is live. No test is needed.

## Closing check r3 (lane `check/M0-c-05-close-r3`, 2026-10-07)

20. **N-20 U05 is equivalent.** Without the `f.way === g.way` guard in `leavesAcross`, a segment f of the arterial
    itself is still never read as across. Each end of f is held by f itself (`footOn` distance 0). Against f, the other
    end lies on the line (side 0, not ≤ −1 cm), so `across` turns false at once. The probe P2 digest is unchanged on
    30 of 30 fixture runs. No test is needed. Keep the guard as documentation.
21. **N-21 U06 (the side margin `≤ −1 cm` → `≤ +1 cm`) survives NEAR (128 / 128). It changes 0 of 30 fixture runs.**
    It matters only when f leaves the arterial and ends within 1 cm of the line of the arterial segment h where it
    leaves, so f runs collinear with h (for example a way continuing the arterial past a junction). The clearance then
    also needs the step to lie within 30° of parallel to f. A first step is square to g, so h must turn 60 – 90° from g
    within about one clearance (83 m) of the seed. Rule (a) already gives g's own line the same 1 cm tolerance.
    The fixer's MB2 "equivalent" label is not quite right: the case is contrived, not impossible. Suggested test (M4):
    an arterial bending about 70° within 60 m of a seed, with another way continuing collinear from the bend. The step
    parallel to that way keeps the clearance.
22. **N-22 U09 (the "on the way" tolerance 1 cm → 10 m in `leavesAcross`) survives NEAR (128 / 128). It changes 0 of
    30 fixture runs.** It matters only when a way segment ends within 10 m of g's way without touching it and its other
    end lies across. A secondary never crosses a `primary` or a `through`. A branch's first step leaves a secondary,
    though, and a secondary can be crossed (organic, collinear within 6°). So a crossing segment near a branch seed is
    the reachable shape, and it is rare. Suggested test (M4): a street segment crossing the parent street with its start
    5 m off it on the step's side. That segment keeps the clearance.
23. **N-23 Later steps still read no far side, so about a third of the streets leaving arterials stop after one
    step (declared, fail safe; triage before M0-c-06's statistics).** C-0260 (1) and C-0262 (1) state the limit "a step
    leaving no way (a later step) keeps the clearance", and `legality.test.ts` pins it (*a step leaving no way (a later
    step) reads no far side*). The design's literal clearance clause also supports it. On the flat fixture, though, the
    far-side street half a spacing along (77 – 83 m off, so inside the 83 m clearance) rejects the second step of
    the street opposite. The checker's probe P1c (a hook in a diagnostic copy that logs every `legal` call's first
    attempt and its final verdict; plain and 900 ha, seeds 1 – 10) found 823 streets leaving arterials with a later
    step. For 314 of them the first attempt was rejected `parallel` against the far-side street. 39 of those were
    deflected and accepted. **275 were rejected, so the street dead-ended: 270 at its second step and 5 at its third.**
    No thin strip is left, because the arterial lies between the two, so the rejection is conservative. It is
    not a wrong committed result, and every here-bar holds (the checker's 1 000-seed re-run: 0 misses; 25.9 % of all S5c streets there are single-segment). But it is not rare, and M0-c-06's integrated statistics
    (block sizes, dead-end share) will see it. Suggested handling: extend the far-side reading to a later step of a
    street whose first segment left the arterial (read the side from that arterial within the clearance), or record a
    choices row accepting the stubs. That is the session's call, before M0-c-06 judges the integrated run, rather than
    M4.

## Closing check S1 (lane `check/M0-c-05-close-s1`, 2026-10-07)

24. **N-24 (KI, test gap) The whole-life part of C-0263 (1), beyond the second step, is not pinned. V02 survives.** V02
    applies the skip only while `c.steps <= 1`. It passes `legality.test.ts` + `growth.test.ts` 58 / 58 and NEAR
    136 / 136. It changes S5's output on 15 of 30 fixture runs (P2), and probe Q1 under it finds 39 + 39 arterial
    streets dead at step 3 against the far-side street, where the tree has 0 + 0. The tree's behaviour is CONFIRMED by
    probe Q1, so under N-48 this is a test gap and not a blocker. Suggested test, one assertion: in `growth.test.ts`'s
    0.9-pitch test, also refuse stubs of three steps (`points.length <= 4`), or add a legality case with `steps: 2`
    beside the far-side street. Cheap enough to land before M0-c-06 judges the integrated run; otherwise M4.
25. **N-25 V08, V10, V12 and V12b survive and change 0 of 30 fixture runs (contrived shapes, M4).**
    * V08: `wayBetween`'s crossing branch without the 1 cm sides. It matters only when p or q lies on the way's line,
      for example a step ending on its own arterial in a T beside the far-side street. The mutant would then skip a
      clearance that the code keeps (fail safe).
    * V10: the nearest points taken from the step's start only. It differs only where the nearest pair lies at the
      step's end or at f's end.
    * V12: a q inside f accepted when the way holds it. That needs f lying along the way within 1 cm.
    * V12b: the `best ≥ 1` guard removed. It differs only at sub-2 cm separations.
    * Suggested tests: a step whose nearest point to f is its end, with the arterial crossing only there (V10), and a
      step ending on the arterial in a T beside a far-side street (V08), which keeps the clearance.
26. **N-26 V09, V19 and V14 are equivalent.** No test is needed.
    * V09: the step-meets-f guard removed. A meeting gives `best = 0`, which the `best ≥ 1` guard already refuses.
    * V19: the side read at the first step's last point rather than `points[1]`. Both lie on the one straight first
      step from the origin, so they share a side.
    * V14: `streetOrigin`'s 1 cm tolerance → 0. A first step is ≥ 25 m and leaves square, so its end never lies within
      1 cm of the arterial's line.
27. **N-27 The fixture's 1 000-seed drift pool fell from 35 to 6 windows (follows N-16).** The streets across now grow
    past their first step and meet in T's sooner, so fewer S5c streets run 600 m unbroken. The six windows give p50
    17.3° and none above 90°, but `driftRow` asserts the median band only from 20 windows. The row's assertable pools
    are `drift-grown.test.ts` (dense_core 192 windows, p50 20.3°; ribbon 644, p50 17.3°) and M0-c-06's integrated run,
    which re-judges the exit bar. Not a fail: the row holds on every pool. M0-c-06 should still see that the fixture
    alone cannot judge the median.

## The builder's notes, consolidation round C1 (lane `build/M0-c-05-consolidate-1`, 2026-10-13): R10 of `consolidation/layout-plan.md` §1.5.7 – §1.5.9, §2, §3

The round changes no behaviour. `legality.ts` reads `heading.ts`'s `RAD_PER_CDEG`, the growth files sort ids and keys
with the kernel's `compareKeys`, the comments that narrated rounds or misstated the streams' draws are rewritten, and
`test/growth/s5cd/`'s two table views become one in `support.ts`. No export was added, removed or renamed (J263 Q1,
J302 Q1): `growth/index.ts` is byte-identical, and the exported names with their kinds — the growth barrel 137, the
package barrel 692, and `heading` 11, `legality` 21, `proposals` 30, `prune` 4, `capacity` 18 — are identical before and
after (the TypeScript checker's listing of each module, sha256 `e8ffd70a…` both times). 1.5.10 is kept apart as the plan
says (`segSegD2`, `clamp01`, the bucket grids, `stageStops`).

**Old → new map (J263 Q8).** No file was renamed, split, merged or moved; the map is per helper and per comment.

| old (before this round) | new |
|---|---|
| `src/growth/legality.ts` `crossingMatrix`: `collinearCdeg * 0.00017453292519943296` | `collinearCdeg * RAD_PER_CDEG`, imported from `./heading.js` (heading.ts's export, the identical literal; never `PI / 18000`, J302 Q8) |
| `src/growth/proposals.ts` `newJunction`, `snapArm`, `joinState`: `(a, b) => (a < b ? -1 : a > b ? 1 : 0)` (the plan's :585, :860, :919) | `@plat/kernel` `compareKeys` (`kernel/src/arena/keys.ts`, the same body) |
| `src/growth/proposals.ts` `growthArea`'s enceinte sort `(x, y) => (x < y ? -1 : x > y ? 1 : 0)` (:371, not in the plan's list) | `compareKeys` |
| `src/growth/prune.ts` private `byId` (:63) | `compareKeys` (`byId` deleted) |
| `src/growth/capacity.ts` `sofar`'s and `faces`' key comparators (:221, :255, not in the plan's list) | `compareKeys(a.key, b.key)` |
| `src/growth/prune.ts:164` "the street ends at the cut, no longer provisional" | "the street ends at the cut and its record is final (a dead end, not provisional)" |
| `src/growth/proposals.ts` `GrowthStreams`' header: "`growth.heading` (each step's length and ξ, a seed's jitter)" (the N-8 misstatement: no seed draws a jitter) | each stream with what it draws, read from the code: `growth.heading` a step's length (one uniform) and, after a step that does not end its street, ξ (one normal); `retry` F-NUM's re-proposal's length and ξ; `growth.curvature` each proposal's first κ; `growth.branch` the test, then the side and the jitter (drawn even where the class grows no branch); a seed draws no jitter |
| `src/growth/proposals.ts` header, branching: "a child perpendicular ± the jitter" | "a child perpendicular to its parent on a side drawn at random, ± the branch jitter (… each one uniform of `growth.branch`)"; the seeds' line "(no jitter)" → "(no jitter is drawn for a seed)" |
| `src/growth/heading.ts` `RAD_PER_CDEG`'s doc "(π ÷ 18 000)" | the literal's status stated: one ulp above the double `PI / 18000` other modules compute; S5c's readers take this one; never swapped (1.0.6) |
| `src/growth/legality.ts` header lines 7–9 (a broken line) | re-flowed, the same words |
| `test/growth/s5cd/heading.test.ts`, `legality.test.ts`: `const tables = tableView()` | `test/growth/s5cd/support.ts` `export const tables: TableView = tableView()`, imported by both; `handCase` reads it too (a frozen view over `loadTable`'s cached tables, so one view and three are the same tables) |
| `test/growth/s5cd/capacity.test.ts:190` "(B-4)", `growth.test.ts:160` "(N-23)", `legality.test.ts:301` "(the residual N-50 named: N-23's dead ends at step 2)" | the check ids dropped; legality's line names N-50's residual by its rule (C-0263 (1)) |

`handCase`, `bentArterial`, `fixtureGrown`, `SMALL` and the oracles (`segDist`, `properCross`, `insideRing`,
`lineAngleDeg`, `polyLength`, `roleEdges`) stay. Every describe / it title is kept: 25 describe and 87 `it` calls in the
six test files (95 tests at run time, the loops counted), the sorted title lists identical and each file's title order
unchanged. One assertion was added inside an existing `it` (capacity.test.ts *faces: built land = …*): the record lists
its faces in key order (mutant C4 below).

**Equivalence.** 1.5.7: `RAD_PER_CDEG` is `0.00017453292519943296`, the literal the matrix spelt (`heading.ts:25` now),
so `limit` is the same double. 1.5.8: `compareKeys(a, b)` is `a < b ? -1 : a > b ? 1 : 0`, the comparators' own body,
on the same strings (`Id` is a branded string; `FaceInfo.key` a string); `Array.prototype.sort` with the same
comparator gives the same order (`.sort(compareKeys)` calls it with the same two arguments). The comments change no
code. §3: `tableView()` builds a frozen `View` over `loadTable(id)`, which caches each parsed table, so the shared view
reads the same `Table` objects the three views did.

**NO-SHIFT (J268, J260 (3)).** A probe (a scratch vitest file placed only in the lane's mirror) ran S3 → S4 → S5 through
the testkit harness's `fixtureRun` on the registered families — the four bar chunks' seeds 1 – 24 (plain fixture), and
P2's runs: plain, 900 ha and small (400 ha frame, 60 ha walled) × seeds 1 – 10 — 44 runs, and hashed each run's S5c, prune
and S5d records, the state's ways and junctions and the arena's way lines, with the bar's readings (junction p5, median,
4-way share, the drift windows, the 10 m turn steps). On the pre-round mirror and on the same mirror with this round's
files the JSON output is byte-identical (sha256 `be2d0a43ad845d3a…`; P2's 30 run digests aggregate `11adbe8e61cb7171`).

**Refusals (J264 (5), N-58), before = after.** 0 of 44 runs refused (no `runS5` error, no S5c batch refused whole, no
prune or rim refusal). Inside the runs the same six reported refusals stand before and after, each the item's own visible
outcome on our own intermediate geometry: `W_END_UNMARKED` ×4 (plain seeds 9, 17, 20, 23: no vertex of the way stands at
the dead end's RECORDED last point, which the insertion moved, so no `end` junction is marked — `splitThrough` is never
asked, the kernel declined nothing (corrected by round S8; queue row Q276; since round S9 such an end is marked on the vertex where it
stands) — and the street's `to` is a bearing, counted in `refused`) and
F-NUM `reject` ×2 (plain seeds 20, 23: an optional chain refused by a precision code twice, re-proposed then rejected
with its report line, §5.2). Class: OUR OWN INTERMEDIATE; verdict under N-58: MAKE-IT-SUCCEED belongs to a fix round, not
to this zero-change pass, so they are routed to the session with their seeds (finding R10-1 below) and left as they are.

**Self-check (J183), in the lane's one mirror, each mutant run as `vitest run --maxWorkers=1 --bail=1
packages/layout/test/growth/s5cd/`, the file restored from the tree and `cmp`-clean after each.**

| id | mutation | promise | result |
|---|---|---|---|
| K1 | `crossingMatrix`'s limit × 10 (`RAD_PER_CDEG * 10`) | 1.5.7: the 6° collinearity through the shared constant | killed: legality *organic crosses only a lower-or-equal class collinear within 6°* |
| M15′ | the matrix's rank test dropped (crosses any class) — this round's reconstruction; the first check names M15 killed without its text | 1.5.7 oracle | killed: the same test |
| R08 / R09 | no deflection limit / the limit × 2 | 1.5.7 oracle | killed: legality *a step converging on a spine needs more than the legal angle …* |
| S11 / S12 | the bias's turn limit removed / × 2 | 1.5.7 oracle | killed: legality *a spine 20° off the heading turns the step to its foot …* |
| U01 – U04 | `leavesAcross` off; its hairpin guard off; `held > 0` dropped; h of any way | 1.5.7 oracle | killed: legality *on a bent arterial …* (U01, U04), *… a hairpin …* (U02), *a street on the step's own side …* (U03) |
| M25 | the lineage's index + 1 | 1.5.8 oracle | killed: capacity *the rim's streets continue …* in the folder run, and city *the growth stage keys its ways in acceptance order* run alone (1 failed / 10 passed) |
| M31 | the trim takes arterials | 1.5.8 oracle | killed: prune *an arterial handed to the trim as a provisional street is never trimmed* |
| C1 | `newJunction`'s arms sorted in reverse | 1.5.8 (the swapped comparator) | killed: growth *grows streets whose records agree with the arena …* |
| C2 | `pruneAndTrim`'s `setJunction` arms sorted in reverse | 1.5.8 | survives the folder (95 / 95); changes 0 of the 44 registered runs (the probe under it byte-identical): a pruned street's origin junction keeping ≥ 2 arms is unreached there — KI test gap R10-2 |
| C3 | `joinState`'s snapped junction's arms left unsorted | 1.5.8 | survives the folder; 0 of 44 runs changed (a snap onto a standing junction whose new arm sorts first is unreached) — KI test gap R10-2 |
| C4 | `capacityCheck`'s faces sorted in reverse | 1.5.8 | survived the folder and changed the S5d record (its face list order) on 44 of 44 runs, nothing else; **pinned this round** by the assertion above, then killed: capacity *faces: built land = …* (1 failed / 11 passed) |
| S07, S08, S09 | the earlier rounds' far-side tolerance 0; the across skip on every kind; `acrossOf` reads its own street | NO-SHIFT sample (r2) | killed, each on its own legality test |
| U07, U08 | `leavesAcross` reads only f's a-end; the far end against g's line | NO-SHIFT sample (r3) | killed, each on its own legality test |
| V01 | C-0263 (1)'s skip removed | NO-SHIFT sample (s1) | killed: legality *a later step beside the street across …* |

22 mutants: 20 killed (C4 after its pin), C2 and C3 survive as unreached test gaps. Every mutant of the plan's oracles
(R08/R09, S11/S12, M15, U01 – U04, M25, M31) is red.

* **R10-1 (for the session; N-58 routing, not this round's to change).** The registered families meet six reported
  refusals of our own intermediate geometry, identical before and after: `W_END_UNMARKED` on plain seeds 9, 17, 20, 23
  and F-NUM `reject` on plain seeds 20, 23 (default plain fixture, `flatFixture(seed)` through `runS5`). Each fails
  safe (the street stays, its end reported); under N-58 an intermediate of our own making is MAKE-IT-SUCCEED in a fix
  round. (Round S9: the unmarked ends are done, none is left on the registered runs; F-NUM's rejects stay, §5.2's own lines.)
* **R10-2 (KI, hardening, J273).** The arms order of `pruneAndTrim`'s re-armed junction and of `joinState`'s snapped
  standing junction has no pin (C2, C3). Both paths are unreached on the 44 registered runs; a hand case — a street
  snapping onto a standing T whose id sorts after the new way's, and a pruned street leaving a junction that keeps two
  arms — would pin them.

**Gates (tree, 2026-10-13).** `install --frozen-lockfile` 0; `lint` 0 (eslint 1 155 files, 0 errors, 0 warnings;
`lint: probe-red ok`; 9 whole-tree checks); `build` 0 (`tsc -b`, then the bundles); NEAR at full strength
(`packages/layout/test/growth/s5cd/` + `packages/testkit/test/layout/growth-s5cd/`, the four bar chunks included) 14
files 136 / 136; RELATED at `PLAT_FUZZ_RUNS=1000` over the five changed sources 218 files 2 637 / 2 637, exit 0 (W = 1
by `tools/test_budget.py`). Choices row C-0353, CLEAN-ROOM row L-0493.

## Closing check C1 (lane `check/M0-c-05-consolidate-close-1`, 2026-10-13): consolidation round R10

Verdict PASS (`checks/M0-c-05-c1.md`). None of these rows is a blocker. Each goes to the hardening pass (M4) unless it
says otherwise.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-c1-1 | The arms order of junctions S5c re-arms has no pin at three sites: `snapArm` (`proposals.ts:868`; Z19), `joinState`'s snapped standing junction (`:927`; Z20) and `pruneAndTrim`'s `setJunction` (`prune.ts:214`; Z21). Each reversed comparator survives `test/growth/s5cd/` (95 / 95) and changes 0 of the 44 registered runs: all three paths are unreached there. The kill of the same reversal at `newJunction` (Z18) shows the probe would see it. This extends the builder's R10-2, which lists Z20's and Z21's sites but not Z19's. | One hand case per site, each asserting the record's `arms` in `compareKeys` order: a street snapping onto an S5c junction whose existing arm sorts after the new way, the same onto a standing T, and a pruned street leaving a junction that keeps two arms. | M4 |
| N-c1-2 | J302 Q8's "the two radians-per-centidegree doubles are never swapped" is held only by `legality.ts` importing `heading.ts`'s `RAD_PER_CDEG`. Z25 (`collinearCdeg * (PI / 18000)`) survives the folder, yet the two limits differ: `600 * RAD_PER_CDEG` = `0.10471975511965978`, `600 * (PI / 18000)` = `0.10471975511965977`. | A boundary pin in `legality.test.ts`: `crossingMatrix('organic').act('secondary', 'secondary', 600 * RAD_PER_CDEG)` is `'cross'`; the next double up is `'T'`. | M4 |
| N-c1-3 | Two comparator mutants are equivalent. Z22 reverses the enceinte feature order (`proposals.ts:373`), but an M0 town has one enceinte, so the sort has one element. Z23 reverses `sofar`'s key tiebreak (`capacity.ts:221`), but that reorders only equal `value`s, and the cut point read is the value itself; at most the float sum `total` moves in its last bit, and only on a tie. | None. Z22 becomes reachable when a site has two enceintes (M1's presets), and the order is then fixed by `compareKeys` already. | — |
| N-c1-4 | Refusals met (J264, J290, N-58). M0-c-05's 44 registered runs refuse 0 runs, before and after the round. Inside them: `W_END_UNMARKED` ×1 on plain seeds 9, 17, 20, 23 and F-NUM `reject: E_BELOW_MIN_EDGE` ×1 on plain seeds 20, 23 (`flatFixture(seed)`, defaults, via `fixtureRun`). Class: our own intermediate. Verdict: MAKE-IT-SUCCEED. The count did not rise. Separately, RELATED's bench output printed `site: relief-60 (default): 2 runs, S6 ok 1; refused S5 E_SELF_INTERSECT ×1` (the `site` harness, seeds 1 – 2, test size), outside c-05's families. | (Round S9: the four unmarked ends are done.) For the session: a fix round for the six inner refusals, the builder's R10-1. Triage the relief-60 S5 refusal by its owner (which S5 step refuses, and whether the input is lawful). | session (fix queue) |

## Hardening round S2 (lane `build/M0-c-05-fix-s2`, 2026-10-14): R-36 / Q55, N-c1-1, N-c1-2, queue L29

The session opened this round as M0-c-05's hardening round (J237 (2)) on the inventory's two FIX-NOW rows (N-c1-1,
N-c1-2), the refusal census's line R-36 (queue Q55) first, and the queue row L29. Every edit lies inside the item's
owns: `src/growth/proposals.ts` and `src/growth/index.ts`; the tests `test/growth/s5cd/{legality,growth,prune}.test.ts`
and the new `testkit/test/layout/growth-s5cd/intermediates.test.ts`. `legality.ts`, `prune.ts`, `heading.ts` and
`capacity.ts` are unchanged. Choices row C-0384; CLEAN-ROOM row L-0575. No git.

| row | outcome | change | pin (test) | mutant → result |
|---|---|---|---|---|
| R-36 / Q55 | **FIXED (the reporting) and PINNED; Q55 DONE by the pin** | `proposals.ts`: a dead end the kernel will not mark (`W_END_UNMARKED`) is counted under the S5c record's new key `intermediates`, no longer in `refused`; `refused`'s doc says what it holds (kernel refusals of a step's insert other than F-NUM's precision codes). The walk is unchanged. | testkit `intermediates.test.ts` *S5c absorbs its own intermediates on the registered plain seeds (census R-36)*: plain 9, 17, 20, 23 each run whole; every S5c and rim record's `refused` is `{}`, no batch and no prune refused; one unmarked end per seed under `intermediates`, its street standing (`ends` `dead`, `to` a bearing); at 20 and 23 F-NUM's `re_propose` then `reject` (`E_BELOW_MIN_EDGE`) on that street's proposal; over the four, 4 unmarked and 2 rejects | R1 (the count back in `refused`, the line's mutant) red; R0 (the round-start `proposals.ts`) red, both at *plain seed 9 … stage 1's refused: expected { W_END_UNMARKED: 1 } to deeply equal {}* |
| N-c1-1 | **PINNED at `joinState` (Z20) and `pruneAndTrim` (Z21); `snapArm` (Z19) EQUIVALENT by unreachability, its premise PINNED** (round S9: a dead end's T can stand off the line of the way it names, so `snapArm` IS reachable; pinned by `ends.test.ts`, *that T is offered to the snap …*, red with the arms unsorted) | none to the code | growth.test.ts *joinState: the arms of the junction snapped to are sorted by compareKeys (`way:10` before `way:5`), its kind X at four arms*; prune.test.ts *a short dangling secondary pruned from a junction of three arms leaves its two others sorted by compareKeys (`way:10` before `way:7`)*; legality.test.ts *a junction a way runs through is never snapped to: the step meets the way there in a T* | Z20 (reversed) red, Z20b (left unsorted) red, Z21 (reversed) red, P1 (a snap taken before the hit at t = 1) red on the premise test; Z19 (snapArm reversed) survives the folder, 100 / 100 |
| N-c1-2 | **PINNED** | none to the code | legality.test.ts *the 6° limit to the bit: a turn of 600 · RAD_PER_CDEG crosses, the next double up stops in a T (heading.ts's constant, never π ÷ 18 000)*: both signs, on `crossingMatrix('organic', 600)` and on the regime rules' matrix; the test also asserts `600 · (π ÷ 18 000)` lies below the limit, so it reads which double was taken | Z25 (`collinearCdeg * (π ÷ 18 000)`) red; N2b (`≤` → `<` at the limit) red |
| L29 | **FIXED** (the row's own API-surface change: the index lists names; none added, removed or renamed) | `growth/index.ts`: the seven `export *` lines → one `export { … }` and one `export type { … }` per module, the names the `export *` lines gave | growth.test.ts *its values are the 68 its modules gave through `export *` before it listed them*; the types by the TypeScript checker's census below | L29a (`wrapAngle` dropped from the list) red |

**R-36 in detail.** Before the round `deadEnd` counted `W_END_UNMARKED` in the record's `refused`, the key whose doc read
"Kernel refusals other than F-NUM's codes, by code (each step left out)": the report read as a refusal, though nothing
was refused — the step stands, the street stands with a bearing for its `to`, and the run succeeds (census R-36: our own
intermediate, verdict (a)). No other report carries it: S5c writes no warning for it and calls no `report.bug`; a
pipeline `bugs` row is written only for a refused stage run (`report.ts` `stageRefused`) or a stage's own `bug` call, and
S5c returns ok. F-NUM's `reject` is §5.2's own report line in `rungs`, the ladder's key, and stays there. The record gains
one required key, `intermediates: Record<string, number>` (an additive field of `S5cRecord`; no export added, removed or
renamed; the record is in memory only — the model digest covers the arenas, so no digest, golden or register moves). Its
readers in the tree: none read S5c's `refused` but `growth.test.ts`'s planted `E_INVARIANT` (unchanged, green). This is a
vetoable call (round S9: the key counts a kernel refusal of the mark alone now, 0 on every run): if the session reads the new key as a record-format change (rule (3)), the fallback keeps the count in
`refused` and the pin asserts `refused` holds `W_END_UNMARKED` alone — the walk and the census are the same either way.

**Census (J264 (5), N-58), before = after, measured.** The 44 registered runs (`fixtureRun` = `flatFixture(seed)` → S3 →
S4 → `runS5`: plain 1 – 24, 900 ha 1 – 10, small 1 – 10), each run on the round-start `proposals.ts` and on the round's,
in the lane's mirror:

| | before | after |
|---|---|---|
| runs refused (S3, S4 or S5) | 0 / 44 | 0 / 44 |
| S5c / rim `refused` | `W_END_UNMARKED` 4 (plain 9, 17, 20, 23) | none |
| S5c / rim `intermediates` | (no key) | `W_END_UNMARKED` 4 (plain 9, 17, 20, 23) |
| F-NUM `reject` (`rungs`) | 2: plain 20 proposal 35, plain 23 proposal 20, `E_BELOW_MIN_EDGE` | the same 2 |
| batch refused / prune refused | 0 / 0 | 0 / 0 |
| streets ending `snap` | 0 | 0 |

Lawful-input refusals 0 → 0; the reported refusals of the family 4 → 0 (the four were never refusals: reporting fixed);
the intermediates 6 → 6, each now under its own key. NO-SHIFT: every run's S5 output hashed with `refused` and
`intermediates` folded into one unmarked count (the S5c and rim records' other fields, the prune and S5d records, the
state's ways and junctions, the arena's way lines) — aggregate `58802231b599ab93` before and after, 44 of 44 run digests
equal.

**N-c1-1 in detail: why `snapArm` is unreachable.** `legal` takes a snap only when no hit ended the step first
(`ends === null && snapped !== null`), and the snap moves the step's end exactly onto the junction. Every junction S5c
makes is an exact end of one of its own streets' segments — the origin T is the street's first point, an X a vertex the
street lays at the crossing, an end T its last point — and every standing junction `growthArea` hands it is an arena
vertex of a way whose segments end there. On lattice (integer) coordinates the hit parameter of such a segment is exactly
t = 1, so the hit loop meets that way in a T before the snap is read. A segment escapes the hit only when `ignored` — it
passes through the step's start (then it is collinear with the step, and the snap's square test refuses the junction) —
or when it is the street's own (the own-street test refuses it) or parallel to the step (the square test again). So a
snap happens only onto a junction with no way within 1 cm: a hand-built area's free point (legality.test.ts's
`junction:5`), never one S5c made. `snapArm` (it looks the snapped id up among the record's own junctions) and
`joinState`'s snap branch run only on hand-built input; the 44 registered runs end 0 streets by a snap. `joinState` is
exported, so its own contract is pinned directly; `snapArm` is private and no lawful input reaches it, so Z19 is
equivalent on every lawful input. The premise is pinned instead: if a later change lets a snap reach a junction on a way
(P1), the premise test turns red first, and `snapArm` then needs its hand case (M1, when squares or free junction points
enter S5c's area).

**L29: the export census (TypeScript checker, `getExportsOfModule`, names with value / type kind).** Before and after
byte-identical (sha256 `e4e7d99c…`): `growth/index.ts` 137 (boundary 28, mainRoads 26, heading 11, legality 21, proposals
30, prune 4, capacity 18; `GrowthStage` is mainRoads' and re-exported by proposals, listed once), the package barrel 692.
Values 68, types 69.

**Self-check (J183), in the lane's one mirror** (`waves/selfcheck-build-M0-c-05-fix-s2`, isolated: no link into the
tree, `@plat/*` realpaths inside it), each mutant `vitest run --maxWorkers=1 --bail=1` on `packages/layout/test/growth/s5cd/`
(R0, R1: `packages/testkit/test/layout/growth-s5cd/intermediates.test.ts`), the file restored from the tree and
`cmp`-clean after each. The clean folder: 6 files, 100 / 100.

| id | mutation | promise | result |
|---|---|---|---|
| R0 | the round-start `proposals.ts` (the count in `refused`) | R-36: an intermediate is never a refusal | red: *plain seed 9 … stage 1's refused* |
| R1 | `rec.intermediates[…]` → `rec.refused['W_END_UNMARKED']` (the unmarked end promoted to a refusal) | R-36 (the line's mutant) | red: the same |
| Z25 | `crossingMatrix`'s limit `collinearCdeg * (π ÷ 18 000)` | N-c1-2 | red: *the 6° limit to the bit …* |
| N2b | `Math.abs(turnRad) <= limit` → `<` | N-c1-2 (the boundary) | red: the same |
| Z20 | `joinState`'s arms sorted in reverse | N-c1-1 | red: *joinState: the arms of the junction snapped to …* |
| Z20b | `joinState`'s arms left in append order | N-c1-1 | red: the same |
| Z21 | `pruneAndTrim`'s `setJunction` arms sorted in reverse | N-c1-1 | red: *a short dangling secondary pruned from a junction of three arms …* |
| P1 | the hit loop skips a hit at t ≥ 1 when a junction was snapped (the snap reaching a junction on a way) | N-c1-1 (Z19's premise) | red: *a junction a way runs through is never snapped to …* |
| Z19 | `snapArm`'s arms sorted in reverse | N-c1-1 | survives (100 / 100): equivalent, unreachable (above) |
| L29a | `wrapAngle` dropped from the index's list | L29 | red: *its values are the 68 …* |

10 mutants: 9 red, Z19 equivalent (unreachable; its premise P1 red).

**Gates (J193 relative locality, W = 1).** `install --frozen-lockfile` 0; `lint` 0 (eslint 1142 files, 0 errors; the
`probe-red` check reports every planted line of `zz-probe.ts`); `build` 0 (`tsc -b` and the bundles); NEAR (the item's
own test files, full strength): 15 files, 146 / 146, exit 0 (re-run 2026-10-18 on the relaunched container, the owned
files as above); RELATED@1000 over `src/growth/proposals.ts` and `src/growth/index.ts`: 210 files, 2573 / 2573, exit 0
(2026-10-14, W = 1, the sources unchanged since). The lane's mirror is deleted.

## Closing check S2 (lane `check/M0-c-05-close-s2`, 2026-10-18 – 19): hardening round S2

Verdict PASS (`checks/M0-c-05-s2.md`). Q55 is DONE by the R-36 pin. None of these rows is a blocker; each goes to the
hardening pass (M4) unless it says otherwise. The mutant names are the verdict file's.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s2c-1 | Z21b (`pruneAndTrim`'s `setJunction` arms left as filtered, no sort) survives `test/growth/s5cd/` 100 / 100. The seat judges it equivalent: every arm list reaching the prune is already sorted (`newJunction`, `snapArm`, `joinState` and the prune each sort), and a filter keeps the order. Z21 (the comparator reversed) is red on the round's prune pin, so the sort's direction is held. | None while every writer of a junction's arms sorts. If a later stage hands the prune a junction it did not sort, add a hand case with unsorted entry arms. | M4 |
| N-s2c-2 | Z19 (`snapArm`'s arms reversed) survives the folder 100 / 100, and Z19t (`snapArm` throws on entry) passes NEAR's 15 files 146 / 146; the 44 registered runs end 0 streets by a snap. Judged by this seat (not from the builder's label): equivalent by unreachability on M0's lawful inputs, because every junction S5c meets is an exact end of an indexed way segment, `crossParams` accepts t = 1, and the step meets that way in a T before a snap is read (the verdict file's §(2)). The premise is pinned: P2 (a snap taken before the hit at t = 1) is red on *a junction a way runs through is never snapped to …*. | When squares or free junction points enter S5c's area (M1's presets), `snapArm` becomes reachable: add N-c1-1's hand case for it then (a street snapping onto an S5c junction whose existing arm sorts after the new way). | M1 |
| N-s2c-3 | NO-SHIFT was not re-measured byte for byte by this seat: no pre-round image of `proposals.ts` exists in the tree without git. The seat's after-image aggregate over the state's ways, lines and junctions, the streets and the prune of the 44 runs is `9030605526592793` (its own field set, not comparable with the builder's `58802231b599ab93`, which folds `refused` and `intermediates` into one count). Every count and proposal id equals the C1 check's recorded before-figures, RELATED's goldens are green, and the round's code change is one counter's key, so the claim is PLAUSIBLE. | Optional for the session: re-run the census probe on main's `proposals.ts` (fetched read-only) at the round's commit to make it CONFIRMED. | session (optional) |
| N-s2c-4 | Refusals met (J264, J290, N-58). M0-c-05's 44 registered runs (plain 1 – 24, 900 ha 1 – 10, small 1 – 10, `fixtureRun`) refuse 0 runs after the round, as before. The six inner events (`W_END_UNMARKED` ×1 at plain 9, 17, 20, 23 under `intermediates`; F-NUM `re_propose` + `reject E_BELOW_MIN_EDGE` at plain 20 proposal 35 and 23 proposal 20, in `rungs`) are lawful input, class OUR OWN INTERMEDIATE, absorbed inside S5c (verdict (a)); reported refusals 4 → 0, runs refused 0 → 0, the census did not rise. Separately, RELATED's bench output printed `site: relief-60 (default): 2 runs, S6 ok 1; refused S5 E_SELF_INTERSECT ×1` (the `site` harness, relief-60 × default, seeds 1 – 2, test size), outside c-05's families. | For the session: the relief-60 S5 refusal stays with its owner (Q46's class, M0-c-02), replayable by the `site` harness at relief-60 default seeds 1 – 2. Nothing for c-05. | session (fix queue) |


## Hardening round S3 (lane `build/M0-c-05-fix-s3`, 2026-11-10): Q150 (R13), Q98, Q149

The session opened this round as M0-c-05's hardening round S3 (J237 (2), J238; the second re-triage's entry M0-c-05,
class COMPOUNDS, J722; rulings J751) on three open queue rows: Q150 (the session's line, under R13) first, then Q98 and
Q149. **No source file changed.** The six owned growth sources hash as round S2's landed record has them
(`proposals.ts` e98c7926…, `heading.ts` a7151d06…, `legality.ts` 806db60f…, `capacity.ts` 30c60abe…, `prune.ts`
25ae79b2…, `index.ts` 3cef1142…). The edits are tests inside the owns: `test/growth/s5cd/prune.test.ts` (changed) and the
new `test/growth/s5cd/through.ts` (support), `draws.test.ts` (Q150) and `seeds.test.ts` (Q149). `boundary.ts`,
`mainRoads.ts` and `test/growth/s5ab/` (M0-c-04's) and M0-x-04's `pipeline/base.ts` were read, never edited. No export,
index or message text moved; no digest, golden or register is re-recorded, because no output moves. Choices row
C-0495; CLEAN-ROOM row L-0814. No git.

| row | outcome | change | pin (test) | mutant → result |
|---|---|---|---|---|
| Q150 (R13) | **MEASURED; outcome (a): the frame is the cause; NO source change; CARRIED to M1** (J238 (1)'s proof in C-0495 and below) | none to the code | `draws.test.ts`: *Q150: the growth stage draws at every seed of the site fixture from the sweep's boundary frame (1 100 ha, 50 ha walled)* (seeds 1 – 12: stage 1 seeded, proposals made, the growth stage's own streams drawn); *… below the boundary, at M0-d-09's test frame (400 ha, 12 ha walled), the growth stage has nothing to draw for* (seeds 1, 4, 9: no seed in any stage, no top-up, 0 draws; at seed 4 the `{ S5: 1 }` reroll moves S5's root with 0 growth draws, so the move is S5b's) | Q150-a (S5c's stage reads `growthStreams(slice)`, never its own `ctx.stream`) red; Q150-b (no seed ever pushed) red; both at *seed 1 … expected 0 to be greater than 0* (Q150-a at `draws.test.ts:31`, the draws; Q150-b at `:29`, stage 1's seeds) |
| Q98 | **FIXED and PINNED** | `prune.test.ts:83` (now :85, under a two-line comment): the dense core's (and every regime's) prune block width is derived from regimes.json — `tables.table('regimes').pair(gs.regime, 'blockDepthFloorM')[0] × 100` — and is no longer the literal 3 000 / 4 500 / 3 000 cm | the test itself: green on the shipped table (6 / 6); green on a mirror copy of regimes.json with the dense core's floor at 37 m (6 / 6; the prune then runs at 3 700 cm) | Q98-a (the literal restored, floor at 37 m) red: *seed 1 … expected 3700 to be 3000* |
| Q149 | **JUDGED: the EXPECTED OUTCOME of the frame under C-0254 (3), not a growth defect; PINNED with its reason; the seed lattice's phase REPORTED (N-s3-1)** | none to the code | `seeds.test.ts`: *Q149: no secondary street at flat seeds 2, 3 and 6 on the 900 ha / 30 ha walled frame — the frame, not a defect* (per seed: the replay equals the registered run's S5 root; 0 growth draws; every stage's S5c record `[k, 0 seeds, 0 proposals, 0 streets]`; stage 1's clear stretches each shorter than the 80 m pitch; stages 2 and 3 with no arterial point clear by D; the same seed at 1 100 / 50 ha grows secondaries) | Q149-a (the seeds' clearance from bands and reservations dropped) red: *expected 38 to be +0*; Q149-b (the pitch halved, S / 4) red: *expected 19 to be +0* (both at `seeds.test.ts:156`, the run's growth draws) |

**Q150: the sweep.** The probe ran in the lane's mirror. It used the base registration (M0-x-04's `registerBase`) with S6
and S8 as no-op stages, and S5's context wrapped so that every call on a stream S5 opens is counted. Each draw is
assigned to its sub-stage by the call stack (`capacityStep` → S5d, `growthStep` → S5c, `mainRoadsStep` → S5b). Each
seed ran at reroll 0 and under `{ S5: 1 }`, and S5's stage root was read. The site fixture (`RIVER_BLUEPRINT`), seeds
1 – 12, on eight frames (frame ha / walled ha), each frame at reroll 0 and 1 (192 runs):

| frame (ha / walled ha) | seeds run | S5c draws (seeds) | S5d draws (seeds) | S5b draws (seeds) | S5 root moved under {S5: 1} (seeds) | moved with no S5c / S5d draw | stage-1 seeds min-max | stage-2 seeds | stage-3 seeds min-max | refusals | ms per run |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 400/12 | 12 | 0 | 0 | 6: 1, 2, 4, 6, 8, 9 | 2: 4, 9 | 2: 4, 9 | 0-0 | [0] | 0-0 | 0 | 7 s |
| 900/30 | 12 | 9: 1, 2, 4, 6, 7, 8, 10, 11, 12 | 0 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 10: 1, 2, 3, 6, 7, 8, 9, 10, 11, 12 | 1: 9 | 0-2 | [0] | 0-1 | 0 | 17 s |
| 1000/40 | 12 | 10: 1, 2, 3, 4, 6, 7, 9, 10, 11, 12 | 0 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 11: 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12 | 1: 5 | 0-2 | [0] | 0-3 | 0 | 28 s |
| 1100/50 | 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 9: 1, 2, 3, 6, 7, 8, 9, 10, 11 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 3-7 | [0] | 0-7 | 0 | 25 s |
| 1200/60 | 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 5-7 | [0] | 0-12 | 0 | 31 s |
| 1600/100 | 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 7-16 | [0] | 0-22 | 0 | 45 s |
| 2000/160 | 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 23-28 | [0] | 2-44 | 0 | 56 s |
| CITY 2500/220 | 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 35-42 | [0, 1] | 15-52 | 0 | 72 s |

The fusion fixture (`FLAT_BLUEPRINT`) on the same frames (1 000 / 40 and 1 100 / 50 aside; 144 runs), and at 1 100 / 50
apart (24 runs: S5c draws at 12 / 12, the root moved at 12 / 12, stage-1 seeds 6 at every seed):

| frame (ha / walled ha) | seeds run | S5c draws (seeds) | S5d draws (seeds) | S5b draws (seeds) | S5 root moved under {S5: 1} (seeds) | moved with no S5c / S5d draw | stage-1 seeds min-max | stage-2 seeds | stage-3 seeds min-max | refusals | ms per run |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 400/12 | 12 | 0 | 0 | 8: 1, 2, 3, 5, 6, 9, 11, 12 | 2: 6, 9 | 2: 6, 9 | 0-0 | [0] | 0-0 | 0 | 1 s |
| 900/30 | 12 | 9: 1, 4, 5, 7, 8, 9, 10, 11, 12 | 0 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 3: 2, 3, 6 | 0-2 | [0] | 0-0 | 0 | 2 s |
| 1200/60 | 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 8-8 | [0] | 0-1 | 0 | 3 s |
| 1600/100 | 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 15-18 | [0] | 0-1 | 0 | 4 s |
| 2000/160 | 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 28-30 | [0] | 0-3 | 0 | 6 s |
| CITY 2500/220 | 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 12: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 | 0 | 42-44 | [0] | 2-9 | 0 | 8 s |

Over the 360 runs no stage was refused. **The verdict, outcome (a).** S5c draws only for a proposal. Every proposal
draws its first curvature and its first step's length, and a proposal comes only from a seed. S5d draws only when an
unwalled stage's top-up grows its rim. The draws vanish below **1 100 ha with 50 ha walled**. In the sweep's frames, the
growth stage draws at every seed of the sample from 1 100 / 50 up (1 100, 1 200, 1 600, 2 000 and CITY: 12 / 12 each,
and the reroll moves S5's root at 12 / 12 each). Below it the count falls: 10 / 12 at 1 000 / 40, 9 / 12 at 900 / 30
and 0 / 12 at M0-d-09's test frame, 400 / 12.

**Why a small frame gives S5c and S5d nothing to draw for:**
- **Seeds (C-0254 (3)).** A seed is a point every S / 2 (80 m at walled CITY) along an arterial run, from S / 2. It must
  lie at least the clearance D (83 m walled, 33 m ribbon) from setback lines, walls, shores and reservations, and at
  least S / 2 from standing junctions.
- **Stage 1 on a small frame.** The radial runs go from the plaza to past the wall. They are clear only on a stretch
  shorter than the pitch, between the plaza's clearance and the wall's. The seed points at 80 m and 160 m fall inside
  the two clearances. This was traced at the fusion fixture's seed 2 on 900 / 30: three runs of 251 – 274 m, clear from
  88 – 112 m to 140 – 160 m.
- **The walled ring and the ribbon.** No arterial point of the region is clear by D at all. The ring's best is 24 – 28 m
  against D = 83 m; the ribbon's is 8 – 22 m against 33 m.
- **S5d draws at no seed of any frame.** On the fixture's stand-in demand no unwalled stage is short by more than 5 %
  (`topUp` `none` in all 360 runs), and a walled stage's top-up is M1's (C-0254 (11)). That is the design's "a stage
  within 5 % takes none". **No seed of the sample fails to draw at or above the boundary.**

**For M0-d-09's pair.** At its test frame the growth stage proper (S5c, S5d) draws at no seed. The `{ S5: 1 }` pair's
moves there come from S5b's draws alone: site seeds 4 and 9, fusion seeds 6 and 9 (`growth.mainroad`, M0-c-04's). This
matches the queue row's figures. The session's seam at seed 4 (J712) therefore reads an S5b re-draw. No file of another
item moves (no source change). `bench/test/determinism/runner.test.ts` was read, never edited.

**Carried to M1 (J238 (1)).** The question for the growth stage's owners, whether S5c and S5d should draw at every seed
of a small frame, is answered: by its rules they have nothing to draw for there. Whether a small frame should seed
otherwise (N-s3-1) is a change of S5c's seeding contract, carried with S2's real demand to M1.

**Q98 in detail.** The literal was the only reading of the floor in the item's tests. `legality.test.ts`'s clearances
(83 m walled, 33 m ribbon) and seed spacings are unchanged by a 37 m floor: max(37, 80) + 3 = 83 m. A 37 m floor moves
the prune's block width to 3 700 cm and the prune with it; the test follows the table.

**Q149 in detail.** The rows are integration-g15's N-2 and CP's hand-back. On the 900 ha / 30 ha walled frame the fusion
fixture's seeds 2, 3 and 6 hold no S5c seed in any stage. This holds in the base run and in the replay alike.

| seed | stage 1 (dense core, ≈ 18.6 ha): clear stretches (m) vs the 80 m pitch | stage 2 (walled rings, ≈ 11 ha): best clearance vs D 83 m | stage 3 (ribbon, ≈ 4 ha): best clearance vs D 33 m |
|---|---|---|---|
| 2 | 65, 55, 65 (sampled every 5 m; none holds a seed point) | 24.6 m | 22.3 m |
| 3 | 65, 60, 45 | 24.5 m | 8.0 m |
| 6 | 45, 40, 50 | 25.8 m | 21.3 m |

(seeds 1, 4, 5 on the same frame: stage-1 stretches 40 – 60 m, and a seed point fell in one, 1 – 2 seeds, 1 – 2
streets.)

Read against §4.4 S5c, the outcome follows the design's rules:
- walled regimes grow district-scale secondaries only, with a separation floor of 160 m at CITY;
- legality forbids a run within D of a wall, a setback band or a reservation within 30° of parallel, and a seed's
  proposal leaves square to its radial arterial, along the plaza and the wall;
- "a stage with no seed inside its boundary … grows nothing".

The frame is a seventh of §12.2's 220 ha walled. On Q150's boundary frame the same three seeds seed stage 1 (6 seeds
each) and grow 7, 4 and 8 streets (the pin's witness). **The refusal census does not rise:** no refusal is involved,
and growing nothing is not a refusal.

**The refusal census (J264 (5), N-58), before = after.** No source changed, so the census holds by construction. It was
also measured on the round's tree (round S2's 44 registered runs in the mirror: `flatFixture` → S3 → S4 → `runS5`, plain
1 – 24, 900 ha 1 – 10, small 1 – 10): runs refused 0 / 44; S5c and rim `refused` {} everywhere; `intermediates` `W_END_UNMARKED` 4; F-NUM `re_propose` then `reject` (`E_BELOW_MIN_EDGE`) 3 — plain 20 p35 and plain 23 p20 as round S2 measured, and small 6 p4, new on the current base since round S2 (M0-c-04 S5's and M0-c-02 S6's landings moved S5's input there; this round changed no source): OUR OWN INTERMEDIATE, absorbed by F-NUM's ladder (C-0085), the run whole; batch and prune refused 0 / 0; streets ending `snap` 0. Over the sweep's 360 pipeline runs: 0 stages refused. Lawful-input
refusals 0 → 0.

**Notes for the session (not built here).**
- **N-s3-1 (REPORTED; C-0254 (3) contract; carried to M1 with Q150).** The seed lattice is anchored at each arterial
  run's start, with its first point at S / 2 = 80 m. That point lies inside the clearance D = 83 m of whatever the run
  starts on (the plaza, or the wall where a run starts there). A stage-1 stretch between the plaza's clearance and the
  wall's is therefore seeded only where a lattice point (160 m, 240 m, …) falls in it. A lattice anchored on each clear
  stretch would seed stage 1 at the fusion fixture's seeds 2, 3 and 6 on 900 / 30 (traced: their stretches exist). The
  frames' other seeds that do not draw were not traced: the site fixture's 3, 5 and 9 on 900 / 30, and 5 and 8 on
  1 000 / 40. Such a lattice would also move every S5 output at every frame. That is a change of S5c's seeding contract (rule (3) of the round),
  for the session's ruling. Each case fails safe: the stage grows nothing, reported by its record.
- **N-s3-2 (PLAUSIBLE, read from the code; M0-x-04 / M0-c-05 contract).**
  - In the pipeline, `s5cStage(k)` and `s5dStage(k)` open the growth streams afresh through `ctx.stream` at each stage
    k (`proposals.ts:1015 – 1016`, `capacity.ts:404 – 405`). The stream key holds no k (`runner.ts` `ctx.stream`), so
    each stage's S5c, and S5d's rim, starts the same draw sequence.
  - `runS5`, this item's composition outside the runner, continues one set of streams across the stages. C-0254's "the
    rim grows from them, continued" reads as that.
  - Both are deterministic, with no refusal. The draws are correlated across stages in the pipeline only.
  - Not this round's to change, because it touches the stage's contract with the runner. Reported.
- **N-s3-3 (informative).**
  - The walled-rings stage holds no seed at any frame up to 2 000 / 160, and at most one at CITY (site; none on the
    fusion fixture). A ring between two walls is narrower than about twice the clearance, so the design's legality
    leaves it nothing to grow (its lanes are S8's).
  - `draws.test.ts` costs about 5 minutes at W = 1 (12 site runs at 1 100 / 50, 4 at 400 / 12).
- **N-s3-4 (for the session: foreign RELATED reds, not this item's).**
  - RELATED@1000 (2026-11-11) failed four tests in two bench files, all on relief-60 default seed 2 at the test size:
    `bench/test/site/compose.test.ts:268` (Q122's "refuses at S5": expected 1 refused stage, got 0) and three in
    `bench/test/site/spike.test.ts` (the water-gate count, expected 2 got 4; the strip receipt, expected 138 got 466;
    `:545`, "S5 refused, S6 not reached": `s6` is now defined).
  - Cause: S5 no longer refuses at relief-60 seed 2 (the `site` harness printed `relief-60 (default): 2 runs, S6 ok 2;
    refused none`; rounds S1 – S2 met `refused S5 E_SELF_INTERSECT ×1` there, N-c1-4 / N-s2c-4, Q46's class, M0-c-02).
    These tests pin that old refusal. The move came with the base of 2026-11-10 07:17 (M0-c-04 S5's held enclosure,
    M0-c-02 S6's landing, `boundary.ts`, `pipeline/base.ts`, `enceinte/*`), or with M0-c-01 S4's siting in flight. It
    did not come from this item: none of its sources changed in this round, and they hash as round S2's record.
  - Refusal census: one lawful S5 refusal fewer outside c-05's families (good news). The bench tests' owners re-pin
    relief-60 seed 2. Replay: the `site` harness, relief-60 default, seeds 1 – 2, test size.

**Mutant table (the lane's mirror, W = 1, `--bail=1` on the pin's file; each mutated file restored by copy and `cmp`
before the next).**

| mutant | where | pin | result |
|---|---|---|---|
| Q98-ctl (control) | regimes.json dense core `[37, 45]` | `prune.test.ts` | green 6 / 6 |
| Q98-a | the literal restored, floor `[37, 45]` | `prune.test.ts` | **red**: seed 1, expected 3700 to be 3000 (`prune.test.ts:85`) |
| Q150-a | `s5cStage.run`'s streams from `growthStreams(slice, reroll)`, not `ctx.stream` | `draws.test.ts` | **red**: seed 1, expected 0 to be greater than 0 (`:31`, the draws) |
| Q150-b | `growthArea` pushes no seed | `draws.test.ts` | **red**: seed 1, expected 0 to be greater than 0 (`:29`, stage 1's seeds) |
| Q149-a | `growthArea`'s seed clearance only from shores | `seeds.test.ts` | **red**: seed 2, expected 38 to be +0 (`:156`, the growth draws) |
| Q149-b | the seed pitch S / 4 | `seeds.test.ts` | **red**: seed 2, expected 19 to be +0 (`:156`) |

**Gates (W = 1, in the tree, after the last test edit).** install --frozen-lockfile 0; lint 0 (eslint 1302 files, 0 errors, the probe red on every planted line, 9 whole-tree checks); build 0 (tsc -b ok) — re-run 2026-11-11 after a container restart, no file under `packages/`, `bench/` or `tools/` changed since NEAR; NEAR (full strength) `test/growth/s5cd/` + `testkit/test/layout/growth-s5cd/` 17 files 164 / 164 exit 0 (1 203 s); RELATED@1000 over the six owned growth sources: exit 1, 273 files (271 passed, 2 failed), 3 442 tests (3 438 passed, 4 failed), 9 540 s (2026-11-11 18:49 – 21:28, W = 1, re-run after the container restart killed the 2026-11-10 09:00 run). Every one of the item's own test files is green; the four reds are foreign (N-s3-4), none on a file this item changed (it changed no source). The lane's mirror was deleted once the mutants were done.

## Closing check S3 (lane `check/M0-c-05-close-s3`, 2026-11-11 – 12): hardening round S3

Verdict PASS (`checks/M0-c-05-s3.md`). Q150 is confirmed at outcome (a) and carried to M1; Q98 is fixed and pinned; Q149
is judged and pinned. None of these rows is a blocker. The mutant and log names are the verdict file's.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s3c-1 | **The seed lattice's phase decides the band below Q150's boundary** (confirms the builder's N-s3-1 with the seat's own figures). K7t (the same rules, the lattice shifted by S / 4 = 40 m) seeds stage 1 at flat 900 / 30 seeds 2, 3 and 6 (3 seeds each) and leaves 2, 3 and 1 secondaries after the prune (31 – 167 m; at seeds 2 and 3 one reaches the wall's band; one more pruned at each seed; 19 / 36 / 10 draws; 0 refusals). The site fixture's seeds that draw nothing below the boundary are the same case: at 900 / 30 seeds 3, 5 and 9 and at 1 000 / 40 seeds 5 and 8, stage 1 holds clear stretches of 3 – 63 m on one to three primaries (e.g. 900 / 30 seed 9: 90 – 117 m and 89 – 102 m along the run; 1 000 / 40 seed 8: 166 – 222, 84 – 147, 89 – 137 m), each shorter than the 80 m pitch, with every lattice point (80 / 160 / 240 m) inside the clearance (0.6 – 82 m from the reservation or the band against D = 83 m); stages 2 and 3 hold no arterial point clear by D (greatest 2 – 45 m against 83 m; 4 – 38 m against 33 m, one 5 m stretch without a lattice point). At M0-d-09's test frame (400 / 12) the cause is the geometry whatever the lattice: no arterial point of any stage is clear by D at seeds 1 – 12 (stage 1's greatest clearance 34.7 – 73.5 m). | The session's ruling with Q150 at M1: whether C-0254 (3)'s lattice should be anchored on each clear stretch (a change of S5c's seeding contract; every S5 output moves). Each case fails safe today (the stage grows nothing, its record says so). | M1 (session's ruling) |
| N-s3c-2 | **One sentence of the builder's section and of C-0495 is inaccurate.** "`topUp` `none` in all 360 runs" / "none is short on the fixture's stand-in demand": on the site fixture at 400 / 12, seed 11, stage 3 (the ribbon) is short and S5d's top-up runs — `topUp: 'grown'` at reroll 0 and under `{ S5: 1 }` (`sweep-river-400x12.jsonl`, and the seat's replay) — with a rim of 0 seeds, 0 proposals and 0 draws. The claim that matters stands: S5d draws at no seed of any frame (the seat's tally holds no growth draw at 400 / 12 at all). `draws.test.ts` reads seeds 1, 4 and 9 only, where `topUp` is `none`. | Correct the sentence at the item's next round (text only): "S5d's top-up ran once in the sweep (site 400 / 12 seed 11, stage 3) and its rim held no seed". | M1 (with Q150) |
| N-s3c-3 | **Q98's class in two other lines of the item's tests.** `legality.test.ts:44` reads the ribbon's floor as the literal `3_000` (`Math.max(3_000, 750) + 150`) and `:51` the walled rings' block depth as `4_500`. Neither is the dense core's row Q98 names: under a mirror regimes.json with the dense core's floor at 37 m the item's other 15 NEAR files stay green, 146 / 146 (F37), so M0-b-05a's re-signed dense-core floor turns no other test of this item red. | Derive both from regimes.json if M0-b-05a (or a later table round) re-signs the ribbon's or the walled rings' floor. | M4 (or b-05a's wave if it moves those rows) |
| N-s3c-4 | **RELATED's foreign reds (confirms the builder's N-s3-4).** RELATED@1000 over the six owned growth sources (tree, W = 1, run seed `PLAT_FUZZ_SEED=-1222870520`): 271 of 273 files, 3 438 of 3 442 tests. The four reds are `bench/test/site/compose.test.ts:268` (*relief-60 default seed 2 (test size) refuses at S5 …*: expected 1 refused stage, got 0) and three in `bench/test/site/spike.test.ts` (`:201` expected 2 water-gate wall edges, got 4; `:341` the strip receipt, expected 138, got 466; `:545` *relief-60, seed 2 (S5 refused, S6 not reached)*: `s6` is defined). All four pin an S5 refusal at relief-60 seed 2 that the base no longer makes (`site: relief-60 (default): 2 runs, S6 ok 2; refused none`). No test of this item is red and the round changed no source (the six sources hash as the landed record; their files carry the tree's restore time, before the round). | The owners of the two bench files re-pin on the current base (one lawful S5 refusal fewer). Nothing for c-05. | session (fix queue) |
| N-s3c-5 | **A refusal met outside the registered families (J264, J290, N-58): the trim's `removeEdges` answers `E_DEGENERATE` ('stretch') when the cut falls on the street's own end.** Site fixture, 2 000 / 160, seed 5, reroll 0, stage 3 (the ribbon): `way:65` (a provisional secondary of 33 m ending at the boundary) has its first exit, rounded to the lattice, at its end vertex (41442, 61855); `pruneAndTrim` splits there and asks `removeEdges` for the stretch from that point to itself; the kernel refuses; the prune counts `refused: { E_DEGENERATE: 1 }`, takes its new junction row back and leaves the street as it stood — still `provisional: true` in the S5 record, `ends: 'boundary'` (`degen.jsonl`; the same count at CITY seeds 4 and 8 under `{ S5: 1 }`, stage 3). The run is whole (0 stages refused, 13 trims and 11 prunes of the same batch committed) and the geometry is right (nothing lies beyond the boundary); the record's flag and the counted refusal are the shortfall. Input LAWFUL; class OUR OWN INTERMEDIATE; verdict MAKE-IT-SUCCEED. Not in the item's 44 registered runs (prune `refused` {} at all 44). Not this round's (no source changed). | A fix round of c-05: in the trim, a cut that equals the street's end is "nothing to trim" — mark the street final (`provisional: false`, an `end` junction as a trimmed street gets) without a `removeEdges` call; pin on site 2 000 / 160 seed 5. | session (fix queue; M0 hardening) |
| N-s3c-6 | **The census's inner events on the current base** (the 44 registered runs, `fixtureRun`: plain 1 – 24, 900 ha 1 – 10, small 400 / 60 1 – 10): 0 / 44 runs refused; S5c, rim, batch and prune `refused` {} everywhere; `intermediates` `W_END_UNMARKED` × 1 at plain 9, 17, 20, 23 (as round S2); F-NUM `re_propose` then `reject` (`E_BELOW_MIN_EDGE`) at plain 20 proposal 35 and plain 23 proposal 20 (as round S2) and at small 6 proposal 4 (not in round S2's figures), and one `re_propose` that then succeeds at plain 19 proposal 36; `topUp` `none` at every stage of the 44; 0 streets ending `snap`. These are the builder's figures. The third reject came with the base between rounds S2 and S3 (M0-c-04 S5's and M0-c-02 S6's landings), not with this round, which changed no source: before = after. LAWFUL input, OUR OWN INTERMEDIATE, absorbed by F-NUM's ladder (the proposal ends, the run whole). | With N-c1 / N-s2c-4's class at the hardening pass: the short-edge re-proposal that still rejects (three proposals in 44 runs). | M4 |

## Hardening round S4 (lane `build/M0-c-05-fix-s4`, 2026-11-12): Q189 (a) N-s3c-5, (b) N-s3c-3, (c) N-s3c-2

The session opened this round as M0-c-05's hardening round S4 (J237 (2), J238, J783) on queue row Q189's three rows, in
the order it set: (a) N-s3c-5, the round's one source change (`prune.ts`'s trim); (b) N-s3c-3, tests only; (c) N-s3c-2,
text only. Files: `packages/layout/src/growth/prune.ts` (changed), `packages/layout/test/growth/s5cd/legality.test.ts`
(changed), `packages/layout/test/growth/s5cd/trim.test.ts` (new). No export, folder index or barrel moved; no message
text moved; `PruneRecord` and every other record type are unchanged (J263 Q1, Q6). Q189 (d) (N-s3-1 / N-s3c-1, the seed
lattice's phase) is M1's by J783 and is untouched; `draws.test.ts` still pins Q150's boundary. No git.

| row | outcome | change | pin (test) | mutant → result |
|---|---|---|---|---|
| N-s3c-5 (Q189 (a)) | **FIXED and PINNED** (MAKE-IT-SUCCEED; a declared shift of the record) | `prune.ts`'s trim: when the cut vertex the kernel commits IS the street's end, on its last segment, and the street's `to` is its own `end` row, the new row is taken back, nothing is removed, no refusal is counted, and the street is made final as a trimmed street is | `trim.test.ts`: three hand cases (the exit 0.4, 2 and 26 cm short of the end), two real trims beside them (10 m and 30 m), and the two runs the closing check met (site 2 000 / 160 seed 5, `way:65`; CITY seed 8 under `{ S5: 1 }`, `way:82`) | L1-a (the fix reverted) red on the counted refusal AND the flag; L1-b, L1-c, L1-d, L1-e red (table below) |
| N-s3c-3 (Q189 (b)) | **FIXED and PINNED** (tests only, NO-SHIFT) | `legality.test.ts` *the clearance and its rules*: every regime figure read from regimes.json (the ribbon's floor, the walled rings' block depth, and with them the dense core's floor and separation and the ribbon's clearances and seed spacing) | the test itself under a regimes.json with the ribbon's floor 30 → 33 m and the walled rings' 45 → 48 m: green 40 / 40 | L2-a, L2-b (either literal restored) red; L2-c, L2-d (the source reading the old number for that regime) red |
| N-s3c-2 (Q189 (c)) | **CORRECTED** (text only; the ledgers append-only) | this section and this round's choices row carry the correction; round S3's section and C-0495 stand as written | none (rule (2): the text is the deliverable) | — |

**N-s3c-5: the trace, and where the session's reading differs from the code.** The queue row reads the cut as the first
exit "rounded to the lattice". On the code it is not: at the site fixture 2 000 / 160, seed 5, stage 3, `way:65`'s first
exit rounds to (41442, 61853), 2 cm short of its end (41442, 61855). `splitThrough` then places the cut by §3.6's
placement rule (step 2): a foot within `attractCm` (26 cm, `kernel/src/num/lattice.ts`) of an endpoint of the edge lands
on that endpoint. So the committed cut vertex IS the end, and `removeEdges` is asked for the stretch from the end to
itself (`E_DEGENERATE`, detail `stretch`). A first version of the fix, keyed on the lattice exit as the row reads, never
fired on the three runs (the mirror's probe: `way:65` and `way:82` still provisional, `E_DEGENERATE` still counted). The
fix therefore judges the cut vertex the kernel commits. It does what the finding needs: the street ends on the boundary
and nothing of it lies beyond. The arena takes the same writes as before (the split that lands on the end vertex, then the
new row taken back off it, as the refused path took it back); only the refused `removeEdges` call is gone.

The same case: CITY 2 500 / 220, seed 8 under `{ S5: 1 }`, stage 3, `way:82` (end (-49945, -78878)); and seed 4 under
`{ S5: 1 }`, stage 3, whose street the prune then removes (it is short and dangling, before and after), so there only the
counted refusal goes.

**What a trimmed street carries at its end, and what the untrimmed street now carries** (`prune.ts`, the trim's success
path, read field by field):

| field / row | a trimmed street (unchanged) | the untrimmed street (this round) |
|---|---|---|
| `st.provisional`, `st.way.provisional` | `false`, `false` | `false`, `false` |
| `st.ends`, `st.meets` | `'dead'`, `null` | `'dead'`, `null` |
| `st.way.to` | `{ kind: 'junction', id: <the cut's new row> }` | unchanged: `{ kind: 'junction', id: <its own end row> }` |
| the end's junction row | new: kind `end`, arms `[street]`, `generated(0)`, vertex row `junction:<n>` ordinal 0 at the cut; pushed to the record (and the state where the way stands there) | its own, already that shape (kind `end`, arms `[street]`, `generated(0)`, its vertex row at the end); kept in place |
| the old end's `end` row | dropped from the record and the state, its vertex row removed | it IS the end's row; kept |
| `st.points` | cut back to the cut | unchanged (it ends at the cut) |
| `jN` (the next junction id) | advanced by one | not advanced, so no later row of the batch is renumbered |
| `PruneRecord.trimmed` | one entry `{ way, cutAt, removedCm }` | no entry (nothing was removed; the record's type is not changed, J263 Q1) |
| `PruneRecord.refused` | — | no `E_DEGENERATE` (it was counted 1) |

The branch is guarded: the cut vertex equal to the end, the exit on the last segment, the street's `to` an `end` row whose
one arm is the street. Every provisional street S5c makes carries that row (`tryInsert`: a step that ends at the
boundary takes an `end` knot at its last point). Any other shape falls to the old path, whose refusal stays typed and
counted. The S5d rim's trim (`capacity.ts`, at the grown boundary) runs through the same code.

**The declared shift, before and after** (the lane's chain, `/home/user/maps-scratch/lanes/c05s4/chain/`, in the
mirror under a toggled `prune.ts`: every run derived twice, the old trim (`__PLAT_PRUNE_OLD`) and the fix, and every
firing of the new branch reported with its stage and street).

- *The item's 44 registered runs* (`fixtureRun`'s families: plain seeds 1 – 24, 900 ha seeds 1 – 10, 400 / 60 seeds
  1 – 10): **44 / 44 unchanged** — the S5 record's digest, the arena's way lines and junction vertices, every count and
  every refusal equal before and after; the branch fires in none of them (no such street).
- *Round S3's sweep frames* (flat 7 frames and river 8 frames, seeds 1 – 12, reroll 0 and `{ S5: 1 }`: 360 runs): the
  branch fires in **three runs, one street each**, and those three are the only runs whose S5 record moves. In every one
  the old record with the declared shift applied (the street's two `provisional` flags false, `ends` 'dead', `meets`
  null, one `E_DEGENERATE` fewer in that stage's prune) is byte-equal to the new record (`shiftExact` true on all 360).
  **No root moves** (the arena takes the same writes; only the refused call is gone), so no other item's pinned root
  moves with it. 357 runs: root and record unchanged.

| run (fixture, frame, seed, reroll) | stage, street | S5 root before = after | S5 record | stage 3 prune `refused` before → after | street before → after |
|---|---|---|---|---|---|
| river 2 000 / 160, seed 5, reroll 0 (the site case) | 3, `way:65` | `89f45edf09968b337de070c362f45678` | moved, exactly the declared shift | `{ E_DEGENERATE: 1 }` → `{}` | provisional → final |
| river 2 500 / 220 (CITY), seed 4, `{ S5: 1 }` | 3, `way:98` | `87317a1a1e26bd0567e9eb7f1c2358ff` | moved, exactly the declared shift | `{ E_DEGENERATE: 1 }` → `{}` | provisional, then pruned (short and dangling) → final, then pruned: no provisional street left before or after |
| river 2 500 / 220 (CITY), seed 8, `{ S5: 1 }` | 3, `way:82` | `73779461c698d3efba38c0f6afd20241` | moved, exactly the declared shift | `{ E_DEGENERATE: 1 }` → `{}` | provisional → final |

(The before figures of the three runs were re-measured raw by the second seat: the sweep's store computed its `B`
refusal and provisional fields after applying the declared shift to the old record, so they read as the after; the raw
re-run gives the figures in the table.) *Other items' tests that move with it:* **none**. No root moves; RELATED@1000
over the item's six growth sources is green but for one test, bench `test/site/summary.test.ts`'s canary (relief-60
coarse seed 46), the head's declared stale summary (J772 (7)): its record digest is `4c9647bf…` under the OLD trim and
under the new alike (the mirror, the toggled `prune.ts`; the branch fires in neither), against the summary's `eb2046dd…`,
so this round does not move it. Nothing listed for the session's seams.

**The refusal census (J264 (5), N-58), before and after.**

| family | runs | stage refusals | S5c batch / growth refusals | prune refusals |
|---|---|---|---|---|
| the 44 registered runs | 44 | 0 → 0 | 0 → 0 | 0 → 0 |
| round S3's sweep frames | 360 | 0 → 0 | 0 → 0 | `E_DEGENERATE` 3 → 0 |

The census never rises; it FALLS by three lawful-input refusals. Their class: LAWFUL input (the sweep's frames are
registered fixtures), the refused stretch OUR OWN INTERMEDIATE (S5c's provisional street, its end placed by S5c on the
boundary); verdict MAKE-IT-SUCCEED, done in this round. The F-NUM rungs and the inner `W_END_UNMARKED` counts of the 44
runs stand as round S3's (`re_propose` / `reject E_BELOW_MIN_EDGE` at plain 20 p35, plain 23 p20, small 6 p4; the
`re_propose` at plain 19 p36 that succeeds; `W_END_UNMARKED` 1 at plain 9, 17, 20, 23 — N-s3c-6, no row). S5d's
top-up: `grown` at river 400 / 12 seed 11 stage 3 under both rerolls, its rim with no seed, no draw — the figure the
N-s3c-2 correction below states, seen again; every other run `none`. Draw counts equal before and after in all 360.

**N-s3c-3 in detail.** `legality.test.ts` read the ribbon's floor as `3_000` (`Math.max(3_000, 750) + 150`) and the
walled rings' block depth as `4_500`. The same test also held the ribbon's secondary clearance `3_300` and seed spacing
`6_000`, which follow the ribbon's floor too, and the dense core's `8_300` and `16_000`. Under the moved table those
would have turned the file red. Every one is now read from regimes.json (and ways.json for the block-scale separations and
the half widths): `floorCm(regime)` is `blockDepthFloorM[0] × 100`, a walled regime's separation is its own
`separationM.CITY`, and the ribbon (no such cell, asserted) reads the class's. The test's name keeps the design's receipt
(83 m, 33 m as the table is signed). No other literal in the file is a value of regimes.json's rows: the 8 300 cm of
lines 90 and 236 are a clearance the test sets on its own context.

**N-s3c-2, the correction (text only).** Round S3's section (*S5d draws at no seed of any frame*: "`topUp` `none` in
all 360 runs") and C-0495 ("none is short on the fixture's stand-in demand") are inaccurate in one sentence. The
correction: S5d's top-up ran in round S3's sweep at one seed and stage (site 400 / 12, seed 11, stage 3; both rerolls)
and its rim held no seed; S5d draws at no seed of any frame.

**Mutant table** (the lane's mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-c-05-fix-s4`, W = 1; each mutated
file restored by copy from the tree and `cmp -s` before the next; the mirror's isolation proved first: no link into the
tree, `@plat/kernel` resolving inside the mirror).

| mutant | where | run | result |
|---|---|---|---|
| L1-a | the fix reverted (the branch removed) | `trim.test.ts`, no bail | **red** 5 / 7: the three hand cases *expected { E_DEGENERATE: 1 } to deeply equal {}* and *expected { provisional: true, … } to deeply equal { provisional: false, … }*; site seed 5 and CITY seed 8 the same two (the prune's `[3, { E_DEGENERATE: 1 }]`, `way:65` / `way:82` provisional); the two real trims green |
| L1-a | the same, on the item's own test folder (`test/growth/s5cd/` + `testkit/test/layout/growth-s5cd/`), `--bail=1` | **red** (the chain's step 1): `trim.test.ts` *the exit 0.4 cm short of the end …* — *expected { E_DEGENERATE: 1 } to deeply equal {}*; 1 failed, 93 passed of 98 run before the bail; the mirror's `prune.ts` restored and `cmp -s` |
| L1-b | the branch leaves the flags (`provisional` kept) | `trim.test.ts`, `--bail=1` | **red**: *expected { provisional: true, …(5) } to deeply equal { provisional: false, …(5) }* |
| L1-c | the branch still counts `E_DEGENERATE` | `trim.test.ts`, `--bail=1` | **red**: *expected { E_DEGENERATE: 1 } to deeply equal {}* |
| L1-d | the branch leaves the new row on the end vertex | `trim.test.ts`, `--bail=1` | **red**: *expected 1 to be +0* (the vertex row of `junction:2`) |
| L1-e | the branch leaves `ends` as it stood (`'boundary'`) | `trim.test.ts`, `--bail=1` | **red**: *expected { provisional: false, …(5) } to deeply equal { provisional: false, …(5) }* (the `ends` field) |
| L2-ctl (control) | regimes.json: ribbon floor `[33, 50]`, walled rings `[48, 70]` | `legality.test.ts` | green 40 / 40 |
| L2-a | the ribbon's literal restored (`Math.max(3_000, 750) + 150`), table moved | `legality.test.ts`, `--bail=1` | **red**: *expected 3450 to be 3150* |
| L2-b | the walled rings' literal restored (`4_500`), table moved | `legality.test.ts`, `--bail=1` | **red**: *expected 4800 to be 4500* |
| L2-c | the source reads the ribbon's old floor (`growthRules`: `regime === 'ribbon' ? 3_000 : …`), table moved | `legality.test.ts`, `--bail=1` | **red**: *expected 3300 to be 3600* |
| L2-d | the source reads the walled rings' old floor (`… ? 4_500 : …`), table moved | `legality.test.ts`, `--bail=1` | **red**: *expected 4500 to be 4800* |

**Gates (W = 1, in the tree).** install --frozen-lockfile 0; lint 0 (eslint 1311 files, 0 errors, 0 warnings; probe-red
ok, every planted line reported); build 0. In the tree before the chain: `trim.test.ts` + `legality.test.ts` 47 / 47.
NEAR at full strength (the item's two test folders, `PLAT_FUZZ_RUNS` unset; W as `tools/test_budget.py` printed):
**18 files, 171 tests, all green** (1 333 s; fast-check seed -1658591312). RELATED@1000 over the six owned growth
sources (`proposals.ts`, `heading.ts`, `legality.ts`, `capacity.ts`, `prune.ts`, `index.ts`): **274 / 275 files, 3 462 /
3 463 tests**; the one red is bench `test/site/summary.test.ts`'s canary (relief-60 coarse seed 46 *moved: re-run the
summary (Q36)*, `4c9647bf…` vs `eb2046dd…`) — the head's declared red (J772 (7)), not moved by this round (above). No
red of the item's own. A timing above is informative only (not the reference machine). No source or test file changed
after these runs; the tree's files carry the hashes the chain ran (`prune.ts` `df11390d…`, `legality.test.ts`
`9e0036f0…`, `trim.test.ts` `eb4c968c…`).

**Notes for the session.** (i) An untrimmed street has no `PruneRecord.trimmed` entry (nothing was removed; the record's
type is unchanged, J263 Q1). (ii) Q189 (a)'s reading — the cut as the first exit "rounded to the lattice" — is corrected
by the code: the exit rounds up to 2 cm short of the end and §3.6's placement (`attractCm` 26 cm) lands the split on the
end vertex; the fix judges the committed cut vertex. (iii) The summary canary's staleness predates this round (the old
trim gives the same digest). Nothing reported, no contract changed.

## Closing check S4 (lane `check/M0-c-05-close-s4`, 2026-11-12): hardening round S4

Verdict FAIL on one new line (`checks/M0-c-05-s4.md`, B-1). N-s3c-5 is fixed and pinned, N-s3c-3 is fixed and pinned,
N-s3c-2 is corrected; the gates hold (RELATED's one red is the head's declared canary); the refusal census falls by
three (the sweep's prune `E_DEGENERATE` 3 → 0; the 44 registered runs 0 → 0). The blocker is a missing pin, not the
trim: N-s4c-1 is recorded here for the trail and is this check's failing line, not a hardening row. N-s4c-2 … N-s4c-4
are notes. The mutant and log names are the verdict file's.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s4c-1 | **(This check's failing line B-1.) A junction id burnt by the trim's new branch has no pin.** With `jN += 1` added to the "nothing to trim" branch (`prune.ts:163 – 168`; mutant M8) `trim.test.ts` stays green, 7 / 7, while S5's root moves on both runs the file pins: site 2 000 / 160 seed 5 `48322b0b…` against `89f45edf…` (`way:70`'s new `end` row `junction:159` in place of `junction:158`), CITY seed 8 under `{ S5: 1 }` `f64e4dac…` against `73779461…` (`way:83`'s `junction:191` for `junction:190`). The run pins read the batch's trims and prunes by count (13 / 11, 9 / 9) and each hand case holds one street, so a renumbered row passes. The clause is stated by the round (the session's line: "it must move NOTHING ELSE"; C-0505 (1): "`jN` not advanced", `trim.test.ts` named as the row's test; the test's header). The fix as landed takes no id (the seat's before / after: roots equal on the three runs the branch fires in; 401 other runs unmoved). | The fix round of this check: one test red under M8 and green on the tree. The seat ran one in its mirror — `ribbonCase(5_000, 4_998)` with a second provisional secondary `way:4` from (10 000, 0) to (10 000, 6 000) (rows `junction:2` T, `junction:3` end) after `way:3`: on the tree `way:4` is cut at (10 000, 4 998) onto `junction:4`, the record's rows `junction:0, 1, 2, 4`; under M8 it is `junction:5` (red). A root line in each run pin kills M8 too, at the price of a re-pin when an earlier stage moves. Tests only, NO-SHIFT. | M0 (this round's fix) |
| N-s4c-2 | **The branch's guard on the end row has no pin.** With the conditions `endRow?.kind === 'end' && endRow.arms.length === 1 && endRow.arms[0] === st.way.id` dropped (M11) the hand cases stay green: every street the tests, the three hit runs, the 44 registered runs and the 360 sweep runs meet ends on its own `end` row. A provisional street whose end is not such a row (a `to` that names no row, or a row that holds a second arm) and whose cut lands on its end still takes the old path — `E_DEGENERATE` counted, the street left provisional. That is the round's stated behaviour ("any other shape keeps the typed refusal") and fails safe; it was met in no run: after the fix prune `refused` is `{}` and no street is left provisional in all 404 runs. Unlike M8, M11 changes no output on any input the seat found. | A hand case for the guard (a street whose `to` is not its own `end` row: the typed refusal stays), or drop the guard and make such a street final too — the session's choice at the hardening pass. If a run ever meets the shape, it is a lawful-input refusal (OUR OWN INTERMEDIATE, MAKE-IT-SUCCEED) and a fix row. | M4 |
| N-s4c-3 | **"Ran once" is one seed and stage, under both rerolls.** The corrected sentence of round S4's section and of C-0505 (3) — "S5d's top-up ran once in round S3's sweep (site 400 / 12, seed 11, stage 3)" — is the session's wording; the seat's sweep holds the top-up in two of its 360 runs, seed 11 at reroll 0 and under `{ S5: 1 }` (`topUp: 'grown'`, rim 0 seeds, 0 proposals, 0 streets), as N-s3c-2 and the builder's census paragraph say. `none` at every stage of the other 358 runs. The claim that matters is exact: S5d draws at no seed of any frame. | None needed; if the sentence is touched again: "at one seed and stage (site 400 / 12, seed 11, stage 3; both rerolls)". | — |
| N-s4c-4 | **RELATED's one foreign red, with its seed.** RELATED@1000 over the six owned growth sources (tree, W = 1, run seed `PLAT_FUZZ_SEED=-1144362952`): 274 of 275 files, 3 462 of 3 463 tests. The red is `bench/test/site/summary.test.ts:258`, the canary (*relief-60 coarse seed 46 moved: re-run the summary (Q36)*: received `4c9647bf15914e6d…`, the committed summary holds `eb2046ddce3ce2c1…`). `prune.ts` is on its import path, so the seat ran the canary alone in its mirror under the pre-round `prune.ts` and under the tree's: the received digest is `4c9647bf…` in both. The round does not move it; it is the head's declared stale summary (J772 (7)). No test of this item is red; the run met none of Q152's bands reds, J176's reference-machine files or Q153's flake. | The session's re-run of the site summary (J772 (7)). Nothing for c-05. | session |

## Fix round S5 (lane `build/M0-c-05-fix-s5`, 2026-11-12): the closing check S4's line B-1 (N-s4c-1)

The closing check S4 (`checks/M0-c-05-s4.md`) failed the round on one line, B-1 (mutant M8, notes id N-s4c-1): the
trim's "nothing to trim" branch (`prune.ts`, round S4) takes no junction id — C-0505 (1)'s "`jN` not advanced", the
session's "it must move NOTHING ELSE" — and no test held it: with `jN += 1` added inside the branch `trim.test.ts` stayed
green 7 / 7 while S5's root moved on both runs the file pins. The tree's code is right; this round adds the missing pin.
TESTS ONLY, NO-SHIFT: one file changed, `packages/layout/test/growth/s5cd/trim.test.ts` (one test added); no source,
record, export or message text moved (the six owned growth sources hash as round S4 left them: `prune.ts` `df11390d…`,
`proposals.ts` `e98c7926…`, `legality.ts` `806db60f…`, `capacity.ts` `30c60abe…`, `heading.ts` `a7151d06…`, `index.ts`
`3cef1142…`). No git.

| row | outcome | change | pin (test) | mutant → result |
|---|---|---|---|---|
| B-1 / N-s4c-1 | **PINNED** (tests only, NO-SHIFT; the code unchanged) | none in the source | `trim.test.ts` *a real trim after it in the same batch takes the next junction id: the untrimmed street burns none (B-1, M8)* — the checker's mirror case: `ribbonCase(5_000, 4_998)` plus a second provisional secondary `way:4` from (10 000, 0) to (10 000, 6 000), its rows `junction:2` (T, arms `way:10`, `way:4`) and `junction:3` (end, arm `way:4`), appended after `way:3` to the record's streets and junctions and the state's ways and junctions. Expected: `refused` `{}`; `trimmed` `[way:4]` cut at (10 000, 4 998); `way:3`'s `to` still `junction:1` and its end shape final; `way:4`'s `to` `junction:4`, not provisional; the record's and the state's rows `junction:0, 1, 2, 4` | M8 → **red**; M1 → **red** (table below) |

The pin reads no S5 root, so no earlier stage's move re-pins it (the alternative the line offered — a root line in each
run pin — was not taken: the hand case kills M8 without that price). Under the pre-round trim the second street's row is
`junction:4` too, so the case also shows the fix takes no id, as the refused path took none.

**Mutant table** (the lane's mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-c-05-fix-s5/plat`, a `cp -a` of
`plat/`; isolation proved first: no link into the tree, `@plat/kernel` resolving inside the mirror; W = 1; each mutated
file restored by copy from the tree and `cmp -s` before the next).

| mutant | where | run | result |
|---|---|---|---|
| M8 | `jN += 1;` added inside the "nothing to trim" branch, before its `continue` | `trim.test.ts` -t 'the trim: a provisional street' | **red** 1 failed / 5 passed: the new pin, *expected { kind: 'junction', id: 'junction:5' } to deeply equal { kind: 'junction', id: 'junction:4' }* |
| M8 | the same, on the item's test folder `packages/layout/test/growth/s5cd/`, `--bail=1` | the folder | **red**, exit 1: the same assertion (1 failed, 20 passed of 23 run before the bail) |
| M1 | the fix reverted (the round-S4 block removed; the file hashes `25ae79b2ca78d634…`, the pre-round `prune.ts`) | `trim.test.ts`, whole, no bail | **red** 6 failed / 2 passed — as before (the three hand cases and both run pins on the counted `E_DEGENERATE` and the provisional flag; the two real trims green) plus the new pin (*expected { E_DEGENERATE: 1 } to deeply equal {}*) |

**Gates (in the tree).** install --frozen-lockfile 0; lint 0 (eslint 1311 files, 0 errors, 0 warnings; `lint:
probe-red ok`, every planted line reported); build 0. NEAR at full strength (the item's two test folders,
`packages/layout/test/growth/s5cd/` and `packages/testkit/test/layout/growth-s5cd/`, `PLAT_FUZZ_RUNS` unset, W as
`tools/test_budget.py` printed): **18 files, 172 tests, all green**, exit 0 (W = 1; 1 382 s; fast-check seed -284543895; round S4's 171 plus the new pin). RELATED@1000 is not re-run: this round changed no source file, and the six
owned growth sources hash as round S4's RELATED@1000 ran them (274 / 275 files, the one red the head's declared summary
canary, N-s4c-4); the one test file added imports only inside its package. A timing above is informative only.

**Refusal census.** Unchanged (no source change): the 44 registered runs 0 → 0, round S3's 360 sweep runs as round S4
left them (prune `E_DEGENERATE` 0). Nothing reported; no contract changed. N-s4c-2 (the end-row guard's pin) stays the
hardening row the closing check wrote; N-s4c-3 and N-s4c-4 are notes.

## Hardening round S6 (lane `build/M0-c-05-fix-s6`, 2026-12-22): Q203 (a), N-s4c-2

The session opened this round as M0-c-05's hardening round S6 (J237 (2), J238, J808, J820) on one line: round S4's
branch in `prune.ts` ("nothing to trim": the cut vertex the kernel committed is the street's own end) carries a guard on
the street's end row, and no test held it (the closing check S4's mutant M11). The session's choice turned on one fact:
can the stage itself make the guarded shape? **It cannot (outcome (i)): the guard is DEFENSIVE, and it is now pinned.**
TESTS AND TEXT ONLY, NO-SHIFT. Files changed: `packages/layout/test/growth/s5cd/trim.test.ts` and
`packages/layout/test/growth/s5cd/prune.test.ts`. No source, record, export or message text moved; the six owned growth
sources hash as rounds S4 and S5 left them (`prune.ts` `df11390d…`, `proposals.ts` `e98c7926…`, `legality.ts`
`806db60f…`, `capacity.ts` `30c60abe…`, `heading.ts` `a7151d06…`, `index.ts` `3cef1142…`). No git.

| row | outcome | change | pin (test) | mutant → result |
|---|---|---|---|---|
| Q203 (a) / N-s4c-2 | **PINNED, the guard named defensive** (outcome (i); tests and text, NO-SHIFT) | none in the source | `trim.test.ts` *the trim's guard on the end row …* (six tests: five shapes built by hand, each `E_DEGENERATE` counted, the street left provisional, records and arena unmoved; and the stage's side, an `end` row is no snap target); `prune.test.ts`'s three CITY seeds: every provisional street as the trim receives it | M11 → **red** on the five shapes and nothing else; each condition dropped alone → red on its own shape (table below) |

**The fact, read from the code.** The guard asks three things of the row the street's `to` names: kind `end`, one arm,
that arm the street. Every place that writes what it reads, before the trim runs (lines as of this round):

| writer | what it writes | can it give a provisional street another shape? |
|---|---|---|
| `legality.ts:629 – 636` (the boundary hit) | the only `provisional = true`. It sets `ends = 'boundary'` with it and leaves the loop, `meets` still null | No. `ends` is set, so the bias, snap and near-miss endings below (`:663`, `:668`, `:674`) are not entered: a provisional step ends at the boundary, never on a way or a junction |
| `proposals.ts:792 – 795` | the only place the stage sets a street's (and its way's) `provisional` true, from that verdict | No other source; `:750`, `:763` and M0-c-04's `mainRoads.ts:955` start false, and S5b's roads are no streets of an S5c record |
| `proposals.ts:656 – 660` (`tryInsert`) | the knots of the step's points. A step with `ends` 'boundary' takes, at its last point, the knot `{ kind: 'end', arms: [wayId] }` | No. `willEnd` is true and `ends` is not 'snap', so the last knot is always set; `meets` is null, so it is the `end` knot. A crossing at the same lattice point takes no knot there (round S9: where the step ends the street, as here; where the walk goes on it takes its X), and the start's knot is index 0 of at least two points |
| `proposals.ts:773 – 777`, `:797 – 806` | the junction rows of those knots (`newJunction`, a fresh id), then `to` = the last knot's row | No. The `?? ''` (a `to` that names no row) is never taken: the last knot exists |
| `proposals.ts:630 – 642` (`deadEnd`) | an `end` row, a T, or a BEARING where the kernel will not mark the vertex (`W_END_UNMARKED`; round S9: on a kernel refusal alone) | No. It returns at once where `ends` is set (`:632`), and a provisional street's `ends` is set in the step that made it provisional; the closing sweep (`:831`) asks the same |
| `proposals.ts:877 – 882` (`snapArm`), `:934 – 943` (`joinState`) | a further arm on the junction a street snapped to | No. The snap targets are T, X and Y rows only: the standing ones by `:397`, the batch's own by `:603` (an `end` row is never offered). A street that MEETS a provisional street, even at its very end, takes a T row of its own (a new id) and leaves the `end` row alone |
| `prune.ts` (the trim's own batch, earlier streets) | drops the `end` row of the street it trims; new ids above every standing one | No. It drops only the row its own `to` names; the prune of short streets runs after the whole trim |
| the callers: `capacity.ts:452` (`runS5`), `pipeline/base.ts:586`, `capacity.ts:359` (S5d's rim) | nothing between the growth and its trim | No. Each hands the trim the record `growthStep` has just returned, once |

So the invariant: **a street S5c marks provisional ended at the boundary in that same step, on a fresh `end` row whose one
arm is the street, and nothing re-arms, drops or renames that row before the trim reads it.** A `to` that names no row,
a bearing, a second arm, another kind, another street's row: no door of the stage makes any of them. The typed refusal
stands as the answer to a record built another way (a later milestone's, or a defect), and it is REFUSE by J290's rule
only for that reason: no user and no stage reaches it. If a later change opens a door, `prune.test.ts`'s invariant pin
goes red and the shape becomes a lawful-input fix row.

**The pins.**
- `trim.test.ts`, five shapes on `ribbonCase(5_000, 4_998)` (the exit 2 cm short of the end, so the cut lands on it): a
  `to` that names no row; a bearing; an `end` row with a second arm; a T row with the street alone; an `end` row whose
  one arm is another street. Each: the whole prune record equal to `{ trimmed [], pruned [], refused { E_DEGENERATE: 1 }
  }`; the street and its way provisional, `ends` 'boundary'; the record's and the state's streets, ways and junctions
  equal, serialised, before and after; the arena's five level digests, recomputed from nothing, equal before and after
  (the vertex row the trim tried is taken back). `PruneRecord` holds the code only, so the code is what is pinned.
- `trim.test.ts`, the stage's side: a street whose step ends within the snap reach of a dead end joins the first street at
  its foot, short of the end; the `end` row keeps its one arm.
- `prune.test.ts`, the CITY town's three seeds: each provisional street S5c hands the trim ended at the 'boundary', and the
  row its `to` names, in the record and in the state, is `end` with the street its one arm.

**Mutant table** (the lane's mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-c-05-fix-s6/plat`, a `cp -a` of
`plat/`; isolation proved first: no link into the tree, `@plat/kernel` resolving inside the mirror; one worker each; each
mutated file copied back from the tree and `cmp -s` before the next). 'hand' is `trim.test.ts` without its two run pins;
'invariant' is `prune.test.ts`'s CITY town.

| mutant | where | run | result |
|---|---|---|---|
| ctl | none | hand | green 12 / 12 |
| M11 | the three end-row conditions dropped | hand | **red** 5 failed / 7 passed: the five shapes and nothing else |
| M11 | the same | the folder `packages/layout/test/growth/s5cd/`, `--bail=1` | **red**: *its `to` names no row …* (1 failed, 68 passed of 75 run before the bail) |
| M11-kind | `kind === 'end'` alone dropped | hand | **red** 1: the T row |
| M11-len | `arms.length === 1` alone dropped | hand | **red** 1: the second arm |
| M11-own | `arms[0] === st.way.id` alone dropped | hand | **red** 1: another street's row |
| G-row | the refused path leaves the new vertex row on the end | hand | **red** 5: the level digests |
| G-flag | the refused path clears `st.provisional` | hand | **red** 5: *expected [ false, true, 'boundary' ] to deeply equal [ true, true, 'boundary' ]* |
| M8 | `jN += 1` in the branch (round S5's) | hand | **red** 1, round S5's two-street case alone: *expected { kind: 'junction', id: 'junction:5' } to deeply equal { kind: 'junction', id: 'junction:4' }* |
| I-knot | a boundary ending takes no `end` knot (`to` names no row) | invariant | **red** 3 / 3 seeds |
| I-arm | the boundary ending's `end` row takes the origin way as a second arm | invariant | **red** 3 / 3 seeds |
| I-snap | `end` rows offered as snap targets (`proposals.ts:603`) | the folder before the sixth pin: green 131 / 131; hand with it | survived the folder, so the sixth pin was written: **red** 1, *expected 3250 to be less than 2437.5* |

The control, M11, M8 and I-snap ran on the final test file; the single-condition, G and I-knot / I-arm mutants ran before
the sixth pin was added, on the same five shapes and the same invariant pin.

**The refusal census and the sweep** (a probe in the mirror, the trim's entry and its cut instrumented; logs in the
lane's scratch). No source changed, so before equals after by construction; the 404 runs were also derived once on this
tree:

| family | runs | stage refusals | S5c batch / growth refusals, S5d's rim | prune refusals | provisional streets the trim received | … of another shape | cuts that landed on the end | streets left provisional |
|---|---|---|---|---|---|---|---|---|
| the 44 registered runs (plain 1 – 24, 900 ha 1 – 10, 400 / 60 1 – 10) | 44 | 0 → 0 | 0 → 0 | 0 → 0 | 78 (all trimmed) | **0** | 0 | 0 |
| round S3's sweep (river 8 frames, flat 7 frames, seeds 1 – 12, reroll 0 and `{ S5: 1 }`) | 360 | 0 → 0 | 0 → 0 | 0 → 0 | 696 (693 trimmed, 3 whole) | **0** | 3 | 0 |

'Of another shape' asks, at the trim's entry, of the record's rows and of the state's: exactly one row under the `to`'s
id, kind `end`, one arm, the street; and `ends` 'boundary', `meets` null. All 774 streets hold it. The three cuts on an
end are round S4's three streets and no other, each run at the S5 root rounds S4 and S5's checks gave: river 2 000 / 160
seed 5 `way:65` `89f45edf09968b337de070c362f45678`; CITY seed 4 `{ S5: 1 }` `way:98` `87317a1a1e26bd0567e9eb7f1c2358ff`;
CITY seed 8 `{ S5: 1 }` `way:82` `73779461c698d3efba38c0f6afd20241`. The registered runs' 78 trims and 164 prunes are
round S4's figures. The other runs' roots were not written down by an earlier round, so they were not compared; no
source of the item moved. `W_END_UNMARKED` (the bearing ending) is met 4 times in the registered runs and 14 in the
sweep, never on a provisional street.

**Gates (in the tree).** install --frozen-lockfile 0; lint 0 (eslint 1324 files, 0 errors, 0 warnings; `lint: probe-red
ok`, every planted line reported; 9 whole-tree checks); build 0. NEAR at full strength (the item's two test folders,
`PLAT_FUZZ_RUNS` unset): **18 files, 178 tests, all green**, exit 0, on the final tests (W = 1; fast-check seed -1365164662; round S5's 172 plus the six new; an earlier run before the sixth pin 177 / 177, W = 3, seed 1967618809). RELATED@1000 is not run: the round changed no file under `packages/*/src/`, so its
file list is empty (as round S5). No timing taken.

**Notes for the session.** Nothing reported, no contract changed; Q203 (b) (N-s4c-3, wording) is untouched and stays
open as J794 left it.

## Closing check S6 (lane `check/M0-c-05-close-s6`, 2026-12-22): hardening round S6

Verdict PASS (`checks/M0-c-05-s6.md`). The round's one row, Q203 (a) / N-s4c-2, is confirmed pinned as outcome (i):
no door of the stage makes the shape and the guard is defensive. The fact was read from the code before the builder's
section was opened, and then measured: of the 774 provisional streets the 44 registered runs and the 360 sweep runs
hand the trim, every one ended 'boundary' on its own one-armed `end` row, 0 of another shape; under a mutant that
breaks the invariant (I-kind) the same probe reports the other shape, so the reading is not a blind spot. M11 is red
on the five guard shapes and on nothing else, by hand and over NEAR whole (173 passed / 5 failed of 178); each
condition dropped alone is red on its own shape; M8 and M1 are red on their pins; I-snap, I-knot and I-kind are red.
The refusal census is 0 → 0 (stage, S5c, rim, prune); no source changed (the six owned sources hash as rounds S4 and
S5 left them). Gates: install, lint (probe-red), build, `landed:verify` exit 0; NEAR 18 files, 178 / 178. None of the
rows below is a blocker. The mutant and log names are the verdict file's.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s6c-1 | **The standing half of "an `end` row is no snap target" has no pin** (`proposals.ts:397`, `growthArea`'s list of standing junctions: T, X and Y only). The round's sixth pin holds the batch's own half (`:603`; mutant I-snap red). With `end` added to the kinds `:397` lets through (mutant I-area) NEAR whole stays green, 178 / 178. Against the trim's guard the mutant is equivalent: every caller trims a record right after the `growthStep` that returned it and the trim reads that record's streets only, so a provisional street's `to` is the fresh row its own batch made, never a standing one; and a street that snaps ends 'snap', not provisional. The invariant of C-0524 rests on `:603`, not on `:397`. What is unpinned is the older behaviour itself (a step is not drawn to a dead end an earlier batch left), which no run of NEAR meets. | One hand case through `growthArea`: a standing `end` row inside the region is not in `area.junctions` (and, with it, a step ending within the snap reach of that dead end joins at a foot or dead-ends). A further hardening test, not a defect. | M4 |
| N-s6c-2 | **The rim's door is read, not run.** The invariant's run pin (`prune.test.ts`, three CITY seeds) and the 404-run census see S5c's trims only: S5d's top-up grows its rim in 2 of the 360 sweep runs (site 400 / 12, seed 11, both rerolls) and lays 0 streets there, so `capacity.ts:359`'s call of the trim on a rim record handed it no provisional street in any run (2 rim calls of 1 214, 0 streets at their door). The rim's streets come from the same `growthStep` and the same writers, so the invariant holds for them by the code. | When a frame or a demand first makes S5d's rim lay streets (M1's demand, or a hand case with `opts.demand`), add the rim record to the invariant line of `prune.test.ts`. | M1 / M4 |
| N-s6c-3 | **Q203 (a) can close; Q203 (b) stands.** N-s4c-3's wording ("ran once" for one seed and stage under both rerolls) was not touched by the round, as J794 left it. | The session's queue. | session |

## Hardening round S7 (lane `build/M0-c-05-fix-s7`, 2026-12-22): N-s6c-1, N-s6c-2, Q203 (b)

The session opened this round as M0-c-05's hardening round S7 (J237 (2), J238, J567, J839, J840) on the two notes round
S6's closing check left and on queue row Q203 (b). TESTS AND TEXT ONLY, NO-SHIFT. Files changed:
`packages/layout/test/growth/s5cd/standing.test.ts` (new), `rim.test.ts` (new), `support.ts` (the invariant's reader,
now shared), `prune.test.ts` (reads it from there), and one sentence of this file (round S4's section). No source, record,
export or message text moved; the six owned growth sources hash as rounds S4 – S6 left them (`prune.ts` `df11390d…`,
`proposals.ts` `e98c7926…`, `legality.ts` `806db60f…`, `capacity.ts` `30c60abe…`, `heading.ts` `a7151d06…`, `index.ts`
`3cef1142…`). No line needed a source change; none is reported. No git.

| row | outcome | change | pin (test) | mutant → result |
|---|---|---|---|---|
| N-s6c-1 | **PINNED** | none in the source | `standing.test.ts` (three tests): `growthArea`'s list by id over one standing row of each kind; the step that ends within the snap reach of a standing dead end; its control | I-area (`end` let through) → **red** on the list and on the step; `gate` or `square` let through → **red** on the list |
| N-s6c-2 | **PINNED: a lawful demand does make the rim lay streets** | none in the source | `rim.test.ts` (two tests): the small fixture at seed 1, stage 3 asked for four times its land; seven provisional streets at the rim's trim | the rim's trim removed → **red**; `{ boundary: grown }` dropped → **red**; the invariant broken (I-knot, I-arm) → **red** |
| Q203 (b) / N-s4c-3 | **DONE (text)** | round S4's section, the sentence of *N-s3c-2, the correction*; C-0505 (3) is corrected by this round's choices row, not re-written | none (text) | — |

**N-s6c-1.** The hand state is the ribbon's stage 1, its boundary the square ±400 m, with `way:10` (primary) along y = 0
and `way:3` (secondary) north from its foot to a dead end one step length away. On vertices of the two ways stand a T, an
`end`, an X, a Y, a gate and a square inside the region, and a second T beyond the boundary; the test first checks that
each row resolves to a live vertex where the case put it. `area.junctions` is the T, the X and the Y, by id and by point.
The line treats `gate` and `square` as it treats `end`: only T, X and Y pass, whatever else the state holds. The
consequence can be reached by hand: a step whose own end lies 0.31 of its length from the dead end (the reach is 0.35)
joins `way:3` at its foot, short of three quarters of the way up, on a T of its own, and the standing `end` row keeps its
one arm. In the control the same row is a T and the same step runs to it (3 250 cm up), so the case tells the two lists
apart.

**N-s6c-2, the search.** A probe in the mirror ran the flat fixture through stage 3's prune, then S5d with stage 3's land
per band times a factor as its demand, and read each provisional street of the rim's record at the trim's entry.

| frame | factor | seeds | top-ups grown | runs whose rim hands over ≥ 1 provisional street | such streets | of another shape | trimmed | whole (nothing to trim) | left provisional | refusals (growth, trim) |
|---|---|---|---|---|---|---|---|---|---|---|
| 400 ha / 60 ha walled | 1.3 | 1 – 12 | 12 | 1 | 1 | 0 | 1 | 0 | 0 | 0 |
| the same | 2 | 1 – 12 | 12 | 12 | 26 | 0 | 26 | 0 | 0 | 0 |
| the same | 3 | 1 – 12 | 12 | 12 | 37 | 0 | 37 | 0 | 0 | 0 |
| the same | 4 | 1 – 12 | 12 | 12 | 52 | 0 | 51 | 1 | 0 | 0 |
| 900 ha (CITY's walled land) | 1.3 | 1 – 12 | 12 | 12 | 38 | 0 | 37 | 1 | 0 | 0 |
| the same | 2 | 1 – 12 | 12 | 12 | 77 | 0 | 77 | 0 | 0 | 0 |
| **all** | | | **72** | **61** | **231** | **0** | **229** | **2** | **0** | **0** |

So N-s6c-2's "0 streets" is a fact of the stand-in demand (C-0016), not of the rim: a caller's demand 30 % above the land
already reaches the door. `capacity.test.ts`'s top-up cases (900 ha, seeds 1, 4 and 5) have been running streets through
it since the item's build; none of their assertions reads the trim's part, and both mutants of the call leave that file
green (table below). The two whole streets (400 / 60 seed 2 at 4, `way:25`; 900 ha seed 7 at 1.3, `way:79`) are round S4's
branch met at the rim: the exit lies 9 cm and 15 cm short of the street's end, inside `attractCm`, on the street's own
`end` row, and the street is made final with nothing counted.

The pinned case is the cheapest run with both fates in it: 400 / 60, seed 1, factor 4, through `runS5` with `demandOf`.
The trim's entry is watched by a module mock that hands every call on unchanged. Asserted: the trim is called for stages
1, 2 and 3 and then once more, on the record S5d returns as its rim; that record holds `way:22`, `way:23`, `way:24`,
`way:27` – `way:30` provisional (so the case cannot go empty unseen), each on its own one-armed `end` row, by the reader
`prune.test.ts` uses; every one is cut once, in the record's order, within 2 cm of the GROWN outline and more than 1 m off
the old one; `way:22`, `way:23` and `way:28`, shorter than a block width after the cut, are then pruned; the other four
stand, final, each a dead end on a new `end` row in the record and in the state; no way of the state is left provisional.

**Mutant table** (the lane's mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-c-05-fix-s7/plat`, a `cp -a` of
`plat/`; isolation proved first: no link into the tree, `@plat/kernel` resolving inside the mirror; one worker each; each
mutated file copied back from the tree and compared before the next).

| mutant | where | run | result |
|---|---|---|---|
| ctl | none | `standing.test.ts`, `rim.test.ts` | green 5 / 5 |
| I-area | `growthArea` lets `end` through | `standing.test.ts` | **red** 2: the list holds a fourth row; *expected 3250 to be less than 2437.5* |
| I-gate, I-square | the same with `gate`, with `square` | `standing.test.ts` | **red** 1 each: the list |
| I-region | the region test dropped | `standing.test.ts` | **red** 1: the T beyond the boundary is listed |
| R-trim | the trim's call on the rim removed | `rim.test.ts` | **red** 2: *expected [ 1, 2, 3 ] to deeply equal [ 1, 2, 3, 3 ]*; the seven streets left provisional |
| R-bound | `{ boundary: grown }` dropped | `rim.test.ts` | **red** 1: the seven streets left provisional (none of them meets the old outline) |
| I-knot | a boundary ending takes no `end` knot | `rim.test.ts` | **red** 1: the invariant |
| I-arm | the boundary ending's `end` row takes the origin way as a second arm | `rim.test.ts` | **red** 1: the invariant |
| R-trim, R-bound | the same two | `capacity.test.ts` alone (the file as it stood before the round) | green 12 / 12 each: the pin is new |

**The refusal census.** No source changed, so before equals after by construction: the 44 registered runs 0 → 0 and round
S3's 360 sweep runs 0 → 0 (stage, S5c, rim and prune), round S6's figures on sources of the same hashes; they were not
derived again. The 72 runs of the search above, new to this round, hold 0 refusals of any kind.

**Gates (in the tree).** install --frozen-lockfile 0; lint 0 (`lint: probe-red ok`; 9 whole-tree checks); build 0.
NEAR at full strength (the item's two test folders, `PLAT_FUZZ_RUNS` unset): **20 files, 183 tests, all green**, exit 0
(W = 3, fast-check seed -1101047803; round S6's 178 plus the five new). The scan tests (J812: the 13 files of
`packages/layout/test` that read sources from disk) at `PLAT_FUZZ_RUNS=1000`: 13 files, 164 tests, all green, exit 0
(seed 692987605). RELATED@1000 is not run: the round changed no file under `packages/*/src/`, so its file list is empty
(as rounds S5 and S6). No timing taken.

**Notes for the session.** Nothing reported, no contract changed. Q203 can close. N-s6c-2's suggested handling named M1's
demand as the first run that could meet the rim's door; that wait is over, and M1's own demand needs no further test here
unless it opens another caller of the trim.

## Closing check S7 (lane `check/M0-c-05-close-s7`, 2026-12-22): hardening round S7

Verdict PASS (`checks/M0-c-05-s7.md`). N-s6c-1 and N-s6c-2 are confirmed pinned, and Q203 (b)'s wording is corrected.
The seat's own mutants are red on the new tests: eight on `standing.test.ts`, five on `rim.test.ts`; the three that
change the rim's call of the trim stay green on `capacity.test.ts`, so that pin is new. The seat's own search grew a rim
in 94 runs (flat and river sites, factors 1.3 to 6): 492 provisional streets at the rim's trim, 0 of another shape, 0 left
provisional, 0 refusals. No source changed (the six owned sources hash as at round S6's close). Gates exit 0; NEAR 20
files, 183 / 183; the scan tests at 1000, 13 files, 164 / 164. No blocker and no new hardening row.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s7c-1 | **Q203 can close.** Its part (a) was closed by round S6 and its part (b) by this round (the notes' sentence, and C-0533 (3) for C-0505 (3)); N-s6c-1 and N-s6c-2 are pinned. | The session's queue. | session |

## Hardening round S8 (lane `build/M0-c-05-fix-s8`, 2026-12-23): Q243, Q247 — the between-stage trim

The session opened this round as M0-c-05's hardening round S8 (J237 (2), J238, J567) on two lines, both in the trim of
`growth/prune.ts`: what else stands on the part it removes (LINE 1, queue row Q243) and which half of the street it keeps
(LINE 2, queue row Q247). ONE SOURCE FILE changes, `packages/layout/src/growth/prune.ts`; the tests are
`packages/layout/test/growth/s5cd/trim.test.ts`, `rim.test.ts`, `support.ts`, `through.ts` and `prune.test.ts`; one sentence
of this file (the consolidation round's section) is corrected. LINE 1 is NO-SHIFT, LINE 2 declares its shift below. No export,
message text, record field or contract moved; no line needed another item's file. No git.

| row | outcome | change | pin (test) | mutant → result |
|---|---|---|---|---|
| Q243 (LINE 1) | **FIXED, PINNED**, NO-SHIFT | where another chain stands on the part to go within 2 · `attractCm` (52 cm) of the exit, the street ends on the nearest vertex such a chain stands on; elsewhere the cut is as before, to the byte | `trim.test.ts` *the trim asks what else stands on the part it removes …* (fifteen rows) | question not asked → **red** 10; seven more, all red |
| Q247 (LINE 2) | **FIXED, PINNED**, a declared shift | the run is read from the end that stands on the vertex of the street's `from` junction; neither end: `E_RUNS`; the record's points are the arena's chain, each vertex once; a street cut on its own T goes whole, whatever its class | `trim.test.ts` *the trim reads a street from the vertex its `from` junction stands on* (twelve rows) and *… on a town …* (flat CITY 2); `rim.test.ts` *a street of several steps …* (two rims); `strayArms` asked of every town the folder derives | the equality restored → **red** 7 + the town + both rims; ten more, all red |

**LINE 1, what the trim now asks.** S5c accepts a step whole at its boundary hit and judges no later hit, so a provisional
end may run across an arterial, or across another provisional end, and no junction names the place. The question is put to
the ARENA: the vertices of the street's run beyond the exit and within the reach, the first at which more half-edges leave
than the street's own (two; one at its end). `splitThrough` lands on that vertex; where it is the street's own last vertex,
round S4's branch makes the street final as it stands. WHY 52 cm: S5c refuses a step that runs within its clearance of a
way at under 30°, over the whole step, the part beyond the boundary included, so a chain met farther than 25 cm / sin 30° =
50 cm from the cut keeps `minEdge` from it; the rest is lattice rounding. What can still refuse the batch: `E_WORK_LIMIT`,
and two or more other chains on the same metre of one tail (26 of 3 000 random states of the session's reading; growth has
laid none). A refused batch keeps its handling and its count.

**The doors by which another chain can stand on a tail** (the session's reading, checked against the code):
(i) a way that STARTS beyond the boundary: CLOSED but for a hole of S5c's own (Q264) — seeds are laid inside the region
(`growthArea`), a street that ended at the boundary draws no branch, and the next stage's arterials come after this stage's
trim (`pipeline/base.ts`); (ii) an arterial across a provisional end: OPEN, and no junction names it; (iii) a later step that
meets the street beyond the boundary: with a junction CLOSED, since that step stops being judged at its own boundary hit;
without one OPEN, as two provisional ends that cross or stop on each other; (iv) a bay of the boundary narrower than one
step: the tail comes back inside and a later street can meet it there WITH a junction: OPEN in S5c (Q264). [Round S9: (i) and
(iv) are CLOSED: a street goes on only from a point strictly before the boundary, and a step that would come back in ends in the bay.] S5d's rim opens
nothing more: the same growth step, the same trim. A cut that lands on another way's standing junction INSIDE the boundary
stays as it was: the street takes an `end` row of its own on that vertex, the other way keeps its junction (round S9: that row is a
T of the two where the standing junction does not join them). A cut on the
street's OWN T leaves nothing of it and LINE 2 takes it whole; it is never handed that junction as its `to`, since the prune
leaves a street's `to` out when it asks who meets it.

**LINE 2, why the vertex and not the nearer end.** The record keeps the point a street ASKED for. The insertion sets it down
elsewhere where a bend of the main road stands within `attractCm`, or where the road runs oblique and the T's vertex falls
on the lattice point beside. The old equality was then false at both ends and the run always turned: right by luck where the
arena lists it from the far end. The first step lays the `from` junction's row on its first point, so the row stands where
the point went. Nearness is no answer: an insertion may move an end by 36.8 cm, or 73.5 cm at a corner (§3.6), and nothing
keeps the two ends of a street of several steps apart (the row *a street that comes back beside its own T*).

**The same mistake elsewhere, counted by the session, not to be searched again.** (i) `proposals.ts` `deadEnd` asks `mark`
for a vertex at the RECORDED last point; where the insertion moved it none is found, the dead end gets no `end` row and
`W_END_UNMARKED` is counted: one each in 16 of the 150 integrated flat towns below, and plain seeds 9, 17, 20, 23. The kernel declined nothing —
`splitThrough` is never asked; the consolidation round's section said otherwise and is corrected in place. Its repair moves
S5's root: queue row Q276. [Done in round S9.] (ii) The metric's readers (`bench/src/fusion/measure.ts`, `testkit/test/layout/growth-s5cd/
support.ts`, `drift-grown.test.ts`) measure a street whose first point was moved from its far end: queue row Q277. [Done in round S9.] (iii)
Every other comparison of `packages/layout/src` and `packages/site/src` compares asked with asked, arena with arena, or a
nearest vertex read back.

**The post-condition.** `support.ts` `strayArms`: each arm of a junction is a way of the list, and an edge at the junction's
vertex carries that way's own spine (the words of the stage-end row `junction-arms`, M0-x-04 S5). `noStrayArm` asks it
inside the folder's three derivers — `grownRun`, `throughS5` and `prune.test.ts`'s `stepwise` — so every town a test derives,
now or later, is asked and a stray arm throws. It was green on all of them before the round but flat CITY 2, which the round
adds. It sees the outer part that stays; it does not see a street that is lost, or a wrong record: the rims and the hand
states hold those.

**The shift, base against the finished tree.** One comparison shows both lines: a probe in two copies of `plat/` under
`/home/user/maps-scratch/waves/c05s8/` (`base/`, the round's start; `tree/`) ran each town through S5 and kept the stage
roots, the S5 records, every street's points and `strayArms`' reading; the towns whose root moved were run again through S6
and S8. 266 runs a side.

| family | runs | root moves | record alone | as before |
|---|---|---|---|---|
| flat CITY, integrated | seeds 1 – 150 | 2, 38, 63, 138 | 11, 26, 33, 56, 57, 67, 78, 106, 140 | 137 |
| river CITY, integrated | seeds 1 – 12 | 1, 5, 9 | 3, 10, 12 | 6 |
| plain fixture (the bar's seeds) | 1 – 24 | — | 2, 16, 21 | 21 |
| 900 ha; small (400 / 60) | 1 – 10 each | — | — | 20 |
| S5d's rim (small, stage 3 at four times its land) | 1 – 60 | 18, 28, 37, 54 gain a street | 15, 21, 43, 49 | 52 |

The runs that differ are those the brief names, each in the street it names, and one more: rim seed 21, which nobody had
counted. Read: `way:21` is cut on a vertex of its own, and its record held that vertex twice (`… 57600,-15005 57600,-15005`);
it holds it once now, LINE 2's *each vertex once*. Its cut, `removedCm`, ways and junctions stand.

| town | street | S5 root before → after | ways | junctions | what moved |
|---|---|---|---|---|---|
| flat 2 | `way:83` | `078d0f5a…` → `4b84bb50…` | 83 → 82 | 159 → 157 | removed 922.61 → 3 013.81 cm; the 9.2 m left pruned |
| flat 38 | `way:82` | `4b39a1b7…` → `6c53d288…` | 79 → 78 | 156 → 154 | 325.35 → 3 412.43 cm; 3.3 m pruned |
| flat 63 | `way:88` | `8f801193…` → `2a4b4de6…` | 85 → 84 | 167 → 165 | 198.57 → 3 043.82 cm; 2.0 m pruned |
| flat 138 | `way:95` | `f6d112a0…` → `8a884d05…` | 88 → 87 | 169 → 167 | 391.01 → 3 317.90 cm; 3.9 m pruned |
| river 1 | `way:81` | `9f4d58d1…` → `c7f6113f…` | 82 → 81 | 159 → 157 | 420.61 → 3 060.76 cm; 4.2 m pruned |
| river 5 | `way:87` | `bd382630…` → `9e0bb1fa…` | 84 | 162 | 3 257.07 → 3 024.14 cm; it hangs on its road again, 32.6 m; `way:82`'s record alone |
| river 9 | `way:96` | `52119f52…` → `8456f5fc…` | 88 → 89 | 175 → 177 | 4 046.92 → 1 994.86 cm; 40.5 m, back on the map |

S6 and S8 commit in all seven, before and after, with no refusal. Of the warnings of the whole run,
through S8, one count a town moves and no other: `W_DEEP_SPINE_REFUSED` in flat 2 (318 → 314), 38 (329 → 330) and 138
(327 → 330) and river 1 (363 → 350) and 5 (350 → 352). ONE TOWN DIFFERS FROM THE BRIEF, which expects that count alone to
move: flat 63 keeps it (339) and has one `W_STRETCH_SHARED` fewer (4 218 → 4 217; run twice a side, the same figures). River
9 moves none. `W_DEEP_SPINE_REFUSED` is S8's fallback (a block whose deep spine finds no place keeps its court, C-0237 (8)),
not a refusal of a stage; it falls in two towns and rises in three, 2 396 → 2 385 over the seven (S8 runs on another S5
root there; which blocks changed was not traced).
`strayArms` over the 266 runs: before, one stray arm in six towns (flat 2, 38, 63, 138, river 1, 5: the T the street came
from); after, none. No golden or digest in the item's owns moves.

**Refusals (J264, N-58), before = after.** Over the 266 runs: stage refusals 0 → 0, S5c and rim `refused` 0 → 0, trim and
prune 0 → 0 (trims, S5c's and the rim's: flat 382, river 149, plain 54, 900 ha 23, small 1, rim 272, on both sides); `W_END_UNMARKED` (an
intermediate, never a refusal) 16, 2, 4, 0, 0, 1 on both sides; no way left provisional. The 44 registered runs are among
them. LINE 1's class was latent, so no counted refusal could fall; on its hand states the refused batch
(`batch:E_INVARIANT`) and the cut metres away are gone. Class: LAWFUL input, OUR OWN INTERMEDIATE; verdict MAKE-IT-SUCCEED,
done. `E_RUNS` for a street whose `from` row stands on neither end keeps a typed count: no door of the stage makes it.

**Mutant table** (the lane's mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-c-05-fix-s8/plat`, a `cp -a` of
`plat/`; isolation proved first: no link into the tree, `@plat/kernel` resolving inside the mirror; one worker; `prune.ts`
copied back from the tree and compared after each). Reds of the 27 hand rows (15 of LINE 1, 12 of LINE 2):

| mutant | reds | where |
|---|---|---|
| ctl | 0 / 27 | |
| q-none: the question not asked | **10** | five arterial rows, the three crossing ends, the way ending on the end vertex, the way within reach of the T |
| q-records: asked of the junction records (two arms or more) | **10** | the same ten |
| q-reach1: the reach 1 · `attractCm` | **10** | the same ten |
| q-noreach: no reach | **2** | the two far controls (6 m at 45°, 60 cm at 90°) |
| q-cross4: only a full crossing counted (more than 3) | **6** | the rows where the chain ends on, or passes, the end vertex; the far T |
| q-end2: more than 2 asked for at the end vertex too | **1** | the way that ends on the end vertex |
| q-kept: the kept part asked too | **6** | the arterial 40 cm inside, the rows whose exit lies beside the T |
| q-seg: the segment taken one too far | **2** | the two rows on the end vertex |
| v-order: the vertices left as the arena lists them | **2** | |
| h-order: the half-edges left | **8** | |
| p-order: the points left | **9** | |
| o-equality: the equality with the recorded point restored | **7** | the LINE 2 rows that move today |
| o-nearer: the nearer end taken | **2** | the street that comes back; the row on neither end |
| o-farther: the farther end | **25** | |
| o-never: the run never turned | **10** | |
| o-always: always turned | **24** | |
| o-norefuse: the refusal taken out | **1** | the row on neither end |
| l-kept: a lane with nothing left kept | **2** | the two lanes |
| c-twice: the cut vertex written twice into the record | **1** | the lane with its own junction |
| o-equality on the towns | **3** | flat CITY 2 (`junction arms: junction:159 (T) names way:83, which does not pass its vertex`); `rim.test.ts` seeds 28 and 54 |

(The session's prototype counted reds over other row sets — twelve a line — so its numbers differ; every mutant it names
is here and red.)

**Gates (in the tree).** install --frozen-lockfile 0; lint 0 (`lint: probe-red ok`; 9 whole-tree checks); build 0; content
scan 0 (0 unreviewed). NEAR at full strength (the item's two test folders, `PLAT_FUZZ_RUNS` unset; `tools/session/near.sh`):
**20 files, 213 tests, all green** (seed 922530926; round S7's 183 plus the thirty new). The scan tests (J812): no test file
of `s5cd/` reads sources from disk; of the fourteen under `packages/layout/test` that do, twelve are in RELATED's list and the
other two (`siting/one-selection.test.ts`, `infill/bands/shipped.test.ts`) ran at `PLAT_FUZZ_RUNS=1000`, exit 0. RELATED@1000
(`prune.ts`; 285 files in 24 chunks, seed 413237322): **3 605 of 3 606 green, 284 of 285 files**; the one red is the head's declared canary of
`bench/test/site/summary.test.ts` (*relief-60 coarse seed 46*, J772 (7)), run again alone on the round's base: red there too,
with the same digest (`4c9647bf…` for the summary's `eb2046dd…`), so the round does not move it. No timing taken.

**Notes for the session.** Q243 and Q247 can close. Nothing reported; no contract changed. Left where the brief routes them:
Q264 and Q276 (M0-c-05's next round), Q277.

## Closing check S8 (lane `check/M0-c-05-close-s8`, 2026-12-23): hardening round S8

Verdict PASS (`checks/M0-c-05-s8.md`). Q243 (LINE 1) and Q247 (LINE 2) are confirmed fixed and pinned. Every mutant the
two lines name is red on the hand pins of `trim.test.ts` (19, one shared by both lines), and four of the seat's eight
own (the other four are N-s8c-1, N-s8c-4 and N-s8c-5); the equality restored is
red on flat CITY 2 and on both rims of `rim.test.ts`. The seat's own sweeps of S5c's batch (1 872 states with an arterial
or a second provisional end beyond the boundary) and of 900 hand streets: 0 refusals, 0 faults on the tree, red with the
question taken out and with the equality restored. The seat's own census, 281 runs a side (flat CITY 1 – 165, river CITY
1 – 12, the 44 registered runs, 60 rims): the base leaves 6 junctions on a way that does not pass them and loses 5
streets; the tree 0 and 0. The runs that differ are those LINE 2 names, each in its street, and rim seed 21 (the record
alone). Refusals 0 → 0; `W_END_UNMARKED` 24 → 24. Gates exit 0; NEAR 20 files, 213 / 213; the scan tests 14 files,
166 / 166; RELATED@1000 285 files, 3 605 of 3 606, the one red the head's declared canary of
`bench/test/site/summary.test.ts`, red on the round's base with the same digest. No blocker.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s8c-1 | (Closed by round S9, LINE 5.) **A test gap: the *nearest* vertex is not pinned.** With the farthest standing vertex taken (`findLastIndex`) the 39 hand tests of `trim.test.ts` stay green. The two differ only where two or more vertices of one tail carry another chain within 52 cm of the exit: the class round S8 leaves open (two chains on one metre of a tail, never laid by growth; 0 in 281 census runs, 0 in 1 872 states of S5c's own batch). | A hand state as a pin: `way:20` north to (0, 6 500), the boundary at 5 000, two chains across the tail 20 and 50 cm beyond: the cut on the nearer. The seat's state of that shape is red under the mutant. | M4 |
| N-s8c-2 | (Closed by round S9, LINE 5.) **The place of a cut can depend on the order of the record.** Two provisional ends cross beyond the boundary, and only one of the two exits lies within 52 cm of the shared vertex. That street, first in the record, ends on the shared vertex (up to 52 cm beyond the boundary); second, the other tail is gone by then and it is cut at its own exit. 34 of 90 pairs that growth laid alike in both orders. Nothing is refused either way, the clearances hold, and the order is the record's own, so the result is determined. Latent, as LINE 1's class. | A sentence at the statement, or the question asked of the arena as it stood before the first cut; decide with Q264. | M4 |
| N-s8c-3 | (Closed by round S9, LINE 5.) A street made final whole (round S4's branch, since round S8 also where a chain stands on its end vertex) keeps the LAST point it asked for; on an oblique arterial the arena's vertex stands on the lattice point beside, 1 cm off (4 of 1 512 states). The record's rule, not the trim's. | With Q277 (the readers of a moved point). | Q277 |
| N-s8c-4 | (Closed by round S9, LINE 5.) **A test gap older than the round: *secondaries alone are pruned for their length* is not pinned.** With the prune's class filter taken out (`if (false) continue;`) `trim.test.ts`'s hand pins, `rim.test.ts`, `prune.test.ts`, `capacity.test.ts`, `city.test.ts`, `growth.test.ts` and `seeds.test.ts` stay green. Not equivalent: on `rim.test.ts`'s own set-up the mutant prunes a lane at seed 24 (`way:29`, 198 cm; 24 → 23 ways) and at seed 39 (`way:36`, 406 cm; 34 → 33 ways). The tree keeps both, as §4.4 says (*prune dangling `secondary` chains*). No registered run and no CITY town of the census holds a lane, so none can tell. The round's own half of the line (a lane with nothing left goes) is pinned. | Rim seed 24 as a third row of `rim.test.ts`'s describe: `way:29` stays, a lane of 198 cm. Beside it, for the session: whether a lane stub of 2 m beyond a rim should stand is §4.4's question. | M4 |
| N-s8c-5 | Equivalent, no test owed: the `from` row looked up in the state's junctions only, or in the record's only. A street's `from` junction is pushed to the record by `newJunction`, and `growthStep` joins the record's rows to the state (`joinState`) before any of the trim's three callers runs. | None. | — |
| S-1 | **For the session: the brief's list of S5d's rims is short by one.** Rim seed 21 moves its record alone: `way:21` is cut on a vertex of its own, which the base wrote twice and the tree once (LINE 2's *each vertex once*). Declared by the builder and by C-0574; no fault of the repair. | The session's records of the round's shift. | session |
| S-2 | **For the session: flat CITY 63 moves another warning than the brief expects.** Through S8 it keeps `W_DEEP_SPINE_REFUSED` and has one `W_STRETCH_SHARED` fewer (4 218 → 4 217); the other six towns as the brief says (river 9 none). No refusal, no `bugs` entry in any of the fourteen runs. | The session's records of the round's shift. | session |
| N-s8c-6 | **Q243 and Q247 can close.** | The session's queue. | session |

## Hardening round S9 (lane `build/M0-c-05-fix-s9`, 2026-12-25): Q276, Q264 with Q345, Q277, Q229 (a), N-s8c-1 to N-s8c-4

Base: commit ccc53f28 (`wip/wall-joined-2`). Sources: `growth/proposals.ts`, `growth/legality.ts`, `growth/prune.ts`; on loan from
M0-c-06 `bench/src/fusion/measure.ts` and one test of `bench/test/fusion/derive.test.ts`. No folder index and no barrel changed.
Choices row C-0820, ledger row L-1370. The change is the session's `prototype.patch` with its reader's `on-top.patch`, read line by line
against the five lines and taken; this seat added the town pin of Q345, the module comments, and the measurements below.

| line | outcome | what changed | pin | mutants |
|---|---|---|---|---|
| 1, Q276 | **FIXED, PINNED**, a declared shift | `streetLine` reads a street from its `from` junction (S8's block, now one reader); `deadEnd` asks what stands on the last vertex: the street's own crossing is the T it ends in, another way gives a T of its own, nothing gives an `end`; `falseCrossings` at the close and after the trim; `joinEnds` after the prune; a street cut on its own origin goes whatever has met it; a crossing on a step's last point takes its X where the walk goes on | `ends.test.ts` (16 states), `edge.test.ts` *a cut on the vertex of an arterial …*, *two streets cut on one vertex …*, *a street cut on its own origin …*, *a cut beside a crossing …*; `bar.ts` on every street of plain 1 to 24; `intermediates.test.ts` | 31 of 31 red |
| 2, Q264, Q345 | **FIXED, PINNED**, a declared shift | the forgiven centimetre is for ways alone; `meeting` reads the path as asked and, for what is no way, as laid, the first centimetre included; `blocked` asks it for the square foot and the near miss; `exits` ends a step in a bay, midway; the trim cuts where the last step left (`exitOf`, a list of rings) and on the last crossing that names the street | `edge.test.ts`, `legality.test.ts` (*met twice by one step*, *the exact side of a line no street passes*); flat CITY 86 and 31 | 29 of 29 red |
| 3, Q277 | **FIXED, PINNED** | `vertexOf`, `fromOrigin` (testkit), `originOf` (layout's tests and, on loan, `measure.ts`) | `bar.ts`; `city.test.ts` *the seeds*; `derive.test.ts` on seed 2 | 4 of 4 red |
| 4, Q229 (a) | **FIXED** | 60 s for the two tests of sixteen hand areas | none: no assertion changes, the limit is a guard | none |
| 5, N-s8c-1 to 4 | **PINNED** (1, 4), **SAID** (2, 3) | a sentence at `stands` in `prune.ts`; the one under *The record's points* below | `trim.test.ts` *two other chains …*; `rim.test.ts` seed 31 | 2 of 2 red |

**The record's points (N-s8c-3, under Q277).** The record keeps the LAST point a street asked for as it keeps the first, also where the
trim makes the street final whole. Whoever wants the place in the arena reads it there: the end off the line (`streetLine`, LINE 1), the
start off the `from` junction (LINE 3).

**What still lies outside a stage.** A cut rounded to the lattice, by less than a centimetre; the end of a step that stops less than
26 cm beyond the edge, which the trim keeps as it stands (round S4); a vertex that the insertion laid on what stands just beyond the
edge, by up to 26 cm, 36.8 cm at an edge's end; a cut on such a vertex, by up to 52 cm.

**Red without the round.** The new tests on the base's three sources: 38 red (`ends` 13, `edge` 19 with both towns, `legality` 6), 92
green.

**THE SHIFT, base against tree.** Each run through S5 on both sides, S1 to S4's roots equal in every town; compared: S5's root, S5's whole
record, every way's line, every junction's kind, arms and place. The eight signs of the round's rule were read on the base run itself
(a copy of the base's sources that writes each step and each trim down; its records equal the plain base's).

| family | runs | root moves | record alone | as before |
|---|---|---|---|---|
| flat CITY, integrated | 1 to 150 | 65 | 7 | 78 |
| river CITY, integrated | 1 to 12 | 5 | 1 | 6 |
| plain fixture | 1 to 80 | 29 | 11 | 40 |
| 900 ha | 1 to 10 | 3 | 0 | 7 |
| small (400 / 60) | 1 to 10 | 0 | 0 | 10 |
| S5d's rim (small, stage 3 at four times its land) | 1 to 60 | 6 | 1 | 53 |

(The last four write no root: *moves* means a line, or a junction's number or place.) **EVERY ONE OF THE 128 RUNS THAT DIFFER SHOWS ONE OF
THE EIGHT SIGNS.** 65 flat towns, not the 19 of the older base, because on this base 59 of 150 towns have an unmarked end: more walls and
more main roads, the same rule. S5's root before and after, first eight digits:
- (a), an end marked, every line equal: flat 9 `way:202` (aa3a9ae7, 71cf2135); flat 10 `way:241` (1e98d124, 2b4221f1); flat 15 `way:108` (b53f66b3, 5a1efd49); flat 24 `way:41` (6d66f6f2, d0f5453d); flat 33 `way:197` (8c0f6ac7, 35a45a74); flat 36 `way:27` (a933b593, 864d8ac4); flat 40 `way:20` (40602386, cfa7feb5); flat 41 `way:52` (a T) (ee30e303, 96d1e3cb); flat 43 `way:126` (19b4e7e0, f8d6e458); flat 44 `way:190` (e2f8bd98, 7896e056); flat 46 `way:196` (329d4b29, e52f751b); flat 47 `way:50` (9eed36a6, f7bbe870); flat 49 `way:109` (0fc4a363, 5b4191a9); flat 50 `way:20` (a T) (c5c7c40b, 6a1ae6f2); flat 55 `way:49` (5bdd6666, 27cd18db); flat 56 `way:33` and `way:211` (e8cfa84e, df0ebb15); flat 61 `way:294` (0b69aaae, 98b5d6a2); flat 62 `way:52` (ba30b00d, 60b8fc4c); flat 64 `way:52` and `way:129` (50d1a662, fe07de47); flat 67 `way:57` (17f883b8, 23946ef7); flat 68 `way:190` (e00b1c29, 73896f12); flat 69 `way:178` (0b938f23, d9e84162); flat 70 `way:34` (43bb0803, d7b3a5c5); flat 74 `way:210` and `way:221` (2bf1e502, 89ad826e); flat 75 `way:142` and `way:188` (d98ed67a, 889833ee); flat 76 `way:37` and `way:224` (f67b5e87, 22da558a); flat 79 `way:91` and `way:210` (8662e3fd, 279ce401); flat 81 `way:180` (c22f3eac, b97791ed); flat 85 `way:291` (57a9cfce, 778265a0); flat 87 `way:116` (f61cabaf, 157a3c59); flat 91 `way:171` (6274f230, e5e4685b); flat 94 `way:126` (6abc6e61, 81a9ec52); flat 95 `way:82` (191f9a11, 256ffcee); flat 97 `way:258` and `way:269` (fc7bd258, 405763f0); flat 101 `way:40` (8fc713cb, 67394ef5); flat 102 `way:237` (a T) (d67121f2, 26fa6332); flat 104 `way:145` (bef040d6, a603fbc7); flat 105 `way:244` (29928b0a, ebbb1334); flat 110 `way:156` (da4f6eb6, 5d749dcf); flat 112 `way:164` (c2306bd8, 7394afc1); flat 113 `way:130` (24f484a7, f8cc4a22); flat 119 `way:109` (bd117a38, 79063a77); flat 120 `way:207` (729c70ce, 3f31ca14); flat 126 `way:119` and `way:121` (ac87bbe6, 40b58864); flat 127 `way:222` (3d70211e, 87d3ddf5); flat 129 `way:42` and `way:199` (443c09ca, 622f40b7); flat 131 `way:54` (290ead1e, 99e35b78); flat 132 `way:123` (880efbdd, ef682dc6); flat 133 `way:284` (4ac5ca52, 86edade4); flat 135 `way:66` (a91ff74e, e866b8e2); flat 141 `way:151` (252873e0, 4740863e); flat 142 `way:174` (a T) (85774e05, b10db2c8); flat 143 `way:164` and `way:168` (1418bd21, 49048a55); flat 145 `way:105` (44f17aa5, 7072bef8); flat 147 `way:262` (1417bb9a, d9bda03c); flat 148 `way:168` (bf3d952a, bf265ed8); flat 149 `way:48` and `way:174` and `way:270` (576e305d, b0fdea1e); river 1 `way:102` (e265084d, 89be316c); river 5 `way:290` (b4cb3099, 266b0947); river 10 `way:95` and `way:218` (a4f8cb78, ba0f1d39); river 11 `way:87` and `way:89` (a T) and `way:220` (2fe842e3, f80592f9).
- (d), and lines move: flat 22 `way:243` (2087c0be, 969a766e), 29 `way:40` (67a309dd, 3ae31966), 48 `way:214` (2e297f6c, f6bbe049), 82
  `way:109` (d40a778b, 12a87bca): a knot on the wall's setback line or within a centimetre of it, from which the street went on
  through the band to the wall; now it ends there. River 4 `way:26` (1f54568b, 9156bc83): the same in stage 1, so later draws fall
  elsewhere, 255 ways to 247. **Flat 86 (9d55e1db, 70cc5e82): 591 ways to 200, 86 349 m of streets in the fields to 0; flat 31
  (b55b9abf, b5cbe3ce): 274 to 271, 286 m to 0 (Q345).** Flat 80 (b393b2e5, 02ebcd71): `way:94`, one step of 33 m from (104134, 84777), is
  not laid: its path as laid touches the edge's corner (102512, 87631), where one side stands at 27.8 degrees to it, under the legal
  angle; the later numbers fall by one.
- (c), (f) and (h) without (a), every line equal: 98 (c91c53e2, 531a5263): the last step of `way:163` passes a tip of the edge, 7 cm out and in again; it ends
  between the two, so close to the edge that the trim leaves it and makes no new `end`; the later junction numbers fall by one.
- The record alone: 4 and 123 (f), 53 (e), 89, 39, 107 and 150 (c, a shorter part for the trim to take); river 2 (c).
- The fixtures: plain (a) 2 `way:240`; 6 `way:152`; 14 `way:47`; 15 `way:12` `way:71`; 16 `way:124`; 20 `way:96`; 26 `way:164`; 31 `way:230`; 33 `way:35` `way:148`; 36 `way:20`; 40 `way:57`; 43 `way:72` (a T); 44 `way:188`; 45 `way:127`; 46 `way:182`; 52 `way:187`; 59 `way:216` `way:294`; 61 `way:266`; 65 `way:176`; 66 `way:121` `way:149`; 70 `way:101` `way:149`; 72 `way:14`; 74 `way:213`; 78 `way:88`; 80 `way:32`; 28 (c, d); lines move in 18 (`way:135`, as in flat 22) and 57 (one lane more, `way:128`), and in 21, where a street
  went on from a knot less than a centimetre from the edge: its stage 3 is drawn anew, 274 ways to 268; the record alone 3, 5, 19, 27, 39, 47,
  55, 62, 73 (f, three of them with (c)), 13 and 68 (c). 900 ha: 3 and 6 (a), 1 (d), 190 ways to 188. Rims: 11, 21, 25, 39, 48, 50 (a); 32, a street that the
  trim had left provisional is final (g).

Of the 119 unmarked ends 111 are now an `end`, seven a T (flat 41 `way:52`, 50 `way:20`, 102 `way:237`, 142 `way:174`, river 11 `way:89`,
plain 43 `way:72`, rim 21 `way:13`) and one street is no longer grown (flat 86 `way:250`).

**THE LATER STAGES on the tree**: all 78 integrated towns that differ commit through S6 with an empty `bugs` list, no refused stage, no loose arm; flat 22, 29, 31,
41, 48, 80, 82, 86, 142 and river 4 (every town whose lines move, and two of the T's) to the end of S8 as well.

**Refusals (J264, N-58), before and after.** No run refused, 0 of 322 on both sides.

| | the 44 registered runs | all 322 |
|---|---|---|
| S5c, rim, trim and prune `refused` | 0 → 0 | 9 → 0 (`E_LEVEL`, flat 86, streets out in the fields) |
| `W_END_UNMARKED` | 11 → 0 | 119 → 0 |
| F-NUM `reject`, `E_BELOW_MIN_EDGE` (§5.2's report line, no refusal) | 15 → 17 | 144 → 147 |
| streets left provisional | 0 → 0 | 1 → 0 |
| false crossings; ends on another way with no T | | 37 → 0 |
| arms that hang loose | 0 → 0 | 0 → 0 |

The intermediates of the registered runs fall from 26 to 17. The three rejects more are in towns whose growth is drawn anew (plain 21
two, flat 31 one), of the class that was there: the two of plain 21 are streets whose last knot stands 11 and 22 cm before a wall's
setback line, so that the step to it is shorter than `minEdge`. Every other run keeps its own.
Class: OUR OWN INTERMEDIATE.

**A sweep of this seat's own** (an edge with wedges and bays whose tips stand within 60 cm of a street's line, two ways with a corner
within half a metre of it; S5c's batch, the trim; nothing taken from the session's generator): 3 790 areas on both sides. Base: 393 knots
inside the stage taken by the trim, 245 false crossings, 4 loose arms, 3 streets left provisional, 3 unmarked ends, 3 ends without
their T. Tree: none. 14 922 further areas on the tree: one state of the class *left* below, and two of S9-1.

**Mutants.** The lane's mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-c-05-fix-s9/plat` (a copy, no link into the tree, each
file copied back and compared), the 128 tests of `ends`, `edge`, `legality` and `trim` that derive no town. Control 0.

| LINE 1 | reds | LINE 2 | reds |
|---|---|---|---|
| the vertex asked at the recorded point | 8 | the first centimetre left out of the hits | 5 |
| the own crossing not looked for | 3 | the centimetre forgiven for every kind | 5 |
| any own junction taken for it | 1 | for all but the edge | 2 |
| the way that stands there not looked for | 3 | a way met at its start | 58 |
| the ways its junctions join not left out | 1 | the end as laid not read | 5 |
| the first way not by id | 1 | a touch of the laid path read at the step's end | 3 |
| the T written as an `end` | 3 | a line run along met at the step's end | 1 |
| the T not offered to the snap | 1 | the path to a foot asked of nothing | 3 |
| `ends`, `meets` not written | 6 | the square foot's alone; the near miss's alone | 1; 3 |
| the crossing left an X at the close; after the trim | 6; 2 | stopped by what stands at its own end | 1 |
| a T only where neither way runs through; every X a T | 8; 8 | the bay not seen | 6 |
| the crossing on the last point left out | 1 | the last meeting for the next; on the second | 1; 3 |
| an X beside a snap | 1 | a second meeting at the step's own end left | 2 |
| the bare `end` laid with the chain | 1 | the middle taken once | 1 |
| the refused mark not counted | 1 | a side run along no exit; from its far end | 1; 1 |
| `snapArm`'s arms not sorted | 1 | the exit the first meeting; the last | 2; 1 |
| the ends not read again; before the prune | 4; 3 | from the whole line; from the last piece's end | 1; 1 |
| a T for each of two ends | 4 | a first point beyond the edge not counted | 1 |
| there: not by id; arms not sorted | 1; 1 | a last point inside not asked for | 1 |
| there: `ends`, `meets` not written | 3 | a crossing beyond the cut left; on the first | 1; 1 |
| there: the junctions not asked | 4 | its own end counted among them | 36 |
| a street without a line kept | 1 | laid back inside, left provisional | 2 |
| its junctions, the other's `meets` left | 1; 1 | `settle` without the way's flag | 27 |
| a street that others meet pruned for length | 2 | **LINE 5** the farthest vertex | 1 |
| the line in the arena's order; from the other end | 13; 59 | the class not asked (`rim`, 4 red on the base too) | 5 |

LINE 3: the record's first point in `metricDoc` 7 of `bar-1`'s 7; the run never turned 7 of 7; the record's point in `city.test.ts` 4 of 11
(2 red on the base too); in `metricDocOf` 2 of 12.

**Gates.** install 0; lint 0 (`probe-red ok`); build 0; content scan 0 (0 unreviewed). NEAR at full strength (24 files, seed 381601226): 259
green, 15 red, **every one red on the base with the same sources of its town** (`capacity` 1, `city` 2, `draws` 2, `rim` 4, `seeds` 3,
`trim` 3: pins of single towns that the joined walls and roads have moved; the round adds none and cures the six of `intermediates`
and `derive`). The scan test of the folder
(`locator`) at 1 000 runs: exit 0. `derive.test.ts`: 12 of 12. The neighbours (`packages/layout/test/{districts,infill,pipeline}` at 10 runs, 71 files,
seed 578742636): 756 green, 11 red (`districts/` `integration` 1, `q133` 1, `walls` 1; `infill/plan/judge` 1; `pipeline/base/run` 7), **each red on
the base at the same seed with the same words**: pins of towns that the base's own switch has moved. RELATED@1000 is the managing seat's
(the round's addendum (ii)). No timing taken.

**Found beside the lines, reported and not built (the walk's own rule, on the base as here).**

| id | observation | suggested handling |
|---|---|---|
| S9-1 | **A street can hook back over a way it has just crossed.** A step crosses a way and then takes the near miss of another way whose foot lies BEFORE that crossing: `attempt` keeps the crossing (`crossings`) though the path to the foot does not reach it, and `tryInsert` lays the street over the crossing and back, at more than 90 degrees. 11 streets of some 50 000 in the 322 runs, base and tree alike: flat 3 `way:202`, 21 `way:244`, 65 `way:96`, 83 `way:219`, 116 `way:46`, 144 `way:118`, 149 `way:65`, plain 8 `way:149`, 10 `way:265`, 11 `way:78`, river 2 `way:177` (flat 144: … (-74653, 24899), (-72440, 26886), (-72522, 24815)). Where the crossing and the foot lie within a metre the insertion turns the two round, and the street's `to` stands inside its line (2 of 14 922 hand areas). | A line of the item's next round: the near miss is asked only of a foot beyond the last crossing, or the crossings that the path to it does not make are dropped. It moves streets, so it needs a declared shift of its own. (Round S10: done, C-0821.) |
| S9-2 | LEFT, as the round's order names it: two ways that share a piece of 37 cm (flat CITY 5 `way:41` and `way:71`) or 47 cm (107 `way:31` and `way:46`, both on the older base) pass both its ends and their X stands on one alone; and a crossing or a T laid on a vertex that the way it names passes 25 to 35 cm off (§3.6), on a setback line beside it or on the crossing before it, where the two are asked for less than 25 cm apart, or, as in this seat's sweep, where the insertion of a street laid before moved the way. None in the 322 runs; `junction-arms` (M0-x-04 S5) would be red there. | The managing seat's queue. |
| S9-3 | `refusal-census.md:117` and `:194` still count the unmarked ends. | The managing seat's file. |
| S9-4 | Whether a lane of 2 m, or of 32 cm (rim 31 `way:55`), beyond a rim should stand is §4.4's question. | As ruled: the item's round after this one, with Q310. |

## Closing check S9 (lane `check/M0-c-05-close-s9`, 2026-12-25): hardening round S9

Verdict PASS (`checks/M0-c-05-s9.md`). The five lines are confirmed with the seat's own evidence. 52 mutants of its own
text on the promises of LINES 1, 2, 3 and 5: 52 red (control green, but for the base's two reds of `city.test.ts`); with
the base's three sources the round's tests are red 38 times (`ends` 13, `edge` 19, `legality` 6) and LINE 5's two pins
green. 8 000 random hand areas of the seat's own, base against tree: unmarked ends 78 to 0, false crossings 302 to 0,
ends beside a way without a junction 279 to 0, final knots more than 52 cm outside the stage 311 to 0, parts inside the
stage taken by the trim 186 to 0, streets left provisional 89 to 0, S5c refusals 284 to 0. 128 town runs a side (flat
CITY 1 to 40 and 86, river CITY 1 to 12, plain 1 to 45, 900 ha 1 to 10, 900 ha with two walls 1 to 10, small 1 to 10):
`W_END_UNMARKED` 39 to 0, false crossings 5 to 0, unjoined ends 10 to 0, 86.6 km of streets outside the last stage to 0,
`refused` 9 to 0, no run refused on either side; on the 44 registered runs `refused` 0 to 0, `W_END_UNMARKED` 11 to 0.
46 runs differ, each with a sign of the round's rule on the base run; seven towns run whole on the tree (flat 4, 9, 22,
29, 31, 86, river 4) refuse no stage and list no bug. Gates exit 0; NEAR 259 green and 15 red, each a red of the base
with the same words (the managing seat's list, and the seat's own base mirror); the scan test at 1 000 runs and
`derive.test.ts` green; content scan 0 unreviewed. No blocker.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s9c-1 | **The class the round's order calls LEFT stands in two towns of this base (S9-2 has 'none in the 322 runs', which holds for loose arms: this seat finds none either; shared pieces there are).** Flat CITY 37: `way:101` ends in its T with `way:200` on (5419, -99549), where `way:200` ends on `way:70`; its last 30 cm, from (5449, -99552), lie on `way:70`, and no junction names `way:101` with `way:70`. Plain 43: `way:219` and `way:221`, both ending on the setback line, share the piece from (69658, 16576) to (69693, 16565), 37 cm, and their X stands on its first end alone. Base and tree alike, record and arena; no arm hangs loose, so M0-x-04 S5's `junction-arms` is green on both. | The managing seat's queue, with S9-2: these are its instances on ccc53f28. | M4, unless the queue takes S9-2 earlier |
| N-s9c-2 | **A street's line can stand on the tip or a corner of a way that its path passes without meeting it.** The path passes within `attractCm` of the tip, `legal` sees no meeting (the way stops short of the path), the insertion lays the street's line on the tip's vertex (§3.6), and no junction names the two. 224 of the seat's 8 000 random hand areas on the tree, 530 on the base (state 403 of its generator: `way:10` from (-5990, 3724) stops on (-7, 3973), 7 cm short of a street north along x = 0, steps of 38.5 m; the street's line passes (-7, 3973)). In the same areas three junctions name a way that does not pass their vertex (states 870, 1303, 6901; ten on the base): S9-2's second kind. The areas crowd tips within 40 cm of a street on purpose; of the 128 town runs none has the state beyond the two of N-s9c-1. | A reading at the batch's close beside `falseCrossings`: a vertex of a street on which another way stands, joined to it by no junction, takes a T (the way stops there) or an X; or the near miss asked along the whole step and not at its end alone. It moves records, so a declared shift of its own. | M4 |
| N-s9c-3 | **F-NUM's `reject` (`E_BELOW_MIN_EDGE`) rises by number where a town is drawn anew: 15 to 17 on the 44 registered runs, 54 to 57 on the 128.** Plain 21 (two more; its stage 3 is drawn anew, 274 ways to 268) and flat CITY 31 (one more; 274 to 271), and no other run: in every run whose lines are equal the F-NUM lines are equal one by one. The class is the one R10-1 routes (a knot some centimetres before a line the next step must stop on; OUR OWN INTERMEDIATE, MAKE-IT-SUCCEED); the round adds no way into it: where the knot stands less than a centimetre before the line, the tree refuses the step as `short` before the kernel is asked; from a centimetre on, the base asked the kernel as the tree does. `refused` and the unmarked ends fall (0 to 0 and 11 to 0 registered; 9 to 0 and 39 to 0 over all), so the reported intermediates of the registered runs fall from 26 to 17. | For the session with R10-1: end the street on its knot, without the kernel's refusal, where the step to the line would be shorter than `minEdge`. | the item's next round, or M4 |
| N-s9c-4 | **The loan leaves M0-c-06's landed record behind the tree.** `corepack pnpm landed:verify -- flow-7 --item M0-c-06` prints FAIL for `bench/src/fusion/measure.ts` and `bench/test/fusion/derive.test.ts` ('the tree no longer matches M0-c-06's record'); `--item M0-c-05` and `--item build-M0-c-05-notes` print ok. | The session re-lands M0-c-06's record when the round lands (the two files, by the order's addendum (iii)). | at the landing |
| N-s9c-5 | **A question on ledger row L-1370 (J825 (3), J871).** The row discloses two listings of names, no file opened: the top level of `docs/`, by a slip of the working directory, and `docs/validation/ribbon-switch-2026-12-25/` before its one allowed file was there. No research, capture or reference data was read; the verdict on every line of code is given in full in `checks/M0-c-05-s9.md`. | The managing seat's ruling on the row; no failing line of the round. | now |

## Hardening round S10 (lane `build/M0-c-05-fix-s10`, 2026-12-25): S9-1 — a street does not hook back over a way it has crossed

| line | outcome | what changed | pins | mutants |
|---|---|---|---|---|
| 1, S9-1 | **FIXED** | `growth/legality.ts` alone (`attempt`, `squareFoot`): behind a crossing, the near miss, its square foot and the square foot of a meeting are read from the last crossing on, as if the step began there (C-0821) | `test/growth/s5cd/crossed.test.ts` (new, 22 tests; 18 red on the base) | 25 of 25 red; 3 equivalent, named below |

**What the rule reads on the leg from the last crossing** (its lattice point): the length, which is what is left of the step; the reach,
0.35 of it; the side; the greatest turn; the legal angle; `blocked`; the ways ignored; the heading. The clearance asks each leg of the
path as it is laid. A step that crosses nothing is judged as before to the last bit.

**Where the tree goes beyond the managing side's trial (`line.patch`).**
- *The legal angle at the crossing.* The trial asks the angle of the leg at the way it joins, not at the way it has crossed. Four
  streets of the 99 towns (flat 1 `way:54`, 31 `way:75`, 53 `way:312`, 58 `way:121`) would then leave the crossed way at less than 30
  degrees. The rule's own words are 'as if the step began there', and a step that begins on a way is refused under that angle, so such a
  foot is not taken: `leavesFlat`, the step's start check made a function. It is why eight of the trial's ten towns move here and not
  flat 31 and 58.
- *The line that the turn is read off.* A step that runs to a junction (a snap) and meets a way before it arrives at the crossing on
  that line, up to 6 degrees off its heading. The turn is read off the line.
- *The clearance's two excuses* (C-0260 (1), C-0263 (1)) are read for each leg, not on the straight line from start to foot.

**The three points to settle.**
1. *A crossing and a foot within a metre.* It still comes about. Two ways nearly parallel, some 27 to 43 cm apart at the street, are laid the
   other way round by the insertion, and the T asked for behind the crossing stands before it: 12 of 60 000 areas crowded on purpose
   under the rule alone, 11 of them with a foot behind a crossing. Closed for these without a new number: `armsSquare` already reads 52
   cm, twice the attraction distance, and a foot nearer than that to its crossing is none; the step ends in a T on the way that it would
   have crossed there. After it 1 of 90 000 areas is left (state 49191 of the sweep `tight2`), a T on the step's own line 36 cm behind its
   crossing, where nothing moved the end; the base has the same state. See S10-1.
2. *Flat 31 `way:75`.* The turn was the near miss's square foot on `way:68`: a first step of 33.1 m, crossed at 10.3 m, so 22.8 m are
   left and a secondary may turn by 22.8 / 25 = 0.91, 52 degrees; it turned by 46. That is within what a step of 22.8 m without a
   crossing can make. But the leg left `way:73`, which it had just crossed, at 13 degrees. With the angle asked there the foot is not
   taken, the street goes on over `way:73`, and flat 31 is the base's town again, root for root.
3. *A crossing at the step's very end.* `left` is held at nothing (the lattice can put the crossing up to 0.7 cm beyond the end). The
   reach and the greatest turn are then 0, no foot is found, and the walk goes on from the crossing. Pinned.

**Pin 2 of the order ('as before').** The code reading of the order holds, not 'as before': the base refuses every foot ahead of a
crossing, since the straight path to it meets the crossed way. The rule joins it.

**THE COUNTS**, S1 to S5, the trial's 99 towns, counted again (`c-base` is the trial's; its other rows were run again or read again):

| | base | smaller form | `line.patch` | **the tree** |
|---|---|---|---|---|
| 99 towns: turns at an X of its own over 90 / 60 / 45 degrees | 4 / 4 / 6 | | 0 / 0 / 2 | **0 / 0 / 1** |
| ends beside another way with no junction, within 5 m | 934 | | 937 (+0.32 %) | **935 (+0.11 %)** |
| within 10 m | 1283 | | 1290 (+0.55 %) | **1282 (-0.08 %)** |
| dead ends | 21 974 | | 21 953 (-0.10 %) | **21 957 (-0.08 %)** |
| streets; km | 24 290; 2804.3 | | 24 279; 2804.3 | **24 288; 2804.1** |
| T's | 27 359 | | 27 358 | **27 372** |
| X's with an arm under 29 degrees | 5 | | 5 | **4** |
| refusals; F-NUM `reject` | 0; 24 | | 0 | **0; 24** |
| towns that move | | 4 | 10 | **8** |
| the trial's ten: over 90 / over 45 | 4 / 5 | 0 / 1 | 0 / 1 | **0 / 0** |
| within 5 m; within 10 m | 93; 132 | 92; 125 | 96; 139 | **94; 131** |
| dead ends; streets | 2323; 2577 | 2318; 2584 | 2302; 2566 | **2306; 2575** |

The one turn over 45 that stays is the base's: flat 51 `way:34`, a piece of 0.3 m that the attraction makes. The four X's with a flat arm
are the base's too (S9-2's kind).

**Ends beside a way of the line's own making: two.** Flat 149 `way:65` now stops 2.9 m beyond `way:18`, which it crossed, and flat 53
`way:312` 3.2 m from `way:209`; on the base each hooked back to a T there or at `way:0`. (At flat 1 `way:19` another street has since
joined the tip.) The others stand in streets drawn anew after the first moved one.

**THE SHIFT, base against tree.** The 99 towns, and the item's 44 registered runs with ten rims (plain 1 to 20 are in both). Each run's
steps were written down on both sides in order; the first that differs has the same start, heading and length on both. S1 to S4 are equal
everywhere. Every run without such a step has the same record of S5 and the same roots. **No run moves without one.** S5's root before and after, first
eight digits (the fixtures have none):

| run | street, step from | base | tree | S5 |
|---|---|---|---|---|
| flat 1 | `way:19`, (-27499, 31469) | near miss before the crossing of `way:31`, then refused as parallel | hook refused; goes on over `way:31` | 0cac5979, e5247b2f |
| flat 45 | `way:178`, (7715, 94325) | the foot ahead refused, the step refused as parallel | a foot ahead of `way:119` joined: T on `way:118`, turn and reach those of what is left | 6e51b532, bce0d184 |
| flat 53 | `way:312`, (95343, -48185) | T on `way:209` behind `way:328`, a turn of 56 degrees | not taken: the leg would leave `way:328` flat; goes on | 4730105f, 98731d65 |
| flat 59 | `way:22`, (27683, -22276) | as flat 1, at `way:56` | hook refused; goes on | 9a0046ab, 1d48b493 |
| flat 65 | `way:96`, (20263, 7244) | hook over `way:49` to `way:94`, 97 degrees | hook refused; goes on | e93b8538, 6d9be426 |
| flat 149 | `way:65`, (-40464, 8590) | hook over `way:18` to `way:0`, 108 degrees | hook refused; goes on | 9ebebac0, 9852d279 |
| river 8 | `way:263`, (69114, -95771), a first step | hook over `way:261` to `way:207`, 121 degrees | hook refused; the straight step is parallel to a way and refused, no street | e315a519, 830b0eff |
| plain 11 | `way:78`, (-26952, -45619) | hook over `way:26` to `way:96`, 111 degrees | hook refused; goes on | |
| 900 ha 4 | `way:56`, (24729, 18566) | hook over `way:83` to `way:18` | hook refused; the straight step is parallel to a way and refused | |

No named town or golden of the item's tests moves. The seven integrated towns commit S6 with an empty `bugs` list, no refusal and no
loose arm; flat 45, flat 149 and river 8 run to the end of S8 as well.

**Verdicts on areas drawn at random**, the base's `legal` against the tree's: 400 000 areas, 38 093 with a crossing; every one of
the 11 339 that differ has a foot that the base or the tree takes behind a crossing. None differs without.

**REFUSALS (J264, N-58)**, before and after: 0 to 0 runs refused; on the 44 registered runs `refused` 0 to 0, `W_END_UNMARKED` 0 to 0,
F-NUM's `reject` 8 to 8; over the 99 towns 0, 0 and 24 to 24.

**Mutants.** The lane's mirror (a copy, no link into the tree, each file copied back), `crossed`, `legality`, `ends`, `edge` and `ribbon`.
Control 0.

| mutant | reds | mutant | reds |
|---|---|---|---|
| length: the whole step | 6 | the first crossing for the last | 4 |
| reach: of the whole step | 6 | clearance: on the straight line | 5 |
| side: the meeting's square foot is the start's | 7 | clearance: the second leg alone | 4 |
| side: the near miss's square foot is the start's | 5 | clearance: the first leg alone | 5 |
| turn: the whole step's | 6 | clearance: the crossing not in the box | 1 |
| turn: off the heading, not the line | 1 | clearance: the side left read at the end for both legs | 1 |
| angle at the way joined: from the start | 2 | clearance: the way between read on the straight line | 1 |
| angle at the crossing not asked | 4 | too near: joined all the same | 2 |
| angle at the crossing: from the start | 4 | too near: asked of every foot | 15 |
| blocked: from the start | 15 | too near: the crossing kept | 2 |
| blocked: not asked behind a crossing | 4 | too near: said a near miss | 1 |
| heading: from the start | 13 | no foot behind a crossing at all | 15 |
| heading: the step's | 13 |  |  |

Three more change nothing that can be reached. *The side of the near miss read from the start*: a foot within 0.35 of what is left lies at
least 0.65 of it beyond the crossing. *`left` not held at nothing*: a length of -0.7 cm finds no foot either. *`nearSide` asked from the
crossing* (the trial's): the start and the crossing lie on one side of the way joined, for the leg meets it at 30 degrees or more; the
code keeps the start.

**Gates.** install 0; lint 0 (`probe-red ok`); build 0; content scan 0 (0 unreviewed). NEAR at full strength (26 files, seed 284413344): 275
green, 23 red, **each red on the base at the same seed with the same words** (`capacity` 1, `city` 3, `draws` 3, `prune` 1, `rim` 5,
`seeds` 3, `trim` 3, `intermediates` 4: pins of single towns that the base's walls and roads have moved). The scan test of the folder (`locator`) at
1 000 runs: exit 0. The neighbours (`packages/layout/test/{districts,infill,pipeline}` at 10 runs, 71 files, seed 230361616): 757 green, 10
red (`districts/` `integration` 1, `q217` 1, `walls` 1; `infill/plan/judge` 1; `pipeline/base/run` 6), **each red on the base at the same
seed with the same words**. RELATED@1000 is the managing seat's (the round's addendum (ii)). No timing taken.

**Found beside the line, reported and not built.**

| id | observation | suggested handling |
|---|---|---|
| S10-1 | **A T that a step makes on its own line less than half a metre behind its crossing can be laid before the crossing**, so the street's `to` stands inside its line. Base and tree alike; 1 of 90 000 crowded areas, none of the 2 331 T ends of the 99 towns. The arena holds the two ways the other way round than the features S5c keeps of its own streets (the points asked for, not those laid), so no order of the points asked for is right. The order's pin 7 keeps such a step as it is. | The managing seat's queue, with S9-2: the `to` read in the arena when a T ends a street, as `deadEnd` reads it (`proposals.ts`). |
| S10-2 | A street's line can turn by more than 90 degrees over 25 to 35 cm where the crossed way has a vertex that near to the crossing: the insertion leads the line through it (§3.6). 266 of 90 000 crowded areas on the tree; the base has them beside its hooks (about 110 of 30 000 at other knots). Flat 51 `way:34` is a small one. | With S9-2 and N-s9c-2. |

## Closing check S10 (lane `check/M0-c-05-close-s10`, 2026-12-25 to 26): hardening round S10

Verdict PASS (`checks/M0-c-05-s10.md`). LINE 1 (S9-1) is confirmed with the seat's own evidence. With the base's
`legality.ts` 18 of the 22 tests of `crossed.test.ts` are red and its three digests green. 32 mutants of the seat's own
text: 27 red, 4 equivalent, 1 survivor (N-s10c-1). 400 000 random areas judged by both codes in one process: 12 348
verdicts differ, none without an end moved behind a crossing in one code or the other; on the tree's 7 119 moved ends
the end lies ahead of the last crossing, the turn is within the leg's bound, the leg is legal at both ends and open.
147 town runs through both codes (the trial's 99; plain 21 to 45, 900 ha 1 to 10, small 1 to 10, rim 1 to 3): 137 equal
in every field, 10 move, each from a first differing verdict with a foot behind a crossing: the builder's nine and
plain 42. Refusals 0 to 0; F-NUM `reject` 24 to 24 and 9 to 9. The counts of the trial, counted again, are the
builder's: over the 99 towns turns over 90 / 60 / 45 degrees 4 / 4 / 6 to 0 / 0 / 1, ends beside a way within 5 m 934
to 935, within 10 m 1283 to 1282, dead ends 21 974 to 21 957. The seven moved integrated towns commit S6 with `bugs []`.
NEAR (seed 887775022): 275 green, 23 red, the same 23 with the same words on the base. No blocker.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s10c-1 | **A pin is missing: the reach of a meeting's square foot behind a crossing.** With `squareFoot(f, g, g.L, …)` in the meeting's branch read as `squareFoot(f, g, L, …)` (the whole step's length) every test stays green. The mutant is not equivalent: step of 30 m east from (0, 0), secondary; `way:3` (lane) from (2000, 9000) to (2000, -9000); `way:9` (primary) through (3124, 440), (2500, -84), (3224, -69), (3055, -697). The tree ends in a T on its own line at (2600, 0) with the crossing at (2000, 0) kept; the mutant joins (3158, -312), a square foot 12 m from the crossing where 10 m are left. The length is pinned elsewhere (the near miss's reach and its square foot's). | One `expect` in `crossed.test.ts`, 'the square foot of a meeting behind a crossing', with this area. | M4 |
| N-s10c-2 | **A leg may come back on the side of the crossed way that the step came from.** Where the turn at the crossing is larger than the angle at which the way was crossed, by 30 degrees or more, the foot lies on the near side: the street touches the way, an X is written there, and both of its arms stand on one side. 9 of the 7 119 moved ends in 400 000 random areas (turns over 60 degrees, by a square foot on a bent way or a near miss's square foot; `secondary` 6, `lane` 3). None in the 147 town runs: no turn over 45 degrees at a street's own X but flat 51's, the base's. The rule as ordered holds: the turn is what a step of the length left can make. | A ruling with S9-2: the foot of a leg lies across the way crossed, or the junction is written as what it is. | M4, or the session's queue |
| N-s10c-3 | **S10-1 is far more frequent where ways are crowded, and the rule can lead to it.** 60 000 made areas through `growStreets` (a way crossed, one or two ways 3 to 160 cm beside the crossing, near-parallel pairs): the street's `to` stands inside its line in 814 areas on the base and 122 on the tree. None of the tree's 15 698 ends moved behind a crossing has it. All 122 are a T on the step's own line less than 52 cm behind a crossing: 114 with the base's own verdict; 7 where the base hooked back and the tree now stands on its line; 1 where the rule's own T on the way crossed (a foot within 52 cm) stands 40 cm behind an EARLIER crossing (seed 11, area 3530: `way:8` crossed at 1470, T on `way:5` at 1510). None of the 3 221 T ends of the 147 runs. | With S10-1 and S9-2: the `to` read in the arena when a T ends a street. Until then the T that the rule makes on a way crossed could ask the crossing before it as well. | the session's queue, with S10-1 |
| N-s10c-4 | **Two things C-0821 does not say, both of the rule's kind.** (a) Plain 42 moves too (street 1's step 4 from (-43388, -6458): the base's T on `way:69` behind `way:72` at 80 degrees is not taken); it lies outside the 99 towns and the 44 registered runs, so the row's list is whole for the sets it names. (b) A step whose moved end the clearance refuses is rejected whole and does not fall back to its own line: 506 of the 400 000 areas where the base accepts and the tree rejects. A step without a crossing behaves so on the base too. River 8 and 900 ha 4 lose a street by a neighbouring path: the hook is refused and the straight step is parallel to a way. | (a) none; a word in the row if it is touched again. (b) a look in the hardening pass at whether a refused foot should leave the step on its own line. | M4 |
| N-s10c-5 | **The round's base carries 21 NEAR reds that the head's declared list does not name** (it names Q296's two trims): `capacity.test.ts` 1 (Q293's ramp), `city.test.ts` 3 (flat fixture seeds 1, 2), `draws.test.ts` 3 (Q150, seeds 1, 4, 9), `prune.test.ts` 1 (CITY seed 2), `rim.test.ts` 5, `seeds.test.ts` 3 (Q149, seeds 2, 3, 6), `trim.test.ts` 1 (Q247, integrated seed 2), testkit `intermediates.test.ts` 4. Each is red on the base mirror at seed 887775022 with the same words, so none is the round's; they are pins of single towns that the integration tree's walls and roads have moved. | The session: re-record or route them before the chain's last tree is gated. | the session, now |
| N-s10c-6 | **`nearSide` is asked from the step's start, also for a bent leg.** The builder's reason that this changes nothing holds for the segment joined (start and crossing lie on one side of its line). One of 400 000 random areas showed an end across the joined way's line seen from the crossing, by at most 1.5 cm; the seat did not run it down (a corner of the joined way beside the foot is the likely reading). | A look with N-s10c-1's pin. | M4 |

## Hardening round S11 (lane `build/M0-c-05-fix-s11`, 2026-12-26): Q387, Q310, Q363, Q372, S10-1 and the notes of S10

Base bd838664. Changed: `growth/legality.ts` (LINES 1, 5), `growth/proposals.ts` (LINES 2, 3, 6), `growth/prune.ts` (LINES 2, 4); the tests
`joined.test.ts` (new), `crossed`, `edge`, `rim` and `support.ts`. No export of the folder's index or of the barrel. Choices row C-1080.

| line | rows | outcome | what changed | pins (`joined.test.ts` where no file is named) |
|---|---|---|---|---|
| 1 | Q387 | **FIXED** | `attempt`, `open`: a foot leaves the step's start, too, at the legal angle to every other way standing there; else the step keeps its own line, and no second foot is tried | 'a moved end' (first two); towns flat 17, river 5; the digests of `crossed.test.ts` |
| 2 | Q310 (1), Q363, S9-2, N-s9c-1, N-s9c-2 | **FIXED** | `joinStanding` (proposals.ts), last in the prune's batch: arms off their vertex given up, `joinEnds`, every pair on a street's vertex named | 'the junctions name …', 'the users of a junction …'; flat 8, 18, 149, plain 24; `unnamedPairs`, asked by `noStrayArm` of every town that the folder derives |
| 3 | S10-1, N-s10c-3 | **FIXED** | `endLaid`: an end whose row stands off the last vertex of the line is taken back, and `deadEnd` ends the street | 'a T that the insertion lays before …' |
| 4 | Q310 (2), N-s8c-4 | **FIXED** | the prune's loop: any dead end shorter than its `width` goes | 'a lane shorter …'; flat 15, 54, river 17; `rim.test.ts` seed 12 |
| 5 | N-s10c-2 (R1), N-s10c-4 (b) (R2) | **FIXED** | a foot behind a crossing lies strictly across the segment crossed; where the clearance refuses an end moved behind a crossing the step is judged once more on its own line | 'a moved end' (R1, R2, the deflected step) |
| 6 | N-s9c-3, R10-1 | **FIXED** | `standsAt`: a step that would end within 26 cm of the street's last vertex, and crosses nothing, is not laid; the street ends there | 'a street that stands on …' |
| 7 (a) | N-s10c-1 | **PINNED** | none | 'of a meeting, its square foot is sought no farther …' (and in `crossed.test.ts`) |
| 7 (b) | N-s10c-6 | **CLOSED** | the comment at `nearSide`'s call says why; the trial's 400 000 judgements show none | |
| 7 (c) to (f) | S10-2, tails, whole stages lost, the kernel's 28 to 36 cm | **REPORTED** | N-s11-1 to N-s11-4 below | |

**Restated.** `crossed.test.ts`: three pins that read `parallel` read the step's own line, each with a second way beside that line where the
refusal is what is pinned (of the four expectations about a way beside one leg, the one beside the first leg stays `parallel`: that leg is the own
line). Its digests of `legal`: the areas that move are left out by name, 218 in the first family, 155 in the third of which two (8953, 15424) stood in S10's list
already; the second family is as before. All but four are a foot that leaves the start flat, which the test shows of each; 4115 and 17024 (and the two of S10's list) are an end
behind a crossing refused. The digests without them are the base's, both codes run in one process over the 60 000 areas. `edge.test.ts`: two T's where two
ways stand on the vertex of a cut. `rim.test.ts`: seed 31's `way:55` is no way of this base's town (the test was red on the base); seed 12's `way:40`, a lane that
the trim cuts to 1.16 m, takes its place, and goes.

**THE COUNTS**, S1 to S5 of the 176 runs, base (the trial's store of this base) and tree (run here), with the reader of the trial and with a second one written
here over the lines and junctions alone (`own.py`), which agree:

| | base: number (runs) | tree |
|---|---|---|
| a street whole on another | 35 (32) | **0** |
| a shared piece, an end of it bare | 11 (10) | **0** |
| a pair on a vertex that no junction names | 24 (23) | **0** |
| an arm off its junction's vertex | 1 (1) | **0** |
| a `to` inside its street's line | 0 | **0** |
| a dead end shorter than its corridor is wide | 18 (18) | **0** |
| dead ends under 12 m | 81 (69) | 67 (55) |
| F-NUM `reject`; `re_propose` | 46; 47 | **15; 15** |
| `refused`, `batchRefused`, the prune's `refused`, `W_END_UNMARKED` | 0 | **0** |
| dead ends; streets; T's; X's | 31 013; 35 770; 41 671; 819 | 30 982 (-0.10 %); 35 706; 41 598; 821 |
| ends beside a way within 5 m; 10 m | 1532; 2089 | 1495 (-2.4 %); 2051 (-1.8 %) |
| of those, one open ahead within 5 m; 10 m | 69; 293 | 78; 295 |
| tails shorter than the width (N-s11-2) | 319 (142) | 293 (136) |

Gates and squares keep their 1683 junctions. The 100 000 made areas, base > tree, areas that show it: shared 1351 > 0, unnamed 4659 > 1 (95089, where the
kernel refuses the prune's whole batch on both sides), arms 411 > 0, `to` 5 > 0; 165 cannot be laid and 3 stages are lost whole on both sides; F-NUM
`reject` 746 > 666 areas by code. 8949 areas differ, each with a sign of the six rules.

**REFUSALS (J264, N-58)**: over the 176 runs, the item's 44 registered ones among them, 0 before and 0 after; F-NUM's `reject` 46 to 15, in no run more but in
flat 33 (0 to 1), which LINE 1 draws anew. The 15 left are our own intermediate (N-s11-4). The 50 integrated runs whose lines move commit S6, `report.bugs` empty in
all (the trial's `census.ts` reads `bugs` off the model, where there are none; read off the report here).

**THE SHIFT.** 92 of the 176 runs differ, 84 are the same to the byte; lines move in 60, the record alone in 32. They are the runs of the round's order, name by name.
S1, S3 and S4 keep their roots everywhere. None moves without a sign: 67 show a fault of the base, and of the other 25 a run of the tree that writes down each
rule as it fires has LINE 1's in flat 26, 33, 45, relief-60 1, river 4, 14, 34, LINE 6's in flat 31, 35, 36, 40, 47, 900 ha 5, 6, plain 1, 6, 11, 13, 15,
relief-60 26, river 28, 38, small 5, and both in river 11, 15. S5's roots, first eight digits, base > tree (the runs that move by LINE 6 alone keep theirs, for the rungs are no part of a root;
the fixtures have none):

flat CITY: 6 87f3a38d > 7d14192a, 8 8766f974 > 7725431f, 10 ed1039e8 > 50a4a97b, 14 fe72554d > f5a6cb61, 15 2251e81d > 7bda7f4d, 17 151a70c5 >
1691b2ee, 18 3f9b2479 > 7b596fb1, 24 ba610b59 > ae6f189c, 25 bb1bc2ca > 2829ccde, 26 630fa03e > a1e822ee, 29 7cc0be70 > 9320d878, 30 a74e0f12 >
272d44d8, 33 9be1cbdf > d2a6dc51, 39 0b565534 > 3e16b146, 41 01f0497c > 6319c6b0, 42 856bb12f > abb9546f, 45 f53eb00a > 266af4d7, 46 381a7338 >
24af33e8, 51 a54e4b78 > a6e10726, 52 34e37d90 > 70a11fc8, 54 c57921d6 > 375a29a7, 55 07b6393e > 58d76ac2, 57 a506e72f > 2bcba5c3, 59 0250d0c9 >
80cedc21, 149 02b0cce5 > 92af8cdb.

river CITY: 1 ebd11622 > 3adfe297, 4 a3c2a77d > 8373dd03, 5 e7e8b7c4 > d4afb583, 9 82985287 > 7a2baae8, 10 2d80cba0 > 6cdf27e9, 11 6222cca0 >
17c92add, 12 9d4e13ab > 3546157c, 14 3bb05490 > e1801c1b, 15 e192a549 > a5931dde, 17 c7dfbec3 > d33dcfcd, 19 c41b4626 > 76d82582, 20 2aefdd13 >
ff9e9c44, 21 a0653526 > 7b25ff3d, 22 b2526bb6 > acda335e, 24 c6cdc7a5 > cdb21723, 25 bacb7f82 > ba19c21b, 26 31e921d8 > 1a9d281d, 31 a444c231 >
7df9743d, 32 b2b97439 > b31c3076, 34 f350acf6 > 20b97f74, 36 fc284033 > c2de53ec, 39 be9352f8 > 9c75b4f2.

relief-60 CITY: 1 8f6ddf88 > 283d6546, 2 b7edfb3f > 11614dcb, 3 f0ba26dd > 727f3dfb, 4 817de91f > 1a3d107d, 6 2b0cd754 > e689ddf8, 8 db69d8fb >
c6442884, 10 74f1ed15 > 68fcad11, 11 025cc173 > 9020aad1, 12 5a28a68a > 60a72f1d, 16 43588a8d > b0fa558f, 18 61c60cfc > 6954287a, 19 d630c5ff >
ed11b352, 20 f461d559 > 3453a990, 22 360f1fb7 > b39b599b, 23 044a93ce > a52cf5a9, 25 7f925a1f > 67ad2f0d, 30 922b2f1a > 91c65382.

**WHAT LINE 1 COSTS.** A branch whose near miss is not taken may end short of the way that its parent joins. 20 ends of the tree have a way open ahead within 5 m that
their town did not show before (some in towns drawn anew), the nearest flat 46 `way:219` (0.4 m), relief-60 25 `way:196` (0.6 m), river 15 `way:265` (1.3 m), flat 14 `way:95` and flat 25
`way:23` (1.6 m), flat 39 `way:178` (4.1 m).

**Where the tree goes beyond the trial (`prototype.patch`).** The users of a junction that loses its arms are asked each for itself. A street of any class goes under its own width though
the regime's block depth were less. Records and areas are the trial's to the byte (176 of 176, 100 000 of 100 000).

**Mutants.** The lane's mirror (a copy, no link into the tree, each file copied back and compared), `joined`, `crossed`, `edge`, `ends`; `trim` for one. Control 0.

| line | mutant | red in |
|---|---|---|
| 1 | the angle asked behind a crossing alone | `joined`, 'leaves the step’s start at the legal angle to a way that stands there, …' |
| 1 | asked of the square foot alone | `joined`, 'as a near miss too: the walk goes on' |
| 1 | asked of a meeting alone | `joined`, 'as a near miss too: the walk goes on' |
| 1 | the step rejected, at a meeting | `joined`, 'leaves the step’s start at the legal angle to a way that stands there, …' |
| 1 | the step rejected, at a near miss | `joined`, 'as a near miss too: the walk goes on' |
| 1 | the angle read on the own line | `joined`, 'leaves the step’s start at the legal angle to a way that stands there, …' |
| 1 | a second foot tried | `joined`, 'as a near miss too: the walk goes on' |
| 2 | always X | `joined`, 'a corner that the street was laid on is an X, a tip a T, and a way who …' |
| 2 | always T | `joined`, 'a corner that the street was laid on is an X, a tip a T, and a way who …' |
| 2 | the first other way alone | `joined`, 'of three ways on one vertex every two are named' |
| 2 | passed over when joined through a third | `joined`, 'no street lies on another: flat 17 and river 5' |
| 2 | the inner vertex of a piece named | `joined`, 'a piece that two ways share has a junction at each end and none betwee …' |
| 2 | a piece's end not named | `joined`, 'a piece that two ways share has a junction at each end and none betwee …' |
| 2 | a ring has a tip | `joined`, 'a corner that the street was laid on is an X, a tip a T, and a way who …' |
| 2 | an arm kept | `joined`, 'an arm that does not pass the vertex is given up: the end is the T of …' |
| 2 | no look for the street's own second junction | `joined`, 'an arm that does not pass the vertex is given up: the end is the T of …' |
| 2 | the users asked together | `joined`, 'are asked each for itself: one goes to a junction of its own on the ve …' |
| 2 | an emptied junction stays | `joined`, 'every pair on a vertex is named, no arm stands beside it: flat 8, 18 a …' |
| 2 | its kind kept | `joined`, 'an arm that does not pass the vertex is given up: the end is the T of …' |
| 2 | a street not read is touched | `trim`, 'its `from` row on neither end: counted `E_RUNS`, nothing written, stil …' |
| 2 | no `joinEnds` | `joined`, 'an arm that does not pass the vertex is given up: the end is the T of …' |
| 2 | the reading before the trim | `edge`, 'a corner of the edge that only the insertion’s move brings under a str …' |
| 2 | the reading before the prune | `edge`, 'a street cut on its own origin goes, and what had ended on it there en …' |
| 3 | the call left out | `joined`, 'is none: the street ends on the way that it was to cross, its `to` the …' |
| 3 | the junction left standing | `joined`, 'is none: the street ends on the way that it was to cross, its `to` the …' |
| 3 | its row left standing | `joined`, 'is none: the street ends on the way that it was to cross, its `to` the …' |
| 4 | `<=` | `joined`, 'of 300 cm: 1 left' |
| 4 | 12 m for the width | `joined`, 'of 300 cm: 1 left' |
| 4 | the stub taken though a street leaves it | `joined`, 'that another lane leaves stays; where that one goes, both go' |
| 4 | secondaries alone | `joined`, 'of 200 cm: 0 left' |
| 5 | R1 not asked | `joined`, 'behind a crossing lies across the way crossed, or the step keeps its o …' |
| 5 | R2 for every moved end | `joined`, 'that crosses nothing and that the clearance refuses is refused as befo …' |
| 5 | R2 without the clearance on the own line | `joined`, 'behind a crossing that the clearance refuses is none: the step keeps i …' |
| 5 | the step rejected whole | `joined`, 'behind a crossing that the clearance refuses is none: the step keeps i …' |
| 5 | R2 not for a deflected step | `joined`, 'of a deflected step falls back to the deflected step’s own line, and o …' |
| 6 | not asked | `joined`, '20 cm behind its knot ends there, and the kernel is not asked' |
| 6 | twice the distance | `joined`, 'whatever stops it, exactly the attraction distance counted: a reservat …' |
| 6 | read at the knot asked | `joined`, 'is read at the vertex laid, not at the knot asked for' |
| 6 | 26 cm not counted | `joined`, 'whatever stops it, exactly the attraction distance counted: a reservat …' |
| 7 (a) | the reach of the whole step | `joined`, 'of a meeting, its square foot is sought no farther than what is left b …' |

40 mutants, 40 red. One more changes nothing that was found: the point of a T taken back left among those that a step may snap to (LINE 3); the five
of the 100 000 areas that take one back are the same with it.

**Gates.** install 0; lint 0 (`probe-red ok`); build 0; content scan 0 (0 unreviewed). NEAR at full strength (27 files, seed 98783984): 303 green, 22 red: 20 red on the base too,
and the two testkit reds that this round makes (N-s11-5). One of the 20, `intermediates`' case over the three seeds, counts one wall end and one `reject` less than on the
base, for plain 6. `joined.test.ts` was widened after that run (two cases, two pins) and is green whole, 27 tests. The scan test of the folder (`locator`) at 1 000 runs:
exit 0. RELATED@1000 is the managing seat's (the round's addendum (iii)). No timing taken.

**The neighbours**, `packages/layout/test/{growth,districts,pipeline}` and `packages/testkit/test/layout` at 10 runs, seed 779804154: 106 files, 1015 green, 69 red.

| red in | cases | clause |
|---|---|---|
| layout `districts`: `integration` 1, `loose-check` 1 | 2 | the base's: `reds-j3e.txt`, the same words |
| layout `growth/s5ab`: `foot` 1, `growth` 3, `held` 3, `held-coarse` 1, `later-bank` 13, `later-course` 4, `later-roads` 1, `later-towns` 3, `q173` 1, `shared-towns` 3, `towns-named` 1, `towns-relief-60` 2, `towns-river` 1 | 37 | the same |
| layout `growth/s5cd`: `city` 3, `draws` 3, `ribbon` 1, `rim` 4, `seeds` 3, `trim` 3 | 17 | the same |
| layout `pipeline/base/run` | 6 | the same |
| testkit `growth-s5cd/intermediates`: plain 43, plain 20, the three seeds together | 3 | the base's: run there at this seed, red; the third with the difference named above |
| testkit `districts/collinear-chain`: seeds 1165799859 and 322 | 2 | the base's, on none of the lists: run alone at this seed in the tree and on the base, red in both with the same words (116 and 163 points for 34 and 46; 0 collinear vertices for 2) |
| testkit `growth-s5cd/intermediates`, plain 6 | 1 | THIS ROUND's, LINE 6: the two F-NUM rungs that it expects are asked no more. Green on the base |
| testkit `growth-s5cd/drift-grown`, dense_core | 1 | THIS ROUND's, which draws streets of its pool anew: 3 of 195 windows, base 1 of 192 (the order's count). Green on the base |

**Found beside the lines, reported and not built.**

| id | observation | suggested handling |
|---|---|---|
| N-s11-1 | S10-2 stays: a line that turns by more than 90 degrees over less than a metre. In the 176 runs one, small 1 `way:12` (106 degrees at (-26616, -19669)), a lane given to the stage by `clusters.ts`; 84 of the 100 000 areas, on base and tree. It is the insertion's (§3.6), and no rule of this item sees the line before it is laid. | class 2; with the kernel's owner. |
| N-s11-2 | Tails: 293 dead ends in 136 of 176 runs run on past their last junction for less than their own width (base 319 in 142). The trial cut them back and measured plain 21 drawn anew from stage 2 on, its gate road among them, so the order leaves them; `edge.test.ts` pins one of 30 cm. | the managing seat; whether to stop there is our own choice. |
| N-s11-3 | Three of the 100 000 areas lose the WHOLE stage, on base and tree (36470, 44897, 96864): `batchRefused`, `E_INVARIANT`, 'way:20 lies in 2 parts'. The first step's end is laid 38 to 44 cm from the point asked for, and the next step starts at the point asked, apart from its own street. No town shows it. Lawful input, our own intermediate: MAKE IT SUCCEED (the next step starts where the street's last vertex stands). | the item's next round. |
| N-s11-4 | The kernel refuses a step of 28 to 36 cm onto the line that stops a street (`E_BELOW_MIN_EDGE`, 'fewer than two distinct points after decimation') and lays one of 40 cm: the 15 `reject`s left, in 12 of 176 runs. The street ends a hand's breadth before the line, a dead end; no town loses anything else. Our own intermediate. | the kernel's owner, or a wider reach than `attractCm` in LINE 6. |
| N-s11-5 | Two tests of testkit's turn red by this round, both named by the order and the managing seat's to settle: `intermediates.test.ts`, plain 6 (its two F-NUM rungs are gone by LINE 6), and `drift-grown.test.ts`, dense_core: 3 of 195 windows over 90 degrees (1.54 %, the bar 1 %) on its seeds 1 to 4; over seeds 1 to 80, counted here, 15 of 3843 (0.39 %). | the managing seat. |
| N-s11-6 | `joinEnds` joins an `end` with the way on its vertex without asking that the street itself stands there. No street of S5c's has its `to` elsewhere (LINE 3; 0 in the towns and the areas), so nothing shows it. | none; a word if it is touched again. |
