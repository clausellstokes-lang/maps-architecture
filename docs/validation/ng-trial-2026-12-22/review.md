# Refuter's report on the draft README and its entry (2026-12-23)

Read-only; no whole town and no test suite was run. Own short scripts over the thirty raw towns of `towns/today` and `rank1`, all thirty rather than six.
"Refuted" = the sentence is wrong or does not follow from the numbers. "Stands" = attacked, held, with the remark given. @@TWENTY@@ and @@TESTS@@ skipped.

## Findings, most serious first

**1. "Land in uncut blocks 0.62 % → 0.98 %" (README lines 7 of the answer, table D, *The ladder*). REFUTED.**
The figure is S8's `residueAreaCm2`, which counts only the faces ended by rung d (bentCutFabric.ts:1196, `how === 'court'`). The faces S8 leaves `unresolved` are not in it, and they are the largest of all.
Summed from the block rings: rung d 148 faces, 37.4 ha → 140 faces, 61.0 ha; unresolved 8 faces, **57.0 ha → 7 faces, 63.0 ha**. Together 94.4 → 124.0 ha of 6 044 → 6 200 ha: **1.56 % → 2.00 %**.
All of the unresolved land lies in the three relief-3000 towns. In relief-3000-2 it is 44.6 → 51.6 ha, so **20 % → 23 %** of that town's block land is uncut (one face of 19.2 ha), where per-town.md prints 0.72 → 0.79 %.
The mean sizes are wrong for the same reason: 2 397 and 4 151 m² divide the area of 148 and 140 faces by 156 and 147. Rung d alone: 2 527 and 4 359 m².
The owner is shown this row; the unresolved faces are named nowhere in the README as land.

