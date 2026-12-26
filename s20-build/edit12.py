f='/home/user/maps-architecture/plat/packages/layout/test/growth/s5ab/later-bank.test.ts'; s=open(f).read()
def r(x,y,n=1):
    global s
    assert s.count(x)==n,(s.count(x),x[:80]); s=s.replace(x,y)
i=s.index("/** T's road set after stage `s`"); j=s.index("\n",s.index("const withRoads"))
s=s[:i]+"""/** T's road set after the stages `s`: the gates' streets of the slice, the roads beyond them as S4 laid them (`growthStart`), and the ones the stages laid. */
const roadsOf = (g: GrowthState, ...s: readonly GrowthStage[]): { nodes: number[] }[] => [
  ...g.slice.gates.map((q) => ({ nodes: g.slice.routes.filter((r) => r.ordinal === q.ordinal).flatMap((r) => r.nodes.slice(0, q.routeIndex + 1)) })),
  ...[...g.outward, ...s.flatMap((x) => x.roads)].map((r) => ({ nodes: [...r.nodes] })),
];
/** The first place two fields differ at, or −1. */
const apart = (a: Float64Array, b: Float64Array): number => (a.length === b.length ? a.findIndex((v, i) => v !== b[i]) : 0);"""+s[j:]
r("    // Its roads are S3's, no other has been laid when stage 2 begins.\n    expect(b.source.T).toEqual(fieldT(view, slice.solvedRoutes, slice.field.a).T);","    // Its roads are those that stand when stage 2 begins.\n    expect(apart(b.source.T, fieldT(view, roadsOf(g), slice.field.a).T)).toBe(-1);")
r("    expect(g.field.T).toEqual(fieldT(slice.lattice, withRoads(g, s2), slice.field.a).T);","    expect(apart(g.field.T, fieldT(slice.lattice, roadsOf(g, s2), slice.field.a).T)).toBe(-1);")
r("    // T as it stood when the stage began, over every deck.\n    expect(b.source.T).toEqual(fieldT(g.slice.lattice, withRoads(g, g.stages[1]), g.slice.field.a).T);","    // Its land is taken by a field of its own over that ground (S15); T itself goes on over every deck, with this stage's roads.\n    expect([b.ribbon, b.source.lattice === lattice, b.source === g.field]).toEqual([true, true, false]);\n    expect(apart(g.field.T, fieldT(g.slice.lattice, roadsOf(g, g.stages[1], g.stages[2]), g.slice.field.a).T)).toBe(-1);")
open(f,'w').write(s)
