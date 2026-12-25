# check/M0-c-04-close-s10 — the checker's own mutants. usage: MIRROR=<abs plat mirror>/ python3 mut.py <part> <of> | check
import subprocess,sys,os,shutil
S='/home/user/maps-architecture/plat/'
M=os.environ.get('MIRROR','/home/user/maps-scratch/waves/check-M0-c-04/m1/plat/'); OUT='/home/user/maps-scratch/waves/check-M0-c-04/mut/'
os.makedirs(OUT,exist_ok=True)
MR='packages/layout/src/growth/mainRoads.ts'; BD='packages/layout/src/growth/boundary.ts'; CP='packages/layout/src/growth/capacity.ts'
T='packages/layout/test/growth/s5ab/'
FA=T+'field-anew.test.ts'; ST=T+'stage1.test.ts'; LF=T+'later-fork.test.ts'; RB=T+'ribbon.test.ts'; GR=T+'growth.test.ts'; LT=T+'later-towns.test.ts'; LR=T+'later-roads.test.ts'; WY=T+'ways.test.ts'; RS=T+'resettle.test.ts'; BT=T+'boundary.test.ts'; GD=T+'guards.test.ts'
RT='packages/layout/test/growth/s5cd/ribbon.test.ts'
FT="    field: fieldT(slice.lattice, [...inwardCourses(slice), ...outward.map((o) => ({ nodes: [...o.nodes] }))], slice.field.a, input.pull === undefined ? {} : { pull: input.pull }),"
L1=[(FA,None),(ST,None),(WY,None),(GR,None),(RB,None),(LF,None),(LR,None)]
L2=[(LF,None),(GR,None),(LR,None),(RB,None),(LT,'relief-3000 CITY 1 to 5')]
L3=[(RB,None),(RT,None),(GR,None),(LT,'river CITY 9'),(LF,None)]
L4=[(RB,None),(GR,None),(LF,None)]
CPT=[(RT,None),(RB,None)]
MUT=[
# LINE 1
('L1a-old-field',[(MR,FT,"    field: slice.field,")],L1),
('L1b-s3-routes',[(MR,"[...inwardCourses(slice), ...outward.map((o) => ({ nodes: [...o.nodes] }))], slice.field.a","slice.routes.map((r) => ({ nodes: [...r.nodes] })), slice.field.a")],L1),
('L1c-stage1-says-new-field',[(MR,"  let maxOrdinal = -1;\n","  const T1 = fieldT(slice.lattice, [...inwardCourses(slice), ...outward.map((o) => ({ nodes: [...o.nodes] }))], slice.field.a, input.pull === undefined ? {} : { pull: input.pull });\n  Object.assign(b1, { source: T1, field: T1 });\n  let maxOrdinal = -1;\n")],L1),
('L1d-no-pull',[(MR,"slice.field.a, input.pull === undefined ? {} : { pull: input.pull }),","slice.field.a),")],L1),
('L1e-outward-not-kept',[(MR,"    outward,\n    field: fieldT(","    outward: [],\n    field: fieldT(")],L1+[(RT,None)]),
('L1f-inward-without-gate-node',[(MR,"r.nodes.slice(0, g.routeIndex + 1)","r.nodes.slice(0, g.routeIndex)")],L1),
('L1g-other-ratio',[(MR,"({ nodes: [...o.nodes] }))], slice.field.a,","({ nodes: [...o.nodes] }))], stageA(site, 1),")],L1),
# LINE 2
('L2a-left-again-forked',[(MR,"starts.filter((s) => !left.has(placeOf(cand[s.from].at)))","starts.slice()")],L2),
('L2a2-left-again-by-pick',[(MR,"[...leaves].filter(([, i]) => !left.has(placeOf(cand[i].at)))","[...leaves]")],L2),
('L2b-left-by-node',[(MR,"starts.filter((s) => !left.has(placeOf(cand[s.from].at)))","starts.filter((s) => !left.has(String(s.node)))"),(MR,"        left.add(placeOf(course.from.at));","        left.add(String(course.nodes[0]));")],L2),
('L2c-way-free',[(MR,"const FORK_ALONG = 0.87;","const FORK_ALONG = 0;")],L2),
('L2d-way-full-price',[(MR,"const FORK_ALONG = 0.87;","const FORK_ALONG = 1;")],L2),
('L2e-starts-inside',[(MR,"  const own = [...ctx.outsideSourceOf]","  const own = [...ctx.sourceOf, ...ctx.outsideSourceOf]"),(MR,"    if (cm === undefined || cm < FORK_OUT_CM) continue;","    if (cm === undefined) continue;")],L2),
('L2f-straight-again',[(MR,"      const way = calmed({ nodes: found, middles: [] }, innerMask, -1, straight[0] ?? v);\n      inner = { ...way, nodes: [...way.nodes, ...straight] };","      inner = calmed({ nodes: [...found, ...straight], middles: [] }, mask, -1, v);")],L2),
('L2g-own-stage-starts',[(MR,"    const free = starts.filter((s) => !left.has(placeOf(cand[s.from].at)));","    const free = [...starts, ...[...outsideSourceOf].filter(([, i]) => out.some((x) => x.wayId === cand[i].way)).map(([node, i]) => ({ node, from: i, price: starts.length > 0 ? starts[0].price : 0 }))].filter((s) => !left.has(placeOf(cand[s.from].at)));")],L2),
('L2h-60m-dropped',[(MR,"const FORK_OUT_CM = 6_000;","const FORK_OUT_CM = 0;")],L2),
('L2i-500m-dropped',[(MR,"starts: inFrame.length > 0 ? inFrame : starts,","starts,")],L2),
('L2j-no-price-beside',[(MR,"const FORK_BESIDE = 3;","const FORK_BESIDE = 1;")],L2),
('L2k-forked-pick-pinned',[(MR,"      const pinned = forks || c.outside || (walled && a === 0);","      const pinned = c.outside || (walled && a === 0);")],L2),
('L2l-primary-alone',[(MR,"w.class === 'primary' || w.class === 'through'","w.class === 'primary'")],L2),
('L2m-beside-own-not-marked',[(MR,"        markBeside(lattice, beside, course.nodes);\n","")],L2),
('L2n-forked-may-cross',[(MR,"  return forked ? 'nowhere' : walled ? pick.at : null;","  return walled ? pick.at : null;")],L2),
('L2o-bearing-from-pick',[(MR,"    const out = x.forked ? pts[0] : x.pick.at;","    const out = x.pick.at;")],L2),
('L2q-price-mean',[(MR,"    if (perCm < Infinity) starts.push({ node, from: i, price: FORK_ALONG * cm * perCm });","    let sum = 0;\n    let cnt = 0;\n    for (let e = g.offsets[node]; e < g.offsets[node + 1]; e += 1) if (g.weights[e] < Infinity) { sum += g.weights[e] / lattice.length[e]; cnt += 1; }\n    if (perCm < Infinity) starts.push({ node, from: i, price: FORK_ALONG * cm * (sum / cnt) });")],L2),
('L2r-six-directions',[(MR,"  const count = stepsOf(lattice);\n  while (heap.size > 0 && labelled < limit) {","  const count = 6;\n  while (heap.size > 0 && labelled < limit) {")],L2),
('L2s-forked-not-calmed',[(MR,"    const { nodes, middles } = atEdge(calmed(atEdge(course, 1), outside, -1, -1), 1);","    const { nodes, middles } = atEdge(course, 1);")],L2),
('L2u-side-streets-start',[(MR,"filter(([, i]) => main.has(ctx.cand[i].way)).sort","sort")],L2),
# LINE 3
('L3a-T-for-the-ribbon',[(MR,"stageBoundary(ribbonField(state.field, state.enclosure, standingCourses(state), stageA(state.slice.site, k - 1)), k, land, asked)","stageBoundary(state.field, k, land, asked)")],L3),
('L3b-sources-whole-wall',[(BD,"  const alongRoad = quot(1, a,","  for (let u = 0; u < g.n; u += 1) if (enclosure[u] === 1) for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) if (enclosure[g.targets[e]] !== 1) sources.add(g.targets[e]);\n  const alongRoad = quot(1, a,")],L3),
('L3c-stage1-ratio',[(MR,"stageA(state.slice.site, k - 1)","stageA(state.slice.site, 0)")],L3),
('L3d-s3-routes',[(MR,"  return [...state.outward, ...state.stages.flatMap((s) => s.roads)];","  return [...state.slice.routes, ...state.stages.flatMap((s) => s.roads)];")],L3),
('L3d2-own-roads-left-out',[(MR,"  return [...state.outward, ...state.stages.flatMap((s) => s.roads)];","  return [...state.outward];")],L3),
('L3e-through-enclosure',[(BD,"    if (enclosure[u] === 1) continue;\n    for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) {\n      const v = g.targets[e];\n      if (enclosure[v] === 1 || !(g.weights[e] < Infinity)) continue;","    for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) {\n      const v = g.targets[e];\n      if (!(g.weights[e] < Infinity)) continue;")],L3),
('L3f-every-deck-open',[(BD,"      else if (!meetsWater(lattice, lattice.points[u], lattice.points[v])) weights[e] = g.weights[e];","      else weights[e] = g.weights[e];")],L3),
('L3g-every-deck-shut',[(BD,"      if (road[e] === 1) weights[e] = g.weights[e] * alongRoad;","      if (road[e] === 1 && !meetsWater(lattice, lattice.points[u], lattice.points[v])) weights[e] = g.weights[e] * alongRoad;")],L3),
('L3h-mark-dropped',[(MR,", k, land, asked), ribbon: true };",", k, land, asked) };")],L3),
('L3j-ribbon-without-a-wall',[(MR,"    if (lastWall(state) === null) return stageBoundary(state.field, k, land, asked);\n","")],L3),
# LINE 4
('L4a-own-outline',[(MR,"(boundary.ribbon === true ? before : boundary)","boundary")],L4),
('L4b-side-streets',[(MR,"crossingsThrough(before.set.outline, lines.filter((l) => main.has(l.way)), centre)","crossingsThrough(before.set.outline, lines, centre)")],L4),
('L4c-crossings-own-edge',[(MR,"crossingsThrough(before.set.outline, lines.filter((l) => main.has(l.way)), centre)","crossingsThrough(b0.set.outline, lines.filter((l) => main.has(l.way)), centre)")],L4),
('L4d-one-crossing-twice',[(MR,".filter((x, i, all) => all.slice(0, i).every((y) => d2(x.at, y.at) >= 1))","")],L4),
# the loan
('C1-T-for-every-stage',[(CP,"stageBoundary(ribbon ? b.source : state.field,","stageBoundary(state.field,")],CPT),
('C2-mark-dropped',[(CP,"ribbon ? { ...wider, ribbon } : wider","wider")],CPT),
('C3-own-field-for-every-stage',[(CP,"stageBoundary(ribbon ? b.source : state.field,","stageBoundary(b.source,")],CPT+[('packages/layout/test/growth/s5cd/capacity.test.ts',None)]),
]
if len(sys.argv)>1 and sys.argv[1]=='check':
    bad=0
    for name,eds,tests in MUT:
        for f,a,b in eds:
            n=open(S+f).read().count(a)
            if n!=1: print('BAD',name,n,a[:80]); bad+=1
    print(len(MUT),'mutants,',bad,'bad'); sys.exit(1 if bad else 0)
only=sys.argv[2] if sys.argv[1]=='only' else None
part,of=(0,1) if only else (int(sys.argv[1]),int(sys.argv[2]))
for i,(name,eds,tests) in enumerate(MUT):
    if only and name!=only: continue
    if i%of!=part: continue
    rc=OUT+name+'.rc'
    if os.path.exists(rc): continue
    for f,a,b in eds:
        s=open(M+f).read()
        if s.count(a)!=1: sys.exit('BAD '+name)
        open(M+f,'w').write(s.replace(a,b))
    res='alive'; at='-'
    for t,q in tests:
        cmd=['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1',t]+(['-t',q] if q else [])
        r=subprocess.run(cmd,cwd=M,stdout=open(OUT+name+'.log','a'),stderr=subprocess.STDOUT)
        if r.returncode!=0: res='red'; at=t.split('/growth/')[-1]+(' -t '+q if q else ''); break
    for f in {f for f,_,_ in eds}:
        shutil.copyfile(S+f,M+f)
        if subprocess.run(['cmp','-s',S+f,M+f]).returncode!=0: sys.exit('restore failed')
    open(rc,'w').write(res+' '+at+'\n')
    print(name,res,at,flush=True)
