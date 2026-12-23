# Review of the M0-a-08 S7 draft (the refuter, 2026-12-23)

Judged: `spec-M0-a-08-S7.json` as it stood at 00:18. While I read, `round.py` was revised (daa4ea9b); the entry was not. Where the revision
already answers a change, the change says so. Trees: origin/wip/seed-router @ 00a132cf in ref-wt; kerb.ts and its tests on wip/child-a09s22.
"With the engine in place" means: `plain.ts` / `plainK.ts` put under `overlayRegion`, `unionParts` and `tileRings` in ref-wt, the item's
tests run at PLAT_FUZZ_RUNS=100. That is the prototype, not the product's code. ref-wt is restored.

## Changes

**1. LINE 3 — the crossing check becomes weaker, and the line calls it NO-SHIFT.**
Evidence: S22's checks run through `check` (packages/kernel/src/tx/state.ts:198, "throws in every build"). `exactRead` turns them into a typed
E_INVARIANT (kerb.ts:2289 – 2307, 2326 on the branch). The line puts the check "behind the same debug switch the kernel's other post-conditions
use". That switch is `DEBUG_BUILD` (invariants/debug.ts), which a production bundle sets to false. A crossing left over would then be traced
into a wrong region with no refusal, where S22 refuses.
Change: the check runs in every build, as today. If its cost is the reason, give the measured cost and declare the loss as a contract change
for the session to rule; it is not NO-SHIFT.

**2. LINE 3 — the engine lacks more than "two things", and its failures would escape the exact read.**
Evidence: `exactRegion` also has (i) up to four repeats of the snap-rounding pass while rounded pieces still cross (kerb.ts:3404 – 3411);
(ii) bounds on the face-cycle and boundary walks (3270, 3297, 3301), where the prototype has bare `while` loops; (iii) snap's range check on a
crossing (2992); (iv) `unspiked` (3312), which S6's list of steps (a) – (f) does not name. `exactTyped` catches only an Error whose text is
`tx: ` + one of the six EXACT_REFUSALS; any other text is re-thrown out of `exactRead`. S6 gives `cutRegion` ring sets as its result, no
KernelResult, so nobody has said who makes S7 LINE 1 (d)'s "E_INVARIANT".
Change: list all of these with their fate. Say in LINE 1 how the engine reports its own defect (a throw with listed texts, or a result) and who
turns it into E_INVARIANT for `booleans`, `buffer`, `offsetFace`, `insetRing`, `tileRings` and `exactRead`; none of them may throw. Keep the
walks' bounds. `unspiked` can go: it changed 0 of 391 415 rings in my fuzz; say it is dropped, with that reason.

**3. LINE 3 — the planted crossing cannot be written as described.**
Evidence: exactread.test.ts:145 – 177 withholds one chosen crossing from the hot cells and expects exactly 10 refusals. "A mock of the engine's
rounding" does not reach it: by S6 (b) a crossing is rounded in doubles and only a near-half goes to the exact quotient, so a mock of
`roundQuotientHalfAway` is not called for the crossing; a rounding function inside onePass.ts is called inside its own module, where `vi.mock`
does not act; and a rounding must return some point, it cannot withhold one. The same file (:179) counts seven `check(… 'exactRegion: …')`
calls in kerb.ts's SOURCE and compares them with EXACT_REFUSALS: red once the section goes.
Change: name a seam that works (the crossing collector, or the planarity check over a given list of pieces, in a module of its own or as a
file-level export of onePass.ts tested directly), and re-state both pins of exactread.test.ts, the count of 10 and the source scan.

