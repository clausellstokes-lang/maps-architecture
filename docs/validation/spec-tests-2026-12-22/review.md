# Refuter's review: M0-a-04 S8, M0-d-08 S3, M0-f-02a S5 (2026-12-22)

**Verdict: all six lines stand. No blocking change; four minor ones, all to wording.**

Runs were made in a copy of the worktree, /home/user/maps-scratch/refute/plat (eb44e7de + probes/pins.diff), on Node 24, each
as `corepack pnpm exec vitest run --maxWorkers=1 <file> [-t …]`. The mutants were applied by scripts of the refuter's
(refute/m.py, refute/m2.py), the sources restored and compared with `cmp` after them. For M0-d-08 the edits themselves are
probes/mutants.py's, checked against dilation.ts, plus two of the refuter's own.

Not repeated here: the whole step1-2 folder under the mutants, the whole of bench/test/tiers under the mutants,
RELATED@1000, the whole-tree lint checks and the build. For the first two the entries' figures agree with mutants.txt.

## Common to the three

- Owns: every file edited is inside its item's owns (plat/docs/build/M0-work.json). The hashes of the src files and of the
  edited tests equal the landed records of the three items, so "show the hashes" can be carried out.
- `eslint` on the four changed files: exit 0. `tsc -p <package> --noEmit` for kernel, testkit and bench: exit 0 each.
- `vitest related` with a filter that matches nothing: placement.test.ts selects itself in two projects, dilation.test.ts
  itself alone. "A test that no other file imports" is true of both.
- Scan greps: step1-2 gives source.test.ts; testkit/test/determinism gives nothing, as the entry says; bench/test/tiers
  gives exec, manifest and runner.test.ts.
- bench/test/tiers, bench/test/tier-jobs, source.test.ts and five scan tests of other folders (testkit oracles/isolation,
  edge/hardening; kernel tx/source, geom/dmath-only, gate/no-elevation), with the change: 17 files, 218 / 218.

## M0-a-04 S8

**LINE 1 — STANDS.** placement.test.ts, both projects:

| `fallback`'s index | result |
|---|---|
| clean | 54 passed |
| after, interior only | 2 failed, 52 passed |
| before, interior only | 2 failed, 52 passed |
| F1g (after, clamped) | 4 failed, 50 passed |
| F1g2 (before, clamped) | 4 failed, 50 passed |

- The pin reaches the search's fallback and not the early exit: a print in the source gave `fb k=3 j=1 tried=53`, and it
  was reached for both positions (1 600 and 1 960).
- The arena comment is true: attractCm is 26, so the candidates near 1 960 end at x = 1 986, within minEdge (25) of the
  spoke's end (1 980, 2 008).
- The case is integer geometry with no clock and no random draw: nothing in it can flake.
- The reason for leaving `chordArena` alone is true: bfuzz.test.ts calls it in three properties, and line 225 argues from
  "these arenas hold L0 and L1 only".
- NO SHIFT holds: no file under src/ changes.
- Wording only: changes 1 and 2.

## M0-d-08 S3

Mutants, old test file beside the new one, `-t 'every clock the host layer reads'` (clean: 12 passed):

| mutant | old file | new file |
|---|---|---|
| A-PERF | green | red, 'the clocks start near the true time' |
| A-HR | green | red, the same test, and N-21 |
| N-NEST-DATE, N-NEST-HR | green | red, 'restores every clock …; nests' |
| N-NEST (performance.now) | red | red |
| HRPREV | green in this run | red, N-21 (and, by chance, the × factor test) |
| `ns <= 0` | green | red, N-21 |
| FLOOR, `Math.round` | green | red, N-22 |
| `s -= 1` dropped (refuter's) | green | red, N-21 |

**LINE 1 — STANDS.** The bracket is right: the anchor A and the read R satisfy p0 ≤ A ≤ R ≤ p1, so A + 10 (R − A) lies in
[p0, p1 + 9 (p1 − p0)] whatever time passes between the reads. hrtime is exact in integers.

**LINE 2 — STANDS.** The three stubs are put back in `finally`. `step` still moves on `performance.now` reads alone, so the
negative control's clock is unchanged; its tests pass (whole file, 11 passed).

**LINE 3 — STANDS.** Exact on the base clock. That HRPREV dies only by chance on the old file is confirmed: red there in the
session's run, green in this one.

**LINE 4 — STANDS.** The entry is right against the note: `Number.isInteger` on the true clock would be a chance pin.
Reading `new Date()` without the floor survives, but it is an EQUIVALENT mutant (the Date constructor truncates to whole
milliseconds): no pin is asked for.

**Load and suspension.** Six runs of the shim's tests beside four busy processes, the test's process group stopped and
resumed 244 – 287 times in each: six exit 0, 7 passed each. No new assertion is racy.

Wording only: changes 2 and 3.

## M0-f-02a S5

**LINE 1 — STANDS.** runner.test.ts, `-t 'fallback switch'`: clean 9 passed. The old reading, the raw value in the cut alone and
the raw value in the record alone: 1 failed, 8 passed each, the pin (sizes `[5000, 25, 10, 10, null]` for the first two,
`applied: 1` for the third).

- The callers are as stated: `runTier` alone in src/ (`const fb: boolean = opts.fallback === true`); three test files, all
  with `true` or `false`.
- No second site: the command line's `fallback` is a local boolean set by `--fallback` (tiers/index.ts).
- The declared shift is stated correctly: `true` and `false` give what they gave.
- One omission: change 4.

## Changes demanded

1. **Minor — M0-a-04 S8, LINE 1, `required_change`.** "F1g and F1g2 still red on N-c5-1 and N-c6-1" can be read as each red on
   both. Each is red on one of them, and also on the new case (4 failed: two cases × two projects; the names are in
   mutants.txt and in note N-c7-1). Replace with: "F1g still red on N-c5-1 and F1g2 on N-c6-1, each now red on the new case too".

2. **Minor — M0-a-04 S8 and M0-d-08 S3, the RELATED sentence.** Rule (6) of the same clause says RELATED@1000 "as the brief above
   says", and the brief (workflows/23-build-m0-waves.js) runs it over "every source file under packages/*/src/ the item
   created or changed in this seat or its build". By that text the set is either empty (M0-d-08-s2.md: "the set is empty") or,
   read widely, placement.ts itself (what S7 ran). The clause does not say which text wins. Add to each RELATED sentence: "This
   replaces rule (6)'s RELATED for this round: no source file changes, so the brief's own set is empty, and the changed test
   file at PLAT_FUZZ_RUNS=1000 is all that is run under that name."

3. **Minor — M0-d-08 S3, `session`.** "five mutants of the time-dilation shim that survive its test, or die only by chance" is a
   miscount: five survive (A-PERF, A-HR, N-NEST-DATE, N-NEST-HR, FLOOR) and a sixth, HRPREV, dies by chance (M0-d-08-s2.md, lines
   34 and 151). Replace with: "five mutants of the time-dilation shim that survive its test, and a sixth (HRPREV) that dies
   only by chance".

4. **Minor — M0-f-02a S5, `session`.** This is the one round of the three that changes a source file, and the one that does not
   say what RELATED runs over. The brief's set is `packages/*/src/`, which bench/src/tiers/runner.ts is not in, so by the
   letter it is empty; round S4 ran it over runner.ts (M0-f-02a-s4.md, line 98). Add: "RELATED@1000 runs over
   bench/src/tiers/runner.ts, as in round S4: 15 test files on eb44e7de (tier-jobs 4, tiers 5, timing-phase 6), among them
   timing-phase/script.test.ts, whose load flake is Q209's."
