# The design's sentences for the rings of the walls (Q293, J876)

They are laid with the switch of the wall group, as exact replacements in docs/ARCHITECTURE.md. The study behind the numbers is this folder's README.md.

1. §1.1, the row CITY. Old: "3 stages; 0.55 / 0.33 walled, ribbon 0.12". New: "2 or 3 stages; 0.88 walled, in one ring or two (§4.2 S2), ribbon 0.12".
2. §4.2 S2, *Stages and the walled share*, the row CITY. Old: "**CITY** 3 — inner walled 0.55, outer walled 0.33, ribbon 0.12;". New: "**CITY** 3 or 2 — walled 0.88, ribbon 0.12: in `oneWallShare` of the cities (a third; our own estimate, no source counts it for large towns) one wall holds all of the walled share, as at TOWN; in the others the walled land has grown by a factor `g` between the first wall and the second, `g` uniform in `wallGrowth` ([2, 5]), so the inner stage holds 0.88 ÷ `g` and the outer the rest (of 31 new walls that ran round all or most of an old town 18 held two to five times the land of the wall before and 11 more than that; the middle was four times, for all 64 steps counted three; docs/validation/wall-rings-2026-12-23);".
3. The same paragraph, after the row METROPOLIS, one sentence more: "S2 draws the number of walls and then `g`, once a town, from `stages.rings` (§6.1), always both, so a town keeps its `g` when the share of one-walled cities changes; a creation setting (*wall rings*, §7.7) sets either by hand."
4. §6.1's concern table: the rows `site.land` and `stages.rings` are laid with the dark half (session/wall-seams-2).
5. For later milestones (M2b, M3b), not for M0: an extension on one side only (the old part then kept mostly 45 to 70 % of the land), two lines close together, parts walled off from each other, and what becomes of the old wall.

To be looked at in the same commit, for each holds today's shares: the walled-share row of §13.5's table, §7.7's list of creation settings, the Intent's *wall rings*, and V06's walled-share rows.
