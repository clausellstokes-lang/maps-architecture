# check/M0-b-03-close-s13 — the closing checker's probe plan (written 2026-12-26 before any author note was read)

Scratch: /home/user/maps-scratch/waves/check-M0-b-03/s13 (mirrors m1, m2 = cp -a of plat as landed at 04:30; m3 for the census;
gates/ = the gates' logs). What changed in the round is read from `diff -rq` of the tree against the S2 closing checker's mirror
(/home/user/maps-scratch/waves/check-M0-s-02-s2/m1/plat, the tree before this round): tree-vs-s2mirror.txt; it names the files of the
LANDED line and no other (bench/zz-draws.mts is that checker's own probe, in its mirror only).
Disclosure: the grep of docs/lane-events.log for the lane keys printed the builder's CHECKPOINT lines (counts of mutants and tests,
no content); not used as a map. The validation folder docs/validation/s8-switch-2026-12-25 was opened whole, as the brief allows.

## What is checked, and how
1. Gates in the tree: install --frozen-lockfile, lint (probe-red quoted), build, landed:verify flow-7 --item M0-b-03, scan. DONE 04:35, all 0.
2. Each of the seven lines read in the source diff against its text (exports, row text, formulas), then by its pin and my mutants:
   LINE 1 stage.ts, plan/{fabric,write,groups,parts}.ts — pins plan/fabric.test.ts, fabric/registry.test.ts, plan/{groups,write,commit}.test.ts
   LINE 2 planner.ts filletOf — pins planner/fillet.test.ts, plan/ground.test.ts 'the corner rule on a district'
   LINE 3 deepInterior.ts laneFallsToAlley, judge.ts underFloor, ladder.ts makeBlock/settle/record, groups.ts settleOnMap, write.ts lost/result — plan/ground.test.ts
   LINE 4 testkit src/ladders — test/ladders/{rungs-s8,table,coverage}.test.ts; the summary docs/build/summaries/M0-x-05.json read
   LINE 5 fields/{cuts,pass1}.ts, pipeline/base.ts, model order.ts, bench fusion/runs.ts — fields/cuts.test.ts, pipeline/base/quarters.test.ts,
          testkit ladders/chain.test.ts, model digest/leaf + schema, bench fusion/derive.test.ts
   LINE 6 bench bentcut/signature.ts, fusion/measure.ts — bench bentcut/signature.test.ts, fusion/pieces.test.ts
   LINE 7 (a) the red list's files by class (a sample read against reds.md: none loosened or dropped — every `it` of the base's file
          still there or replaced by name); (b) the re-recorded names in the choices row; (c) the census: my own re-run (below).
   Addendum G: plan-first/writtenTowns.ts's adding sink; mutant G1.
3. Mutants (mutants.py, about 60, one worker each, two mirrors at a time): the entry's own list for each line and mine beside it.
   Killed = the pin's run non-zero WITH an assertion of the promise in the log (a compile error or a timeout is read by hand).
4. NEAR full strength (tools/session/near.sh, 3 at a time): the item's folders (layout test/infill/{plan,fabric}, testkit
   test/layout/infill-fabric, bench test/plan-first) and every test file the round wrote or changed in a borrowed folder.
5. The scan tests of layout test/infill at 1000 (J812). RELATED at 1000 in chunks of 12 under one seed over the changed sources'
   related list, the files inside the round's own and borrowed folders; the other items' folders once at 10 (addendum B), reds by
   name with their class of reds.md and against the head's declared list; a red outside both is re-run alone at its seed.
6. Census (J264, LINE 7 (c)), my own run of the managing seat's reader (tools/towns.mts.txt, copied into mirror m3 only, with one
   line to register the arena's ladder for the form 'arena'): the 33 CITY towns of towns.tsv with S9's comparison — districts refused,
   commit-rung uses, districts cut by the arena's ladder, blocks over 7 000 m2 and their land over the thirty, beyond / driftBeyond,
   off-rings / across-tip, seeds lost, edges unread, the most tries on a face, S8 seconds (informative; the bar of 8 s read on fusion 3
   and integrated(flat) 4 run ALONE and cold). BEFORE / AFTER refusals: the same test-size towns (flat, river, relief-60, fusion, seeds
   1 to 10) with the arena's ladder and with the planned fabric on the same cells in the tree (LINE 7's pairs), refused districts
   counted in both; and the old tree (the S2 mirror) on the same seeds for the count before the round.
