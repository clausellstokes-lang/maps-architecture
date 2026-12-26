S='packages/layout/src/siting/'; F='packages/layout/src/fixtures/flat.ts'; BB='packages/layout/src/backbone/'; EN='packages/layout/src/enceinte/'
bank=['packages/layout/test/siting/bank.test.ts']; rings=['packages/layout/test/siting/rings.test.ts']; wide=['packages/layout/test/siting/wide.test.ts','-t','a middle node stays|no open edge of a slice']; bridge=['packages/layout/test/backbone/bridge.test.ts']; course=['packages/layout/test/enceinte/course.test.ts','-t','a course keeps off the lines']
M=[
('L1a',F,"""  const outside = outsideShare[0] + (outsideShare[1] - outsideShare[0]) * s.float01();
  const u = s.float01();""","""  const u = s.float01();
  const outside = outsideShare[0] + (outsideShare[1] - outsideShare[0]) * s.float01();""",rings,'the fourth number drawn before the third'),
('L1b',F,'* u * u }','* u }',rings,'u in place of u squared'),
('L1c',F,'riverLimitM: given.riverLimitM ?? own.riverLimitM','riverLimitM: given.riverLimitM ?? 40',rings,'the limit drawn only where the rings are'),
('L1d',F,"""  const u = s.float01();
  const between = s.float01() < BETWEEN_SHARE;""","""  const between = s.float01() < BETWEEN_SHARE;
  const u = s.float01();""",rings,'the fifth number drawn before the fourth'),
('L2a',S+'bank.ts',"""    if (way >= first) continue;
    first = way;
    width = distance(d.a, d.b);""","""    if (way === Infinity) continue;
    first = Math.min(first, way);
    width = Math.min(width, distance(d.a, d.b));""",bank,"the narrowest deck's width for the river's"),
('L2b',S+'bank.ts','widths[i] >= riverLimitM * 100','widths[i] > riverLimitM * 100',bank,"the limit read as 'more than'"),
('L2c',S+'bank.ts','rings.some((r) => meetsFace(lattice, r, points[u], points[g.targets[e]]))','rings.some((r) => meetsFace(lattice, r, points[u], points[u]) || meetsFace(lattice, r, points[g.targets[e]], points[g.targets[e]]))',bank,"'wet' asked of the nodes"),
('L2d',S+'bank.ts',"""  let width = Infinity;
  for (const d""","""  let width = 0;
  for (const d""",bank,'a face with no deck taken for a brook'),
('L2e',S+'bank.ts',"rooms[i] >= 2 * strips.outer + strips.inner ? 'wide' : 'near'","rooms[i] >= 0 ? 'wide' : 'near'",bank,"the plaza's room not asked"),
('L2f',S+'bank.ts',"if (!front.some((u) => r.off[u] <= reach)) roles[r.face].role = 'far';","if (front.length < 0) roles[r.face].role = 'far';",bank,'the reach not asked'),
('L2g',S+'bank.ts',"p.met && (p.ha < PIECE_HA || p.deepCm < PIECE_DEEP_CM)","p.met && p.ha < PIECE_HA",bank,'the hectares asked and not the depth'),
('L2h',S+'bank.ts',"p.met && (p.ha < PIECE_HA || p.deepCm < PIECE_DEEP_CM)","p.met && p.deepCm < PIECE_DEEP_CM",bank,'the depth asked and not the hectares'),
('L2i',S+'bank.ts',"rivers.map((r) => ({ ...r, quayCm: 2 * strips.outer })","X",None,''),
('L2j',S+'bank.ts',"const first = alone.length === 0 ? later :","const first = alone.length >= 0 ? later :",bank,'a river that bounds the first wall alone left out of its bank'),
('L2k',S+'bank.ts',"Math.min(room[i], r.off[i] - (r.quayCm ?? quay))","Math.min(room[i], r.off[i] - quay)",bank,"the first wall's own river kept off by the stage's quay"),
('L2l',S+'bank.ts',"for (const v of reservedNodes) own[v] = 1;","",bank,'the reserved nodes not of the own bank (equivalent where the plaza is held)'),
('L2m',S+'bank.ts',"d2 > (k - 1) * OFF_CELL_CM * ((k - 1) * OFF_CELL_CM)","d2 > k * OFF_CELL_CM * (k * OFF_CELL_CM)",bank,'the distance grid stops a square early'),
('L3a',S+'bank.ts',"    if (room[i] <= 0) water[i] = 1;\n","",bank,'the closed ground left as land the rounding counts as not chosen'),
('L3b',S+'rounded.ts',"share.map((s, i) => (s > 0 && !isClosed(lattice, i) ? s : -Infinity))","share.map((s) => (s > 0 ? s : -Infinity))",bank,'closed nodes joined by the rounding (the water of the hairpin)'),
('L3c',S+'rounded.ts',"return held(Math.min(byShare, byRoom));","return held(byShare);",bank,'the crossing at the share alone'),
('L3d',S+'slice.ts',"levelSet: { ...pinned.set, field: bank === null ? field : { ...b.field, lattice: viewed } },","levelSet: { ...pinned.set, field },",bank,'the open field handed to the level set at the end'),
('L3e',S+'bank.ts',"(about[i] === 1 || held?.[i] === 1)","held?.[i] === 1",bank,"the plaza's nodes closed"),
('L3f',S+'slice.ts',"const settledBank = bank === null ? null : movedBank(bank, solvedOn, lattice);","const settledBank = bank;",bank,'the distances not read again on the moved points'),
('L3g',S+'bank.ts',"const between = asked && all.every((i) => rooms[i] >= quayCm(site, 1, true) + BETWEEN_ROOM_CM);","const between = asked;",bank,'the room for the town between not asked'),
('L3h',S+'levelset.ts',"  if (lattice.room !== undefined) for (let i = 0; i < n; i += 1) if (isClosed(lattice, i)) selected[i] = 0;\n","",bank,'closed nodes stay chosen where the plaza\'s triangles hold them'),
('L3i',S+'levelset.ts',"interior[w] === 1 && !isClosed(lattice, w);","interior[w] === 1;",bank,'the spread over water passes the river to a brook beyond'),
('L3j',S+'rounded.ts',"      if (isClosed(lattice, i)) return Math.max(0, v);\n","",bank,'a closed node held, or read as water'),
('L3k',S+'bank.ts',"return between && k < lastWalled(site) ?","return between && k < 0 ?",bank,'one quay for every wall'),
('L3l',S+'slice.ts',"const pickField = fieldT(view, [], 1);","const pickField = fieldT(lattice, [], 1);",bank,'the pick contour over every deck'),
('L4a',S+'gates.ts'," && !isClosed(lattice, v)) set.add(u);",") set.add(u);",bank,"the front's nodes left to the picks"),
('L4b',S+'slice.ts',"...(bank === null ? {} : { cornerCm: apartCm }),","",bank,"the corner's 100 m left out"),
('L4c',S+'gates.ts',"return clear.length > 0 ? clear : all;","return clear;",bank,'the corner kept where nothing else is left'),
('L4d',S+'slice.ts',"bank === null || opts.requestedN !== undefined ? nLand","bank === null ? nLand",bank,'the reduction applied to a requested N'),
('L4e',S+'slice.ts',"bridge === null ? n : n - 1","n",bank,'the bridge counted beside N'),
('L4f',S+'slice.ts',"const land = bank === null ? lattice : landLattice(lattice, view);","const land = lattice;",bank,'the land roads on the open lattice'),
('L4g',S+'bank.ts',"distance(points[u], near) <= reach","distance(points[u], far) <= reach",bank,'the reach asked of the far end'),
('L4h',S+'slice.ts',"if (one.gate !== null || later === null || lastWalled(site) < 2) return one;","return one;",bank,"the first wall's front alone"),
('L4i',S+'bank.ts',"if (!over.every((c) => laid(rg, nodes, c) && laid(straight, nodes, c))) return null;","",bank,'the approach not asked'),
('L4r',S+'bank.ts'," && !meetsWaterOff(rg.lattice.points[nodes[c.before]], c.entry, shores, [c.entry]) && !meetsWaterOff(c.exit, rg.lattice.points[nodes[c.after]], shores, [c.exit])","",bank,"the shore beside the deck's ends not asked"),
('L4j',S+'slice.ts',"limit, stands: overBridge });","limit });",bank,"the bridge's course laid again by layCourses"),
('L4k',S+'slice.ts',"joinCm, bridge: overBridge });","joinCm });",bank,"a land road joined to the bridge's"),
('L4l',S+'bank.ts',"insideTurningCircles(end, other, points[i], radius)) barred[i] = 1;","false) barred[i] = 1;",bank,'no node barred at a deck'),
('L4m',S+'gates.ts',"const made = [...(opts.made ?? [])];","const made: number[] = [];",bank,"the picks do not see the bridge's"),
('L4n',S+'bank.ts',"while (pickAt > 0 && s.within[nodes[pickAt]] !== 1) pickAt -= 1;","pickAt -= 0;",bank,"the pick of the last wall's bridge left at the river"),
('L4o',S+'slice.ts',"opts.picks !== undefined || n < 1","n < 1",bank,'a bridge asked though the picks are given'),
('L4p',S+'bank.ts',"!(besideDeck(a) && besideDeck(b))","!(besideDeck(a) || true)",bank,'the river crossed beside any deck'),
('L4q',S+'bank.ts',"share >= least ? Math.min","share > least ? Math.min",bank,'the front\'s tenth read as more than'),
('L5a',BB+'stage.ts',"`${gate.id}/out`, r.nodes.slice(0, outFrom));","`${gate.id}/out`, r.nodes.slice(0, Math.max(0, gi - 3)));",bridge,"the lead without the gate's own nodes"),
('L5b',BB+'route.ts',"{ ...c, before: c.before + lead.length, after: c.after + lead.length }","c",bridge,"the crossing's index not moved"),
('L5c',BB+'stage.ts',"Math.min(gi + 1 + WAY_SPAN_NODES, bank)","gi + 1 + WAY_SPAN_NODES",bridge,'the held stretch ends on the deck'),
('L5d',BB+'stage.ts',"const atGate = crossings.find((c) => c.before === gi && approachUsable(rg, r.nodes, c, radius('through')));","const atGate = crossings.find((c) => c.before < 0);",bridge,"a deck that begins on the gate's own edge"),
('L5e',BB+'stage.ts',"class: cls, lead, radiusCm","class: cls, radiusCm",bridge,'no lead handed'),
('L6a',EN+'course.ts',"        for (const way of [between, about]) {\n          const cm = way.reduce((sum, p) => sum + dist(out[p], out[next(p)]), 0);\n          if (cm > least","        for (const way of [between, about]) {\n          const cm = -way.reduce((sum, p) => sum + dist(out[p], out[next(p)]), 0);\n          if (cm > least",course,"the finger's longer way dropped"),
('L6b',EN+'course.ts'," && !g.tooNear(a.at, b.at))) return;",")) return;",course,'the law asked in the pull alone'),
('L6c',EN+'course.ts',"boxesWithin(a, b, u, v, cm) && segD2(a, b, u, v) < cm * cm","Math.min(segD2(a, a, u, v), segD2(b, b, u, v)) < cm * cm",course,"asked at the wall's points and not of its sides"),
('L6d',EN+'course.ts',"if (own <= input.bandCm + cm && own > APART_SLACK_CM) asked.push({ u, v, cm: Math.min(cm, own - APART_SLACK_CM) });","if (own <= input.bandCm + cm) asked.push({ u, v, cm });",course,"the edge's own distance not read"),
('L6e',EN+'course.ts'," || way.some((p) => kept.has(keyOf(out[p])))",'',course,"a finger with a gate on it dropped"),
('L6f',EN+'course.ts',"const out = (input.apart ?? []).length === 0 ? finished :","const out = finished.length === 0 ? finished :",course,'a finger dropped though no line is named'),
('L6g',EN+'commit.ts',"cm: r.quayCm === undefined ? before : outer","cm: outer",bank,'one clearance for every wall'),
('L6h',EN+'course.ts',"    if (g.tooNear(a, b)) c += BREACH_COST;\n",'',course,'the law asked in the cut alone'),
('L7a',S+'wide.ts',"edgeCost(lattice.costs, at,","edgeCost({ ...lattice.costs, reservations: [] }, at,",wide,'the water alone asked, not the reservation'),
('L7b',S+'wide.ts',"graph.weights[slot[6 * v + d]] < Infinity && edgeCost","graph.weights[slot[6 * v + d]] > 0 && edgeCost",wide,'every edge asked, the closed ones too'),
('L7c',S+'wide.ts',"at, points[adjacency[6 * v + d]], 0, 0","at, lattice.points[adjacency[6 * v + d]], 0, 0",wide,"the neighbour's place before the move read"),
('L7d',S+'wide.ts',"      if (crosses) continue;\n","",wide,'the rule left out'),
]
M=[m for m in M if m[4]]
