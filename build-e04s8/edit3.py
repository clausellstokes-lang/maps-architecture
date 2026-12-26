f='/home/user/maps-architecture/plat/packages/layout/test/districts/ribbon.test.ts'
s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
r('[1550, 500], [1440, 720]]','[1550, 520], [1440, 720]]')
r('''.toBeCloseTo(1975, 0);''','''.toBeCloseTo(1977.5, 0);''')
r('''    // 19.7 m wide with the lane's two sides counted, 37 m without''','''    // 19.8 m wide with the lane's two sides counted, 37 m without''')
r('''    const face = cell(a, g, 0, 2) === 0 ? 1 : g.faces.findIndex((f) => f.owner === null && f.side !== 'margin');
''','''    const face = claimableOf(g).indexOf(true);
''')
r('''expect(insidePoly(t.walls[0].line, { x: P(0, 0).x + centre(t, d.seed.face).x, y: centre(t, d.seed.face).y })).toBe(true);''','''expect(insidePoly(t.walls[0].line, centre(t, d.seed.face))).toBe(true);''')
r('''stands as a district of its own; round no ribbon the strip takes it\'''','''stands as a district of its own\'''')
r('''  it('two districts that meet across such a part alone''','''  it('a ribbon the river crosses gives its two banks to two districts', () => {
    const t = madeTown(THREE);
    layChain(t.k, [P(112_000, 40_000), P(112_000, 60_000)], [{ role: 'bank', entity: 'water:river:0' }]);
    const run: Run = { ...t, out: s6Run(t.input) };
    expect(sides(run).outside.length).toBe(4);
    const [near, far] = [at(run, 1060, 480), at(run, 1200, 480)];
    expect(near).not.toBe(far);
    // on each bank the two sides of the road are one
    expect([at(run, 1060, 520), at(run, 1200, 520)]).toEqual([near, far]);
  });

  it('two districts that meet across such a part alone''')
open(f,'w').write(s)
