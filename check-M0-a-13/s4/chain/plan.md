# check/M0-a-13-close-s4 — probe plan (written before the builder's notes, choices row and self-check were read)

Base of the round's files: the committed blobs of HEAD (WIP autosave 2026-12-25T14:40:27Z), read by FILE with
tools/gitblob.py (no git command) into base/. sha256 of base warp.ts 3845540c… and fixtures.test.ts a26c3236… = the
figures round S3's check recorded. Diff tree vs base: warp.ts (two hunks: the bound's filter in `attempt`, `sameRun`),
fixtures.test.ts (header, one import, three added blocks), bfuzz.test.ts (tally.halvings + one found case). The other 12
files of the two folders are byte-equal to the base. index.ts unchanged (API frozen).

Mirror: s4/mirror/plat (a copy of the tree without node_modules, installed offline, frozen). Mutants ONLY there.

## LINE 1 (Q196, sameRun = one level and a row of that level in common)
- before-image: base `sameRun` in the mirror -> the four S2 cases (two orders x 1 cm, 30 cm) red; tree green.
- own probe P1 (probe/p1.test.ts, mirror only): S2 rebuilt from the review's r1-attacks.mts by my own hand, reading
  unflagged, the record, the flag, the junction after the removals, and the spine's rows; plus (a) the no-common-row T,
  (b) a rider at a FINER level only (level filter), (c) same entity under another role, (d) a bent chain riding one arm
  (does the new reading clear a flag of a run that did not move? fail-safe: a note if so), (e) a (b') walk through a finer
  vertex of the run to the junction beside a rider.
- mutants: L1a identical rows again; L1b any two edges of one level; L1c level filter dropped; L1d key without kind;
  L1e key without entity; L1f key without ordinal; L1g some -> every; L1h rows of g against rows of g (self).
## LINE 2 (N-s3c-1, tests only)
- own oracle: brute force of the band on the vertical shore: lattice points within 0.71 of x = 2000, within 26 of
  P = (2000, 26), nearest left out, order d then y then x -> 52 points, last two (2000,0),(2000,52); 53 charged.
- mutants: L2a shallow = true; L2b the test inverted (<); L2c shallow = false (must die on S2's horizontal case);
  L2d >= -> > (equivalent off the diagonal; note only). hotPixelCandidates byte-equal to base (diff above).
## LINE 3 (Q263, the bound's filter)
- before-image: base filter in the mirror -> the found case by its arguments red, seed 1797976715 @1000 red; tree: the
  folder green at that seed.
- mutants: L3a filter back to moving(v); L3b route.a left out; L3c route.b left out; L3d moving(v) left out;
  L3e the three joined by && ; L3f filter dropped (every on-route plan checked — equivalent? a still vertex on a still
  route was within the bound before the step, unless the arena came in off-route: note).
- own probe P3: an independent oracle over B-FUZZ outcomes is the test's own (base) bound loop; I add a hand case with
  the moving end = route.b and one with route.a (the fixtures' `step`), checking which end by routeOf.
- halvings census: B-FUZZ 10^4 at seeds 1 and 2, base warp.ts vs tree warp.ts: total halvings, cases with more
  halvings, refusals (r.ok false), no-ops. And seeds 20261110, 77001 (S3's census seeds): refused before/after.
## The declared shift
- grep `warp` callers in packages/layout/src, packages/site/src, bench/src: none expected.
## Gates (on the TREE)
- landed:verify -- flow-7 --item M0-a-13; install --frozen-lockfile; lint (probe-red quoted); build; scan (if
  summaries/M0-k-07.json is on the base); NEAR test/warp full strength; the scan tests of packages/kernel/test @1000;
  RELATED@1000 in chunks of 12 under one recorded seed (chain.sh, re-entrant, one rc per part).
## Blocker hunt (3)
- interface list of M0-work.json's M0-a-13 against index.ts; stubs/TODO grep in src/warp; paths outside plat.

# STATE AT THE HAND-OFF (first sitting, 2026-12-25 23:58) — for the fresh seat of check/M0-a-13-close-s4

Done and on disk (s4/): every line of (1) confirmed (LINE 1, 2, 3), mutants (mutants.md: 21, 17 red, L2d and L3f
equivalent, L1i and L1f noted), census (figures.md: refused 0 -> 0 of 40 000, halvings equal), quick gates (gates/),
NEAR, the folder at Q263's seed, the scan tests and their seven foreign reds (chain/, gates/scanreds-*), the notes section
'Closing check of S4' (N-s4c-1..4) appended and landed, CLEAN-ROOM L-1263, the verdict DRAFT in
plat/docs/build/checks/M0-a-13-s4.md with FOUR marks 'PENDING chain/rel-01..37.log' (the heading 'Verdict', the sentence
under it, the gates row RELATED@1000, the checklist row RELATED@1000). No blocker found.

The mirror s4/mirror/plat is CLEAN (its two warp folders byte-equal to the tree's; no probe file, no mutant) and keeps its
node_modules for the base comparison below; mirror2 is deleted. The tree was never mutated.

## The exact steps after the chain

1. `python3 /home/user/maps-scratch/waves/check-M0-a-13/s4/chain/union.py` — wants 37 of 37 chunks with an exit code,
   451 file runs, 441 distinct files, 0 listed-but-unreported. If chain.done is missing and the pid of chain.pid is dead
   (a container restart), start the same chain.sh again (it skips every part whose .rc exists) and wait.
2. Judge every RED line: (a) a test under packages/kernel/test/warp/ -> the item's: FAIL with that line; (b) on the
   head's declared list (the brief: Q152, Q191, Q282, Q226, Q263 [fixed here: must be green], J176's five bench files,
   bench/test/site/summary.test.ts's canary J772 (7) [seen in chunk 06], Q296's two trims of
   packages/layout/test/growth/s5cd/trim.test.ts, Q295, Q229's three 5 000 ms tests, and 'a missing shape row' of
   test/insert/step3-5/ownPoint.fuzz.test.ts) -> named in the verdict with the seed 762572439, no failing line;
   (c) any other red -> run that file again ALONE: `PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=762572439 corepack pnpm exec vitest
   run --maxWorkers=1 <file>` on the tree, and on the round's base in the mirror (copy s4/base/plat__…warp.ts,
   …fixtures.test.ts, …bfuzz.test.ts over the mirror's three files, run, copy the tree's three files back and cmp):
   green alone = a load flake (a note); the same red on the base = not the round's (a session note with the seed);
   red on the tree and green on the base = the round's -> FAIL with that line.
3. Re-confirm `corepack pnpm landed:verify -- flow-7 --item M0-a-13` (ok) and `sha256sum -c`-wise the three hashes of
   chain/sha256-tree.txt against the tree.
4. In plat/docs/build/checks/M0-a-13-s4.md replace the four PENDING marks (the heading becomes `## Verdict: PASS` or
   FAIL; quote union.py's totals and every red with its judgement), add a short paragraph 'The second sitting'; sign the
   next free CLEAN-ROOM row of L-1260..L-1269 (L-1264 if free) after L-1263's line; `corepack pnpm scan` (0 unreviewed);
   `corepack pnpm landed -- check-M0-a-13-s4 --lane check/M0-a-13-close-s4 --wave flow-7 --owns
   plat/docs/build/checks/M0-a-13-s4.md`, then `landed:verify -- flow-7 --item check-M0-a-13-s4`; if the notes file is
   touched again, re-land check-M0-a-13-notes with `--owns plat/docs/build/checks/M0-a-13-notes.md` (its only path).
5. Delete /home/user/maps-scratch/waves/check-M0-a-13/s4/mirror/plat/node_modules (literal path), append the LANDED line
   ("<date> check/M0-a-13-close-s4 LANDED plat/docs/build/checks/M0-a-13-s4.md … M0-a-13-notes.md (N-s4c-1..4) …
   CLEAN-ROOM.md (L-1263, L-1264)"), return the verdict; the report names N-s4c-1 (a non-equivalent survivor on
   `sameRun`'s one-level test, a ready pin), N-s4c-3 (the builder's N-s4-2 confirmed: the session's ruling) and N-s4c-4
   (seven undeclared arr/bands reds of the scan tests at 1 000, the tree's) for the session's queue.
