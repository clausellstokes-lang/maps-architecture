exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
D='packages/layout/test/infill/fabric/'
sub(D+'holes.test.ts',[
(''' * a deep spine is cut exactly for each back-lane / through-alley block, which two L1 faces hold; a block refused its
 * spine keeps a court in one face; no deep spine is ever a slit.
''',''' * a deep spine is cut exactly for each back-lane / through-alley block, which two L1 faces hold; a block refused its
 * spine keeps rear plots in one face; no deep spine is ever a slit.
'''),
('''// its block, so a slit is refused before the kernel: the block keeps a court (W_DEEP_SPINE_REFUSED, its 'deep' rung
''','''// its block, so a slit is refused before the kernel: the block keeps rear plots (W_DEEP_SPINE_REFUSED, its 'deep' rung
'''),
("toMatchObject({ depthClass: 'deep', interior: 'court' });","toMatchObject({ depthClass: 'deep', interior: 'rear_plots' });"),
("describe('a deep block whose spine runs onto a hole tries the spine offset clear of it before the court (notes N-21; C-0426)'","describe('a deep block whose spine runs onto a hole tries the spine offset clear of it before it keeps rear plots (notes N-21; C-0426)'"),
('''  // A 120 × 48 m land with a 6 × 2 m hole at its centre (prosperity 0.3, seed 1): the block's back lane through its
  // centre runs onto the hole (refused 'slit' before this round, the block kept a court); offset 4 m clear of the hole it
  // halves the block with both children above the floor.
  it('the 120 × 48 m land with a 6 × 2 m hole: the offset back lane cuts, two faces with a seed each, the hole in one, no slit, no court', { timeout: 120_000 }, () => {
    const f = deepHoled(12_000, 4_800, 600, 1, 200);
''','''  // A 120 × 59 m land with a 6 × 2 m hole at its centre (prosperity 0.3, seed 12, the first at which it draws a back lane): the
  // lane through its centre runs onto the hole (refused 'slit' before N-21's round); offset 4 m clear of the hole it halves the
  // block with both children above the floor.
  it('the 120 × 59 m land with a 6 × 2 m hole: the offset back lane cuts, two faces with a seed each, the hole in one, no slit, no block without its lane', { timeout: 120_000 }, () => {
    const f = deepHoled(12_000, 5_900, 600, 12, 200);
'''),
("    const spined = out.blocks.filter((b) => b.interior === 'back_lane' || b.interior === 'through_alley');\n    expect(spined).toHaveLength(1);\n    expect(rep.rungs","    const spined = out.blocks.filter((b) => b.interior === 'back_lane');\n    expect(spined).toHaveLength(1);\n    expect(out.blocks).toHaveLength(1);\n    expect(rep.rungs"),
("x > 5_700 - hw && x < 6_300 + hw && y > 2_300 - hw && y < 2_500 + hw","x > 5_700 - hw && x < 6_300 + hw && y > 2_850 - hw && y < 3_050 + hw"),
])
sub(D+'partSeeds.test.ts',[
('''  // A 99 × 41 m face with a notch 4 m wide and 14 m deep in its north side, walled by a lane: its back lane runs just
  // under the notch, whose lane's band and the spine's then meet and part the north child's kerb.
  const RING = [P(0, 0), P(9_933, 0), P(9_933, 3_493), P(6_680, 3_691), P(6_680, 2_318), P(6_280, 2_318), P(6_280, 3_715), P(0, 4_098)];

''','''  // A 99 × 55 m face with a notch 4 m wide and 20 m deep in its north side, walled by a lane: its back lane runs just
  // under the notch, whose lane's band and the spine's then meet and part the north child's kerb.
  const RING = [P(0, 0), P(9_933, 0), P(9_933, 4_716), P(6_680, 4_983), P(6_680, 2_979), P(6_280, 2_979), P(6_280, 5_015), P(0, 5_532)];
  const run = (points: readonly LatticePoint[], seed: number) => {
    const f = fixture(60_000, [{ id: 'way:db', cls: 'lane', widthCm: 300, points, closed: true }], [{ seeds: [P(3_000, 2_000)], prosperity: 0.3, density: 0.5 }], { seed });
    return { f, out: runFixture(f) };
  };

  it('the face the case was first met on, 41 m deep, is too shallow for a back lane at the depths of today: an alley across it, a seed in each half', { timeout: 300_000 }, () => {
    const { out } = run([P(0, 0), P(9_933, 0), P(9_933, 3_493), P(6_680, 3_691), P(6_680, 2_318), P(6_280, 2_318), P(6_280, 3_715), P(0, 4_098)], 263);
    expect(out.infill.report.refused).toEqual([]);
    expect([out.blocks.map((b) => b.interior), out.lanes.map((l) => l.class), out.infill.blockFaces[0].seeds.length]).toEqual([['through_alley'], ['alley'], 2]);
  });

'''),
('''    const f = fixture(60_000, [{ id: 'way:db', cls: 'lane', widthCm: 300, points: RING, closed: true }], [{ seeds: [P(3_000, 2_000)], prosperity: 0.3, density: 0.5 }], { seed: 263 });
    const out = runFixture(f);
''','''    const { f, out } = run(RING, 12);
'''),
])
sub(D+'splitSeeds.test.ts',[
("  for (const seed of [4, 24]) {\n    it(`fixture seed ${String(seed)}: the face splits;","  for (const [seed, interior] of [[4, 'through_alley'], [24, 'back_lane']] as const) {\n    it(`fixture seed ${String(seed)}: the face splits;"),
("      const t = target[0];\n      // Both parts","      const t = target[0];\n      expect(out.blocks.find((b) => b.id === t.block.block)?.interior).toBe(interior);\n      // Both parts"),
])
