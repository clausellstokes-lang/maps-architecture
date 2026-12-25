# The switch to the new block cutter and its cells (child GV)

STILL OPEN: the second half of reds.md, the paired towns, towns.tsv at the final cells, the 8 s bar on a quiet machine. Both texts are read by a fresh reader each and their edits folded in.
`working-form.diff` applies on da4a5653 and still holds the probe switch `PROBE_ARENA` in stage.ts, which goes before the hand-back.

## What M0-a-09 S23 owes, and where to find it (class 2, none moves a street)
In every case S8's recorded edge equals the exact region of the same face on the FINISHED map to the centimetre: no vertex moved.
| town (CITY, trial tree) | block; district | seed (cm) | what differs |
|---|---|---|---|
| relief-60 3 | block:5ee72wqhefps7; district:68nj555embmh1 | 91863, 2034 | S9's edge runs 568 cm on into a narrow tip that the exact edge does not have; its end (95711, 4411). Widest sliver 218 cm, one way back 14 cm. 1 379 against 1 372 m2 |
| relief-60 7 | block:7d6wndak91cjz (one half of a back lane's); district:ct75hnzcd5p4t | -101502, 20396 | the same: 515 cm, the end (-102466, 19344); sliver 120 cm, back 102 cm at (-101842, 21313). 277 against 273 m2 |
| relief-3000 16 | block:ezksbcgcq1m47, a court of 1.2 ha; district:44fa02qrhetph | -55801, -20995 | all edges lie within 31 cm (farthest at (-40823, -51562)); the harness reports 416 cm. The outline touches itself, so I take it for the harness's pairing of loops (`compareBoundaries`), not for a wrong block; not proved |
| relief-3000 coarse 100 | one district refused | see towns.tsv | S9 refuses the district; 28 blocks without an S9 block, two edges unread |
Beside these: `kerb`, `corridorUnion` and `bandUnion` have no caller left in a stage of M0 after the switch but the old ladder behind the commit rung (0 uses in 33 cities). bench/test/fusion/hausdorff.test.ts holds `driftMaxCm` to 73.5 cm; that sentence comes back with S23.

## A seam for the managing seat: bars.diff
Two bars print a fail that is ruled a pass. bench/src/bentcut-ng/{verdicts,index}.ts (M0-b-05): phase b's rounded corners are compared with the reference's share over the recorded faces, each cut once (the faces are nested: 807 records of 239 cuts, 111 rounded, 0.464), not with the row of every street (0.538; J857). bench/src/fusion-ng/stats.ts (M0-c-07): T share and dead ends are reported at M0 (Q272). Tried: five seeds pass. Three test sentences go with it: bentcut-ng/phase-b.test.ts:317, fusion-ng/phase-a.test.ts:80 and :98.
