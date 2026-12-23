# M0-a-08 S7: reading of the folded entry (2026-12-23)

Read: round.json, held against review.md, against plat/ as it stands, and against onePass.ts of round S6 (`origin/wip/child-a08s6b`, not landed). Nothing was run. The folder is not edited.

**Result.** Sixteen of the eighteen changes stand in full. Changes 2 and 4 stand in part (findings 1, 9, 10, 11). 17 findings need a change of text. Every OLD text below was found exactly once in round.json, and the edits were applied in this order to a copy, which is still valid JSON.

The folder's round.py makes both round.json and spec-M0-a-08-S7.json, and their lines are equal today: the edits belong in round.py, then both files are made again.

## Findings

### 1. LINE 1 (d), changes 2 and 10: the engine reports its failures in another way than the entry says, and the range check needs no move

S6's `cutRegion(operands, keeps, straight = 'boundary')` already returns `KernelResult<Ring[][]>`, and it already refuses E_OUT_OF_RANGE by `offLattice` over every operand ring before the cut. It has no `check` and no E_INVARIANT; its comment calls E_OUT_OF_RANGE "the one refusal". So the range check does not move, and the conversion belongs inside `cutRegion`. The entry also names no text of the list. The pin "through each door" cannot be written for `offsetFace` and `insetRing`: they take a face of an arena, no coordinate of the caller.

In `lines[0].required_change`, OLD:

```text
HOW IT IS SAID: the engine throws through `check` (tx/state.ts) with one text of a short list beside it; ONE function of onePass.ts turns exactly those texts into E_INVARIANT, and `booleans`, `buffer`, `offsetFace`, `insetRing`, `tileRings` and kerb.ts's `exactRead` all go through it: none throws. THE RANGE CHECK stood in `buildOverlay` alone (winding.ts:124, `offLattice`): it moves to one place before the engine, for the five operations; pin NaN, a fraction and 2²³ through each door.
```

NEW:

```text
HOW IT IS SAID: `cutRegion` returns a KernelResult and is the one place that speaks. Its own checks run through `check` (tx/state.ts) with three texts, exported from onePass.ts as `ENGINE_REFUSALS`: 'cutRegion: a face cycle that does not close', 'cutRegion: the kept boundary does not close', 'cutRegion: two pieces cross at no vertex'. `cutRegion` catches an Error whose text is `tx: ` and one of the three and returns E_INVARIANT with that text as its detail; any other throw propagates. `booleans`, `buffer`, `offsetFace`, `insetRing` and `tileRings` pass its refusal on and never throw it; kerb.ts is LINE 3's. Its comment ('The one refusal is E_OUT_OF_RANGE') follows. THE RANGE CHECK IS `cutRegion`'S ALREADY (round S6: `offLattice` over every operand ring, before the cut); `buildOverlay`'s own (winding.ts:124) goes with it, `buffer` keeps the one on its chains (buffer.ts:220). PIN NaN, a fraction and 2²³ through `booleans`, `buffer` and `tileRings`; `offsetFace` and `insetRing` take a face, not a coordinate: pin an outward inset past the lattice (E_OUT_OF_RANGE) and a distance NaN (RangeError, as today).
```

In `lines[0].required_change`, OLD:

```text
the range check behind one door only; an engine text left out of the list.
```

NEW:

```text
`cutRegion`'s range check removed; an engine text left out of the list.
```

### 2. LINE 1 (f): the check for a call left on the overlay stops every builder

Before this round the calls of polygons.ts, strips.ts, perimeter.ts and s11Workload.ts name no choice, so in S6's form they stand on the overlay. "One left, here or anywhere: stop and report" is then true at the start.

In `lines[0].required_change`, OLD:

```text
switched by M0-c-02 S9 — CHECK that no call is left on 'overlay', here or anywhere (one left: stop and report);
```

NEW:

```text
switched by M0-c-02 S9 — CHECK FIRST that every call of `booleans` and `buffer` in rungs.ts names the exact pass (one that does not: stop and report); the calls of the other files name nothing and switch by (a);
```

### 3. LINE 1 (f), change 18: two cites moved

