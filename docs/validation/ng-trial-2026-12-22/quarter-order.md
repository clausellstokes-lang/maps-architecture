# S8 reads a quarter by its place in the town's order (probe of 2026-12-23; six cities at step 2/3, held alleys, corner factor 1.75)
Tables: measured/bands.md (`full` = the quarter's mean between the town's cuts; `rank1` = the form below; `rank2` = the form as first asked for). Picture: measured/bands-integrated-4.png.

## The form, simpler than the one asked for
p of a quarter = the share of the quarters' land that is poorer than it; every quarter counts through a ramp 0.02 wide on either side of its mean, so its own land counts half.
**The rows are then read AT p, between cuts at the bands' cumulative shares.** The way back through the town's distribution of cells is not needed: the town's own cuts are by
their definition the values at those shares, so "p between the shares" and "v(p) between the cuts" give the same band. bands.json's `defaultCuts` ARE the cumulative shares
(0.011, 0.022, 0.239, 0.674, 0.891; tables.test.ts:91 pins it), and they are what S8 reads today when nobody hands it a set.
- Both properties hold: the land shares are met (0.023, 0.224, 0.434, 0.216, 0.103 for poor to rich, wanted 0.022 for the two lowest together, 0.217, 0.435, 0.217, 0.109), and two quarters that swap places meet at one p.
- The two forms can differ only inside a band, and hardly do: on integrated 1 and 4 the rich blocks' middle depth is 58.5 m with this form and 58.1 m with the other (105 and 111 blocks).

## What the switch touches
- plat/packages/layout/src/pipeline/base.ts:878, `prosperity: districtValue(input.fields.prosperity, d.id)` in `baseS8Input` (line 866): p in its place; `districtValue` (line 820) stays for the density and as p's input.
- Nothing in stage.ts:113 or bentCutFabric.ts:581 while the town's shares are the table's. **Q279's repair (handing S8 the town's `FieldBands`) must then NOT be made: p between the town's cuts would be wrong.**
- When a roster brings shares of its own (M1, C-0049), S8 must be handed cuts at THOSE cumulative shares; both readers (stage.ts:113, bentCutFabric.ts:581) then take the same set.
- plat/bench/src/fusion/runs.ts:443 labels a quarter by its mean. It must label by p, or the harness reports by a band the quarter was not cut by.
- The hoods and the fusion run's made-up ramp do not pass through base.ts's input: they keep the value they are given, and their numbers do not move.

## The design sentence (section 4.5, *Bands*, after "... never moves them.")
> **A quarter is read by its place, not by its mean.** Where a rule reads one value for a whole quarter (S8's plot depths, frontages, deep-block shares and reach weights), the value is p, the share of the quarters' land that is
> poorer than the quarter: every quarter's land counts through a linear ramp over the difference of the two mean values, from 0 at -0.02 to 1 at +0.02 (the bands' hysteresis), so its own land counts half. The rows are read at p between cuts at the
> bands' cumulative shares. A mean lies inside the values it is taken from, so a quarter's mean between the cells' cuts would leave the end bands without a quarter. p is computed once per town with the cuts, and the quarters' means and land it was taken from are
> recorded beside them; a brush that moves one quarter moves that quarter's p along the record and no other quarter's.

The last clause is mine and needs a ruling: without a record, a stroke on one quarter moves the p of every quarter whose mean lies within 0.04 of the old or new value, and those would have to be cut again.

## The line for the round
PIN: (1) three quarters of land 1, 2, 1 with means 0.04 apart or more: p = 0.125, 0.5, 0.875; (2) two equal means: the same p; (3) a quarter without a land cell gets a p and takes no land; (4) one whole city: every band's land within one quarter of its share.
MUTANTS: own land counted whole or not at all; the ramp a step; the ramp over ranks in place of means; the count of quarters in place of land; the town's cuts handed on as well.
DECLARED SHIFT: every map.
