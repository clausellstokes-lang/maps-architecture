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
