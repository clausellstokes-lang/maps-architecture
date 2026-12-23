# M0-a-07 S4, the draft (spec seat, 2026-12-23, tree a2be00a5; read and put right by a second reader, `review.md`)

`round-a07-s4.json` is the round (seven lines); `composed.json` is `compose_entry.py`'s output for it (exit 0).
The repairs: `line-1.diff` (against the untouched file), `line-2.diff` (on top of line 1's), `lines-3-4-5.diff` (against
the untouched files). Lines 6 and 7 are pins. The first draft and its diffs, which do not apply together, are in
`first-draft/`; the tables below up to *What moves* are its runs, corrected where the second reading found them wrong.

## How the repairs were tried

A copy of `src/faces/` and of the tests that hold it (`src/faces2/`, `test/faces2/`, deleted again) took the repairs;
the tests ran against the copy, `--maxWorkers=1`, `PLAT_FUZZ_RUNS=2000`, seeds 9001 to 9003. The tree's own files are
as they were (checked by md5 against `orig/`). Baselines ran on the untouched files.

| line | rests on | run without the repair | run with it |
|---|---|---|---|
| 1, Q283 (a), (b) | netLand.test.ts's two hand faces; N-s2-1's thin face | hand faces: `ok` with a neighbour's face, and the throw (green as pinned); thin face: throw `a judged cut splits its face in two`, arena unchanged | all three E_NOT_TWO_CROSSINGS, arena bit for bit; family seed 9001, 3 504 cuts: 3 with the new reason, 0 throws, 0 writes |
| 2, Q283 (c); the second insertion's refusal is returned, not asserted (review, point 3) | `compareFaceKeys(record, other) > 0` after each split | 6 of 660 splits (family, seed 9001) | 0 of 660 |
| 3, SHORT_END | netLand.test.ts 306; proveSubdivision.test.ts's `attract` cases | net refuses by name, arena cuts | net cuts; netRecord (proved, loaded, equal) green; three `attract` assertions turn (368, 402, 417) |
| 4, OUTSIDE_JOIN | netRecord.test.ts 241; N-s3c-2's second hand case | net refuses by name | both cut; 241 proved, loaded, equal in either order |
| 5 (B), the commit's clearance row | three records, `probes/review/probe-unrepaired.txt`, `probe-repaired.txt` (BM) | proved, loaded, committed; health check red | refused at the commit, arena whole |
| 5 (A), second reading | the record in `probes/appended-to-proveSubdivision.test.ts.txt` (A13) | proved, loaded, committed; two crossings; health check red | refused `bend`, arena whole; doors' records load (loadSubdivision 21/21, fuzz 3/3, netRecord 9/9) |
| 6, Q284 (b) | two strips, sources exchanged, edges as they come and turned | guard refuses both; left-only proves the turned one, right-only the plain one | no source change |
| 7, Q284 (c) | N-s3c-1's arena, eleven cuts | arena and net agree on ten; (1075, 500) is OUTSIDE_JOIN | all eleven agree with line 4 |

Outputs of the probes: `probes/partA.txt` (the copy with repairs; its first block is before line 5's repair),
`probes/base.txt` (untouched files), `probes/q283.txt` (`noC=true`: line 1 alone; `noC=false`: lines 1 and 2).

## The second reading of loadSubdivision.ts

Read whole, with split.ts, netLand.ts and the parts of net.ts and common.ts they lean on.

| suspicion | result |
|---|---|
| a vertex put into an outline edge, bent beyond an edge that leaves the edge's end outside the sources | CONFIRMED by a run: line 5 |
| the hot pixel asked of own-level split edges too (a first form of line 5's repair) | REFUTED by a run: it refuses doors' records |
| a finer chain inside a source with no finer record, crossed by the plan | REFUTED by a run: the chain makes an L2 record, the door answers E_KEPT |
| `attract` and `clearance` refuse doors' results | CONFIRMED by runs: lines 3 and 4 |
| the `source` guard's two sides | the guard is right; unpinned: line 6 |
| an edge at a split edge's end at less than 1.9°, and an edge beyond it (a crossing line 5's wedge does not see) | WRONG AS FIRST READ: the commit's clearance row never read what a load wrote. Line 5 (B) makes it read; the crossed edge is at no neighbour of the new vertex, so the row refuses it (that very record not built) |
| the commit judges what stands within `minEdge` of a split edge (the module comment's claim) | REFUTED by runs: line 5 (B) |
| line 4's first repair where the record splits the joining edge | REFUTED by a run: it loaded a faulty arena; the edge must stay whole |
| promotion of a finer outline vertex before `stood` and `runs` are read | ONLY READ, no fault seen |
| far faces, their finer records, one walk per ring, `far = -1` | ONLY READ, no fault seen |
| `vertices.out` after a split pair changes its origin; the index items of split runs | ONLY READ, no fault seen |
| a refusal after the first write | ONLY READ: every refusal is before `splice`; `splice` charges nothing that is tested afterwards |
| a lawful record refused | lines 3 and 4; none other met (the fuzz of the doors' records is green) |

## What moves: the census

`census/`: the counter (`split.census.ts`, a copy of split.ts that counts and asks the net of each cut's one face),
the probe and the driver. One town a process, 4 to 6 minutes on the shared machine. **5 of 48 towns were run**:

| town | cuts | (a) | (b) | (c) | net: the four kinds | other differences |
|---|---|---|---|---|---|---|
| fusion, seed 1 | 1 199 | 0 | 0 | 0 | 0 | 0 |
| integrated, seed 1 | 1 377 | 0 | 0 | 0 | 0 | 0 |
| integrated, seed 1, river | 1 429 | 0 | 0 | 1 | 0 | 0 |
| integrated, seed 2, river (second reader) | 1 385 | 0 | 0 | 2 | not asked | not asked |
| fusion, seed 3, river (second reader) | 1 166 | 0 | 0 | 3 | not asked | not asked |

(a) is counted on the first segment of each cut in the first three, on every segment in the last two. The river town derived again with lines 1 and 2 in split.ts
(`census/repair.jsonl`, `repair2.jsonl`): line 2 ran once, the record ended on the part of the smaller key, every stage
root and the model root equal today's; the last two towns, each derived with lines 1 and 2 and without, likewise
(`probes/review/towns.jsonl`). Lines 3 to 7 touch nothing a town runs.

## Left out, and why

* The other 43 towns: time. The round's text makes line 2's landing hang on the full census.
* `OFF_RINGS`, `ACROSS_TIP`: no repair tried (the net would have to read the runs of leaving edges and run the
  insertion's later pass); no town of three drew one; no proof that none can.
* Line 4's twin record: built by the second reader (four records on one arena).
* Line 2 where no standing half-edge lies on the part of the smaller key: reasoned, not met in 2 668 splits.
* Mutants run: line 1's M1 (the untouched file) and M3, line 2's M4, line 5's M4 to M6, line 6's Z1 and Z2. The others are
  named, not run.
* Charges of the first insertion after line 2's rollback: they stay (common.ts, `OpSavepoint`); such a split is charged twice.
