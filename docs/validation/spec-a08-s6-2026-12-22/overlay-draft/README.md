# M0-a-08 S6 — what the draft rests on (child ER, 2026-12-22)

The entry is `spec-M0-a-08-S6.json` (made by `round.py` + tools/session/compose_entry.py from `round.json`). Every figure was
measured on origin/wip/seed-router @ 00a132cf in a probe worktree; the probe code is `probes/er/` (`b2probe.ts` and
`worktree.patch` hold the shapes, switched by an environment variable or a global; it is no draft of the product's code).
`review.md` is the refuter's; what became of each point is at the end.

## The lines

| line | row | in one sentence | output |
|---|---|---|---|
| 1 | Q222, Q133 A | an overlay refused at a segment is built again with that segment laid first, at most 4 restarts | DECLARED: refusals become results |
| 2 | Q133 B2 | a thin face's label is voted by the operands' exact winding at 16 points per triangle | DECLARED: slivers change side |
| 3 | N-s5c-4 | the register replayed row by row; rows that commit move to a list that must commit | none |
| 4 | Q211 | the property sets aside only the router's own refusal, counted; its chain is a fixed case and commits | none |
| 5 | Q212 | caps measured on the family's own draw bind on that draw only | none |
| 6 | N-s5c-2 | one sentence in three headers | none |

## Are the rows still real?

All are, on the seed branch. Two corrections to what was written before: at 253 and 476 one of the slivers is `[0,2]`, not `[0,1]`;
and N-s5c-4's count is wrong by identity — two `pending` rows (S3-A-close, S3-B-check) refuse, on the design head and after the router
round, and two `refused` rows had already left (`measured/register-head.json`, `register-router.json`).

## LINE 1 — why the order

The walls that child EV proved impassable (Q222) are not spikes of the input ring: they are two arc segments of the offset curve
that cross at a few degrees (integrated 999: vertices 1987–1988 and 1991–1992 of 3 485), so there is nothing to trim or merge before
the ring is laid. The insertion order decides which segment meets the wedge.

| | refused today | with LINE 1 | with LINES 1 + 2 |
|---|---|---|---|
| buffer, 12 seeds × 1 000 | 98 | 11 | 11, none of them new |
| offsetFace, 12 seeds × 1 000 | 43 | 2 | 2 (one overlay: LINE 2 cannot add one) |
| the eight refused S6 inputs | 8 | 1 (integrated 751, a bridge) | 1 |
| the register's 73 | 67 | — | 16 (14 bridges) |

All 128 rescued trio cases pass both oracles (`measured/sweep/*-jbase.json`, `*-jfin.json`). Laying a collapsed run first after a BRIDGE
refusal was tried too: one more row of 15, 69 s on integrated 751 where it still refuses. Left out; the bridge class is an open row.

## LINE 2 — the shapes compared

WRONG = more than half of the face's area lies on the other side by the operands' exact winding (100 samples per triangle).
"Harm" = right faces turned wrong. `measured/agg-bench.txt` (80 towns), `agg-trio.txt` (4 seeds × 7 operations × 1 000), `named.txt`.

| shape | S6 overlays (26) wrong | other overlays (121 480) wrong / harm | trio wrong / harm | comparisons lost |
|---|---|---|---|---|
| today | 68 | 1 617 / — | 2 801 / — | — |
| one witness, the largest triangle's centroid (findings.md's) | 13 | 271 / 201 | 836 / 457 | **2** |
| one centroid per triangle, majority | 13 | 262 / 192 | 770 / 395 | 0 |
| the same, unanimous | 5 | 160 / 56 | 715 / 172 | 0 |
| four per triangle, unanimous | 20 | 802 / 0 | 1 691 / 0 | 0 |
| sixteen, a quorum of three quarters | 17 | 599 / 0 | 1 232 / 0 | 0 |
| **sixteen, majority** | **4** | **103 / 14** | **255 / 74** | **0** |
| the neighbour's label across the longest side | 130 | 26 219 / 26 093 | 21 085 / 20 309 | 47 |

