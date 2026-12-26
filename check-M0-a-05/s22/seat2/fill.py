p='/home/user/maps-architecture/plat/docs/build/checks/M0-a-05-s22.md'
s=open(p).read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    assert n==count, (n, old[:80])
    s=s.replace(old,new)

rep("""Seat 1 planned the check, ran the
gates and the short probes, and handed its one chain to a waiter (J714); the seat after the waiter reads every finished log
and closes the rows marked PENDING below.

**VERDICT: PENDING (the chain `/home/user/maps-scratch/waves/check-M0-a-05/s22/chain.sh`).** DRAFT of seat 1: every row
that says CONFIRMED was run or read by seat 1; every row that says PENDING names the log that decides it.""",
"""Two seats of one lane with a waiter between them
(J714): seat 1 planned the check, ran the gates and the short probes and started the one chain; seat 2 (after the waiter,
235 minutes) read every finished log, judged the six mutants left alive by probes of its own, and wrote the rest.

**VERDICT: FAIL — two failing lines, both a MISSING PIN on a condition the entry states; no source line is wrong.**
The five lines are built as the entry words them and every gate is green; the census does not rise (13 = 13, case for
case); 35 of my 41 mutants die. Of the six left alive, four are equivalent by my own reading (§3.2). Two are not, each on a
promise the entry states, and by the brief's rule a survivor of that kind stays a blocker:

- **LINE 2** — the shortcut's condition 'no face record of a finer level ever allocated' (`nothingFiner`) is held by no
  test. Without it (mutant b9) the kernel COMMITS a chain inside a finer face that the old way refuses `E_KEPT`; the
  item's tests stay green at 1 000 runs, at full strength and over the whole folder. The author's notes call that mutant
  equivalent (L2-FINER); a three-step case shows it is not (§1.2).
- **LINE 5** — the order of the tie's two keys ('the smaller y, THEN the smaller x') is held by no test: the pins tie at
  one x and at one y only. With the keys the other way round (mutant e9) every test stays green, and the seat of two
  standing vertices at one distance is the other one (§1.5).

Both need a test and nothing else (§5). Every row below that says CONFIRMED was run or read by this lane.""")

rep("""- **The chain** (`chain.sh`; every step its log and exit code):""","""- **After the chain (seat 2):** `probes/zzProbeS22e.test.ts` (finer records in the arena, and a chain along a standing dead
  end and on over clear ground: the kernel against the old way, every work limit from 0 to the chain's whole work) on `m0`
  and on `m1` with b9; `probes/zzProbeS22f.test.ts` (gateEnds.test.ts with one case more: a tie on a diagonal) on `m0`
  and on `m2` with e9; outputs `probes/pe-m0.out`, `pe-b9.out`, `pg-m0.out`, `pf-m0.log`, `pf-e9.log`. `m1` and `m2`
  restored from `m0` and compared after them.
- **The chain** (`chain.sh`; every step its log and exit code; all finished: `sweep` 0, `survivors` 0, `probes/p1` 0,
  `probes/p2` 0, `probes/fulls` 0, `census-run` 0, `near-run` 0, `probes/pinv-tree` 0, `probes/pinv-base` 1 as expected,
  `scan-run` 0, `ladder` 1 (§1.4), `related-run` 0):""")

# 1.1
rep("### 1.1 LINE 1 — one reading of the index for up to 16 new edges — PENDING (`mut/table.txt` a1 – a7, `probes/p1.out`, `probes/full-*.log`, `near-run.log`)",
    "### 1.1 LINE 1 — one reading of the index for up to 16 new edges — BUILT AND PINNED, CONFIRMED")
