import subprocess,sys,os,shutil,json
S='/home/user/maps-architecture/plat/'
M=os.environ['MIRROR']; OUT='/home/user/maps-scratch/waves/build-c04s10/mut/'
os.makedirs(OUT,exist_ok=True)
MR='packages/layout/src/growth/mainRoads.ts'; BD='packages/layout/src/growth/boundary.ts'; CP='packages/layout/src/growth/capacity.ts'
T='packages/layout/test/growth/s5ab/'
FA=(T+'field-anew.test.ts',None); ST=(T+'stage1.test.ts',None); LF=T+'later-fork.test.ts'; RB=T+'ribbon.test.ts'; GR=T+'growth.test.ts'; LT=T+'later-towns.test.ts'; LR=T+'later-roads.test.ts'
RT=('packages/layout/test/growth/s5cd/ribbon.test.ts',None)
PRICE=(LF,'price of the way'); BES=(LF,'ground beside'); ONE=(RB,'are one crossing')
HAND=(LF,'one main road'); FL=(LF,'flat towns'); BACK=(LF,'doubles back')
MUT=[
('L1-s3-outward',[(MR,"[...inwardCourses(slice), ...outward.map((o) => ({ nodes: [...o.nodes] }))], slice.field.a","slice.routes, slice.field.a")],[FA]),
('L1-old-field',[(MR,"    field: fieldT(slice.lattice, [...inwardCourses(slice), ...outward.map((o) => ({ nodes: [...o.nodes] }))], slice.field.a, input.pull === undefined ? {} : { pull: input.pull }),","    field: slice.field,")],[FA]),
('L1-stage1-edge-again',[(MR,"  let maxOrdinal = -1;\n","  const T1 = fieldT(slice.lattice, [...inwardCourses(slice), ...outward.map((o) => ({ nodes: [...o.nodes] }))], slice.field.a);\n  Object.assign(b1, stageBoundary(T1, 1, site.land, { roundReachCm: edgeReachCm(site) }));\n  let maxOrdinal = -1;\n")],[ST]),
('L1-no-pull',[(MR,"slice.field.a, input.pull === undefined ? {} : { pull: input.pull }),","slice.field.a),")],[FA]),
('L2-left-again',[(MR,"starts.filter((s) => !left.has(placeOf(cand[s.from].at)))","starts.filter(() => true)")],[HAND]),
('L2-left-again-by-pick',[(MR,"[...leaves].filter(([, i]) => !left.has(placeOf(cand[i].at)))","[...leaves].filter(() => true)")],[HAND,(LT,'relief-3000 CITY 1 to 5')]),
('L2-left-by-node',[(MR,"starts.filter((s) => !left.has(placeOf(cand[s.from].at)))","starts.filter((s) => !left.has(String(s.node)))"),(MR,"        left.add(placeOf(course.from.at));","        left.add(String(course.nodes[0]));")],[HAND]),
('L2-way-free',[(MR,"const FORK_ALONG = 0.87;","const FORK_ALONG = 0;")],[HAND,FL]),
('L2-way-full-price',[(MR,"const FORK_ALONG = 0.87;","const FORK_ALONG = 1;")],[PRICE]),
('L2-price-mean',[(MR,"perCm = Math.min(perCm, quot(","perCm = Math.max(perCm === Infinity ? 0 : perCm, quot(")],[PRICE]),
('L2-start-inside',[(MR,"  const own = [...ctx.outsideSourceOf]","  const own = [...ctx.sourceOf, ...ctx.outsideSourceOf]"),(MR,"    if (cm === undefined || cm < FORK_OUT_CM) continue;","    if (cm === undefined) continue;")],[HAND,FL]),
('L2-straight-again',[(MR,"      const way = calmed({ nodes: found, middles: [] }, innerMask, -1, straight[0] ?? v);\n      inner = { ...way, nodes: [...way.nodes, ...straight] };","      inner = calmed({ nodes: [...found, ...straight], middles: [] }, mask, -1, v);")],[BACK]),
('L2-same-stage-starts',[(MR,"    const free = starts.filter((s) => !left.has(placeOf(cand[s.from].at)));","    const free = [...starts, ...[...outsideSourceOf].filter(([, i]) => cand[i].way !== '' && out.some((x) => x.wayId === cand[i].way)).map(([node, i]) => ({ node, from: i, price: 0 }))].filter((s) => !left.has(placeOf(cand[s.from].at)));")],[FL]),
('L2-60m-dropped',[(MR,"const FORK_OUT_CM = 6_000;","const FORK_OUT_CM = 1;")],[FL,(GR,'every promise')]),
('L2-500m-dropped',[(MR,"const FORK_OFF_FRAME_CM = 50_000;","const FORK_OFF_FRAME_CM = 0;")],[FL]),
('L2-500m-always',[(MR,"starts: inFrame.length > 0 ? inFrame : starts,","starts: inFrame,")],[FL]),
('L2-no-price-beside',[(MR,"const FORK_BESIDE = 3;","const FORK_BESIDE = 1;")],[FL]),
('L2-no-price-beside-own',[(MR,"        markBeside(lattice, beside, course.nodes);\n","")],[BES]),
('L2-through-the-pick',[(MR,"      let r: Course | Miss | null = forked(here, outline);","      let r: Course | Miss | null = null;")],[HAND]),
('L2-primary-alone',[(MR,"w.class === 'primary' || w.class === 'through'","w.class === 'primary'")],[HAND]),
('L2-side-streets-start',[(MR,"filter(([, i]) => main.has(ctx.cand[i].way)).sort","filter(() => true).sort")],[(RB,'side streets')]),
('L2-not-calmed',[(MR,"    const c = calmCourse(lattice, weight, part.nodes, { nearCm, before, after, middles: part.middles, limit });\n    work.n += c.settled;\n    return c;","    void weight;\n    void before;\n    void after;\n    return part;")],[BACK]),
('L2-picks-pinned',[(MR,"  const pinned = walled ? picks.map((p) => p.at) : [];","  const pinned = picks.filter((p) => !p.outside).map((p) => p.at);"),(MR,"  const pins: LatticePoint[] = walled ? picks.map((p) => p.at) : [];","  const pins: LatticePoint[] = picks.filter((p) => !p.outside).map((p) => p.at);")],[FL,HAND]),
('L2-bearing-from-pick',[(MR,"    const out = x.forked ? pts[0] : x.pick.at;","    const out = x.pick.at;")],[HAND]),
('L2-pick-moved',[(MR,"    if (r.forked) return r;\n","")],[HAND]),
('L2-nodes-for-middles',[(MR,"      line.push(latticeAt(at[i].x, at[i].y));","      line.push(pts[nodes[i]]);")],[FL]),
('L2-held-moved',[(MR," && !(crosses && heldAt(nodes.indexOf(w)))",'')],[BACK]),
('L2-crossing-allowed',[(MR,"  return forked ? 'nowhere' : walled ? pick.at : null;","  return walled ? pick.at : null;")],[HAND,FL,(GR,'every promise')]),
('L3-T-at-stage-2',[(MR,"    if (lastWall(state) === null) return","    if (lastWall(state) === null || k === 2) return")],[(RB,'one wall')]),
('L3-sources-whole-wall',[(BD,"  const alongRoad = quot(1, a,","  for (let u = 0; u < g.n; u += 1) if (enclosure[u] === 1) for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) if (enclosure[g.targets[e]] !== 1) sources.add(g.targets[e]);\n  const alongRoad = quot(1, a,")],[(RB,'one gate road')]),
('L3-stage-1-ratio',[(MR,"stageA(state.slice.site, k - 1)","stageA(state.slice.site, 0)")],[(RB,'one wall')]),
('L3-s3-routes',[(MR,"  return [...state.outward, ...state.stages.flatMap((s) => s.roads)];","  return [...state.slice.solvedRoutes, ...state.stages.flatMap((s) => s.roads)];")],[(LT,'river CITY 9')]),
('L3-own-roads-left-out',[(MR,"  return [...state.outward, ...state.stages.flatMap((s) => s.roads)];","  return [...state.outward];")],[(GR,'every promise')]),
('L3-through-enclosure',[(BD,"    if (enclosure[u] === 1) continue;\n    for","    for"),(BD,"      if (enclosure[v] === 1 || !(g.weights[e] < Infinity)) continue;","      if (!(g.weights[e] < Infinity)) continue;")],[(RB,'one gate road')]),
('L3-every-deck-open',[(BD,"      else if (!meetsWater(lattice, lattice.points[u], lattice.points[v])) weights[e] = g.weights[e];","      else weights[e] = g.weights[e];")],[(RB,'bridge')]),
('L3-every-deck-shut',[(BD,"      if (road[e] === 1) weights[e]","      if (road[e] === 1 && !meetsWater(lattice, lattice.points[u], lattice.points[v])) weights[e]")],[(RB,'bridge')]),
('L4-own-outline',[(MR,"(boundary.ribbon === true ? before : boundary)","boundary")],[(RB,'read off the edge')]),
('L4-side-streets',[(MR,"lines.filter((l) => main.has(l.way)), centre).filter(","lines, centre).filter(")],[(RB,'side streets')]),
('L4-crossings-own-edge',[(MR,"crossingsThrough(before.set.outline,","crossingsThrough(b0.set.outline,")],[(RB,'read off the edge'),(RB,'side streets')]),
('L4-street-and-road-twice',[(MR,".filter((x, i, all) => all.slice(0, i).every((y) => d2(x.at, y.at) >= 1))","")],[ONE]),
('CP-T-for-every-stage',[(CP,"stageBoundary(ribbon ? b.source : state.field,","stageBoundary(state.field,")],[RT]),
('CP-mark-dropped',[(CP,"ribbon ? { ...wider, ribbon } : wider","wider")],[RT]),
]
sel=sys.argv[1:]
part,of=(int(sel[0]),int(sel[1])) if len(sel)>=2 and sel[0].isdigit() else (0,1)
names=sel if sel and not sel[0].isdigit() else None
for i,(name,eds,tests) in enumerate(MUT):
    if names is not None and name not in names: continue
    if names is None and i%of!=part: continue
    rc=OUT+name+'.rc'
    if os.path.exists(rc) and names is None: continue
    ok=True
    for f,a,b in eds:
        s=open(M+f).read()
        if s.count(a)!=1: print('BAD',name,s.count(a),a[:70]); ok=False; break
        open(M+f,'w').write(s.replace(a,b))
    res='alive'
    if ok:
        for t,q in tests:
            cmd=['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1',t]+(['-t',q] if q else [])
            r=subprocess.run(cmd,cwd=M,stdout=open(OUT+name+'.log','a'),stderr=subprocess.STDOUT)
            if r.returncode!=0: res='red'; break
        open(rc,'w').write(res+' '+t.split('/')[-1]+' '+str(q)+'\n')
    for f in {f for f,_,_ in eds}:
        shutil.copyfile(S+f,M+f)
        if subprocess.run(['cmp','-s',S+f,M+f]).returncode!=0: sys.exit('restore failed')
    print(name,res if ok else 'BAD',flush=True)
