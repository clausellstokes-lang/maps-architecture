# The walls of hill and river towns: what a new repair would change, and why no form keeps them (queue row Q246)

## What jumps
Two decisions follow the repair of a wall, and both turn on a centimetre (`enceinte/trace.ts`):
1. **Which repair is taken.** The repaired outline carries points about 25 cm apart. The self-touch test reads two sides as touching when they come within 26 cm, so where a side between them shrinks by a centimetre the good
   outline is called touching itself (`rungVerdict`: `self_touch`) and the second repair is taken instead: another wall, 5 to 17 m away. Seen in 10 of the 16 nudged repairs printed.
2. **Which points are thinned out.** `simplify` takes the smallest corner first, with no bound on how far the wall may leave its outline. On a repaired arc all corners are nearly alike, so a centimetre changes the order:
   the wall moves 3 to 8 m. (Its thinned line stands up to 9 m from its own outline.)

## The cure: two forms tried, none reaches the bar
Six hill towns; every point of today's repaired outline moved by 0 or 1 cm, two draws. The bar is: no wall moves by more than 35.6 cm.

| form | length of wall beyond 35.6 cm | beyond 5 m | largest | vertices |
|---|---|---|---|---|
| today | 26 to 32 % | 0.9 to 2.1 % | 16.7 m | |
| points nearer than 1 m merged before the test, thinning as today | 17 to 28 % | 0.2 to 0.4 % | 8.9 m | ± 1 % |
| the same, corners compared in coarse steps from a fixed corner | 1.7 to 4.3 % | 0 to 0.1 % | 6.2 m | − 1.3 to 0 % |
| the same, points kept at fixed marks of the town's boundary | **0.5 to 1.8 %** | 0 to 0.1 % | 6.9 m | − 0.8 to 0 % |

Both forms make a wall far steadier, and both still jump by metres at a few places. The band, the gates and the number of sharp corners held in all of them. In 9 of 36 repairs the merged outline was still refused; I did not find
out why. Both forms are themselves another wall than today's (27 to 65 % of its length beyond 35.6 cm), so they too need the owner's yes. I stopped after two forms, as told.

## What the exact repair would change
Today's code against the strips and the repair cut exactly, each road's corridor listed once in both, whole walls compared every 50 cm:

```
relief-3000       25 towns 50 walls | moved over 35.6 cm in 24 towns | share of length over 35.6 cm 26.7 %, 1 m 13.7 %, 5 m 1.0 % | largest 16.7 m | length -0.25 % area -0.18 % vertices -0.2 % sharp 148 -> 150
relief-60         25 towns 50 walls | moved over 35.6 cm in 10 towns | share of length over 35.6 cm 9.9 %, 1 m 6.0 %, 5 m 0.8 % | largest 19.3 m | length +0.05 % area -0.02 % vertices -0.3 % sharp 87 -> 89
fusion            8 towns 16 walls | moved over 35.6 cm in 0 towns | share of length over 35.6 cm 0.0 %, 1 m 0.0 %, 5 m 0.0 % | largest 0.0 m | length +0.00 % area -0.00 % vertices +0.0 % sharp 10 -> 10
fusion CITY       1 towns 2 walls | moved over 35.6 cm in 0 towns | share of length over 35.6 cm 0.0 %, 1 m 0.0 %, 5 m 0.0 % | largest 0.0 m | length +0.00 % area -0.00 % vertices +0.0 % sharp 4 -> 4
integrated        8 towns 16 walls | moved over 35.6 cm in 0 towns | share of length over 35.6 cm 0.0 %, 1 m 0.0 %, 5 m 0.0 % | largest 0.0 m | length +0.00 % area -0.00 % vertices +0.0 % sharp 10 -> 10
integrated CITY   1 towns 2 walls | moved over 35.6 cm in 0 towns | share of length over 35.6 cm 0.0 %, 1 m 0.0 %, 5 m 0.0 % | largest 0.0 m | length -0.00 % area -0.00 % vertices +0.0 % sharp 1 -> 1
relief-3000       7 towns 14 walls | moved over 35.6 cm in 5 towns | share of length over 35.6 cm 17.4 %, 1 m 9.3 %, 5 m 1.0 % | largest 15.2 m | length -0.17 % area -0.19 % vertices +1.6 % sharp 40 -> 40
relief-60         8 towns 16 walls | moved over 35.6 cm in 3 towns | share of length over 35.6 cm 8.1 %, 1 m 4.5 %, 5 m 0.3 % | largest 10.9 m | length +0.04 % area -0.05 % vertices +0.9 % sharp 26 -> 26
relief-60 CITY    1 towns 2 walls | moved over 35.6 cm in 0 towns | share of length over 35.6 cm 0.0 %, 1 m 0.0 %, 5 m 0.0 % | largest 0.3 m | length +0.00 % area +0.00 % vertices +0.0 % sharp 6 -> 6
river             8 towns 16 walls | moved over 35.6 cm in 4 towns | share of length over 35.6 cm 9.3 %, 1 m 5.6 %, 5 m 0.9 % | largest 16.4 m | length -0.07 % area -0.09 % vertices +0.3 % sharp 29 -> 29
fusion            40 towns 80 walls | moved over 35.6 cm in 0 towns | share of length over 35.6 cm 0.0 %, 1 m 0.0 %, 5 m 0.0 % | largest 0.0 m | length -0.00 % area +0.00 % vertices -0.0 % sharp 51 -> 51
river             40 towns 80 walls | moved over 35.6 cm in 13 towns | share of length over 35.6 cm 6.5 %, 1 m 3.5 %, 5 m 0.2 % | largest 13.2 m | length +0.02 % area -0.03 % vertices +0.2 % sharp 143 -> 143
```

So the walls of flat towns do not move. Neither do those of the one hill town measured at CITY (relief-60 seed 2, 0.3 m at most); seed 1 at CITY was not compared. In hill towns a tenth to a quarter of the wall's length moves by more than 35.6 cm and about one hundredth by more than 5 m. Length, enclosed area, number of corners and sharp corners stay within
a quarter of one per cent, 1.6 % for the corners. Gates stand where they stood in the six towns below.

**What it would save at CITY** (S3's wall and S5a together, against the form with the exact strips; medians of README's table): fusion 3 0.05 s, integrated 4 none measurable, relief-60 seed 2 3.18 s, relief-60 seed 1 7.15 s.

`measured/wall-six-towns.json`: walls, setback lines, gates and main roads of six towns in both forms, in cm: relief-3000 17 and 31, relief-60 25, relief-60 34 (the worst mover, 19.3 m), river 5, fusion 3.
