# check/M0-a-05-close-s22 — probe plan (written BEFORE reading the author's notes section, self-check lines' details, mutant table)

Seat 1, 2026-12-26. Read so far: the brief; M0.md §3; the diff of the tree against my lane's S21 mirror (s21/m0 = S21's finished tree =
this round's base; the diff is exactly the round's files); src/insert/{rewalk,snapRound,insertChain}.ts (the round's hunks);
test/insert/step3-5/{clearGround,takenBack,gateEnds}.test.ts, the diffs of bfuzz/certificate/gates/router.test.ts, gateCases.ts.
(The grep of the lane log for my own lane also printed the build lane's CHECKPOINT lines: seen, not used as evidence or map.)

## Mirrors (D = /home/user/maps-scratch/waves/check-M0-a-05/s22)
mb = base (s21/m0/plat without zzProbeS21.test.ts); m0 = the tree's copy, pristine + my probe files; m1, m2 = mutants;
mg = the tree with the gate route off (portRoute keeps nothing) for the census rule's third side.

## Mutants (mine; kill set = step3-5/{clearGround,takenBack,gateEnds,gates,router,rewalk,insertChain,snapRound,fifthPass,certificate}.test.ts
## at PLAT_FUZZ_RUNS=1000, seed 20261226; a survivor: once more at full strength / wider)
LINE 1 (rewalk.ts): a1 answers taken without the edge's own test (brief); a2 the first edge of a group asked alone (brief; S16's
 case red); a3 the grid-box test dropped from foundIn (faceMeetsBox alone); a4 16 -> 32 (the count pin); a5 edges' boxes with
 REACH 0; a6 records taken in the group reading's order for the whole group at once (order of records); a7 faceMeetsBox dropped,
 grid box alone.
LINE 2 (insertChain.ts): b1 reach at minEdge (brief); b2 turn test dropped (brief); b3 last point charged as the others (brief);
 b4 every point charged as a last one (brief); b5 the limit not read (brief); b6 chainPath 'back' and null admitted (brief);
 b7 the extended pass admitted (the brief: EQUIVALENT - judged by me); b8 the own-run condition dropped; b9 nothingFiner
 dropped; b10 `clear` not handed to wholeProblem (cost only? judged); b11 wholeBreach skips every clear vertex (the 'both edges'
 condition dropped); b12 step-length test dropped; b13 last-edge-length test dropped; b14 the one-edge-at-prev test dropped;
 b15 segmentsMeet dropped; b16 the +1 of a batch above L4 dropped (charge); b17 pprev not asked (second point too) - n/a if
 it cannot compile; b18 vertex distance test dropped (edges alone); b19 finer vertex/edge level test dropped; b20 the
 edge-distance tests dropped (meet alone); b21 clear set never emptied between passes (module-level set).
LINE 3: c1 G-UNJ-L0 (`!outsideL0(ctx, from)` dropped in portRoute): red by the new case alone.
LINE 4 (rollback): d1 the cut left out (brief: a, c); d2 the log cut back to the mark whole (brief: d); d3 inserts dropped,
 deletes kept (brief: a, b, d); d4 kept writes pushed in reverse order; d5 dead items kept, live dropped.
LINE 5 (portSearch): e1 rule off (brief); e2 at the start alone (brief); e3 at the end alone (brief; the two recorded sets);
 e4 every end on ring 0 alone (brief; S18's landing pins); e5 nearest vertex of any level (brief; addendum d); e6 `<` for `<=`
 at 26 cm; e7 the other end's vertex a candidate; e8 a seat given up reopens the rings; e9 ties x before y; e10 reach 73 cm.

## Probes (mine)
p1 LINES 1+2, my own family (zzProbeS22a.test.ts in m0): long walks (40-300 points, steps 30-400 cm, self-crossing, closed,
   pinned points, an entity given again), SEVERAL chains in ONE transaction and batch, levels 0-4, packed or not, with finer
   records present or not: the kernel against the old way (both setters) on result, work counts, journals, warnings, log, bits;
   and under every work limit of a window on a few chains.
p2 LINE 4, base against tree (zzProbeS22b.test.ts in mb and m0): drawn multi-chain batches (chains led out of the map, promotions,
   packed or not), one line a batch (seed, result, hash of bits+state) -> diff: a line may differ only as base 'outside its
   promotions and demotions' -> tree ok; given up: bit for bit in the tree.
p3 LINE 5: flat-8 and integrated-751 - the search's own count from the seat vertex (read in gateEnds; re-counted by my own watch:
   ports that are gates reached from the vertex), the refusal detail against the base's s15 register text; pin (v): the agreement
   test at seed 1798215468, 1 000 runs, --project testkit from plat/ (tree green; base red = the pin kills).
p4 LINE 3: G-UNJ-L0 against the new case alone; openArc read (does the search ever propose an edge outside L0?); a spot search of
   my own if the generator is at hand.
p5 the refusal census: bfuzz.test.ts at full strength, three seeds of mine, base / tree / gate-off: counts never rising; every
   outcome that differs named; the census rule (chains only the gate route commits; lost by the wider form).
p6 ladderfuzz.test.ts 'main ladder at seed 20261112' at full strength: green with LINE 4.
p7 no-shift: registers and tests of the base unchanged but the declared ones (diff), index.ts and barrel untouched, no new export
   through `export *`.

## Gates
install --frozen-lockfile, lint (probe-red quoted), build, scan (0 unreviewed), landed:verify flow-7 --item M0-a-05; NEAR full via
tools/session/near.sh (packages/kernel/test/insert/step3-5); scan tests @1000 (J812); RELATED@1000 in chunks of 12 under one seed
over rewalk.ts, snapRound.ts, insertChain.ts.