**4. LINE 3 — the loan and the list of users are too small.**
Evidence: outside the section named in the loan, the change needs kerb.ts:2289 – 2326 (`EXACT_REFUSALS`, `exactTyped`, `exactRead`'s `withheld`),
the callers at 3527 and 3552, and the module comment (2854 – 2916). `exactRegion` is imported by six test files of bands/ on the branch:
derived.test.ts, exactread.test.ts, observer.test.ts, observer.ts, relation.ts, thin.ts; derived.test.ts:1309 – 1335 also pins
`roundQuotientHalfAway` by import. The other helpers (`exactPieces`, `exactProperCross`, `exactBoxPairs`, `exactPointKey`, …) have no user
outside the section.
Change: widen the loan to those places. Either keep `exactRegion(rings, parts)` as the thin wrapper that holds the verbatim case (then the six
files stay as they are), or lend the six files. Name the home of `roundQuotientHalfAway` and what derived.test.ts imports.

**5. LINE 5 — at every seed but one the face count stops guarding, and the draft does not say so.**
Evidence: today `verdict` asserts "every judged case passes" at every seed, and a differing face count of an unattracted case is a failure
(support.ts, `judge` and `verdict`; compare.ts, `failures.push('faces')`). The line asserts the count "on the family's own draw, reported at
other seeds". The area bound does not replace it: it is the WHOLE result's perimeter × 1 cm. I dropped from the exact result the smallest face
above the shard limit in the first 1 500 cases of each boolean family. In 145 of the 2 125 results with two such faces or more the area check
still passed (difference 26 of 103, xor 72 of 1 118, union 34 of 868, intersection 13 of 36), the largest lost face 33 m². At a replay seed such
a loss would be a line in the log.
Change: assert at every seed. For every face above the shard limit, on either side, the part of it outside the other side's region is at most
that face's own perimeter × 1 cm. A neck that parts one face passes this, a lost or invented face fails it. The equal count may then stay an
assertion on the family's own draw. Pin: a dropped face of some 30 m² in a large result, at another seed, red.

**6. LINE 5 — the shard rule alone fails; its order with the two rules in force is missing.**
Evidence: 10⁴ cases of each boolean family at its own seed (1687073738, 1396134398, 97611058, 282201358), the engine against clipper2. The shard
rule on the plain rings leaves 427 cases unequal (difference 143, xor 208, union 6, intersection 70): mostly faces that touch at a point, which
the two sides write as one ring or as two. After `judge`'s two present steps (the oracle's rings snap-rounded, C-0196 (7); faces touching at a
point counted as one, C-0206 (8)) 803 of the 4 419 differing counts are left, and the shard rule settles all 803 — two of them, in union, only
against the SNAP-ROUNDED oracle rings. The 1 350 cases of the evidence are what those two steps had already left over.
Change: write the order: plain count, snap-rounded, touch-merged, then the shard rule against the oracle's rings or their snap-rounded form.
Define a face's area and perimeter (outer ring less its holes; all its rings), else an annulus a few millimetres wide counts as a large face.

**7. LINE 5 — the B-FUZZ runner needs more than `outputProblems`, and that function serves `kerb` too.**
Evidence: primitives.ts:208 is called at 558 (offsetFace), 584 (insetRing), 606 (KERB), 1076, 1114 and 1134. `kerb`'s rings come from the
dry-run's insertions and hold `minEdge` today; dropping the rule in the function drops it for kerb unsaid. The runner's own comparison `judged`
(1012) compares plain face counts: with the engine in place `tileRings` is red within 100 cases ("ring 1: clipper2: unattracted faces (Δ 58.0
cm², bound 12165.6)"). Red in that run: primitives.test.ts (booleans, buffer, offsetFace, tileRings), deferred.test.ts (one), judges.test.ts
(offsetFace, tileRings), planted.test.ts (the negative control). All green on today's overlay in the same run.
Change: the loan covers `outputProblems` (the rule lifted for the arrangement's five primitives, KEPT for `kerb`) and `judged` (change 6's
order). Name the four test files as the check. constructive.ts:1651 calls `compareSplit` with the plain count as well: lend it or say why not.

