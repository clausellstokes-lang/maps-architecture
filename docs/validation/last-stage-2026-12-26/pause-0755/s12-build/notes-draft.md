
## Hardening round S12 (lane `build/M0-c-03-fix-s12`, 2026-12-26): the builder's outcome

One line (queue row Q392): a main road that has come to the map's edge leaves the map there. Choices row C-1260, ledger row L-2200. One container, linux:Intel(R) Xeon(R) Processor @ 2.80GHz:4cpu:16gib, Node 24.12.0, shared with another session's runs.
Read outside plat/, named by the brief: `docs/validation/last-stage-2026-12-26/` (the review of the order, the prototype, the counting scripts, the lists of reds). Base: the integration tree at 73647546; probes, counts, mutants and logs: `/home/user/maps-scratch/waves/build-M0-c-03-s12/`.

| line | outcome | where |
|---|---|---|
| 1 (a): the cut | **FIXED** (declared shift), PINNED | `stage.ts` `toEdge`, `AT_EDGE_CM`, `WAY_OUT_CM`; `BESIDE_STEPS` and `BESIDE_NODES` are gone |
| 1 (b): the way out from a cut before the rim | **FIXED** (declared shift), PINNED | `stage.ts` `frameEnds`, `aslant`, `OFF_RIM_STEPS`, `ALONG`, `ASLANT` |

No signature, export, message or file format changes; no line of `heldNode`, `keptIndices` or the held corridor is touched, and `toEdge` knows of the gate only its argument `keep`. `growth/mainRoads.ts` gets both rules by its calls and is not edited.
The code is the prototype's rule written anew. **It lays every one of the 237 towns as the prototype does**, main roads, side streets, walls, gates and the stages' records alike. One difference, which no town meets: a road square to a side that leads AWAY from it gets the foot once, where the prototype gave the same place twice.
Its numbers 60 m, 75 m and 30 degrees are our own choice; no source gives them.

### The count (237 towns, S1 to S6, their walls drawn; `trial/edge.py` and `trial/moved.py`; the base's lines are the session's, `hv/r0`)

| | base | tree |
|---|---|---|
| towns refused / towns whose log holds a refused stage / rows `unserved` in the run's own report | 0 / 0 / 0 | 0 / 0 / 0 |
| main roads beside the edge for 60 m or more: later roads (towns), first roads (towns) | 118 (94), 34 (28) | 6 (6), 0 |
| the same in metres | 16 034 and 4 631 | 756 and 0 |
| loose ends 1 to 100 m short of the edge: later, first | 8, 0 | 8, 0, the same roads |
| main roads by stage 1, 2, 3 | 2 584, 1 009, 758 | 2 584, 1 007, 759 |
| ends on the edge / main gates / picks unserved | 2 872 / 2 566 / 95 | 2 871 / 2 565 / 97 |
| the longest last piece | LASTB | LASTT |

