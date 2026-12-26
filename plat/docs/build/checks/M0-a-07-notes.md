# M0-a-07 — the first check's notes (minor findings, for the hardening milestone M4)

These notes come from the independent check of item M0-a-07, the face partitioners (lane `check/M0-a-07`, flow flow-7,
stage group 8, 2026-10-05). Under J180, none of them fails the item. The verdict, its blockers and its evidence are in
`checks/M0-a-07.md`. The mutant ids (M01 – M32) and probe ids (P1 – P12) refer to that file.

| # | finding | evidence | handling |
|---|---|---|---|
| N-1 | The B-FUZZ property's `tiles` check (`test/faces/bfuzz.test.ts`) cannot fail. It compares the children's summed `area2` with the `area2` of their own joint boundary, which is the half-edges of the two children whose twins bound neither child. The two sums differ only by the interior twin pairs, and those cancel exactly (cross(u, w) + cross(w, u) = 0), so the equality holds for any two disjoint face walks. The listed tiling test is still non-vacuous in `split.test.ts`, where the straight cut, the bent cut and the fold's negative control compare the children with the parent's area taken before the split. The same tautology appears without a parent comparison in `split.test.ts`'s slanted-cut, attraction, antenna and holed-face cases. | This is algebra (PLAUSIBLE, by reasoning), together with the `.toBe(before)` lines read in `split.test.ts`. | M4: in the fuzz, compare the children's sum with the parent's ring at the child level, read before the merge. One way is the parent's `area2` taken before the split, plus the hot-pixel moves of the split landings, which are exact on the lattice. |
| N-2 | The ± 1 lattice-unit fixtures do not pin the `attractCm` radius of the vertex rule or the interior-point rule. M01 (the vertex rule's radius 26 → 1) and M02 (the interior point's edge radius 26 → 1) survive every deterministic test in the folder. B-FUZZ kills both (CONFIRMED with `PLAT_FUZZ_RUNS=2000`), so the promise is held, but only by the fuzz. | The mutant log: `M01 vertex rule radius: SURVIVED`, `M02 interior pt near edge radius: SURVIVED` (the deterministic files); `M01 … KILLED`, `M02 … KILLED` (with `bfuzz.test.ts`). | M4: add deterministic fixtures. One is probe P1: on the L-shaped face, a cut 14.1 cm from the reflex vertex is refused, and one 28.3 cm from it splits. Another is an interior point 15 cm from the top way on a steep cut, e.g. `[[1000, 0], [1500, 1985], [2000, 0]]`, which must be refused. |
| N-3 | §3.6 (6) ("a face's exported area boundary omits its antennae", §11.1) is among the clauses the item names (§3.6 (1) – (6)). It has no test, and C-0192 gives no named reason or milestone for it. The export (§11.1) is not built at M0, and the kernel's `faceArea2` cancels an antenna's two sides anyway. | `grep -n "exported\|§11.1" packages/kernel/src/faces/*.ts packages/kernel/test/faces/*.ts` and C-0192: no hit. | M4 or the export's milestone: name the clause's milestone in a choices row, or test the export's ring omission once §11.1 is built. |
| N-4 | `ringBand`'s width refusal at the boundary (`widthCm <= attractCm`; M26: `<=` → `<`) is not pinned. The test uses 20 cm, not 26 cm. | `M26 band width boundary: SURVIVED`. | M4: add a fixture at exactly 26 cm (E_BELOW_MIN_WIDTH) and at 27 cm. |
| N-5 | Three guards are redundant (equivalent survivors), so they need a note but no test. M03 removes the one-vertex check: the later minEdge check refuses the same cut with the same code. M29 removes the refusal of a landing on another face's vertex: the inside-face and segment checks refuse such a cut first. M32 removes the core sides' vertex-clearance check in `coreClear`: the core of a convex face inset by more than `attractCm` keeps its sides that far from every boundary corner. | M03, M29 and M32 SURVIVED both the deterministic files and B-FUZZ at 2000 runs. These are PLAUSIBLE equivalents. | None (noted). |
| N-6 | `fan.ts` `rayHit` finds a ray's boundary hit through parameters in doubles (`ratio`, `s > 1`, `0 ≤ u ≤ 1`). This is not the contact decision, which `planCut` then makes exactly on the snapped hit, and C-0192 (7) declares it. A ray grazing a boundary vertex can therefore pick either incident edge, but `planCut` judges the result in both cases. | `packages/kernel/src/faces/fan.ts` lines 63 – 85. | None (noted). A comment in `rayHit` that names C-0192 (7) would help a reader. |

## Round C1 — consolidation round R7 (lane `build/M0-a-07-consolidate-1`, flow flow-7, 2026-10-13)

The round applies F-1 – F-5 of `plat/docs/build/consolidation/kernel-plan.md` (§1.6, with §1.0 N-2, N-3, N-4, §1.2 I-8,
§1.3 T-4, T-5), §2's comment rule for the files of `src/faces/` and §3.4's `test/faces` row (no merge) as fix round C1
of the item's consolidation lines (J260, J263 Q1, Q6, Q8; J264 (5); J270 (a), (b)), after R1 (`num/exact.ts`), R3, R5
(`index/items.ts` `faceArea2`) and R6 (`tx/state.ts` `enterWriter` / `overLimit`). It changes no behaviour. Its choices
row is C-0365.

### What changed, and the equivalence shown

| finding | change | equivalence |
|---|---|---|
| F-1 | `common.ts` `insideRing(p, ring, qx2, qy2)` keeps its name, signature, doc and typed-array loop; per edge it calls `num/exact.ts` `crossingStep(2 * X[a], 2 * Y[a], 2 * X[b], 2 * Y[b], qx2, qy2) !== 0` in place of its own straddle test and `orient2d` side test. `insideRegion` unchanged (it only composes `insideRing` over the outer ring and the holes). | The four cases, the old toggle `(ay > qy) !== (by > qy)` then `by > ay ? o > 0 : o < 0` against `crossingStep` (`ay ≤ qy`: `by > qy && o > 0 ? 1 : 0`; else `by ≤ qy && o < 0 ? −1 : 0`), on the same doubled arguments: (ay ≤ qy, by ≤ qy) no straddle / 0; (ay ≤ qy, by > qy) straddle, by > ay so `o > 0` / `o > 0` → 1; (ay > qy, by ≤ qy) straddle, by < ay so `o < 0` / `o < 0` → −1; (ay > qy, by > qy) no straddle / 0. Toggle iff ≠ 0 in all four; `orient2d`'s arguments are the same doubles, so the same sign. Held by the new `shared.test.ts`: exhaustively on the window [−2, 2]⁶ of doubled coordinates (15 625 edges and points, every case each side and on the line) against the old toggle written out, and `insideRing` against the old body on 300 random star faces (with and without a hole) at 32 points per ring — lattice, half-lattice, and at a ring vertex's height (the y-ties). M0-a-01's `test/num/equivalence.test.ts` 'N-3 faces' site still compares `insideRing` with `insideDoubledRing` on the fuzz arenas (green). |
| F-2 | `segmentsTouch` → `export { segmentsMeet as segmentsTouch } from '../num/exact.js'`; the private `sign` and `onSegment` deleted; `planCut`'s two calls read `segmentsMeet` (imported). | The argument order agrees (a–b, c–d, eight coordinates). The truth table is the same: old d1 = sign(orient(c, d, a)), d2 = sign(orient(c, d, b)), d3 = sign(orient(a, b, c)), d4 = sign(orient(a, b, d)) are num's o3, o4, o1, o2; the proper crossing `d1·d2 < 0 && d3·d4 < 0` is num's pairwise opposite-sign test; the four collinear ends (`dk === 0 && onSegment`) are num's `ok === 0 && inClosedBox` with the same closed boxes (`onSegment` re-tested `orient2d === 0`, implied). Held by `shared.test.ts`: exhaustively on [−1, 2]⁸ (65 536 segment pairs) and on 10⁴ random lattice pairs within ± 4·10⁶ cm drawn to include shared ends, ends on the other segment and collinear overlaps, against the old body written out; M0-a-01's 'N-2 faces' site green. |
| F-3 | `enter` / `overLimit` → `export { enterWriter as enter, overLimit } from '../tx/state.js'`; `lp` and `comparePoints` → `export { comparePoints, lp } from '../num/exact.js'`; `faceArea2` → `export { faceArea2 } from '../index/items.js'` — each copy deleted (`openTx`, `doomed`, `area2`, `Cm` imports dropped). | `enterWriter` / `overLimit` are the same bodies with the same texts (`'the batch exceeded its work limit'`, `TX_FACES_WALKED`); `lp` the same cast; `comparePoints` the same expression (−1 / 0 / 1); `faceArea2` the same sum of `area2` over `faceRouteRings(p, level, f, level)` on `lp` points, in ring order. Pinned by identity in `shared.test.ts` (each public name `toBe` the shared function). |
| F-4 | `fan.ts`'s π literal → `import { PI } from '../num/exact.js'`. | The same double (`3.141592653589793`). `shared.test.ts` scans the folder for a π literal and fan.ts for the import. |
| F-5 | `merge.ts` `neighbours(t, f)` stays private under its name; its doc says "faces sharing an edge with it … not a vertex one-ring". `claim.ts` `carries` → `edgeCarriesRow` (private), its doc naming `carriesRow` in `insert/splitThrough.ts` (M0-a-04's, untouched) as its vertex-row twin. | Renames and comments only. |
| §2 | `index.ts`: the scaffold sentence dropped (nothing else). `common.ts`: the module comment cites C-0214 (1), (2) for the isolated-point rule and the bent-cut refusal (no "integration g8 B-1"), and states where the shared predicates live; the fold comment cites C-0192 (1) in place of a B-FUZZ seed; `insideRing`'s doc names `crossingStep`. `split.ts`: C-0214 (2) in place of the round's name. `fan.ts`: `rayHit`'s doc names C-0192 (7) (doubles locate the hit; `planCut` judges it exactly — note N-6's suggestion). | Comments only; every refusal detail verbatim (J263 Q6). |

**API frozen (J263 Q1).** The exported names and their types, listed by the TypeScript checker over the pre-round mirror
and the tree, are identical for `src/faces/index.ts` (21), the package barrel `src/index.ts` (673) and every file of
the folder (`common.ts` 28, `split.ts` 5, `fan.ts` 2, `merge.ts` 3, `claim.ts` 5, `ops.ts` 8): `diff` empty. Every path
importer of a re-exported name resolves (`tsc -b` 0), by grep inside `plat/`: `src/arr/bandUnion.ts` (`enter`,
`opSave`, `overLimit`, `refuse`, `rollback`), `src/arr/corridorUnion.ts` (`enter`, `refuse`), `src/faces/split.ts`
(`comparePoints`, `enter`, …), `fan.ts` (`enter`, `insideRegion`, `lp`, …), `merge.ts` (`enter`, `faceArea2`, `lp`,
`overLimit`, …), `claim.ts` (`enter`, `lp`, `overLimit`, `segmentsTouch`, …), `test/num/copies.ts` (`comparePoints`,
`insideRing`, `segmentsTouch`), `test/index/items.test.ts` (`faceArea2`).

**NO-SHIFT (J260 (3), J264 (5)).** A probe (a copy of `bfuzz.test.ts` in the lane's mirror only, recording every
trial of both draw families: the op, its result or refusal code and detail, the SHA-256 of the arena bit for bit
(`test/tx/support.ts` `bits`) and the recomputed level digest of every level after each commit) ran on the pre-round
mirror and on the round's sources: PLAT_FUZZ_SEED=424242 × 4 000 — 61 817 trial lines, sha `3390e4d8…` before and after;
PLAT_FUZZ_SEED=7 × 2 000 — 30 948 lines, sha `87e4de55…` before and after; the line files byte-identical (`cmp`). The
refusal tallies per family, op and code are equal (below). The deterministic tests (the goldens: exact areas, child
order, record ids, refusal codes and pinned details) are green on both.

**Refusals of the registered families, before = after (J264 (5), J290).** Seed 424242 × 4 000 per family (seed 7 × 2 000
gives the same picture at half the counts):

