# The last runs of M0: a runbook (rehearsal, 2026-12-22)

Written by a read-only seat of the rehearsal (workflow run wf_29500dee-03c). Read at db09b102, then at 6f628d35, with the
ledger up to J847. Nothing was run for it: no test, no build, no bench.

**Corrected by the merge seat** the same evening against the 73 rows of bars.json, at 5cc5d076 with the ledger up to J851.
New: R4d, R20, D8 to D12, the numbers Mac-1 to Mac-7. Wider: R4c. Brought up to date: what must land before each run, the
owner's yes (J848), the walls (J849), the Mac's order. A changed place carries (merge). N1 to N10 are the new queue rows of README.md.

**Corrected by child FO** (J852) when the tools were built and tried: (tools). They stand in tools/session/gates/final/, README.md there says how. RUN stands for
`python3 run.py <name> <tree> 3`, and every container of a run gets the same arguments and its own `part=i/n`; `launch.py --step 0|1|3|5` prints who runs what, the prompts and the fold commands.
Section 5a holds what was measured.

**Marks.** **M** = measured, with its source. **E** = estimated, with its basis. **I** = inferred from the code, never tried.
*ch* = one container for one hour with 3 workers (4 cores, 16 GiB). Usable at once: 26 containers (J821: about 32, six
kept free). A container lives 2 to 8 hours and keeps its files over a restart; a lost container loses what was not pushed.

**Trees.** T1 = the first tree with every code round except M0-f-03b S3. T2 = the landing candidate of M0-f-03b S3.
F = T2 with the final summaries landed: the frozen tree.

**Commands** run in `plat/` of a worktree at the named tree, except those that begin with `tools/`.
`CLI` = `corepack pnpm exec tsx --conditions=plat-source bench/src/tier-jobs/cli.ts`.

**Three cases.** J846 splits the speed work. *Today* = the tree as it is. *No* = only the changes that keep every map land
(s5-speed-1, s5-speed-2). *Yes* = also the one landing that re-lays back streets (S8 planned first with the exact edge, exact
strips, the engine exchange, round 2B-B). (merge) THE OWNER SAID YES on 2026-12-22 (J848), so *yes* is the plan, and *no* only
shows the cost for as long as that landing is not in. The exact repair of the town WALL is not part of the yes (J849, Q246): it is
a question of its own to the owner, to be answered before T1 (question 6 of README.md). The *yes* figures were made before J849 and not made again.

## 1. In short

| (all E) | today | no | yes |
|---|---|---|---|
| one full pass (R1 to R9, R18, R19) | 85–96 ch | 76–90 ch | 53–69 ch |
| its clock time on 26 containers | 4–4.5 h | 3.5–4 h | 2.5–3.5 h |
| the short closing wave of D3 (b) | 10–12 ch | 10–12 ch | 7–9 ch |
| R12, tier:pr whole, in one container | 8.8 h | 5.6 h | 4.7 h |

1. **The shortest plan is one full pass, not two** (ruling D3 (b)). From T2 to TIMING-PHASE READY it then takes 3–4 h (E).
   With two full passes: 6–7 h today, 5.5–6.5 h on a no, 4.5–6 h on a yes (E).
   (merge) R4d and the wider R4c add about 11 ch (E) that the table does not hold: about half an hour more on 26 containers, or none
   if both start in step 0, as soon as the last kernel change (M0-a-08 S7, M0-a-09 S23 and S24, M0-a-07 S2) stands.
2. **tier:pr must stay off that path** (ruling D1). On it, step 5 lasts as long as R12: 3 to 8 hours more (E).
3. **The work-limit re-fit is a round, not a command.** Q118: the fitted table moves pins in six other items. It needs the
   summaries of R1, R2, R4b and R5 first, and it lands last.
4. **The owner's yes matters little in the cloud and much on the Mac.** The fusion bar times 1 000 towns twice there:
   about 30 h a leg without the one landing, about 2 h with it (E, section 7).
5. (merge) **Two small things must land before the freeze or the Mac's own run fails:** fifteen tests that expect the reference score
   to be empty (N5), and a ruling on the size of the Mac's long parts (D6).

## 2. The order

| step | what | clock |
|---|---|---|
| 0, while the last rounds land | build the folds (G1 to G4, G6); split s3seeds.test.ts by cell; run the sweep seeds (R10) on near-final trees. (merge) Land N5's tests and the choices rows of N2 and N6; start R4c and R4d once the last kernel change stands; rule D1 to D12 | not on the path |
| 1, the full pass | on T1, side by side: R1 to R9 with R4b, R4c and R4d, R18, R19. A red is fixed now, and only what the fix makes stale runs again (section 4) | 4–4.5 h today, 3.5–4 h on a no, 2.5–3.5 h on a yes (E) |
| 2, the re-fit | M0-f-03b S3 on the summaries of step 1: the table, the pins of six items, the declared shift. Its landing candidate is T2 | a round; not estimated |
| 3, the closing wave | on T2, beside S3's closing check and gate. Under D3 (b): R3, R6 to R9, R18, R19 and the runs with a batch at a new limit. Without it: the full pass again | 1–1.5 h under D3 (b), else as step 1 (E) |
| 4, fold and land | fold, judge, land the summaries with S3. This commit is F. M0-f-03b.json holds the digests of the four summaries it was fitted from: under D3 (b) those four stay as they are; if one is landed again, `worklimits --summary` must run once more | 0.5 h (E) |
| 5, on F, side by side | R11, then R20 (merge); R14's dry run, R15, R16, R17; R12 only if D1 asks for it | 1–1.5 h (E); with R12 its own time |
| 6, READY | J291's steps without the ultra review (J729): no live lane, the suite's result, the tag `m0-timing-ready`, the TIMING-PHASE OPEN line with the token (C-0103), one message to the owner, `plat/` frozen | 0.5 h (E) |
| 7, the Mac | section 7: Mac-1, Mac-2, Mac-3, then Mac-4 (merge: this order) | the owner's |
| 8, after it | M0-x-01; then M0-b-05a and M0-c-07a; M0-b-05b; M0-c-07b; M0-x-03 (D7). (merge) The hand-off's end-of-phase line puts these five before M0-x-01: D10 | not estimated |