**8. LINE 2 — tests that go red or stop compiling are not listed.**
Evidence, by grep and by the run with the engine in place:
(a) `replayTile` is used by bands/register.test.ts:119, :135 and bands/bfuzz.test.ts:290; deleting it breaks both. Its only callee
`replayOverlay` (replay.ts:134) then has no user.
(b) booleans-buffers/inset-bisection.test.ts mocks `overlayRegion` of winding.js (:24) to plant a refused trial (KI-7): the whole file.
(c) Red by result, of the item's own: booleans.test.ts 'an empty result attraction made carries the move'; buffer.test.ts 'a part the first union
level would leave alone …: a 3 cm buffer collapses to empty'; offset-inset.test.ts 'an inset the half-planes leave thinner than attraction keeps
is collapsed'; in testkit pins.test.ts (N-38's face, the seven-chain ring, C-0206 (8)'s union) and guard.test.ts ('the judge reads an empty
result's warnings'). LINE 5 names support.ts and harness.test.ts alone.
(d) booleans.test.ts:168 'the winding labels', :220 'the kept boundary's trace helpers': the first goes, the second stays.
Change: list them with their fate; lend register.test.ts and bfuzz.test.ts, where a refusal of `tileRings` other than `overlap` becomes a failure.

**9. LINE 1 (e) — `insetRing`'s answers change near the inradius, undeclared.**
Evidence: a 20 m × 10 m face: today collapsed at 488 cm with `lastCm` 486; with the engine an inset at 488, 495 and 499 (a ring 2 cm wide),
collapsed at 500 with `lastCm` 499. Likewise a 3 cm buffer and a triangle 1 cm high, `empty` today, are rings.
Change: declare it. No product caller reads `insetRing`, so no map moves. Pin `lastCm` 499 on that face.

**10. LINE 1 (d) — the range check has no home.**
Evidence: E_OUT_OF_RANGE for the operands is raised in `buildOverlay` alone (winding.ts:124, `offLattice`), which LINE 2 deletes. S6's text of
`cutRegion` has no such check, nor has `exactRegion`. `tileRings`' header promises it too.
Change: say where it lives (one place, before the engine, for `booleans`, `offsetFace`, `insetRing`, `buffer`, `tileRings`), and pin NaN, a
fraction and 2²³ through each door.

**11. LINE 1 — a golden outside the item moves and is not named.**
Evidence: with the engine in place packages/layout/test/districts/collinear.test.ts, seed 1165799859, is red: digest 6455a8e440db8202 expected,
2420422761a4cc91 got. In q133.test.ts not only the list of buffered seeds changes: the cases 'A and B2 …' and 'x-06's self-touching plant …' and
the fixture's `rung` fields assert the buffer rung, and that plant now stands on the overlay rung.
Change: name collinear.test.ts beside q133.test.ts, as a loan or as a named red, and the four places in q133.test.ts.

**12. LINES 1 and 2 — the public list lives in a file no loan names.**
Evidence: api-surface.test.ts reads the names and their counts from packages/kernel/API.md, Appendix B; the names stand there at :664, :691, :971,
:1024 – 1025, :1057, with "(20 values, 16 types)" and the totals. The revised round.py lends "plat/API.md … regenerated by its own tool": there is
no plat/API.md, and I found no such tool under plat/tools or plat/scripts.
Change: lend `plat/packages/kernel/API.md`: §'s texts on the arrangement, Appendix B's arr line, its counts and the totals, by hand.

**13. LINE 1 — the order when M0-c-02 S9 is not in the tree.**
Evidence: the entry says both "lands in ONE gate with" and "measured … with M0-c-02 S9 in the tree", and gives no step for a base without it.
Change: the revised round.py's sentence (S9 and the others are in the tree, one missing: stop and report) settles it; it must reach the entry.
Then LINE 1 (f)'s "the two rounds land together or not at all" goes. Add the order inside the round: LINE 4 before LINE 2, since `tileRings`
reads `buildOverlay` until then.

