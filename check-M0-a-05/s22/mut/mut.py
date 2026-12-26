#!/usr/bin/env python3
"""mut.py <mirror plat dir> <id> : applies ONE mutant to the mirror's kernel sources (each replacement must match exactly once).
mut.py --list : the ids. mut.py --kill <id> : the mutant's kill set (test files). mut.py --what <id> : one line."""
import sys
R='packages/kernel/src/insert/rewalk.ts'; I='packages/kernel/src/insert/insertChain.ts'; S='packages/kernel/src/insert/snapRound.ts'
T='packages/kernel/test/insert/step3-5/'
K1=[T+'clearGround.test.ts',T+'rewalk.test.ts']
K2=[T+'clearGround.test.ts']
K3=[T+'gateEnds.test.ts']
K4=[T+'takenBack.test.ts']
K5=[T+'gateEnds.test.ts',T+'gates.test.ts',T+'router.test.ts',T+'fifthPass.test.ts']
LOOP="""    for (const b of boxes) {
      if (left.length === 0) break;
      left = left.filter((f) => {
        if (boxes.length > 1 && !foundIn(f, b)) return true;
        addRecord(f);
        return false;
      });
    }"""
KEPT_PUSH="  for (const w of kept) log.writes.push(w);"
KEPT="  const kept = log.writes.slice(m.log).filter((w) => isItemLive(p, { kind: w.kind, level: w.level, slot: w.slot }));"
SEATA="  const seatA = ends.a >= 0 ? null : seatOf(pa);"
SEATB="  const seatB = ends.b >= 0 ? null : seatOf(pb);"
PAIRS="    const pairs = (ends.a >= 0 ? [-1] : seatA !== null ? [0] : PORT_RINGS).flatMap((ra) => (ends.b >= 0 ? [-1] : seatB !== null ? [0] : PORT_RINGS).map((rb) => [ra, rb] as const));"
SHORT="      const short = shortcut && ctx.chainPath === 'watch' && ctx.extended !== true && ctx.own == null && nothingFiner(p, n);"
TAKE="        if (v < 0 && short && prev >= 0 && pprev >= 0 && tx.work.total + spent <= tx.workLimit && clearGround(ctx, pprev, prev, dec.points[idx])) {"
LEN="  if (dx * dx + dy * dy < 4 * ATTRACT_SQ || ux * ux + uy * uy < 4 * ATTRACT_SQ || ux * dx + uy * dy > 0) return false;"
M={
 # LINE 1
 'a1':('answers taken without the edge\'s own test (brief)',K1,[(R,"        if (boxes.length > 1 && !foundIn(f, b)) return true;\n","")]),
 'a2':('the first edge of a group asked alone (brief)',K1,[(R,"    let left = query(p, tx.key, n, all, { faces: true })","    let left = query(p, tx.key, n, boxes[0], { faces: true })")]),
 'a3':('foundIn without the record\'s grid box (faceMeetsBox alone)',K1,[(R,"    return (e === undefined || boxesMeet(e.box, b)) && faceMeetsBox(p, n, f, n, b);","    return faceMeetsBox(p, n, f, n, b);")]),
 'a4':('16 edges a reading -> 32',K1,[(R,"let askedTogether = 16;","let askedTogether = 32;")]),
 'a6':('the group\'s records taken in the reading\'s order at once, not edge by edge',K1,[(R,LOOP,"    for (const f of left) if (boxes.length === 1 || boxes.some((b) => foundIn(f, b))) addRecord(f);")]),
 'a7':('foundIn by the grid box alone (faceMeetsBox dropped)',K1,[(R,"    return (e === undefined || boxesMeet(e.box, b)) && faceMeetsBox(p, n, f, n, b);","    return e === undefined ? faceMeetsBox(p, n, f, n, b) : boxesMeet(e.box, b);")]),
 # LINE 2
 'b1':('the reach at minEdge instead of attractCm + 1 (brief)',K2,[(I,"  const reach = ATTRACT + 1;","  const reach = LATTICE.minEdgeCm;")]),
 'b2':('the turn test dropped (brief)',K2,[(I,LEN,LEN.replace(" || ux * dx + uy * dy > 0",""))]),
 'b3':('the last point charged as the others (brief)',K2,[(I,"        const spent = clearCharge(n, nextIdx >= 0);","        const spent = clearCharge(n, true);")]),
 'b4':('every point charged as a last one (brief)',K2,[(I,"        const spent = clearCharge(n, nextIdx >= 0);","        const spent = clearCharge(n, false);")]),
 'b5':('the work limit not read (brief)',K2,[(I,TAKE,TAKE.replace("tx.work.total + spent <= tx.workLimit && ",""))]),
 'b6':('the passes that cut back admitted: chainPath back and null (brief)',K2,[(I,SHORT,SHORT.replace("ctx.chainPath === 'watch' && ",""))]),
 'b7':('the extended pass admitted (brief: equivalent)',K2,[(I,SHORT,SHORT.replace("ctx.extended !== true && ",""))]),
 'b8':('a chain with a run of its own admitted',K2,[(I,SHORT,SHORT.replace("ctx.own == null && ",""))]),
 'b9':('finer face records not asked (nothingFiner dropped)',K2,[(I,SHORT,SHORT.replace(" && nothingFiner(p, n)",""))]),
 'b10':('the clear set not handed to the chain\'s last wholeProblem',K2,[(I,"    const problem = wholeProblem(ctx, start, [], clear);","    const problem = wholeProblem(ctx, start);")]),
 'b11':('wholeBreach leaves out EVERY clear vertex (the two-edges condition dropped)',K2,[(I,"    if (clear.has(v) && outgoing(p, v).length === 2 && outgoing(p, v).every((h) => clear.has(p.halfEdges.origin[h ^ 1]))) continue;","    if (clear.has(v)) continue;")]),
 'b12':('the step\'s length (2 attractCm) not asked',K2,[(I,LEN,LEN.replace("dx * dx + dy * dy < 4 * ATTRACT_SQ || ",""))]),
 'b13':('the last edge\'s length (2 attractCm) not asked',K2,[(I,LEN,LEN.replace("ux * ux + uy * uy < 4 * ATTRACT_SQ || ",""))]),
 'b15':('an edge the step crosses not asked (segmentsMeet dropped)',K2,[(I,"    if (p.halfEdges.level[h >> 1] > n || segmentsMeet(ax, ay, q.x, q.y, X[a], Y[a], X[b], Y[b])) return false;","    if (p.halfEdges.level[h >> 1] > n) return false;")]),
 'b16':('the charge of a batch above L4 one less (finer geometry\'s query)',K2,[(I,"  return 5 + (hasNext ? 1 : 0) + (n < 4 ? 1 : 0);","  return 5 + (hasNext ? 1 : 0);")]),
 'b19':('finer vertices and edges in the box read as any other',K2,[(I,"    if (p.vertices.level[v] > n) return false;\n",""),(I,"    if (p.halfEdges.level[h >> 1] > n || segmentsMeet(ax, ay, q.x, q.y, X[a], Y[a], X[b], Y[b])) return false;","    if (segmentsMeet(ax, ay, q.x, q.y, X[a], Y[a], X[b], Y[b])) return false;")]),
 'b20':('the edges\' distances not asked (a crossing alone stops the shortcut)',K2,[(I,"    if (segmentDistance(ax, ay, X[a], Y[a], X[b], Y[b]) <= reach || segmentDistance(q.x, q.y, X[a], Y[a], X[b], Y[b]) <= reach) return false;\n",""),(I,"    if (segmentDistance(X[a], Y[a], ax, ay, q.x, q.y) <= reach || segmentDistance(X[b], Y[b], ax, ay, q.x, q.y) <= reach) return false;\n","")]),
 'b21':('the clear set never emptied: one set for every pass and chain',K2,[(I,"    const clear = new Set<VertexId>();","    const clear = STALE;"),(I,"let shortcut = true;","let shortcut = true;\nconst STALE = new Set<VertexId>();")]),
 'b22':('the vertices\' distances not asked',K2,[(I,"    if (v !== prev && v !== pprev && segmentDistance(X[v], Y[v], ax, ay, q.x, q.y) <= reach) return false;\n","")]),
 # LINE 3
 'c1':('G-UNJ-L0: portRoute keeps a path without the L0 check (brief)',K3,[(I,"          if (breach === null && !outsideL0(ctx, from) && inFidelity(ctx, from, pa, pb)) {","          if (breach === null && inFidelity(ctx, from, pa, pb)) {")]),
 # LINE 4
 'd1':('the cut left out (brief)',K4,[(I,"  log.writes.length = m.log;\n"+KEPT_PUSH+"\n","")]),
 'd2':('the log cut back to the mark whole, live items\' writes too (brief)',K4,[(I,KEPT_PUSH+"\n","")]),
 'd3':('only the inserts of dead items dropped, their deletes kept (brief)',K4,[(I,KEPT,KEPT.replace("filter((w) => isItemLive(","filter((w) => w.op !== 'insert' || isItemLive("))]),
 'd4':('the kept writes put back in reverse order',K4,[(I,KEPT_PUSH,"  for (const w of kept.reverse()) log.writes.push(w);")]),
 'd5':('the dead items\' writes kept, the live ones\' dropped',K4,[(I,KEPT,KEPT.replace("filter((w) => isItemLive(","filter((w) => !isItemLive("))]),
 # LINE 5
 'e1':('the rule off (brief)',K5,[(S,SEATA,"  const seatA = null as Port | null;"),(S,SEATB,"  const seatB = null as Port | null;")]),
 'e2':('the rule at the start alone (brief)',K5,[(S,SEATB,"  const seatB = null as Port | null;")]),
 'e3':('the rule at the end alone (brief)',K5,[(S,SEATA,"  const seatA = null as Port | null;")]),
 'e4':('every end on ring 0 alone, vertex or not (brief)',K5,[(S,PAIRS,PAIRS.replace("seatA !== null ? [0] : PORT_RINGS","[0]").replace("seatB !== null ? [0] : PORT_RINGS","[0]"))]),
 'e5':('the nearest vertex of any level (brief)',K5,[(S,"    return near.sort((u, w) => finer(u) - finer(w) || d2(u, q) - d2(w, q) || u.y - w.y || u.x - w.x)[0] ?? null;","    return near.sort((u, w) => d2(u, q) - d2(w, q) || u.y - w.y || u.x - w.x)[0] ?? null;")]),
 'e6':('26 cm exclusive',K5,[(S,"d2(g, q) <= ATTRACT * ATTRACT);","d2(g, q) < ATTRACT * ATTRACT);")]),
 'e7':('the vertex the other end is joined at a candidate',K5,[(S,"g.vertex >= 0 && g.vertex !== ends.a && g.vertex !== ends.b && d2(g, q)","g.vertex >= 0 && d2(g, q)")]),
 'e8':('a seat given up opens the rings again',K5,[(S,SEATA,"  const seatA0 = ends.a >= 0 ? null : seatOf(pa);"),(S,SEATB,"  const seatB0 = ends.b >= 0 ? null : seatOf(pb);"),(S,PAIRS,"    const seatA = seatA0 !== null && lost[ports.indexOf(seatA0)] === 0 ? seatA0 : null;\n    const seatB = seatB0 !== null && lost[ports.indexOf(seatB0)] === 0 ? seatB0 : null;\n"+PAIRS)]),
 'e9':('ties: the lower x before the lower y',K5,[(S,"|| d2(u, q) - d2(w, q) || u.y - w.y || u.x - w.x)[0]","|| d2(u, q) - d2(w, q) || u.x - w.x || u.y - w.y)[0]")]),
 'e10':('the seat\'s reach sqrt(2) attractCm',K5,[(S,"d2(g, q) <= ATTRACT * ATTRACT);","d2(g, q) <= 2 * ATTRACT * ATTRACT);")]),
}
if sys.argv[1]=='--list': print(' '.join(M)); sys.exit(0)
if sys.argv[1]=='--kill': print(' '.join(M[sys.argv[2]][1])); sys.exit(0)
if sys.argv[1]=='--what': print(M[sys.argv[2]][0]); sys.exit(0)
root,mid=sys.argv[1],sys.argv[2]
for f,old,new in M[mid][2]:
    path=root+'/'+f; s=open(path).read(); n=s.count(old)
    if n!=1: print(f'{mid}: {n} matches in {f} for {old[:70]!r}'); sys.exit(3)
    open(path,'w').write(s.replace(old,new))
print(mid,'applied:',M[mid][0])
