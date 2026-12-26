import re
p='/home/user/maps-architecture/plat/packages/layout/test/backbone/outward.test.ts'
s=open(p,encoding='utf-8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
i=s.index("  /** Twenty nodes straight in to the east side"); j=s.index("  it('frameEnds: from a road cut more than a step and a half")
c=s[i:j]
def q(a,b,n=1):
    global c
    assert c.count(a)==n,(c.count(a),a); c=c.replace(a,b)
q("30_000) ), ..." if False else "P(x - (20 - i) * STEP, 30_000)","P(x - (20 - i) * STEP, 10_000)")
q("P(x, 30_000 + (i + 1) * STEP)","P(x, 10_000 + (i + 1) * STEP)")
q("last(37_500)","last(17_500)",2); q("last(37_501)","last(17_501)",2)
q("[P(95_500, 10_000), P(96_000, 10_000), P(96_000, 30_000 + dry * STEP - 1250), P(95_500, 30_000 + dry * STEP - 1250)]","[P(95_500, 5000), P(96_000, 5000), P(96_000, 10_000 + dry * STEP - 1250), P(95_500, 10_000 + dry * STEP - 1250)]")
q("[[P(95_500, 10_000), P(96_000, 10_000), P(96_000, 34_000), P(95_500, 34_000)], [P(95_500, 36_500), P(96_000, 36_500), P(96_000, 46_000), P(95_500, 46_000)]]","[[P(95_500, 5000), P(96_000, 5000), P(96_000, 14_000), P(95_500, 14_000)], [P(95_500, 16_500), P(96_000, 16_500), P(96_000, 26_000), P(95_500, 26_000)]]")
q("[[P(98_000, 10_000), P(98_500, 10_000), P(98_500, 56_000), P(98_000, 56_000)]]","[[P(98_000, 5000), P(98_500, 5000), P(98_500, 36_000), P(98_000, 36_000)]]")
s=s[:i]+c+s[j:]
i=s.index("  it('a cut that would fall in the middle of a bridge moves on to its far bank'"); j=s.index("  /** A town through S1, S3 and S4 alone. */")
s=s[:i]+"""  it('a cut that would fall in the middle of a bridge moves on to its far bank', { timeout: 60_000 }, () => {
    // A river 65 m wide along the east side, the land beyond it 45 m, a ditch 3 m wide down that land 17 m from the frame. The bridge stands where a node lies on it within 60 m of the frame: there
    // the road comes to the edge, and on the far bank it runs on along the frame, no rim node on its way and the ditch before every one (c-03 S12).
    const [X0, X1] = [89_000, 95_500];
    const plain = buildLattice(smallSite(2, undefined, LEVEL), siteCosts(smallSite(2, undefined, LEVEL)));
    const over = [...plain.points.keys()].filter((i) => plain.points[i].x >= 94_000 && plain.points[i].x < X1 - 1000 && plain.points[i].y > 0);
    const y = plain.points[over.reduce((a, b) => (plain.points[b].y < plain.points[a].y ? b : a))].y;
    const deck: Site0 = { id: 'bridge:0', a: P(X0, y), b: P(X1, y) };
    const site = smallSite(2, { faces: [riverRing(X0, X1, -100_000, 100_000), riverRing(98_000, 98_300, -100_000, 100_000)], decks: [deck] }, waysWith('through', 'minRadiusM', 1, LEVEL));
    const { k } = kernelFor(site);
    const c = commitS3Slice(s3Slice(site, { requestedBearingsCdeg: [9000] }), k);
    if (!c.ok) throw new Error('S3 refused');
    const s = c.value.slice;
    const { points, rim } = s.lattice;
    const rg = routeGraph(s.lattice);
    const g = s.gates.reduce((a, b) => (a.at.x >= b.at.x ? a : b));
    const nodes = s.routes.find((q) => q.ordinal === g.ordinal)?.nodes ?? [];
    const at = g.routeIndex + 1 + WAY_SPAN_NODES;
    const mask = Uint8Array.from(s.levelSet.selected, (v, i) => (v === 1 || rim[i] === 1 ? 0 : 1));
    for (const n of nodes.slice(g.routeIndex + 1, at)) mask[n] = 0;
    // Over the bridge and south along the far bank to the node nearest to 200 m on.
    const bank = [...points.keys()].filter((i) => mask[i] === 1 && points[i].x > X1 && points[i].x < 98_000);
    const to = bank.reduce((a, b) => (Math.abs(points[b].y - y + 20_000) < Math.abs(points[a].y - y + 20_000) ? b : a));
    const own = solve(rg, [nodes[at]], [to], { class: 'through', mask });
    if (!own.ok) throw new Error('the case has no road over the bridge');
    const [span] = crossingsOf(rg, own.nodes);
    const made: S3Slice = { ...s, routes: s.routes.map((q) => (q.ordinal === g.ordinal ? { ...q, nodes: [...nodes.slice(0, at), ...own.nodes] } : q)) };
    // `toEdge` itself leaves it on the bridge, between its two banks.
    const cut = toEdge([...nodes.slice(g.routeIndex + 1, at), ...own.nodes], s.lattice, WAY_SPAN_NODES);
    const left = own.nodes.indexOf(cut[cut.length - 1]);
    expect(left).toBeGreaterThan(span.before);
    expect(left).toBeLessThan(span.after);
    const r = routesFromSlice(made, c.value, rg);
    const id = `gate:${String(g.ordinal)}/out`;
    expect(r.unserved).toEqual([]);
    expect(r.outward.find((x) => x.ordinal === g.ordinal)?.nodes.at(-1)).toBe(own.nodes[span.after]);
    const part = r.routes.find((q) => q.id === id);
    expect(part?.spans.map((x) => x.bridge)).toEqual([deck.id]);
    // The ditch lies before it: it ends at its node.
    expect(part?.points.at(-1)).toEqual({ at: points[own.nodes[span.after]], pin: 'frame' });
  });

"""+s[j:]
open(p,'w',encoding='utf-8').write(s)
p='/home/user/maps-architecture/plat/packages/layout/test/backbone/meet.test.ts'
s=open(p,encoding='utf-8').read()
i=s.index("  it('toEdge: cut at a rim node with water before the frame"); j=s.index("  const s4Of = (bp: BaseBlueprint")
s=s[:i]+"""  it('toEdge: cut at a rim node with water before the frame the road goes on to the next of its nodes at the edge that is dry, however far on (c-03 S12: the ninth too)', () => {
    const cutOf = (wet: number, on: number, turn = 97_500, keep = WAY_SPAN_NODES): number => {
      const pts: LatticePoint[] = [...Array.from({ length: 21 }, (_v, i) => P(97_500 - (20 - i) * 2500, 30_000)), ...Array.from({ length: on }, (_v, i) => P(turn, 30_000 + (i + 1) * 2500))];
      const pool = [P(98_000, 25_000), P(99_500, 25_000), P(99_500, 30_000 + wet * 2500 - 1250), P(98_000, 30_000 + wet * 2500 - 1250)];
      const lattice = { points: pts, rim: Uint8Array.from(pts, (p, i) => (i >= 20 && p.x === 97_500 ? 1 : 0)), frame: { minX: 0, minY: 0, maxX: 100_000, maxY: 100_000 }, spacingCm: 2500, costs: { water: { faces: [pool] } } } as unknown as Lattice;
      return toEdge(pts.map((_p, i) => i), lattice, keep).length;
    };
    expect(cutOf(0, 5)).toBe(21);
    expect(cutOf(1, 5)).toBe(22);
    expect(cutOf(5, 5)).toBe(26);
    // The road ends before it is dry: at its first rim node.
    expect(cutOf(6, 5)).toBe(21);
    // Dry, but three steps from the frame.
    expect(cutOf(1, 5, 92_500)).toBe(21);
    // The eighth node on is taken, and the ninth.
    expect(cutOf(7, 12)).toBe(28);
    expect(cutOf(8, 12)).toBe(29);
    expect(cutOf(9, 12)).toBe(30);
"""+s[s.index("    // Straight on along its last edge it comes to the frame on dry ground, though its foot there is wet: no node more."):j]+s[j:]
open(p,'w',encoding='utf-8').write(s)
