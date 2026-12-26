import re
R='/home/user/maps-architecture/plat/packages/kernel/src/insert/'
def ed(f,subs):
    s=open(R+f).read()
    for a,b in subs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+f,'w').write(s)
src=open(R+'insertChain.ts').read()
i=src.index("    /** The paths of one search written and judged in turn (`portRoute`)")
j=src.index("    /** W_ATTRACTED at an input point the port route landed elsewhere. */")
new='''    /**
     * The paths of one search in turn (`portRoute`, `pairRoute`): each written and judged by `write`, which answers what the
     * path keeps, or the port behind its refusal (none known: null), or 'stop' at the work limit. A path refused is undone
     * and the search goes on without that port, at most PORT_PATHS paths; null when none stands, everything back to `from`.
     */
    const firstPath = <T>(from: Mark, a: VertexId, b: VertexId, search: PortSearch, write: (path: readonly Port[]) => { readonly kept: T } | { readonly blame: Blame | null } | 'stop'): T | null => {
      for (let tried = 0; tried < PORT_PATHS; tried++) {
        const path = search.next();
        if (path === null) return null;
        const w = write(path);
        if (w === 'stop') break;
        if ('kept' in w) return w.kept;
        const { blame } = w;
        rollback(ctx, log, from);
        // A joined end is never given up: the nearest port to it is, or, on a path of joined ends alone, nothing is left.
        const free = (i: number): boolean => i >= 0 && i < path.length && !(i === 0 && a >= 0) && !(i === path.length - 1 && b >= 0);
        const start = blame === null ? path.length - 1 : blame.port;
        const port = [start, start - 1, start + 1, ...path.keys()].find(free);
        if (port === undefined) return null;
        search.giveUp(path[port], blame !== null && blame.host && port === blame.port);
      }
      rollback(ctx, log, from);
      return null;
    };
    /** `portRoute`'s paths of one search, each judged whole: the ends as written, and the mark before the end's part. */
    const portPaths = (from: Mark, a: VertexId, b: VertexId, pa: LatticePoint, pb: LatticePoint, search: PortSearch): { a: VertexId; b: VertexId; landMark: Mark } | null =>
      firstPath(from, a, b, search, (path) => {
        let landMark = from;
        const w = writePorts(ctx, path, a, b, () => {
          landMark = markOf(ctx, log);
        });
        if (!w.ok) return w.refusal.code === 'E_WORK_LIMIT' ? 'stop' : { blame: { port: w.at, host: false } };
        const va = w.vertices[0];
        const vb = w.vertices[w.vertices.length - 1];
        const breach = wholeBreach(ctx, from, [va, vb]);
        if (breach !== null || outsideL0(ctx, from) || !inFidelity(ctx, from, pa, pb)) return { blame: breach === null ? null : portBehind(path, w.vertices, breach) };
        if (a < 0) warnMoved(pa, path[0]);
        if (b < 0) warnMoved(pb, path[path.length - 1]);
        if (ctx.fifth != null) ctx.fifth.viaPorts = true;
        return { kept: { a: va, b: vb, landMark } };
      });
    /**
     * THE PAIR (round S24, LINE 1): two segments of the run, pa → pm → pb (of input index `aIdx`, `mIdx`, `idx`), routed
     * together through the ports of both bands, everything undone back to `from` first; pm's landing is a port chosen with
     * the way on from it — one that keeps clearance only once the second segment leaves it for the right neighbour, or
     * the one side of a fan the second segment can go on from. A path is written in two parts, each judged by the bound of
     * its own segment, the whole by clearance and the frame; else as `portRoute`. Returns the three vertices and the mark
     * before the second part.
     */
    const pairRoute = (from: Mark, a: VertexId, aIdx: number, mIdx: number, b: VertexId, idx: number): { a: VertexId; m: VertexId; b: VertexId; landMark: Mark } | null => {
      rollback(ctx, log, from);
      const [pa, pm, pb] = [dec.points[aIdx], dec.points[mIdx], dec.points[idx]];
      const aFree = a >= 0 ? ok([]) : freeSpots(ctx, pa, raysFrom(pa), PORT_SPOTS, true);
      const bFree = b >= 0 ? ok([]) : freeSpots(ctx, pb, raysFrom(pb), PORT_SPOTS, true);
      if (!aFree.ok || !bFree.ok) return null;
      const found = portSearch(ctx, { pa, pb, a, b, aFree: aFree.value, bFree: bFree.value, mid: { at: pm, free: raysFrom(pm) }, ownPairs: priorPairs(ctx), ownVertices: priorPath(ctx, a, b) });
      if (!found.ok || found.value === null) return null;
      const search = found.value;
      return firstPath(from, a, b, search, (path) => {
        const mAt = search.midAt();
        const w1 = writePorts(ctx, path.slice(0, mAt + 1), a, -1, () => {});
        if (!w1.ok) return w1.refusal.code === 'E_WORK_LIMIT' ? 'stop' : { blame: { port: w1.at, host: false } };
        const inA = inFidelity(ctx, from, pa, pm);
        const landMark = markOf(ctx, log);
        const w2 = writePorts(ctx, path.slice(mAt), w1.vertices[mAt], b, () => {});
        if (!w2.ok) return w2.refusal.code === 'E_WORK_LIMIT' ? 'stop' : { blame: { port: mAt + w2.at, host: false } };
        const vertices = [...w1.vertices, ...w2.vertices.slice(1)];
        const [va, vm, vb] = [vertices[0], vertices[mAt], vertices[vertices.length - 1]];
        const breach = wholeBreach(ctx, from, [va, vm, vb]);
        if (breach !== null || !inA || outsideL0(ctx, from) || !inFidelity(ctx, landMark, pm, pb)) return { blame: breach === null ? null : portBehind(path, vertices, breach) };
        if (a < 0) warnMoved(pa, path[0]);
        warnMoved(pm, path[mAt]);
        if (b < 0) warnMoved(pb, path[path.length - 1]);
        if (ctx.fifth != null) ctx.fifth.viaPorts = true;
        return { kept: { a: va, m: vm, b: vb, landMark } };
      });
    };
'''
src=src[:i]+new+src[j:]
open(R+'insertChain.ts','w').write(src)
ed('insertChain.ts',[
("import { rowsOfKey,\n  addRole,","import {\n  addRole,"),
("  roleInfo,\n  rowsOn,","  roleInfo,\n  rowsOfKey,\n  rowsOn,"),
("portSearch, type PortSearch, OVER_LIMIT, recordHolding, RETRACE_DETAIL, routeAlongExisting, share, snapRound, writeEdge, writePorts, type ClearanceBreach, type Port }","portSearch, portsSpent, OVER_LIMIT, recordHolding, RETRACE_DETAIL, routeAlongExisting, share, snapRound, writeEdge, writePorts, type ClearanceBreach, type Port, type PortSearch }"),
("    const portBehind = (path: readonly Port[], vertices: readonly VertexId[], breach: ClearanceBreach): { readonly port: number; readonly host: boolean } | null => {","    const portBehind = (path: readonly Port[], vertices: readonly VertexId[], breach: ClearanceBreach): Blame | null => {"),
("/** A ring's walk whose back-pass closing segment retraced","/** The port that answers for a port path refused, by its place on the path; `host`: its whole host does. */\ninterface Blame {\n  readonly port: number;\n  readonly host: boolean;\n}\n\n/** A ring's walk whose back-pass closing segment retraced"),
("     * or the work limit reached included), everything back to `from`: the pass's refusal then stands.\n     */","     * or the work limit reached included), everything back to `from`: the pass's refusal then stands. In the pass's third\n     * attempt (round S24) the route is asked once more through each fan of the band (`PortSearch.fans`).\n     */"),
("      // Then through each fan of the band (round S24).\n",""),
("""      /**
       * The pair in the fifth pass's place of last resort (round S24): the segment into point `j` that nothing routes, with the
       * segment after it (`from`, `end` as `byPorts` reads them), else with the one before it. Returns how many points
       * the walk has moved on past `j` (1 or 0), or null when neither pair keeps a route.
       */""","""      /**
       * The last reading of the fifth pass's third attempt (round S24, LINE 1): the segment into the run's point `j` that
       * nothing routes — the closing segment for j = k —, as a pair (`pairRoute`) with the segment after it (`from` and `end`
       * as `byPorts` reads them; the end still to land), else with the one before it, whose end this loop landed. The walk
       * is moved on to the pair's end; returns how many points past `j` that is (1 or 0), or null when neither pair keeps a route.
       */"""),
("""          if (byPorts(j, markOf(ctx, log), v) !== null) continue;
          // The start landed again with the segment is undone with it: nothing stands to route on from.
          if (joint) {
            const by = byPair(j, prevLand as Mark, v);
            if (by === null) return refuse({ code: 'E_INVARIANT', detail: 'insert: no port route from the run\\'s first point' });
            j += by;
            continue;
          }
""","""          if (byPorts(j, markOf(ctx, log), v) !== null) continue;
          // The start landed again with the segment is undone with it: nothing stands to route on from.
          if (joint) {
            const by = byPair(j, prevLand as Mark, v);
            if (by === null) return refuse({ code: 'E_INVARIANT', detail: 'insert: no port route from the run\\'s first point' });
            j += by;
            continue;
          }
          // The third attempt ends with its arcs (round S24).
          if (portsSpent(ctx)) return refuse({ code: 'E_INVARIANT', detail: 'insert: the port route has tested its arcs' });
"""),
("""  // E_LEVEL (`beyondL0`): no route of it can be lawful, and its refusal names the rule, not the bound (LINE 2).
""","""  // E_LEVEL (`beyondL0`): no route of it can be lawful, and its refusal names the rule, not the bound (LINE 2).
  //
  // Round S24: where the second attempt has ended as the first did, a third is made as it, with two readings behind the
  // port route: the fan (`PortSearch.fans`) and the pair (`byPair`). Neither is asked before, so a chain an earlier
  // attempt commits meets none of them; its searches test PORT_ARCS arcs together, and past that the attempt ends.
"""),
])
s=open(R+'insertChain.ts').read()
i=s.index("    const meter = (globalThis"); j=s.index("    ctx.fifth = null;\n    ctx.chainPath = null;\n    if (fifth.ok) result = fifth;")
s=s[:i]+'''    let fifth = attempt(true, null, true);
    const again = (): boolean => !fifth.ok && (!reentered(fifth) || ctx.fifth?.viaPorts === true) && fifth.code !== 'E_WORK_LIMIT';
    if (again()) fifth = attempt(true, null, true, true);
    if (again()) fifth = attempt(true, null, true, true, true);
'''+s[j:]
open(R+'insertChain.ts','w').write(s)
ed('stretch.ts',[
("the port route, `twisted` that a run of it is no simple path or ring — together they end the pass (insertChain).\n","the port route, `twisted` that a run of it is no simple path or ring — together they end the pass (insertChain).\n   * `pairs` (round S24): the pass read a third time, with the fan and the pair behind the port route; `arcs` the arcs its\n   * searches have tested so far.\n"),
("  /** Per mark cut back to, the ways on tried from it (`cutTo`): the same way a second time never ends (round S24). */\n","  /** Per mark cut back to, the ways on from it tried so far (snapRound.ts `cutTo`): the same way a second time would never end (round S24, Q328). */\n"),
])
