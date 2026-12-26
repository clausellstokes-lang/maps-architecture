D='/home/user/maps-architecture/plat/packages/layout/test/growth/s5ab/'
def edit(f,pairs):
    s=open(D+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+f,'w').write(s)
edit('later-roads.test.ts',[
("""with a switch, by which a case makes a course fail. An unwalled stage's road is first laid forked, out in the open (M0-c-04
// S10; later-fork.test.ts): the cases here are about the road that leaves by its pick, laid where no fork is, so their forked
// courses are switched off.
""","""with a switch, by which a case makes a course fail. An unwalled stage's road is first laid forked, out in the open (M0-c-04
// S10; later-fork.test.ts), and by a pick on closed ground, at the wall's foot, only where the stage has no place at all to fork at
// (M0-c-04 S20; wall-foot.test.ts): the cases here are about the road that leaves by its pick, so such places are switched off.
"""),
("const router: { fail: (s: Search) => boolean; made: Search[]; forks: boolean } =","/** `forks` off: no place of a standing road has a price, so that the stage has none to part at. */\nconst router: { fail: (s: Search) => boolean; made: Search[]; forks: boolean } ="),
("""vi.mock('../../../src/siting/wide.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/siting/wide.js')>();
  return { ...real, stepsOf: (l: Parameters<typeof real.stepsOf>[0]): number => (router.forks ? real.stepsOf(l) : 0) };
});""","""vi.mock('../../../src/siting/geom.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/siting/geom.js')>();
  return { ...real, quot: (...a: Parameters<typeof real.quot>): number => (!router.forks && a[3] === 'cost per cm' ? Infinity : real.quot(...a)) };
});"""),
])
edit('later-fork.test.ts',[
("""  it('CITY 1 to 4: they part from standing roads, with one wall or two, 500 m or more from the frame, and none runs within 80 m outside the wall', { timeout: 240_000 }, () => {
    let other = 0;
""","""  it('CITY 1 to 4: they part from standing roads, with one wall or two, 500 m or more from the frame where their own road has such a place, and none runs within 80 m outside the wall', { timeout: 240_000 }, () => {
    let other = 0;
    let nearer = 0;
"""),
("""        const { x, y } = r.from.at;
        expect(Math.min(x - minX, maxX - x, y - minY, maxY - y)).toBeGreaterThanOrEqual(50_000);
""","""        const off = ({ x, y }: { x: number; y: number }): number => Math.min(x - minX, maxX - x, y - minY, maxY - y);
        if (off(r.from.at) < 50_000) {
          // M0-c-04 S20: the 500 m are asked road by road.
          nearer += 1;
          expect(lineOf(g, r.from.way).filter((p) => off(p) >= 50_000 && (beyond.get(keyOf(p)) ?? 0) >= 6_000)).toEqual([]);
        }
"""),
("""    expect(other).toBeLessThanOrEqual(1);
""","""    expect(other).toBeLessThanOrEqual(1);
    expect(nearer).toBeLessThanOrEqual(2);
"""),
("""/** The standing road `way` from its vertex `at` on, away from the town. */
""","""/** The vertices of the standing road `way`. */
function lineOf(g: Grown, way: string): LatticePoint[] {
  const r = g.k.resolve({ role: 'way', entity: way }, GROUND);
  const { vertices: v, halfEdges } = g.plat;
  return r.view === 'edges' ? r.runs.flatMap((run) => [...run.map((h) => halfEdges.origin[h]), halfEdges.origin[run[run.length - 1] ^ 1]].map((i) => P(v.x[i], v.y[i]))) : [];
}

/** The standing road `way` from its vertex `at` on, away from the town. */
"""),
])
