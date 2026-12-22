# M0-a-03 S2 — the spatial index: what was measured, what the draft holds, what it leaves out (child ET, 2026-12-22)

**The round can start now, at two of item 987's four parts.** The marks in place of the per-call Set (line 1) and
faces-only queries on one level (line 2) lower S8 at CITY by about a quarter on fusion 1 and a fifth on integrated 4, with
every root equal. The coarse grid for the `large` set and the rebuild after each district's commit do not earn a place.
**No variant meets item 987's bars**, and most of them cannot be met inside this item (section 3).

| file | what it is |
|---|---|
| `spec-M0-a-03-S2.json` | the entry; `round-a03-s2.json` and `make-round.py` are its source, `tools/session/compose_entry.py` its composer |
| `review.md` | the refuter's changes; section 6 below says what became of each |
| `evidence/` | `timings.txt`, `counts.txt`, `shares.txt`: every figure quoted here |
| `probe/` | the prototype (`final-BC.diff`), the four parts (`proto.py`), the draft pins, the probe scripts |

## 1. How it was measured

The bundle and stage hook are those of `corepack pnpm bench -- profile` (production bundle, `PLAT_DEBUG_BUILD=false`),
with one profile window per stage in place of one stage per run (`probe/zz-all.ts.txt`). CITY, fusion and integrated, seeds
1 and 4, on eb44e7de. The timed runs ran one at a time with nothing else running. The box is noisy all the same: the head's S8
on fusion 1 ran from 59.0 to 103.4 s in twelve plain runs. So variants were interleaved, and the figures are medians of five
runs and of five ratios to the run beside them. The counts are exact and have no noise. The profiled shares are one run each.

A first single pass of ten variants came before the five-run blocks and is not used: it put C at −4 % and D at +3 %, inside the noise.

## 2. Is Q127 still real?

Yes. S8 is 87 – 94 % of a derivation, and `query` is half of S8.

| S8 on the head | fusion 1 | integrated 1 | fusion 4 | integrated 4 | bar (987 (d)) |
|---|---|---|---|---|---|
| index functions, self time | 54.3 % | 51.6 % | 54.0 % | 51.3 % | — |
| `gridCandidates`, self time | 30.1 % | 27.9 % | 30.2 % | 27.6 % | ≤ 3 % |
| the cut's own insertion, ms a cut (profiled) | 1.54 | 1.35 | 1.72 | 1.40 | ≤ 0.3 |
| queries an insertion: kerb reads / the cut's own | 35.6 / 147 | 37.1 / 129 | 35.8 / 149 | 36.8 / 131 | ≤ 16 |
| box tests a query: kerb reads / the cut's own | 75.6 / 41.5 | 74.7 / 44.8 | 79.4 / 44.6 | 78.7 / 48.3 | ≤ 25 |

Index self time in the other stages: S3 22 – 23 %, S4 27 – 30 %, S5 22 – 26 %, S6 17 – 22 %, S1 ≈ 2 %; together they are 5 s (fusion) of a
derivation, so S8 decides. Garbage, by sampled allocation on fusion 1: S8 allocates 91 GB, 73 GB with the two lines (−20 %). Time in
the collector was only 4.3 % of S8, so the gain is mostly the hashing and copying, not the collection.

## 3. What each part saves (fusion 1, S8; roots equal in every run)

| variant | median, s (head 65.6) | ratio to the run beside it | verdict |
|---|---|---|---|
| B: marks, no Set, no cell array | 56.8 | 0.814, faster in 5 of 5 | **line 1** |
| C: faces-only on one level | 59.5 | 0.897, faster in 5 of 5 | **line 2** |
| A: `large` items in a coarse grid | 71.4 | 1.052, slower in 4 of 5 | out |
| A on top of B + C | 47.0 against 47.3 | 0.992 | out |
| D: rebuild after each district | 63.0 | 0.942, faster in 4 of 5 | out |
| D on top of B + C | 48.5 against 47.3 | 0.967; medians and ratios disagree | out |
| **B + C as drafted**, fusion 1 | 54.5 against 70.1 | 0.756, faster in 5 of 5 | |
| **B + C as drafted**, integrated 4 | 65.5 against 82.8 | 0.790, faster in 5 of 5 | |

- **A.** The `large` set holds 16 to 38 items at L1. The coarse grid removes 13 to 25 box tests a query and adds a cell read to every
  one; the two cancel. (A alone also builds two more arrays a call in the prototype, so its 1.052 overstates its cost; the row on top of B + C is the fair one.)
- **D.** Item 987 expected a query to pay for the size of the dynamic grid. It does not: the grid is a hash, and a query reads its own cells
  only. The rebuild takes L1's grid from 23 411 to at most 1 821 entries, but the tests in cells only from 62.0 to 57.2 a query; what it does remove
  is the `large` set (13.6 to 1.8), which is A's gain again. It also needs M0-b-03's file and a change of §3.3's text. A small gain of 0 – 5 % is not excluded.
