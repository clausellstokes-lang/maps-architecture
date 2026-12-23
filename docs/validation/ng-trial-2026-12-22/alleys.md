# The alley's line: forms A, B and H against the plain step 3/4 (2026-12-23, probe only)
Nine CITY towns: integrated 1 to 4, fusion 1 to 3, river 1, relief-3000 1. Table: measured/forms.md. Picture: measured/alleys-integrated-4.png.
- plain: the shipped code with the 3/4 depths; a refused spine counted as rear plots.
- A: an alley's line runs through the centre of the block's box first, then through the inscribed circle's centre; refused: rear plots.
- B: A, and a back lane refused for `width` tries A's two lines as an alley, where the band row's alley share is above 0 (as probed: everywhere but the
  far end of `rich`, because the shares are interpolated along the prosperity value).

- H: the held form, ruled (Q270): B with the exchange only in squalid, poor, modest and comfortable.

## The line for M0-b-03 S11 (form H as ruled)
PLACE: `makeBlock` in packages/layout/src/infill/bentCutFabric.ts, the list `lines` of the spine's tries; `interiorSpine` in deepInterior.ts gives the direction.
RULE 1, the alley's line. For `through_alley` the tries are, in this order: the minor axis through the box's centre (only when that point lies inside the
outer kerb), then today's line through the inscribed circle's centre.
RULE 2, the exchange. A `back_lane` whose last try is refused for `width` takes rule 1's tries as an alley, once, where the district's flag allows it. When one
stands the block records `through_alley`, reach `open`. No draw is added.
THE FLAG: a cell of its own, `interior.laneFallsToAlley`, on every band row: squalid, poor, modest and comfortable true; prosperous and rich false. A district
between two bands takes the flag of the band whose row weighs more in its interpolation (the nearer band centre), a tie the poorer one. **(Withdrawn 2026-12-23: section 4.5 has one law for a discrete cell, `discreteCell`: the quarter's own band, so the switch is at the cut 0.674 and not at 0.6195. In twenty towns 892 of 18 431 blocks lie between the two. The probe ran with the nearer centre.)** No band name stands
in the code. At the default cuts the edge lies at prosperity 0.6195, midway between the centres of comfortable (0.4565) and prosperous (0.7825).
Not calibratable. The cell is new, so M0-s-02's hand-over law and census must admit it.
RULE 3, refused at the end: `rear_plots`, by the earlier ruling.
RULE 4, ITS OWN REPAIR, the landing beside a wider street's end. A spine is refused for `landing`, before the kernel, when one of its ends would come to lie on
one side of a corner whose street's band reaches across it: a way W on the face's boundary, wider than the way landed on, whose own end lies within W's half-width plus
the spine's half-width of the landing. The next try of rule 1 or 2 follows.
 The case: fusion 3, form B, block:6mjf803rra6sz. The alley lands at (-7030, 11043), 54 cm from (-7084, 11039), where a secondary street (way:67, 6 m wide) joins and
 runs on 2.9 m to its end at (-6794, 11094). Its round end, radius 3 m, stands in the kerb S8 stopped on. After the cut the eastern half has no edge of that
 street, so its kerb is read without the round end and grows by up to 118 cm (a sliver of 123 cm; the bound is 73.5).
 Built in the probe (tools/step.patch, `besideRoundEnd`): the landing is measured against both ends of every wider street that bounds the face. The count is in measured/forms.md. The shipped code can meet the same case: its spines land by the same rule. None of the nine plain towns has it.
 Shown on the case itself: form B on fusion 3 with rule 4 refuses this one landing, the next line stands (194 alleys, as before) and the disagreement is gone (1 -> 0).
 In form H the nine towns refuse 16 landings by it; fusion 3 refuses none, because the block of the case lies in a quarter that no longer exchanges.
PINS: (1) a block whose inscribed circle sits off centre: the alley stands through the box's centre, where today's line is refused for `width`; (2) a block whose box
centre lies outside the kerb takes today's line; (3) a back lane refused for `width` becomes an alley, one refused for `landing` does not; (4) the flag's edge: the cell is read by
`discreteCell`, the quarter's own band (4.5), so the exchange happens below the cut 0.674 between comfortable and prosperous and not from it on (belongs to M0-b-03 S13, which adds the cell); (5) both halves hold the
class floor; (6) the corner of rule 4 drawn by hand: refused for `landing`, the next line stands, and the stop kerb and the working kerb agree within the bound.
MUTANTS: the order of the two lines turned round; the inside test dropped; the exchange for any cause; the exchange tried twice; the flag ignored; the cell read by
interpolation (S13); the record left `back_lane`; the width left a lane's; rule 4 dropped; rule 4 reading the landed way's width in place of W's.
DECLARED SHIFT: new alleys, the junctions on the streets they meet, and through the portals and landings the later cuts beside them.
