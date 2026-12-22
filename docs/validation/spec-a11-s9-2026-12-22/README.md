# M0-a-11 S9 — the medial line of a long, narrow water face: what the draft rests on (spec child FC, 2026-12-22)

Measured on 9d94c03d in a worktree of its own: the head's `plat/packages/kernel/src/skeleton` against a prototype of the round
(`evidence/prototype.diff`). Probes: `evidence/probes/`. Fixtures: `faces.json`. The draft: `spec-M0-a-11-s9.json`. The refuter's
review of the first form: `review.md`; what became of it: §8.

## 1. The answer

The rivers fail because the engine's coincidence scale is not a rounding scale: `eps` is 1e-9 of the face's extent, 2e-4 to 6.5e-4 cm on a
town's river, and on a narrow channel events that far apart are different events. One more reading, taken LAST, with `eps` =
1e-7 cm and no millimetre joins, validates every river. The small faces of Q197 (a) fail for another reason: their
skeleton is right, and the validator's rounding to the millimetre puts a node on the wrong side of an arc it passes. Moving that
node back by millimetres validates them. No tolerance of §3.8, no check of the validator and no work law changes, and
nothing that validates today can move, because the new reading runs only on a would-be downgrade.

## 2. Is the row still real? Yes

The 40 known towns were derived through S3 on the head. 39 still lose their river (30 `faces`, 9 `planarity`); the prototype validates all 40.
@203

S1 alone is nearly the failing face, not quite: S3 adds a few bank vertices (689 → 695 on relief-60 coarse 202), and relief-60 coarse 203 fails
only once they are there. On relief-60 coarse 202 no later stage changes the ring.

The census of rivers alone: 1200 rivers, 102 lost on the head, 0 on the prototype (relief-3000 coarse 300 seeds, 9 lost; relief-3000 default 300 seeds, 6 lost; relief-60 coarse 300 seeds, 43 lost; relief-60 default 300 seeds, 44 lost). The seeds are in `evidence/rivers-lost-at-head.json`.

## 3. The mechanism of the rivers (`first.mjs`; ten towns traced, all ten the same)

Opposite banks are antiparallel to within the lattice's rounding, so the ridge vertex between them has k = tan(θ/2) of 1 000 to
500 000: that many centimetres along the channel per centimetre of offset time. Where a bank bends, two such vertices reach the
bend a few 1e-4 (at times 1e-5) apart. `eps` joins them into one event, an edge of one bank is lost from the order at the node, and
the wavefront stalls (`pairing`, seen as `faces`) or leaves crossing arcs (`planarity`). A class of its own, (5). Class (4) of
round S7, the fusion harness's river of seed 7, is cured by the same change.

A second cause shows on perturbed rivers only, (6): the 1 mm near-miss rule starts a ridge vertex up to 1 mm off its lines, decimetres
along the channel at k = 800. 2 of 196 perturbed rivers failed for it with the rule kept, 0 of 258 without.

## 4. The small faces: the grid, not the skeleton

