# Refuter's review of spec-M0-a-03-S2.json (2026-12-22)

Read against `343f7e26` in the worktree `/home/user/maps-scratch/refute-wt`. The draft reviewed has sha1
`ed9d9d2492619a0d156e71bf52c4840ee13ef3bf`. Logs, the mutant script and the root runs are in
`/home/user/maps-scratch/refute-logs/`. Paths below are under `plat/packages/kernel/` unless they say otherwise.

Verdict: the two code changes hold. They change no answer in anything I ran, and the four CITY roots and all their stage
roots are equal. Three changes to the text block (R-1, R-2, R-3); six do not (R-4 to R-9).

I did not read README.md, `evidence/` or `prof/`. The draft's shares, counts and medians are therefore UNVERIFIED here
(27.6 – 30.2 %, 7.6 million sets, "nine reads in ten", 15.2 – 16.4 of 75 – 79, a seventh, a tenth).

## Changes asked for

**R-1 (BLOCKS). Line 1: half of the change, the cell array, has no pin and no mutant.**
The line asks that `gridCandidates` allocate neither the `Set` nor the cell array. P1 counts only `Set`.
Evidence: I put the array back beside the fix (`if (cellsOf(g, box, g.entries.size) === null) return out;` after
`generation++`). P1, P2, P3 and the model test all stay green (`mut.log`, "cell array still built": exit 0 and exit 0).
Rule (2) of the clause wants a pin that is red without the fix.
A pin that works: on P1's grid, count the elements passed to `Array.prototype.push` during the call, through a stand-in
that is put back afterwards. The head pushes 56 (16 cells + 40 answers), the fix 40. It is red on the head and red on
that mutant, and eslint passes it.
Change: add to P1 "and the call pushes exactly its forty answers, counted by a stand-in for `Array.prototype.push` that is
put back afterwards — RED on the head (56)". Add the mutant "the cell array still built".

**R-2 (BLOCKS). Line 2: the sentence for the choices row says a check covers the lost assertions, and it does not.**
The line says the coarser levels' assertions are still covered "and so does the freshness check of a batch
(index/fresh.ts)". `checkIndexBatch` (`src/index/fresh.ts:78`) reads only the batch's log and the items its journal names
as changed. It never looks at a level's other static hits.
Evidence: on QUARTERS I freed an L2 face record without its tombstone inside a batch, then queried L3.

| what looked | head | fix |
|---|---|---|
| faces-only query at L3 | throws `index: partition 2 answers a stale item 8589934592 that no tombstone filters` | no throw |
| full query at L3 | throws the same | throws the same |
| `checkIndexBatch` with nothing in `changed` | `[]` | `[]` |
| `checkIndexState` | finds it | finds it |

This is the kind of fault where a writer forgets an item. `test/tx/hardening.test.ts:275-279` records that such a fault
was found by a commit's own queries throwing.
Change: replace the clause with "every query for vertices or edges still runs them, and `checkIndexState` (the whole-index
check that `checkCI` and the fuzz run) sees the same faults; `checkIndexBatch` does NOT: it judges only the items the
batch's journal names". The shape of the fix may stay.

**R-3 (BLOCKS the launch, not the design). The README the entry rests on is not committed.**
The clause and both lines cite `docs/validation/spec-a03-s2-2026-12-22/README.md`, and the choices row must name it.
`git status --short` shows it and `evidence/` as `??`; HEAD `2a3ca5b0` ("measurement still running") does not hold them.
A seat on a fresh worktree would have a dead citation.
Change: commit README.md and `evidence/` on the round's base before launch, and re-check every figure the lines quote
against the committed file.

**R-4 (does not block). P2's slot does not reach the boundary where growth starts.**
The mutant `slot > m.length` for `slot >= m.length` survives all three pins and the model test (`mut.log`). It is a real
fault: with one of forty items at slot 1024, `gridCandidates` returns 55 keys, not 40.
Change: P2 also enters the slot equal to the marks' first length and to the grown length (I used 1023, 1024, 1025, 2047,
2048 and 4096). Add the mutant "growth one slot late". That test kills it.

**R-5 (does not block). The wrap: the arithmetic is loose, and the alternative cannot be pinned as written.**
With an ordinary counter and an `Int32Array`, the first failure is at 2^31 calls (about 280 derivations at 7.6 million).
It is not an old mark: the stored value turns negative, never equals the counter, and every repeat is returned again
(`a[0] = 2**31; a[0] === 2**31` is false). A counter wrapped to 32 bits meets old marks only after 2^32 calls, about 565
derivations. The alternative "clear them at the wrap and pin the wrap" needs a way to set the counter, and the line names
none. The mutant "Int32Array marks" also survives every pin.
Change: require the `Float64Array` and drop the alternative. Say "past 2^31 calls, some 270 derivations, a 32-bit mark no
longer equals the counter". List "32-bit marks" in the mutant table as not killed by a test, held by a comment at the array.

