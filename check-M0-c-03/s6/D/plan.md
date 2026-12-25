# The closing check of M0-c-03 S6 — probe plan (lane check/M0-c-03-close-s6, 2026-12-25)

Written before the author's notes section 'Hardening round S6', C-0576 and L-0996 were read. Read first: the brief, M0.md section 3, the
four sources as landed (graph.ts whole, the diff of commit.ts, stage.ts, types.ts against the round's base), the note rows N-s5-1..3 and
N-s5c-1..6, the queue rows Q274 and Q275, towns.mts / cmp-towns.py / README.md of docs/validation/spec-c03-s6-2026-12-23/ (named by the
brief; prototype.patch and round-c03-s6.json were not opened).

## Mirrors (all under /home/user/maps-scratch/waves/check-M0-c-03/s6)
* `tree/plat`   the tree as landed (tar of plat/ at 09:11, node_modules installed, built rc 0). Never edited.
* `base/plat`   the round's base: a copy of /home/user/maps-scratch/waves/M0-c-03-s6/base/plat (the builder's copy of the tree before
                its patch; the only base on this machine, since no seat runs git). Checked: `diff -rq` base against the tree names only
                the four sources, the five backbone tests, bend.test.ts, the notes, choices.md, CLEAN-ROOM.md and the two records.
* `pinbase/plat` the base's sources under the tree's six test files (graph, commit, stage, frame, simple, bend): the pins' red run.
* `m1..m3/plat`  copies of `tree/plat` for the mutants (one mutant at a time each; restored after every run).

## What each run decides
| run (chain D) | decides |
|---|---|
| pinbase.log / .json | every pin the brief names 'red on the base' is red on the base's sources (rc 1 wanted) |
| pintree.log / .json | the same five files green on the tree at the same strength and seed (1000, 20261225) |
| mutants.log, mut/out/<id>.rc, mutants.md | each of the 56 mutants dies (rc 1; rc 137 for L2h, M24, M24b: they must not end); CTRL rc 0 |
| probe-base / probe-tree (.rc), probe/*.jsonl | own made towns: LINE 2 (a pin or held point lost by a fold or a merge: base > 0, tree 0), LINE 3 (towns refused / first batch refused: never more on the tree; every way laid one open path), LINE 5 ('crossing' listed) |
| near.log, near/ | NEAR at full strength: packages/layout/test/backbone (13 files) + enceinte/bend.test.ts |
| census.log, census-cmp.txt | the refusal census: 459 towns through S4, base against tree: refusals and bugs never rising; the towns that move (the brief: relief-3000 at 900 ha seeds 6, 41, 91 and no other); `named` (gates a wall names without a record) empty on the tree |
| twins.log, twins-cmp.txt | 18 towns through S5, base against tree: nothing but the gate list moves outside the three movers (S5 roots of r3000t 6 and 41 per the brief; 91 refused at S5 before and after) |
| related/ (list, chunk-NNN) | RELATED@1000 over graph.ts, commit.ts, stage.ts, types.ts, seed 20261225, chunks of 12 |
| scantests.log / .json | J812: the tests of packages/layout/test that read sources from disk, at 1000 |
| clean.log | the mutants' mirrors equal the tree mirror, the tree mirror equals the tree |

## The mutants (mut/mutants.py: `list`, `table`)
The brief's own 'MUTANTS THAT MUST DIE' of the five lines, each written by this seat against the code as landed: LINE 1 five (L1a..e),
LINE 2 eight (L2a..h), LINE 3 thirty-five (L3a..z, L3A..I), LINE 4 five (M12, M21, M22, M24 and M24b, round S5's form of M24),
LINE 5 three (L5a..c). 56 in all: more than J169's 'about forty', because rule (7) of the hardening round asks for every pin's mutant
and the brief names these. Run at PLAT_FUZZ_RUNS=1000, seed 20261225, one worker, graph + commit + stage tests (LINE 1: stage + frame +
bend; M21/M22 also span + water). A survivor is run again at full strength on its pin's file before it is judged.

## Own probes (probe/probe.mts, probe/probe2.mts; headers say what each family is)
* probe2 (graph level): 20 000 made towns of two or three simple courses on a jittered 12.5 m lattice to `foldParallel` and `arterialGraph`.
* probe near (6 000) / lattice (8 000): made towns to `commitRoutes` with a counting kernel; per town ok / refusal, batches, every way one
  open path between the ends of its courses, kept points no way passes.
A town refused on the tree and committed on the base is looked at one by one (the base may have committed it with a held point lost).

## Reading still to do (no run needed)
* the six test files' new cases against the pins the brief lists (each pin present, named, and asserting what the line says);
* LINE 6's sentence in simple.test.ts; the docs the lines ask for (crossingOf, coursesMeet, withoutCrossings, foldParallel,
  arterialGraph, withoutSpurs, mergePlan, JunctionKeptApart, the two headers, the three comments of LINE 1);
* API frozen: backbone/index.ts and the layout barrel unchanged against the base (the diff names neither);
* the author's notes section, C-0576 (both declared shifts, the census before / after, every row closed), L-0996, the landed record;
* the three reports the brief asks of the builder (the site bench's three comments, `roadFault`, the crossing without a junction).

## Seen so far that may become a note (not a blocker by the rule)
* commit.ts' check of one smoothed chain calls `crossingOf(course(i))` with the two ends pinned only, while the batch pins the chain's
  held points to the insertion too (`pinned.push(i)`); the brief binds exactly this ('the two ends of a course always, and in
  `withoutCrossings` the pinned and the held points of the part as well'). A held point within 26 cm after an unpinned point of a
  smoothed course could be read at the other of the two places. Contrived; M4.
