# M0-c-02 — the closing check of hardening round S10 (lane `check/M0-c-02-close-s10`, 2026-12-25)

**VERDICT: FAIL on one line — LINE 3, in the SOURCE (a bar of LINE 3 on two first walls; the cause stands in
`enceinte/course.ts`, M0-c-02 S9's function, which this round puts to use). LINES 1, 2, 4 and 5 and N-89 are CONFIRMED;
of LINE 3 everything but that bar is CONFIRMED. No blocker among the new findings.**

Checker: independent of the author (lane `build/M0-c-02-fix-s10`, rows N-88 to N-97, C-0650, L-1180). Two seats of this
lane under the CONTINUE RULE and J714's long-wait hand-off: the first wrote the plan before any note of the author was
opened, read the source, ran the quick gates and the mutants and started the chain; the second read every finished log
(none re-run), looked at the towns the census named, and wrote this. Machine
`linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib` (both seats), Node 24.12.0. Scratch:
`/home/user/maps-scratch/waves/check-M0-c-02/s10/` (`plan.md`, `mut.py`, `probe/census.mts`, `probe/dump.mts`, `sum.py`,
`results.txt`, `look.py`; one record a town under `census/`, `nudge/`, `dump/`, `dump2/`; one exit code a mutant under
`mut/`). Ledger row: L-1220 (`CLEAN-ROOM.md`). The tree was never changed by a probe; a mirror held a mutant only while
its run lasted, both mirrors compared equal to the tree (`diff -r` of `src/enceinte` and `test/enceinte`, exit 0 four
times) and were removed.

## 1 The gates (M0.md §3 step 3), in the tree

| gate | result | evidence |
|---|---|---|
| `corepack pnpm install --frozen-lockfile` | exit 0 — CONFIRMED | `Already up to date` |
| `corepack pnpm lint` with its probe-red check | exit 0 — CONFIRMED | ten lines `lint probe-red: tools/lint/fixtures/probe/zz-probe.ts:6 Math.pow ← plat/math-allowlist` to `:16 for…in ← plat/no-object-key-iteration`; `lint: probe-red ok`; `lint: 9 whole-tree checks` |
| `corepack pnpm build` | exit 0 — CONFIRMED | all six packages bundled; the two foreign type errors of N-96 are gone with the seam |
| `corepack pnpm landed:verify -- flow-7 --item M0-c-02` | exit 0 — CONFIRMED | `landed:verify flow-7 --item M0-c-02: ok (1 record)`; 55 files, each under `packages/layout/src/enceinte/` or `packages/layout/test/enceinte/` |
| `corepack pnpm scan` | exit 0 — CONFIRMED, before and after the checker's own text | `scan: 120 hits (token 8, 3-gram 50, colour 0, file 0, list 62); 120 allowed, 0 unreviewed` |
| the nine files of `test/enceinte` that read sources from disk, PLAT_FUZZ_RUNS=1000, seed 20261225 (J812) | exit 0 — CONFIRMED | `Test Files  9 passed (9)`, `Tests  144 passed (144)` (`scan1000.log`) |
| NEAR, `test/enceinte` whole at full strength (`tools/session/near.sh`, three processes, seed 725340341, PLAT_SITE_SEEDS unset) | exit 1 on ONE declared red — CONFIRMED | `near rc=1: 25 of 25 files, 340 tests passed, 1 failed`; the red: `corridor.test.ts` 'a face holding a vertex inside a corridor … seed 3980833922: that face is wall_strip:2-outer', `expected [] to include 'wall_strip:2-outer'` — the base's own, listed word for word in the parent's `base-reds.txt` (made on the commit before this link) and in N-97; mended on the chain's last tree (J878). The seed lists run their reduced cells here (s3seeds each cell's first seed, s5seeds the reduced cells); the towns they add are in the census of section 4 |
| RELATED@1000 | not run (the parent's addendum (4)) | |

## 2 The five lines

| line | the source and its pins, read whole | the checker's own evidence | |
|---|---|---|---|
| LINE 1 — what an exact setback line is (tests only) | `exact-lines.test.ts`: square, notch, 30 degrees, waist, two pockets, flat 1's wall; both widths; simple, 3 cm, sides, pocket gone or a ring of its own | A1, A2, A3 (the test's mirror of the call) RED; A4, A5 (the same faults in strips.ts itself) RED | CONFIRMED |
| LINE 2 — the strips' switch | three engine calls are left in enceinte/ (`rungs.ts` `booleans`, `strips.ts` `buffer` twice), each `{ by: 'exact' }`; no second try behind them | B1, B2, D1 RED (the count in `words.test.ts` among their reds); census: no town refused, none that the builder's store lays | CONFIRMED |
| LINE 3 — the trace takes the course | `TraceOptions.laid`; `traceBase` on a laid line (no splice, pull, smoothing, thinning or repair; every check before the commit; the new 'laid: a gate's angle'); `courseOf`, `courseInputOf` (edge, streets 150 m, ways whole, waters, core, height, near, frame with the outer strip's width, the cells), `roadOf` (the addendum's (d)), `partsOfBatch`, the three forms each one batch, no second try of the course, `S3Commit.slice`, `TraceReport.course` | C1 to C21, 22 mutants, all RED (C20 the control GREEN as it must be): the band against the line, the old gates, the reason dropped in each of its three places, no `frame`, the gate's angle, the self-touch, the core, two batches, the street off its gate, the way back on the moved slice, the further crossings, `laid` unwritten, the wet sides, the band, the 0.8 m side, the splice on a laid line. Census: 202 first walls, 0 refused, 0 thrown, 0 bugs; 155 of 155 records equal the builder's; 5 fallbacks, the three towns the parent names, each reason true (section 4) | CONFIRMED but ONE BAR: an outward corner over 60 degrees that neither the edge nor a crossing accounts for, on two first walls — **FAILS, SOURCE** (section 5) |
| LINE 4 — what the rounded edge makes needless | no deleted name is left in `packages/layout/src`, `packages/testkit/src` or `bench/src`; `index.ts` exports none; `WallRung.rung` is 'union_simplify' alone; `unionOuter` = the exact union, `outerOf`, `placePins`, `thinned` (a pin never dropped); the refusal's text pinned verbatim in `words.test.ts` and `fwall.test.ts` | D1, D2, D3, D4 RED; the census builds every first wall of the seed lists' added towns (relief-60 `default` 156, `coarse` 197, 305, 307, 330, 343, relief-3000 307 both, the small frame's 6) | CONFIRMED (the four seeds' SECOND walls are the addendum's (2a), read on the joined tree) |
| LINE 5 — a refusal keeps its own words | `trace.ts` (any refusal of the union that is not E_DEGENERATE `empty` or `fixed` goes out with its code and text), `strips.ts` `lines` (`empty` or an empty side is 'collapsed', anything else its own), `simplifiedInBand` (the refusal's text beside `skipped`, or beside the rung), C-0474's fourth place untouched; the nine stored repairs in `fwall.test.ts` | E1, E2, E3, E4, E5, E7, E8, E9 RED. E6, the checker's own (a lost pin said as 'empty'), GREEN: a note, N-102 | CONFIRMED |
| N-89 (the addendum's (e)) — `lines` sorts by the side of the wall | `strips.ts` `(inside(trace, ring[0]) ? inner : outer)`; `strips.test.ts` 'a pocket outside the wall (C-0650)' | F1 (sorted by winding again) RED | CONFIRMED |

The addendum's (2f) and (2g): the pin on testkit's chain is M0-x-05's; `traceWithStrips` has four parameters and a plaza —
read, as the parent says. Its comment still speaks of the fifth one (N-98).

## 3 The mutant table (the checker's own, 44; `mut.py`; the seven pin files, 110 tests, green before any mutant)

42 RED, 2 GREEN: the control C20 and the checker's own E6. Every file was restored by copy from the tree and compared
(sha-256) after its run. Every mutant the entry says must die is dead.

