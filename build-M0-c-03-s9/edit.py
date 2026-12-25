f='/home/user/maps-architecture/plat/packages/layout/test/backbone/outward.test.ts'
s=open(f).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80])
    s=s.replace(a,b)
rep("""describe('a through-road that ends less than 1 m from""","""/** The record `outward` has one row for each outward part S4 handed on, in their order, and none for a part it gave up. */
function rowsAreRoads(name: string, r: Pick<S4Output, 'outward' | 'routes'>): void {
  expect(r.outward.map((x) => `gate:${String(x.ordinal)}/out`), name).toEqual(r.routes.filter((q) => q.part === 'outward').map((q) => q.id));
}

describe('a through-road that ends less than 1 m from""")
rep("""  /** The outward part of the gate whose road ends nearest the frame's east side, its last node put `short` cm inside that side and `north` cm north of the node before it; `faces` the water the parts are read against. */
  function eastRoad(short: number, faces: readonly (readonly LatticePoint[])[] = [], north = 0): { points: S4Output['routes'][number]['points']; node: LatticePoint; before: LatticePoint; bearing: number; gate: XY; unserved: string[] } {
""","""  /** S4's routes with the gate whose road ends nearest the frame's east side, that road's last node put `short` cm inside that side and `north` cm north of the node before it; `faces` the water the parts are read against. */
  function eastTown(short: number, faces: readonly (readonly LatticePoint[])[] = [], north = 0): { r: ReturnType<typeof routesFromSlice>; node: LatticePoint; before: LatticePoint; gate: S3Slice['gates'][number] } {
""")
rep("""    const r = routesFromSlice(made, c.value, routeGraph(made.lattice));
    const part = r.routes.find((q) => q.id === `gate:${String(gate.ordinal)}/out`);
""","""    return { r: routesFromSlice(made, c.value, routeGraph(made.lattice)), node, before, gate };
  }

  /** The outward part of that gate. */
  function eastRoad(short: number, faces: readonly (readonly LatticePoint[])[] = [], north = 0): { points: S4Output['routes'][number]['points']; node: LatticePoint; before: LatticePoint; bearing: number; gate: XY; unserved: string[] } {
    const { r, node, before, gate } = eastTown(short, faces, north);
    const part = r.routes.find((q) => q.id === `gate:${String(gate.ordinal)}/out`);
""")
rep("""    expect(wet.points.slice(-2)).toEqual([{ at: dry.node }, { at: P(x1, dry.node.y), pin: 'frame' }]);
  });
""","""    expect(wet.points.slice(-2)).toEqual([{ at: dry.node }, { at: P(x1, dry.node.y), pin: 'frame' }]);
  });

  it('dry straight on, across water to the nearest side: it ends at the point straight on, as with no water (LINE 4)', { timeout: 60_000 }, () => {
    const dry = eastRoad(200, [], 2000);
    const x1 = dry.node.x + 200;
    const on = dry.points[dry.points.length - 1].at;
    // A pool of 10 cm half way to the foot, more than 10 cm below the way straight on.
    const pool = [P(x1 - 105, dry.node.y - 5), P(x1 - 95, dry.node.y - 5), P(x1 - 95, dry.node.y + 5), P(x1 - 105, dry.node.y + 5)];
    expect(segmentMeetsRing(pool, dry.node, P(x1, dry.node.y))).toBe(true);
    expect(segmentMeetsRing(pool, dry.node, on)).toBe(false);
    const wet = eastRoad(200, [pool], 2000);
    expect(wet.unserved).toEqual([]);
    expect(wet.points.slice(-2)).toEqual([{ at: dry.node }, { at: on, pin: 'frame' }]);
    expect(wet.points).toEqual(dry.points);
  });

  it('a road out given up for water has no row in the record `outward`; the other gates keep theirs', { timeout: 60_000 }, () => {
    const dry = eastTown(200);
    const id = `gate:${String(dry.gate.ordinal)}/out`;
    rowsAreRoads('dry', dry.r);
    expect(dry.r.unserved).toEqual([]);
    expect(dry.r.outward.map((x) => x.ordinal)).toContain(dry.gate.ordinal);
    expect(dry.r.outward.length).toBeGreaterThan(1);
    // A pool of 10 cm on the middle of the road's own last edge.
    const [x, y] = [Math.round((dry.before.x + dry.node.x) / 2), dry.node.y];
    const wet = eastTown(200, [[P(x - 5, y - 5), P(x + 5, y - 5), P(x + 5, y + 5), P(x - 5, y + 5)]]).r;
    expect(wet.rungs).toEqual([...dry.r.rungs, { route: id, rung: 'unserved', held: true, why: 'water' }]);
    expect(wet.unserved).toEqual([id]);
    expect(wet.routes).toEqual(dry.r.routes.filter((q) => q.id !== id));
    expect(wet.outward).toEqual(dry.r.outward.filter((q) => q.ordinal !== dry.gate.ordinal));
    rowsAreRoads('wet', wet);
  });
""")
rep("""    expect(r.s4.outward.map((x) => x.ordinal)).toEqual(r.slice.gates.map((g) => g.ordinal).sort((a, b) => a - b));
""","""    expect(r.s4.outward.map((x) => x.ordinal)).toEqual(r.slice.gates.map((g) => g.ordinal).sort((a, b) => a - b));
    rowsAreRoads('kept as given', r.s4);
""")
rep("""    expect(s4.report.unserved).toEqual([]);
    const again =""","""    expect(s4.report.unserved).toEqual([]);
    rowsAreRoads('river 9', s4);
    const again =""")
