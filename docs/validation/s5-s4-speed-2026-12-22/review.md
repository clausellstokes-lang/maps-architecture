# review.md — the refuter's findings (2026-12-22)

Severity words: **WRONG** (a statement or a line of code that is false), **UNPROVEN** (not shown by what the folder holds),
**RISK** (true today, rests on something unstated), **WORDING**.

## Batch 4

Subject: `batch-4.md` and `batch-4.patch` as they stand in the trial's folder, read on the tree `b4` (932b63b9 with the patch)
against `b4base`. Neither tree was edited. Every test below is my own, bundled from both trees into a temporary folder
(`NEW/` = b4, `OLD/` = b4base, a mutant = the b4 file with one text replacement made at load time).

**Verdict in one line: all five edits answer as the present functions do on everything I could throw at them; no edit is refuted.
Five things in the row's pins and mutants are not as the row says (B4-1 to B4-5), and one edit rests on more than the row lists (B4-6).**

### What was tried, and held

| edit | by reading | differential test, present function as the oracle | result |
|---|---|---|---|
| 1 `faceLocator` (capacity.ts 135 – 203) | half-open rule in y, exact `orient2d` for "on an edge", the tie at a common lower end by the slopes; a face is read only from the half-edge running down | 200 random small arenas (an L0 frame; L1 boxes, rings inside rings, fans of two edges from one lower end, lines across, dead ends), 1 014 135 points: every lattice point within 2 cm of every vertex, 12 points along every edge and their four neighbours, the whole row level with every vertex, the frame's outside, 1 500 random points an arena. Rows of 6 cm (`step` > 1) | **0 differ** in each of seven classes (on a vertex 5 394, on a horizontal edge 89 275, on a slanted edge 68 501, level with a vertex and right of it 165 946, level with a vertex elsewhere 154 800, outside every L1 face 105 481, inside one 424 738) |
| | | the same function run beside `pointLocate` inside S5d on 28 test-size towns (river, relief-60, relief-3000, fusion, integrated; the prototype tree, the same text) | 43 407 calls (up to four a cell), **0 differ** |
| 2 `simplify` | the kept area depends on a vertex's two neighbours alone, and both are weighed again after `refused` is cleared (lines 187 – 191); `inTriangle` is closed and answers false for a flat triangle, so its box holds every point it accepts; the packed search counts touching boxes; an obstacle vertex is the first end of exactly one edge of its ring | 4 006 chains: 1 500 random in boxes of 6 to 400 cm (repeated points, collinear runs, 0 – 6 obstacles of 1 – 4 vertices, pins, five minimum lengths, six angles); 1 500 marched stair contours with guard triangles beside them (as `levelSet` asks); 500 closed rings that come down to three; 500 axis-parallel shapes with vertices and obstacle vertices on the boxes' borders; 6 rings of 2 000 vertices with 5 001 obstacle vertices | **0 differ** (outputs compared as JSON, refusals too) |
| | | old and new side by side on every call of 28 towns | 975 calls, **0 differ** |
| 3 `insideRing`, `segmentsMeet` | a side wholly above or wholly below q fails both the box test of "on the ring" and the crossing test; boxes apart cannot meet | every pair of segments of the 5 by 5 lattice (390 625, no-length segments among them); 7 126 rings (2 300 triangles, 4 000 random rings of 1 – 8 lattice points with repeats, the empty ring) against 81 points (the halves too), `onRing` both ways: 1 154 412 | **0 differ** |
| | | side by side in 28 towns | 2.01 million and 91 million calls, **0 differ** |
| 4 `levelSet`'s kept selection | the kept record holds exactly what the present function computes before the pins are read; the largest ring is chosen by the same strict `>` in `selection` (line 361) and in `levelSet` (line 388), so the kept guards belong to the contour handed out; `outline` is always a fresh array | 34 sequences of 12 calls on 17 fields taken from three finished towns (fusion 3, river 5, relief-3000 26, test size): pins A, B, A again, another threshold, no pins, a clear ring, that ring with pins, an equal ring in another array, another ring, none again, another field on the same lattice with the same threshold, the first field again. Whole records compared, throws included (a pin off the contour throws alike) | **0 of 408 differ**; no record changed after it was handed out |
| | | in 28 towns every hit of the kept selection compared with one made afresh | 72 hits, **0 differ** |
| 5 `stageThreshold` | the sorted costs are the old order's costs; the two branches read the same elements | 20 000 random fields of 1 – 60 nodes (ties, ∞, NaN, a capped stage, an area of one cell, of none, no land at all) | **0 differ** but for B4-5 |
| | | side by side in 28 towns | 111 calls, **0 differ** |

