import sys
f=sys.argv[1]+'/packages/layout/test/districts/ribbon.test.ts'
s=open(f).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:100])
    s=s.replace(a,b)
i=s.index("    // across passing edges too: 100 m to the one of 10 ha"); j=s.index("  it('inside the wall nothing is bounded'")
s=s[:i]+"""    // across passing edges too: 450 m to the one of 10 ha above it, 100 to the one of 6 on its right
    const a = rectArena([0, 450, 1050], [0, 100, 323], () => 'secondary', [{ i: 1, j: 1, owner: 'plaza:0' }]);
    const g = graphOf(a);
    const seeds = [cell(a, g, 0, 1), cell(a, g, 0, 0), cell(a, g, 1, 0)].map((c, i) => seedAt(i, c));
    for (const out of [true, false]) {
      const r = grow(seeds, { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [5 * HA, 9 * HA], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: 0, count: 2, ...(out ? { apart: () => true, apartScrapWidthCm: 0 } : {}) });
      expect(r.merges.map((m) => [m.from, m.into, m.sharedCm, m.by]), String(out)).toEqual([out ? [1, 2, 10_000, undefined] : [1, 0, 45_000, undefined]]);
    }
  });

"""+s[j:]
sub("never across water, the wall’s line or the frame: the other","never across water, the wall’s line or the perimeter: the other")
sub("['bank', 'shore', 'wall', 'wall_gate', 'border', 'margin']","['bank', 'shore', 'wall', 'wall_gate', 'district_bound']")
sub("[{ role: o.role, entity: 'line:0' }]","[{ role: o.role, entity: o.role === 'district_bound' ? 'none' : 'line:0' }]")
sub("`role` lays another line on the boundary with the wider of the two.","`role` lays another line on the boundary with the wider of the two\n   * (`district_bound` with the perimeter's entity in `graphOf`, 'none').")
open(f,'w').write(s)
