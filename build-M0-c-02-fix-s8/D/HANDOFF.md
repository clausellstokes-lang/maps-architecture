# HANDOFF — build/M0-c-02-fix-s8 (written 2026-12-25; S = /home/user/maps-scratch/waves/build-M0-c-02-fix-s8)

## DONE and final in the tree (do not rebuild; edit no source: the chain's tests run on it)
All nine lines with their pins (see S/notes-draft.md, row by row). Source: packages/layout/src/enceinte/{commit,strips,trace,types,water}.ts,
growth/boundary.ts (traceStage, stageStops), pipeline/base.ts (countLoose). Tests: test/enceinte/{crossing,corner,bandslack,oneroad,siteseeds}.test.ts new,
{corridor,fwall,q173sites,s3seeds,s5seeds,strips,ways}.test.ts + support.ts + fixtures/ changed; test/growth/s5ab/{second-try,later-gates}.test.ts new,
span.test.ts changed; test/pipeline/base/loose.test.ts new. Whole diff read again on 2026-12-25; lint 0, build 0 after it.
Mutants: 51 of 51 killed (S/mut.log), and 'window kept' by P5 and P6 each alone. Self-check mirror removed.
near-00 … near-04: 291 passed, 0 failed, 1 skipped (corner's frozen town, runs in full-corner).

## THE CHAIN (S/D/chain.sh: S/sweep.sh beside S/D/jobs.py; both resumable, a job with its .rc never runs again)
If it died: `cd S`, then `setsid nohup bash D/chain.sh > D/chain.log 2>&1 < /dev/null &`. Keep D/tests.go.
- D/out/<job>.rc/.log/.json; list: `python3 D/jobs.py list`. S/store/{base,after}: one record a derivation; .err = the probe fell over (none expected).
- S/sweep/: small frames, 300 seeds each of flat, river, flat120, river120, before and after.

## RE-ENTRY 1 (2026-12-25 11:00; read this first, it wins over what follows)
- A container restart at 10:45 killed the chain; restarted 10:46, resumes by .rc. The managing session's comment wording (D/parent-wording.patch) IS APPLIED
  (crossing.test.ts, support.ts: comments only; the two files under plat/packages changed after 2026-12-25 09:33Z).
- `scan`: 1 unreviewed, NOT ours: packages/layout/src/districts/s6.json:7, list check 154, same file and same hit in S/base/plat (M0-c-03's). Report it, edit nothing.
- notes-draft.md: SEVEN / EIGHT / NINE written; still to fill @REDUCED_TIME@ (691 s test time, 11 passed, 137 skipped), SLACK_USE, @S7N@ @S8N@ @TIPN@ @WARNN@, CENSUS, GATES.
- Reds of RELATED judged so far (replays: D/replay/*.rc, seed 20261223): summary.test.ts canary, q173.test.ts x2 = declared list;
  growth/s5cd/trim.test.ts x2 = RED ON S/base with the same messages ([14,11] for [13,11]; [8,6] for [9,9]), and in M0-c-01-s7.md's row;
  bench/test/fusion/drift.test.ts 'base river seeds 2 and 4' (M0-c-06's) = GREEN on S/base, RED here, alone too: river seed 4 at the test size, block:4cnwe2c26rwxd,
  S8's working block has a 1.9 m needle tip at (1685, -25096) that S9's union blunts: 186 cm for a bound of 73.5. A block moved by line 8's shift, S8/S9 code not touched:
  reported by name. D/replay/dp-{after,base}-<seed>.jsonl (river, test size, seeds 1..12; made by S/D/drift.sh, resumable by .rc) = blocks beyond the bound before / after:
  use it to say whether the class stands on the base at other seeds.
- Sweep (small frames, sweepfold.py): river 30 ha: 12 refused before, 11 after; seed 139 (band after the insertion) is SAVED BY LINE 6 (its real case); river120 203 used the slack too.
  STILL REFUSED before and after, same texts: river seeds 6 49 70 103 177 208 252 (crosses the core), 22 64 188 (touches itself), 160 (wall branches at enceinte:2); river120 22 (core), 27 (touch):
  so C-0474's 'later rungs' class is empty over the CITY/test-size site family ONLY; say so in the choices row, class OUR OWN INTERMEDIATE, MAKE-IT-SUCCEED, a note N-94 with these seeds for the session.
  Longest loose runs there 12.4 m (river 135), 9.5 m (river120 255): tips, under the 15 m bound.
- cw.ts over 187 stored inputs: moved only 239 enceinte:2 and 242 enceinte:1 (each stored twice, cap and cap-S3).

## LEFT, in order, after D/chain.done
1. `python3 S/foldtests.py` — every red with its text. A red not on the brief's declared list: alone at one worker and seed 20261223, then on S/base/plat;
   a RELATED red that is another item's golden moved by lines 7/8 is reported by name (N-93), never edited. RELATED's file list: S/rel/files.
2. `python3 S/fold.py` (site family before/after: refusals, traces, strips, chords, loose, third base, slack) and `python3 S/sweepfold.py`.
   A town refused after and laid before = STOP AND REPORT with its seed. Any W_SETBACK_LOOSE town is reported by name. Refusals must not rise.
3. `cw.ts` over every S/store/cap*/*.gz (run it from S/base/plat/packages/layout: `corepack pnpm exec tsx --conditions=plat-source cw.ts <base layout dir>
   S/after/plat/packages/layout <files>`): on 101 inputs so far (36 crossings, 6 routed) 2 moved: 239 enceinte:2 and 242 enceinte:1. No other may move.
4. Fill S/notes-draft.md (@REDUCED_TIME@ = near-long-reduced's seconds, SLACK_USE, SEVEN, EIGHT, NINE, CENSUS, GATES) and append it to
   plat/docs/build/checks/M0-c-02-notes.md; fill S/choices-draft.txt (@TIP@ @CW@ @S7@ @S8@ @GOLD@ @CENSUS@) and append to choices.md;
   S/ledger-draft.txt (@DATE@) to CLEAN-ROOM.md. C-0567 and L-0965 were the next free ids: check again.
   First-wall strips must be equal wherever chords before = 0 and no road doubled (fold.py column 'strips moved', wall 1): say which moved.
5. `corepack pnpm install --frozen-lockfile`, `lint`, `build`, `scan` (0 unreviewed), each exit 0; J812 scan tests are job scan-1000.
6. `corepack pnpm landed -- M0-c-02 --lane build/M0-c-02-fix-s8 --wave flow-7 --touched <each file outside the owns>` (growth/boundary.ts, pipeline/base.ts,
   the 4 test files outside test/enceinte; if --touched refuses a loaned path, see how M0-c-02's record or tools/landed handled earlier loans),
   then build-M0-c-02-notes with EVERY path its record owns: checks/M0-c-02-notes.md, checks/M0-c-02-s7-evidence/{census-fold,related-reds}.txt.
7. LANDED line, structured result (status ready-for-check). Seams to report: line 5 (a), (b), near.sh:27's `s5-later-rungs`; line 9's testkit ladders/chain.ts.
No git command of any kind.

## Measured since (2026-12-25 09:27)
- NEAR 339 passed, 2 failed, 1 skipped: near-05's two reds are `test/pipeline/base/run.test.ts` (M0-x-04's; 'CITY frame with a river from the south at seed 5',
  'river at seed 5: S4 builds bridge:8'): RED ON S/base TOO, same messages, and M0-c-01 S7's closing check (checks/M0-c-01-s7.md, its RELATED row) names them red
  on both sides with four more (that row is the list to compare RELATED's reds with). A note, not this round's.
- scan-1000: 70 passed, 0 failed. Sweep flat 300 seeds: 0 refused before and after. near-long-reduced: see its .json (green when it ended with rc 0).
- To replay a red on the base: `cd S/base/plat; PLAT_FUZZ_SEED=20261223 corepack pnpm exec vitest run --maxWorkers=1 <file> -t <name>` (S/base has no hooks on the tests).
- `timeout` for a wait of four minutes must also be given to the Bash tool itself (its default is two).

## NOTE ADDED BY THE CHILD SESSION (not by the build seat)
from the managing session, brought by the child (comments only): the content scan hits two comments of this round's test text, test/enceinte/crossing.test.ts line 52 and test/enceinte/support.ts lines 389-390. Take the managing session's wording so that the two trees agree: in plat/, patch -p1 < /home/user/maps-scratch/waves/build-M0-c-02-fix-s8/D/parent-wording.patch (dry run clean at 10:04Z); do it before the last lint, the scan and the record. Name in the final report every file under plat/packages changed after 2026-12-25 09:33Z
