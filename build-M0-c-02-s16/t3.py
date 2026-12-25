f='/home/user/maps-architecture/plat/packages/layout/test/enceinte/banks.test.ts'
s=open(f).read()
a="describe('through S1 to S3: commit.ts hands"
s=s.replace(a,"""describe('F-WALL\\'s rung reads the same rule', () => {
  it('a boundary with a slot in one side and a lake 100 m deep across another: the union is taken, and goes round the lake', () => {
    const lake = Array.from({ length: 24 }, (_v, j) => {
      const a = ((j + 0.5) * Math.PI) / 12;
      return P(Math.round(30000 + 10000 * Math.cos(a)), Math.round(10000 * Math.sin(a)));
    });
    const i = input(bentSlot(), [], { waters: [{ body: 'lake:1', ring: lake }] });
    const t = traced(smallSite(2), i, P(30000, 0), [WEST]);
    expect(t.words).toBe('ok');
    expect(t.report?.rungs).toEqual([{ rung: 'union_simplify', cause: 'self_touch', radiusCm: 0, held: true }]);
    expect(t.report?.departureCm).toBeGreaterThan(9000);
    expect(t.line.length).toBeLessThan(60);
  });
});

"""+a)
s=s.replace("import { depthOf, edgesWith,","import { bentSlot, edgesWith,")
open(f,'w').write(s)