`rungsOn` in layout/src/enceinte/trace.ts writes the refusals down at :201 (`reoffset`) and :205 (`unionOuter`) now.

In `lines[0].required_change`, OLD:

```text
trace.ts:185 and :189
```

NEW:

```text
trace.ts:201 and :205 (`rungsOn`)
```

### 4. LINE 1 (a): `overlayRegion` is said to go twice, and the export that goes has a reader in the testkit

LINE 2 deletes `overlayRegion`, and vertexcontact.test.ts reads it until then. `UNION_FAN_IN` is imported by testkit/test/kernel/arr-booleans-buffers/support.ts:36 (`replayBuffer`, :1117), which LINE 5 removes only at the end: from LINE 1 to LINE 5 that file would not compile.

In `lines[0].required_change`, OLD:

```text
(a) `overlayRegion` goes; `booleans`, `offsetFace` and `insetRing` hand their operands to `cutRegion`,
```

NEW:

```text
(a) No product file calls `overlayRegion` any more (LINE 2 deletes it); `booleans`, `offsetFace` and `insetRing` hand their operands to `cutRegion` with one reader and take the one ring set of its answer,
```

In `lines[0].required_change`, OLD:

```text
the second an export of the arr index: the index change is this line's).
```

NEW:

```text
the second an export of the arr index: the index change is this line's, and `replayBuffer` of testkit's arr-booleans-buffers/support.ts, its one reader outside, goes with it).
```

### 5. LINE 1, change 11: q133.test.ts has five places, not four

There are two cases whose title begins 'A and B2' (:69 the site spike, :73 the long run); a builder who looks for one leaves the other red.

In `lines[0].required_change`, OLD:

```text
q133.test.ts in four places (the list of buffered seeds becomes [], the cases 'A and B2 …' and 'x-06's self-touching plant …', the fixture's `rung` fields: that plant now stands on the overlay rung).
```

NEW:

```text
layout/test/districts/q133.test.ts in five places (the list of buffered seeds, :120, becomes []; the two cases 'A and B2 …', :69 and :73, and 'x-06's self-touching plant …', :77, now stand on the overlay rung; the fixture's `rung` fields).
```

### 6. LINE 2, change 15: the cite of savepoint.test.ts is wrong again

On the tree the scratch arena stands at :673 and the import at :21. Line :560 is inside another test.

In `lines[1].evidence`, OLD:

```text
tx/savepoint.test.ts:560 (a scratch arena beside an open batch)
```

NEW:

```text
tx/savepoint.test.ts:673 (a scratch arena beside an open batch; the import at :21)
```

### 7. LINE 2: the line ranges and the sentence on the exports

`Ring` stands at winding.ts:49, outside the ranges. The list in (a) lacks a comma and counts `UNION_FAN_IN`, which LINE 1 takes. API.md's places can be named: :668, :695, :975, :1029 – 1030, :1062 and the totals above the list (673 names, 422 values, 251 types on this tree).

In `lines[1].evidence`, OLD:

```text
lines 51 – 577 but `Ring`, 627 – 680 and 705 – 720 serve the overlay alone
```

NEW:

```text
lines 51 – 577, 627 – 680 and 705 – 720 serve the overlay alone (`Ring` stands before them, at :49; round S6 moves these lines: read them by name)
```

In `lines[1].required_change`, OLD:

```text
`buildOverlay`, `windingLabels`, `ScratchOverlay`, `WindingLabels` `UNION_FAN_IN` too, leave the arr index and the barrel (granted by the managing session, 2026-12-23; J263), and API.md with its Appendix B follows in the same round.
```

NEW:

```text
`buildOverlay`, `windingLabels`, `ScratchOverlay` and `WindingLabels` leave the arr index and the barrel, as `UNION_FAN_IN` did in LINE 1 (granted by the managing session, 2026-12-23; J263). API.md follows in the same round: the helpers of `buffer`, 'Lower-level arrangement access', the sentence on groups of `UNION_FAN_IN`, the arr entry of the list by module, and Appendix B's arr line, its counts and the totals (three values and two types fewer).
```

### 8. LINE 2 (d): two loans have no required change

