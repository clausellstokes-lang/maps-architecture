# check/M0-a-08-close-s7 — own plan (written 2026-12-25 ~14:30, BEFORE reading the author's notes section, choices row or scripts)

Read so far: the brief whole; M0.md s3; onePass.ts, winding.ts, booleans.ts, buffer.ts (header, bufferParts, ringEdgeParts, buffer),
offsetFace.ts, insetRing.ts, tileRings.ts, arr/index.ts, kerb.ts's exactRegion wrapper / exactTyped / exactRead, rungs.ts (diff: six words),
counts.ts (diff), kernel-boundary.allow.json (diff: the one row), testkit regionJudge.ts whole, the diffs of primitives.ts / constructive.ts / index.ts,
the test titles of kernel/test/arr/booleans-buffers.  Base = /home/user/maps-scratch/waves/base-M0-a-08-s7/plat (the builder's copy made before its
first edit; my own copy of it: s7/base).  Mirror of the tree: s7/mirror.

## Probes (own; scripts under s7/probes, run in the mirror, never in the tree)
P1  DEFINITION ORACLE on cutRegion/regionOf: random operands (self-crossing, touching, collinear, near-half crossings, large coords),
    every op x fill; the result rings' even-odd membership at sample points farther than 1.5 cm from every input segment must equal the
    winding-number rule of the INPUT (own point-in-winding code in BigInt-free doubles on integers). Why: LINE 1 puts every caller on this engine.
P2  THE DOOR: booleans / buffer / offsetFace / insetRing results byte-equal cutRegion over the definition's operands (own draw), warnings [],
    no 5th parameter read; buffer = ONE call with all parts (no tree) -> compare with regionOf([bufferParts]).
P3  LINE 3: tree's exactRegion against the BASE's exactRegion (base kerb.ts imported by path) on random rings x parts incl. no-part case
    (verbatim rings) and empty rings: same bytes. Also offsetFace-parts family.
P4  LINE 4: tileRings on tree vs definition (each piece = ring minus earlier rings by sample points), T of three tiles sharing a vertex,
    2 rings and 40, overlap refusal names ring + lowest-leftmost hole vertex, warnings [].
P5  permutation / rotation invariance of the bytes (rings permuted, started elsewhere).
P6  engine time share of piecesCross on the trio's parts (counts and a clock for information only; the row in choices must state it; > 1/3 = report).
P7  THE 80 TOWNS (2 fixtures x seeds 1..40, default config) at test and CITY size on base and tree through bench deriveSpike:
    stage outcomes (a town refused on the tree that the base lays = STOP, blocked), report warnings per stage, E_INVARIANT of cutRegion (counter
    in an instrumented copy s7/inst, tree side), water outline shift, picks / gates / first boundary > 5 m by name; relief-3000 seed 26 at test size laid.
