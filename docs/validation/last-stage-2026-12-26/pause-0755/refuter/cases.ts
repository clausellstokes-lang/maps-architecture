  /** The sides of a made lattice in turn: a point as it is (the east side), and as it lies for the west, the north and the south side. */
  const TURNS: readonly ((p: XY) => LatticePoint)[] = [(p) => P(p.x, p.y), (p) => P(100_000 - p.x, p.y), (p) => P(p.y, p.x), (p) => P(p.y, 100_000 - p.x)];
  /**
   * What `toEdge` leaves of a course on a made lattice (frame 1 000 m square, step 25 m), its rim nodes by their indices, `faces` the water: how many nodes, the same on each of
   * the four sides, and what is left is left as it is by a second cut.
   */
  const cutOf = (points: readonly XY[], rims: (i: number) => boolean, keep = WAY_SPAN_NODES, faces: readonly (readonly XY[])[] = []): number => {
    const nodes = points.map((_p, i) => i);
    const lengths = TURNS.map((turn) => {
      const lattice = { points: points.map(turn), rim: Uint8Array.from(points, (_p, i) => (rims(i) ? 1 : 0)), frame: { minX: 0, minY: 0, maxX: 100_000, maxY: 100_000 }, spacingCm: STEP, costs: { water: { faces: faces.map((f) => f.map(turn)) } } } as unknown as Lattice;
      const left = toEdge(nodes, lattice, keep);
      expect(left).toEqual(nodes.slice(0, left.length));
      expect(toEdge(left, lattice, keep)).toEqual(left);
      return left.length;
    });
    expect(new Set(lengths).size).toBe(1);
    return lengths[0];
  };
  /** Twenty nodes straight in to the east side, then one `x` along (the 21st, index 20) and `on` nodes north from there. */
  const turning = (x: number, on: number): LatticePoint[] => [...Array.from({ length: 21 }, (_v, i) => P(x - (20 - i) * STEP, 30_000)), ...Array.from({ length: on }, (_v, i) => P(x, 30_000 + (i + 1) * STEP))];

  it('toEdge: a course ends at its first rim node, or, where its way there from its first node at the edge is longer than 75 m, at that node (c-03 S12)', () => {
    // It touches the rim (node 20), two steps after it came to the edge (node 18), and goes on for five nodes, for thirty.
    for (const on of [5, 30]) expect(cutOf(turning(100_000, on), (i) => i >= 20)).toBe(21);
    // One row inside the rim, 50 m from the frame, the rim at the last node alone: a way of 50 and of 75 m is as it is, of 125 m or more it is cut where it comes to the edge.
    for (const on of [2, 3]) expect(cutOf(turning(95_000, on), (i) => i === 20 + on), String(on)).toBe(21 + on);
    for (const on of [5, 8, 9, 30]) expect(cutOf(turning(95_000, on), (i) => i === 20 + on), String(on)).toBe(21);
    // 75 m to the centimetre, and one more.
    const last = (y: number): LatticePoint[] => [...turning(95_000, 2), P(95_000, y)];
    expect(cutOf(last(37_500), (i) => i === 23)).toBe(24);
    expect(cutOf(last(37_501), (i) => i === 23)).toBe(21);
    // The same with no rim node at all: the way to its end counts.
    expect(cutOf(last(37_500), () => false)).toBe(24);
    expect(cutOf(last(37_501), () => false)).toBe(21);
    // The edge begins 60 m from the frame.
    expect(cutOf(turning(94_000, 9), (i) => i === 29)).toBe(21);
    expect(cutOf(turning(93_999, 9), (i) => i === 29)).toBe(30);
    // Straight out from 60 m, and at 30 degrees to the side: as they are.
    expect(cutOf([P(80_000, 30_000), P(94_000, 30_000), P(96_500, 30_000), P(97_100, 30_000)], (i) => i === 3, 1)).toBe(4);
    expect(cutOf([P(80_000, 30_000), P(94_001, 30_000), P(95_251, 32_165), P(96_501, 34_330), P(97_501, 36_062)], (i) => i === 4, 1)).toBe(5);
  });

  it('toEdge: the way counts from the first node at the edge that comes after one farther in (c-03 S12)', () => {
    const goesIn = [P(92_500, 40_000), P(90_000, 42_500), P(92_500, 45_000)];
    // It touches the 60 m, goes in again and comes back, once within 75 m and once not.
    expect(cutOf([P(90_000, 30_000), P(95_000, 30_000), P(92_500, 31_000), P(95_000, 32_000), P(97_500, 32_000)], (i) => i === 4, 1)).toBe(2);
    expect(cutOf([P(92_500, 30_000), P(94_000, 30_000), P(93_500, 31_000), P(95_000, 32_000), P(97_500, 32_000)], (i) => i === 4, 1)).toBe(5);
    // It begins at the edge, on the rim or not, goes in and comes out: straight, or along the frame.
    for (const from of [P(95_000, 38_000), P(97_500, 38_000)]) {
      const rims = (at: number) => (i: number): boolean => i === at || (i === 0 && from.x === 97_500);
      expect(cutOf([from, ...goesIn, P(95_000, 45_000), P(97_500, 45_000)], rims(5), 1)).toBe(6);
      expect(cutOf([from, ...goesIn, P(95_000, 45_000), P(95_000, 47_500), P(95_000, 50_000), P(95_000, 52_500), P(97_500, 52_500)], rims(8), 1)).toBe(5);
      expect(cutOf([from, ...goesIn], rims(0), 1)).toBe(4);
    }
    // It never leaves the edge: the nodes the gate holds; of 75 m or less the course as it is, or up to its rim node.
    for (const keep of [1, 4, 7]) {
      expect(cutOf(turning(95_000, 30).slice(20), (i) => i === 30, keep)).toBe(keep);
      expect(cutOf(turning(95_000, 30).slice(20), () => false, keep)).toBe(keep);
      expect(cutOf(turning(97_500, 30).slice(20), () => true, keep)).toBe(keep);
    }
    expect(cutOf(turning(95_000, 3).slice(20), () => false, 1)).toBe(4);
    expect(cutOf(turning(95_000, 3).slice(20), (i) => i === 2, 1)).toBe(3);
    // What the gate holds stays where the road comes to the edge sooner, too.
    for (const keep of [1, 4, 7]) expect(cutOf(turning(95_000, 30).slice(18), (i) => i === 32, keep)).toBe(Math.max(3, keep));
  });

  it('toEdge: with water before the frame at the cut the road goes on to the first of all its next nodes at the edge with a dry way, else to its first rim node, else it is cut there (c-03 S12)', () => {
    // A ditch along the row, from below the cut to half a step below the node `dry` steps after it.
    const ditch = (dry: number): XY[] => [P(95_500, 10_000), P(96_000, 10_000), P(96_000, 30_000 + dry * STEP - 1250), P(95_500, 30_000 + dry * STEP - 1250)];
    const row = turning(95_000, 30);
    for (const dry of [0, 1, 2, 9, 10, 25]) expect(cutOf(row, (i) => i === 50, 4, [ditch(dry)]), String(dry)).toBe(21 + dry);
    // Water before all of them: the first rim node, or, where the road has none, the cut.
    expect(cutOf(row, (i) => i === 46 || i === 50, 4, [ditch(40)])).toBe(47);
    expect(cutOf(row, () => false, 4, [ditch(40)])).toBe(21);
    // A dry node farther in than the edge is passed over.
    const bulge = row.map((p, i) => (i === 22 || i === 23 ? P(93_000, p.y) : p));
    const gap = [[P(95_500, 10_000), P(96_000, 10_000), P(96_000, 34_000), P(95_500, 34_000)], [P(95_500, 36_500), P(96_000, 36_500), P(96_000, 46_000), P(95_500, 46_000)]];
    expect(cutOf(row, (i) => i === 50, 4, gap)).toBe(23);
    expect(cutOf(bulge, (i) => i === 50, 4, gap)).toBe(28);
    // At a rim node with water before the frame too, and past the ninth node on.
    expect(cutOf(turning(97_500, 12), (i) => i >= 20, 4, [[P(98_000, 10_000), P(98_500, 10_000), P(98_500, 56_000), P(98_000, 56_000)]])).toBe(32);
    // The gate's nodes stay whatever lies before them.
    for (const keep of [1, 4, 7]) expect(cutOf(row.slice(20), (i) => i === 30, keep, [ditch(2)])).toBe(Math.max(3, keep));
  });

  it('frameEnds: from a road cut more than a step and a half before the frame it goes on straight, or at some 30 degrees to the side, no farther than the corner; nearer than that all is as it was (c-03 S12)', () => {
    const BIG = [P(0, 0), P(100_000, 0), P(100_000, 100_000), P(0, 100_000)];
    const BACK: readonly ((q: XY) => XY)[] = [(q) => q, (q) => ({ x: 100_000 - q.x, y: q.y }), (q) => ({ x: q.y, y: q.x }), (q) => ({ x: 100_000 - q.y, y: q.x })];
    /** The places from a node `inset` cm inside the east side at height y, for a road that heads up along it and `degrees` towards it (away from it below 0, down it past 90); the same on the other three sides. */
    const ends = (inset: number, degrees: number, y = 50_000): string[] => {
      const a = (degrees * Math.PI) / 180;
      const last = { x: 100_000 - inset, y };
      const prev = { x: last.x - Math.round(100_000 * Math.sin(a)), y: last.y - Math.round(100_000 * Math.cos(a)) };
      const all = TURNS.map((turn, i) => frameEnds(turn(prev), turn(last), BIG, STEP).map((e) => key(BACK[i](e.at))));
      for (const places of all) expect(places).toEqual(all[0]);
      return all[0];
    };
    // 50 m from the side. At 31 degrees to it straight on; at 29 it is turned to 85 m along; the foot after either.
    expect(ends(5000, 31)).toEqual(['100000,58321', '100000,50000']);
    expect(ends(5000, 29)).toEqual(['100000,58500', '100000,50000']);
    expect(ends(5000, 151)).toEqual(['100000,41500', '100000,50000']);
    expect(ends(5000, 0)).toEqual(['100000,58500', '100000,50000']);
    expect(ends(5000, -20)).toEqual(['100000,58500', '100000,50000']);
    // Square to the side, towards it or away from it, and with no direction: the foot alone.
    expect(ends(5000, 90)).toEqual(['100000,50000']);
    expect(ends(5000, -90)).toEqual(['100000,50000']);
    expect(frameEnds(P(95_000, 50_000), P(95_000, 50_000), BIG, STEP)).toEqual([{ at: P(100_000, 50_000), beyond: true }]);
    // The corner stands 70 m on.
    expect(ends(5000, 20, 93_000)).toEqual(['100000,100000', '100000,93000']);
    // Straight on lies on the other side, 91 m on, under twice 50 m: that is no way out of this one. Within two steps it is, as it was.
    expect(ends(5000, 10, 91_000)).toEqual(['100000,99500', '100000,91000']);
    expect(ends(4900, 2, 95_050)).toEqual(['95273,100000', '100000,95050']);
    // A step and a half: straight on where that is within two steps, else the foot; one centimetre more, and it is turned.
    expect(ends(3750, 50)).toEqual(['100000,53147', '100000,50000']);
    for (const a of [31, 29, 0]) expect(ends(3750, a)).toEqual(['100000,50000']);
    expect(ends(3751, 29)).toEqual(['100000,56377', '100000,50000']);
  });

