# Brief for child FM: M0-x-04 S5, the check on stored references at every stage's end (2026-12-22, J852)

The row is Q242 of docs/M0-FIX-QUEUE.md. The item is M0-x-04 (its owns: plat/packages/layout/src/pipeline/, its tests; plat/docs/build/M0-work.json). THE TREE: your base is the commit your prompt names; M0-x-04 S4 (child ES) is in its closing check on `origin/wip/child-b03s9`: read and measure
packages/layout/src/pipeline/ as it stands THERE (its LINE 1 gave the batch door each batch's own work limit), because S5 is built on it. The batch session/s1-speed-1 (child FJ) rewrites `waterMask` in pipeline/base.ts without moving a byte: leave that function alone.

## What is owed

**A. THE ROW ITSELF.** docs/ARCHITECTURE.md §3.10 and §5.3 name it hard, at every stage end and every save: "every stored geometry reference resolves; no geometry carries a dead entity", a failure `E_INVARIANT` naming the reference. In the source `checkStageEnd` (kernel/src/invariants/whole.ts) has ONE caller, S1's own (site/src/water/stage.ts); S3 to S9
declare no such row, so the runner's guard (C-0316, C-0454), which judges declared rows alone, stays silent, and a stage that leaves a record pointing at geometry it removed is not caught where it happens. Draft the round that closes this:
1. WHERE: the runner (pipeline/runner.ts), once after each stage that produced something and before its outputs are stored and its arenas' images released, over every arena of the run. A failure is the stage's refusal, with the kernel's own problem text, rolled back whole, as the never-evaluated guard does it. The rows are taken from what the kernel's function
   RETURNS, never from a list of names in the runner: M0-a-06 S13 adds `one-record-per-face` there (docs/validation/spec-a06-s12-2026-12-22/), and that must need no second edit here. The three vacuous rows stay vacuous.
2. WITH WHICH REFERENCES: `WholeContext` takes the stored references and an `isLive`. Find the ONE place that already knows every GeomRef a record holds (the model digest reads them for its leaves: packages/model/src/digest/leaf.ts `leafRefs`, encode.ts `refEntity`; the per-type walkers) and use it on the data the run has stored so far plus what the stage wrote; do not write a second list of
   record fields. The live entities are those whose record stands in that data. Say what each stage's outputs hold that no walker reaches (an array of plain points is no reference), and what the walkers cost.
3. S1's own call: say whether it goes (the runner now does it, and S1's report row must stay), or stays because its refs hold more. The report's stage-end lines, their counts and the golden texts that quote them move or do not: list them.
4. THE COST is part of the bar: `checkStageEnd` alone at S5's end over 150 CITY towns takes 1.6 ms at the median and 13.4 at most (this session, J849), with 5 238 to 5 999 subjects, and holds in all 150. Measure the whole addition per stage and per town at CITY, S8's end included, and state it. If a stage's share is above a few milliseconds, give the cheap form (only what the stage touched, by the commit
   records) and prove it equal to the whole reading in the tests.
5. The census first: the row must HOLD on the head at every stage's end over the flat fixtures, the integrated towns (at least 150 at CITY for S1 to S7, 20 with S8) and the site family (at least 50 hill and river towns). A town where it does not hold is a finding: name the stage and the reference; it is that stage's defect and gets its own row, and the round's order follows from it.

**B. THE JUNCTION ROW (Q247's lesson).** This session found four CITY towns of 150 in which the between-stage trim removed the half of a street that met the main road: the junction record then names a way that does not pass its vertex. Nothing noticed, because the reference still resolves (the way exists elsewhere). Say whether the design has the sentence already (§2.2, §2.7, §5.3: a junction's ways meet at
its vertex; the network's gate row 'every gate joined to the network and the plaza'), and draft the check as a stage-end row of S5, declared by the stage that writes the junctions, or as part of A if the walkers show it cheaper there: each junction names only ways that have an edge at its vertex, or a landing there. Evidence: seeds 2 (way:83), 38 (way:82), 63 (way:88) and 138 (way:95) of `integrated` at CITY are
red on the head and turn green with M0-c-05 S8 (docs/validation/spec-a06-s12-2026-12-22/round-c05-s8.json, LINE 2). The owner of the file decides who builds it (growth is M0-c-04's and M0-c-05's): name the seam.

**C. THE SAVE HALF** is M1's (its io item): write the one sentence M1's plan needs, with the file it goes to (docs/build-prep/M1/), and nothing more.

## Rulings that stand
- The API's names are frozen (J263): no export is added to a package index. The report's shape is §5.4's; a new stage-end line is data, not a new field.
- A hard row that fails is a bug entry of that stage and never a crash; a town that commits today and fails the new row is a finding for this session BEFORE the round is bound, not a town to be refused quietly.
- J264 / N-58 bind. Nothing in a town's geometry moves: NO SHIFT in any digest; the report's text may gain lines, listed.

## What to hand back
One entry, M0-x-04 S5 (`from` 5), its lines, each with its pins (planted dead references of each kind: a face, a chain, a vertex, a shape row; a stage that produced nothing stays unchecked; a refused stage is judged by its own code), its mutants, the census, the cost; the seams named with file and line; the refuter's review folded. The closing check is the stronger seat's.
