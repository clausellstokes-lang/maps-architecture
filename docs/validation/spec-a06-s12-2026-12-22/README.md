# Child FE: the small rounds after the role registry's new row, M0-a-06 S12, and Q181's round (2026-12-22)

MEASURED ON `origin/wip/child-a02s4b` @ 51e69864 (M0-a-02 S4 and M0-a-06 S10, neither landed); LINE 2 of M0-a-06 S12 on
`origin/wip/child-a09s22` @ fb0650e8. The brief is `brief.md`. At the binding every entry is re-anchored on the landed head.

| file | what it is |
|---|---|
| `spec-<ID>-<TAG>.json` | the entries, composed by tools/session/compose_entry.py from `round-*.json` (written by `make-round*.py`) |
| `review.md`, `review-part2.md` | the refuters' findings, one fresh seat per part; what became of each is below |
| `probe/` | the prototypes: source diffs, pins (`*.test.ts.txt`), fuzzers, mutant runners |
| `evidence/` | the measured output quoted here |

## Part 1: five small rounds

No order among them, no shared file; all need M0-a-02 S4 and M0-a-06 S10 on the head and nothing else.

| entry | rows | what it does | shift |
|---|---|---|---|
| M0-a-15 S3 | Q182 (a), Q215 (a) first half; N-s2c-1 | `decode` refuses a chunk whose rows name a role newer than the registry version the chunk states; the refusal of a ring without a vertex of its level pinned | none |
| M0-a-02 S5 | Q183 (arena), Q215 (b), (c) | the stale-slot message for a copy; the version field on a lifecycle arena; the four unpinned generator copies pinned; M0-d-06's row 11, the assertions' switch starts from the build define | none (a debug text; a production bundle's text) |
| M0-a-16 S5 | Q183 (façade); notes 21, 22 | the same message in facade/stamp.ts; the stub table's cited ids pinned, the census reads import aliases first | none (a debug text) |
| M0-a-14 S5 | Q184 (a) | a `shape` row that guards nothing is a problem of `references-resolve` | none |
| M0-a-04 S9 | Q184 (b) | `splitThrough`'s `row` refuses `shape` | none |

**Every row is still real** on the measured tree: each pin is red without its fix (the mutants NEVER, OFF and CALL-OFF of
`evidence/mutants.txt` are the head's behaviour).

**The tag of M0-a-14.** The brief says S4. That item's S4 has run (plat/docs/build/checks/M0-a-14-s4.md, lane
`check/M0-a-14-close-s4`, 2026-10-14), so the round is S5: a second S4 would meet the first one's lane lines and verdict.

**The count before Q184 (a)** (`probe/leg3-emulation.diff` makes insertChain write the row by J776 R2, W; no writer does on the
head, so a count there is 0 by construction):

| where | arenas read | rows | problems |
|---|---|---|---|
| 3 500 random sequences, seed 11 (`probe/census.mts`) | 21 114 commits, 2 901 with rows | 5 120 readings | 0 |
| the same generator, the settlement switched off, 1 000 sequences | 6 039 commits | 2 737 readings | all three texts, hundreds |
| CITY integrated seed 1 | 1, 16 914 vertices | 44 | 0 |
| CITY relief-60 default seeds 1, 2, 3 | 3, 12 009 / 7 995 / 9 244 vertices | 48, 46, 68 | 0 |
| kernel tests: invariants, io, arena, warp, insert's lifecycle, at 1 000 runs | 428 of 428 green | | 0 |

**The clause stands in the whole-arena row, not in a batch row.** A batch-scope failure refuses a batch; `references` already walks
every live role row. It is read at a stage end too (site/src/water/stage.ts refuses S3 on it), which is why the count matters.

**The mutants**: 36, all red, the clean run green (`evidence/mutants.txt`), and 9 more for the lines the parent added (`mutants-additions.txt`).
**The gates of the prototype** at 1 000 runs: kernel arena, io, facade, invariants, step1-2, savepoint, shape and testkit
kernel/io, 909 of 909; site's readers of the row, testkit's judges and the roles gate, 54 of 54.

**For the third leg (M0-a-05), found on the way.** Once insertChain writes the row, 24 tests of test/tx/shape.test.ts (M0-a-06's)
throw 'the element already carries (shape, base:C, 0)', because they plant it by hand, and one count in
test/tx/removals.test.ts moves (2 for 3). Both files are outside M0-a-05's owns: that leg needs a loan or a seam. The pins of
part 1 are written to survive it.

**Left out.** The four support files that hold the generator's copies (other items' owns); a refusal of registry version 0
(every row of such a chunk is refused by the new check already); the missing-row direction of Q184 (M0-a-05's oracle).

### The review of part 1 (`review.md`): six changes, all folded

1. The clause can report a lawful arena if the later write reads every level: the clause stays, the entry states the dependence, and
   M0-a-05's round must read its write in the level's view (the parent's ruling on S10-1 says the same). My census never
   inserted one entity twice, so it could not see it. 2. The rider's fixture says which way it leaves. 3. The stage named is S1's.
4. The new message had two false cases; it gains 'or its stamp names no generation'. 5. The boundary mutant is named on both sides,
   with a pin that kills the second. 6. Only three of the four copies call themselves u32.

The reviewer's fuzzer also met 3 refusals of `decodeArena` ('two L# face rows claim one ring') on arenas just encoded, not from any
of these changes. My own generator (2 200 sequences, every commit encoded and decoded) meets none. EXAMINED in the second pass: a defect of the head, not of these edits (queue row 5 below).

**The second pass** (the lines the parent added): five changes, 7 to 11, all folded; change 11 became a queue row.

**N-s2c-1's class, proposed:** an invalid arena; the plain throw is right (the reason and the 9 190 commits are in the entry).
**Recorded bundle hashes** that row 11 would move: none in a test or a registered file.

### Open questions, each with a recommendation

Ruled by the parent: M0-a-14's tag is S5; Q184 (a)'s design sentence goes into amendment ab. Open: N-s2c-1's class (above).

## The cut of parts 2 and 3, as ruled (J843)

| entry | what is in it | from |
|---|---|---|
| M0-a-06 S11 | all of tx/'s writers, eleven lines: the contracts leg's four, then N-s9-1 with N-s9c-4, Q194, the stretch over every knot, queue rows 3, 4, 1 with 2 below, and the row a rekey of one role takes from the whole entity | `make-round-a06-s11.py` |
| M0-a-06 S13 | relevel.ts: Q181, Q228 with Q195's half, the invalid arena (queue row 5) with M0-a-14's loan | `make-rounds-part3.py` |
| M0-a-13 S4 | Q196 and a pin, S13's second leg | `make-rounds-part3.py` |
| M0-a-05 S21 | the third leg: insertChain writes the row, the bends too | `make-rounds-part3.py` |

The tag S12 is gone; `round-a06-s12.json` stays as the text S11's generator reads. Q223 is M0-a-09 S23's. Order: S10, S18, S21, then S13
with M0-a-13 S4; S11 needs S10 alone, AND NOW COMES BEFORE S21 (its LINE 11).

**The guard reads the run's level or coarser** (`evidence/guard-level.txt`): with an L3 stranger beside the line, a guard that reads every
level changes the L2 digest in 2 of 924 placings, the ruled one in none; those 2 removals are refused by the clearance row.

**One chain, one level at CITY**: 94 commits, 3 043 readings of a (role, entity), none at two levels.

**Can a real town reach the invalid arena? Not on the four derivations counted**: 94 commits, 10 that remove, none that demotes, none that
removes or demotes under anything finer, no second record after any commit (integrated 1; relief-60 1, 2, 3).

### The review of part 3 (`review-part3.md`, on the cut before J843): seventeen changes

| change | what became of it |
|---|---|
| 1 | FOLDED, the serious one: the row alone straightened a chain that a join, a second role or a warp had bent (380.75 cm; an invalid arena once). S13 LINE 2 has a bound of 1.42 cm; the five cases are pins. Run again here: J, R, S unmoved, the recipe 0 of 700 random and 0 of 1 758 orders, the ring keeps its 295 points |
| 2 | declared, not closed: a joined or warped bend of 0.71 to 1.42 cm. RULED: accepted, insertChain and nothing else writes the row; the count at CITY: one vertex on integrated 1 (0.75 cm), none on relief-60 1, 2, 3 |
| 3, 4, 5, 6, 13, 14 | folded in S13 LINES 1 and 2, and S11 LINE 10 |
| 7, 8, 10, 11 | folded in S21; its rows counted again with the final write: 55 on integrated 1; 139, 63, 86 on relief-60 1, 2, 3 |
| 9 | RULED THE OTHER WAY: the write changes, not the test (§3.6, item 130 (e)). S21 writes a row only where the insertion laid an edge or gave it the entity's row; `probe/seam.mts`, and snapRound.test.ts green as it stands |
| 12 | folded in S11 LINE 10 and built: on a shared stretch `to`'s profile holds |
| 15 | folded in design-rule-3.md |
| 16 | the logs are in `evidence/`, or the figure is gone |
| 17 | S11 LINE 11, new |

### The review of the new cut (`review-recut.md`): twelve changes, all folded

The two that mattered: S13 LINE 3's first prototype still committed arenas that do not load, where islands nest (now a rule, two pins, and
a fixed prototype); S11 LINE 8 was wrong for cut rings and for two knots at one vertex, and its prototype did not turn `to` (the prototype
in `probe/a06-s11-source.diff` is now the reviewer's, 0 changed samples in 2 642 operations). LINE 11 was read, not refuted: its three runs are ours.
One idle `shape` row in 5 753 commits on the emulated write was not traced; the likely cause is the write's missing level view.

### Queue row 7: who removes, what each does with a refusal, and why two strangers stay apart

A removal is refused at the COMMIT, never by `removeEdges` itself, where a vertex and an edge stand closer than 25 cm and were exempt only
because a removed edge joined them. **The general argument:** before a chain S is laid, everything standing keeps the 25 cm, or is joined
by something other than S. So taking S out again can be refused only for the sake of something laid AFTER S that leans on S's edges, or of
a vertex the removal itself makes.

| caller | can something lean on it? | a refusal |
|---|---|---|
| layout/infill/bentCutFabric.ts, `takeOut` | no: the same batch that laid the lane, with only its end rows between | the run is abandoned, E_INVARIANT |
| layout/infill/portals.ts, `removeLane` | no caller in M0 but tests | returned to the caller |
| layout/growth/prune.ts, the prune | no: it takes only a street no junction of another way meets. A later street that touches it is recorded as a junction; one that passes its dead end within 25 cm takes the tip as its own vertex, and leans on it only by running along it, which the legality refuses under 30° | the batch writes nothing, the records are put back, `refused['batch:E_INVARIANT']` |
| **layout/growth/prune.ts, the trim** | **yes**: it cuts a street at the stage boundary and removes the rest, whatever met that rest. The cut makes a new vertex; a street that joins beyond it at a sharp angle (30°, the least allowed, to about 74°) passes within 25 cm of a cut made 26 to 50 cm before the junction | the same: the WHOLE stage's trim and prune are lost, silently but for the count |
| kernel, faces/merge.ts and arr/ (through `rewriteRows`) | their own item's rows, in one batch | the batch is refused |

`clearFiner` has no caller in site, layout or model; layout/enceinte/trace.ts and site/water/faces.ts call `retypeEdges` to add rows only. **The trim is a round of its own, `spec-M0-c-05-S8.json`** (round S6's census met no refusal in 774 trims of 404 runs, so the class is latent): `probe/trimcut.mts` runs its two calls on the bare
kernel, and the commit is refused at 30° with the cut 30, 40 and 49 cm before the junction, and at 45° with 30 (`evidence/trimcut.log`);
at 26 cm and nearer the cut lands on the junction, and at 60° and more nothing is refused. Its second half: the street that met the removed part is
left joined to nothing. Not counted at CITY: the four runs have no refused batch in the commit count, which cannot show one.

## Part 2: M0-a-06 S12 (the draft; its lines are now in S11)

Five lines: Q194 (the ends of a cut count as route vertices), Q223 (the lay's view made in tx/), N-s9-1 (a refusal's first problem
by lattice order), N-s9c-4 (a pin), and LINE 5, found by the review (a stretch that holds every knot gave both parts one constant).

| what | the count |
|---|---|
| Q194, the Q181 fuzzer, 3 000 sequences, seed 11 | 136 throws on the head (70 removals, 66 rekeys), 0 with the fix; the other 2 864 arenas equal |
| the 16 hand cases | 14 throw on the head, 0 with the fix |
| a profiled cut that commits today | loses its cut knot: [400] for [400, 500] |
| CITY, integrated 1 and relief-60 2 | 3 stretch removals each, none at a finer end, none profiled |
| the prototype's gates at 1 000 runs | kernel tx, invariants and io, 624 of 624 (before LINES 3 and 5 were added) |

**The shift.** The parent's header allows one, the detail of refusals. There are two more, both wrong profiles put right (LINES 1
and 5), which no derivation reaches. **The scope loan** for Q223: arr/bandUnion.ts and test/arr/bands/lay.test.ts (M0-a-09's);
one item can do both halves.

**The review (`review-part2.md`)**: ten changes, all folded; change 3 became LINE 5, changes 4 and 5 are proposed queue rows.

### Queue rows proposed (as found; rows 1 to 4 are now in S11, 5 and 6 in S13, 7 is answered above)

1. A rekey onto an entity that already runs on one of the edges throws ('the element already carries …'); onto a chain of another
   level standing apart, too (`evidence/rekeyjoin.log`, J1 and J3). Recommended: part 3's ruling on a rekey that joins covers both.
2. A stretch of a chain whose edges have more than one level throws. Same recommendation.
3. A `step` profile reads the other knot's value on a part whose chain order turns round after a cut. Recommended: M0-a-06, its own line.
4. A rekey whose moved part holds only a constant loses it where `to` keeps knots (review.md, change 11).
5. **A LAWFUL REMOVAL COMMITS AN INVALID ARENA.** Four operations (`probe/rowsring.mts`, `evidence/rowsring.log`): an L1 `district_bound`
   chain, an L2 one apart from it, an L3 `kerb` along the first, the first removed. `allProblems` then reports 3 problems (two L2
   records share one view face), the encoded arena does not load, and `checkCI` reports nothing. Two rows: M0-a-06 (the likely
   place is relevel.ts's face pass and `materialise`), and M0-a-14 (the suite does not see it).
6. A finely drawn ring crossed at every point: removing the crossings throws in the index (351 points), or commits a ring of two
   vertices that `encodeArena` refuses (287). M0-a-06, beside Q181 (review.md, change 7).
7. A lawful removal is refused by the clearance row where two strangers stood closer than 25 cm and were exempt only while the
   removed chain joined them (`probe/bend.mts`: 103 of 4 000 sequences on the head).
