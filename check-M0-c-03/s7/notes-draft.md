## Closing check of S7 (lane `check/M0-c-03-close-s7`, 2026-12-25), for M4 and the session

Verdict file `checks/M0-c-03-s7.md`. The four lines are confirmed fixed and pinned (47 mutants of my own, all red); the rows below are notes, none a failing line.

| id | observation | suggested handling |
|---|---|---|
| Q-1 | **A question for the managing seat (J825 (3), J871), about ledger row L-1108.** The builder's row says it ran one text search over `docs/validation/spec-river-towns-2026-12-23/M/README.md`, "run by mistake", which "returned no line". LINE 3 names one file of that folder, `M/fork-clean.diff`. I did not open the file. | The managing seat says whether that file holds research, capture or reference data. My verdict on every line of code stands without it. |
| K-s7-1 | Confirms the builder's N-s7-5: `toEdge` cuts at the first rim node whatever stands before the frame there, so a road led to a dry bank node can be cut one node earlier at a wet one and end short of the edge (@@K1@@). Fails safely (C-0250). | M4, or the seam of the later roads (M0-c-04 S9): a cut that asks `dry` of the rim node, in `stage.ts` and `mainRoads.ts` alike. |
| K-s7-2 | `frameEnds` gives the foot on the nearest side even where the last edge leads away from it (prev (9990, 5000), last (9000, 5000) in a 100 m frame: the foot (10000, 5000) lies back over the road's own last piece). A course cut by `toEdge` comes towards the frame at its last node; no town of the census has it. Contrived. | M4: a test that a road's last piece turns by a right angle at most; or the side the last edge leads to. |
| K-s7-3 | Where the place under 1 m is refused because the new last segment, from the point before, would cross water, the road ends at its node; the second place is not tried. Contrived (a shore within 1 m of the frame). | M4. |
| K-s7-4 | Straight on is taken up to exactly two steps even where the road runs along the frame less than 1 m inside it (prev (9950, 2000), last (9950, 5000): 50 m along the border, 50 cm inside). As the line words it; a node that near the frame is a rim node and the course is cut at the first. Contrived. | M4. |
| K-s7-5 | Census, my own driver and measures (S1, S3, S4; 1 493 towns): @@CENSUS@@ | none; the figures for the session. |
