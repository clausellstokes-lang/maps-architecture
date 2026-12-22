# M0-a-11 S9 — the medial line of a long, narrow water face: what the draft rests on (spec child FC, 2026-12-22)

Measured on 9d94c03d in a worktree of its own (`plat/packages/kernel/src/skeleton` against a prototype of the round,
`evidence/prototype.diff`). Probes: `evidence/probes/`. Fixtures: `faces.json`. The draft: `spec-M0-a-11-s9.json`.

## 1. The answer

The rivers fail because the engine's coincidence scale is not a rounding scale. `eps` is 1e-9 of the face's extent, 2e-4 to
6.5e-4 cm on a town's river, and on a narrow channel events that far apart are different events. One more reading, taken last,
with `eps` = 1e-7 cm and no millimetre joins, validates every river. The small stress faces of Q197 (a) fail for another
reason: their skeleton is right, and the validator's rounding to the millimetre puts a node on the wrong side of an arc it
passes. Moving such a node to 1.5 mm from the arc validates every one of them. Neither cure changes the validator, the work law
or either tolerance of §3.8.

## 2. Is the row still real? Yes

@@KNOWN@@

S1 alone is not quite the failing face. S3 adds bank vertices (689 → 695 on relief-60 coarse 202) and relief-60 coarse 203
fails only once they are there. The later stages do not change the ring (checked on relief-60 coarse 202, S3 to the end).

## 3. The mechanism of the rivers (`first.mjs`: the first event where the two scales part; ten towns traced)

Opposite banks are antiparallel to within the lattice's rounding, so the ridge vertex between them has k = tan(θ/2) of 1 000 to
500 000: that many centimetres along the channel per centimetre of offset time. Where a bank bends, two such vertices reach the bend a few
1e-4 (at times 1e-5) apart. `eps` joins them into one event, an edge of one bank is lost from the order at the node, and the
wavefront stalls (`pairing`, seen as `faces`) or leaves crossing arcs (`planarity`). All ten show it. It is a class of its own, (5); class (4) of
round S7 (the fusion harness's river, seed 7) is cured by the same change.

A second cause appears on perturbed rivers only, (6): the 1 mm near-miss rule starts a ridge vertex up to 1 mm off its lines,
which at k = 800 is decimetres along the channel. 2 of 196 perturbed rivers fail for it when the last reading keeps the rule, 0 of 258 without.

## 4. The stress faces: the grid, not the skeleton

In all 14 faces the head loses in 520 000 draws the wavefront ends (`ok`) and one node stands under a millimetre from a long arc.
Rounded to the millimetre it changes sides, and its arcs cross the passing arc. In multi-2#9 both sides of the passage are
metres wide, so no joining of events is right there. The clearing pass moves the node square to the arc, to 1.5 mm; the
furthest move over the 14 is 1.47 mm. The side is read from the node's neighbours: a coalesced node can lie up to 0.8 mm across.

## 5. The bars, on the prototype

| set | faces | head: lost to the validator | prototype | validated results moved |
|---|---|---|---|---|
@@TABLE@@

- `contract.*` refusals are equal before and after everywhere; no `E_WORK_LIMIT`; no output re-validates false.
- The fine reading ALONE, no earlier reading before it, plus the clearing: 0 lost of 60 597 faces (stress 49 471, corpus 2 000,
  §13.1's fixtures 2 000, face set 5 999, and 1 086 symmetric shapes and channels from 10 m to 70 km, 41 of S7's class).
  So the margin is wide: what reaches it is already one face in nine rivers, one in 37 000 stress draws.
- The work law: the worst share spent by four readings is 0.65 (a perturbed river).
- Time: an unchanged face costs the same (the same code runs); a rescued river pays one reading more, about a quarter
  to a third of its call.
- The item's own tests on the prototype: 153 of 159 green. The six red are the counts of readings (3 → 4, two tests) and the four
  `reported` faces, which now validate. No other test tree pins a natural validator failure (testkit's ladder row names the hook).

Mutants (`evidence/mutants-*.log`): each part of the cure is needed by a named face — the scale (80 of 93 river faces lost
without it), the near miss (285~1.29; relief-60 seed 3 #9 read alone), the fold rule (10 faces of S7's class read
alone), the clearing (14 of 14), its 1.5 mm (3 of 14 lost at 0.5), the neighbour's side (corpus 194, 1144; star-2#1906 read alone).

## 6. What was tried and left out

- `eps` = 1e-5 cm: cures the same faces. 1e-7 is taken because it is nearer the rounding and nothing measured needs more.
- Merging the two arcs of a sub-millimetre sliver instead of moving the node: cures three of the four reported faces, not multi-2#9.
- Double-double, sub-skeletons, wider clusters, tolerances read along a vertex's travel: not needed.
- A cap or repeat on the clearing: one pass gives the same outcome as four on every set.

## 7. What was NOT measured, and the known limit

- The full CITY derivations' district faces (S7's families of 1 453 faces) were not re-derived: the earlier readings' code
  is unchanged, so they cannot move, and LINE 3 (5) asks the builder for them.
- Rivers with S3's additions are measured on the 40 known towns only; S3 takes about 40 s a town. The perturbed set stands in for more.
- LIMIT: a ring whose own non-adjacent parts pass within about 1.5 mm leaves a corridor the millimetre grid cannot hold,
  so no graph there can pass the validator. §3.6 keeps an arena's vertices at least `attractCm` (26 cm) from other
  edges, so no arena face is one; an API caller's hand-made ring can be, and keeps its typed downgrade.

## 8. Questions for the parent

1. **§3.8's text.** No tolerance changes. The sentence as it stands: "Events closer than 1 mm in offset time and 1 cm in
   position are coalesced into one multi-edge event; ties are broken by the input vertex's index in the ring, canonicalised to start at its
   lowest-leftmost vertex." PROPOSED, added after it: "A ring set for which that reading gives no validated graph is read a last time
   with only coincident events joined, the coalescing acting on the finished graph alone; a node of that graph standing within 1.5 mm of an
   arc it does not end is moved to 1.5 mm from it, on its own arcs' side, because the validator's millimetre grid cannot tell the side any
   closer." It admits graphs refused before whose events within 1 mm and 1 cm stay apart; they pass all four checks,
   unchanged. RECOMMENDATION: accept; the session writes it with the landing.
2. **Q197 (d).** multi-1#563 VALIDATES today with two arcs crossing by a double reading. The clearing would make it
   clean, but only by moving a validated output. RECOMMENDATION: close it as §3.8's own millimetre; not in this round.
3. **N-s8c-1** rides in LINE 3 (one word).
