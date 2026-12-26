# check/M0-c-03-close-s8 — probe plan (written 2026-12-26 before the author's S8 notes, CHECKPOINT lines or self-check were read)

Mirrors (all mine, under /home/user/maps-scratch/waves/check-M0-c-03): tree/plat = the tree as landed at 05:10 (hashes in tree-at-start.sha);
base/plat = copy of /home/user/maps-scratch/trial-base/plat (the round's base; `diff -rq` against the tree: only the round's 7 backbone files, meet.test.ts
new, and the docs appends differ). mut/m0..m2 = mutant mirrors (copies of tree/plat).

## What each line is confirmed with (own evidence)
- LINE 1 (Q301 joinMeetings): code read against the line's four rules (done, agrees); every PIN of the line looked up in meet.test.ts / commit.test.ts
  and re-run by my own script probes/pins1.mts on graph.ts directly; the property over triples at 20 000 draws by my own generator (probes/prop1.mts),
  plus a wider fuzz for termination, idempotence, no place twice, pins kept (probes/fuzz1.mts); the count of 1 280 towns on tree and base with the
  managing seat's counter (count.mts): BAR crossings 0 / noJunction 0 / near 0; named towns r3000t 61, 64, 81, 89; SHIFT exactly the eight towns.
- LINE 2 (Q308 laidCourse): tree's graph.test.ts == base + next-line3.patch byte for byte (done: cmp), laidCourse/crossingOf/coursesMeet == the patch's
  (done: the only lines the tree's graph.ts lacks from base+patch are the header, the import, the box helper and withoutCrossings); pins re-run by
  probes/pins2.mts; BAR no town moves (count: only LINE 1/4/5 towns move).
- LINE 3 (Q324 withoutCrossings free): code read (agrees); pins by probes/pins3.mts; made.mts 6 000 on base and tree: refused 463 -> 153, new = seed 85
  only, none threw; BAR no derived town moves.
- LINE 4 (Q347 rimByGround): code read (agrees); an oracle of my own over random masks on smallSite(2) (probes/rim4.mts); small river 58 in the count
  (ratio < 2, end x = -27386); BAR: no rim/bank road over 2.5 times.
- LINE 5 (Q362 toEdge): code read (agrees); pins + an oracle of my own over random pools (probes/edge5.mts), the first-node case (i = 0) must not throw;
  rivert 30 gate:2/out and river 21 gate:4/out short 0 in the count; BAR: short roads = smallriver 2, 8, 13, 170, 227 only.
- Later roads (S5b, 216 towns, UPTO=S5): one moves (river 21 way:67, 29.3 m short), r60t 11 way:6 stays 9 m short.
- Refusal census (J264): 1 280 towns refused base/tree (0/0 expected); made towns 463 -> 153.

## Mutants (mut/mutants.py; each in its own mirror, 1 worker, PLAT_FUZZ_RUNS=100, seed 20261226; stage 1 meet+graph, stage 2 commit+outward,
## stage 3 the whole backbone folder at 10 runs; killed = a red that the unmutated mirror does not have at that stage, or a hang)
The lines' lists "MUTANTS THAT MUST DIE", each written by me against the tree's source, plus a few of my own (hold copied, next end not tried,
a node on the frame not dry, bound 7, prev = the node). Table with results: mut/results.tsv.

## Gates
install --frozen-lockfile, lint (probe-red), build, landed:verify: done in the tree, all rc 0 (gates/*.log).
NEAR full strength: tools/session/near.sh on tree/plat (3 processes) and on base/plat at the same seed; a red is charged only if the base lacks it
or its words differ. Scan tests (files of test/backbone that read sources from disk) at 1000. Neighbour folders (siting, enceinte, growth, pipeline,
districts) once at PLAT_FUZZ_RUNS=10, seed 779804154 (the seed of base-reds-j3d.txt), reds not on that list by name re-run on base/plat.
`corepack pnpm scan` before landing.

## The chain (chain.sh, started 05:25) and what follows it — for the seat that continues
Steps, each with its .rc (a step with its .rc is never run again): own.rc (done, 0); tree-main.rc, tree-more.rc, base-main.rc, base-more.rc (count/…,
1 280 towns a side); made-tree.rc, made-base.rc (made/tree.jsonl, made/base.jsonl); mutants.rc (mut/results.tsv, mut/<id>.json, mutants.log; rc 1 = a mutant
lives); near-tree.rc, near-base.rc (near-tree/, near-base/, seed 326566654, full strength); neigh-tree.rc (neigh-tree/, 10 runs, seed 779804154);
neigh-base.rc (neigh-new.txt = the reds not on base-reds-j3d.txt, neigh-new-files.txt, neigh-base/); s5-tree.rc, s5-base.rc (count/s5-tree, count/s5-base).
After chain.done:
1. cd /home/user/maps-architecture/plat && sha256sum -c /home/user/maps-scratch/waves/check-M0-c-03/tree-at-start.sha (CLEAN-ROOM.md, choices.md and the
   notes may have gained rows of other lanes: then compare the round's rows only; the backbone files must be OK).
2. python3 bars.py count/base-main,count/base-more count/tree-main,count/tree-more → the bars: tree crossings 0, noJunction 0, near 0; moved = exactly
   r3000t:19, 61, 64, 81, 89, smallriver:58, river:21, rivert:30; short on the tree = smallriver 2, 8, 13, 170, 227; no rim/bank road over 2.5 times;
   refused 0 and 0; unsmoothed 51 → 41; unserved 21 → 21. Any other moved town, or a refusal on the tree, is a failing line.
3. python3 /home/user/maps-architecture/docs/validation/first-streets-2026-12-26/trial/madecmp.py made/base.jsonl made/tree.jsonl → 463 and 153 refused,
   "base commits, proto refuses" = seed 85 alone, threw 0.
4. mut/results.tsv: every LIVES row judged by me (equivalent → one line; a stated promise with no test and right code → MISSING TESTS with the whole text
   of the test in the notes, no failing line (addendum (4)); wrong code → failing line). M409-like boundary mutants were left out on purpose.
5. python3 reds.py cmp near-tree near-base → no TREE ONLY, no WORDS DIFFER wanted (26 reds on both expected: 24 of the list and 2 of simple.test.ts at
   full strength); a tree-only red is run again alone at its seed before it is judged.
6. neigh-new.txt and python3 reds.py cmp neigh-tree neigh-base → every red off the list red on the base with the same words; else a named town that moved
   with a line (declared) or a rule of the design that broke (failing line).
7. python3 s5.py count/s5-base count/s5-tree → one later road differs (river:21 way:67, 29.3 m short); r60t:11 way:6 9 m short on both; refusals 0.
8. Fill checks/M0-c-03-s8.md (every PENDING), append notes-draft.md's section to checks/M0-c-03-notes.md (K-s8-1 with the census), CLEAN-ROOM row L-1681
   (read: the brief; M0.md §3; the round's files; choices C-1000; L-1680; the notes' S8 section and the head of S7's closing rows; docs/validation/
   first-streets-2026-12-26/ whole folder list, trial/{README.md, run.sh, all.sh, count.mts, moved.py, table.py, towns.lib.mts, made.mts, madecmp.py,
   s5cmp.py, base-reds.txt}, base-reds-j3d.txt, rulings.md; docs/validation/spec-c03-s6-2026-12-23/next-line3.patch and that folder's names; the
   trial's scratch /home/user/maps-scratch/waves/trial (names, later.sh, s5.sh, tests.sh, its base-count/base-more/proto-count JSON for a trial of bars.py);
   tools/session/near.sh; no git; harness-injected context not used), corepack pnpm scan in plat/ (0 unreviewed), then
   corepack pnpm landed -- check-M0-c-03-s8 --lane check/M0-c-03-close-s8 --wave flow-7 --owns plat/docs/build/checks/M0-c-03-s8.md and
   corepack pnpm landed -- check-M0-c-03-notes --lane check/M0-c-03-close-s8 --wave flow-7 --owns plat/docs/build/checks/M0-c-03-notes.md,
   the LANDED line, and the node_modules of tree/, base/, mut/m0..m2 deleted.
