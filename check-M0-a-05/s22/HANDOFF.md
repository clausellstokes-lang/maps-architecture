# check/M0-a-05-close-s22 — what the next seat needs (seat 1, 2026-12-26)

D = /home/user/maps-scratch/waves/check-M0-a-05/s22. The brief: the JSON key "check" of
/home/user/maps-scratch/session-fix-leg2/briefs/prompts-a-05s22.json (print it whole first). COMMAND FORM (J883): literal absolute paths,
no rm / mv / '>' on a glob or a bare variable.

## State
- The TREE is clean: no mutant and no probe file ever touched it. Run in it so far: the fast gates (D/gates/*.log, all rc 0) and, by the chain,
  NEAR / pin (v) / scan tests / ladder / RELATED (read-only runs).
- Mirrors under D: mb = the round's BASE (S21's finished tree, from this lane's s21/m0) + probe files b, c, d; m0 = the tree's copy + probe
  files a, b, c, d (packages/kernel/test/insert/step3-5/zzProbeS22{a,b,c,d}.test.ts); m1, m2 = mutant mirrors (sweep.sh and survivors.sh copy
  the three sources back from m0 after every mutant; m1 also gets zzProbeS22a for the wide run); mg = the tree with the gate route OFF ON
  PURPOSE (insertChain.ts: `GATE_OFF`, portRoute returns null) for the census's third side.
- The verdict draft is IN PLACE: plat/docs/build/checks/M0-a-05-s22.md, every open row marked PENDING <log>.
- plan.md = the probe plan (written before the author's notes were read). mut/mut.py = the 41 mutants (--list, --what, --kill).

## When chain.done exists (REUSE every log that has its .rc; run nothing twice)
1. D/mut/table.txt (python3 D/mut/table.py prints it anew): every mutant KILLED / SURVIVED, with full / wide for survivors.
   EXPECTED ALIVE and how to judge (judge equivalence YOURSELF; a survivor on a promise the ENTRY states that is not equivalent = BLOCKER;
   a survivor on a promise of MINE the entry does not state = blocker rule: wrong result on honest input, else a hardening note):
   - b7 (extended pass admitted): the ENTRY says equivalent (8 000 cases). If killed anywhere: say so, no fault.
   - b9 (nothingFiner dropped), b13 (last edge's length), b22 (vertices' distances; every vertex has an edge that the edge tests meet),
     b10 (clear set not handed on: cost only? the count pin 135 readings may kill it), b19 (finer geometry in the box), a7 (grid box alone:
     a superset of records). The author's notes argue L2-FINER / L2-DEGREE / L2-SHORT-LAST equivalent; read the code path before agreeing.
   - b11 (wholeBreach skips EVERY clear vertex) and b21 (clear set never emptied) are SAFETY promises of the entry ('the vertices whose two
     edges were', 'a set ... that every pass empties at its start'): if alive after full + wide, try to build a case (a clear vertex whose
     second edge is laid the long way and breaches clearance; a stale id from an undone pass) before judging; if no honest input can
     separate them, say why (b21: `clear` is a local of run(), so the promise holds by construction; the mutant shares one set).
   - e8 (seat given up reopens): the seat is computed once; pinned by 'a seat given up ... has nothing left'.
   - d4 (kept writes reversed), d5 (dead kept, live dropped): mine; (b)/(d) bit-for-bit pins should kill.
   - c1 must be red by gateEnds.test.ts 's22/outside-the-frame' ALONE (read mut/c1.json: exactly that one test).
2. D/probes/p1.out (two lines: N cases, chains, limited runs, readings before/now; 'all equal') and probes/p1.rc = 0.
   D/probes/p2.log = p2sum.py's summary: 'ANY OTHER DIFFERENCE: 0' expected; tree refused with the text 0; given up as-before all; problems 0.
   D/probes/full-88120431.log, full-5150117.log (rc 0; grep 'round S22' / 'LINE 4' / 'LINE 5 (iii)' lines for the counts).
3. D/census/summary.txt: counted refusals base = tree per property and seed (never rising); base vs tree cases that differ (expect 0, or
   only chains the gate route committed beside a standing vertex: name each with its detail); 'ONLY THE GATE ROUTE COMMITS THEM' count and
   'LOST BY THE WIDER FORM' count (the census rule: more than one in ten lost would go to the managing session; the author: 66 / 0 over
   S18's 32 seeds). The gate-off logs may show red tests (caps): that side is a measuring stick, its .rc is not a gate. If base/tree
   insertions logged differ in length, the draws moved (families.ts) = a finding.
   Lawful-input refusals met (J264 / J290): list seed, property, detail (grep the tree-*.cases for E_INVARIANT 'no route'), class LAWFUL,
   MAKE-IT-SUCCEED at M4 (notBuilt #2), none moved by the round.
4. D/near-run.log: 'near rc=0: N of N files, ... 0 failed, seed 771204022'. A red: alone at one worker, same seed, then on mb, before judging.
5. D/probes/pinv-tree.log rc 0 (green in the tree); pinv-base.log: red expected (Q346; if the mirror cannot run the testkit project
   for a path reason, say so: the base's red is declared anyway).
6. D/scan-run.log: expected reds = S18's six (derived [100, 79, 343, 1394, 194, 195]; ladder LINE 4 (i) main 222 bandUnion 'the second rung did
   not run', (iii) 1 for 2, (v) 3 for at least 4; ladderfuzz LINE 6 (A) 0 for above 0, [] for the five rows from [222, bandUnion, null]) +
   vertexcontact 'draw 1525'. A NUMBER THAT DIFFERS is this round's own shift (name the line that moved it).
7. D/ladder.log: the author's N-s22-4 says red by the record's literals (`expected [] to equal [[222, bandUnion, null], …(53)]`) while no
   network is refused. Confirm from the log: the assertion that fails, and that the refusal list / problems assertions before it pass.
   That is M0-a-09's record (the session's), a note, not a line of this round — unless a network is REFUSED (then LINE 4 is not done).
8. D/related-run.log: every red against the declared lists (Q152 six; S18's six + 'Q58's partner' + 'draw 1525'; buffer 'Q211: the chain …';
   Q296's two; the site summary canary; J176 bench Mac reds; Q229 three timeouts; hausdorff KI; seed-dependent Q191/Q282/Q295/Q263;
   ladder-coverage/entry.test.ts is run in the TREE here, so it should be GREEN). The author reports 19 red of 576 files, 9 281 passed.
   ANY red on no list: alone at one worker, same seed 20261225, in the tree AND in mb before it is charged to the round.
9. Fill the verdict (every PENDING), append the notes section 'Closing check of S22' to plat/docs/build/checks/M0-a-05-notes.md (rows
   N-s22-c1 …, below), run `corepack pnpm scan` in plat/ (0 unreviewed; reword own text if hit), then the records (read each record's
   `owns` first; today check-M0-a-05-notes owns the notes file alone):
   corepack pnpm landed -- check-M0-a-05-s22 --lane check/M0-a-05-close-s22 --wave flow-7 --owns plat/docs/build/checks/M0-a-05-s22.md
   corepack pnpm landed -- check-M0-a-05-notes --lane check/M0-a-05-close-s22 --wave flow-7 --owns plat/docs/build/checks/M0-a-05-notes.md
   the CLEAN-ROOM row L-1244 (after the build lane's L-1243), `corepack pnpm landed:verify -- flow-7 --item M0-a-05` once more, the LANDED
   line in docs/lane-events.log, then delete the five mirrors' node_modules (literal paths) and return the structured result.

## Figures measured by seat 1 (all CONFIRMED, executed)
- Gates in the tree: install 0 ('Already up to date'), lint 0 ('lint: probe-red ok', 'lint: 9 whole-tree checks'), build 0, scan 0
  ('120 hits ...; 120 allowed, 0 unreviewed'), landed:verify 'flow-7 --item M0-a-05: ok (1 record)'.
- Kill set on the pristine mirror (mut/base.json, 1000 runs, seed 20261226): 8 files, 240 passed, 0 failed.
- p3 (probes/p3-m1.out instrumented tree; p3-mb.out base): 751 seats (57853, 80850) v39 and (57875, 80875) v41, 243 arcs, 13 of 32 states,
  no path, both searches; flat-8 seat (-83676, 16571) v60 7.3 cm from the asked point, end on its rings, 106 arcs, 15 of 59 states, no
  path, both searches; both refusals = the s15 register's text. Base: 751 commits with its end at (57875, 80832); flat-8 with its start
  at (-83702, 16561) (20.6 cm) and end (-83755, 16078).
- pin (v) triangles (probes/pv-mb.out, pv-m0.out): default engine base 190418.5 -> tree 682701 = exact; overlay alone refused in the tree.
- p2 smoke (300 seeds): 5 kept batches base 'outside its promotions and demotions' -> tree ok; nothing else differs; tree 300/300 ok and
  300/300 given up as before.
- p1 smoke (60 sets): 332 chains, 120 limited runs, all equal; readings 303521 -> 261973.
- s18-gates.json: 13 common cases equal as JSON and in order; level, cut equal; 751 moved to `refused` (new `why`); new case
  s22/outside-the-frame. families.ts holds all 92 lines taken out of bfuzz.test.ts verbatim. RELATED's list: 576 files; scan list: 39.
- Mutants so far: a1, a2, a3, a4, a6 KILLED.

## Notes rows owed (none a blocker so far)
- N-s22-c1 A QUESTION FOR THE MANAGING SEAT (rule (8), J825 (3), J871): L-1243 discloses readings in docs/validation/gate-route-2026-12-25/
  beyond the files the entry names (README.md, cure-end.diff, sweep.mts.txt, rings2-5.json): tri.mts.txt, lib.mts.txt, case0.json,
  case2-7.json (the README names the two case files as the inputs of its figures; pin (v) asks for 'the README's three areas'). This lane
  opened README.md and rings2-5.json only (and listed the folder's names). By the README they are the managing seat's own trial scripts
  and inputs, no research / capture / reference data. Verdict on every line of code given in full all the same.
- N-s22-c2 pin (v): the triangles confirmed by this lane's run; the gate's case by the agreement test at the seed (pinv-tree); the
  nine-point chain's area (8 473 345.5 -> 9 471 202.5) is the author's figure, not run again (its input file left shut).
- N-s22-c3 the entry's charge '+7 / +6' is corrected by the source for an L4 batch (6 / 5), C-0712 says so; b16 is the mutant.
- N-s22-c4 LINE 3: the check is a second guard (openArc already asks an L0 record round each new edge's midpoint); the 250 000-case
  search is the author's count, not re-run; my reading of openArc agrees.
- N-s22-c5 the author's N-s22-4 (ladderfuzz's record at full strength) — confirm from ladder.log; for the session (M0-a-09's file).
- N-s22-c6 lawful-input refusals met in the census (fill from census), and the two registered chains (flat-8, 751): LAWFUL, refused,
  MAKE-IT-SUCCEED at M4 (notBuilt #2's residual), declared and ruled; the refusal proven by the search's count (p3).
- N-s22-c7 two free ends that step 2 puts onto ONE vertex give the gate route nothing (the author's N-s22-1; by reading `next`: a path
  never returns to its start) — fails safe, the base's refusal stands.
- survivors' rows as judged.

## What seat 1 read (for the CLEAN-ROOM row L-1244)
the brief (JSON 'check'); plat/docs/build/M0.md §3; tools/session/near.sh, tools/session/gates/{gates-related.sh,scan-list.py} (heads);
this lane's own S21 scratch (s21/{plan.md,HANDOFF.md,chain.sh,census.sh,chunks.sh,survivors.sh,mut/sweep.sh,gates/run.sh}, its mirror m0 as
the base); plat/packages/kernel/src/insert/{rewalk.ts (the round's hunk), snapRound.ts (portSearch whole, writePorts head),
insertChain.ts (the round's hunks, portRoute, walk's loop, attempt, the passes)}, src/index/spatial.ts (IndexWrite, record),
src/tx/frames.ts (undoIndex), src/insert/index.ts, src/arr/index.ts + booleans.ts (signature); test/insert/step3-5/{clearGround,
takenBack,gateEnds}.test.ts whole, the diffs of bfuzz/certificate/gates/router.test.ts and gateCases.ts, families.ts (head), caps.ts
(CaseLog), support.ts and test/tx/support.ts (exports), register/{s18-gates,s15-routerset}.json (parsed); the landed records M0-a-05,
build-M0-a-05-notes, check-M0-a-05-notes, check-M0-a-05-s21 (owns); AFTER the plan was written: checks/M0-a-05-notes.md § 'Hardening
round S22' and § 'Closing check of S21' (head), choices C-0712, CLEAN-ROOM L-1243, checks/M0-a-05-s21.md (head, for the form).
AS THE BRIEF NAMES IT (rule (8)): docs/validation/gate-route-2026-12-25/README.md and rings2-5.json opened, the folder's names listed;
nothing else under docs/validation/ opened or listed. docs/lane-events.log: the lines of this lane and (printed by the same grep) of the
build lane. No git. Nothing of the build lane's scratch folder opened or listed beyond `ls /home/user/maps-scratch/waves/`.
Harness-injected context: the workflow's task text, a commit-attribution reminder, tool / skill / MCP listings, task-tool reminders (unused).
