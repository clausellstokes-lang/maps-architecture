R='/home/user/maps-architecture/plat/packages/layout/'
def sub(f,pairs):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:80])
        s=s.replace(a,b)
    open(R+f,'w').write(s)
sub('test/districts/integration.test.ts',[
('''  it('river at seed 2 (900 ha, 30 ha walled): no''','''  it('river at seed 2 (900 ha, 30 ha walled in two walls): no'''),
('''areaHa: 900 }, walledHa: 30 };
    // seed 2:''','''areaHa: 900 }, walledHa: 30, rings: { walls: 2, growth: 1.6 } };
    // seed 2:'''),
])
sub('test/districts/walls.test.ts',[
('''        expect(ward.growthStage).toBe(t.growth.stages.filter((st) => st.wall !== null)[own].k);
''','''        // its stage: the first whose edge holds its seat's centroid (the wall runs up to 38 m beside that edge, so a seat just
        // outside the inner wall may still be the inner stage's)
        const c = g.faces.find((f) => f.face === seat)?.centroid as { x: number; y: number };
        expect(ward.growthStage).toBe(t.growth.stages.findIndex((st) => st.boundary !== null && insidePoly(st.boundary.set.outline, c)) + 1);
        expect(ward.growthStage).toBeLessThanOrEqual(t.growth.stages.filter((st) => st.wall !== null)[own].k);
'''),
])
