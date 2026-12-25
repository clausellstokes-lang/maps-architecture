# check/M0-c-02-close-s9 — the closing checker's probe plan (written 2026-12-25 09:15, BEFORE the author's notes were opened)

Scratch: /home/user/maps-scratch/waves/check-M0-c-02/s9 (S9 below). Mirrors: S9/m1, m2, m3 (copies of the tree's plat/, for the
mutants), S9/mb (THE BASE of the round in the item's files: the tree without course.ts, course.test.ts and the ten edge-*.json,
water.ts without the two words `export`; its sha256 20bc1358… equals the base's landed record of lane build/M0-c-02-fix-s7).

## What the round is (read whole: the entry, course.ts 1074 lines, course.test.ts 673 lines, the session's README, fx.ts.txt, cmp.ts.txt)
LINE 1: a new file src/enceinte/course.ts (`layCourse`, `heightAt`), two words `export` in water.ts, index.ts untouched, nothing
calls it. LINE 2: test/enceinte/course.test.ts and ten fixtures; 23 named mutants must die.

## Evidence already CONFIRMED (no chain needed)
1. ATTRIBUTION WITHOUT GIT. S9's base record (the mirror copy /home/user/maps-scratch/waves/build-M0-c-02-s9/proto/plat/docs/build/landed/M0-c-02.json,
   lane build/M0-c-02-fix-s7, 2026-12-23T03:42Z, a committed file of the base, not the author's self-check) against the tree's
   record: 13 paths differ — course.ts, course.test.ts, ten fixtures (all new) and water.ts (20bc1358… -> 954ceea1…); every one of
   the tree's 44 files equals its recorded hash; the tree's water.ts with `export` removed before `function chordInWater` and
   `function settleChord` hashes to 20bc1358…: THE TWO WORDS AND NOTHING ELSE. index.ts is unchanged (same hash in both records).
2. The ten fixtures are byte-equal to docs/validation/spec-c02-s9-2026-12-22/line5/fixtures/edge-*.json (sha256 each).
3. No file under packages/*/src or bench/src imports enceinte/course.ts (grep): no map can move through it.
4. Gates (S9/gates/*.log, *.rc): install --frozen-lockfile 0; lint 0 with probe-red lines; build 0 (tsc -b ok); landed:verify
   -- flow-7 --item M0-c-02: ok (1 record); scan rc 1 with ONE unreviewed hit, packages/layout/src/districts/s6.json:7
   (list 154), not the round's (the round touches no file of districts/).
5. course.test.ts in the tree, alone, full strength: 55 of 55 green, 146 s (S9/gates/course-tree.{log,json,rc}).

## The chain (S9/chain.sh), most likely to fail first
1. mut: 45 targeted mutants (S9/mut/mutants.py: E01–E23 the entry's "MUTANTS THAT MUST DIE", O01–O33 this checker's own, each
   at a sentence of LINE 1), 3 mirrors side by side, each the whole course.test.ts at one worker (one test file each: J819).
   Reason: a survivor among E01–E23 is a failing line (LINE 2 names its pin); a survivor among O.. is judged — a stated promise
   without a pin is a blocker only if not equivalent and on an honest path (else a notes row for M4).
2. probe: S9/probe/probe.mts A and B (this checker's own geometry, not plane.ts): A = the ten stored edges as stored and under
   12 draws of another generator than the test's (the bar's eight draws are the test's; these are beyond the pin: a note if
   they exceed, never a fail), each output held to LINE 1 (f)'s laws, gates on the line and on their streets, crossings one
   side each over water, input deep-frozen (purity), two calls the same bytes; B = 400 made towns (lobed rounded rings 150–900 m,
   0–8 slanting streets, a river, hills and slopes, a plaza, either way round): a course that keeps the laws or a typed `why`,
   never a throw. Reason: the blocker rule's "wrong result on an honest input" and fail-safety (no throw, no nondeterminism).
   (Run already before the chain if time allows; the chain skips a part whose .rc exists.)
3. scan: the five files of test/enceinte that read sources from disk (sides, chord, course, frame, ways) at PLAT_FUZZ_RUNS=1000,
   one run (J812).
4. near: tools/session/near.sh over packages/layout/test/enceinte and packages/testkit/test/edge/repins.test.ts, full strength,
   budget processes (NEAR, the item's own files and its seam).
5. related: RELATED@1000 over course.ts and water.ts in chunks of 12 files under one seed (20261225), JSON reports summed
   (S9/related/sum.txt).
6. alone: every red file of 5 that is not one of J176's five bench files, alone at one worker and the same seed in the tree
   and on the base mirror mb (three side by side: one file each).

## Judging
- REFUSAL CENSUS (J264): layCourse is called by nothing, water.ts differs by two words `export`: the census of the item's
  registered families cannot move (PLAUSIBLE by construction); CONFIRMED where NEAR's census pins (edge/repins' Q37 pin,
  s3seeds, s5seeds, q173sites) are green as on the base. The made towns' `why`s of probe B are classed in the verdict.
- NO MAP MOVES: NEAR and RELATED green but for the head's declared reds, each red file compared with the base mirror.
- New findings by the blocker rule only; the rest to checks/M0-c-02-notes.md (re-landed with every path check-M0-c-02-notes owns).

## State at the hand-off (seat 1, 2026-12-25 09:24)
- DONE and CONFIRMED: the items 1–5 above; the six bundles byte-identical tree = base mirror (gates/dist-tree.sha = gates/dist-base.sha,
  gates/build-base.log rc 0): the census and every map cannot move; probe A and B finished (probe/A.log, B.log, rc 0; figures
  in the verdict draft); RELATED's list collected (related/files.txt, 295 files, 25 chunks); the scan with the draft in place:
  still the one foreign hit (gates/scan-with-draft.log).
- The verdict draft is plat/docs/build/checks/M0-c-02-s9.md, every open row marked PENDING <log>.
- Mutants so far (mut/table.txt is rewritten by `python3 mut/drive.py table`): E01, E02, E03, E04 KILLED by the entry's pin.
- THE TREE IS CLEAN: no mutant was ever written into /home/user/maps-architecture/plat; the mirrors m1–m3 are restored by
  drive.py after each mutant (it asserts so at its end; after a restart check `cmp m{1,2,3}/packages/layout/src/enceinte/course.ts`
  against the tree's before trusting them, or just re-run the chain: the driver rewrites the file before each mutant).
- If the container restarted and chain.done is absent: `cd /home/user/maps-architecture/plat` and
  `setsid nohup bash S9/chain.sh > S9/chain.log 2>&1 < /dev/null &` again — every part with an .rc is skipped
  (a chunk or a near job killed mid-run has no .rc and is run again).

## After the chain (the fresh seat)
1. `python3 mut/drive.py table`: every E.. must be KILLED by the pin the entry names (read the red cases, not the exit code
   alone; a red by a timeout is no kill: run that mutant again alone). A surviving E.. is a failing line of LINE 2. Judge every
   surviving O.. yourself: equivalent (one line why), or a promise of LINE 1 without a pin — a blocker only on an honest path
   with a wrong result; otherwise a notes row for M4. Expected by this seat to be at risk: O05, O08, O09, O24, O25, O26, O33.
2. scan.rc / scan.log (the five scan tests at 1000); near.log (its last lines name every red); related/sum.txt; alone/sum.txt and
   alone/*.log: a red not on the brief's declared list is judged by tree-… against base-… (the same red with the same values on
   the base is not the round's: a note for the session). The builder met 7 such cases (growth/s5cd/trim ×2, pipeline/base/run ×2,
   testkit ladders/rungs-s8 and coverage, siting/lattice-rows): expect them, compare them. NEAR's s3seeds / s5seeds, if red, are
   re-run by cell (`-t`), never whole.
3. Fill the PENDING rows of the verdict, write the verdict line; append the notes rows N-88 … to checks/M0-c-02-notes.md
   (section 'Hardening round S9', the checker's rows); the CLEAN-ROOM row (next free L id); `corepack pnpm scan` (0 unreviewed of
   our own text); records: `corepack pnpm landed -- check-M0-c-02-s9 --lane check/M0-c-02-close-s9 --wave flow-7 --owns
   plat/docs/build/checks/M0-c-02-s9.md` and `corepack pnpm landed -- check-M0-c-02-notes --lane check/M0-c-02-close-s9 --wave
   flow-7 --owns plat/docs/build/checks/M0-c-02-notes.md` (that record owns the notes file alone: read its `owns` first);
   delete node_modules of m1, m2, m3, mb; the LANDED line.

## What seat 1 read (for the ledger row)
The brief; plat/docs/build/M0.md §3; M0-work.json (the item's entry); packages/layout/src/enceinte/course.ts and
test/enceinte/course.test.ts whole; water.ts's export lines; enceinte/index.ts; the landed records M0-c-02.json,
build-M0-c-02-notes.json, check-M0-c-02-notes.json; checks/M0-c-02-notes.md 'Hardening round S9' (N-82 – N-87; AFTER the plan);
choices C-0566; CLEAN-ROOM L-0963; checks/M0-c-02-s7.md (its head and census lines) and M0-c-02-s7-evidence/census-fold.txt (its
head); tools/session/near.sh; docs/lane-events.log (the two lanes' lines); handed by the brief (J825, J871), of
docs/validation/spec-c02-s9-2026-12-22/: README.md, line5/fx.ts.txt, line5/cmp.ts.txt, the sha256 of line5/fixtures/edge-*.json,
and the names of the folder's and of line5's files in one listing each — line5/course.ts and made.ts.txt were NOT opened;
in the builder's scratch /home/user/maps-scratch/waves/build-M0-c-02-s9/: its file names, REWORDED.md (the child session's
note) and proto/plat/docs/build/landed/M0-c-02.json (the base's committed record) — never its mut*, chain* or notes.
Disclosed: the harness showed the seat tool and skill lists, connector instructions, a note on commit attribution and
reminders about a task tool; none was used. No git command was run.
