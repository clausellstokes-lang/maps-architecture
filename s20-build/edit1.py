R='/home/user/maps-architecture/plat/packages/layout/src/'
def sub(f, pairs):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:80])
        s=s.replace(a,b)
    open(R+f,'w').write(s)
sub('growth/boundary.ts',[
("  outgoing,\n","  orient2d,\n  outgoing,\n"),
("import { crossParams, distToRing, lat, selfTouches, TOUCH_CM, unitOf } from","import { ccw, crossParams, distToRing, lat, openRing, selfTouches, TOUCH_CM, unitOf } from"),
("/** The re-settled field and the nodes the new roads lowered. */","""// ---- the town's outline ----------------------------------------------------------------------------------------------------

/** What `townOutline` reads beside the last stage's edge. */
export interface OutlineOf {
  /** The last wall's own line, and the two bank points of each of its water gates. */
  readonly wall: readonly LatticePoint[];
  readonly chords: readonly (readonly [LatticePoint, LatticePoint])[];
  /** The water's rings: outer ones counter-clockwise, holes clockwise. */
  readonly water: readonly (readonly LatticePoint[])[];
  /** The dry lattice points the stage holds. */
  readonly dry: readonly LatticePoint[];
}

/** A point so near a water gate's chord stands on it (cm): the overlay's rounding, twice. */
const ON_CHORD_CM = 2;

/** Does `p` stand on the chord between its two ends? */
function onChord(p: XY, [a, b]: readonly [XY, XY]): boolean {
  const [x, y] = [b.x - a.x, b.y - a.y];
  const l2 = x * x + y * y;
  const along = (p.x - a.x) * x + (p.y - a.y) * y;
  return along > 0 && along < l2 && Math.abs((p.y - a.y) * x - (p.x - a.x) * y) <= ON_CHORD_CM * Math.sqrt(l2);
}

/** Does the closed line pass from one side of the chord to the other between its two ends? One that only touches it does not. */
function passesChord(ring: readonly XY[], [a, b]: readonly [XY, XY]): boolean {
  const n = ring.length;
  const turn = (p: XY, q: XY, r: XY): number => Math.sign(orient2d(p.x, p.y, q.x, q.y, r.x, r.y));
  const side = ring.map((p) => turn(a, b, p));
  const within = (p: XY): boolean => (p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y) > 0 && (p.x - b.x) * (a.x - b.x) + (p.y - b.y) * (a.y - b.y) > 0;
  for (let i = 0; i < n; i += 1) {
    if (side[i] === 0) continue;
    // The next vertex off the chord's line; those before it stand on the line.
    let j = i + 1;
    while (side[j % n] === 0) j += 1;
    if (side[j % n] === side[i]) continue;
    if (j === i + 1 ? turn(ring[i], ring[j % n], a) * turn(ring[i], ring[j % n], b) < 0 : Array.from({ length: j - i - 1 }, (_, q) => ring[(i + 1 + q) % n]).some(within)) return true;
  }
  return false;
}

/**
 * The outline of a town with land outside its last wall (M0-c-04 S20; Q364): the outer ring of the last stage's `edge` and the land that
 * wall's own line holds, together. The edge is a smoothed level set and the wall a course laid beside it, so each holds ground the other
 * leaves; all the ground inside the wall is the town's, and so is a pocket the two lines close off between them.
 *   * Where the edge leaves none of the wall's land out it is the outline itself, and no overlay's ring is taken.
 *   * Where the edge crosses the chord of a water gate, the water it holds beyond the wall there, touching that chord, is the river's:
 *     the outline comes along the bank to the gate and runs over the whole chord. Water by which alone ground of the stage hangs on
 *     the town (a dry lattice point it holds) stays.
 *   * No vertex of the outline stands on such a chord between its banks, so that the wall over the water stays one edge.
 * The largest ring; E_INVARIANT where there is none. The stage's own records keep the edge as it is.
 */
export function townOutline(edge: readonly LatticePoint[], of: OutlineOf, k: Kernel): KernelResult<LatticePoint[]> {
  type Rings = readonly (readonly LatticePoint[])[];
  const wall = ccw(openRing(of.wall));
  const over = (op: 'difference' | 'intersection' | 'union', a: Rings, b: Rings): Rings => {
    const r = k.geom.booleans(op, a.map((x) => x.slice()), b.map((x) => x.slice()), 'nonzero');
    if (!r.ok) throw new OverlayRefused(r.code, r.detail);
    return r.value;
  };
  const outer = (rings: Rings): Rings => rings.filter((r) => area2Of(r) > 0);
  const largest = (rings: Rings): readonly LatticePoint[] | null => rings.reduce<readonly LatticePoint[] | null>((m, r) => (area2Of(r) > (m === null ? 0 : area2Of(m)) ? r : m), null);
  /** The ring without its vertices on the chords, where it is still a simple one. */
  const bare = (ring: readonly LatticePoint[]): LatticePoint[] => {
    const less = ring.filter((p) => !of.chords.some((c) => onChord(p, c)));
    return less.length < ring.length && ringIsSimple(less) ? less : ring.slice();
  };
  try {
    if (outer(over('difference', [wall], [edge])).length === 0) return ok(bare(edge));
    let own: Rings = [edge];
    let whole = largest(over('union', own, [wall]));
    const passed = of.chords.filter((c) => passesChord(edge, c));
    if (passed.length > 0) {
      const wet = over('intersection', over('difference', [edge], [wall]), of.water);
      const held = of.dry.filter((p) => insideRing(edge, p) && !insideRing(wall, p, true));
      for (const piece of outer(wet).filter((r) => r.some((p) => passed.some((c) => onChord(p, c))))) {
        const less = over('difference', own, [piece]);
        const ring = largest(over('union', less, [wall]));
        if (ring === null || !held.every((p) => insideRing(ring, p, true))) continue;
        [own, whole] = [less, ring];
      }
    }
    return whole === null ? err('E_INVARIANT', "the town's outline: the last stage's edge and the last wall have no ring together") : ok(bare(whole));
  } catch (e) {
    if (e instanceof OverlayRefused) return err(e.code, `the town's outline: ${e.message}`);
    throw e;
  }
}

/** An overlay's refusal on its way out of `townOutline`. */
class OverlayRefused extends Error {
  constructor(readonly code: KernelCode, detail: string) {
    super(detail);
  }
}

/** The re-settled field and the nodes the new roads lowered. */"""),
])
