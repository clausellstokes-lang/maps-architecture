# Subject E: the last stage lies along the roads (child FR, 2026-12-23)

> With the rings of Q293 and the last strength (30 flat towns): 97 % (93 to 98) of the ribbon land within 100 m of a gate road, 28.9 ha built (28.0 to 29.7) of 30, 2 new roads a town, none short. A town with one wall gets its ribbon as well. The tables below are of the form before.

Ruled in by the managing session, 07:00Z. Entries: `spec-M0-c-04-S10.json` (the land) and `spec-M0-e-04-S8.json` (no strip round it). Trial code: `ribbon.diff` against 0164e91a, F's form in it. Picture: `ribbons.png` (flat 1 and river 9 with their districts and streets).

## 1. What was wrong
The design gives the last, unwalled stage a ratio of 4: the town reaches four times as far along a road as across open ground. The cell stands in regimes.json and nobody read it. All stages grew by the first stage's 1.3, so the last 30 ha lay round the wall as a collar about 55 m wide.

## 2. What it looks like now (F's form, CITY)

| | collar (flat 1; D's form) | ribbons: flat 1, 3, 7, 101 | river 2, 9, 101 | relief-60 4 | 200 m hill 3 | relief-3000 15 |
|---|---|---|---|---|---|---|
| the stage's land within 100 m of a gate road | 0.51 | 0.95-0.97 | 0.95-0.98 | 0.97 | 0.87 | 0.94 |
| how far out along a road, m, median | 130 | 412 | 432 | 418 | 338 | 72 |
| width 50 m from the wall, and 150 m | 229, - | 143, 130 | 163, 126 | 153, 134 | 84, 119 | 23, 155 |
| built land of 30 ha | 21.9 | 27.0-29.3 | 28.8-29.1 | 29.3 | 29.1 | 28.1 |
| side streets of the stage | 6 | 45-56 | 50-53 | 52 | 37 | 42 |
| new main roads | 7 | 3-5 | 3-4 | 4 | 2 | 0 |

No town of the eleven was refused, nor of six flat ones on the 240 ha frame. There the town fills the frame: 4.6 to 5.6 ha are left of 30, in two parts; the stage is capped and reported short, as today.

**The design's own bar** is 71 to 85 % of the extramural BUILDINGS within 100 m of a gate road. M0 has no buildings; of the last stage's blocks it is 99 to 100 % by area with this form. So the ribbon is a little purer than the reference. If wanted, a smaller `a` spreads it; not tried.

## 3. What the later steps make of it
- **S5c** grows short side streets off the gate road, about every 60 m, 45 to 56 in all. The design's row has no separation ('plots directly on the arterial'), so S5c takes the class's own. They serve the ground behind the first row of plots, which is up to 80 m deep near the gate. I would keep them.
- **S5d**: the shortfall stays under 0.02 ha; no top-up was called for. When one is, it must grow the ribbon and not the collar: the seam in the entry.
- **S6**: a ribbon is one district on each side of its road, mostly `sprawl`, `riverbank` where it lies on the river. S6 adds 50 m round the town's edge first; round a ribbon that makes 78 ha of 30 and a strip along the whole wall (seen on an earlier form, flat 1). Ruled out; without it 31 ha.
- **Slivers**: without the strip, scraps of a few square metres are left beside the wall and each became a district (8 on flat 1, 11 on river 9). The entry has a floor of 1 000 m²; the trial has not.
- **S8**: 182 and 172 blocks in the last stage (flat 1, river 9), median 1 560 and 1 570 m², short side 35 m; two thirds touch the gate road.
- **A ribbon at the river** ends at the bank unless its road has a bridge. **Two ribbons that meet** are one piece of land; no trouble seen.

## 4. The count of new roads
One main road for every 450 m of the stage's edge gave 24 for flat 1, because the ribbons' edge runs out and back. It is now read off the wall's edge: 12 to 13, of which 8 to 10 stand already.

## 5. Time and what I did not do
One more search over the lattice a town, a few tens of milliseconds, not read apart. METROPOLIS, TOWN and frames of 300 and 400 ha were not run. Whole towns with S6 and S8: two.

## 6. The design's sentences, drafted
**§4.4 S5a**, after "`T` is one field ...":
> An unwalled stage outside a wall does not take its land from `T` but from a field of its own: least cost outside the enclosure from the points where the standing main roads leave it, along those roads at 1/`a` of open ground, `a` its regime's row (ribbon 4). So it lies along the gate roads. `T` is not touched.

**§4.4 S5b**, after "one per `mainRoadSpacingM` of boundary (unwalled; 450 m at CITY)":
> , for a stage outside a wall the boundary of the stage before it

**§4.5 *Perimeter and margin band***, after the offset:
> A last stage that is a ribbon outside a wall is its own perimeter, with no offset; land parts of it under 1 000 m² stay open.
