p='/home/user/maps-architecture/plat/packages/layout/test/siting/course.test.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("it('flat CITY 2, 6, 13, 32 and 33: beyond","it('flat CITY 57, 65, 149, 237 and 298: beyond")
r("""    for (const seed of [2, 6, 13, 32, 33]) {
""","""    // With the walls a town's key draws (Q293) few courses as solved run on beside the edge: these are the first five of 298 towns.
    for (const seed of [57, 65, 149, 237, 298]) {
""")
r("""      const [u, v] = [nodes[g.routeIndex], nodes[g.routeIndex - 1]];
      // Straight""","""      const [u, v] = [nodes[g.routeIndex], nodes[g.routeIndex - 1]];
      const was = s.solvedRoutes[ordinal].nodes.slice(0, leaves(s, s.solvedRoutes[ordinal]) + 1).slice(-5);
      expect(was.slice(1).map((w, k) => direction(s.lattice, was[k], w))).toContain(d);
      // Straight""")
open(p,'w').write(s)
