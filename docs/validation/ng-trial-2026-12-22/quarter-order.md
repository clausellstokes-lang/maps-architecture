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
> bands' cumulative shares. A mean lies inside the values it is taken from, so a quarter's mean between the cells' cuts would leave the end bands without a quarter. The quarters' mean values and
> land stand beside the cuts in the town's `FieldBands`, taken once per town. They move only by the acts that move the cuts: an explicit `setAttr` on that record, or an epoch. A field brush moves the p of its own quarter alone, along the record:
> the quarter's present mean is read against the other quarters' recorded means, and its own land still counts half. So a replay and a rebuild from the log give the same p.

**The ramp when quarters lie close (ruling J866, c).** p is a sum of the recorded lands, each times a ramp that never falls as the quarter's mean rises, plus half its own land, over all the land: so p stays within 0 and 1 and never falls when the mean
rises, however close the recorded means lie and whichever of them the quarter is brushed past. (At a stretch with no quarter within 0.02 it stands still.) A quarter that is not in the record (split off or drawn later) is read the same way, without a land of its own.

## The names (ruling J866, b)
- `FieldBands.order?: { district: Id; mean: number; land: number }[]`, on the prosperity record only, sorted by the district's id; `mean` is `districtValue`'s number, `land` the field cells of the quarter (a whole number). model/src/records/districts.ts:287.
  It is optional so that density and greenery stay as they are. The record is an M0 kind (schema/kinds.ts:34, digest group `content`): the schema order, the record tests and the content digest move, once, in the one change. That file is the model package's, a seam for S13.
- `placeInOrder(mean, district, order, hysteresis)`: the pure function, in layout/src/fields/cuts.ts beside `holdBand`, imported by base.ts through its path. Not exported from the package.
- bench/src/fusion/runs.ts:443 stands in another package. It computes p itself from the recorded `order` (five lines), which also makes it a second reading of the rule; no export.
- M1, with the roster's shares: `FieldBands.shareCuts?: number[]`, the cumulative shares S8's rows are read between. Not needed at M0, where they are bands.json's.

## The line for the round
PIN: (1) three quarters of land 1, 2, 1 with means 0.04 apart or more: p = 0.125, 0.5, 0.875; (2) two equal means: the same p; (3) a quarter without a land cell gets a p and takes no land; (4) one whole city: every band's land within one quarter of its share;
(5) the record, now, on the pure function: means and land in, p out; one mean moved across a cut: its own p moves, every other quarter's p is the same to the last bit; the moved mean swept from 0 to 1 in small steps past close neighbours: p never falls and stays within 0 and 1;
(6) the record, at M2a (the log, `setField` and the replay are M2a's; at M0 S6 makes `FieldBands` as an output, base.ts:798, and no edit exists): brush one quarter across a cut; `order` is the same to the byte, every other quarter's p and rows too; the rebuild from the log gives the same town.
 **Not "every other quarter's blocks to the byte".** The brushed quarter is cut anew, so its lanes' portals on the shared streets move, and the design lets a neighbour's kerb and the `Seam` record follow (section 4.6 step 7's seam exception, section 7.3 item 1). The pin on blocks:
 to the byte for every quarter that shares no street with the brushed one; for a neighbour, all but that exception, as the locality oracle already computes it.
MUTANTS: own land counted whole or not at all; the ramp a step; the ramp over ranks in place of means; the count of quarters in place of land; the town's cuts handed on as well; the brushed mean written into `order`; the brushed quarter read against its own old entry too (its land then counts whole or not at all).
DECLARED SHIFT: every map.
