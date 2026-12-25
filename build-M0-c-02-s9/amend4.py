F='/home/user/maps-architecture/plat/packages/layout/src/enceinte/course.ts'
s=open(F).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
r('''  if (out.some((a, i) => cutsCore(a, after(i)))) return no('over the core', steps);
''','''  // A core left outside breaks the law as one cut through does.
  if (out.some((a, i) => cutsCore(a, after(i))) || core.some((c) => c.length > 0 && !inside(out, c[0]))) return no('over the core', steps);
''')
open(F,'w').write(s)
F='/home/user/maps-architecture/plat/packages/layout/test/enceinte/course.test.ts'
s=open(F).read()
a=s.index("  it('over the core: a core that reaches across the edge'"); b=s.index("  it('out of the band: a river 600 m wide")
s=s[:a]+'''  it('over the core: a core that reaches farther across the edge than the wall can go round it', () => {
    const core = (east: number): Pt[] => [P(58000, -2000), P(east, -2000), P(east, 2000), P(58000, 2000)];
    // Inward the wall could pass it, and would leave it outside.
    expect(layCourse(input(RING, [], { core: [core(66000)] }))).toEqual({ why: 'over the core' });
    // One that reaches 20 m out is held inside the wall.
    const c = laid(input(RING, [], { core: [core(62000)] }));
    expect(Math.min(...c.line.filter((p) => p.x > 0 && Math.abs(p.y) <= 2000).map((p) => p.x))).toBeGreaterThanOrEqual(62200);
  });

  it('over water: a river that ends 16 m outside the edge, where the map ends', () => {
    // `crossWater` follows its shore round its end, beyond the border; within the frame no dry side is left.
    const half = 17300;
    const across = (x: number): number => 1250 - x * (750 / half);
    const xs = Array.from({ length: 21 }, (_, i) => -half + (2 * half * i) / 20);
    const w: CourseInput['waters'][number] = { body: 'w', ring: [...xs.map((x) => point(x, -across(x))), ...xs.map((x) => point(x, across(x))).reverse()] };
    const reach = half - 1600;
    const edge = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x, y], q) =>
      Array.from({ length: 13 }, (_, i) => {
        const a = ((q + i / 12) * Math.PI) / 2;
        return point(x * (reach - 5000) + 5000 * Math.cos(a), y * (reach - 5000) + 5000 * Math.sin(a));
      }),
    );
    const frame = { ring: [P(-half, -half), P(half, -half), P(half, half), P(-half, half)], clearanceCm: 1500 };
    expect(layCourse(input(edge, [], { waters: [w], frame }))).toEqual({ why: 'over water' });
  });

'''+s[b:]
a=s.index("  it('no gate stands within 54 cm of water'"); b=s.index("  it('a crossing no pair of ends clears stays")
s=s[:a]+'''  it('no gate stands within 54 cm of water', () => {
    const at = laid(input(RING, [0, 3])).gates[0];
    // A pond outside the side, its tip so many cm from the place the street cuts it: the side itself is clear of it from 50.
    const pond = (cm: number): CourseInput['waters'] => [{ body: 'w', ring: [P(at.x + cm, at.y), P(at.x + 300, at.y - 60), P(at.x + 300, at.y + 60)] }];
    const c = laid(input(RING, [0, 3], { waters: pond(52) }));
    expect(c.held).toEqual([{ at: 'gate', index: 0, why: 'missed' }]);
    expect(c.gates[0]).toEqual(P(60000, 0));
    expect(laid(input(RING, [0, 3], { waters: pond(56) })).held).toEqual([]);
  });

  it('a side stands half a metre clear of water', () => {
    const at = laid(input(RING, [0, 3])).gates[0];
    const pond = [P(at.x + 10, at.y + 2000), P(at.x + 300, at.y + 1940), P(at.x + 300, at.y + 2060)];
    const c = laid(input(RING, [0, 3], { waters: [{ body: 'w', ring: pond }] }));
    expect(distToRing(pond[0], c.line)).toBeGreaterThanOrEqual(49);
    expect(c.held).toEqual([]);
  });

  /** So many gates 50 m apart on one side; the fourth's street meets the edge at `degrees`. */
  const inARow = (n: number, degrees: number): CourseInput => {
    const angles = Array.from({ length: n }, (_, i) => 0.3 + i / 12);
    const streets = angles.map((a) => street(RING, a));
    const { at } = streets[3];
    const way = angles[3] + (90 + degrees) * DEG;
    const reach = (r: number): LatticePoint => point(at.x + r * Math.cos(way), at.y + r * Math.sin(way));
    streets[3] = { at, line: [reach(-15000), reach(15000)] };
    return input(RING, [], { streets });
  };

  it('a gate whose street meets its side more than 120 m away keeps its place, told once with its turn', () => {
    // The side runs 36 m inside the edge at its middle, and a street at 17 degrees meets it 148 m away.
    const c = laid(inARow(8, 17));
    const at = inARow(8, 17).streets[3].at;
    expect(c.gates[3]).toEqual(at);
    expect(c.held).toEqual([{ at: 'gate', index: 3, why: 'far', turnCdeg: Math.round(100 * outwardTurn(c.line, at)) }]);
  });

  it('a gate whose street cuts its side beyond the band keeps its place, and the reason is given', () => {
    // Ten in a row: the side runs out of the band, no more than 83 m from any of their old places.
    const c = laid(inARow(10, 90));
    expect(c.gates).toEqual(inARow(10, 90).streets.map((s) => s.at));
    expect(c.held.map((h) => [h.at, h.index, h.why])).toEqual(c.gates.map((_, i) => ['gate', i, 'far']));
  });

'''+s[b:]
open(F,'w').write(s)
