# Review of the three drafts (an independent refuter, 2026-12-26)

Own tree: `/home/user/maps-scratch/ref-wt` (base 1a86884f with prototype-a.diff). Own scripts: its `plat/packages/kernel/test/zz/`. Raw output: `/home/user/maps-scratch/ref-out/`.
"Run" means that I ran it here. "Read" means that I read it in the source and did not run it. The findings stand in order of weight.

## Findings

### 1. S9 LINE 1: the width rule gives away real ground (run; certain)
The rule reads an AVERAGE width, twice the area over the length. A long needle hides a wide head.
Input, both rings simple:
- ring 0: (-200,-200) (-100,-200) (-100,0) (3000,-1) (3000,-25) (3050,-25) (3050,25) (3000,25) (3000,0) (10,0) (-100,1) (-100,200) (-200,200)
- ring 1: (0,-500) (3500,-500) (3500,500) (0,500)

`lolli.mts spec-wt`: `overlap ring 1 at {"x":3050,"y":-25}`. `lolli.mts ahead-wt` (the prototype): `OK`, ring 0 has 40 050 cm2 left of the 44 105 drawn, ring 1 has all its 3 500 000.
A head of 50 by 50 cm, an EARLIER ring's ground, goes to the later ring without a word. The clause "every other hole is refused as now" is broken, and so is the pin "a hole a hot pixel fits (refused)".
ASK: replace "twice its area at most 2 x HOT_PIXEL_CM times its length" by "NO DISC of radius HOT_PIXEL_CM fits in it at any place (its widest place, not its average)". Add the input above as a pin (refused). Add the mutant "the average width in place of the widest".

