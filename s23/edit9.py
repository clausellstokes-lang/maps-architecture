D='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/'
p=D+'derived.test.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
sub("""// difference is the construction's case, listed; (e) A FOLDED WAY: where a leg of an open way passes within attractCm of
// one of the way's points that is not its own end, the insertion routes that leg through the point, so the leg lies on
// the way's other leg and the arena holds one run with a free end where the way was drawn to turn. Such a way's truth is
// its STORED route (its placed points in the order the run passes them); every other way keeps its placed points. The
// case is told by the distances between the way's own points and legs (`foldsOnItself`), never by a warning or a read;
// each network that needs it is counted, and a seeded property allows max(1, networks ⁄ 50) of them (`foldedWithin`).
""","""// difference is the construction's case, listed; (e) A FOLDED WAY: where the insertion lays a leg of an open way on the
// way's other leg — the leg passes within attractCm of one of the way's points that is not its own end, or, some 27 to 55 cm
// from it, is routed there all the same — the arena holds one run with a free end where the way was drawn to turn. Such a
// way's truth is its STORED route (its placed points in the order the run passes them); every other way keeps its placed
// points. The case is told by WHAT THE ARENA HOLDS (`storedRoute`, round S23): the way's own rows walk as one run with an
// end that is no end of the placed points — never by a distance alone (it missed the second form), a warning or a read; each
// network that needs it is counted, and a seeded property allows max(1, networks ⁄ 50) of them (`foldedWithin`).
""")
i=s.index("/** Does an open way's leg pass within attractCm of one of the way's points that is not the leg's own end (reading (e))? */"); j=s.index("/** B-FUZZ's network (support.ts `network`), built by the test's own builder",i)
s=s[:i]+"""/** The nearest an open way's leg passes to one of the way's points that is not the leg's own end (cm; ∞ where the way has one leg). */
function legGap(pts: readonly XY[]): number {
  let d = Infinity;
  for (let k = 0; k + 1 < pts.length; k += 1) for (let j = 0; j < pts.length; j += 1) if (j !== k && j !== k + 1) d = Math.min(d, segDist(pts[j], pts[k], pts[k + 1]));
  return d;
}

/**
 * The stored route of an open way that folded onto itself (reading (e)), told by the arena alone: its L1 edges walk as one run
 * through every placed point, and an end of the run is no end of the placed points. The placed points in the order the run
 * passes them, the one drawn first before the one drawn last; null where the run ends where the way was drawn to end. Throws
 * where the edges are not one such run though a leg passes within attractCm of another point of the way: no truth is known.
 */
function storedRoute(p: Plat, entity: string, placed: readonly XY[]): XY[] | null {
  const text = (q: XY): string => `${String(q.x)},${String(q.y)}`;
  const ends = routeVertices(p, 'way').get(entity) ?? [];
  const next = new Map<string, string[]>();
  for (let i = 0; i < ends.length; i += 2) {
    const [a, b] = [text(ends[i]), text(ends[i + 1])];
    next.set(a, [...(next.get(a) ?? []), b]);
    next.set(b, [...(next.get(b) ?? []), a]);
  }
  const free = [...next].filter(([, l]) => l.length === 1).map(([q]) => q);
  const run: string[] = [];
  for (let at: string | undefined = free[0]; at !== undefined; at = next.get(at)?.find((q) => !run.includes(q))) run.push(at);
  const on = placed.filter((q) => run.includes(text(q))).sort((a, b) => run.indexOf(text(a)) - run.indexOf(text(b)));
  if (free.length !== 2 || run.length !== next.size || [...next.values()].some((l) => l.length > 2) || on.length !== placed.length) {
    if (legGap(placed) <= LATTICE.attractCm) throw new Error(`test: ${entity} is not stored as one run through its placed points`);
    return null;
  }
  const drawn = [text(placed[0]), text(placed[placed.length - 1])];
  if (free.every((q) => drawn.includes(q))) return null;
  return on.indexOf(placed[0]) < on.indexOf(placed[placed.length - 1]) ? on : on.reverse();
}

"""+s[j:]
sub("""    let points = placed;
    if (c.kind !== 'ring' && new Set(placed.map((q) => `${String(q.x)},${String(q.y)}`)).size === placed.length && foldsOnItself(placed)) {
      points = storedRoute(p, `way:${String(i)}`, placed);
      folded.push(`way:way:${String(i)}`);
    }
""","""    const stored = c.kind !== 'ring' && new Set(placed.map((q) => `${String(q.x)},${String(q.y)}`)).size === placed.length ? storedRoute(p, `way:${String(i)}`, placed) : null;
    const points = stored ?? placed;
    if (stored !== null) folded.push(`way:way:${String(i)}`);
""")
# rename local legGap in near-miss test
s=s.replace("const legGap = (n: Net): number => segDist({ x: 0, y: 3749 }","const backGap = (n: Net): number => segDist({ x: 0, y: 3749 }").replace("expect(legGap(outside))","expect(backGap(outside))").replace("expect(legGap(inside))","expect(backGap(inside))")
open(p,'w').write(s)