**2. "Back lanes and alleys refused: 8 608 to 3 133, because the blocks are now wide enough." REFUTED.**
The dumps of the 3/4 depths without the alley rule (`towns/0.75k`, the same 25 towns): refused per deep block 0.240 today, **0.256 with deeper blocks alone**, 0.124 with the whole set. On nine towns with the superseded three-quarters set (`towns/ship`): 0.243, 0.251, 0.118. No plain run at two thirds was compared.
Deeper blocks do not lower the refusals at all. The held alley does (the line through the box's centre, 4 626 blocks; the exchange, 2 141). measured/court.txt already said so: at 3/4 only 0.322 of the blocks without a lane have room through the circle's centre, 0.731 with the box's centre too.

**3. The choice of `cut.flattenM` is left out of the report, and it breaks the "one time" of J848. REFUTED by omission.**
Phase b searches this value and its gate passes only at the value found: **1.1 m today, 1.9 m with the full fit, 1.8 m at three quarters** (last clause but one of measured/bentcut-ng-b-*.txt), against the shipped 0.7 m. At 0.7 m the one-bend share is 0.765 at three quarters (0.767 full fit) against 0.702 ± 0.027 (out/step and out/cells report-b.json): outside. Today 0.719, inside.
The B and C table has no row for it. The digest calls 0.7 m "confirmed" (02-depth-rows-refit.md:34), so this is a contradiction to report.
The entry hands the cell on ("THE NEXT WRITER: M0-b-05b starts from version 2 and writes version 3") behind the record. A change from 0.7 to about 1.8 m bends or straightens lanes in every town: a second laying of the back streets, the very thing Q250 and the brief ("Why now") exist to prevent.
Either the value goes into this change, or the choices row says that M0-b-05b does not write it. The choices row speaks of four runs without `--apply` but never of this cell. Not measured: how far 1.8 m moves a town.

**4. Entry, LINE 4: "calibratable-census.json gains the one cell and its count goes from 182 to 183". REFUTED (a builder who does this turns a standing test red).**
census.test.ts, test N2 ("past a table's golden version a hand-over may add …"), builds its tables from the version-1 copy (`simBase`, handover.ts:54). That copy has no `arc.frontageFactor`, so with the cell in the snapshot `censusProblems([added(1)])` returns `cut/arc/frontageFactor: a calibratable cell lost` where `[]` is expected, and the `lost` case returns two breaches where one is expected.
Checked by evaluating the same rule over the two JSON files. The entry does not name this test. The file's own law is that a hand-over's added cell stays OUT of the snapshot (its head, C-0416).
Smallest repair: leave the snapshot and 182 alone and pin the cell in tables.test.ts. Then the mutant "the census without the cell" goes, and "the flag false" must be killed by that pin, since the census no longer kills it.

**5. Entry, LINE 3: "a switch is read from the row that weighs more, a tie from the poorer one". REFUTED as a reading of the design.**
ARCHITECTURE.md:7101–7105 gives one reading for a discrete cell ("an enumeration, a flag …"): the quarter's own band's row, switching at the band's cut. tables' `discreteCell` (loader/bands.ts) is that rule. All six rows carry the flag, so the edge should lie at the cut 0.674, not at 0.6195.
In the 20 non-fusion towns 42 of 965 quarters and 892 of 18 431 blocks lie between the two. The nearer-centre rule is a new contract; by the entry's own rule (3) such a change is reported, not built. Either use `discreteCell` (and take D again) or declare the amendment.

**6. "Courts −52 %, mostly the naming rule above" (table D). REFUTED for the count; the sentence on the share stands.**
Same naming on both sides: old rule 27 491 → 16 285 (−41 %), new rule 18 883 → 13 152 (−30 %). The rename explains 60 % of the fall if it is applied first and 22 % if applied last. The rest is fewer deep blocks (−29 %) and, under the old rule, the alleys.
"Not because yards vanish" is therefore true of the share (0.786 → 0.529 by the rename alone, court.txt) and false of the number: about 5 700 fewer yards under one rule.

**7. "Curved lanes −38 %, more than the lanes themselves (−20 %): the corner factor rounds fewer corners". REFUTED in part.**
The −20 % counts alleys, and no alley is ever curved (0 of 1 948 and 0 of 4 828). Without them lanes fall 36 940 → 26 146, **−29 %**. So about half of the gap is 2 880 more straight alleys, and only the rest (−29 to −38 %) is left for the corner factor.
The factor's part is real: the curved share of lanes is 0.387 today, 0.400 with depths alone, 0.336 now; on two towns 0.398 → 0.354 by the factor alone (`ship` against `shipw`).

**8. Open question 4, "the page's 1 423 and 831 blocks against my 1 310 and 781 … looks for the cause". REFUTED as open: the draft's own data answers it.**
integrated 4 today has 1 310 blocks and **1 423 faces** (`l1`), and 1 320 lanes that are not alleys, the page's 1 423 and 1 320 exactly. With the full fit: 781 blocks, 829 faces, 755 lanes; the page has 831 and 755. The page counts pieces, the second way. Two pieces of the second pair remain unexplained.
It matters because the owner has seen the page's numbers: the like figure for the new set is 1 108, not 916.

**9. "The full fit goes past the reference" (open question 1). REFUTED as a general sentence; true of depth only.**
Depth inside the walls: about 50 m against 45.5 (townsweep-town-bands.md). But on the clause that gates, blocks a hectare, the reference is 2.31; the full fit gives 2.43 to 2.56 on integrated 1 to 4 and river 1, the proposed set 2.87. There the full fit is NEARER.
Also left out: in the hood sweep at prosperity 0.3 (sweep.md, "all") the area distance is least at a quarter and a half step (0.073, 0.077) and 0.164 at two thirds. At 0.1305 two thirds is best (0.042). Two thirds is a compromise between measures, not a point the data single out; the README should say which measure chose it.

**10. "A bent sliver less than 12 m wide passes (0.2 to 0.4 % of blocks)" (queue table). REFUTED as to the size.**
That is every thin block. Those that pass BECAUSE the floor reads the box have a box side of 20 m or more: 15 of 11 806, 5 of 7 922, 11 of 9 319, 9 of 7 046 (slivers.txt), so **0.06 to 0.13 %**.

**11. Entry, LINE 4: provenance 'M-1 2026-10-04' for 1.75. REFUTED as a statement of origin.**
The factor was measured on 2026-12-23 in this trial, not at M-1. The law asks only for the form 'M-1 ⟨date⟩'. Use the true date, or have the choices row say so, as it already does for LINE 1.

**12. Entry, LINE 1: "the reference's middle block is 45.5 m deep". STANDS, but names one reference of two.**
45.5 m is the town generator inside the walls. The rows were fitted to the neighbourhood generator's area template (39.7 m; pooled 39.0). Against that one the new set's 40.6 m is already past the middle. Name both.

**13. "The size up to which a block may stay uncut grows with the square of the depth". STANDS, for rung d.**
`substitutionMaxCm2` = 2 · e_hi² (bentCutFabric.ts). The limit grew 1.95 times on average; 16 of the 140 new pieces exceed the limit of today and carry 19.4 of the 23.6 ha of growth. It does not explain the unresolved faces of finding 1.

## Checked and found right
- Blocks 36 609 → 26 474; faces 40 506 → 32 590; lane length 2 575.1 → 2 140.5 km and 2 721.4 → 2 253.9 km; lanes 38 888 → 30 974. My totals agree to the last digit, and per-town.md agrees for all thirty.
- Middle block 1 520 → 2 020 m² and narrow side 23.4/35.1/46.2 → 25.6/40.6/59.4 m, over blocks with a ring (137 in each set have none and are still counted as blocks). Middle face 1 629 → 1 786 m².
- "The difference between the two counts is exactly the number of alleys and back lanes": true in all thirty towns, both sets. The S5 roots are equal on 30 of 30.
- Tables B and C and the phase a table agree with measured/*.txt and the pa10 logs, apart from the missing row of finding 3; limits 0.303, 1.024 and 1.25 are right (report-b.json, `ksMax`).
- The interior shares and plot depths in the entry equal the cells files; each share row sums to 1; no share moves by more than 0.012. The two-thirds arithmetic and rounding are right.
- LINES 1 and 2: the named mutants die on their pins or on `handOverProblems` and the golden hash. LINE 3's law change is needed as described: today an 'own' cell added to interior.json is refused. Note that handover.ts lies in packages/tables/test/data/, not in src/loader/.
- All file and line references in the queue table and in quarter-order.md that I opened say what is claimed (23 places), except that phase-a.test.ts also pins 0.45 at line 80 and goes red with LINE 2 (tests.md has it; the README's list of places does not).
- quarter-order.md: p = 0.125, 0.5, 0.875 for lands 1, 2, 1; the default cuts are the cumulative shares.
- The ring spread, 20 to 69 % of resamples under 0.074: as in sigma.md.
- Not checked: the 95 % ranges, S8's times beyond the sums, the F-CUT row, T34-1 to T41-1 beyond their printed lines, and the claim on the reference's `walled_rings`.