bench/src/profile/counts.ts is only in the evidence; its list `COUNT_FNS` (:10) holds `buildOverlay` and would count a function that no longer exists. `cutRegion` answers one ring set per reader, which vertexcontact.test.ts's `scratchKerb` (:92) has to unpack.

In `lines[1].required_change`, OLD:

```text
vertexcontact calls `cutRegion` for its one region,
```

NEW:

```text
`buildOverlay` leaves `COUNT_FNS` of bench/src/profile/counts.ts; vertexcontact's `scratchKerb` calls `cutRegion` with one reader and takes the first ring set for its one region,
```

### 9. LINE 3 (a), changes 2 and 4: the wrapper does not fit the engine's answer, and the engine has no `roundQuotientHalfAway`

`exactRegion` gives `Ring[]`; `cutRegion` gives a KernelResult. S6's onePass.ts rounds by its own `roundAt` (not exported) inside the exported `roundedCrossing(ax, ay, …, dy)`; it neither holds nor calls `roundQuotientHalfAway`. With the section gone that function has no product reader, so a "home" for it would keep code for a test alone. `unspiked` itself must stay: kerb.ts:1643 and :2255 and bandUnion.ts:682 call it.

In `lines[2].required_change`, OLD:

```text
(a) `exactRegion(rings, parts)` STAYS as a thin wrapper of `cutRegion([rings, parts], [inside the first, not the second])` and holds the one case that differs:
```

NEW:

```text
(a) `exactRegion(rings, parts): Ring[]` STAYS as a thin wrapper of `cutRegion([rings, parts], [(w) => w[0] !== 0 && w[1] === 0])`: it returns the one ring set, and where `cutRegion` refuses it throws the detail through `check`, as today. It holds the one case that differs:
```

In `lines[2].required_change`, OLD:

```text
`roundQuotientHalfAway` has one home, onePass.ts or num/, and derived.test.ts imports it from there.
```

NEW:

```text
`roundQuotientHalfAway` GOES: the engine rounds by its own `roundAt`, and no product code reads the old one. derived.test.ts (loan) drops the import and its cases on bare quotients, and pins the same rule on onePass.ts's `roundedCrossing`: a crossing at an exact half in x and in y, in each of the four quadrants, and one just under and one just over a half.
```

In `lines[2].required_change`, OLD:

```text
`unspiked`: goes — it changed none of 391 415 rings.
```

NEW:

```text
`unspiked` ON THE RESULT (kerb.ts:3312): that call goes — it changed none of 391 415 rings; the function stays, the construction and bandUnion.ts read it.
```

### 10. LINE 3 (b), change 2 (iii): the range check on a crossing is not LINE 1 (d)'s

LINE 1 (d) is about the operands' coordinates. S22's check at kerb.ts:2992 is about a rounded crossing, and the engine needs none: the crossing lies in the box of both segments, whose corners are lattice points, so its rounding does too. The zero denominator (kerb.ts:2967) is not listed at all.

In `lines[2].required_change`, OLD:

```text
THE RANGE CHECK on a crossing: LINE 1 (d)'s.
```

NEW:

```text
THE RANGE CHECK on a rounded crossing and THE ZERO DENOMINATOR: both go — a proper crossing lies in the box of both segments, whose corners are lattice points, so its rounding does too, and its denominator is a sum of two whole numbers above 0 (`roundedCrossing`).
```

### 11. LINE 3 (b): the bounds have no numbers, and the mutant on them cannot die as written

S6's four walks (`cyclesOf` two, `ringsKept` two) are bare loops. S22's bound on a face cycle is the number of half-edges; no cycle comes near it, because the two sides of a piece have different windings and so a cycle passes a piece once. One short of it stays green in every test.

In `lines[2].required_change`, OLD:

```text
THE BOUNDS on the face-cycle and boundary walks: kept, each a listed text.
```

NEW:

```text
THE BOUNDS on the engine's walks, bare loops in round S6: a face cycle (`cyclesOf`, both walks) takes at most one step a piece — the two sides of a piece have different windings, and a lone triangle meets the bound exactly —, a boundary walk (`ringsKept`, the inner loop's steps counted too) at most four steps a half-edge, as winding.ts's `traceKept` has today; each a listed text.
```

In `lines[2].required_change`, OLD:

