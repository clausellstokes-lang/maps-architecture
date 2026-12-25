# check/M0-a-06-close-s14 — the plan (written 2026-12-23 ~13:05, BEFORE the author's notes, C-row or CHECKPOINT detail were read)

Read so far: the brief (prompts-a-06s14.json 'check'), M0.md s3, the item in M0-work.json, the landed record, the
base -> tree diffs of relevel.ts, whole.ts, rows.ts, invariants/fixtures.test.ts, hardening.test.ts, the new
test/tx/demotion.test.ts, the session's README.md and gen.mts, and the prototype applied to the base against the tree
(the tree's materialise is the builder's own text: Outline/Region/cutOf with outerOf/holesOf, no `successor`, no fall-back
to `bases`, a `check` where no holder is found, and one more change the prototype lacks: the own-child ancestor gathering
reads `demoted.get(e) ?? level`).

THE BASE: S/base/plat = the tree with the six round files taken from /home/user/maps-scratch/waves/build-M0-a-06-s14/base/plat
(no git here). Verified: the git blob ids of that copy's relevel.ts, rows.ts, whole.ts (sha1 of 'blob <n>\0' + bytes,
computed in python) are d17734d9, 4ddf37c9, df31994e = the 'index' lines of the session's relevel.diff / invariants.diff;
diff -rq of that copy against the tree names only the round's files (the six, demotion.test.ts, and the appends).

MIRRORS (S = /home/user/maps-scratch/waves/check-M0-a-06/s14): tree/ (the tree as it stands), base/, m1/ m2/ (mutants).

## Probes
P1 the session's probes on base and tree: hand, hand2, isl2 1200, isl3 1200, multi 150, cells 4..120, quad 64..500,
   corr, dbl, seq 1401663 24 along, gen at seeds the session and builder did not name (first seed 700000; WR=1 mix too).