rep("""  a3, a4, a6, a7: PENDING `mut/table.txt`.
- p1 (my family): PENDING `probes/p1.out` (smoke run of 60 sets: 332 chains, 120 limited runs, no difference; readings
  303 521 → 261 973).""",
"""  a3 (`foundIn` without the record's grid box) KILLED — 1 red, the two triangles' case; a4 (32 edges a reading) KILLED —
  1 red, the count pin; a6 (the group's records taken in the reading's order at once) KILLED — 10 red; a7 (the grid box
  alone, `faceMeetsBox` dropped) KILLED — 7 red. Six of six.
- p1 (my family; `probes/p1.out`, exit 0): 1 500 sets, 9 073 chains (7 914 committed), 3 000 runs under a drawn work limit
  (2 999 hit it), and 1 152 runs under every limit of four windows on twelve seeds: the kernel and the old way leave the
  same in all of them (result, work counts, journals, warnings, the batch's log, the bits); index readings 9 021 061 →
  7 891 715. CONFIRMED (executed).
- clearGround.test.ts at full strength at two more seeds of mine (88120431, 5150117; `probes/full-*.log`, exit 0 both):
  6 002 cases a seed over the three drawn families, 8 004 runs under a drawn limit, no difference; readings 2 302 191 →
  1 908 888 and 2 354 451 → 1 956 040. NEAR at full strength, seed 771204022: green (§2).""")

# 1.2
rep("### 1.2 LINE 2 — the shortcut over clear ground — PENDING (`mut/table.txt` b1 – b22, `probes/p1.out`, `probes/full-*.log`, `near-run.log`)",
    "### 1.2 LINE 2 — the shortcut over clear ground — BUILT; ONE STATED CONDITION WITHOUT A PIN: FAILING (the source is right)")
rep("way's) decides, and mutant b16 is that reading — PENDING.", "way's) decides, and mutant b16 is that reading — KILLED, 20 red.")
rep("""- Mutants b1 – b22 (the brief's six: b1 reach, b2 turn, b3 last charged 7, b4 every other charged 6, b5 limit, b6 passes that
  cut back; b7 the extended pass, which the brief calls equivalent; mine: b8 – b22): PENDING `mut/table.txt`.""",
"""- The brief's six, each KILLED by clearGround.test.ts at 1 000 runs: b1 the reach at minEdge (2 red), b2 the turn test
  dropped (9), b3 the last point charged as the others (11), b4 every point charged as a last one (19), b5 the limit not
  read (1: 'every work limit inside three clear segments and at the chain's end …'), b6 the passes that cut back
  admitted (1). b7, the extended pass admitted, is alive at 1 000, at full strength and over the folder with p1, as the
  entry says it would be.
- Mine: b8 (a chain with a run of its own admitted), b10 (the set not handed to the chain's last `wholeProblem`: the
  count pin), b11 (`wholeBreach` leaves out EVERY vertex laid so), b12 (the step's length), b15 (a crossing), b16 (the L4
  charge), b20 (the edges' distances), b21 (one set for every pass and chain) KILLED. b9, b13, b19, b22 alive after
  1 000 runs, full strength (seed 20261226) and the whole folder with p1 (seed 5150117): judged in §3.2 — b13, b19 and
  b22 equivalent; **b9 is not.**
- p1, the two further seeds at full strength and NEAR: as in §1.1 — the same comparisons hold both lines.
- A chain along a standing dead end and on over clear ground (the shortcut starts from two vertices that stood before
  the chain; `probes/pg-m0.out`, seat 2): 14 cases — L1, L2 and L4 chains along an L1 dead end, an L0 chain (refused
  `E_KEPT` by both ways), optional, a ring, a right angle at the tip, last edges of 40 and 26 cm, a tip joined 10 cm
  beside it, the same entity given again, a second dead end 60 cm off — packed and not, and each under EVERY work limit
  from 0 to its whole work (11 to 38 limits a case): the kernel and the old way leave the same in all. CONFIRMED
  (executed).

**b9: `nothingFiner` is load-bearing and no test holds it (CONFIRMED, executed; `probes/pe-m0.out`, `probes/pe-b9.out`).**
The entry states the condition ('no face record of a finer level ever allocated in the arena: `slots.face[l].top` is 0');
the source has it; the author's notes call the mutant without it equivalent (L2-FINER: 'a finer record round the point
would have refused the edge before'). That argument holds for a chain whose first two points are laid by the long way —
`finerNear` refuses a free point inside a finer record. It does not hold where the two points before the step are
STANDING vertices the chain is joined to, which step 2 never asks for a record:

| step | level | chain |
|---|---|---|
| 1 | L1 | a way (0, 2000) – (1000, 2000) in the frame of 4000: a dead end |
| 2 | L2 | a way (3000, 0) – (3000, 4000) (or (3000, 500) – (3000, 3500), which splits nothing): the face holds an L2 record |
| 3 | L1 | (0, 2000), (1000, 2000), (1500, 2000), (2000, 2100): along the dead end and on |

The tree and the old way refuse step 3 alike: `E_KEPT a chain vertex inside a finer face at (1500, 2000) (kept
content)`, work 10. With `nothingFiner` taken out of `short` the kernel commits it — placed [4, 5, 8, 9],
`W_STRETCH_SHARED`, work 21 — two L1 edges inside the L2 record: kept content written through, a wrong committed result.
The same with the dead end of two edges entered at its middle, packed or not: six of six runs differ. (A finer record that
does not hold the points — an L2 or L3 way outside an L1 ring, the chain inside the ring — gives no difference, and no
work count moves.) So the condition is what keeps §3.3's kept content on this path, and a later edit that drops or
narrows it would pass every test of the item: its family 'a coarser batch after a finer one' draws no chain whose first
two points are joined to standing vertices in a face with a finer record. THE SOURCE IS RIGHT; the pin is missing and the
notes' equivalence is wrong. Returned as a failing line (§5).""")