- **What does carry the cost** is the 50 m cell: 62 of 76 tests a query are the neighbours in one crowded cell. At 12.5 m they are 21, but the `large` set
  then costs 46, so that change pays only with A: A + B + C at 12.5 m against B + C is 0.950, faster in 5 of 5. The number stands in
  `layout/src/pipeline/base.ts` (M0-x-04), where it is the literal 5000, not the settings row §3.3 names (question 2).

**The bars.** With B + C (profiled in the 32-bit form) `gridCandidates` (with its helper) is still 14 % of S8, the cut's own insertion 1.16 – 1.28 ms, box tests about 60 (kerb reads) and 35 (the
cut's own) a query. Queries an insertion do not move at all: `insert/` decides how often it asks. Even with the index at no cost the cut's insertion would stand at
0.25 – 0.34 ms, so ≤ 0.3 ms needs fewer queries, which is M0-a-05's design. The entry therefore says that these bars do not judge the round.

## 4. Round 2B: can a share grow, or vanish?

The brief says round 2B adds insertions to S8. **For S8 its own measurement says the opposite**: insertions a kerb read fall from 37.2 to 6.0
(`docs/validation/2b-spec-2026-11-12/rulings-after-measurement.md`, `measurement/step11-ladder.md`). The kerb reads make 94 % of S8's index queries, so S23, which
switches the served read, shrinks what this round saves. ESTIMATE, not measured: at 6.0 insertions a read and today's 35.6 queries each, S8's queries fall from 3.9 to
about 0.8 million, and the two lines' saving from about 16 s to about 3 s of an S8 of 23 – 28 s, that is 11 – 14 %. It does not vanish: the cut's own insertion
(0.18 million queries) and S3 – S6 stay as they are. S22 builds beside the served read and moves nothing served.

| part | after S23 |
|---|---|
| line 1, line 2 | smaller in seconds (about a fifth), still worth having; can only grow again if a later stage adds insertions |
| A, D | already nothing measurable; smaller still |
| the smaller cell with A | 5 % of S8 today, below a second then |

S9 runs outside these derivations (the harness calls it), so its share was not measured. Waiting for 2B gains nothing: the lines are the same either way, and no file is shared.

## 5. What was checked on the prototype (`probe/final-BC.diff`)

- Roots and stage roots equal to the head on all four derivations, on eb44e7de and again on the design
  branch's head 343f7e26 (J829), whose own roots are the same as eb44e7de's.
- `packages/kernel/test/{index,insert,tx}`: 95 files, 1 675 tests passed, one skipped (seed 1928808362, the default strength); `tsc` on the kernel clean. RELATED@1000 is the round's.
- The draft pins P1 and P3 are red on the head; P2 is green there, as it must be: it holds line 1's new state, not the defect. All ten mutants die (M9 and M10 are the refuter's).
  A 32-bit form of the marks is killed by no test.
- Refusals: none touched; no refusal is written or removed.

## 6. The refuter

One fresh seat worked the draft on 343f7e26 (`review.md`). It could refute neither code change: the four CITY roots and their stage roots equal, 64 138 grid queries
answered as on the head, order included. It asked for nine changes of the text and pins. All nine stand and are folded:

- R-1: line 1's cell array had no pin; P1 now counts pushes too (56 on the head, 40 with the fix), with its mutant.
- R-2: the draft said the batch's freshness check covers the debug assertions line 2 takes away. It does not; corrected (question 4).
- R-3: this README and `evidence/` were not committed yet; they are. The refuter did not read them, so the figures here are checked against `evidence/` by this seat alone.
- R-4: P2 enters slots at the growth boundary, with its mutant. R-5, R-6: the 64-bit marks required, the departure from item 987's `Int32Array` named, the files a seat may open listed.
- R-7 – R-9: the draft pins type-check; P2 is said to be green on the head; the marks' bound is stated.

## 7. Questions for the parent, each with a recommendation

1. **Start now, or after 2B?** Now. Nothing overlaps, and until S23 lands every CITY derivation is about 15 s shorter.
2. **The grid's cell, with the coarse grid (5 % more today).** Not now: it needs M0-x-04's file as well as this item's, and S23 takes most of it. Look again at the re-profile after S23. The literal
   5000 against §3.3's `index.gridCellM` is a separate small finding for M0-x-04.
3. **Item 987's bars.** Re-rule them: the two lines as this round's exit, and the bar on queries an insertion, with the ≤ 0.3 ms, moved to M0-a-05's row, since only `insert/` can lower them.
4. **Line 2 and the debug build.** On the head a debug build's faces-only query also trips on a stale coarser face; with line 2 it does not (mixed queries and `checkIndexState` still do). Either accept this, or keep
   reading every level when assertions are on. Accept it: one path in both builds, so that the tests run what ships.
5. **Item 987 (c)'s edit of §3.3 (the rebuild after each district).** Withdraw it: its premise was measured and does not hold.
6. **Q69.** Lines 1 and 2 close (c) and the open half of (b); the other half of (b) already holds on the head; (a) and (d) stay with M0-a-05.
7. **N-s1c-1** (this item's S1 check: a fixture for `pointLocate` at L4) is open and was not in the brief. Left out; it could ride as a test-only line if you want it.
