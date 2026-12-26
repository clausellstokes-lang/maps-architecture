# Child GI: the four orders on insertion and removal, read by someone who did not write them (2026-12-23)

Base: 667e6177 (the managing branch with M0-a-05 S18 as built). Each `<order>.json` holds the edits; every `old` stands exactly once
in its field of the round file. Diffs are relative to plat/. `run/` holds the scripts.

| part | order | state |
|---|---|---|
| 1 | M0-a-05 S21 | read; ready with the 18 edits (the loader's question is ruled: form (a), J877) |
| 2 | M0-a-05 S22 | read; ready with the 10 edits, on S21's tree |
| 3 | M0-a-06 S13 (LINES 1, 2) with M0-a-13 S4 | read; ready with 21 and 5 edits, on S22's tree with M0-a-06 S14 merged in |

**Order of landing:** M0-a-05 S18, then M0-a-05 S21, S22, and M0-a-06 S13 together with M0-a-13 S4 last. M0-a-06 S14 before S13 (both change
`relevel.ts`), before or after S21 as it comes. See the last section for the builders.

## Part 1: M0-a-05 S21

I wrote the change anew (`s21.diff`, with 28 pins and the loan's edits) and did not copy the prototype. It does what the entry promises:
rows and nothing else. Three things in the entry would have cost the builder a day:

- **A coarse row on a finer vertex.** The entry reads edges and rows in the batch's level view, but not the vertex. Where a finer vertex
  is the farthest point of the path, it gets an L1 row on an L3 vertex. Every oracle passes, and the saved arena does not load.
- **A pin that is red with the round built right.** The `pass4` lane pin holds at 2 of that chain's 17 own points on split vertices. At 14 the
  lane's removal still clears the flag; that is Q181, the next round's.

- **The loader's oracle (found with the runs of part 2; a ruling is needed).** `faces/loadSubdivision.ts` (M0-a-07) promises exactly the arena
  that insertChain leaves, and refuses a `shape` row in a record. With S21 in, three of its test cases are red, and 203 of 4 544 batches of the
  doors hold such a row. The loader has no caller under any src/ yet, but the plan-first S8 will be one. I recommend: the loader writes none
  for now, its two test files leave the rows out (in `s21.diff`; the folder is then as green as on the base), and M0-a-07 gets a line before
  the first caller comes. The other way, a record that names each line's own points, changes a record's format in this round.

**Q236 is healed by this write alone**: both rings (351 and 287 points) equal the ring inserted alone. On the base the first throws and the
second commits an arena that cannot be encoded.

**Cost and rows**, CITY, production bundle through S8, seconds, base / tree, the two run side by side on the same machine (one run each):

| town | S4 | S5 | S8 | rows | first root moved |
|---|---|---|---|---|---|
| fusion:3 | 0.42 / 0.39 | 3.58 / 3.23 | 62.53 / 64.24 | 71 | S4 |
| integrated:4 | 0.52 / 0.54 | 3.69 / 3.86 | 66.61 / 67.20 | 68 | S5 |
| river:5 | 0.52 / 0.47 | 36.19 / 33.51 | 63.34 / 67.04 | 84 | S5 |
| relief-60:2 | 0.52 / 0.51 | 28.93 / 27.30 | 64.58 / 64.89 | 79 | S5 |
| integrated:1 | 0.44 / 0.44 | 2.36 / 2.45 | 55.51 / 56.66 | 62 | S5 |
| fusion:1 | 0.43 / 0.45 | 2.34 / 2.45 | 58.44 / 58.00 | 62 | S5 |
| relief-60:3 | 0.74 / 0.59 | 36.75 / 35.84 | 65.86 / 69.70 | 85 | S4 |
| relief-60:1 | 0.80 / 0.87 | 129.65 / 131.04 | 70.94 / 69.68 | 147 | S3 |
| fusion:4 | 0.34 / 0.40 | 3.19 / 3.35 | 60.65 / 62.44 | 68 | S5 |

On all nine every vertex, edge, flag and other row, the records and the report are equal; all rows are of level 1.

**New faults**, both class 2 (rare or hidden) and on the base too; no stage writes one key at two levels:

1. `insertChain` given a key at a coarser level over that key's own finer run commits an arena whose level-consistency row fails.
2. The rest of Q233: a stretch's removal and a rekey of a key at two levels still throw (38 of 1 500 random sequences).

**Not run in part 1**: S4a to S4c of the Q181 review with this write alone; the nightly sizes; the refusal census over 32 seeds.

**The other packages' tests** at 100 runs, seed 7, on S21's tree (S22 and S21's last edits came in while it ran; both are without effect on the
arena). Kernel, bench, site, model and layout: every red but the 26 above and the loader's three is the base's own or declared. Run on the base and
red there too: the arr/bands cases, `net.test.ts`, `chains.test.ts`, `buffer.test.ts` Q211, `planner-scalars.test.ts`, `trim.test.ts` (two),
`selection.test.ts` (two). Declared: `q173.test.ts`, `held.test.ts` seed 13, the host and timing tests, `summary.test.ts`. Also red on
the base: `derived.test.ts` 'Q191's fixed case'. Testkit is through and green. The whole run: 631 files, 26 with a red.

## Part 2: M0-a-05 S22

Both lines are built on S21's tree (`s22.diff`) and change nothing but the reading: 7 087 random chains equal bit for bit, work counts
and refusals for the work limit included; sixteen towns through S8 equal in every root, record, report and arena.

| town (CITY) | S4 before / after | S5b before / after | S5 before / after |
|---|---|---|---|
| fusion 3 | 0.55 / 0.30 s | 1.15 / 0.85 s | 4.51 / 4.28 s |
| integrated 4 | 0.57 / 0.30 s | 1.04 / 0.68 s | 4.23 / 4.02 s |
| relief-60 2 | 0.83 / 0.41 s | 1.46 / 0.80 s | 34.98 / 33.15 s |

One run each on a loaded machine, one after the other; the halving of S4 showed in two earlier pairs of runs as well, S5's few per cent lie
within the noise. Index queries on fusion 3: S4 26 798 to 2 300, S5b 25 967 to 1 985, S5a 160 815 to 142 900.

**So the round serves Q130 (S4) and hardly Q129 (S5).** What stands in src/insert after it, as a list for a later round. Shares are of the
insertion's own time in that step (CPU profile, after S22):

| where | fusion 3 | relief-60 2 | what it is |
|---|---|---|---|
| the walls' scratch overlays, S3 and S5a | 1.7 of 2.7 s and 1.7 of 2.8 s | 17.9 of 22.4 s and 23.1 of 28.9 s | thousands of chains of two points; the short way never takes them |
| of that, `rewalk` | 38 and 44 % | 66 and 73 % | every chain walks the growing outline again; the overlay reads its faces once at the end (M0-a-08's row Q222 would leave it out) |
| of that, the router (`routeOne`, `readings`) | 35 and 32 % | 20 and 16 % | segments that do meet something |
| of that, `land` and `wholeBreach` | 16 and 15 % | 8 and 7 % | |
| S5c, the streets' insertions | 0.15 of 0.39 s | 0.14 of 0.36 s | half of it `rewalk`, a sixth to a fifth `land` |
| S4 and S5b, arena | 0.11 and 0.09 s | 0.09 and 0.10 s | `rewalk` 35 to 40 %; nothing large is left |

## Part 3: M0-a-06 S13 with M0-a-13 S4

Built on S22's tree with M0-a-06 S14's branch (@ 20c446b3) merged in: `s13.diff`, `s4.diff`. LINE 3 of S13 is struck.

**One hole, closed by an edit.** The entry's two lines do not make the lawful cuts of N-s11-5 succeed, which J871 gives to this round. The cause is
another: a finer chain's own point is promoted by a coarser chain laid over it, and when the finer chain is cut there, its batch tries to
dissolve a vertex of the coarser level and is refused. The rule is short: a batch takes no vertex out of a level coarser than its own.

| 3 996 random cuts and the removals after them (`run/cut.mts`, seed 11) | base | S21 | S13 as written | S13 with the edit |
|---|---|---|---|---|
| cuts refused | 244 | 27 | 28 | 0 |
| later removals refused | 232 | 24 | 24 | 0 |
| arenas damaged | 5 | 9 | 0 (S14) | 0 |
| a survivor lost a vertex of its own | 748 | 0 | 0 | 0 |
| a survivor kept a vertex too many | 1 132 | 1 802 | 191 | 192 |

The base's 1 132 is low because it refuses more and loses more. The notes' figure, 398 of 14 883, comes from another generator. The 192 left all carry no
`split` flag; I take them for N-13's class and did not trace each.

**Q228**: 100 of 1 600 sequences and 80 of 3 696 removal orders leave a vertex on S21's tree, 0 and 0 with LINE 2 (the entry's figures exactly).
**The second on-run reading goes**: with the row in, `onStretch` decides nothing in any test or random run. **Q263**: red on the base at its seed,
gone with M0-a-13 S4; no case of 20 000 takes one halving more.

**What moves on whole towns** (eight at CITY through S8, the flag's bit masked): nothing but the flag and the rows. The four towns without water are
equal root for root. In the four with a river 4 to 6 shore feet on the arena's frame keep their flag, and the river's own row of level 0 with it.

### Q237: who removes, what each does with a refusal, what keeps two strangers 25 cm apart

A removal is refused for clearance at the commit, where a vertex and an edge closer than 25 cm were exempt only because a removed edge joined them.
Whatever stands before a chain S is laid keeps 25 cm or is joined by something else; so S's removal can be refused only for something laid
AFTER S that leans on it, or for what the removal itself moves (1.42 cm at most with LINE 2, and the guard asks the strangers of the run's
level first). I searched every call of the three writers in site, layout and model on this base:

| caller | what it does with a refusal | can something lean on what it removes? |
|---|---|---|
| layout/infill/bentCutFabric.ts, `takeOut` (two places) | reports the lane as not taken out; the run is abandoned | no: the same batch laid the lane, with only its end rows since |
| layout/infill/portals.ts, `removeLane` | returns it | no caller in M0 |
| layout/growth/prune.ts, the prune | the batch writes nothing, the records are put back, `refused['batch:…']` counts it | no: only a street no junction of another way meets |
| layout/growth/prune.ts, the trim | the same: the whole stage's trim and prune are lost, and counted | **yes**: a street that joins just beyond the cut. This is Q243, bound as LINE 1 of M0-c-05 S8 |
| layout/enceinte/trace.ts, site/water/faces.ts | returned; the batch is refused | they add rows only; nothing is removed |
| `clearFiner` | | no caller in the three packages; model calls none of the three writers |

So no new line. The two arguments 'no junction meets it' and 'the same batch' are read, not run. The refusals themselves are the kernel's as before: 100
of 4 000 random sequences on the base, with S21 and with S13 (`bend.mts`).

**New faults**, class 2, both on the base too:

3. After a lawful removal a vertex that split restoration made finer can stand up to 1.17 cm off its route, where §3.10 allows 0.71. No row of the
   suite reports it. S13 makes it rarer (107 readings of 6 533 to 73 of 6 509) and does not end it.
4. One `shape` row serves all roles of an entity at a vertex. Where an entity runs under two roles at two levels, removing the coarser role strips the
   row, and the finer chain's own point there can go later (4 of 3 000 sequences).

**Not run in part 3**: the four re-records; layout, site and testkit on this tree; the two new cases that M0-a-13 S4's edits ask for; the count of
bends between 0.71 and 1.42 cm on relief-60 1.

## After the four

**M0-a-07 S5** (`round-a07-s5.json`, `a07-s5.diff`; queue row Q298): the loader writes the `shape` rows. Built on S21, S22 and M0-a-07 S4's branch
(@ ca9e6168). It needs no new field: a cut of the net meets what stood before it only at its two ends, and the record already holds each line's edges
and the lines' order. Records that break this are refused. A loaded plan then equals the doors' arena, rows included. Nobody else has read it.

**The design sentence for S13's level rule**: `design-level-rule.json`, one exact replacement. It goes into §2.2 rule 3 (c), where dissolution and
split restoration are defined, not into §3.6.

**Q303 and Q304 are no lines of S13**: neither has a small cure.

- **Q303** (a restored vertex off its route). The obvious guard, 'restore only within the hot pixel of the route', was built and run (`run/rest2.mts`, 300
  sequences). It makes the coarse level depend on finer content: level 1's digest then differs from the arena without the finer chains in 22
  readings, where it differs in none today. It leaves 10 sequences with a vertex too many, and 24 of 36 readings beyond the bound remain. What is open
  is a design question: §3.10's bound for a restored vertex could be the 1.42 cm that S13 uses for dissolution (the worst seen is 1.17).
- **Q304** (one row for all roles of an entity). The row does not say whose own point it marks, so nothing at the removal can tell whether the finer
  role's chain has a point there or was split there. A cure needs a row a role, which means the registry and insertChain. Read, not run.

## Rounds and builders

Two builders, three rounds:

1. **M0-a-05 S21, then S22, by one builder.** Both live in insertChain.ts, snapRound.ts and stretch.ts, and S22 writes through S21's route. Two landings,
   so that S21's declared shift (rows, and with them the roots) stays apart from S22's proof that nothing moves.
2. **M0-a-06 S13 and M0-a-13 S4, by another, as one merged round.** It shares no source file with the first two. It can be built as soon as S21's build
   stands, on that tree with S14's; it lands after S21 and S14.

S21 is safe on the head alone: no survivor loses a point any more, and fewer lawful removals are refused. Until S13 follows, more crossings stay behind as
extra vertices after a removal than today (1 802 against 1 132 above). No stage of M0 but the between-stage trim and prune removes a chain that
stands, and those towns were equal.

## The rounds as they will be bound (the managing session, 2026-12-23, 10:55Z)

`round-a05-s21.json`, `round-a05-s22.json`, `round-a06-s13.json` (its struck third line left out) and `round-a13-s4.json` hold every edit above, each folded once.
The question on the loader is ruled: form (a), `loadSubdivision` writes no `shape` row in S21; it learns the rule in M0-a-07 S5 (row Q298). The two new
faults are rows Q303 and Q304.

`round-a07-s5.json` was read by the managing session (11:15Z), who wrote none of it: the entry, the source part of the diff, and the net's own code on
M0-a-07 S4's branch. Its claim that the net draws no line the new refusal would meet holds in the code: netLand.ts, `judge`, refuses a cut whose
two ends land on one vertex and a cut with a point within `attractCm` of the boundary, and net.ts, `recordOf`, gives the parts of a split pair
their line's number. Two sentences are added to the entry: that reason, and the loader's time before and after.

## The oracle of S21's own random family (the managing session, 2026-12-25, 14:50Z)

At PLAT_FUZZ_SEED=664714501 and full strength the family `own-point` of S21's build state (9a167e5d) is red in both projects after some 8 300 cases, at the
sequence of seed 108940852: "a missing shape row: own:2 at (3206, 2000) L2" after a rekey. TRACED: the entity runs through the point with one role on either
side (`kerb` ends there, `invisible` begins there); the family rekeys role by role, as the kernel asks; each step leaves either entity on one of the
vertex's edges, so rule M1 takes the row off, lawfully; at the end the new entity passes the point with both roles and without the row. Neither
`insertChain` nor the rekey does anything against the rules, and the map keeps the point: its two edges carry different roles, and rule 3 dissolves no
such vertex. What differs is one row, so the digest, for the same map made another way: queue row Q331, class 2, with Q304.

`s21-oracle-rekey.diff` changes the oracle alone (shapeOracle.ts, `renamed`): after a rekey no row is asked for where no role of the entity is on two of
the vertex's edges. With it the family is green at that seed at full strength in both projects (147 s), the oracle's own tests and `ownPoint.test.ts`
84 of 84, eslint clean. A row lost by a rekey where ONE role passes the point is still reported.

## A chain taken back leaves its writes in the batch's index log (2026-12-25, LINE 4 of M0-a-05 S22)

Found when the bands' ladder run was recorded anew after the 133rd landing: main network 7988 of seed 20261112 is refused at the
batch's end, 'an L3 batch wrote the L2 index (insert of face 5 (L2)) outside its promotions and demotions'. Nothing was written
there: two passes of one chain had made an L2 face before they were refused E_LEVEL, the undo took it back, and the log kept both
writes. `s22-line4-pins.test.ts.txt` holds the smallest made case (it is refused on the tree before the landing too, so the fault is
older) and the undo's two pins; `s22-line4.diff` is the trial: three lines after the loop of `rollback`. Run on four forms of the
source: as it stands, only (a) is red; with the trial, none; with the log cut back whole, only (d); with the inserts dropped and
the deletes kept, (a), (b) and (d). With the trial the run of 10 000 networks commits every one and refuses none (before: one).