# 1.3
rep("### 1.3 LINE 3 — the gate route's check against ground outside the map — PENDING (`mut/table.txt` c1)",
    "### 1.3 LINE 3 — the gate route's check against ground outside the map — PINNED on `portRoute`'s own call, CONFIRMED")
rep("- Mutant c1 (G-UNJ-L0), red by the new case alone: PENDING `mut/table.txt`.",
    "- Mutant c1 (G-UNJ-L0): KILLED — gateEnds.test.ts, exactly one red, 's22/outside-the-frame, handed a path to its end\n  outside the frame first: written, refused, the next one lands on the frame and commits as without it'; the file's other\n  twelve tests green under it. CONFIRMED (executed).")

# 1.4
rep("### 1.4 LINE 4 — a chain taken back leaves no write of its own in the batch's log — PENDING (`mut/table.txt` d1 – d5, `probes/p2.log`, `ladder.log`)",
    "### 1.4 LINE 4 — a chain taken back leaves no write of its own in the batch's log — FIXED AND PINNED, CONFIRMED")
rep("300 of 300 given up leave arena, index and state as before. The full run of 4 000: PENDING `probes/p2.log`.",
"""300 of 300 given up leave arena, index and state as before.
- p2, the full run (`probes/p2.log`, exit 0 both mirrors): 4 000 kept and 4 000 given-up batches a side. Kept: the base
  commits 3 777 and refuses 223, all 223 with the line's text; the tree commits 4 000 and refuses none. 3 777 lines equal
  base / tree (result, each chain's outcome, the hash of arena + index + state); the 223 are the base's refusal with the
  text → the tree's `ok` with the same chains' outcomes; ANY OTHER DIFFERENCE: 0. Committed with a problem (`allProblems`,
  `checkIndexState`): 0 and 0. Given up: as before the batch, 4 000 of 4 000 on both sides, every chain's outcome equal.
  The tree's kept batches hold 9 019 committed chains and 7 086 refused ones (E_LEVEL 4 992, E_KEPT 1 342,
  E_BELOW_MIN_ANGLE 398, E_BELOW_MIN_EDGE 331, E_DEGENERATE 23); 2 876 batches hold both; 2 005 ran on a packed index.
  CONFIRMED (executed): the declared shift and nothing beside it.""")
