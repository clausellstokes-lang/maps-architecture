
## Hardening round S22 (lane `build/M0-a-05-fix-s22`, 2026-12-25; fewer index readings on clear ground and in the re-walk, a refused chain's dead writes out of the batch's log, the gate route's ends held to step 2; Q129, Q130, Q332, Q346; C-0712)

Three seats of one lane, a waiter between each two. Base = S21's finished tree, kept as `/home/user/maps-scratch/waves/build-M0-a-05-fix-s22/base`; every path below is under that lane folder (W)
unless it is a tree path. The trials beside the entry (`s22.diff`, `s22-line4.diff`, `s22-line5/wider.diff`) were the starting point of the source; what differs from them is named.

**CENSUS-RULE (the ruling's (3)): of the 66 chains of B-FUZZ's census that only the gate route commits, the wider form loses 0, and so does the exact form; none moves by a point.** The wider form stands.

### Row-by-row outcome

| line | outcome | evidence / mutant |
|---|---|---|
| LINE 1 — one reading of the index for up to 16 new edges | **BUILT; PINNED** (no shift) | rewalk.ts `askedTogether`, `setAskedTogether`, `foundIn`; each edge takes, in the reading's order, the records a reading of its own box finds. **THE ENTRY'S TEST WAS NOT ENOUGH:** `faceMeetsBox` alone takes a record the edge's own reading does not find (below). `clearGround.test.ts`: a chain of 100 edges in one face asks for face records 12 times, not 105 (7 for 100 in the re-walk); everything an insertion leaves is equal to the old way's (below). rewalk.test.ts unchanged and green. L1-NOTEST, L1-NO-ENTRY-BOX (the entry's wording), L1-ENTRY-BOX-ALONE, L1-PACKED-MISSED, L1-FIRST-ALONE, L1-ONE-EACH, L1-LAST-FIRST **KILLED** |
| LINE 2 — the shortcut over clear ground | **BUILT; PINNED** (no shift) | insertChain.ts `clearGround`, `clearCharge`, `nothingFiner`, `setShortcut`, `wholeBreach`'s `clear`; snapRound.ts exports `writeEdge` to its folder. A chain of 101 points asks 135 readings, not 1 705. **THE TRIAL'S CHARGE WAS WRONG IN A THIRD PLACE:** in an L4 batch step 2 asks for no finer geometry (`finerNear` returns at once), so the charge there is 6 and, at a last point, 5; `s22.diff` charges 7 and 6 (mutant L2-L4, red). The set of vertices laid so belongs to the pass's own run, so nothing need empty it. L2-REACH, L2-TURN, L2-LAST-7, L2-EVERY-6, L2-L4, L2-LIMIT, L2-BACK, L2-OWN, L2-OFF, L2-SHORT-STEP, L2-ANY-NEIGHBOUR **KILLED**; L2-EXTENDED, L2-FINER, L2-DEGREE, L2-SHORT-LAST equivalent (below) |
| LINE 3 — the gate route's check against ground outside the map | **PINNED on `portRoute`'s own call, with a made candidate; NO MADE CHAIN SEPARATES THE MUTANT** (tests only) | the search and the reason: below. The register gains `s22/outside-the-frame` (a natural chain: four lines nearer than minEdge to the next, the end 70 cm outside the frame, committed on the frame); `gateEnds.test.ts` hands its search that path led on to the end outside, and the path is written, refused and searched past. L3-G-UNJ-L0 **KILLED** by that case alone |
| LINE 4 — a refused chain's dead writes leave the log | **FIXED; PINNED** (a DECLARED shift: refused → committed) | insertChain.ts `rollback`. `takenBack.test.ts`: (a) – (d), and drawn batches of 2 – 5 chains with refused ones among them, given up (bit for bit) and committed (never the text). L4-NO-CUT, L4-WHOLE, L4-INSERTS-ONLY **KILLED** |
| LINE 5 — the gate route keeps step 2 | **FIXED, the wider form; PINNED** (a DECLARED shift: two register chains committed → refused) | snapRound.ts `seatOf`. `gateEnds.test.ts`: (i) through the door of tx/ at L1; (ii), (iii) through support.ts's shell at L0; (iv) with gates.test.ts and router.test.ts; the rule on `portSearch`'s own call (its level rule, ties, reach, a vertex given up, a joined end). (v) run: below. L5-OFF, L5-START-ALONE, L5-END-ALONE, L5-RING-0, L5-ANY-LEVEL, L5-NO-FINER, L5-EXCLUSIVE, L5-WIDER, L5-EXACT-POINT, L5-TIE-Y, L5-TIE-X, L5-REOPENS, L5-JOINED-TOO **KILLED** |

### LINES 1 and 2: the comparison

`clearGround.test.ts` inserts each case twice, as the kernel does and as before the round (`setShortcut(false)`, `setAskedTogether(1)`), and compares the result, the arena
and its index bit for bit (test/tx/support.ts `bits`: every column to its capacity, the slots), the batch's index log, both journals, the transaction's warnings, and the work counts in their order with the
total — then once or twice more under a work limit drawn inside the last chain. The cases: B-FUZZ's random family (moved, no draw changed, from bfuzz.test.ts to `families.ts`), gen.ts's constructive
sequences, a family over mostly empty ground with the shortcut's thresholds in its draws (25 – 26 cm, 52 cm, the right angle, points 24 – 30 cm beside standing vertices, every level, a coarser batch after a finer
one, a chain under a standing key), and every register. On the final source, full strength: nine more seeds (`again/ground/`: 5101, −5203, 5309, −5407, 5501, 7507, 20261013, 20261225, −7411), 54 018 cases and 72 036 runs under a drawn work limit (72 019 hit it), no difference. {{NEAR FIGURES}}

**Found by the comparison at full strength, and cured (LINE 1).** NEAR's first run at 10⁴ was red at one place: the random family at PLAT_FUZZ_SEED=465971183, draw 1 835 of 2 000 (`near/chunk-001.log`): the two
readings took the same records in another order, so the re-walk settled faces 11, 4, 1, 7 for 4, 1, 7, 11: the slots of the new face records, the journals and the index log differed (the geometry, the roles, the warnings and the work counts did not) — a slot order this round may not move. The cause: the index finds a face record by the box it was ENTERED with — its outer ring's —
and only then by its rings (`collect`, `faceMeetsBox`). Where a chain cuts a record's outer ring and later splits an edge of it, the record is entered again with what its stored outer half-edge walks by then, here a corner of the frame;
the ring its stored HOLE half-edge walks lies outside that box. An edge near that ring does not find the record by a reading of its own box; `faceMeetsBox` alone says it does. `foundIn` asks the entry's box first. A record without a grid
entry is packed: any split of its ring would have entered it in the grid, so its rings lie within its packed box and the exact test decides alone. Pinned by the case reduced to two triangles (`clearGround.test.ts`,
'a record whose hole ring lies outside the box it is entered with …'), and half of the drawn cases of each family now run on an index packed before every chain.

Equivalent mutants. L2-EXTENDED: the entry says so (the extended pass's first reading is the first pass's). L2-FINER (`nothingFiner` dropped): pprev – prev was written in the face the step starts in, and
an edge of that face within reach of the step makes the ground not clear, so a finer record round the point would have refused the edge before; the condition stays as the entry words it. L2-DEGREE (prev's one edge is the edge to pprev,
unread): any other edge at prev stands at distance 0 from the step and is found by the reading; the test only saves that reading. L2-SHORT-LAST (the last edge may be 25 – 52 cm):
the turn being at most a right angle, pprev stands at least minEdge from the step, and step 3 passes over a vertex joined to the step's start; 0 of 5 000 sequences of the family differ (seed 77). The condition stays as the entry words it.

Readings of the index, whole stages of a CITY town, base → here (`towns/`): fusion 3: S4 26 798 → 2 300, S5 193 624 → 151 724, S3 149 708 → 133 554, S8 3 924 695 → 3 642 167; integrated 4: S4 26 012 → 3 122, S5 195 918 → 155 703, S6 109 474 → 82 958,
S8 4 104 163 → 3 810 603. For both every stage root, the arena's print, the commit records and the report are equal to the base's. integrated 751: roots of S1 – S5 equal; S6 0b984e7c290c → f539178178f2 and S8 284ab9b745a1 → 23365c0f2576, both equal to a
run with no gate route at all, so the outline is again the one from before S18. (The stages by the runner's names: S3 '3', S4 '4', S5 '5', S6 '6', S8 '11'.) {{TOWNS AGAIN}}

### LINE 3: the search, and why it finds nothing

`l3/` holds the kernel with the check read apart: 250 000 made cases (`l3out/part0` – `part4`; half gen.ts's constructive sequences with the last chain's last point moved 1 – 73 cm beyond the nearest side, every fourth of the
kind optional; half chains across a fan, a ladder, a comb or a scatter of lines beside one side of the frame, the square or a slanted quadrilateral, their end 1 – 73 cm beyond it). 800 reach the gate route, 352 of them have a path that
is judged fine but for the frame, and in 0 has that path an edge outside every L0 face. The reason is in the search: `openArc` tests a new edge on the arena before the route and, above L0, gives no arc whose midpoint no L0
record holds; `outsideL0` asks the same midpoints after the path is written. The two can part only where a seat's split moves the frame's own line (0.71 cm at most) across a midpoint nearer than that to it, and clearance keeps
every such edge's midpoint farther off. So the check is a second guard; it stays, and its pin is the made candidate.

### LINE 5: the census rule, the two forms and the register

- `replay.sh`, `rule.py`: the 100 cases of S18's 32 seeds at 10⁴ that moved at its landing or reach the gate route here, 415 chains, replayed with the rule off (S21's form), exact and wide. 66 chains commit by the gate route alone
  (S18's own 66); lost by the exact form 0, by the wide 0; no chain of the 415 differs in outcome or print between the three. In 14 of the 415 an end not joined yet has such a vertex
  (0 to 25 cm off); the 11 that commit ended on it before the round too.
- The register: integrated-751 (its end asked ON (57 875, 80 875), distance 0; both forms refuse it) and flat-8 (its start 7.3 cm from (−83 676, 16 571); the wider form alone refuses it). For both, both readings of the pass give NO path at all from the
  vertex (`gateEnds.test.ts` (iv): two searches, ended, 0 paths; 243 and 106 arcs tested, far below the cap of 262 144), so the refusal is the search exhausted, not cut short. Class: LAWFUL input,
  the refusal OPEN IN M0 with notBuilt #2's residual (S24): the band certificate reads both connected — a route exists that ends beside the vertex, which step 2 forbids.
- Every other case of s18-gates.json is byte for byte as it was; 751's entry moved to the list `refused`.
- (v): testkit's agreement-buffer.test.ts at PLAT_FUZZ_SEED=1798215468, 1 000 runs, from plat/ with `--project testkit`: green (`v.log`). The README's three areas with the default engine, base → here: 190 418.5 → 682 701, 8 473 345.5 → 9 471 202.5, 23 716 087 → 26 936 038 cm²,
  each equal to `by: 'exact'`; with `by: 'overlay'` alone the three are refused E_INVARIANT, as the brief says (`dev/tri.mts`, `dev/buf.mts`).

### Refusals BEFORE → AFTER

{{CENSUS}}

LINE 4's text, 'outside its promotions and demotions': none in the census (B-FUZZ commits one chain a batch), before or after. In the family own-point at 5 000 sequences, seed 20261225, 23 removals, 2 stretches and 6 rekeys are refused with it on the base and here alike (`fam-base.log`, `fam-final.log`): there the operation itself changes a coarser item, no refused chain stands before it; the class is M0-a-06's S13. The bands' network 7 988: 1 → 0, and the ladder's 10 000 main and 2 000 widened networks at seed 20261112 all commit ({{LADDER}}).

### The round's mutant table (the lane mirror, isolation proven; `mut.py`, each file restored from the tree and compared after its run; 1 000 runs, seed 20261225; `mutants/table.txt`; L1 and L2 all run again on the cured re-walk and its tests, `mutants2/table.txt`)

L1-NOTEST 11, L1-NO-ENTRY-BOX 1, L1-ENTRY-BOX-ALONE 8, L1-PACKED-MISSED 5, L1-FIRST-ALONE 17, L1-LAST-FIRST 11, L1-ONE-EACH 1, L2-REACH 1, L2-TURN 9, L2-LAST-7 11, L2-EVERY-6 19, L2-L4 6, L2-LIMIT 1, L2-BACK 1, L2-OFF 1, L2-SHORT-STEP 3, L2-ANY-NEIGHBOUR 2, L2-OWN 1, L3-G-UNJ-L0 1, L4-NO-CUT 3, L4-WHOLE 2, L4-INSERTS-ONLY 5, L5-OFF 13, L5-START-ALONE 9, L5-END-ALONE 6, L5-RING-0 21, L5-ANY-LEVEL 1, L5-EXCLUSIVE 1, L5-WIDER 1, L5-EXACT-POINT 6, L5-TIE-Y 1, L5-TIE-X 1, L5-JOINED-TOO 1, L5-NO-FINER 1, L5-REOPENS 1, 35 KILLED (the number of red tests in the line's own files);
L2-EXTENDED, L2-DEGREE, L2-FINER, L2-SHORT-LAST alive, each equivalent as argued above. Three survived their first trial and got a pin: L1-ONE-EACH (the counts asked before any setter is called), L5-NO-FINER and L5-REOPENS
(an end 26 cm from its vertex, where its own point is a free landing); L2-OWN got a chain under a standing key into the family.

### Notes for the session

| id | note | for |
|---|---|---|
| N-s22-1 | A chain whose two free ends step 2 puts onto ONE vertex gives the gate route nothing (a path does not return to its start): the refusal stands. The ordinary passes merge such a pair before; no case met it. | no work |
| N-s22-2 | `faceMeetsBox` is no substitute for a reading while a batch is open: a stale record's rings may lie outside the box the index holds for it. Any later change that reads the index once for several boxes needs the entry's box too. | M0-a-03, whoever batches readings next |
| N-s22-3 | shapeOracle.test.ts is S21's, byte for byte: the two lines of N-s21-c1 are the managing session's. | the session |

### Gates (the tree, this round's final files)

{{GATES}}