The bench's row is the vote gated on the Euclidean perimeter; the trio's 255 / 74 is the drafted shape (L1 gate, fixed start; the other
gate gives 246 / 69). Harm is near-half cuts (51 – 59 % on the bench). Cost: 12.8 ms on an S6 overlay of about 5 s, 2.6 % on a buffer.
No shape but the last changed an answer in an overlay where nothing had moved. DISTANCE: the farthest point of a flipped face from the
boundary it had is 60.4 cm over 12 000 buffers, 48.1 cm over 80 towns (median 14 cm; 4 of 1 606 above 36.8 cm). That is above §3.7's
√2 · attractCm for an edge and below §3.6's 2 · √2 · attractCm = 73.5 cm for a routed tip; the traced boundary itself comes NEARER the exact
one in all five named towns (integrated 253: 139.0 → 56.5 cm).

## What moves outside the item

TOWNS (`measured/roots-both.txt`): of the site bench's 80 towns 51 move their root and 29 keep every root. The first stage that moves: S1 23 (water
polygons), S3 15 (the wall trace), S5 6, S6 7 (relief-60 1, 4, 24, 25, 32, 34; relief-3000 8). No bug or warning gained or lost; the 22
overlay refusals met there all commit (21 after one restart, one after two). With LINE 2 alone 49 move (`roots-vote-only.txt`).

THE NAMED TOWNS' RUNGS: integrated 73, 243, 253, 310, 476, 999, relief-60 183 (both configurations), relief-3000 77 and edge 3009257304 go
from the buffer rung to the overlay rung; only integrated 751 stays on the buffer rung.

TESTS outside the owns, both changes on, 89 files + the two bands folders at seed 8611 × 1 000 (`measured/outside/`):
- packages/layout/test/districts/q133.test.ts (M0-e-04): four cases — `:69`, `:73`, `:77` and the list at `:120`, which becomes `[751]`;
- packages/kernel/test/arr/bands/vertexcontact.test.ts `:485`, `:523` (M0-a-09): both assert that the one overlay refuses;
- nothing else but Q152's six. layout/test/enceinte/s5seeds.test.ts fails on the base as well at this strength ('No test found in suite …').
  growth/s5ab/held.test.ts passed my 900 s limit under load (842 s alone on the base); re-run alone with the changes it passes, 7 of 7 (760 s).

## §3.7's text — proposed, the session writes it

After "(… an edge one ring traverses out and back adds 0, so such a spur is never boundary)":
> Attraction can carry one edge across another, and the sliver between them then takes the wrong side from the walk; so where the
> overlay moved anything, a face no wider than a few `attractCm` takes the winding numbers that the operands themselves have over more
> than half of it, read exactly at points spread over the face.

And in the *Decision* paragraph, after "built on the kernel's own arrangement":
> The order in which the overlay lays its segments is the kernel's: input order first and, where a segment then has no lawful route, again
> from nothing with that segment first.

## Not this round's

- The bridge refusals (14 register rows, integrated 751): an OPEN row, owner M0-a-08.
- `tileRings` reads `windingLabels` itself, so B2 stays in it: a seam for M0-a-09 (its labels are per ring, "the first that covers").
- The router's own classes (M0-a-05). Most of the overlay refusals leave its evidence with LINE 1; its own families were not measured here.
- Re-measuring `REFUSAL_MEASURE` (12 seeds × 10⁴): owed if the round has no room; the cap stays, far above the new count.
- The refusal at S5 of relief-3000 seed 32 met on the bench (both before and after): the growth stage's.

## Questions, each with my recommendation

1. **May the restart live in `buildOverlay`, so that `tileRings` gains it too?** Yes: the same defect, only refusals move, J264. The
   alternative is `overlayRegion` alone, and `tileRings` stays as it is until M0-a-09's round.
2. **Two tests of M0-a-09 lose their premise** (kernel/test/arr/bands/vertexcontact.test.ts:485 and :523 assert that the one overlay refuses).
   Bind S6 with them as named reds, and give M0-a-09 S22 the re-statement as a line; its round should not start from a tree without S6.
3. **The distance.** Your brief asks that the region move within §3.7's attraction bound. A flipped face can be wider than 36.8 cm from its
   boundary (4 of 1 606 on the bench). I recommend no narrower gate: such a flip brings the region nearer the exact one, and the trio's
   area bound holds in every case.
4. **M0-a-05's residual round**: re-take its evidence on S6's tree before binding.

## The review

All 18 changes folded in. Point 1: the restart stays in `buildOverlay` and `tileRings` is in the declared shift (question 1). Point 8: the
bench figures are labelled, not re-measured.