rep("""- Mutants d1 (the brief's: the cut left out), d2 (the brief's: cut back whole), d3 (the brief's: inserts only), d4, d5:
  PENDING `mut/table.txt`.
- The bands' ladder at full strength: PENDING `ladder.log` (the author's N-s22-4 says the record's literals are red there
  while every network commits; takenBack (c) is the network's pin).""",
"""- Mutants, each KILLED by takenBack.test.ts: d1 the cut left out (3 red: (a), (c) among them), d2 the log cut back to the
  mark whole (2 red: (d) twice), d3 only the inserts dropped (5 red), d4 the kept writes in reverse order (1 red: the
  drawn batches), d5 the dead items' writes kept and the live ones' dropped (4 red). Five of five.
- takenBack.test.ts at full strength at my two seeds: green; 2 000 drawn batches a seed, 2 907 and 3 012 chains refused in
  them, 1 442 and 1 453 batches committed with both a refused chain and one that stood.
- The bands' ladder, the main ladder's cell at FULL strength in the tree (`ladder.log`, exit 1): `LADDER main 20261112
  ladder: 10000 networks, 10000 committed … problems 0 … refused by cause {}`. The assertions on problems, on runs and on
  refused networks pass; the one that fails is the first of the record's literals (ladderfuzz.test.ts:134, `expected [] to
  deeply equal [[222, 'bandUnion', null], …(53)]`): `s22-rungs.json` lists second-rung operations that this kernel no
  longer sends there. So no network is refused — LINE 4 holds on the ladder — and the test is NOT green as the entry
  expected: the record is M0-a-09's file, outside this item's owns, and is the session's to write anew (note N-s22-c5; the
  author's N-s22-4 says the same). No line of this round.""")

# 1.5
rep("### 1.5 LINE 5 — the gate route keeps step 2 — PENDING (`mut/table.txt` e1 – e10, `probes/pinv-tree.log`, `census/summary.txt`)",
    "### 1.5 LINE 5 — the gate route keeps step 2 — FIXED, the wider form; THE ORDER OF THE TIE'S KEYS WITHOUT A PIN: FAILING (the source is right)")
rep("""The agreement
  test at seed 1798215468, 1 000 runs, `--project testkit` from plat/: PENDING `probes/pinv-tree.log` (and
  `probes/pinv-base.log` for the base's red).""",
"""The agreement
  test at seed 1798215468, 1 000 runs, `--project testkit` from plat/: GREEN in the tree (`probes/pinv-tree.log`, 1 passed,
  exit 0) and RED on the base (`probes/pinv-base.log`, exit 1: 'buffer: round, square and miter joins …', `arr/buffer (seed
  1798215468 …): failures: expected [ Array(1) ] to deeply equal []`): the pin kills. CONFIRMED (executed).""")
rep("""- Mutants e1 – e10 (the brief's five: e1 off, e2 start alone, e3 end alone, e4 ring 0 alone, e5 any level; mine: e6 26 cm
  exclusive, e7 the joined vertex a candidate, e8 a seat given up reopens, e9 ties x before y, e10 reach √2 · attractCm):
  PENDING `mut/table.txt`.""",
"""- The brief's five, each KILLED: e1 the rule off (gateEnds 11 red, gates 1, router 2: (i), (iii), (iv) among them), e2 at
  the start alone (gateEnds 7, gates 1, router 1), e3 at the end alone (gateEnds 6, the two recorded ring sets first;
  router 1, flat-8), e4 every end on ring 0 alone (fifthPass 1, gateEnds 3, gates 13, router 5: S18's landing pins), e5
  the nearest vertex of any level (gateEnds 1: 'a vertex of level ≤ n before a nearer finer one on a route …').
- Mine: e6 (26 cm exclusive), e7 (the vertex the other end is joined at a candidate), e8 (a seat given up opens the rings
  again), e10 (the reach √2 · attractCm) KILLED, one pin each. **e9 is alive** at 1 000 runs, at full strength and over the
  folder.
- (iii) at full strength at my two seeds: 200 ring sets a seed, 116 and 106 bridges, 15 and 17 committed, each on its two
  vertices.
- The census rule: 2 chains of my three seeds are committed by the gate route alone; the wider form loses 0 (§1.6).

**e9: the order of the tie's two keys is free (CONFIRMED, executed; `probes/pf-m0.log`, `probes/pf-e9.log`).** The entry
words the rule 'ties: the smaller y, then the smaller x'; `seatOf` sorts `… || u.y - w.y || u.x - w.x`, which is that
rule. gateEnds.test.ts 'of two the nearer; at one distance the lower y, then the lower x' ties (1990, 1985) with
(1990, 2015) — one x — and (1985, 2000) with (2015, 2000) — one y: each key alone is held (the author's L5-TIE-Y and
L5-TIE-X die), their order is not. With `u.x - w.x || u.y - w.y` every test of the four files is green; and two dead
ends at (2012, 1984) and (1984, 2012), both 20 cm from (2000, 2000), give the search from (2000, 2000) the seat
(2012, 1984) in the tree and (1984, 2012) under the mutant — green in the tree, red under e9. Two
standing vertices 39.6 cm apart at one distance from an asked end are an honest input, so the mutant is not equivalent;
the promise is the entry's own. THE SOURCE IS RIGHT; one expectation is missing. Returned as a failing line (§5).""")

