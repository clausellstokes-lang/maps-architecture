import subprocess,shutil,os,sys
D='/home/user/maps-scratch/waves/build-M0-c-04-fix-s16/'; SC='/home/user/maps-scratch/waves/selfcheck-build-M0-c-04-fix-s16/plat/'; TREE='/home/user/maps-architecture/plat/'
MR='packages/layout/src/growth/mainRoads.ts'; SH='packages/layout/src/growth/shared.ts'; BO='packages/layout/src/growth/boundary.ts'; TR='packages/layout/src/enceinte/trace.ts'
G='packages/layout/test/growth/s5ab/'; PU=G+'shared-line.test.ts'; TO=G+'shared-towns.test.ts'; FO=G+'foot.test.ts'; JO='packages/layout/test/enceinte/joined.test.ts'
FA='walled stage|without a wall'
M=[
('L1a','asked for more, the stretches not read again',MR,"return { boundary, near: two.near, addedCm2: one.cm2, outsideCm2: two.cm2 };","return { boundary, near: one.near, addedCm2: one.cm2, outsideCm2: one.cm2 };",TO,'LINE 1'),
('L1b','no second pass',MR,"  const { boundary } = heldBoundary(state, k, true, one.cm2);\n","  if (one.cm2 > 0) return { boundary: first, near: one.near, addedCm2: 0, outsideCm2: one.cm2 };\n  const { boundary } = heldBoundary(state, k, true, one.cm2);\n",TO,'LINE 1'),
('L1c','the eyes of 150 m left open (lawful: an eye so short has no 7 ha)',SH,"const EYE_CM = 15_000;","const EYE_CM = 0;",PU,None),
('L1c2','every eye left open',SH,"      if (last !== undefined && one(last[1], a)) last[1] = b;".replace('      ','    ',1),"    if (last !== undefined && n < 0) last[1] = b;",PU,None),
('L1d','the 200 m not asked',SH,"const LEAST_OLDER_CM = 20_000;","const LEAST_OLDER_CM = -1;",PU,None),
('L1e','the seat at the nearest point, whatever the angle',SH,"if (wedge < WEDGE_LEAST || bend > BEND_MOST || turn(seat.back, w, p) > TURN_MOST) continue;","if (bend > 99_999) continue;",PU,None),
('L1e2','the nearest point, its angles not scored',SH,"      const v = (Math.abs(9_000 - wedge) + bend * 0.5) * 0.01 +","      if (wedge < WEDGE_LEAST) continue;\n      const v = 0 *",PU,None),
('L1f','the joint past the next gate',SH,"for (const q of g.gates) most =","for (const q of g.gates.slice(0, 0)) most =",PU,None),
('L1f2','a stretch past a gate of its own',SH,"for (const g of held?.gates ?? []) {","for (const g of (held?.gates ?? []).slice(0, 0)) {",PU,None),
('L1g','the older wall kept in the core of the course',MR,"[slice.plaza.ring, prev] : [slice.plaza.ring],","[slice.plaza.ring, prev] : [slice.plaza.ring, prev],",TO,'LINE 1'),
('L1h','a small eye left open',SH,"const LEAST_LAND_CM2 = 7 * HA_CM2;","const LEAST_LAND_CM2 = 0 * HA_CM2;",PU,None),
('L1i','a gateless eye left open',SH,"open: gates.length === 0 ||","open: gates.length >= 0 ||",PU,None),
('L1j',"the town's own land closed too",SH,"x.land < town && (","(",PU,None),
('L1k','the feet read at the two ends alone',SH,"const olderCm = a < b ? footway(a, b) : 0;","const olderCm = a < b ? wrap(feet[((b % n) + n) % n].s - foot, older.length) : 0;",PU,None),
('L1l','places offered on the stretch',MR,"{ barred: (p: XY) => near.on(p, SHARED_ENDS_CM) }","{}",TO,'LINE 1'),
('L1m','places offered up to its ends',MR,"const SHARED_ENDS_CM = 6_000;","const SHARED_ENDS_CM = 0;",TO,'LINE 1'),
('L1n','roads let into the land by the older wall',MR,"near.between(lattice.points[i])) mask[i] = 0;","near.between(lattice.points[i])) mask[i] = 1;",TO,'LINE 1'),
('L1o','the bounding river still a water of the course',MR,"wet.filter((w) => !rivers.some((r) => sameWater(r, w.ring))),\n    core","wet,\n    core",TO,'LINE 1'),
('L1p','the joined line not asked for the river',MR,"firstOver(s.line) >= 0) return none","firstOver(s.line) >= 9_999) return none",TO,'LINE 2'),
('L1q','the gates counted on the land outside too',MR,"outsideCm2 === 0 ? b0 : { ...b0, landCm2: b0.landCm2 - outsideCm2 }","b0",TO,'LINE 1'),
('L1r','a road owed a gate not given one',MR,"for (let had = -1; c.owed !== undefined && had < own.size; c = ask()) {","for (let had = -1; c.owed === 'none' && had < own.size; c = ask()) {",TO,'CITY 8'),
('L1s','the second edge whatever it holds',MR,"const ASKED_AGAIN_OFF = 0.03;","const ASKED_AGAIN_OFF = 3;",TO,'30 ha'),
('L1t','an own point a hand from the joint',SH,"const BESIDE_P_CM = 200;","const BESIDE_P_CM = 0;",PU,None),
('L1u','a side within 15 m of water',SH,"nears(w, p, r, true, WATER_CLEAR_CM) || inside(r, p)","nears(w, p, r, true, 1)",PU,None),
('L1v','a side over a road',SH," || g.ways.some((r) => nears(w, p, r, false, WAY_CLEAR_CM))","",PU,None),
('L1w','a seat at a gate',SH,"if (g.olderGates.some((q) => d2(q, w) < OLDER_GATE_CM * OLDER_GATE_CM)) return [];","",PU,None),
('L1x',"the edge's stretches not read for the line",SH,"const beside = near.map((_, k) => held.beside.on(pts[k]));","const beside = near.map(() => true);",PU,None),
('L1y','the older wall 23 m off alone in `apart`',MR,"cm: wallsApartCm(site) + SHARED_CLEAR_CM }","cm: strips.inner + strips.outer }",TO,'LINE 1'),
('L2a','every wall over water let through',TR,"...(older === undefined ? [] : [[...older, older[0]]])]);","[...(laid?.line ?? []), ...(laid?.line.slice(0, 1) ?? [])]]);",JO,None),
('L2b','the ring from the planned line',BO,"const SAME_STRIP_CM = 100;","const SAME_STRIP_CM = 0;",TO,'LINE 2'),
('L2c','no stop at the older strips',BO,"    stops.push(older.value);\n","",TO,'LINE 2'),
('L2d','the older wall in the core of the trace',BO,"core: course?.joined === undefined ? [previousLine] : [],","core: [previousLine],",TO,'LINE 2'),
('L2e','the ring along the shared stretch where the strip is',BO,"const BEYOND_STRIP_CM = 100;","const BEYOND_STRIP_CM = 0;",TO,'LINE 2'),
('L2f','the standing water gate not taken on the committed edge',TR,"const standing = older === undefined ? [] : waterGatesOn(k, arena, chain);","const standing: Id[] = [];",JO,None),
('L2g',"the band held against the stage's edge",MR,"{ edge: line, crossings: c.crossings, shores: c.shores, joined","{ edge, crossings: c.crossings, shores: c.shores, joined",TO,'LINE 1'),
('L2h','the older line not exempt before the batch',TR,"...(older === undefined ? [] : [[...older, older[0]]])]);","]);",JO,None),
('L2i','a crossing kept whose ends fell out',MR,"on.has(pointKey(w.entry)) && on.has(pointKey(w.exit))","pointKey(w.entry) !== ''",TO,'LINE 2'),
('L3a',"a second gate on the older wall's",MR,"new Set(xs.filter((x) => !near.on(x.at)));","new Set(xs);",TO,'LINE 3'),
('L3b','the shared gate left out of c',MR,"  rec.crossings = c0;\n","  if (near !== null) c0.splice(0, c0.length, ...c0.filter((x) => !near.on(x.at)));\n  rec.crossings = c0;\n",TO,'LINE 3'),
('L3c',"a wall's gates by the name they have",SH,"    return at.view === 'vertices' && at.vertices.some((v) => on.has(v));","    return at.view === 'vertices' && `enceinte:${enceinte.trace.entity.slice(9)}` === g.enceinte;",TO,'LINE 3'),
('L3d','the ordinals go on by the crossings',MR,"state.nextGateOrdinal += laid.gateWays.length;","state.nextGateOrdinal += xs.length;",TO,'LINE 3'),
('L4a',"the pick's own 80 m shut too",MR,"const GATE_ROOM_CM = 8_000;","const GATE_ROOM_CM = 0;",FO,FA),
('L4b','the second search left out',MR," ?? search([v], radial, outside, 'out') ?? search([v], rims, outside, 'out-frame');"," ?? (off === null ? search([v], rims, outside, 'out-frame') : null);",FO,FA),
('L4c',"the stage's outline for the unwalled",MR,"footOf(lattice, grid, lastWall(state));","footOf(lattice, grid, boundary.set.outline);",FO,FA),
('L4d','the way in left as it was',MR,"(walled ? clear(offSources(sources), end, offFoot(innerMask), 'in') : null) ?? search(","search(",FO,FA),
('L4e','the way out left as it was',MR,"clear([v], radial, off, 'out') ?? clear([v], rims, off, 'out-frame') ?? ","",FO,FA),
('L4f','the way in of a road that stays outside left as it was',MR,"clear(offSources(from), [v], offFoot(off), 'in') ?? ","",FO,FA),
('L4g','the search that found nothing told',MR,"const r = search(from, to, within, tag, rungs);\n      if (r !== null) state","const r = search(from, to, within, tag, rungs);\n      if (r === null || r !== null) state",FO,FA),
]
sel=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1] else None
if __name__=='__main__':
    os.makedirs(D+'mut',exist_ok=True)
    for id,what,f,a,b,t,n in M:
        if sel and not any(id==x or (x.endswith('*') and id.startswith(x[:-1])) for x in sel): continue
        s=open(TREE+f).read()
        if s.count(a)!=1: print(id,'BAD',s.count(a)); continue
        open(SC+f,'w').write(s.replace(a,b))
        cmd=['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1',t]+(['-t',n] if n else [])
        r=subprocess.run(cmd,cwd=SC,stdout=open(D+f'mut/{id}.log','w'),stderr=subprocess.STDOUT)
        shutil.copyfile(TREE+f,SC+f); assert open(TREE+f).read()==open(SC+f).read()
        open(D+f'mut/{id}.rc','w').write(str(r.returncode)); print(id,'red' if r.returncode else 'ALIVE',what,flush=True)
