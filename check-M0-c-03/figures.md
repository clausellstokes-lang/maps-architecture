# check/M0-c-03-close-s8 — figures measured so far (first seat, 2026-12-26 05:11 to 05:32)

All under /home/user/maps-scratch/waves/check-M0-c-03 (= D). Nothing here is the author's: the builder's scratch (waves/build-M0-c-03-s8) was not opened.

## State of the tree
- Tree at 05:11 = the bytes of the builder's LANDED line of 05:10; hashes of the owned files, the notes, choices.md and CLEAN-ROOM.md in D/tree-at-start.sha.
  A successor compares the tree with it before it judges (sha256sum -c from /home/user/maps-architecture/plat).
- D/tree/plat = copy of the tree at 05:11. D/base/plat = copy of /home/user/maps-scratch/trial-base/plat. `diff -rq` (without node_modules, dist):
  base against tree differ in CLEAN-ROOM.md, checks/M0-c-03-notes.md, choices.md, landed/M0-c-03.json, landed/build-M0-c-03-notes.json,
  src/backbone/{commit,graph,stage}.ts, test/backbone/{commit,graph,outward}.test.ts, and meet.test.ts is new. Nothing else. index.ts of the folder and
  the barrel are the base's: no export added (J263 Q1), joinMeetings by path only.