# 1.6
rep("### 1.6 No shift, the declared shifts, the refusal census and the census rule — PENDING (`census/summary.txt`, `probes/p1.out`)",
    "### 1.6 No shift, the declared shifts, the refusal census and the census rule — CONFIRMED")
rep("""the
  census's case logs (base against tree, the same draws) decide 'no draw changed': PENDING.
- The census (bfuzz.test.ts, 10⁴ a property, three seeds of mine; base / tree / gate-off): counted refusals never rising;
  every case whose line differs base / tree named; the chains only the gate route commits and how many the wider form
  loses: PENDING `census/summary.txt`.""",
"""the
  census's case logs hold the same number of insertions on the three sides at every seed (90 994, 90 736, 91 261) and
  equal lines base / tree: no draw changed. CONFIRMED (executed).
- **The refusal census, re-measured (`census/summary.txt`; bfuzz.test.ts whole at 10⁴ a property, seeds 5150117,
  88120431, 20261226; the nine runs exit 0):** counted refusals (random / constructive / mandatory) base = tree at every
  seed: 3 / 1 / 1, 0 / 1 / 0, 6 / 1 / 0 — **13 → 13, not rising**, classes, open and certified counts equal. Of 272 991
  logged insertions the cases whose lines differ base / tree (outcome, class, hash of outcome + arena, detail): **0**.
  Refusals of every code: 57 350 = 57 350. LINE 4's text is in no case on either side (B-FUZZ commits one chain a batch).
- **The census rule (the ruling's (3)):** against the tree with the gate route off, 2 chains are committed by the gate
  route alone (seed 88120431 random, seed 20261226 constructive; nothing else differs); **the wider form loses 0 of
  them.** With the author's 66 / 0 over S18's 32 seeds: far below one in ten; the wider form stands.
- **The lawful-input refusals met (J264, J290), none moved by the round** — the 13 counted cases of the tree, each LAWFUL
  input, 'no route … within the fidelity bound (N-43)', verdict MAKE-IT-SUCCEED at M4 (notBuilt #2's residual), as S18
  left them (seed, property, case, chain, code, class): 5150117 random 4709.3 E_INVARIANT W, 4980.2 E_INVARIANT P,
  5650.3 E_INVARIANT S; constructive 2426.4 E_BELOW_MIN_EDGE E; mandatory 9433.2 E_INVARIANT S; 88120431 constructive
  4886.5 E_INVARIANT S; 20261226 random 604.2 E_INVARIANT E, 1063.2 E_BELOW_MIN_EDGE V, 1181.1 E_BELOW_MIN_EDGE D,
  3211.1 E_INVARIANT S, 4101.1 E_INVARIANT W, 8550.2 E_BELOW_MIN_EDGE E; constructive 9703.5 E_BELOW_MIN_EDGE E
  (`PLAT_FUZZ_SEED` replays each). On top, declared and ruled: flat-8 and integrated-751 (0 → 2), LAWFUL, refused,
  MAKE-IT-SUCCEED at M4, the refusal proven by the search's own count (§1.5).""")

