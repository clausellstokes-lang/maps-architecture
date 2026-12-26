# Does the lattice show in the roads? (managing session, 2026-12-23, 08:15Z)

Asked by child FR's trial picture (docs/validation/spec-river-towns-2026-12-23/F/four-towns.png on wip/child-river-towns, 45cd7815):
the new country roads seem to run in three directions.

**Read from the picture** (`picture-directions.py`; the direction of a road over about 110 m, country roads only): the share of the
length within 7.5 degrees of 0, 60 or 120 degrees, where an even spread gives 0.25.

| town | today | trial |
|---|---|---|
| A, flat | 0.70 | 0.68 |
| B, flat | 0.32 | 0.65 |
| C, river | 0.51 | 0.67 |
| D, gentle hills | 0.64 | 0.65 |

**A small model** (`grain.mjs`, `pull.mjs`; own code: a hexagonal lattice of 25 m, each point moved by up to 5 m, FR's grain of the land
with furlongs of 250 m, 8 maps, 9 roads of 1.7 km each):

| form | share near an axis | detour | swing |
|---|---|---|---|
| six directions, no grain | 0.25 | 1.043 | 0.035 |
| six directions, grain k = 2 | 0.51 | 1.138 | 0.128 |
| the same, no price up to 30 degrees off the grain | 0.51 | 1.155 | 0.131 |
| six, k = 2, the course pulled taut over the land's true cost (pieces of 6, 12, 20 steps) | 0.47, 0.45, 0.44 | 1.11, 1.10, 1.10 | 0.12 to 0.13 |
| twelve directions, no grain | 0.22 | 1.005 | 0.018 |
| **twelve directions, grain k = 2** | **0.26** | **1.128** | **0.129** |

So the cause is not that roads look for fields that lie along the lattice (they pass such fields no more often than others: 0.26). In a
field whose grain lies between two axes, every mix of steps along the two costs the same, and the search returns long legs. Twelve
directions cure it and keep the study's figures (detour 1.13, swing 0.12). One danger to settle in the real code: a long step crosses the
short edge between its two common neighbours, so two roads could cross where there is no node.

Not tried here: the real towns, slopes, water, the travel-cost field that the edge is read from.
Runs: `node grain.mjs run '[["six",2],["12",2]]' 0 8`; `node pull.mjs 0 8`.
