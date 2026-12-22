# Second refutation: the sorting of the 52 retrace rows

Read: `insertChain.ts` (the worktree's, with the hooks), C-0455, C-0456 (3), §3.6 of `docs/ARCHITECTURE.md`,
`zzverify.test.ts`, `zzengine.ts` `route`, the two tables and the recorded `rt-*.jsonl` hook events. Run: a probe
`zz-ref2-walk.test.ts` (worktree, `packages/kernel/test/insert/step3-5/`) that rebuilds a chain with `buildChain`, walks
each run on the final arena edge by edge, and lists vertices met twice, edges walked twice and degrees above 2. Run on the
10 + 8 + 2 + 9 claimed builds (`ZZ_NORELAY=1 ZZ_NORETRACE=1`), then on the 53 other `YES` rows of `census-final.tsv`
(`ZZ_NORELAY=1`). All 82 built; every walk covered every edge of the chain's rows. Output:
`/home/user/maps-scratch/ref2-walk.jsonl`, `ref2-rest.jsonl`.

## Findings

**S1 — BLOCKING. The ten `i` rows are not certified; "CERTIFIED (own path, form (1′))" must go.** C-0456 (3) proves
less than the sorting takes from it. Its proof has two legs: a cut back would move the corner beyond the fidelity bound,
and keeping the corner needs step 3 to leave the chain's own path out, "which §3.6 step 3 does not allow" and which
raised the census. The second leg is a conflict of design rules plus a cost measure, handed to the design and to M4. It
is not a proof that no §3.10-clean route within the bound exists, and the seat's own builds are such routes for all ten
rows (re-run here: fidelity, validator and dissolvable judges empty). The other 48 `CERTIFIED (cut)` rows mean "no lawful
geometry"; these ten do not, so one word covers two different claims.
Moreover C-0456 (3) and the comment above `passes` say what the kernel DOES with form (1′): it is *committed* with a
branch (`passes(null)` ignores the retrace) and refused only later, under a linear key. Form (1′) is therefore not why
these inputs are refused by the op.
*Change:* move the ten to OPEN, with a name such as "OPEN — pass 5 ends at a form (1′) corner; a clean build exists; the
design's call". Do not add them to a certified or "provably not" total.

**S2 — BLOCKING (same ten rows). The form (1′) corner is mostly not where the op refuses.** The hook reports the corner
at which the FIFTH pass stops. The refusal the op returns is pass 2's. In 7 of 10 rows the refused segment does not touch
that corner (landed ends from `census.jsonl`):

| row | pass-5 corner | the op's refused segment |
|---|---|---|
| 5101/mandatory/1293 way:m | (2453, 1063) | (1524, 1265) → (120, 2558) |
| 6521/mandatory/2178 way:m | (151, 2979) | (594, 3952) → (3148, 278) |
| -5623/random/4863 way:b0 | (1021, 2956) | (1354, 3289) → (149, 2243) |
| -5623/mandatory/6738 way:m | (970, 3136) | (245, 2961) → (0, 377) |
| 20261013/random/764 way:b2 | (557, 3502) | (998, 3399) → (2010, 2646) |
| -7001/random/617 way:x | (860, 47) | (44, 47) → (2318, 3950) |
| 20261013/mandatory/7785 way:b1 | (3021, 956) | (3177, 3084) → (874, 920) |

The three where it does touch: 7307/mandatory/5928, -8009/random/8868, 6301/mandatory/4014. So even a sound proof at the
corner would not explain the seven refusals; each also has a wall of class S, D or P elsewhere on the chain.
*Change:* give both segments in the evidence column, and do not state form (1′) as the cause.

**S3 — BLOCKING for row 5309/random/6041 way:b1 (`ii`, YES). The parity judge does not test §3.6 step 4's rule, and this
build breaks it.** Parity sees an edge walked twice only through odd degrees. It passes a vertex met twice in one run
(degree 4) and a run's end landing on the run's own path (degree 3, with one run end there). It would also pass a whole
cycle walked twice. `ownEdges` in `route` bans edges only, never vertices. Measured re-entries within one run:

| claimed set | builds | re-enter a vertex | which |
|---|---|---|---|
| `ii` | 8 | 1 | 5309/random/6041 way:b1, run 3: (1586, 3350), degree 4 |
| `ii*` | 2 | 0 | |
| the nine set inputs | 9 | 0 | |
| `i` ("clean build exists") | 10 | 2 | -8009/random/8868 way:b2 at (1853, 1853); 20261013/mandatory/7785 way:b1 at (2453, 1893) and (2457, 1918) |
| other `YES` rows of `census-final.tsv` | 53 | 1 | -7817/constructive/223 way:2 at (2162, 3635), degree 3 |

No build walks an edge twice, and none shares an edge between two runs. So the claim "no edge walked twice" holds for all
82; the claim "no re-entry, every run a simple path or ring" fails for these four.
*Change:* judge each run by its walk (no vertex twice; a ring's seam excepted) and ban the run's own vertices in the
search. Until 6041 and 223 build under that judge they are OPEN: `YES` 61 → 59, and `ii` 8 → 7. In S1's text, "a clean
build exists" holds for 8 of the 10 until 8868 and 7785 are rebuilt.

**S4 — MINOR. Two `ii` rows end at the chain level, not "on a segment".** -5203/random/3817 way:b2 and
5309/random/6041 way:b1 end with `E_LEVEL a new edge of an Ln batch lies outside every L0 face`. That text has one source,
`rewalk.ts` line 478, called once in `insertChain` after every segment is routed and `wholeProblem` has passed. It also
comes BEFORE the end-of-chain retrace check, so it could hide one; I did not test whether it does. No per-segment
reading runs on such an end. The other six are segment-level (four `wedge routing would move it`, two `no route from`).
*Change:* reword the evidence, and do not count these two as reachable by a reading "on the segment pass 5 is refusing":
that leaves 6 of the 8.

**S5 — MINOR. The evidence for `ii*` row -6803/random/2621 way:b1 is wrong.** It says "the run's first segment: no
vertex before the corner". The hook event is `{early, landedNow: false, noPrevLand: false, first: false}`: there IS a
vertex before the corner; the cut back is skipped because the segment's END was already landed. *Change:* correct the text.

**S6 — MINOR. The test for `i` is sufficient for "beyond the corner bound of every VERTEX", but depends on pass 5's own
route.** The path vertices (1 to 14 of them) are those pass 5 happened to write. Another first arm has other vertices, so
the condition is a property of one pass's state, not of the input. One row is also doubtful on the geometry: at
6301/mandatory/4014 the input corner is 26.9° wide, so the straight arms are 26 cm apart about 57 cm from the corner,
inside the 73.54 cm bound; step 3 of the straight arms alone does not force the share out beyond the bound.
*Change:* say "in pass 5's state" wherever form (1′) is named.

## What I could not refute

- The last fifth-pass hook event is the corner that ends the pass: pass 5 runs once, and a `cutBack` that finds no
  candidate is returned as the pass's refusal at once. All ten rows' pass-5 result is the chain-level retrace.
- `priorPath(ctx, prev, -1)` minus pprev, with pprev tested apart, is every vertex of the run's path but the corner. It
  contains any vertex re-entered, since the retrace test reads the same run. So "all beyond the bound" implies form (1′).
- The hook measures from the right point (step 1's input point of the corner, as `cutBack` does), against the same bound.
- "At least one path vertex besides pprev" changes nothing: every row it excludes has pprev within the bound anyway.
- The nine set builds and the two `ii*` builds: every run a simple path or ring under the walk judge.
- The pass-5 end of the eight `ii` rows: none is the retrace, and both tables agree with the recorded hook events.
