# Review of the draft M0-a-08 S6 (the exact second try) — the refuter, 2026-12-22

Read and run on /home/user/maps-scratch/ref-wt (origin/wip/seed-router @ 00a132cf), with the prototype `plain.ts` wired as LINE 1 describes
(E_INVARIANT of `overlayRegion` → the engine; a refused tree in `unionParts` → the whole union). The worktree is back at its commit.

## Changes required, most serious first

1. **LINE 1 (callers; expected reds): the B-FUZZ runner goes red.** `packages/testkit/src/invariants/primitives.ts:208` `outputProblems` holds every committed
   `booleans`, `buffer`, `offsetFace` and `insetRing` result to `ringProblems`, `minEdge` included (:558, :584, :1076, :1114); a typed refusal passes there. With LINE 1
   wired: `runFuzz('offsetFace', 1000)` → invalid 1 (index 634, `edge below minEdge`; 4 second tries); `runFuzz('buffer', 1500)` → invalid 1 (index 815, the same). That is the
   PR bar's 10⁴ (`bench/src/fuzz-bar/index.ts`). The runner's own tests take 40 inputs and stayed green in your run (measured/outside/files.log), so nobody in the round would see it. The files are M0-k-04's, outside the owns, and are named neither
   in the caller list nor in the expected reds. REQUIRED: name `primitives.ts` in the caller list; settle by the session either a scope loan (its `minEdge` rule follows support.ts's: lawful only for a
   result of the second try) or a declared red, "B-FUZZ `offsetFace` 634, `buffer` 815", with the row that fixes it. Tell the seat to run `runFuzz` of the four primitives at 10⁴ before and after.

2. **LINE 1 (pins): "the same families against both oracles on the strict side" cannot be green on a correct engine.** The entry's own runs (`measured/exact/*-plain.json`, `line.failures.faces`)
   hold 1 359 face-count failures in the 84 000: xor 532, union 527, difference 289, buffer 7, intersection 2, offsetFace 2; union has 33 to 56 in every 1 000. The evidence says
   "0 refusals, 0 area failures" and leaves the 1 359 out; only the README has them ("to be explained by class for the round after this one"). REQUIRED: put the figure in the evidence and re-state the pin: area within the
   strict bound, validity and nesting asserted at every seed; the face count compared only after a written rule (e.g. shards of mean width ≤ 2 cm left out on both sides, which the README says
   settles 214 of 225 examined), or reported and not asserted. As worded the seat must either fail or invent the rule.

3. **LINES 1 and 4 contradict each other: a known red stays asserted "at every seed".** Buffer at seed 11, case 803 fails the judge after LINE 1. Re-run: `unattracted vs clipper2: faces (faces 4/3, |Δ| 34970.0 ≤ 256543.5)`,
   kept in `h.failures`. LINE 4 (b) keeps "failures" asserted at every seed, and LINE 1 says "§3.7's strict side judges it". So the trio is red at PLAT_FUZZ_SEED=11 × 1 000, and if the one case in 12 000 buffer
   cases is the rate (one event: a rough figure), a 10⁴ run is red at about every second seed and the nightly 10⁶ almost surely. Before LINE 1 the case was a counted refusal. REQUIRED: state the rule for a second-try result whose face count alone
   differs (area passes; islands pinched at a neck under a centimetre), apply it in `judge` to second-try results only, pin case 803 as its fixture, and add the mutant "the rule applied to a committed overlay".

4. **LINE 1 (2): the second try swallows defects, not only the router's "no route".** E_INVARIANT is also every internal assertion thrown inside `insertChain` (insertChain.ts:50, :119, C-0215: "a throw carrying one
   inside the op becomes E_INVARIANT"), `overlayRegion`'s `'winding'` (inconsistent labels, winding.ts:712) and `UNCLOSED_BOUNDARY`. The result "carries no warning", and LINE 4 (a)'s "held to zero" is then true by construction for
   `booleans`, `buffer` and `offsetFace`: the engine never refuses, so the assertion that today holds arr/-caused refusals to 1 per 10⁴ (`ref.own`, support.ts `verdict`) can see nothing. The census "falls to 0" for the same reason.
   REQUIRED: (i) say which E_INVARIANT are served. If all are, say that it is deliberate. (ii) The harness counts second tries through the replay (`replay*` + `classifyRefusal`), prints them per class in the
   verdict's line, and FAILS on one of class `own` (a `'winding'`, an unclosed boundary, an assertion's text). (iii) The census gives two numbers: refusals reaching a caller (0) and overlays refused (before = after).
   (iv) Mutant: a planted `'winding'` refusal reported as insertChain's.

