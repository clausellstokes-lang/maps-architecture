import json
D='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/'
q=json.load(open('/home/user/maps-scratch/waves/s23/out/q295.json'))
def key(c): return json.dumps({k:c[k] for k in('chords','lanes','roots')})
print('same network', key(q[0])==key(q[1]))
rows=[]
for c in q:
    rows.append(json.dumps({'name':c['name'],'read':c['read'],'chords':c['chords'],'lanes':c['lanes'],'roots':c['roots']},separators=(',',':')))
open(D+'q295-networks.json','w').write('[\n'+',\n'.join(rows)+'\n]\n')
p=D+'derived.test.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
sub("const HARD = 3_600_000;\n\n// ---- texts","""/** The two failing reads of the straight property at seed 40507, each its network whole (Q295; round S23, LINE 5). */
const Q295 = JSON.parse(readFileSync(new URL('./q295-networks.json', import.meta.url), 'utf8')) as {
  readonly name: string;
  readonly read: string;
  readonly chords: CorpusChord[];
  readonly lanes: LaneDraw[];
  readonly roots: [number, number];
}[];
const HARD = 3_600_000;

// ---- texts""")
sub("""describe('round S22, line 8 (6): the tip bound""","""describe('round S23, LINE 5 (Q295): an edge spine is read within two hot pixels, for F\\'s vertex and the route\\'s are both rounded', () => {
  const F = [[{ x: 0, y: 0 }, { x: 4000, y: 0 }, { x: 4000, y: 4000 }, { x: 0, y: 4000 }]];
  const beside = (y: number): TruthChain => ({ key: 'way:x', role: 'way', points: [{ x: 0, y }, { x: 4000, y }], closed: false, hw: 100, ends: 'round', junction: [false, false] });

  it('a chain beside an edge of F: 1.4 cm off carries it, 2 cm off carries nothing and touches nothing', () => {
    const read = (y: number): number[] => {
      const s = spinesOf(F, [beside(y)]);
      return [s.edge.length, s.touching.length];
    };
    expect([read(0), read(-0.7), read(-1.4)]).toEqual([[1, 0], [1, 0], [1, 0]]);
    expect([read(-1.5), read(-2)]).toEqual([[0, 0], [0, 0]]);
    // a contact at a vertex alone keeps the one pixel: the chain ends there
    const end = (d: number): TruthChain => ({ ...beside(0), points: [{ x: 4000 + d, y: 4000 }, { x: 6000, y: 6000 }] });
    expect([spinesOf(F, [end(0.7)]).touching.length, spinesOf(F, [end(1.4)]).touching.length]).toEqual([1, 0]);
  });
});

describe('round S20\\'s OB3 and its truth from the arena, kept by round S23 (observer.test.ts held them)', () => {
  it('OB3: the oracle imports nothing of arr/ beyond its one constant (an import pin on definition.ts\\'s text)', () => {
    const text = readFileSync(new URL('./definition.ts', import.meta.url), 'utf8');
    // every import statement, a bare side-effect import and a dynamic import included
    const imports = [...text.matchAll(/^import\\s+(?:[^;]*?\\s+from\\s+)?'([^']+)';$/gms)].map((m) => m[1]).sort();
    expect(text).not.toMatch(/import\\s*\\(/);
    expect(imports).toEqual(['../../../src/arena/index.js', '../../../src/arr/buffer.js', '../../../src/index/index.js', '../../../src/types/index.js', './simple.js']);
    expect(text).toMatch(/^import \\{ SAGITTA_CM \\} from '\\.\\.\\/\\.\\.\\/\\.\\.\\/src\\/arr\\/buffer\\.js';$/m);
  });

  it('truthOfFace reads the arena as the record: on every fixture face the same spines, and the same verdict on X, on X moved 10 cm and on F itself', () => {
    let judged = 0;
    let faulty = 0;
    for (const [name, make] of Object.entries(FIX)) {
      const fx = make();
      const truth = endsOf(fx.chains, onFrameXY);
      for (const f of liveL1(fx.p)) {
        const at = `${name} face ${String(f)}`;
        const a = truthOfFace(fx.p, f, fx.ws as Parameters<typeof truthOfFace>[2]);
        const ex = exactRegionOfFace(fx.p, f, fx.ws);
        expect([a.ok, ex.ok], at).toEqual([true, true]);
        if (!a.ok || !ex.ok) continue;
        expect(T(a.value.F).map((r) => r.split(' ').sort()), at).toEqual(T(F1(fx.p, f)).map((r) => r.split(' ').sort()));
        const X = ex.value.region;
        const verdicts = [X, X.map((r) => r.map((q) => P(q.x + 10, q.y))), F1(fx.p, f)].map((Y) => {
          const [own, arena] = [judge(F1(fx.p, f), truth, Y, exemptOf(fx.p, f, fx.ws)), judge(a.value.F, a.value.chains, Y, exemptOf(fx.p, f, fx.ws))];
          expect([arena.spines.slice().sort(), clean(arena), arena.misses.length], at).toEqual([own.spines.slice().sort(), clean(own), own.misses.length]);
          return clean(arena);
        });
        expect(verdicts[0], at).toBe(true);
        judged += 1;
        if (!verdicts[1]) faulty += 1;
      }
    }
    expect(judged).toBeGreaterThan(20);
    expect(faulty, 'X moved 10 cm is told from X').toBeGreaterThan(5);
  });
});

describe('round S22, line 8 (6): the tip bound""")
sub("""  const xy = (pts: readonly XY[]): [number, number][] => pts.map((q) => [q.x, q.y]);
""","""  it('Q295\\'s two reads of seed 40507, their network whole: the oracle keeps the street whose edge stands on the other side of its line than the lane\\'s landing, and every read is right', { timeout: HARD }, () => {
    for (const q of Q295) {
      const fig = newFigures();
      const n = chordNet(q.chords);
      runNetwork(n, q.lanes, q.roots, false, fig, q.name);
      expect(fig.failures, q.name).toEqual([]);
      expect([fig.kept, fig.cuts, fig.judged], q.name).toEqual([1, 6, 24]);
    }
    expect(Q295.map((q) => q.read)).toEqual(['cut lane:3 landing face 5', 'cut lane:4 landing face 5']);
  });

  const xy = (pts: readonly XY[]): [number, number][] => pts.map((q) => [q.x, q.y]);
""")
# LINE 7: the crossing-vertex literal
sub("""// ---- round S22: the frame-side end (line 5), the relation's tip bound (line 8 (6)) ---""","""describe('round S23, LINE 7 (notes row 184): a lane that lands ON the crossing vertex of two ways of other entities', () => {
  // way:a on y = 2000 and way:b on x = 2000, both of no width, cross at V = (2000, 2000); lane:1 (half-width 100) runs from
  // (845, 0) to V. BOTH ways pass V and neither ends there, so the lane's end is a junction end: FLAT, the line through V
  // square to the lane. BY HAND: the lane's direction is u = (1155, 2000) ⁄ 2309.55 = (0.50010, 0.86597); its end's corners are
  // V + 100 · (−0.86597, 0.50010) = (1913.4, 2050.0) → (1913, 2050) and V − the same = (2086.6, 1950.0) → (2087, 1950), and at
  // its start (758, 50) and (932, −50). Its left edge (758, 50) – (1913, 2050) meets y = 2000 at x = 1913 − 50 · 1155 ⁄ 2000 =
  // 1884.1 → 1884; its right edge (932, −50) – (2087, 1950) meets x = 2000 at y = 1950 − 87 · 2000 ⁄ 1155 = 1799.4 → 1799. So
  // the north-west quarter loses the triangle (1884, 2000) (1913, 2050) V, the south-east one (2000, 1799) (2087, 1950) V, and
  // the north-east one, which only a round cap could reach, nothing.
  it('its end is flat on either way: the three quarters it meets at the vertex alone, by hand; every face by the oracle', () => {
    const p = framed();
    const a = wayRec(p, 'way:a', [[0, 2000], [4000, 2000]]);
    const b = wayRec(p, 'way:b', [[2000, 0], [2000, 4000]]);
    setOwnerAll(p);
    const l = laneRec(p, [500, 1500], 'lane:1', [[845, 0], [2000, 2000]]);
    expect(l).toEqual([{ x: 845, y: 0 }, { x: 2000, y: 2000 }]);
    const ws = tableWidths({ 'lane:1': { halfWidthCm: 100, ends: 'round' } });
    const V = { x: 2000, y: 2000 };
    const chains: Net['chains'] = [
      { key: 'way:way:a', role: 'way', points: a, route: [a[0], V, a[a.length - 1]], closed: false, hw: null, ends: 'round' },
      { key: 'way:way:b', role: 'way', points: b, route: [b[0], V, b[b.length - 1]], closed: false, hw: null, ends: 'round' },
      { key: 'way:lane:1', role: 'way', points: l, closed: false, hw: 100, ends: 'round' },
    ];
    const truth = endsOf(chains, onFrameXY);
    expect(truth[2].junction).toEqual([false, true]);
    const want: readonly (readonly [readonly [number, number], string])[] = [
      [[500, 3500], '0,2000 1884,2000 1913,2050 2000,2000 2000,4000 0,4000'],
      [[3500, 500], '2000,0 4000,0 4000,2000 2000,2000 2087,1950 2000,1799'],
      [[3500, 3500], '2000,2000 4000,2000 4000,4000 2000,4000'],
    ];
    for (const [at, ring] of want) {
      const ex = exactRegionOfFace(p, faceAtXY(p, at), ws);
      expect(ex.ok ? T(ex.value.region) : ex.detail, at.join()).toEqual([ring]);
    }
    expect(liveL1(p).length).toBe(5);
    for (const f of liveL1(p)) {
      const ex = exactRegionOfFace(p, f, ws);
      if (!ex.ok) throw new Error(ex.detail);
      expect(clean(judge(F1(p, f), truth, ex.value.region, exemptOf(p, f, ws))), `face ${String(f)}`).toBe(true);
    }
    // the control: a round cap in the oracle's truth makes the flat end a fault in the quarter the lane never enters
    const round = truth.map((c) => ({ ...c, junction: [false, false] as const }));
    const ne = faceAtXY(p, [3500, 3500]);
    const x = exactRegionOfFace(p, ne, ws);
    expect(x.ok && clean(judge(F1(p, ne), round, x.value.region, exemptOf(p, ne, ws)))).toBe(false);
  });
});

// ---- round S22: the frame-side end (line 5), the relation's tip bound (line 8 (6)) ---""")
open(p,'w').write(s)