# 2 gates
rep("""  (before this file and this lane's notes rows; run again after them: PENDING).""",
    """  (before this file and this lane's notes rows; run again after them: §6).""")
rep("""- NEAR at full strength in the tree (`packages/kernel/test/insert`, seed 771204022): PENDING `near-run.log`.""",
    """- NEAR at full strength in the tree (`packages/kernel/test/insert`, tools/session/near.sh, seed 771204022): `near rc=0: 32
  of 32 files, 1400 tests passed, 0 failed, seed 771204022, strength full`.""")
rep("""  1 000 runs, seed 20261225: PENDING `scan-run.log` (expected red: S18's six with the brief's numbers, vertexcontact 'draw
  1525').""",
"""  1 000 runs, seed 20261225: `scan: 39 files, 1008 passed, 7 failed, 0 skipped`. The seven are the declared ones with the
  brief's numbers to the digit: derived.test.ts 'Q191's fixed case' `[100, 79, 343, 1394, 194, 195]`; ladder.test.ts LINE 4
  (i) `main 222 bandUnion … 'the second rung did not run'`, (iii) `expected 1 to be 2`, (v) `expected 3 to be greater than
  or equal to 4`; ladderfuzz.test.ts LINE 6 (A) `expected [] to deeply equal [[222, 'bandUnion', null], …(4)]` and
  `expected 0 to be greater than 0`; vertexcontact.test.ts 'draw 1525'. No number differs: LINE 5 moved none of them. No
  red that this round causes or leaves.""")
rep("""- RELATED@1000 over rewalk.ts, snapRound.ts, insertChain.ts (576 files by vitest's own list, chunks of 12, seed 20261225):
  PENDING `related-run.log`.""",
"""- RELATED@1000 over rewalk.ts, snapRound.ts, insertChain.ts (576 files by vitest's own list, chunks of 12, seed 20261225):
  `related: 576 files, 9282 passed, 18 failed, 15 skipped, chunks without a report: []`. The 18, each on a declared list,
  none a file of this item: Q152's six (closing.test.ts ×2, dryrun, hardening-s15, restage ×2); the seven of the
  source-reading run above; hardening.test.ts 'Q58's partner'; buffer.test.ts 'Q211: the chain the scratch overlay finds no
  route on …'; Q296's two (trim.test.ts `[14, 11]` for `[13, 11]`, `[8, 6]` for `[9, 9]`); the site summary's canary.
  ladder-coverage/entry.test.ts is green (run in the tree). No red outside the lists, so none was run again alone.""")

