D='/home/user/maps-architecture/plat/packages/layout/test/siting/'
class F:
    def __init__(s,n): s.p=D+n; s.t=open(s.p).read()
    def r(s,a,b):
        assert s.t.count(a)==1,(s.p,s.t.count(a),a[:90]); s.t=s.t.replace(a,b)
    def w(s): open(s.p,'w').write(s.t)
f=F('picks.test.ts')
f.r("""    // The river at x 250–290 m, its deck at y 50 m: seed 4's second route leaves the stage on the deck edge from the west
    // bank's last node into the water, its gate (242.03 m, 65.46 m) on land, west of the shore. NO-SHIFT: such a gate
    // was pinned by the trace before the rule, and stands (C-0397).
    const x0 = 25_000;""","""    // The river at x 80–120 m, which the town's one wall crosses (C-0800), its decks at y 0 and -320 m: seed 15's first route leaves the
    // stage on the deck edge from the west bank's last node into the water, its gate (73.40 m, -323.88 m) on land, west of the shore.
    // NO-SHIFT: such a gate was pinned by the trace before the rule, and stands (C-0397).
    const x0 = 8_000;""")
f.r("const water = { faces: [band], decks: [{ id: 'bridge:0', a: P(x0, 5_000), b: P(x0 + 4_000, 5_000) }] };\n    const s = s3Slice(smallSite(4, { water, tables: EVEN }), { requestedN: 3 });",
    "const water = { faces: [band], decks: [0, -32_000].map((y, i) => ({ id: `bridge:${String(i)}`, a: P(x0, y), b: P(x0 + 4_000, y) })) };\n    const s = s3Slice(smallSite(15, { water, tables: EVEN, rings: { walls: 1 } }), { requestedN: 3 });\n    expect(s.report.river?.rivers).toEqual([{ widthM: 40, role: 'crossed' }]);")
f.r("(q) => q.ordinal === 1);\n    expect(g?.at).toEqual(P(24_203, 6_546));","(q) => q.ordinal === 0);\n    expect(g?.at).toEqual(P(7_340, -32_388));")
f.r("""  // The second layout's stage spans the river along its deck: as (5) solves it, one route leaves the stage at the far
  // bridgehead, the midpoint of the deck's last water node and the east bank (C-0204 (2)) — a gate in the river, which""","""  // The second layout's stage spans the river along two decks: as (5) solves it, one route leaves the stage at the far
  // bridgehead of the southern one, between the deck's last water node and the east bank (C-0204 (2)) — a gate in the river, which""")
f.r("  const layouts: readonly { seed: number; x0: number; deckY: number; bridgehead: boolean }[] = [","  const layouts: readonly { seed: number; x0: number; deckY: number; second?: number; bridgehead: boolean }[] = [")
f.r("{ seed: 3, x0: 20_000, deckY: 0, bridgehead: true },","{ seed: 8, x0: 8_000, deckY: -30_000, second: 0, bridgehead: true },")
f.r("  for (const { seed, x0, deckY, bridgehead } of layouts) {","  for (const { seed, x0, deckY, second, bridgehead } of layouts) {")
f.r("deck at y ${String(deckY / 100)} m: no pick","${second === undefined ? 'deck' : `decks at y ${String(second / 100)} m and`} at y ${String(deckY / 100)} m: no pick")
f.r("      const water = { faces: [band], decks: [{ id: 'bridge:0', a: P(x0, deckY), b: P(x0 + 4_000, deckY) }] };\n      // One wall","      const water = { faces: [band], decks: [deckY, ...(second === undefined ? [] : [second])].map((y, i) => ({ id: `bridge:${String(i)}`, a: P(x0, y), b: P(x0 + 4_000, y) })) };\n      // One wall")
f.w()
f=F('wide.test.ts')
f.r("""    const s = s3Slice(smallSite(3));
    const L = unlaid(s);
    const pick = s.picks[0] as GatePick;""","""    // The first of the small sites, two looked at, whose first road has more than five of them.
    const s = s3Slice(smallSite(2));
    const L = unlaid(s);
    const pick = s.picks[0] as GatePick;""")
