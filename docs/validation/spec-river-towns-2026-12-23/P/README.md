# P: loose patches outside the wall, and a quarter of the town outside

The owner, 25 December: plots "around the outside of a wall in uneven patches just more condensed along the roads", and at least a quarter of the town outside the walls.

**Filed by the managing seat (25 December).** Bound as docs/validation/ribbon-switch-2026-12-25/round-c04-s15.json, four lines: weights, cap, rows, clusters. The line on the bridge's road went to round-c04-s20.json beside it, for it needs the river's rounds. The trial's whole tree (`joint-with-clusters.diff`), the picture's data (`two-towns.jsonl`), the scripts, `fold/` and `c05-s10/` stand on wip/child-river-towns @ 0e97cff25 alone.

## The three lines

| line | where | file |
|---|---|---|
| a street does not walk out of its stage | M0-c-05 S10, bound to wip/wall-joined-2 @ ccc53f28 | `c05-s10/` (round, cure, test) |
| a suburb ends at a reach of its own | M0-c-04 S15, after its LINE 1 | `cap/` |
| loose clusters of plots | M0-c-04 S15 LINE 4, with one edit of M0-e-04 S8 | `line-loose.json`, `clusters.ts.txt` |

**The whole order is `fold/round-c04-s15.json`:** weights, cap, rows, clusters, the bridge's road. The first line went to another round, which closes the same hole with three more.

The whole trial tree is `joint-with-clusters.diff`, on cdfba8c5.

## The clusters

2 to 8 a town, 0.4 to 2 ha each and one or two of 3 to 5 where much land is asked, with 60 to 250 m of open land before them. They stand on a main road, or on a lane of their own that may leave its road inside a suburb and come out through its flank. One side of the town in three has none. No two are alike: each side of the lane has its own length and beginning and stands in two parts of different depth, a quarter of the small ones is built on one side alone, and the lane bends twice.

Each is a ring of its own beside the stage's edge. Joining it to the edge by a strip along the road was tried and fails: the district stage threw the thin land away as scraps, and strips on two roads can close a ring that streets then fill.

## Figures

Measured with one depth a side; with two, ten towns to S6 kept the counts and the land, none refused.

Thirty towns (flat, river, relief-60, 1 to 10), the share outside drawn over [0.25, 0.45], `outsideLeastHa` 3, the cap on; medians, range in brackets:

| | suburbs alone | with rows and clusters |
|---|---|---|
| refused | 0 | 0 |
| land outside, ha | 135 (106 to 176) | 135 (105 to 176) |
| farthest house from its gate, m | 1 206 (993 to 1 213) | 1 285 (1 198 to 1 392) |
| part within 100 m of a main road | 0.55 (0.43 to 0.72) | 0.57 (0.46 to 0.71) |
| clusters, % of the land outside | | 8 (5 to 12) |
| with the rows, % | | 10 (6 to 17) |

Walls, gates and bare gates are the same in all forms on all thirty; the count of districts inside too, but for relief-60 2 with 17 in place of 16, which the law allows.

Ten towns to blocks, all three kinds of land outside:

| share outside | 0.25 | 0.45 |
|---|---|---|
| refused; short of land | 0; 0 | 0; 0 |
| land outside, ha | 76 | 182 |
| farthest suburb; farthest house, m | 1 034; 1 210 | 1 207; 1 305 (1 433 at the most) |
| part within 100 m of a main road | 0.67 | 0.52 |
| districts outside; the largest, ha | 12; 17 | 18; 24 |
| streets outside | 97 | 206 |
| S5; S8, s | 4.3; 100 | 5.8; 145 |
| blocks over 7 000 m2, all ten; the largest | 5; 9 890 | 17; 12 160 |
| blocks with no road within 15 m | 0 | 0 |
| clusters' land with blocks on it, streets apart | 0.99 | 1.00 |

The cap alone, at five shares up to 0.55: `cap/figures.txt`. An earlier form of the clusters (square, alike) at 0.25, 0.35 and 0.45: `results-first/`.

## What it does not do

- **S8's bar of 8 s is not met at any share** and cannot be read here: this tree carries the old, slow S8 and four towns ran side by side.
- **A cluster's side stays one block,** as a row along the wall does; some of the large blocks are such.
- **At 0.45 the clusters may hold as little as 5 %:** their number stops at 8.
- Ten of 229 clusters fell away because a later road crossed them. Their land is lost: the stage is that much short, for S5d makes a shortfall good only past its tolerance.
- One lane of 284 was refused for a sharp corner at its road, and seven ran within 30 m of another given lane; the line now has a rule against each, not run in the trial.
- **Tests were run for the first line alone.** The pins of the other two are written from the figures.

**Stream:** `growth.weight`, one block of 632 uniforms after the 65 of the shares and the 193 of the rows.

**The design's sentence** (S5a): "Beyond the suburbs a few loose clusters of plots stand on the main roads or on lanes of their own, each a ring of its own with open land before it, 2 to 8 a town and none on some sides of it; their land is part of the stage's drawn share."

Later milestones: a reason for each cluster (church, mill, inn, hospital); one plot in three left as a garden; single farms from 900 m out; clusters that fade after about 1350.

## The picture's data: `two-towns.jsonl`

One line a town and form, at a share of 0.30: flat 5 (one wall) and flat 3 (two walls), each as `fingers` (the suburbs alone), `rows` (with rows along the wall) and `clusters` (with both).

Fields, all lengths in cm: `share` (the land outside, of the whole); `centre`; `walls` (ring, main gates); `stages`, the last one with its `outline` and with `loose`, one ring for each cluster: all land inside these and outside the last wall is built on; `ways` the main roads; `net` every street with its class `c` and stage `s` (the clusters' lanes are among them, class `lane`); `rows` and `clusters` the lists of what was drawn (a cluster's `atCm` is the way along its road from the wall, `lanes` its lanes' lines). `ppic.py` draws from two such files.
