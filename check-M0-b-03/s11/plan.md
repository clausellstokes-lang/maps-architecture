# check/M0-b-03-close-s11 — the closing checker's own probe plan (written 2026-12-23 before any reading of the author's self-check)

Mirror(s): $D/mirror (pristine copy of plat/, installed and built rc 0 0 at 12:37), $D/mirror2 for a second mutant at a time.
Read whole before planning: plan/{ladder,judge,refused,groups,edge,parts}.ts, town.ts's diff, the lent switch in bentCutFabric.ts,
layout/test/infill/plan/* and bench/test/plan-first/{fabric,same,sameFaces,sameTowns}.ts, {switched,judge,judge-towns}.test.ts;
docs/validation/ng-trial-2026-12-22/alleys.md (named by line 7: rules 1-4, pins 1-6, mutants).

## Per line: the evidence re-run, my own probe, my mutants (ids of mutants.py)
LINE 1 the ladder on the copy == the arena's on the exact edge
  re-run: NEAR full strength bench/test/plan-first/ladder-{fusion,integrated}{,-river}, ladder-faces{,-calls,-depth,-candidates} (500 faces a kind), layout plan/ladder.test.ts, town.test.ts
  probe P1: sameTown on seeds the round does not name (13..16), four kinds; P1b: sameFace with face seed 3 (the tests fix 1)
  mutants: M1a try counted ON (named), M1b draw keyed attempt+1 (named), M1c needle refusal charged (named), M1d L_ref read once for all (named),
           M1e floor not charged twice, M1f portalIndex taken back (the trap), M1g kerb-unread told as needle, M1h S9's squared order (b before a),
           M1k classes of the ways dropped from step 10, K4b K8i (owed from S10), M1n the freeze dropped
LINE 2 groups
  re-run: groups.test.ts; switched.test.ts (orders reversed/shuffled)
  probe P2: switched on towns 7..10 (not named), all orders
  mutants: M2a L_ref at the group (named), M2b sharing by edge only (named), M2d lineage sort dropped, M2e every group from the entry state
LINE 3 settle
  re-run: groups.test.ts line-3 pins, refused.test.ts recordsHold
  probe P3: census of pieces beyond the bound at CITY on the towns the line names (fusion 23 25 83 87 92 118 36 48, integrated 38 57 10 17; fusion 61 at the test size; river 2), once with each answer
  mutants: M3a second reading dropped (named), M3b first dropped (named), M3c the seed left stale
LINE 4 judge
  re-run: judge.test.ts (layout, bench at 10^5), judge-towns.test.ts; Q290 hand numbers checked by hand: (2500,3000)->(2500,0): 2500 x 3000 piece and the rest 6000 wide; x=1000 -> 1000 < 1200 refused
  probe P4: Q290 ring turned by quarter turns (no bias of direction), thin rings at the 4000-cell threshold against localThickness, big-then-small sequences (the kept work space); bench judge on face seed 5 / draws 23
  mutants: M4a1 (a/l - b/l -> (a-b)/l), M4a2 (ex regrouped) — "one sum's order swapped" (a two-term swap is the same double, so an association is changed) (named),
           M4b cut on the right (named), M4c first visit (named), M4d pruning reach too tight, M4h onLeft leaking into OFF
LINE 5 tree keys
  re-run: ladder.test.ts 'the keys of the cutting tree', switched (no lineage twice, renamed 0)
  mutants: M5a place dropped (named), M5b count mixed in (named), M5c portal on the district's count (named), M5d junction at index 1 (named), M5f later lane renames a shared junction
LINE 6 all land
  re-run: ladder.test.ts 'a face whose road edge stands in several parts'
  mutants: M6a second part's seed dropped (named), M6b block judged again in the child (named), M6c bound from the largest part (named), M6d part refusal dropped, M6g a further part draws an interior
LINE 7 refused spines
  re-run: refused.test.ts
  mutants (alleys.md's, without the withdrawn tie): M7a order turned, M7b inside test dropped, M7c exchange for any cause, M7d exchange twice, M7e flag ignored,
           M7f record left back_lane, M7g class/width left a lane's, M7h rule 4 dropped, M7i rule 4 reads the landed way's width; M7k one seed a half (the arm, named)
Round rules: in the dark (no caller outside tests; grep), no new export (index/barrel/API.md untouched), DEPTHS (Q250: no literal depth in pins), refusal census (met.refused of both forms; today's path untouched but kerbRead),
  gates install/lint(probe-red)/build/landed:verify/scan, NEAR full, disk readers @1000, RELATED@1000 in chunks of 12 under one seed.
Kill sets: stage 1 the hand tests (packages/layout/test/infill/plan/*.test.ts, ~20 s); a survivor goes to stage 2 in the chain: bench ladder-faces@1000, ladder-integrated(-river) seeds 1-3, switched.

---
# SEAT OF 2026-12-25 09:03 (fresh, after the pause) — state at the hand-off to the waiter, and what follows the chain

## Done and standing (never re-run; logs with their .rc under this folder)
- A gates (gates/): install, lint (probe-red ok), build, landed:verify item and notes, scan: all rc 0 (2026-12-23 12:57; no file of the item changed since).
- B probes: P1 (p1/, 5 runs rc 0), P2 (p2/, 2 rc 0), P4 (p4/, 2 rc 0), P3 census (p3/, 17 derivations x 2 answers, rc 0 each: beyond 0 everywhere).
- Stage 1 of the 45 mutants (mut/*.hand.*): 43 killed. Stage 2 (mut/*.s2*): M1f killed by ladder-integrated-river 'seed 1'; M3c SURVIVED switched.test.ts (13/13 green).
- P5 (p5/, mirror3; probes/zz-probe-seed.test.ts): M3c against pristine on 4 towns: roots equal, 7 of 4716 rows of recorded seeds differ (5 pieces, 1 cm to 42 m) -> M3c is NOT equivalent.
- m1f/: a whole-file run of M1f that the seat started and STOPPED (m1f/STOPPED.txt) once stage 2 had killed M1f; nothing to read there.
- Static reading of every source and test against the seven lines: in the verdict draft, plat/docs/build/checks/M0-b-03-s11.md (sections (1) - (5)); fold of the results so far: fold-2026-12-25-0925.txt.
- The builder's notes section, C-0574 and L-0988 were opened only after plan.md and mutants.py existed.

## THE JUDGEMENT SO FAR
- Lines 1, 2, 4, 5, 6, 7: confirmed on all that has run.
- LINE 3: source, three pins, two named mutants, census confirmed; ONE failing point: the seed of a piece read again has no pin
  (M3c survives every test of the round and is not equivalent). By the brief ("a survivor on a stated promise you do not find
  equivalent stays a BLOCKER") the verdict is FAIL with line 3's one point, whatever the remaining gates show; a red of NEAR,
  the disk readers or RELATED that the round causes or leaves is a FURTHER failing line.
  required_change (draft): "PIN: on a hand fixture in which the reading again moves the pole of a piece (a block, and a half of a
  split block), the recorded seed (`seeds` and the list's entry) is the pole of the part of the finished edge that holds it
  (`poleOf`), not the seed the piece stopped with. MUTANT: `const seed = s.seed` in `record` (plan/ladder.ts:1110). Nothing else of
  line 3 is failing."

## RUNNING: chain.sh (pid in chain.pid; chain.done at its end)
D NEAR at full strength (near/, near.log, near.rc; 8 chunks of six files, 3 at a time; chunk-000 holds the four ladder-faces files
and both judge files and is the long one), then E the six disk readers at 1000 (scans/), F RELATED@1000 (related/chunk-NN, 319 files,
seed 58120713), H every red file alone in the tree and on the round's base in mirror2 (alone/).

## NEXT, after chain.done (the seat that follows the waiter)
1. `python3 fold.py` (reads everything); `cat near.log | tail`; near.rc, scans/scans.rc, related/*.rc, alone/index.txt.
2. Judge each red: on the brief's declared list (declared-reds.txt; expected in RELATED: site/summary canary, s5ab/held seed 13,
   s5ab/q173 x2) -> a note; on no list -> alone/<n>.tree.* and alone/<n>.base.* (expected: s5cd/trim x2 and siting/selection x2,
   red on the base too: the builder's N-s11-6 / N-s11-7) -> a note with the seed; a red of the round's own tests or one the round
   causes -> a failing line.
3. Refusal census (J264): the fabric folders' own figures in near/chunk-00[2-6].log (unchanged pins = before equals after), and
   0 districts refused in P1/P2/P3 for the plan; say so in the verdict.
4. Fill every PENDING of the verdict draft, settle "Verdict", write the ledger row (next free L-id; L-0988 is the builder's),
   remove the DRAFT paragraph.
5. Append the notes rows drafted in the verdict's section (3) to checks/M0-b-03-notes.md under a new section
   'Hardening round S11 — the closing check's notes (lane `check/M0-b-03-close-s11`, 2026-12-25)'.
6. `corepack pnpm scan` in plat/ (0 unreviewed for the lane's own text), then
   `corepack pnpm landed -- check-M0-b-03-s11 --lane check/M0-b-03-close-s11 --wave flow-7 --owns plat/docs/build/checks/M0-b-03-s11.md`
   and `corepack pnpm landed -- check-M0-b-03-notes --lane check/M0-b-03-close-s11 --wave flow-7 --owns plat/docs/build/checks/M0-b-03-notes.md`
   (that record's owns today: the notes file alone — read it first, J826), and the CLEAN-ROOM row.
7. Delete node_modules of mirror, mirror2, mirror3; LANDED line; return the structured result (fail: line 3's point, plus any red of step 2).

## Mirrors at the hand-off
mirror, mirror2, mirror3: every source of plan/ and bentCutFabric.ts compared equal to the tree at 09:19 (every mutant restored);
mirror holds the probe files zz-probe-*.test.ts (no source changed), mirror3 holds zz-probe-seed.test.ts. Part H of the chain turns
mirror2 into the round's base and back (alone/base-undone.txt says whether it compared equal). The tree was never written by a probe or a mutant.
