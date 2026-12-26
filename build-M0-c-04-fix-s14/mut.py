import subprocess,shutil,os,sys,json,filecmp
D='/home/user/maps-scratch/waves/build-M0-c-04-fix-s14/'
SC='/home/user/maps-scratch/waves/selfcheck-build-M0-c-04-fix-s14/plat/'
TREE='/home/user/maps-architecture/plat/'
MR='packages/layout/src/growth/mainRoads.ts'; CA='packages/layout/src/growth/capacity.ts'
M=[
('L1a','T handed on',MR,"bank === null ? state.field : walledField(state, k, bank, held)","state.field",'LINE 1'),
('L1b',"the first wall's quay for the second",MR,"walledView(T.lattice, bank, quayCm(state.slice.site, k, bank.between), held);","walledView(T.lattice, bank, quayCm(state.slice.site, 1, bank.between), held);",'LINE 1'),
('L1c','the roads left out of the search',MR,"return fieldT(view, roads, T.a,","return fieldT(view, [], T.a,",'LINE 1'),
('L1d','the wall before it not handed to the course',MR,", { ring: prev, cm: bank.between ? walls.num('gateLaw', 'wallsApartM') * 100 : strips.inner + strips.outer }]","]",'LINE 1'),
('L1e','roads as dear as open ground (a = 1)',MR,"return fieldT(view, roads, T.a,","return fieldT(view, roads, 1,",'LINE 1'),
('L1f','the held nodes not open in the view',MR,"walledView(T.lattice, bank, quayCm(state.slice.site, k, bank.between), held);","walledView(T.lattice, bank, quayCm(state.slice.site, k, bank.between));",'LINE 1'),
('L1g','the rivers not handed to the course',MR,"[...bank.rivers.map((r) => ({ ring: r.ring, cm: strips.outer })), {","[{",'LINE 1'),
('L1h','the two strips asked between walls with town between',MR,"bank.between ? walls.num('gateLaw', 'wallsApartM') * 100 : strips.inner + strips.outer","strips.inner + strips.outer",'LINE 1'),
('L1i','T itself becomes the walled field',MR,"  const enclosureCm2 = landOf(state.field, state.enclosure);\n  const addedCm2","  const enclosureCm2 = landOf(state.field, state.enclosure);\n  if (bank !== null) state.field = b.source;\n  const addedCm2",'LINE 1'),
('L1j','stage 1 begins on T over every deck',MR,"field: slice.levelSet.field,","field: slice.field,",'LINE 1'),
('L1k','a walled stage laid on the open lattice, the river shut by its edges alone',MR,"return fieldT(view, roads,","return fieldT({ ...T.lattice, graph: view.graph }, roads,",'LINE 1'),
('L1l','a held node on the quay with the least room',MR,"const view: Lattice = { ...seen, room };","const view: Lattice = { ...seen, room: seen.room ?? room };",'LINE 1'),
('L2a',"the reduction read from stage 1's share",MR,"  rec.count = mainRoadCount(site, k, b0);","  rec.count = mainRoadCount(site, k, b0);\n  if (walled && b0.field.lattice.room !== undefined) rec.count = { ...rec.count, n: gatesByWater(gateCount(quot(b0.landCm2, HA_CM2, 'count', 'x'), site.tables), state.slice.report.river?.gates?.frontShare ?? 0, 0.1) };",'LINE 2'),
('L2b','no reduction',MR,"view.room === undefined ? byLand","view !== undefined ? byLand",'LINE 2'),
('L2c','the front left to the picks',MR," || isClosed(lattice, v)) return;",") return;",'LINE 2'),
('L2d',"the front's tenth not asked",MR,"frontShare(boundary.set, view), site.tables.table('walls').num('gateLaw', 'waterfrontShare'))","frontShare(boundary.set, view), 0)",'LINE 2'),
('L3a','the quay left as land',MR,"const onQuay = bank.own[i]","const onQuay = bank.own[i] === 2 && bank.own[i]",'LINE 3'),
('L3b',"the quay's edges shut",MR,"{ ...state.field, lattice };","{ ...state.field, lattice, T: state.field.T.map((t, i) => (bank?.own[i] === 1 ? t : Infinity)) };",'LINE 3'),
('L3c','the strip read along the whole river',MR," && distToRing(lattice.points[i], wall) < near;",";",'LINE 3'),
('L3d',"the enclosure's own nodes closed too",MR,"if (lattice.water[i] === 1 || state.enclosure[i] === 1) continue;","if (lattice.water[i] === 1) continue;",'LINE 3'),
('L3e','every pocket filled',MR,"{ ...lattice, water, room, rim }","{ ...lattice, water, room }",'LINE 3'),
('L3f','closed, but not water to the threshold',MR,"    water[i] = 1;\n    rim[i] = 1;","    rim[i] = 1;",'LINE 3'),
('L3g','one strip less',MR,"const near = quayCm(site, before, bank.between) + 2 *","const near = quayCm(site, before, bank.between) + 1 *",'LINE 3'),
('L3h','a bridge of 310 m is short enough',MR,"const TOWN_BEYOND_CM = 30_000;","const TOWN_BEYOND_CM = 31_500;",'LINE 3'),
('L3i','one of 290 m is too long',MR,"const TOWN_BEYOND_CM = 30_000;","const TOWN_BEYOND_CM = 28_500;",'LINE 3'),
('L3j','a bridge no road takes counts as one that leads there',MR,"(wayOver.has(d.id) ? Math.sqrt(d2(d.a, d.b)) : Infinity)","Math.sqrt(d2(d.a, d.b))",'LINE 3'),
('L3k','another standing bridge is not asked for',MR,"const near = reached(TOWN_BEYOND_CM);","const near = reached(0);",'LINE 3'),
('L3l',"S5d's top-up on T's own lattice",CA,"{ ...state.field, lattice: b.source.lattice }","state.field",'LINE 3'),
('L3m',"the first wall's quay for the last one's",MR,"const near = quayCm(site, before, bank.between)","const near = quayCm(site, 1, bank.between)",'LINE 3'),
('L3n','the long bridge not reported',MR,"...(longBridges.length === 0 ? {} : { longBridges }),","",'LINE 3'),
('L3o',"the second stage's wall taken for the last whatever the town has",MR,"while (before > 0 && state.stages[before - 1].wall === null) before -= 1;","before = Math.min(before, 2) === 2 ? 2 : 0;",'LINE 3'),
]
if __name__=='__main__':
    idx=int(sys.argv[1]); n=int(sys.argv[2]); only=sys.argv[3].split(',') if len(sys.argv)>3 else None
    sc=SC if idx==0 else SC.replace('fix-s14/plat','fix-s14/plat%d'%idx)
    os.makedirs(D+'mut',exist_ok=True)
    L=[m for m in M if only is None or m[0] in only]
    for m in L[idx::n]:
        i,what,f,a,b,line=m; out=D+'mut/'+i
        if os.path.exists(out+'.rc') and only is None: continue
        src=open(TREE+f).read(); assert src.count(a)==1,(i,src.count(a))
        open(sc+f,'w').write(src.replace(a,b))
        with open(out+'.log','w') as h: rc=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1','-t',line,'packages/layout/test/growth/s5ab/later-bank.test.ts'],cwd=sc,stdout=h,stderr=h).returncode
        shutil.copy2(TREE+f,sc+f); assert filecmp.cmp(TREE+f,sc+f,False)
        open(out+'.rc','w').write(str(rc)); print(i,rc,flush=True)
