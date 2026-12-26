# The checker's mutant table: id -> (file under packages/layout/src, old, new, tests under packages/layout/test, promise)
S='siting/'
BANK=['siting/bank.test.ts']
T = {}
def m(i, f, old, new, tests, why): T[i] = (f, old, new, tests, why)

# LINE 1
m('1a','fixtures/flat.ts',"  const outside = outsideShare[0] + (outsideShare[1] - outsideShare[0]) * s.float01();\n  const u = s.float01();","  const u = s.float01();\n  const outside = outsideShare[0] + (outsideShare[1] - outsideShare[0]) * s.float01();",['siting/rings.test.ts'],'the fourth number drawn before the third')
m('1b','fixtures/flat.ts',"* u * u })","* u })",['siting/rings.test.ts'],'u for u squared')
m('1c','fixtures/flat.ts',"riverLimitM: given.riverLimitM ?? own.riverLimitM","riverLimitM: given.riverLimitM ?? (rings === 'drawn' ? own.riverLimitM : 40)",['siting/rings.test.ts'],'the limit drawn only where the rings are')
m('1e','fixtures/flat.ts',"  const u = s.float01();\n  const between = s.float01() < BETWEEN_SHARE;","  const between = s.float01() < BETWEEN_SHARE;\n  const u = s.float01();",['siting/rings.test.ts'],'v drawn before u: the limit moves with v')
# LINE 2
m('2a',S+'bank.ts',"    if (way >= first) continue;\n    first = way;\n    width = distance(d.a, d.b);","    first = Math.min(first, way);\n    width = Math.min(width, distance(d.a, d.b));",BANK,"the narrowest deck's width for the river's")
m('2b',S+'bank.ts',"const wide = last > 0 && widths[i] >= riverLimitM * 100;","const wide = last > 0 && widths[i] > riverLimitM * 100;",BANK,"the limit read as 'more than'")
m('2c',S+'bank.ts',"rings.some((r) => meetsFace(lattice, r, points[u], points[g.targets[e]]))","rings.some((r) => (lattice.water[u] === 1 && meetsFace(lattice, r, points[u], points[u])) || (lattice.water[g.targets[e]] === 1 && meetsFace(lattice, r, points[g.targets[e]], points[g.targets[e]])))",BANK,"'wet' asked of the nodes")
m('2d',S+'bank.ts',"  let first = Infinity;\n  let width = Infinity;","  let first = Infinity;\n  let width = 0;",BANK,'a face with no deck taken for a brook')
m('2e',S+'bank.ts',"rooms[i] >= 2 * strips.outer + strips.inner ? 'wide' : 'near'","rooms[i] >= 0 ? 'wide' : 'near'",BANK,"the plaza's room not asked")
m('2f',S+'bank.ts',"if (!front.some((u) => r.off[u] <= reach)) roles[r.face].role = 'far';","if (r.off.length < 0) roles[r.face].role = 'far';",BANK,'the reach not asked')
m('2g',S+'bank.ts',"p.met && (p.ha < PIECE_HA || p.deepCm < PIECE_DEEP_CM)","p.met && p.ha < PIECE_HA",BANK,'the hectares asked and not the depth')
m('2i',S+'bank.ts',"const alone = withRole('first');","const alone: number[] = [];",BANK,"a river that bounds the first wall alone is not in the first stage's bank")
m('2j',S+'bank.ts',"    const met = bank.rivers.filter((r) => roles[r.face].role === 'wide');","    if (bank.rivers.some((r) => roles[r.face].role === 'far')) for (const r of bank.rivers) roles[r.face].role = 'far';\n    const met = bank.rivers.filter((r) => roles[r.face].role === 'wide');",BANK,'one wide river out of reach takes the one in reach with it')
m('2k',S+'bank.ts',"const PIECE_HA = 7;","const PIECE_HA = 9;",BANK,'9 ha for 7')
# LINE 3
m('3a',S+'bank.ts',"    if (room[i] <= 0) water[i] = 1;\n","",BANK,'closed ground left as land the rounding counts as not chosen')
m('3b',S+'rounded.ts',"  const wet = (i: number): boolean => i !== -1 && interior[i] === 1 && water[i] === 1 && !isClosed(lattice, i);\n  const bank =","  const wet = (i: number): boolean => i !== -1 && interior[i] === 1 && water[i] === 1;\n  const bank =",BANK,'the water of the hairpin spanned')
m('3c',S+'rounded.ts',"return held(Math.min(byShare, byRoom));","return held(byShare);",BANK,'the crossing at the share alone')
m('3d',S+'slice.ts',"levelSet: { ...pinned.set, field: bank === null ? field : { ...b.field, lattice: viewed } },","levelSet: { ...pinned.set, field },",BANK+['siting/wide.test.ts'],'the open field handed to the level set at the end')
m('3e',S+'bank.ts',"(about[i] === 1 || held?.[i] === 1)) room[i] = HELD_ROOM_CM;","(held?.[i] === 1)) room[i] = HELD_ROOM_CM;",BANK,"the plaza's nodes closed")
m('3f',S+'rounded.ts',"      if (isClosed(lattice, i)) return Math.max(0, v);\n      if (keep?.[i] === 1) return 1;","      if (keep?.[i] === 1) return 1;\n      if (isClosed(lattice, i)) return Math.max(0, v);",BANK,'keep holds a closed node')
m('3g',S+'levelset.ts',"  if (lattice.room !== undefined) for (let i = 0; i < n; i += 1) if (isClosed(lattice, i)) selected[i] = 0;\n","",BANK,'choose leaves a closed node selected')
m('3h',S+'bank.ts',"const between = asked && all.every((i) => rooms[i] >= quayCm(site, 1, true) + BETWEEN_ROOM_CM);","const between = asked;",BANK,'between kept where the plaza stands too near')
m('3j',S+'bank.ts',"  if (lattice === solvedOn) return bank;\n  const rivers = bank.rivers.map(","  if (lattice.points.length > 0) return bank;\n  const rivers = bank.rivers.map(",BANK+['siting/wide.test.ts'],'bank.off not read again on the moved lattice')
m('3k',S+'levelset.ts',"water[w] === 1 && interior[w] === 1 && !isClosed(lattice, w);","water[w] === 1 && interior[w] === 1;",BANK,'the spread over water passes a closed node')
# LINE 4
m('4a',S+'gates.ts',"&& !inside.has(u) && !isClosed(lattice, v)) set.add(u);","&& !inside.has(u)) set.add(u);",BANK,"the front's nodes left to the picks")
m('4b',S+'gates.ts',"const clear = room === undefined ? all : all.filter((u) => room[u] >= cornerCm);","const clear = all;",BANK,"the corner's 100 m left out")
m('4c',S+'gates.ts',"return clear.length > 0 ? clear : all;","return clear;",BANK,'the corner kept where nothing else is left')
m('4d',S+'slice.ts',"const n = bank === null || opts.requestedN !== undefined ? nLand : gatesByWater(","const n = bank === null ? nLand : gatesByWater(",BANK,'the reduction applied to a requested N')
m('4e',S+'slice.ts',"gatePicks(pickSet, bridge === null ? n : n - 1,","gatePicks(pickSet, n,",BANK,'the bridge counted beside N')
m('4f',S+'slice.ts',"const tree = bank === null ? whole : plazaTree(land);","const tree = whole;",BANK,'the land roads on the open lattice')
m('4g',S+'bank.ts',"if (s.front.some((u) => distance(points[u], near) <= reach)) decks.push","if (s.front.some((u) => distance(points[u], far) <= reach)) decks.push",BANK,'the reach asked of the far end')
m('4h',S+'slice.ts',"if (one.gate !== null || later === null || lastWalled(site) < 2) return one;","if (one.charged >= 0) return one;",BANK,"the first wall's front alone")
m('4i',S+'bank.ts',"if (!over.every((c) => laid(rg, nodes, c) && laid(straight, nodes, c))) return null;","if (over.length < 0) return null;",BANK+['backbone/bridge.test.ts'],'the approach not asked')
m('4j',S+'slice.ts',"{ selected, picks: settledPicks, nearCm, limit, stands: overBridge }","{ selected, picks: settledPicks, nearCm, limit, stands: undefined }",BANK+['backbone/bridge.test.ts'],"the bridge's course laid again by layCourses")
m('4k',S+'slice.ts',"{ selected, picks: settledPicks, joinCm, bridge: overBridge }","{ selected, picks: settledPicks, joinCm, bridge: undefined }",BANK+['siting/join.test.ts'],"a land road joined to the bridge's road beyond its gate")
m('4l',S+'bank.ts',"beyond(near, far, -quay)","beyond(near, far, quay)",BANK+['backbone/bridge.test.ts'],'front nodes ranked to the point quay inland of the near end')
m('4o',S+'bank.ts',"    if (to[q] === -1 || ![u, to[q], adjacency[q], adjacency[6 * u + (d === 5 ? 0 : d + 1)]].some((v) => isClosed(view, v))) continue;","    if (to.length > 0) continue;",BANK,'the long steps at a closed node left open to the land roads')
m('4r',S+'slice.ts',"...(bridge === null ? {} : { made: [bridge.pick.node] }),","",BANK,"the land picks do not see the bridge's pick as one already made")
# LINE 5
BR=['backbone/bridge.test.ts']
m('5a','backbone/stage.ts',"`${gate.id}/out`, r.nodes.slice(0, outFrom));","`${gate.id}/out`, []);",BR,'no lead handed to the outward course')
m('5a2','backbone/stage.ts',"`${gate.id}/out`, r.nodes.slice(0, outFrom));","`${gate.id}/out`, r.nodes.slice(0, Math.max(0, gi - WAY_SPAN_NODES)));",BR,"the lead without the gate's own nodes")
m('5b','backbone/route.ts',"approachUsable(rg, road, { ...c, before: c.before + lead.length, after: c.after + lead.length }, r)","approachUsable(rg, road, c, r)",BR,"the crossing's index not moved")
m('5c','backbone/stage.ts',"const bank = crossings.find((c) => c.before >= gi + 1)?.before ?? Infinity;","const bank = Infinity;",BR,'the held stretch not cut at the bank')
# LINE 6
EC=['enceinte/course.test.ts']
m('6a','enceinte/course.ts',"        for (const way of [between, about]) {","        for (const way of [[between, about].sort((p, q) => q.reduce((s, x) => s + dist(out[x], out[next(x)]), 0) - p.reduce((s, x) => s + dist(out[x], out[next(x)]), 0))[0]]) {",EC,"the finger's longer way dropped")
m('6b','enceinte/course.ts'," && !cutsCore(a.at, b.at) && !g.tooNear(a.at, b.at))) return;"," && !cutsCore(a.at, b.at))) return;",EC,'the law asked in the pull alone')
m('6c','enceinte/course.ts',"boxesWithin(a, b, u, v, cm) && segD2(a, b, u, v) < cm * cm","boxesWithin(a, b, u, v, cm) && Math.min(segD2(a, a, u, v), segD2(b, b, u, v)) < cm * cm",EC,"asked at the wall's points and not of its sides")
m('6d','enceinte/course.ts',"asked.push({ u, v, cm: Math.min(cm, own - APART_SLACK_CM) });","asked.push({ u, v, cm });",EC,"the edge's own distance not read")
m('6e','enceinte/commit.ts',"cm: r.quayCm === undefined ? before : outer","cm: outer",BANK+['siting/apart.test.ts'],'commit hands the outer strip always')
m('6g','enceinte/course.ts'," || way.some((p) => kept.has(keyOf(out[p])))) continue;",") continue;",EC,'a finger with a gate on it falls out')
# LINE 7
W=['siting/wide.test.ts']
m('7a',S+'wide.ts',"edgeCost(lattice.costs, at, points[adjacency[6 * v + d]], 0, 0, lattice.spacingCm) === Infinity","edgeCost({ ...lattice.costs, reservations: [] }, at, points[adjacency[6 * v + d]], 0, 0, lattice.spacingCm) === Infinity",W,'the water alone asked, not the reservation')
m('7b',S+'wide.ts',"some((d) => graph.weights[slot[6 * v + d]] < Infinity && edgeCost(","some((d) => edgeCost(",W,'every edge asked, the closed ones too')
m('7c',S+'wide.ts',"edgeCost(lattice.costs, at, points[adjacency[6 * v + d]], 0, 0, lattice.spacingCm) === Infinity","edgeCost(lattice.costs, at, lattice.points[adjacency[6 * v + d]], 0, 0, lattice.spacingCm) === Infinity",W,"the neighbour's place before the move read")
m('4p',S+'bank.ts',"const overDeck: StepFactor = (e, a, b) => (bank.shut[e] === Infinity && graph.weights[e] < Infinity && !(besideDeck(a) && besideDeck(b)) ? Infinity : quayside(e, a, b));","const overDeck: StepFactor = (e, a, b) => quayside(e, a, b);",BANK+['backbone/bridge.test.ts'],"the river crossed beside any deck (the builder's L4p)")
m('3b2',S+'rounded.ts',"      if (isClosed(lattice, i)) return Math.max(0, v);\n","",BANK,'a closed node valued as water is: the lesser of the two shares, or spanned')
m('3b3',S+'rounded.ts',"share.map((s, i) => (s > 0 && !isClosed(lattice, i) ? s : -Infinity))","share.map((s) => (s > 0 ? s : -Infinity))",BANK,'closed nodes joined by the rounding')