**R-6 (does not block). Two departures are not named.**
Item 987 (c) (ii), as accepted, says "a generation-stamped `Int32Array`"; the line builds a `Float64Array`.
Change: the choices row names this departure and its reason (R-5).
The clause also gives explicit leave to open only the README, while Line 1 cites `probe/final-BC.diff`. Rule (8) can be
read either way for a prototype.
Change: say in the clause that the builder may open the README and `probe/final-BC.diff`, and nothing else in that folder.

**R-7 (does not block). The draft of the pins does not type-check.**
`npx tsc -b packages/kernel/test` gives TS2345 twice at line 20 of `pins-draft.test.ts.txt` (`[ITEM_VERTEX, ITEM_EDGE,
ITEM_FACE].flatMap((k) => …)`: `number` is not an `ItemKind`). Vitest and eslint pass it, so only tsc shows it.
Change: type the list as `ItemKind[]` in the draft.

**R-8 (does not block). Say that P2 is green on the head.**
P2 passes on the head (P1 and P3 fail). It guards the new form and kills mutants; it is not red without the fix. The line
is silent, and a closing checker applying rule (2) could fail it.
Change: write "P2 is green on the head: it guards the marks, and its mutants are its proof".

**R-9 (does not block). State the bound on the marks.**
The marks take 8 bytes a slot up to the largest slot read, for the life of the process. A key with slot 2^31 − 1 throws
`RangeError: Array buffer allocation failed` with the fix and answers on the head. I judge this unreachable in an arena,
whose own tables are arrays by slot; 2^28 works.
Change: ask for one comment at the array: sized by slot, so bounded by the largest arena's tables, never released.
Also, if a seat quotes `gridCandidates`' share after the change, part of its cost may be listed under the new helper
(`mark` in the prototype), so the two are to be quoted together.

## What I tried to refute and could not

* **No shift at CITY.** I ran the profile driver on base and fix for fusion 1 and 4 and integrated 1 and 4
  (`pnpm bench -- profile --seed 1 --run fusion --mode plain`; the others through the same bundles, `roots.sh`).
  All four roots equal the clause's values, and every stage root is equal. Stage roots are in the run's JSON file,
  not in the printed lines. S8 was lower in all four pairs; the box was not idle, so I draw no figure from that.
* **Result order.** 64 138 queries on two grids read in turn, three kinds, slots to about 60 000, against the head's
  `grid.ts`: the arrays are equal unsorted (temporary `zz-order.test.ts`, removed).
* **The pins on the head and the fix.** Head: P1 (1 `Set`) and P3 ([0, 1, 2]) red. Fix: all green.
  `npx vitest run packages/kernel/test/index`: 11 files, 72 tests passed.
* **The draft's mutants.** All eight die: counter never advanced, kind ignored, growth dropping marks, mark's answer
  ignored, growth left out, every level read, `wantV` left out, `wantE` left out (`python3 mut.py`, run in `plat/`).
* **Scans and lint against module state.** The kernel test files that read sources, with testkit's renumber and
  tx/hardening tests, at `PLAT_FUZZ_RUNS=1000`: 42 files, 729 tests passed. `npx eslint packages/kernel/src/index
  packages/kernel/test/index`: exit 0. `npx tsc -p packages/kernel/tsconfig.json --noEmit`: clean. The kernel already
  holds module-level `let`s (`src/arena/debug.ts:8`, `src/arena/write.ts:65`).
* **Re-entrancy, exceptions, several arenas, workers.** By reading: `gridCandidates` calls no caller's code, and `collect`
  visits after it returned. A throw leaves marks of an old number, and the next call takes a new one. Arenas share one
  counter safely, and each worker loads its own module.
* **One caller.** `grep -rn gridCandidates` over the sources: `src/index/query.ts` alone; bench only names it in lists.
* **Who copies the shapes.** `src/tx/savepoint.ts:53, 77`, testkit `renumber.ts:365` and layout
  `test/pipeline/core/support.ts:294-296` do as the clause says. None is in the owns.
* **Empty levels already skipped.** `gridCandidates` returns at `entries.size === 0`, `collect` passes `tree === null`, and
  `src/index/spatial.ts:315` gives an empty partition no tree.
* **`pointLocate`.** It asks for all kinds, then reads the coarser faces through `collect` itself. Unchanged.
* **A second site in the owns.** None found. `collect`'s `Set` exists in debug builds only, and `gridPut` needs its cell
  array for the entry.
* **The other cites.** Rows Q69 and Q127, item 987 (c), §3.3 *Queries*, the owns of M0-a-03, M0-b-03 and M0-x-04, and the
  profile command's flags are as stated.

Not checked: the list of declared reds beyond the existence of their queue rows, and RELATED@1000.
