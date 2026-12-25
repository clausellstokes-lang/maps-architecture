# check/M0-c-01-close-s7 — probe plan (written 2026-12-23 about 08:02, BEFORE reading the author's S7 notes section, C-0566 or its CHECKPOINT detail)

Read so far: the brief; M0.md s3; the item in M0-work.json; docs/validation/spec-c02-s8-2026-12-22/README.md and probe/pins-gate-draft.test.ts.txt
(named by the brief); design 3.6 steps 1-2, LatticeSpec; the diff of the six siting sources against the base copy; slice.ts loop + finish;
levelset.ts keepsSides/selectionOf/levelSet/movedOutline; shore.test.ts; siting/index.ts.

BASE (BEFORE): the six changed sources' base bytes. slice.ts 74a5b00b… is the hash the S6 closing check recorded (checks/M0-c-01-s6.md).
The other five are authenticated by (a) reading the whole diff (it is the fix and nothing else) and (b) each base file's git blob id found
in the object store by name only (stat / idx lookup by python; no git command). mb = the tree with those six files put back.

## LINE 1 — my evidence
A1 seed 239 relief-60 coarse through S1-S3 (own probe test, the s3seeds harness's way): mb refused at S3 with the gate:2 message; ma commits;
   the gate's point and its distance to the nearest shore printed from the slice; neighbours coarse 91, 242 and default 239 as controls.
A2 the author's pins (shore.test.ts) green on ma, P1/P2 red on mb with the stated messages (seed 239's own x2, F-WALL x1).
A3 OWN hand sites (not the author's seeds/ponds): small sites 3, 11, 13, 5, a pond 10-26 cm beside each gate in turn, my own nearest-walk
   (both directions, whole cm, strictly between the nodes, > 27 cm and dry and the outline holding by my own ring test): the slice's gate at
   that point; one point in gates/gateSites/destinations/outline; commitS3Slice ok with the gate vertex at the point; routes, T, selection,
   other gates equal to the dry site's.
A4 OWN hugging edge (P2): the gate on another edge, count kept; and the cap (3 re-solves, then unserved, typed).
A5 P3 / NO SHIFT: digest store ma vs mb: small dry sites 1-600, river sites (x0/width/deck grid x seeds, N 3..6) ~300, flat CITY 1-12.
   Every record equal unless a gate of the mb slice stands within 27 cm of a shore (those listed: the DECLARED shift).
A6 census (J264): S3 outcome per derivation, both sides: throws / commit refusals over A5's river family through commitS3Slice where a
   hand-built water can be made (rivers = bands), and A1's towns. Never rising.

## Mutants (ma, restored cmp 0 after each; killed against shore.test.ts + the siting folder's light files)
M1  GATE_CLEAR_CM = attractCm - 1 (25)            — 'the distance compared with 25 cm'
M2  GATE_CLEAR_CM = attractCm (26)                — the +1 cm
M3  pinGates keeps the old outline (vertex left behind)
M4  gateSites built from b.gates (site left behind)
M5  destinations built from b.gates (destination left behind)
M6  clearPoint inward only ([-s])   M7 outward only ([s])   — 'the first direction only'
M8  keeps() ignored in clearPoint (the outline's check / the next point tried dropped)
M9  shut not passed to resolveOffDecks (hugging edge not blocked)
M10 shut replaced, not accumulated (kept over attempts)
M11 the loop's stuck question removed (asked only in finish)
M12 clearPoint without !inWater
M13 resolveOffDecks shuts one direction only
M14 tie order [s, -s] (outward first)             — a stated tie rule in the code comment; survivor = judge
M15 movedOutline without keepClear                — the plaza's clearance on the moved outline; survivor = judge
M16 stuck gate's re-solve not counted (resolves cap bypass) — loop end; expect timeout/kill or equivalent
M17 nearShore reads only the first face

## Gates (the tree)
install --frozen-lockfile, lint (probe-red quoted), build, NEAR = packages/layout/test/siting at full strength (near.sh), the scan tests
(files of test/siting that read sources from disk) at PLAT_FUZZ_RUNS=1000, RELATED@1000 over the six changed sources in chunks of 12 under one
recorded seed, landed:verify flow-7 --item M0-c-01, corepack pnpm scan (if summaries/M0-k-07.json exists).

## Checklist extras
API frozen (siting/index.ts, layout barrel: no export added/removed); record owns/hashes; C-0566 names the shift, before/after, C-0017, C-0397;
notes 'Hardening round S7'; author's CLEAN-ROOM row; message texts; no arena write in src/siting; Math members (lint).

## Blocker hunting (honest inputs)
B1 finish() with a stuck gate would drop gates silently — reachable? (loop reading: no; probe by A4/A5 counts n = gates+unserved+drops)
B2 a moved gate within minEdge of a neighbouring outline vertex (keepsSides does not ask) — measure the min gap over A3/A5 moved slices
B3 determinism: same slice twice, and under a permuted face order
B4 a gate near TWO shores / a shore of a second face; a gate whose edge crosses the water (dry deck-edge gate)

## STATE AT THE HAND-OFF (2026-12-23 ~08:30) — for the fresh seat of this lane

Done and on disk (READ, never re-run): logs/ (mirror builds; shore.test.ts on ma 36/36), store/try.jsonl, store/diag-ma.jsonl,
diag-mb.jsonl, diag-ma-clear60.jsonl (finding F1, see notes-draft.md), store/p1-ma.jsonl / p1-mb.jsonl (36/36 commit after, 36/36
refused before), gates/install|lint|build rc 0, store/town-m{a,b}-c239 (LINE 1's own evidence: refused before, committed after).
Mirrors: ma = AFTER (tree + test/zcheck/own.test.ts), mb = BEFORE (six base sources + own.test.ts + test/siting/lattice-rows-base.test.ts,
the base's test file), mc, md = copies of ma for the mutants. The one scratch mutation made by hand (GATE_CLEAR_CM = 60 in ma) was
restored and compared (cmp 0). The TREE was never mutated; the only tree files this lane wrote are docs/lane-events.log lines and
plat/docs/build/checks/M0-c-01-s7.md (the draft).

The chain (chain.sh; re-entrant; chain.pid, chain.done): B pins-mb + mut/BASE; C mutants M0-M20 (mut/<id>.rc, .json, restore.log);
D own probes (store/jobs.txt → store/<name>.rc, .jsonl); E NEAR (near/near.rc, near.log); F gates/scantests; G RELATED@1000
(related/list.json, files.txt, chunks.txt, chunk-NN.rc/.json/.log, seed 823190477); H gates/verify, gates/scan.

NEXT STEPS after chain.done
1. `python3 sum.py > summary.txt` and read it. If the chain died (no chain.done, pid dead): restart it the same way (it skips what has an rc).
2. Judge: (a) LINE 1 rows; (b) every mutant KILLED, or the survivor judged — M14/M18/M19 may survive: M14 = the tie rule of C-0566 (1)
   (a stated rule: if it survives look whether any hand/p1 record has a two-sided tie (`want.at` of two points; sum.py prints the count) —
   equivalent on everything measured → note N-s7c-5, tightening; it is no promise of the brief's line), M18 = strictly between the nodes
   (reachable only where no clear point lies short of a node: the hug cases; equivalent otherwise), M19 = the order of the two questions;
   a survivor among M1-M13 (the line's named mutants and their kin) is a BLOCKER unless shown equivalent; (c) NO SHIFT: digests equal on
   every record whose BEFORE slice has no gate within 27 cm of a shore; each differing record listed as the declared shift; (d) census:
   riverc commit outcomes before vs after never worse, towns c239 refused → committed, c242 refused both sides (M0-c-02 S8 line 1's),
   c91 equal; (e) NEAR rc 0; (f) RELATED: every red either on the head's declared list (brief) or replayed ALONE at one worker with
   PLAT_FUZZ_SEED=823190477 PLAT_FUZZ_RUNS=1000 in the tree AND in mb (the base) — red on the base too = a note for the session
   (N-s7c-6), green alone = a load flake; a red of test/siting or one this round causes = a failing line; (g) verify rc 0, output quoted.
3. Fill plat/docs/build/checks/M0-c-01-s7.md (every PENDING), append the notes section from notes-draft.md to
   plat/docs/build/checks/M0-c-01-notes.md, the CLEAN-ROOM row (next free L- id; what was read: the brief; docs/ARCHITECTURE.md §3.6 steps
   1-2, LatticeSpec and greps of that file; docs/validation/spec-c02-s8-2026-12-22/README.md and probe/pins-gate-draft.test.ts.txt, named
   by the brief — prototype.diff NOT opened; plat/; the builder's scratch base copies base-siting/, base-test-siting/ and census.sh under
   waves/build-M0-c-01-s7 (the base's bytes, authenticated by blob id), nothing else of the author's folder; harness-injected context: none used).
4. `corepack pnpm scan` in plat/ after the texts are written: 0 unreviewed in OUR text (the builder saw one hit not ours:
   packages/layout/src/districts/s6.json:7 — report it by check/file/line only).
5. Records: `corepack pnpm landed -- check-M0-c-01-s7 --lane check/M0-c-01-close-s7 --wave flow-7 --owns plat/docs/build/checks/M0-c-01-s7.md`;
   check-M0-c-01-notes re-landed with EVERY path its record owns (read `owns` in docs/build/landed/check-M0-c-01-notes.json first; today
   it is the notes file alone); then `corepack pnpm landed:verify -- flow-7 --item M0-c-01` again, quoted.
6. Delete node_modules in ma, mb, mc, md; LANDED line; structured result. Verdict PASS when (1) leaves nothing failing and no blocker;
   F1 (N-s7c-1) is reported in the result's report text as a finding for the session, not as a failing line.
