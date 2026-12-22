# Draft amendment — S8 planned on outlines, written once (child EY, 2026-12-22)

For the session to correct, number and put to the owner. It takes up the alternative that item 989 (c) of
`docs/AMENDMENTS-2026-10-28z.md` left to round 2's figures. Every figure cited is in `README.md` beside this file.

## 1. What is decided

**(a) §4.6, the mechanism.** The sentence *"S8 plans each cut on `kerb(F)` of the current L1 faces, inserts each accepted
lane at L1 in the district's transaction … and recurses on the children's kerbs"* becomes:

> S8 reads a district's L1 outline once — its vertices, its half-edges with the ways on them, its seams and their
> portals — and plans the whole district on that copy. The stop test, the planner, the judge, the ladder, the
> junctions, the portals, the needle rule and the deep-interior rule are this section's, unchanged; only what they read
> changes. An accepted lane splits the copy, never the arena. The finished plan is written in one transaction. The
> arena is not touched while a district is planned, so there is no trial insertion and nothing to roll back.

**(b) §4.6, what the copy must know of the insertion.** The plan lands its ends as §3.6 steps 2 – 3 would, or the writer would move
them. Four rules are therefore part of the plan and named in the text:
1. an end within the attraction distance (26 cm) of a vertex takes that vertex; else, within 26 cm of an edge, the edge's lattice point;
2. two consecutive points of one lane within 26 cm are refused at the plan (the insertion would draw them together);
3. a lane that comes within 26 cm of any other vertex or edge of its face is refused at the plan;
4. a neck of the road edge under 26 cm wide is closed (§3.7 below), because the insertion closes it when S9 commits the block.

**(c) §3.7, the road edge.** *"S8 plans every cut on `kerb(F)` of the current L1 faces … of an open transaction's overlay"* becomes:

> S8 reads `kerb(F)` as X(F), the definition's region computed exactly from the face's outline and the ways' widths, on the
> plan's copy, with every neck narrower than the attraction distance closed. S9 commits by the ladder of the
> kerb amendment. S8 and S9 then agree within the bound of §13.2 (2√2 × 26 cm = 73.5 cm), and in the NUMBER of
> blocks: that second half is new, and is the gate's `driftBeyond` = 0.

A short way to the same region (each side offset, neighbours intersected, with a test that says when that is not enough, the exact
region taken then) may be used. It is a speed choice with a cost in the map: it differs from the exact region by up to 2.3 cm.

**(d) §4.6, the order of the districts.** *"one batch each, districts in lineage order"* becomes:

> The districts are put in groups: in lineage order, each into the first group that holds no district it shares an
> outline vertex with. The groups run in order. The districts of one group are planned from the same arena, on the
> generation worker or side by side in the derivation pool, and written in lineage order in one batch per group. The
> width law's reference length of every district is read at the stage's entry. The map is thus a function of the entry
> state and the grouping rule, never of the number of workers or of which finishes first.

*Why groups are needed.* A lane that ends on a street two districts share leaves a portal there, and the portal gap (N-57) binds the
neighbour. A district's plan therefore does read its neighbour. Planning all districts from the entry state and repeating the ones that
clash was tried: 4 of 32 districts (fusion 3) and 16 of 30 (integrated 4) had to be planned again.

## 2. The writer (§3.4, §4.6 step 7)

**(e) The loader.** A kernel door `loadSubdivision(tx, face set, plan)` splices a planned sub-division into the faces it was planned
on: vertices, edge pairs, links, rows, faces and index items. Only the other side of an outline edge that was split reads the
arena. It uses no router, snap pass, re-walk or index query.
**It cannot refuse a bad plan by itself: the insertion's own checks are what it skips.** So its precondition is proved
before it writes, in integers: every ring has positive area (holes negative), no half-edge lies on two rings, the faces' areas sum to the
outline's exactly, no two edges meet except at a shared vertex, and the outline still stands in the arena as it was read. The
whole-arena checks and the comparison with `insertChain` stay as tests.

**(f) `insertChain` stays the oracle and the fallback.** The same plan written by `insertChain` must give the same level digest. That is
a test on every seed of the family, not a run-time cost.

## 3. The failure class at the write (§5.2, F-CUT)

**(g) F-CUT gains a commit rung.** *A planned lane is refused at the write.* The batch is rolled back whole. The refused lane is barred for that
district, the district is planned again, and the batch is written again, at most 8 times. Every use is counted in the stage's ladder
report under `commit`. After the eighth refusal the district is cut by the ladder on the arena, as today. **Bar: 0 uses on the
gate's seeds.** One use is a defect to be explained (a rule of (b) is missing), though the town still completes.

**(h) The work limits** (`cut.kernelCalls`, `cut.candidates`, `cut.recursionDepth`) keep their laws. `cut.kernelCalls` counts what the ladder
would have inserted, so a district that runs out stops at the same cut. Without that the rename would shift maps.

## 4. Determinism (§6.5, §3.3)

**(i)** The plan holds only integers and the doubles today's planner holds; no worker sends a slot number that another reads. The identities are the
addresses of today. The portal ordinals run per district, a refused lane's ordinal staying used.
**(j)** Pool sizes 0, 1, 2 and 3 give one root. This is a test beside the pool-size test of §13.2.
**(k)** A declared shift (§6.5 (7)): the exact road edge moves most blocks, and the grouping changes some lane choices on top. Both should land in the
same round as the kerb's shift, so that the golden maps move once.

## 5. The budget (§12.4, §16 M0 (c))

**(l)** The rows cannot be met by this form either. S8 20 ms, S5 40 ms and S4 10 ms sum to 100 ms; the figures and the reasons are in
README section 6. Proposed: §12.4's three rows are re-declared at the measured p95 on the Mac after the rounds, as item 989 (c)
(1) – (3) already sets out. The exit bar on the cloud box is replaced: item 989's "≤ 10 s S8" becomes the bars of `rounds.md`.

## 6. What it supersedes

Item 986's derived-kerb state inside the transaction (S8 no longer needs a served kerb; S9 still does); item 988's per-visit caches (the copy
is the cache); the S8 half of round 2B-B's served ladder. Item 985 (the undo log) and item 987 (the index) stand: S3, S4, S5, S9 and later stages use them.
