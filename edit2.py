B='/home/user/maps-architecture/plat/packages/layout/src/siting/'
def ed(f,reps):
    s=open(B+f).read()
    for a,b in reps:
        assert s.count(a)==1,(f,s.count(a),a)
        s=s.replace(a,b)
    open(B+f,'w').write(s)
ed('types.ts',[
("""  picks: GatePick[];
  routes: GateRoute[];
  field: Field;""","""  picks: GatePick[];
  /** The routes in the courses S4 commits and the strips are cut along: those of (5) to (7), each laid again where it doubles back (C-0603). */
  routes: GateRoute[];
  /** `field`'s road set: the routes as (5) solved them, a rerouted one as rerouted. Whoever recomputes `field` reads these. */
  solvedRoutes: GateRoute[];
  field: Field;"""),
("""  /** route.nodes charged: the tree's settled nodes, then each route's A*. */
  work""","""  /** route.nodes charged: the tree's settled nodes, then each route's searches. */
  work"""),
("""  gatesDropped: number;
}""","""  gatesDropped: number;
  /** Per gate, in the gates' order: the length (cm) of its whole route that lies nearer than `primary`'s separation to another leg of it. */
  nearCm: number[];
  /** The pairs of routes that meet, part and meet again: S4 joins them where they meet. */
  meetAgain: number;
}"""),
("""  /** Index of the pick within `nodes` (after a reroute, at most the gate's inside node). */""","""  /** Index of the pick within `nodes`; on a route that no longer passes it, at most the gate's inside node's. */"""),
("""  /** The least-cost outward direction from the pick to the frame (cdeg), or the requested bearing. */
  bearingCdeg""","""  /** The direction from the pick to the rim node the route ends at (cdeg; after a reroute, from its gate), or the requested bearing. */
  bearingCdeg"""),
("""  /** route.nodes charged by the heap A* beyond the pick. */
  charged""","""  /** route.nodes charged by the route's searches beyond the pick. */
  charged"""),
("""  /** The bearing it serves when one was requested (cdeg); absent: the route's least-cost outward bearing. */""","""  /** The bearing it serves when one was requested (cdeg); absent: its own radius from the nucleus, or the cheapest way out (C-0603). */"""),
("""  /** The candidate nodes in score order, the pick first (F-WALL's re-draw reads the next, §4.2 S3 (7)). */""","""  /** The candidate nodes in score order, the pick first (F-WALL's re-draw takes one not yet offered, §4.2 S3 (7)). */"""),
("""  /** The pick ordinal whose gate it coincided with (−1 for a reroute). */""","""  /** The pick ordinal whose gate it stood too near to (−1 for a reroute). */"""),
])
ed('slice.ts',[
("""// F-WALL's gate rungs (§4.2 S3 (7), §5.2; C-0085): two routes that first reach T = t₁ at one point cannot both be
// gates; the later pick is re-drawn from its next ranked candidate (≤ 3 attempts), then dropped and reported. Each
// re-draw""","""// F-WALL's gate rungs (§4.2 S3 (7), §5.2; C-0085, C-0603): two routes that leave the stage at one point, or at most walls.json's
// `gateLaw.apartM` apart, cannot both be gates; the later pick is re-drawn from its ranked candidates (`nextPlace`: the first well
// apart from every other gate, else the next not yet offered; ≤ 3 attempts), then dropped and reported. Each re-draw"""),
("""// The wall's course may slide""","""// A route that doubles back on itself is laid again when all this has settled (course.ts, called in `finish`; C-0603): `routes` are
// the courses S4 commits, `solvedRoutes` the list T was last derived from. T, the boundary and the gates are the latter's.
// The wall's course may slide"""),
("""import { fieldT, stageThreshold, type FieldOptions } from './field.js';""","""import { layCourses, meetAgain } from './course.js';
import { fieldT, stageThreshold, type FieldOptions } from './field.js';"""),
("""import { bearingCdeg, distToSegment2, HA_CM2, quot } from './geom.js';""","""import { angularGap, bearingCdeg, distToSegment2, HA_CM2, quot } from './geom.js';"""),
("""/** The first pair of gates at one point, as [earlier, later] route positions, or null. */
function coincidence(gates: readonly (Gate | null)[]): [number, number] | null {""","""/** The first pair of gates at most `apartCm` apart in a straight line, as [earlier, later] route positions, or null. */
function coincidence(gates: readonly (Gate | null)[], apartCm: number): [number, number] | null {"""),
("""      if (a !== null && a.at.x === b.at.x && a.at.y === b.at.y) return [i, j];
    }
  }
  return null;
}
""","""      if (a === null) continue;
      const dx = a.at.x - b.at.x;
      const dy = a.at.y - b.at.y;
      if (dx * dx + dy * dy <= apartCm * apartCm) return [i, j];
    }
  }
  return null;
}

/**
 * The place in its ranked list a pick is drawn again to (§4.2 S3 (7); C-0603), of those not yet `offered`: the first in rank
 * order whose bearing from the nucleus stands at least half the even spacing of the `n` gates asked (180 degrees ÷ n) from
 * every gate in `standing`; where none does, the first; −1 where every place has been offered. A place beside the gate it is
 * drawn away from would give that gate its twin again.
 */
function nextPlace(lattice: Lattice, ranked: readonly number[], offered: ReadonlySet<number>, standing: readonly LatticePoint[], n: number, centre: LatticePoint): number {
  const gateBearings = standing.map((p) => bearingCdeg(p.x - centre.x, p.y - centre.y));
  let next = -1;
  for (let i = 0; i < ranked.length; i += 1) {
    if (offered.has(i)) continue;
    if (next === -1) next = i;
    const p = lattice.points[ranked[i]];
    const bearing = bearingCdeg(p.x - centre.x, p.y - centre.y);
    if (gateBearings.every((b) => angularGap(b, bearing) * n >= 18_000)) return i;
  }
  return next;
}
"""),
("""  const attempts = new Map<number, number>();
""","""  const attempts = new Map<number, number>();
  // Per re-drawn pick, by its ordinal, the places of its ranked list it has been offered: its first is the pick itself.
  const offered = new Map<number, Set<number>>();
  const apartCm = site.tables.table('walls').num('gateLaw', 'apartM') * 100;
"""),
("""  const first = gateRoutes(tree, picks, { nodeLimit: limit });""","""  const routeOpts = { nodeLimit: limit, centre: site.centre };
  const first = gateRoutes(tree, picks, routeOpts);"""),
("""    const b = boundaryOf(lattice, routes.map((r) => solvedAs.get(r.ordinal) ?? r), routes, a1, areaCm2, round, opts.pull);
    const hit = coincidence(b.gates);""","""    const solvedRoutes = routes.map((r) => solvedAs.get(r.ordinal) ?? r);
    const b = boundaryOf(lattice, solvedRoutes, routes, a1, areaCm2, round, opts.pull);
    const hit = coincidence(b.gates, apartCm);"""),
("""      if (tried < GATE_REDRAWS && tried + 1 < p.ranked.length) {
        attempts.set(later, tried + 1);
        const to = p.ranked[tried + 1];""","""      const seen = offered.get(later) ?? new Set([0]);
      const standing = b.gates.filter((g) => g !== null && g.ordinal !== later).map((g) => (g as Gate).at);
      const place = tried < GATE_REDRAWS ? nextPlace(lattice, p.ranked, seen, standing, n, site.centre) : -1;
      if (place !== -1) {
        attempts.set(later, tried + 1);
        offered.set(later, seen.add(place));
        const to = p.ranked[place];"""),
("""        const again = gateRoutes(tree, [moved], { nodeLimit: limit });""","""        const again = gateRoutes(tree, [moved], routeOpts);"""),
("""limit, shut.get(r.ordinal)) :""","""limit, shut.get(r.ordinal), site.centre) :"""),
("""    return finish(site, thePlaza, lattice, pickSet, n, picks, routes, b, round, rungs, unserved, work, limit);""","""    return finish(site, thePlaza, lattice, pickSet, n, picks, routes, solvedRoutes, b, round, rungs, unserved, work, limit);"""),
("""  routes: GateRoute[],
  b: ReturnType<typeof boundaryOf>,
  round: Round,
  rungs""","""  settledRoutes: GateRoute[],
  solvedRoutes: GateRoute[],
  b: ReturnType<typeof boundaryOf>,
  round: Round,
  rungs"""),
("""  const { set, gates } = pinGates(lattice, b.field, b.threshold.t, round, b.gates.filter((g) => g !== null));
  const gateSites""","""  const pinned = pinGates(lattice, b.field, b.threshold.t, round, b.gates.filter((g) => g !== null));
  // The courses S4 commits: each gate's lattice edge stays, so do the boundary and T.
  const nearCm = site.tables.table('ways').num('primary', 'separationM') * 100;
  const laid = layCourses(lattice, settledRoutes, pinned.gates, { selected: b.set.selected, picks, nearCm, limit });
  const { routes, gates } = laid;
  const gateSites"""),
("""    routes,
    field: b.field,""","""    routes,
    solvedRoutes,
    field: b.field,"""),
("""    levelSet: set,
    gates,""","""    levelSet: pinned.set,
    gates,"""),
("""      work: { 'route.nodes': work },""","""      work: { 'route.nodes': work + laid.settled },"""),
("""      gatesDropped: Math.max(0, n - gates.length),""","""      gatesDropped: Math.max(0, n - gates.length),
      nearCm: laid.nearCm,
      meetAgain: meetAgain(routes),"""),
])
