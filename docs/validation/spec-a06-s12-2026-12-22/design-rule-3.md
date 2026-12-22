# §2.2 rule 3 as it reads when M0-a-05 S21, M0-a-06 S13 and M0-a-13 S4 are built (a draft for the parent; child FE, 2026-12-22)

It replaces *The `split` flag* and demotion (b) *flags*, and takes over amendment ab's items 997 and 998. Not built yet. The bends in the
second paragraph and the level read in the last one are the parent's rulings (J843).

> **The `split` flag and the `shape` row.** Two marks say what a vertex on a chain is. The *flag* says that the vertex stands on an edge
> that was there before it: it was made by splitting that edge. The *row* `(shape, entity)` says that the
> vertex is that entity's own. A flagged vertex on a chain that carries no `shape` row of that chain, and stands within 1.42 cm (twice
> the hot pixel) of the line it restores, has split the chain's edge, and its dissolution restores the edge. Farther off, the chain was
> bent there by a join, a warp or a second chain of its entity, and the vertex stays.
>
> **Who writes the row.** `insertChain`, and nothing else: no stage, record or caller writes or names it. At the chain's commit it writes
> one row, at the batch's level, for each entity of the chain, on each flagged vertex that is the chain's own, where the chain lies on
> exactly two of the vertex's edges and another entity meets it, if this insertion laid one of the two or gave it the entity's row: a chain
> given again is the run it already has, and writes nothing (§3.6). A vertex is the chain's own when one of the chain's points landed there,
> or when the chain's path bends there: it leaves the segment between the chain's neighbouring own vertices by more than the hot pixel
> (0.71 cm). Where the path stays within the hot pixel the chain was split, and no row is written.
>
> **Which level reads it.** A row of level m is judged on the vertex's edges, and their rows, of level m or coarser. What a finer level put
> there decides nothing, so a level's digest never depends on whether a finer one was derived.
>
> **When it goes.** After a batch that touched the vertex, or cleared its flag, each `shape` row on it is judged by the first of these that
> holds. The entity lies on fewer than two of the vertex's edges: the row goes. The vertex has lost its flag: the row goes. The vertex has
> two edges and no other entity on either: the row goes and the flag with it, and the vertex is the chain's own shape vertex, as if the
> chain had been inserted alone. Otherwise the row stays. A rekey carries the row to the new entity with the edges it moves; where another
> role of the old entity still passes there, that entity keeps its row and the new one gets its own. A `shape` row
> names no feature: it neither keeps a kernel pin nor drops one.
>
> **When the flag goes.** By a promotion that makes the vertex a coarse chain's own; by a move of it, or of the nearest vertex beside it on a
> run it split (§3.6); and by a removal that breaks every run it split. A run survives a batch when some pair of the vertex's edges, of one
> level, on a run it split, is afterwards two edges of one level that carry a row of that level in common. Whatever else rides along on
> either side does not matter, and a row the batch wrote on both sides counts, so a rekey renames a run and does not break it. Pairs of
> every level are read; two edges of different levels are no pair. `sameRun` in a warp reads a run the same way.
>
> **Dissolution** removes a vertex of degree 2 that carries the flag, no vertex role row and no pin, whose two edges have one level and
> identical rows, on a run it split. Where the vertex has drifted from the restored edge by more than the hot pixel, because the piece it
> split was itself dissolved earlier, it goes only within 1.42 cm, and only if that edge comes within `minEdge` of no vertex of the run's level or coarser but its
> own ends; otherwise it stays with its flag until a later batch asks again. A finer vertex in the way is not asked, for a coarse level's
> digest may not depend on it: the clearance row refuses that removal, as it refuses any that would leave a vertex too near an edge.

**What this does not give.** A chain's own point that stood first, with another chain laid along it later, stays on that chain when the
first one goes (it never carried the flag). A coarse run whose one side was demoted is not restored. Both are the order-dependent forms of N-13.
A chain's own point on a run of its OWN entity (two roles, or two chains of it) carries no row and can go with a third chain, as today. A
bend between 0.71 and 1.42 cm that a join or a warp made on a vertex without a row is straightened when the other chain goes; today it stays.
