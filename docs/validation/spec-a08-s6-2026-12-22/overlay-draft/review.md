# Refuter's review of spec-M0-a-08-S6.json (2026-12-22)

Read and run in `ref-wt` (00a132cf). [probe] marks a finding that rests on `probes/er/worktree.patch` + `b2probe.ts`, which is
not the builder's code. "Restart only" is `B2=base` (LINE 1 without the vote); "both" is `B2=fin`. Every run used one worker.

## Required changes

1. **LINE 1, declared shift and `session`: `tileRings` is a second caller of `buildOverlay` and it moves.**
   Evidence: `kernel/src/arr/tileRings.ts:97` calls `buildOverlay` directly. [probe] On random ring lists (seed 7, 8 473 cases)
   `tileRings` refused 3 with E_INVARIANT; restart rescued all 3, e.g. rings
   [(966,2500) (1867,1851) (1040,2382) (3558,612)] [(2478,3451) (2183,3202) (1058,2902) (1488,1709) (1356,2550)]
   [(2248,558) (596,555) (1450,2980)] [(68,2025) (450,3349) (464,3228) (3126,2428) (143,2188)].
   The draft's shift names only S6 perimeters and wall-trace rungs, and names `tileRings` only as a file not to edit.
   Change: add to DECLARED SHIFT "and `tileRings` (M0-a-09, through `buildOverlay`): refusals become pieces; its census (bfuzz,
   arr-bands agreement) is measured before and after". Alternatively make the restart opt-in from `overlayRegion`, and say so. Choose one.

2. **LINE 1, the expected reds (now PENDING): five are already certain.**
   Evidence [probe]:
   - `kernel/test/arr/bands/vertexcontact.test.ts:485` and `:523` (seeds 1012 / 1855 and 20261011 / 2182). Both assert that the one
     overlay REFUSES (`staged` 2 and 1). Restart only: `staged` is 0, 2 failed / 15 passed; without the patch 17 pass.
   - `layout/test/districts/q133.test.ts:69` (site spike) and `:77` (the 3009257304 plant), run with both: rung 'overlay', expected 'buffer'.
   - By reading, not run: `q133.test.ts:73` (integrated 253 moves; 751 does not) and `:120` (the list of buffered seeds).
   Change: name these in EXPECTED REDS with their owners (M0-a-09, M0-e-04) and which line causes each. The two
   `vertexcontact` tests lose their premise, so the session needs to rule on them; a re-record is not enough.

3. **LINE 5: four existing pins of `harness.test.ts` go red, and the line does not say so. An unseeded harness is undefined.**
   Evidence: I planted (b) in `support.ts` (the two assertions kept only when `h.seed === seedFamily(...) | 0`). Result 4 failed / 31 passed:
   'counted refusals: at most 0.1 %…', 'binds each family to its own measured cap…', 'the verdict counts both classes…' (all three use
   `newHarness()`, seed null) and 'a refusal line carries the seed that replays it' (seed 1595, op 'op', expects the counted-refusal throw).
   Change: state "a harness with seed null is judged as the own draw (everything asserted)", which keeps the first three. State that the
   fourth is re-pinned (its throw goes; its literal line gains 'not asserted: a replay seed'), and name it in the choices row.

4. **LINE 5: two pins do not do what they claim.**
   - "One more than the 10³ table → red" does not kill "the table raised by one" if the plant reads the table. Change: the planted counts
     are LITERALS, and the table's values are asserted as literals.
   - "An own refusal … at another seed → red": `ownRefusalCap(1000)` is 1, so one own refusal is green. Change: "one more own refusal than
     `ownRefusalCap(runs)`".