**14. LINE 1 — figures that measured/ does not bear out, or contradicts.**
- "0.4 m at most in the first three": water-by-town.txt has 0.45 (relief-60 15).
- "S3's first boundary, `s3.slice/pickSet`, up to 160 m" in 9, 12, 15: no file holds it, and what-tips.txt names another cause (the gates' draw in 12
  and 15; in 9 the same seven picks).
- "the walls … up to 71, 176 and 180 m": lines-city.txt holds 154.1 (relief-60 12, first wall) and 180.0; 71 and 176 are in no file.
- "no warning changed": no file says it, and kcmp.py compares roots, refusals, lines and times, never the `warn` field the probe stored.
- "seed 26 alone is newly refused" beside "any town refused that is laid today: STOP AND REPORT": the builder is told of a case that stops him.
Change: correct the first; drop or file the second and third; run the warnings' comparison or drop the claim; except seed 26 by name. The
revised round.py mends the first two and the last.

**15. LINE 2 — a wrong cite.** `tx/savepoint.test.ts:673` is another test. The scratch arena is at :560 (import at :19).

**16. LINE 3 — an empty case.** "no ring gives []" needs no line of the caller's: with no ring the reader is false everywhere and the engine gives [].
Keep the verbatim case (`ownRings` keeps straight vertices, the engine drops them) and say the other is the engine's own.

**17. LINE 5 (e) — answered.** `compareSplit`'s attracted side has other users: testkit's arr-bands/support.ts:112, :121 and its corridor
comparison. It stays: write that in place of "if there are any".

**18. LINE 1 (d), (f) — two callers would hide the engine's own defect.**
Evidence: trace.ts:185 and :189 record any refusal of `reoffset` / `unionOuter` but `fixed` as 'empty'; strips.ts's `lines` turns any refusal of
`buffer` into null, then E_DEGENERATE `collapsed`. So "any E_INVARIANT is a defect of the engine and says so" does not hold there. And
polygons.ts:476 reads E_DEGENERATE as "this body is empty" and drops it: a body thinner than attraction keeps, dropped today, is a ring after the
switch (as in change 9). No bench town showed it.
Change: say both in (f): the first as a report to M0-c-02 (its files), the second as a thing the builder looks at and states.

## Tried, not broken

- `exactRegion` (kerbExact.ts) against the engine: 302 780 regions — coordinates within ± 15, ± 400, at the lattice's edge in the four corners,
  over the whole lattice, and long near-flat ones; holes, clockwise rings, repeated points, collinear overlaps: the same bytes in all, no throw. So
  "the same function" holds where S22's repeat pass and checks never fire. Not fuzzed: a real crossing left after the first pass; none came up.
- `tileRings` on the prototype against today's: 21 146 unattracted lists of 1 to 20 rings on a 4 m grid (touching corners, equal rings, clockwise
  ones, an earlier ring inside a later one: 23 overlap refusals): 29 differ; the three shortest, the ones I read, by a 1 cm rounding of a crossing.
- The buffer rung: 2 412 random simple boundaries of 4 to 60 vertices, offsets of 1 cm to 200 m: never reached. An antenna and a clockwise lobe keep
  their refusal, same code and text. Not tried: a boundary within the offset of the lattice's edge.
- Callers in packages/*/src and bench/src: the list is whole. None chooses its way by a warning; polygons.ts and S1's stage only hand them on.
  What they do with a refusal is in change 18.
- winding.ts's line ranges: right; nothing kept stands inside them, nothing that dies is left out.
- enceinte's strips, simplify, pull, trace, chord, bend, commit and sides tests, and site's water tests: green with the engine in place.
  s3seeds and the testkit agreement files did not end within my two minutes: not judged.
- S6's two necks: none in the 40 000 family-draw cases, clipper2 alone.
- The entry names nothing from research/, captures/ or reference/.
