# check/M0-e-04-close-s8 — probe plan (written before the author's notes or self-check were opened)

Base of the round: /home/user/maps-scratch/waves/build-e04s8/base-plat (differs from the tree in the round's files only: diff -rq, 01:20Z).
Scratch: /home/user/maps-scratch/waves/check-M0-e-04/s8 (chain.sh: gates, NEAR, scan tests in the tree; m-<n>/ mutant mirrors).

1. Gates in the tree: install --frozen-lockfile, lint (probe-red quoted), build, landed:verify -- flow-7 --item M0-e-04.
2. NEAR full strength on the final bytes: layout/test/districts, layout/test/pipeline, testkit/test/layout/districts (near.sh, own seed).
3. Scan tests (stage.test.ts, q133.test.ts) at PLAT_FUZZ_RUNS=1000.
4. Mutants (own; each in a mirror, against the districts folder's ribbon*.test.ts, loose-check, walls, q133, q217, integration and pipeline/base/run.test.ts):
   LINE 1: M01 runS6Reporting gives no offsetCm 0 (the 50 m kept); M02 offsetCm 0 for every town; M03 loose rings not inserted;
   M04 loose rings read with the boundary (alone/apart not told: no `alone`); M05 open parts not left (openLeast 0);
   M06 open parts' faces not given to the hinterland (setOwner without open); M07 sideOf without open; M08 quarters' adjacency across open;
   M09 base.ts: ribbon never handed on (the loan; top-up pin); M10 landLeftUnder ignores loose; M11 offset-0 unlawful ring returned as it is;
   M12 open parts joined over ALL links (not the grower's compartments).
   LINE 2: M13 seeds placed over all claimable land; M14 A read over all land; M15 floor's stop counts apart (solid without !isApart);
   M16 small apart held by the stop (walk without isApart); M17 count step counts apart; M18 count step lets an apart one take;
   M19 20 m asked of an apart row (apartScrapWidthCm ignored); M20 10 m given at the wall's line (meetsWall false);
   M21 spur edges counted (no outline rule); M22 wards' limit from the whole land; M23 first wall instead of last;
   M24 apart given to a town without a wall line (ribbon alone); M25 features outside not dropped / not named in seedsDropped;
   M26 report.apart empty; M27 `alone` ignored in the floor's street merge; M28 landHa reported over all land.
5. Probes of my own (tsx scripts in a mirror, base against tree): non-ribbon towns byte-identical (S6 output digest) on a sample of
   towns without a wall / with a walled last stage; ribbon towns: districts inside within one of nd, no district on two sides of the last
   wall, no apart district under 1 000 m2, open faces hinterland-owned, unowned 0, same input twice the same output; refusal census of
   the item's families re-measured on the tree, the base's read from the build lane's finished store and sampled again.
6. Q305 count and the notes' rows re-read against their sources; C-0791, L-1331; the notes' section 'Hardening round S8'.
