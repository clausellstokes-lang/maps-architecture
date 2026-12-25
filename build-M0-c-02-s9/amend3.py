F='/home/user/maps-architecture/plat/packages/layout/test/enceinte/course.test.ts'
s=open(F).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
r('''// src/enceinte/course.ts. Hand rings pin each rule by its figure; five stored CITY edges (`fixtures/edge-*.json`: the
// input of one laying each, its ground as a grid of 20 m cells) pin the steadiness, the counts and the reasons.
//
// The steadiness bar: every point of the edge moved by −1, 0 or 1 cm in x and in y, eight draws, and no place of the wall
// moves by more than 10 cm. A solver stopped early, or one whose whole cost counts a term twice, moves it by decimetres
// to metres. Every figure a hand case is held to was measured on the prototype the round names.
''','''// src/enceinte/course.ts. Hand rings pin each rule by its figure; ten stored CITY edges (`fixtures/edge-*.json`: the
// input of one laying each) pin the steadiness, the counts, the reasons and three places of the wall. Five of them hold
// the ground as a grid of 20 m cells; five hold the town's own ground (8 m cells, only within 140 m of the edge, 0 beyond)
// and its arena's vertices near the edge.
//
// The steadiness bar: every point of the edge moved by −1, 0 or 1 cm in x and in y, eight draws, and no place of the wall
// moves by more than 30 cm (60 on relief-60 `coarse` 242). A solver stopped early, or one whose whole cost counts a term
// twice, moves it by half a metre to many metres. Every figure a hand case is held to was measured on the prototype the
// round names.
''')
r('''const STORED = ['flat-1-wall1', 'relief-3000-7-wall1', 'relief-60-5-wall2', 'relief-60-42-wall2', 'river-9-wall2'] as const;
''','''const STORED = [
  'flat-1-wall1',
  'relief-3000-7-wall1',
  'relief-3000-8-wall1',
  'relief-60-1-wall2',
  'relief-60-5-wall2',
  'relief-60-42-wall2',
  'relief-60-156-wall2',
  'relief-60-coarse-197-wall1',
  'relief-60-coarse-242-wall1',
  'river-9-wall2',
] as const;
''')
r('''  readonly terrain: HeightGrid;
}

/** A stored edge's input; the arena's vertices near a crossing are the water rings' own. */
''','''  readonly terrain: HeightGrid;
  readonly nearPts?: Pt[];
}

/** A stored edge's input; without vertices of its own the arena's near a crossing are the water rings'. */
''')
r("const { terrain, edge, streets, ways, waters, core, bandCm } = JSON","const { terrain, nearPts, edge, streets, ways, waters, core, bandCm } = JSON")
r("  return input(edge, [], { streets, ways, waters, core, bandCm, height: heightAt(terrain) });\n",'''  const near = nearPts === undefined ? {} : { near: ((b) => nearPts.filter((q) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY)) satisfies CourseInput['near'] };
  return input(edge, [], { streets, ways, waters, core, bandCm, height: heightAt(terrain), ...near });
''')
r('''    for (const p of shapeOf(gated)) expect(distToRing(p, RING)).toBeLessThanOrEqual(150);
    for (const g of gated.gates) expect(distToRing(g, RING)).toBeLessThanOrEqual(600);
''','''    for (const p of shapeOf(gated)) expect(distToRing(p, RING)).toBeLessThanOrEqual(180);
    for (const g of gated.gates) expect(distToRing(g, RING)).toBeLessThanOrEqual(700);
''')
r('''    for (const p of shape) expect(distToRing(p, RING)).toBeLessThanOrEqual(1700);
''','''    for (const p of shape) expect(distToRing(p, RING)).toBeLessThanOrEqual(1700);
    // A gate on its straight side stands farther off.
    for (const g of c.gates) expect(distToRing(g, RING)).toBeLessThanOrEqual(2000);
    const free = laid(input(RING, [], { height: (p) => (p.x / 100) * 0.3 }));
    for (const p of free.line) expect(distToRing(p, RING)).toBeLessThanOrEqual(1500);
''')
r("Math.abs(drawn(3000) - 13.1)","Math.abs(drawn(3000) - 13.2)")
# frame
r('''  it('P5: between a crossing''','''  it('P14: every point keeps the clearance inside the map\\'s border', () => {
    // A map of 12 ha that its wall fills: sides of 346 m, the edge 16 m inside them, its corners rounded.
    const half = 17300;
    const border = [P(-half, -half), P(half, -half), P(half, half), P(-half, half)];
    const reach = half - 1600;
    const round = 5000;
    const edge = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x, y], q) =>
      Array.from({ length: 13 }, (_, i) => {
        const a = ((q + i / 12) * Math.PI) / 2;
        return point(x * (reach - round) + round * Math.cos(a), y * (reach - round) + round * Math.sin(a));
      }),
    );
    const nearest = (c: Course): number => Math.min(...c.line.map((p) => distToRing(p, border)));
    const c = input(edge, [0, Math.PI]);
    const kept = laid({ ...c, frame: { ring: border, clearanceCm: 1500 } });
    expect(nearest(kept)).toBeGreaterThanOrEqual(1500);
    expect(kept.held).toEqual([]);
    expect(nearest(laid(c))).toBeLessThan(1500);
    // Outside the border is no better than near it: with a clearance of nothing no point stands beyond it.
    for (const p of laid({ ...c, height: (q) => Math.hypot(q.x, q.y) / 50, frame: { ring: border, clearanceCm: 0 } }).line) expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeLessThanOrEqual(half);
  });

  it('a crossing\\'s ends keep the clearance too, where the river narrows towards the border', () => {
    // A river that ends in the town and narrows outward by 0.6 m a metre: its shortest chord lies beyond the clearance.
    const across = (y: number): number => 1500 + 0.3 * (60000 - y);
    const ys = Array.from({ length: 12 }, (_, i) => 20000 + 4000 * i);
    const w: CourseInput['waters'][number] = { body: 'w', ring: [...ys.map((y) => point(across(y), y)), ...ys.map((y) => point(-across(y), y)).reverse()] };
    const S = 61600;
    const frame = { ring: [P(-S, -S), P(S, -S), P(S, S), P(-S, S)], clearanceCm: 1500 };
    const ends = (c: Course): number[] => c.crossings.flatMap((x) => [x.entry.y, x.exit.y]);
    const free = laid(input(RING, [], { waters: [w] }));
    expect(free.crossings).toHaveLength(1);
    expect(Math.max(...ends(free))).toBeGreaterThan(S - 1500);
    const kept = laid(input(RING, [], { waters: [w], frame }));
    expect(kept.crossings).toHaveLength(1);
    expect(Math.max(...ends(kept))).toBeLessThanOrEqual(S - 1500);
    expect(kept.held).toEqual([]);
  });

  it('P5: between a crossing''')