5. **LINE 2 (b): the start vertex is ambiguous at a pinch, so the vote can depend on the slot.**
   Evidence [probe's `ears`]: a face whose lowest-leftmost vertex is visited twice (an inner loop touching the outer ring there) has two
   lawful starts. On 400 such faces the two starts gave different triangulations every time, and against half-plane operands the DECISION
   differed in 1 699 trials. One: face (0,0) (150,4) (324,46) (369,158) (341,306) (171,350) (9,322) (0,0) (83,222) (144,250) (235,240)
   (249,159) (192,77), line (192,206)→(1821,−954): 50.01 % from one start, 49.87 % from the other. The synthetic operand shows the rule is
   open; I did not find an overlay whose output moved. The unit pin ("started at each of its vertices gives the same answer") fails on such a face.
   Change: "from its lowest-leftmost vertex; where the walk visits it more than once, the visit whose following vertices are least in
   (y, x) order (`compareRings`' order)". Also fix the EAR ORDER ("the first ear from the start, the search beginning again at the start
   after each cut") and the TIE between equally heavy answers ("the lexicographically least winding numbers"). Add a pinched face to the unit pin.

6. **LINES 1 and 2: the S6 fixtures cannot be taken as written.**
   Evidence: `q133-inputs.json` holds `boundary` and `frame` but NO convolution. The curve is `convolution(mergeCollinear(b), 5000, 'arc')`
   of `layout/src/districts/perimeter.ts:250`, and a kernel test may not import layout. I computed it: edge seed 111 / 758 points,
   relief-60 183 355 / 2 980.
   Change: "the convolution is computed ONCE by a script run outside the tests, with `mergeCollinear` then `convolution(b, 5000, 'arc')`,
   and stored in your fixture with the command in its header". Say also that the edge seed is UNLAWFUL input (its class in that file;
   its boundary touches itself), so a builder does not cite it as a lawful case.

7. **LINE 2 (d): "with the vote ALONE two were" is understated.**
   Evidence: `measured/sweep/buffer-*-fin.json`, field `rescued` (the vote refused, the plain walk committed): 1 at each of seeds 12, 13,
   14, 4021 and 8611, so FIVE over the 12 seeds of that sentence. Two is the count of the four seeds of `agg-trio.txt`.
   Change: "five were, over 12 seeds; two of them are pins". Also say what `pins.json`'s key 'vote + retry' is: a retry of the plain walk,
   not LINES 1 + 2. A builder will read it as the proof of (d), whose real proof is `*-finR.json`.

8. **LINE 2, evidence: the winner's harm is left out, and two of its figures are another shape's.**
   Evidence: `agg-trio.txt` row `fin`: harm 74, i.e. 74 right faces turned wrong; the draft reports harm only for the losers (457, 20 309).
   The bench figures 68 → 4, 1 617 → 103 and 12.8 ms are row `maj16`, gated by the Euclidean perimeter; `agg-bench.txt` has no `fin`
   row. `maj16` also has harm 1 and 14 there.
   Change: add "74 right faces of the trio are flipped wrong (near-half cuts)", and either measure `fin` on the bench or label those
   figures "the same vote with the Euclidean gate".

9. **LINE 2, THE BOUNDS: a measured maximum is worded as a guarantee.**
   Evidence: the gate a2 ≤ 104 · Σ(|dx|+|dy|) admits a strip 147 cm wide (73.5 cm from its boundary) and a 45° square of side 294 cm
   (147 cm), above the 104 cm the S6 check allows.
   Change: "MEASURED, not a bound: 60.4 cm over 12 000 buffers; the gate itself allows 147 cm". The header must not state 60.4 or 73.5 as a bound.

10. **LINE 2: the weights and the gate have no killing pin.**
    Evidence [re-implementation over the probe's exports, checked equal to `fin` on P1 – P5]: witnesses UNWEIGHTED, NO GATE, and the gate
    HALVED each give the pinned output on all five rings. Only a gate cut to a quarter dies (P5).
    Change: add to the unit pin a face whose decision turns on the weights, and a face on each side of the a2 gate. Add the mutants
    "weights dropped", "gate dropped", "gate halved". Add one for the holed-face exclusion, or declare it equivalent.

11. **LINE 1: the "first refusal verbatim" pin cannot kill "the last refusal returned", nor test the cap.**
    Evidence: a plant that always refuses ONE segment refuses it again at the front, so (a) stops after one restart and both attempts carry
    the same text. The drawn case 8611 / 797 is not a substitute: its two texts come from different overlay groups.
    Change: "the plant refuses a different segment, with a different detail, at each attempt: the result is the first detail and exactly
    five arenas are built". This also pins the cap of four, which no census case reaches.

12. **LINE 1: the named seam does not count arenas.**
    Evidence: `inset-bisection.test.ts:18-33` mocks `overlayRegion` of `winding.js`. `buildOverlay` calls `createPlat` inside that module,
    so the mock never sees a restart.
    Change: "counted by mocking `createPlat` of `src/arena/index.js`, the form of `test/arr/bands/derived.test.ts`"; for the plant of
    change 11, mock `insertChain` of `src/insert/insertChain.js`.

13. **LINE 1 (a): "already at the front" reads two ways, and (c) has no mutant.**
    Evidence: with refused segments [B, A] in front and A refused, the probe moves A before B and goes on; a builder may take "at the
    front" as "in the front group" and stop.
    Change: "a segment refused while it is the FIRST laid ends it; one refused elsewhere in the front group moves to first". Say also that a
    bridge refusal in a restarted attempt ends the restarts and returns the first refusal. Add the mutant "warnings of a failed attempt
    kept", with a pin comparing the warnings of a rescued overlay.

14. **LINE 1, pins: "the 12 seeds hold three such" is wrong.**
    Evidence: the `log` fields of `measured/sweep/*-jbase.json`: 128 overlays took one restart, 3 took two, 3 took three, so SIX need more than one.
    Change: "three overlays need two restarts and three need three". The mutant "the cap at one" passes the relief-60 183 fixture and the
    LINE 4 chain (one restart each, run), so the drawn cases are its only killers: say so.

15. **LINE 3: `refused` rows asserted to refuse contradicts the register's contract and burdens another item.**
    Evidence: `register.test.ts:8` promises that a later insertChain round turning a refusal into a commit "passes too". Under the change
    a future M0-a-05 round that makes one of the 16 rows commit is red in M0-a-08's file, while `pending` rows in the same line may improve freely.
    Change: keep the assertion if wanted, but require the header to be rewritten to say that such a red means "move the row to `committed`",
    and name it a seam that the next router round's brief must carry.

16. **LINE 3: "committed" hides 15 `empty` results, and one clause is vacuous.**
    Evidence: `register-after.json`: of the 57 rows that leave, 42 commit and 15 end E_DEGENERATE `empty`. All nine `pending` rows commit,
    so "a recorded refusal may turn into a commit" has no row.
    Change: say "`committed` is `cleanOutcome`'s word: judged and passing, a judged `empty` included; the row records which". Give the
    expected split (16 + 57 + 9 + 1 = 83). Drop the recorded-refusal clause, or pin it with a planted row.

17. **LINE 4: after LINE 1 nothing exercises the set-aside filter.**
    Evidence: the seed's only refusal is rescued (q211 commits after one restart, run), and it was the only refusal of 12 × 300 cases. The
    mutants cover the filter widened, never the filter REMOVED, which stays green.
    Change: add the pin "a planted buffer returning a `insert: no route from ` refusal on a few cases is counted, set aside and green" and the
    mutant "the filter dropped". Say that the property takes the buffer operation as a parameter for these plants, and that the seed is read
    from `fc.check`'s run details (the property has no seed of its own).

18. **Wrong references.**
    - `session` names `README.md` in the validation folder; no such file exists (it is `findings.md`). LINE 1 cites README.md for the trio
      figures, which `findings.md` does not hold: they are in `measured/sweep/`. Change: write the README, or correct both cites.
    - LINE 4 (b) says "LINE 4's defect again"; the cap defect is LINE 5's.

## Tried and not broken

- Exactness of the 12-fold frame: |b − a| < 2²⁴ and |12a − q| < 12 · 2²⁴ give products below 2^51.6 and a difference below 2^52.6 < 2⁵³.
- The totals 98 → 11, 43 → 2 and 128 rescued, and "no case that commits today is refused" for buffers with both lines: recomputed from
  `measured/sweep/`, case by case. LINE 3's 67 / 6 / 71 / 2 / 16 also hold.
- Restart leaves no state behind: walks, segments and multiplicities change only in `bridgeGaps`, which is never followed by a restart.
- Returning the FIRST refusal keeps the single-overlay replays right (`replayOverlay`, bands `replay.ts`): they replay input order.
- Mutant "the refused segment laid last": dies on the LINE 4 chain and on relief-60 183 [probe].
- P1 – P5: the probe's ring counts reproduce at the pinned start and orientation. The edge seed's nearest vertex goes from 4 883.4 to
  4 934.5 cm; relief-60 183 commits at 4 955.6 cm [probe].
- The item's own kernel tests (84, 300 runs, seed 8611), `tileRings.test.ts` and `stage.test.ts`'s rung test stay green with both [probe].
- `register.json`'s other reader (`testkit/test/oracles/budget.test.ts`) reads `oracleHang` only: a new list does not touch it.
- The entry names nothing under research/, captures/ or reference/.

Not run: `q133.test.ts` on the eight integrated seeds and on 253 / 751, the RELATED set, and any run at 10⁴ cases.
