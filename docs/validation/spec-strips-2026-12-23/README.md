# The wall's strip that never closes in steep towns (row Q280; child FZ, 2026-12-23)

**The cause is one statement, and the repair was already drafted for another row (Q244).** Stage 1 hands `layStrips` every main road twice, as a window at its gate and as its whole route.
Along the window the two corridors share an edge, and rounding decides piece by piece whether that edge counts. Where both copies drop a piece, the strip's boundary has a gap and the setback line hangs loose.
With one corridor a road (M0-c-02 S8, line 7) eight steep towns go from 16.8 km of loose line to 15 m, and from 26 uncut blocks to one, which is the kernel's.

| file | what it is |
|---|---|
| `../spec-c02-s8-2026-12-22/` | the two rounds, ready to bind: `round-*.json`, `spec-*.json`; `amend.py` holds every change made here |
| `review.md`, `review-line-8.md` | the two refuters; section 6 says what became of each change |
| `evidence/` | `census-sum.txt` and `census.jsonl` (32 towns), `three-towns.txt`, `oracle.txt`, `hand-and-test-size.txt`, `roads-in-strips.txt` |
| `probe/` | `prototype.diff` (lines 7, 8, 9 as source, on 4d12cfc1), `oracle.diff` (the corridor test's own reading of the road), the probes |

Measured on 4d12cfc1. CITY, S1 to S8, seeds 1 to 8 of each family; relief-60 and relief-3000 in the `default` configuration only.

## 1. The cause, and its share

Loose setback line (one face on both sides) of the first wall, relief-3000 at CITY, right after the strips are laid:

| seed | today | one corridor a road |
|---|---|---|
| 1 | 1 424 m | 0 |
| 2 | 3 765 m | 0.9 m |
| 3 | 825 m | 0 |
| 4 | 3 641 m | 3.5 m |

- That is 99.95 % of the metres. Nothing after S5a's batch opens a strip; S4 even closes a little.
- **Why steep towns only:** the whole route becomes a second corridor only where the road runs inside the strip beyond its window. Line 7 replaces a corridor in all 8 relief-3000 towns and in none of the other 24.
- **It refuses lawful roads too:** of ten hand roads on a square wall 4 are refused today and 3 leave loose line, one of them 1 653 m; with line 7 all ten commit with none.
- **What is left** are tips: where the line meets a road's edge at a very sharp angle, the strip is narrower than the 26 cm within which the kernel joins points, and both sides fall on one edge. At most 4.4 m long at CITY, 8.0 m at the test size. Not repaired.

## 2. The hectares

| relief-3000, 8 towns | today | line 7 | lines 7 and 8 |
|---|---|---|---|
| loose line, all towns | 16 794 m | 15 m | 16 m |
| longest piece | 1 155 m | 5.6 m | 4.4 m |
| uncut (`unresolved`) blocks | 26 | 1 | 1 |
| their area | 144 ha in 24 blocks, 2 without a size | 8.6 ha | see below |
| towns refused | 0 | 0 | 0 |
| blocks | 9 658 | 10 208 | 10 271 |

**One block stays uncut: 8.6 ha in seed 3, near (−300 m, −280 m).** The tables show it as 0 ha, because a block without a kerb has no measured area. The kernel refuses its kerb: `E_INVARIANT arr: a vertex of the region lies deeper in a vertex-only buffer than an
insertion moves a boundary point (C-0381)`, and the ladder then leaves the face whole. Its size was measured with line 7 alone; with line 8 as well there is one such block again, not measured. Today's tree has one in seed 3 and one in seed 7, sizes unknown.
Flat, river and relief-60: no uncut block in any form.

## 3. The second fault: a later wall's gap is not where the road is (line 8)

`stageStops` gives each gate of a later wall a straight stub across the wall. The road already stands and may bend. `layStrips` then reads neither the road nor asks for it.
On four steep CITY towns 111 to 162 m of road a town (its centreline) lie in a strip, up to 44 m from the gap cut for it.
The corridor test did not see it, because its oracle rebuilt the same stub. With the oracle finding the road by itself, 7 of its 32 cases are red without line 8, on flat towns, and none with it.
**This moves the strips of a later wall in all the towns compared, flat ones too**, and back streets with them. It leaves almost no loose line and no uncut block, so it is a fault of its own, not a part of Q280.

## 4. Is the strip right there at all?

Yes. §4.8 lets the strips stop "at the corridor of every way they meet … any way whose corridor runs inside the strip's width, along its whole length there". Steep towns have 1.0 to 1.7 km of road whose corridor meets a strip, on walls of 4.2 to 4.5 km, in runs of up to 336 m.
That is much road along a wall, but lawful, and the strip closes round it. No repair of the roads is asked for by this row.

## 5. The round's other lines against the work in flight

Three towns, S1 to S5 at CITY, on the head with S7 (`evidence/three-towns.txt`); child FR's runs agree, and with every rule of the switch on all three build:

| town | today's edge | rounded at 150 m | today's edge, repaired |
|---|---|---|---|
| relief-60 coarse 239 | refused at S3 | builds | builds |
| relief-60 coarse 242 | refused at S3 | first wall builds, S5 refused (the edge's own fault, cured on FR's branch) | builds |
| relief-60 default 42 | refused at S5 | builds | builds |

| line | verdict | does a town's map move? |
|---|---|---|
| M0-c-01 S7, 1 (gate beside a shore) | stands; a rounded or slid gate can stand there too | no town that stands today; 1 of 406 relief-60 walls has such a gate, and it is refused today |
| S8, 1 (wrong bank) | stands | none of 604 stored inputs but seed 242's |
| S8, 2 (walks back) | stands | only seed 239's stage 2 |
| S8, 3 (acute corner) | stands until M0-c-02 S10, which deletes it | only seed 42; its input is frozen as a fixture, for the town stops being red with the rounding |
| S8, 4 and 5 (tests) | stand; what N-67 and N-68 pin goes with S10 | no |
| S8, 6 (past the band) | stands on its hand case; no town of FQ's 106 took the second try | no |
| S8, 7 (one corridor a road) | stands | **yes**: 8 of 8 relief-3000 at CITY, 0 of the other 24 |
| S8, 8 (later walls) | new | **yes**: every town compared |
| S8, 9 (the guard) | new | no |

**Lines 1 to 3 have a short life** (child FQ, wip/child-c02s9 @ 3c4e536a, after this was first reported). M0-c-02 S10, the switch to the new wall, deletes line 3, and leaves lines 1 and 2 to a fallback trace that 80 CITY towns never took.
FQ's `layCourse` gives the same line to the byte with and without lines 1 and 2 on 43 towns; its README still says that it calls that code. So: if this round lands BEFORE the switch, the three lines repair today's towns and stay; if it lands only WITH the switch, they and line 4's N-67 and N-68 can be struck.
**No line is struck here**, since the managing session has put this round first. The rounding makes the three towns miss the faults; it does not repair them. The cites were held against EH's branch (25b9a9ab): water.ts and strips.ts are equal to the head's there, trace.ts's symbols stand some 17 lines lower.
FR named two more hard towns on its edge under today's trace: relief-60 `coarse` 197 at CITY and `default` 12 at the test size. FQ reports that its wall holds both; not run here.

## 6. The refuters

`review.md` (lines 7 and 9, then called 7 and 8): all ten changes are folded. The bound of the guard then went from 8 to 15 m, because a tip of 8.0 m was met.
`review-line-8.md`: all eight are folded. It broke the first form of line 8, which refused lawful walls and in one case laid a broken strip; the four parts in the line are its cure, and the census ran on that form.
Neither refuter read the final wording.

## 7. The existing tests on the prototype of lines 7 to 9

27 files at reduced strength, on the head without S7 (`evidence/tests.txt`): 25 are green as they stand (six of test/enceinte, all of test/growth/s5ab but one, the pipeline's guard.test.ts).
The other two are expected, and line 8 names both. corridor.test.ts needs its oracle moved and is then 32 of 32. One case of span.test.ts loses its premise: it expects a refusal because a strip line breaks a bridge's span; the line no longer runs over the deck, so the town commits with the span whole.
Not run: the rest of the package, the long seed lists, full strength.

## 8. Loans and seams for the managing session

- **M0-work.json**, seams of M0-c-02 for this round: growth/boundary.ts `traceStage` (line 6) and `stageStops` with the `layStrips` call (line 8), two new files and one case of span.test.ts under test/growth/s5ab/ (M0-c-04); pipeline/base.ts, two places, and test/pipeline/base/loose.test.ts (M0-x-04).
- **M0-c-04 S7 (EH) and S9 (FR)** edit growth/boundary.ts too, in other functions: S8 goes after S7 and before S9.
- **testkit's ladders/chain.ts** (M0-x-05) has its own bodies of S3 and S5 and will not count the guard's code.
- **Line 5's seams** stand as in `../spec-c02-s8-2026-12-22/README.md`, section 6.

## 9. Questions

1. **A queue row for the block without a kerb?** I recommend yes, for the kernel's kerb (C-0381), with two demands: the kerb is made, and until then such a block is reported with its real area and not as 0. 8.6 ha is as large as the blocks Q280 was opened for.
2. **Line 8 in this round?** I recommend yes: it is the same file and rule, and it moves the strips of every later wall, so it must be in the one change.
3. **Has relief-3000 seed 1 at the test size a row?** S5 refuses it today, with or without this round: `(wall, enceinte:2) branches`. It has the text of Q173's class, on a seed Q173 does not name.

## 10. Not checked

- FQ's new wall form with lines 7 to 9; FQ was asked to count loose line there and has not answered.
- The `coarse` configuration in the census; goldens and digests.
- Whether the slightly fewer strip faces with line 8 (relief-3000 390 to 380, river 251 to 245) are only small pieces gone. The test that every piece of a strip is typed passes.
