# M0-a-11 S9 — the medial line of a long, narrow water face: what the draft rests on (spec child FC, 2026-12-22)

Measured on 9d94c03d in a worktree of its own: the head's `plat/packages/kernel/src/skeleton` against a prototype of the round
(`evidence/prototype.diff`). Probes: `evidence/probes/`. Fixtures: `faces.json`. The draft: `spec-M0-a-11-s9.json`. The refuter's
three reviews: `review.md` (first form), `review-2.md` (second), `review-3.md` (the final one); what became of them: §8.

## 1. The answer

The rivers fail because the engine's coincidence scale is not a rounding scale: `eps` is 1e-9 of the face's extent, 2e-4 to 6.5e-4 cm on a
town's river, and on a narrow channel events that far apart are different events. One more reading, taken LAST, with `eps` =
1e-7 cm, no millimetre joins and a quarter of the work law kept for it, validates every river. The small faces of Q197 (a) fail for another reason: their
skeleton is right, and the validator's rounding to the millimetre puts a node on the wrong side of an arc it passes. Moving that
node back by millimetres validates them. No tolerance of §3.8, no check of the validator and no work limit changes, and
nothing that validates today moves: the new reading runs only on a would-be downgrade, and the two middle readings, which now leave it a quarter of the law, only stop earlier when they loop (§3).

## 2. Is the row still real? Yes

The 40 known towns were derived through S3 on the head. 39 still lose their river (30 `faces`, 9 `planarity`); the prototype validates all 40.
The fortieth, relief-60 default 203, validates through S4 and is lost from S5 on, which adds bank vertices too; the prototype validates it at every stage.

S1 alone is nearly the failing face, not quite: S3 adds a few bank vertices (689 → 695 on relief-60 coarse 202), and relief-60 coarse 203 fails
only once they are there. So a census of S1's rings slightly undercounts the towns.

The census of rivers alone: 3996 rivers, 302 lost on the head, 0 on the prototype (relief-3000 coarse 1000 seeds, 16 lost; relief-3000 default 998 seeds, 17 lost; relief-60 coarse 999 seeds, 125 lost; relief-60 default 999 seeds, 144 lost). The seeds are in `evidence/rivers-lost-at-head.json`.

## 3. The mechanism of the rivers (`first.mjs`; ten towns traced, all ten the same)

Opposite banks are antiparallel to within the lattice's rounding, so the ridge vertex between them has k = tan(θ/2) of 1 000 to
500 000: that many centimetres along the channel per centimetre of offset time. Where a bank bends, two such vertices reach the
bend a few 1e-4 (at times 1e-5) apart. `eps` joins them into one event, an edge of one bank is lost from the order at the node, and
the wavefront stalls (`pairing`, seen as `faces`) or leaves crossing arcs (`planarity`). A class of its own, (5). Class (4) of
round S7, the fusion harness's river of seed 7, is cured by the same change.

A second cause shows on perturbed rivers only, (6): the 1 mm near-miss rule starts a ridge vertex up to 1 mm off its lines, decimetres
along the channel at k = 800. 2 of 196 perturbed rivers failed for it with the rule kept, 0 of 258 without.

A third cause, found by the census in 1 of its rivers (relief-60 coarse 321), (8): the COALESCING reading does not end. From its 160th event on it resolves one identical event until the whole law is spent (4 036
events), so the last reading, which validates the river, never runs. The middle readings now leave it a quarter of the law's floor. The law does not grow. A run whose events make progress has at most n + 2h − 2 of them, under a quarter, so
only a reading that repeats itself is cut off; the most any reading that ended has used is 0.70 of a quarter, and a face a middle reading validates had spent at most 0.61 of the three.

## 4. The small faces: the grid, not the skeleton

In all 14 faces the head loses in 520 000 stress draws the wavefront ends (`ok`) and a node stands under a millimetre from a long arc;
rounded, it changes sides and its own arc crosses the other. In multi-2#9 both sides of the passage are metres wide, so no joining of
events is right there. Notches aimed at one centre (`conv`) and near-regular stars (`regstar`), the refuter's families, do it with many nodes at once.

The step reads the crossings on the validator's own grid, by the validator's rule (it leaves a collinear overlap at one grid point alone, which the validator fails; no face measured needs that), and moves the nearest end back across, to 1.5 mm. It is tried on the
graph coalesced within 5 mm, then within 1 cm, then on the engine's own. The three fail almost independently: each alone loses about 1 face in 10⁵ of the
hardest families, the three together only faces the grid cannot hold (§7). The furthest move seen in the final form is 0.80 cm; the validator's 1 cm height check judges every one.

## 5. The bars, on the prototype

A face is lost when a use it may run ends in a `validator` downgrade. "Moved" compares whole results by digest.

