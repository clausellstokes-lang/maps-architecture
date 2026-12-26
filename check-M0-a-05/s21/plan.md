# check/M0-a-05-close-s21 — probe plan (written before reading the author's self-check, notes or mutant table)

Seat 1, 2026-12-25. Read so far: the brief, M0.md s3, docs/AMENDMENTS-2026-11-11ab.md items 997-1002 (named by the entry),
src/insert/insertChain.ts (SHAPE, offSegment, addBends, ownVertices, writeShapeRows, the knots check, run's tail, passes),
snapRound.ts addRows, stretch.ts recordSplit + ChainCtx.route, test/insert/step3-5/{ownPoint.test,shapeOracle,shapeOracle.test,
ownPoint.fuzz.test}.ts, gen.ts genOwnPoint.

## Reading verdicts (PLAUSIBLE until run)
- LINE 1 condition as coded = the brief's (split flag, level view n, exactly two, another entity on any edge, one of e's two
  edges gained e's row in this insertion via ctx.route; unless carried; written at n; last in run; an ok attempt is never
  followed by another: passes/inBound/fifth read).
- every pin the brief lists has a case in ownPoint.test.ts (straight, crosses, ends, old split, rider, bends 1/5/14/25 x2,
  two bends, three bends, tie, four plain crossings, level view x2, finer vertex x2, given again, seam, seam over crossing,
  both Q236 rings, end + visited twice, two entities, two roles, copy, P3); LINE 3 pin anchored text + bits/work unchanged.
- LINE 2: shapeOracle.ts keeps a ledger per arena, own arithmetic (fartherThan exact fractions), M1-M3 first; pins in
  shapeOracle.test.ts (strip by hand, third entity planted, orphan/idle, planted at plain crossing = one too many).
- LINE 4: genOwnPoint + ownPoint.fuzz.test.ts; lifecycle pass4 pins at (3134,2551),(2567,2363).

## Mutants (mine; each in a mirror, killed against the step3-5 files + tx/shape + faces at PLAT_FUZZ_RUNS=1000, seed fixed)
src (LINE 1): m01 no write; m02 gained-condition dropped (every own point, old run or not; expect snapRound.test red);
m03 J776's narrower condition (another entity on BOTH of e's two edges; the crossing pin red); m04 level view dropped
(edges+rows of all levels); m05 vertex level not read; m06 tie to the higher point; m07 one half judged; m08 bends left
out; m09 every path vertex own; m10 0.71 read as 0; m11 exactly-two -> at least two; m12 first entity alone; m13 finer
vertex pushed onto the path; m14 'unless v carries it' dropped; m15 recordSplit gives the other half nothing; m16 the
route entry's inverse dropped (stale route after a failed pass); m17 row written at level 1 not n; m18 visit-twice vertex
no stop; m19 'another entity' dropped; m20 split-flag condition dropped; m21 indexed rows' entities included (likely
equivalent: judge); m22 early return inverted is perf only (not run).
src (LINE 3): m23 knots check dropped; m24 check moved after decimate (the 'before anything is read/charged' half).
oracle (LINE 2): m25 missingRows off; m26 extraRows off; m27 idleRows off; m28 any shape row of any entity satisfies a due
point; m29 ended() never ends (M1-M3 not taken off first).
family (LINE 4): with m01 the family's first failing case (seed, sequence) measured; M0-a-06's settlement off in the
mirror (settleShapeRows no-op) first failing case measured; lifecycle pass4 pins red under m01.

## Probes (mine)
p1 a batch whose insertion wrote a shape row and is then rejected: arena bits as before (the write has no inverse in the
   op; the batch's rollback must take it).
p2 determinism: one sequence twice, equal prints and digests with rows.
p3 the family at a seed of mine (full 10^4) in NEAR; own-point fuzz at 3 more seeds @1000.
p4 refusal census before/after: B-FUZZ families' refusal counts, tree vs tree-with-the-write-off vs the base copy.
p5 snapRound.test.ts, crossings.test.ts, stretch.test.ts unchanged against the base (diff).
p6 diff tree vs base: every changed file under the owns, the two loans x2, the appends.
p7 the write on a long chain: cost (Q236 rings run inside TIMEOUT).

## Gates
install --frozen-lockfile, lint (probe-red quoted), build, scan (0 unreviewed), landed:verify flow-7 --item M0-a-05,
NEAR full via tools/session/near.sh (packages/kernel/test/insert/step3-5 + the loans' files), scan tests @1000 (J812),
RELATED@1000 in chunks of 12 under one seed.
