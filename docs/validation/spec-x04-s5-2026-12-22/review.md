# Refuter's review of the draft M0-x-04 S5 (2026-12-22)

Read against the base commit 4a685282 with `probe/prototype.diff` and the two pin files applied in a separate worktree (ref-wt).
"Base" below is the same worktree with the prototype taken out. Tests at PLAT_FUZZ_RUNS=20, one worker.

## Changes, most serious first

### 1. LINE 1 and LINE 2 (and `session`, "NO OTHER FILE"): every fusion-gate town and every fusion-ng hood is refused at S8
The two harness stages registered in S8's place re-own faces to stand-in districts (and hoods.ts lays an outline chain) and store no
record or reference of them. LINE 2's liveness rule reads those owners as dead. The draft names neither file.
- `derive('fusion', 1, {frameHa: 900, walledHa: 30})`, prototype: S8 refused, `references-resolve: 7 problem(s) at S8's end: geometry
  carries the dead entity district:eew8m6z8ykfep; …`. `derive('integrated', 1, …)` commits.
- `runHood` on a 200 m x 150 m outline: prototype `S8 did not run: …; bugs S8:E_INVARIANT`, 0 lanes; base 14 lanes, 12 blocks, 0 bugs.
- `bench/test/fusion/derive.test.ts`: 3 of 12 red; `bench/test/fusion/stagework.test.ts`: 2 of 6 red. Both green on base.
- `bench/test/fusion-ng/phase-a.test.ts` and `gate.test.ts` stay GREEN with the prototype, so the suite does not show the loss there.
Places: `bench/src/fusion/runs.ts` `fusionS8Stage` (returns `fusion.districts` = `StandIn`s: an `id`, no lifecycle, no reference);
`bench/src/fusion-ng/hoods.ts` `hoodStage` (returns `hoods.outline` = points). Owners: M0-c-06, M0-c-07.
TRIED: each stage also returns its records under a key of its own. The hood then gives 14 lanes, 12 blocks, 0 bugs, and derive.test.ts
is green, both with the prototype in.
**Text asked for**, in `session` after the M0-x-02 loan: "BY A SCOPE LOAN from M0-c-06 and M0-c-07: bench/src/fusion/runs.ts and
bench/src/fusion-ng/hoods.ts, for one output key each and nothing else: `fusionS8Stage` also writes `fusion.records` (its `District`
records), `hoodStage` also writes `hoods.records` (its `District` and the ChainRef {role: 'district_bound', entity} of its outline).
Without them S8 is refused in every fusion town and every hood." In LINE 1's tests: "a pin in bench/test/fusion/ and one in
bench/test/fusion-ng/: S8 of the stand-in run commits (`refusals` empty, lanes > 0); fusion-ng's present tests stay green when every hood
is refused." In LINE 2's census: "and `derive('fusion', …)` and `runHood`, at least 20 each". "NO OTHER FILE" is amended to match.

### 2. LINE 3 (and `session`): declaring `junction-arms` refuses S4 and S5 in both testkit drivers
`packages/testkit/src/ladders/chain.ts` (`s4With`, `s5With`) and `packages/testkit/src/edge/chain.ts` (`s5Driver`) build their stage
as `{...orig, run}`. They inherit the new declared row and never report it, so the runner's never-evaluated guard refuses the stage.
- `edgeChain(1, {upTo: 'S5'})`: S5 `E_INVARIANT` "row junction-arms declared but never evaluated".
- `runChain({until: 'S5', override: {S4: {}, S5: {}}})`: S4 refused, the same text.
- `testkit/test/ladders/rungs-growth.test.ts`: 6 of 12 red; `rungs-route.test.ts`: 3 of 4 red; `testkit/test/edge/control.test.ts`
  (driver against registered S5): 1 of 13 red. All three green on base.
- `testkit/test/edge/ep01-s5c.test.ts`: 71 s and green on base; with the prototype I stopped it unfinished after 9 minutes.
Owners: M0-x-05, M0-x-06. Filtering the row out of the drivers' `invariants` is no way out: control.test.ts compares the whole report
of the driver and of the registered S5, lines included. No export may be added to @plat/layout (J263), so base.ts's function is not
reachable from testkit.
**Text asked for**, in `session`: "BY A SCOPE LOAN from M0-x-05 and M0-x-06: packages/testkit/src/ladders/chain.ts and
packages/testkit/src/edge/chain.ts: `s4With`, `s5With` and `s5Driver` evaluate `junction-arms` over the junctions and ways they return
and report it once through `ctx.report.invariant`, a breach their refusal, written over @plat/kernel's public functions." In LINE 3:
"every stage built by spreading a registered S4 or S5 with a `run` of its own inherits the row and must report it. NEAR includes
testkit/test/ladders and testkit/test/edge, whole." If the session prefers no loan, LINE 3 needs another seat for the evaluation;
as drafted it cannot land.