P2 own generator own.mts (not gen.mts's shapes): levels 0..4 (gen and the property never remove at L0), rings that
   touch at a corner (pinch vertices: cutOf's `round` reads an edge the other cycle does not run along), spurs hung on
   rings (peninsulas, not islands), 3-4 deep nests, riders at 1-3 finer levels, several entities removed by one batch,
   stretches. After every commit: allProblems, checkCI hard rows, encode/decode/encode. Base against tree: every
   history sound on the base keeps its bytes on the tree (the declared shift is the damaged ones alone).
P3 charge: cells and quads at n the tests do not pin (4..120; 64..500) — linear growth; a mixed shape of my own
   (rings in rings, n deep) for a cubic or square term.
P4 row: corr/dbl; my own damage kinds for (i)-(iv) on arenas the generators leave; time of the row on integrated seed 1
   beside references-resolve (read from the notes, re-measured if cheap).
P5 no town moves: stage roots of integrated seed 1 and relief-60 seed 1 at city, base against tree, and the count of
   demoting batches (one line in a scratch copy where rewriteRows has filled `demoted`).
P6 census: refusals of the item's registered families (test/tx + gate), base sources against tree sources on one workload.

## Mutants (each against demotion.test.ts + hardening.test.ts, or invariants/fixtures.test.ts; RELATED where NEAR leaves one alive)
LINE 1 (relevel.ts): A01 the head's file whole; A02 holes left out of regionHolds; A03 the other sides of (b) left out
of cutOf; A04 the nested hole kept (only outer rings compete in outerOf); A05 levels read coarsest first; A06 only the
level next above read; A07 a side's holder never moved when a record is made at lv; A08 an own child's sides not moved;
A09 keptAt not cached; A10 cutOf not cached (sides kept); A11 the ancestor gathering's `demoted.get` reverted;
A12 K05's own: `based` no longer excludes a materialise base; A13 `smaller`'s tie rule off; A14 finer targets first;
A15 `round` reads ring[0] whatever; A16 sides not taken off the parent's list in cutOf.
LINE 2 (whole.ts): B01 row off; B02 outer rings only; B03 (ii) off; B04 (iii) off; B05 (iv) off; B06 the other side
not left out in (iii); B07 L2 only; B08 (i) off; B09 checkCI lists the row before the batch rows; B10 checkSave without
it; B11 checkStageEnd without it; B12 (iv) other-hole clause off; B13 (iv) inside-outer clause off; B14 'twice' off;
B15 `!outer` off in (iii).

## Gates
install --frozen-lockfile, lint (probe-red quoted), build; NEAR full strength (test/tx, test/invariants/fixtures.test.ts);
the scan tests @1000; RELATED@1000 in chunks of 12 under one seed; landed:verify -- flow-7 --item M0-a-06; scan.

---

# STATE AT THE HAND-OFF (sitting 2, 2026-12-25) — for the lane's next seat

D = /home/user/maps-scratch/waves/check-M0-a-06/s14/chain (chain.sh, chain.pid, chain.log, chain.done at its end).
The plan above was carried out in full; what each probe gave is in the verdict draft
`plat/docs/build/checks/M0-a-06-s14.md` (every figure, the mutant table of 36, the census, the roots), and the notes rows
N-s14c-1 … N-s14c-5 stand at the end of `plat/docs/build/checks/M0-a-06-notes.md`. Nothing of the plan is open but the chain.

## The chain's steps (each `<name>.log` + `<name>.rc`; finished ones are READ, never run again)
install (0), near (0: 30 of 30 files, 1301 passed, 0 failed, seed 612251), lint (0, probe-red ok), build (0), scantests
(0: 883 passed) — all in the draft already. STILL RUNNING AT THE HAND-OFF:
* rellist → rel/list.json, rel/files.all, rel/<nn>.files (chunks of 12)
* rel/<nn>.{log,json,rc}: RELATED@1000, PLAT_FUZZ_SEED 77031 — DECIDES the draft's RELATED row, 'Who else reads checkCI',
  the checklist's second line and 'RELATED's reds, classed'
* verify, verify14 (landed:verify for M0-a-06: expect ok; for M0-a-14: expect exit 1 naming exactly rows.ts, whole.ts,
  fixtures.test.ts), scan (expect '0 unreviewed'; the draft and the notes rows are in the tree, so it reads them),
  bytes (sha256sum -c of the six round files: expect OK ×6).

## The exact steps after chain.done
1. Sum rel/*.json (files, file runs, passed, failed, skipped; every file of files.all reported; a chunk whose rc is not 0
   or whose json is missing is named). List every red with its file.
2. Class each red against the head's declared list in the brief (Q152 ×6 kernel arr/bands; Q191; Q282; Q226; Q263; J176's
   bench files; the summary canary; Q173's old pins held/q173; Q229's three 5 000 ms tests). The author's N-s14-3 names two
   more that the base has too: layout growth/s5cd/trim.test.ts seeds 5 and 8 — NOT on the declared list.
   Every red outside the list (trim's two included): run its file ALONE, one worker, PLAT_FUZZ_RUNS=1000
   PLAT_FUZZ_SEED=77031, on the tree and in S/base/plat (the base mirror; vendor dist is in place), log + rc under
   D/reds/. Green alone on the tree = a load flake, a note. Red on both with one message = the base's own, a note for the
   session with its seed. Red on the tree and green on the base = the round's: a FAILING LINE.
   (A test that reads `dist` or the summary path fails in a mirror for the mirror's sake: judge it on the tree.)
3. Fill the draft's PENDING rows (search 'PENDING'), write the verdict line (PASS unless step 2 finds a red of the round's
   or a gate of the chain is not as expected), sitting (3) and the Ledger.
4. Add ONE notes row N-s14c-6 (RELATED@1000's record: seed, files, file runs, passed, failed, the reds classed) at the end
   of the closing check's table in M0-a-06-notes.md.
5. CLEAN-ROOM.md: one row for the lane, next free L- id (C-0104), both sittings of 2026-12-25 and sitting 1 of 12-23.
   What sitting 2 read: the brief; plat/docs/build/M0.md §3; S/plan.md and the lane's log lines; under plat/:
   kernel/src/tx/relevel.ts (head, rewriteRows' plan and ancestor parts, materialise whole, the base → tree diff whole),
   kernel/src/invariants/whole.ts and rows.ts (diffs whole), kernel/test/tx/demotion.test.ts whole, fuzz.test.ts and
   fuzzgen.ts (the families), parts of kernel/test/insert/step3-5/support.ts, bench/src/fusion/runs.ts and
   bench/src/site/compose.ts (derive, deriveSpike), layout/src/pipeline/report.ts and runner.ts (a few lines),
   checks/M0-a-06-notes.md (S14's section and S11's closing notes, AFTER the mutants were run), checks/M0-a-06-s11.md
   (format, survivors, refusal classes), a few lines of checks/M0-a-05-s1.md, -s14.md and M0-a-04-s6.md (how earlier
   closing checks judged a non-equivalent survivor), C-0570, L-0975 – L-0977, landed/M0-a-06.json, M0-a-14.json,
   check-M0-a-06-notes.json; tools/session/near.sh; the builder's chain2/chain.sh (mechanics only). Outside plat/, as
   the entry allows: docs/validation/spec-a06-s14-2026-12-23/ (the folder's names; probe/quad.mts read; the probes run),
   nothing else under docs/validation/. No git command. No paper, no other generator's code, no research, capture or
   reference file. Harness-injected context (tool, skill and MCP lists, a commit-attribution reminder, that the folder is
   a git repository) not used.
6. `corepack pnpm scan` in plat/ once more after the last edit: 0 unreviewed (reword own text if it names a hit).
7. Records, in plat/: `corepack pnpm landed -- check-M0-a-06-s14 --lane check/M0-a-06-close-s14 --wave flow-7 --owns
   plat/docs/build/checks/M0-a-06-s14.md` and `corepack pnpm landed -- check-M0-a-06-notes --lane
   check/M0-a-06-close-s14 --wave flow-7 --owns plat/docs/build/checks/M0-a-06-notes.md` (that record's `owns` is the
   notes file alone: read 2026-12-25). Then `corepack pnpm landed:verify -- flow-7 --item M0-a-06` once more.
8. Lane log: '<date> check/M0-a-06-close-s14 LANDED <files>'; return the structured result (pass, failing_lines []; or
   fail with only the lines step 2 found).

## Clean state at the hand-off
S/m1 and S/m2 restored (every mutant and the counting line taken out): `diff -rq` against S/tree names nothing.
S/tree = the tree's plat/ (but node_modules, dist, tsbuildinfo). No probe of this lane is running; only the chain.
node_modules of the mirrors are kept for step 2 (S/base, S/tree); delete S/m1/plat/node_modules, S/m2/plat/node_modules
and, after step 2, the other two.