| set | faces | lost on the head | lost on the prototype | validated results moved |
|---|---|---|---|---|
| rivers after S1, CITY, both reliefs and configurations | 3 996 | 302 | 0 | 0 |
| rivers after S1, 900 ha, three sites, 200 seeds each | 600 | 34 | 0 | 0 |
| perturbed rivers (bank points added or moved by centimetres) | 120 | 92 | 0 | 0 |
| stress draws, corners in 1° – 5° (spine, regions) | 312 000 | 8 | 0 | 0 |
| stress draws, 5.05° – 9° (roof, spine) | 208 000 | 6 | 0 | 0 |
| registered: corpus, §13.1 holed and squares × 3 seeds, face sets 6 000 and 24 000 (all uses) | 38 000 | 0 | 0 | 0 |
| the refuter's `comb`, final form | 49 327 | 530 | 0 | 0 |
| the refuter's `conv`, final form | 168 764 | 9135 | 3 | 0 |
| the refuter's `conv20`, final form | 22 178 | 4710 | 0 | 0 |
| the refuter's `convisl`, final form | 87 730 | 752 | 1 | 0 |
| the refuter's `multi2`, final form | 107 937 | 229 | 0 | 0 |
| the refuter's `regstar`, final form | 83 584 | 8043 | 0 | 0 |
| the refuter's `wide`, final form | 174 106 | 85 | 0 | 0 |
| the refuter's `channel` | 5 031 | 9 | 0 | 0 |
| the refuter's `close` | 14 192 | 18 | 0 | 0 |
| the refuter's `grid` | 59 889 | 0 | 0 | 0 |
| the refuter's `islands` | 12 098 | 14 | 0 | 0 |
| the refuter's `opp` | 322 437 | 2 | 0 | 0 |
| the refuter's `square` | 147 097 | 2 | 0 | 0 |
| the refuter's `straight` | 16 683 | 94 | 0 | 0 |
| the refuter's `taper` | 5 242 | 184 | 0 | 0 |
| the refuter's `tee` | 263 479 | 3 | 0 | 0 |

- The refuter's families are counted on fresh seeds on the final form (the rows so marked) or on its second form (the rest; every face rescued there was run again on the final form). Both were counted before the law's share was added, which can only touch a face whose middle reading loops; the rivers, the stress draws and the registered families were counted, or counted again, on the complete prototype. Every face still lost is
  a ring whose own vertex passes 0.4 to 1.0 mm from another of its edges: the limit of §7.
