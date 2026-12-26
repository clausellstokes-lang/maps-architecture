R='/home/user/maps-architecture/plat/packages/kernel/src/insert/'
def ed(f,subs):
    s=open(R+f).read()
    for a,b in subs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('snapRound.ts',[
("""   * refuses the route (`RETRACE_DETAIL`).
   */""","""   * refuses the route (`RETRACE_DETAIL`).
   *
   * What follows a cut back to x is a function of the arena at x's mark, the vertices left out and what the reading knows
   * of its own vertices (`ctx.provenance`, which only grows, first reasons kept); the pass is counted, never read. So the
   * same two at the same mark a second time are the same state, met for ever — the route places a vertex, cuts it
   * off with the undo that kills it, and places it again —, and the reading is refused there (round S24, Q328).
   */"""),
("""    // The way on from x is a function of the arena at x's mark, what is excluded and what the reading knows of its vertices
    // (`ctx.provenance`, which only grows); the pass is counted, never read: the same three a second time, the route goes round for ever, and is refused at
    // once (round S24, Q328).
""",""),
("back to (a vertex the route placed would be left off it) nor avoid, or more than MAX_CUTS cuts.","back to (a vertex the route placed would be left off it) nor avoid, a cut that comes back to a state it has met, or\n * more than MAX_CUTS cuts."),
("/** The most cuts one segment's route makes before its reading is refused (item 130 (d); never met in the families). */","/** The most cuts one segment's route makes before its reading is refused (item 130 (d)): behind `cutTo`'s memory of the states met. */"),
("""  /** THE PAIR (round S24): the input point between two segments pa → mid → pb routed together, and its free landings. */""","""  /** THE PAIR (round S24): the input point between two segments pa → mid → pb routed together, and the points its free landings are chosen from, nearest first. */"""),
("""  /** THE FAN (round S24): three seats to pass through, their hosts split nowhere else. */""","""  /** THE FAN (round S24, `PortSearch.fans`): three seats, their hosts split nowhere else. */"""),
("""  /** The fans (`PortEnds.fan`) of the band, nearest the input first, at most FANS. */""","""  /** The fans of the band (`PortEnds.fan`), along the segment and each one's nearest the input first, at most FANS; none for a pair. */"""),
("""export const PORT_ARCS = 262_144;
""","""export const PORT_ARCS = 262_144;
/** The most arcs the searches of the fifth pass's third attempt test together (round S24); the tests lower it, no index exports this. */
let pairArcs = PORT_ARCS;
export function setPairArcs(most: number): void {
  pairArcs = most;
}
/** Has the third attempt tested its arcs? No search of it goes on, and the attempt ends. */
export function portsSpent(ctx: ChainCtx): boolean {
  return ctx.fifth?.pairs === true && (ctx.fifth.arcs ?? 0) >= pairArcs;
}
"""),
(""" * the written route, and gives up the port behind it (`giveUp`). Refuses only E_WORK_LIMIT; null when the band holds
 * more ports than PORT_MAX. Nothing written.
""",""" * the written route, and gives up the port behind it (`giveUp`). Refuses only E_WORK_LIMIT; null when the band holds
 * more ports than PORT_MAX, or the third attempt has tested its arcs (`portsSpent`). Nothing written.
 *
 * A PAIR (`ends.mid`, round S24): the bands of pa → mid and mid → pb together. A path stays in the first band until it
 * lands the middle point and in the second from there; that landing is the vertex step 2 puts the point on (`seatOf`),
 * else any port near enough — a seat, or a free point at least `minEdge` from every vertex and from every edge but at most
 * two, its `needs` as a seat's. The three landings widen their rings together.
"""),
("""  const { pa, pb } = ends;
  if (!charge(tx, INSERT_ATTRACT_QUERIES, 1)) return workLimitHit(INSERT_ATTRACT_QUERIES);
  // Everything""","""  const { pa, pb } = ends;
  if (portsSpent(ctx)) return ok(null);
  if (!charge(tx, INSERT_ATTRACT_QUERIES, 1)) return workLimitHit(INSERT_ATTRACT_QUERIES);
  // Everything"""),
("  // Every seat of a host the input segment crosses, before the thinning (`fans` reads them).\n","  // Every seat of a host the input segment crosses, before the thinning (`fans` reads them; the third attempt alone).\n"),
("    if (pm === null && inputMeets(s, t)) all.set(e, seats);","    if (ctx.fifth?.pairs === true && pm === null && inputMeets(s, t)) all.set(e, seats);"),
("""      // The third attempt's budget (round S24): its searches test PORT_ARCS arcs together, not each.
      if (ctx.fifth?.pairs === true && (ctx.fifth.arcs ?? 0) >= PORT_ARCS) return false;
      arcs += 1;
      if (ctx.fifth != null) ctx.fifth.arcs = (ctx.fifth.arcs ?? 0) + 1;
      if (!charge(tx, INSERT_ATTRACT_QUERIES, 1)) {
        over = true;
        return false;
      }
""","""      arcs += 1;
      if (!spend()) return false;
"""),
("""  const joined = (i: number, j: number): boolean => {""","""  /** One arc more: charged, and counted against the third attempt's arcs; false, and the search over, where either is spent. */
  const spend = (): boolean => {
    if (portsSpent(ctx) || !charge(tx, INSERT_ATTRACT_QUERIES, 1)) {
      over = true;
      return false;
    }
    if (ctx.fifth?.pairs === true) ctx.fifth.arcs = (ctx.fifth.arcs ?? 0) + 1;
    return true;
  };
  const joined = (i: number, j: number): boolean => {"""),
])
s=open(R+'snapRound.ts').read()
i=s.index("  /**\n   * THE FAN (round S24): where"); j=s.index("  return ok({ next, giveUp, midAt: () => middle, fans });")
s=s[:i]+'''  /**
   * THE FAN (round S24): where the input segment crosses three hosts within 2 · `minEdge` of its length, one seat on each,
   * a – b – c. The outer two are joined to b and not to one another, so each must clear the pieces of the other's host as
   * split (but a piece that ends at an end of its own host, its neighbour); few pairs do, and `next`, which reaches a seat
   * once, by the first way to it, may never meet one. Every pair of the outer hosts' seats is read, the nearest the input
   * first, and for each that stands the nearest seat of the middle host that an arc joins to both.
   */
  const fans = (): readonly (readonly Port[])[] => {
    const [dx, dy] = [pb.x - pa.x, pb.y - pa.y];
    const len2 = dx * dx + dy * dy;
    const byOff = (u: Port, w: Port): number => u.off - w.off || u.y - w.y || u.x - w.x;
    const crossed = [...all].filter(([, seats]) => seats.length > 0).map(([e, seats]) => {
      const { s, t } = edges[e];
      const along = (v: VertexId): number => (X[v] - pa.x) * dx + (Y[v] - pa.y) * dy;
      const os = orient2d(pa.x, pa.y, pb.x, pb.y, X[s], Y[s]);
      const k = ratio(os, os - orient2d(pa.x, pa.y, pb.x, pb.y, X[t], Y[t]), 'length');
      return { e, at: along(s) + (k.ok ? (along(t) - along(s)) * k.value : 0), seats: seats.map((g) => ({ ...g, off: offInput(g.x, g.y) })).sort(byOff) };
    });
    crossed.sort((u, w) => u.at - w.at);
    /** Does q, a seat of edge `own`, keep `minEdge` from the two pieces the seat r leaves of edge `host`? */
    const clears = (q: Port, own: number, r: Port, host: number): boolean => [edges[host].s, edges[host].t].every((z) => z === edges[own].s || z === edges[own].t || !segmentCloserThan(q.x, q.y, r.x, r.y, X[z], Y[z], MIN_EDGE));
    const out: Port[][] = [];
    for (let i = 0; i + 2 < crossed.length; i++) {
      const [A, B, C] = [crossed[i], crossed[i + 1], crossed[i + 2]];
      if ((C.at - A.at) * (C.at - A.at) > 4 * MIN_EDGE_SQ * len2) continue;
      // A seat whose needs lie outside the fan is none: its hosts are split nowhere else.
      const fits = (g: Port): boolean => g.needs.every((k) => k === A.e || k === B.e || k === C.e);
      const [as, bs, cs] = [A.seats.filter(fits), B.seats.filter(fits), C.seats.filter(fits)];
      const pairs: { readonly a: number; readonly c: number }[] = [];
      as.forEach((a, ia) => {
        cs.forEach((c, ic) => {
          if (!belowMinEdge(a.x, a.y, c.x, c.y) && clears(a, A.e, c, C.e) && clears(c, C.e, a, A.e)) pairs.push({ a: ia, c: ic });
        });
      });
      if (!charge(tx, INSERT_ATTRACT_QUERIES, pairs.length + 1)) return [];
      pairs.sort((u, w) => as[u.a].off + cs[u.c].off - as[w.a].off - cs[w.c].off || byOff(as[u.a], as[w.a]) || byOff(cs[u.c], cs[w.c]));
      // Each arc from an outer seat to a middle one is tested once: 0 untested, 1 joined, 2 not.
      const joins = (outer: readonly Port[]): ((io: number, ib: number) => boolean) => {
        const seen = new Uint8Array(outer.length * bs.length);
        return (io, ib) => {
          const at = io * bs.length + ib;
          if (seen[at] === 0) {
            if (!spend()) return false;
            seen[at] = openArc(outer[io], bs[ib]) ? 1 : 2;
          }
          return seen[at] === 1;
        };
      };
      const [fromA, fromC] = [joins(as), joins(cs)];
      for (const { a, c } of pairs) {
        const b = bs.findIndex((_, ib) => fromA(a, ib) && fromC(c, ib));
        if (over) return [];
        if (b >= 0 && out.push([as[a], bs[b], cs[c]]) >= FANS) return out;
      }
    }
    return out;
  };
'''+s[j:]
open(R+'snapRound.ts','w').write(s)
