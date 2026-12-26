# check/M0-c-02-close-s18 — the probe plan (written 2026-12-26 03:46, before any note, script or log of the author was opened)

Disclosure: the RESUME-RULE grep of docs/lane-events.log for this round's two lane keys also printed the builder's eleven
CHECKPOINT lines (01:22 to 03:39) and its LANDED line; they name its steps and totals. Nothing of this plan rests on them.
An `ls` of /home/user/maps-scratch/trial-wt showed that worktree's top-level folder names; nothing outside trial-wt/plat was opened.

## The base, without git
* src: base course.ts / plane.ts / water.ts rebuilt in `basefiles/` (the builder's base mirror's copies, the instrumentation
  taken out of course.ts) and PROVEN by their git blob ids against the trial's prototype.patch (`index fd32f25a`, `37b89d56`,
  `4295b2d7`). Every other file of src/enceinte is the tree's (same blob ids, trace.ts 1f7df9b1 among them).
* tests: the base's courses.ts, course.test.ts, repair.test.ts from the session's worktree /home/user/maps-scratch/trial-wt/plat
  (95423756 + prototype: its three src files carry the patch's 'after' ids 53cb801f, 2f79ea3f, 1a00e586).

## Mirrors (all under /home/user/maps-scratch/waves/check-M0-c-02/s18/)
`new/plat` (the tree), `base/plat` (the tree with the three base sources), `cb/plat` and `cn/plat` (base and new, course.ts
with my dump wrapper appended, for the census only), `m1..m3/plat` (mutants, one at a time each).

## Probes and their reasons
P1 CENSUS, own: S1 to S5 of the 299 towns (river 1-120,190,239,413; relief-60 1-60; relief-60c 1-60,88,114,156,233,381,439;
   relief-3000 1-30; river 30 ha / 6 walled 1-20) on the BASE with the session's town.mts, every layCourse call dumped by my wrapper
   (input, answer). Then every dumped input laid on the NEW source (replay.mts): which walls move, by bytes. Then S1 to S5 on
   the NEW source for every town with a wall over water or a wall that moves. Bars read by my own measure.py: crossings over
   1.5 widths 16 -> 0 (width: my own code of clause (1), and a finer one, 7 places and 360 directions, for a note); towns
   refused 0 -> 0; walls without a course 1 -> <=1; corners over 60: 53 -> <=49; outward gates/crossings 34/4 -> <=33/2; gates left 14 -> <=12;
   streets off a gate not one more; walled land within 1 %; every other town the same bytes (walls, streets, stages); S5 mean
   of the 15 (informative) and the layings pin. Reason: LINE 1's and LINE 2's evidence, the declared shift, the refusal census.
P2 PINS ON THE BASE: slant, spike, course, repair tests in `base`: every pin of the round red, every 'today's bytes' guard green.
P3 FIXTURES: the 20 new fixtures/edge-*.json against my own dumps of those walls (edge, streets, ways, waters, core, band).
P4 SQUARES, own: 600 made squares of my own draw (half width 370-490, arcs 10-130, 2-4 slanting streets, a third with a river
   at -15..15 degrees to the side, a sixth with a pond), base and new: gates bent beside a left one and untold (LINE 3), point corners over 60 on
   the edge (LINE 2), no course lost, two calls the same bytes, no throw; on the new answer: no side over water but crossings,
   every long crossing told 'slant' and no other, a squared crossing clear and in water, the count of layings.
P5 STEADINESS, own draws (another generator than `nudged`, 8 draws, streets' places still) on the 14 walls, base and new.
P6 MUTANTS, own, about forty, each in a mirror against slant/spike/course/repair tests (--bail), table in mut/:
   LINE 1: ratio 3; ratio 1.05; holes read as banks; the middle place alone; a course asked (chord not asked); the lesser turn
   alone; the settled chord not asked again; inside and outside swapped; the walk on the bank; bank not told in shores; ways
   not asked; core not asked; apart not asked; streets no stop; squared crossing slid; slant not told; slant not told beside
   another word; one crossing a wall; nearWalk not priced; neighbours pushed/pulled to the bank; only the middle M; M's choice
   ignores the faults; no retry for a wall without a course; the frame not asked; the walk's reach not asked; not drawn taut; walked corners
   not taken; all three M always laid (layings pin).
   LINE 2: left out; whole way always; gates not put again; 60 -> 90; the metre off the edge not asked; the 12 m not asked;
   a crossing's neighbour drawn in; walked bank not exempt; 'no more laws broken' not asked; 'no gate lost' not asked; one corner
   only; the plain second laying left out.
   LINE 3: left out; the left gate no bend; once only; the undoing left out; undone only for a touch; undone only for laws.
P7 THE GATES: install, lint (probe-red quoted), build, scan, landed:verify, the scan tests at 1000, NEAR whole at full strength
   (near.sh, the tree), the neighbours siting, growth/s5ab, pipeline, districts once at PLAT_FUZZ_RUNS=10 seed 779804154
   (reds against reds-j3c.txt; one beyond it run on the base mirror).
P8 READING: the three sources against the entry clause by clause; the tree against the base file by file; index.ts and the
   barrel untouched; no clock, no random draw, dmath only; the texts (no source for 1.5); C-0900, L-1490, the notes section;
   the re-recorded test figures (no wider tolerance in place of a square).

## State at the hand-off (2026-12-26 04:27) and the exact steps after the chain
Done: see figures.md (census, replay, fixtures, reading, tree against base). Verdict draft with PENDING rows:
/home/user/maps-architecture/plat/docs/build/checks/M0-c-02-s18.md. Mutant table: `python3 mut.py table` (mut/table.txt; all PENDING now).
If chain.done is missing and `kill -0 $(cat chain/chain.pid)` fails (a container restart): start chain/chain.sh again as before
(cd chain; setsid nohup bash chain/chain.sh > chain/chain.log 2>&1 < /dev/null &): every step with an .rc is skipped; towns.sh, near.sh and
mut.py resume by their own exit-code files; mut.py restores a mirror before it uses it.
After the chain (reuse every log that has its .rc):
1. chain/times.log: S5 mean of the 15, base -> new (informative).
2. chain/pinsbase-run.json (the four pin files on the BASE source; red expected): list green and red tests; every pin of the round must be
   red, every guard green: slant 'square enough' (bytes 147f43289edbd028), spike 'not a byte moves' x3, repair BEFORE's five unchanged digests,
   ORDER/HAIRPIN, course EIGHT's five unchanged digests; P7 relief-60 42 'but for that word the wall as it was' (9958cc44be6aebeb = the base's BEFORE).
3. python3 fuzzcmp.py (900 own squares): LINE 3 bentUntold falls; spikes fall; no course lost (refusals not rising); thrown 0; notTwice 0;
   new: longUntold 0, slantNotLong 0, wet 0; clean squares keep their bytes ("a square whose gates all find their place: today's bytes").
4. chain/steady.log: own draws on the 14 walls, base and new, against the bars 30 cm x10, 15 m / 1.6 / 1.3 / 0.8 (over a bar with own draws = a note).
5. chain/g-*.log + .rc: quote install, lint (probe-red lines), build, scan (0 unreviewed), landed:verify.
6. chain/scan1000.log; chain/nearfull.log (reds) with `python3 nearcmp.py chain/nearfull chain/nearfull-base` (a red of the tree that is
   NOT red on the base mirror at the same seed is run alone at its seed in the tree, then judged); chain/near10.log with
   `python3 nearcmp.py chain/near10` against reds-j3c.txt: expect one NEW (siting/bank.test.ts, relief-60 38's digest: read the assertion,
   confirm it is that digest alone; report it to the session as the landing's to record, not a failing line), any other NEW run on the base mirror first.
7. `python3 mut.py table`: every GREEN judged (equivalent? a pin missing = a note with its text; the round's rule: a missing test alone is no further round).
8. Notes rows N-170.. in checks/M0-c-02-notes.md (section 'Closing check of hardening round S18'), verdict file completed, CLEAN-ROOM row (next free L-id;
   disclose: builder's CHECKPOINT lines seen by the resume grep; `ls` of /home/user/maps-scratch/trial-wt top level; builder's scratch tool scripts
   setup.py, bg.sh, sync.sh, chain.sh, redcmp.py and its base mirror's three sources read; the harness's lists of skills and tools, unused),
   `corepack pnpm scan`, landed records: check-M0-c-02-s18 (--owns the verdict file) and check-M0-c-02-notes (READ ITS owns FIRST, re-land with every
   path it owns), LANDED line, delete the mirrors' node_modules (new, base, cb, cn, m1..m3), return the structured result.