* **The six runs that are left, each named by the order.** On one even slant out of the map, as on the base: river 76 `way:101` (73 m, the same line to the centimetre), relief-3000 26 `way:115` and 41 `way:106` (65 m each). Roads that START on a standing road at the edge, which `toEdge` cannot see (M0-c-04 S8's): flat 22 `way:109` (256 m), relief-60 6 `way:71` (127 m), river 6 `way:77` (170 m).
* **The eight short ends**, relief-60 24 `way:67`, 35 `way:24`, 39 `way:22`, 44 `way:100`, river 35 `way:74`, 39 `way:62`, 51 `way:71`, 64 `way:65`, 13 to 29 m: at the last node of each every place of `frameEnds` lies across water, read from the calls. M0-c-04 S8's.
* **Towns whose number of roads or gates changes:** the six the order names, and no other. In each a later stage's pick finds no way in on one side and finds one on the other, for the later roads before it lie elsewhere. Roads of stages 2 and 3, gates, picks unserved, base to tree: relief-3000 29 (5, 6; 10; 2 to 6, 5; 11; 1), 32 (7, 2; same; 2 to 7, 4; same; 0), 37 (4, 3; 12; 3 to 2, 3; 10; 7), 38 (5, 6; 11; 2 to 6, 5; 12; 1), 44 (10; same; 1 to 9; same; 2), 48 (7, 4; 13; 0 to 6, 5; 12; 1).
  First roads and the gates of the first wall are as many as on the base in all 237.
* **DECLARED SHIFT:** 222 of the 237 towns move. Of the 1 113 places where a first road leaves the map 971 are the same, 25 move by up to 10 m, 75 by 10 to 60 and 42 by more; of the 1 758 of later roads 1 262 are the same. A later wall differs in 8 towns, the side streets in 85. The first wall and its gates never.
* **The towns that do not move**, 15, to the byte: UNMOVED.
* **The bar on the byte.** Every call of `toEdge` in the 237 towns was laid by the old rule and by the new one side by side (CALLS calls, CHANGED with another cut or another place at the frame). None of a course that the base cuts at its first rim node, after at most 75 m at the edge and with dry ground within eight nodes, comes out otherwise, but for forks that START on a rim node: REVIVED
  Every town that moves has a main road on the base that is outside that class, and none of the 15 that stand has one. A second cut of a cut course, which S5b makes, changes nothing in any call.

### Pins

`outward.test.ts`, on made lattices, each course on all four sides and cut twice: 'a course ends at its first rim node, or …', 'the way counts from the first node at the edge …', 'with water before the frame at the cut …', 'frameEnds: from a road cut more than a step and a half …'; '50 m inside, on an edge at 27 degrees …' through S4 itself (the slanted way wet: the foot; both wet: its node).
`edge-towns.test.ts` (new, eight towns, S1 to S5, a test each): flat 52, river 55, flat 19 (first roads), river 21, flat 13, flat 9 (later); flat 27, every main road by digest, the base's; river 76, `way:101` by digest, the base's. On the base seven of the eight are red, each by the very road the count names, and flat 27 is green.

**Cases restated** (what they said before):

| case | before | now |
|---|---|---|
| `outward`, 'toEdge: a course ends at its first rim node, or where a run of more than eight nodes beside the edge begins' | eight nodes beside the frame stay, nine are cut | the way in metres, 75 and 75.01 |
| `outward`, `frameEnds` at 'at most two lattice steps away' | its three examples of the nearest side stood 20 lattice steps from it | the same points at one step |
| `outward`, flat CITY 61 | no last piece over 60 m | none over 121 m |
| `outward`, flat, river and relief-60 CITY 1 to 5 (`readEnds`) | the same 60 m; relief-60 was red with the change | 60 m, or from a node more than a step and a half inside at most twice its distance from the frame |
| `outward`, 'a cut that would fall in the middle of a bridge …' | a road that comes to a rim node on the far bank | that road leaves the map there and no cut falls on the bridge: a road that runs on along the far bank behind a ditch, no rim node on its way; `toEdge` leaves it between the two banks, S4 moves it on (E27) |
| `meet`, S8's 'at most eight on' | the ninth node is not taken | it is |

### Mutants (32, all red; `mut.py`, on `toEdge`, `frameEnds`, the bridge and the 50 m case of `outward` and `meet`, green without a mutant)

| id | the fault |
|---|---|
| E1, E2 | the cut at the first rim node always; at the first node at the edge always |
| E3, E29 | 50 m for 60; 70 m |
| E4, E5 | counted from the start: the first node at the edge; the first rim node |
| E6 | the dry search bounded to eight |
| E7, E8, E9 | the slanted place left out; its sign turned; the corner's bound left out |
| E10, E31 | the new places given at one step too; from two steps on alone |
| E11 | 'on that same side' left out |
| E12 | `keep` read as a constant |
| E13, E14, E15, E16, E32 | the way 76 m; 74 m; 75 m exactly too long; not read where no rim node is; counted in nodes |
| E17, E18, E19, E20 | water before all: the cut though there is a rim node; the whole course; a node farther in taken; no search |
| E21, E22, E23, E24 | straight on up to 2.2 times; to 1.8; never past two steps; the slant at twice the distance |
| E25, E26, E30 | no foot after the slant; the foot twice; the foot first |
| E27 | a cut on a bridge stays there |
| E28 | a rim node farther in than 60 m not at the edge (survived the first sweep: a pin added; no lattice of ours has one, its rim nodes stand up to 30 m in) |

### NEAR and the neighbour folders

NEARTEXT

**Gates** (after the last edit): GATES. RELATED@1000 is not run (the round's entry). No test of the folder reads sources from disk (J812).

### Notes for the session

* **N-s12-1 (M0-c-04's).** `forkTo`'s call asks `toEdge` with `keep` 1 and gives a course of fewer than three nodes up. A fork that starts on a rim node was always cut to one node and given up on the base; it is counted from where it has been farther in now, and stands. River 6 has two such calls: `way:77` of the count.
* **N-s12-2 (M0-c-04's text).** The comment at `lined`'s call of `frameEnds` (growth/mainRoads.ts) still says "straight on where that is near, else on the side nearest to the node".
* **N-s12-3.** `outward.test.ts` 'river CITY 10' stays red as on the base: no road of that town leaves straight on with its foot across water any more. The made case beside it ('dry straight on, across water to the nearest side') holds the clause.