| family / op | refusals (code: count) — identical before and after | input kind | verdict |
|---|---|---|---|
| main / splitFace | E_NOT_TWO_CROSSINGS 2 248 | UNLAWFUL (a random chord between two star vertices that §3.6 (1) – (3) refuses: through or near a vertex, outside, along an edge) | REFUSE: §3.6 (2) — "the stage's ladder picks another cut" |
| iso / splitFace | E_NOT_TWO_CROSSINGS 2 950 | UNLAWFUL (as above, and the isolated-point antenna, C-0214 (1)) | REFUSE (the ladder) |
| main / iso connectHole | E_NOT_TWO_CROSSINGS 1 184 / 1 384 | UNLAWFUL (a slit chord §3.6 refuses) | REFUSE (the ladder) |
| main / iso radialSplit | E_DEGENERATE `empty` 696 / 696; E_NOT_TWO_CROSSINGS 2 633 / 2 849; E_HOLE_CONTACT 79 / 63 | UNLAWFUL (no ray; one ray from an interior apex, rays §3.6 refuses, a ray into a hole) | REFUSE (the caller's rays; connectHole for a hole) |
| main / iso ringBand | E_NON_CONVEX 3 586 / 3 602 | LAWFUL (a concave or holed face) | **finding to the session** (N-c1-4): ringBand is built on §3.7's convex path only (C-0192 (8)); a REFUSE without a numbered `notBuilt` milestone |
| main / iso ringBand | E_BELOW_MIN_WIDTH 61 / 58 | UNLAWFUL (a band within attractCm) | REFUSE |
| main / iso ringBand | E_DEGENERATE `collapsed` 46 / 83 | UNLAWFUL (an inset core that collapses or meets the boundary, or an isolated point) | REFUSE |
| main / iso ringBand | E_NOT_TWO_CROSSINGS 39 / 72 | OUR OWN INTERMEDIATE (a corner cut from a convex face's corner to its own inset core corner, refused by the contact decision: 21 near a boundary vertex, 12 a segment outside, 6 touching an edge, in the main family) | **finding to the session** (N-c1-4), seed below |
| main / iso claimSubFace | E_DEGENERATE `collapsed` 133 / 135, `empty` 3 / 3 | LAWFUL ring drawn together by attraction (C-0192 (9)) / UNLAWFUL empty ring | **finding to the session** for `collapsed` (N-c1-4) |
| mergeFaces, absorbSliver, pinVertices | none | — | — |

### Old file → new file map (J263 Q8)

No test file was merged, split, renamed or deleted (§3.4: one subject per file). `support.ts`'s oracles are unchanged.
Every `describe` / `it` title is kept: 134 titles before, 143 after, none missing. Added: `test/faces/shared.test.ts`
(one describe, five its: the shared predicates against the folder's old bodies, the identity pins, the source pins);
`fan.test.ts` 'an apex inside a hole lies outside the face (insideRegion reads the holes): E_NOT_TWO_CROSSINGS';
`merge.test.ts` 'the area floor reads the face less its holes: …'; `split.test.ts` 'the vertex rule's radius is
attractCm: grazing the reflex vertex at 14.1 cm is refused by the judgement, at 28.3 cm the cut splits' (note N-2's
probe P1) and, in 'a cut crossing the antenna is refused', the refusal's detail (the contact rule's, not the bent
insertion's).

### Self-check (J183): the faults re-introduced in the lane's mirror

`--maxWorkers=1 --bail=1` over `test/faces` (B-FUZZ at the PR size 10⁴), each file restored from the tree and `cmp`-checked
after its run. The checks' earlier mutants are reconstructed from their descriptions in `checks/M0-a-07.md` (M01 – M15)
and the integration fix round's lane lines (M1 – M7 as G1 – G7).

| id | fault | result |
|---|---|---|
| C1 | F-1's fault: `insideRing` back on a private straddle / `orient2d` copy | KILLED — 'insideRing counts by crossingStep, …' |
| C2 | `crossingStep(…) !== 0` → `> 0` | KILLED — 'insideRing equals the folder's own ring test …' |
| C3 | `insideRegion` reads no hole | survived the sweep (pre-existing: no test drew an apex inside a hole) → pin added; KILLED — 'an apex inside a hole lies outside the face …' |
| C4 | F-2's fault: a `segmentsTouch` copy beside `segmentsMeet` | KILLED — 'the public names are the shared functions themselves …' |
| C5 | `num/exact.ts` `segmentsMeet` drops its fourth collinear end | KILLED — 'segmentsTouch equals the folder's own contact test …' |
| C6 | F-3's fault: an `enter` copy | KILLED — identity pin |
| C7 | `tx/state.ts` `overLimit`'s own detail changed | survived — PLAUSIBLY equivalent for the partitioners: each of their `overLimit` calls follows a `chargeTx` that set the failure, or a `work.total` test no charge since the last `chargeTx` can have moved (M0-a-06's T5d reading); the text is `tx/state.ts`'s, pinned by M0-a-06's tests |
| C8 | `index/items.ts` `faceArea2` sums the outer ring only | survived the sweep (pre-existing: no holed area floor) → pin added; KILLED — 'the area floor reads the face less its holes …' |
| C9 | `comparePoints` x before y | KILLED — B-FUZZ (`mergeFaces ∘ splitFace` restores the record) |
| C10 | fan.ts π back as a literal 3.1416 | KILLED — the π pin |
| C11 | `edgeCarriesRow` ignores the row's level | survived — pre-existing gap (a claim marker of the same key at another level is not drawn); note N-c1-2 |
| M01 | the vertex rule's radius `ATTRACT` → 1 | survived the sweep, and survives the PRE-ROUND code and tests as well (replayed: 123 / 123) — since C-0214 (2) an insertion bent through the vertex is refused with the same code → pin added (the 14.1 / 28.3 cm graze, the judgement's detail); KILLED |
| M04 | the one-point refusal off | KILLED — 'splitFace charges one face walk per ring …' |
| M05 | the boundary-touch rule off | survived the sweep, and the PRE-ROUND code and tests (123 / 123) — the bent insertion's refusal gives the same code → the antenna test now pins the contact rule's detail; KILLED |
| M08 | the fold rule off | KILLED |
| M10 | the record keeper → null | KILLED — B-FUZZ |
| M11 | splitFace's two-ring check off | KILLED — B-FUZZ |
| M12 | connectHole's outer-to-hole check off | KILLED |
| M14 | E_STRUCTURAL off | KILLED |
| M15 | the residue owner from the shortest boundary | KILLED — the residue-owner test (fix round 1's) |
| G1 | `planCut`'s isolated-point refusal off (M1) | KILLED |
| G3 | the bent cut thrown (M3, the original fault) | KILLED |
| G4 | ringBand's core-side isolated-point check off (M4) | survived, and the PRE-ROUND code and tests (123 / 123): equivalent at the result — the core inserted bent is put back and refused E_DEGENERATE `collapsed` by the side-by-side unbent check (C-0214 (2)); only the work charged differs; note N-c1-3 |
| G5 | the bent cut's rollback off (M5) | KILLED |
| G6 | `strayNear`'s closed-segment rule off (M6) | KILLED |
| G7 | the judged-position check off (M7) | KILLED |

26 faults: 19 killed in the sweep, 4 more after their pins (C3, C8, M01, M05), 3 equivalent or pre-existing (C7, C11, G4).
The first check's kills M04, M08, M10, M11, M12, M14, M15 stand; its M01 and M05 had stopped being killed before this
round (C-0214's bent-cut refusal answers both with the same code; replayed on the pre-round sources) and are killed again.

### Gates (in the tree, 2026-10-13)

| gate | command | result |
|---|---|---|
| install | `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile` | exit 0, "Already up to date" |
| lint | `corepack pnpm lint` | exit 0: `lint: eslint 1137 files, 0 errors, 0 warnings`, the ten planted probe lines reported, `lint: probe-red ok`, `lint: 9 whole-tree checks` |
| build | `corepack pnpm build` | exit 0 (`tsc -b`, the esbuild bundles) |
| NEAR (full strength, B-FUZZ at 10⁴) | `corepack pnpm exec vitest run --maxWorkers=1 packages/kernel/test/faces packages/kernel/test/num packages/kernel/test/index/items.test.ts` | exit 0: `Test Files 25 passed (25)`, `Tests 247 passed (247)` (`test/faces` 12 files 131 tests, with the num copy table and the index's `faceArea2` site that import `faces/common.ts`) |
| RELATED (PLAT_FUZZ_RUNS=1000) | `corepack pnpm exec vitest related --run --maxWorkers=1 packages/kernel/src/faces/{common,split,fan,merge,claim,index}.ts` | exit 0: `Test Files 343 passed (343)`, `Tests 4274 passed (4274)` (6 898 s at one worker) |

### Notes (round C1; none fails the item)

| # | note | handling |
|---|---|---|
| N-c1-1 | M01 (the vertex rule's radius) and M05 (the boundary-touch rule), killed by the first check, had stopped being killed before this round: since C-0214 (2) an insertion bent through a vertex or across an antenna is refused with the same code (E_NOT_TWO_CROSSINGS), so a test that reads the code alone cannot tell the judgement's refusal from the insertion's. Replayed on the pre-round sources and tests (123 / 123 green under each). | Fixed in this round by two pins that read the judgement's detail (`split.test.ts`); both killed again. |
| N-c1-2 | C11: `claim.ts` `edgeCarriesRow` ignoring the row's level survives `test/faces` (no claim draws a marker of the same key at another level). | M4: a claim crossing an edge that carries the same `(claim, owner)` key at a coarser level. |
| N-c1-3 | G4 (the integration round's M4: ringBand's core-side isolated-point check off) survives the folder and the pre-round code: the core inserted bent through the point is put back and refused E_DEGENERATE `collapsed` by the side-by-side unbent check (C-0214 (2)) — the same result; only the work charged differs (the insertion's queries stay charged). | None (an equivalent at the result; the early check saves the insertion's work). |
| N-c1-4 | Refusals of the registered families that are not unlawful input (J290), unchanged by this round (NO-SHIFT binds it) and routed to the session with their seeds (`PLAT_FUZZ_SEED=424242 PLAT_FUZZ_RUNS=4000`, `test/faces/bfuzz.test.ts`, either family): (a) ringBand E_NON_CONVEX on a concave or holed face (3 586 main) — C-0192 (8) builds §3.7's convex path only, a REFUSE with no numbered `notBuilt` milestone; (b) ringBand E_NOT_TWO_CROSSINGS (39 main, 72 iso) — a corner cut from a convex face's corner to its own inset core corner refused by the contact decision: geometry of our own making (21 near a boundary vertex, 12 a segment outside, 6 touching an edge); (c) claimSubFace E_DEGENERATE `collapsed` (133 main) — a lawful ring whose sides the insertion's attraction draws together (C-0192 (9)). | The session (fix rounds outside a consolidation pass). |

## Round C1 — the closing check's notes (lane `check/M0-a-07-consolidate-close-1`, flow flow-7, 2026-10-14)

None of these notes fails the item; the verdict is in `checks/M0-a-07-c1.md`. The mutant and probe ids are that
file's: X01 – X17 are this checker's own, and M01 – M14 are the first check's mutants rebuilt.

| # | finding | evidence | handling |
|---|---|---|---|
| N-c1c-1 | **M02** is the first check's "interior point's edge radius `ATTRACT` → 1". The first check killed it, through B-FUZZ only (its N-2). It now survives `test/faces` and B-FUZZ at 10⁴, on the round's sources and on the pre-round sources and tests alike. The cause is the C-0214 (2) bent-cut refusal. A cut whose interior point the insertion draws onto the edge is now refused with the same code and nothing written, where it used to be thrown. So no test that reads only the code can tell the judgement's refusal from the insertion's. This is the class the author's N-c1-1 fixed for M01 and M05. | Pre-round, under M02, at `PLAT_FUZZ_SEED=20261014`: `Tests 123 passed (123)`. Probe on the code: [[1000, 0], [1500, 1985], [2000, 0]] → "the cut's point (1500, 1985) lies within attractCm of the boundary". The same probe under M02: "the insertion bent the judged cut between (1000, 0) and (1500, 1985) …", with the arena unchanged. [[1000, 0], [1500, 1970], [2000, 0]] splits in both. | M4, or the item's next fix round: pin the judgement's detail for an interior point 15 cm and 25 cm below an edge, as `split.test.ts` does for M01. The probe's three cuts are ready fixtures. |
| N-c1c-2 | **X05** turns `planCut`'s self-crossing test off. It survives `test/faces` and B-FUZZ at 10⁴. 'the cut doubling back within attractCm of itself, and crossing itself' reads only the code. Under X05 the insertion's bent-cut check (C-0214 (2)) refuses the figure-eight with the same code and nothing written. So the decision moves from the judgement (C-0192 (1): before any write) to the insertion's backstop, and the work it charges differs. | Probe on the code: three self-crossing cuts → "the cut crosses itself (§3.6 (2))", nothing written. Under X05: "the insertion bent the judged cut between …", nothing written. | M4: pin the detail 'the cut crosses itself' in that test. |
| N-c1c-3 | **X04** makes `planCut`'s boundary contact a proper crossing only, dropping touches and collinear overlaps. It survives `test/faces` and B-FUZZ at 10⁴. It is plausibly equivalent (PLAUSIBLE): a touch at a boundary vertex is caught by the vertex rule, an interior cut point on an edge by the attractCm rule, and a collinear overlap by the vertex rule or the along-an-edge rules. The whole check off (M05) is killed by the antenna test's detail pin. | Mutant log `mut-X04` and `mut-X04-fuzz`: exit 0. | None (noted), like the first check's N-5. |
| N-c1c-4 | **X13 / X14** make `claim.ts` `edgeCarriesRow` ignore the ordinal / the level. Both survive `test/faces` and B-FUZZ at 10⁴. X13 is equivalent for the default `(claim, owner)` marker, because the claim role is not indexed: a claim row with ordinal 1 throws "role claim is not indexed: its ordinal is 0 (§2.2 rule 7)". It differs only for caller `opts.rows` of an indexed role that shares an entity. X14 is the author's C11 / N-c1-2, and this checker's probe adds a finding. Owner `x:1` claims [1000, 3000] × [500, 1500] at L1, then [1000, 2000] × [500, 1000] at L2, sharing a corner and two sides. The code refuses the second claim `E_DEGENERATE collapsed`, before this round and after it, since the body is untouched. Under X14 it commits and owns L2 records outside the L2 ring. | Probe `zz-claimrow` on the code: `LEVEL a=ok b=E_DEGENERATE collapsed`. Under X14: `b=ok`, and the records at (2500, 1200) and (2500, 700), outside the L2 ring, are owned. | M4: a test of a claim whose marker key also lies on edges at another level. **To the session (J290)**: the input kind of one entity's claim at two levels sharing sides. If it is LAWFUL, the `collapsed` refusal is a make-it-succeed fix round for M0-a-07, with the probe above as its fixture. If it is UNLAWFUL, the refusal stands. Pre-existing; this round left it unchanged. |

## Round C2 — the closing check's blocker B-c1-1 (lane `build/M0-a-07-consolidate-2`, flow flow-7, 2026-10-14)

The fix is comment-only in the source, with one new pin. No file moved, none was merged or split (J263 Q8: the
old → new map is the identity). No export changed: `faces/index.ts`, the barrel and every faces file are untouched but
for `common.ts`'s two doc comments. The esbuild bundle `packages/kernel/dist/index.js` is byte-identical when built
from the source before and after (sha256 19c0d024081eb9d2…), so no digest, golden, refusal or pinned text can move,
and the refusal counts of the registered families are the closing check's 22 570 before = after.

| id | what | evidence | where it stands |
|---|---|---|---|
| N-c2-1 | **B-c1-1**: `insideRing`'s doc said the point is a half-lattice point no edge passes through. It now says what the callers pass: a doubled lattice point (a vertex, a cut point, an apex, a core corner) or a cut segment's doubled midpoint. Off the ring the parity decides (C-0314's off-ring reading, doubled). On a ring edge the answer is the half-open parity's, not a rule, and `planCut` (interior points, segment midpoints), `radialSplit` (the apex) and `ringBand` (`coreClear`, the core corners) refuse or land such a point by their own attractCm and along-an-edge tests. `insideRegion`'s "strictly inside" now reads "inside … by `insideRing`'s parity; off the rings strictly inside". | New `it` in `test/faces/shared.test.ts`: "insideRing on a ring edge gives the half-open parity's answer, not a rule: planCut and radialSplit refuse or land such a point by attractCm". On the lower face of `halves()` it pins the on-edge answers (bottom and left inside, top and right outside; equal to `insideDoubledRing`), the checker's `splitFace` cut [(0, 1000), (2000, 0), (4000, 1000)] refused by the attractCm detail verbatim, and `radialSplit` from the apexes (2000, 0) and (0, 1000) with one ray landed on the boundary (two sectors). Mutants in the lane's mirror, each red on the new `it` and green without: K1 `planCut`'s interior attractCm test off; K2 / K2b `radialSplit`'s apex-on-an-edge test off; K3 `insideRing` closed on its edges (also red on "insideRing equals the folder's own ring test …"). | fixed |

## Hardening round S1 (lane `build/M0-a-07-fix-s1`, flow flow-7, 2026-10-19)

The session's hardening round of M0-a-07 (J237 (2), J186, J192; the inventory `checks/hardening-inventory.md` §10, the
re-triage of 2026-10-19, J423 batch B1; ZERO REFUSALS J264, J290 / N-58). Its rows: the session's added line
**N-c1c-2** (this file, round C1's closing notes), **M0-a-05:178 N-c2-7**, **N-1**, **N-2** (its interior-point half; the
vertex-rule half was pinned in round C1), **N-4**, and **N-6** (done in round C1: confirmed, nothing built). N-3 stays
CARRY-FORWARD and N-5 a NOTE. **No source file changed**: every `src/faces/*.ts` is byte-identical to the pre-round copy
(`cmp`), so no output, digest, golden, refusal or pinned text moves; the round changes `test/faces/` only. The choices
row is C-0395.

### Row by row

| row | outcome | the pin and its evidence | mutant (lane mirror) |
|---|---|---|---|
| N-c1c-2 (X05: `planCut`'s self-crossing test off) | **PINNED** | `split.test.ts` 'the cut doubling back within attractCm of itself, and crossing itself' now also reads each refusal's detail verbatim: "the cut doubles back within attractCm of itself (§3.6 (2))" and "the cut crosses itself (§3.6 (2))", nothing written (the content print unchanged). New `it` 'a figure-eight: the cut crossing itself is refused by the judgement (its detail), nothing written': two figure-eights crossing at right angles, far from every boundary and from each other's ends. Under X05 the insertion's bent-cut backstop (C-0214 (2)) refuses them with the same code and a different detail. | X05 **KILLED**: the folder at 10⁴, first failure 'the cut doubling back …'; `-t figure-eight` red on its own. X05 survives the pre-round `split.test.ts` (22 / 22 green). |
| M0-a-05:178 N-c2-7 (SB1: faces' reading of `splitBreaksClearance` unpinned) | **PINNED** (the behaviour); faces' own reading is an **equivalent** guard (see below) | New describe in `split.test.ts`: 'splitFace: an end beside a sub-edge no split of which keeps clearance lands on its nearer end (C-0192 (1), C-0284; M0-a-05 N-c2-7)'. It uses C-0284's shallow corner (`lifecycle.test.ts` `nearFrame`, rebuilt with `buildArena`, margin and `district_bound` rows, and the index). At 16 cm, a cut from 6 cm off P–E to (4 000, 3 000) commits with its end on P. No vertex lies on P–E, P–E is still one edge, P has an edge to (4 000, 3 000), the children tile the face, and the arena is healthy: here the boundary split is refused. The control is 30 cm: the same end splits P–E once, and the children's sum moves by the split's exact hot-pixel area (non-zero). | **SB2** (`placement.ts` `splitEndsBreachClearance` answers false: the shared predicate, so both readings are off) **KILLED** by 'at 16 cm …'. SB2 survives the pre-round `split.test.ts` (22 / 22). **SB1** (the note's own mutant: the alias in `stretch.ts` replaced by a function answering false) and **SB3** (`landEnd`'s `splitBreaksClearance` test off) **SURVIVE** the folder at 10⁴ (137 / 137), as predicted. They are equivalent since C-0284. `landEnd` reads the plan of `planAttraction` → `planSplitThrough` → `placePoint`. A `'new'` split there comes only from a candidate that `qualifies` (`placement.ts`: `if (breaks(j)) return -1`, with `breaks(j) = splitEndsBreachClearance(p, V[j], V[j + 1])`), and its `sub` is `run[j]`. So `splitBreaksClearance(O[sp.sub], O[sp.sub ^ 1])`, which tests both orders, is false wherever `landEnd` reaches it. Survival CONFIRMED; equivalence PLAUSIBLE, by that reading. faces keeps the guard (no behaviour change; it is insertChain's documented fallback, C-0192 (1)). |
| N-1 (the `tiles` check a tautology) | **FIXED** and **PINNED** | `support.ts` gains `parentOf(p, level, f)` (the parent's exact area2 and the vertices of its rings, read before the split) and `tileDefect(p, level, a, b, parent)`. `tileDefect` is the children's sum less the parent's area2 and the landings' moves, and is 0n when they tile. Each move is the exact area2 of the polygon u, a₁ … aₖ, w that a split landing bends a parent edge u–w into. The joint boundary is read only to find those chains. A new boundary vertex with no single way on throws. The fix is the note's own way ("the parent's `area2` taken before the split, plus the hot-pixel moves of the split landings"). `bfuzz.test.ts` `tiles` now compares with the parent read before the split. `split.test.ts` `tiles(p, a, b, parent)` asserts the defect 0n and that no half-edge bounds both children, and its callers compare with `parent.area2` in the straight, bent, slanted (the axis-aligned landings move nothing), attraction, antenna T-junction, antenna dead-end, holed and interior-point cases. The new 30 cm control asserts a non-zero move. `isolated.test.ts` 'a cut 40 cm from it …' replaces its joint-boundary sum (the slanted ring's hot-pixel moves) with `tileDefect`. | **N1m** (`splitCore` returns as the second child a neighbour face across the parent's outer ring): the pre-round tests 'a slanted cut …', 'a declared T-junction', 'an end within attractCm … lands on that vertex' and isolated 'a cut 40 cm …' stay **green**, and the new ones are **red**. B-FUZZ under N1m (`PLAT_FUZZ_RUNS=200`, `PLAT_FUZZ_SEED=20261019`): the pre-round file passes its `tiles` and fails only later at 'the merge does not restore the record'; the new file fails at 'the children do not tile the parent'. The whole folder: **KILLED** (first by `fan.test.ts` 'four rays'). |
| N-2, interior-point half (M02: the interior point's edge radius 26 → 1) | **PINNED** | New `it` in `split.test.ts`: 'the interior-point rule's radius is attractCm: a cut point 15 cm and 25 cm below the top way is refused by the judgement, 30 cm below the cut splits'. [[1 000, 0], [1 500, 1 985], [2 000, 0]] and the same cut at 1 975 give the judgement's detail verbatim ("the cut's point (1500, 1985) lies within attractCm of the boundary (§3.6 (2))"), with nothing written. [[1 000, 0], [1 500, 1 970], [2 000, 0]] splits, and the children tile the parent. | M02 **KILLED** by the new `it`. It survives the pre-round `split.test.ts` (22 / 22). M01 (the vertex rule's radius, C1's pin) is still **KILLED**. |
| N-4 (M26: `ringBand`'s `widthCm <= attractCm` → `<`) | **PINNED** | New `it` in `fan.test.ts`: 'the width refusal's boundary is attractCm, inclusive: 26 cm is E_BELOW_MIN_WIDTH, 27 cm makes the band (note N-4)'. 26 cm gives "E_BELOW_MIN_WIDTH a band of 26 cm is within attractCm of the face's boundary" verbatim, with nothing written. 27 cm commits four band faces and the core, which tile the face, and the core's area2 is 2 · 3 946 · 1 946. | M26 **KILLED**. It survives the pre-round `fan.test.ts` (13 / 13). |
| N-6 (`rayHit` in doubles) | **DONE** (round C1; confirmed, nothing built) | `packages/kernel/src/faces/fan.ts` lines 64 – 67, `rayHit`'s doc: "Located in doubles (C-0192 (7)); the contact decision then judges the snapped hit exactly (`planCut`)." | — (comment-only) |

### Old file → new file map (J263 Q8); API

No test file was merged, split, renamed or deleted, and every `describe` / `it` title is kept. The added titles are listed
in the table above: four `it`s and one `describe` in `split.test.ts` (22 → 26 tests) and one `it` in `fan.test.ts`
(13 → 14). `test/faces` now has 11 files and 137 tests. No export of `src/faces/index.ts` or of the package barrel moved
(no source file changed). The test-only `support.ts` adds `parentOf`, `tileDefect` and `Parent`.

### Refusals of the registered families, before = after (J264 (5), J290)

The census is a probe copy of `bfuzz.test.ts` in the lane's mirror that counts every refusal per family, op and code
(an `E_DEGENERATE` with its detail). It ran on the pre-round test file and on the round's, each at
`PLAT_FUZZ_SEED=424242 PLAT_FUZZ_RUNS=4000`. The two tallies are byte-identical (sha256 `89891be5…`): **22 603** in all,
10 708 in main and 11 895 in iso. They equal round C1's N-c1-4 table count for count: main / iso splitFace
E_NOT_TWO_CROSSINGS 2 248 / 2 950; connectHole E_NOT_TWO_CROSSINGS 1 184 / 1 384; radialSplit E_DEGENERATE `empty`
696 / 696, E_NOT_TWO_CROSSINGS 2 633 / 2 849, E_HOLE_CONTACT 79 / 63; ringBand E_NON_CONVEX 3 586 / 3 602,
E_BELOW_MIN_WIDTH 61 / 58, E_DEGENERATE `collapsed` 46 / 83, E_NOT_TWO_CROSSINGS 39 / 72; claimSubFace E_DEGENERATE
`collapsed` 133 / 135, `empty` 3 / 3. The input kinds and verdicts are N-c1-4's, unchanged. Three classes are still
routed to the session there and are not this round's rows: ringBand E_NON_CONVEX on a concave or holed face (LAWFUL;
C-0192 (8) builds the convex path only), ringBand E_NOT_TWO_CROSSINGS (OUR OWN INTERMEDIATE) and claimSubFace
`collapsed` (LAWFUL). The census did not rise.

### Self-check (J183): the faults re-introduced in the lane's mirror

Each fault ran over `--maxWorkers=1 --bail=1 packages/kernel/test/faces`, B-FUZZ included at the PR size of 10⁴. Each
mutated file was restored from the tree and `cmp`-checked after its run. The mirror was proved isolated first: no link
points out of it, and the realpaths of `@plat/*` lie inside it.

| id | fault | folder at 10⁴ | pre-round test file | the round's pin |
|---|---|---|---|---|
| X05 | `planCut`'s self-crossing test off | KILLED | survives (`split.test.ts` 22 / 22) | 'the cut doubling back …' (detail), 'a figure-eight …' |
| SB2 | `splitEndsBreachClearance` answers false (both readings) | KILLED | survives (`split.test.ts` 22 / 22) | 'at 16 cm the end 6 cm off P–E lands on P …' |
| SB1 | `stretch.ts`'s alias a function answering false | survives (equivalent; see N-c2-7) | — | — |
| SB3 | `landEnd`'s `splitBreaksClearance` test off | survives (equivalent; see N-c2-7) | — | — |
| N1m | splitFace's second child a neighbour face | KILLED | the four tiling-only cases survive; B-FUZZ fails only at the merge | `tiles` / `tileDefect` (slanted, T-junction, attraction, isolated 40 cm; B-FUZZ 'the children do not tile the parent') |
| M02 | the interior point's edge radius 26 → 1 | KILLED | survives (`split.test.ts` 22 / 22) | 'the interior-point rule's radius is attractCm …' |
| M26 | `widthCm <= ATTRACT` → `<` | KILLED | survives (`fan.test.ts` 13 / 13) | 'the width refusal's boundary is attractCm, inclusive …' |
| M01 | the vertex rule's radius 26 → 1 (C1's pin, re-run) | KILLED | — | 'the vertex rule's radius is attractCm …' |

Eight faults: six killed and two equivalent (SB1, SB3). Every pin of this round is red under its fault and green
without it (the unmutated folder: 137 / 137).

### Gates (in the tree, 2026-10-19, W = 1)

| gate | command | result |
|---|---|---|
| install | `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile` | exit 0, "Already up to date" |
| lint | `corepack pnpm lint` | exit 0: `lint: eslint 1154 files, 0 errors, 0 warnings`, the planted probe lines reported, `lint: probe-red ok`, `lint: 9 whole-tree checks` |
| build | `corepack pnpm build` | exit 0 (`tsc -b`, which also type-checks `packages/kernel/test`, and the esbuild bundles) |
| NEAR (full strength, B-FUZZ at 10⁴) | `corepack pnpm exec vitest run --maxWorkers=1 packages/kernel/test/faces packages/kernel/test/num packages/kernel/test/index/items.test.ts` | exit 0: `Test Files 25 passed (25)`, `Tests 257 passed (257)` (`test/faces`: 11 files, 137 tests) |
| RELATED (PLAT_FUZZ_RUNS=1000) | `corepack pnpm exec vitest related --run --maxWorkers=1 packages/kernel/src/faces/{common,split,fan,merge,claim,ops,index}.ts` (no source file changed in this round: these are the item's build files) | `Test Files 2 failed / 348 passed (350)`, `Tests 2 failed / 4401 passed (4403)`, 7 612 s; exit 1 on **two foreign reds** only (note N-s1-1) |

### Notes (round S1; none fails the item)

| # | note | handling |
|---|---|---|
| N-s1-1 | **A foreign RELATED red.** `packages/kernel/test/insert/step3-5/sliver.test.ts` 'Q53: corridorUnion over the three-chord sliver commits healthy — L2 f4 and f5 under L1 f4 …' fails in the `kernel` and `kernel-tiny` projects: `expected { band: [ 4, 1, 3, 5, 2 ], … } to deeply equal { band: [ 4, 1, 3, 5, 2, 7 ], … }` (one band face fewer than pinned). It is red when replayed alone in the tree (`PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=1 packages/kernel/test/insert/step3-5/sliver.test.ts`: 2 failed / 4 passed; deterministic, no seed). It is not this item's red. The test imports nothing under `test/faces/`, this round changed no source file (every `src/faces/*.ts` is byte-identical to the pre-round copy), and no kernel file but this round's four `test/faces` files is newer than the round's start. | The session (M0-a-05's sliver pin, C-0349, against `arr/corridorUnion.ts`'s present output). |
| N-s1-2 | **faces' `splitBreaksClearance` test in `landEnd` is dead code since C-0284.** It is kept as a guard (SB1 and SB3 are equivalent; see the N-c2-7 row). Removing it would be a source change with no behaviour change, so it is not this round's. | A later comment pass may say in `landEnd` that the placement rule's (iii) already refuses such a split, or drop the test (C-0192 (1) names insertChain's fallback). |

## Hardening round S1 — the closing check's notes (lane `check/M0-a-07-close-s1`, flow flow-7, 2026-10-20)

None of these notes fails the item; the verdict is in `checks/M0-a-07-s1.md`, whose mutant and probe ids (Z01 – Z09,
`td`, `sb`) these are.

| # | finding | evidence | handling |
|---|---|---|---|
| N-s1c-1 | **`tileDefect` (`test/faces/support.ts`) does not bound a landing's move.** It subtracts each split landing's exact move (the area2 of the chain u, a₁ … aₖ, w that bends a parent edge u–w) whatever its size, so a landing placed far from the edge it splits still tiles. N-1's fix shape speaks of the hot-pixel moves; the bound is not checked. Not a blocker: the parent comparison the row asked for is in place (Z06b is killed by it where the old sum was blind), and `planCut`'s tests and the arena oracles hold the landings. | Probe `td` in the closing check's mirror (CONFIRMED): the 30 cm shallow-corner split (cut [(2966, 3985), (4000, 3000)]), then the split vertex (2966, 3983) moved 40 cm off P–E into the face by a direct write: `tileDefect 0` before and `tileDefect 0` after. | M4: in `tileDefect`, require every new vertex of a chain within the hot pixel of u–w (placement (i)'s `orient² ≤ 0.71² · \|uw\|²`), so a move is at most the hot pixel's sliver; a fixture with a landing moved off its edge must then throw or give a non-zero defect. |

## Hardening round S2 (lane `build/M0-a-07-fix-s2`, flow flow-7, 2026-12-23)

The session's round for the plan-first form of the face cutting (J824, J848 "in the dark"): one new source file,
`packages/kernel/src/faces/loadSubdivision.ts`, with its tests. Nothing outside the tests imports it, no index, facade or
API file names it, no standing source file changed, so **no root, digest, golden or report moves**. Decisions: C-0557.

| line | outcome | evidence |
|---|---|---|
| LINE 1 — `loadSubdivision(o, record)` | **FIXED and PINNED.** The record (plain arrays) is spliced in as it is: vertices with their flags, edge pairs with their rows, a split edge's pieces with that edge's rows, links, vertex rows on new and standing vertices, face records, index items, the journal. The far side of each split outline edge is the record's `far`: a face proved by walking the ring beyond the edge (one walk per distinct ring), −1 by one `recordLeftOf`. No map is kept between batches. Charged: `insert.points` per new vertex, `tx.facesWalked` per ring walked, all before the first write. | `loadSubdivision.test.ts` (19 tests: seven fixtures run twice, the second time with the standing items packed in the static index, and five more) and the random family of `loadSubdivision.fuzz.test.ts`, each through `planned.ts`: the doors run, their result read as a record, the arena put back, the record loaded; then equal level digests (maintained by the listener and recomputed), equal content print, a fresh index, equal journal and commit record, exact charges, E_WORK_LIMIT one operation short with nothing written, undo bit for bit. 10³ loads in one arena, the whole-arena checks after them, one attached digest state that missed none. |
| LINE 2 — `proveSubdivision(record)` | **FIXED and PINNED.** Pure, exact, called by the door. One tag per test, code E_INVARIANT: `sign`, `twice`, `area`, `meet`, `clearance`, `attract`, and in the arena `outline`, `far`. It proves more than the line asked, because each gap let a wrong arena in: `shape`, `bend`, `open`, `source`, `rotation`, `nesting`, `row`; and E_KEPT for a source that holds a finer record. | `proveSubdivision.test.ts` (29 cases, records built by hand): each planted fault refused with its tag and the edge it names, the arena bit for bit as it was, the lawful record beside it loaded. The property 'a lawful record with one or two of its numbers changed …': 8 changed records a case, 0 throws, 0 loaded records that leave an invalid arena (seeds 21 – 23: 148 125 refused, 23 243 loaded, every tag of the pure proof among the refusals but `source`, one source a record there). |

Readings the source made different from the line's wording:

- **`area`.** The prototype's sum compares the faces with their own boundary, which holds for any set of closed rings (note
  N-1's tautology). Here the outline's area comes from the record's standing edges and the side each source lies on.
- **`attract`.** "Two consecutive new points of one line" excludes two short edges the insertion itself keeps: one with an end
  where another line lands on this one, and one between two landings, each placed on its edge (N-s2-2).
- **The doors.** §3.4 names `insertChain` "the only door for new edges in a plat". This is a second, asked for by the round's
  entry; the prose is the session's to amend with the switch (N-s2-5).
- **`bend` in the door.** A vertex put into a coarser edge must keep to the hot pixel of that edge's route (§3.6 (i)): no
  coarser index item is re-read by a split, so a farther one left the L0 boxes wrong. The changed-record property found it.

### Refusals of the registered families, before = after (J264 (5), J290)

No source file that existed before the round changed, so before and after are one measurement: a probe copy of
`bfuzz.test.ts` in the lane's mirror at `PLAT_FUZZ_SEED=424242 PLAT_FUZZ_RUNS=4000` counts **22 583** (main 10 699, iso
11 884). Round S1's table holds count for count except `claimSubFace` E_DEGENERATE `collapsed`, 124 / 124 against 133 / 135:
rounds of other items since. The verdicts are N-c1-4's, unchanged. **The new door:** over the random family it refuses no
record of a lawful plan (seeds 11, 12, 14, 21, 22, 23 and 20261223 at 10⁴ cases each, about 7 300 of them loaded and compared); N-s2-2 names the one class it
refuses. The first run at 10⁴ refused one (case seed 1284312992, a line of one edge between two landings 25.6 cm apart); the
`attract` test passes it since. Its other refusals are of UNLAWFUL input, typed and visible; the planner's next plan is the alternative.

### Self-check (J183): 61 faults in the lane's mirror

Each fault ran over the files that import the module, the hand-made cases first; every one is KILLED by a hand-made case (the
random family was not needed). The older files of the folder do not import the module, so they were not re-run per fault. Eight
faults lived through the first draft of the tests and were given their pins: the limit read before the write, the second row,
the new face's owner, the journalled vertices, the outer ring's sign, the outline's edges, the edge on no ring, the outline
landing; an idle source listed was first killed by the random family alone. After the comparison's last edits the six faults it
bears on were run again, KILLED. One mirror, proved isolated, restored and compared after each fault, removed at the end.

| fault | mutants | first case that fails |
|---|---|---|
| LINE 1: a far face, or the finer record under it, not re-indexed | 2 | finer records beyond the outline: re-indexed with their split edge, a…; one cut between two standing edges: a coarse edge split beyond the fra… |
| LINE 1: a split coarse edge's handle end swapped; the level-1 run not re-read | 2 | one cut between two standing edges: a coarse edge split beyond the fra… |
| LINE 1: the split flag left off (on a planned line; on a standing edge); the `steiner` flag; the Steiner count | 4 | one cut between two standing edges: a coarse edge split beyond the fra…; several lines: junctions on earlier lines, a crossing face, dead ends,… |
| LINE 1: one ring walk not charged (a source's, the far ring's, a finer record's); the points; the limit not read before the write | 5 | finer records beyond the outline: re-indexed with their split edge, a…; one cut between two standing edges: a coarse edge split beyond the fra… |
| LINE 1: a row of a split edge not copied (every row; all but the first) | 2 | an owned source, an edge that carries two rows: the parts inherit owne…; one cut between two standing edges: a coarse edge split beyond the fra… |
| LINE 1: a vertex row dropped (on a standing vertex; on a new one) | 2 | vertex rows: on new vertices, and on a standing vertex of the outline… |
| LINE 1: a finer vertex not promoted; a far link to the old neighbour; `out` left stale; a stale table | 4 | every table replaced under the writer (the tiny-tables mode): the spli…; finer records beyond the outline: re-indexed with their split edge, a…; one cut between two standing edges: a coarse edge split beyond the fra…; several lines: junctions on earlier lines, a crossing face, dead ends,… |
| LINE 1: a new face without its owner; an idle source listed as changed | 2 | a record of vertex rows alone leaves its face, and the index's item of…; an owned source, an edge that carries two rows: the parts inherit owne… |
| LINE 1: new edges, splits or vertices not journalled | 3 | one cut between two standing edges: a coarse edge split beyond the fra… |
| LINE 2: `sign` dropped (outer; hole) | 2 | sign: a hole ring taken for a face of its own; sign: a hole ring that turns left |
| LINE 2: `twice` dropped | 1 | twice: a ring two faces name |
| LINE 2: `area` dropped | 1 | area: a face left out |
| LINE 2: `meet` dropped (off a vertex; along each other) | 2 | meet: a corner on another line, and two edges along each other from on…; meet: a line drawn across another |
| LINE 2: `clearance` dropped; at 24 cm; for a new vertex alone; for a new edge alone; the short edge | 5 | clearance: a new edge past a standing vertex, and an edge shorter than…; clearance: a new vertex 24 cm from an edge it does not meet; 25 cm is… |
| LINE 2: `attract` dropped; exclusive at 26 cm; each reading of a landing | 7 | attract: a landing of another line near a point of this one passes; th…; attract: a line of one edge between its two landings, 26 cm apart, pas…; attract: two consecutive new points of one line 26 cm apart, which ins… |
| LINE 2: `outline` dropped (vertex; edge; a ring's edge; an edge on no ring) | 4 | outline: an edge of it split since, a line drawn into the source since…; outline: the face inside a standing ring given as a part of the source…; outline: two edges of it in each other's place |
| LINE 1 / 2: `far` dropped (none; a face; a second edge of the ring) | 3 | far: a face where none stands, none where a face stands, another face; far: every split edge of one ring is held to the face proved on it |
| the tests this round adds beyond the line: `shape`, `bend` (pure; the door's), `open`, `source`, `rotation`, `nesting`, `row` (dropped; the kernel's own `shape` role let in), E_KEPT | 10 | a finer face inside the source is kept content: E_KEPT, as insertChain…; bend: a split vertex off its standing edge, or before the one it follo…; nesting: a hole counted to the face beside its own; open: a line inside a face that the face does not name as a hole; rotation: two rings joined across a crossing, their areas and sides wh…; row: a key the vertex carries already, one given twice, a role of edge…; shape: arrays that do not hold together; source: two faces of one area, each counted to the other's source |

### Gates (in the tree, 2026-12-23, three workers, PLAT_FUZZ_SEED=20261223)

| gate | command | result |
|---|---|---|
| install | `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile` | exit 0 |
| lint | `corepack pnpm lint` | exit 0: `lint: eslint 1346 files, 0 errors, 0 warnings`, `lint: probe-red ok`, `lint: kernel-boundary ok`, `lint: 9 whole-tree checks` |
| build | `corepack pnpm build` | exit 0 |
| NEAR (full strength, 10⁴) | `corepack pnpm exec vitest run --maxWorkers=3 packages/kernel/test/faces` | exit 0: `Test Files 14 passed (14)`, `Tests 189 passed (189)` |
| the scan tests (J812; PLAT_FUZZ_RUNS=1000) | `test/faces/source.test.ts`, `shared.test.ts` and 14 more of `packages/kernel/test` that read sources or the export surface from disk, `tx/write-door.test.ts` among them | exit 0: `Test Files 19 passed (19)`, `Tests 147 passed (147)` |
| RELATED (PLAT_FUZZ_RUNS=1000) | `corepack pnpm exec vitest related --run --maxWorkers=3 packages/kernel/src/faces/loadSubdivision.ts` (the one source file of the round; only its own tests reach it) | exit 0: `Test Files 3 passed (3)`, `Tests 51 passed (51)` |
| content scan (J844) | `corepack pnpm scan` | 119 hits, 119 allowed, 0 unreviewed |

### Notes (round S2; none fails the item)

| # | note | handling |
|---|---|---|
| N-s2-1 | **`splitFace` throws on a judged cut of a very thin face** (a defect that stood before the round; no line of it): `tx: a judged cut splits its face in two`. Frame [0, 4000]², level-1 lines (4000, 0)–(0, 1472) and (0, 1354)–(32, 1460); in the triangle they leave, the cut (0, 1420)–(12, 1394). Nothing is committed (the batch is undone), but a lawful input meets a throw where C-0214 (2) promises a typed refusal. My reading (PLAUSIBLE): `insertCut` takes a split landing as landed wherever its point went, so a cut whose two ends come to rest on one standing edge passes the unbent test. | **Reported to the session**: `faces/split.ts` was closed to this round. LAWFUL → MAKE-IT-SUCCEED or a typed E_NOT_TWO_CROSSINGS. The random family undoes that one line and counts it as a refusal (`THIN`), any other throw fails it; the round that fixes it drops the branch. |
| N-s2-2 | **One rare doors' result the proof refuses (`attract`).** A line's own point stands 26 cm or a little more from an edge, the line's next point lands on that edge, and the placement brings the landing within 26 cm of it. The insertion keeps the edge; given the record's own two points it would draw them together, and the record cannot tell the two histories apart. | Refused, typed, nothing written: fails safely (N-45). `planned.ts` `drawnTogether` recognises the class by itself and holds the refusal to it. A planner that lands its lines (S3) meets it in its own plan and draws the points together there. |
| N-s2-3 | **What the door does not see.** An isolated vertex inside a source (C-0214) is on no ring, so no walk meets it; and what stands outside the sources beside a split vertex is the placement rule's to judge, not the record's. | The planner's reader and landing (S3) read both in the arena. The commit's clearance row (`env.invariants`) refuses whatever stands within `minEdge`. |
| N-s2-4 | **A clearance the arena would excuse.** The one-ring exemption is read in the record; two outline vertices joined only by an edge outside the sources are not neighbours there. A new edge at one of them that passes within 25 cm of the other is refused though §3.10 excuses it. Not met in the runs above. | Fails safely; a KI for the hardening pass, should a planner meet it. |
| N-s2-5 | **For the switch (M0-b-03 S13)**, as the round's entry sets it out: `loadSubdivision(o: Overlay, record: SubdivisionRecord): KernelResult<SubdivisionLoaded>` with its two types in `faces/index.ts` beside `splitFace`, and as a write door in `facade/kernel.ts`, `facade/types.ts` and the list of `tx/types.ts`. A face the plan does not cut is no source: a source that holds a finer record is refused E_KEPT. | The session's ruling. |

## Hardening round S2 — the re-run without a finding (lane `build/M0-a-07-fix-s3`, flow flow-7, 2026-12-23)

This lane was opened as a fix round on the closing check's failing lines, but its list was empty and no verdict existed: the
check (lane `check/M0-a-07-close-s2`) stopped at the machine check after a restart, with 21 of its 44 faults run, all killed.
**So nothing was fixed and nothing changed**: every file under `src/faces/` and `test/faces/` has the hash the S2 record
gives it; the outcomes, C-0557 and N-s2-1 … N-s2-5 above stand as they were written. This is the author's side running its own
tests again, not a closing check: that check is still owed. No fault was planted and the refusal census was not repeated.

| gate (in the tree, three workers) | result |
|---|---|
| install, lint (`probe-red ok`, `kernel-boundary ok`), build | exit 0 each |
| NEAR, 10⁴, at a new seed (PLAT_FUZZ_SEED=731902245) | exit 0: 14 files, 189 tests; changed records: 49 262 refused, 7 906 loaded, 0 throws |
| the scan tests (PLAT_FUZZ_RUNS=1000, the same seed) | exit 0: 19 files, 147 tests |
| RELATED (PLAT_FUZZ_RUNS=1000, the same seed) | exit 0: 3 files, 51 tests |

For the closing check: its own table names two faults that only the random family kills, no hand-made case — the far-side link to a
neighbour that is split too (its K15), and a kept face that only gains a hole (its K19b). It calls this a note; it is left to it.

## Hardening round S2 — pins for guards that had none (lane `build/M0-a-07-fix-s4`, flow flow-7, 2026-12-23)

The closing check (`check/M0-a-07-close-s3`, stopped by a restart before its verdict) found one guard of the proof that no test
held: its fault K29. **Tests only: `src/faces/loadSubdivision.ts` is unchanged** (sha256 6d3858e0…), so no root, digest, golden
or report moves, C-0557 stands as written, and the refusals of the registered families are the round's 22 583 before and
after (the check's own census at seed 424242 reads the same: 10 699 + 11 884).

| line | outcome | evidence |
|---|---|---|
| the machine check | not this lane's: this container prints the id the brief names | `tools/machine_profile.py --id`: …@ 2.10GHz:4cpu:16gib |
| LINE 2, the `source` guard on outline edges (K29) | **PINNED** | `proveSubdivision.test.ts` 'source: two sources of one area, all the faces of each counted to the other': two owned sources of equal area, their indices exchanged, are refused `source` by the proof and the door, the arena bit for bit and both owners as they were; the lawful record beside it loads and keeps the owners. With the guard false: 1 of 57 red, `expected 'proved' to be 'E_INVARIANT'`. |

The check's three unjudged survivors (Y02b, Y03, Y04), the faults it had not run, and 22 further half-clauses of the proof were
run here too. **Every guard was right; several had no pin.** Without it, each of these let a wrong record through:

| guard | what passed without it | fault | new case |
|---|---|---|---|
| `bend`, past the far end | at a reflex corner of the source a split vertex beyond its edge's end lies inside the source: proved | Y02b | 'bend: a split vertex past the far end …' |
| `rotation`, a link that turns back | one line given as two rings: proved | Y03 | 'rotation: one line given as two rings …' |
| `outline`, an edge named twice | each side of the edge split at a point of its own: the splice tore the walk | Y04b | 'outline: one edge named twice …' |
| `outline`, an edge's two ends | two dead ends at one vertex, each given as the other: loaded | S16, S17 | 'outline: two standing dead ends …' |
| `outline`, a dead vertex | a freed slot whose point is still in the table: loaded | S19 | 'outline: a standing vertex that is gone …' |
| `shape`: links against sides, a standing vertex twice, a y off the lattice, a piece in two edges or with a row set, an empty row set, an entity without a name | proved, or a throw in the proof | Y06, S01, S03, S04, S05, S09, S12 | 'shape: …', the second table and the dead end |
| `row`: an ordinal past a u16, one on a plain role | a throw in the splice | S13, S14 | 'row: …' |
| `outline`, y alone moved | loaded | Y10 | 'outline: an edge of it split since …' |

Also pinned, where another test of the proof still refused or only the random family saw the fault: a ring that leaves the plan
(Y08), `shape`'s order, self-edge, open-side and no-ring clauses (S06, S07, S08, S10, S11), the far-side link to a neighbour split
too (K15) and a kept face that only gains a hole (K19b).

Fault table: 40 faults in one mirror (proved isolated, restored after each, removed at the end), the two hand-made files alone, 57 tests, the unchanged source
green. **37 KILLED, 3 equivalent**:

- **Y04** (a finer edge in the outline) and **S18** (a dead edge): every outline edge names a side in a source, and neither kind is ever
  on a ring of the batch's level, so the ring walk after it refuses with the same code and tag ('an edge is on no ring of its source').
- **Y09** (a far face reached by two split edges listed twice): the second entry repeats the first, and the comparison finds equal
  digests, content, index and commit record, the standing items packed or not. The guard saves work.

| gate (in the tree, three workers) | result |
|---|---|
| install, lint (`probe-red ok`, `kernel-boundary ok`), build | exit 0 each |
| content scan | 119 hits, 119 allowed, 0 unreviewed |
| NEAR, 10⁴, PLAT_FUZZ_SEED=408811273 | exit 0: 14 files, 198 tests |
| the scan tests (PLAT_FUZZ_RUNS=1000, the same seed) | exit 0: 19 files, 147 tests |
| RELATED (PLAT_FUZZ_RUNS=1000, the same seed) | exit 0: 3 files, 60 tests |

## Closing check of hardening round S2 (lane `check/M0-a-07-close-s4`, flow flow-7, 2026-12-23)

Verdict PASS, `checks/M0-a-07-s2.md`. One new note; it does not fail the item.

| # | note | handling |
|---|---|---|
| N-s2c-1 | **No test holds each side of the `source` guard on outline edges by itself** (`loadSubdivision.ts`, `ringFault`, `for (const s of [0, 1] as const) … sourceOf(2 * e + s) !== q.sides[s]`). The guard is right. Reading the left sides only (this check's Z1) or the right sides only (Z2) passes all 57 hand-made cases and the random family, since the pinned record has sources on both. Z1 is not equivalent: two owned sources of equal area that share no edge, every outline edge directed with its source on the right, the indices exchanged, load and change owners; the shipped guard refuses them `source`. | A further test for the hardening pass (M4), or the next round that opens the file: that record, once with its sources on the left of every outline edge and once on the right. Probe: `/home/user/maps-scratch/waves/check-M0-a-07/s4/zzR/zz-right.test.ts` (its last block). |


## Hardening round S3 (lane `build/M0-a-07-fix-s3`, flow flow-7, 2026-12-23)

The session's round for the plan-first form of S8 (J824): whole faces read into plain arrays, cut there without a
transaction, landed where the insertion lands them, and handed to hardening round S2's loader. Three lines, all
**FIXED** and **PINNED**. IN THE DARK (J848): two new source files with no caller, `src/faces/net.ts` and
`src/faces/netLand.ts`; no standing source file is touched, so no root, digest, golden, refusal or pinned text moves; no
export of `src/faces/index.ts`, the barrel or the façade is added (J263 Q1): the tests import by path. S2's
`loadSubdivision.ts` stood in this tree as a read-only copy (the driver's notes in the lane log): from 01:28 S2's first
form, from 02:41 its finished build, whose closing check was still to come. Every figure and mutant of line 3 below is
against the second. The choices row is C-0558.

### Line by line

| line | outcome | where | the pin | mutants |
|---|---|---|---|---|
| 1, a plan needs one reading | **FIXED**, **PINNED** | `net.ts` `readNet`, `cutNet`, `undoCut` | `net.test.ts`: on 1 000 cases (10³ readings of 1 to 7 faces, each case's single faces too) every ring, link, side, row with its level, leaving edge, run end, far face and near vertex or edge equals what the arena's own tables give, read over the whole arena and not by the index the reading asks; `arenaBits`, `indexBits` and the level digests unchanged. The same content built in other slots gives the same net. 10 700 random sequences of cuts (up to 12 draws each, 14 500 cuts, up to 7 standing at once), all undone one by one: after each undo the net is field for field what it was, at the end a fresh one's. | L1-a rows' level dropped; L1-b an undo that forgets a leaving edge; L1-c a hole put to the wrong child; L1-c2 a hole left with the pocket's rest; L1-d a loose vertex to the wrong child; L1-e reach `attractCm` only; L1-f finer content read; L1-g the caller's order of faces; L1-h a cut's rows unsorted; L1-i the far face dropped; L1-j the index kept by the larger key; L1-k a part of a coarse pair off its run; L1-l an undo that forgets the splits: **13 of 13 killed** |
| 2, an end lands where the insertion puts it | **FIXED**, **PINNED** | `netLand.ts` (`judge`, `landAgain`, `clearOn`), called by `cutNet` | `netLand.test.ts`: 12 000 cuts a run on 1 000 cases, half of those that pass kept on both sides, against `splitFace` in a rejected batch and `connectHole` where it answers E_HOLE_CONTACT, the same rows: the same code, or the same vertices and rings, the left part first, the record on the same part. Hand faces for (a) to (d), steps of 24, 25, 26 and 27 cm among them. The guard is two-sided: a refusal of the net's own must bear one of the named details (S3-2). | L2-a, a2 the search limited to the face's rings (vertices, edges); L2-b the fallback made a refusal; L2-b3 no breach test at the ends; L2-b4 placed on the piece, not the run; L2-b5 no clearance to edges; L2-c the step rule dropped; L2-c2 before the thinning; L2-c3 at 25 cm; L2-d the contact rule at 25 cm; L2-e no second landing; L2-f, g the segment not asked again, finer content passed; L2-i the nearest edge by its place in the arrays: **14 of 16 killed**. Two survivors are equivalent: L2-b2 (no swept wedge: a place past an edge at the end makes the new part meet that edge or stand within `minEdge` of its far vertex, which the tests before it refuse) and L2-h (a second edge between two joined vertices: `cutPair` finds no corner for it) |
| 3, the net and the loader speak of the same cuts | **FIXED**, **PINNED** | `net.ts` `recordOf` | `netRecord.test.ts`: 1 112 cases (about 1 080 with a cut) cut up to 20 times, 8 200 cuts a run: `proveSubdivision` passes, and `loadSubdivision` leaves the arena equal to the same cuts made by `splitFace` and `connectHole` in one batch, a row put on every third end by `splitThrough`. Two readings: the slot-free print with every oracle of §3.10 and the index state; the persisted chunks' refs with the level digests. Hand faces for each part of the record. | L3-a a second split of one standing edge out of order; L3-b, b2 a hole's ring left with its old face; L3-c the split flag dropped; L3-d an uncut read face beyond the edge unnamed; L3-e a part of a split line without its line; L3-f every read face a source; L3-g the short end kept, L3-h two landings refused, L3-i one landing enough; L3-j, m the outside join kept, L3-k asked of the cut face only, L3-l any edge taken for a join: **14 of 14 killed** |

### Where the round departs from a line's letter, and why

| # | what | why |
|---|---|---|
| S3-1 | **What stands near the rings is read within 54 cm (2 · `attractCm` + 2), not within `attractCm`.** | An end up to 26 cm outside the outline is still drawn onto it, unless a vertex or an edge of another face within 26 cm of the END is nearer; that one stands up to 52 cm from the outline. With 26 cm the net accepts an end the arena gives to the other face (mutant L1-e; the hand case 'a vertex of another face 40 cm from the outline'). |
| S3-2 | **The two answers differ by name in six rare cases**, counted by the pin and capped at 1 in 1 000 together where the net is the one to refuse. In none does the net take a cut the arena refuses. Twelve seeds of the pin, 140 196 cuts: 13 of the kinds (i) to (v), 27 slips. (i) `OFF_RINGS`, 10 of them: line 2 (a) refuses an end nearest an edge on none of the rings; the arena goes on to place it, and may send it along a sharp-angled leaving edge onto the outline's vertex, metres off, or refuse it E_LEVEL. (ii) `ACROSS_TIP`, 3 of them: two ends some 30 cm apart on the arms of an acute corner, which only the insertion's later passes seat. (iii) `SHORT_END` and (iv) `OUTSIDE_JOIN`: see S3-3; none in the twelve seeds. (v) two faults in one cut, none here, about 1 in 200 000 in the round's wider search: both refuse, the arena naming the second (E_KEPT), the net the first. (vi) the arena's own slip, N-s3-1. | (i) is the line's own words. The others fail safe: the planner is told, and tries another cut (N-45: detect and refuse). |
| S3-3 | **Two kinds of cut the insertion makes are refused because S2's `proveSubdivision` refuses their record**; line 3 asks that the two speak of the same cuts. (a) `SHORT_END`: the last segment comes out 25 to 26 cm long between two vertices new to the arena, not both of them put into an edge (its `attract`). Two ends each placed on its edge pass, as S2's finished build lets them. (b) `OUTSIDE_JOIN`: a part of a split edge stands within 25 cm of a vertex of the outline that only an edge OUTSIDE the faces cut joins to one of its ends (its `clearance`). The kernel's own row reads past the one-ring and lets it stand; the record holds no edge outside its sources, so the proof cannot. Asked after each cut over the faces cut so far, for a second face's cut brings its vertices into the record. | (a) the insertion asks `minEdge` of a landing, `attractCm` only of the judged point. (b) was found by the pin at seed 103, the one case in the first four seeds (some 4 300 records); a hand case holds it, and with the rule taken out S2's proof refuses that hand case. For the session and S2: N-s3-3. |
| S3-4 | **(c) is read last, and from where the earlier point landed**, not from where it was judged. | `splitFace` judges before it inserts, so a cut with a bad contact as well is refused for that; and an end placed on a slanted edge can move by up to 0.71 cm in the insertion's own landing. A cut of two points drawn into one is E_DEGENERATE `empty` to the insertion, so here too. |
| S3-5 | **`readNet` asserts, it does not refuse by a typed result.** | The signature the session gave returns `FaceNet`. Finer content is a programming error of the caller: it names the faces of the finer level instead. The text names the face, the place and what was found. |
| S3-6 | **The index `face` stays with the part of the smaller canonical key**, always. | It is C-0192's rule for the record. The arena keeps it except in N-s3-2's cases; the pin compares the two wherever the arena's rule is exact. |

### The vertices on no ring (line 1's question)

`splitFace` refuses a cut near a vertex the face holds on none of its rings (C-0214). The folder's fuzz faces hold **none** by
themselves: only a removed chain with a knot leaves one. The families put one to three into a quarter of the cases, and
`readNet` found every one of them (219, 215 and 267 vertices, in 144, 148 and 177 of some 970 readings, at three seeds), no other. The net reads them, and `judge` refuses as the arena
does; the prototype read neither.

### Findings on the standing operations (`split.ts` is not this round's: REPORTED)

| # | finding | evidence | handling |
|---|---|---|---|
| N-s3-1 | **`splitFace` answers ok with nothing cut, or throws, on a lawful cut beside an acute corner.** The first end splits one arm of the corner; the second, judged on the other arm, has no clear place left there once the first stands and falls back onto the corner vertex; the segment between the two is then the edge just split, which the insertion shares. `insertCut` finds an edge between the two vertices and takes the cut as made. Where another face lies behind that edge the operation returns the cut face and THAT face as its two children; where the same face lies on both sides its own check throws `tx: a judged cut splits its face in two`. | About 1 cut in 5 000 (ok) and 1 in 45 000 (throw) of the fuzz. Two hand cases in `netLand.test.ts`, describe 'where the standing operation slips, the net refuses': the ring (1650, 792), (1619, 299), (2600, 600), (2400, 1500), (1532, 1700), (1519, 932) with an edge from (1650, 792) to (1556, 965), cut from (1591, 856) to (1628, 836). The net refuses both E_NOT_TWO_CROSSINGS. | The session: a throw on a valid input and a wrong committed result (N-45), a FIX row for M0-a-07. The shape: `insertCut` refuses, with its savepoint put back, unless every pair between consecutive points is one the insertion made (`journal.newPairs`). Until then a caller of `splitFace` can meet it today. |
| N-s3-2 | **The record stays with the part of the LARGER canonical key in about 6 splits of 1 000.** `keeperHalf` reads the first place an end stands on the ring (a vertex or an edge a spur passes twice has two), and places the cut from where its ends were judged, not from where the insertion's own landing puts them. | The dev fuzz of the round, 28 900 splits: 167. `keepsExactly` in `netLand.test.ts` names the cases it leaves out. | The session: the text of `split.ts` promises that `mergeFaces ∘ splitFace` restores the id; no output reads which slot kept it. A KI row or a line of N-s3-1's round. |
| N-s3-3 | **`proveSubdivision` (S2) refuses two lawful records that the insertion's own cuts give.** Both are S3-3's. The second is the weightier: its `clearance` judges a part of a split standing edge against a standing vertex, though the two stood as near before the plan and an edge outside the sources joins them. | The hand case in `netRecord.test.ts` ('a part of a split edge beside a vertex that only an edge outside the faces cut joins to it'): square (1000, 500) – (2000, 1000), a line from (2000, 1000) to (1500, 1600), a triangle with its corner on that line at (1980, 1024); cuts (1500, 500) – (1500, 1000) and (1500, 1450) – (1740, 1312). `splitFace` makes both and the batch commits. The proof: 'the vertex (1980, 1024) stands within minEdge of an edge it does not meet'. | S2 (or the switch): pass a standing vertex beside a part of a standing edge where the whole edge was already within `minEdge` of it — the arena held the two so, and the commit's clearance row still judges them. Then `outsideJoin` can go from `netLand.ts`. MAKE-IT-SUCCEED is that change's verdict; here it is a named refusal. |

### Refusals (J264 / N-58) and mutants

No standing source changed, so the item's registered families stand as they stood: B-FUZZ at 10⁴ builds 10 000 of 10 000
faces with 0 crashes, hangs and invalid outputs. The net is a second reader without a caller; its own four refusals of
lawful input are S3-2 (i), (ii) and S3-3's two, each named and typed. 43 mutants on the final sources in the lane's mirror
at `PLAT_FUZZ_SEED=73`: 41 killed, 2 equivalent. Line 3 besides at 36 seeds (101 – 136): 38 940 records, 293 068 cuts, all
proved, loaded and equal.

### Gates (in the tree, 2026-12-23, S2's finished `loadSubdivision.ts` in place)

| gate | command | result |
|---|---|---|
| install | `corepack pnpm install --frozen-lockfile` | exit 0 |
| lint | `corepack pnpm lint` | exit 0: `eslint 1348 files, 0 errors, 0 warnings`, `probe-red ok`, `9 whole-tree checks` |
| build | `corepack pnpm build` | exit 0 |
| NEAR (full strength) | `corepack pnpm exec vitest run --maxWorkers=$W packages/kernel/test/faces` | **exit 1**: `Test Files 1 failed / 13 passed (14)`, `Tests 1 failed / 193 passed (194)`; the one red below |
| scans (PLAT_FUZZ_RUNS=1000) | the folder's `shared.test.ts`, `source.test.ts` | **exit 1**: 21 of 22, the same red |
| RELATED (PLAT_FUZZ_RUNS=1000) | `vitest related --run` over `net.ts`, `netLand.ts` | exit 0: 3 files, 52 tests |
| content scan | `corepack pnpm scan` | exit 0, 0 unreviewed |

**The one red** is `source.test.ts` 'the folder holds the item's modules': its list lacks `loadSubdivision.ts`, S2's file,
which stands here ahead of S2's landing; the driver's note of 01:28 declares it. The name is S2's to add: the second round to
land merges the list. With that name in the list the file is green (16 of 16, in the lane's mirror).

## Hardening round S3 — the closing check's notes (lane `check/M0-a-07-close-s3`, flow flow-7, 2026-12-23)

None of these notes fails the item; the verdict is in `checks/M0-a-07-s3.md`, whose mutant ids (A1 – A14, B1 – B18,
C1 – C10) these are. Seeds: `PLAT_FUZZ_SEED` 2026122307 and 9001 – 9006, full strength.

| # | finding | evidence | handling |
|---|---|---|---|
| N-s3c-1 | **No fixture holds `placeOn`'s clause 'every vertex at least `minEdge` from the new one' (`netLand.ts` 150) by itself.** The mutant without it (B9) survives the three pins. Judged equivalent in effect, not a blocker: for a vertex not joined to both ends of the split pair the clause after it refuses the same candidate; for one joined to both, the second landing (`landAgain`) and `clearOn` refuse what the clause would have moved, with the same code and detail. | The closing check's hand case (CONFIRMED): outer ring (900, 100), (3200, 100), (3200, 1000), (900, 1000); the triangle (1000, 500), (3000, 500), (3000, 900) as a hole; chains (1150, 500) – (1150, 300) and (1100, 520) – (1100, 800); the cut (1100, 520) – (1150, 500) of the triangle's face, which `splitFace` makes. The triangle (1000, 500), (1150, 500), (1100, 520) then has its third vertex 20 cm from the pair (1000, 500) – (1150, 500). Cuts from the face round it, from (x, y) to (x, 100) and back, for (x, y) in (1100, 500), (1090, 500), (1110, 500), (1125, 500), (1100, 474), (1100, 476), (1100, 480), (1095, 475), (1105, 475), (1090, 474): the arena and the net agree on each, and so does the net under B9. For (1100, 474) the arena says 'the insertion bent the judged cut between (1085, 500) and (1100, 100)': the kernel's clause moved the end 15 cm, and the insertion bent it. B9x (the test throws where the clause alone decides) at three seeds of `netLand.test.ts` and `netRecord.test.ts`: never reached. The swept wedge (B8) likewise never decides (B8x, three seeds); no door builds an edge within 1.6° of another at its vertex (PLAUSIBLE). | M4, the hardening pass: the hand case above as a fixture of `netLand.test.ts` (b), with a line that the end comes to rest where the arena's does; nothing to change in the source. |
| N-s3c-2 | **The net refuses lawful cuts the arena makes, in four named kinds** (the builder's S3-2, S3-3; J264: routed with seeds). Seven seeds of the oracle pin, 82 128 cuts: `OFF_RINGS` 10 (seeds 2026122307: 3; 9001: 2; 9003: 1; 9004: 2; 9005: 2), `ACROSS_TIP` 1 (2026122307), `SHORT_END` 0, `OUTSIDE_JOIN` 0; two faults in one cut, both refusing, 1 (9005). In each the net is the one to refuse; the pin is red wherever the net cuts and the arena does not (`compare`, read; mutants B1, B1b, B11 – B16). | CONFIRMED by the pin's own counts at those seeds. A second hand case of `OUTSIDE_JOIN` (CONFIRMED), simpler than seed 103's: N-s3c-1's arena, the cut (1075, 500) – (1075, 100) of the face round the triangle. The arena answers ok (a slit, by `connectHole`); the net refuses `OUTSIDE_JOIN`, for the part (1075, 500) – (1150, 500) stands 20 cm from (1100, 520), which only the cut (1100, 520) – (1150, 500) — an edge of the NEIGHBOURING face, standing before the reading — joins to its end. So the class is met wherever a face beside the one cut was itself cut to a thin triangle; a planner that reads one face of a pair may meet it more often than the fuzz does (PLAUSIBLE). | The session. N-58: LAWFUL input; REFUSE at M0 by a named, typed detail in code without a caller, the planner's alternative being another cut. MAKE-IT-SUCCEED: S2's proof for `SHORT_END` and `OUTSIDE_JOIN` (N-s3-3), the switch for `OFF_RINGS` and `ACROSS_TIP`; the switch's census is to count all four per CITY before `splitFace` is replaced. |
| N-s3c-3 | **The builder's N-s3-1 is confirmed: the standing `splitFace` answers ok with nothing cut, or throws.** 13 of 82 128 cuts at the seven seeds (3, 2, 3, 2, 3, 0, 0); the two hand cases of `netLand.test.ts` ('where the standing operation slips, the net refuses') are green in NEAR: the arena's answer is `ok` with a face that stood beside the cut one, and `throw` ('a judged cut splits its face in two'). The net refuses each. The fault is in `split.ts`, which stood before this round and which the round was told not to open (no file on `splitFace`'s import path changed: the census of the registered families is byte for byte the base's). The registered B-FUZZ family does not draw such a face (0 crashes of 10 000 at this seed); `netSupport.ts`'s family does. | CONFIRMED (NEAR's log; the pin's `slip` counts at each seed). | The session, NOW (N-45: a throw on a valid input and a wrong committed result are fail-safety, not hardening): a FIX row for M0-a-07 on `split.ts` `insertCut`, with the builder's shape or a better one, the two hand cases as its pin, and the registered family widened by an acute corner with an edge from its tip so that the census sees the class. Until then every caller of `splitFace` can meet it. |

## Hardening round S4 (lane `build/M0-a-07-fix-s4`, flow flow-7, 2026-12-23)

The session's round on queue rows Q283 and Q284 (this item's own notes N-s2-1, N-s2-2, N-s2-4, N-s3-1 to N-s3-3, N-s2c-1,
N-s3c-1, N-s3c-2) and on the second reading of `loadSubdivision.ts`: seven lines, all **FIXED** or **PINNED**. The lane key is
the one the re-run of round S2 carried earlier the same day (section 'pins for guards that had none'); the two are different
rounds. Source: `split.ts` (lines 1 and 2, which runs the maps today), `loadSubdivision.ts` and `netLand.ts` (lines 3 to 5, no
caller outside the tests). The spec seat's tried diffs applied clean and are the source as built, but for comments. The
choices row is C-0576.

### Line by line

| line | outcome | what changed | the pin | mutants |
|---|---|---|---|---|
| 1, Q283 (a), (b): a slip answered ok, or thrown | **FIXED**, **PINNED** | `split.ts` `insertCut`: a segment is made only if its edge is one this insertion drew (`chainJournal(t).newPairs` from its length before the insertion on). Else E_NOT_TWO_CROSSINGS, undone; where an edge that is not the insertion's stands between the two landings the detail ends 'an end found no clear place on its edge and fell back along the boundary (§3.6 (2); C-0214)'. | `netLand.test.ts` 'where an end finds no clear place, both refuse' (both hand faces) and `compare`, which has no 'slip' answer left; `split.test.ts` N-s2-1's thin face, alone and in a batch that goes on; the face whose edges the SAME batch drew; `loadSubdivision.fuzz.test.ts` without its `THIN` branch; `bfuzz.test.ts`'s narrow places | M1 the pairs not asked: 6 tests red; M2 the length read after the insertion: 20 red; M3 no rollback: the batch that goes on, red; the old text kept: 4 red; `from` left out (any pair of the batch counts): the same-batch face, red |
| 2, Q283 (c): the record with the part of the larger key | **FIXED**, **PINNED** | `split.ts` `splitCore`: where the record is on the part of the larger key, the first insertion is undone and the cut inserted once more, the record stored on the lowest slot of the standing ring's half-edges that lie on the other part. One savepoint a split; the second insertion's refusal is returned. | `netLand.test.ts` compares the part on EVERY split (`keepsExactly` is gone); `split.test.ts`: two faces of the family at seed 9001 (an end on a vertex with a spur; an end beside a corner, with a hole), `mergeFaces ∘ splitFace` restores ring and id; the same in a fan; the work limit at every value from 0 to the whole charge | M1 the comparison turned: 6 red; the line taken out: 4 red; M2 the highest slot: **equivalent**, as the line says (three files green); M3 no rollback: 4 red; M4 the refusal asserted: the work-limit pin, red; the savepoint taken only where `atomic`: the fan, red |
| 3, Q284 (a) `SHORT_END` | **FIXED**, **PINNED** | `loadSubdivision.ts` `spacingFault`: `attract` refuses an edge between two new vertices only where neither is a landing. `netLand.ts` `landAgain`: the clause is gone; the name stays, no code returns it. | `netLand.test.ts` 'from a landing to the bend …' (cut by both, 25 to 26 cm); `netRecord.test.ts` the same three cuts proved, loaded, equal to the doors'; `proveSubdivision.test.ts` the three `attract` cases turned, each loaded, every oracle green | M1 `\|\|` back: 4 red; M2 `attract` dropped: 3 red; M3 the clause back in `landAgain`: 2 red |
| 4, Q284 (a) `OUTSIDE_JOIN` | **FIXED**, **PINNED** | `spacingFault` hands the pair (standing vertex, end part of a split standing edge) to the door; `joinFault` reads in the arena whether an edge the record leaves whole joins them. `outsideJoin` asks every edge of the net. | `netRecord.test.ts` (both orders cut, proved, loaded, equal); `proveSubdivision.test.ts` one arena, four records; `netLand.test.ts` (1075, 500) | M1 `joinFault` silent: 2 red; M2 a part with no standing end left to the door: 1 red; M3 the faces' own edges asked: 2 red; M4 the split edges not left out: 1 red |
| 5 (A), a vertex past an edge at the split edge's end | **FIXED**, **PINNED** | `outlineFault`: the swept wedge of §3.6 at both ends, by the rule's own `inSweptWedge`, read in the arena: `subdivision bend: a vertex put into a standing edge passes an edge that leaves its end` | `proveSubdivision.test.ts` 'bend: it passes …' (either end, on the leaving edge's own line, 1 cm nearer loads) and 'beside the same edge …' (equal to `splitFace`'s) | M1, M2 an end not read: 1 and 2 red; M3 open on the line: 1 red |
| 5 (B), the commit's clearance row blind to a load | **FIXED**, **PINNED** | `splice` notes each split outline edge's ends, new vertices and pieces in the batch's log | the same file: 'the commit reads what the load split', 'clearance: a new vertex within minEdge …' (24 cm bent, 24.5 cm not) | M4 the ends, M5 the pieces, M6 the new vertices not noted: 1 red each, each its own record |
| 6, Q284 (b): each side of the `source` guard | **PINNED**, no source change | — | `proveSubdivision.test.ts` 'source: each side of the outline's edges by itself …' (two strips, as they come and turned; the owners after the lawful load) | Z1 the left sides only, Z2 the right sides only: red |
| 7, Q284 (c): the thin triangle | **PINNED**, no source change | — | `netLand.test.ts` '(b) a thin triangle beside a split pair', eleven cuts both ways round, each with its reason | B9, `placeOn` without 'every vertex at least minEdge from the new one': lives here too, **equivalent in effect** (N-s3c-1); the fixture is where a later change of the placement would show |

27 mutants in the lane's mirror (`PLAT_FUZZ_SEED=9001`, 4 000 cases), each file restored byte for byte: 25 killed, L2-M2 and
L7-B9 equivalent.

### Contract points (for the switch, and for the planner's ladder)

* E_NOT_TWO_CROSSINGS has a second ending of its bent-cut detail (line 1). A cut of several points whose neighbours an
  edge of the boundary joins takes it as well (2 of 103 056 cuts, refused before with the old ending).
* `attract` passes an edge of 25 to 26 cm whichever end is the landing, though the doors make it only where the landing is the
  later point: the record does not hold the order (N-s2-2 closes with that). `landAgain` keeps a planner to the doors' order.
* One class of `clearance` is the door's and not the pure proof's (N-s2-4 closes): `proveSubdivision` passes a record the door
  may refuse, before its first write.
* A load can be refused AT THE BATCH'S COMMIT: E_INVARIANT, `clearance: …`, no `subdivision` tag, no lane named; a dry run runs no
  commit row and does not show it. M0-b-03 S12's ladder must take it there. Its pin that moves a point to 25 cm from its
  neighbour must take a neighbour that is no landing.
* A split that is inserted twice is charged twice: the counters are not undone (`OpSavepoint`).

**What the round rests on in other items' files**, for the landing to hold against M0-a-06 S14 and M0-a-05 S18: `chainJournal(t).newPairs`
lists the pairs an insertion DREW, in order, cut back to its old length by `rollback`, and no piece of a split standing edge
(that is `t.journal.pairs`); `inSweptWedge(from, to, edge)` is true on the new direction itself and strictly inside the wedge, false on
the old one; the commit's clearance row reads `t.log.vertices` and `t.log.pairs` and nothing else of a batch, skips what is no
longer live, and `rollback` cuts both back; a frame is undone at most once, so the second insertion marks a new one.

### Refusals (J264 / N-58)

| family | before | after |
|---|---|---|
| B-FUZZ, seed 424242 × 4 000, the draws that stood | 22 583 (main 10 699, iso 11 884) | the same, count for count |
| the same at seed 73 | 22 449 (main 10 639, iso 11 810) | the same |
| B-FUZZ's new narrow places, 424242 (1 978 cuts across a tip, 1 978 across a thin face) | 1 380 refused; **221 ok with a neighbouring face as a part, nothing cut**; 52 with the record on the larger key | 1 601 refused, the 221 among them; 0; 0 |
| the same at seed 73 | 1 404; 276; 52 | 1 680; 0; 0 |
| the net family (`netSupport.ts`), seeds 9001 on, 103 056 cuts | 158 of 18 785 splits on the larger key, 13 of them slips; 1 slip more | 0; 16 cuts with the new ending; 145 inserted twice; **0 with no standing half-edge on the part of the smaller key**, 0 left on the larger one |

The registered family is wider by its narrow places (`arbNarrow`, a second argument of the property, so the draws that stood are the
same): a DECLARED move of the census, answers that were wrong and are refusals now. Verdict (N-58): LAWFUL input, REFUSE — the
place asked for does not exist once the first end stands —, the alternative being the ladder's next cut (§3.6 (2), §4.6);
N-s4-1 names a cheaper one. `SHORT_END` and `OUTSIDE_JOIN` SUCCEED now; `OFF_RINGS` and `ACROSS_TIP` stay (Q284 stays open
for these two, J871).

### No town moves: the census of 48

`derive` of `bench/src/fusion/runs.ts` at the test size, fusion and integrated, seeds 1 to 12, with and without `{ river: true }`:
**48 of 48 towns derived, no error, every stage root (S1, S3, S4, S5, S6, S8) and the model root equal**. So line 2 stays in the
round. One run a town was made on the tree's `split.ts` with counters added (taken out again; the two files differ by them and by
comments alone); a town with a count ran a second time on the base's `split.ts` and its roots were compared.

| count, over the 48 towns | |
|---|---|
| cuts (every call of `insertCut`: splits, slits, fans, bands) | 62 430 |
| refused with line 1's new ending | **0** |
| inserted a second time (line 2) | **87**, in 36 towns, 1 to 5 a town |
| of these: no standing half-edge on the part of the smaller key; the record left on the larger; the second insertion refused | 0; 0; 0 |
| towns run again on the base | 36, every root equal; the other 12 have both counts at 0 and ran the base's writes |

Each town below as cuts · second insertions.

| seed | integrated | integrated, river | fusion | fusion, river |
|---|---|---|---|---|
| 1 | 1378 · 0 | 1395 · 1 | 1203 · 0 | 1236 · 0 |
| 2 | 1396 · 0 | 1368 · 2 | 1221 · 1 | 1280 · 3 |
| 3 | 1398 · 2 | 1359 · 2 | 1217 · 2 | 1172 · 3 |
| 4 | 1375 · 2 | 1365 · 1 | 1212 · 3 | 1149 · 0 |
| 5 | 1385 · 1 | 1387 · 1 | 1176 · 1 | 1226 · 2 |
| 6 | 1375 · 1 | 1433 · 2 | 1187 · 1 | 1242 · 4 |
| 7 | 1407 · 4 | 1377 · 3 | 1221 · 3 | 1263 · 4 |
| 8 | 1377 · 3 | 1417 · 0 | 1158 · 5 | 1225 · 0 |
| 9 | 1388 · 5 | 1469 · 2 | 1224 · 3 | 1168 · 3 |
| 10 | 1406 · 0 | 1391 · 1 | 1189 · 0 | 1086 · 4 |
| 11 | 1409 · 3 | 1431 · 2 | 1208 · 3 | 1203 · 3 |
| 12 | 1401 · 0 | 1419 · 0 | 1183 · 0 | 1275 · 1 |
| all | 16695 · 21 | 16811 · 17 | 14399 · 22 | 14525 · 27 |

The towns without a river meet line 2 as well (17 of 24, against 19 of 24 with one), so the
spec seat's reading from five towns, that the river brings it, does not hold. The records are one JSON file a town in the lane's scratch folder, `census/rec/`.

### Gates (in the tree, 2026-12-23)

| gate | command | result |
|---|---|---|
| install | `corepack pnpm install --frozen-lockfile` | exit 0 |
| lint | `corepack pnpm lint` | exit 0: `eslint 1400 files, 0 errors, 0 warnings`, `probe-red ok`, `9 whole-tree checks` |
| build | `corepack pnpm build` | exit 0 |
| NEAR (full strength, 10⁴, seed 20261224) | `tools/session/near.sh` over `packages/kernel/test/faces` | exit 0: 17 files, 282 tests (`netLand` 46, `proveSubdivision` 45, `split` 33, `netRecord` 10) |
| scans (PLAT_FUZZ_RUNS=1000) | the folder's files that read sources: two | exit 0: 22 tests |
| RELATED (PLAT_FUZZ_RUNS=1000, seed 20261224) | the files `vitest related` finds for `split.ts`, `loadSubdivision.ts`, `netLand.ts`, 39 chunks | 455 files, 6 073 passed, **10 red, none of the round's** (below) |
| content scan | `corepack pnpm scan` | exit 0, 0 unreviewed |

**The ten reds** are in six files. Each file was run again alone, one worker, the same seed and strength, in the tree and on the
round's base in a mirror: every test of the six gives the same answer on both, the ten the same first line of failure.

| file | reds | whose |
|---|---|---|
| `bench/test/site/summary.test.ts` | 1, the canary | on the head's declared list (J772 (7)) |
| `layout/test/growth/s5ab/q173.test.ts`, `held.test.ts` | 2 and 1 | declared: Q173's old pins, M0-c-04 S7 |
| `layout/test/districts/q133.test.ts` | 3, the overlay rung where the pin says buffer | **not on the list**; C-0568 declares them (M0-a-08 S6), M0-e-04 re-pins |
| `layout/test/growth/s5cd/trim.test.ts` | 2, counts of prunes and trims at seeds 5 and 8 | **not on the list**, red on the base: N-s4-4 |
| `layout/test/siting/lattice-rows.test.ts` | 1, the count of orientation tests on rolling ground (156 153, the pin asks for more than 1 000 000) | **not on the list**, red on the base: N-s4-4 |

### Notes (round S4; none fails the item)

| # | finding | evidence | handling |
|---|---|---|---|
| N-s4-1 | **About half of the cuts line 1 refuses are made when drawn from their other end.** Which end lands first decides whether the other finds a clear place. | The narrow places at seed 424242: of 221 refused with the new ending, 101 are ok with the points reversed (each tiles its face, the arena healthy). `split.test.ts` holds one both ways: (1591, 856) – (1628, 836) refused, (1628, 836) – (1591, 856) made. | The session, a queue row: MAKE-IT-SUCCEED by a second try with the points reversed, its two parts exchanged, or the planner's ladder asking so. Not built: the line asks for the refusal, and the net would have to follow. No town of the census meets the class. |
| N-s4-2 | The detail `OUTSIDE_JOIN` still says 'that only an edge outside the faces cut joins to it'; since line 4 it is returned where NO edge of the net does. | Read. The module comment is right; no test quotes the text; nothing the families draw reaches it now. | The switch, with the names. |
| N-s4-3 | Each split now compares two canonical face keys, a walk of both parts' rings, beside the insertion's own. | Read; no timing is taken on this machine. | §12.4's S8 row (≈ 12 µs a cut) reads it in the timing phase. |
| N-s4-4 | Three reds of RELATED stand on the round's base and on no declared list: `trim.test.ts` seeds 5 and 8 ([14, 11] for [13, 11]; [8, 6] for [9, 9]) and `lattice-rows.test.ts` 'the river on rolling ground' (156 153 orientation tests, the pin asks for over 1 000 000 in the plain reading). | Both files run alone in the tree and on the base: the same answers, test for test. Their cause was not looked for. | The session: the owner of `test/growth/s5cd` and `test/siting` re-pins or reads them; the declared list gains them, with `q133.test.ts`'s three (C-0568). |

## Hardening round S4 — the closing check's notes (lane `check/M0-a-07-close-s4`, flow flow-7, 2026-12-23)

None of these notes fails the item; the verdict is in `checks/M0-a-07-s4.md`, whose mutant ids (L1-… to L7-…) these are.
Seeds: NEAR 31072 at full strength; the family census 20261223 × 4 000; the net family 5150 and 77001. RELATED at 1 000 under seed 31072.
D is the lane's scratch folder `/home/user/maps-scratch/waves/check-M0-a-07/s4`.

| # | finding | evidence | handling |
|---|---|---|---|
| N-s4c-1 | **No test holds the word 'of a split standing edge' in line 4's hand-over to the door** (`loadSubdivision.ts` `spacingFault`, `r.rows[e] === -1`). Without it (mutant L4-K2) a NEW edge with a standing end, beside a standing vertex that no edge of the record joins to it, is no longer refused by the pure proof but left to `joinFault`, which lets it stand where an edge outside the sources joins the two. The source is right. | L4-K2 survives the whole folder at 1 000 cases (282 / 282, seed 31072). The pin 'clearance: a new edge past a standing vertex …' takes an edge with no standing end. Built here: `halves()`, the chain (2000, 0)–(2000, 1000)–(4000, 1000), the L-shaped face cut by the line (0, 0)–(3900, 2000), which passes 23 cm above the standing vertex (2000, 1000). The tree: `proveSubdivision` answers `subdivision clearance: the vertex (2000, 1000) stands within minEdge of an edge it does not meet at the edge (3900, 2000)–(0, 0)`; under L4-K2 it answers ok and only the door refuses (the same text, `bits` equal). The line to (3800, 2000) loads on both. | Round S5, before M0-b-03 S12 calls the loader (else M4): one record in `proveSubdivision.test.ts` — a line from a standing vertex of the outline that passes within `minEdge` of another standing vertex — `faulty(…, 'clearance')` asked of `proveSubdivision` itself (the door refuses it with the same text either way, so only the pure proof tells the mutant). |
| N-s4c-2 | **No test holds 'the origin of the LAST piece' at the end b of line 5 (A)'s wedge**: every pin splits its outline edge once, where the first vertex put in is the last. Asked with the first one (mutant L5-K1) a twice-split edge whose last vertex is bent past an edge that leaves its end loads and commits a crossing. The source is right. | L5-K1 survives the whole folder (282 / 282). Built here: `halves()`, the chain (0, 2000)–(1000, 2087), the lower half cut at x = 26 and at x = 3000 (three faces), the vertex (26, 2000) moved to y = 2003. The tree: `subdivision bend: a vertex put into a standing edge passes an edge that leaves its end at the edge (26, 2003)–(0, 2000)`, `bits` equal; at y = 2002 and 2000 it loads, `content` green. Under L5-K1 the record at 2003 loads and `content` is red. | Round S5 (a planner's record splits one outline edge more than once as a rule): that record as a pin beside 'bend: it passes an edge that leaves the end of the split edge', with its 2002 twin. |
| N-s4c-3 | **Line 1's refusals are refusals of LAWFUL cuts** (J264 / N-58; routed with the seed). The registered family's narrow places at seed 20261223 × 4 000: 242 cuts across a corner's tip that the base answered ok with nothing cut are E_NOT_TWO_CROSSINGS with the new ending now (948 refused of 2 006, the base 706); the net family at seed 5150: 1 of 3 118 cuts that reach the insertion. No town of the 48 meets one (the builder's count, and this check's four). | `D/chain/census-mb.json`, `census-mt.json`; `D/fam.jsonl`. The builder's N-s4-1 (about half are made with their points reversed) was not measured again here. | The session: the queue row N-s4-1 asks for (MAKE-IT-SUCCEED by the reversed cut, or the ladder's next cut); the census of the switch (M0-b-03 S13) counts them per city. |
| N-s4c-4 | `tools/session/near.sh` reads file names after `/plat/`; run on a mirror whose folder has another name its last line is `near rc=1: 0 of N files` and `file not run:` for every file, though each chunk is green. | This check's NEAR: three chunks exit 0, 282 / 282 by the JSON reports, the script's exit code 1. | The session's tool (outside plat/): name the mirror `…/plat`, or split on the mirror's own path. |
| N-s4c-5 | Where line 2 finds no standing half-edge on the part of the smaller key the record stays on the larger one and nothing says so. Not met: 0 in the builder's 103 056 family cuts and 62 430 town cuts, 0 in this check's two family seeds, four towns and 368 corner cuts at the ring's lowest vertex (the one place reasoning leaves for it; there `keeperHalf` foretells the part and no second insertion is needed). | `D/corner.txt`, `D/corner2.txt`, `D/fam.jsonl`, the towns' counters. | M4: a counter or a `check` on that branch, so that a family that meets it is red and not silent. |
| N-s4c-6 | **Six reds of RELATED stand on no declared list of this round**: `layout/test/districts/q133.test.ts` (3: the overlay rung where the pin says buffer, and the long run's seeds), `layout/test/growth/s5cd/trim.test.ts` (2: [14, 11] for [13, 11]; [8, 6] for [9, 9]) and `layout/test/siting/lattice-rows.test.ts` (1: 156 153 orientation tests where the pin asks for more than 1 000 000). None is the round's. | RELATED at 1 000, seed 31072, 446 files in 38 chunks: 6 072 passed, 11 red. Each of the three files run again ALONE, one worker, the same seed and strength, in a mirror of the tree and in the same mirror with the base's `split.ts`, `loadSubdivision.ts` and `netLand.ts`: every test gives the same answer and the same first line of failure on both sides (`D/reds/*.json`, `D/reds/cmp.py`). The other five reds are named by the brief: the summary's canary (J772 (7)), Q173's old pins (`q173.test.ts` 2, `held.test.ts` seed 13), and `bench/test/ladder-coverage/entry.test.ts`, red only for the mirror's folder name (green 6 / 6 in a copy under a folder named `plat`). The builder's N-s4-4 reports the same six from its own run. Their cause was not looked for here. | The session: the head's declared list gains the six; `q133.test.ts` is C-0568's declared move (M0-a-08 S6), for M0-e-04 to re-pin; the owners of `test/growth/s5cd` and `test/siting` read the other three. |

## Hardening round S5 (lane `build/M0-a-07-fix-s5`, flow flow-7, 2026-12-25)

The session's round on queue row Q298 (the ruling J876) and on the rows N-s4c-1 and N-s4c-2 of S4's closing check: two lines,
the first **FIXED** and **PINNED**, the second **PINNED** (no source). Source: `loadSubdivision.ts`; in `net.ts` one comment. The
choices row is C-0740. D is the lane's scratch folder `/home/user/maps-scratch/waves/build-M0-a-07-fix-s5`.

### Line by line

| line | outcome | what changed | the pin | mutants |
|---|---|---|---|---|
| 1, Q298: a loaded plan carries no mark on its lines' own points | **FIXED**, **PINNED** | `splice` ends its role rows with `writeShapeRows`: the lines in the order of their row sets; at each end of a line (a vertex on exactly one of its edges) that carries the split flag, each entity of the line's rows that are not indexed takes `(shape, entity)` at the batch's level, unless the vertex has it, where it is on exactly two of the vertex's edges standing by then and another entity is on any. `shapeFault` refuses a line that meets a standing edge or an earlier line at a vertex on two of its own edges (`lineAcross`): `subdivision shape: a line meets an earlier edge between its ends`, with the line's edge there. A record still names no `shape` row. | the two oracles with the rows compared (the loan of M0-a-05 S21 is taken back: `shapeRows` and `dropShape` are gone); `netRecord.test.ts` 'three cuts of the same two entities …', 'no mark at a corner that splits no edge …', 'a lot's side drawn from both sides of a way …: the way removed, the lot keeps its own point'; `loadSubdivision.test.ts` 'two lines of one lot …' (what a finer level holds, an indexed role's entity); `proveSubdivision.test.ts` 'shape: a line that meets a standing edge or an earlier line between its ends; a later line may end there' | L1-M1 to L1-M13, L1-E1 below |
| 2 (a), N-s4c-1 | **PINNED**, no source change | — | `proveSubdivision.test.ts` 'clearance: a new edge with a standing end …': (0, 0)–(3900, 2000) refused by `proveSubdivision` itself; to (3800, 2000) proved and loaded | L2-Ma: this test alone red |
| 2 (b), N-s4c-2 | **PINNED**, no source change | — | the same file, 'bend: a twice-split edge whose last vertex passes …': refused at y = 2003, the arena's bits unchanged; loaded and sound at 2002 and 2000 | L2-Mb: this test alone red |

### The mutants (J183), in the lane's mirror

`PLAT_FUZZ_SEED=7`, 1 000 cases, `proveSubdivision`, `netRecord`, `loadSubdivision` and `loadSubdivision.fuzz` (without '10³ loads …'); the
mirror's file restored and compared after each; the table is `D/mutants/table.txt`.

| mutant | result |
|---|---|
| L1-M1 no write | killed: 5 red, both oracles among them |
| L1-M2 every point of the line, not its ends | killed: 3 red (both oracles, 'no mark …') |
| L1-M3 the flag not read | killed: the same 3 |
| L1-M4 `exactly two` dropped; L1-M4b two or more | killed: 34 red; the same 3 |
| L1-M5 the first entity alone | killed: 4 red |
| L1-M6 the lines' order not read | killed: 'three cuts …', and the doors' oracle since its family has a lot (below) |
| L1-M7 the refusal off; L1-M8 without the standing edges; L1-M9 without the earlier lines | killed: the `shape` test, each |
| L1-M11 the rows of a finer level counted; L1-M12 an indexed role's entity marked; L1-M13 a mark that stands written again | killed: 'two lines of one lot …', each |
| L1-M10 the edges of a finer level counted | survives, **equivalent**: a row is never coarser than its edge (§2.2 rule 3), so with the rows filtered such an edge holds none |
| L1-E1 another entity not asked | survives, **equivalent**, as the round says: a split vertex lies on an edge that stood, and both its halves count for that edge's entities |
| L2-Ma `r.rows[e] === -1` dropped; L2-Mb the wedge at b asked with the first vertex put in | killed, each by its own pin alone |

### What the round adds to the line's letter

* The random family of `loadSubdivision.fuzz.test.ts` met no mark once batches with a line through an earlier edge gave no record: a line's
  entities were its own. Every other line bounds one lot now (`plot_line`, `lot:1`; no draw of the generator moves), and both families
  count the cases with a mark and ask for one: 20, 21 and 18 of 1 000 at seeds 7, 8 and 9 here, 23, 21 and 8 of 110 in `netRecord.test.ts`.
* The pin of the lot's side across a way shows what the row is for: its two cuts, one in each face, bend by less than the hot pixel at the way. The
  way removed, their point stands in the tree and in the doors' arena; under L1-M1 it dissolves in the loaded one (shown in the mirror, Q236's defect).
  A corner that bends by more keeps its point either way, for the removal clears its split flag.
* M0-a-05 S21 as built writes a row also where a chain's path bends off the line between two of its points (`addBends`). No cut of the net has
  such a bend: S4's `insertCut` makes a cut only by its own edges, each from one of its points to the next. So the reading above, of the ends
  alone, holds under the wider write; the two oracles are the evidence.

### Refusals (J264 / N-58)

| family | before | after |
|---|---|---|
| records of the net's random cuts (`netRecord.test.ts`), refused | 0 of 110 (759 cuts, seed 7) | 0 of 330 (2 376 cuts, seeds 7, 8, 9) |
| records read off the doors (`loadSubdivision.fuzz.test.ts`), refused | 0 (seed 7) | 0 (seeds 7, 8, 9) |
| of 931 batches of the doors at seed 7, those that give a record | 750 | 602 |

The last row is the tests' reading, no refusal of the kernel: of 2 797 batches at the three seeds the oracle's `recordOf` gives none for 256
that put a row on a standing edge (as before), for 196 with two lines on one stretch and for 432 with a line across an earlier edge. No plan of
the net holds either: a cut lies inside one face, and `judge` (`netLand.ts`) refuses a cut whose two ends land on one vertex and a cut with a
point within `attractCm` of the boundary. The new refusal is so of a record no lawful plan gives (UNLAWFUL, REFUSE; a planner that wants
such a line gives it as one line on each side, and it loads: the `shape` test's second half). The partitioners' own families are untouched: no code
of `split.ts`, `net.ts` or `netLand.ts` changed.

### The cost of a load

'10³ loads …' alone, one worker, whole test: 24.4, 24.1 and 26.3 s before (the base's files in the mirror), 26.1, 25.9 and 24.6 s after,
the machine otherwise idle. The
loads alone, the same 1 000 records given to the base's source and to the round's in turn: 215, 204 and 222 ms before, 224, 209 and 222 ms after,
so 0.2 ms a load and 2 % more over the three runs, within their scatter. Informative only (this machine is no timing reference).

### No town moves

The loader has no caller under any `src/`; `net.ts` changed in a comment. The four plan-first towns of `bench/test/plan-first/` and
`layout/test/infill/plan/town.test.ts`, which read the net, are in RELATED below.

### Gates (in the tree, 2026-12-25)

| gate | command | result |
|---|---|---|
| install | `corepack pnpm install --frozen-lockfile` | exit 0 |
| lint | `corepack pnpm lint` | exit 0: `eslint 1434 files, 0 errors, 0 warnings`, `probe-red ok`, `9 whole-tree checks` |
| build | `corepack pnpm build` | exit 0 |
| NEAR (full strength, 10⁴, seed 20261225) | `tools/session/near.sh` over `packages/kernel/test/faces` | exit 0: 17 files, 289 tests (`proveSubdivision` 48, `netLand` 46, `loadSubdivision` 22, `netRecord` 13) |
| the two oracles (1 000, seeds 7, 8, 9) | `loadSubdivision.fuzz`, `netRecord`, `loadSubdivision` | exit 0, three times |
| scans (PLAT_FUZZ_RUNS=1000) | the folder's files that read sources: two | exit 0: 22 tests |
| RELATED (PLAT_FUZZ_RUNS=1000, seed 20261225) | the 12 files `vitest related` finds for `loadSubdivision.ts` and `net.ts`, one a process | exit 0, twelve times: 202 passed, 0 red |
| content scan | `corepack pnpm scan` | exit 0, 0 unreviewed (two comments of the round reworded after a first run) |

At full strength the doors' oracle loaded 6 019 records (221 with a mark), the net's 1 083 (210 with a mark; 8 168 cuts): 0 refused.
One pin of `netRecord.test.ts` was replaced while NEAR ran, so its chunk ran again whole after the change; the row gives that run.
After the two comments were reworded lint, build and the folder's four loader files (1 000, seed 20261225) ran once more: exit 0.

### Notes (round S5; none fails the item)

| # | finding | evidence | handling |
|---|---|---|---|
| N-s5-1 | **A row set of a record may still be no single chain** (a closed line beside an open one, two dead ends): the proof refuses only a line that meets an earlier edge between its ends. Such a set loads as before, each of its ends read by itself. | `proveSubdivision.test.ts`'s own records (`threeFaces`: a line and a ring in one set) | None needed: the net gives one set a cut. A planner that writes records by hand gives a set a line (C-0740 (2)). |

## Hardening round S5 — the closing check's notes (lane `check/M0-a-07-close-s5`, flow flow-7, 2026-12-25)

None of these notes fails the item; the verdict is in `checks/M0-a-07-s5.md` (PASS), whose mutant ids (A1 – A24, B1 – B4) these are, and
which asks the session's ruling on N-s5c-2. Seeds: NEAR 2512255 at full strength; RELATED at 1 000 under 2512255; the mutants and the
census at 1 000 under seed 7, the survivors again at full strength under seed 7. D is the lane's scratch folder
`/home/user/maps-scratch/waves/check-M0-a-07/s5`.

| # | finding | evidence | handling |
|---|---|---|---|
| N-s5c-1 | **The DIRECTION of 'the edges that stand by then' is held by the two random oracles at full strength alone** (`loadSubdivision.ts` `writeShapeRows`, `(lineOf.get(h >> 1) ?? -1) <= k`). The named mutant (the order not read) dies on 'three cuts …'; read backwards (mutant A24: the earlier lines left out, the later ones read) the four loader files are green at 1 000 cases, seed 7. Where every line ENDS at the point the two readings give the same marks; they part where an earlier line of the entity PASSES it. The source is right. | The built case (`D/probe/zz-chk-s5b.test.ts`): on `halves()`, the cut A (1500, 0)–(1500, 2000) with `plot_line` a:1 and `district_bound` q:0; B (1500, 1000)–(0, 1000) with a:1 and `invisible` y:1; C (1500, 1000)–(4000, 1000) with a:1. No mark at (1500, 1000) by the doors and by the loader (`D/chain2/probe-b-clean.log`); under A24 the loader writes `(shape, a:1)` there (`D/chain2/probe-b-A24.log`). At full strength A24 is killed by both oracles (`D/chain2/full-A24.log`: the doors' family at its 2 086th batch, the net's at its 192nd face). | A hand pin in `netRecord.test.ts` beside 'three cuts …': the case above, the marks at (1500, 1000) of both arenas `[]`, so that the direction is held at every size. The item's next hardening round, else M4. |
| N-s5c-2 | **No test holds 'the FIRST vertex put in' at the end a of the wedge of `outlineFault`** (`[a, b, q.pieces[1]]`): the mirror of N-s4c-2, which this round pins at the end b. Asked with the last vertex put in (mutant B3) the four loader files are green at 1 000 cases, and the two random oracles at full strength. The source is right: the piece that leaves the end a runs to the first vertex put in. | The built case (`D/probe/zz-chk-s5c.test.ts`), pin (b) of this round mirrored: on `halves()` the chain (4000, 2000)–(3000, 2087) at level 1, the lower half cut at x = 1000 and x = 3974 (pieces from 4000, 3974, 1000), the vertex (3974, 2000) moved to y = 2003: refused `bend`, 'a vertex put into a standing edge passes an edge that leaves its end'; at 2002 and 2000 it loads and the health check is green (`D/chain2/probe-c-clean.log`). Under B3 the load at 2003 answers `ok` (`D/chain2/probe-c-B3.log`). `D/chain2/full-B3.log`, `D/chain3/full-B3-net.log`. | The mirrored pin beside 'bend: a twice-split edge whose last vertex passes …' in `proveSubdivision.test.ts` (the probe's text is ready to take). For the session's ruling: read here as a further hardening test on a word of round S4, as N-s4c-2 was; the item's next hardening round, else M4. |
| N-s5c-3 | The builder's ledger row L-1270 discloses one `git --version` against the lane's rule that no seat runs git; it read nothing of the repository. No clean-room matter: no path outside rule 1 was read. | `plat/CLEAN-ROOM.md` L-1270 | For the session: none needed beyond the disclosure. |
