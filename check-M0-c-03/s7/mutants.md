# check/M0-c-03-close-s7 — the mutant table (mut.py; one worker, --bail=1, seed 697821214; each file restored from the tree and compared)

LINES 1, 2, 4 against `outward.test.ts`; LINE 3 against `graph.test.ts` and `commit.test.ts`. rc 1 = a test red, 124 = stopped at the time limit.

| id | the fault | file | rc | red in (the first case) | restored |
|---|---|---|---|---|---|
| L1-a | the node's place kept under 1 m | stage.ts | 1 | a made route: 63 cm inside and 9 cm beyond it ends on the line, with no point more; 2 m inside it gets the ext | yes |
| L1-b | the frame point pushed as a second point under 1 m | stage.ts | 1 | a made route: 63 cm inside and 9 cm beyond it ends on the line, with no point more; 2 m inside it gets the ext | yes |
| L1-c | the water rule dropped at the stub | stage.ts | 1 | across water it ends at its node, 63 cm short of the line as 2 m short of it (C-0250) | yes |
| L1-d | the new last segment not asked about water | stage.ts | 1 | across water it ends at its node, 63 cm short of the line as 2 m short of it (C-0250) | yes |
| L1-e | no foot for a node beyond the line | stage.ts | 1 | frameEnds: the frame point takes the node's place under 1 m, stands beyond it from 1 m on; a node past the lin | yes |
| L1-f | the bound at 1 m inclusive | stage.ts | 1 | frameEnds: the frame point takes the node's place under 1 m, stands beyond it from 1 m on; a node past the lin | yes |
| L1-g | beyond only where both axes are 1 m off | stage.ts | 1 | frameEnds: the frame point takes the node's place under 1 m, stands beyond it from 1 m on; a node past the lin | yes |
| L2-a | all rim nodes first | stage.ts | 1 | own end on this bank, round the river: the new course ends there | yes |
| L2-b | the nearest other rim node, not asked whether the ground reaches it | stage.ts | 1 | own end across the river: it ends at the rim node nearest to it that the ground reaches, over no bridge, and t | yes |
| L2-c | decks open in rimByGround | stage.ts | 1 | own end across the river: it ends at the rim node nearest to it that the ground reaches, over no bridge, and t | yes |
| L2-d | the recorded nodes S3's | stage.ts | 1 | own end across the river: it ends at the rim node nearest to it that the ground reaches, over no bridge, and t | yes |
| L2-e | the way to the bank's node with decks open | stage.ts | 1 | to that rim node the course stays dry, though a bridge it could use would shorten it | yes |
| L2-f | the target not said on the rung | stage.ts | 1 | own end across the river: it ends at the rim node nearest to it that the ground reaches, over no bridge, and t | yes |
| L2-g | the bank step skipped | stage.ts | 1 | own end across the river: it ends at the rim node nearest to it that the ground reaches, over no bridge, and t | yes |
| L2-h | the higher index on a tie | stage.ts | 1 | rimByGround: the lower index on a tie, the start itself where it is the only one, -1 where the ground reaches  | yes |
| L2-i | the record without the node inside the edge | stage.ts | 1 | a route kept as given is unchanged, and the record holds its own nodes for it, the last inside the edge first | yes |
| L2-j | the mask not read in rimByGround | stage.ts | 1 | rimByGround: the lower index on a tie, the start itself where it is the only one, -1 where the ground reaches  | yes |
| L2-k | unserved left in a served road's record | stage.ts | 1 | own end across the river: it ends at the rim node nearest to it that the ground reaches, over no bridge, and t | yes |
| L2-l | a search cut at route.nodes goes on to the next target | stage.ts | 1 | no ground way to the frame at all: any rim node is a target, as it was before, and the rung says so; the searc | yes |
| L3-a | the gate merged into the fork | graph.ts | 1 | merges a fork less than 1 m from a gate into the gate, in either order of the routes: the gate keeps its place | yes |
| L3-b | two pins merged | graph.ts | 1 | reads the pair's own distance, whatever either was merged into before (c-03 S7) | yes |
| L3-c | the bound at 8 m | graph.ts | 1 | merges a junction into a pinned one, keeps two pinned ones apart, and does not merge one 6 m off into a gate | yes |
| L3-d | the merge not recorded | graph.ts | 1 | merges a fork less than 1 m from a gate into the gate, in either order of the routes: the gate keeps its place | yes |
| L3-e | the test of alone left out (time limit) | graph.ts | 124 | does not return: the worker hung in graph.test.ts and was stopped at 150 s (the file runs in under 10 s on the tree) | yes (by diff -rq of the mirror after the sweep; the driver's own line was overwritten by the stopped worker's last output) |
| L3-f | the bound inclusive | graph.ts | 1 | merges a fork less than 1 m from a gate into the gate, in either order of the routes: the gate keeps its place | yes |
| L3-g | the roots' distance read, not the pair's own | graph.ts | 1 | reads the pair's own distance, whatever either was merged into before (c-03 S7) | yes |
| L3-h | alone asked of one of the pair only (time limit) | graph.ts | 124 | does not return: the worker hung in graph.test.ts and was stopped at 150 s (the file runs in under 10 s on the tree) | yes (by diff -rq of the mirror after the sweep; the driver's own line was overwritten by the stopped worker's last output) |
| L3-i | a gate's pair with a node of alone reported as crossing | graph.ts | 1 | keeps a gate and a fork that near apart where the merge would lay a route across itself, and returns (c-03 S7) | yes |
| L3-j | no merge into the gate at all (the base) | graph.ts | 1 | merges a fork less than 1 m from a gate into the gate, in either order of the routes: the gate keeps its place | yes |
| L4-a | the ray's point however far | stage.ts | 1 | frameEnds: straight on where that is at most two lattice steps away, then the foot on the nearest side; an edg | yes |
| L4-b | the foot first | stage.ts | 1 | straight on across water, dry to the nearest side: it ends at that side (LINE 4) | yes |
| L4-c | the dry question asked of the first place alone | stage.ts | 1 | straight on across water, dry to the nearest side: it ends at that side (LINE 4) | yes |
| L4-d | toEdge without the run beside | stage.ts | 1 | toEdge: a course ends at its first rim node, or where a run of more than eight nodes beside the edge begins | yes |
| L4-e | toEdge without the first rim node | stage.ts | 1 | toEdge: a course ends at its first rim node, or where a run of more than eight nodes beside the edge begins | yes |
| L4-f | toEdge without keep | stage.ts | 1 | toEdge: a course ends at its first rim node, or where a run of more than eight nodes beside the edge begins | yes |
| L4-g | the record outward uncut | stage.ts | 1 | a cut that would fall in the middle of a bridge moves on to its far bank | yes |
| L4-h | dry not asked at the call (ignored) | stage.ts | 1 | water before the frame at that rim node: the nearest one with dry ground there, and the road ends on the edge  | yes |
| L4-i | the bank's node by distance alone when both kinds are there | stage.ts | 1 | water before the frame at that rim node: the nearest one with dry ground there, and the road ends on the edge  | yes |
| L4-j | nine nodes beside the frame allowed | stage.ts | 1 | toEdge: a course ends at its first rim node, or where a run of more than eight nodes beside the edge begins | yes |
| L4-k | a cut in the middle of a bridge stays there | stage.ts | 1 | a cut that would fall in the middle of a bridge moves on to its far bank | yes |
| L4-l | the course not cut at all | stage.ts | 1 | a cut that would fall in the middle of a bridge moves on to its far bank | yes |
| L4-m | a wet node before a dry one | stage.ts | 1 | own end across the river: it ends at the rim node nearest to it that the ground reaches, over no bridge, and t | yes |
| L4-n | three lattice steps straight on | stage.ts | 1 | frameEnds: straight on where that is at most two lattice steps away, then the foot on the nearest side; an edg | yes |
| L4-o | beside within one step | stage.ts | 1 | toEdge: a course ends at its first rim node, or where a run of more than eight nodes beside the edge begins | yes |
| L4-p | the run's start though the rim comes first | stage.ts | 1 | toEdge: a course ends at its first rim node, or where a run of more than eight nodes beside the edge begins | yes |
| L4-q | eight nodes beside the frame are cut | stage.ts | 1 | toEdge: a course ends at its first rim node, or where a run of more than eight nodes beside the edge begins | yes |
| L4-r | dry ignored inside rimByGround | stage.ts | 1 | water before the frame at that rim node: the nearest one with dry ground there, and the road ends on the edge  | yes |

47 mutants, 47 red, 0 survived. All restored: True (m1, m2, m3: `diff -rq` of packages/layout/src and packages/layout/test against the tree, no difference, 2026-12-25 19:22).

## The second seat's two (mirror m0, one worker, no bail, seed 697821214; `mutx.py`, `mutx2.py`, then both together under NEAR at full strength, `nearx.sh`)

| id | the fault | file | rc | result | restored |
|---|---|---|---|---|---|
| X-1 | a place at the frame taken only where the foot, the last place, is dry too | stage.ts | 0 | SURVIVES: outward.test.ts 23 of 23 green (mut/X-1.log); NEAR with X-1 and X-2: 170 green, 23 red, the tree's 23 names (nearx.log) | yes |
| X-2 | the row of `outward` pushed whether the part was kept or given up for water | stage.ts | 0 | SURVIVES: outward.test.ts 23 of 23 green (mut/X-2.log); NEAR as above | yes |

X-1 on the 1 393 census towns with water (census-x1/, against census-tree/): 11 towns' S4 differs, 11 roads end 9.8 to 28.4 m short of the edge with a dry way straight on; refusals and unserved parts the same.
49 mutants, 47 red, 2 survived. m0 restored after each run (cmp and diff -rq against the tree: no difference).
