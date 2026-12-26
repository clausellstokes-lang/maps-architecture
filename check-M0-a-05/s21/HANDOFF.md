# check/M0-a-05-close-s21 — what the next seat needs (seat 1, 2026-12-25)

State: the tree is clean (no mutant ever touched it; the gates ran in it: install, lint, build, scan, landed:verify, all 0, logs D/gates/).
Mirrors under D: m0 pristine + my probe file; m1..m3 mutants' (restored by sweep.sh / survivors.sh after every mutant); mw = the tree with the
write off (m01), N-7 golden set back, shapeProblems -> [] (ON PURPOSE, the census's third side); mb = the round's base copy.
The verdict draft is IN PLACE: plat/docs/build/checks/M0-a-05-s21.md, every open row marked PENDING <log>.

## When chain.done exists (REUSE every log that has its .rc; run nothing twice)
1. D/mut/table.txt: every mutant KILLED? A SURVIVOR: read <id>.full.rc / <id>.wide.rc (survivors.sh). Still alive: judge equivalence yourself
   (m21: is an indexed EDGE role ever among a chain's rows in the kill set? m16/m15/m30: read the code path) - a survivor on a stated promise
   that is not equivalent is a BLOCKER (the brief); a survivor on a promise of MINE that the entry does not state (m14, m17, m24, m30) is judged
   by the blocker rule: a wrong result on an honest input, or a hardening note.
   m31's log gives LINE 4's 'settlement off' first failing case; m01's is recorded in mut/ids.md (the first sequence, seed 16).
2. D/probes/p1.log (3 passed expected), D/probes/own-<seed>.log x3 (full strength 10^4; quote the kinds/refused line).
3. D/census/summary.txt: counted refusals base = tree per property and seed; outcomes (code, class, detail) differing base/tree = 0; base vs
   the write-off tree lines differing = 0 (hash included) -> 'rows and nothing else'. N-7 in mw green under the old golden: grep the off-*.log
   for failures (off-*.rc 0). If base/tree outcomes differ anywhere: that is a refusal or route moved by the round = judge as its own shift.
4. D/near.log: 'near rc=0: N of N files, ... failed 0'. A red: re-run it ALONE at one worker, same seed (D/near/seed), then on mb, before judging.
5. D/scan-run.log: expected reds = S18's six (derived [100, 79, 343, 1394, 194, 195]; ladder LINE 4 (i) main 222 bandUnion 'the second rung did
   not run', (iii) 1 for 2, (v) 3 for at least 4; ladderfuzz LINE 6 (A) 0 for above 0, [] for the five rows from [222, bandUnion, null]) +
   vertexcontact 'draw 1525' (+ hardening 'Q58's partner' if it reads sources). A NUMBER THAT DIFFERS is this round's own shift.
6. D/related-run.log: every red against the brief's declared lists (Q152 six; Q296 two trims; summary.test.ts canary; S18's shift: hardening
   'Q58's partner', vertexcontact 'draw 1525', q133; S18's six; J176 bench Mac reds; Q229 three 5000 ms timeouts; hausdorff KI; Q191/Q282/Q295/
   Q263 seed-dependent). The build lane also met buffer.test.ts 'Q211: the chain the scratch overlay finds no route on ...' (its N-s21-4: red on
   the base alike). ANY red on no list: alone at one worker, same seed 20261225, in the tree AND in mb (base) before it is charged to the round.
7. Fill the verdict (§1-§6), append notes rows to plat/docs/build/checks/M0-a-05-notes.md (section 'Closing check S21': ids N-s21-c1...),
   corepack pnpm scan (0 unreviewed), then the records:
   corepack pnpm landed -- check-M0-a-05-s21 --lane check/M0-a-05-close-s21 --wave flow-7 --owns plat/docs/build/checks/M0-a-05-s21.md
   corepack pnpm landed -- check-M0-a-05-notes --lane check/M0-a-05-close-s21 --wave flow-7 --owns plat/docs/build/checks/M0-a-05-notes.md
   (that record owns the notes file alone: read), the CLEAN-ROOM row L-1242, the LANDED line, delete the mirrors' node_modules.

## Notes rows already owed (none a blocker)
- the question for the managing seat on L-1241's two readings beyond the entry (bend.mts first lines; round-a05-s21.json key names) - rule (8).
- the build lane's two read-only git commands (disclosed in L-1241 and its notes).
- ownVertices also walks a path between two visited-twice vertices with no landed point between (the entry names landed-landed and
  landed-twice only): can only add a bend of this insertion's own route; hardening note at most.
- offSegment multiplies in doubles before BigInt: exact while |coordinates| < 2^25 cm or so; beyond, a bend's distance could round (M4 note,
  if the kernel's coordinate range allows it: check src/arena's bound before writing the row).
- the build notes' own N-s21-1..5 stand as the session's (Q298 loader gap; N-s21-2 an entity given again splits its own run: base alike).

## What seat 1 read (for the CLEAN-ROOM row L-1242)
the brief (JSON 'check'); plat/docs/build/M0.md §3; docs/AMENDMENTS-2026-11-11ab.md items 997-1002 (named by the entry); tools/session/near.sh,
tools/session/gates/{gates-related.sh,scan-list.py} (head); plat/packages/kernel/src/insert/{insertChain.ts (the round's parts, run's tail,
passes, rollback), snapRound.ts addRows, stretch.ts recordSplit + ChainCtx}; src/tx/relevel.ts settleShapeRows (head); test/insert/step3-5/
{ownPoint.test, shapeOracle, shapeOracle.test, ownPoint.fuzz.test}.ts, gen.ts genOwnPoint, bfuzz.test.ts N-7, caps.ts recordCounts/CaseLog,
lifecycle.test.ts (grep), test/tx/support.ts (signatures); plat/vitest.config.ts, package.json; the build lane's base copy
/home/user/maps-scratch/waves/build-M0-a-05-fix-s21/base (diffed and copied as mb; the names of that lane folder listed, nothing else of it
opened); AFTER the plan was written: checks/M0-a-05-notes.md § 'Hardening round S21', choices C-0711, CLEAN-ROOM L-1241, landed records
(M0-a-05, build-M0-a-05-notes, check-M0-a-05-notes), checks/M0-a-05-s16.md (its head, for the form). Nothing under docs/validation/ opened.
No git. Harness-injected context: the workflow's task text, a commit-attribution reminder, tool/skill listings, task-tool reminders (unused).

## Confirmed by diff against the base copy (seat 1; for §0 / §1 of the verdict)
- certificate, fifthPass, gates, reentry, router.test.ts: ONE change each - `dissolvableProblems` and `ins` are taken from shapeOracle.js
  instead of support.js (the oracles ride along; nothing loosened). lifecycle.test.ts gains the two pass4 pins (line 161 on); gen.ts genOwnPoint.
- THE LOANS as the entry names them: tx/shape.test.ts `plant` adds the row only where the vertex does not carry it, and its header sentence;
  tx/removals.test.ts 'split restoration with a finer chain running THROUGH the vertex ...': level 3 -> 2, the kerb's route gains 2000,2000,
  title; faces/planned.ts gains `shapeRows` / `dropShape`, used in two places there and in netRecord.test.ts `byOperations`. No other file.
- src/insert/index.ts and the barrel are not in the diff: no export added (API frozen).
- No TODO / .skip / .only / notBuilt in the four new test files.
- check-M0-a-05-notes (the record) owns plat/docs/build/checks/M0-a-05-notes.md alone (lane check/M0-a-05-close-s16 today).
