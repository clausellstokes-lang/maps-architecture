p='/home/user/maps-architecture/plat/packages/layout/test/siting/course.test.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("""  // The seeds at which a course as solved comes within 40 m of another leg of itself.
  for (const [grade, seeds] of [[0.3, [2, 10]], [0.6, [1, 4, 6, 10, 12]]] as const) {""",
"""  // Towns with the walls their own key draws (Q293): at every seed of these cones the courses as solved come within 40 m of other
  // legs of themselves, and of 24 looked at at each grade these are the first, 10 and 12 beside them, whose streets all turn back
  // over 30 times as solved and whose legs all part. At the seeds left out a leg or two stays near, which is counted (below).
  for (const [grade, seeds] of [[0.3, [3, 10]], [0.6, [5, 6, 7, 10, 12]]] as const) {""")
r("""    for (const [grade, seed] of [[1, 6], [2, 5], [2, 8]] as const) {
      const s = on(grade, seed);
      lawful(s);
      expect(s.report.nearCm).toEqual([0, 0, 0]);
    }""","""    // The first seeds of 24 at each grade at which no price leaves a leg near.
    for (const [grade, seed] of [[1, 7], [2, 5], [2, 7]] as const) {
      const s = on(grade, seed);
      for (const r of s.solvedRoutes) expect(bends(s.lattice, r.nodes).near).toBeGreaterThan(NEAR_CM);
      lawful(s);
      expect(s.gates).toHaveLength(s.n);
      expect(s.report.nearCm).toEqual(s.gates.map(() => 0));
    }""")
r("""    const s = s3Slice(tilted(flatFixture(9, { tables: EVEN }), 0.2, 0.05));""","""    // The first of the flat towns, eight looked at, where on this plane one road alone is re-routed.
    const s = s3Slice(tilted(flatFixture(8, { tables: EVEN }), 0.2, 0.05));""")
r("""    const s = on(0.3, 3);
    expect(s.report.meetAgain).toBe(meetAgain(s.routes));""","""    const s = on(0.3, 1);
    // Two of its streets share nodes inside the wall and nodes in the land.
    const both = (side: number): boolean => s.routes[1].nodes.some((v) => s.levelSet.selected[v] === side && s.routes[0].nodes.includes(v));
    expect([both(1), both(0)]).toEqual([true, true]);
    expect(s.report.meetAgain).toBe(meetAgain(s.routes));""")
r("""  // What a street pays beside the town's edge, saves on another street and turns at is read here to the node.
""","""  // What a street pays beside the town's edge, saves on another street and turns at is read here to the node. Recorded on the towns
  // with the walls their key draws (Q293; ledger row L-1202): with two walls and a growth of 1.6 each has the digest of round S11.
""")
for a,b in [('b97d73e814379b79','942ffb861477a69a'),('c26681de23437517','d8007f27e7dc9428'),('dad8020af1ef4b3f','62db440e3c99c7f2')]: r(a,b)
r("""  it('flat CITY 50 and 53: the street inside""","""  it('flat CITY 2 and 4: the street inside""")
r("""    for (const [seed, ordinal] of [[50, 2], [53, 1]]) {""","""    // The first two of the flat towns at which a street goes its gate's way again within four steps, and a node of that way stands
    // beside the boundary; four looked at.
    for (const [seed, ordinal] of [[2, 4], [4, 5]]) {""")
open(p,'w').write(s)
