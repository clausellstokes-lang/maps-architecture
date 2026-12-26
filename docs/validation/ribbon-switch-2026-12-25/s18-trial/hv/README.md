# M0-c-04 S8: the last round of the later walls and main roads (child HV). IN WORK, 2026-12-26

Base of the edge trial: wip/j3-ahead @ 260b53dd with M0-c-04 S17's prototype (s17-trial/on-j3-ahead.patch, all four lines). Rows 3 to 5: wip/wall-joined-3 @ eb6b5101.

* Q392: cause is the cut at the map's edge. `toEdge` (backbone/stage.ts, M0-c-03's) cuts only at a rim node or where more than 8 nodes stand beside the edge. trial/edge-prototype.patch cuts at the first node within 60 m that has dry ground before the edge. First 17 of the 77 towns: later runs 16 to 0, first roads 6 to 0; no road, gate or map lost. The rest is being laid (raw lines: branch wip/child-c04s8-runs, hv/).
* Q381: the same patch leads S5b to frame nodes with dry ground. Not counted yet.
* Q302: `crossingOf` in `roadFault`, in the same trial with a counter. Not counted yet.
* Q375: the far bank no road takes is closed on eb6b5101 (river, 400 ha, seed 203: 0 cells beyond, 600 before; trial/far.mts). The bridge of 270 to 300 m is open.
* Q384, Q394: read from the trial's lines (trial/rest.py). Not counted yet.
* Q135: trial/dry-run.patch; span.test.ts 14 of 15 green, the one red is the pin of the always-refused batch.

Still to do: the 160 further towns, the texts of the lines, the refuter, the hand-back.

## Added 05:48Z by the managing session: Q399, Q403, Q402

* trial/lanes-and-tails.patch (on top of edge-prototype.patch). Q399: a loose group's lane that would run over 20 m through a suburb leaves its road farther out, or on the other side (`onLane`). Q403 (a): a chain's end of single lattice nodes is no land, its hectares go elsewhere (`outsideWall`). River 30: 13s 2 to 0, 13r 1 to 0, eight groups before and after, land as asked. Next: the 160 towns, sheet to S6 (lay6.sh is towns/lay.sh as it was, with SIX=1).
* Q402: counted only on the tree with S23; not begun.
* Q403 (b), (c): cause not read yet.
