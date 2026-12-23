# M0-t-00 — the checker's notes for the hardening milestone M4 (check/M0-t-00, 2026-10-27)

These are the MINOR findings of the item's FIRST check (J180). None of them fails the item; each is a hardening row.
The check's verdict and its one blocker (B1) are in `checks/M0-t-00.md`. The mutants named here are the checker's own
(`/home/user/maps-scratch/waves/check-M0-t-00/mutants.json`). The scratch mirror is deleted at the check's end.

| # | where | note |
|---|---|---|
| 1 | `bench/test/timing-phase/tiers.test.ts`, "a spied runner sees only the mode, the tree, the output, the executor and the log …" | The test passes no `options` to `timeTiers`, so `runOnce` wraps the real `spawnExecutor`. The spy's `{ ...planted, ...opts }` then lets that executor override the planted one. A probe put a logging `fixture` executable first on `PATH`: the test spawned it 8 times (`fixture lint kernel`, `fixture long long-unit`, …). On a normal machine each spawn is ENOENT. No tier script is spawned, so C-0105 holds, but the file header's "Nothing is spawned" is false for this test. Fix: pass `options: s.tiers.options` or spread `opts` first. |
| 2 | `bench/src/timing-phase/workloads.ts`, the real groups (`siteNodeGroup`'s call timing, `s11Group`'s extras, `chromiumPlan`'s leg handling) | Mutants K46 (the site Node call pushed as 0) and K44 (`workloadFile` dropped from the real S11 extras) SURVIVE. C-0105 and C-0115 forbid a test to run a real bar. Reading confirms the code. K46 fails safe: a zero call makes the gate `unmeasured`. K44 is equivalent: the row's `workload` and `entry` still name the file. Hardening: a tiny built-readings smoke of each real group (one seed, one plot) with an injected `timeBatch`, or M0-t-01's checker reading these fields in the real record. |
| 3 | `bench/src/timing-phase/index.ts` `run`, the `reasons` line of a refusal | Mutant K47 (the reasons not printed) SURVIVES. It is off the stated promises: the message and `refusal.json` still name the offenders. A test could pin the printed line. |
| 4 | `workloads.ts` `fusionNodeGroup` / `fusionGateOf` | A seed whose run stamps no S4, S5 or S8 throws, which drops the whole block. Because the bar never judges part of its work, one such seed among the 1 000 makes the fusion gate `unmeasured` at every `--only` re-run. This is fail-safe and is the author's continuation fix. M0-c-06's own harness sums `?? 0`, and M0-e-06 excludes such derivations (`gateRuns`). Hardening: name and count such seeds in the record, and decide by a choices row whether the gate is the p50 over the seeds that reached S8 (as the site gate does) or stays unmeasured. |
| 5 | `workloads.ts` `corridorUnionGroup` | A block with any refused district drops all of that block's CITY-set samples (`refused > 0 ? [] : city`). The city figure is then judged on the remaining seeds, while the count goes only to `extras.refused` and the census. Hardening: state in the figure which seeds it covers, or make any refusal leave the CITY figure `unmeasured`. |
| 6 | `workloads.ts` `siteNodeGroup` | A derivation that did not reach S6 is excluded from the gate (`gateMs` null), as M0-e-06's own fold does. The figure's `n` shows it, but the record does not say per fixture how many seeds were excluded. Hardening: an `excluded` count beside each site figure. |
| 7 | `bars.ts` `readTimingBars` / `resolveBars` | A malformed or unrecognised `timingBars` row throws an untyped `Error` before anything runs. This is our own configuration defect, never input, and the dispatcher prints it. A typed `usage`-class outcome (exit 64) naming the row would match the script's other exits. |
| 8 | `tiers.ts` `timeTiers` (`drifted`) | A projected tier run whose `calibration` is null is read as "no drift", so it gets no repeat and no `throttled`. That only happens if calibrate never produced scores. The runner's figure is then unjudged anyway, so the record stays fail-safe. Hardening: treat null as not-agreeing, or record why. |

## Hardening round S1 (lane `build/M0-t-00-fix-s1`, 2026-11-10)

The session's hardening round S1 of M0-t-00 (J717 (4) / J725, under the owner's delegation): RL10 (Q72; LINES 1 – 3) and
the eight notes of the first check above (LINES 4 – 11), the THIRD leg of the merged round M0-f-01 S1 → M0-d-06 S2 →
M0-t-00 S1 (J443); it relies on f-01's generalised loader exemption (C-0465) and d-06's production option (C-0466),
both read, never edited. Choices row C-0473 names every row it closes (it amends C-0059 for the timing phase). The
queue file (`docs/M0-FIX-QUEUE.md`) and `docs/PROGRESS.md` were NOT read (outside the clean-room list): the lines'
substance is the brief's text. Mutants ran in the lane's one scratch mirror
(`/home/user/maps-scratch/waves/selfcheck-build-M0-t-00-fix-s1`, isolation proven: no link into the tree, the `@plat`
realpaths inside the mirror; removed after), each with `vitest run --maxWorkers=1 --bail=1 bench/test/timing-phase/`;
the clean mirror ran 6 files, 93/93; every mutant restored from the tree and checked with `cmp` before the next.