```text
a walk's bound one short.
```

NEW:

```text
the face cycle's bound one short (a lone triangle red).
```

### 12. LINE 3 (c), change 3: the plant needs the engine's real form

`cutRegion` returns its refusal, so a mock that throws tests nothing the product does. The check's operands are the cut's arrays, not S22's list of pieces. What the old texts become is not said.

In `lines[2].required_change`, OLD:

```text
(c) `EXACT_REFUSALS` and `exactTyped` read the engine's list (LINE 1 (d)).
```

NEW:

```text
(c) `EXACT_REFUSALS` goes; `exactTyped` reads `ENGINE_REFUSALS` (LINE 1 (d)) and turns `exactRegion`'s throw into E_INVARIANT for `exactRead`, as today; the six texts 'exactRegion: …' become the engine's three.
```

In `lines[2].required_change`, OLD:

```text
the check is a file-level function of onePass.ts over a list of pieces and is tested on lists that hold a planted crossing, a touch and a shared end;
```

NEW:

```text
the check is a file-level function of onePass.ts over the cut's vertices and pieces (`x`, `y`, `from`, `to`), exported for its test and not from the arr index, and is tested on cuts that hold a planted crossing, a touch and a shared end;
```

In `lines[2].required_change`, OLD:

```text
with a mock of `cutRegion` that throws a listed text;
```

NEW:

```text
with a mock of `cutRegion` that returns E_INVARIANT with a listed text;
```

### 13. LINE 3, evidence: the section is on the tree now

S22 has landed. All kerb.ts places of the review hold on the tree: 2289 – 2307, 2319, 2326, 2854 – 2916, 2918 – 3414, 3527, 3552.

In `lines[2].evidence`, OLD:

```text
In kerb.ts on wip/child-a09s22 the section is lines 2918 – 3415, some 500 lines.
```

NEW:

```text
In kerb.ts the section is lines 2918 – 3414, some 500 lines; its comment is 2854 – 2916, `EXACT_REFUSALS` :2289, `exactTyped` :2299, `exactRead` :2319, the two callers :3527 and :3552.
```

### 14. LINE 4: the call, the column view and the tests of the attracted reading

S6's `WindingReader` takes `readonly number[]`, and `ringsKept` copies one array per cycle and reader: the view is a change of the engine, and the entry does not say so. Three planted tests in testkit/test/kernel/arr-bands/harness.test.ts (:78, :87, :99) and attracted-input.test.ts hold Q206's allowance and turn red; neither file is named. `own` (arr-bands/support.ts:99) and `piecesTile` (testkit/src/invariants/constructive.ts:1678) call `ringProblems`, which refuses an edge under `minEdge`, now lawful in a tile.

In `lines[3].required_change`, OLD:

```text
`cutRegion(rings as one operand each, one reader per ring, thirdEdge)`; the hole refusal E_DEGENERATE `overlap` with its ring and vertex as now; its own tracer goes. The readers get a column view, not a fresh array per face and ring. arr-bands/support.ts's `judgeTile` reads the strict side and LINE 5's shard rule (Q206's allowance for an attracted bay goes with the attraction; its case stays a fixture, now without a refusal).
```

NEW:

```text
`cutRegion(rings.map((r) => [r]), one reader per ring, 'thirdEdge')`, its refusal passed on; no rings → [] as now; the hole refusal E_DEGENERATE `overlap` with its ring and vertex as now, its `warnings` []; its own tracer and `degrees` go. IN onePass.ts `WindingReader` takes an `ArrayLike<number>`, and `ringsKept` hands every reader the same `subarray` of the cycle's windings, where round S6 copies an array per cycle and reader. TESTKIT, by loan: arr-bands/support.ts's `judgeTileResult` reads the strict side and LINE 5's rules, `allowedBy`, `attractedInput` and `partsWithinAttract` go with their pins (Q206's allowance goes with the attraction); its `own` lifts the `minEdge` rule for `tileRings` alone, and so does `piecesTile` (testkit/src/invariants/constructive.ts:1678); attracted-input.test.ts keeps its drawn case as a fixture that `tileRings` cuts without a refusal; the three planted refusals of arr-bands/harness.test.ts carry no warning, and the one at a neck of 20 cm is now a failure.
```