f.r("    const seen = { moved: 0, shared: 0, edge: 0 };\n    for (const s of [s3Slice(smallSite(1)), s3Slice(smallSite(12)),","    const seen = { moved: 0, shared: 0, edge: 0, rim: 0 };\n    // Of the small sites 41 is the first at which two roads pass a middle node by other steps.\n    for (const s of [s3Slice(smallSite(1)), s3Slice(smallSite(41)),")
f.r("          else may.set(v, [nodes[i - 1], nodes[i + 1]]);","          else if ([0, 1, 2, 3, 4, 5].some((d) => L.adjacency[6 * v + d] === -1)) seen.rim += 1;\n          else may.set(v, [nodes[i - 1], nodes[i + 1]]);")
f.r("beside the edge, and where a triangle would get too small'","beside the edge, at the map\\'s rim, and where a triangle would get too small'")
f.r("    expect(seen.edge).toBeGreaterThan(3);","    expect(seen.edge).toBeGreaterThan(3);\n    expect(seen.rim).toBeGreaterThan(0);")
f.w()
f=F('selection.test.ts')
f.r("s3Slice(smallSite(21, { water: {","s3Slice(smallSite(21, { rings: { walls: 1 }, water: {")
f.r("s3Slice(smallSite(4, { frameAreaHa: 900, walledHa: 30, water","s3Slice(smallSite(1, { frameAreaHa: 900, walledHa: 30, water")
f.r("    // The check of round S9's town (its F2), on level ground with no land on it: 60 m of river 150 m east of the plaza, one bridge.","    // As the check of round S9 had it (its F2), on level ground with no land on it: 60 m of river 150 m east of the plaza, one bridge; the\n    // first town of five looked at with more than five nodes of water the two rules part on.")
f.w()
f=F('levelset.test.ts')
f.r("    const s = s3Slice(smallSite(21, { water }), { requestedN: 3 });\n    const L = s.lattice;\n    const set = s.levelSet;\n    let wet = 0;","    // One wall about 40 ha: with fewer the town holds no real piece of land beyond the river and stops at it (C-0800).\n    const s = s3Slice(smallSite(21, { water, walledHa: 40, rings: { walls: 1 } }), { requestedN: 3 });\n    expect(s.report.river?.rivers).toEqual([{ widthM: 40, role: 'crossed' }]);\n    const L = s.lattice;\n    const set = s.levelSet;\n    let wet = 0;")
f.w()
f=F('moved-gates.test.ts')
f.r("for (const list of [points.slice(1)","expect(points).toHaveLength(6);\n    for (const list of [points.slice(1)")
f.r("points for 7 gates`","points for 6 gates`")
f.w()
f=F('radius.test.ts')
f.r("  const s = s3Slice(tilted(flatFixture(9, { tables: EVEN }), 0.2, 0.05));\n\n","  // The first of the flat towns, eight looked at, where on this plane one road alone is re-routed.\n  const s = s3Slice(tilted(flatFixture(8, { tables: EVEN }), 0.2, 0.05));\n\n")
f.w()
f=F('fwall.test.ts')
f.r("took their own radius (C-0603): of seeds 1 – 24 on one tilt of three, six reroute a route.","took their own radius (C-0603) and again when the towns drew their walls (Q293): of seeds 1 – 24 on this tilt five reroute a route and\n// have no other rung, 8, 10, 11, 15 and 16.")
f.r("bends one route of seed 7 back into the stage beyond its gate.\n    const s = s3Slice(onPlane(7));","bends one route of seed 8 back into the stage beyond its gate.\n    const s = s3Slice(onPlane(8));")
f.r("for (const seed of [7, 10, 19]) {","for (const seed of [8, 10, 11]) {")
f.w()
f=F('gates.test.ts')
a=f.t.index('  it("F-WORK (C-0085): a route whose search reaches')
h,t=f.t[:a],f.t[a:]
t=t.replace("    const s = sliceOf(1);\n","    // The first of the flat towns, four looked at, with no way out that steps back onto the way in: such a one is searched twice, and the\n    // nodes of both searches count against the one limit (C-0249).\n    const s = sliceOf(4);\n",1)
x="    expect(gateRoutes(tree, s.picks, { nodeLimit: most + 1 }).unserved).toEqual([]);"
assert t.count(x)==1
t=t.replace(x,"""    for (const [i, p] of s.picks.entries()) {
      const inward = new Set(s.solvedRoutes[i].nodes.slice(0, s.solvedRoutes[i].pickAt));
      expect(leastCourse(L, [p.node], targets, () => 0)?.nodes.some((v) => inward.has(v))).toBe(false);
    }
"""+x)
f.t=h+t
f.w()