### Findings

**B4-1 — WRONG (the row's pin for edit 2): "the closed ring's floor of three lost" is not made red by "a closed ring that comes down to three vertices".**
Evidence: with line 166 (`if (closed && count <= 3) break;`) taken out, 0 of 500 closed rings of distinct points that come down to three differ, and
0 of the 6 large rings. On distinct points the removal that would leave two vertices is always refused by the fold test (`allowed`, lines 122 – 130:
the new segment a – c lies on the standing segment c – a), as the present test file already says (simplify.test.ts 91 – 92). The line is still needed:
the mutant differs on 400 of 19 071 small rings **with a repeated point**. Smallest witness: `simplify([(0,0),(1,1),(0,0),(0,1),(0,0)], 10, 18000, [], [])`
gives `(0,0),(0,0),(0,1),(0,0)` today and with the edit, `(0,0),(0,0),(0,0)` with the mutant. The present test's "ring of three with a repeated point"
does not catch it either: a ring that STARTS at three has no kept area to pick.
Smallest correction: name the pin as "a closed ring of four or more that comes down to three of which two stand on one point" and put the witness in.

**B4-2 — WRONG (the row's mutant list for edit 2): "the area of a vertex refused once not set aside" does not go red, it never ends.**
Evidence: line 178 removed; `simplify([(0,0),(10,1),(20,0)], 100, 0, [[(10,0),(11,0),(10,1)]], [])` (one removable vertex, refused by an obstacle)
returns today and does not return with the mutant (stopped after 10 s): the scan picks the same vertex again for ever, because the scan no longer
reads `refused`. A mirror would report a time-out, not a failed pin.
Smallest correction: say so in the row ("red = the test's time limit"), or pin the number of calls of `allowed` on that chain (2 today).

**B4-3 — WRONG (the row's pin for edit 1): "just above two edges that leave one vertex" cannot make "the tie at a common lower end turned round" red.**
Evidence: the tie (`xs === bestX`, line 197) arises only when the point is LEVEL with the common lower end and right of it; one centimetre above, the two
edges stand at different x. Over 200 arenas the turned tie is wrong at 21 598 points, all of them level with a vertex and right of it, and at 0 of the
424 738 points inside a face that are level with no vertex; the same for the tie rule left out altogether (9 636 and 0).
Smallest correction: "level with the common lower end of two edges, right of it, for both orders of the two slopes".

**B4-4 — UNPROVEN (the row's pin for edit 4): "the cache kept by lattice in place of field" is red only for another field ON THE SAME LATTICE AT THE SAME
THRESHOLD AND CLEAR RINGS.**
Evidence: in my 34 sequences that mutant differs at exactly one of the twelve calls, the eleventh (a second field made as `{ ...F, T: other costs }`,
asked at the same t), 34 times of 34, and at no other. The row asks for "three fresh copies of the field" and "another field between them" without saying
that the lattice object is shared; copies that copy the lattice leave the mutant green. It is the live case: `unionField` (growth/boundary.ts 83 – 89)
makes every stage's field on the one lattice.
Smallest correction: add to the pin "a second field that shares the first one's lattice object, same threshold, different T".

**B4-5 — RISK, small (edit 5): a cost of −0 gives a threshold of the other zero.**
Evidence: 617 of the 20 000 random fields (those drawn with −0 among their costs) return `t` as −0 where the present function returns 0 or the reverse;
every other member and the JSON text are equal. A typed array sorts −0 before 0; the old comparator called them equal and fell to the node number.
No field built by `fieldT`, `unionField` or `resettleT` holds −0 as far as I read them (sums of non-negative costs; 0 written on the enclosure), so no
town moves. Smallest correction: one sentence in the row ("T holds no −0"); leave the code (a `+ 0` on the result would change the present answer where that is −0).

**B4-6 — RISK (edit 4): the kept selection rests on more than the row lists.**
The row names `selected`, `contour`, `contourEdges` and a field's `T`. Two more inputs are read by identity and never compared:
(a) the POINTS of a clear ring (rings compared by `===`, line 351): a ring edited in place between two calls gives the old selection — 34 of 34 in my test,
where the present function follows the edit; (b) the lattice's own arrays (`water`, `interior`, `points`, `adjacency`): `water` edited in place, 34 of 34
stale. At 932b63b9 I found no such write (`reservedRings` hands out `lattice.costs.reservations[i].ring`, slice.ts 62 – 64; `water` and `interior` are written
in siting/lattice.ts 177 and 227 while the lattice is built, nowhere else in layout/src), so nothing moves today.
Smallest correction: add both to the choices row and to the source reading the pin asks for.

**B4-7 — RISK (edit 1): a vertex that carries no edge.** `faceLocator`'s comment says "null … on a vertex" (capacity.ts 131). For a vertex of level ≤ 1
with no edge, standing inside an L1 face, `pointLocate` answers `vertex` (so today's `at` gives null and the neighbour point is asked) and `faceLocator`
answers the face: 200 of 200 arenas. I know of no such vertex in an arena at S5d (0 of 43 407 calls in the towns differ), so this is a statement to add, not a
fault: the choices row should say "every vertex of level ≤ 1 lies on an edge at S5d", or the pin should hold one such vertex and say which answer is meant.

### The row's other mutants, as I tried them

| edit | mutant | red on |
|---|---|---|
| 1 | the edge's upper end counted | 16 174 points, all level with a vertex and right of it (the row's "level with an edge's upper end": yes) |
| 1 | a hole's edges left out | 36 194 points inside faces, 34 349 level with a vertex: any point right of a hole in its row (say that the probe must stand RIGHT of the hole) |
| 1 | the point on an edge given a face | 51 722 of 68 501 points on slanted edges. A horizontal edge is a separate line of code (186 – 189): its own mutant differs at 60 161 of 89 275 points on horizontal edges and nowhere else; the row's pin has the case, the mutant list has not |
| 2 | a neighbour not weighed again (either one) | 1 130 and 1 183 of 4 006 chains |
| 2 | a refusal's mark kept after a removal that clears it | 168 of 4 006 (none among the rings that come down to three: the pin needs a vertex refused, then freed by a neighbour's removal — the large ring with obstacles does it, 6 of 6) |
| 2 | `<=` for `<` in a box test | the segment's box 460; the chain vertex's box 44 (rare: needs a chain vertex on the triangle's border); the obstacle vertex's box 757 |
| 3 | `>=` for `>` above, `<=` for `<` below, `<=` in `segmentsMeet` | 49 130, 21 955 and 62 425 of the lattice's cases |
| 4 | the clear rings left out; the threshold left out | every sequence, at the calls that change them |
| 5 | the capped branch reading the last wanted cost; `<` for `<=` in the ties | 4 501 and 6 598 of 20 000 |

Two replacements I added that are NOT mutants (they answer the same, so no pin can be asked for them): an obstacle's vertex read from the edge's second
end instead of its first (every vertex of a closed ring is both); nothing else.

### Not tested in batch 4

The row's own pins and its `roots.sh` run (another seat was running the repository's tests on `b4` while I worked, and the machine allowed two processes);
CITY-size fields for edits 4 and 5 (test size only); `faceLocator` on an arena with levels finer than L1 (none exists at S5d).

## The trial as a whole — "this form gives these figures, and the same walls and streets"

Trees: `wt` (today) and `wf` (the prototype), bundles `base.mjs`, `fast.mjs`, `check-fast.mjs` as built in the trial's scratch folder. My own harnesses were
bundled from copies in temporary folders; they patch nothing on disk (the oracles are put in at load time). Order of weight as the coordinator set it:
clear ground, the grouped re-walk, the wall's distances, `boundaryCrossings`, `nodeGrid`; the scratch overlay only lightly; the exact forms little.

### Findings

**1 — WRONG (kernel, M0-a-05 line 2, clear ground): the short way charges 7 queries where the old way charges 6, at the last point of an open chain; and it
does not read the work limit.**
Evidence. `land` asks `chainCorner` only when the point has a next one (insertChain.ts 233; wedge.ts 92 charges the query), so a segment that ends an open
run costs `insert.attractQueries` + 6. The short way charges a constant 7 (insertChain.ts 744, 1785) and throws away `charge`'s answer.
My differential fuzz (the same bundle run twice, once with `FA_CLEARLOG=1`, which sends every clear segment the old way and prints its charge):
2 698 cases of 1 – 9 chains (3 – 27 points, steps of 20 to 600 cm, fold-backs beside themselves, right angles, closed and open, both classes, L0 and L1,
an empty arena and one of 25 m with up to nine earlier chains) — 200 240 clear segments charged +7 and **19 408 charged +6** by the old way.
`tx.work.counts` differ in **2 218 of the 2 698 cases**. Everything else — the placed vertices, warnings, both journals, the arena's whole fingerprint
with its index — is equal in all 2 698.
With a work limit (13 490 runs at limits of 40, 90, 160, 300, 600): **16 runs end with another outcome.** Seed 24 at limit 300: the old way commits with
exactly 300 charged, the short way refuses `E_WORK_LIMIT tx.facesWalked` at 301. Seed 38 at limit 160: both refuse, the old way at
`insert.attractQueries` with 135 queries charged, the short way at `tx.facesWalked` with 142 — another text, another charged total, and other slot
high-water marks left behind.
What it does NOT do: no town moved (finding list below: 90 towns equal). A main road's ends land on standing lines, and a scratch overlay's chains have
two points, which never take the short way. So the README's table stands; the round's text does not: "the same work charged", "every one charged exactly
insert.attractQueries + 7" (true of the 6 647 probed, none of them a chain's end), and NO-SHIFT "every … WORK COUNT … equal". The round's own pin
(`tx.work.counts` equal to the old path's over the fuzz families) is RED on the prototype as it stands — good — and its mutant "the charge at 6" names the
right value for the last point.
Smallest correction: charge 6 where the point has no next (`nextIdx < 0`), 7 otherwise; take the old way whenever `tx.work.total` + that charge would
pass `tx.workLimit`, so the refusal, its counter and the total stay the old way's; add to the pin an open chain that ends on clear ground and a limit
that falls inside a clear segment; reword the mutant ("the last point charged 7").

**2 — WRONG (README sections 2 and 7): the warm figures do not follow from the measured files.**
README: "Warm (the fourth town in one process, fusion 3 …): S5 0.81 s in N, 0.65 s in both exact forms; S4 0.09 – 0.10 s; S3's wall 0.36 / 0.17 / 0.16 s",
then "Warm, fusion 3: about 0.75 s" and the Mac's "0.25 s warm".
`measured/warm-0.txt`, fourth row: S5 1 083.7, S3's wall 450.8, S4 104.0 (rows 4 – 6: S5 947 – 1 102). `measured/warm-1.txt`, fourth row: S5 799.0,
S3's wall 230.9, S4 101.4 (rows 4 – 6: 794 – 804). There is no warm file for `lc`. Both files are of 19:14, before the S5d list was taken over (their S5d is
108 – 178 ms; `timeall.txt`, 20:54, has 41 – 54). Taking 80 ms off for S5d gives about 1.0 s and 0.72 s, still not 0.81 and 0.65.
I could not measure it again: the machine ran other seats' work the whole time (one-minute load 4 – 10).
Smallest correction: one warm run of each form on the final bundle into `measured/`, and the three sentences set to it; or strike them and the 0.25 s.

**3 — WORDING, the owner's page (README section 1).** Each of these is true of S4 + S5 and reads as more:
(a) The table's rows are S4 + S5 alone (3.74 → 1.51 → 1.22 s; 30.5 → 3.52 → 1.87 s; 129.6 → 11.9 → 4.48 s: the sums follow from `timeall.txt`). A reader
takes "the worst hill town we have: over 2 minutes → 4.5 seconds" for the town. In the same file that town spends S1 22.4 s and S3 9.0 s in the best form:
36 s for the four steps, and section 6 says nobody's round covers it. One clause in the table's lead ("these steps alone; the town's other steps are
unchanged, in the worst hill town another half minute") mends it.
(b) "These steps still need about one second here": 1.2 s on flat land, 1.9 and 4.5 s in the hills by the table above it.
(c) "Two of those towns get one or two extra side roads": in the form the page advises (both exact cuts) it is three towns and four ways
(`python3 proto/ckcmp.py measured/pop-a-0.jsonl measured/pop-a-1.jsonl`: ways 449 → 450, one town; `full-0` against `full-1`: 330 → 333, two towns);
with the strips alone, one town.
(d) "the line of the open strip beside the wall sits closer to its proper distance than today": true of the first percentile (−2 cm against −11 to −16).
The same output shows the farthest point moving the other way: 777 → 1 437 cm in the 50 hill towns (both exact forms, relief-3000 seed 27), 411 → 1 005 cm
in the 39 (form 1, relief-3000 seed 4). Say both, or say which points the 14 m are (a corridor's end, I expect; the check does not tell).

**4 — UNPROVEN (README section 4, round M0-c-02 line 4): "every setback vertex off a corridor within 3 cm of the stated width" has no measurement behind it.**
`check.ts` counts every setback vertex farther than 93 % of the width and cannot tell a corridor's vertices from the rest. On its own numbers, at least
one vertex in a hundred is more than 3 cm short in 24 of the 50 hill towns with the strips cut exactly (22 with the repair too), 5 and 7 of the 39, 1 and 2 of
the 80 flat ones (today: all of them). The pin as written may be red on a right implementation. Smallest correction: measure the row the pin names
(vertices off every corridor and stop) before the bound of 3 cm is written into a round.

**5 — UNPROVEN (README section 4 and the BRIEF's bar).** (a) The BRIEF words J827's bar over "many test-size towns and a few CITY towns"; the pooled set has
no CITY town (the README says so; it does not say the bar is therefore not yet met as worded). (b) "sharp lane bends … (chance: ± 18, ± 27)": no script or
derivation of the two bands is in the folder. (c) "Pooled against today's": `checks.sh` runs `check-fast.mjs` with `FA_PLAIN=0`, so the base of every
pooled row is form N of the prototype's bundle, never today's bundle. That is sound only through N = today; for the 39 whole-pipeline towns the folder shows
it up to S5 (and S6, S8 on CITY towns). I add three test-size towns through S8 below.

**6 — WORDING (README sections 4 and 8).** "How often the ladder's second try runs was not counted": the measured files carry the count (`back`):
once in 169 towns with both exact cuts (`full-1.jsonl`, relief-3000 seed 5; the two rows after it are the same process and repeat the 1), never in the 169 with
the strips alone. What is truly not counted is the TRACE's second try (line 3), which has no counter.

**7 — RISK (M0-c-02 line 3, and the claim's "form N: byte-identical").** The second try of the trace is not behind a switch (growth/boundary.ts 601 – 606 of
the prototype): it runs in form N too. So N equals today on every town that today lays — 90 of 90 — and differs, by design, on any town today refuses with
"band: the inserted trace departs". The round calls the line NO-SHIFT; batch-5.md's own rule is "a refusal that comes or goes is a shift". How many towns
of the registered families are refused that way today is not in the folder. And stage 1's trace takes the same check through `baseEnceinte.trace`
(enceinte/commit.ts 171) with no second try: the defect the line describes stays open for S3.
Smallest correction: call line 3 a declared shift of the refusal census with its count; say in the round whether S3 is meant to stay as it is.

**8 — WRONG as rows (batch-5.md row 1; round M0-c-02 line 1 carries the first of the two): two of the four mutants cannot go red.**
"the 0.01 cm with the wrong sign" and "the step rounded up" answer as the edit does on **85 800 band proofs, 0 differ** — 48 000 of them the tight case (a
side at right angles to a long straight wall, where the distance grows by exactly the length moved; limits at the bound, 10⁻⁹, 0.004, 0.009, 0.011 and
0.02 cm below it). By reading: the skip passes over the samples s + 1 … s + m − 1 and evaluates s + m, so a whole spacing of room is left over whatever
the rounding; the 0.01 cm matters only for a side shorter than 0.01 cm, which two lattice points cannot make. A mutant that does go red: m + 2 samples
passed over (28 915 of 85 800). Smallest correction: replace the two by "one sample more passed over", or pin them by the count of feet.
Also in that row: "the side entered by its two end cells only" is red only where a side spans three cells or more: 2 070 of 17 478 points on rings of random
points, 78 of 17 466 on long thin rings, **0** on stars, squares and a ring of CITY size (52 570 points). Name the ring in the pin.

**9 — WRONG as a row (batch-5.md row 3; round M0-c-04 line 1 names only the mutant that does go red): "a side read twice" is not red on the answer.** With the `Set` taken out the crossings are equal
on 1 500 of 1 500 outlines (162 521 crossings): the second copy of a hit is dropped by the one-centimetre rule that follows. The row's third mutant (the
order of sides) is equivalent as the row allows: the hits are sorted by (t, side), a total order — 0 of 1 500 with the sides reversed. Pin "a side read
twice" by a count of `crossParams` calls, or drop it.

**10 — RISK (the wall's distances, `ringdist.ts`).** A ring is indexed by identity and for good (`WeakMap`); the file says "rings here are never edited".
Nothing in the folder shows it. My run-time oracle does, for 28 towns: every indexed distance was taken again over the ring as it stood at that moment,
and the ring's length compared — 5.9 million readings, 0 differ. Put the sentence in the choices row with the callers read (plane.ts, pull.ts, water.ts,
strips.ts, trace.ts, growth/boundary.ts, mainRoads.ts 413), as batch 4 does for `levelSet`.

**11 — WORDING / owners (the rounds as published in `rounds/`).** (a) M0-c-05: `growth/cells.ts` is a new file no item owns (M0-work.json: c-05 owns five
named files of growth/, c-04 two). batch-4.md already writes it into capacity.ts; `rounds/M0-c-05.json` and its spec still name cells.ts.
(b) M0-a-08 line 2 adds a file `arr/plain.ts` and a line to `arr/index.ts`; M0-work.json says that index was "handed over to M0-a-09". The round names
neither the file's owner nor that seam. (c) `amendment-draft.md` (a) adds a sentence to §3.7 and leaves standing its first one: "no second geometry engine
ships (the one exception is the pre-decided fallback below)". One exact arrangement with no attraction beside the insertion IS a second engine for those
unions; the draft should amend that clause or say why it does not apply. Its anchor "after '… with no re-snap round trip'" is the middle of a sentence
(ARCHITECTURE.md 5335 – 5336). (d) `proto/README.md` is not in the published folder (`publish.sh` copies `*.{ts,mjs,py,sh}` only), though README section 8
sends the reader to it for the commands; the scripts carry this container's paths.

**12 — UNPROVEN, form `1` only (the claim's "within a 2 % detail bar"; README section 4, "One row falls by more than 2 %: the points of the setback line"): on a
fresh pool a second row falls by more than 2 %, the secondaries.**
Evidence: `check-fast.mjs` in the three forms over my 52 unseen test-size towns (the list in the table below; one process, `FA_PLAIN` = 0, lc, 1), pooled as
`ckcmp.py` pools. With both exact cuts: secondaries 63 → 61, **−3.17 %**; ways 459 → 457; junctions 772 → 768, −0.52 %. Two towns lose one secondary and two
junctions each: relief-3000 seed 40 (ways 10 → 9, wall vertices 157 → 162) and relief-3000 seed 45 (11 → 10, 146 → 143). With the strips alone (`lc`):
no way, gate or junction moves in any of the 52. In the README's own pools the same row only rose (47 → 48, 68 → 68, 31 → 34), so over all 221 towns it is
209 → 211: three towns gain a way or two, two lose one. The row is too thin to be judged pool by pool — one way is 1.6 to 3 % of a pool of this size — and
the README shows it as counts for that reason; but then "no row falls by more than 2 %" is not shown for it either way.
Everything else on the 52 held: no refusal, no failed check (arena and index whole, faces tiling to the unit, walls closed and simple, gates on their wall)
in 156 runs; gates equal; wall vertices −0.07 % / +0.04 %; way vertices +0.01 % / −0.06 %; setback vertices −3.96 % / −4.35 % as in the README; the strips'
ladder never ran.
Smallest correction: say in section 4 that with the repair cut exactly a hill town in about twenty-five gains or loses a secondary (5 of 221 here), give
the row over all pools, and let the parent rule on it together with the setback row.

### What I tried that held

| what | how much | result |
|---|---|---|
| form N against today, towns the README did not use (fresh process each): fusion 50 – 58, river 50 – 58, integrated 9 – 17 and 50 – 52, relief-60 and relief-3000 36 – 46, test size | 52 towns | every root S1 – S5, every record hash, the report and the refusal text equal; 0 refused |
| the same through S8 (`base-late.mjs`, `fast-late.mjs --last S8`): fusion 5, relief-3000 37, river 51 | 3 towns | roots S1 – S8, records, report equal |
| forms `lc` and `1`, the same 52 towns | 104 runs | 0 refused, 0 threw |
| the trial's checks (`check-fast.mjs`) on those 52 towns in N, `lc` and `1` | 156 runs | 0 failed checks, 0 refused; gates equal in every town; with `lc` no way or junction moves (form `1`: finding 12) |
| caches from town to town: five towns in one process, forward and backward, against five fresh processes (form N) | 10 runs | all equal: no cache carries from town to town |
| clear ground: arena, journals, warnings, placed vertices against the old way | 2 698 fuzz cases, 219 648 clear segments; and 1 499 cases of chains at L0, L1 and L2 in turn in one arena, 27 488 clear segments | equal (the work counts are finding 1; 1 265 of the 1 499 differ in them too) |
| the grouped re-walk: for every new edge, the records it took and their order against one reading of that edge | 315 915 edges under the fuzz (chains up to 83 points), 50 713 in 28 towns | 0 differ |
| `distToRing` to the bit; `sideHolds` | 87 514 points on 300 rings (stars, long thin, random with repeats, squares on round numbers, CITY size; at vertices, half-way between sides, far outside); 85 800 band proofs; in 28 towns 5.9 million and 80 516 | 0 differ |
| `boundaryCrossings`, same crossings in the same order | 1 500 outlines (flat ones, one of a single height, 3 – 7 sides, ways through outline vertices and along rows), 162 521 crossings; 851 row checks in towns | 0 differ; "the edge's last row left out" red on 1 068 |
| `nodeGrid` kept by lattice | every hit rebuilt and compared, 26 in 28 towns; it reads `spacingCm`, `frame`, `points` alone and its one caller only reads it | equal |
| the scratch overlay, lightly: the one-level index against the dynamic grid kept beside it; the faces read at the end against the face records | 1.73 million queries and 1 063 overlays in 3 towns | 0 differ |
| `booleans`, `buffer`, `tileRings` on today's bundle and the prototype's | 112 cases (the 900-case run was stopped when the machine's limit fell to two processes) | equal outputs and warnings |
| the README's table (section 2) and the pooled table (section 4) from `timeall.txt` and the `.jsonl` files | every cell | they follow (`proto/sumall.py`, `proto/ckcmp.py`); loads 1.03 – 1.98 as quoted |

### What I could not test

- Any timing: the machine was never idle (other seats' test runs; one-minute load 4 – 10). The warm figures above all.
- A gate at a wall corner, a strip that meets itself, a growth proposal that crosses a street accepted a moment before: no hand town built. S5c's source is
  untouched by the patch but for `insertChain`; the 90 equal towns are the only evidence.
- `arr/plain.ts` against `kerbExact`'s `exactRegion` on collinear overlaps, hot pixels and touching vertices (the exact forms wait for a decision; I read it
  and found nothing, and ran nothing).
- `intrudes` as a function (it is file-private): read only. Its skip is sound by the same argument as the band proof's, without the spare spacing: there
  the margin's size does matter, and the row's "the margin doubled" should go red.
- CITY-size towns on unseen seeds; the repository's own tests; the gate.