## Gates (in the tree itself, D/gates/*.log, all CONFIRMED)
- install --frozen-lockfile rc 0 ("Lockfile is up to date ... Already up to date").
- lint rc 0: "lint: probe-red ok" after the eight planted lines (zz-probe.ts:8 Math.sin ... :16 for…in), "lint: 9 whole-tree checks".
- build rc 0: "build: tsc -b ok".
- landed:verify -- flow-7 --item M0-c-03 rc 0: "landed:verify flow-7 --item M0-c-03: ok (1 record)".
- scan, run in the mirror mut/m2 (the tree's bytes): "scan: 121 hits (token 8, 3-gram 50, colour 0, file 0, list 63); 121 allowed, 0 unreviewed"; it writes
  only /tmp/plat-bench/scan-report.json. TO DO AGAIN in the tree once the verdict and the notes rows are written.
- No test file of packages/layout/test/backbone reads sources from disk (grep -rlE 'createProgram|readdirSync|readFileSync': none, rc 1): the scan-test run of J812 is empty.

## The lines read against the source (D/graph.diff, commit.diff, stage.diff): each agrees with its line, clause by clause
- LINE 2: test/backbone/graph.test.ts of the tree == base + next-line3.patch, byte for byte (cmp); graph.ts of base + next-line3.patch differs from the
  tree's only in the header, the import, the box helper and withoutCrossings (LINES 1 and 3): laidCourse, crossingOf, coursesMeet are the patch's.
- Rewritten cases (commit.test.ts: W_STRETCH_SHARED control with both held; 'a shortcut ...' now (0,10000)(0,20)(15000,5000)(4000,5000)(4000,10000);
  'boxes stand apart' at 26 -> unsmoothed 0, with a new bowed pair for the old pin; outward.test.ts: costs.water.faces [] on made lattices, the bridge
  cut beyond X1) are as the lines say. Every pin the five lines list is in meet.test.ts / graph.test.ts / commit.test.ts (looked up one by one).

## Own probes (D/probes/own.mts, D/own.log, rc 0; 20 000 draws)
- fails: [] — every pin of LINES 1, 2, 3 re-stated by me on joinMeetings, crossingOf, coursesMeet, withoutCrossings holds (both readings of the joints).
- prop1 (LINE 1's property, my generator, 20 000 triples in the three orders): pairs near without a common point 0; second call not the same objects 0.
- fuzz1 (2..5 streets of 2..5 points crowded into 1..3 spots, 15 % pinned, 15 % held; 20 000): no throw, longest call 4 ms, a place twice in a street 0,
  a pin lost or moved 0, a hold copied 0, order of the points that stay broken 0, not idempotent 0. (leftNear 11 966: crowded on purpose, not judged.)
- rim4 (LINE 4, rimByGround against my own Dijkstra and ranking on smallSite(2), 7 438 nodes, 349 rim nodes, 500 draws, half with a strip between
  the road and its lost end): differs 0; the way-round rule decides the answer in 184 draws.
- edge5 (LINE 5, toEdge against the BASE's toEdge for today's node and the line's rule read by me, 5 000 made courses with a pool): differs 0; the cut
  moved in 1 392, stayed at a wet node in 2 383; with no water the tree's cut is the base's in every draw; a first node that is a rim node: no throw.

## Plain made streets (D/probes/two.mts, commit2.mts; D/two.log, left*.jsonl, rand*.jsonl) — a note, no failing line (N-s8c-1 in D/notes-draft.md)
- two.mts: 40 000 draws each of two and three plain streets (no pin, no hold; none that comes within 1 m of itself or turns back by less than 20 degrees:
  17 373 and 22 820 draws left out): joinMeetings leaves two segments within 26 cm without a common end in 22 (two streets) and 39 (three).
- Those 61 through commitRoutes: tree threw 0, refused 10, committed 51 (1 with a vertex of two ways off a node); base refused 0, committed 61, 38 of them
  with a vertex of two ways off a graph node. Of the 10 the tree refuses the base commits 4 cleanly (its smoothed street turns before it reaches the other).
  One of the four: (3427,2014)(-311,2328)(1462,1076) and (405,3246)(-1395,761): joinMeetings lays (-263,2324), the second crossing 24 cm from it cannot
  be laid; refused "(way, way:0) branches".
- rand.jsonl, 6 000 such street sets not chosen for a fault (3 000 of two, 3 000 of three): base refused 0, 3 085 with a vertex of two ways off a node, 3 208 with
  a chain unsmoothed; tree refused 4 (all four have that fault on the base; 3 E_DEGENERATE "insertChain (op n): empty", 1 "branches"), 22 with such a vertex
  (all of three streets), 250 with a chain unsmoothed; clean on the base and unsmoothed on the tree 27; no throw on either side.

## Timings of the pin files (informative only): meet 31 s, graph 4 s, the four pin files 142 s at 100 runs, one worker; 5 reds of outward.test.ts in that run,
## all five on trial/base-reds.txt by title.

## The author's rows
- C-1000 (choices.md line 615): names the five lines, the eight moved towns each with its line, the later roads (river CITY 21 way:67, relief-60 at the test
  size 11 way:6), the census (0 -> 0 of 1 280; unserved 21 -> 21; made 463 -> 153, seed 85). Figures to be confirmed by the count: crossings 1 -> 0, towns
  with a gate on another's street 3 -> 0, over three times 1 -> 0 (longest 1.67), short 7 -> 5, unsmoothed 51 -> 41.
- L-1680 (CLEAN-ROOM.md line 1120): lists what was read; outside plat/ only the two folders the entry names, the queue file, the lane log, the tools,
  ARCHITECTURE.md. It discloses ONE `git status` run before the brief was read (the working rules say no git command) and that its output showed file
  names under docs/validation/ of another round, not used. Read-only, disclosed: a question row for the session (Q-1 in D/notes-draft.md), no blocker.
- Notes section 'Hardening round S8' (notes lines 1003 to 1102): row-by-row outcome, mutants 61, N-s8-1 to N-s8-4. Read AFTER plan.md was written.
- landed records: M0-c-03.json lane build/M0-c-03-fix-s8, 27 files; build-M0-c-03-notes.json. check-M0-c-03-notes.json owns only
  plat/docs/build/checks/M0-c-03-notes.md (plus CLEAN-ROOM appends L-0936, L-1005, L-1110): re-land it with that one path.

## The count so far (tree-main.rc 0, 520 of 520; against the TRIAL's count of the base, waves/trial/base-count — my own count of the base follows in the chain)
- tree, main lists: refused 0, bugs 0, crossings without a junction 0, way vertices of two ways without a junction row 0, chain ends near another chain 0,
  unsmoothed 11 (base 12), unserved 15 (15); short roads smallriver 13 (2496), 2 (1743), 8 (2787) (base: those and river:21 gate:4/out 2925);
  roads led to a bank or rim node 54, over 2 times the straight line none (base: smallriver:58 gate:0/out 6.29 times, 1 161 m); S3 the same in all 520;
  moved 2: river:21 (gate:4/out now ends at (-250000, 76894), on the frame) and smallriver:58 (gate:0/out 1.41 times, 386 m, ends (-27386, 2404); chains 6 -> 4,
  unsmoothed 1 -> 0).
- the trial's base over all 1 280 (read with bars.py): refused 0; crossings 1; near 6 in 3 towns; short 7; unsmoothed 51; unserved 21; 77 roads led to a bank
  or rim node.