# 3
rep("""worker against its line's test files at PLAT_FUZZ_RUNS=1000, seed 20261226; a survivor once more at full strength, then
against the whole folder with p1. PENDING `mut/table.txt`.""",
"""worker against its line's test files at PLAT_FUZZ_RUNS=1000, seed 20261226; a survivor once more at full strength, then
against the whole folder with p1 (600 sets) at 1 000 runs, seed 5150117. The pristine mirror on the kill set: 8 files, 240
passed, 0 failed. `mut/table.txt`: **35 KILLED, 6 alive.**

### 3.1 The table

| line | killed (red tests in the line's files) | alive |
|---|---|---|
| 1 | a1 (11), a2 (16 + rewalk.test.ts 1), a3 (1), a4 (1), a6 (10), a7 (7) | — |
| 2 | b1 (2), b2 (9), b3 (11), b4 (19), b5 (1), b6 (1), b8 (1), b10 (2), b11 (2), b12 (4), b15 (8), b16 (20), b20 (4), b21 (1) | b7, b9, b13, b19, b22 |
| 3 | c1 (1: the new case alone) | — |
| 4 | d1 (3), d2 (2), d3 (5), d4 (1), d5 (4) | — |
| 5 | e1 (11 + 1 + 2), e2 (7 + 1 + 1), e3 (6 + 1), e4 (1 + 3 + 13 + 5), e5 (1), e6 (3), e7 (1), e8 (1), e10 (1) | e9 |

Every mutant the brief names is killed: LINE 1's two; LINE 2's six; LINE 3's G-UNJ-L0 by the new case alone; LINE 4's
three; LINE 5's five.

### 3.2 The six that are alive

- **b7 — the extended pass admitted. EQUIVALENT, as the entry says** (its first reading is the first pass's); alive in all
  three runs here too. No mutant, the condition stays as a statement of scope.
- **b9 — `nothingFiner` dropped. NOT EQUIVALENT: §1.2.** A stated condition; the failing line of LINE 2.
- **b13 — the last edge's length (2 · attractCm) not asked. EQUIVALENT by my reading.** With the turn at most a right
  angle the far end of the last edge is at least the step's own length (≥ 52 cm) from the new point, so step 2 does not
  see it; the last edge's nearest point to the step is the step's own start, whose neighbours step 3's clearance passes
  over; the corner is read from the two directions, not the lengths; and the edge stands, so it is at least minEdge long.
  Nothing the long way does at the point reads the last edge's length. Alive at 1 000, at 10⁴ (the family draws 24 – 30 cm
  steps before long ones at right angles 'often and exactly') and over the folder; my cases of a 40 cm and a 26 cm last
  edge agree with the old way under every limit (`probes/pg-m0.out`). The condition is the entry's and stays.
- **b19 — finer vertices and edges in the box read as any other. EQUIVALENT beside `nothingFiner` and the distance
  tests.** What step 2 and the edge's check refuse or take of finer geometry stands within attractCm of the point or the
  step, and reach is attractCm + 1 cm for every level; finer geometry farther off changes neither the writes nor the
  charge. A second guard of the source, beyond the entry's words. It would begin to matter if `nothingFiner` were ever
  narrowed: one more reason for b9's pin.
- **b22 — the vertices' distances not asked. EQUIVALENT while no live vertex stands without an edge.** A vertex within
  reach other than the last edge's two ends has an edge; that edge's box meets the query's, so the answer holds it, and
  the edge loop tests both of its ends against the step (or stops at its finer level). A run's vertices all carry an edge
  by its third point, and a committed arena holds no vertex without one. The test stays as the entry words it.
- **e9 — the tie's keys the other way round. NOT EQUIVALENT: §1.5.** A stated rule; the failing line of LINE 5.""")

# 4
rep("""PENDING. Notes rows owed so far, none a blocker (`HANDOFF.md` lists them).""",
"""**Two blockers, both of one kind: a mutant alive on a promise the entry states, judged not equivalent** (the brief: 'a
survivor on a stated promise you do not find equivalent stays a BLOCKER'; rule (2) of a hardening round: every row gets
its pin) — b9 (§1.2) and e9 (§1.5). They are the two failing lines of §5. Nothing else is a blocker: no gate exits
non-zero; no listed interface or test id is missing (no export moved: `src/insert/index.ts` and the barrel are not in the
diff); no stub or shortcut; NO WRONG RESULT OF THE TREE on an honest input was found — by the pins, p1 (1 500 sets), p2
(4 000 batches), the 14 dead-end cases under every limit, B-FUZZ at 10⁴ a property at three seeds, NEAR, or the two
probes that separate b9 and e9 (the tree is right in both); no clean-room breach of mine; no path outside plat/ in the
round's files. The other rows are notes, in `checks/M0-a-05-notes.md` § 'Closing check of S22':

- N-s22-c1 (A QUESTION FOR THE MANAGING SEAT, rule (8), J825 (3), J871): L-1243 discloses readings in
  `docs/validation/gate-route-2026-12-25/` beyond the four files the entry names (README.md, cure-end.diff, sweep.mts.txt,
  rings2-5.json): `tri.mts.txt`, `lib.mts.txt`, `case0.json`, `case2-7.json`. This lane opened README.md and rings2-5.json
  only and listed the folder's names. By the README the others are the managing seat's own trial scripts and the inputs of
  its figures (pin (v) asks for 'the README's three areas'), no research, capture or reference data. The verdict on every
  line of code is given in full in §1.
- N-s22-c2: pin (v) — the triangles and the agreement test run by this lane; the nine-point chain's and the third area
  are the author's figures, their input files left shut here.
- N-s22-c3: the entry's charge '+ 7 / + 6' is corrected by the source for an L4 batch (6 / 5); C-0712 says so; b16.
- N-s22-c4: LINE 3's check is a second guard (`openArc` asks an L0 record round each new edge's midpoint); the author's
  250 000-case search was not run again; my reading of `openArc` agrees with its reason.
- N-s22-c5: ladderfuzz.test.ts at full strength is red by the record's literals alone (§1.4); for the session.
- N-s22-c6: the lawful-input refusals met, with their seeds (§1.6).
- N-s22-c7: two free ends that step 2 puts onto ONE vertex give the gate route nothing (by reading `next`: a path does not
  return to its start); the base's refusal stands — fails safe. The author's N-s22-1.
- N-s22-c8: the equivalent survivors b7, b13, b19, b22 (§3.2).""")

