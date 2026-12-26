# The finish line of M0, and the list of leftovers (J922, 2026-12-26)

**The owner's words (07:58Z), after the seat had proposed it:** "yes: fix what shows on ordinary maps and what later phases depend on, run one last 300-town check, and move small leftovers to a list."
It replaces "Then keep going for perfection" (J870) and "no finish line is drawn" (J238, J754). The second half of J870 still orders the work: what matters before what is rare before tests, measurements and paperwork.

## 1. The rule, as the seat applies it (vetoable)

* **Repaired before M0 closes: class 1.** Seen on an ordinary map; no map at all, however rare; a later phase would build on a wrong result or on a name, a record or a contract that changes afterwards; a map far too slow to make.
* **Finished as well: what is built already** and lacks only its last runs or its closing check, whatever its class. It stands in the trees; taking it out would cost more than checking it.
* **Everything else goes on the list below.** No new round is opened for it, no child is started for it. A line that a running round has already built stays in; a line that turns out to be wrong as written gets ONE try more and then goes on the list.
* **A closing check that finds a new fault** opens a further round only for class 1. A missing test is laid by the seat or noted; a class 2 find is a row of the queue with the words ON THE LIST (J922).
* **The last check:** 300 whole towns S1 to S8 on the tree that holds every piece, with the fault sheet (`tools/session/towns/`), on seeds no round was tuned on (`towns-last.txt` there: the families of `towns300.txt` in the same shares, seeds from 5001 on; one of each family laid on `wip/whole-ahead-5` on 26 December, all with a map); the 300 towns of `towns300.txt` beside them only where a figure jumps. A fault seen there on ordinary towns is repaired, and the towns that repair moves are read again; there is no second check of 300. The rest goes on the list, M0 goes on to its final runs and its record.

## 2. The rounds that stay

