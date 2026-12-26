# check/M0-c-04-close-s16 — probe plan (written 2026-12-26 before the author's notes, self-check lines or probes were opened)

Mirror: /home/user/maps-scratch/waves/check-M0-c-04/s16/mirror (the tree's plat/ as of 02:20, node_modules of its own).
Base: the builder's copy /home/user/maps-scratch/waves/build-M0-c-04-fix-s16/base (S14 + M0-c-01 S20), read; my own figures taken on it.

A. SHARED first: growth/shared.ts whole, then what mainRoads.ts (readShared, routing, spawnPrimaries' barred, stageCourse, laidOrTraced,
   traceStep) and boundary.ts (traceStage's core, olderStrips, beyondShared) read of it. One CHECKPOINT line 'SHARED: …'.
B. The four lines, each with evidence of my own:
   L1 made pairs through readNear/shareLine directly (rings of my own: flattened outer 40 m over 600 m; two places 100 / 400 m apart;
      near place 120 m; gate mid-stretch; gate 25 m / 20 m from the best seat; nowhere nearer than 160 m) and the two named towns;
      bars over my own census (3 %, fall-back 1 in 20, 7 ha at 150 m, gate in / gate out, half a second).
   L2 edges of the shared stretch carry both walls' rows; resolve closed; strips end on the older one's; water gate once; trace.ts loan.
   L3 gatesOf; no two gates within 60 m; shared gate among c.
   L4 foot: the pins; base against tree metres at the foot; THE ROADS LOST (addendum): base / tree / tree with the foot off /
      tree with a fall-back per pick (foot off once the pick is left out), town by town.
C. Mutants (targeted, each in the mirror, restored after): the brief's sixteen —
   L1 m01 asked for more and not read again; m02 eyes open (EYE_CM 0); m03 200 m not asked; m04 seat at the nearest point whatever
   the angle; m05 joint past the next gate; m06 older wall kept in the core (stageCourse);
   L2 m07 exemption for every wall over water; m08 ring from the planned line; m09 stop left out; m10 older wall in the trace's core;
   L3 m11 second gate on the same vertex (crossings on the stretch not taken out of xs); m12 shared gate left out of c;
   L4 m13 the pick's 80 m shut too; m14 second search left out; m15 the stage's outline for the unwalled stage; m16 way in as it was —
   and of my own: m17 gatesOf by Gate.enceinte alone; m18 `barred` not handed on; m19 routing keeps the land between; m20 SHARED_ENDS 0;
   m21 the 3 % fall-back of readShared left out; m22 WATER_CLEAR 0; m23 WEDGE_LEAST 0; m24 OWN_GATE 0; m25 SAME_STRIP 0 (no snap);
   m26 waterGatesOn empty; m27 the 100 m of the run not asked; m28 OLDER_GATE 0; m29 the retry on 'invalid' left out; m30 the
   joined line's self-crossing test left out.
   Kill tests: the round's own files (foot, shared-line, shared-towns, later-roads, later-bank, enceinte/joined) — NEAR.
D. Census of my own (base and tree): refusals (never rising), two-walled towns that come near, fall-backs with reason, land held /
   asked, pieces between two walls, roads left out, time of the second pass. The second edge at the water: relief-60 coarse 178
   and 239 at 1.6, and every drawn town whose report says 'lies over water'.
E. Gates: install --frozen-lockfile, lint (probe-red quoted), build; NEAR full on the final bytes (tools/session/near.sh);
   six folders at PLAT_FUZZ_RUNS=10 seed 779804154 against reds-after-s16.txt; the scan tests of test/growth at 1000;
   corepack pnpm scan; landed:verify -- flow-7 --item M0-c-04.
F. Verdict plat/docs/build/checks/M0-c-04-s16.md, notes rows, records, CLEAN-ROOM row L-1353, LANDED.

# HAND-OFF (seat 1, 2026-12-26) — what stands, what the chain decides, what the next seat does

## Done by seat 1 (not to be done again)
* Machine check, Node, budget; mirror built (`m-install.rc` 0, `m-build.rc` 0; `vendor/*/dist` copied by hand: the first copy left `dist` out).
* SHARED judgement (lane log, the line that begins 'SHARED:'; the verdict draft's section). Probe `probe/fuzz-shared.mts` (900 pairs, no fault).
* `landed:verify -- flow-7 --item M0-c-04` and the three other records: each `ok (1 record)`.
* Chain steps finished before the hand-off: see `chain.progress` (lint 0, scans 0).
* The verdict DRAFT: plat/docs/build/checks/M0-c-04-s16.md, every open row PENDING <store>.
* Read for the CLEAN-ROOM row (L-1353 or the next free): the brief; docs/ARCHITECTURE.md NOT opened this seat; plat/docs/build/M0.md §3; plat/packages/layout/src/growth/{shared,mainRoads,boundary}.ts and enceinte/trace.ts (the round's parts, and their diff against the builder's base copy); test/growth/s5ab/{shared-line,shared-towns,foot}.test.ts, rivertown.ts, pieces.ts, sitefix.ts (head), enceinte/joined.test.ts; tools/session/near.sh; checks/M0-c-04-notes.md 'Hardening round S16' (N-94 – N-102) and choices C-0802, AFTER plan.md; landed records M0-c-04, M0-c-02, build-M0-c-04-shared, build-M0-c-04-notes, check-M0-c-04-notes; docs/validation/walls-at-rivers-2026-12-25/{reds-after-s16.txt (head), reds.py} — named by the round's entry, nothing else there opened or listed; the builder's scratch as the verdict draft lists. Harness-injected context to disclose: the session's system prompt (tool and skill lists, a git-attribution reminder, the working directory, a UTC date) — none used; no git command run.

## The chain (`chain.sh`, steps in `steps.tsv`, one `.log` and one `.rc` a step, progress in `chain.progress`)
near    NEAR full, 34 files, 2 processes (near/; its own seed in near/seed)      -> decides gate NEAR; the mutants' baseline
cTb cBb the checker's census on the builder's 227 towns: tree, base                 -> refusal census, the bars, lost roads
cVb     the same on vB (a fall-back a stage; `fell` and `t2` in each record)        -> LINE 4: does a fall-back serve the lost roads; the second pass's time
cFb cWb vF (no foot), vW (foot in walled stages alone; vU, the last stage alone, was made and is NOT run) -> LINE 4: what the foot costs, and in which stage
cSb     vS (no second pass)                                                         -> LINE 1's bar: no town that shares without the second pass falls back or is refused by it
cTo cBo the check's own 188 towns, tree and base                                    -> the bars and the refusal census on seeds the builder did not hold; relief-60 coarse 178, 239 at 1.6
cTr     15 towns of the tree once more                                              -> the same digests (determinism)
mut     42 mutants, two at a time in mA / mB (mut/<id>.rc: 1 killed, 0 lives, 3 broken) -> every pin kills its mutant
bars    flat CITY 1 - 100 with each side's own checks.ts (bars/*.jsonl; bars.txt)          -> the bars' violations: the same kinds as the base's?
cT8 cB8 18 towns through S8 on the tree; on the base only those with a bug on the tree       -> no fault of a later stage on a shared line
near10  the six folders at ten draws, seed 779804154                                -> every red against reds-after-s16.txt
post    readers only: analysis.txt, near-vs-s16.txt, near10-vs-s16.txt, mut/summary.txt, s8.txt, mut/restored.txt

## The next seat, after `chain.done` (CONTINUE RULE; reuse every log that has its .rc)
1. `cat chain.progress`; every step's .rc. A census step with rc 1: read its c/<side>/r-*.log (a town that threw is a record with `threw`, not a failure of the step).
2. `analysis.txt`:
   * REFUSED base against tree, both lists: the census must not rise (the builder: 4 -> 3 on the 227). Class each refusal (LAWFUL / UNLAWFUL / OUR OWN INTERMEDIATE; verdict) as N-58 asks.
   * ROADS LEFT OUT and the table of lost roads: LINE 4 FAILS only if a fall-back serves MORE THAN HALF of the lost roads (the column 'the fall-back serves', vB, is the fall-back that can be built: per candidate the code already falls back). Give the table in the verdict (town, stage, gate = pick, why, served by the fall-back or not) and the split: lost with the foot never read (the shared line's doing) against lost by the foot; say which stage's foot (vW, vU).
   * TWO WALLS: fall-backs at CITY at most 1 in 20, each named with its reason (ruled: river CITY 25 at 25 and 45 m); held / asked within 3 % at CITY (ruled: the small towns; river CITY 8); pieces >= 7 ha with a gate in and out at CITY; walls one closed run each; twins; furtherCrossings tree against base.
   * COURSES THAT NAME WATER: does any DRAWN town (growth 2 to 5) fall back for 'lies over water'? relief-60 coarse 178 and 239 at 1.6: look at their records in c/To and c/Bo (`stages[1].course`, `.shared`).
   * THE SECOND PASS: the worst town's ms (bar 500); and the section 'THE SECOND PASS (tree against the tree without it)': any 'FALLS BACK WITH IT' / 'REFUSED WITH IT' breaks the bar.
   * REPEAT: digests equal 15 of 15.
3. `mut/summary.txt`: every LIVES is judged by the seat itself (equivalent, or a MISSING TEST ALONE — say which in the verdict; expected live or weakly pinned: m02 eyes (the 7 ha rule closes the same eye), m27 the run's 100 m, m29 the self-crossing test, m28 the retry on `invalid`, m44, m19). A BROKEN one (rc 3) is run again by hand after reading its log. `mut/restored.txt` must be empty.
4. `near-vs-s16.txt`, `near10-vs-s16.txt`: every row marked N or W gets its clause; a red not on the list (and not of the head's declared reds, the brief) is run alone at its seed in `mirror`, and on the base, before it is charged to the round. NEAR at full strength has reds the ten-draw list cannot hold (the builder's N-101 names q173 relief-60 118 coarse and relief-3000 188); the five bars are on the list.
5. `s8.txt`: tree bugs against base bugs town by town.
6. Write the verdict (plat/docs/build/checks/M0-c-04-s16.md, no PENDING left; say for every failing line SOURCE or MISSING TEST ALONE), the notes rows (checks/M0-c-04-notes.md, section 'Closing check of hardening round S16'), `corepack pnpm scan` in plat/ (0 unreviewed), the records (`corepack pnpm landed -- check-M0-c-04-s16 --lane check/M0-c-04-close-s16 --wave flow-7 --owns plat/docs/build/checks/M0-c-04-s16.md`; `corepack pnpm landed -- check-M0-c-04-notes --lane check/M0-c-04-close-s16 --wave flow-7 --owns plat/docs/build/checks/M0-c-04-notes.md`), the CLEAN-ROOM row, the LANDED line; delete the node_modules of mirror, mA, mB, vB, vF, vW, vU, vS (literal paths).

## If the chain died (a container restart: `chain.done` absent and `kill -0 $(cat chain.pid)` fails)
Start it again exactly as before, two commands: `cd /home/user/maps-scratch/waves/check-M0-c-04/s16/mirror` then
`setsid nohup bash /home/user/maps-scratch/waves/check-M0-c-04/s16/chain.sh > /home/user/maps-scratch/waves/check-M0-c-04/s16/chain.log 2>&1 < /dev/null &`.
It skips every step that has its .rc; a step cut off has none and resumes inside itself (census by its records, near.sh by its jobs,
the mutants by their .rc, the bars by their seeds). /tmp is gone after a restart; nothing of the chain lives there. `steps.closed` exists: the chain ends after `post`.
Tier 1 of a mutant runs with --bail=1 and so assumes shared-line, shared-towns, foot and enceinte/joined green on the tree: check near/*.json (seat 1 saw foot 4/4 and joined 3/3 green; the other two were still running).
NEAR's reds seen so far by seat 1 (chunks 0, 1, 3 of 6): 20 '=' rows, two 'W' (growth.test.ts 'N_k <= c …' with 4 violations and 'a capped stage …' with 6, where the list, made before the round's last edit of checks.ts, has 8 and 10; the base's list has 4 and a refusal), three 'N' at full strength alone: q173 relief-3000 188 default and coarse and relief-60 118 coarse, 'expected core to be null' — N-101 names them (a growth of 1.6; ruled (e)).
