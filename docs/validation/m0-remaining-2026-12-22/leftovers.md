# The finish line of M0, and the list of leftovers (J922, 2026-12-26)

**The owner's words (07:58Z), after the seat had proposed it:** "yes: fix what shows on ordinary maps and what later phases depend on, run one last 300-town check, and move small leftovers to a list."
It replaces "Then keep going for perfection" (J870) and "no finish line is drawn" (J238, J754). The second half of J870 still orders the work: what matters before what is rare before tests, measurements and paperwork.

## 1. The rule, as the seat applies it (vetoable)

* **Repaired before M0 closes: class 1.** Seen on an ordinary map; no map at all, however rare; a later phase would build on a wrong result or on a name, a record or a contract that changes afterwards; a map far too slow to make.
* **Finished as well: what is built already** and lacks only its last runs or its closing check, whatever its class. It stands in the trees; taking it out would cost more than checking it.
* **Everything else goes on the list below.** No new round is opened for it, no child is started for it. A line that a running round has already built stays in; a line that turns out to be wrong as written gets ONE try more and then goes on the list.
* **A closing check that finds a new fault** opens a further round only for class 1. A missing test is laid by the seat or noted; a class 2 find is a row of the queue with the words ON THE LIST (J922).
* **The last check:** 300 whole towns S1 to S8 on the tree that holds every piece, with the fault sheet (`tools/session/towns/`), on seeds no round was tuned on; the 300 towns of `towns300.txt` beside them only where a figure jumps. A fault seen there on ordinary towns is repaired, and the towns that repair moves are read again; there is no second check of 300. The rest goes on the list, M0 goes on to its final runs and its record.

## 2. The rounds that stay

| round | why it stays | what is left of it |
|---|---|---|
| M0-a-05 S22 | an area can come out wrong (Q346); main waits for it | the check's last steps, landing, gate main9 |
| M0-a-05 S24 | half built; later phases lay thousands of lines a town | the rest of the build, check |
| M0-a-06 S15 | built | last runs, check |
| M0-a-09 S23 | built | its gates (80 of 93 parts), check |
| M0-a-09 S28 with M0-a-08 S9 | the plots of the next phase stand on the blocks that S9 commits (Q335, Q336, Q353, Q251, Q282) | binding, build, one check |
| M0-b-03 S13, S14 | the block cutter's switch; the longest blocks (class 1) | S13: the check's end; S14: tests, timing, records, check |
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
* M0-c-02 S22 and batch s5-speed-2 (*same map*): the later wall's strips in a third of their time (Q356: 6.1 of 9.2 s of the wall step in towns with two walls), rows 1 to 5 of `docs/validation/s5-s4-speed-2026-12-22/batch-5.md`; the prototype of rows 3 and 4 (M0-c-04 S31) on `wip/child-c04s8`. FIRST ON THE LIST.
* M0-e-03 S9: side rivers that lose water or keep too long a course (Q408); text bound and prototype on `wip/child-e03s6`. The mouths that name another body or none in `flowTo` (309 and 257 of about 1 400) are a note there.
* M0-e-02 S8: points in a side river's bank (Q411); text final on `wip/child-e02s7`.
* M0-c-03 S15: two main roads that part at under 30 degrees (Q404: 23 forks in 20 of 300 towns).
* M0-c-01 S25's LINES 1 and 2: roads that wind on very steep ground (Q401), two first streets nearer than their separation (Q382, 38 of 40 such towns on the 3 000 m hills); the very large city on very steep ground with one gate (Q415) belongs to the next phase's sizes.
* M0-a-07 S6: a cut across a corner's tip (Q311), a record that is no single chain (Q348).
* M0-a-06's next round: Q331, Q304, Q383, for the milestone that lets a town be edited. M0-a-05 S24's own two lines for M0-a-06 go with S24.
* M0-x-04 S5, batches 4 and 5, the class 3 debts of block C: `README.md` section 2 of this folder.

**Rows without a round:** Q269 (a handle kept over a refused batch reads as current; no caller does it), Q290, Q291 where S13 leaves something, Q299, Q312, Q319, Q322, Q323, Q330, Q357, Q395 with the three made areas 36470, 44897 and 96864, Q396, Q402, Q405, Q409, Q410, Q414, land outside that no road reaches between 0.1 and 0.5 ha (741 pieces, 109 ha, 202 towns), rivers of 270 to 300 m without a bridge's reach (Q375 where S8 leaves it), the kernel's lawful refusals of the census (made to succeed at M4).

**To be looked at in the last check, not before:** Q315 (a small town of 30 ha grows almost no side street: small towns are the next phase's most common map, so if it still stands there it is class 1), Q221 (one river town in nine without a middle line of its water: names of rivers and lakes stand on it in a later phase).

## 4. How the count reads it

`python3 tools/session/roundcount.py` prints the leftovers by themselves (`ON_LIST` in the script); they are in no total.
