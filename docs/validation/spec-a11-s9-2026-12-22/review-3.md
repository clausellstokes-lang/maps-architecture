# M0-a-11 S9 — the refuter's third, narrow read: the law's share and the final text (2026-12-22)

**Verdict.** The code stands. I found no face that the law's share loses or moves, and there is a counting argument that it cannot, short of a
middle reading that loops. The text does not yet match the code: the "cannot move" claims rest on a reason that is no longer true, and several figures
are stale. No code change is required.

Run in `/home/user/maps-scratch/spec-wt/plat`; my probes are in `probe-rf/`. "Quarter" is n + r + 16.

## Must change (text)

### 1. "Nothing that validates today can move" is no longer true by construction

The session clause says the loop reaches the new reading only on a would-be downgrade "and no line of the three earlier readings' path changes value". README §1
gives the same reason ("cannot move, because the new reading runs only on a would-be downgrade"), and README §7 says "the earlier readings' code is
unchanged, so they cannot move". But the tolerant and coalescing readings now stop earlier than today, so a face they validate late would be lost or
moved. LINE 1 admits this and answers with a measurement; the other three places contradict it.

**Required.** Correct the three places, and give LINE 1 the argument, which is stronger than the measurement:

- An edge event removes one wavefront vertex, a split adds one, and a ring ends in one event. So a run whose events all make progress has at most n + 2h − 2 events (h holes).
- Each hole has at least three reflex vertices, so that is under the quarter, by at least 18 + h.
- Three such runs fit in `limit − floor / 4`, whatever `maxEvents` is, and a fourth fits in what is left.
- Only a reading that repeats itself can meet the bound.

This is an argument about well-formed events, not a proof for joined ones, so keep the measurement beside it. Mine (`share2.mjs`, `share3.mjs`): 15 654
faces the strict reading loses, from thirteen families, and 82 perturbed rivers. The count was passed three times, by one event each, never on a reading that
validated. No face validated by a middle reading had spent more than 0.601 of the three quarters.

### 2. The declared shift is not "nothing else"

A face that is still lost keeps its cause, but its `events` rises: multi2-42#3479 goes from 85 to 114 (`maxev.mjs`). The downgrade's digest moves with
it. **Required:** declare it in LINE 1's shift, or a checker comparing downgrades by digest will charge it to the builder.

### 3. "The validator's own touch rule" is not what the text or the code does

LINE 2 skips "a mere touch **or overlap**" when two ends round to one grid point. The validator exempts only the touch: it fails a collinear overlap even then.
`ovl.mjs` shows two arcs the validator rejects ("arc 0 crosses arc 1") on which the step returns null. It costs nothing measured: a variant that treats the
overlap as a crossing (`skeleton-rf-ovl`) gives the same result on my 278 hard faces, 0 lost by either. **Required:** either follow the validator, or keep the code
and say "the validator's rule, except that an overlap with ends on one grid point is left". README §4's "by the validator's own rule" needs the same words.

### 4. Stale or false figures

| where | says | is |
|---|---|---|
| README §5, the item's own tests | 153 of 159 green, six red | **eight** red: tolerant.test.ts's two law tests join them (LINE 1 does name that file) |
| LINE 3 (5); README §5 "the first nine rows" | 693 626 over nine kinds | **seven** kinds: comb, conv, conv20, convisl, multi2, regstar, wide add up to 693 626 |
| LINE 1; README §3 | no reading that ends needs more than 0.67 of a quarter | **0.70** (`share3.mjs` on perturbed known rivers: fine 0.702, tolerant 0.697) |
| README §5, mutants, "the nearest end" | 162 | the log's rows add to **167** (14 + 5 + 142 + 6) |
| LINE 3's bar, the worst share of the law | the prototype's 0.65 | 0.65 without the looping river; that one spends 3 695 of 4 036, **0.92** |

## Should change

5. **Say what the loop is.** LINE 1 says the coalescing reading is "joining and rejoining". `loop.mjs` shows more: from its 160th event on it resolves the same event, at the same time, point and
   edges, until the law ends. A repeated state cannot end, so cutting it off loses nothing. That is the ground for the bound. 26 of 28 perturbed copies of this river loop too, so the pin is not a knife edge.
6. **The overshoot by one.** A middle reading that meets its bound is charged one event over it, so the last reading then has n + r + 15, not n + r + 16. Harmless, but pin (iv) and the rewritten
   tolerant.test.ts assert exact counts. Say it, with the consequence that the coalescing reading does not run at all once the tolerant one has met the bound.
7. **The proposed §3.8 sentence** has two gaps.
   - "Crosses itself **only once its nodes are rounded**" is not always so: a coalesced graph sometimes crosses in plain doubles before the step (review-2, 5), and the step runs on it all the same.
   - The work limit's division is not mentioned, although §3.8 states the limit.

   Suggested: "… is read a last time, under a quarter of the work limit kept for it, with only coincident events joined and the coalescing acting on the finished graph alone; where that graph, coalesced within 1 cm or
   less, crosses itself on the validator's millimetre grid, the nearest interior node is moved back across, to 1.5 mm, where that can be done in a bounded number of sweeps. No arc or face label is changed by the move, and the validator, unchanged, judges
   the result." If a caller's larger limit matters, say "a quarter of its floor".

## Note

8. Most mutant folders (`no5mm`, `noraw`, `rounds1` and others) predate the law's share, so they differ from the prototype in two ways. I saw no effect on the small faces, but relief-60 coarse 321 must not be read under them.

## Tried, and not refuted

- **E_WORK_LIMIT.** It is returned only when the strict reading meets the whole law, as on the head. A middle reading that meets its bound leaves the first reading's `validator` cause, as before.
- **`maxEvents`.** Unset, 1, 333, 1 001 and 99 999 on the 41 `fixed` faces of spike-class.json: 205 calls, 0 results moved. The river 321 validates at 4 037 and 20 001 too.
- **A law not divisible by 4.** The floor is 4(n + r) + 64, so its quarter is always whole; a caller's odd law only has that whole number taken off.
- **The last reading running out.** Its largest share was 0.702 of its quarter, and I saw no loop in it.
- **LINE 2's text against uncross.ts and skeleton.ts.** Pair order, tie order, side rule, sweeps, scaling, the three graphs and the null case agree with the code; only finding 3 differs in what it claims.
- **LINE 2's service mutants on the 29 small faces** die where the text says: the step, 5 mm, 1 cm, the engine's graph, 0.5 mm, the farthest end, own side, one sweep, touch rule. Pin (iii) holds as written on its three faces (`iii.mjs`).
- **The 60-digit comparison.** The log's `fresh` rows add to 12 161, 0 differing, worst 1.41 cm.
- **Not covered:** the stress generator's faces in my law probe (its first kind never reached a middle reading), full derivations, the other test trees, and the README's table, which is still being filled.