### 3. LINE 2: the cost has no bar, and it is above the brief's
The brief (A.4): "If a stage's share is above a few milliseconds, give the cheap form … and prove it equal". The draft only asks that the
cost be REPORTED. The session's own finished census (`/home/user/maps-scratch/probe/city.jsonl`, 150 CITY towns), `stageEndRows` in ms,
median / most: S1 0.4 / 16.9; S3 8.0 / 44.2; S4 9.4 / 40.1; S5 23.7 / 81.8; S6 25.8 / 79.4. About 67 ms a town by the sum of the medians,
before S8. §12.4's p50 rows are 10 ms for the whole of S4, 40 for S5, 17 for S6: the addition is about S4's row and above S6's.
(The machine was shared, so the figures are high; the ratio to the brief's "few milliseconds" is not close.)
**Text asked for**, in place of "THE COST, reported per stage …": "THE COST: median and most per stage on a quiet machine, beside §12.4's
row. Where a stage's median is above <the session's figure> ms the round builds the cheap form (a stored value whose object the walk has
already read in this run is not walked again), with a pin that its references and live set equal the full walk's at every stage's end."
If the session accepts the cost instead, the line must say so and by which ruling; today it leaves the brief's condition unanswered.

### 4. LINE 1, 2 and 3: the evidence file they cite does not exist
`docs/validation/spec-x04-s5-2026-12-22/README.md` is cited for the references, the four junctions and the cost ("the session's figures
are in the README"). At the time of this review the folder holds brief.md, make-round.py, round-x04-s5.json, the spec, probe/ and
evidence/mutants-runner.txt; `find … -name 'README*'` returns nothing. I could confirm two of the claims from the raw census only: 0
unresolved references over the 150 CITY towns through S6, and exactly the four junctions of Q247.
**Change asked for**: write the README before the round is bound, with the S8 (1 to 20) and relief-60 / relief-3000 results, or cut each
sentence that rests on it.

### 5. LINE 3: §2.4 is misquoted, and the proposed §5.3 sentence is false of S8 on the day it lands
(a) The draft quotes `arms` as "'ways … meeting there'". docs/ARCHITECTURE.md:1137 reads: `arms: Id[] /* ways; on an underground part the
tunnels or galleries meeting there (V04) */`. "Meeting there" is said of tunnels and galleries; of ways the text says only "ways". The
elision makes the design say what the round wants, and it is the only design support for a hard refusal.
(b) The sentence for §5.3 says "stage-end (S4, S5, and every stage or edit that writes a junction)". S8 writes junctions with arms
(`infill.junctions`, layout/src/infill/bentCutFabric.ts:1031, :1038) and gets no row. I read them at 900 ha, seed 1: flat 339 junctions,
505 arms, 0 breaches; river 318, 495, 0. So S8 holds there, but nothing checks it.
**Text asked for**: (a) "docs/ARCHITECTURE.md §2.4 names a junction's `vertex` and its `arms` ('ways'), and says 'meeting there' only of
underground parts; that a way named in `arms` meets the vertex is the session's reading, and it becomes the design's by the §5.3 row
below." The §5.3 row lands with or before the round, not after it. (b) either "(S4 and S5 at M0; S8's `infill.junctions` by the round
<id>; every later stage or edit that writes a junction)" with a queue row for S8, or S8's row added to LINE 3.

### 6. LINE 2: "a key the stage writes again replaces the old value" has no pin and no mutant
Two mutants of the runner's one expression leave all of stageend.test.ts green: `new Map([...written, ...data])` (the old value wins) and
`[...data.values(), ...written values]` (both read). Neither adds a red in rows.test.ts beyond the five the prototype already has there.
**Text asked for**: a pin, "S4 writes S3's key again without a reference S3's value held, and removes that chain: accepted; S4 writes
the key again with a new reference that does not stand: refused", and the mutants "the old value over the new" and "both values read".

### 7. LINE 1: with several arenas the count is not 1, and a problem is shown per arena
LINE 1 says a row with subjects counts one evaluation and lists `references-resolve` at count 1. The prototype counts one PER ARENA. A
two-arena fixture: S1's line `["references-resolve", true, 2]` though that stage reports nothing itself; a breach in each arena gives
`references-resolve: 1 problem(s) at S3's end: … way:c | references-resolve: 1 problem(s) at S3's end: … way:b`. No pin reads it (the
two-arena pin reads only bugs and `toContain`).
**Text asked for**: "one evaluation per arena of the run (M0's towns have one); a row that fails in two arenas stands twice in the detail,
in the arenas' order", with the two-arena pin reading the line's count and the whole detail. Or one merged result per row; the line must
say which.

### 8. LINE 1: a pin's title claims a case it does not run
stageend.test.ts, "a stage its own run refused, and one with an unreported declared row, keep their own words; no kernel row is read":
the body runs only the refused stage. The mutant `r.ok && produced ? stageEndRows(` (the `unreported.length === 0` condition dropped)
leaves that file green. Only rows.test.ts shows it, a file this round rewrites.
**Text asked for**: in PINS "a stage with an unreported declared row: `neverEvaluatedDetail`'s text whole, no kernel call, no kernel line";
in MUTANTS "the kernel's rows read beside an unreported declared row".

### 9. LINE 2: two limits of the liveness rule are not stated
(a) The walk reads every key ever stored, so a record in an older key keeps its entity live. A fixture: S3 stores way:a under `roads`,
S4 returns `roads2: []` and leaves the chain: accepted, `references-resolve` true. In the base the same holds of `s4` (S4's network) and
`s5.growth` against `ways`: a way dropped from `ways` whose chain is left is not caught. In the other direction, a later stage that
lawfully removes a way must also rewrite every older key that names it, or it is refused. At 900 ha, flat and river, no S4 way leaves
`ways` before S8, so nothing at M0 is refused by it.
(b) With a cycle the live set depends on the order of reading. For a = {id: 'e:a', b, spine: <ref>} and b = {id: 'e:b', a},
`storedRefs([a])` gives {way:1, e:a} and `storedRefs([b])` gives {way:1, e:a, e:b}, though b holds the reference below it both times.
The present pin's cycle is a self-loop and cannot see this.
**Text asked for**: "THE LIMITS, beside the code and in the choices row: a record under any stored key keeps its entity live, so geometry
left behind by an entity dropped from a newer list is caught only when no older key holds it; a stage that removes geometry must write
again every key that names it. In a cycle an entity without a lifecycle is live only by a reference read before the cycle closes."
Or (b) mended with a cycle of two in the pin.

## Tried and not broken
- The prototype's own pins: junctions.test.ts 3 of 3 green. The session's mutant runs (21 on the runner and report, 6 on the junctions)
  each show a red; I did not repeat them.
- Test files run with the prototype and green: pipeline/base/table, guard and view; backbone/frame; enceinte/corridor;
  ladders/plain and chain-bugs; bench site/compose, determinism/spike and fusion/restart. table.test.ts pins no `invariants` of S4 or S5, and reads S6's outputs by
  `arrayContaining`, so the new row and the key `hinterland` do not turn it.
- Stages idled with `{...s, run: () => ok({})}` (through.ts, held, frame): they produce nothing, so neither guard refuses them (read;
  run for frame).
- S6 replaced without the key `hinterland` (bench/src/site/compose.ts, testkit ladders `s6With`): relief-60 seed 1, coarse, test size,
  commits. On integrated flat and river at 900 ha, seed 1, a seam names the hinterland, so it is live without the key. A town where no
  seam does would be refused in those two drivers; I found none.
- NOT RUN to an end by me, so no word on them: pipeline/base/run, growth/s5ab/held, districts/q133, worklimits/fit, testkit crosshost
  and the rest of testkit's edge suite, RELATED as a whole.
- The key `hinterland` and digests: the model root and stage roots are of the arenas; run.test.ts's record text reads a fixed list of
  keys. I found no reader of all keys.
- The 'due once its level is laid' rule: no L2 face stands at S8's end at 900 ha, flat and river, and both commit.
- The junction row on lawful kinds, by the session's oracle: 'square', 'gate', 'end', 'T', 'X', 'Y' all occur in the 150 CITY towns and
  only Q247's four junctions break it; 'bridgehead' occurs 12 times in the 26 site towns its census (still running) had, none breaks.
- Order of guard, rollback and report: the refused stage is rolled back, its line reads false with count 1, later stages see no output.
- A chain of objects nested 20 000 deep overflows the walk's stack and would throw out of `run`; no M0 data is near that.
