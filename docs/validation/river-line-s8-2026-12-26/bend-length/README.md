# Do the bends follow the river's width? The count, 2026-12-26

**In short: they do not, but another spacing hardly helps. 19 of 32 wide rivers have a middle bend of 7 to 12 widths today; the best form reaches 22 of 31. The bar was nine in ten. Recommended: no line.**

S1 alone, S7's and S8's prototypes laid. A half bend runs between two changes of the turning's side; one under 25 degrees joins its neighbours. A full bend's length is the straight way over two half bends. The radius is the way along the middle half of a half bend over the angle turned. Both are over the river's width at that place.

## The 240 river towns

73 rivers do not reach the map and 10 stand in the small frame. Of the other 157:

| width in the map's middle | rivers | middle full bend, widths | rivers whose middle bend is 7 to 12 | bends' radius 2 to 3 |
|---|---|---|---|---|
| under 25 m | 59 | 10.0 | 35 % (14 % under, 51 % over) | 15 % |
| 25 to 43 m | 86 | 8.3 | 49 % (20 % under, 31 % over) | 16 % |
| over 43 m | 12 | 6.1 | 5 of 10 (5 under) | 18 % |

About a quarter of all full bends hold a place where the ground's own line turns (a knot set early); they are longer in narrow rivers and as short in wide ones. "Ground" is my reading of the knots, not a proof.

## Trial 1: the form as ordered (spacing between 3.5 and 6 widths, width read on the descent line's flow)

174 of 240 rivers move, 41 of them between 25 and 43 m, because the flow before the trace gives another width than the drawn one (river 9: 11 m read, 26 m drawn). Of the wide rivers 5 of 11 lie inside, against 5 of 10. One river of the small frame loses the core.

## Trial 2: the river traced as today, its drawn width read, and traced again only outside 25 to 43 m

By its making no river of 25 to 43 m is traced again, and the first trace stands where the second does not fit. Wide rivers, with 238 more towns (river from 101, relief-60 from 61), 34 in all; a river with under two full bends on the map is left out:

| spacing | rivers | middle bend, widths | in 7 to 12 | under | over | radius 2 to 3 |
|---|---|---|---|---|---|---|
| 150 m, today | 32 | 7.5 | 19 | 11 | 2 | 19 % |
| 3.5 widths | 31 | 8.4 | 22 | 6 | 3 | 19 % |
| 4.75 widths | 30 | 9.7 | 14 | 5 | 11 | 16 % |
| 4.75 widths, sides strictly in turn | 32 | 8.0 | 22 | 9 | 1 | 19 % |
| 4 widths, sides strictly in turn | 32 | 7.7 | 18 | 13 | 1 | 26 % |

Narrow rivers (on the 240): at 4 to 5 widths of spacing, never under three cells, 43 to 51 % lie inside, against 35 %; all 59 move.

## Why the spacing does not decide it

* The side and the offset of each knot are drawn, so bends join and split: only a third of single bends lie inside the range at any spacing.
* On the 60 m relief every one of the six wide rivers there was measured on was re-traced, its spacing halved again and again until it fitted the ground; 2 of 6 lie inside before and after. On open ground 17 of 26 lie inside today, 20 of 25 at 3.5 widths.

A cure would be another way of drawing a bend (its length and radius drawn from the width, then laid on the ground), a new construction and no change of a number.

Not done, because the count did not pass: whole towns, S5's counts, S1's time, the picture, the sentence for the design. Tools: `bends.py`, `trial-form.patch` (throw-away switches in it), `wide.txt`.
