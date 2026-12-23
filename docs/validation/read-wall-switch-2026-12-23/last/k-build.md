# LINES 1 to 3 of M0-c-04 S10 built from the text alone (child GH, 2026-12-23)

Run with the share outside drawn from [0.05, 0.25], before J884 widened it to 0.30.

`k-build.diff`: on 2d9b3dad with seams-7 and seams-4b. Written before FR's tree was opened. The tree has neither M0-c-01 S9 to S11 nor M0-c-04 S9: the edges are today's, the outward courses are S3's (`S4Output.outward` does not exist yet), the ground is even but for slope.

| town | ha asked outside | r | ha by rank | bare | largest | within 100 m of a road, equal / drawn |
|---|---|---|---|---|---|---|
| flat 1 | 31 | 0.6 | 13 7.8 4.4 3.1 1.6 1 0 0 | 2 | 0.42 | 1 / 0.89 | 
| flat 2 | 66 | 0.434 | 37.3 16.6 7.3 3.4 1.5 0 0 0 | 3 | 0.56 | 0.92 / 0.65 | 
| flat 3 | 68.7 | 0.561 | 31.1 17.6 9.6 5.8 2.7 1.7 0 0 | 2 | 0.45 | 0.91 / 0.71 | 
| flat 4 | 43.4 | 0.413 | 25.7 11.4 4.3 2 0 0 0 0 | 4 | 0.59 | 1 / 0.72 | 
| flat 5 | 69.3 | 0.601 | 28.4 16.8 10.3 6.1 3.8 2.4 1.5 0 | 1 | 0.41 | 0.9 / 0.74 | 
| flat 6 | 60.8 | 0.659 | 22.2 13.6 9.7 6 3.8 2.5 1.6 1.2 | 0 | 0.37 | 0.93 / 0.8 | 
| flat 7 | 30.3 | 0.531 | 15 8 4 2.1 1.1 0 0 0 | 3 | 0.50 | 1 / 0.85 | 
| flat 8 | 37.7 | 0.654 | 13.4 9.1 6.2 4 2.6 1.6 0.9 0 | 1 | 0.35 | 1 / 0.9 | 
| flat 9 | 42.4 | 0.504 | 21.7 10.9 5.5 2.9 1.3 0 0 0 | 3 | 0.51 | 1 / 0.78 | 
| flat 10 | 50.6 | 0.604 | 20.1 12.7 7.2 4.4 3.2 1.8 1.1 0 | 1 | 0.40 | 0.98 / 0.81 | 
| river 1 | 31 | 0.6 | 12.7 7.6 4.9 3 1.7 1 0 0 | 2 | 0.41 | 1 / 0.91 | 
| river 2 | 66 | 0.434 | 37.2 16.3 7.7 3.4 1.5 0 0 0 | 3 | 0.56 | 0.91 / 0.66 | 
| river 3 | 68.7 | 0.561 | 31.2 17.5 10 5.3 3 1.6 0 0 | 2 | 0.45 | 0.91 / 0.71 | 
| river 4 | 43.4 | 0.413 | 25.7 11 4.7 2 0 0 0 0 | 4 | 0.59 | 1 / 0.73 | 
| river 5 | 69.3 | 0.601 | 27.4 17.9 10.6 6.1 3.7 2.1 1.5 0 | 1 | 0.40 | 0.91 / 0.74 | 
| relief60 1 | refused at S5 with and without the weights, S5:E_SELF_INTERSECT | | | | | |
| relief60 2 | 66 | 0.434 | 38.2 15.9 6.9 3.6 1.5 0 0 0 | 3 | 0.58 | 0.92 / 0.66 | 
| relief60 3 | 68.7 | 0.561 | 31.6 17.4 10 5.2 2.7 1.7 0 0 | 2 | 0.46 | 0.9 / 0.76 | 
| relief60 4 | 43.4 | 0.413 | 25.5 11.1 4.7 2.1 0 0 0 0 | 4 | 0.59 | 1 / 0.73 | 
| relief60 5 | 69.3 | 0.601 | 27.8 16.8 10.3 6.6 3.8 2.4 1.6 0 | 1 | 0.40 | 0.9 / 0.74 | 

- On all 19 towns that build, the walls, gates, roads and side streets of the earlier stages are the same with equal and with drawn weights, no road is short or unserved, and the land is the asked one to a cell.
- flat 3: eight roads, two bare, the largest 0.45: LINE 3's pin holds here too.
- LINE 1's 0.9 holds with equal weights on flat 1 to 10 (0.90 to 1.00; 0.90 on flat 5, 0.91 on 3: thin where much stands outside).
- relief-60 1 is refused on this tree before the ribbon is reached.

Pins built (test/growth/s5ab/weights.test.ts): four roads, eight roads, under 1 ha, equal weights, old before later, one road more, over 64. Mutants run: the weight for its root, the later roads among the old, the floor against more land, no stretch: all four die. The four-road pin itself is red as it was worded (the last road 2.33 ha for 2), see k-c04-s10.json.

**FR's tree against mine.** Same draw, same ranks, same floor, same search. Differences: FR divides past the checked division; gives a shared source to the road earlier in the list and leaves a road without a source of its own out of the ranks (I had taken the first in rank: the text allows both); has no rule for decks no road takes; keeps no order for ties.

**Not run.** FR's tree itself; LINE 1's pins on a made river, bridges, two roads 200 m apart, `a` = 1; the four mutants that need a whole run (T in the top-up, the picks' stream, the number read by rank, the weights on the start values); M0-e-04 S9 was read against stage.ts, seeds.ts and grow.ts, not built.
