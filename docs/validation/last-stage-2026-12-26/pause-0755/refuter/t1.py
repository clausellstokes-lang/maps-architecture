p='/home/user/maps-architecture/plat/packages/layout/test/backbone/outward.test.ts'
s=open(p,encoding='utf-8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""// LINE 4: a road that has come to the map's edge leaves the map there; it neither runs on along the border nor stops on a wet bank
// where dry ground leads to the edge.
""","""// LINE 4: a road that has come to the map's edge leaves the map there; it neither runs on along the border nor stops on a wet bank
// where dry ground leads to the edge. c-03 S12 (Q392): its way at the edge is at most 75 m long, and it goes out at a slant.
""")
# made road: the node before may be moved too
r("""  /** S4's routes with the gate whose road ends nearest the frame's east side, that road's last node put `short` cm inside that side and `north` cm north of the node before it; `faces` the water the parts are read against. */
  function eastTown(short: number, faces: readonly (readonly LatticePoint[])[] = [], north = 0): {""","""  /**
   * S4's routes with the gate whose road ends nearest the frame's east side, that road's last node put `short` cm inside that side and `north` cm north of the node before it; `faces` the water the parts are read against.
   * `row`: the node before is put so many cm inside that side.
   */
  function eastTown(short: number, faces: readonly (readonly LatticePoint[])[] = [], north = 0, row?: number): {""")
r("""    const before = s.lattice.points[nodes[nodes.length - 2]];
    const node = P(x1 - short, before.y + north);
    const made: S3Slice = { ...s, lattice: { ...s.lattice, points: s.lattice.points.map((p, i) => (i === last ? node : p)),""","""    const own = s.lattice.points[nodes[nodes.length - 2]];
    const before = row === undefined ? own : P(x1 - row, own.y);
    const node = P(x1 - short, before.y + north);
    const made: S3Slice = { ...s, lattice: { ...s.lattice, points: s.lattice.points.map((p, i) => (i === last ? node : i === nodes[nodes.length - 2] ? before : p)),""")
r("""  function eastRoad(short: number, faces: readonly (readonly LatticePoint[])[] = [], north = 0): {""","""  function eastRoad(short: number, faces: readonly (readonly LatticePoint[])[] = [], north = 0, row?: number): {""")
r("const { r, node, before, gate } = eastTown(short, faces, north);","const { r, node, before, gate } = eastTown(short, faces, north, row);")
r("""  it('a road out given up for water has no row in the record""","""  it('50 m inside, on an edge at 27 degrees to that side: at 30 degrees to it; across water on that way alone, the foot (c-03 S12)', { timeout: 60_000 }, () => {
    const dry = eastRoad(5000, [], 2200, 6100);
    const x1 = dry.node.x + 5000;
    expect(dry.points.slice(-3)).toEqual([{ at: dry.before }, { at: dry.node }, { at: P(x1, dry.node.y + 8500), pin: 'frame' }]);
    // A pool of 10 cm half way to that place, then one there and one half way to the foot.
    const pool = (y: number): LatticePoint[] => [P(x1 - 2505, y - 5), P(x1 - 2495, y - 5), P(x1 - 2495, y + 5), P(x1 - 2505, y + 5)];
    const wet = eastRoad(5000, [pool(dry.node.y + 4250)], 2200, 6100);
    expect(wet.unserved).toEqual([]);
    expect(wet.points.slice(-2)).toEqual([{ at: dry.node }, { at: P(x1, dry.node.y), pin: 'frame' }]);
    expect(eastRoad(5000, [pool(dry.node.y)], 2200, 6100).points).toEqual(dry.points);
    expect(eastRoad(5000, [pool(dry.node.y + 4250), pool(dry.node.y)], 2200, 6100).points.at(-1)).toEqual({ at: dry.node, pin: 'frame' });
  });

  it('a road out given up for water has no row in the record""")
# frameEnds case of S7
r("""    // Each of the four sides may be the nearest.
    expect(frameEnds(P(2000, 5000), P(2000, 5001), FRAME, 100)).toEqual([{ at: P(0, 5001), beyond: true }]);
    expect(frameEnds(P(5000, 2000), P(5001, 2000), FRAME, 100)).toEqual([{ at: P(5001, 0), beyond: true }]);
    expect(frameEnds(P(5000, 8000), P(5001, 8000), FRAME, 100)).toEqual([{ at: P(5001, 10_000), beyond: true }]);
""","""    // Each of the four sides may be the nearest, one step away.
    expect(frameEnds(P(2000, 5000), P(2000, 5001), FRAME, 2000)).toEqual([{ at: P(0, 5001), beyond: true }]);
    expect(frameEnds(P(5000, 2000), P(5001, 2000), FRAME, 2000)).toEqual([{ at: P(5001, 0), beyond: true }]);
    expect(frameEnds(P(5000, 8000), P(5001, 8000), FRAME, 2000)).toEqual([{ at: P(5001, 10_000), beyond: true }]);
""")
a=s.index("  /** A course on a made lattice (frame 1 000 m square, step 25 m)")
b=s.index("  it('rimByGround: a node with dry ground before the frame goes before a nearer one without;")
s=s[:a]+open('/tmp/claude-0/s/594938299155/scratchpad/cases.ts').read()+s[b:]
r("""  /** Every road out ends on the frame's line, or at a node from which every way to it is water; none has a last piece over 60 m; the record's course is the road's. The courses cut short of S3's. */""","""  /**
   * Every road out ends on the frame's line, or at a node from which every way to it is water; its last piece is at most 60 m long, or, from a node more than a step and a half
   * inside (c-03 S12), at most twice as long as the frame is far there: 121 m; the record's course is the road's. The courses cut short of S3's.
   */""")
r("""      expect(Math.hypot(end.x - before.x, end.y - before.y), id).toBeLessThanOrEqual(6000);
""","""      expect(Math.hypot(end.x - before.x, end.y - before.y), id).toBeLessThanOrEqual(inset(before) > 3750 ? Math.min(12_100, 2 * inset(before) + 100) : 6000);
""")
r("""  it('flat CITY 61: no last piece of a road out is longer than 60 m (4 097 m on the way of gate:1 before)',""","""  it('flat CITY 61: no last piece of a road out is longer than 121 m (4 097 m on the way of gate:1 before c-03 S7)',""")
open(p,'w',encoding='utf-8').write(s)
