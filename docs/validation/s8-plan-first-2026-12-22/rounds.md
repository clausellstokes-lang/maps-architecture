# The rounds — who builds what, in which order, and what becomes moot

Owners are read from `plat/docs/build/M0-work.json` on the work tree. "Cold" is the first town of a process, "warm" the third. Bars are for the
idle cloud box, production bundle, three plain runs, the median. They stand about a third above what the prototype measured.

## Order

| # | round | owner (files) | needs | exit bar | the map |
|---|---|---|---|---|---|
| 0 | **EW and ET land as briefed** (round 2B-A, the exact kerb read; the index round) | M0-a-09; M0-a-03 | — | their own | unchanged |
| 1 | **The exact union on flat arrays.** One engine for X(F) and for `unionParts` (the wall strips), in place of the tree of scratch arenas | M0-a-08 (`arr/buffer.ts`, `winding.ts`), with M0-a-09 for the read of X(F) | EW | S3 ≤ 1.3 s; a union of a whole wall ≤ 10 ms; equal to round 2B-A's X(F) on every read of the family | **shift**: wall strips move by up to 36 cm (measured largest 35.6 cm on four towns) |
| 2 | **S5d reads faces from one list** (`capacityCheck`) | M0-c-05 (`growth/capacity.ts`) | — | S5d ≤ 80 ms; every cell's face equal to `pointLocate`'s | unchanged |
| 3 | **S8 planned first, written by `insertChain`**: the district's copy, the plan's landing rules, the closed necks, the groups, the commit rung | M0-b-03 (`infill/bentCutFabric.ts`, `stage.ts`), with M0-b-02 (`planner.ts`, `sides.ts`) | 1 | S8 ≤ 8 s cold; with grouping and neck rule off, the level digest equals the arena ladder's on the exact edge, on every seed; 0 commit rungs; the gate's `driftBeyond` 0 | **shift** (exact edge and groups): land it together with round 1 and 2B-B, one re-judging of the statistics |
| 4 | **The loader** (`loadSubdivision`), one batch a group | M0-a-07 (`faces/`), with M0-a-06 (`tx/`) for the door | 3 | S8 ≤ 4.5 s cold; digest equal to round 3's on every seed; the precondition's proof ≤ 60 ms a city | unchanged |
| 5 | **The short road edge, the kept lengths, the tuned planner** | M0-b-03, M0-b-02 | 4 | S8 ≤ 3.5 s cold, ≤ 3 s warm | the short edge only: a small shift (≤ 2.3 cm in the edge), so take it in round 3 or not at all |
| 6 | **The level digest kept cheaply at a commit** | M0-d-04 (`kernel/src/digest/`) | 4 | the digest ≤ 150 ms of S8 (measured ≈ 250 – 480 ms, a profile's share) | unchanged |
| 7 | **S5a's distance checks and smoothing pruned by boxes; S5b's routes** | M0-c-02, M0-c-04 | ET | S5 ≤ 1 s | unchanged |
| 8 | **Two planning workers** | M0-x-04 (`pipeline/`) with M0-b-03 | 5 | S8 ≤ 2.5 s warm on two workers; one root for 0, 1, 2, 3 workers | unchanged |

Rounds 1 and 2 touch no file of S8, and can run now beside EW and ET (round 1 after EW's engine is fixed, so that the two agree).
Round 8 is worth taking last or not at all: see README section 5.

## What becomes moot

- **Round 2B-B's S8 half.** S8 no longer reads a served kerb from the arena, so the read ladder (rung 1, rung 2, the undone dry runs) is needed by S9's
  commit only. S9's half stands. Its price for S8 (every read laid and undone) disappears. **Recommendation: hold 2B-B until round 3's figures, then bind only its commit ladder.**
- **Round 4 of J618 (item 988, the per-visit caches in the fabric):** moot. The copy holds what the caches would.
- **Round 3 of J618 (item 987, the index; child ET):** not moot, but no longer for S8. The loader makes no index query. S3, S4, S5, S6 and S9
  still insert chains: 0.6 s of S5 and 0.2 s of S4 are writes whose cost is mostly queries. ET's bars should be restated on those stages.
- **Item 986's derived kerb state:** moot (already reversed by round 2B's rulings).
- **Item 985's undo log:** stands.

## Tests each round adds

1. Round 1: X(F) and the wall unions against the present construction within the bound; the four-town distance table of `proto/s5.ts --s5check`.
2. Round 3: the plan's own checks on every district (tiling, exact area, no crossing); the refusal drill (`--no26`: the rule out, the commit rung must
   give the same map); the shore end (river seeds 1 – 16: seed 2 is the one that caught the prototype); a face with a hole, a court, a slit; the three work limits set low.
3. Round 4: loader against `insertChain`, digest for digest, on the stress faces.
4. Round 8: pool sizes 0 – 3, one root; a worker that answers late.
