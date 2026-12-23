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
them. These rules are part of the plan and named in the text:
1. an end takes the nearest vertex within the attraction distance (26 cm) of the district's whole copy, else the nearest edge; where that lies on another face, the cut is refused;
2. on an edge the end is placed by §3.6's placement rule, with its fallback to the nearer end of the street;
3. two consecutive points of one lane within 26 cm refuse the cut (the insertion would draw them together);
4. a lane that comes within 26 cm of any other vertex or edge of its face is refused, by §3.6's contact rules;
5. an end on a level-0 line (a shore, the frame) keeps its round cap;
6. a neck of the road edge at most 26 cm wide is closed ((c) below), because the insertion closes it when S9 commits the block.

**(c) §3.7, the road edge.** *"S8 plans every cut on `kerb(F)` of the current L1 faces … of an open transaction's overlay"* becomes:

> S8 reads `kerb(F)` as X(F), the definition's region computed exactly from the face's outline and the ways' widths, on the
> plan's copy, with every neck no wider than the attraction distance closed. S9 commits by the ladder of the
> kerb amendment. S8 and S9 then agree within the bound of §13.2 (2√2 × 26 cm = 73.5 cm), and in the NUMBER of
> blocks: that second half is new, and is the gate's `driftBeyond` = 0.

The closing is one kernel function beside X(F), taken by S8's read and S9's commit, so that no caller has to know the rule. X(F) itself does not change.
*Its pin:* hand rings with necks of 25, 26 and 27 cm. The drift clause is read on whole towns at the switch: walls and depths move in the same change, so no named town can be the pin.

A shorter formula for the same region exists in the prototype. It is not proposed: its edge lies up to 2.3 cm off.

**(d) §4.6, the order of the districts.** *"one batch each, districts in lineage order"* becomes:

> The districts are put in groups: in lineage order, each into the first group that holds no district it shares an
> outline vertex with. The groups run in order. The districts of one group are planned from the same arena, on the
> generation worker or side by side in the derivation pool, and written in lineage order in one batch per group. The
> width law's reference length and the work limits of every district are read at the stage's entry. The map is thus a function of the entry
> state and the grouping rule, never of the number of workers or of which finishes first.

*In one sentence, for §4.6:* the districts, in lineage order, each join the first group that holds no district they share an outline vertex with, and the groups are planned and written in order.
*What it changes:* a district is no longer planned after every earlier one, only after its earlier neighbours' groups. Some lane choices differ from the strict order's; no row of the detail table moves by more than 1.5 %.
**Ruled yes on 2026-12-23.**

**(d2) §4.6, a block is judged on a finished net.** New sentence:

> A block that has stopped is read again when a street has ended at one of its corners since: once when its district's net is complete, and once at the stage's end where a later group's lane reached
> it. Its recorded road edge and seed are those of the finished map. No new cut is made and nothing is drawn.

It answers the thirteen drifted blocks of the 240-town run. A block split by its back lane keeps a seed in every part at least 26 cm thick (M0-b-03 S9, line 4).

**(d3) §6.1, the draws of a face.** New sentence beside the rows `cut.stop`, `cut.t`, `cut.arc` and `cut.interior`:

> A face's draws are keyed by its place in the cutting tree: its parent face's key and which of the two children it is, the root face's key (the cell's, index 0) at the root. A running count is never part of the key.

Today the key is a count shared with lanes and junctions, so one junction more changes every later block of the cell.

> *§6.3, the derivation unit of S8:* the face of the cell's cutting tree instead of the cell. A block's key is its face's; the lane, the junctions and the portals an accepted cut makes take the face's key as their unit and their place in the cut as the creation index.

Draws and ids move together: with the draws alone moved, 27.8 % of the unchanged blocks would lose their id (rounds.md).

**(d4) §4.6, a block with two pieces of land (Q220).** New sentence:

> Every part of a face's land at least the square of the band's lower block depth is land of its own: it is judged, cut and stopped like a block, and the block's record names its seed and its stop edge beside the largest part's.

The prototype does not do this; its effect on the map is not measured.

(The prototype reads the work limits as each group starts, not at the entry; no town reached one.)

*Why groups are needed.* A lane that ends on a street two districts share leaves a portal there, and the portal gap (N-57) binds the
neighbour. A district's plan therefore does read its neighbour. Planning all districts from the entry state and repeating the ones that
clash was tried: 4 of 32 districts (fusion 3) and 16 of 30 (integrated 4) had to be planned again.

## 2. The writer (§3.4, §4.6 step 7)

**(e) The loader.** A kernel door `loadSubdivision(o, record)` splices a planned sub-division into the faces it was planned
on: vertices, edge pairs, links, rows, faces and index items. Only the other side of an outline edge that was split reads the
arena. It uses no router, snap pass or re-walk, and one index query for an outline edge with no face beyond it.
**It cannot refuse a bad plan by itself: the insertion's own checks are what it skips.** So its precondition is proved
before it writes, in integers: every ring has positive area (holes negative), no half-edge lies on two rings, the faces' areas sum to the
outline's exactly, no two edges meet except at a shared vertex, no two consecutive points of a lane lie within 26 cm, every new vertex and edge keeps §3.10's clearance, and the outline still stands in the
arena as it was read (that last test is not in the prototype). The
whole-arena checks and the comparison with `insertChain` stay as tests.

**(f) `insertChain` stays the oracle and the fallback.** The same plan written by `insertChain` must give the same level digest. That is
a test on every seed of the family, not a run-time cost.

## 3. The failure class at the write (§5.2, F-CUT)

**(g) F-CUT gains a commit rung.** *A planned lane is refused at the write.* The batch is rolled back whole. The refused lane is barred for that
district, the district is planned again, and the batch is written again, at most 8 times. A plan that fails its proof counts as refused. A group whose batch is refused is written district by district. Every use is counted in the stage's ladder
report under `commit`. After the eighth refusal the district is cut by the ladder on the arena, as today (this last resort is not built in the prototype). **Bar: 0 uses on the
gate's seeds.** One use is a defect to be explained (a rule of (b) is missing), though the town still completes.

**(h) The work limits** (`cut.kernelCalls`, `cut.candidates`, `cut.recursionDepth`) keep their laws. `cut.kernelCalls` counts what the ladder
would have inserted, so a district that runs out stops at the same cut. Without that the rename would shift maps.

## 4. Determinism (§6.5, §3.3)

**(i)** The plan holds only integers and the doubles today's planner holds; no worker sends a slot number that another reads. The identities hang on the
cutting tree ((d3)), those of the portals too; a refused lane uses none.
**(j)** Pool sizes 0, 1, 2 and 3 give one root. This is a test beside the pool-size test of §13.2.
**(k)** A declared shift (§6.5 (7)): the exact road edge moves most blocks, and the grouping changes some lane choices on top. Both should land in the
same round as the kerb's shift, so that the golden maps move once.

## 5. The budget (§12.4, §16 M0 (c))

**(l)** The rows cannot be met by this form either. S8 20 ms, S5 40 ms and S4 10 ms sum to 100 ms; the figures and the reasons are in
README section 7. Proposed: §12.4's three rows are re-declared at the measured p95 on the Mac after the rounds, as item 989 (c)
(1) – (3) already sets out. The exit bar on the cloud box is replaced: item 989's "≤ 10 s S8" becomes the bars of `rounds.md`.

## 6. What it supersedes

Item 986's derived-kerb state inside the transaction (S8 no longer needs a served kerb; S9 still does); item 988's per-visit caches (the copy
is the cache); the S8 half of round 2B-B's served ladder. Item 985 (the undo log) and item 987 (the index) stand: S3, S4, S5, S9 and later stages use them.