R11 and R12 need F, not T2: tests read the committed summaries (I, from the test files that name `docs/build/summaries`).

### How a full pass splits over 26 containers (E)

(tools) Replaced for *today* by section 5a and by what `launch.py --step 1` prints; the table stays for the comparison of the three cases.

| run | today | no | yes |
|---|---|---|---|
| R1 | 10 × 100 seeds, 3.6 h | 10 × 100 seeds, 3.5 h | 7 × about 143 seeds, 2.1–2.6 h |
| R2 | 3 × about 67 seeds, 3.2 h | 1, 2–3.5 h | 2 × 100 seeds, 1–1.8 h |
| R3 | 2 (fixtures 0–29, 30–71), 2.5 h | the same | the same |
| R4 | 7, 3.3–4.3 h | 8, 2.9–3.8 h | 10, 2.3–3 h |
| R4c | 2, 2.3–3.5 h | the same | the same |
| R4d (merge) | 4, about 2.5 h, or in step 0 | the same | the same |
| R9, and R4b, R5 to R8, R18, R19 | 2, 3.3–4.5 h | 3, 2.2–3 h | 3, 1.2–2 h |

Each container adds 3–5 min for worktree, install and build (M, the gate of M0-k-07). R1, R2 and R3 run as run children
(`tools/session/gates/run-child.md`), R10 with `sweep.sh`, R11 like a gate child. (tools) All but R10 now run by run.py, which resumes and
pushes; `launch.py` splits them by cost and names them `final-<run>-<tree>-<nn>`. A name whose branch holds anything else is refused.

## 3. The runs

### 3a. What each run proves, its command, what it writes

