# check/M0-c-05-close-s9 — probe plan (written before the author's self-check or notes section S9 were read)

Mirrors (all under this folder): T = the tree as copied 2026-12-25 20:55 (tar, no node_modules; install --frozen-lockfile);
B = T with the round's 16 changed files put back to the base (ccc53f28) and ends/edge.test.ts removed; M1..M3 = copies of T for mutants.

1. GATES: install --frozen-lockfile, lint (probe-red quoted), build on the tree; NEAR full strength in T by tools/session/near.sh
   (packages/layout/test/growth/s5cd + packages/testkit/test/layout/growth-s5cd); the scan test (locator.test.ts, the one file of the
   folder that reads sources from disk) at PLAT_FUZZ_RUNS=1000; the loan's derive.test.ts; corepack pnpm scan; landed:verify -- flow-7 --item M0-c-05.
   Every NEAR red is run on B before it is judged (the brief declares 9 reds in trim/rim/city that the base has too).
2. LINE BY LINE, own evidence:
   L1/L2 towns (census.test.ts, my own reader of the arena; base B against T): flat CITY integrated seeds (1..40, 86, 31), river 1..6,
     plain 1..45: per run W_END_UNMARKED, `to` bearings, false X (an X of two arms where one arm has <= 1 half-edge on the vertex),
     `end` on a vertex where another way stands unjoined, a grown street's vertex where another way stands and no junction on the vertex
     names both, provisional streets left, grown points > 52 cm / > 5 m outside the last stage's ring and wall, line from the `from` vertex
     to the `to` vertex, stray arms, refusals (growth.refused, batchRefused, prune.refused). Expect: T all zero (but for the two LEFT
     states the brief names); B shows the defects. A town that differs B/T must show a defect of the brief's eight signs on B.
   L1/L2 random hand areas (fuzz.test.ts, my own generator: a ribbon stage whose top edge carries an oblique side, bays, spikes and wedges
     with corners within half a metre of the street and of its knots; 0..2 other ways with bends and tips near the street; 1..2 seeds),
     S5c's batch, joinState, the trim: the same invariants, plus nothing final > 52 cm beyond the edge, no provisional street left, the
     part the trim takes lies outside, no refusal. B against T, some thousands of areas.
   L3: the five readers read (no `points[0]` equality left); mutants.
   L4: the two tests carry { timeout: 60_000 } and nothing else changed (diff against B).
   L5: pins present and green on B's sources too (they hold what stands); two mutants; the two sentences.
3. MUTANTS (own text, about 36, each aimed at a promise of a line; three at a time in M1..M3, one worker each; killed = a red in
   ends/edge/legality/trim/prune/rim(seed 31)/city/bar-1/derive as the line names): see mutants.tsv.
4. CENSUS OF REFUSALS (J264): the registered plain seeds (1..45 here) and the hand families of NEAR: refusals before (B) and after (T).
5. Shift: roots B against T over the towns of 2; every differing town explained by a sign.
6. API frozen: growth/index.ts and the barrel equal on B and T. Clean room, owns, landed record hashes.
