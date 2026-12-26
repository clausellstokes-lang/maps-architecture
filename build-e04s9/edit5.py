f='/home/user/maps-architecture/plat/packages/layout/test/districts/ribbon.test.ts'
s=open(f).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:100])
    s=s.replace(a,b)
sub("o: { deep?: number; role?: string; above?: Id } = {}","o: { deep?: number; role?: string; above?: Id; line?: 'setback' | 'wall' } = {}")
sub("{ role: 'setback', entity: 'enceinte:0' }]);\n    if (o.role","{ role: o.line ?? 'setback', entity: 'enceinte:0' }]);\n    if (o.role")
sub("bandCm2: [0.2 * HA, 1e15], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: c.scrapWidthCm","bandCm2: [0.35 * HA, 1e15], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: c.scrapWidthCm")
i=s.index("    const r = beside(60, { above: 'wall_strip:0-inner' });"); j=s.index("    // 30 m deep: 2 × 0.3 ha")
s=s[:i]+"""    // on its own side, and across the wall's line too
    for (const line of ['setback', 'wall'] as const) {
      const r = beside(60, { above: 'wall_strip:0-inner', line });
      expect([r.merges, r.scraps.map((x) => [x.strip, x.acrossWall])], line).toEqual([[], [['wall_strip:0-inner', line === 'wall']]]);
    }
"""+s[j:]
sub("    expect([wide.merges, wide.scraps]).toEqual([[], []]);","    expect([wide.merges, wide.scraps, wide.belowFloor]).toEqual([[], [], [2]]);")
open(f,'w').write(s)
