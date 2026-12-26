# The closing check's mutants (check/M0-c-04-close-s16): id -> (file, old, new, tier-1 tests, what it is). Each `old` occurs once.
SH='packages/layout/src/growth/shared.ts'; MR='packages/layout/src/growth/mainRoads.ts'; BD='packages/layout/src/growth/boundary.ts'; TR='packages/layout/src/enceinte/trace.ts'
T='packages/layout/test/growth/s5ab/'
SL=T+'shared-line.test.ts'; ST=T+'shared-towns.test.ts'; FT=T+'foot.test.ts'; JT='packages/layout/test/enceinte/joined.test.ts'; LR=T+'later-roads.test.ts'; LB=T+'later-bank.test.ts'
ALL=[SL,ST,FT,JT,LR,LB]
M={}
def m(i,f,pairs,t1,what): M[i]=(f,pairs,t1,what)
# ---- LINE 1
m('m01',MR,[("  return { boundary, near: two.near, addedCm2: one.cm2, outsideCm2: two.cm2 };","  return { boundary, near: one.near, addedCm2: one.cm2, outsideCm2: one.cm2 };")],[ST],"L1 asked for more, and the stretches not read again on the second edge")
m('m02',SH,[("const EYE_CM = 15_000;","const EYE_CM = 0;")],[SL],"L1 the eyes left open (two near runs under 150 m apart stay two)")
m('m03',SH,[("const LEAST_OLDER_CM = 20_000;","const LEAST_OLDER_CM = 0;")],[SL],"L1 the 200 m of the older wall not asked")
m('m04',SH,[("      if (wedge < WEDGE_LEAST || bend > BEND_MOST || turn(seat.back, w, p) > TURN_MOST) continue;\n",""),("      const v = (Math.abs(9_000 - wedge) + bend * 0.5) * 0.01 + quot(Math.abs(off), 300, 'length', \"P's way\") + quot(side, 500, 'length', 'the side') + (seat.own ? 0 : 5);","      const v = side + bend * 0;")],[SL],"L1 the seat at the nearest point whatever the angle")
m('m05',SH,[("  for (const q of g.gates) most = Math.min(most, wrap(dir * (footAt(mine, q).s - end), mine.length) - OWN_GATE_CM);\n","")],[SL],"L1 the joint past the line's next gate")
m('m06',MR,[("    core: sharing === null ? [slice.plaza.ring, prev] : [slice.plaza.ring],","    core: [slice.plaza.ring, prev],")],[ST],"L1 the older wall kept in the course's core")
m('m18',MR,[("...(near === null || near.stretches.length === 0 ? {} : { barred: (p: XY) => near.on(p, SHARED_ENDS_CM) }), ","")],[ST],"L1 `barred` not handed to spawnPrimaries")
m('m19',MR,[("  if (near !== null && near.stretches.length > 0) for (let i = 0; i < mask.length; i += 1) if (mask[i] === 1 && near.between(lattice.points[i])) mask[i] = 0;\n","")],[ST],"L1 the land between the stretch and the older wall kept in the ring (a new road may pass it)")
m('m20',MR,[("const SHARED_ENDS_CM = 6_000;","const SHARED_ENDS_CM = 0;")],[ST],"L1 places offered up to the ends of the stretch (the 60 m left out)")
m('m21',MR,[("  if (Math.abs(boundary.landCm2 - two.cm2 - first.askedCm2) > first.askedCm2 * ASKED_AGAIN_OFF) return { boundary: first, near: one.near, addedCm2: 0, outsideCm2: one.cm2 };\n","")],[ST],"L1 the second edge kept whatever it holds (the 3 % not asked)")
m('m22',SH,[("const WATER_CLEAR_CM = 1_500;","const WATER_CLEAR_CM = 0;")],[SL],"L1 the joint's side not kept 15 m off the water")
m('m23',SH,[("const WEDGE_LEAST = 4_500;","const WEDGE_LEAST = 0;")],[SL],"L1 the wedge of 45 degrees not asked")
m('m24',SH,[("const OWN_GATE_CM = 3_000;","const OWN_GATE_CM = 0;")],[SL],"L1 the 30 m before a gate of the line's own not kept")
m('m25',SH,[("const OLDER_GATE_CM = 2_300;","const OLDER_GATE_CM = 0;")],[SL],"L1 a seat within 23 m of a gate of the older wall")
m('m27',SH,[("const LEAST_RUN_CM = 10_000;","const LEAST_RUN_CM = 0;")],[SL],"L1 the 100 m of the run itself not asked")
m('m29',SH,[("return not('the joined line crosses itself');","continue;")],[SL],"L1 a joined line that crosses itself let through")
m('m33',SH,[("    runs = joinedRuns(runs, n, (a) => lands.some((x) => (x.a - a) % n === 0 && x.land < town && (x.land < LEAST_LAND_CM2 || !x.open)));\n","")],[SL],"L1 two near runs with no neighbourhood between them stay two (7 ha, a gate)")
m('m34',MR,[("  if (one.cm2 === 0) return { boundary: first, near: one.near, addedCm2: 0, outsideCm2: 0 };","  if (one.cm2 >= 0) return { boundary: first, near: one.near, addedCm2: 0, outsideCm2: one.cm2 };")],[ST],"L1 no second pass (the land lost is not asked for again)")
m('m35',MR,[("  rec.count = mainRoadCount(site, k, outsideCm2 === 0 ? b0 : { ...b0, landCm2: b0.landCm2 - outsideCm2 });","  rec.count = mainRoadCount(site, k, b0);")],[ST],"L1 N_k on the edge's land, the land outside the wall among it")
m('m38',SH,[("    for (const g of held?.gates ?? []) {","    for (const g of [] as XY[]) {")],[SL],"L1 a stretch of the line reaches past a gate of its own")
m('m39',SH,[("    const beside = near.map((_, k) => held.beside.on(pts[k]));","    const beside = near.map(() => true);")],[SL],"L1 the line replaced wherever it is near, not only beside a stretch of the edge")
m('m41',MR,[("  if (sharing !== null) apart.push({ ring: sharing.older.line, cm: wallsApartCm(site) + SHARED_CLEAR_CM });\n  else if (bank !== null)","  if (bank !== null && sharing === null)")],[ST],"L1 the older wall not in `apart` of a sharing course")
m('m31',MR,[("    if (wetSides(rivers, rivers.length).firstOver(s.line) >= 0) return none('a side of the joined line lies over a river that bounds the town');\n","")],[ST],"L1 a joined line with a side over a bounding river let through")
m('m32',MR,[("    if (off !== undefined) return { ...none(`${off.way}, which crosses the edge where the walls are one, meets the later wall's own part`), owed: off.way };\n","")],[ST],"L1/L3 a road that crossed the edge on the stretch and meets the wall's own part gets no gate")
m('m30',MR,[("crossings: asked.crossings.filter((w) => on.has(pointKey(w.entry)) && on.has(pointKey(w.exit))), shores: []","crossings: asked.crossings, shores: []")],[ST],"L1 a water crossing on the stretch that fell out is kept")
# ---- LINE 2
m('m07',TR,[("...(older === undefined ? [] : [[...older, older[0]]])]);","...(older === undefined ? [] : [[...older, older[0]], [...crossed.ring, crossed.ring[0]]])]);")],[JT,ST],"L2 the exemption for every side of the joined wall over water")
m('m08',BD,[("const SAME_STRIP_CM = 100;","const SAME_STRIP_CM = 0;")],[ST],"L2 the ring from the planned line (no committed setback vertex taken)")
m('m09',BD,[("    stops.push(older.value);\n","")],[ST],"L2 the older wall's stop left out of the strips")
m('m10',BD,[("      core: course?.joined === undefined ? [previousLine] : [],","      core: [previousLine],")],[ST],"L2 the older wall in the trace's core")
m('m26',TR,[("    const standing = older === undefined ? [] : waterGatesOn(k, arena, chain);","    const standing: Id[] = older === undefined ? [] : [];")],[JT,ST],"L2 the older wall's standing water gate not taken on the committed edge")
m('m37',BD,[("openRing(beyondShared(ccw(openRing(points)), older, later, outerCm).map(lat))","openRing(ccw(openRing(points)).map(lat))")],[ST],"L2 the ring not moved out along the shared stretch")
m('m43',TR,[("...(older === undefined ? [] : [[...older, older[0]]])]);","]);")],[JT,ST],"L2 the older line's own sides over water not exempt")
# ---- LINE 3
m('m11',MR,[("    const own = new Set(xs.filter((x) => !near.on(x.at)));","    const own = new Set(xs);")],[ST],"L3 a second gate laid where the older wall's gate stands")
m('m12',MR,[("  const c0 = crossingsThrough(b0.set.outline, lines, centre);","  const c0 = crossingsThrough(b0.set.outline, lines, centre).filter((x) => near === null || !near.on(x.at));")],[ST],"L3 the shared gate left out of c")
m('m17',SH,[("    if (g.kind !== 'main') return false;","    if (g.kind !== 'main') return false;\n    if (wall.view === 'edges') return g.enceinte === (enceinte.trace as { entity: string }).entity;")],[ST],"L3 gatesOf by the gate's own enceinte alone")
# ---- LINE 4
m('m13',MR,[("(foot[i] === 0 || d2(pts[i], pick.at) < GATE_ROOM_CM * GATE_ROOM_CM)","(foot[i] === 0)")],[FT],"L4 the pick's own 80 m shut too")
m('m14',MR,[("      const r = clear([v], radial, off, 'out') ?? clear([v], rims, off, 'out-frame') ?? search([v], radial, outside, 'out') ?? search([v], rims, outside, 'out-frame');","      const r = foot === null ? search([v], radial, outside, 'out') ?? search([v], rims, outside, 'out-frame') : clear([v], radial, off, 'out') ?? clear([v], rims, off, 'out-frame');"),
            ("      inNodes = clear(offSources(from), [v], offFoot(off), 'in') ?? search(from, [v], off, 'in');","      inNodes = foot === null ? search(from, [v], off, 'in') : clear(offSources(from), [v], offFoot(off), 'in');"),
            ("      const found = (walled ? clear(offSources(sources), end, offFoot(innerMask), 'in') : null) ?? search(sources, end, innerMask, 'in');","      const found = walled && foot !== null ? clear(offSources(sources), end, offFoot(innerMask), 'in') : search(sources, end, innerMask, 'in');")],[FT],"L4 the second search (as today) left out")
m('m15',MR,[("  const foot = walled ? footOf(lattice, grid, boundary.set.outline) : footOf(lattice, grid, lastWall(state));","  const foot = walled || lastWall(state) !== null ? footOf(lattice, grid, boundary.set.outline) : null;")],[FT],"L4 the stage's outline for the unwalled stage")
m('m16',MR,[("      const found = (walled ? clear(offSources(sources), end, offFoot(innerMask), 'in') : null) ?? search(sources, end, innerMask, 'in');","      const found = search(sources, end, innerMask, 'in');")],[FT],"L4 the way in left as it was")
m('m28',MR,[("(r.why === 'invalid' || (pick.outside && r.why === 'inner'))","(pick.outside && r.why === 'inner')")],[FT],"L4 a course off the foot that keeps no level lawful is not asked again over all the nodes")
m('m36',MR,[("const FOOT_CM = 4_500;","const FOOT_CM = 1_500;")],[FT],"L4 the foot 15 m wide")
m('m44',MR,[("      inNodes = clear(offSources(from), [v], offFoot(off), 'in') ?? search(from, [v], off, 'in');","      inNodes = search(from, [v], off, 'in');")],[FT],"L4 the way of a road that stays outside (its way to its place) left as it was")