- `contract.*` refusals are equal before and after everywhere; no `E_WORK_LIMIT`; the worst share of the law over four readings 0.65, and 0.92 on the river whose coalescing reading loops (`share.mjs`).
- The last reading ALONE, with no earlier one before it, loses 0 of 60 597 faces (stress 49 471, corpus 2 000, §13.1's 2 000, face set
  5 999, 1 086 exactly symmetric shapes from 10 m to 70 km, S7's 41). What reaches it is one river in thirteen and one stress draw in 37 000.
- RIGHT, not only valid: 12 161 rescued faces of the final form against the refuter's own 60-digit skeleton: 0 differ by more than 3 cm in the arcs common to any pair of
  faces (worst 1.41 cm, the size coalescing makes); 4 617 more on the second form, 0 (`evidence/compared-60-digit.log`).
- A few validated graphs still show two arcs crossing up to about 1 cm from their ends in plain doubles (the refuter: 9 of 4 484 on the second form), mostly made by the 1 cm coalescing: Q197 (d)'s class, the
  validator's own millimetre. None of the 34 fixtures is one.
- Time: an unchanged face runs the same code. A river that was lost pays one reading more.
- The item's own tests on the prototype: 151 of 159 green; the eight red are the reading counts (two tests), the third reading's law (two) and the four `reported` faces, which now validate.

Mutants (`evidence/mutants-*.log`), faces lost of those the head loses:

| without | lost | a face that needs it |
|---|---|---|
| the fine scale | 80 of 93 perturbed rivers | relief-3000 coarse 273 |
| the near miss off | 7 | relief-3000 coarse 285~1.29, conv-2#4008 |
| the fold rule | 10 of S7's 41, the reading alone | spike-2#1510 |
| the step | 14 of 14, 271 of 271, 20 of 20 | all |
| the 5 mm try / the 1 cm try / the engine's | 2 / 1 / 2 of 23 480 | conv-2#19642 / regstar-16920#8774 / conv-23725#33735 |
| 1.5 mm (0.5 instead) | 17 | multi-1#1383 |
| the nearest end; the other end's side | 167; 122 | regstar-1#2456 |
| the validator's touch rule | 1 | multi2-12120#1880 |
| more than one sweep | 3 | regstar-2#12287 |
| the law's share | 1 river of the census | relief-60 coarse 321 |
| 64 sweeps (8), the 2^40 scale | 0 through the service; seen on one graph alone | regstar-16920#2928; conv-2#25861 |

Two survive: `eps` = 1e-5 cm for 1e-7 (taken as nearer the rounding), and dropping a graph on which the step has nothing to do.

## 6. The parent's three checks

- (a) PLACE. The engine reads every face relative to its own bounding-box corner (`skeleton.ts`: `xs[i] = p.x - ox`), so the largest coordinate it can
  see is 2^24 cm, where a double's step is 3.7e-9 cm: 1e-7 is 27 steps. Measured on 24 known rivers, the 14 stress faces and 9 `regstar` faces (`moves.mjs`; 271 `conv` faces on the second form): at the origin,
  40 km away and at the lattice's far corner the same arcs, faces, edges and events, nodes within 1e-9 cm or so; mirrored and turned a quarter, all validate.
- (b) ORDER. Started at another vertex, or reversed: the same graph byte for byte on all of them (§3.8's canonical start, `prepare.ts`).
- (c) CONSUMERS. The premise does not hold on this tree: S1's river code does NOT read the medial line. No file of `packages/{site,layout,model,tables}/src` calls the skeleton;
  outside the kernel only testkit and the bench's corpus receipts do. So no town's arena, model or stage digest should move. What moves is the corpus count
  of each lost river in M0-e-06's records and summary (stale already, J772 (7)) and M0-c-06's for its river fixture. The seeds are listed as §2 says.

## 7. What was not measured, and the limit

- District faces of full CITY derivations were not re-derived. By §3's counting they cannot move; LINE 3 (6) asks the builder to measure them.
- Rivers with S3's additions: the 40 known towns only (S3 takes about 40 s a town). The perturbed set stands in for more.
- The other test trees were searched for pins on a validator failure (none), not run.
- LIMIT: a ring whose own parts pass within about a millimetre leaves a corridor the millimetre grid cannot hold. §3.6 keeps an arena's vertices at least
  `attractCm` (26 cm) from other edges, so no arena face is one; a hand-made ring keeps its typed downgrade. That nothing ELSE
  is ever lost is measured, not proved: of 693 626 fresh faces the only 4 lost are of this kind.
- Four rivers of the census are refused by the contract (`sharpCorner`), on the head and the prototype alike: relief-60 coarse 412 and 708, default 126 and 708, each at the arena's edge (x = −400 000), where a bank meets
  the frame under 1°. Not this class, not this round's.
- MET, ANOTHER ITEM'S: 4 of the 4 000 towns have no river at all: S1 ends in an `E_INVARIANT` bug entry (relief-60 coarse 411, default 719; relief-3000 default 317, 980). Not traced here.
- Tried and left out: merging the arcs of a sliver (cannot cure multi-2#9); pushing every near node off every near arc (the first form; lost 271 `conv` faces); the step on the 1 cm and
  engine graphs with 8 sweeps and a touch rule of its own (the second form; lost 7 stars); on the 5 mm graph alone (10 of 604 000).
  Double-double, sub-skeletons, wider clusters and tolerances along a vertex's travel were not needed and not tried.

## 8. The reviews, folded

First: findings 1 to 3 and 5 to 9 are taken (the step rebuilt; the "earlier reading" mutant told as it is; seed 7's pin reads the reading directly; the test files and keys named; the constant's ground corrected; the new
families in LINE 3); 4 and 10 to 12 are answered in §9, §5 and LINE 2. Second: 1 (7 stars lost) is cured, not only allowed for; 2 to 4 (what an end is, the tie, exact orientation) are in LINE 2's text; 5, 7 and 8 are in §5, §4 and the
prototype; 6 is in the sentence below. Third, on the final form: no code change asked; 1 to 7 are taken in the text. Its note: the mutant folders
were cut before the law's share was added, so they say nothing on relief-60 coarse 321, which has a mutant of its own (`nocap`).

## 9. The one question left for the parent

**§3.8's sentence has changed since you accepted it (19:51Z), because the step has.** The accepted text said a node within 1.5 mm of an arc is moved to 1.5 mm on its own arcs'
side; that promised a distance and a side the step could not always keep. As §3.8 stands: "Events closer than 1 mm in offset time and 1 cm in position are coalesced into
one multi-edge event; ties are broken by the input vertex's index in the ring, canonicalised to start at its lowest-leftmost vertex." PROPOSED, added after it:

> A ring set for which that reading gives no validated graph is read a last time, under a quarter of the work limit's floor kept for it, with only coincident events joined and the coalescing acting
> on the finished graph alone; where that graph, coalesced within 1 cm or less, crosses itself on the validator's millimetre grid, the nearest interior node is moved back across, to 1.5 mm, where that
> can be done in a bounded number of sweeps. No arc or face label is changed by the move, and the validator, unchanged, judges the result.

It admits graphs whose events within 1 mm and 1 cm stay apart and whose nodes stand up to a centimetre from their exact place; all four checks hold on them unchanged, and none of the 12 161
compared is a wrong skeleton. RECOMMENDATION: accept in place of the earlier text.

Settled by the parent: Q197 (d) is closed as §3.8's own millimetre; N-s8c-1 rides in LINE 3.
