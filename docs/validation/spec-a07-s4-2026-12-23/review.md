# M0-a-07 S4: the second reading of the draft (2026-12-23, tree a2be00a5)

Every line's defect stands on the tree. Lines 1, 6 and 7 stood as drafted but for a pin; lines 2, 3, 4 and 5 were changed.
Runs: one process at a time, `PLAT_FUZZ_RUNS=2000` and seeds 9001 to 9003 unless a point says otherwise; probes and outputs
in `probes/review/`. The first draft is in `first-draft/`.

1. **Line 1, the defect and the repair: stand.** Both hand faces of netLand.test.ts turn (`['ok', true]`, `['throw', true]`
   to `['E_NOT_TWO_CROSSINGS', false]`); the thin face is refused, the arena unchanged. Family, seeds 9001 to 9003: 0 throws,
   0 writes. netLand.test.ts, 11 748 cuts at seed 9002 with 'slip' counted as a fault: all 'same', 4 cuts with the new reason.
   loadSubdivision.fuzz.test.ts without its `THIN` branch: 3 of 3 green. `insertCut` serves `connectHole` too: said in the line.
2. **Line 1, mutant M3: did not stand as pinned.** Without the `rollback`, a lone refused batch shows nothing, for its own undo puts
   the arena back. Red only inside a batch that goes on after the refusal (run both ways). The pin says so now.
3. **Line 2, the repair as drafted: refuted by a run.** The first insertion's work stays charged, so the second can pass the
   batch's limit; `check(h.ok, …)` then throws. The cut (2152, 608)–(1938, 566), family seed 9001, `workLimit: 30`: 'tx: a cut
   inserted once is inserted again'. Now the refusal is returned (E_WORK_LIMIT), with a pin and a mutant. The draft also took two
   savepoints a split; now one is taken and handed on. The diffs of lines 1 and 2 did not apply together; line 2's now lies on line 1's.
4. **Line 2, the effect: stands.** 2 668 splits: 22 inserted again, 0 left on the larger key, 0 without a standing half-edge on the
   part of the smaller key. The arena's part equals the net's on 1 973 of 1 973 splits (seed 9002). The open choice for the case never met
   ('exchange the rings or report') is now: count it on 10⁵ cuts and report.
5. **Lines 1 and 2, towns: no root moved.** With and without the two lines: integrated seed 2 with the river, 1 385 cuts, 2 inserted
   again; fusion seed 3 with the river, 1 166 cuts, 3 inserted again; 0 cuts of line 1 on any segment; every stage root and the
   model root equal (`towns.jsonl`). Every town with a river that was run meets line 2 (1, 2, 3 cuts), so the condition 'lands only
   if the census is equal' stays; the entry now says how one run a town answers it where the counts are 0.
6. **Line 3, the repair: stands; a pin did not.** The cuts of netLand.test.ts 306 made on the net, proved, loaded and equal to
   `splitFace` in netRecord.test.ts's form: green, the shortest new edge 25 to 26 cm. The records of proveSubdivision.test.ts 402 and
   417 load and leave a sound arena, but `insertChain` cannot draw them: it puts the point of 402 onto the bend, and the parallel line of 417 onto
   the line 26 cm beside it. 'Equal by `content` to the same lines drawn by `insertChain`' is taken out; the equality stands in netRecord.
7. **Line 4, the repair as drafted: refuted by a run.** Where the record itself splits the edge that joined vertex and part, the arena
   read before the write still shows it. The record committed with the vertex (1950, 1023) 23 cm from the edge (2000, 1000)–(1500, 1000).
   Now the joining edge must be one the record leaves whole. netRecord.test.ts 241 turned: equal in either order, 9 of 9 at seed 9003.
8. **Line 4, the pin nobody had built: built.** Four records on one arena, coordinates in the line: one loads; two are refused by the door
   alone, `subdivision clearance`; one by the pure proof.
9. **Line 5 (A), the crossing: stands.** Reproduced; refused with the repair, at both ends and on the leaving edge's own line; one
   centimetre lower it loads. The drafted second text of the wedge is replaced by the kernel's `inSweptWedge`. The lawful twin
   at x = 1974 does not equal `splitFace`'s, which draws the end onto the vertex 26 cm off: moved to x = 1970, where it does (run).
10. **Line 5 (B), new: a second and wider defect.** The module comment and the draft rest on the commit's clearance row. That row
    (tx/tx.ts 506) reads `t.log` only, and the splice writes nothing there. Three records, one with an unbent vertex, load and commit
    with the health check red (24, 24.5 and 23 cm). Repair, in `splice` alone: the ends, the new vertices and the pieces of each split
    outline edge go to `t.log`. All three are refused at the commit; the doors' records still load and compare equal
    (loadSubdivision.test.ts 21 of 21, its fuzz 3 of 3, netRecord 10 of 10). Each of the three things noted has a record that only it stops
    (mutants run). The README's two sentences that leaned on that row are corrected.
11. **Line 6: stands.** Run again: reading the left sides only proves the turned exchanged record, the right sides only the plain one;
    the lawful ones load.
12. **Line 7: stands.** Eleven cuts, both ways round, the same code on both sides; (1075, 500) is cut with line 4.
13. **Files outside src/faces/ and test/faces/: none needed.** No other file holds the changed text or the throw's. test/tx (savepoint,
    oracle, cost), facade and the bands' observer: 119 of 119. testkit's constructive cases, primitives, runner and permute: 522 of 522.
    bfuzz.test.ts at 1 000 runs green. With the three diffs as filed on the untouched files: tsc and eslint clean, and split, fan, hole,
    shared, netRecord (its 241 turned), loadSubdivision and its fuzz green (88 tests, 500 runs, seed 9004).
14. **Cites**: right, but net.ts was named as opened (it is not touched) and `OUTSIDE_JOIN` as emptied (it keeps what the door
    refuses). Corrected.

Not done: 43 of 48 towns; the mutants README names as not run; the family's new draws of line 1 (acute corners, thin faces); the
crossing beyond an edge at less than 1.9° as a record; `OFF_RINGS` and `ACROSS_TIP`.
