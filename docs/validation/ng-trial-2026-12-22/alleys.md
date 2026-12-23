# The alley's line: forms A and B against the plain step 3/4 (2026-12-23, probe only)
Nine CITY towns: integrated 1 to 4, fusion 1 to 3, river 1, relief-3000 1. Table: measured/forms.md. Picture: measured/alleys-integrated-4.png.
- plain: the shipped code with the 3/4 depths; a refused spine counted as rear plots.
- A: an alley's line runs through the centre of the block's box first, then through the inscribed circle's centre; refused: rear plots.
- B: A, and a back lane refused for `width` tries A's two lines as an alley, where the band row's alley share is above 0 (as probed: everywhere but the
  far end of `rich`, because the shares are interpolated along the prosperity value).

## The line for M0-b-03 (form B; for form A leave out rule 2)
PLACE: `makeBlock` in packages/layout/src/infill/bentCutFabric.ts, the list `lines` of the spine's tries; `interiorSpine` in deepInterior.ts gives the direction.
RULE 1: for `through_alley` the tries are, in this order, the minor axis through the box's centre (only when that point lies inside the outer kerb), then
today's line through the inscribed circle's centre. RULE 2: a `back_lane` whose last try is refused for `width` takes rule 1's tries as an alley, once; when one
stands the block records `through_alley`, reach `open`. No draw is added. Refused at the end: the ruled `rear_plots`.
PINS: (1) a block whose inscribed circle sits off centre: the alley stands through the box's centre, where today's line is refused for `width`; (2) a block whose box
centre lies outside the kerb takes today's line; (3) a back lane refused for `width` becomes an alley, and one refused for `landing` does not; (4) the alley share
0: no exchange; (5) both halves hold the class floor; (6) S8 against S9 on fusion 3, block:6mjf803rra6sz's place: no drift beyond the bound.
MUTANTS: the order of the two lines turned round; the inside test dropped; the exchange for any cause; the exchange tried twice; the record left `back_lane`;
the width left a lane's; the share's test dropped.
DECLARED SHIFT: new alleys, the junctions on the streets they meet, and through the portals and landings the later cuts beside them.
