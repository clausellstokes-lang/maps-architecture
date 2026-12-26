D='/home/user/maps-architecture/plat/packages/layout/test/districts/'
def ed(f,rs):
    t=open(D+f).read()
    for a,b in rs:
        assert t.count(a)==1,(f,t.count(a),a[:90])
        t=t.replace(a,b)
    open(D+f,'w').write(t)
ed('ribbon.test.ts',[
("""type SeedFeature, type TurnStream }""","""type SeedFeature, type SeedKind, type TurnStream }"""),
("""const seedAt = (order: number, face: number): GrowSeed => ({ order, kind: 'remainder', face,""","""const seedAt = (order: number, face: number, kind: SeedKind = 'remainder'): GrowSeed => ({ order, kind, face,"""),
("""/** One seed a cell of a row of cells 100 m high between main roads, the last `out` of them apart, behind a wall line (or none). */
function row(widths: readonly number[], out: number, count: number, over: Partial<GrowOptions> = {}, wall = true)""","""/** One seed a cell (a remainder's, or of the kind given) of a row of cells 100 m high between main roads, the last `out` of them apart, behind a wall line (or none). */
function row(widths: readonly number[], out: number, count: number, over: Partial<GrowOptions> = {}, wall = true, kinds: Readonly<Record<number, SeedKind>> = {})"""),
("""  const seeds = widths.map((_, i) => seedAt(i, cell(a, g, i, 0)));
  const r = grow(seeds, { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [5 * HA, 9 * HA], compactnessMin: 0, turnLimit: 100_000, leftoverRate: 1, scrapWidthCm: 0, apartScrapWidthCm: 0, count,""","""  const seeds = widths.map((_, i) => seedAt(i, cell(a, g, i, 0), kinds[i]));
  const r = grow(seeds, { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [5 * HA, 9 * HA], compactnessMin: 0, turnLimit: 100_000, leftoverRate: 1, scrapWidthCm: 0, apartScrapWidthCm: 0, pastBoundCm2: mergeCells().pastBoundCm2, count,"""),
("""describe('the most a district outside the last wall takes in: the band’s top and floor together', () => {""","""describe('the most a district takes in, inside the last wall and outside: the band’s top and floor together', () => {"""),
("""    // across passing edges too: 450 m to the one of 10 ha above it, 100 to the one of 6 on its right
""","""    // across passing edges too, on both sides of the wall: 450 m to the one of 10 ha above it, 100 to the one of 6 on its right
"""),
("""String(out)).toEqual([out ? [1, 2, 10_000, undefined] : [1, 0, 45_000, undefined]]);""","""String(out)).toEqual([[1, 2, 10_000, undefined]]);"""),
("""  it('inside the wall nothing is bounded', () => {
    expect(pairs(row([450, 890, 460], 0, 1).r)).toEqual([[0, 1], [2, 1]]);
  });

  it('a scrap whose neighbour is too large goes on to a strip; with none it stands', () => {
    for (const strip of [true, false]) {""","""  it('inside the wall too: the third of a chain stays, a union of exactly 14 ha passes', () => {
    for (const out of [0, 3]) {
      const { r } = row([480, 850, 490], out, 1);
      expect([pairs(r), r.belowFloor], String(out)).toEqual([[[0, 1]], [2]]);
    }
    expect(pairs(row([450, 890, 460], 0, 1).r)).toEqual([[0, 1]]);
    expect(pairs(row([490, 910], 0, 1).r)).toEqual([[0, 1]]);
    expect(pairs(row([491, 910], 0, 1).r)).toEqual([]);
    // each side of the wall by itself
    expect(pairs(row([600, 480, 850, 490], 3, 5).r)).toEqual([[1, 2]]);
  });

  it('a scrap whose neighbour is too large goes on to a strip; with none it stands, told of no area under which it goes past', () => {
    for (const strip of [true, false]) {"""),
("""describe('a scrap with no other way crosses a reservation’s line', () => {""","""/** A piece of land `w` by `h` m, which the lines laid in it part: its graph and the face at a point (m). */
function parted(w: number, h: number, lines: readonly (readonly (readonly [number, number])[])[]): { g: FaceGraph; at: (x: number, y: number) => number } {
  const a = rectArena([0, w], [0, h], () => 'secondary');
  for (const l of lines) layChain(a.k, l.map(([x, y]) => P(x * 100, y * 100)), [{ role: 'way', entity: 'way:lane' }]);
  a.ways.push(wayRecord('way:lane', 'lane'));
  const g = graphOf(a);
  return { g, at: (x, y) => cell({ ...a, centre: () => P(x * 100, y * 100) }, g, 0, 0) };
}

describe('a district under 1 000 m² that nothing within the bound takes goes past it', () => {
  // the band 5 to 9 ha and the bound 14 again; cells 100 m deep, so 9 m of width are 900 m²
  it('to the one neighbour it has, although that is above the bound alone; 1 000 m² itself stays', () => {
    const { r } = row([9, 1450], 0, 1);
    expect(r.merges.map((m) => [m.from, m.into, m.areaCm2, m.by])).toEqual([[0, 1, 0.09 * HA, 'scrap']]);
    expect([r.grown[1].areaCm2, r.belowFloor]).toEqual([14.59 * HA, []]);
    expect(pairs(row([10, 1450], 0, 1).r)).toEqual([]);
    expect(mergeCells().pastBoundCm2).toBe(0.1 * HA);
    // only where the caller names such an area
    expect(pairs(row([9, 1450], 0, 1, { pastBoundCm2: undefined }).r)).toEqual([]);
  });

  it('to the least excess of two, ties to the lower order', () => {
    expect(pairs(row([1450, 9, 1420], 0, 1).r)).toEqual([[1, 2]]);
    expect(pairs(row([1420, 9, 1450], 0, 1).r)).toEqual([[1, 0]]);
    expect(pairs(row([1450, 9, 1450], 0, 1).r)).toEqual([[1, 0]]);
  });

  it('not while a neighbour within the bound takes it, by its own rule', () => {
    expect(pairs(row([1450, 9, 1380], 0, 1).r)).toEqual([[1, 2]]);
    // two within it: the first of two equal edges, not the smaller of the two
    const { r } = row([1380, 9, 1000], 0, 1);
    expect(r.merges.map((m) => [m.from, m.into, m.by])).toEqual([[1, 0, 'street']]);
  });

  it('outside the last wall alike, never across its line', () => {
    expect(pairs(row([600, 9, 1450], 2, 5).r)).toEqual([[1, 2]]);
    for (const [w, out] of [[[1450, 9], 1], [[9, 1450], 1]] as const) expect(pairs(row(w, out, 5).r), String(w)).toEqual([]);
  });

  it('although the floor’s merge has stopped by the count; a larger one waits', () => {
    // N_d 5 and three stand: nothing goes but what is so small, within the bound first, else past it
    expect(row([600, 9, 1450], 0, 5).r.merges.map((m) => [m.from, m.into, m.by])).toEqual([[1, 0, 'street']]);
    expect(row([1450, 9, 1450], 0, 5).r.merges.map((m) => [m.from, m.into, m.by])).toEqual([[1, 0, 'scrap']]);
    expect(pairs(row([600, 10, 1450], 0, 5).r)).toEqual([]);
  });

  it('a feature’s own district stays; it takes one in like any other', () => {
    for (const kind of ['market', 'temple'] as const) {
      expect(pairs(row([9, 1450], 0, 1, {}, true, { 0: kind }).r), kind).toEqual([]);
      expect(pairs(row([9, 1450], 0, 1, {}, true, { 1: kind }).r), kind).toEqual([[0, 1]]);
    }
  });

  it('is no longer counted: the count step joins no two others for its sake', () => {
    // three whole ones for N_d 2; with the 900 m² standing beside them they would be four
    expect(pairs(row([9, 1450, 600, 610], 0, 2).r)).toEqual([[0, 1]]);
  });

  it('ties to the longest shared edge, whatever the order', () => {
    // a row 100 m by 3 over two of 0.36 ha: 60 m of it over the one, 40 over the other, the ground under the first no one’s
    const { g, at } = parted(100, 93, [[[0, 90], [60, 90], [100, 90]], [[60, 90], [60, 30], [60, 0]], [[0, 30], [60, 30]]]);
    const none = at(30, 15);
    for (const turned of [false, true]) {
      const [wide, narrow] = turned ? [1, 0] : [0, 1];
      const seeds = [...(turned ? [at(80, 45), at(30, 60)] : [at(30, 60), at(80, 45)]), at(50, 91.5)].map((f, i) => seedAt(i, f));
      const r = grow(seeds, { graph: g, claimable: claimableOf(g).map((c, i) => c && i !== none) }, stream, { bandCm2: [0.1 * HA, 0.1 * HA], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: 2000, pastBoundCm2: 0.1 * HA, stripOf: () => null, count: 9 });
      expect([r.grown[wide].areaCm2, r.grown[narrow].areaCm2], String(turned)).toEqual([0.39 * HA, 0.36 * HA]);
      expect(r.merges.map((m) => [m.from, m.into, m.sharedCm, m.by])).toEqual([[2, wide, 6000, 'scrap']]);
    }
  });

  it('a union without a hole before the least; with none such the least, although it makes one', () => {
    // 10 m by 15 in the mouth of a face of 1.83 ha that lies round a plaza; to its right one of 2.76 ha, or no one’s ground
    const { g, at } = parted(500, 95, [[[210, 0], [210, 40], [210, 55], [210, 95]], [[210, 40], [200, 40], [100, 40], [100, 55], [200, 55], [210, 55]], [[200, 40], [200, 55]]]);
    const plaza = at(150, 47.5);
    for (const right of [true, false]) {
      const claimable = claimableOf(g).map((c, i) => c && i !== plaza && (right || i !== at(400, 47.5)));
      const seeds = [at(50, 47.5), at(205, 47.5), ...(right ? [at(400, 47.5)] : [])].map((f, i) => seedAt(i, f));
      const r = grow(seeds, { graph: g, claimable }, stream, { bandCm2: [0.1 * HA, 0.1 * HA], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: 2000, pastBoundCm2: 0.1 * HA, stripOf: () => null, count: 9 });
      expect(r.merges.map((m) => [m.from, m.into, m.sharedCm, m.by]), String(right)).toEqual([[1, right ? 2 : 0, right ? 1500 : 2000, 'scrap']]);
    }
  });
});

describe('a scrap with no other way crosses a reservation’s line', () => {"""),
("""   * between them and it a reservation's; `role` lays another line on the boundary with the wider of the two
   * (`district_bound` with the perimeter's entity in `graphOf`, 'none').
   */
  const beside = (left: number, o: { deep?: number; role?: string; above?: Id; line?: 'setback' | 'wall'; floorHa?: number; count?: number } = {}): GrowResult => {""","""   * between them and it a reservation's; `role` lays another line on the boundary with the wider of the two, or with the
   * narrower (`district_bound` with the perimeter's entity in `graphOf`, 'none'). The bound is far above both but where `topHa` is given.
   */
  const beside = (left: number, o: { deep?: number; role?: string; onNarrow?: boolean; above?: Id; line?: 'setback' | 'wall'; floorHa?: number; topHa?: number; count?: number } = {}): GrowResult => {"""),
("""layChain(a.k, left > 50 ? [P(0, 6000)""","""layChain(a.k, left > 50 !== (o.onNarrow ?? false) ? [P(0, 6000)"""),
("""{ bandCm2: [(o.floorHa ?? 0.2) * HA, 1e15], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: c.scrapWidthCm, stripOf: (i) => stripOwnerOf(g.faces[i]), count: o.count ?? 9 });
  };
""","""{ bandCm2: [(o.floorHa ?? 0.2) * HA, o.topHa === undefined ? 1e15 : o.topHa * HA], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: c.scrapWidthCm, pastBoundCm2: c.pastBoundCm2, stripOf: (i) => stripOwnerOf(g.faces[i]), count: o.count ?? 9 });
  };
"""),
("""  it('a strip goes before it, and what is no scrap stays', () => {""","""  it('past the bound by the same lines: the narrower takes it, but across water, the wall’s line or the perimeter the wider; a strip before both', () => {
    // 0.36 and 0.24 ha, a bound of 0.2
    const past = { floorHa: 0.1, topHa: 0.1 };
    for (const [left, narrow, wide] of [[60, 1, 0], [40, 0, 1]] as const) {
      expect(beside(left, past).merges.map((m) => [m.into, m.sharedCm, m.by]), String(left)).toEqual([[narrow, 4000, 'scrap']]);
      expect(pairs(beside(left, { ...past, role: 'setback', onNarrow: true }))).toEqual([[2, narrow]]);
      for (const role of ['bank', 'shore', 'wall', 'wall_gate', 'district_bound']) expect(pairs(beside(left, { ...past, role, onNarrow: true })), `${role} ${String(left)}`).toEqual([[2, wide]]);
    }
    for (const line of ['setback', 'wall'] as const) {
      const r = beside(60, { ...past, above: 'wall_strip:0-inner', line });
      expect([r.merges, r.scraps.map((x) => [x.strip, x.acrossWall])], line).toEqual([[], [['wall_strip:0-inner', line === 'wall']]]);
    }
  });

  it('a strip goes before it, and what is no scrap stays', () => {"""),
])
ed('ribbon-towns.test.ts',[
("""// wall's line beside its gate is one; a scrap between the market's line and the river is none.
""","""// wall's line beside its gate is one; a scrap between the market's line and the river is none. On two more readings (round
// S10): inside the last wall too no district of several coarse faces is above top and floor together, but for one that had to
// take a scrap of under 1 000 m² that nothing within the bound took.
"""),
("""import { RELIEF_60 } from""","""import { RELIEF_3000, RELIEF_60 } from"""),
("""describe('a ribbon S5d’s top-up grew', () => {""","""describe('the most a district inside the last wall holds (round S10)', () => {
  /** The districts that stand above the band's top and floor together: their seed order, faces, area (m²), whether apart. */
  const over = (t: Derived): [number, number, number, boolean][] => {
    const most = (t.s6.report.bandHa[0] + t.s6.report.bandHa[1]) * HA;
    return t.s6.grow.grown.filter((d) => d.mergedInto < 0 && d.areaCm2 > most).map((d) => [d.seed.order, d.faces.length, Math.round(d.areaCm2 / 1e4), t.s6.report.apart.includes(d.seed.order)]);
  };
  const plain = bySeed((seed) => derive(FLAT_BLUEPRINT, seed));

  it('flat CITY 9: what is above top and floor together is one coarse face of 27.4 ha', { timeout: 300_000 }, () => {
    const t = plain(9);
    expect(over(t)).toEqual([[6, 1, 273_694, false]]);
    expect(Math.abs(t.s6.districts.length - t.s6.report.apart.length - t.s6.report.nd)).toBeLessThanOrEqual(1);
  });

  it('relief-3000 CITY 6 with drawn rings: 121 m² beside the market go to it past the bound, and no two whole districts are joined for their sake', { timeout: 300_000 }, () => {
    const t = derive({ ...RELIEF_3000, rings: 'drawn' }, 6);
    const [floor, top] = t.s6.report.bandHa;
    const past = t.s6.grow.merges.filter((m) => (t.s6.grow.grown.find((d) => d.seed.order === m.into)?.areaCm2 ?? 0) > (floor + top) * HA);
    expect(past.map((m) => [m.into, Math.round(m.areaCm2 / 1e4), m.by])).toEqual([[0, 121, 'scrap']]);
    expect(over(t).filter((d) => d[1] > 1)).toEqual([[0, 2, 326_186, false]]);
    expect(t.s6.grow.merges.filter((m) => m.by === 'count')).toEqual([]);
    expect([t.s6.districts.length - t.s6.report.apart.length, t.s6.report.nd]).toEqual([17, 16]);
  });
});

describe('a ribbon S5d’s top-up grew', () => {"""),
])