### 15. LINE 5 (a), changes 5 to 7: the shard limit is never stated, and the rules have no home

"The shard limit" has no number in the entry. probes/rule.ts counts a face when its area is above t × its perimeter and prints its failures at t = 1; I take 1 cm from there, and S6's own words must confirm it. The order is needed in three places; `touchMergedFaceCount` (support.ts:669) also joins a vertex inside an edge, `touchMergedFaces` (primitives.ts:1040) does not, so the two judges would differ.

In `lines[4].required_change`, OLD:

```text
AND FACE BY FACE, new: of every face above the shard limit, on either side,
```

NEW:

```text
AND FACE BY FACE, new: of every face above THE SHARD LIMIT (a shard is a face whose area is at most its perimeter × 1 cm, round S6's rule), on either side,
```

In `lines[4].required_change`, OLD:

```text
The two necks are fixtures.
```

NEW:

```text
The two necks are fixtures. ONE HOME: the face rule and the order stand in one function of testkit/src/invariants/primitives.ts, in `touchMergedRelaxed`'s place (or beside round S6's shard rule, if that is under testkit/src); `judge` of arr-booleans-buffers/support.ts, `judged`, constructive.ts:1651 and, for `tileRings`, `judge` of arr-bands/support.ts call it. `snapRoundRings` (support.ts:572) and `touchMergedFaceCount` (:669) move there, the second in place of `touchMergedFaces`, which misses a vertex inside an edge. A part is measured with the oracle's own engine; where that refuses, the case counts as a refused measure, as today.
```

### 16. LINE 5 (b), change 7: which refusal fails, where `minEdge` is lifted, and which four test files

"A refusal is a failure" would fail lawful answers: E_DEGENERATE `empty` and `collapsed`, E_NON_CONVEX, an outward inset past the lattice (C-0206 (9)). The harness's own `ownProblems` (support.ts:742) holds the `minEdge` rule too and is not named. deferred.test.ts and planted.test.ts exist twice in the testkit; the four of the review are in test/runner/.

In `lines[4].required_change`, OLD:

```text
a refusal is a failure. An edge under `minEdge`
```

NEW:

```text
a refusal E_INVARIANT, or any code LINE 1 (d) does not list, is a failure; the lawful ones (`empty`, `collapsed`, E_NON_CONVEX, an outward inset past the lattice) are judged as today. An edge under `minEdge`
```

In `lines[4].required_change`, OLD:

```text
(§3.7 as the session wrote it). THE B-FUZZ RUNNER, testkit's primitives.ts (loan):
```

NEW:

```text
(§3.7 as the session wrote it): `ownProblems` (support.ts:742) lifts the rule; `ringProblems` itself (M0-k-03) stays. THE B-FUZZ RUNNER, testkit/src/invariants/primitives.ts and constructive.ts (loan):
```

In `lines[4].required_change`, OLD:

```text
Its check: primitives, deferred, judges and planted.test.ts green.
```

NEW:

```text
Its check: testkit/test/runner/ primitives, deferred, judges and planted.test.ts green.
```

### 17. `this`: the loans leave out what LINES 3 and 4 name, and S22 has landed

derived.test.ts and the arr-bands files are named by LINES 3 and 4 alone; primitives.ts, constructive.ts and counts.ts are sources, not tests. LINE 4 judges by LINE 5's rule but comes before it.

In `this`, OLD:

```text
are in the tree; one of them missing: STOP AND REPORT. Every cite was read on origin/wip/seed-router @ 00a132cf (kerb.ts: on wip/child-a09s22) and is re-read on YOUR base.
```

NEW:

```text
are in the tree (S22 is, since the draft); one of them missing: STOP AND REPORT. Every cite was read again on the tree of 2026-12-23 with S22 in it and WITHOUT round S6, which moves winding.ts, booleans.ts, buffer.ts and the testkit's support.ts: read them again on YOUR base, by name.
```

In `this`, OLD:

```text
`tileRings` reads `buildOverlay` until LINE 4.
```

NEW:

```text
`tileRings` reads `buildOverlay` until LINE 4; LINE 5 (a)'s judging function is written before LINE 4, whose judge calls it.
```