5. **LINE 1 (1)(c) and MUTANTS: "the hot point on a piece skipped" is an equivalent mutant; the sub-step does nothing.** Proof: let a, b be consecutive hot cells met by a segment, at points a+u and b+v, with u, v in the
   half-open cell. If a hot point q = (1−t)a + tb lies on the piece, the segment holds q + (1−t)u + tv, which is in q's cell because the cell is convex; so q was already met. (The three half-open forms for positive, zero and
   negative coordinates are each convex, but the offsets u, v must be taken in one common cell; where a, b and q differ in sign the forms differ on the border only.) Counted: 0 such points in 57 430 random inputs (coordinates
   ±3 to ±(2²³−1), k = 1, 2, 5). The same run removed 0 spikes, so (f)'s "spikes removed" is unreachable too. REQUIRED: drop the mutant from the list, and either drop both steps or keep them as a stated
   defence ("no input reaches it"), as winding.ts does for `balanceFlow`. A hand input reaching the border case above would also do.

6. **LINE 1 (loan) and `session`: "the staged read still equals it within its bound" is not true for the bound in that test.** Measured on the faces whose overlay is refused today (`hausdorffCm`, the engine's region
   against `kerbIn`): fixture :485 gives 32.06 and 8.41 cm, fixture :523 gives 13.34 cm. The bound the two tests use with `hausdorffCm` is `attractCm + 1` = 27 cm; 32.06 is over it. On a face of the two fixtures whose overlay
   commits today it is 52.00 cm. REQUIRED: name the bound: one-sided (every vertex of the overlay's region within 4.35 cm of the staged read, measured) or `MOVE_CM` (38.8 cm) both ways, and ONLY for the faces where the engine ran.
   Say how the test knows them, since `one.ok` is now always true (a replay, or a mock's count: 2 in the first fixture, 1 in the second), so that `staged` keeps its meaning and is not deleted.

7. **LINE 1 (1): the text gives one straight-vertex rule, the two prototypes have two.** The text ("dropped but where the boundary meets itself") is plain.ts's. plainK.ts, the only one with several readers, also
   keeps a vertex with a third edge (`head[v+1]-head[v] > 2`), which is `tileRings`' rule (C-0212, winding.ts `dropStraight`'s comment). They give different bytes on 4 174 of the 57 430 inputs. With the text's rule, two readers'
   rings that share a border drop a vertex where a third tile meets it, and the tiles no longer match vertex for vertex: the very use the line names. REQUIRED: either the rule is a parameter of `cutRegion`
   (`boundary` for LINE 1's callers, `thirdEdge` for tiles) with a pin for each, or the text says that `tileRings`' rule is left to the next round and drops the claim that it "can read the same module".

8. **LINE 1 (MUTANTS): "a crossing rounded by doubles alone" survives the hand case "a crossing on a half" as named.** Most halves are exact in doubles: for random crossings within ±20, 6 of 1 055 halves misround, and
   my first hand case did not kill it. Random triangle pairs within ±12: 188 of 1 302 382 outputs differ. REQUIRED: name a case that kills it, e.g. union, nonzero, of (0,5) (4,6) (−8,−8) and (−12,−9) (−7,−7) (4,4): the
   exact rule ends the ring at (−5,−4), doubles alone at (−5,−3).

9. **LINE 1 (3): insetRing.ts is left out of the headers and of the harness rule.** Its header promises that "the ring passed through the scratch arrangement … re-enters through `insertChain` like every output" and that a trial the
   arrangement refuses "is the operation's result, its code and detail unchanged" (KI-7), and `insetRing`'s own comment repeats it; `insetAt` calls `overlayRegion`, so both become false. And `judgeInset` has no replay (`() => null`),
   so a second-try inset with a short edge has no way to be lawful under "a case whose `replayBuffer` / `replayOffset` / `replayBoolean` meets a refusal". REQUIRED: add insetRing.ts to the headers, and say what the judge does for it.

10. **LINE 2: a pin reads what LINE 4 deletes.** 'holds a case of every family that refused in the round's measure' iterates `REFUSAL_MEASURE` (register.test.ts:19, :91). LINE 2 re-states it "over `committed`", LINE 4 deletes the table.
    REQUIRED: name the families literally (`buffer`, `offsetFace`) in LINE 2.

11. **LINE 1 (evidence): figures `measured/` does not bear out.** "0.05 ms a boolean of the trio": the plain runs' own `pms` gives 0.13 to 0.16 ms a case (union 0.150, xor 0.152, difference 0.162, intersection 0.135), and a buffer
    1.97 ms where the README says 1.3. "22 ms on average for the 13 captured S6 perimeters" and "give an S6 ring that holds the sum check" for the eight refused inputs have no output under `measured/` that I could find: named.txt and
    agg-bench.txt are the superseded shapes. REQUIRED: add the outputs, or correct the figures.

12. **LINE 1 (callers): two statements to correct.** (a) "The façade's `offsetFace` has no caller in the product": bench/src/fuzz-bar/s11Workload.ts:112 calls it and builds on its region (`obb`, `lir`); name it. (b) rungs.ts "no harm": the rung is
    not simply passed over "as today". A refusal is recorded `why: 'empty'` (trace.ts:185, :189), a rescued line `self_touch` or held, so `WallRung` records and the ring laid may move. Put it under the DECLARED SHIFT.

13. **LINE 1 (pin of relief-60 183): one-sided and hard to parse.** "within 2 cm of 5 000 cm or farther" accepts a ring that strays outward. REQUIRED: every vertex between 5 000 − 2 − 0.71 cm and 5 000 + 0.71 cm from the boundary, or say why the upper side cannot be held.

14. **LINE 3: "× 1 000" is inert.** The property has `{ numRuns: 300 }` (buffer.test.ts:263), so PLAT_FUZZ_RUNS does not reach it. REQUIRED: "at PLAT_FUZZ_SEED=1368891952" (its 300 cases), or drop the literal. Add one clause: a second-try result that is
    `empty` has no warning, so `moved` is false and the property would fail on it (:256); no input reaches this, say so.

15. **LINE 1 (1)(b): the lint refuses the text's division.** `plat/ratio-division` is an error on `o3 / (o3 − o4)` (run on the prototype), and `plat/sort-with-comparator` on the key sort. REQUIRED: say "through `ratio`/`divScaled`", so
    that the seat does not disable the rule.

## Tried, and not broken

- The engine: 57 430 random inputs in 80 s (one to nine points a ring, repeated points, runs out and back, axis-parallel overlaps, coordinates ±3, ±8, ±20, ±60, ±1000 and ±(2²³−1), clusters pushed to the lattice's edge, k = 1, 2, 5, four keep rules, one reader a call — several readers in ONE call were not fuzzed):
  no crossing, T-contact, shared edge, repeated vertex or hole outside its ring; no wrong side at points over 0.707 cm from every input edge; the same bytes with rings permuted and restarted; it always ended.
- The 2⁵³ bounds by hand: `orient` < 2⁴⁹, the cell test on doubled coordinates < 2⁵¹, the ray on doubled coordinates < 2⁵¹, the point key < 2⁴⁸; the double's error in a crossing < 1e-8, far under 1e-6.
- The refusal counts: 98 and 43 fall to 0; 116 of 141 with a short edge; the register's 67 + 6, 2 pending, 52 + 21 + 9: all as in `measured/`.
- Kernel tests with LINE 1 wired: booleans-buffers and api-surface green; in vertexcontact exactly the two named tests red. testkit: pins, harness and the constructive cases green (one red wants `pnpm build`, not this change).
- The Q211 chain gives one ring of 89 vertices through one second try; buffer.test.ts is green at 1368891952 and 1186406395; agreement-booleans is green at 1186406395 × 1 000.
- E_BELOW_MIN_EDGE from an overlay: only optional chains give it (classes.ts:47, :55); the overlay's are mandatory. `poissonCap` in kernel/test/insert and `agreementRefusalCap` in testkit/test/oracles are other files' own copies.
- The entry names nothing from research/, captures/ or reference/. The cites I opened (winding.ts, buffer.ts, support.ts, vertexcontact :485 and :523) are there.
- Not run to an end: packages/layout/test/districts/q133 and perimeter (over two minutes); I did not check the 80 towns or the two PENDING figures.
