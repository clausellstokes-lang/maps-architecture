# HANDOFF — M0-a-05 round S18, lane build/M0-a-05-fix-s18 (written by the first build seat)

D = /home/user/maps-scratch/waves/build-M0-a-05-fix-s18/chain . Chain: `chain.sh` -> `run.py` over `jobs.jsonl` (518 jobs, made by
`mkjobs.py`; one line per finished job in `run.log`; logs, rc, reports in `out/`, the census in `../census/{base,tree}/`). Re-entrant:
start it again with `cd D` then `setsid nohup bash D/chain.sh > D/chain.log 2>&1 < /dev/null &`. The foreign run `zzjoint.test.ts` in
/home/user/maps-scratch/spec-wt/plat is ANOTHER session's: never stop it.

## The tree is consistent. DONE (all in /home/user/maps-architecture/plat/packages/kernel)
- src/insert: `insertChain.ts`, `snapRound.ts`, `stretch.ts`, `rewalk.ts` — FINAL (tsc clean, `corepack pnpm lint` exit 0 on them). LINE 1 (the gate route; in the source `portRoute`, `Port`, `portSearch`,
  `writePorts`, `PORT_*`: tools/lint's kernel-boundary allows no 'gate' in kernel/src — comment at `Port`; second fifth attempt with it first), LINE 2 (`beyondL0` -> E_LEVEL before the fifth pass), LINE 5 (r8's anchored second reading removed:
  same test as `beyondFifth`), LINE 7 (b) (tryCuts reads p.vertices per access). Do not touch them: every measure of the chain is on them.
- test/insert/step3-5: new walk.ts, gates.test.ts, gateCases.ts, certificate.ts, certifyChain.ts, certificate.test.ts, fifthPass.test.ts,
  register/s18-gates.json; edited fidelity.ts, fidelity.test.ts, bfuzz.test.ts, caps.ts, noseat.ts (noSeatS removed), router, q104, reentry,
  snapRound, sliver, stretch tests. All green.
- Mutant table: ../mutants/table.txt (dev/mutants.py; logs mutants/<name>.log): every one KILLED but C-RIM (argued equivalent, below).
- Copies: ../probe/{base,tree}/plat = base / tree with insertChain.ts instrumented by ../probe.py (inert counter; ZZINS, ZZFIFTH);
  ../probe/line6-{base,tree} = fidelity.ts wrapped to judge by both judges; ../probe/final = the tree, uninstrumented (RELATED runs there).

## Figures at hand
- Dev replay of the 196 residual refusals + 16 set inputs (../dev/all.jsonl; list ../dev/all.tsv): 66 commit (59 'YES' + 7 formerly OPEN:
  -6203 mandatory 3206, -7817 constructive 223, 5309 random 6041, 7901 random 3102, -6803 constructive 1466, -7411 random 14, and the form
  (1') row 20261013 mandatory 7785), 19 E_LEVEL (17 U1 rows, 8101 random 6419 (80 cm outside), -6607 random 6565 way:b1 (74 cm)), 111 counted.
  Set: 9 commit (integrated 310 751, flat 3 8 10 11 16, Q211, trio class C), 7 refused (integrated 73 243 999, relief-60 183 x2,
  relief-3000 77, flat-9). 0 bad commits. Work over the 212: 9 746 092, max 1 653 463 (6703 random 1372).
- Certificate: cut on 29 known walls, the L0 rows, 7 formerly OPEN rows, set 999 and relief-60 183 x2; -6607 mandatory 9428 way:m reopened.
- N-7 slice: 1 862 lines base = tree identical, GOLDEN 045e8cc2... unchanged (../n7).
- Rungs (out/rungs.*.jsonl): 310, 751, flat 3 8 10 11 16 buffer -> overlay on the tree. So M0-e-04's layout/test/districts/q133.test.ts moves:
  'A and B2 on the long run (… 751 …): the buffer rung stands' and 'buffered' [73,243,253,310,476,751,999] -> [73,243,253,476,999]; its
  header/fixture `rung` fields. To DECLARE with the re-pin rehearsed in a mirror (never edited in the tree).
- C-RIM's argument: the band is convex (a stadium), a lawful arc keeps minEdge from every edge but those at its ends, so along the arc's inner side a
  lattice path within 1.5 cm of it lies inside the band and meets no edge; at its ends the gate itself joins the cells round it. The rim adds nothing a
  committed chain needs; it widens the flood only (the safe side). 0 readings differ on 1 022 pass-5 chains and 167 refusals of the slivery family.
- C-LEAK: pinned on what it changes (certificate.test.ts 'what the certificate leaves open', sliver 679 / 6; also sliver 927 / 8), KILLED; no
  committed chain needs it (the test file's head comment).
- LINE 5: FAR2 pinned in reentry.test.ts (sliver 20379, 20766, 27388, 30619, 41422, 53375, 55972); P5-NOEXT (30828); P5-INSIDE, P5-ENDRULES, DEPTH by
  fifthPass.test.ts's type-checked scan; S-ANCH / S-PLAIN: r8's anchored reading removed (same obstacle as beyondFifth; stretch.test.ts property);
  events over the registers: r8 plain kept 2, anchored 0.
- LINE 7 (b): 0 stale reads change an outcome over 1 022 pass-5 chains in kernel-tiny (sliver 0-60000 and dense, ../dev/t1.out); pinned by scan.
- The split tracking of the run's own path (`ownPairs` / `walkedAt`) was removed again: a vertex an own edge was split at stands on one edge too many
  whatever half the journal names; 212 of 212 replays unchanged.

- After the renaming (and the removal of the split tracking) the 212 replays are identical to all.jsonl (dev/cmpall.py ren: 0 differ) and the G-* / LVL-*
  mutants were re-killed (dev/mutants3.out). The probe copies hold the renamed sources; the rungs and the first backbone files were measured before the renaming.
- Declared: r8's anchored second reading removed; outcome changes none.

## LEFT, in order
1. When chain.done exists: `python3 D/an_census.py -v -t` (UNEXPLAINED must be 0, no rise), `python3 D/an_work.py` (no new E_WORK_LIMIT; tests that
   moved), diff trio / bands / bandsbfuzz / q211 / q212 base vs tree, `sound.rc` 0 (a cut on a committed chain is red), roots, line6
   (base judged 130 070 / 0 red expected; the seed run exactly one verdict changed), RELATED reds against the known set.
2. LINE 3's list: `plat/docs/build/checks/M0-a-05-s18-evidence/residual-cases.tsv` from census/tree/*.cert.jsonl (+ the set's refused inputs):
   project, seed, property, case, way, class, code, certificate, mark — 'form (1')' and the two '(ii*)' rows marked OPEN, not certified.
3. caps.ts: table, MEASURED_*, MEASURED_COUNT, rates, caps, comment lowered to the tree's 31-seed measure; router.test.ts's ratchet asserts with it.
4. In a mirror of the final tree: NEAR (kernel + kernel-tiny test/insert/step3-5 full strength), undo oracle (PLAT_UNDO_ORACLE=1 over step3-5 +
   test/tx/write-door.test.ts + door.test.ts), scan tests (grep -rlE 'createProgram|readdirSync|readFileSync' … at PLAT_FUZZ_RUNS=1000).
5. Rehearse the declared re-pins. Notes section 'Hardening round S18', choices row(s) C-0530…, CLEAN-ROOM row, landed records (M0-a-05 and
   build-M0-a-05-notes with owns = its two paths + the new evidence file), gates (install, lint, build), LANDED line, delete mirrors.