7. Checklist of M0.md s3 step 4 on the round: exports ruled (the three indexes against the entry's list), no path outside plat/,
   landed record, CLEAN-ROOM row, choices row with the declared shift and the re-recorded names, notes section 'Hardening round S13'.
8. Only then: the author's notes section, its mutant table and survivors' labels, judged by me.

## Findings while reading (before the notes)
F1 testkit/src/ladders/table.ts: the row's text is '… is barred and the plan made again without it'; the entry's is '… is barred and
   its district planned again'. Class, stage, leaf, fixture as the entry. To be read against the notes' reason.

## HAND-OFF (first seat, 2026-12-26 05:25) — what is done, what the chain still runs, the exact steps after it
DONE, in files: gates (gates/*.log, *.rc: all 0); the source read against the seven lines; mutants (mutants.py, mut/*.rc, mutants-table.md:
67, 65 killed, C13 and E10 survive, both run wider: mut/C13.broad.{log,json,rc}, mut/C13.flat4.jsonl, mut/E10.wide.{log,rc}); mirrors m1,
m2, m4 equal to the tree (m3 and m4 hold only bench/test/zz/ beside it; base/ is the round's base with bench/test/zz/towns.mts); the time
bar (timing/); the verdict DRAFT in plat/docs/build/checks/M0-b-03-s13.md with PENDING rows; notes-draft.md (two rows); clean-room-row.txt (L-1303,
take the lowest free id of the block from L-1300 if another row took it).
THE CHAIN (chain.sh, re-entrant: every step has its .rc and is skipped when it stands; after a container restart start it again, the
same two commands: `cd /home/user/maps-architecture/plat` and `setsid nohup bash /home/user/maps-scratch/waves/check-M0-b-03/s13/chain.sh > …/chain.log 2>&1 < /dev/null &`):
  census/ (census.py: 161 one-town jobs, 3 at a time) -> near.rc, near.log (NEAR full, seed 271828182) -> scans.rc -> related1000.rc
  (seed 314159265) -> others10.rc (seed 20261226) -> chain.done.
BESIDE IT: edges/dist.sh (the probe edges2.mts over the 33 cities, one process; edges/dist.done; re-entrant the same way).
AFTER chain.done (and edges/dist.done), reading only, nothing run again:
 1. `cat near.log scans.log related1000.log others10.log` (each prints 'near rc=…' with every red by name; scans: tail of scans.log, scans.json).
    NEAR, scans, RELATED: a red is the round's unless it is on the head's declared list (the brief) — re-run it ALONE at one worker and
    the run's seed (PLAT_FUZZ_SEED from <out>/seed) before it is judged; green alone = a load flake, a note. Known from a mirror only, not in the tree:
    bench ladder-coverage/entry 'the summary's home'. others10: the builder's 20 reds are bentcut-ng cells 2, entry 1, ngruns 1, phase-a 2;
    fusion-ng phase-a 1, phase-b 1, tables 4, planted 1 (reds.md classes B, B, A; addendum (D) leaves them); site/summary 1 (declared);
    layout growth/s5cd/trim 2 (Q296, declared); kernel faces/net 2, faces/netLand 1, tx/oracle 1 (each counts cases met at 10 runs; red on
    the base too, says the builder — check one on s13/base with the same seed: `cd s13/base` and
    `PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=20261226 corepack pnpm exec vitest run --maxWorkers=1 <file>`). A red outside that list: alone at its seed, then on base/.
 2. `python3 census-read.py > census-read.out`: the table of the cities; THE 5 % BAR line (the builder reads 5.59 % over the thirty, 4.95 %
    without the uncut faces); refused / commit / lost / unread must be 0; the S9 names against the builder's table of 14 blocks; the arena's
    ladder on relief-3000 (does it leave the same faces unresolved? the builder: 8 of 12 the same, 75.5 ha against 61.1); the pairs (refused
    before = base column, after = switched: both must be 0; J264: FAIL the round only if refusals ROSE); the edges table (first town read:
    flat 3, 44 of 1 130 pieces differ from the finished exact region, the farthest 1.61 cm: a note beside S12-c3, no blocker unless a piece
    lies over the bound or has no finished part).
 3. THE VERDICT (replace the DRAFT head and every PENDING): PASS when NEAR, scans and RELATED hold no red of the round, others10 holds only
    reds of the lists above, the census has 0 refused, 0 commit lines and no rise. THE 5 % BAR: the entry puts the census on the MERGED tree
    (M0-a-05 S21 and M0-a-07 S5 are not in this one) and rules Q305's uncut faces "known, and no clause here"; so it is no failing line of the
    round if the share without the unresolved faces is at most 5 % and the arena's ladder leaves such faces too — say both figures, mark the
    row PENDING-MERGED-TREE and name it first in the report for the session. If the share without them is over 5 %, or refusals rose, or a
    red of the round stands: FAIL with exactly those lines.
 4. Append notes-draft.md (with a row for the edges if they differ, a row for the bar, and any red classed a note) to
    plat/docs/build/checks/M0-b-03-notes.md; append clean-room-row.txt's row to plat/CLEAN-ROOM.md §2's ledger (after L-1302).
 5. `cd /home/user/maps-architecture/plat`; `corepack pnpm scan` (reword own text until 0 unreviewed; never edit denylist-allow.json);
    `corepack pnpm landed -- check-M0-b-03-s13 --lane check/M0-b-03-close-s13 --wave flow-7 --owns plat/docs/build/checks/M0-b-03-s13.md`;
    `corepack pnpm landed -- check-M0-b-03-notes --lane check/M0-b-03-close-s13 --wave flow-7 --owns plat/docs/build/checks/M0-b-03-notes.md`
    (that record owns the notes file alone: read docs/build/landed/check-M0-b-03-notes.json `owns` first); `corepack pnpm landed:verify -- flow-7 --item M0-b-03` once more.
 6. Remove the mirrors' node_modules (literal paths: s13/m1, m2, m3, m4, base); LANDED line in docs/lane-events.log; the structured result.
