# Trial for M0-a-06 S15: what a removal does to finer content (2026-12-26)

Base 822fe727. `prototype.patch` (from the worktree's root) holds source and pins, `figures/` the counts, towns and mutants, `probes/` the scripts, `../round-a06-s15.json` the round. 'Tree' is the base with the patch. Lengths in cm.

## The lines

**LINE 1 (Q303): your bound holds only if it is kept; both halves are built.** Of @RESTORED@ vertices read in the batch that restores them, @R071@ stand beyond 0.71, the farthest 1.41. But one made case passes 1.42: nine roads gone in ONE batch leave a restored vertex 1.49 off, because each neighbour that leaves moves the route by its own rounding and nothing measures again. Built: the row in `placementBound` (1.42 for a vertex the batch restored; green at 1.41, red at 1.426), and a vertex beyond it is seated again within 0.71. A vertex restored earlier and left farther off by a LATER removal (up to 1.49) is neither read nor moved: §3.6 allows it in words.

**LINE 2 (Q373 (a)): built as ordered, without a change in src/insert/.** One new file, `tx/seats.ts`, called once at the commit. The finer party goes onto the edge's end or its foot, or its edge through the coarser vertex; `rewalk` walks the faces; what stands on the moved edges is seated on them again.

| family (sequences laid for it) | sequences | refused, base | refused, tree | tree, both of one level |
|---|---|---|---|---|
| `str.mts`: finer chains 24.5 to 34.5 beside splits, 3 seeds | @STRSEQ@ | @STRBASE@ | @STRTREE@ | @STRONE@ |
| `net.mts`: random nets, 1 to 3 chains gone in one batch, 2 seeds | @NETB@ | @NETBASE@ | @NETTREE@ | @NETONE@ |
| `mid.mts`: against the cure, still finer chains on and beside the stranger | @MIDSEQ@ | @MIDBASE@ | @MIDTREE@ | @MIDONE@ |

- **Two causes.** In about two fifths of the base's refusals the 1.42 cm play no part: the removed chain alone joined the vertex to the edge, and it stands at any distance under 25.
- **After every commit** the batch level's digest equals the one without the finer chains, and all readings are green: the arena's oracles, the suite's hard rows (index freshness on insertions aside, red on the base too, because the probe hands that row no journal), the index, save and load, the digests kept from commit to commit. Orders of a batch's ops that give another arena (`net.mts`, callback form): @ORDER@.
- **Two of one level** are mostly two L4 chains that one removed chain joined. No cure built.
- **Two levels, still refused**: another vertex in the moved edge's way, or a still finer vertex on the edge near the foot.

**LINE 3 (Q373 (c)): built.** An entity with its own `shape` row at the vertex does not count. The four pins are LINE 4 of the json. N-s4c-1's case is laid without the kerb's own point at V: with it, LINE 3's rule answers first and the mutant lives.

**Whole towns** (city size, S1 to S8): @TOWNS@. No root moves; records, reports and arenas are equal; no town reaches a seat; the time, one run each on a loaded machine, shows no trend. **Tests** @NEAR@. **Mutants** @MUT@.

## Ruled rules the trial found wrong

1. **1.42 for a restored vertex is no property of the source** (above), and §2.2 rule 3 (c)'s 'move nothing by more than that bound' is false for several removals in one batch. Dissolution has the same gap (read, not measured): there the restored edge moves, and no row asks.
2. **'A coarse level never depends on finer content' must hold for every level between.** My first build chose the place with everything in view, and an L2 or L3 stranger then went elsewhere when an L4 chain stood near (5 of 12 seats in a family laid for it). The place is now chosen in the view of the stranger's own level. @MIDDIFF@ of @MIDREM@ removals of `mid.mts` still differ, at the stranger's level only: the breach shows in that view alone, finer content blocks the seat, and the batch commits because the arena is sound.

## What you must rule

1. **A seat moves a finer vertex by up to 36.8 cm, pinned and feature-carrying ones too, and asks no lock**: a removal is told of none (a warp is). I recommend it as built, with the edit layer reading `moved` before it accepts the edit.
2. **Kept content.** A seat bends or divides finer faces an earlier stage made. The suite's row is silent where `moved` is not empty and would fail for a seat onto a vertex. I recommend that a seat keeps nothing, as a move (text 5). No stage hands that row its input today.
3. **`moved` in the commit record now also comes from removals**: its meaning changes, not its form (text 4).
4. **A loan from M0-a-14** (docs/build/landed/M0-a-14.json): `packages/kernel/src/invariants/batch.ts` and `test/invariants/fixtures.test.ts` hold LINE 1's row and pins.

## Texts for ARCHITECTURE.md

1. **§3.10, placement bound**, after '(a later same-level change of the route moves no finer vertex, §3.6);' add 'a vertex that split restoration makes finer (§2.2 rule 3 (c)) lies within 1.42 cm of that route, two hot pixels, its own rounding and its route's, as the batch that restores it leaves both;'. Last cell: 'the placed, re-seated and sliding vertices, and the commit record's demoted vertices that stand inside a coarser run'.
2. **§2.2 rule 3 (c)**, for 'added or removed since, which move nothing by more than that bound.' put 'added or removed since. Several that leave in one batch can take the route farther than that bound from a vertex the batch restores (1.49 cm seen); that vertex is then seated on it again (§3.6, *What a removal leaves beside an edge*).'
3. **§3.6, a paragraph after *Existing geometry wins …***: '**What a removal leaves beside an edge.** A removal straightens an edge by up to two hot pixels, or takes away the chain that alone joined a vertex to an edge beside it, and a vertex of another level can then stand within `minEdge` of that edge. A lawful removal is not refused for it: at the commit the coarser of the two stays as it is and the finer goes to it as steps 2 and 3 would have laid it, a finer vertex onto the edge's end where its foot lies within `attractCm` of one, else onto the edge at the foot's placement point, a finer edge through the coarser vertex. Its other edges, rows and pin go with it, what stands on those edges is seated on them again, and the faces are walked again (step 5). The place is chosen in the view of the finer one's own level. Each seat is reported `W_ATTRACTED`, and the commit record's `moved` lists every vertex that changed its place. No route round an obstacle is sought: where the place is not clear, and where the two are of one level, the clearance row refuses the batch. A vertex the batch restored to a finer level that stands more than 1.42 cm off its route is seated on the route again in the same way.' In that section 'no existing vertex moves' becomes 'an insertion moves no existing vertex'; in *The placement rule*, 'moves no finer vertex and may leave one farther off' becomes 'moves no finer vertex but those *What a removal leaves beside an edge* seats, and may leave one farther off'.
4. **§3.3, `moved`**: 'vertices a warp or smoothing moved, Steiner re-seats included, and finer vertices a removal seated (§3.6): their incident edges are §3.10's moved edges'.
5. **§3.10, kept content**: '(a move keeps nothing, nor does the seat a removal gives finer content, §3.6)'.
6. **§3.6, the split flag under moves**, for 'that carry a row of that level in common, as in §2.2 rule 3 (b)' put 'that carry a row of that level in common, of an entity without a `shape` row at the vertex'.

## Not settled

- The seats are measured on made sequences alone, all with the role `invisible`, and nobody but its author has read `seats.ts` (@LOC@ lines).
- The test that no vertex lies in a triangle a moved edge sweeps has no pin: I found no input that needs it. It stays as a guard of the planar order.
- Not run: layout, site, model and testkit's tests on this tree, the nightly sizes, the refusal census of the registered families.
- Laying the removed chain again does not bring a seated vertex back; that is the undo record's work, and that layer is not built.
