# Hand-off of check/M0-c-03-close-s6 (first seat, 2026-12-25) — what the next seat of the lane does

The chain `D/chain.sh` (D = /home/user/maps-scratch/waves/check-M0-c-03/s6/D, S = its parent) is re-entrant: if a container restart
killed it (no `chain.done`, `kill -0 $(cat D/chain.pid)` fails), start it again exactly as before — every step with an `.rc` is skipped:
    cd /home/user/maps-scratch/waves/check-M0-c-03/s6
    setsid nohup bash /home/user/maps-scratch/waves/check-M0-c-03/s6/D/chain.sh >> /home/user/maps-scratch/waves/check-M0-c-03/s6/D/chain.log 2>&1 < /dev/null &
(a mutant mirror left dirty by the restart is made clean by the runner before its next mutant; a census batch cut short is derived again
town by town; the mirrors' node_modules survive on /home/user/maps-scratch).

Read first: `D/plan.md` (the plan and what each log decides), the verdict draft `plat/docs/build/checks/M0-c-03-s6.md` (every open row is
marked PENDING <log>), this lane's CHECKPOINT lines.

## When `D/chain.done` exists
1. `cat D/*.rc`. Wanted: pinbase 1 (24 red, already read), pintree 0 (read), mutants 0, probe-base 0, probe-tree 0, near 0, census 0,
   twins 0, related 0 (= every chunk has an .rc; a chunk's own .rc is 1 where a test is red), scantests 0.
2. MUTANTS: `python3 S/mut/mutants.py table` (also `D/mutants.md`). CTRL must be 0. Every other id must be 1 (red tests: its
   `S/mut/out/<id>.json`, the names of the failed tests show WHICH pin killed it) or, for L2h, M24, M24b, 137 with
   `<id>.left` saying 0 processes (compare CTRL.json: graph.test.ts alone ends in seconds, so 75 s is the loop, not load).
   A SURVIVOR (rc 0): run it again at full strength on its pin's file (`PLAT_FUZZ_RUNS` unset) with `mutants.py run m1 <id>` after
   deleting its .rc/.json — edit the runner's env for that — then judge equivalence yourself; a survivor on a stated promise that is not
   equivalent is a BLOCKER (the brief). An rc other than 0, 1, 137: read its .log (a syntax slip of the mutant is the checker's, fix the
   edit in mutants.py and run it again).
3. PROBES: `python3 S/probe/sum.py`. LINE 2: graph tree `foldLost` 0 and `mergeLost` 0 against the base's counts; LINE 5: `crossing` > 0
   on the tree, 0 on the base. LINE 3 (near / lattice): refused and 'second batch' on base and tree; 'TREE BROKEN WAY' must be 0;
   every class 'base ok, tree REFUSED; the base had kept every kept point, each way one path' is the author's N-s6-1 class: look at a
   few seeds (re-run the town with a print of the routes; the detail text is in the jsonl) and say what they are. MADE input: by the
   brief's last note (Q308) and N-s6-1 this is a note, not a failing line, unless the census shows a town refused.
4. NEAR: last line of `D/near.log` ('near rc=0: 14 of 14 files, N tests passed, 0 failed, seed …, strength full').
5. CENSUS: `python3 S/census/sum.py census` and `D/census-cmp.txt` (the round's own cmp-towns.py). Wanted: 459 records a side, no CRASH;
   refusals at S4 0 and 0 (the census runs through S4 only, later stages are switched off); bug entries 0 and 0; the towns that MOVE are
   r3000t:6, r3000t:41, r3000t:91 and no other, with C-0576's roots (S4 a692cd85e521 -> fea173beb70d, 6f4b4fb66d71 -> 92cdc6df4d01,
   d58472c1cd8d -> 5d064191fd77); 'first batch refused' 1 -> 0; 'a wall names a gate without a record' N on the base (the author says
   27), 0 on the tree; in the equal towns only the gate lists differ ('OTHER THAN THE GATE LIST' must not appear). A town that moves
   for another reason, a refusal or a bug on the tree that the base has not: a FAILING LINE (the brief: 'a fault of the round').
   `python3 S/census/sum.py twins` and `D/twins-cmp.txt`: 18 towns through S5; the fifteen that are no movers equal in roots and levels;
   r3000t 6 and 41 with C-0576's S5 roots (ada81f74eb33 -> 06e7832cc629, 8fc8b19bf85d -> 25c74cdceeb4), 91 refused at S5 on both sides
   with the same words; the water gates w0, w1 before w2, w3.
6. RELATED: `python3 D/related-sum.py`. Each red: is it on the head's declared list (the brief's long list: Q152, Q191, Q282, Q226,
   Q263, J176's five bench files, the summary canary, Q296's two trims, Q295, Q229's three 5 s tests)? Else run it ALONE at one worker
   and the same seed in S/tree/plat (`PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=1 <file>`),
   then on S/base/plat, before it is charged. The builder's RELATED (seed 20261223) had three reds, all declared: the canary and Q296's two.
7. `D/scantests.log` (the builder: 210 / 210 in 17 files), `D/clean.log` (one line only).
8. Fill the verdict (replace every PENDING; the head paragraph; the result), append the section 'Closing check of S6' with rows
   N-s6c-<n> to `plat/docs/build/checks/M0-c-03-notes.md` (only real new notes; N-s6-1 and N-s6-2 are the author's already), sign
   `plat/CLEAN-ROOM.md` (the next free L- id at that moment; two seats; what was read: see the list below), run `corepack pnpm scan` in
   plat/ (0 unreviewed wanted; reword own text if not), then in plat/:
       corepack pnpm landed -- check-M0-c-03-s6 --lane check/M0-c-03-close-s6 --wave flow-7 --owns plat/docs/build/checks/M0-c-03-s6.md
       corepack pnpm landed -- check-M0-c-03-notes --lane check/M0-c-03-close-s6 --wave flow-7 --owns plat/docs/build/checks/M0-c-03-notes.md
   (the record check-M0-c-03-notes owns that one file and nothing else: read at 2026-12-25). Delete the mirrors' node_modules
   (S/{tree,base,pinbase,m1,m2,m3}/plat/node_modules and packages/*/node_modules, bench/node_modules), append the LANDED line, return.

## What the first seat read (for the CLEAN-ROOM row)
Outside plat/: the lane brief (the session's JSON); `docs/lane-events.log` (a grep for the two lane keys); `docs/M0-FIX-QUEUE.md` rows
Q274 and Q275 by one grep for Q274|Q275|Q308 (the grep also printed row Q187's text, which names Q274 in passing, and no row Q308 —
it is not in that file); `tools/machine_profile.py`, `tools/test_budget.py` (run), `tools/session/near.sh` (read, run), a listing of
`tools/session/`; in `docs/validation/spec-c03-s6-2026-12-23/`, the folder the round names: README.md, towns.mts and cmp-towns.py read
and used, prototype.patch and round-c03-s6.json NOT opened; the builder's base copy `/home/user/maps-scratch/waves/M0-c-03-s6/base/plat`
(copied; its parent folder listed once, nothing else of it opened). Under plat/: `docs/build/M0.md` §3 and its headings;
`checks/M0-c-03-notes.md` (the headings, the S5 rows N-s5-1..4 and N-s5c-1..7, and 'Hardening round S6' only after `D/plan.md` was
written); `checks/M0-c-03-s5.md` (its head and headings); C-0576; L-0996 and — by one grep for L-0936 that matched more than wanted —
the heads of nine other ledger rows that name L-0936; the landed records M0-c-03, check-M0-c-03-notes, build-M0-c-03-notes,
check-M0-c-03-s5; the head of `tools/landed/landed.mjs`; `vitest.config.ts`, `package.json`; `packages/layout/src/backbone/graph.ts`
whole, `commit.ts` (lines 268 – 480, 520 – 697 and its diff), `stage.ts` (150 – 222 and its diff), `types.ts` (its diff, `RoutePoint`),
`index.ts`; the diffs of the six changed tests in part (graph.test.ts' new cases to line ~95 of the diff, the test names of all, the
set-up of commit.test.ts, LINE 5's and M22's pins) and `test/backbone/support.ts` in part. The harness showed a skill list, an
environment note, MCP server instructions and task-tool reminders unasked; none was used. No git command. Nothing of rule 1's closed
folders opened, listed or searched beyond the folder the round names.
