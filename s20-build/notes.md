
## Hardening round S20 (lane `build/M0-c-04-fix-s20`, 2026-12-26) — the builder's row-by-row outcome

The session's hardening round S20 of the item (queue rows Q314, Q339, Q364, Q367, Q368; J896 (5), J897 (1), (3), J907, J848; J237 (2), J238, J264 / N-58, J290,
J263 Q1), on the integration tree of the river rounds and the rounds of the land outside the last wall. Choices row C-0920, CLEAN-ROOM row L-1520. Loans, all named by
the round: `pipeline/base.ts` and `test/pipeline/base/` (M0-x-04), `districts/perimeter.ts` and `test/districts/` (M0-e-04), `testkit/src/edge/ep01.ts` and
`testkit/test/edge/repins.test.ts` (M0-x-06). Of the prototype LINES 2 to 5 stand in shape; the outline is written anew.
**The census** (S1 to S6, base → tree, the 118 towns of the round's order): refused 0 → 0, warnings 0 → 0; the last stages' roads 458 of 459 picked → 466 of 467, the one
left out relief-3000 11 on both. No walled stage of any town moves (edges, walls, gates and roads by digest, 125 towns with seven more). Scratch:
`/home/user/maps-scratch/waves/s20-build/` (`census-base/`, `census-new/` a record a town, `town.mts` and `sum.py` what makes and reads them; `mut/`, `six/`, `near/`).

180. **N-180 LINE 1 — who reads the last stage's ground on which lattice: READ, PINNED; no source moved.** On the stage's own lattice (`heldBoundary`'s `ground`):
    `outsideWall` and all it calls — `ribbonField` (its result carries that lattice), `stageBoundary` and its level set, `wallRows` (what is sound ground, and which nodes a row
    takes), `looseClusters` (which ground is dry), the report's land a road — and `capacityStep`, through `b.source`. On the slice's own, and rightly: `ringMask`, `routing`,
    `forkStarts` and `forked` (they lay ROADS, which may pass a quay), `capacityCheck`'s land (it counts chosen nodes, and none is chosen on closed ground), T itself.
    `growthArea`, `prune` and the districts read the outline and no lattice. None is left that takes the plain lattice for the stage's land; nothing to report.
    Pins: `far-bank.test.ts` (LINE 1), rivers of 60, 290 and 310 m, before and after S5d has let the stage grow on; rows on every stretch, beside the same rows read on the plain
    lattice, which do take quay; clusters as many as the wall allows. The pocket's pin is S14's own.
181. **N-181 LINE 2 — the bridge's road second at the latest: FIXED (DECLARED SHIFT), PINNED.** `outsideWall`, after `roadOrder` and before `roadWeights`; which roads lead over is read by
    `nodesOver`, the same walk LINE 4 opens the road by. Over river 1 to 45 seven towns have a bounding river; the exchange acts in five, and the far banks of all seven hold
    82.5 ha before the round and 160.4 ha with it: river 9 7.8 → 22.8, 13 3.5 → 8.6, 31 6.2 → 36.9, 34 1.7 → 9.8, 42 5.9 → 25.0; 16 and 23, where it does not act, 7.5 → 7.6 and 49.8 as
    before. Elsewhere it acts in relief-60 1, 9, 15, 17, the coarse rivers 1 and 9, river 84. A bank with no land before or after: relief-60 16 and the small town 9.
    River 33 with its centre moved, the evidence's town, was not derived again.
182. **N-182 LINE 3 — the town's outline: FIXED (DECLARED SHIFT), PINNED.** `townOutline` stands in growth/boundary.ts, exported by its file alone, for `pipeline/index.ts` hands on everything base.ts
    exports; base.ts reads what it needs (`outlineOfTown`) and hands S6 the ring; `landLeftUnder` reads the same one from `S6Input.boundary`.
    * Open land inside the last wall (land there that no district, strip, plaza or water holds): 47.3 ha in 118 towns, 0.32 at the middle, 1.6 at most → 0.0 in every one. Districts
      3 359 → 3 381, quarters 6 600 → 6 644.
    * Water gates of the last wall whose wall is more than one edge over the water after S6: 9 of 16 (river 11, 20, 38, relief-60 13, 20) → 0 of 16; the town of `bend.test.ts` green again.
    * **The water is read from the arena** (`waterRings`, holes with it) and not from `costs.water.faces`: there the gates' bank points are vertices, so the ring comes to them exactly.
    * **(b) asks piece by piece:** a piece of water goes only where every dry point of the stage the edge holds stays in the ring. Where ground hangs on the town by that water alone the water
      stays, and by (c) the wall is one edge all the same. No census town has such a piece.
    * **An edge that crosses a chord by its own vertex on it, or along it, crosses:** the prototype asked proper crossings of two sides alone. A chord whose vertex cannot be taken out of the ring
      without its sides meeting keeps it (none met).
    * The kernel refuses an overlay with no ring (`E_DEGENERATE`, `empty`); here that is an answer. Handed on as a refusal it refused an edge that holds the whole wall: a pin holds it.
183. **N-183 LINE 3 (f) — an outline pinched at a vertex: FIXED, PINNED; and one thing the line has otherwise.** `regionRing` gives the largest lobe, the first of equal ones. **EP-01/S6/zero-area is no
    refusal any more:** its plant spoils the stage's EDGE, S6 is handed the union of that edge and the wall's land, and a union has no antenna. Counted anew at its 1 000 seeds: 1 000 absorbed,
    0 refused (996 refused before M0-e-04 S8); EP-01/S6/self-touching 1 000 of 1 000 absorbed too. So its pin in ep01.ts and its row in `REFUSED` are RETIRED, not reworded, as the two others of S6 were
    (J691), and seed 3899199413 is pinned absorbed. By N-58: unlawful input, REPAIR, the same edge the same ring. An antenna handed to `settlementPerimeter` itself is refused with the
    new words as ever (`ribbon.test.ts`). The summary `docs/build/summaries/M0-x-06.json` still says 996: no seat edits one (J772 (7)); it is made anew with the next run of B-EDGE at 1 000.
184. **N-184 LINE 4 — the far bank hangs on by its bridge: FIXED (DECLARED SHIFT), PINNED.** `unwalledLattice` leaves the nodes of `nodesOver` alone: not closed, no rim but the frame's. Last stages of more
    than one part over 1 000 m²: 10 of 118 → 0 (river 9, 13, 16, 34, 42, relief-60 9, 11, 17, coarse 9, 11; river 190 and 207 outside the census too). relief-60 1 has one chosen node
    (0.05 ha) beside the 20 ha more that the exchange gives its far bank, out of its outline. The made river, one wall: one part at 60 to 260 m; at 270, 280, 290 and 300 m the far bank (5.6, 5.4, 5.3, 5.2 ha) stays a part
    of its own, for the edge spans at most twice `trace.edgeReachM` along an axis: siting's (M0-c-01), REPORTED. No mutant 'the road's nodes on the far bank's own quay': the source closes none there.
    Four pins of S14 restated, none but the road's own nodes: the made town, the town with one wall, the pocket, the top-up.
185. **N-185 LINE 5 — no road led past the wall's foot: FIXED (DECLARED SHIFT), PINNED.** (a) `forkStarts`; (b) `nearestReached` (new, exported by its file alone); (c) in `take`. Roads of a last stage nearer than
    60 m to the last wall and farther than 80 m from a gate: base ten in nine towns (relief-60 6, 16, coarse 6 (two), 11, river 21, 23, 28, 39, 43) → one. **That one is river 23's second road and no such
    fault:** it parts from `way:19` where that road itself passes 48 m from the wall and goes straight out from there; before the round too.
    Restated: three tests of `later-roads` (their switch now makes a stage WITHOUT places to fork at: no price is found for one) and `later-fork`'s CITY 1 to 4 (three of eighteen forks nearer
    than 500 m to the frame, 396 m the nearest, each on a road with no place farther in). River CITY 1's last stage moves by this line alone.
186. **N-186 tests of the folder that stood red on this base for other rounds' causes, put right in passing.** `later-bank.test.ts`: T's twin was compared with the roads S3 solved, where `growthStart` lays T anew from S4's (this
    is the item's own rule); the last stage's field was asked to be T, where S15 gives it its own; the twelve digests of the towns no river bounds were of a tree older than the base: recorded anew on
    the BASE, and only river 1's last moves by this round (281218ff7bd8d70c → 02a78a8c94913656). A whole field in a failed `toEqual` kept the run busy for ten minutes: the fields are compared
    by the first place they differ at. The made towns of that file stand in `bank-town.ts` now, the hand town of `later-fork` in `hand-town.ts`.
187. **N-187 the mutants: 25, all red** (each in the lane's one mirror, one worker, the source put back from the tree and compared; `mut/*.log`, made by `mut.py`), two of them again on whole towns.

    | line | the faults |
    |---|---|
    | LINE 1 (4) | the field on the plain lattice; the rows alone on it; S5d's growing on over it; the pocket of quay and river filled |
    | LINE 2 (5) | no exchange (also river CITY 31); only a road that has a weight exchanged, a bare bridge left bare; moved to the first place; the roads between moved up by one; asked on the plain lattice |
    | LINE 3 (7) | the union left out; the first wall's line for the last one's (three of the four towns); the ring made again where the edge holds the whole wall; the water beside a crossed chord kept; the vertex on the chord kept; ground that hangs on by that water not asked for; (f) the pinched ring as it stands |
    | LINE 4 (4) | the road's nodes closed; their rim mark kept; every node of the quay opened; a road over a bridge of 310 m alone kept open too |
    | LINE 5 (5) | each of the three rules left out ((c) also on the seven towns); the nearest node taken though it stands beside a road; of two as near not the lower |
188. **N-188 tests of other items that this round makes untrue, restated with their reason** (all of M0-e-04's `test/districts/`, by LINE 3; the addendum's (4)): `q133` (eight towns) and `ribbon-towns` (two) asked S6's perimeter to be
    the last stage's edge vertex for vertex; they ask now by `outlineFaults` (districts/support.ts) that it holds every vertex of that edge and of the last wall and has none of its own on neither.
    `loose-check` counted more than five open faces in a ring round the frame; there are four, for the scraps between the edge and the wall are the town's. `ribbon`'s two lobes: line (f).
