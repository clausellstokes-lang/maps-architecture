import sys
R=sys.argv[1]
f=R+'/packages/layout/test/districts/ribbon.test.ts'
s=open(f).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:100])
    s=s.replace(a,b)
sub("""a main road parting the first in two, a lane not the second'""","""neither a main road through the first nor a lane in the second parting it'""")
sub("""    expect(inRing.map((s) => s.size)).toEqual([2, 1]);
    // the two of the first lie one on each side of the road
    expect(at(t, 1450, 480)).not.toBe(at(t, 1450, 520));
""","""    // the first is one on both sides of the road, though each half alone is under the floor
    expect(inRing.map((s) => s.size)).toEqual([1, 1]);
    expect(at(t, 1450, 480)).toBe(at(t, 1450, 520));
    expect(t.out.grow.merges.filter((m) => m.areaCm2 === 0.5 * HA).map((m) => m.by)).toEqual(['street']);
""")
sub("""toEqual([50, 50]);""","""toEqual([100]);""")
sub("""    expect(t.out.report.apart.length).toBe(6);
    expect(s.outside.length).toBe(6);
""","""    expect(t.out.report.apart.length).toBe(5);
    expect(s.outside.length).toBe(5);
""")
sub("""  it('in a loose ring the two sides of a main road stay two; elsewhere they go together', () => {
    expect(pairs(row([600, 100, 110], 2, 5, { alone: (i) => i > 0 }).r)).toEqual([]);
    expect(pairs(row([600, 100, 110], 2, 5).r)).toEqual([[1, 2]]);
    // the count step leaves them too, in a town whose last stage is no ribbon
""","""  it('in a loose ring the two sides of a main road go together as elsewhere, but for two at the floor or above; the count step leaves them', () => {
    const inRing: Partial<GrowOptions> = { alone: (i) => i > 0 };
    expect(pairs(row([600, 100, 110], 2, 5).r)).toEqual([[1, 2]]);
    // the smaller goes, on whichever hand it lies, and goes too where the other is no small one
    for (const [w, want] of [[[100, 110], [1, 2]], [[110, 100], [2, 1]], [[100, 650], [1, 2]], [[650, 100], [2, 1]]] as const) {
      expect(row([600, ...w], 2, 5, inRing).r.merges.map((m) => [m.from, m.into, m.by]), String(w)).toEqual([[...want, 'street']]);
    }
    expect(pairs(row([600, 510, 520], 2, 5, inRing).r)).toEqual([]);
    // the count step moves none of them, in a town whose last stage is no ribbon
""")
sub("""describe('the scraps outside the last wall', () => {
""","""describe('the most a district outside the last wall takes in: the band’s top and floor together', () => {
  // the band is 5 to 9 ha, so the bound is 14; a cell 100 m wide holds 1 ha
  const into = (widths: readonly number[], out: number, over: Partial<GrowOptions> = {}): [number, number][] => pairs(row([600, 610, ...widths], out, 5, over).r);

  it('a chain of small ones stops there: each merge is asked anew, with the one that comes counted', () => {
    // 8.9 ha takes 4.5 and holds 13.4; 4.6 more would be 18, and stands on its own
    const { r } = row([600, 610, 450, 890, 460], 3, 5);
    expect([pairs(r), r.belowFloor]).toEqual([[[2, 3]], [4]]);
    expect(r.grown[3].areaCm2).toBe(13.4 * HA);
    // a union of exactly 14 ha passes, one a metre wider does not
    expect(into([490, 910], 2)).toEqual([[2, 3]]);
    expect(into([490, 911], 2)).toEqual([]);
  });

  it('the first neighbour that holds it takes it, although another shares as long an edge or longer', () => {
    expect(into([1000, 450, 600], 3)).toEqual([[3, 4]]);
    // across passing edges too: 100 m to the one of 10 ha, 60 to the one of 3.6
    const a = rectArena([0, 1000, 1450, 2050], [0, 60, 100], () => 'secondary', [{ i: 2, j: 1, owner: 'plaza:0' }]);
    const g = graphOf(a);
    const seeds = [0, 1, 2].map((i) => seedAt(i, cell(a, g, i, 0)));
    const run = (out: boolean): GrowResult => grow(seeds, { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [5 * HA, 9 * HA], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: 0, count: 3, ...(out ? { apart: () => true, apartScrapWidthCm: 0 } : {}) });
    expect(run(true).grown.map((d) => d.areaCm2)).toEqual([10 * HA, 8.1 * HA, 3.6 * HA]);
    expect(pairs(run(true))).toEqual([[2, 1]]);
    expect(pairs(run(false))).toEqual([[2, 1]]);
  });

  it('inside the wall nothing is bounded', () => {
    expect(pairs(row([450, 890, 460], 0, 1).r)).toEqual([[0, 1], [2, 1]]);
  });

  it('a scrap whose neighbour is too large goes on to a strip; with none it stands', () => {
    for (const strip of [true, false]) {
      // 8 m by 100 between 14 ha across a street and a strip (or a plaza's ground)
      const a = rectArena([0, 1400, 1408, 1508], [0, 100], (d, i) => (d === 'x' && i === 1 ? 'primary' : 'secondary'), [{ i: 2, j: 0, owner: strip ? 'wall_strip:0-outer' : 'plaza:0' }]);
      const g = graphOf(a);
      const r = grow([0, 1].map((i) => seedAt(i, cell(a, g, i, 0))), { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [5 * HA, 9 * HA], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: 2000, apartScrapWidthCm: 1000, stripOf: (i) => stripOwnerOf(g.faces[i]), count: 3, apart: () => true });
      expect([pairs(r), r.scraps.length, r.belowFloor], String(strip)).toEqual([[], strip ? 1 : 0, strip ? [] : [1]]);
    }
  });
});

describe('a scrap with no other way crosses a reservation’s line', () => {
  /**
   * A row 3 m deep and 100 long, the river above it, below it two districts 60 m deep whose ground ends at `left` m, the line
   * between them and it a reservation's; `role` lays another line on the boundary with the wider of the two.
   */
  const beside = (left: number, o: { deep?: number; role?: string; above?: Id } = {}): GrowResult => {
    const y = 6000 + (o.deep ?? 3) * 100;
    const a = rectArena([0, left, 100], [0, 60, y / 100, y / 100 + 50], () => 'secondary', [0, 1].map((i) => ({ i, j: 2, owner: o.above ?? 'plaza:0' })));
    layChain(a.k, [P(0, 6000), P(10_000, 6000)], [{ role: 'reserved', entity: 'plaza:0' }]);
    // two lots of ground beside each other, which nothing but this rule brings together
    layChain(a.k, [P(left * 100, 0), P(left * 100, 6000)], [{ role: 'bank', entity: 'water:river:1' }]);
    layChain(a.k, [P(0, y), P(10_000, y)], [o.above === undefined ? { role: 'bank', entity: 'water:river:0' } : { role: 'setback', entity: 'enceinte:0' }]);
    if (o.role !== undefined) layChain(a.k, left > 50 ? [P(0, 6000), P(left * 100, 6000)] : [P(left * 100, 6000), P(10_000, 6000)], [{ role: o.role, entity: 'line:0' }]);
    const g = graphOf(a);
    const c = mergeCells();
    const seeds = [seedAt(0, cell(a, g, 0, 0)), seedAt(1, cell(a, g, 1, 0)), seedAt(2, cell(a, g, 0, 1))];
    return grow(seeds, { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [0.2 * HA, 1e15], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: c.scrapWidthCm, stripOf: (i) => stripOwnerOf(g.faces[i]), count: 9 });
  };

  it('to the district it shares the longest boundary with, on whichever side it lies', () => {
    for (const [left, taker] of [[60, 0], [40, 1]] as const) {
      const r = beside(left);
      expect(r.merges, String(left)).toEqual([{ from: 2, into: taker, sharedCm: 6000, areaCm2: 0.03 * HA, by: 'scrap' }]);
      expect([r.scraps, r.belowFloor]).toEqual([[], []]);
    }
  });

  it('never across water, the wall’s line or the frame: the other one takes it; across a setback line too it goes', () => {
    for (const role of ['bank', 'shore', 'wall', 'wall_gate', 'border', 'margin']) for (const [left, other] of [[60, 1], [40, 0]] as const) {
      expect(pairs(beside(left, { role })), `${role} ${String(left)}`).toEqual([[2, other]]);
    }
    expect(pairs(beside(60, { role: 'setback' }))).toEqual([[2, 0]]);
  });

  it('a strip goes before it, and what is no scrap stays', () => {
    const r = beside(60, { above: 'wall_strip:0-inner' });
    expect([r.merges, r.scraps.map((s) => s.strip)]).toEqual([[], ['wall_strip:0-inner']]);
    // 30 m deep: 2 × 0.3 ha ÷ 260 m is 23 m, over a scrap's 20
    const wide = beside(60, { deep: 30 });
    expect(wide.grown[2].areaCm2).toBe(0.3 * HA);
    expect([wide.merges, wide.scraps]).toEqual([[], []]);
  });

  it('a union without a hole first; with none such the longest, although it makes one', () => {
    // the cell of 10 m by 15 closes the first one's ring round the plaza, or joins the one to its right (15 m for 20)
    for (const x of [true, false]) {
      const plaza = (i: number, j: number): { i: number; j: number; owner: Id } => ({ i, j, owner: 'plaza:0' });
      const a = rectArena([0, 100, 200, 210, 310], [0, 40, 55, 95], () => 'secondary', [plaza(1, 1), plaza(3, 0), plaza(3, 2), ...(x ? [] : [plaza(3, 1)])]);
      layChain(a.k, [P(20_000, 4000), P(21_000, 4000), P(21_000, 5500), P(20_000, 5500)], [{ role: 'reserved', entity: 'plaza:0' }]);
      const g = graphOf(a);
      const seeds = [cell(a, g, 0, 0), cell(a, g, 2, 1), ...(x ? [cell(a, g, 3, 1)] : [])].map((f, i) => seedAt(i, f));
      const r = grow(seeds, { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [0.05 * HA, 1e15], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: 2000, stripOf: () => null, count: 9 });
      expect(r.merges.map((m) => [m.from, m.into, m.sharedCm, m.by]), String(x)).toEqual([[1, x ? 2 : 0, x ? 1500 : 2000, 'scrap']]);
    }
  });
});

describe('the scraps outside the last wall', () => {
""")
i=s.rindex("});")
s=s[:i]+"""
  /**
   * A row 331 m long in two halves with a plain line between, along a strip: the wall's line under `touch` m of it, half in each
   * half, the strip's setback line under the rest; `lane` a lane that ends in the second half.
   */
  const touching = (touch: number, o: { deep?: number; lane?: boolean; apart?: boolean } = {}): GrowResult => {
    const deep = o.deep ?? 20;
    const a: GridArena = rectArena([0, 165, 331], [0, 10, 10 + deep, 110 + deep], () => 'secondary', [0, 1].flatMap((i) => [{ i, j: 0, owner: 'wall_strip:0-outer' as Id }, { i, j: 2, owner: 'plaza:0' as Id }]));
    const [from, to] = [16_500 - touch * 50, 16_500 + touch * 50];
    layChain(a.k, [P(0, 1000), P(from, 1000)], [{ role: 'setback', entity: 'enceinte:0' }]);
    layChain(a.k, [P(from, 1000), P(16_500, 1000), P(to, 1000)], [{ role: 'wall', entity: 'enceinte:0' }]);
    layChain(a.k, [P(to, 1000), P(33_100, 1000)], [{ role: 'setback', entity: 'enceinte:0' }]);
    if (o.lane !== false) {
      const y = (10 + deep / 2) * 100;
      layChain(a.k, [P(33_100, y), P(17_000, y)], [{ role: 'way', entity: 'way:lane' }]);
      a.ways.push(wayRecord('way:lane', 'lane'));
    }
    const g = graphOf(a);
    const c = mergeCells();
    const r = grow([], { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [5 * HA, 9 * HA], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: c.scrapWidthCm, stripOf: (i) => stripOwnerOf(g.faces[i]), count: 3, ...(o.apart === false ? {} : { apart: () => true, apartScrapWidthCm: c.apartScrapWidthCm }) });
    expect(r.grown.map((d) => d.faces.length)).toEqual([2]);
    return r;
  };

  it('a row of plots 20 m deep that touches the wall’s line for 20 m or less stands: by its lane and the short touch both', () => {
    // 18.9 m wide, its lane's sides out: over 10 and under 20. The touch is summed over the two faces, the setback beside it not read
    for (const touch of [7, 20]) {
      const r = touching(touch);
      expect([r.scraps, r.belowFloor], String(touch)).toEqual([[], [0]]);
    }
    for (const touch of [21, 40, 300]) expect(touching(touch).scraps.length, String(touch)).toBe(1);
    // with no lane it is a bare corner, whatever the touch
    for (const touch of [7, 20, 40]) expect(touching(touch, { lane: false }).scraps.length, String(touch)).toBe(1);
    // 9 m deep it is under the 10 m that it is asked instead
    expect(touching(7, { deep: 9 }).scraps.length).toBe(1);
  });

  it('inside the last wall a row with a lane and a short touch is asked 20 m, its lane counted', () => {
    // 24 m deep: 14 m wide with the lane's sides, 22 without
    expect(touching(7, { deep: 24, apart: false }).scraps.length).toBe(1);
    expect(touching(7, { deep: 24, apart: false, lane: false }).scraps.length).toBe(0);
  });
});
"""
open(f,'w').write(s)
