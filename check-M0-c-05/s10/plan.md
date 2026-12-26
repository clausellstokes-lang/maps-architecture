# check/M0-c-05-close-s10 — probe plan (written 2026-12-25 23:58, before the author's notes section S10 or its evidence folder were read;
# read so far: the brief, the source row S9-1 (notes :1249), legality.ts base against tree, crossed.test.ts, the trial folder's census.ts/ana.py/figures.txt)

Base legality.ts: the S9 check's mirror copy (s9/T), git blob sha1 50bc87e4… = line.patch's `index 50bc87e4..` (computed with hashlib, no git).
Mirrors under this folder: T = the tree as copied now; B = T with legality.ts put back to the base and crossed.test.ts removed
(B2 = base sources WITH crossed.test.ts, to show the pins red); M1..M3 = mutants; D = T plus legality-base.ts and a `legal` that
judges every step with both codes and writes a line where they differ (the tree's verdict is returned untouched).

1. GATES on the tree: install --frozen-lockfile, lint (probe-red quoted), build; NEAR full strength in T (tools/session/near.sh,
   s5cd + testkit growth-s5cd, 3 processes); each red on B at the same seed; the scan test (files of s5cd that read sources from
   disk) at PLAT_FUZZ_RUNS=1000; corepack pnpm scan; landed:verify -- flow-7 --item M0-c-05. RELATED@1000 is not run (addendum ii).
2. LINE 1, own evidence:
   a. own made areas (probe/areas.ts, my geometry, not the pins'): pins 1..5 and (3) on B and T through `legal`; pin 2: which holds on
      the base — `blocked` refuses a foot ahead of a crossing, or it is joined.
   b. differential fuzz (D: both codes in one process): >= 300 000 random areas incl. bands, junctions, origins, bias on/off, snapped
      steps; every differing verdict classed: HOOK (base foot before the last crossing), AHEAD (tree joins a foot behind a crossing the
      base refused or did not reach), CUT (reach / turn / legal angle at the crossing / leg blocked: tree straight where the base
      moved), NEAR (foot < 52 cm from the crossing: T on the crossed way); anything else, or any difference on a step without a
      crossing in both verdicts, is a FAULT. Invariants on the tree's verdict behind a crossing: end ahead of the last crossing, turn
      at the crossing <= max(leg/minRadius, asin(snapShare))+eps, never > 90; heading = the leg's; earlier crossings kept.
   c. point (1): S5c's own batch (growStreets) over crowded made areas with a way crossed and another way's foot 0..150 cm from the
      crossing, incl. near-parallel pairs: the street's `to` vertex is the last vertex of its line and no inner point; B against T.
      Feet between 52 cm and 1 m get their own count (the builder's cut is 52 cm, the line says "within a metre").
   d. point (2): flat 31 way:75 on the tree; what makes a 46-degree turn under line.patch and what the tree does there.
   e. point (3): `left` with the crossing at the very end (t -> 1, a snapped step whose junction lies beyond L).
   f. nearSide(at, …) on a bent leg: can the lattice end pass the way joined, seen from the crossing? (note-level unless a wrong town.)
3. PROOF OF THE SHIFT: the 99 towns of the trial + registered runs (plain 21..45, ha900 1..10, small 1..10, rim 1..3) in D (tree) —
   c-base reused for the 99 (it is of this base), B run for the rest; every town whose JSON differs must hold a differing verdict in
   D's log, its first one classed; every town with no differing verdict must be byte-equal (roots). Moved towns: S6 commits (flat6 /
   river6), bugs empty. Spot check D == T on the moved towns. Figures by ana.py: base / smaller form (trial's c-small) / tree.
   Refusal census (J264): refused before/after over all of these; +1 % rule on beside5/beside10/dead.
4. MUTANTS (own text, ~28; mutants.py; 3 at a time in M1..M3, one worker): killed = red in crossed.test.ts or legality.test.ts.
   length, reach, side (near miss), side/start (square foot), turn, angle, blocked (near miss / meeting), heading, first crossing,
   clearance straight / first leg only / second leg only, leavesFlat at the crossing dropped, the 52 cm rule dropped / at 1 cm,
   popped crossing's feature wrong, earlier crossings dropped, ignored() from the start, reach of the two square feet, the whole rule off.
5. API frozen (growth/index.ts, barrel: B == T); owns; module comment + squareFoot comment carry the rule; C-0821 names the shift,
   goldens re-recorded named; notes section S10; clean room; scan.
