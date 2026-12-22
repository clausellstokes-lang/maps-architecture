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
| M0-a-15 S3 | Q182 (a), Q215 (a) first half | `decode` refuses a chunk whose rows name a role newer than the registry version the chunk states | none |
| M0-a-02 S5 | Q183 (arena), Q215 (b), (c) | the stale-slot message for a copy; the version field on a lifecycle arena; the four unpinned generator copies pinned | none (a debug text) |
| M0-a-16 S5 | Q183 (façade) | the same message in facade/stamp.ts | none (a debug text) |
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

**The mutants**: 34, all red, the clean run green (`evidence/mutants.txt`; `mutants-rerun.txt` after two pins were changed).
**The gates of the prototype** at 1 000 runs: kernel arena, io, facade, invariants, step1-2, savepoint, shape and testkit
kernel/io, 909 of 909; site's readers of the row, testkit's judges and the roles gate, 54 of 54.

**For the third leg (M0-a-05), found on the way.** Once insertChain writes the row, 24 tests of test/tx/shape.test.ts (M0-a-06's)
throw 'the element already carries (shape, base:C, 0)', because they plant it by hand, and one count in
test/tx/removals.test.ts moves (2 for 3). Both files are outside M0-a-05's owns: that leg needs a loan or a seam. The pins of
part 1 are written to survive it.

**Left out.** The four support files that hold the generator's copies (other items' owns); a refusal of registry version 0
(every row of such a chunk is refused by the new check already); the missing-row direction of Q184 (M0-a-05's oracle).

### Open questions, each with a recommendation

1. **M0-a-14's tag**: S5, for the reason above.
2. **The design's sentence for Q184 (a)**: §3.10's stored-references row gains 'every shape row stands on a split vertex its entity
   passes, where another chain is'. Recommended: the session adds it to amendment ab or the next amendments file; the round
   does not wait for it.
