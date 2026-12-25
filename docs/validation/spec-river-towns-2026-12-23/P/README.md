# P: loose patches outside the wall

First data for the picture; the figures follow. `two-towns.jsonl` has one line a town and form: flat 5 (one wall) and flat 3 (two walls), each as `fingers` (the suburbs at the gates alone), `rows` (with the rows along the wall) and `clusters` (with rows and loose clusters).

Fields, all lengths in cm: `centre`; `walls` (ring, main gates); `stages`, the last one with its `outline`, all land inside it and outside the last wall is built on; `ways` the main roads; `net` every street with its class `c` and stage `s` (the clusters' lanes are among them, class `lane`); `rows` and `clusters` the lists of what was drawn (a cluster's `atCm` is the way along its road from the wall, `lane` its lane's line). A cluster is joined to the town in the outline by a strip 7 m wide on its road, or 2.8 m on its lane: the road drawn over it hides it. `ppic.py` draws from two such files.
