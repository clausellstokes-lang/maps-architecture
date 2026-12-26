p='/home/user/maps-architecture/plat/packages/layout/src/growth/boundary.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r("olderStrips(kernel, arena, k, course.joined, widths.outer);","olderStrips(kernel, arena, k, course.joined, t.line, widths.outer);")
r("""/** A buffered strip line takes the vertices""","""/** Along the shared stretch the ring stands this far beyond the older wall's setback (cm): the later line there is that one to a hand's breadth, and is none. */
const BEYOND_STRIP_CM = 100;
/** A point of the later wall this near the older one's line is on it (cm). */
const ON_WALL_CM = 2;
/** A buffered strip line takes the vertices""")
r(""" * the ring alone). So the later wall has strips where it runs alone and none of its own on the shared stretch. Each point of the ring is the vertex of an
 * earlier wall's setback edges within `SAME_STRIP_CM` where one is, so that the two lines meet in one vertex.
 */
function olderStrips(kernel: Kernel, key: PlatKey, k: number, older: readonly LatticePoint[], outerCm: number): KernelResult<StripStop> {""",""" * the ring alone). So the later wall has strips where it runs alone and none of its own on the shared stretch. Each point of the ring
 * is the vertex of an earlier wall's setback edges within `SAME_STRIP_CM` where one is, so that the two lines meet in one vertex;
 * and along the outside of a shared stretch, from the point where the later wall's own outer line comes to it, the ring stands
 * `BEYOND_STRIP_CM` farther out (`beyondShared`).
 */
function olderStrips(kernel: Kernel, key: PlatKey, k: number, older: readonly LatticePoint[], later: readonly LatticePoint[], outerCm: number): KernelResult<StripStop> {""")
r("""  return ok({ kind: 'water', gate: `enceinte:${String(k - 1)}`, ring: openRing(points) });
}
""","""  return ok({ kind: 'water', gate: `enceinte:${String(k - 1)}`, ring: beyondShared(ccw(openRing(points)), older, later, outerCm) });
}

/**
 * The ring about the older wall with its part along each shared stretch moved out by `BEYOND_STRIP_CM`. A stretch is a run of points of
 * the later wall `later` (counter-clockwise, as the ring) on the older one's line; the part of the ring goes from where the outer
 * line of the side that comes to it meets the ring to where that of the side that leaves it does.
 */
function beyondShared(ring: readonly XY[], older: readonly XY[], later: readonly XY[], outerCm: number): XY[] {
  const n = later.length;
  const at = (i: number): XY => later[((i % n) + n) % n];
  const on = later.map((q) => distToRing(q, older) < ON_WALL_CM);
  /** Where the line `outerCm` outside the side from a to b meets the ring, the nearest to w: the side of the ring and the point. */
  const meets = (a: XY, b: XY, w: XY): { side: number; at: XY } | null => {
    const u = unitOf({ x: b.x - a.x, y: b.y - a.y });
    if (u === null) return null;
    const move = (q: XY, on1: number): XY => ({ x: q.x + u.y * outerCm + u.x * on1, y: q.y - u.x * outerCm + u.y * on1 });
    const [c, d] = [move(a, -2 * outerCm), move(b, 2 * outerCm)];
    let best: { side: number; at: XY } | null = null;
    ring.forEach((p, i) => {
      const x = crossParams(c, d, p, ring[i + 1 === ring.length ? 0 : i + 1]);
      if (x === null) return;
      const q = { x: c.x + x.t * (d.x - c.x), y: c.y + x.t * (d.y - c.y) };
      if (best === null || d2(q, w) < d2(best.at, w)) best = { side: i, at: q };
    });
    return best;
  };
  const out = new Map<number, XY[]>();
  const gone = new Set<number>();
  for (let i = 0; i < n; i += 1) {
    if (!on[i] || on[(i + n - 1) % n]) continue;
    let j = i;
    while (on[(j + 1) % n] && j < i + n) j += 1;
    const [a, b] = [meets(at(i - 1), at(i), at(i)), meets(at(j), at(j + 1), at(j))];
    if (a === null || b === null) continue;
    const far = (q: XY): XY => {
      const u = unitOf({ x: q.x - nearestOn(q, older).x, y: q.y - nearestOn(q, older).y }) ?? { x: 0, y: 0 };
      return { x: q.x + u.x * BEYOND_STRIP_CM, y: q.y + u.y * BEYOND_STRIP_CM };
    };
    const between: XY[] = [];
    for (let v = (a.side + 1) % ring.length; v !== (b.side + 1) % ring.length; v = (v + 1) % ring.length) {
      gone.add(v);
      between.push(far(ring[v]));
    }
    const u = unitOf({ x: b.at.x - a.at.x, y: b.at.y - a.at.y }) ?? { x: 0, y: 0 };
    const [first, last] = [between[0] ?? b.at, between[between.length - 1] ?? a.at];
    const step = (q: XY, to: XY): XY => {
      const v = unitOf({ x: to.x - q.x, y: to.y - q.y }) ?? u;
      return far({ x: q.x + v.x * BEYOND_STRIP_CM, y: q.y + v.y * BEYOND_STRIP_CM });
    };
    out.set(a.side, [a.at, step(a.at, first), ...between, step(b.at, last), b.at]);
  }
  return ring.flatMap((q, i) => [...(gone.has(i) ? [] : [q]), ...(out.get(i) ?? [])]);
}

/** The point of the closed line nearest q. */
function nearestOn(q: XY, line: readonly XY[]): XY {
  let best = footOn(q, line[line.length - 1], line[0]);
  for (let i = 0; i + 1 < line.length; i += 1) {
    const f = footOn(q, line[i], line[i + 1]);
    if (f.d2 < best.d2) best = f;
  }
  return best.at;
}
""")
r("import { crossParams, d2, distToRing, inside,","import { ccw, crossParams, d2, distToRing, footOn, inside,")
open(p,'w').write(s)