In `this`, OLD:

```text
the foreign tests that LINES 1, 2 and 5 name.
```

NEW:

```text
testkit/src/invariants/primitives.ts and constructive.ts, bench/src/profile/counts.ts, each at the places the lines name; the foreign tests that LINES 1 to 5 name.
```

## The eighteen changes

| change | stands | note |
|---|---|---|
| 1 | in full | the check runs in every build |
| 2 | in part | the fate of the crossing's range check is wrong, the zero denominator is missing, `unspiked` reads as deleted, the texts are not named (1, 9, 10, 11) |
| 3 | in full | the mock must follow the engine's real form (12) |
| 4 | in part | the home of `roundQuotientHalfAway` is left open, and the engine has no such function; the loans of LINES 3 and 4 are missing (9, 17) |
| 5 | in full | the shard limit needs its number (15) |
| 6 | in full | the order needs one home (15) |
| 7 | in full | the four test files need their folder (16) |
| 8 | in full | |
| 9 | in full | |
| 10 | in full | S6 already holds the check (1) |
| 11 | in full | one more place in q133.test.ts (5) |
| 12 | in full | the places are named in 7 |
| 13 | in full | |
| 14 | in full | LINE 1's figures were found in measured/ or add up from it |
| 15 | in full | the cite has moved since (6) |
| 16 | in full | it falls away with the wrapper |
| 17 | in full | :112 and :121 are right |
| 18 | in full | two cites moved (3) |

## Cites

Moved: trace.ts:185, :189 are :201, :205; tx/savepoint.test.ts:560 is :673 (import :21); `Ring` is at winding.ts:49; kerb.ts's section ends at :3414. In the review alone: API.md's :664, :691, :971, :1024, :1057 are :668, :695, :975, :1029, :1062.

Right as they stand: winding.ts:124 and its three ranges; tileRings.ts:97 – 125 and its seven tests; gates.ts:69; polygons.ts:476; bands/register.test.ts:119, :135; bands/bfuzz.test.ts:290; inset-bisection.test.ts:24; booleans.test.ts:168, :220; primitives.ts:1012; constructive.ts:1651; arr-bands/support.ts:112, :121; the register's 82 inputs; collinear.test.ts's digest (:91). No other cite of the entry that I checked has moved.

## What the entry assumes of S6, against its onePass.ts

| assumed | in the file |
|---|---|
| `cutRegion`, operands and readers | yes: `cutRegion(operands, keeps, straight = 'boundary'): KernelResult<Ring[][]>` |
| `thirdEdge`, `boundary` | yes: `StraightRule` |
| ring sets with no result type | no: a KernelResult (1, 9) |
| no range check | it has one, E_OUT_OF_RANGE with detail `x` or `y` (1) |
| an E_INVARIANT | no: this round writes it (1) |
| the crossing check, bounds on the walks | neither: this round writes them (11, 12) |
| `roundQuotientHalfAway` | no: `roundAt`, private, and `roundedCrossing`, exported (9) |
| a column view for the readers | no: a copied array per cycle and reader (14) |
| edges under `minEdge` lawful | yes, its comment says so |
| straight vertices dropped, so the verbatim case differs | yes |

## Not judged

The word and place of the choice in the signatures of `booleans` and `buffer`, the shard rule's text and place, and S6's new lines in winding.ts, buffer.ts and the testkit: only onePass.ts was open to this reading. The bound of one step a piece (11) is an argument, not a run. A `scan` field that names kernel/test/arr and testkit/test/kernel alone leaves out testkit/test/runner, layout/test/districts and kernel/test/tx, which this round changes: whoever binds the round decides whether it must hold them.

## When S6 has landed

Bind after findings 1 to 17 are in and M0-e-03 S7 LINE 1, M0-c-02 S8 and S9 are in the tree. Read again then: onePass.ts from its landed text (`cutRegion`, `WindingReader`, `ringsKept`, `cyclesOf`); the choice's word in booleans.ts, buffer.ts and rungs.ts; winding.ts's ranges; the shard rule and the two exceptions in the testkit's support.ts; API.md's counts; the calls of trace.ts, strips.ts and perimeter.ts.