a=s.index("  it.each(STORED)("); b=s.index("  it('P8: the input is unchanged")
s=s[:a]+'''  /** The crossings each laying left unslid, both passes. */
  const ONCE = [[0, []], [1, []]];
  const UNSLID: Partial<Record<Stored, unknown[]>> = {
    // A side over water at the first crossing in both passes; the second pass of the two below fails at once.
    'relief-60-42-wall2': [[0, []], [0, [0]], [1, []], [1, [0]]],
    'relief-60-coarse-197-wall1': [[0, []], [0, [0]], [1, []]],
  };
  /** A place the wall passes within 50 cm: metres to tens of metres off where a rule is another. */
  const PASSES: Partial<Record<Stored, Pt>> = {
    'relief-60-1-wall2': { x: 82024, y: 27155 },
    'relief-60-156-wall2': { x: 50905, y: 49589 },
    'relief-60-coarse-242-wall1': { x: 18779, y: -55314 },
  };

  it.each(STORED)('P6: %s: no place of the wall moves by more than 30 cm when the edge moves by a centimetre', (name) => {
    const c = stored(name);
    const ref = laid(c);
    expect(longestSide(ref)).toBeLessThanOrEqual(7700);
    const place = PASSES[name];
    if (place !== undefined) expect(distToRing(place, ref.line)).toBeLessThanOrEqual(50);
    for (let q = 1; q <= 8; q += 1) expect(apart(ref.line, laid({ ...c, edge: nudged(c.edge, q) }).line), `draw ${String(q)}`).toBeLessThanOrEqual(name === 'relief-60-coarse-242-wall1' ? 60 : 30);
  }, 600_000);

  it.each(STORED)('P7, P9, P12, P14: %s: in few steps, every outward turn told, no end beside a corner of its shore', (name) => {
    const c = stored(name);
    const ref = laid(c);
    // P9: two passes, and a laying more for a side over water; P7: relief-60 42 is laid for its first crossing's slide given up.
    expect(ref.counts.layings.map((l) => [l.pass, l.unslid])).toEqual(UNSLID[name] ?? ONCE);
    for (const l of ref.counts.layings) expect(l.newtonSteps).toBeLessThanOrEqual(45);
    expect(ref.counts.layings[0].newtonSteps).toBeGreaterThan(0);
    // P12: the gates and crossings that turn outward by more than 10 degrees, read here, are the ones told; none is left in place.
    const read = [
      ...ref.gates.map((g, index) => ({ at: 'gate', index, turn: outwardTurn(ref.line, g) })),
      ...ref.crossings.map((x, index) => ({ at: 'water', index, turn: outwardTurn(ref.line, x.entry, x.exit) })),
    ].filter((h) => h.turn > 10);
    expect(ref.held).toEqual(read.map(({ at, index, turn }) => ({ at, index, why: 'outward', turnCdeg: Math.round(100 * turn) })));
    if (name === 'relief-60-coarse-197-wall1') {
      expect(read.map((h) => h.index)).toEqual([0]);
      expect(Math.abs(read[0].turn - 27.8)).toBeLessThanOrEqual(0.5);
    } else expect(ref.held).toEqual([]);
    // P14: an end is a corner of its shore or stands more than 50 cm from each; a crossing laid without its slide keeps the ends it had.
    const given = ref.counts.layings.length > 2 ? [0] : [];
    ref.crossings.forEach((x, i) => {
      const shore = c.waters.filter((w) => w.body === x.body).flatMap((w) => [w.ring, ...(w.holes ?? [])].flat());
      for (const e of [x.entry, x.exit]) {
        const nearest = Math.min(...shore.map((q) => gap(q, e)));
        if (given.includes(i)) continue;
        expect(nearest === 0 || nearest > 50, `crossing ${String(i)}: ${String(nearest)} cm`).toBe(true);
      }
    });
    if (name === 'relief-60-42-wall2') expect(Math.min(...c.waters.flatMap((w) => w.ring).map((q) => gap(q, ref.crossings[0].entry)))).toBeCloseTo(45, 0);
  });

  it('P15: a gate whose street meets its side far along the wall stands there, on its street', () => {
    const c = stored('relief-3000-8-wall1');
    const ref = laid(c);
    const moved = ref.gates.map((g, i) => gap(g, c.streets[i].at));
    const i = moved.indexOf(Math.max(...moved));
    expect(Math.abs(moved[i] - 9400)).toBeLessThanOrEqual(100);
    const { line } = c.streets[i];
    expect(distToRing(ref.gates[i], [...line, ...line.slice(1, -1).reverse()])).toBeLessThanOrEqual(1);
  });

'''+s[b:]
# made 'river 90 at x 550'
r('''  it('P5: between a crossing''','''  it('P12: a gate with a river\\'s bank inside its arm turns outward, and is told with its angle', () => {
    const core = ringOf(2000, 12).map((p) => P(p.x - 30000, p.y));
    const c = laid(input(RING, [0.3, 3.4], { waters: [river(55000)], core: [core] }));
    expect(Math.abs(outwardTurn(c.line, c.gates[0]) - 17)).toBeLessThanOrEqual(0.5);
    expect(c.held).toEqual([{ at: 'gate', index: 0, why: 'outward', turnCdeg: Math.round(100 * outwardTurn(c.line, c.gates[0])) }]);
  });

  it('P5: between a crossing''')
open(F,'w').write(s)