# 5
rep("""## 5 The failing lines returned

PENDING.""",
"""## 5 The failing lines returned

Two; each asks for a test, no source change.

1. **LINE 2 — the shortcut's condition 'no face record of a finer level ever allocated' has no pin.** Evidence: §1.2 —
   `&& nothingFiner(p, n)` taken out of `short` (insertChain.ts, `walk`) leaves clearGround.test.ts green at 1 000 runs
   and at 10⁴, and the whole step3-5 folder green; and it is no equivalent: in the frame of 4000, an L1 way (0, 2000) –
   (1000, 2000), an L2 way (3000, 0) – (3000, 4000), then the L1 chain (0, 2000), (1000, 2000), (1500, 2000),
   (2000, 2100) is refused `E_KEPT a chain vertex inside a finer face at (1500, 2000) (kept content)` by the tree and by
   the old way, and COMMITTED (placed [4, 5, 8, 9], work 21) without the condition. Required: clearGround.test.ts gains
   that sequence, and its two variants (the L2 way (3000, 500) – (3000, 3500); the dead end (0, 2000), (500, 2000),
   (1000, 2000) with the chain from (500, 2000)), each packed and not, compared with the old way as the file's other
   cases are (`agree`) and expected refused `E_KEPT` with that detail; red with `nothingFiner` dropped. The notes'
   sentence that calls L2-FINER equivalent is corrected. The family 'a coarser batch after a finer one' may also draw a
   chain that starts along a standing dead end; the three cases are the pin.
2. **LINE 5 — the order of the tie's keys ('the smaller y, then the smaller x') has no pin.** Evidence: §1.5 — `seatOf`'s
   sort with `u.x - w.x || u.y - w.y` leaves gateEnds, gates, router and fifthPass green at 1 000 runs and at 10⁴; and it
   is no equivalent: dead ends at (2012, 1984) and (1984, 2012), both 20 cm from (2000, 2000), give the search from
   (2000, 2000) to (3500, 2000) the seat (2012, 1984) in the tree and (1984, 2012) with the keys the other way round.
   Required: gateEnds.test.ts 'of two the nearer; at one distance the lower y, then the lower x' gains that expectation,
   in both directions (`stubs(0, [2012, 1984], [1984, 2012])`, from (2000, 2000) to FAR and from FAR to (2000, 2000): the
   seat is (2012, 1984)); red with the keys swapped.""")

# 6
rep("""PENDING: CLEAN-ROOM row L-1244 (this lane), the records `check-M0-a-05-s22` and `check-M0-a-05-notes`.""","""LEDGER-PLACEHOLDER""")
open(p,'w').write(s)
print('PENDING left:', s.count('PENDING'))