| run | proves | exact command | writes |
|---|---|---|---|
| R1 fusion, 1 000 seeds, both runs | M0-c-06; the 1 000-seed clauses of M0-c-05; no lane in a strip (the clause M0-c-02's bar gives to M0-c-06); roads leaving = N (M0-c-03); the skeleton corpus on district faces (M0-a-12); closes Q107, Q110 (c), Q117; feeds R14 | (tools) `RUN fusion part=i/n seeds=1-1000`, then `fold.py fusion ... --write`. longrun.sh would do for the record, but its files cannot serve D3 (b): they hold no work of S8's district batches | sealed pieces on `wip/run-<name>`; after the fold `docs/build/summaries/M0-c-06.json` |
| R2 site, 200 seeds, two fixtures, two configurations | M0-e-06; at CITY the clauses of M0-e-01, e-02, e-04, e-05; the corpus on district and water faces; closes Q180 (d), (e), Q188; feeds R14 | (tools) `RUN site part=i/n seeds=1-200`, then `fold.py site ... --write`; the raw stage times are kept. In one container: `corepack pnpm bench -- site --workers 3 --summary` | M0-e-06.json with its anchor |
| R3 edge suite, 72 fixtures × 1 000 seeds | M0-x-06; Q177 (a), Q49 | (tools) `RUN edge part=i/n`, then `fold.py edge ... --write`. In one container: `PLAT_EDGE_SEEDS=1000 PLAT_EDGE_SUMMARY=1 corepack pnpm exec vitest run --maxWorkers=3 packages/testkit/test/edge/` | M0-x-06.json |
| R4 B-FUZZ at 10⁶ for each of 24 primitives | M0-k-04; J395 (C5). (merge) At 10⁶: snap, orient and area2 of M0-a-01; insertChain of a-05; splitFace of a-07; the drawn services of a-10; warp of a-13; encodeArena of a-15; kerb, corridorUnion and tileRings of a-09; the region operations of a-08 without the count of R4d. It does NOT draw num/exact.ts (a-01), the attraction steps (a-04), bandUnion (a-09): R4c | (tools) `RUN fuzz part=i/n`, then `fold.py fuzz ...`: slices of about 20 minutes of `fuzz-bar --primitive --first --runs` | a section for session-runs.md; the fold names every primitive below 10⁶ |
| R4b the same bench whole at 10⁴, constructive set at 100 draws | M0-k-04's summary: constructive set (the last clause of M0-k-02, a clause of M0-a-05), kernel ladders, S11 call list; feeds R14 | `corepack pnpm bench -- fuzz-bar --runs 10000 --constructive-seeds 100` | M0-k-04.json |
| R4c what R4 does not draw, at 10⁶ (merge: wider) | M0-a-01 (num/exact.ts); M0-a-04 (attraction, splitting, placement, decimation, the near-frame batches); M0-a-05's three router families (C-0177 (17)); M0-a-07 (every partitioner); M0-a-09's bandUnion; M0-a-10's services outside the 24 | (tools) `RUN props part=i/n runs=25000 seeds=<forty fresh ones>`, then `fold.py props ...`: each file at each seed with PLAT_FUZZ_RUNS=25000 (at 100000 one piece of arr/bands takes 2.7 h). The files, under packages/kernel/test/: num/bfuzz.test.ts (added: ratio, unitVec, cdeg, incircle and frameOf, which the runner does not draw either), num/exact.test.ts, num/equivalence.test.ts, insert/step1-2/bfuzz.test.ts, insert/step1-2/decimate.test.ts, insert/step3-5/{bfuzz,fidelity}.test.ts, faces/bfuzz.test.ts, geom/bfuzz.test.ts, arr/bands/bfuzz.test.ts (I). Seeds, not one run of 10⁶: the limit in num, step1-2 and geom is fixed at 600 s a test | the test log only (G5); the counts filed as a check |
| R4d agreement with the outside oracles, 10⁵ cases without attraction for each operation (merge: new, N3) | M0-a-08 and M0-a-09 at 10⁶ (§3.7 (i), §13.1; C-0122); condition 5 of October's coverage verdict | (tools) `RUN agree part=i/n runs=5000 seeds=<104 fresh ones>`, then `fold.py agree ...`: the five agreement files, each at each seed with PLAT_FUZZ_RUNS=5000 (section 5a says why not 23 of 20000). Each operation prints its cases with and without attraction; the counts of all slices are added. A test stops after one hour (arr-booleans-buffers/support.ts:1299), so the slices stay small | the test log only (G5); the sums filed as a check |
| R5 bent cut | M0-b-04; M0-b-03's F-CUT bars on 10⁵ faces; feeds R14 | `corepack pnpm bench -- bentcut --workers 3 --summary` | M0-b-04.json |
| R6 skeleton corpus | M0-a-12, M0-a-11 | `corepack pnpm bench -- skeleton --use both` | M0-a-12.json, on every run; never run one use alone |
| R7 ladder coverage | M0-x-05 | `corepack pnpm bench -- ladder-coverage`; then `CLI harness ladder-coverage` and `CLI same-summary M0-x-05` with one PLAT_BENCH_OUT | M0-x-05.json |
| R8 content scan | M0-k-07, M0-k-06 | `corepack pnpm scan` | a report under PLAT_BENCH_OUT |
| R9 determinism, this machine's leg, 100 CITY seeds | M0-d-09 (keys, dilation, roots; digests on 2 of 10 runs), M0-d-04, M0-d-05a, M0-d-05b; J238 (2). (merge) M0-d-08 is shown by R11 | (tools) `RUN determinism part=i/n seeds=1-100 pairs=20 checks=2`, a seed a piece, then `fold.py determinism ... --write`. The harness run with `--legs node-x64-rosetta` alone says `pass`; the fold puts the four legs that did not run into the record as blocked, so it reads `incomplete` | M0-d-09.json, by the fold alone and only over all 100 seeds |
| R10 seed sweep, full strength | J801 (4), J238 (2) | `tools/session/gates/sweep.sh <name> <tree> 3 full <seed,seed>` | a summary line a seed, reports beside it |
| R11 the whole suite at the PR size | every bar whose evidence is a test (section 3c), among them the 100-seed bars of M0-c-04, M0-e-03 and M0-e-04; J291 (2). (merge) No filed run covers today's merged kernel; this one does, so its counts are filed as a check, with the printed counts of M0-d-08 (N9) | (tools) `RUN suite part=i/n`, then `fold.py suite ...`: at most twelve files a piece, s3seeds and s5seeds by cell; the fold refuses unless every test file of the tree, `.mjs` included, ran exactly once | logs; (merge) a check file with commit, command, counts, exit, reds by name |
| R12 tier:pr, whole | M0-f-02a, M0-f-02b (C-0105) | `CLI receipt --tier pr --out <folder>` | the `pr` section of M0-f-02b.json |
| R13 tier:nightly, tier:milestone, whole | M0-f-02b; Q49 | (tools) not run whole (D2): `receipts.py --write` on the folds of the full pass on T1, plus the tier's own units `constructive-set`, `bentcut-nightly`, `bentcut-fcut`, `ladder-units` as single commands. Afterwards never `CLI receipt` or `CLI summary` for these tiers without `--summary <another file>` | their sections of M0-f-02b.json |
| R14 work limits | M0-f-03b; Q118. (merge) The cells of M0-s-02 and the 17 counters of M0-f-03a are counted again on its table | in S3: `corepack pnpm bench -- worklimits --date <day> --write`; on F the dry run: `corepack pnpm bench -- worklimits`; after a later landing of one of the four summaries: the same with `--summary` | `packages/tables/data/workLimits.json`, M0-f-03b.json |
| R15 the buffer rung | Q141 | the count: `corepack pnpm exec vitest run --project layout --maxWorkers=1 packages/layout/test/districts/q133.test.ts` (a pin goes red where an input changed its rung); the times: no command (G9) | nothing |
| R16 refusal census | J264 (4), L23; cited by M0-x-01 | the procedure in `docs/build/checks/refusal-census.md` §5 | an "after" section in that file |
| R17 profile of a production bundle | Q69, Q129, Q130 | `corepack pnpm bench -- profile --seed <n> --run fusion` (and `integrated`), alone on its container | a report |
| R18 lint, types, records, licences | M0-s-01 (but its fourth bar, the browsers: Mac-1), M0-d-07, M0-m-01 | `corepack pnpm install --frozen-lockfile`, `lint`, `build`, `landed:verify -- flow-7`, `vendor:verify`, `notices:check` | logs |
| R19 cross-host kernel fixture, this machine's leg | M0-d-06 in part (2 of 10 runs) | `CLI harness crosshost run kernel` | a redirected summary |
| R20 the world-and-sites gate read again (merge: new, N4) | `docs/build/M0-world-sites-gate.md`: "M0 does not close without it"; J558 (3) puts it after the whole suite and before the Mac. It is no exit bar of an item | `corepack pnpm exec vitest run --project kernel packages/kernel/test/gate`, then every K and M row read against F by a checker | a signed check beside the one of 2026-10-17 |

### 3b. What each run needs, costs, and is judged against

| run | must have landed before | cost | splits into | judged against |
|---|---|---|---|---|
| R1 | (merge) THE ONE CHANGE of J848 whole: M0-a-08 S7, the S8 rebuild (M0-b-02 S4, M0-b-03 S10, M0-a-07 S2, M0-a-09 S24, its M0-d-04 round; two planning workers last or not at all), M0-c-02 S9, M0-a-09 S23. Before or beside it: M0-a-09 S22; M0-a-08 S6; M0-b-02 S3, M0-b-03 S9; M0-x-04 S4 and Q242's round; M0-a-03 S2; M0-a-05 S18, S21, S22, S24; M0-a-11 S9; M0-a-06 S11, S13 with M0-a-13 S4; M0-c-01 S7 with M0-c-02 S7, S8 (Q244 moves strips); M0-c-03 S5; M0-c-04 S7, S8; M0-c-05 S8 (Q243, Q247); M0-d-04 S4; s5-speed-1 and -2, s1-speed-1, the third batch; M0-c-06's spine reader line (Q180 (c)); Q224's counts; round 2B's new wording of §4.6 and §13.2; the owner's answer on the walls (Q246) and, on a yes, its round | 36.4 ch today (E, scaled from 120 seeds: 2.351 and 2.021 h for 60 each, M). About 35 on a no, 15–18 on a yes (E: a town takes 111 and 124 s in the stages, 102 and 113 s of it S8, M). October: about 67 ch (M) | any seed ranges; a chunk is 3 seeds | 0 restarts; bugs empty; no turn cliff; junctions p5 ≥ 30°, median 85–95°, 4-way ≤ 15 % (C-0094); drift p50 15–30°, ≤ 1 % over 90°; roads leaving = N; 0 lanes in strips; every S8 block within 73.54 cm of S9, the exact share reported (N-43, N-52 (1), in place of the bar's "Hausdorff 0"); corpus downgrades ≤ 0.5 %, limit hits ≤ 0.1 % on the use a stage asks for (J833, vetoable) |
| R2 | M0-c-01 S7; M0-c-02 S7, S8; M0-e-03 S6; M0-e-04 S7; s5-speed-1 and -2; (merge) M0-e-02 S5 and M0-e-04 S6 have landed; besides: M0-a-11 S9 (Q221); M0-e-03 S7 (Q248, Q249: today one refused river, relief-60 default seed 126, would put its group of 200 water faces exactly at the limit of 0.5 %); s1-speed-1; the one change; the walls' answer; M0-e-06's end-of-phase round (Q180 (c), Q188 (a), (b), its note 28), with the two bridge towns of N8 read first | 9.5 ch today (E, scaled from 100 seeds: 2.536 and 2.191 h for 50 each, M). 2–3.5 on a no and on a yes (E, from J845 (2)) | seed ranges | every verdict of the harness `pass` over 200 seeds (today's committed summary fails countLaw, gateWards and corpus, M) |
| R3 | every stage round; M0-x-06's pin s2c-1 | 4.9 ch (M, 72 000 runs in December, 12.21 worker hours) | fixture ranges 0–16, 17–22, 23–29, 30–32, 33–36, 37–53, 54–71 of about equal load (E: each ≤ 0.9 h), or two halves | 0 off, crash or hang per 1 000; a lawful refusal is a finding for its stage's owner before the record lands (J264, Q177) |
| R4 | every kernel round (merge: above all M0-a-08 S6, which changes what the runner's judge accepts, M0-a-08 S7, M0-a-09 S23 and the loader of M0-a-07 S2); the kerb input 275 cured (N1), or the bar exits 1 | 23–30 ch = 70–90 core hours (E, × 100 from 10⁴, M0-f-02a's notes). Core hours: offsetFace 16.6, corridorUnion 16.0, kerb 13.2, buffer 9.5–12.7, insetRing 2.5, warp 2.2, insertChain 2.1, hexLattice 1.7, the other sixteen about 5. Plan the slices from R4b, which prints each primitive's time | 70 to 90 slices of about one hour, three at a time in a container | 0 crashes, hangs, invalid outputs; bugs empty; the unattracted cases are reported here and judged in R4d (merge) |
| R4b | as R4 | 0.7 h (M, 2 559 s, 10 draws) plus ≤ 0.75 h for 100 draws (E); one process | 1 | the same at 10⁴; every M0 constructive case green (C-0110); every built kernel rung reached; the S11 call lists as listed (C-0107) |
| R4c | as R4 | 4.5–7 ch (E): partitioners 3.7–10 core hours (from 134 s and 365 s at 10⁴, M), router about 9, services under 1, (merge) the attraction steps 0.3 (1 041 s in October, M); num and bandUnion not measured | by seed | 0 crashes, hangs, invalid outputs |
| R4d (merge) | M0-a-08 S6, S7; M0-a-05 S18; M0-a-09 S23, S24 | about 10 ch (E): 23 slices of 20 000 draws give 460 000, enough for 10⁵ at the lowest share of today (offsetFace and corridorUnion 23 %, buffer 27 %; booleans 57–60 %, insetRing 93 %, tileRings 76 %). From about 50 h for 10⁶ of the seven region operations (October's estimate) and 574 s for 10⁴ of corridorUnion (M); tileRings not measured | by seed | no disagreement with an oracle; the refusals inside their caps; ≥ 10⁵ cases without attraction for each operation, judged on the sums |
| R5 | the planner and fabric rounds (merge: M0-b-02 S3, S4; M0-b-03 S9, S10; Q241's, if they come); before R14 | 0.83 h at one worker (M, 2 970 s, contended); about 0.4 h at three (E) | 1 | ≤ 6 kernel calls; the face count never falls; residue ≤ 5 % (soft); mean g within 7/30 ± 3 s.e. (C-0108); the corner and arrival clauses (C-0073) |
| R6 | M0-a-11 S9 | minutes (E) | 1 | downgrades ≤ 0.5 %, limit hits ≤ 0.1 % on 2 000 faces |
| R7 | every stage round; (merge) M0-e-04 S7's new fixture; a table row and a fixture for F-CUT's rung `commit` (N7) | over 2 min (M, stopped at a 120 s cap in October); ≤ 0.3 h (E) | 1 | every built rung reached; the second process writes the same bytes |
| R8 | nothing more | 7.1 s (M) | 1 | 0 unreviewed hits (119 hits, all allowed, on 6f628d35, J847) |
| R9 | M0-d-04 S4 (merge: M0-a-02 S4 has landed); the one change | 5–6 ch today and on a no, 2–3 on a yes (E: 200 leg runs of about 4 min, plus the in-process checks). October: seeds 1–20 alone took 4 h (M) | seed ranges; 1–20 as four ranges of five with `--pairs 5`, the first with `--checks 2` (I); no fold (G6) | workers off = on, 0 differences; keys and lineage hashes distinct; dilation 0 differ; roots equal; 0 duplicate ids, 0 silent re-binds. Here `incomplete` (exit 3) at best (C-0268 (11)) |
| R10 | the kernel and testkit rounds | 1.5–2 ch a seed at full strength (E; 0.4 ch at 1 000 runs, M). Child swg measures it now. 24 seeds: 36–48 ch (E) | by seed | every red is a queue row with its seed; the declared reds closed but for J176 |
| R11 | the summaries (F); (merge) N5's tests | 3–5 ch (E: 2.04 worker hours at 1 000 runs, M, J738; 5.1 CPU hours at full strength in October, M; plus 2 h for s3seeds, M, J798) | 6–8 | green but for J176's thirteen tests, which need the Mac (J738) |
| R12 | the summaries (F) | in one container 8.94 h in October (M); 8.8 h today, 5.6 h on a no, 4.7 h on a yes (E) | no (G7) | it runs end to end (C-0105). It can never say `pass` here, because of J176's tests; the 15 min budget gates only on the Mac (C-0097) |
| R13 | the summaries (F) | in one container about 143–163 h each today, 136–156 h on a no, 108–128 h on a yes (E: the sum of its jobs, one after another) | no (G7) | runs end to end (C-0105); parity pending (C-0121), the nightly timing entry not built (M1); both fail here, since cross-host and determinism exit 3 on Linux |
| R14 | the four summaries of T1. (merge) M0-f-03b S2 has landed (8c4d5e66): nine rows are left without a bound, all of them M0-c-06's, and the fit cuts 34 of 33 569 batches, 1.0128 per 1 000, so S3 must name a margin | seconds for the command (E); the round is not estimated | 1 | no stage unbounded; ≤ 1 cut per 1 000 batches; J566's floor law; C-0021 |
| R15 | M0-a-05 S18 | about 0.2 h (E) | 1, idle | 10–18 s a perimeter by the buffer against 2–6 s by the overlay (Q141) |
| R16 | everything; (merge) with the four towns of Q248 among its inputs | 0.7 h of tests (M, October) plus the reading: 1–1.5 h (E) | 1 | the same row ids with both counts; R-29 names the U-shaped lake (L23, L31); zero refusals of lawful input wanted (J264) |
| R17 | the speed rounds | under 1 h (E) | 1, idle | reported |
| R18 | nothing more | 3–5 min (M) | 1 | exit 0 each |
| R19 | nothing more | minutes (E) | 1 | the leg's two runs equal; exit 3 is expected |
| R20 (merge) | R11 | 3 s of tests (M, October) plus the reading of its rows, under 1 h (E) | 1 | every row confirmed, or carried to M1 with its reason |

**What December's runs on 00a132cf say of the outcome (M).** Fusion, 240 runs: 0 bugs, 0 restarts, 0 refused faces, 4
blocks beyond the bound (fusion 24 and 63, integrated 11 and 110), 13 drift blocks. Site, 400 derivations: 4 refused
(relief-60 seeds 239, 242, 277 twice). Edge, 72 000 runs: 0 off, 0 lawful refusals. So R1 and R2 cannot pass before the one
change (M0-a-09 S23, the S8 rebuild), M0-b-03 S9 and M0-c-02 S7 and S8 have landed; (merge) nor before M0-e-04 S7 (count law, gate
wards) and M0-a-11 S9 (water faces), which fail on every whole town today.

### 3c. Every item's bar and the run that carries it (72 items, from M0-work.json)

(merge) Taken from bars.json, `finalRuns`; every bar marked "ready after a final run" has its run here.

- **R11 alone:** M0-a-02, a-06, a-14, a-16, b-01, b-02, b-05, c-01, c-04, c-07, d-02, d-03, d-08, k-01, k-03, k-05, t-00, x-02, x-04.
- **A run of its own, with R11 for the tests:** a-01, a-04 (R4c); a-03 (R10); a-05 (R4, R4b, R4c); a-07, a-10 (R4, R4c); a-08 (R4, R4d); a-09 (R4, R4b, R4c, R4d); a-11 (R6); a-12 (R6; the real faces R1, R2); a-13 (R4); a-15 (R4, R10); b-03, b-04 (R5); c-02 (its strip clause), c-03, c-05, c-06 (R1); d-04, d-05a, d-05b (R9); d-07, m-01, s-01 (R18); e-01, e-02, e-04, e-05, e-06 (R2); e-03 (R16 beside it); f-02a (R12); f-02b (R12, R13); f-03a, s-02 (R14); f-03b (R14); k-02 (R4b); k-04 (R4, R4b); k-06, k-07 (R8); x-05 (R7); x-06 (R3).
- **Finished only on the Mac:** d-06 (Mac-1, Mac-3; two of its ten runs here, R19); d-04, d-05a, d-09 (Mac-5; the x64 half here, R9); f-01 (Mac-1, Mac-2: the thirteen tests); the fourth bar of s-01 (Mac-1); t-01, t-02 and the 22 timing bars (Mac-4, Mac-7). d-01 and d-03 have left this list: their known answers passed on the Mac in October, and the sources have not changed since but for comments.
- **No exit bar of an item, but M0 does not close without it:** the world-and-sites gate (R20).
- **The record and after it:** x-01, the freeze of the two registries (d-01, N6); b-05a, b-05b, c-07a, c-07b, x-03.

## 4. What a late change makes stale (I, from the harnesses' imports and M0-e-06's anchor)

| a change in | run again |
|---|---|
| packages/kernel/src | everything. (merge) Also M0-a-16's two held rows (Q145), which are ordered after the Mac today: D11 |
| packages/layout/src | R1, R2, R3, R5, R7, R9, R11, R12 |
| packages/site/src | R1, R2, R3, R9, R11, R12 |
| packages/testkit/src | R3, R4, R4b, R4d, R5, R7, R9, R10, R11, R12 |
| packages/tables/data, the limits only | only the seeds with a batch that reaches a new limit (D3) |
| packages/tables/data, any other cell | R1, R2, R3, R5, R7, R9, R11, R12 (D7) |
| one folder of bench/src | that harness's run, R11, R12 |
| tests only | R10, R11, R12; R4c and R4d where the file is one of theirs |
| documents only | nothing |

## 5. What no existing command produces

(tools) **Standing in tools/session/gates/final/:** G1, G2, G3, G4, G6 (`fold.py fusion | site | edge | fuzz | determinism`), G5 (`props`, `agree`), G8 (`suite`, s3seeds and s5seeds by cell), G11 (the stamp), G12 (`limits.py`),
and of G7 the receipts as lists of pieces (`receipts.py`), not a tier run in parts. **Still open:** G9, G10, and G7's resumable tier. The list below is the rehearsal's own words.

- **G1** the fold of fusion chunks into M0-c-06.json. October's script was never committed (J562, J628). It is a few lines over `foldReport`, `foldStamps` and `summaryOf` of bench/src/fusion. It drops the hand-written keys `findings` and `longRunFindings`.
- **G2** the fold of site chunks. longrun.sh keeps the report and loses the raw stage times that the summary needs. A driver around `runSpikeTasks` must keep both; then `foldReport`, `foldTimes`, `anchorOf`, `summaryOf`.
- **G3** the fold of edge chunks (ten a fixture) into `mergeSummary(null, runs, 1000)`, or the union of partial summaries from several containers.
- **G4** a resumable kind and a fold for fuzz slices, and a committed place for the 10⁶ record. Counts add up; work quantiles do not, so M0-k-04.json stays the whole 10⁴ run.
- **G5** a job for the files of R4c and the slices of R4d, a sum of their printed counts, and a committed place for them (merge: a check file under docs/build/checks/ is enough). The fuzz bench holds only splitFace among the partitioners; no tier runs the kernel's own fuzz tests at 10⁶ or the agreement tests above 10⁴.
- **G6** a fold of determinism seed ranges, and a guard against a partial CITY run overwriting M0-d-09.json.
- **G7** a tier run in parts: choosing units, resuming, merging reports. Today the 10-seed blocks also overwrite each other's reports, and the same seeds run again for each tier and summary.
- **G8** a resumable split of the whole suite. One was written in November (109 chunks) and never committed. s3seeds.test.ts must be split by cell, or it alone takes 2 h (M). sweep.sh with paths misses the 20 `.mjs` files of plat/tools.
- **G9** Q141's times. The fusion record does not count S6's buffer rung either.
- **G10** the census is a procedure, not a command. Whether the probes its step 3 names are in the tree was not checked.
- **G11** a tree stamp on the summaries. Only M0-e-06.json has one, so M0-x-01 cannot see a stale one.
- **G12** a check of the final hit rate at the table in force that does not ask for equality with a new fit, and a list of the runs with a batch at or above a new limit (D3).

If time is short, build G1, G2, G4 and G12 first: without them R1, R2 and R4 leave no record, and D3 (b) cannot be used.

## 5a. What the tools measured (child FO, 2026-12-23)

On f6669d51, J848's one change not in it, in ONE container of 4 cores with three jobs side by side; core seconds are those of the process, its start included.
Runs of December and of a slower or faster container differ. `costs.json` holds the same numbers for `launch.py`.

| run | measured (M) | the whole run from it (E) |
|---|---|---|
| R1 | 3 towns (40, 69, 97): 438, 447, 465 core s | 125 core h for 1 000: 11 containers, 3.9 h |
| R2 | 12 sites: 220 to 1 173 core s, mean 454; nine of them (101 to 109) mean 369 | 23 to 25 core h for 200: 2 containers, 4.0 h |
| R3 | December's 72 000 runs: 12.21 worker hours; here only 6 fixtures at 20 seeds | 2 containers, 2.2 h |
| R4 | 2 000 inputs of each primitive, ms an input: offsetFace 85, corridorUnion 75, buffer 49, kerb 48, insertChain 10, encodeArena 9.8, query 9.4, booleans 8.8, insetRing 8.3, tileRings 7.4, hexLattice 7.3, warp 5.9, splitFace 5.5, the others about 1 or less | 93 core h (section 3b said 70 to 90): 8 containers, 3.9 h |
| R4c | one seed of 10 000, core s: arr/bands 980, step3-5/bfuzz 529, faces 464, fidelity 73, step1-2/bfuzz 56, geom 24, num/equivalence 12, num/exact 8, decimate 6, num/bfuzz 2. At 100 000: step1-2 340, geom 117, fidelity 497, num at most 10 | 60 core h (3b said 4.5 to 7 ch): 13 containers, 1.6 h. The fixed limits of 600 s hold even at 100 000: the longest file under them takes 340 s whole. The three large files were not run at 100 000; their limits grow with the size |
| R4d | one seed of 20 000, core s: buffer 2 165, corridorUnion 1 072, booleans 765, tileRings 213. **offsetFace ran into its own test's limit of one hour** (4 147 s); at 5 000 it takes 249 ms a case | 67 core h (3b said about 10 ch): 13 or 14 containers, 1.7 h |
| R9 | one seed's legs alone: 582 and 602 core s; legs, pair and checks together (seed 1): 2 479 | 21 core h: 2 containers, 3.6 h |
| R11 | the whole suite, once: 607 test files, 651 (project, file) pairs, 10.79 core h, of them layout 5.91 and testkit 2.45; 4.0 h in this one container. Longest cells 2 457 core s, longest file agreement-faces 2 440 | 11 core h (3b said 3 to 5 ch): 6 containers, 0.8 h |
| R6, R8, R19, vendor | 3, 14, 8 and 1 core s | nothing |
| R4b, R5, R7, R18 and the tier's own units | not run here | 4.2 h in one container, one after another: a guess |

**R4d's slices were too few.** Without attraction are 20.6 % of the drawn offsetFace cases, 28.2 % of buffer's, 28.7 % of corridorUnion's, 59.8 % of the booleans', 77 % of tileRings' and
99.9 % of insetRing's (one seed of 20 000). 23 × 20 000 would have ended near 94 500 for offsetFace, under its 10⁵, and with that file red at every seed by its time limit. Hence 104 seeds of 5 000, near 107 000: at 5 000 the file takes 1 243 s (M, share 21.7 %), a third of its limit.
All cases agreed. The shares are the tree's: read them again on the last kernel before the seeds are ordered.

**R11's reds on f6669d51: 28, of which 27 are declared.** The thirteen Mac tests (J176), Q152's six, Q202's seven (s5seeds, 'later rungs'), the site summary's canary (J772 (7)). **One is not declared:**
testkit's arr-bands/agreement-corridor.test.ts, 'a dead-end spine on a spine-less boundary': of 503 cases without attraction 502 agree with the oracles, one differs in `faces`.
It is drawn at PLAT_FUZZ_SEED=177365909, red again at each of two replays of 14 s, and green at 177365910. The suite draws a new seed in every process, so R11 can show such a red in one run and not in the next; the fold prints the seed beside a red piece.
R11 cannot be green before the last kernel answers these fifteen that are not the Mac's.

**By step (E), 26 containers.** Step 0 (R4c, R4d): 127 core h, 1.7 h. Step 1: 279 core h, 4.2 h. So R4c and R4d belong in step 0; inside step 1 they would add half its time again.
These are the figures of *today*; what the one change saves in S8 was not measured, since it is not in the tree. After it, run `run.py x <T1> 3 fusion seeds=40,69,97` (about 8 minutes) and put the mean into costs.json first.

**What is still a guess:** every whole-run figure above; the 16 commands' times but the four named; the spread between containers.

## 6. Rulings to make before the freeze

- **D1** Must tier:pr run whole in a cloud container before READY? It cannot pass here, it cannot resume, and the checker's three attempts were lost with their containers (checks/M0-f-02b.md, line 184). The Mac's own whole run (C-0097) is the same receipt. R11, R4b and the first 50 seeds of R1 and R2 do the same jobs apart.
- **D2** What counts as the receipt of the nightly and the milestone: their jobs run apart on one tree, a partial receipt with capped units, or G7's merge.
- **D3** (a) The fit is exact, so any later change of a p999 makes the dry run exit 1. Proposed: the table fitted on T1 stands if the final summaries record ≤ 1 cut per 1 000 batches. (b) **Proposed: R1, R2, R4, R4b, R4c, R4d (merge) and R5 of the pass on T1 stand as final** if they are green, S3 changes no source but the table and its pins, and the runs with a batch at or above a new limit run again on T2. A run that reaches no limit does not see the table (I). The fusion records keep work, units and limit for every batch (seen in a December record), the other reports their largest work. October's fit would have cut 18 of 43 388 batches (M, M0-f-03b.json). M0-e-06's test then reports a moved source digest; it does not fail on it (C-0453). Saves 45–85 ch and 1.5–3 h (E).
- **D4** (merge: widened to D8) R4c: run it, or rule that splitFace stands for the partitioners. J238 (3) speaks against the second.
- **D5** How many sweep seeds, and whether seeds run on a near-final tree count.
- **D6** The size of the Mac's long parts (section 7).
- **D7** M0-b-05a, b-05b, c-07a and c-07b wait for M0-x-01 (C-0121, J828 (5)). They may write granularity.json, regimes.json, interior.json, cut.json and bands.json, which S5 and S8 read. A changed cell then makes the record's numbers describe a map with older constants, and R1, R2, R3, R5 and R9 stale. A trial of the two harnesses on T1 without `--apply` would show before the freeze whether a cell would move (I): `corepack pnpm bench -- bentcut-ng --phase a|b …` and `corepack pnpm bench -- fusion-ng --phase a|b …`. Not ruled anywhere that I found.
- **D8** (merge) What the nightly half of a kernel bar means: proposed, the runner where it draws the primitive, else the item's own file at 10⁶ as ten seeds of 10⁵, run once on the last kernel (N2).
- **D9** (merge) How the 10⁵ cases without attraction are shown: proposed, slices whose counts add up, after S7 and S23 (N3).
- **D10** (merge) The order after the Mac. C-0121 and J828 (5) say that the five reference runs wait FOR M0-x-01; the hand-off's end-of-phase line puts them BEFORE it. Proposed: C-0121, with pending rows that M0-x-03 completes.
- **D11** (merge) M0-a-16's two held rows (Q145) change packages/kernel/src. After the Mac they make every run stale, the timing run too. Proposed: land them before T1, or rule them closed as the design's own stubs.
- **D12** (merge) Where the results of gates, sweeps and batches are filed. The record may cite only files under docs/build/ (C-0067). Proposed: one short check file each, from now on (N9).

## 7. The Mac

(merge) Numbered, in this order:

| step | what | why here |
|---|---|---|
| Mac-1 | the versions: macOS 14.7.8 (23H730) and Node v24.12.0 (three tests pin them); `corepack pnpm browsers:check` | a changed system turns the PR tier's test job red |
| Mac-2 | `corepack pnpm exec vitest run --project bench bench/test/calibrate bench/test/host bench/test/timing`: the thirteen tests of J176 | they need the Mac, and must be seen green before the score exists |
| Mac-3 | `corepack pnpm bench -- crosshost run kernel` (M0-d-06.json, must exit 0) | four tests of the PR tier demand every leg; one differing leg would also stop the tier's timing. October's coverage verdict puts it first (condition 6) |
| Mac-4 | `PLAT_TIMING_TOKEN=<token> corepack pnpm bench:timing-phase` (M0-t-01; writes `docs/build/M0-timings.json` and `bench/src/host/reference-score.json`) | its first act fills the score, after which fifteen tests of today are red: N5 lands before F |
| Mac-5 | `corepack pnpm bench -- determinism --jobs <n>` (M0-d-09.json, must exit 0, C-0268 (11)) | long and independent of the timing |
| Mac-6 | the authoritative document checks (J391 (5)) | the same |
| Mac-7 | `corepack pnpm bench:timing-phase -- --only <ids>`, only after a miss (M0-t-02) | last |

Planned: 4.5–7 h idle, up to 12 h (J291, C-0097). Against that, at this container's speed (E; the Mac's own speed on these
runs is not known):

| part | today | no | yes |
|---|---|---|---|
| the fusion bar, 1 000 towns, for each of Node and Chromium | 31 h | 29 h | 2 h |
| five-leg determinism, 100 seeds | 67 CPU hours | about the same | not estimated |
| the nightly and the milestone once whole, each (C-0097 plans 1–2 h and 2–3 h) | 143–163 h | 136–156 h | 108–128 h |

So the plan of J291 cannot hold without a ruling on sizes (D6), with the one landing as well. In the nightly, B-FUZZ at 10⁶ in one process is
70–90 h by itself; R4 holds the same evidence, and R4c and R4d what the nightly never draws (merge).

## 8. Read and inferred

**Read by the merge seat:** the rows, the refuters' verdicts and the files they cite, the ledger rows J848 to J851, the fuzz files' sizes and time limits. **Inferred by it:** the costs of R4d and the wider R4c, the slices' size, the order Mac-1 to Mac-7. Neither R4d nor R4c has been tried at its size.

**Read:** the tier manifests and runner, the harness entries, the gate and long-run scripts, the committed summaries, the exit
bars of M0-work.json, the ledger and queue rows named above, the December results on `wip/run-*`.
**Inferred:** sections 2 and 4, the container split, the commands marked I, the plan of D3 (b). All sums of container hours are my arithmetic.
**Not checked:** whether `tier:pr -- --list` now shows the scan as built (the deny-list's sha256 equals the one M0-k-07
reviewed, so it should); how fast S9 and the harness's own checks become after a yes (79 of the 197 worker seconds a fusion
run lie outside the stages' stamps today, M).
