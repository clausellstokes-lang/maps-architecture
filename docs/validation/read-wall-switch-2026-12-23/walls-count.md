# What rests on 'a CITY has two walls' or on the shares 0.55 / 0.33 (child GH, 2026-12-23)

Nothing was changed for it. Paths under plat/packages/ at a5db35e3.

**The source.** tables/data/ladder.json:49 `stageRows.walledShares` [0.55, 0.33] (TOWN [0.9], METROPOLIS [0.3, 0.3, 0.28]), with `count`, `ribbonShare` and `regimes`. ONE reader makes land of it: layout/src/fixtures/flat.ts:55-65; every town goes through it (pipeline/base.ts `baseSite`). The table gives one row a rung: shares that vary from town to town have no place there yet, nor has a town with one wall in a rung with three regimes.

**The code needs no second wall.** S5 runs over `stagesHa.length`; `stageWalled` asks the regime; `lastWall` looks back over the stages. `layCourse` and M0-c-02 S9 / S10 know no count.

**Tests that hold the shares**
- tables/test/loader/ladder.test.ts:27, 48, 57 (the rows), 74-77 (one share fewer than stages; they sum to 1)
- layout/test/siting/fixture.test.ts:40 (regimes), 44 (0.55 of 58 / 0.88)
- layout/test/growth/s5ab/growth.test.ts:1 (header), 32 (regimes)

**Tests that hold a second wall or three stages**
- layout/test/growth/s5ab: growth.test.ts:41-62, 204, 286; site.test.ts:20-22; held.test.ts:137-152; held-coarse.test.ts:17-18
- layout/test/growth/s5cd: seeds.test.ts:164; capacity.test.ts:149, 186, 235, 258 (k = 3 is the unwalled one)
- layout/test/enceinte: q173sites.test.ts:97; bend.test.ts:322-348 (water gates w2, w3 of enceinte:2); s5seeds.test.ts (its refusals fall at stage 2)
- layout/test/pipeline/base: run.test.ts:367; table.test.ts:333, 392
- testkit/src/edge/ep01.ts:74 (S5a plants at k = 2: with one wall it never fires, the cell is 'unmet'), 75, 80-82 (S5d at k = 3)
- bench/test/fusion/support.ts:28 (gates 7 and 8)
- My own: seams-2 `tracedOf` (k of the S5a cell), seams-3 reach.test.ts (k = 3)

Hand-made second walls that do NOT depend on the shares: span, proof, ways, trim, sides, chord, gatefloor tests.

**In the orders**
- M0-c-01 S9: 'relief-3000 3's second wall' (a reason, no pin). Its figures and M0-c-01 S10's are all of first walls at 55 %.
- M0-c-01 S10 LINE 1: the 500 m floor, chosen because 5 of 30 flat towns lost their second wall on 240 ha.
- M0-c-02 S9: the stored edge relief-60 42 wall 2 (P7, P12): a file, stays true.
- M0-c-02 S10: 'both walls' in the bars; the exceptions by name are half second walls; the census seeds 1 to 60 and the named seeds 305, 307, 330, 343, 156, 197.
- M0-c-04 S9: LINE 1 (coarse 242, default 156), LINE 2 (river 9, 'the last wall'), LINE 3 (river 16's second wall has 8 gates; relief-3000 1's three gates; unwalled means the last ring of 48 to 70 m, which is 12 % of the land), LINE 5 whole, LINE 6 (flat 1, 'the last wall').

**What the change of shares would undo:** every town moves once more. So all NAMED TOWN rows of reds.md, the exceptions of M0-c-02 S10 and the seeds of M0-c-04 S9 would be chosen twice if the shares change AFTER this group. With one wall, M0-c-04 S9 LINE 5 has no town to run on.
