# Two looks at the quarters (step 2/3, the town's own bands; reading and two towns' numbers, no new form)
**(b) No squalid or poor quarter, and almost no rich one. Not rounding.** The town's cuts are taken over the raster CELLS of its land
(layout/src/fields/pass1.ts:548, `cutPoints(values, shares, land)`), but a quarter is put into a band by the MEAN over its faces (layout/src/pipeline/base.ts:820,
`districtValue`). A mean lies further in than the cells it is taken from, so no quarter reaches the outer bands.
- integrated 1: cuts 0.200, 0.220, 0.296, 0.428, 0.590; the 31 quarters lie from 0.261 to 0.550. Poor ends at 0.220, rich begins at 0.590.
- integrated 4: cuts 0.185, 0.197, 0.306, 0.418, 0.612; the 30 quarters lie from 0.223 to 0.534.
- `rich` shows that it is no rounding: its share is 10.9 %, about three quarters a town, and these two towns have none.
§4.5 wants the share of BUILT LAND in each band to equal the band's share. For anything read a cell or a block at a time that can hold; for a whole quarter it does not.
**(a) Modest and comfortable stand nearly level. Not the floor and not few blocks: the same narrowing.** The modest quarters lie close under their upper cut, the lower
comfortable ones close above it, so their stop ranges hardly differ. Low end e_lo of the block-depth range, in metres, quarter by quarter:
- integrated 1: modest 44.2 to 46.5 (nine quarters), comfortable 46.6 to 55.2 (sixteen), prosperous 56.4 to 62.5 (six).
- integrated 4: modest 37.2, 42.2, then 45.6 to 47.3 (seven), comfortable 47.5 to 53.5 (sixteen), prosperous 55.8 to 61.5 (seven).
The 45 m floor of the walled rings decides e_lo in one quarter of the three towns looked at (integrated 2, 51 blocks); on integrated 1 and 4 in none.