In all 14 faces the head loses in 520 000 stress draws the wavefront ends (`ok`) and a node stands under a millimetre from a long arc;
rounded, it changes sides and its own arc crosses the other. In multi-2#9 both sides of the passage are metres wide, so no joining of
events is right there. Notches aimed at one centre (the refuter's family `conv`) do it with many nodes at once. The step reads the crossings
on the validator's own grid and moves the nearest end back across, to 1.5 mm. The furthest move seen is 0.88 cm, on a `conv` face;
on the stress faces 1.5 mm. The validator's 1 cm height check judges every one.

## 5. The bars, on the prototype

A face is lost when a use it may run ends in a `validator` downgrade. "Moved" compares whole results by digest.

| set | faces | lost on the head | lost on the prototype | validated results moved |
|---|---|---|---|---|
| rivers after S1, CITY, both reliefs and configurations | 1 200 | 102 | 0 | 0 |
| rivers after S1, 900 ha, three sites, 200 seeds each | 600 | 34 | 0 | 0 |
| perturbed rivers (bank points added or moved by centimetres) | 120 | 92 | 0 | 0 |
| stress draws, corners in 1° – 5° (spine, regions) | 312 000 | 8 | 0 | 0 |
| stress draws, 5.05° – 9° (roof, spine) | 156 000 | 3 | 0 | 0 |
| registered: corpus, §13.1 holed and squares × 3 seeds, face sets 6 000 and 24 000 (all uses) | 38 000 | 0 | 0 | 0 |
| the refuter's family `channel`, fresh seeds | 5 031 | 9 | 0 | 0 |
| the refuter's family `close`, fresh seeds | 14 192 | 18 | 0 | 0 |
| the refuter's family `comb`, fresh seeds | 38 788 | 390 | 0 | 0 |
| the refuter's family `conv`, fresh seeds | 137 125 | 7502 | 1 | 0 |
| the refuter's family `grid`, fresh seeds | 59 889 | 0 | 0 | 0 |
| the refuter's family `islands`, fresh seeds | 12 098 | 14 | 0 | 0 |
| the refuter's family `multi2`, fresh seeds | 84 348 | 168 | 1 | 0 |
| the refuter's family `opp`, fresh seeds | 322 437 | 2 | 0 | 0 |
| the refuter's family `square`, fresh seeds | 147 097 | 2 | 0 | 0 |
| the refuter's family `straight`, fresh seeds | 16 683 | 94 | 0 | 0 |
| the refuter's family `taper`, fresh seeds | 5 242 | 184 | 0 | 0 |
| the refuter's family `tee`, fresh seeds | 263 479 | 3 | 0 | 0 |
| the refuter's family `wide`, fresh seeds | 126 133 | 54 | 0 | 0 |

- The two faces still lost (`conv`, `multi2`) are rings whose own vertex passes 0.8 and 1.0 mm from another of their edges: the known limit of §7.
- `contract.*` refusals are equal before and after everywhere; no `E_WORK_LIMIT`; the worst share of the law over four readings 0.65.
- The last reading ALONE, with no earlier one before it, loses 0 of 60 597 faces (stress 49 471, corpus 2 000, §13.1's 2 000, face set
  5 999, 1 086 exactly symmetric shapes from 10 m to 70 km, S7's 41). What reaches it is one river in twelve and one stress draw in 37 000.
- RIGHT, not only valid: 1 888 rescued faces (1 715 converging, 172 combs, 1 channel) against the refuter's own 60-digit skeleton: 0 differ
  by more than 3 cm in any pair of faces' common arcs (worst 1.43 cm, the size coalescing makes). The refuter compared more on the first form (review.md).
- Time: an unchanged face runs the same code. A river that was lost pays one reading more.
- The item's own tests on the prototype: 153 of 159 green; the six red are the reading counts (two tests) and the four `reported` faces, which now validate.

Mutants (`evidence/mutants-*.log`): the scale (80 of 93 river faces lost without it); the near miss (285~1.29, 6 `conv` faces); the fold
rule (10 faces of S7's class, read alone); the step (14 of 14 and 271 of 271); its 1.5 mm (3 and 35 lost at 0.5); the nearest end (14 and 205); the other
end's side (168); both graphs tried (12 and 2). The 8 sweeps and the 2^40 scale show only when the step is called on one graph (`rounds.mjs`).
`eps` = 1e-5 cm survives everything: 1e-7 is taken as nearer the rounding.

## 6. The parent's three checks

- (a) PLACE. The engine reads every face relative to its own bounding-box corner (`skeleton.ts`: `xs[i] = p.x - ox`), so the largest coordinate it can
  see is 2^24 cm, where a double's step is 3.7e-9 cm: 1e-7 is 27 steps. Measured on 24 known rivers, the 14 stress and 271 `conv` faces (`moves.mjs`): at the origin,
  40 km away and at the lattice's far corner the same arcs, faces, edges and events, nodes within 1e-9 cm; mirrored and turned a quarter, all validate.
- (b) ORDER. Started at another vertex, or reversed: the same graph byte for byte on all of them (§3.8's canonical start, `prepare.ts`).
- (c) CONSUMERS. The premise does not hold on this tree: S1's river code does NOT read the medial line. No file of `packages/{site,layout,model,tables}/src` calls the skeleton;
  outside the kernel only testkit and the bench's corpus receipts do. So no town's arena, model or stage digest should move. What moves is the corpus count
  of each lost river in M0-e-06's records and summary (stale already, J772 (7)) and M0-c-06's for its river fixture. The seeds are listed as §2 says.

## 7. What was not measured, and the limit

- District faces of full CITY derivations were not re-derived. The earlier readings' code is unchanged, so they cannot move; LINE 3 (6) asks the builder for them.
- Rivers with S3's additions: the 40 known towns only (S3 takes about 40 s a town). The perturbed set stands in for more.
- The other test trees were searched for pins on a validator failure (none), not run.
- LIMIT: a ring whose own parts pass within about 1.5 mm leaves a corridor the millimetre grid cannot hold. §3.6 keeps an arena's vertices at least
  `attractCm` (26 cm) from other edges, so no arena face is one; a hand-made ring keeps its typed downgrade.
- One river of the census is refused by the contract (`sharpCorner`), on the head and the prototype alike: not this class, not this round's.
- Tried and left out: merging the arcs of a sliver (cannot cure multi-2#9); pushing every near node off every near arc (the first form; lost 271 `conv` faces).
  Double-double, sub-skeletons, wider clusters and tolerances along a vertex's travel were not needed and not tried.

## 8. The review, folded

Findings 1 to 3 and 5 to 9 are taken: the step was rebuilt (1, 2, 6), the "earlier reading" mutant is described as it is (3), the seed 7 pin reads the reading directly (5), the test
files and keys are named (7), the constant's ground is corrected (8), `conv`, `comb` and `channel` join LINE 3 (9). 4 changes the proposed sentence, below. 10 to 12 are answered in §5 and in LINE 2.

## 9. The one question left for the parent

**§3.8's sentence has changed since you accepted it (19:51Z), because the step has.** The accepted text said a node within 1.5 mm of an arc is moved to 1.5 mm on its own arcs'
side; that promised a distance and a side the step could not always keep. As §3.8 stands: "Events closer than 1 mm in offset time and 1 cm in position are coalesced into
one multi-edge event; ties are broken by the input vertex's index in the ring, canonicalised to start at its lowest-leftmost vertex." PROPOSED, added after it:

> A ring set for which that reading gives no validated graph is read a last time with only coincident events joined, the coalescing acting on the finished
> graph alone; where that graph crosses itself only once its nodes are rounded to the validator's millimetre, the crossing is undone by moving the nearest interior node back across,
> to 1.5 mm, in at most 8 sweeps. No arc or face changes, and the validator, unchanged, judges the result.

It admits graphs whose events within 1 mm and 1 cm stay apart and whose nodes stand up to a centimetre from their exact place; all four checks hold on them unchanged, and none of the 1 888
compared is a wrong skeleton. RECOMMENDATION: accept in place of the earlier text.

Settled by the parent: Q197 (d) is closed as §3.8's own millimetre; N-s8c-1 rides in LINE 3.
