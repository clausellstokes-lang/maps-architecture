# M0-a-04 — the closing check's notes (not failing lines)

These notes come from the closing check of item M0-a-04 (lane `check/M0-a-04-close-r1`, 2026-10-04). Under the
session's rulings J162 and J169, the closing check fails the item only on a blocker. Neither finding below is a
blocker: one is a hardening fixture for a path the code already gets right, and the other names the reader a fix-round
change leaves to a later item. Each row names its handling and where it belongs. The verdict and its evidence are in
`checks/M0-a-04.md` (the closing round is at the top).

The first check's notes N-1 – N-5 stay in `checks/M0-a-04.md`. N-1 (the placement's fallback moves an incoming vertex
metres, beyond *Existing geometry wins*' √2 · `attractCm` and its acute-tip bound) is now recorded by C-0170 (1) as
the design's own fallback text; it is still the session's to route to the design's reviewer and to M0-a-05, whose step 3
re-enters the fallback's new segments. The ids below continue that numbering.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-6 | **The fallback's "sub-edge the exact position falls on" has no test on a run with a finer vertex.** Every fallback fixture is a run of one edge: `placement.test.ts`'s 49 cm edge, `attract.test.ts`'s `WEDGE`, and the B-FUZZ's chord arenas (L0 and L1 only, one op per case). So the closing check's mutant F1f — the fallback taking the nearer of the run's two ends (`V[0]`, `V[k]`) instead of the sub-edge's (`V[j]`, `V[j + 1]`) — survives the item's seven files (`PLAT_CROSSING_CASES=20000 PLAT_FUZZ_SEED=2`, `--maxWorkers=1`, exit 0). It is not equivalent. The mirror probe `WEDGE_S` is `WEDGE` with an L2 vertex S = (181, 3 234) on the long L1 edge, 0.42 cm off its line, valid by the support's `problems()`. On the item's code, `attractVertex(L2 – L4, (314, 3 190))` falls back onto S (140 cm), the nearer end of the sub-edge (723, 3 092) – S, with W_PLACED and W_ATTRACTED and nothing written; at L1 S is finer than the batch and the op refuses `E_LEVEL` (candidate (b), C-0169 (5)); `placePoint` alone answers `endpoint` S ("Tests 2 passed"). Under F1f both probe tests go red (`expected { kind: 'endpoint', vertex: 7, … } to match object { kind: 'endpoint', vertex: 8 }`). CONFIRMED (executed on a scratch mirror). The probe source is `scratchpad/waves/check-M0-a-04-close-r1/probe-close.test.ts`. | Add `WEDGE_S` (or an equivalent run with a finer vertex beside a thin wedge) to `attract.test.ts` and `placement.test.ts`. Or let `chordArena` put an occasional finer vertex on a chord, so the B-FUZZ's `fallbackLandings` oracle — which already walks multi-edge runs — judges this path too. | M4 (test hardening), or M0-a-05 if its step 3 and candidate (b) tests build such runs first |
| N-7 | **Step 1's W_ATTRACTED has no transaction reader until M0-a-05.** C-0170 (2) makes `decimate` a plan: its merges' W_ATTRACTED are in its result only, and M0-a-05's `insertChain` is to fold them into the transaction when the chain goes on. Until then no code reads `decimate`'s result warnings, so this is a one-ended hook by design, recorded in C-0170 (2). PLAUSIBLE (reasoned from the code; M0-a-05 is not built). | M0-a-05's builder folds the result's warnings into the transaction on success. Its checker should hold a test that a chain whose step 1 merged two exempt points reports W_ATTRACTED once in the transaction (and so in M0-a-06's `CommitRecord.warnings`), and that a refused chain reports none. | M0-a-05 |

**Session fix round S1 (N-53 (1)) — the closing check's notes (lane `check/M0-a-04-close-s1`, 2026-10-08).** The
verdict and its evidence are in `checks/M0-a-04-s1.md`. The blocker that check found (a §3.10 clearance breach that a
lawful split commits, C-0279 (4)) is a failing line there, not a row here.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-8 | **A RELATED red that is not this item's.** `PLAT_FUZZ_RUNS=1000 vitest related --run packages/kernel/src/insert/splitThrough.ts` in the real tree fails one test: `bench/test/fusion/hausdorff.test.ts` › "S8 ≡ S9 on the flat fixture (the test size)" › "the Hausdorff check equals 0 on every seed (seeds 1 – 2, both runs)" (`AssertionError: expected { run: 'fusion', seed: 1, … } to deeply equal …`). The same test fails the same way in the checker's mirror with the pre-fix `splitThrough.ts` (`haus OLD exit 1`, 1 failed, 4 passed). It is the exact-0 reading of N-52 (1), which N-52 makes a KI for the M0 hardening phase. The bench fusion files are M0-c-06's work in progress in the tree. CONFIRMED (executed on both lines). | For the session: M0-c-06's builder (N-52 (5)) owns that test. No action on M0-a-04. | M0 hardening phase (N-52 (1)) |
| N-9 | **Mutant MC survives, and it is equivalent.** MC reads `t0` from a half-edge table captured before `allocVertex`, between `allocVertex` and `allocEdgePair`. `allocVertex` writes only the vertex columns, `roles.vertexFirst` and `indexHome.vertex`. `growPairs` copies the old arrays (`b.set(a)`) and never writes them again. So the value read equals the live `origin[g ^ 1]`, with or without growth. `t0` is an argument to `allocEdgePair`, so no later read is possible. The item's seven files gave 98/98 on MC. PLAUSIBLE (reasoned, with the run as support). | None; no test needed. | — |
| N-10 | **Mutant K09 survives: no boundary pin for C-0284's rule** (check/M0-a-04-close-s2). K09 widens `splitEndsBreachClearance`'s radius from `minEdge` to `minEdge + 1` (`MIN_EDGE + 1` in its `segmentCloserThan` call). It survives the item's step 1-2 folder (`Tests 104 passed (104)`) and a RELATED subset at 1 000 (`packages/kernel/test/insert/step3-5/`, `packages/testkit/test/determinism/`, `packages/testkit/test/edge/`: `Test Files 39 passed (39)`, `Tests 380 passed (380)`). It over-refuses: a split whose end stands 25 – 26 cm from an edge at the other end falls back onto an endpoint where §3.10 allows the split. That breaks C-0284's claim that the rule 'only turns a breaching split into the fallback', but the direction is fail-safe, because nothing wrong is committed. The fixed code itself is exact. The checker's mirror probe `zzchk/exact.test.ts` found that the function equals the BigInt oracle `support.ts` `splitEndsBreach` on 295 876 ordered sub-edges of 300 random chord and near-frame arenas, with 0 mismatches (K09 gives 72 mismatches, K08 604). At the boundary (`nearFrame` with P d cm inside, d = 20 – 30, two positions of E), the function answers true for d ≤ 24 and false for d ≥ 25, and the split falls back for d ≤ 24 and is placed for d ≥ 25. Its sibling K08 (`MIN_EDGE − 1`, under-refusal) is killed by the near-frame B-FUZZ and the doubling property. | Add a boundary pin to `splitThrough.test.ts`'s C-0284 block: the `nearFrame(25)` arena (P exactly `minEdge` from the frame edge) answers `splitEndsBreachClearance` false and the split is placed, and `nearFrame(24)` answers true and falls back. The checker judged this a further hardening test, not a blocker: the code holds the promise (CONFIRMED by the probe above), and the untested direction can only over-refuse, never commit a breach (N-45). The session may veto this. | M4 (or M0-a-04's next round, if one opens) |

**Session fix round S3 (N-55 (5) and N-53 (4)'s follow-on N-s1-4) — the closing check's notes (lane
`check/M0-a-04-close-s3`, 2026-10-08).** The verdict and its evidence are in `checks/M0-a-04-s3.md`. Neither row is a
blocker: in N-11 the code holds the claim and only a pin is missing; N-12 is a stale-overlay (programming-error) escape
that C-0294 (1) declares and the ruling's doors do not name.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-11 | **Mutant MA4 survives: no pin holds "throws before it plans, reads or charges anything" (C-0294 (1)).** MA4 moves `splitThrough`'s closed check from its entry to after `planSplitThrough` (just before `applySplitPlan`). It survives `splitThrough.test.ts` (`Tests 29 passed (29)`), because every closed-overlay pin uses a lawful point, which still throws under MA4 with the arena bit-identical and the version unchanged. MA4 is not equivalent. The checker's mirror probe (overlays kept from a committed, a rejected and a threw batch on QUARTERS at L2) shows the difference. On the tree, a point outside the lattice (`{x: 1e15, y: 150}`) throws `insert: the transaction is closed (committed or rejected)` and the overlay's `work.total` stays unchanged on both calls. Under MA4, the same call returns the typed refusal `E_OUT_OF_RANGE`, and a lawful split charges 3 to the closed overlay's work before it throws. In both cases the arena is bit-identical and the version is unchanged. So the fixed code keeps C-0294 (1)'s "never a typed refusal" and "before it plans, reads or charges anything" (CONFIRMED). Under the mutant, nothing is written either way, so the untested direction stays fail-safe. | Add one pin to the N-55 (5) describe: on each closed overlay, a split at a point the plan would refuse (outside the lattice, or E_LEVEL on a finer edge) throws the closed message, and `o.work.total` is unchanged after a lawful attempt. | M4 (or M0-a-04's next round, if one opens) |
| N-12 | **`attractVertex` / `attractRun` write silently on a closed overlay.** C-0294 (1) names them as internal step helpers without a check of their own, with `insertChain` (M0-a-05 round s7) as their door. But both are exported from `@plat/kernel`'s barrel (`insert/index.ts:22`, `src/index.ts:10`), and `attractVertex` is an interface the item lists (M0-work.json). The checker's mirror probe calls `attractVertex(o, pt(505, 120))` on the same three closed overlays. It returns `ok`, `bits(p)` changes, the version is unchanged (+0) and `problems(p)` is empty. `attractRun(o, [pt(505, 60), pt(505, 200)])` behaves the same way on all three: `ok`, bits changed, version +0 (CONFIRMED). That is a write outside any transaction: Q13's class, through a door the ruling did not name. Nothing in the tree calls them with a stale overlay: no caller outside the kernel, and the façade (`facade/kernel.ts`) does not expose them. Only a programming error in a future caller can reach it, so it is a contrived-writer escape (N-45), not a blocker of this round. | Either put the same one-line `check(tx.closed !== true, 'the transaction is closed (committed or rejected)')` at the entry of `attractVertex` and `attractRun`, with the same closed-overlay pins, or have the session rule that the barrel exports are internal and drop them from the barrel. Route through docs/M0-FIX-QUEUE.md next to M0-a-05's round s7 (same class, same doors). | M0 (fix queue, beside N-55 (5) (5)); else M4 |

**Session fix round S4 (notes N-11 and N-12) — the closing check's notes (lane `check/M0-a-04-close-s4`, 2026-10-08).**
The verdict and its evidence are in `checks/M0-a-04-s4.md`. The row below is not a blocker: the code holds the claim on
every function the five sources export today, and only the guard's reach is narrower than its wording.

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-13 | **`source.test.ts`'s closed-check audit sees only one signature shape.** C-0296 (3) says that a new exported function whose first parameter is an `InsertTx` "fails until it is sorted". The scan's regex is `^export function (\w+)(?:<[^>]*>)?\(tx: InsertTx[^\n]*\{\n`. It matches only a one-line signature whose first parameter is named `tx`. The checker planted two unchecked writers at the end of a mirror copy of `attractVertex.ts`: `export function zzWriter(\n  tx: InsertTx,\n  p: LatticePoint,\n): void {…}` (a multi-line signature, as Prettier wraps a long one) and `export function zzWriter2(t: InsertTx): void {…}` (the parameter named `t`). `source.test.ts` stayed green (`Tests 8 passed (8)`, exit 0) (CONFIRMED). An arrow `export const f = (tx: InsertTx) => …` would also escape (PLAUSIBLE, by the regex). Today the scan's list equals the five files' real exports. The checker's barrel probe called every exported writer on three closed overlays, and each throws. So nothing escapes now. The gap is a hardening of the guard. | Match on the type, not on the layout. Either parse each file's exported functions with the TypeScript compiler API and test the first parameter's type text, or flatten whitespace before the regex and accept any parameter name and `export const … = (… : InsertTx`. Add a planted multi-line fixture as a negative control. | M4 (test hardening) |

---

## Consolidation round R2 (lane `build/M0-a-04-consolidate-1`, 2026-10-11; the builder's map and notes)

The round applies findings I-1 – I-6, W-3's export and the comment and test plans of
`plat/docs/build/consolidation/kernel-plan.md` (§1.1, §1.9, §2, §3.1; J260, J263, J270). It changes no behaviour. The row
is C-0321. NO-SHIFT evidence (kept in the builder's scratch mirror, quoted in the landed record and the lane log):

* A seeded differential probe ran in a mirror of the tree as it was and again on the round's code. It covered six
  families at 2 000 seeds: `attractVertex` / `planAttraction` and `attractRun` on chord arenas, `splitThrough` sequences
  with rows, `placePoint` with and without a crossing, near-frame split and attraction sequences, and `decimate` on
  random chains. That is 212 000 records of results, warnings, work counts, journals and arena fingerprints. The two
  dumps are byte-identical (sha256 per family equal, the full dump `cmp`-equal).
* Refusals per family were the same before and after: `attract` E_LEVEL 701, `split` E_LEVEL 793, `nearFrame` E_LEVEL
  1 376, `decimate` E_BELOW_MIN_EDGE 1 637 and E_DEGENERATE 1 643. Every one is an unlawful input or a staged branch
  (a finer edge than the batch; a landing on a finer vertex, candidate (b), M0-a-05; a chain of fewer than two distinct
  points, the class code).
* The register, lifecycle, routerGap S4 – S6 and level-digest tests run against the committed JSONs. They gave 6 files,
  132/132 green, before and after.

### Old file → new file map (J263 Q8)

| old file (lines of the tree read on 2026-10-11) | new file | what moved |
|---|---|---|
| `test/insert/step1-2/splitThrough.test.ts` 1 – 317: describes "the split (§2.2 rule 3, §3.3)", "the endpoint rule and the refusals (§3.6 step 2; §3.3)", "rows and the anchor allocation (§3.4 splitThrough’s row; §3.3 rule 2)" | `splitThrough.test.ts` | unchanged cases and titles; its helpers `pos`, `edgeNear`, `rowsText` moved verbatim to `support.ts`; a new describe "the exported helpers: footOnSegment, nearerVertex, carriesRow (C-0321)" added |
| `splitThrough.test.ts` 319 – 491: "a split at a table’s doubling (N-53 (1))" (the four P1 pins, the doubling property, the tiny-mode sentinel) | `growth.test.ts` | whole describe, its helpers `sized`, `ring`, `splitAndRead`, `everyFaceWalks`, `atDefaultSizes` with it; `declaredSpec` moved verbatim to `support.ts`; the sentinel stays the describe's last case |
| `splitThrough.test.ts` 493 – 652: "a split keeps clearance at its own ends (C-0279 (4); C-0284)" | `placement.test.ts` (its end) | whole describe and `nearFrame`; `halfEdge` and `callbackSpec` moved verbatim to `support.ts` |
| `splitThrough.test.ts` 654 – 850: "N-55 (5): splitThrough on a closed transaction throws …", "N-11: splitThrough’s closed throw precedes …", "N-12: attractVertex, attractRun, applyAttraction and applySplitPlan on a closed transaction throw …" | `closed.test.ts` | whole describes with `staleSplitOverlay`, `throwsClosed`, `CLOSED`, `OFF_LATTICE` |
| `support.ts` | `support.ts` | gains `pos`, `edgeNear`, `halfEdge`, `rowsText`, `declaredSpec` and `callbackSpec`, moved verbatim. `generator` / `intIn` stay local, because `test/arena/support.ts` exports no `rng` / `intIn` on this tree (T-support-1 is R14's; note N-c1-3) |
| `placement.test.ts` | `placement.test.ts` | the C-0284 describe above; a new describe "the rule’s exported parts: the nearest point, the candidate order, the rotation slot (C-0321)"; `nearestLattice` (line 27 before) stays the test's own oracle of `nearestLatticePoint` (W-3, plan §3.1 (c)) |
| `attract.test.ts`, `classes.test.ts` | the same files | one new describe ("nearestRoutePiece: step 2’s edge candidate over one query’s edges (C-0321)") and one new case ("cloneWarnings copies a list …") |
| `bfuzz.test.ts`, `decimate.test.ts`, `source.test.ts` | the same files, byte-unchanged | nothing |

Every earlier `describe` / `it` title stands: 132 titles before, 144 after, none removed. The folder is 9 files and 132
tests in each of the `kernel` and `kernel-tiny` projects (before: 7 files, 123 tests).

### Mutant map: the earlier rounds' mutants → the case that kills them now

The map gives each mutant by name and the case that kills it in this round. "Re-killed" means it was re-run in this
round's mirror (PLAT_CROSSING_CASES=20000, `--maxWorkers=1`, `--bail=1`, the folder, or the file named) and went red.

| mutant (check) | killing case now | re-killed |
|---|---|---|
| K01, K01b, D1, D2, F3 (`checks/M0-a-04.md`) | `decimate.test.ts`: "a closed chain of two distinct points is one edge both ways …", the B-FUZZ decimate | K01 yes |
| K03, K05, K07, K28, F1e | `attract.test.ts`: "a foot exactly as far from both ends of the edge (25 cm each) …", "ties to the smaller lattice position …", "two targets 25.5 cm apart …", "a split charges no insert.points …", the thin wedge's "no candidate qualifies …" | K03, K05, K28, F1e yes |
| K04 | `splitThrough.test.ts`: "a foot exactly as far from both ends (25 cm each) … whichever way the edge is named" (`SLANT`, both half-edges); the one `nearerVertex` body is splitThrough.ts's | yes |
| K06, K08, F1a, F1b, F1c (F1f survives, as in round 1) | `placement.test.ts`: "(ii) for a crossing …", "(iii) a vertex nearer the foot … a thin triangle …", "the nearest of the four lattice points …", "no point qualifies on a 49 cm edge …"; and the new pins on `placementCandidates` and `nearestLatticePoint` | K06, K08 (by their own cases, without `--bail`), F1a – F1c yes |
| K10 | `splitThrough.test.ts`: "an L2 batch on an L1 edge: a Steiner vertex …" | yes |
| s1 MA, MB, MD, ME, MF, MG; s7 MQ17 (a table captured before an allocation) | `growth.test.ts`: the four P1 pins and the doubling property | the class (T captured before `allocVertex`) yes, on "P1: the pair table full …" |
| s2 K01 – K08, K10 – K12 (C-0284's precheck and per-candidate test; K09 survives, N-10), s7 M9 | `placement.test.ts` (C-0284 describe): "a shallow corner at the frame …", "a run with a finer vertex …", "the one-ring exemption that stays …", the seeds 6 / 34 / 40; `bfuzz.test.ts` near-frame | M9 (the test disabled) and s2 K07 (no precheck) yes |
| s3 MA1 – MA6, s4 M1 – M17 (the closed check) | `closed.test.ts`: N-55 (5), N-11, N-12 describes; `source.test.ts`'s scan | MA4 (the check after the plan) yes, on `closed.test.ts` alone |
| s3 MB1 – MB6 (the P1 pins under the tiny mode) | `growth.test.ts` under `kernel-tiny` | MB1 (`atDefaultSizes` a pass-through) yes |
| this round's own: R1 (`carriesRow` reads the wrong vertex), R2 (`footOnSegment` unclamped), W1 / W2 (`inSweptWedge`'s overlap and no-turn rules), G1 (the nearest tried twice), G2 (reach exclusive), G3 (every candidate called nearest), P1 (`nearestRoutePiece`'s tie `<=`), CW (`cloneWarnings` shares `at`) | the new pins named in the map above; G3 also on "(ii): the nearest point 24 cm …", P1 on "two edges equally near …" | all red |

### Notes (not failing lines)

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-c1-1 | **I-4: `nearestRoutePiece` is planAttraction's comparison, not insertChain's.** Both loops read the same level-n route pieces (`routePieces(routeRun(h), n)`, the piece whose `edge` is the query's sub-edge) from one query box ±attractCm. They take the same interior test (`0 < dot < |ab|²`) and the same o² ≤ attractCm² · \|ab\|² cut. They differ in two ways. (1) planAttraction ranks by the rounded quotient `ratio(o², |ab|², 'area')` with a strict `<`. insertChain's `nearestPiece` ranks by the cross-multiplied `o² · bestL2 < bestO2 · l2`. The two can disagree when two quotients round to one double while the exact ones differ, and when the products pass 2⁵³ (long edges far out). (2) planAttraction's query also asks for vertices, under the one `insert.attractQueries` charge. So the export takes the caller's query answer, `nearestRoutePiece(p, edges, pt, level)`, and reads no index and charges nothing. It does not take the plan's `(tx, pt, level)`. insertChain is untouched (R3). | R3 decides: adopt `nearestRoutePiece` (a possible rare shift of insertChain's landings, so the registers must replay) or keep its own comparison. A shift is the session's call (J263 Q2). | R3 (M0-a-05) |
| N-c1-2 | **I-3 (J263 Q2, enumerator only): `placementCandidates` is placePoint's enumeration, not placeOnRun's.** `placeOnRun` (crossings.ts) differs in three ways. (a) It has no nearest-of-four first try: its band includes that point at its distance rank. (b) It applies no (i) pre-filter, so band points outside the hot pixel are charged and refused by `qualifies`. (c) It has an `admit` filter. Adopting the generator as it is would change `insert.placementCandidates` counts and, through E_WORK_LIMIT, possibly outcomes. The plan's `bandCandidates` name is `placementCandidates` here, because the kernel-boundary lint refuses the town noun "band" in a kernel identifier. | R3 parameterises the enumerator (nearest-first and the (i) pre-filter as options) or keeps its loop. W-4 (warp) likewise. | R3, R10 |
| N-c1-3 | **T-step1-2 (b): no shared generator yet.** `test/arena/support.ts` exports no `rng` / `intIn` on this tree (its mulberry32 is private to `permutation`), so `step1-2/support.ts` keeps its own `generator` / `intIn`, byte-identical constants. | R14 (T-support-1) exports one generator and re-points this folder. | R14 |

### Closing check of R2 (lane `check/M0-a-04-consolidate-close-1`, 2026-10-11; verdict `checks/M0-a-04-c1.md`, PASS)

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-c2-1 | **A parity case that R3 will make vacuous.** `splitThrough.test.ts` "footOnSegment and nearerVertex answer as stretch.ts’s copies on random lattice inputs, ties and the clamp included" checks splitThrough.ts's originals against stretch.ts's copies over 20 000 random inputs. Once R3 makes `stretch.ts` re-export the originals (I-1), that random part compares a function with itself. The explicit pins after it (the SLANT tie both ways round; `/^insert: an edge spans at least minEdge$/`) still hold the rule, and mutants K04 and FS1 are red on them today. | R3 keeps the case meaningful: compare against an independent oracle in `step1-2/support.ts` (for example an exact BigInt foot and squared distances), or narrow the case to the explicit pins and say so in its title's describe. | R3 (M0-a-05) |
| N-c2-2 | **The plan still names `bandCandidates`.** The enumerator is `placementCandidates` (C-0321 (3)), because `tools/lint/kernel-boundary.mjs:29` refuses the town noun `band` in a kernel identifier. `kernel-plan.md` §1.1 I-3 and §1.9 W-4 still say `bandCandidates`. Its order is placePoint's: the nearest of the four lattice points FIRST, then the hot-pixel band within `reach` with that point left out. `placeOnRun` ranks that point inside the band (N-c1-2 (a)), and warp's `placeOnRoute` has to be diffed the same way before adopting it. | The session amends the plan's two names. R3 and R10 adopt `placementCandidates` only where the order matches, or show the shift and take the session's ruling (J263 Q2). | R3 (M0-a-05), R10 (M0-a-13) |
| N-c2-3 | **One ordinal rule held only by the B-FUZZ.** Mutant CR2 makes `splitThrough`'s private `carries` read the key with ordinal 0 whatever the row's ordinal is. It is red only on the B-FUZZ splitThrough property's anchor-count oracle at the PR size (1 of 132). No named unit case holds it. | Add a unit pin: two anchor rows of one entity with distinct explicit ordinals onto one existing vertex. Both are added, and only a repeated ordinal throws `/already carries/`. | M4 |

---

## Hardening round S5 (lane `build/M0-a-04-fix-s5`, 2026-10-14; the builder's row-by-row outcome)

The session opened this round as M0-a-04's hardening round (J237 (2); the inventory `checks/hardening-inventory.md`,
lane `session/hardening-inventory-1`, J355) on six FIX-NOW rows — M0-a-04:16 N-6, :27 N-10, :45 N-13, :113 N-c2-1, :115
N-c2-3 and M0-a-05:177 N-c2-6 — and the queue row L1 (`docs/M0-FIX-QUEUE.md`). Each source note was read whole. The row is
C-0373. One source line changes (`splitThrough.ts` `carriesRow`, one assertion); the rest is tests.

**Behaviour.** No committed output moves and no exported name changes: `insert/index.ts` and the barrel are untouched;
`carriesRow`'s signature is unchanged. Its one new assertion fires only on a role set that ends without an element mark,
which no valid arena holds. **Refusal census (J264, N-58)** — the item's registered families, the B-FUZZ properties and
decimate's random-chain property, counted by a mirror-only instrumented copy of `bfuzz.test.ts` and `decimate.test.ts` at
`PLAT_FUZZ_SEED=5`, the PR size, before (the tree as the round found it) and after (the round's code): attractVertex
0 of 10 000; splitThrough `E_LEVEL` 2 244 of 19 853 ops; near-frame splits `E_LEVEL` 119 of 63 435; placePoint 0 of
10 000; decimate `E_BELOW_MIN_EDGE` 1 372 and `E_DEGENERATE` 1 364. The two counts files are byte-identical: **the census
did not move**. Every refusal is the class the property names: `E_LEVEL` is a split of an edge finer than the batch or a
landing on a vertex finer than it (UNLAWFUL for the batch's level, §3.3 one level per transaction; the promotion is
candidate (b), M0-a-05's — REFUSE, the layer offering the alternative being insertChain's promotion); decimate's are a
chain of fewer than two distinct points (UNLAWFUL, the class code of §3.6 *Chain classes* — REFUSE, the caller's stroke
being degenerate). No lawful-input refusal was met.

| row | outcome | what changed | pin and its mutant (red with the fault, green without) |
|---|---|---|---|
| N-6 (M0-a-04:16) | **pinned** | `support.ts` gains `WEDGE_S` — the note's fixture: attract.test.ts's thin wedge with an L2 Steiner vertex S = (181, 3 234) on the long L1 edge, 0.42 cm off its line (valid by `problems()`). `attract.test.ts` (thin-wedge describe): "N-6: on a run with a finer vertex the fallback lands on the nearer endpoint of the sub-edge …" — at L2 – L4 `attractVertex((314, 3 190))` lands on S with W_PLACED at S and W_ATTRACTED at the input, nothing written; at L1 `E_LEVEL`, nothing written. `placement.test.ts` ("the rule, test by test"): "N-6: a run with a finer vertex beside a thin wedge …" — `placePoint` from all four half-edges of the run answers `endpoint` S, W_PLACED at S, more than 40 candidates tried | **F1f** (the fallback takes the nearer of the run's ends `V[0]`, `V[k]`): red on both new cases (`Tests 2 failed | 47 passed`); the pre-round folder stays green under it (`Tests 132 passed (132)`), as the note found |
| N-10 (M0-a-04:27) | **pinned** | `placement.test.ts` (C-0284 describe): "N-10: the rule’s boundary — P exactly minEdge (25 cm) inside the frame …" — `nearFrame(25)`: the oracle and `splitEndsBreachClearance` (both ways) false, `splitThrough` at (2 966, 3 986) both ways places a vertex, §3.10 holds; `nearFrame(24)`: true, the split falls back onto P with W_PLACED at (2 912, 3 976), nothing written | **K09** (`MIN_EDGE + 1` in `splitEndsBreachClearance`): red on the new case; the pre-round folder green under it (132/132) |
| N-13 (M0-a-04:45) | **fixed and pinned** | `source.test.ts`'s closed-check audit reads structure, not one layout: a lexer (comments dropped, literals opaque), every function declaration and function-valued `const` (arrow or function expression) exported directly or through a local `export { … }` list, the parameter list read with balanced brackets, the first parameter's type text tested for `InsertTx` (any name, any wrapping, `Readonly<InsertTx>`, `InsertTx \| null`), the block body's first statement compared with whitespace outside literals removed and the parameter's own name (a wrapped check counts). The TypeScript compiler API was not used: `typescript` is no dependency of `@plat/kernel` and adding one is outside the owns. New case "N-13: the scan sees an exported writer in any layout …" with a planted source (the checker's `zzWriter` multi-line and `zzWriter2` with `t`, an expression arrow, a block arrow with an object return type, a function expression, a generic, an `export { zzLocal as zzListed }`, a wrapped checked writer; three decoys in a line comment, a block comment and a string) | **SOLD** (the scanner replaced by the old regex): red on the planted case. **PLANT** (the checker's probe: `zzWriter` wrapped and `zzWriter2(t: InsertTx)` appended to `attractVertex.ts` in the mirror): red on the audit case ("each exported function taking an InsertTx …"); the pre-round `source.test.ts` stays green under it (132/132), as the note found |
| N-c2-1 (M0-a-04:113) | **fixed and pinned** | `splitThrough.test.ts`: the parity case against stretch.ts's copies (vacuous since R3 made `stretch.ts:69` re-export the originals) is now "footOnSegment and nearerVertex answer as an exact BigInt oracle on random lattice inputs, ties and the clamp included (N-c2-1: stretch.ts re-exports them)" — the same 20 000 random inputs; footOnSegment's clamp decided exactly (`num ≤ 0` → a itself, `num ≥ den` → b itself, BigInt on doubled coordinates) and the interior within 10⁻⁹ cm of a + num · u ÷ den; nearerVertex against exact squared distances, ties y then x; the branch counts asserted (> 1 000 clamped, > 1 000 inside, > 100 exact ties); the identity `stretchFoot === footOnSegment`, `stretchNearer === nearerVertex` pinned; the explicit SLANT and minEdge pins kept. The case's title changes (it named the comparison it no longer makes) | **FC** (footOnSegment's upper clamp removed) and **NV2** (nearerVertex's x tie reversed): each red on the new case; each survives the pre-round folder (132/132) |
| N-c2-3 (M0-a-04:115) | **pinned** | `splitThrough.test.ts` (rows describe): "N-c2-3: two anchor rows of one entity with distinct explicit ordinals onto one existing vertex …" — ordinals [0, 1], [1, 0] and [3, 4] onto (500, 500): both rows added, read in key order; each repeated ordinal throws `^insert: the vertex at \(500, 500\) already carries \(anchor, district:7, <o>\)$`, nothing written | **CR2** (`carries` reads ordinal 0): red on the new case; on the pre-round folder only the B-FUZZ splitThrough property catches it (`Tests 1 failed | 131 passed`), as the note says; the pre-round `splitThrough.test.ts` alone stays green |
| N-c2-6 (M0-a-05:177) | **fixed and pinned** | `splitThrough.ts` `carriesRow`: after the walk, `check(e <= -2, 'a role set has no element mark')`, as `rowElement` asserts it; its doc comment says so. Message text new and pinned verbatim: `insert: a role set has no element mark`. Inside an op (insertChain's knot loop) an `insert:` assertion is refused `E_INVARIANT`, as `rowElement`'s `arena:` one was before R3. `splitThrough.test.ts` (helpers describe): "N-c2-6 (b): carriesRow asserts each row’s set ends at an element mark …" — a row whose set link is −1 (a free slot's) throws in `rowElement` and in `carriesRow` (for the holding vertex and another), a key with no row answers false | **CM** (the new assertion removed — the pre-round code): red on the new case; the pre-round folder green under it (132/132) |
| L1 (queue) | **reported** | Making `placeAcross` one call needs `crossings.ts` (M0-a-05's) and an `exempt` parameter on `placePoint`, an exported interface of the item (M0-work.json lists it) — an API change, so the session's (hardening rule (3)). And it is not a refactor: `placeOnRun` differs from `placePoint` in its candidate order, its (i) pre-filter, its `admit` and `passOver` (N-c1-2; R3 kept its own loop for that reason, crossings.ts:268 – 271), so one call would move `insert.placementCandidates` counts and, through E_WORK_LIMIT, possibly outcomes | none (nothing built) |

**Self-check (J183)** in the mirror `scratchpad/waves/selfcheck-build-M0-a-04-fix-s5` (isolation proved: no link into the
tree; `@plat/kernel` under testkit resolves inside the mirror), `PLAT_CROSSING_CASES=20000`, `--maxWorkers=1`. Base: the
round's folder 9 files 138/138. Each mutant on the folder with `--bail=1`: F1f, K09, SOLD, PLANT, FC, NV2, CR2, CM — 8 of 8
red, each on its row's new case. The same mutants (SOLD excepted, a mutant of the new scanner itself) on a copy of the
pre-round test folder (its four changed files from before the round) without `--bail`: 6 green 132/132, CR2 red on the
B-FUZZ only. Each mutated file restored from the tree and `cmp`-checked.

**Gates** (W = 1 throughout, from `tools/test_budget.py`): `install --frozen-lockfile` 0; `lint` 0 (eslint 1 140 files,
probe-red ok, 9 whole-tree checks); `build` 0; NEAR: the step1-2 folder at full strength in `kernel` and `kernel-tiny`,
18 files 276/276 (138 each; before the round 132 each — the six new cases, N-c2-1's case changed in place, no title of
another case changed); RELATED@1000 over `packages/kernel/src/insert/splitThrough.ts`: 438 files, 5 681/5 681 green, exit 0 (01:10 – 04:07, 1 worker; neither known foreign red — bench fusion/hausdorff N-8, testkit edge/standing seed 1595424233 — appeared).

### Closing check of S5 (lane `check/M0-a-04-close-s5`, 2026-10-14; verdict `checks/M0-a-04-s5.md`, PASS)

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-c5-1 | **F1g survives: WEDGE_S cannot tell the sub-edge the exact position falls on from the next one.** Mutant F1g makes `placePoint`'s fallback take sub-edge `j + 1` (clamped to the run) instead of `j`. For both N-6 cases' input (314, 3 190), S is the nearer end of either sub-edge, so F1g passes `attract.test.ts` + `placement.test.ts` (`Tests 49 passed (49)`) and the step1-2 folder (`Tests 138 passed (138)`). The code is right (CONFIRMED by the seat's probe, `placePoint` from `he[8]` at L2 along WEDGE_S's run): 600 fallbacks, 370 of them land on (723, 3 092) — the nearer end of the first sub-edge, for an exact position near its start — where F1g answers S each time; a variant with a second finer vertex differs on 375 of 745. F1f (the note's mutant) is red on both N-6 cases, so N-6 holds; this is a further hardening test, not a fail. | Add one WEDGE_S case whose exact position lies on the first sub-edge nearer its start: the fallback lands on (723, 3 092), not S. | M4 |
| N-c5-2 | **CM3 survives: no case holds the assertion's boundary.** Mutant CM3 writes `e < -2` for the round's `check(e <= -2, …)` in `carriesRow`. It would throw on a valid row whose element is vertex slot 0 (mark −2). No step1-2 case puts a role row on vertex slot 0, so CM3 passes `splitThrough.test.ts` (18/18) and the folder (138/138). The tree's bound is `rowElement`'s own (`arena/rows.ts:166`, `n <= -2`), so the code is right. | Add a pin: a row on vertex slot 0 answers `carriesRow` true and does not throw. | M4 |
| N-c5-3 | **N-13's structural scanner misses contrived shapes.** The seat's probe on planted text (not the sources): a `const` typed by a function type whose arrow's parameters are untyped, a `this` pseudo-parameter before the `InsertTx` one, a type alias of `InsertTx`, a parenthesised arrow, an anonymous `export default function`, an object-literal method, and code after a regex literal that holds a quote (the lexer reads the quote as a string). None of these shapes occurs in the five sources (no regex literal there; every exported writer is a plain declaration). These are deliberate-writer escapes (N-45). | Parse with the TypeScript compiler when a dev dependency allows it, or extend the scanner and add each shape to the planted negative control. | M4 |
| N-c5-4 | **The round's census record misstates one family.** C-0373 and the S5 section give attractVertex "0 of 10 000" at `PLAT_FUZZ_SEED=5`. The seat's own instrumented copy of `bfuzz.test.ts` counts `E_LEVEL` 459 of 10 000 at seed 5 (415 at seed 11), before and after alike (byte-identical counts files). The other four figures equal the seat's exactly (split 2 244 / 19 853, near-frame 119 / 63 435, placePoint 0 / 10 000, decimate 1 372 + 1 364). The class is the one the S5 section already names for `E_LEVEL` (a landing on a vertex finer than the batch: UNLAWFUL for the batch's level, §3.3; REFUSE, insertChain's promotion the alternative). Before equals after, so the J264 bar holds. | The session corrects the figure wherever the census is carried forward (C-0373's census sentence, the S5 section). | M0 (record) |

## Hardening round S6 (lane `build/M0-a-04-fix-s6`, 2026-11-10; the builder's row-by-row outcome)

The session opened this round as M0-a-04's hardening round S6 (J237 (2), J238, J567; the second re-triage's entry
'M0-a-04', class COMPOUNDS, ratified at J722, its rulings J733) on the three rows it found still open after S5's landing:
N-c5-1, N-c5-2 and N-c5-4 of the section "Closing check of S5" above (this file, lines 165, 166 and 168, each read whole).
It is leg 1 of a merged round (J443; then M0-a-13 S2 on the same tree; the two items share no file). Two rows are pins
only and one is a text row. The row is C-0486. **No source line changes**: the five `src/insert/` files of the item are
byte-identical to the base record (`landed/M0-a-04.json` of `session/a06-s8-lenders-1`, every sha256 equal); the round
adds two test cases. No export, message text or committed output moves.

**Refusal census (J264, N-58)** — the item's registered families (the four B-FUZZ properties of `bfuzz.test.ts` and
decimate's random-chain property), counted by mirror-only instrumented copies of `bfuzz.test.ts` and `decimate.test.ts`
(a counter at each result, the copies deleted after), run from the mirror's root under `--project kernel` at the PR size
(PLAT_FUZZ_RUNS unset, 10⁴). `PLAT_FUZZ_SEED=5`: attractVertex `E_LEVEL` **459 of 10 000**; splitThrough `E_LEVEL` 2 244
of 19 853 ops; near-frame splits `E_LEVEL` 119 of 63 435; placePoint 0 of 10 000; decimate `E_BELOW_MIN_EDGE` 1 372 and
`E_DEGENERATE` 1 364. `PLAT_FUZZ_SEED=11`: 415 / 10 000; 2 146 / 19 684; 147 / 62 873; 0 / 10 000; 1 343 and 1 367.
Before = after: the round changes no source, so the code the census runs is the code the round found (the seed-5 figures
equal the closing check of S5's own count exactly, N-c5-4). Classes as S5 names them: `E_LEVEL` is a split of an edge
finer than the batch or a landing on a vertex finer than it (UNLAWFUL for the batch's level, §3.3; REFUSE, the alternative
insertChain's promotion, candidate (b), M0-a-05's); decimate's are a chain of fewer than two distinct points (UNLAWFUL;
REFUSE, the caller's stroke). No lawful-input refusal was met.

| row | outcome | what changed | pin and its mutant (red with the fault, green without) |
|---|---|---|---|
| N-c5-1 (F1g) | **pinned** | `placement.test.ts` ("the rule, test by test"): "N-c5-1: on the same run, an exact position on the first sub-edge nearer its start — the fallback is that sub-edge’s near end (723, 3 092), not S, the nearer end of the next sub-edge". WEDGE_S, the exact position the foot of (626, 3 117) on the run's own-level route: on the sub-edge (723, 3 092)–S, ≈ 100 cm from (723, 3 092) and ≈ 460 cm from S (both asserted); `placePoint` from all four half-edges of the run answers `endpoint` (723, 3 092) (spec vertex 6), W_PLACED at (723, 3 092), more than 40 candidates tried. The seat's probe (mirror only) walked the exact position along the run every 2 cm: 0 – 280 cm fall back on (723, 3 092), 282 – 450 cm on S, 452 – 460 cm (the probe’s end) a placed point (262, 3 213) — the first sub-edge (560 cm) splits at its midpoint between its two ends, as the note's 370-of-600 found | **F1g** (`fallback` takes `Math.min(k - 1, subAt(…) + 1)`, the next sub-edge): red on the new case (`expected { kind: 'endpoint', vertex: 8, … } to match object { kind: 'endpoint', vertex: 6 }`; folder with `--bail=1`: `Tests 1 failed | 16 passed (25)`); the folder without the round's two cases stays green under it (`-t '^(?!.*N-c5-)'`, `--project kernel`: `Tests 138 passed | 2 skipped (140)`), as the note found |
| N-c5-2 (CM3) | **pinned** | `splitThrough.test.ts` (helpers describe): "N-c5-2: a row on vertex slot 0 (its element mark −2, the assertion’s boundary) — carriesRow answers true and does not throw". QUARTERS in the default order (`b.v[0] === 0` asserted, the corner (0, 0)); `splitThrough` at L2 on (0, 0)–(250, 0) with pt(10, 5) lands on slot 0 with an anchor row (its foot 10 cm from (0, 0), §3.6 step 2); the row's set link is ≤ −2 and `rowElement` reads 0; `carriesRow(p, 0, …)` is true, false for vertex 1; a repeat of the key on slot 0 throws the pinned `already carries` text, nothing written. The row goes through `splitThrough`, which stores through the write door (`arena/write.ts`) as the file does | **CM3** (`check(e < -2, …)`): red on the new case (`Error: insert: a role set has no element mark`; folder with `--bail=1`: `Tests 1 failed | 70 passed (71)`); the folder without the round's two cases stays green under it (`Tests 138 passed | 2 skipped (140)`), as the note found |
| N-c5-4 (record) | **fixed (text)** | C-0373's census sentence and the S5 section above gave attractVertex "0 of 10 000" at seed 5; the figure is **`E_LEVEL` 459 of 10 000** (415 at seed 11), re-measured here (above) and equal to the closing check of S5's count. C-0486 restates it; C-0373 and the S5 section stay as written (append-only; C-0486 names the sentence it corrects). The J264 bar of S5 held (before = after there too) and the class is the one S5 names for `E_LEVEL` | none: a text row (the deliverable is C-0486 and this section; the re-measured census above is its evidence) |

**Self-check (J183)** in the mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-a-04-fix-s6/plat` (a `cp -a` of the
tree with node_modules; isolation proved before the first mutant: `find … -type l -lname '/home/user/maps-architecture*'`
printed nothing, and `realpath` of `packages/testkit/node_modules/@plat/kernel` lies in the mirror). Each mutant run from
the mirror's root, `vitest run --maxWorkers=1 --bail=1 packages/kernel/test/insert/step1-2/` (both projects, kernel and
kernel-tiny): F1g and CM3, 2 of 2 red, each on its row's new case only; each mutated file restored from the tree and
`cmp -s`-checked, the mirror's `src/` and `test/` `diff -rq`-equal to the tree after. (A first pass run from
`packages/kernel` without the root config — fast-check at its own default of 100 runs — gave the same two reds; it is not
the record.) The mirror was deleted after.

**Gates** (W = 1 throughout, from `tools/test_budget.py`; in the tree): `install --frozen-lockfile` 0; `lint` 0 (`eslint
1283 files, 0 errors, 0 warnings`, `lint: probe-red ok`, 9 whole-tree checks); `build` 0; NEAR: the step1-2 folder at full
strength in `kernel` and `kernel-tiny`, 18 files 280/280 (140 each; before the round 138 each — the two new cases, no
other case changed); RELATED@1000 over `packages/kernel/src/insert/{placement,splitThrough}.ts` (the sources the two pins
hold; the round changes no source, so the selection is the item's own reach): 522 files, 7 172 tests — 518 files and
7 166 tests green, **6 reds, all foreign**: `kernel/test/arr/bands/closing.test.ts` ×2, `dryrun.test.ts` 'draws 389 and
1109', `hardening-s15.test.ts` B-NEST, `restage.test.ts` N1 and N2 — the six of M0-a-06 S8's closing check (N-s8c-3,
`checks/M0-a-06-s8.md`), red there on the base mirror and the tree with identical messages; no test of this item and no
file this round changed lies on their path (the round changed only two test files of its own folder). Seed 68665121
(`PLAT_FUZZ_SEED` replays it), 00:38 – 03:16, 9 456 s, 1 worker (the run's `timeout` wrapper was removed at 02:00 and the
run waited on by its PID, so it was never stopped; its log carries the wrapper's stray "exit 137" line mid-run). Neither
J176 bench file, nor bench fusion/hausdorff or ladder-coverage/entry, nor testkit edge/standing was red.

### Closing check of S6 (lane `check/M0-a-04-close-s6`, 2026-11-10; verdict `checks/M0-a-04-s6.md`)

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-c6-1 | **F1g2 survives: the mirror image of N-c5-1 — no case tells the sub-edge the exact position falls on from the PREVIOUS one.** The seat's mutant F1g2 makes `placePoint`'s fallback take sub-edge `j − 1` (clamped to the run: `Math.max(0, subAt(…) − 1)`) instead of `j`. Both WEDGE_S positions (N-6's and N-c5-1's) fall on the run's first sub-edge (the run's handle end is the corner (723, 3 092)), where the clamp hides the fault, so F1g2 passes the step1-2 folder at full strength (`Test Files 18 passed (18)`, `Tests 280 passed (280)`; not tried against RELATED). It is not equivalent: on WEDGE_S reflected in y (y → 4 000 − y: frame [0, 4 000]², chord (897, 0) → (287, 786) → (723, 908) → (0, 718), S = (181, 766) at L2 with `steiner \| split`, frame edges 0–4, 4–1, 1–2, 2–3, 3–7, 7–0) the run's handle end is (0, 718) and S–(723, 908) is its second sub-edge; for the foot of (626, 883) on the route (723, 908) → (0, 718) the tree answers `endpoint` (723, 908), W_PLACED there, more than 40 candidates tried, from each of the run's four half-edges (the seat's probe, green on the tree's code), and F1g2 answers S (`expected { kind: 'endpoint', vertex: 8, … } to match object { kind: 'endpoint', vertex: 6 }`); F1g is green on that case (its clamp), as F1g2 is on N-c5-1's. The code is right (CONFIRMED); N-c5-1's pin kills the mutant its row names (F1g red on that case only), so the row holds — this is a further hardening test, not a fail. | Add the reflected-wedge case beside N-c5-1 (a `WEDGE_M` spec in `support.ts`, or the case built in place): the fallback lands on (723, 908), not S. With N-c5-1 the pair holds `j` against both neighbours whichever end the handle is on. | M4 |
| N-c6-2 | **RELATED@1000's seven reds are foreign (a note for the session, TEST SCOPE (3)).** `PLAT_FUZZ_RUNS=1000 vitest related --run --maxWorkers=1` over `packages/kernel/src/insert/{placement,splitThrough}.ts` in the seat's mirror (run seed 1253035117, 2026-11-10 03:37Z – 06:15Z, 9 489 s): 522 files (517 passed), 7 172 tests (7 165 passed). The item's own 12 entries (six step1-2 files × kernel and kernel-tiny, 192 tests) are green. The reds: a-09's `kernel/test/arr/bands` six — `closing.test.ts` ×2, `dryrun.test.ts` 'draws 389 and 1109', `hardening-s15.test.ts` B-NEST, `restage.test.ts` N1 and N2 — the six of M0-a-06 N-s8c-3 (fixed cases of seed 20261011; red there on the base before this round), red again when the four files are replayed alone in the tree (`Tests 6 failed \| 30 passed (36)`); and bench `test/ladder-coverage/entry.test.ts`'s summary-path assertion, the mirror path's artefact (green alone in the tree, 6/6). The round changed no source and no file another test imports, so none is the item's. | The session's, as N-s8c-3 already routes them: a-09's round owns the bands six; the bench red needs nothing. Replay: `PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=1253035117 corepack pnpm exec vitest run packages/kernel/test/arr/bands/{closing,dryrun,hardening-s15,restage}.test.ts`. | the owning item's round (M0) |

## Hardening round S7 (lane `build/M0-a-04-fix-s7`, 2026-11-12; the builder's row-by-row outcome)

The session opened this round as M0-a-04's hardening round S7 (J237 (2), J238, J567; queue row Q179 (a), J764) on the one
row the closing check of S6 wrote above: N-c6-1 (this file, the section "Closing check of S6", read whole). It is leg 1 of
a merged round (J443; then M0-a-13 S3 and M0-c-01 S6 on the same tree; the three items share no file). The row is a pin
only; its choices row is C-0513. **No source line changes**: the five `src/insert/` files of the item are byte-identical
to the S6 record `landed/M0-a-04.json` (SHA-256 compared for each, all equal), so no output moves, no golden or digest
moves, and no export of a folder index or the barrel is added, removed or renamed (J263 Q1). `support.ts` (a test helper
of the item's folder, no index) gains the fixture `WEDGE_M`.

**Refusal census (J264, N-58)** — before = after by construction: the round changes no source, and the census's code is
the S6 record's byte for byte, so the S6 figures (C-0486) stand as this round's both before and after: `PLAT_FUZZ_SEED=5`,
the PR size — attractVertex `E_LEVEL` 459 of 10 000; splitThrough `E_LEVEL` 2 244 of 19 853; near-frame `E_LEVEL` 119 of
63 435; placePoint 0 of 10 000; decimate `E_BELOW_MIN_EDGE` 1 372 and `E_DEGENERATE` 1 364 (seed 11: 415, 2 146 / 19 684,
147 / 62 873, 0, 1 343 + 1 367). Not re-executed in this seat (PLAUSIBLE, by the hash identity above; the closing check
re-measures). Classes as S5 and S6 name them: `E_LEVEL` UNLAWFUL for the batch's level (§3.3), REFUSE, the alternative
insertChain's promotion (candidate (b), M0-a-05's); decimate's a chain of fewer than two distinct points, UNLAWFUL, REFUSE,
the caller's stroke. No lawful-input refusal was met. The new case is a fixed fixture and refuses nothing.

| row | outcome | what changed | pin and its mutant (red with the fault, green without) |
|---|---|---|---|
| N-c6-1 (F1g2) | **pinned** | `support.ts`: `WEDGE_M`, WEDGE_S reflected in y (y → 4 000 − y; frame [0, 4 000]², chord (897, 0) → (287, 786) → (723, 908) → (0, 718), S = (181, 766) at L2 with `steiner \| split`, frame edges 0–4, 4–1, 1–2, 2–3, 3–7, 7–0; WEDGE_S's numbering). `placement.test.ts` ("the rule, test by test", beside N-c5-1): "N-c6-1: WEDGE_S reflected in y, the handle end now (0, 718) — an exact position on the run’s SECOND sub-edge falls back onto that sub-edge’s near end (723, 908), not S, the nearer end of the sub-edge before it". The case asserts the run's order from each of its four half-edges (`routeRun`: origins (0, 718), S, far end (723, 908) — so the position's sub-edge S–(723, 908) is index 1, the neighbour j − 1 is (0, 718)–S), that the foot of (626, 883) on the route (723, 908) → (0, 718) lies < 101 cm from (723, 908) and > 450 cm from S, and that `placePoint` from each of the four half-edges answers `endpoint` (723, 908) (spec vertex 6), W_PLACED there, more than 40 candidates tried — the note's witness re-derived and confirmed on the tree (green: `--project kernel` placement.test.ts `Tests 26 passed (26)`) | **F1g2** (`fallback`'s `const j = Math.max(0, subAt(Math.max(0, Math.min(len2, tE))) - 1);`, the sub-edge before): red on the new case only — `placement.test.ts` both projects `Tests 2 failed \| 50 passed (52)`, the two reds N-c6-1 in `kernel` and `kernel-tiny`, `AssertionError: expected { kind: 'endpoint', vertex: 8, …(1) } to match object { kind: 'endpoint', vertex: 6 }`; N-c5-1 green under it; the folder with `--bail=1`: exit 1, `Test Files 1 failed (18)`, `Tests 1 failed \| 17 passed (26)`, the red N-c6-1. **F1g** (S6's: `const j = Math.min(k - 1, subAt(…) + 1);`, the sub-edge after): red on N-c5-1 only — `Tests 2 failed \| 50 passed (52)`, the two reds N-c5-1 in both projects, the same assertion message; N-c6-1 green under it (on WEDGE_M the position's sub-edge is the run's last, where the clamp at k − 1 hides j + 1); the folder with `--bail=1`: exit 1, `Tests 1 failed \| 16 passed (26)`. So the two cases hold the two neighbours of the right sub-edge, whichever end the handle is on |

**Self-check (J183)** in the mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-a-04-fix-s7/plat` (a `cp -a` of the
tree with node_modules; isolation proved before the first mutant: `find … -type l -lname '/home/user/maps-architecture*'`
printed nothing, and `realpath` of `packages/testkit/node_modules/@plat/kernel` lies in the mirror). Each mutant run from
the mirror's root, `vitest run --maxWorkers=1` over `placement.test.ts` (both projects) and then `--bail=1` over
`packages/kernel/test/insert/step1-2/` (B-FUZZ included): F1g2 and F1g, 2 of 2 red, each on its own case only (above). Each
mutated file restored from the tree and `cmp -s`-checked; the mirror's kernel `src/` and `test/` `diff -rq`-equal to the
tree after; the mirror deleted.

**Gates** (W = 1 throughout, from `tools/test_budget.py`; in the tree): `install --frozen-lockfile` 0 (`Already up to
date`); `lint` 0 (`lint: eslint 1311 files, 0 errors, 0 warnings`, `lint: probe-red ok`, `lint: 9 whole-tree checks`);
`build` 0; NEAR: the step1-2 folder at full strength in `kernel` and `kernel-tiny`, `Test Files 18 passed (18)`, `Tests 282
passed (282)` (seed 1375755753; S6's 280 + the new case in both projects, no other case changed); RELATED@1000 over
`packages/kernel/src/insert/placement.ts` (the source the pin holds; the round changes no source, so the selection is the
item's own reach): exit 1 from foreign reds only — `Test Files 5 failed | 534 passed (539)`, `Tests 7 failed | 7421 passed | 1 skipped (7429)` (run seed -919842681, PLAT_FUZZ_SEED replays it; started 07:46:42, ended 12:00:31, 15 208 s; logs in `/home/user/maps-scratch/waves/build-M0-a-04-s7/related.{log,json}`). No red is the item's: no test of `packages/kernel/test/insert/step1-2/` failed (the new N-c6-1 case and N-c5-1's green in both projects). The seven reds are the head's declared foreign ones, notes never failing lines: Q152's six bands tests (`packages/kernel/test/arr/bands/closing.test.ts` ×2, `dryrun.test.ts`, `hardening-s15.test.ts`, `restage.test.ts` ×2) and `bench/test/site/summary.test.ts`'s canary (J772 (7)); none of their import paths reaches a file this round changed (two test files of the item's own folder). The J176 reference-machine tests and Q153's dilation flake did not go red in this run.

### Closing check of S7 (lane `check/M0-a-04-close-s7`, 2026-11-12; verdict `checks/M0-a-04-s7.md`)

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-c7-1 | **The fallback's sub-edge index is held by fixed cases only — a record, no survivor.** With N-c5-1's and N-c6-1's pins every index mutant the seat ran in `placePoint`'s `fallback` is red: F1g2 (`j − 1`, clamped) on N-c6-1 only, F1g (`j + 1`, clamped) on N-c5-1 only, F1i (`j = 0`) on N-c6-1 only, F1j (`j = k − 1`) on N-c5-1 only, F1r (`k − 1 − j`) on both (`placement.test.ts`, both projects, `Tests 2 failed \| 50 passed (52)`, 4 failed for F1r); against the whole step1-2 folder at full strength F1g2 and F1g each redden their own two entries and nothing else (`Tests 2 failed \| 280 passed (282)`). So B-FUZZ at 10⁴ is still blind to the index — its chord arenas hold L0 and L1 only, no run of two sub-edges meets a fallback (N-6's second suggestion, never taken up) — and both wedge fixtures (WEDGE_S, WEDGE_M) are runs of TWO sub-edges: no case stands on an interior sub-edge with a real neighbour on each side, where a fault that depends on both clamps being away could hide. The code is right (CONFIRMED: the seat's probe at 200 cm and 420 cm from the corner on WEDGE_M and at 200 cm on WEDGE_S agrees with its own geometry); no mutant tried survives. | Let `chordArena` put an occasional finer vertex on a chord, so the B-FUZZ `fallbackLandings` oracle judges runs of several sub-edges (N-6's suggestion); or one fixed case on a run of three sub-edges with the position on the middle one. A further hardening test, not a fail. | M4 |
| N-c7-2 | **RELATED@1000's reds are the head's declared set — a record for the session, none the item's.** `PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest related --run --maxWorkers=1 packages/kernel/src/insert/placement.ts` in the checker's mirror (`diff -rq`-equal to the tree), run seed −1599731557: exit 1, `Test Files 5 failed \| 534 passed (539)`, `Tests 7 failed \| 7421 passed \| 1 skipped (7429)`, 14 855 s. The seven: Q152's six bands tests (`packages/kernel/test/arr/bands/closing.test.ts` ×2, `dryrun.test.ts`, `hardening-s15.test.ts`, `restage.test.ts` ×2, the messages the queue row states) and the canary of `bench/test/site/summary.test.ts` (`relief-60 coarse seed 46 moved`, J772 (7)). The item's 12 entries (six step1-2 files × two projects) are green. For the record: the folder's `support.ts`, which the round changed by one added export (`WEDGE_M`), is on the import path of 96 kernel test files, the four red bands files among them (through `insert/step3-5/support.ts`) — so the round's own RELATED reach is wider than its folder; 92 of the 96 are green (94 in RELATED, `classes` and `decimate` in NEAR) and the four bands files show the same six reds with the same messages when the `WEDGE_M` block is removed from the mirror (`Tests 6 failed \| 30 passed (36)`, CONFIRMED executed), so the round is not their cause. | None for this item. Q152's six stay with M0-a-09's round 2B (J744, J762) and the canary with J772 (7). A later tests-only round of this folder that edits `support.ts` should count those 96 files as its RELATED reach (or put new fixtures in the test file that reads them). | the owning rounds (Q152; J772 (7)) |

## Hardening round S8 (lane `build/M0-a-04-fix-s8`, 2026-12-22; the builder's row-by-row outcome)

The session opened this round as M0-a-04's hardening round S8 (J237 (2), J238, J567; queue row Q213 (b), J814, J823) on
the one row the closing check of S7 wrote above that asks for a test: N-c7-1 (this file, "Closing check of S7", read
whole). It is leg 1 of a merged round (J443; then M0-d-08 S3 and M0-f-02a S5; the three items share no file). The row is
a pin only; its choices row is C-0520. One file of the item changes, `placement.test.ts`. **No source line changes**: the
SHA-256 of each of the five `src/insert/` files equals the S7 record's (`landed/M0-a-04.json` before this round's
landing): `decimate.ts` f1419883…, `attractVertex.ts` ad5acb46…, `placement.ts` 7c6a3658…, `splitThrough.ts` 9063cb70…,
`classes.ts` b07a7320…. So no output, golden or digest moves and no export changes (J263 Q1). `support.ts` is unchanged
too (9b0fd572…): the new arena is written in the test file (N-c7-2).

**Refusal census (J264, N-58)** — before = after by construction: no source changed and the census's code is unchanged, so
the figures of the S7 closing check (`checks/M0-a-04-s7.md` §2, seeds 5 and 11) stand as both. Not re-executed in this seat
(PLAUSIBLE, by the hash identity above; the closing check re-measures). The classes and verdicts are the S7 section's. The
new case is a fixed fixture and refuses nothing; no lawful-input refusal was met.

| row | outcome | what changed | pin and its mutants (red with the fault, green without) |
|---|---|---|---|
| N-c7-1 (Q213 (b)) | **pinned** | `placement.test.ts` ("the rule, test by test", beside N-c6-1): "N-c7-1: a run of THREE sub-edges, the exact position on the MIDDLE one — nearer its first end or nearer its second, the fallback is that end of the middle sub-edge, not an end of the sub-edge before it or after it". The arena: the frame [0, 4 000]², an L1 chord y = 2 000, L2 Steiner vertices S = (1 500, 2 000) and T = (2 060, 2 000) on it, an L2 spoke S–(1 980, 2 008). The case asserts `problems` empty; from each of the run's six half-edges three sub-edges (`routeRun`) with S–T the middle one; and `placePoint` at (1 600, 2 000) → `endpoint` S and at (1 960, 2 000) → `endpoint` T, from each of the six half-edges, exactly one W_PLACED at that vertex and more than 40 candidates tried (the search's fallback, not the exit for an unsplittable sub-edge). Why every candidate is refused: a new vertex q within 25 cm of either position is joined to T, and the spoke's far end, 8 cm off the chord and 80 cm short of T, is no neighbour of T and stands under 10 cm from q or q–T | Over the whole step1-2 folder at full strength, both projects, no `--bail` (base `Tests 284 passed (284)`). **IA**, the sub-edge after on interior ones only (`j > 0 && j < k − 1 ? j + 1 : j`): exit 1, `Tests 2 failed \| 282 passed (284)`, the two reds N-c7-1 in `kernel` and `kernel-tiny`, `expected { kind: 'endpoint', vertex: 7, …(1) } to match object { kind: 'endpoint', vertex: 6 }` (the position near S). **IB**, the sub-edge before on interior ones only (`j − 1`): exit 1, 2 failed, 282 passed, the same two entries, `vertex: 6` for `vertex: 7` (the position near T). So each position catches one of the two, and nothing else in the folder catches either. **F1g** (`min(k − 1, j + 1)`): exit 1, `4 failed \| 280 passed` — N-c5-1 ×2, still, and N-c7-1 ×2. **F1g2** (`max(0, j − 1)`): exit 1, `4 failed \| 280 passed` — N-c6-1 ×2, still, and N-c7-1 ×2 |

N-c7-1's other form (a finer vertex on `chordArena`'s chords) was not asked and is not built. N-c7-2 asks nothing of this
item; its advice (fixtures in the test file that reads them) is followed. Q213 (a) is M0-a-13's.

**Self-check (J183)** in the mirror `/home/user/maps-scratch/waves/selfcheck-build-M0-a-04-fix-s8/plat` (a `cp -a` of the
tree; isolation proved before the first mutant: `find … -type l -lname '/home/user/maps-architecture*'` printed nothing,
`realpath` of `packages/testkit/node_modules/@plat/kernel` lies in the mirror): the four mutants above, 4 of 4 red, one at
a time; `placement.ts` copied back from the tree and `cmp -s`-checked after each; the mirror's kernel `src/` and `test/`
`diff -rq`-equal to the tree after the last; the mirror deleted.

**Gates** (in the tree; workers from `tools/test_budget.py`): `install --frozen-lockfile` 0 (`Already up to date`); `lint` 0
(`lint: eslint 1324 files, 0 errors, 0 warnings`, `lint: probe-red ok`, `lint: 9 whole-tree checks`); `build` 0 (`build: tsc
-b ok`); NEAR, the step1-2 folder at full strength in both projects: 0, `Test Files 18 passed (18)`, `Tests 284 passed (284)`
(seed -1510954828; S7's 282 and the new case twice); RELATED@1000, which for this round is the changed test file alone (no
other file imports it and no source changed): 0, `Tests 54 passed (54)` (seed -542698494); the scan test (J812), the
folder's one file that reads sources from disk, `source.test.ts`, at PLAT_FUZZ_RUNS=1000: 0, `Tests 18 passed (18)`. Logs,
JSON reports and exit codes in `/home/user/maps-scratch/waves/build-M0-a-04-s8/`.

## Lane `session/shape-rows-1`, batch 1 (the build seat, 2026-12-22)

* **Edit 10 (closes Q184 (b); C-0544).** `splitThrough` refuses a `row` of the kernel-internal role `shape`, before anything
  is written. Pin in `test/insert/step1-2/splitThrough.test.ts`, the rows describe. Mutants, all red: the assertion
  dropped; made only when no ordinal is given; widened to every role that is neither indexed nor a knot. The refusal
  census does not move: no stage, record or caller names the role.
