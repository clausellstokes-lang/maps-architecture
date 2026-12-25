# check/M0-c-02-close-s8 — re-entry 1's plan and state (written 2026-12-25 about 19:45 by the seat that folded the first chain)

## What the first chain settled (s8/summary.txt; every figure is in the verdict draft plat/docs/build/checks/M0-c-02-s8.md)
gates install 0, lint 0 (probe red), build 0, verify ok (1 record) twice, scan 1 (one unreviewed list hit, another item's file:
packages/layout/src/districts/s6.json:7, list 154); pins: ma 174 passed / 1 skipped, mb 58 failed / 116 passed / 1 skipped;
mutants 48 of 48 killed (s8/mutant-results.tsv; mut/restore.log empty: every mutant mirror equal to the tree);
own census: AFTER 34 derivations, 0 refused, bugs empty; BEFORE 15, 3 refused (239, 242, 42); crossWater replay 61 inputs,
58 equal, 3 moved (each BEFORE ring unlawful); scan tests @1000 70 passed; RELATED@1000 303 files, 3816 passed, 11 failed, 138 skipped;
NEAR 300 passed, 0 failed over 26 files BUT s3seeds' 19 cell jobs ran no case (the -t filter; N-100).
Read after the results: the builder's notes N-82 – N-96, C-0567, L-0965; the diffs of growth/boundary.ts and pipeline/base.ts
against HEAD; the pins' titles and the points O6 of s8/plan.md lists (all found; see the verdict's rows).

## Why chain r2, and what each part decides
1 alone-<f>.rc / mb-<f>.rc (drift, trim, run, coverage, rungs8): the seven RELATED reds outside the head's declared list, each
  file alone at one worker and the same seed (20261225, PLAT_FUZZ_RUNS=1000) in the tree and on mb (the base).
  Red on BOTH sides with the same message = the base's (expected for trim ×2, run ×2, coverage, rungs8: M0-c-01-s7.md's RELATED
  row lists the same six as the base's) -> a note. drift: red alone in the tree (DONE: block:4cnwe2c26rwxd, river seed 4, 186.27 cm
  for 73.54); expected GREEN on mb -> charged to the round, judged a NOTE for the session (N-97; the builder's N-96), not a failing
  line: reasons in the verdict's section 4. If drift is red on mb too, it is the base's: reword N-97 and the RELATED row.
  If any of the other four files is GREEN on mb, it is the round's: read its failure and judge it by the blocker rule
  (a pin of another item's old output moved by a declared shift = reported, a note; a wrong result on an honest input = a blocker).
2 store/ma2.jsonl, mb2.jsonl (probe2.sh, census2.test.ts; logs store/runs2/): eleven towns on both sides with the committed trace's
  digest read by traceLine before each layStrips call, relief-3000 default 4 among them (the town W_SETBACK_LOOSE names: its
  BEFORE strips for N-101). Expected: every first wall's trace EQUAL; a later wall's trace EQUAL where the first wall's strips are
  equal (relief-60, river); on relief-3000 the later wall's trace may move with the first wall's strips (line 7): say so.
  A first-wall trace MOVED on a town that committed before, or a later trace MOVED on a town whose first-wall strips are equal,
  is NOT in the round's declaration (the builder: 'Committed traces: equal in every town but these three'): look into it
  (which line moved it; lawful before?) before the verdict; an undeclared moved trace that committed is a failing line (a silent shift).
3 s3-*.rc (19 jobs, s3jobs.tsv): s3seeds' whole list under PLAT_SITE_SEEDS=full in the tree. Expected 123 passed of 123, 0 failed.
  A red case: run it again ALONE (same -t, one worker), then the same seed on mb by s8/probe1.sh (mb <family>,<config>,<seed>,S3:
  r60 / r3000, default / coarse): refused on the base too = no rise (a note with its seed, class and verdict); laid on the base and
  refused in the tree = the census ROSE = a failing line (J264).

## After chain.done (the exact steps)
1 python3 r2/fold.py > r2/fold.txt ; read it whole.
2 In plat/docs/build/checks/M0-c-02-s8.md replace every 'PENDING r2' with its figures (grep -n 'PENDING r2'), the first paragraph
  with '## Verdict: PASS' or FAIL and its two sentences, and the seats' sentence with what the third seat did.
  In plat/docs/build/checks/M0-c-02-notes.md do the same for N-97, N-101 and N-104 (grep -n 'PENDING r2').
3 corepack pnpm scan in plat/ (expect the same one unreviewed hit at districts/s6.json:7 and no other);
  corepack pnpm landed:verify -- flow-7 --item M0-c-02 (quote).
4 Records (plat/): corepack pnpm landed -- check-M0-c-02-s8 --lane check/M0-c-02-close-s8 --wave flow-7 --owns plat/docs/build/checks/M0-c-02-s8.md
  corepack pnpm landed -- check-M0-c-02-notes --lane check/M0-c-02-close-s8 --wave flow-7 --owns plat/docs/build/checks/M0-c-02-notes.md
  (that record owns the one path today; read its `owns` again first).
5 The CLEAN-ROOM row L-0966 is written (plat/CLEAN-ROOM.md:1012); add to it only what the last seat reads beyond it.
6 rm -rf s8/{ma,mb,mc,md,me}/plat/node_modules (and each packages/*/node_modules, bench/node_modules); say so.
7 LANDED line: "<date> check/M0-c-02-close-s8 LANDED plat/docs/build/checks/M0-c-02-s8.md plat/docs/build/checks/M0-c-02-notes.md
  plat/CLEAN-ROOM.md (L-0966) plat/docs/build/landed/check-M0-c-02-s8.json plat/docs/build/landed/check-M0-c-02-notes.json"; structured result.
RESTART: if r2/chain.pid's process is gone and r2/chain.done is absent, start it again exactly as before
  (cd r2; setsid nohup bash r2/chain.sh > r2/chain.log 2>&1 < /dev/null &): every step with its .rc is skipped.
NOTE on part 1: red on both sides with OTHER figures on mb than in the tree (e.g. trim alone in the tree: [14, 11] for [13, 11] and
  [8, 6] for [9, 9]) still means the pin was stale on the base; the round's declared shift (line 8: the later walls' strips, the back
  streets and blocks beside them) then moved the same town once more. The base's red, a note that names both readings; the owner's
  round re-pins on the tree after this round.
