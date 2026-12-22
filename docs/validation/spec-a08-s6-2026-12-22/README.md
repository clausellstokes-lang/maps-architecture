# M0-a-08 S6 — today's overlay first, one exact pass where it refuses (child ER, 2026-12-22)

The entry is `spec-M0-a-08-S6.json` (`round.py` → `round.json` → tools/session/compose_entry.py). Measured on origin/wip/seed-router @ 00a132cf in a
probe worktree. `probes/er/` holds the probe code; `plain.ts` there is child FA's engine (origin/wip/child-s5s4-plan-first, itself child EY's) with a free
`keep`, `plainK.ts` the same with one winding column per operand. It is no draft of the product's code. `overlay-draft/` is the first draft (the restart and
the vote on thin faces, 88594caf) with its README and review: superseded by J848 and the owner's rule, kept as the record.

## The lines

| line | row | in one sentence | output |
|---|---|---|---|
| 1 | Q222, Q133 A | where the overlay refuses, the region is cut by one exact pass in a new file | DECLARED: refusals become results, nothing else |
| 2 | N-s5c-4 | the register replayed; all 73 `refused` rows now end in a judged result and move to a list that must stay so | none |
| 3 | Q211 | the chain gives a ring: a fixed case; a refusal stays a failure | none |
| 4 | Q212 | the engine's refusals are held to 0 at every seed; the oracles' caps bind on the family's own draw only | none |
| 5 | N-s5c-2 | one sentence in three headers | none |

## The second try, measured

| | today | restart (first draft) | second try |
|---|---|---|---|
| buffer refusals, 12 seeds × 1 000 | 98 | 11 | **0** |
| offsetFace refusals, 12 × 1 000 | 43 | 2 | **0** |
| register rows refused, of 82 | 69 | 16 | **0** |
| the eight refused S6 inputs that give a ring | 0 | 7 | **8** |
| results with an edge under `minEdge` | 0 | 0 | 116 of 141 (accepted by the session) |

A refusal of any overlay in a buffer's tree gives the WHOLE buffer by one pass. With the refused group alone cut exactly, the levels above still attract, and
11 of the 98 results then fell on the attracted side. Cut whole, 140 of the 141 equal both oracles by the strict rule. The one that does not: buffer, seed 11,
case 803, 30 rings to 29 — a shard of 17 cm² with 188 cm of perimeter; every larger ring agrees.

THE ENGINE ALONE, 84 000 cases of the trio (`measured/exact/*-plain.json`): 0 refusals, 0 area failures, no crossing, shared or zero-length edge; 18 058 results
with a short edge; 1 359 face counts that differ. THE SHARD RULE: leave out, on both sides, every face of area ≤ √2 cm × its perimeter — what the
rounding of both sides can close — and 1 348 of the 1 350 boolean ones agree; the last two are a neck under a centimetre that parts one large face in two.

TIME: an S6 perimeter 2 to 80 ms (`s6-rings.txt`: every ring holds the sum check at 5 cm, today's allowance is 104), a trio boolean 0.13 to 0.16 ms, a buffer 2 ms. FA's gridded scans give the same bytes on
all 4 526 regions compared and are slower on the buffers (1.9 s against 0.65 s for 500), level on the perimeters: the sweep over x stays.

## What moves

THE BENCH'S 80 TOWNS (`measured/exact/towns-second-try.txt`): 61 meet no refusal of the overlay; 19 meet one. In 17 of the 19 the rescued call changes no root.
In TWO, relief-3000 22 and 40, it is THE WALL'S REPAIR that is rescued, and the wall, which stands today, would move by up to 12.1 and 14.5 m
(`walls.txt`). So the wall's repair asks for 'overlay' at its six calls (LINE 1 (2b)) and all 80 towns keep every root. No bug or warning changes.

THE Q133 TOWNS' S6 perimeters go from the buffer rung to the overlay rung: integrated 73, 243, 310, 751, 999, relief-60 183 (both), relief-3000 77. Integrated 253, 476 and
edge 3009257304 stay on the buffer rung (B2).

TESTS with the second try on, seed 8611 × 1 000: the refuter ran the item's kernel folder, vertexcontact and part of the testkit folder (green but for the two named vertexcontact tests). The rungs of
q133.test.ts are measured one by one, so its three reds are certain. A run of the whole bands, districts, enceinte, water and testkit folders was still going at the hand-back.

## Callers that read rings without inserting them

In LINE 1's text, one by one. The one that would read a short edge, the wall's repair (`selfTouches`), stays on the overlay.

## Questions

0. **The walls.** You wrote that where a rescued call belongs to the wall's repair there is no wall today. There is one, in both towns. I drafted for "no".
   THE DOOR, for S7 and for M0-c-02 S9 to quote: `buffer(chains, halfWidthCm, joins, ends, { by: 'exact' })`, `booleans(op, a, b, fill, { by: 'exact' })`; `by` is 'overlay' |
   'repair' | 'exact', absent = 'repair'. rungs.ts says 'overlay'. It needs your grant twice: the frozen API gains an optional argument, and rungs.ts is M0-c-02's (six calls).
1. The new file `packages/kernel/src/arr/onePass.ts` must enter M0-a-08's owns (docs/build/M0-work.json), and three scope loans: vertexcontact.test.ts :485 / :523 (M0-a-09), `outputProblems` in packages/testkit/src/invariants/primitives.ts (M0-k-04: the B-FUZZ runner
   goes red on short edges, offsetFace 634 and buffer 815), rungs.ts's six calls (M0-c-02).
2. (Gone: the oracles reach the engine by `by: 'exact'`, through @plat/kernel.)
3. S6 needs nothing of M0-a-09 S22 on the head: only that X(F) may read `cutRegion` later. The two should not both be called `exactRegion`.
4. S6's text for §3.7 is yours; the wrong labels (Q133's B2) stay OPEN until the next round closes them as a class.

## The review

Two refuters. `overlay-draft/review.md` is the first draft's. `review.md` is this one's: 15 changes, all folded in (the B-FUZZ runner, the shard rule, the count of second tries
by class, two equivalent mutants dropped, the bound of the vertexcontact tests, the two straight-vertex rules, the misrounding hand case, insetRing.ts, the evidence files). The
choice at the call (2b) came after it and no refuter has read it.
