# How old towns' roads, outlines and quarters really looked (Q288, 2026-12-23)

The owner's wish of 07:18Z: roads shaped by the land and in part by defence, uneven rather than straight lines to the middle, poor and rich areas
apart; look at history and statistics. Three web readers (reasons and defence; measured shapes; rich and poor), then one more reader who opened every
source again and measured a second time with a program of its own. `study.json` holds everything they returned, the corrections among it: read a finding
there only together with its verdict (24 verdicts, seven of them corrections). `measure-first.py` and `measure-check.py` are the two programs
(`python3 <file> "<folder of the data set>"`); the data themselves are not kept here:
Altaweel, Hanson, Squitieri (2021), The structure, centrality, and scale of urban street networks: Cases from Pre-Industrial Afro-Eurasia,
Supplementary Material, University College London, https://doi.org/10.5522/04/15191601.v1 (CC BY 4.0). The measures are ours, not published results.

## 1 What bent the roads, in order of support
1. **Water.** Towns lay at crossings; roads were aimed again at a new bridge (Northampton, Stamford, Ludlow). One or two roads a town with an explained turn.
2. **Slope, crest, terrace, rock.** Strong in hills, next to nothing on flat land. A street and its neighbours bend together, in one smooth curve.
3. **Older tracks, field strips, property lines.** The main cause on flat land (our judgement; named towns, no share known). Slow shared curves over several blocks.
4. **Growth in stages, villages grown together.** Quarters with their own direction, a kink where they meet, a centre off the middle, a longer outline.
5. **Castle, wall, gate.** Real but at single spots: at Colchester the castle's bailey pushed the High Street aside and the London road was led to another gate.
   That streets were BUILT crooked to confuse an enemy is said by theorists only (Aristotle, Alberti); no building record was found.
6. **The founder's plan.** Most new towns of the 13th and 14th centuries were laid out roughly on a grid; written sources of the time prefer the straight street.
7. **Rich and poor.** No main road laid to keep them apart was found before Regent Street in London (1812). Wealth stood along the market and the main
   streets, cheap lanes just behind, often one richer side of town: houses and plots, not the course of roads.
8. **Chance** chooses which of these causes a town has; it is no cause of its own.

## 2 The figures to hold our towns against
Twenty grown and mixed old European towns; median, middle half in brackets. The centre is the junction nearest to all others, not the market.

| measure | grown and mixed | planted Welsh towns | Roman grids |
|---|---|---|---|
| main road, edge to centre, length over straight distance (most direct edge point in each of six directions, median of the six) | 1.13 (1.09 to 1.16; range 1.00 to 1.24); worst direction 1.25 | 1.01 | 1.10 |
| its largest distance from the chord, over the chord | 0.12 (0.10 to 0.14; range 0.03 to 0.18) | 0.04 | 0.09 |
| long through streets (at least 0.8 of the radius), length over chord | 1.12 (1.05 to 1.16) | 1.00 | 1.00 |
| between two neighbouring junctions | 1.04 (1.03 to 1.06) | | |
| T junctions among all junctions | 0.81 (0.79 to 0.85) | 0.75 | 0.25 |
| order of the street directions (1 a perfect grid, 0 none) | 0.26 (0.15 to 0.36) | 0.67 | 0.97 |
| roundness of the network's hull, 4 pi A over P squared | 0.85 (0.82 to 0.88) | | 0.87 |
| long side over short side of the hull's smallest rectangle | 1.44 (1.27 to 1.66; up to 2.1) | | 1.20 |
| centre off the middle, over the radius | 0.19 (0.13 to 0.26; up to 0.44) | | 0.15 |

Turning per 100 m (median about 17 degrees, middle half 13 to 33) hangs on the maps' scale: a loose check, never a bar.

## 3 What must not be said
- That medieval builders made streets crooked to confuse attackers, or laid main roads to part rich and poor; nor that it never happened: the search was limited.
- That straight main roads are wrong, or that grown towns are more direct than grids (or the reverse).
- That the outline's figures are the wall's, or the centre's the market's; that twenty towns stand for Europe (they are the towns of one open data set).
- Any share of planned and grown towns: no source opened gives one. About 40 % planned, 35 % mixed, 25 % grown is OUR GUESS for a later setting.
- That the ancients all wanted uneven walls: Vegetius (4.2) did, Vitruvius (1.5) wanted a round town without corners, its roads slanting up to the gates.

## 4 What follows for the engine (rulings of the managing seat, vetoable; ledger row J873)
- EVERY BEND HAS A CAUSE; no random wiggle, no general "defensive crookedness".
- INTO THE ONE CHANGE, if child FR's trial supports it: a cause on flat land. Two forms are tried on the lattice's edge cost, each with one strength cell and
  0 = today's bytes: a smooth random factor, and THE GRAIN OF THE LAND (a patchwork of field directions; along the grain costs less than across). Measured
  beside them with the definitions above: are our outlines too round and our centres too central, and which cell moves that.
- LATER: a road pushed aside by a castle, a slanted approach at a few gates (M1); wealth along the main streets, cheap lanes behind, one richer side (M2b);
  the town's origin (planned, mixed, grown) as a setting (M3b).
