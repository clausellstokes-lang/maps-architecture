# P: loose patches outside the wall, and a quarter of the town outside

The owner, 25 December: plots "around the outside of a wall in uneven patches just more condensed along the roads", and at least a quarter of the town outside the walls.

## What was built

On subject L's trial tree (`joint-with-clusters.diff`, on cdfba8c5; the new file alone is `clusters.ts.txt`):

- **Loose clusters.** 2 to 8 a town, 0.4 to 2 ha each and now and then one of 3 to 5, with 60 to 250 m of open land before them. Half stand on a main road, half on a lane of their own, which may leave its road inside a suburb and come out through its flank. One side of the town in three has none.
- **A cap on the reach of a suburb,** 600 to 1 200 m by its rank. What does not fit goes into width and to the other roads.
- **Nothing for wide suburbs:** S5c's own side streets fill them, at every share.

Each cluster is a ring of its own beside the stage's edge. A first form joined it to the edge by a strip along the road. That failed twice: the district stage threw the thin land away as scraps, and strips on two roads could close a ring that streets then filled.

## Figures

Thirty towns (flat, river, relief-60, 1 to 10), the share outside drawn over [0.25, 0.45]; medians, range in brackets:

| | suburbs alone | with rows and clusters |
|---|---|---|
| refused | 0 | 0 |
| land outside, ha | 135 (106 to 176) | 133 (105 to 176) |
| farthest house from its gate, m | 1 206 (969 to 1 213) | 1 303 (1 107 to 1 380) |
| part within 100 m of a main road | 0.56 (0.43 to 0.73) | 0.58 (0.47 to 0.72) |
| clusters, % of the land outside | | 9 (5 to 12) |
| with the rows, % | | 11 (7 to 18) |

Walls, gates, bare gates and the count of districts inside are the same in all forms, on all thirty.

To blocks at fixed shares. The first two columns were cut before the rule of the large ones was added, the third with it:

| share outside | 0.25, ten towns | 0.35, ten towns | 0.45, eight towns |
|---|---|---|---|
| refused; short of land | 0; 0 | 0; 0 | 0; 0 |
| land outside, ha | 76 | 121 | 182 |
| reach of the farthest suburb, m | 1 034 (to 1 211) | 1 200 (to 1 213) | 1 209 (to 1 213) |
| part within 100 m of a main road | 0.70 | 0.62 | 0.53 |
| districts outside; the largest, ha | 13; 17 | 18; 22 | 20; 23 |
| streets outside | 104 | 158 | 200 |
| S5, s | 4.6 | 5.7 | 6.3 |
| S8, s | 96 | 112 | 125 |
| clusters, % of the land outside | 8.8 | 8.0 | 7.7 |
| blocks over 7 000 m2, all towns; the largest | 10; 9 047 | 9; 9 517 | 14; 9 517 |
| blocks with no road within 15 m | 0 | 0 | 0 |

**The upper end is 0.45.** Nothing above it was tried.

## What it does not do

- **S8's bar of 8 s is not met at any share,** and cannot be read here: this tree carries the old, slow S8, four towns ran side by side, and its time grows with the land and no faster.
- **The large blocks are mostly the clusters' own rows:** one side of a cluster stays one block, as a row along the wall does.
- **At 0.45 the clusters hold less than 8 % in some towns** (5.8 at the least): the number stops at 8.
- **2 % of the clusters' land gets no block,** most likely scraps under 1 000 m2 that a side street cuts off; not followed up.
- Four of 233 clusters fell away because a later road crossed them; their land went to the suburbs.
- **No test was run.** The lines' pins are written from the figures above.

## A fault found on the way, in the street stage itself

With the suburbs alone, 2 of 30 towns (flat 2, river 10) had over 200 km of streets in the open fields. When a street's step ends within 1 cm of the stage's edge, the next step does not see that edge, and outside nothing stops the street or its branches. The code is the same in the managing branch at a29ae0edf. The cure is five lines in growth/legality.ts: such a step is refused when it leads outward. `astray.py` measures it: none left in any run since.

## For the orders

`p-lines.json`, made by `p_lines.py`: LINE 5 for round-c04-s10.json; a line for the item that owns growth/legality.ts; four edits of round-c04-s10.json (the reach in LINE 3, the rows' share 0.08, the cells, the range of the share) and one of round-e04-s8.json (the rings).

- **Stream:** `growth.weight`, one block of 200 uniforms after LINE 3's 65 and LINE 4's 193.
- **Seams:** walls.json's `gateLaw` cells, named in the edit; ladder.json's `stageRows.outsideShare` [0.25, 0.45]; the quota in growth/capacity.ts; pipeline/base.ts hands S6 the rings.
- **The design's sentence** (S5a): "Beyond the suburbs a few loose clusters of plots stand on the main roads or on lanes of their own, each a ring of its own with open land before it, 2 to 8 a town and none on some sides of it; their land is part of the stage's drawn share."

Later milestones: a reason for each cluster (church, mill, inn, hospital); one plot in three left as a garden; single farms from 900 m out; clusters that fade after about 1350.

## The picture's data: `two-towns.jsonl`

One line a town and form, at a share of 0.30: flat 5 (one wall) and flat 3 (two walls), each as `fingers` (the suburbs alone), `rows` (with rows along the wall) and `clusters` (with both).

Fields, all lengths in cm: `share` (the land outside, of the whole); `centre`; `walls` (ring, main gates); `stages`, the last one with its `outline` and with `loose`, one ring for each cluster: all land inside these and outside the last wall is built on; `ways` the main roads; `net` every street with its class `c` and stage `s` (the clusters' lanes are among them, class `lane`); `rows` and `clusters` the lists of what was drawn (a cluster's `atCm` is the way along its road from the wall, `lanes` its lanes' lines). `ppic.py` draws from two such files.
