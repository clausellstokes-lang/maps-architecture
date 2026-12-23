# Child FM: M0-x-04 S5, the check on stored references at every stage's end (2026-12-22)

MEASURED ON 4bd4efca with M0-x-04 S4's `pipeline/base.ts` from `origin/wip/child-b03s9` laid over it (report.ts there is older than the base's, so only
base.ts was taken). The entry is `spec-M0-x-04-S5.json`, composed from `round-x04-s5.json` (`make-round.py`). `probe/prototype.diff` is the source change, `probe/loans.diff`
the loaned files, `*.test.ts.txt` the pins; `evidence/` the output quoted here; `review.md` the refuter's nine changes.

| line | row | what it does | shift |
|---|---|---|---|
| 1 | Q242 | the runner reads `checkStageEnd` at every stage's end; a hard row that fails refuses the stage, rolled back whole | no digest; three report lines a stage |
| 2 | Q242 | with which references and which live entities: one walk over the stored data, the form of a reference asked of `geomRefOf` | none |
| 3 | Q247's lesson | `junction-arms`, a row of S4 and S5: a junction names only ways that meet at its vertex | none; eight planted cells of the edge suite are refused |

**Both rows are real on the base**: `checkStageEnd` has one caller, S1's; a fixture stage that stores a dead reference is accepted. The pins are red without the calls.

## What the data hold

Every stored reference of real towns resolves at every stage's end, but one field: `Block.face` names an L2 face, and S9 (M1) lays that level. At S8's end no L2 face exists and
every block waits (1 312 a town at the median). So a FaceRef is judged once its level is laid. S9 is one stage over all districts and the hinterland, so at its end every block is judged.
No walker reaches: plain points and rings, typed arrays (terrain, fields), ids held as strings (`Junction.arms`, `Way.from`, `Seam.sides`), class instances (the tables' view).
Three owners have no record of their own: wall strips, S1's land components, the hinterland. The first two are named by a reference; S6 now writes the third's.

## The census (`evidence/census.txt`)

| towns | stages | reference row | junction row |
|---|---|---|---|
| integrated CITY, seeds 1 to 150 | S1 to S6 | holds in all | 4 broken: seeds 2, 38, 63, 138, exactly Q247's |
| relief-60 and relief-3000 CITY, seeds 1 to 25 each | S1 to S6 | holds in all | holds in all |
| integrated CITY, seeds 1 to 20 | S1 to S8 | holds in all | seed 2 |

M0 has no S7. The junction row was read two ways (the edges at the vertex; each arm's whole chain): they agree everywhere. WITH THE TRIM'S FIX of M0-c-05 S8 (LINE 2's one line, `probe/build2fix.mjs`) all four towns hold both rows at every stage's end.
S8's own junctions (`infill.junctions`, no row in this round): 0 breaches in 8 towns, one of them at CITY with 4 996 arms.

**No shift**: every stage root equal, base against prototype, in 60 towns: 54 at CITY through S6, 6 at the test size through S8 (`evidence/roots.txt`).

## The cost (`evidence/cost-quiet.txt`, an idle machine; first reading, three CITY towns)

| | S1 | S3 | S4 | S5 | S6 | S8 |
|---|---|---|---|---|---|---|
| the whole reading, ms | 0.2 to 4.4 | 3 to 14 | 6 to 12 | 22 to 35 | 16 to 33 | 93 to 142 |

A town: 144 to 214 ms, of 90 seconds today; of the ten seconds the speed plan aims at, about 2 %. J849's 1.6 ms was the function without references. At S8 half is the walk, a third the kernel resolving
6 000 references. The junction row costs 0.1 to 0.5 ms at the median.
**Why no cheap form.** The brief asks for one above a few milliseconds. Reading only what a stage touched saves nothing where the cost is: at S8's end about 5 780 of the 6 059 references are S8's own, all new. At the other stages it would save
at most 10 to 20 ms a town, and it would miss a record that changes while the geometry stands. Ruling asked below.

## S1's own call stays

It is M0-e-03's file, S1 also runs without a runner (its tests, the bench), and it refuses before the outfalls are written. Its line counts 2 in a run, its own evaluation and the runner's: the only count that moves. The new lines, for each stage
that produced something: `references-resolve` 1, `frozen-base` 0, `pool-scope` 0; `junction-arms` 1 at S4 and S5. No golden or recorded text quotes them; two tests of `pipeline/core` compare whole lists of lines and are rewritten.

## The mutants and the tests

30 mutants, all red: 24 on the runner and the report (`evidence/mutants-runner.txt` holds 21; OLD-WINS, BOTH-VALUES and BESIDE-UNREPORTED were run after the review), 6 on the junction row (`evidence/mutants-junctions.txt`).
Every test file that calls the runner was run with the prototype, at 20 fuzz runs; not run: `s3seeds` and `s5seeds` (hours), RELATED@1000 (the round's). What had to change:

| file | why | found by |
|---|---|---|
| pipeline/core: support, rows, runner, rows-base | hand stages draw chains and store no record; whole lists of lines | the first run |
| bench fusion/runs.ts, fusion-ng/hoods.ts | stand-in districts without a record: S8 refused in every such town | the refuter |
| testkit ladders/chain.ts, edge/chain.ts | a copied stage inherits the declared row and never reports it | the refuter |
| layout infill/fabric/seamPortalsRow.test.ts | S8 alone on an arena drawn before the run | this seat, after the review |
| testkit edge/ep01.ts, handling.test.ts, repins.test.ts | eight planted cells change from silent to refused | this seat, after the review |

The first four rows are proved green with the prototype except pipeline/core, whose 18 remaining cases the round rewrites. The eight pinned cells are green with the prototype; one cell stays red until M0-c-05 S8 is on the base (S5d by zero-length, seed 1834149218: Q247's fault on another town, mended by the same line). repins.test.ts then asks for a seed for each new pin and a measured share: the round's.

## The review

Nine changes, all folded: the two loans (1, 2), the cost (3, as above), this file (4), §2.4's words and S8's junctions (5), three pins (6, 7, 8), the two limits of the liveness rule (9).

## Questions for the parent, each with a recommendation

1. **THE OWNER.** The brief puts runner.ts among M0-x-04's files; M0-work.json gives runner.ts, report.ts and test/pipeline/core/ to M0-x-02. Recommended: the round stays M0-x-04 S5 with a scope loan, and loans from M0-c-06, M0-c-07, M0-x-05, M0-x-06 and M0-b-03, each named to the file.
2. **THE COST.** Recommended: accept the whole reading (at most 142 ms at S8, 35 ms elsewhere).
3. **THE L2 FACE.** Recommended: a FaceRef is due once its level is laid, with that sentence in §3.10.
4. **THE JUNCTION SENTENCE.** §2.4 does not say that a junction's ways meet at its vertex. Recommended: the row for §5.3 that LINE 3 words, at the landing.
5. **THE ORDER.** After M0-x-04 S4 and after M0-c-05 S8; without S8 the four towns lose S5 and all behind it. M0-a-06 S13 needs no order. M0-c-05 S8's own post-condition over its towns stays: it reads the trim, this row the stage.
6. **A QUEUE ROW** for S8's `infill.junctions`: the same check, M0-b-03's, not urgent.

## The save half, for M1

For item M1-doc-03 (`savePlat`), in docs/build-prep/M1/work/doc.json: "Before it writes, savePlat runs the kernel's `checkSave` on every arena of the state, with every geometry reference its entity rows hold (`geomRefOf`) and the state's live ids; a failing row is refused `E_INVARIANT` with the kernel's text, and no byte is written."