| round | why it stays | what is left of it |
|---|---|---|
| M0-a-05 S22 | an area can come out wrong (Q346); main waits for it | two missing tests, which the seat lays itself, landing, gate main9 |
| M0-a-05 S24 | half built; later phases lay thousands of lines a town | the rest of the build, check |
| M0-a-06 S15 | built | last runs, check |
| M0-a-09 S23 | built | its gates (80 of 93 parts), check |
| M0-a-09 S28 with M0-a-08 S9 | the plots of the next phase stand on the blocks that S9 commits (Q335, Q336, Q353, Q251, Q282) | binding, build, one check |
| M0-b-03 S13, S14 | the block cutter's switch; the longest blocks (class 1) | S13: the check's end; S14: tests, timing, records, check (its LINE 4 is Q405) |
| M0-c-01 S21 | the market square in the river, no road over the river (class 1) | six folders, notes, record, check |
| M0-c-01 S25 | **cut down:** LINE 3 (every bridge place can be used: 451 places without a way to 23 of 2 267; it moves towns, so now or never for nothing) and LINE 4 (a far bank without a road); its two other lines go on the list | text, build, check |
| M0-c-02 S20 | two towns without a map before, a street cut off from its gate | the rest of the build, check of its own (S22 goes on the list) |
| M0-c-03 S8 | built | 50 mutants, verdict |
| M0-c-03 S12, S13 | main roads along the map's edge; the zigzag at every second gate (class 1) | S12: last runs, record, check; S13: count, text, reader, build, check |
| M0-c-04 S17, S23 with S25 | roads side by side; walls that share a line (class 1) | S17: check; S23: landed, checked together with S25 |
| M0-c-04 S18 | lanes of loose groups across a suburb: three towns in four | count on the new base, reader, build, check |
| M0-c-04 S8 | **cut down:** LINES 1 to 4; LINE 5 (no later road starts on another at the map's edge) goes in only if its mended form holds at the first try | mend, reader, build, check |
| M0-c-05 S11, S12 | streets on top of each other; walled land far from any street (class 1) | S12: count, text, build; one check over both |
| M0-e-02 S7 | river banks that come to a point (class 1) | three type errors, runs, record, check of its own (S8 goes on the list) |
| M0-e-03 S6 | built | the last 2 700 rivers, verdict |
| M0-e-04 S9, S10 | quarters far too large (class 1) | S10's last runs, record; one check over both |
| M0-e-06's last round, M0-f-03b S3 and S4, the end-of-phase runs | the record of M0 cannot be written without them (`docs/validation/m0-record-rehearsal-2026-12-22/runbook.md`) | after the one change |

## 3. The list

Each entry can still be repaired later; those marked *same map* at any time, for no town moves. The full text of a row stands in `docs/M0-FIX-QUEUE.md`.

**Rounds that are written or tried, and wait**
* M0-c-02 S22 and batch s5-speed-2 (*same map*): the later wall's strips in a third of their time (Q356: 6.1 of 9.2 s of the wall step in towns with two walls), rows 1 to 5 of `docs/validation/s5-s4-speed-2026-12-22/batch-5.md`; the prototype of rows 3 and 4 (M0-c-04 S31) on `wip/child-c04s8`. FIRST ON THE LIST. With it goes what is left of Q129 (S5 is far above its first time budget): speed alone, the same map; a whole city takes 21 s in the middle and 60 s at the most in the container, S5 8 s of it.
* M0-e-03 S9: side rivers that lose water or keep too long a course (Q408); text bound and prototype on `wip/child-e03s6`. The mouths that name another body or none in `flowTo` (309 and 257 of about 1 400) are a note there.
* M0-e-02 S8: points in a side river's bank (Q411); text final on `wip/child-e02s7`.
* M0-c-03 S15 (named, no text yet): two main roads that part at under 30 degrees (Q404: 23 forks in 20 of 300 towns).
* M0-c-01 S25's LINES 1 and 2: roads that wind on very steep ground (Q401), two first streets nearer than their separation (Q382, 38 of 40 such towns on the 3 000 m hills); the very large city on very steep ground with one gate (Q415) belongs to the next phase's sizes.
* M0-a-07 S6: a cut across a corner's tip (Q311), a record that is no single chain (Q348).
* M0-a-06's next round: Q331, Q304, Q383, for the milestone that lets a town be edited. M0-a-05 S24's own two lines for M0-a-06 go with S24.
* M0-x-04 S5 (Q242), batches 4 and 5, the class 3 debts of block C: `README.md` section 2 of this folder.

**Rows without a round:** Q269 (a handle kept over a refused batch reads as current; no caller does it), Q291 where S13 and S14 leave something, Q299 (class 2 since J923: three towns are left of it, all on steep or `coarse` ground), Q312, Q319, Q322, Q323, Q330, Q357, Q395 with the three made areas 36470, 44897 and 96864, Q396, Q409, Q410, Q414, of Q389 the pieces of land outside that no road reaches between 0.1 and 0.5 ha (741 pieces, 109 ha, in 167 of 202 towns: 1 500 m2 on average, a hollow at a wall or a bank, hardly seen on a map, and nearly every town would move for them), rivers of 270 to 300 m without a bridge's reach (Q375 where S8 leaves it), the kernel's lawful refusals of the census (made to succeed at M4).

**Accepted as they are, no fault:** Q384 (by a bounding river the later wall's edge lies at most 4.6 m deep in the water), Q402 (houses close against a wall that two stages share), Q403 (b).

**Every open row on the list, by number:** Q141, Q142, Q147, Q170 to Q172, Q192, Q193, Q196, Q207, Q208, Q225, Q237, Q238, Q242, Q245 (its pin alone), Q269, Q273, Q285, Q292, Q299, Q304, Q311, Q312, Q315, Q319, Q322, Q323, Q330, Q331, Q338, Q344, Q348, Q356, Q357, Q359, Q361, Q382, Q383, Q395, Q396, Q401, Q404, Q408 to Q412, Q414, Q415. The rows DEFERRED TO M1 (Q154 to Q169) stay deferred. Q224, Q252, Q253 and Q256 are choices rows or runs the record of M0 needs: they are done with it. Q296 goes with the renewed sample towns. Q129 goes with Q356.
**Repaired on the integration tree, closed when the one change lands:** Q217, Q239, Q244, Q246, Q248, Q260, Q261, Q265, Q287, Q288, Q293, Q307, Q314, Q316 to Q318, Q321, Q325, Q339, Q342, Q343, Q345, Q349, Q352, Q355, Q364, Q367, Q368.

**An open row that this file does not name** is carried by a round of section 2 (its last STATE says by which), or stands CARRIED TO M1, or closes with the batch at the end of the phase (older rows, under Q136). Q354 (three small faults of new gates) is read once more on the last tree; what is left then goes on the list.

**Weighed again on 26 December, with figures (J923):**
* Q344, a main road at the foot of a wall: class 2. On `wip/whole-ahead-5` 14 of 260 ordinary towns (the 40 on the 3 000 m hills left out) have a stretch of more than 150 m within 45 m of a wall, 7 have one of more than 300 m, the longest 615 m (relief-60 15). Such a road is lawful and nothing unheard of. THE BAR: more than 26 of 260 ordinary towns with a stretch of more than 150 m in the last check makes it class 1 again, and a round is opened. It is counted from the lengths of the hits in the rows of measure 7g (`res["7g"].hits[*][0]` > 150), not read off the table, whose 7g counts pieces from 30 m on and says 61 of the 260 today.
* Q315, a small town that grows almost no side street: class 2. On `wip/whole-ahead-5`, 900 ha of map: with 58 ha walled, the size of the next phase's small town, none of 24 flat and of 8 river towns is without one inside its walls (flat: 11 have none in the first stage, 8 have 14 to 22); with 30 ha walled, the test size, 11 of 24 flat and 3 of 8 river towns have none. No town is refused. The figures go to M1 with its first small town (`docs/validation/walls-at-rivers-2026-12-25/for-m1.md`).
* Q338, a second wall without room on a map its town fills: every frame the row names has a whole map there: flat 15 and 23 on 240 ha two walls, river 1, 6 and 8 on 240 ha two, river 10 on 240 and on 300 ha one wall (its second is refused by name, the town stands). A city's own map is 2 500 ha. So the rule "no map at all" does not hold for it.
* Q221 is no leftover: closed by M0-a-11 S9 (J873).

## 4. Small debts of tests, tools and records (class 3) that no round carries

Done in passing where a round touches the file, or with the record of M0; none of them opens a round. What each means stands in the place it names.

* **At the end of the phase, with the record:** the sentences of section 4.5 (J833, J835); the refusals of the census sorted by the trio's 85 cases; M0-e-06's last round (Q258, Q278 (b), three comments of M0-c-03 S6, the sampling of loose rings); version 2 of the scan's deny list (Q225); the bench record `s22-rungs.json` made anew (N-s22-4: `ladderfuzz.test.ts` is red at full strength until then); the summary `M0-x-06.json` still says 996; the dry-run pin of M0-d-04; test_final.py run whole.
* **Notes and small corrections:** S9-c3 of M0-b-03's notes; Q204 (c) and (e); the README line in `docs/validation/spec-c02-s8-2026-12-22/`; the second half of the evidence on `wip/child-e04-districts` @ a5dc8c3d; `second-form.txt` of `spec-a06-s14`; a clean alleys.md; `refusal-census.md` lines 117 and 194; the wording of towns-relief-60 (N-191); a stale comment in test/insert/step3-5/lifecycle.test.ts; M0-c-02's N-175 to N-178.
* **Tests:** eight tests of growth/s5cd to restate (N-154, N-155, N-159); pins of the bridge fixture at seeds 22 and 3418200249 (N-201); the two scans of siting/selection (N-200); 'spans a river' of the level sets has no pin; the cell 1918289972 at S5 (Q190 (d)); the sharper clause of N-111; Q410, Q412; S13's two missing tests in the block cutter (C13, E10) come with S14; M108 of M0-c-03 S8.
* **Tools:** the exit code of near.sh (N-148); `tools/session/towns/{pieces-no-cut.py,trace-parts.py}` hold a scratch path; besides.py, bridgegate.py and watergates.py read over the last tree's towns; the refusal census of the kept land on other frames.
* **Names:** the six better names (`docs/validation/one-change-2026-12-26/design/names.md`), one script on the last tree.
* **Sentences of the design** that the last rounds change: M0-c-04 S17 (section 4.2 S5b), M0-c-01 S21 (section 13.2), M0-a-09 S28, M0-a-05 S24 (section 3.4), M0-a-06 S15 (six texts on its branch): each round's page or notes hold the words.

## 5. How the count reads it

`python3 tools/session/roundcount.py` prints the leftovers by themselves (`ON_LIST` in the script); they are in no total. At the pause: 257 done, 17 bound and not done, 12 to bind, 286 together, 29 left; 10 on the list.
