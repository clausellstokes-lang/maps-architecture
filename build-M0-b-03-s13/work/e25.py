exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
sub('packages/testkit/src/ladders/fixtures.ts',[
("(measured 2026-10-27: 18 cuts, 19 blocks)","(measured 2026-12-25 at the depths of M0-s-02 S2: 12 cuts and one spine, 13 blocks)"),
('''a yard 124 m × 68 m (its outer ring, then its holes) holding two
 * reserved pads, 94 m × 21 m each, with a passage 10 m wide between them. No generated town is read.''','''a yard 174 m × 95 m (its outer ring, then its holes) holding two
 * reserved pads, 132 m × 29 m each, with a passage 14 m wide between them. No generated town is read. The shape is the yard of
 * C-0269 made 1.4 times as large, for M0-s-02 S2's plot depths raise (d)'s area bound (M0-b-03, hardening round S13).'''),
("from 60 cm below that cut upward: the foot slides","from 84 cm below that cut upward: the foot slides"),
("The yard is 1.06 × (d)'s area bound","The yard's outer ring is 1.16 × (d)'s area bound"),
(''' * draws (47 seeds of 100 at best), so the pads were drawn to refuse it by shape. Measured 2026-12-23 on S8's Stage
 * object at seeds 1 to 40, all alike: (a) refused at attempts 0, 1 and 2, (b) refused, (c) refused at the midpoint and
 * at slides 1 and 2, cut at slide 3, both children blocks. On a copy of the ladder's walk at seeds 1 to 2 000: 1 989
 * alike, (a) cutting in a turned frame at the other 11. At seed 1 without the pads (a) cuts the yard at attempt 0, and
 * with the east side straight (c) cuts it at the midpoint.''',''' * draws (47 seeds of 100 at best), so the pads were drawn to refuse it by shape. Measured 2026-12-25 on S8's Stage
 * object at seeds 1 to 400: at 376, the first 40 among them, (a) refused at attempts 0, 1 and 2, (b) refused, (c) refused at the
 * midpoint and at slides 1 and 2, cut at slide 3; at the other 24 a turned frame slits the yard. At seed 1 both children are blocks;
 * without the pads (a) cuts the yard at attempt 0, and with the east side straight (c) cuts it at the midpoint.'''),
('''F-CUT's concave #106 at seed 1, 2.08 × e_hi² — above the bound —, whose every
 * rung before (c) and every straight foot of (c)'s slide are refused (measured 2026-10-27 on the tree after M0-b-03's
 * round S7, C-0426's squared ends): it must be cut by (c), never a court.''','''F-CUT's concave #1920 at seed 1, 3.92 × e_hi² — above the bound —, whose every
 * rung before (c) and every straight foot of (c)'s slide are refused (measured 2026-12-25 at the depths of M0-s-02 S2, where #106,
 * the face before it, lies under the bound): it must be cut by (c), never a court.'''),
("ABOVE_BOUND_FACE = 106;","ABOVE_BOUND_FACE = 1920;"),
])
sub('packages/testkit/test/ladders/rungs-s8.test.ts',[
("a second\n// plain control, a hexagon (notes row 8).","a second\n// plain control, a hexagon (notes row 8). M0-b-03's round S13: the commit rung, by a refusal planted at the proof."),
("familyFace('curved', 4)","familyFace('curved', 3)"),
("familyFace('round-joined', 35)","familyFace('round-joined', 130)"),
("familyFace('round-joined', 25)","familyFace('curved', 5)"),
("F-CUT concave #106 (seed 1), 2.08 × e_hi²","F-CUT concave #1920 (seed 1), 3.92 × e_hi²"),
("    expect(rep.warnings).toEqual({ W_CUT_SLID: 3 });","    // (One of its blocks also refuses the deep-interior rule's spine, a warning of its own.)\n    expect(rep.warnings).toEqual({ W_CUT_SLID: 3, W_DEEP_SPINE_REFUSED: 1 });"),
("[['S8', { W_CUT_SLID: 3 }]]","[['S8', { W_CUT_SLID: 3, W_DEEP_SPINE_REFUSED: 1 }]]"),
('''  it('cut/antenna — the small''','''  it('cut/commit — the plain rectangle, the proof of its first plan refused at its first lane: the lane barred, the district planned again', { timeout: 120_000 }, () => {
    // The face of the barred lane cuts in its turned frame, which the reader counts as well.
    expect(fixture('cut/commit').run()).toEqual({ 'S8 F-CUT a@attempt>=1': 1, 'S8 F-CUT commit': 1 });
  });

  it('cut/antenna — the small'''),
("line('unresolved', 'block')], {","line('unresolved', 'block'), line('commit', 'cut', 1), line('commit', 'none', 2)], {"),
("'S8 F-CUT b': 1, 'S8 F-CUT d': 1, 'S8 F-CUT W_CUT_SLID': 5","'S8 F-CUT b': 1, 'S8 F-CUT d': 1, 'S8 F-CUT commit': 1, 'S8 F-CUT W_CUT_SLID': 5"),
])