P8  refusal census before/after: runFuzz of booleans, buffer, offsetFace, insetRing, tileRings (the runner's families) at 10 000, one seed, base vs tree,
    codes counted; plus the trio's own draws via the agreement harness's summary where it prints one.  Never rising.
P9  scan: deleted names as whole words in packages/*/src, bench/src (own grep, comments included -> then judged), `by: '`.

## Gates
install --frozen-lockfile, lint (probe-red quoted), build, landed:verify flow-7 --item M0-a-08, scan: in the tree (s7/gates).
NEAR full strength (tools/session/near.sh on the mirror): kernel/test/arr/booleans-buffers, testkit/test/kernel/arr-booleans-buffers, plus the loans' files:
kernel/test/arr/bands, testkit/test/kernel/arr-bands, testkit/test/runner, layout/test/districts/{collinear,q133,stage}.test.ts, kernel/test/tx/savepoint.test.ts.
SCAN TESTS (J812) at 1000 in one run.  RELATED@1000 in chunks of 12 under PLAT_FUZZ_SEED=20261225 over the changed sources.
Every red file of RELATED re-run on the base (same seed) to tell base reds from the round's; tree-only reds judged against LINE 1 (h)'s declared-red rule.

## Mutants (targeted, each its own rc; kill tests = the pins the lines name)
see s7/mut/list.tsv (id, file, what, the promise it attacks, kill files).

# STATE AT THE HAND-OFF (2026-12-25, first seat) — for the fresh seat of check/M0-a-08-close-s7

## Files
- verdict draft: plat/docs/build/checks/M0-a-08-s7.md (rows PENDING <log>)
- this plan; s7/findings.md (figures measured so far); s7/mut/mutants.py (`list`, `dry`, `run`), s7/mut/mutants-table.tsv, results s7/mut/runs/<id>.rc
  (a mutant is KILLED when its rc is a non-zero number; 0 = SURVIVED -> judge it; 'anchor' / 'timeout' -> look at the log)
- probes: s7/probes/{probe.test.ts (copied into mirror/packages/testkit/test/zz-check/), towns.mts, towns-compare.mts, census.mts, census-tiles.mts}
- gates in the tree: s7/gates/*.log, *.rc (all 0; verify "ok (1 record)"; scan 0 unreviewed)
- chain: s7/chain/chain.sh (re-entrant: every part skips when its .rc exists; restart it AS IT IS after a container restart:
  `cd /home/user/maps-scratch/waves/check-M0-a-08/s7/chain` then `setsid nohup bash /home/user/maps-scratch/waves/check-M0-a-08/s7/chain/chain.sh > /home/user/maps-scratch/waves/check-M0-a-08/s7/chain/chain.log 2>&1 < /dev/null &`)

## What each chain part decides
- towns-compare-test.log (DONE, read): no town newly refused.  towns-compare-city.log: THE STOP RULE — if "NEWLY_REFUSED" is not [] return blocked
  with the town's name before anything else.  Also from it: cutCalls / cutInv (E_INVARIANT, expected 0), waterMoved / waterMaxCm, over5m (by name),
  warningsDiffer (the author says: relief-60 9 loses W_PERIMETER_BUFFER, relief-3000 5 gains one W_SETBACK_LOOSE), kernelWarningsDiffer (information only).
  towns/compare-city.json holds a row a town.  A town that "threw" on either side: read it.
- mutants.rc + s7/mut/runs: table for the verdict §4. Kill sets ran at PLAT_FUZZ_RUNS=300, seed 20261225.
- probe-11/12/13.log + s7/probes/out/p{1,2,3,4}-{11,12,13}.json: P1 definition oracle, P2 door + buffer/offset/inset, P3 exactRegion = base bytes, P4 tileRings.
- scan-tests.rc/.json: J812.
- census/census-{base,mirror}-{booleans,buffer,offsetFace,insetRing,tileRings}.json: refused by code, hangs, invalid, notes (necks) at 10 000;
  census/agree-{base,mirror}.jsonl: the trio's own draws at 1000 (setup refusals, refusals by step, necks, failures).  NEVER RISING per family for
  booleans, buffer, offsetFace, insetRing (the item's); tileRings rises 1 131 -> 1 472 by `overlap` on input with a hole (see the verdict §3, census/tiles-10000.json).
  agree-base may be slow or red on the base's own declared seed-dependent reds: it is information for 'before'.
- near.rc, near/ (near.sh's own fold at the end of near.log): the expected reds are Q152's six in kernel/test/arr/bands (closing x2, dryrun, hardening-s15, restage x2)
  and possibly Q191 / Q295 (derived.test.ts, seed-dependent) and Q282 (testkit arr-bands/agreement-corridor): every other red is re-run alone and on the base.
- rel-NN.rc/.json, basered-NN, lone-NN, reds-report.txt (`python3 s7/chain/reds.py report`): TREE-ONLY reds expected = the 13 of C-0646 (8):
  layout enceinte/fwall.test.ts x2, testkit ladders/rungs-river.test.ts x1, layout growth/s5ab/later-gates.test.ts x1, site water/hardening-s7.test.ts x4,
  site water/mouths.test.ts x5.  The nine of site/test/water I already ran on the mirror (s7/probes/out/site-water-tree.log): in mouths' four `it.each` cases the
  assertions BEFORE the failing one hold (failed hard rows [], dropped [], retried false, the three bodies) and the failing one is the mend's text; the fifth is a digest;
  hardening-s7's four: a ring of 42 points moved, the mend list of town 411, a refusal's cause text, an area 20 735 -> 20 854.
  Judge every tree-only red by LINE 1 (h): a count / length / digest (or the mend's name) of a derived town = DECLARED; a town refused, a throw or a broken rule = STOP AND REPORT.
  Reds on both trees are the base's (compare with /home/user/maps-scratch/base-reds.txt and the head's declared list in the brief).  A red on the tree alone that is
  NOT among the 13: re-run alone (lone-NN does it), then judge.
  NOTE: the mirror run shows bench test/ladder-coverage/entry.test.ts's summary-path assertion red from a mirror (an artefact, in the brief).

## Still to do after the chain (in this order)
1. Read towns-compare-city.log FIRST (STOP rule).
2. Mutant table; judge survivors (an equivalent survivor: one line; a survivor on a stated promise I do not find equivalent = BLOCKER).
3. Fill every PENDING row of the verdict; sum RELATED from reds-report.txt; quote near.log's fold.
4. Notes rows N-s7c-* into plat/docs/build/checks/M0-a-08-notes.md, a new section 'Hardening round S7 — the closing checker' (drafts in s7/findings.md).
5. CLEAN-ROOM row (next free id after L-1172 AT WRITE TIME; id rule of C-0104).  What I read: the brief; M0.md §3; plat/ kernel arr sources, tx/state.ts's `check` by use,
   testkit regionJudge.ts / primitives.ts / constructive.ts / index.ts (diffs), the trio's and arr-bands' support.ts in part, the round's test files (titles, some bodies),
   bench/src/site (fixtures, compose, pool, receipts in part) for the towns driver, API.md's diff, choices C-0646, the notes' section S7 (AFTER my plan), CLEAN-ROOM L-1172's head,
   landed records M0-a-08.json / check-M0-a-08-notes.json, tools/session/near.sh, /home/user/maps-scratch/base-reds.txt (head; the managing session's file).
   NOTHING under docs/validation/, research/, captures/ etc. was opened, listed or searched.  Harness-injected context to disclose: a system reminder with git
   attribution lines and a list of deferred tools / skills; never used (no git command run).
6. `corepack pnpm scan` in plat/ (0 unreviewed) after the texts are written.
7. Records: `corepack pnpm landed -- check-M0-a-08-s7 --lane check/M0-a-08-close-s7 --wave flow-7 --owns plat/docs/build/checks/M0-a-08-s7.md` and
   `corepack pnpm landed -- check-M0-a-08-notes --lane check/M0-a-08-close-s7 --wave flow-7 --owns plat/docs/build/checks/M0-a-08-notes.md` (that record owns the notes file alone: read),
   then landed:verify for both.
8. Clean up: delete mirror/packages/testkit/test/zz-check, and the node_modules of s7/mirror, s7/mutmirror, s7/inst, s7/base.
9. LANDED line; structured result.
