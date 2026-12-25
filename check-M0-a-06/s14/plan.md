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
