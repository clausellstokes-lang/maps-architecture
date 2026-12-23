# Review of the new parts of round M0-c-02 S8 (line 7's additions, line 8)

The refuter's record, 2026-12-23. All runs were on `/home/user/maps-scratch/ref-wt` at 4d12cfc1 with
`probe/prototype.diff` applied. "Base" below means the prototype with its line 7 part switched off and line 8 kept,
because `loose` does not exist on the plain base. The tree has been put back to the base.

## Changes

**1. MUST: the mutant "the shortest first" is killed by no pin.**
Every pinned list holds at most one run, so its order cannot be seen. G1's planted gap gives one run of 81 edges and
1 502.59 m. G2 gives one run of 42 cm. P5 and P6 give none, and G3 writes its own list. With the sort turned round,
G1 printed the same output: `PLANT 4 8 runs [[81,150259]]`.
Change: add a pin with two or more real runs of different length, and expect the lengths in falling order. The simplest is
a hand case on `layStrips` with a gap planted in two chains. If only one run comes out, plant the second on the wall's
other side. Name that pin beside the mutant.

**2. MUST: no pin holds the words "this enceinte's", and dropping them counts one wall twice.**
The mutant "the setback edges of every enceinte are read" passes G1, G2, G3, P5 and P6: each hand case and each S1 to S3
town has one wall, and G3 replaces the list. I built the missing case: G1's planted gap on `enceinte:1`, then a clean
`enceinte:2` round it (the square three times as large), laid with no stops.
Prototype: `WALL2 clean, wall1 loose: runs []`. Mutant: `runs [[81,150259]]`.
In a town the first wall's runs would then be counted in S3 and again in S5a.
Change: add this as pin G4 (`loose` of the second wall is empty while the first wall's is not), and name the mutant
"every enceinte's setback edges read".

**3. MUST: the README that the round cites is not there.**
`rows` and line 7's evidence cite docs/validation/spec-strips-2026-12-23/README.md, and seats are told they may open it.
The folder holds only brief.md, evidence/, make-round.py, probe/ and the two JSON files.
Change: write it before the round is landed, with the CITY figures of seeds 1 to 4, which no file in the folder records
today (evidence/hand-and-test-size.txt holds the hand cases and the test size only).

**4. MUST: the loan is only in the round's text.**
In plat/docs/build/M0-work.json the owns of M0-c-02 are src/enceinte/, test/enceinte/ and one seam in testkit.
`pipeline/base.ts` and `test/pipeline/base/` belong to M0-x-04. An earlier loan to this item is written there as a seam
("seam from M0-x-06: J601 …").
Change: add the seams for `packages/layout/src/pipeline/base.ts` and for the one new test file under
`test/pipeline/base/`, by its name, or say in the round who records them. Check line 6's loans in the same way.

**5. SHOULD: P6 does not give all of its input.**
The text gives neither the inner ends of the two roads, nor where each window ends, nor the half-width. The draft test
uses (−15000, 0) and (−15000, −6000), the first five points of each road, and 700 cm. The red results on the base were
taken with these. With the prototype the pin is green for windows of 4, 5 and 6 points at all three turns.
Change: write those three facts into P6.

**6. SHOULD: G1 and G3 do not give all of their input either.**
G1 depends on the chain's number. Of the eight chains, planting the 4th gives 1 502.59 m; the 2nd, 3rd and 7th give only
3 to 6 m; the 8th gives none; the 1st, 5th and 6th are refused.
Change: say in G1 that the square is not turned, and that the road's inner end is (−15000, 0) and its last point
(−30000, 11000). In G3 name the town: FLAT_BLUEPRINT at 900 ha with 30 ha walled, seed 1, stages S1, S3, S4 and S5.
It has three growth stages and exactly one later wall, and gives 2 in S3 and 2 in S5. A town with two later walls
would give 4.

**7. SHOULD: name testkit's copies of the two stages.**
`packages/testkit/src/ladders/chain.ts` holds its own bodies of S3 (`s3With`) and S5 (`s5With`), said in their comments
to be base.ts's. They call the same `commitS3Slice` and `s5aStage`, and will not count W_SETBACK_LOOSE. The file is
M0-x-05's. Nothing goes red where no run passes 8 m.
Change: add a sentence to line 8 that these copies do not count the code, and hand that to M0-x-05 by a queue row, or
take the file on loan. bench/src/site/compose.ts copies S6 only and needs nothing.

**8. SHOULD: "tips of under 3 m" does not agree with the evidence as written.**
Line 7 says that all of row Q280 is cured but tips of under 3 m. Its evidence gives seed 4 as 3.5 m after the repair.
Both can be true if 3.5 m is a sum of several tips, but the text does not say so.
Change: give the longest single tip and the sum, each named as such.

**9. SHOULD: say what `loose` does not see.**
The check finds a line with one face on both sides. It does not find a line that closes a face which is then given to no
strip, nor a strip closed by a wrong chord. The title "a setback line that bounds nothing" is right, but a reader may take
an empty list as proof that the strips are whole.
Change: one sentence in (c), the module comment.

**10. SHOULD: keep the helper private.**
The prototype writes `export function looseSetback`, while (b) says that no name is added. It is not in the folder's index,
so the public list is unchanged, but the pins can read `StripsLaid.loose` and need no export.
Change: say that the helper is not exported.

## Tried to refute, and could not

- **P5 and P6.** Base, seed 1 at the test size: runs of 35630, 17738, 9606, 4318, 1125, 611, 570, 192 and 31 cm, which is
  the 698 m in 9 runs claimed. With the prototype: no run, 3 inner and 7 outer faces. P6 on the base: refused at 0.37 and
  0.8 rad, 1 653.04 m loose at 1.2 rad; with the prototype all three commit with none loose. The mutant "the window kept
  beside the whole route" is this base, so P5 and P6 kill it.
- **G2.** Seed 3 with the prototype: one run of 42 cm and no warning. The base has 12 runs and 10 warnings (from the
  folder's evidence file; I did not run seed 3 on the base).
- **The other four mutants of line 8.**

| Mutant | Killed by | What it gave |
|---|---|---|
| every setback edge listed | G1, unplanted | 3 283 m where the list must be empty |
| runs not joined | G1 | longest entry 400 m, not over 1 000 m |
| the bound dropped | G3 | 3 and 3, not 2 and 2 |
| the count of S5a dropped | G3 | nothing under S5 |

- **`loose` against a second reading.** I counted, for every edge with a setback row, how often the rings of all L1 faces
  walk it. The two agreed on G1's planted chains that commit, on a ring strip with a hole, on a spur in open ground, on a
  spur split by a later way, on a spur shared with a second enceinte, on a spur lying on a way, and on a closed island
  (correctly not loose).
- **A false report from a sharp road.** A hand road drifting over the glacis line at 10, 5, 3, 2, 1 and 0.5 degrees, turned
  by 0 and 0.37 rad, left no loose edge.
- **S5a reads the wall just laid, once.** `traceStep` writes `rec.trace` on `state.stages[k − 1]` only for a walled stage
  that is not folded; otherwise it stays null. In G3's town the stages read null, enceinte:2, null, and `layStrips` ran
  twice in all.
- **No shift through the new field or code.** The determinism bench hashes the report's text, which changes only where the
  code is counted. Its record of `s3.commit` takes the enceinte, the gates and the plaza, not the strips. I found no
  registry of stage warning codes: the report's `warning` takes any string but an `E_` code, and the kernel's closed list is
  for the kernel's own. I found no other constructor of `StripsLaid` and no frozen list that names it.
- **Later walls.** On relief-3000 seed 1 at CITY, and at the test size on flat, river, relief-60 and relief-3000 towns of
  seeds 1 and 2 (and a few of seed 3), no wall of either kind had a run over 64 cm, and no S5 count was made.
- **Cost.** At CITY (relief-3000 seed 1) the check took 9 ms on the first wall and 21 ms on the second. `layStrips` itself
  took 29.2 s and 2.9 s there, on a shared machine.

## Seen beside the round

relief-3000 seed 1 at the TEST size is refused in S5, on the base and with the prototype alike:
`E_INVARIANT (wall, enceinte:2) branches: a linear role forms simple chains or rings`. It is not caused by this round and
the round does not mention it. P5 stops at S3 and is not touched. It needs a queue row if it has none.

## Not checked

- The full type check. The package cannot be checked alone in this worktree without a build, and vitest does not check types.
- The existing suites with the prototype, the goldens and the CITY digests that line 7 is said to move.
- The CITY figures 1424, 3765, 825 and 3641 m on the base. With line 7 I ran seed 1 only, and it gave 0.
- Whether line 7 changes the time `layStrips` takes at CITY. At the test size it does not (10.7 s and 11.2 s).
- A setback line lying on the wall or on the frame, by a hand case of its own.
- Line 7's earlier text and pins P1 to P4, and the two placeholder tables.