| row | source | outcome | the change | pin (red without the fix) | mutant(s), all KILLED |
|---|---|---|---|---|---|
| LINE 1 (RL10 (a)) | the brief; Q72 / RL10 as stated; `profile-city-stages.md` §2.5, §5 fix 3, §6 (1); `kernel/src/invariants/debug.ts`; a-14 note 7 | FIXED and PINNED (the reference Mac's bundled run PENDING-MAC) | `bundle.ts` (new: the stated copy of profile's recipe, its six stated differences in C-0473 (2)); `child.ts` (new: refuses a debug build, exit 64; the record's `build` block); `index.ts`: `run` is the launcher (usage, a bad row, `--list` in-process; else build, check, ONE child), `runPhase` the in-process script | `bundle.test.ts` (a) – (d) and the parity test | M1a define dropped · M1b keepNames on · M1c the launcher measures in-process · M1d a non-production report spawned · M1e the child ignores debug · M1f the child reads the flag only · M1g the externals by bare name · M1h profile's target changed · M1i the copy's sourcemap changed (SURVIVED the first sweep: the parity test matched the plugin's own `transform` line; the test now reads the build call only — re-run KILLED) · M1i2 profile's sourcemap changed · M1j the import-meta-url plugin dropped · M1k f-01's S1 rule reverted (mirror only) · M1l no build block · M1m profile's bare-word scan |
| LINE 1 (v) | the brief; C-0465 | CONFIRMED by probe | none here (f-01's S1) | pin (d) | M1k |
| LINE 2 (RL10 (b)) | the brief; `profile-city-stages.md` §2.2, §2.3, §3.4, §6 (2) – (3); ARCHITECTURE.md:18329, :18331, :18353 – 18354; e-06 note 2 | FIXED and PINNED (the scope STATED); the SPLIT stamp and the stage-end rebuild's budget REPORTED (Q5) | `bars.ts`: `STAGE_SCOPES`, each R12-4 figure's and both gates' `scope`, copied into the FigureRecord (`protocol.ts`) and printed one clause a line | `rules.test.ts` 'every R12-4 figure, and the gates, carry their stamp scope' | M2a S3's scope dropped · M2b S5's emptied · M2c not copied · M2d the stage-end clause changed |
| LINE 3 (RL10 (c)) | the brief; `crosshost/bundle.ts` (C-0466) | FIXED and PINNED | `workloads.ts` `bundleCache` passes `{ production: true }`; each batch carries its leg's build (`legBuildOf`, `nodeLegBuild`); `foldFigure` makes a cross-engine figure of two builds UNMEASURED (`DIFFERENT_BUILDS`) | `groups.test.ts` 'RL10 (c)' (planted texts and builds); `wiring.test.ts` the production bundle scanned | M3a the fold ignores the builds · M3b no production option · M3c the scan ignores `__name` · M3d the batch carries no build |
| LINE 4 (note 1) | note 1 | FIXED and PINNED (test-only) | `tiers.test.ts`: the planted options spread last | the PATH probe (a logging `fixture` executable never ran) | M4 the old spread order |
| LINE 5 (note 2) | note 2 | FIXED and PINNED | `workloads.ts`: `FusionDeps` / `SiteDeps` / `ChromiumDeps` / `unionSeed` / `workload` seams, the real entries the defaults; `streamKeyGroup` untouched (mixer census green) | `groups.test.ts` 'note 2'; `wiring.test.ts` the defaults | K46 site call as 0 · K44 `workloadFile` dropped · M5c a thrown cell drops the batch · M5d a leg that did not run not dropped · M5e the fusion call as 0 |
| LINE 6 (note 3) | note 3 | PINNED (test-only) | none | `script.test.ts` 'the refusal's three printed lines, verbatim' | K47 the reasons line not printed |
| LINE 7 (note 4) | note 4; Q4 | FIXED and PINNED | `fusionNodeGroup` per seed: excluded and named, the p50 over the seeds that reached; `Exclusion` on the figure and in `census.barExclusions` | `groups.test.ts` 'note 4' | M7a per-block drop · M7b sum-0 · M7c a throw drops the block · M7d exclusions not on the figure · M7e not in the census |
| LINE 8 (note 5) | note 5; Q4 | FIXED and PINNED | `corridorUnionGroup` per seed (`refusedBySeed`) | `groups.test.ts` 'note 5' | M8a the per-block drop · M8b a refused seed kept |
| LINE 9 (note 6) | note 6; Q4 | FIXED and PINNED (NO-SHIFT on values) | `siteNodeGroup` names each excluded derivation per fixture | `groups.test.ts` 'note 6' | M9a the list dropped · M9b a throw drops the block |
| LINE 10 (note 7) | note 7 | FIXED and PINNED | `preparePhase`: exit 64, the message verbatim, then `CONFIG_DEFECT`, before any bundle | `bundle.test.ts` 'a timingBars row the bars cannot read' | M10a no catch · M10b the launcher builds first |
| LINE 11 (note 8) | note 8; C-0097 (2) | FIXED and PINNED | `tiers.ts`: null is not agreeing; one repeat; `throttledReason` | `tiers.test.ts` 'no calibrate scores is NOT agreeing' | M11a the reverted rule · M11b a null repeat not throttled |

**The Q2 probe (LINE 1 (v)), the real command in the lane mirror with a token:** the launcher built the bundle (16.2 MB,
errors 0, `__name` 0, `PLAT_DEBUG_BUILD defined false`) and ran one child. ps every few seconds: the tsx launcher node
(the child's parent) 29.5 % → 7.2 % lifetime CPU by the child's preflight; its esbuild service — the ONE service the
tsx loader and the bundle build share (the same esbuild package) — `[esbuild] <defunct>` after `stop()`, 21 % → 4.9 %, a
SIBLING of the child, exempt from the kind clause by C-0465 and under the CPU clause's 10 %; the child 8.4 % → 1.5 %. The
child passed the preflight; its first act refused on power only (`power: unknown`, exit 3; lawful by design, as close-r1).

**New rows for the hardening pass (KI; each fails safe):**

| # | where | note |
|---|---|---|
| S1-1 | the launch on Linux (`index.ts` `run`, `bundle.ts`) | Linux's ps reads %CPU as a lifetime average, so the launcher's start-up (the tsx transpile and the bundle build) still weighs at the child's preflight: 7.2 % in the probe. A slower build could leave it ≥ 10 % and the preflight refuses naming it — a refusal, never a contended result (the Mac reads a decaying average). |
| S1-2 | `bench/src/profile/bundle.ts` (session record `session-profile-tool`, J622; reported, not edited) | Profile's textual import-meta-url plugin rewrites the words inside a string literal (a syntax error on `crosshost/bundle.ts:29`, a silent URL change on `:67`), and its bare-word `PLAT_DEBUG_BUILD` scan counts an object key or the scanner's own text. Its driver bundles neither, so it is unaffected today; the timing phase's copy reads code and identifiers instead (C-0473 (2)). For pass B's unification of the two copies. |
| S1-3 | the split stamp (Q5) | REPORTED: a split S3 stamp (slice vs commit + trace + strips) and S5a – S5d stamps need M0-c-06's `runs.ts`, M0-e-06's `compose.ts` and the base's sub-stage boundaries — a queue row for those items before the re-budget decision; whether §12.4's rows include the runner's stage-end rebuild goes to that decision with M0-e-06 note 2's numbers. |
| S1-4 | the Mac (PENDING-MAC) | The bundled run's own figures (and the Chromium leg's production bundle in the reference Mac's browser) are M0-t-01's, on the reference machine; nothing here takes or gates on a timing. |

**Refusal census (J264 / N-58), before = after:** the two designed REFUSE classes (no-token, contended-machine; UNLAWFUL
state), 0 refusals raised by a fixture bar; the bundled launch passes the preflight on a quiet machine (pin (d), the
probe); a debug child and a configuration defect are usage-class exits (64), not refusals.

### The closing check of hardening round S1 (lane `check/M0-t-00-close-s1`, 2026-11-10; verdict `checks/M0-t-00-s1.md`)

| # | where | note |
|---|---|---|
| S1-5 | `protocol.ts` `foldFigure` / `crossEngine`, with the per-seed exclusions of LINES 5 and 7 | The ±15 % rule compares the median derivation call of the Node leg with the median call of the Chromium-worker leg. Since round S1, each leg can exclude a seed on its own: a Node derivation that threw, or a Chromium cell that threw or gave no timing. The two medians can then cover different seed sets. Nothing excludes the seed from the other leg, and nothing records that the sets differ. The figure stays fail-safe: both lists are on the record and every seed is named. With 1 000 seeds and a rare exclusion the bias is negligible. Hardening (M4): compute the gap on the seeds both legs kept, or state the two n's in the CrossEngine record. |

## Hardening round S2 (lane `build/M0-t-00-fix-s2`, 2026-12-22)

The session's hardening round S2 (pass B; one line, tests only): queue row Q209 (a). Choices row C-0517. No source file
changes; the detector (`bench/src/timing/contention.ts`, M0-f-01's) was read and run, and mutated in the lane mirror
only (`/home/user/maps-scratch/waves/selfcheck-build-M0-t-00-fix-s2`, isolation proven, removed after).

| row | outcome | the change | pin |
|---|---|---|---|
| LINE 1 (Q209 (a)) | FIXED and PINNED, tests only | `bench/test/timing-phase/script.test.ts`: the live-table test restated; one supplied-table test added | the two tests, with the mutants and constructions below |

**The race, by construction.** In the mirror a second child (`node -e 'for (;;);'`) is spawned after the old test's
`priorOffenders` snapshot and before the script's detection: the old test is red 3 of 3 with the gate's own message
(`process: MainThread (pid N) at ≥ 10 % CPU: named, yet neither the child, the launch chain nor a prior offender`). The
restated test with the same busy child planted at the same place: green, the busy child printed in its list.

**What the live test asserts now.** Its python3 child is named exactly once, by the KIND clause; this process is never
named; a pid of the launch chain only by the CPU clause; every other named process is printed (`script.test: the live
table's other named processes …`) and judged only for its reason's form (a listed kind, or `… at ≥ 10 % CPU`). Two
readings are judged by the same rules: (1) the script's own real detector; (2) one live table with this process and its
launch chain under the name `node`. Reading (2) is there because Linux's `ps` names node `MainThread` (N-s1c-2 of
`checks/M0-f-01-notes.md`), so on Linux the kind exemptions are never exercised by reading (1). The chain is read after
the detection (it only ever shrinks). **The same race elsewhere in the test:** the 300 ms sleep is now a poll, bounded by
half the test's 30 s timeout, for python's own first line of output and the child's row under python's name; the child
blocks on a pipe this process holds, so it outlives any timeout and never the process; it is still killed in `finally`.

**Who holds "nothing else is named".** 'after the idle a planted python3 or Chromium outside the tree still refuses,
naming exactly it (never the quiet launch chain)' already held it for the child and the quiet chain. No test had a quiet
stranger beside them, so 'a supplied table of the child, the launch chain and one stranger' is new: at 9.9 % CPU exactly
the child is named, at 37.8 % the stranger too, by the CPU clause.

| mutant (`contention.ts` unless named; mirror only) | old live test | restated live test | supplied-table test |
|---|---|---|---|
| D1 `python3` dropped from the listed kinds (falls to `python`) | red | RED | – |
| D1b every python unlisted | red | RED | – |
| D2 this process no longer exempt | red | RED (reading (2) alone also RED) | – |
| D3 the chain's exemption from the kind clause removed | GREEN on this machine | RED (`process: node (node, pid …)`) | RED |
| D4 a quiet unlisted process named | GREEN | green: who a stranger is, is not judged here | RED |
| D5 a busy unlisted process not named | GREEN | green: it cannot be required of a live machine | RED |
| P1 (the test) the poll put back to a 300 ms sleep, with a python3 launcher on PATH that takes 1.5 s to exec | red | RED; with the poll, green | – |

**Green under load.** Beside three busy loops (`sh -c 'while :; do :; done'`, each at about 93 % CPU on this 4-core
machine), in the mirror: `corepack pnpm exec vitest run --maxWorkers=1 bench/test/timing-phase/script.test.ts`, 50 times
in a row, exit 0 fifty times (20 of 20 tests each). Beside the same loops the construction above: the restated test 10 of
10 green, the old test 3 of 3 red.

**Refusal census (J264 / N-58), before = after:** the two designed REFUSE classes (no-token, contended-machine; UNLAWFUL
state), 0 refusals of a lawful input; no source changed.

**Reported, not built:** the live test cannot tell a stranger rightly named by the CPU clause from one wrongly named by it
(D4), since the reading's CPU figure is not in the reason; the supplied table holds that. Linux's `MainThread` name stays
M0-f-01's KI row N-s1c-2.

**Gates (2026-12-22, three workers):** install 0; lint 0 (probe red, 9 whole-tree checks); build 0; NEAR
`bench/test/timing-phase` 6 files, 94 / 94; no source file under `packages/*/src/` changed, so RELATED@1000 was run over
the changed test and its fixtures (PLAT_FUZZ_SEED=20261222): 5 files, 85 / 85.

### The closing check of hardening round S2 (lane `check/M0-t-00-close-s2`, 2026-12-22; verdict `checks/M0-t-00-s2.md`)

| # | where | note |
|---|---|---|
| S2-1 | `bench/test/timing-phase/script.test.ts`, `KIND_REASON` | The live test judges a stranger's reason against a list of kinds written out in the test. The list equals `processKind`'s today. If M0-f-01 adds a kind (Linux's `MainThread` as `node` is none), the live test goes red only on a machine where a process of the new kind runs: a red that depends on the machine again, though it names the reason. Suggested: `contention.ts` exports its kinds and the test reads them, or a supplied-rows test pins the list so the change is red everywhere. Milestone M4 (M0-f-01's file, or the test alone). |

## Hardening round S3 (lane `build/M0-t-00-fix-s3`, 2026-12-23)

The session's hardening round S3: queue rows Q255 and Q262 and the ruling D6 (J852). Choices row C-0555. The round makes
the timing phase fit to be started ONCE on the owner's machine by a person who only starts it. The item's own folders and,
by the session's loan, four test files of M0-f-01 changed; no source of `bench/src/{host,timing,calibrate,tiers,tier-jobs}`
did, and the committed `reference-score.json` is the null form it was (sha256 `3b7e61cf…4da40a`).

| row | outcome | the change | pin |
|---|---|---|---|
| LINE 1 (Q255) | FIXED and PINNED | `bench/test/timing-phase/scoreStates.ts` (the null form as a text, the reader of the committed file's state, one check for a detector's report, one for a harness's result, a pattern for each printed line); eight tests take a null file of their own, seven say what is true in the state they find; `bench/src/timing-phase/scoreFile.ts` judges the file: the null form or a whole record | `host.test.ts` (the state test and seven half-written files), `scoreStates.test.ts` (by source, by running) |
| LINE 2 (Q262, D6) | FIXED and PINNED | `receipts.ts` (new): the two long tiers projected from receipts, never run; `tiers.ts`, `index.ts`: tier:pr runs with the phase's own `probe`, its two reports kept whole; the tiers bar follows its gating figure alone | `receipts.test.ts`, `tiers.test.ts` |
| LINE 3 (Q255, second half) | FIXED and PINNED; the real git reading REPORTED (below) | `preflight.ts` (new): the refusal `not-ready`, all its points at once, each with its cure; `--check`; the record's `tree`; the partial record; `caffeinate` | `preflight.test.ts` |

### LINE 1: the list, measured on this base before a test changed

In the lane mirror, vitest 5.0.3, this container (4 cores), the score written through `writeReferenceScore` (15.837 ms).
The six folders `bench/test/{host,timing,calibrate,timing-phase,tiers,tier-jobs}`: 318 tests, 13 red at null, 25 red when
written; TWELVE turn. With the quiet reference machine planted in the mirror's sources, the first four folders: 172 tests,
12 red at null, 28 when written; SIXTEEN turn. They are the sixteen of the line, no test more or fewer, and the thirteen
reds of both states in the container are its thirteen. No difference to name.

**After the round.** The six folders: 395 tests, 13 red at null and 13 when written, the same tests, every one among the
thirteen (exit 1 in both, by them). The three of them that are also among the sixteen fail at their pin of the machine,
which stands last. The first four folders on the planted quiet machine: 249 tests, 12 red at null
and 13 when written. The thirteenth is `calibrate.test.ts`'s own 5 % clause (a drift of 6.2 %, line 164; this seat ran
another test beside it); run again alone it was green when written and red once at null (25 %): the noise of a shared
container, not the state. No other test differs between the two states and none of the sixteen is red but for it. The twelve
reds look for the real machine and are red in both. The committed file's bytes were the same after every run.

**The titles** (the first and the fourth stand by title in J176's list):

| file | before | after |
|---|---|---|
| `calibrate.test.ts` | prints a few capped lines — the scores, the drift, the host, the stamp (contended: no reference score) — and writes the record truncated | prints a few capped lines — the scores, the drift, the host, the stamp in the state of the committed score — and writes the record truncated |
| `host.test.ts` | exists at null in bench/src/host/reference-score.json | is the null form or a whole record in bench/src/host/reference-score.json, nothing between |
| `contention.test.ts` | with reference-score.json at null every stamp is contended with the reason "no reference score" | a stamp taken with the committed reference-score.json: at null contended with the reason "no reference score"; written, its score and no such reason |
| `harness.test.ts` | with the real calibrate and reference-score.json at null, no result is authoritative (C-0075) | with the real calibrate and the committed reference-score.json: at null no result is authoritative (C-0075); written, the normalisation is the run's mean over it |

**Two things beyond the line.** The judge also refuses a score that is not the mean of its two calibrate scores (the writer
stores exactly that; a typed-in score would skew every normalised figure). The source pin reads a name imported under
another name as the name it stands for.

### LINE 2: what the reader could not take from the contract

The form is typed word for word (`receipts.ts` `JobsReceipt`). For the tool that writes it:

1. **`host` has no stated form.** The reader takes a non-empty text or an object, and keeps it nowhere.
2. **Sizes nothing in the tree states** (B-FUZZ's `constructive set`, the bent cut's two jobs, the cross-host run, tier jobs
   cut by their units) are taken as the receipt gives them; the record lists them (`projection.sizesTaken`).
3. **A stopped piece** must carry the stretch it was ASKED for as `count`, with its exit. If `count` is only what it
   finished, the part has a gap and the tier is unmeasured, not a lower bound.
4. `exit` must be a whole number: a piece ended by a signal needs a number too (128 plus the signal, as a shell gives it).
5. `run`, `at`, `wallMs` and `logSha256` serve no figure; `run` names the piece in a reason. The others are for tracing.
6. A row for a job that is not built is refused (the section lists built jobs only).

The five jobs counted otherwise than by units (fusion, site, determinism, edge, ladder coverage) must come as ONE part
under the job's own name. Their numbers: the manifest's for the two spikes; `bench/src/determinism/runner.ts`
`DEFAULTS.seeds` (100); the built `EDGE_FIXTURES` × `EDGE_NIGHTLY_SEEDS` (72 000 today, read and not copied, so a fixture
added after the receipts shows as a wrong size); 1.

**Shown inside a bundle** of the phase's own recipe run by plain node, over the real tier:pr manifest with a planted
executor: 10 built jobs, 63 units a run, both runs, no job fails to load (before: four did). The same in the lane mirror by
the real command: `--check` asked every harness and none failed.

### LINE 3: what was run for real, and what was not

The real command in the mirror (a container, no work tree): `--check` exit 3 with ten points (the machine, four legs, the
tree), then the detector's list, then the receipts' note; `--check --only insert` six points and no leg; no token, exit 3 in
the old three lines; with a token, exit 3 with the same ten points before any idle.

**REPORTED: git was never run on a real tree by this seat** (the lane may run none). The reader is tested on a planted `git`
that answers in the documented porcelain form, and its failure on a real one. Please run
`corepack pnpm bench:timing-phase --check` once in the merged tree: with a clean tree it must print no point that begins
`the tree`. **REPORTED: `caffeinate`, the two halves of Node and the browsers' plan on macOS** are Mac steps; the owner's
`--check` on the day of the tag shows them.

`git status` runs with `--no-optional-locks` (it must not touch the index) and with `-z --no-renames` (names as they are, a
rename as two files). A deleted summary is a point: no step of the evening deletes one. In `--check`, `refusal.json` holds
the points and, as further `reasons`, what the detector named.

### Texts outside the folder, for the session at the landing

* `M0-work.json`, the tiers row of `timingBars`, `measuredIn`: replace "plus one whole run reported; tier:nightly and
  tier:milestone each run once whole with calibrate before and after, one repeat on a > 5 % drift, then recorded throttled —
  never a loop; the detector" by "plus one whole run reported; tier:nightly and tier:milestone never run here: projected from
  their jobs' receipts (docs/build/summaries/M0-f-02b.json), each piece's processor time normalised by its own machine's
  calibrate scores, ÷ 16 cores, a lower bound where a piece is incomplete; the detector".
* `M0-t-00` `builds`: replace "tier:nightly and tier:milestone each run once whole with calibrate before and after, one repeat
  on a > 5 % drift, then recorded throttled with both scores, their 16-core verdicts projected and never gating at M0" by
  "tier:nightly and tier:milestone never run: projected from their jobs' receipts, never gating at M0"; add "`--check`, which
  asks without the token whether the machine and the tree are ready and measures nothing".
* `M0-t-00` `tests`, the tier test: replace "the nightly and milestone records hold at most two whole runs each with their
  scores and a throttled flag when both drifted" by "the nightly and milestone records hold no run and a figure projected from
  planted receipts, or the reason there is none". `exitBars`: replace "the projected tiers' bounded repeat" by "the projected
  tiers from planted receipts".
* `M0-t-01` `builds` and its exit bar: replace "the projected tiers once whole with one bounded repeat (C-0097)" by "the
  projected tiers from their receipts, never run".
* `M0-f-02b`, the timing-phase exit bar: replace "the projected tiers once whole, one repeat on a > 5 % drift, then
  throttled" by "the projected tiers from their jobs' receipts".
* `M0.md` where it says the same: lines 51, 273–277, 304, 310–312 (the idle hours), 389, 970–972, 1005–1006.

### Mutants (lane mirror, each restored)

46 mutants, all killed: 7 of LINE 1 (each run with the committed file in the state named; the tests red beyond the base's
own), 19 of LINE 2, 20 of LINE 3.

| line | mutant | in | red |
|---|---|---|---|
| 1 | scoreCopy copies the committed file again (the file written) | `fixtures.ts` | 34: preflight: 'a half-edited score alone: one point, its cure below it, exit 3; nothing written but ref…' and 4 more; receipts: 'a bound already over the budget exceeds it; at the budget exactly nothing is known' and 13 more; script: '--only never writes the score, even when the stored score is null (the reference-score c…' and 3 more; tiers: 'a nested unit in a projected manifest is refused and named: the tier unmeasured, whateve…' and 10 more |
| 1 | scratch() of host.test.ts reads REFERENCE_SCORE_PATH again (the file at null) | `host.test.ts` | 1: scoreStates: 'no other file under bench/test names it' |
| 1 | the judge of a record accepts one without a host (the file at null) | `scoreFile.ts` | 1: host: 'is the null form or a whole record in bench/src/host/reference-score.json, nothing betwe…' |
| 1 | the detector drops 'no reference score' at null (the file at null) | `contention.ts` | 10: calibrate: 'is reproducible within 5 % on an idle run (asserted when the detector finds the machine…'; host: 'refuses a stamp built from injected readings, however quiet: the stamp is measured, neve…'; scoreStates: 'bench -- timing, with and without --batch' and 3 more; contention: 'a stamp taken with the committed reference-score.json: at null contended with the reason…' and 1 more; harness: 'prints the stamp of the machine now in two capped lines and writes the report truncated' and 1 more |
| 1 | the detector takes a written file for null (the file at null) | `contention.ts` | 3: scoreStates: 'bench -- timing, with and without --batch' and 2 more |
| 1 | the helper says `contended` for every written stamp (the file at null) | `scoreStates.ts` | 2: scoreStates: 'the detector, on this machine and on a planted quiet one' and 1 more |
| 1 | the harness divides the reference score by the machine's (the file at null) | `harness.ts` | 5: scoreStates: 'bench -- timing, with and without --batch' and 1 more; tiers: 'a gating PR figure takes the runner's verdict (its 10 % rule): over budget is a miss, el…' and 1 more; harness: 'a quiet batch is authoritative and stamped with host, normalisation, pool size, calibrat…' |
| 2 | the normalisation upside down | `receipts.ts` | 3: receipts: 'a drift over 5 % voids nothing: the piece keeps its mean, its drift is recorded and coun…' and 1 more; tiers: 'the bar carries the three tier records; built readings never gate (C-0047): the PR figur…' |
| 2 | the cores left out | `receipts.ts` | 6: receipts: 'a bound already over the budget exceeds it; at the budget exactly nothing is known' and 4 more; tiers: 'the bar carries the three tier records; built readings never gate (C-0047): the PR figur…' |
| 2 | a missing last piece skipped in silence | `receipts.ts` | 1: receipts: 'a part whose pieces leave a gap or overlap, at the start, inside, at the end, or past it…' |
| 2 | a missing inner piece skipped in silence | `receipts.ts` | 1: receipts: 'a part whose pieces leave a gap or overlap, at the start, inside, at the end, or past it…' |
| 2 | an overlap taken | `receipts.ts` | 1: receipts: 'a part whose pieces leave a gap or overlap, at the start, inside, at the end, or past it…' |
| 2 | 0 read as a time | `receipts.ts` | 1: receipts: 'a piece without both scores, a score or a processor time that is no finite number above…' |
| 2 | `exceeds` false on a lower bound | `index.ts` | 2: receipts: 'a bound already over the budget exceeds it; at the budget exactly nothing is known' and 1 more |
| 2 | the lower bound not marked | `index.ts` | 2: receipts: 'a bound already over the budget exceeds it; at the budget exactly nothing is known' and 1 more |
| 2 | a drift over 5 % not counted | `receipts.ts` | 1: receipts: 'a drift over 5 % voids nothing: the piece keeps its mean, its drift is recorded and coun…' |
| 2 | the range left out of the figure | `index.ts` | 1: receipts: 'a drift over 5 % voids nothing: the piece keeps its mean, its drift is recorded and coun…' |
| 2 | the range taken at the mean | `receipts.ts` | 1: receipts: 'a drift over 5 % voids nothing: the piece keeps its mean, its drift is recorded and coun…' |
| 2 | an unmeasured projected figure fails the bar | `index.ts` | 3: tiers: 'a gating PR figure takes the runner's verdict (its 10 % rule): over budget is a miss, el…' and 2 more |
| 2 | the runner called for a projected tier | `tiers.ts` | 22: receipts: 'a bound already over the budget exceeds it; at the budget exactly nothing is known' and 13 more; tiers: 'a nested unit in a projected manifest is refused and named: the tier unmeasured, whateve…' and 7 more |
| 2 | the runner's default probe | `tiers.ts` | 3: preflight: 'each harness is asked ONCE for the whole run: the preflight, both runs of tier:pr and th…'; tiers: 'a spied runner sees tier:pr only, and only the mode, the tree, the output, the executor,…' and 1 more |
| 2 | a built job without a row passed over | `receipts.ts` | 1: receipts: 'a job twice, a job the manifest does not have, a job not built here, a built job without…' |
| 2 | another calibrate version taken | `receipts.ts` | 1: receipts: 'a piece without both scores, a score or a processor time that is no finite number above…' |
| 2 | the manifest digest not compared | `receipts.ts` | 1: receipts: 'a manifest digest that is not the current manifest's' |
| 2 | a nested unit of a projected manifest passed over | `tiers.ts` | 1: tiers: 'a nested unit in a projected manifest is refused and named: the tier unmeasured, whateve…' |
| 2 | the kept report cut at 256 KiB | `tiers.ts` | 1: tiers: 'pr-batched.json and pr-whole.json under PLAT_BENCH_OUT/timing-phase/tiers/, both in the…' |
| 3 | the first point hides the others | `preflight.ts` | 1: preflight: 'all together: every point in one list, the machine first; no line passes the cap; the wh…' |
| 3 | the score written before the refusal | `index.ts` | 22: preflight: 'a Node with one half alone: one point, its cure below it, exit 3; nothing written but re…' and 21 more |
| 3 | --check measuring | `index.ts` | 3: preflight: 'a ready machine: no token needed, one idle, the detector asked with the load, `ready`, e…' and 2 more |
| 3 | --check stops at the first list | `index.ts` | 1: preflight: 'it does not stop at the first list: the points, then after the idle what the detector na…' |
| 3 | --check asks the detector without the load | `index.ts` | 2: preflight: 'a ready machine: no token needed, one idle, the detector asked with the load, `ready`, e…' and 1 more |
| 3 | --check wants the token | `index.ts` | 4: preflight: '--check --only asks what those bars need; --check with --list, and a bad bar, are usage…' and 3 more |
| 3 | the exception widened to all of docs/build/ | `preflight.ts` | 2: preflight: 'a deleted summary alone: one point, its cure below it, exit 3; nothing written but refus…' and 1 more |
| 3 | the tree read again after the first act | `index.ts` | 2: preflight: 'the machine, the versions and the tree always; Chromium for fusion and site; every leg a…' and 1 more |
| 3 | git's failure read as clean (the judge) | `preflight.ts` | 2: preflight: 'no git alone: one point, its cure below it, exit 3; nothing written but refusal.json' and 1 more |
| 3 | git's failure read as clean (the reader) | `preflight.ts` | 2: preflight: 'a git that fails, answers no commit, or answers a line of another form is never a clean…' and 1 more |
| 3 | the Node legs planned and not started | `preflight.ts` | 4: preflight: 'a Node with one half alone: one point, its cure below it, exit 3; nothing written but re…' and 3 more |
| 3 | caffeinate without -w | `index.ts` | 1: preflight: 'macOS: the exact command before the one child, whose arguments stay [bundle, ...args]; t…' |
| 3 | caffeinate started on every system | `index.ts` | 1: preflight: 'another system starts none and says none; nor do --list and a usage error on macOS' |
| 3 | another writer's score passes | `scoreFile.ts` | 1: preflight: 'another writer's score alone: one point, its cure below it, exit 3; nothing written but…' |
| 3 | a typed-in score passes | `scoreFile.ts` | 1: preflight: 'a half-edited score alone: one point, its cure below it, exit 3; nothing written but ref…' |
| 3 | the partial record written over the record file | `index.ts` | 5: preflight: 'a run cut short after its first bars leaves what it measured, finishedAt null; the recor…' and 2 more; script: 'a list of two gives two rows; only their groups run; the full record stands and a rerun…' and 1 more |
| 3 | a harness asked every time | `preflight.ts` | 2: preflight: 'each harness is asked ONCE for the whole run: the preflight, both runs of tier:pr and th…' and 1 more |
| 3 | an --only run asks every leg | `preflight.ts` | 2: preflight: '--check --only asks what those bars need; --check with --list, and a bad bar, are usage…' and 1 more |
| 3 | the planted preflight left out of the seams | `index.ts` | 1: preflight: 'the three files and a score this script wrote: the run goes on; the record and every rer…' |
| 3 | a pin of the machine changed in the constant (macOS 14.7.9) | `preflight.ts` | preflight: the two tests that read the pins as text, and every test on the planted Mac |

**Refusal census (J264 / N-58).** Designed classes before: two (no-token, contended-machine). After: three, by the line's own
demand: `not-ready`, input UNLAWFUL STATE, verdict REFUSE, every point naming its cure. Refusals of a lawful input: 0
before, 0 after; a fixture bar refuses nothing.

**API (J263).** The folder index loses `NO_CALIBRATE_SCORES` (asked for) and gains nothing; `TierRecord` loses
`throttledReason`; `buildPhaseBundle` gains an optional second parameter, a test's entry. Every other change is an optional
field: `Refusal.points`, `TimingsRecord.tree`, `RerunBlock.tree`, `FigureRecord.atLeast` and `range`,
`TierRecord.reports` and `projection`; `finishedAt` may be null in the partial record.

**Gates (2026-12-23, three workers, PLAT_FUZZ_SEED=20261223):** install 0; lint 0 (probe red, 9 whole-tree checks); build 0;
content scan 0 unreviewed (119 hits, all allowed, as on the base). NEAR (`bench/test/{timing-phase,host,timing,calibrate}`, full strength): 15 files, 237 of 250, the
thirteen reds of J176 and no other. RELATED@1000 over the folder's sources: 10 files, 181 of 183, two of the thirteen. The
scan tests (41 files of bench/test that read sources from disk) at 1 000: 540 of 549; eight of the thirteen, and
`site/summary.test.ts`'s canary, declared on the head (J772 (7)).

### The closing check's row (lane `check/M0-t-00-close-s3`, 2026-12-23)

The verdict is `checks/M0-t-00-s3.md`: FAIL on one line, three clauses of `scoreFile.ts` that no test holds. One row beside it:

| id | where | observation | suggested handling |
|---|---|---|---|
| S3-1 | `bench/src/timing-phase/index.ts`, `readRecord(recordPath)` at the end of an `--only` run; `preflight.ts` `MAC_WRITES` | The tree check lets a changed `docs/build/M0-timings.json` pass by its name, whatever it holds, and an `--only` run reads it only after its last bar. A file that is no `plat/M0-timings/1` record, or no JSON, therefore throws after the measuring. Nothing is lost: the partial record under PLAT_BENCH_OUT holds the bars. Read, not run; the late read is older than this round. A full run does not read the file. | M4: read the record in the preflight of an `--only` run and make an unreadable one a point |

### Round 4: the judge's pin (lane `build/M0-t-00-fix-s4`, 2026-12-23)

The closing check failed LINE 1 (b) on its pin only. One test changed, the state test of `bench/test/host/host.test.ts` (on
the session's loan); no source did, and no choices row was needed: C-0555 (1) states the rule and names this test.

| failing line | outcome | the change | pin |
|---|---|---|---|
| LINE 1 (b), the judge `scoreFileProblems` | FIXED and PINNED | (i) `drift 6 %` takes the score 103, the mean of 100 and 106; (ii) a row without `measuredAt` and one whose date does not parse; (iii) a row without a score, with a score of 0, below 0, and one that is not finite (`1e999`). Every row is compared with the WHOLE list of its reasons, so no other clause can stand in for the one it is about | `host.test.ts` 'is the null form or a whole record …, nothing between' |

**Beyond the line, in the same table:** a mutant for every other clause of the judge showed which had no row of their own,
so four more stand there: three calibrate scores, a calibrate score of 0, a score that is not the mean, another unit.
Seventeen half-written files in all, the seven of Q255 among them (the head of `scoreFile.ts` says "the seven half-written files of the state
test": it means those seven).

**Mutants** (lane mirror, `host.test.ts` alone, one at a time, `scoreFile.ts` restored and compared after each; without a mutant,
and after the last, only the file's two reds of J176). Each turns the state test red, 16 of 16:

| mutant of `scoreFile.ts` | the row that fails first |
|---|---|
| the 5 % clause deleted (survivor 1 of the closing check) | drift 6 % |
| the date clause deleted (survivor 2) | no date |
| the clause of the finite score above 0 deleted (survivor 3) | no score |
| the 5 % widened to 10 % | drift 6 % |
| any text taken as a date | a date that does not parse |
| 0 taken as a score; the sign not asked | a calibrate score of 0 |
| finite not asked | a score that is not finite |
| the length of `scores` not asked | three calibrate scores |
| a first calibrate score of 0 taken | a calibrate score of 0 |
| the mean, the version, the host, the writer, the unit: each clause deleted | the row of that clause |
| the null form's other fields not asked | a null score beside a host |

**Both states:** with a whole record written through `writeReferenceScore` in the mirror the file gives the same result as at null: 6 of 8, the
two reds of J176. The committed file is the null form, sha256 `3b7e61cf…4da40a`.

**Refusal census:** unchanged by this round (no source changed): three designed classes, refusals of a lawful input 0 → 0.

**Gates (2026-12-23, three workers, PLAT_FUZZ_SEED=20261223):** install, lint (probe red, 9 whole-tree checks), build 0; content
scan 0 unreviewed (119 hits, all allowed). NEAR 15 files, 237 of 250; RELATED@1000 over the folder's sources 10 files, 181 of 183;
the scan tests at 1 000 41 files, 540 of 549. The red tests are the same, name by name, as in the round before: J176's
thirteen and `site/summary.test.ts`'s canary (J772 (7)).

### Re-check 4 (lane `check/M0-t-00-close-s4`, 2026-12-23; verdict `checks/M0-t-00-s4.md`: PASS)

| id | where | observation | suggested handling |
|---|---|---|---|
| S4-1 | `bench/src/timing-phase/scoreFile.ts`, the 5 % clause; `bench/test/host/host.test.ts`, the row `drift 6 %` | The nearest refused file is 6 % apart, so a literal limit between 5 and 6 % in this one clause leaves the state test green (mutant 5.9 %, `bench/test/host`). The clause uses the shared `DRIFT_LIMIT`, whose value other tests hold by text. | M4: two rows at the boundary, scores exactly 5 % apart accepted and just past it refused |
