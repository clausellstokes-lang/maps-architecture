# check/M0-c-02-close-s8 — probe plan (written 2026-12-25 about 14:10, BEFORE reading the author's S8 notes section, C-0567's text,
# its CHECKPOINT detail or anything under waves/build-M0-c-02-fix-s8 but the file NAMES at its top level and the blob ids of its base copy)

Read so far: the brief whole; M0.md s3; the item in M0-work.json; landed/M0-c-02.json (40 files); notes N-64, N-65, N-67, N-68, N-72
(the source notes, re-read); the WHOLE diff of the seven changed sources against the base (water.ts, trace.ts, strips.ts, types.ts,
commit.ts, growth/boundary.ts, pipeline/base.ts); enceinte/index.ts (blob 33538872 = HEAD's: no index export added); s3seeds, s5seeds,
q173sites bodies and support.ts `siteSeeds`; the titles of every changed / new test file; crossing.test.ts's replay; strips.test.ts's
steep pins. NOT yet read whole (the successor reads them for the pins' adequacy): the bodies of crossing/corner/oneroad/bandslack/
second-try/later-gates/loose/ways/fwall tests, C-0567, the author's notes section (only after the own results are folded).

## The base (BEFORE)
No git command. gitread.py reads the checkout's HEAD commit (a6b71d6d, J869) from the object store read-only by python and writes the
round's files as they stand there to D/headfiles/. The seven sources' HEAD blobs: commit 18cbc0ec, strips af83e4a7, trace 36d54dcc,
types f67584ab, water fca9f927, boundary 31f3a312, base 2a9da30f. (The author's base copy holds OTHER bytes for strips.ts and trace.ts
— blobs the store does not hold, so instrumented — and is NOT used.) chord.test.ts (cf32515d) and bend.test.ts (8a232f13) are HEAD's
blobs: unchanged. rungs.ts 6602badf = HEAD's: not edited. index.ts = HEAD's.
Mirrors (D/<name>/plat, installed offline, built): ma = the tree (AFTER); mb = the tree with the seven sources put back (BEFORE; its
tsc build is rc 2 by design: the tree's tests name the new exports; vitest runs from src); mc, md = the tree, for mutants (ma too).
ma and mb also hold the own probes under packages/layout/test/zz-own/ (outside test/enceinte, so siteseeds' folder scan does not see them).

## Own evidence, by line
L1  mb vs ma on relief-60 coarse 242 through S3 (own census probe: refused E_SELF_INTERSECT before, commits after); the pins of
    crossing.test.ts P1/P1b red on mb; the s3seeds cell '(1 seeds)' red on mb; OWN replay of every stored `crossWater` input
    (store/cw, captured on ma from the own derivations) through mb's and ma's `crossWater`: equal output unless the BEFORE ring is
    unlawful (a side over open water, a vertex twice, a kept point off the ring) — every moved input listed.
L2  the same for relief-60 coarse 239 through S5 (stage 2): refused F-WALL before, commits after; P2 red on mb; the replay.
L3  relief-60 default 42 through S5: refused F-WALL before, commits after; corner.test.ts red on mb where it can load (it imports
    partedCorners: on mb the file fails as a whole — counted as red, said so); the stored-input fixture test's time read from the log.
L4  the six mutants X131b, X132c, X132d, XF1, XN1, XD1 against ways.test.ts / fwall.test.ts; `mergedNear` not in index.ts.
L5  siteseeds.test.ts; the counts of the three files in both settings from the JSON reports (near/ at full, related/ or pins-ma at
    reduced); mutants 5a (no error on another value) and 5b (a seed file reads process.env['…'] itself).
L6  bandslack.test.ts and second-try.test.ts red on mb; mutants 6a–6e2.
L7  oneroad.test.ts, strips.test.ts steep pins red on mb; mutants 7a–7c; own census: longestSideCm of r3000t/r3000 towns both sides.
L8  later-gates.test.ts, corridor.test.ts (R0: seven cases) red on mb; span.test.ts; mutants 8a–8f.
L9  oneroad G1/G4/G5, strips G2, loose.test.ts G3; mutants 9a–9f and own 9g; own census prints `loose` and W_SETBACK_LOOSE per town.

## The census (J264) and the shift sentences
store/ma.jsonl, store/mb.jsonl: one record a derivation (family, config, seed, through S3 or S5): refusals by stage (code, detail),
bugs, warnings by stage, each wall's digest, each `crossWater` call's live digest, each `layStrips` call (faces, lines digest, the
longest side, `loose`). AFTER side: the whole sample. BEFORE side: the three named towns, the controls, and EVERY town the after
side refuses (so "never rising" is measured: after ≤ before on the sample; the before count is exact only on the towns run on mb).
fold: sum.py.

## Mutants: mutants.py (48: the brief's 43 must-die, 1h, 5a, 5b, 9g own, 6e split in two). Table: `python3 mutants.py table`.
Killed = the run's exit code non-zero AND a failed assertion in a pin file (the JSON report beside it); baseline BASE-<mirror> green first.

## Gates in the tree: install --frozen-lockfile, lint (probe-red quoted), build, scan (J844), NEAR at full strength
(PLAT_SITE_SEEDS=full, near.sh with an own jobs.tsv: the s5-later-rungs job would run seven commit seeds twice — the brief's seam (b)),
the scan tests at 1000, RELATED@1000 in chunks of 12 over the seven changed sources, landed:verify -- flow-7 --item M0-c-02.

## State at the hand-off (2026-12-25 about 14:30)
CONFIRMED so far: machine id / Node; landed:verify early ok (1 record; gates/verify-early.log); index.ts, rungs.ts, chord.test.ts,
bend.test.ts are HEAD's blobs; L1 before/after on 242 (S3); L2 before on 239 (S5 F-WALL at S5, S3 commits);
the 16 pin files on the unmutated mirror mc: 192 passed, 1 skipped, 0 failed (mut/BASE-trial.json; its exit-code file was spoiled
when I edited mut1.sh under the running shell, so the chain runs BASE again — never edit a script a shell is running); mutant 5a KILLED.
Per-file seconds of the pin files (mut/BASE-trial.json): second-try 212, bandslack 126, bend 84, strips 74, water 46, span 43,
corridor 33, fwall 30, later-gates 28, chord 9, oneroad 5, loose 5, the others about 1.
One CITY derivation here: relief-60 through S3 150 – 170 s, through S5 about 320 s (three processes side by side).

## Observations for the successor to judge (none judged yet; the blocker rule applies)
O1 The loaned files (growth/boundary.ts, pipeline/base.ts, test/growth/s5ab/{second-try,later-gates,span}.test.ts,
   test/pipeline/base/loose.test.ts) stand in NO landed record of 2026-12-25: landed/M0-c-02.json holds 40 files, all under the
   item's owns; M0-c-04.json (2026-11-12) and M0-x-04.json (2026-12-23) are older than the edits. landed:verify --item is ok because it
   reads the one record. The brief grants the loans by name, so this is no touched-file-outside-owns failure; check that C-0567 names
   the loans, and report to the session that the wave's close needs them attributed (a note, N-row).
O2 corner.test.ts skips the stored input of seed 42 in the default run (1 skipped): the line allows it where it takes more than a
   minute — the builder's notes must say which and how long; read mut/BASE3.json for the time here.
O3 near.sh's job s5-later-rungs would run seven commit seeds twice (the brief's seam (b)); this chain uses an own jobs.tsv.
O4 types.ts gains the exported interface LooseRun (the element type of StripsLaid.loose); index.ts is unchanged, so the folder's
   index exports nothing new (API frozen holds at the index).
O5 trace.ts: BAND_SLACK_CM = Math.ceil(Math.sqrt(8 · TOUCH_CM²)) = 74, TOUCH_CM = LATTICE.attractCm (plane.ts:14) — lint judges the
   Math members; read gates/lint.log.
O6 Read still owed for the pins' adequacy: the bodies of crossing / corner / oneroad / bandslack / second-try / later-gates / loose /
   ways / fwall tests against each line's PINS list (P1, P1b, the gate pin, the straight side beyond the band, the rotated ring;
   P2 and its gate case; (1)(2)(3), the stepped shore pin, the wet corner; N-64 coordinates in fixtures/n52-gateless-way.json; N-65's
   500 / 700; N-67's report.rungs asserted in one place with the S10 comment; N-68; line 6's seven pins incl. vi.mock of trace.js and
   the wrapped kernel; line 7 P1 – P6; line 8 R0 – R5 and the span test's planted line; line 9 G1 – G5), C-0567 (names every row,
   the loans, before / after, the superseded points of C-0292 (1) and C-0452 (Q27), the bound and its ground, 'not marked'),
   the notes section 'Hardening round S8' (row by row), the seams reported (line 5 (a) (b), line 9's testkit ladder), message texts
   pinned verbatim (the BAND_MOVED_TAG detail), and the checklist of M0.md s3 step 4.
O7 The builder's lane lines report W_SETBACK_LOOSE counted at relief-3000 CITY seeds 3 and 4 (read only as one-line CHECKPOINTs in
   the lane log's tail while looking for the LANDED line): the own census runs r3000 default 1 – 4 through S5 on ma (1 and 3 on mb);
   judge by the line's own words (a count, never a refusal; 'a town that counts one is reported by name').

## After the chain (the exact steps)
1 python3 D/sum.py > D/summary.txt (the chain's last step does it); read it. Every finished log with its .rc is REUSED.
2 Reds: a red outside the head's declared list is re-run ALONE at one worker and the same seed (20261225), then on mb, before it is
  charged. pins/mb: corner / bandslack / oneroad / second-try / loose may fail as FILES on the base (missing exports) — count as red, say so.
3 Survivors: judge each (equivalent? on a stated promise? then a BLOCKER); kill-test again alone if a run was disturbed.
4 Census: after ≤ before on the towns run on both sides; every after-side refusal classed (LAWFUL / UNLAWFUL / OUR OWN INTERMEDIATE)
  with its verdict, and routed to the session with its seed. Replay: every moved input listed; the BEFORE ring unlawful on each.
5 Do O6's reading; write the verdict (plat/docs/build/checks/M0-c-02-s8.md, replacing the draft), the notes rows (checks/M0-c-02-notes.md,
  section 'Closing check of hardening round S8'), the CLEAN-ROOM row (next free L- id; it names: the two README folders' named files if
  opened — NONE opened so far —, the object store read by gitread.py / blobid.py, the top-level file names of waves/build-M0-c-02-fix-s8
  and the blob ids of its base copy's files, the one-line CHECKPOINTs of the builder seen in the lane log's tail, check-M0-c-01/s7's
  mkmirror.sh / chain.sh / plan.md read as a template; harness-injected context: none used).
6 corepack pnpm scan (0 unreviewed for the own text); records: corepack pnpm landed -- check-M0-c-02-s8 --lane check/M0-c-02-close-s8
  --wave flow-7 --owns plat/docs/build/checks/M0-c-02-s8.md ; corepack pnpm landed -- check-M0-c-02-notes --lane check/M0-c-02-close-s8
  --wave flow-7 --owns plat/docs/build/checks/M0-c-02-notes.md (its record owns that one path today; read `owns` again first).
7 Delete the mirrors' node_modules (ma mb mc md me); LANDED line; structured result.
O8 gates/scan.rc is 1 at 14:27: `scan: 120 hits …; 119 allowed, 1 unreviewed` — the unreviewed one a list hit at
   packages/layout/src/districts/s6.json:7 (list 154). That file is not this round's (not in landed/M0-c-02.json, not a loan; it is
   equal in the tree and in the builder's base copy: `diff -rq` of packages/ named only the round's files) and no text of this lane.
   Rule (9) asks each seat for 0 unreviewed on its OWN text: report the hit to the session by check, file and line (never the matched
   text), run the scan again after the verdict is written, and judge whether the builder's gates/scan.rc showed the same.
   gates at 14:27: install 0, lint 0 (`lint: probe-red ok`, 9 whole-tree checks), build 0, verify 0 (`ok (1 record)`).
RESTART: if chain.pid's process is gone and chain.done is absent (a container restart), start the chain again exactly as before
   (cd D; setsid nohup bash D/chain.sh > D/chain.log 2>&1 < /dev/null &): every step with its .rc is skipped, near.sh resumes.