### 2. S9 LINE 1: the area pin is red on a right build (run; certain)
"Their area is the union's within 2 cm2 a case" does not hold, with the fix or without a hole at all: joints are rounded to the lattice.
`tr.mts`, exact areas, 60 000 draws a seed. Seed 1: filled cases 106 of 216 over 2 cm2, largest 12.4; every tenth plain case 2 259 of 5 855 over, largest 17.5. Seed 2: 114 of 213 and 2 273 of 5 857.
The tolerance would also hide the mutant "the sliver left with its old ring as well" on small slivers (the README's start at 0.5 cm2).
ASK: "the sum of the pieces' areas equals, exactly, the sum of `cutRegion`'s signed areas before the filling plus the area of the filled holes that no piece lay in; and no two pieces overlap (exact)".

### 3. S23 LINE 4: "none above the old" cannot hold once `kerb` serves the exact read (run; certain)
s22-rungs.json holds 12 thick faces of the main family. They compare the LAY with the commit, and the lay makes the commit's own mistakes. LINE 3 deletes the lay, so X is compared with the commit.
`thick.mts main 20261112`, first rung, networks 0 to 5 999, 13 845 faces: against the lay 7 thick faces (1173/1, 1253/3, 1526/1, 2386/0, 2404/4, 2508/2, 3030/3: the seven on record); against X **132**.
The two assertions of ladderfuzz.test.ts that hold these lists go red.
ASK: "the thick list is re-recorded: its measure changes from the lay to X, and it RISES (7 to 132 in the first 6 000 main networks). None above the old holds for second rungs and refusals alone. The bar on the difference is that of S28 LINE 4, 73.5 cm."

### 4. S23 LINE 4 with LINE 1: the thin bar's own control loses its only case (read, with the record; certain)
ladderfuzz.test.ts "the thin bar has teeth" looks for a mixed face with read rung 1 and commit rung 2. The file's `mixed` list is network 362 alone (three faces), and `second` is network 362 alone. LINE 1 makes 362 commit on rung 1. The control then has no subject, `expect([second, operations, both]).toEqual([1, 1, 0])` is red, and ladder.test.ts (i) "every operation the run sent to the second rung" runs over an empty list and is green for nothing.
ASK: "The control and ladder.test.ts (i) are re-based on a case that still takes rung 2 (bandUnion main 3 no 931 or no 2377), or on a planted first-rung refusal; each asserts that its list is not empty."

### 5. S23 LINE 1: the named pins do not kill the listed mutants (run; certain)
`four.mts` over the named networks, both reads:
- (a) by onBoundary: every arena equal on all four, and on widened 7 nos 2049, 8011, 8325, 9469.
- (a) taken out WHOLE: all four still commit, healthy, tiled, no spur. 362 and 636 fall to rung 2 on a switched arena (`four2.mts` prints the rung), so the words "the four networks commit, healthy, tiled, no spur" are green without (a). Widened 7 nos 2049, 8325 and 9469 stay on rung 1, cured by the slide.
- (c) without the outline test: equal. (c) the drop left out: equal; both slides drop 0 vertices.
- 3 000 perturbations of 4319 and 379 with 80 slides (`cm.mts`): 0 arenas differ for each of the three mutants. One slide dropped a vertex (network 2873), and the arena was equal there too.

Only "(b) without the retry" is killed (4319 on the construction). I did not run "measured from the contact's distance".
ASK: name for each of the three a case where it changes the answer, found first, or call it equivalent on record. For (a) the pin says: 362 and 636 commit on RUNG 1 of a switched arena, with no closing. For (c) use hand-made calls of the slide itself.

### 6. S23 LINE 1: three of the four networks are not refused today (run; certain)
`base4.mts` on the untouched base, served: 362, 636 and 379 commit; 4319 alone is refused. On a switched arena 362, 636 and 379 commit on rung 2. So "the four commit on the construction's reading" is green without the fix for three.
The same sentence IS served as a refusal elsewhere: widened seed 7 nos 571, 796 and 1265 (`dump.mts`, 2 500 networks: refusals 15 before, 12 after).
ASK: say in the evidence "refused on the first rung" for 362, 636, 379, and add widened 7 nos 571, 796, 1265 as the pins on the construction.

### 7. S28 seam S1: the reason given is untrue after LINE 1, and a guarantee is lost (run and read; certain for the figures)
"They compared two answers of one engine" is true today. After LINE 1 `kerb` is X, with no insertion, and S9's block is X as the insertion laid it: two different things. Lost with `beyond`:
- **Holes.** `beyond` compares `[working, ...w.holes]` with all S9's rings (ahead-wt bench/src/fusion/measure.ts, `compareBoundaries([working, ...w.holes], s9, ...)`). The drift clause reads outer rings alone: a court lost or invented by the commit is seen by nothing.
- **`kerb` against S9.** The drafts' own logs hold six blocks where X and S9's block differ by more than the bound (`sliverBeyond` 3, 1, 0, 1, 1): relief-60 7 block:64bjdb9283q73 by 28.8 m, X 3 106.5 m2 against S9's 1 797.2. LINE 1's evidence does not name them. There S9 cuts the face in two, and the second block, 1 308 m2, is no recorded piece.
- **Blocks with no record.** relief-60 7 has 10 S9 block faces with no recorded seed in them, 3 208 m2 together (`wide2.mts`; the same ten under today's method, so this is not new). The new check goes by recorded pieces and can never see them.

ASK: "S1 keeps `kerbReads`, compares the holes of `kerb(F)` with the holes of S9's block by the same sliver clause, and counts the S9 block faces that hold no recorded seed, with their area (relief-60 7: 10, 3 208 m2). `beyond` is replaced, not dropped: the six blocks of the logs are named and explained." Strike the sentence on one engine.

### 8. S28 seam S1 names one file of several, and lifts a ruling (read; certain)
`beyond`, `zero` and the floor also stand in bench/src/fusion/index.ts (the export of S8S9_EXACT_FLOOR, the printed line), report.ts (the verdict `beyond === 0`, `exactShare`), and bench/test/fusion/hausdorff.test.ts, report.test.ts, drift.test.ts, pieces.test.ts. hausdorff.test.ts plants a 1 cm shift and proves it by the exact share: that control goes with the floor. The 0.95 is N-52 (5)'s.
ASK: list these files; say what replaces the planted shift (a shift wider than the bound, red by the sliver clause); say that N-52 (5) is amended, and by which row.

### 9. S28 LINE 3 cannot be built with seam S3 as written, and S23 LINE 3 takes away the only tool for it (read; nearly certain)
`workLimit` is `readonly` on `OpenTx` (tx/state.ts, M0-a-06), and `chargeTx`, `enterWriter` and the insertion all read `t.workLimit`. A lower limit for rung 1 needs a second transaction object, which is `viewOf`, deleted in S23 with Q223 closed, or a field that can be written. S3 names tx/types.ts and tx.ts, not state.ts.
ASK: add to S3 "tx/state.ts: the limit in force is a field the ladder may lower and put back (or a function of M0-a-06's does it)".

### 10. S23 LINE 3 needs a file outside the owns: the lint goes red (run; certain)
With the lay, the view and `ladderRead` cut out of both files, the kernel-boundary check fails on slack in tools/lint/kernel-boundary.allow.json (M0-s-01, M0-d-07):
- arr/kerb.ts string "band" matches nothing: remove the row
- bandUnion.ts string "kerb" 6 of 7, "band" 30 of 31, "block" 5 of 6; kerb.ts "kerb" 22 of 24: lower max

Prototype A also ADDS a use of `read.kerb` (15 against the cap of 14).
ASK: name the file as a seam the session does in the same landing, with the figures the builder prints.

### 11. S23 LINE 3: the pin as written is red on a right build (run; certain)
"Finds none of the deleted names in packages/kernel/src": `viewOf` is also a function of packages/kernel/src/digest/levelDigest.ts (lines 1023 and 1050). `reads`, `quiet` and `lays` are common words.
ASK: "over packages/kernel/src/arr, the DECLARED names listed here", and list them.

### 12. S23 LINE 3: a test file is missed (read; certain)
switch-prod.test.ts imports `setLayHook`, plants `layRefuses`, and expects the names with "shadow" to be `['setReadShadow']`. It holds "no debug hook is honoured in production". It is in neither list.
ASK: "switch-prod.test.ts STAYS, without the lay hook and `layRefuses`; its shadow list becomes `[]`".

### 13. S23 LINE 3: rows said to fall away that do not wholly fall (read; fairly sure)
- Q204 (c): row 232 (b) is about the oracle's margin on a touching chain, in definition.ts (`truthAtOf`). It goes only if `truthAtOf` goes. Its (a) names a real difference between the construction and X, and the construction stays as rung 2.
- Q204 (e) asks for a SHARPER oracle and is M0's by J238. Deleting the capped oracle does not give one. After S23 no test judges X on the arena's truth at a whole town's size.
- Note 270: `readBy` and the two dead `if (false)` blocks stay in the production bundle.
- Q204 (b) and (d) are about the deleted observer and shadow, and are not listed.

ASK: close (b) and (d) here; leave (e) open or close it by a choices row with its reason; keep (c) unless `truthAtOf` goes; word 270 as "in part".

### 14. S23 LINE 4: the outside libraries cannot judge on a switched arena (read; fairly sure)
testkit's arr-bands imports the kernel through `@plat/kernel` alone, and arr/index.ts exports no `setServedMode`; the API is frozen.
ASK: "in S23 the five cases are judged by definition.ts in kernel/test; testkit's libraries judge them in S28, unswitched".

### 15. S23 LINE 6 cites the wrong row (run; certain)
"C-0557 (5)", "C-0557 (1)" and "the seeds C-0557 names" are C-0742's: "186 362" stands in plat/docs/build/choices.md line 597, C-0742. C-0557 is M0-a-07's splice. The head's list of declared reds repeats it in all three entries. A builder sent to C-0557 finds no seeds.
ASK: C-0742 in all places.

### 16. S23 LINE 1 (c) changes the order of two cures (read; a case was not found)
Today a contact that cannot be pinned folds its piece where the piece is within attractCm of the boundary. The prototype slides before `foldable` is asked. A base commit that folds could then move, against the NO SHIFT. I found none (see below).
ASK: "a piece that can be folded is folded as today; the slide is tried only for what would be refused".

### 17. S23 LINE 5: the rule stands twice (read; certain)
definition.ts holds the `carries` test in `spinesOf` and again in `cappedTruth`. The prototype patches both, the line names one.
ASK: "both, or `cappedTruth` is deleted by LINE 3; say which".

### 18. S9: the home of its pins is not lent (read; fairly sure)
The entry lends tileRings.ts alone. Its tests, bands/tileRings.test.ts and testkit's arr-bands (Q206's cases), are M0-a-09's.
ASK: lend both test files by name, or name a new file under booleans-buffers/.

### 19. Smaller points
- S28 LINE 1, BAR: "four of the five cities named" does not say which is left out or why. The logs show all five at 0 beyond the recorded edge. ASK: five, or the reason.
- S28 LINE 1, evidence: out/replay-ahead-wt-relief-3000c-100-served.log is empty (0 bytes), so today's method on Q336's own town has no log here. ASK: run it again, or say so.
- S28 LINE 2: "the piece's first contact" has no meaning for a closed ring that collapses. ASK: "its first point".

## Tried and not broken
- NO SHIFT of prototype A on the construction: widened seed 7, 2 500 networks; 3 500 networks of a family of thin slivers along the frame. 0 arenas or corridorUnion results moved; 68 bandUnion labels moved in the first, as declared.
- The slide: 8 836 perturbed networks with 221 slides, and 7 600 of clustered ways with 2. Run on the ladder: none refused, none unhealthy, all tiled, no spur, no crossing, although the code does not ask whether another contact lies on the way. The longest slide is 9.6 m. In 11 of the 221 the face has a difference that is not thin, at most 0.91 m2; I did not separate the slide's part from attraction's.
- LINE 2: 190/0, 332/0, 551/2 and 577/4 are `whole` on the base and `wholeBand` with the area. No face with a hole was judged wrongly by `shareInside` on reading it.
- LINE 5: at minEdge 25 cm and 5 degrees a second chain stands at least 2.18 cm off at the far end of an edge, more than two hot pixels (1.41). I found no way to admit a wrong chain.
- S9: over 118 002 draws no piece is clockwise, no two pieces overlap (sampled), no ring loses its last piece, no case without a hole moves. The counts 448 to 232 (216 filled) and 210 left at seed 2 are right.
- S28 LINE 1: relief-60 7 replayed twice; the figures of its log hold.
- Not checked: Q282's inputs, S28 LINES 2 and 4, S23 LINE 7, and S28 LINE 1's Q251 figures.
