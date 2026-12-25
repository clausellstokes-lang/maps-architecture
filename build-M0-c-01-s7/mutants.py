import subprocess,os,shutil,filecmp,sys
W='/home/user/maps-scratch/waves/build-M0-c-01-s7'; T='/home/user/maps-architecture/plat'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s7/plat'
S='packages/layout/src/siting/'
SH='packages/layout/test/siting/shore.test.ts'; ONE='packages/layout/test/siting/one-selection.test.ts'; LR='packages/layout/test/siting/lattice-rows.test.ts'
MUT=[
('D25','gates.ts',"GATE_CLEAR_CM = LATTICE.attractCm + 1","GATE_CLEAR_CM = LATTICE.minEdgeCm",SH),
('D26','gates.ts',"GATE_CLEAR_CM = LATTICE.attractCm + 1","GATE_CLEAR_CM = LATTICE.attractCm",SH),
('OUT','slice.ts',"    set = { ...set, outline: moved(at) as LatticePoint[] };\n","",SH),
('OUT1','slice.ts',"    set = { ...set, outline: moved(at) as LatticePoint[] };\n","    set = { ...set, outline: movedOutline(stageOneSet(lattice, field, t, gates.map((q) => q.at)), g.at, at) as LatticePoint[] };\n",SH),
('SITE','slice.ts',"const gateSites: GateSite[] = gates.map(","const gateSites: GateSite[] = (b.gates.filter((g) => g !== null)).map(",SH),
('DEST','slice.ts',"kind: 'gate', at: g.at,","kind: 'gate', at: (b.gates.find((q) => q?.ordinal === g.ordinal) as Gate).at,",SH),
('DIR-','gates.ts',"for (const step of [-s, s])","for (const step of [-s])",SH),
('DIR+','gates.ts',"for (const step of [-s, s])","for (const step of [s])",SH),
('FALL','slice.ts',"if (stuck !== null) {","if (stuck !== null && lattice.points.length < 0) {",SH),
('OPEN','slice.ts',"resolveOffDecks(lattice, p, b.set.selected, limit, shut.get(r.ordinal))","resolveOffDecks(lattice, p, b.set.selected, limit)",SH),
('LAST','slice.ts',"[...(shut.get(stuck.ordinal) ?? []), stuck.edge]","[stuck.edge]",SH),
('KEEPS','slice.ts',"(p) => moved(p) !== null","() => true",SH),
('GUARD','levelset.ts',"return keepsSides(outline, set.field.lattice.points, selectionOf(set.field, set.t, keepClear).g, keepClear) ? outline : null;","return outline;",SH),
('WET','gates.ts'," && !inWater(lattice, p)","",SH),
('SOLVED','slice.ts',"if (!solvedAs.has(r.ordinal)) solvedAs.set(r.ordinal, r);\n        routes = routes.map((q) => (q.ordinal === r.ordinal ? again.routes[0] : q));\n      } else {\n        unserved","routes = routes.map((q) => (q.ordinal === r.ordinal ? again.routes[0] : q));\n      } else {\n        unserved",SH),
('CLEAR','slice.ts',"movedOutline(set, g.at, p, reservedRings(lattice))","movedOutline(set, g.at, p)",ONE),
('LROW','lattice.ts',"heights[i], heights[j], spacingCm, rings);","heights[i], heights[j], spacingCm);",LR),
]
only=sys.argv[1:]
for id,f,a,b,t in MUT:
    rc=f'{W}/mut/{id}.rc'
    if (only and id not in only) or os.path.exists(rc): continue
    os.makedirs(W+'/mut',exist_ok=True)
    p=f'{M}/{S}{f}'; s=open(f'{T}/{S}{f}').read(); assert s.count(a)==1,(id,s.count(a))
    open(p,'w').write(s.replace(a,b))
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1',t],cwd=M,stdout=open(f'{W}/mut/{id}.log','w'),stderr=subprocess.STDOUT).returncode
    shutil.copy(f'{T}/{S}{f}',p); assert filecmp.cmp(f'{T}/{S}{f}',p,False)
    open(rc,'w').write(str(r)); print(id,r,flush=True)
open(W+'/mut/done','w').write('')