rep("""  /** Every road out ends on the frame's line, or at a node whose way to the nearest side is water; none""","""  /** Every road out ends on the frame's line, or at a node from which every way to it is water; none""")
rep("""    const inset = (p: XY): number => Math.min(p.x - x0, x1 - p.x, p.y - y0, y1 - p.y);
    let cut = 0;
""","""    const inset = (p: XY): number => Math.min(p.x - x0, x1 - p.x, p.y - y0, y1 - p.y);
    rowsAreRoads(name, s4);
    let cut = 0;
""")
rep("""        const foot = [P(x0, end.y), P(x1, end.y), P(end.x, y0), P(end.x, y1)].reduce((a, b) => (Math.hypot(b.x - end.x, b.y - end.y) < Math.hypot(a.x - end.x, a.y - end.y) ? b : a));
        expect(slice.lattice.costs.water.faces.some((f) => segmentMeetsRing(f, end, foot)), id).toBe(true);
""","""        const places = frameEnds(before, end, slice.site.frameRing, slice.lattice.spacingCm);
        expect(places.length, id).toBeGreaterThan(0);
        for (const e of places) expect(slice.lattice.costs.water.faces.some((f) => segmentMeetsRing(f, end, e.at)), `${id} at ${key(e.at)}`).toBe(true);
""")
rep("""  for (const [name, of] of [
    ['flat', (seed""","""  // The road of gate:5 comes to the edge dry straight on (26.2 m), with water before the nearest side.
  it('river CITY 10: every road out ends on the map border, one of them straight on where the nearest side is across water', { timeout: 120_000 }, () => {
    const { s4, slice } = town(RIVER_BLUEPRINT, 10);
    readEnds('river 10', s4, slice);
    const [x0, y0, x1, y1] = boxOf(slice.site.frameRing);
    let live = 0;
    for (const q of s4.routes.filter((x) => x.part === 'outward')) {
      const [prev, node, end] = q.points.slice(-3).map((p) => p.at);
      expect(Math.min(end.x - x0, x1 - end.x, end.y - y0, y1 - end.y), q.id).toBe(0);
      const places = frameEnds(prev, node, slice.site.frameRing, slice.lattice.spacingCm);
      const wet = places.map((e) => slice.lattice.costs.water.faces.some((f) => segmentMeetsRing(f, node, e.at)));
      if (places.length === 2 && key(places[0].at) === key(end) && !wet[0] && wet[1]) live += 1;
    }
    expect(live).toBeGreaterThan(0);
  });

  for (const [name, of] of [
    ['flat', (seed""")
open(f,'w').write(s)
