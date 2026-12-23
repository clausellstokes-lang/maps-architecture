# Three small rounds: M0-a-04 S8, M0-d-08 S3, M0-f-02a S5 (spec child EU, 2026-12-22)

Drafted on the design branch's head eb44e7de, Node 24.12.0. Each line was built once in a worktree and its mutants run in
copies of that tree; nothing under `plat/` is changed here. The builder of each round re-derives its own code and runs.

| file | what it holds |
|---|---|
| `spec-M0-a-04-S8.json`, `spec-M0-d-08-S3.json`, `spec-M0-f-02a-S5.json` | the entries, composed by `tools/session/compose_entry.py` |
| `probes/round-*.json`, `probes/rounds.py`, `probes/figures.json` | the composer's inputs and the script that writes them |
| `probes/pins.diff` | the tried form of all three rounds, against eb44e7de |
| `probes/mutants.py`, `mutants.txt` | the mutants as applied, and their output |
| `review.md` | the refuter's report |

## Are the rows still real?

Yes, all three, by the mutants run on the head's code (`mutants.txt`):

- **Q213 (b), N-c7-1.** The note says no mutant tried survives. Two do: a fallback that is right on a run's end sub-edges
  and takes the neighbour on an interior one, after or before. Each passes every test the step1-2 folder had, at full
  strength in both projects (282 passed); only the new case is red (2 failed: the case in each project).
- **Q214 (a), N-19 – N-22.** The old test file run beside the new one: A-PERF, A-HR, N-NEST-DATE, N-NEST-HR, FLOOR, and
  two of ours (`ns <= 0`, `Math.round`) leave the old one green and the new one red. HRPREV was red on both in this run;
  on the old file that depends on the run's nanoseconds.
- **Q214 (b), N-16.** With the old reading, `applyFallback(jobs, 1)` cuts the sizes and records `applied: 1`.

## What each round rests on

**M0-a-04 S8 — one line, tests only, no shift.** One arena with a run of three sub-edges and two positions on the middle
one. One position cannot do it: near the middle sub-edge's first end, the sub-edge before gives the same vertex. The arena
is written in `placement.test.ts`, because `support.ts` is imported by 96 kernel test files (N-c7-2). The row's other form,
a finer vertex on `chordArena`'s chords, is left out: it changes a generator three B-FUZZ properties share, one of which
asserts from "these arenas hold L0 and L1 only".

**M0-d-08 S3 — four lines, tests only, no shift.** One file. The one departure from the notes is N-22: `Number.isInteger`
on the true clock is a chance pin (whole milliseconds × 10 are whole without the floor; × 0.1 is whole on every tenth), so
the line asks for exact values on the test's own base clock.

**M0-f-02a S5 — one line.** `const fb = on === true` in `applyFallback`, no export changed. No shift for `true` and
`false`; a declared one for a value forced past the type, which no caller in the tree passes.

## Runs

| run | result |
|---|---|
| placement (two projects), dilation, tiers/runner tests with the change | 4 files, 92 / 92 |
| bench/test/tiers with the change; tier-jobs/units | 76 / 76; 14 / 14 |
| lint; build, with the change | 0; 0 |
| mutants | `mutants.txt` |

Not run here: RELATED@1000 of any round (the round's own gate).

## The review

The refuter found every line standing and asked for four changes of wording, none blocking; all four are folded: which
control mutant is red on which old case (a-04), RELATED's scope stated as replacing rule (6)'s (a-04, d-08), five survivors
and a sixth that dies by chance (d-08), and RELATED's 15 files named (f-02a). It also ran the shim's tests six times under
load, all green.

## Left out

- Q213 (a): M0-a-13's, routed to Q181's merged round.
- The B-FUZZ form of N-c7-1, for the reason above.

## Questions for the parent, with a recommendation

1. **RELATED for the two tests-only legs.** The entries set it to the changed test file alone, which nothing imports. Round
   S7 of M0-a-04 ran it over `placement.ts` (about four hours, 539 files) though no source had changed.
   *Recommendation: keep the entries' scope.*
2. **N-22's pin** differs from the row's words (exact values on a base clock, not `Number.isInteger`).
   *Recommendation: accept.*
