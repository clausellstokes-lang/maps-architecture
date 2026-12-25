
## Hardening round S7 (lane `build/M0-c-03-fix-s7`, 2026-12-25): the builder's line-by-line outcome

The session's round on what S4 does with S3's courses, the fourth link of the chain that lands as one piece (J848, J878). Choices row C-0605, ledger
row L-1108. Built on M0-c-01 S11's tree, which is "the base" below. One container, linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0.
Sources read beyond the design, all named by the brief: `C/README.md`, `design-sentences.json` and `M/fork-clean.diff` of
`docs/validation/spec-river-towns-2026-12-23/`. Mutants ran only in the lane's mirror; probes, logs and stores: `/home/user/maps-scratch/waves/build-M0-c-03-s7/`.

| line | outcome | where |
|---|---|---|
| 1: a through-road that ends less than 1 m from the map's edge | **FIXED** (declared shift), PINNED | `stage.ts` `frameEnd` and its call |
| 2: a road S4 solves again keeps its own end at the frame | **FIXED** (declared shift), PINNED | `stage.ts` `outwardCourse`, `rimByGround`, `S4Output.outward`; `types.ts` `RouteRung.target` |
| 3: a fork less than 1 m from a gate is the gate | **FIXED** (no town of this base has one), PINNED | `graph.ts` `mergePlan`, `GATE_FORK_CM`; the comment on `JunctionKeptApart` |

`commit.ts`, `route.ts` and the folder's index are as they were.

### LINE 1

* A node outside the frame goes to its foot on that side, however far out it lies; one inside takes the frame point's place where that is nearer than 100 cm in both axes.
  Where the way there would cross water the road ends at its node, as C-0250 has it. Read into the line: the new last segment, from the node before, is asked about water
  as well, off a deck end where that node is one. Rounding could lay it on a shore the two pieces clear, and the whole part would then be `unserved`.
* **Measured** (1 493 towns, below; road ends less than 1 m from the edge, base → tree): 93 → 0 of 4 078 (flat CITY 27 of 490, river CITY 8 of 160). **None lies beyond the edge on this base:**
  the 4 and 21 the line counts are gone with M0-c-01 S11, so that half stands on the made route and the unit case alone.

### LINE 2

* The three targets in turn; a target that serves the road writes its rungs after those on the way to its own end, each with `target` 'bank' or 'rim'. Where none does the record is
  as before, its last word `unserved`. The way to the 'bank' node is searched over no deck at all.
* **Read into the line:** a search cut at route.nodes ends the ladder at once, `work_cut` then `unserved` (C-0085), with no second target. The class grade limit is no part of "what
  the ground reaches"; the ladder's slope rung runs on each target.
* `S4Output.outward` holds a row for each gate whose outward part S4 committed: a part left out (`unserved`) has none.
* **Measured** (tree): 130 roads are solved again; 29 end at their own node and 101 at the bank's; no town of the families takes the third target. 115 roads end elsewhere than on the base.
  Within 5 degrees of due east or west, of the roads solved again, base → tree: river CITY 3 → 0 of 12, relief-60 2 → 2 of 14, river at the test size 14 → 7 of 67, relief-60 at the test size 4 → 2 of 10.
  River CITY 9: `gate:1/out` ended at 268 degrees and ends at 248; its own end stands across the river at 192.

### LINE 3

* As the working form has it, with the test of `alone` for both of the pair. The merge is by the pair's own distance and takes the fork's root with it.
* The count of forks under 1 m from a gate over the 1 493 towns: 0 before and after, as the line says. The merges are the same number in every family.

### Mutants (each file restored from the tree and compared; `--bail=1`, one worker)

| id | the fault | red in |
|---|---|---|
| A1, A2, A3 | the node's place kept; the frame point pushed as a second point; the water rule dropped | outward |
| A4, A5, A6, A7 | the bound at 1 m inclusive; no foot for a node beyond the line; one axis enough; the new last segment not asked about water | outward |
| B1 | all rim nodes first (the base) | outward |
| B2, B3, B13, B14 | the nearest rim node, not asked whether it is reached; decks open in that question; nearest to the start; closed edges open | outward |
| B4, B5 | the recorded nodes S3's; without the node inside the edge | outward |
| B6 | decks open in the search for the bank's node | outward |
| B7, B8, B9, B10 | the target not said; no third target; `unserved` left in a served road's record; a cut search goes on | outward |
| B11, B12 | the mask not read; the higher index of a tie | outward |
| C1, C2, C3, C4 | the gate merged into the fork; two pins merged; the bound at 8 m; a merge not recorded | graph, commit |
| C5, C9 | the test of `alone` left out; asked of one of the two | does not return (killed at 150 s) |
| C6, C7 | the bound inclusive; no merge (the base) | graph, commit |
| C8, C10 | the pair's own node moved and not its root; the roots' distance read | graph |

31 mutants, 31 red. B6 and C8 survived the first sweep: a case was added for the one, the case of the other sharpened; those run while a test file was being edited were run again.

### Census (J264, N-58)

S1 to S4 of 1 493 towns on the base and on the tree (`census.sh`, `cmp.py`): flat CITY 1 to 70, river CITY 1 to 23, relief-60 and relief-3000 CITY 1 to 15, 220 ha walled in 240 ha 1 to 30, relief-60 at the test
size 1 to 40, river at the test size 1 to 300, the small river frame 1 to 1 000.

| | base | tree |
|---|---|---|
| towns refused | 1 (small river 242 at S3, `layStrips`, S11's note; never reaches S4) | 1, the same |
| parts `unserved` | 39 | 39, the same ones |
| roads leaving, all families | 4 078 | 4 078 |
| parts off their gate / chains unsmoothed | 267 / 232 | 263 / 228 |

162 towns move and no other. No new refusal, no bug entry.

### The neighbour folders and NEAR

NEARTEXT

### Notes for the session

* **N-s7-1 (a fault of the roads as they now come; not in the lines, not built).** A road whose last lattice edge runs nearly along the map's edge goes on along it: the frame point is where that edge's ray meets the frame.
  Of 3 948 roads kept as S3 gave them the last piece is longer than 50 m on 137, than 500 m on 43 and than 1 km on 18: flat CITY 61 `gate:1/out` 4 097 m (its gate looks north-west, 327 degrees; the road ends on the east side, at 57), relief-3000 14 three roads 2 239 m each, flat CITY 2 `gate:2/out` 563 m (its node
  stands 15 m inside). The same on the base. LINE 1 says "2 m inside gets the extra point as today", so it stays. The cure would be the foot in place of the ray's point where the latter is
  farther than, say, two lattice steps; one line in `frameEnd`. I would take it into the chain.
* **N-s7-2 (LINE 2's rule at the water's edge).** The rim node nearest to a road's lost end is as a rule the last one before the river, and from 43 of those 101 nodes the last few metres to the frame are water: the road ends on the bank,
  3 to 30 m short of the map's edge (C-0250). Asking for a rim node whose way on to the frame is dry would put them on it.
* **N-s7-3.** On small river 45 the river takes both roads' common end, and the road of the south-east gate goes round the town to the west bank (its bearing 122 → 273 degrees): the line's rule,
  on a town whose S3 had sent both roads to one end north-west.
* **N-s7-4 (for M0-c-02 S10 and M0-c-04 S9).** After LINE 3 a gate may carry three ways or more, and a way may run from gate to gate. A reader that counts two ways a gate will find such a town once the gates move.
  §4.3's "each gate carries one road out and one street in" has no new text in `design-sentences.json`.
* N-s11-7 (streets nearer than their separation) is not touched.
