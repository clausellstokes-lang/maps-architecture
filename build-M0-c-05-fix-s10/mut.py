import subprocess,shutil,sys,os,concurrent.futures as cf
T='/home/user/maps-architecture/plat'; B='/home/user/maps-scratch/waves/build-M0-c-05-fix-s10'
M0='/home/user/maps-scratch/waves/selfcheck-build-M0-c-05-fix-s10'
F='packages/layout/src/growth/legality.ts'
src=open(f'{T}/{F}').read()
C='if (crossings.length === 0) return { c, dir, L, maxTurn };'
M=[
('control',[]),
('length: the whole step',[('dir: seg, L: left,','dir: seg, L,')]),
('reach: of the whole step',[('const reach = r.snapShare * g.L;','const reach = r.snapShare * L;')]),
('side: near miss asked from the start',[('(foot.at.x - start.x) * g.dir.x + (foot.at.y - start.y) * g.dir.y <= 0','(foot.at.x - at.x) * g.dir.x + (foot.at.y - at.y) * g.dir.y <= 0')]),
('side: the meeting\'s square foot is the start\'s',[('squareFoot(f, g, g.L, r.legalAngle','squareFoot(f, { ...g, c }, L, r.legalAngle')]),
('side: the near miss\'s square foot is the start\'s',[('squareFoot(f, g, g.L + reach, r.legalAngle','squareFoot(f, { ...g, c }, L + reach, r.legalAngle')]),
('turn: the whole step\'s',[("maxTurn: quot(left, r.minRadiusCm(c.class), 'length', 'curvature limit')","maxTurn")]),
('turn: off the heading, not the line',[('c: { ...c, at: from }, dir: seg,','c: { ...c, at: from }, dir,')]),
('angle at the way joined: from the start',[('if (vv >= 1 && lineAngle(v, sub(f.b, f.a)) >= r.legalAngle && armsSquare(ctx.index, bestAt, v,','const w = sub(bestAt, at);\n      if (vv >= 1 && lineAngle(w, sub(f.b, f.a)) >= r.legalAngle && armsSquare(ctx.index, bestAt, w,')]),
('angle at the crossing not asked',[('(g.c === c || leavesFlat(ctx.index, g.c, sub(foot, g.c.at), r.legalAngle) === null) && ','')]),
('angle at the crossing: from the start',[('leavesFlat(ctx.index, g.c, sub(foot, g.c.at), r.legalAngle) === null','leavesFlat(ctx.index, g.c, sub(foot, at), r.legalAngle) === null')]),
('blocked: from the start',[('!blocked(ctx.index, g.c, foot, i);','!blocked(ctx.index, c, foot, i);')]),
('blocked: not asked behind a crossing',[('!blocked(ctx.index, g.c, foot, i);','(g.c !== c || !blocked(ctx.index, g.c, foot, i));')]),
('heading: from the start',[('h = dmath.atan2(v.y, v.x);\n      if (g.c','h = dmath.atan2(foot.y - at.y, foot.x - at.x);\n      if (g.c')]),
('heading: the step\'s',[('      h = dmath.atan2(v.y, v.x);\n      if (g.c','      if (g.c === c) h = dmath.atan2(v.y, v.x);\n      if (g.c')]),
('the first crossing for the last',[('const from = crossings[crossings.length - 1].at;','const from = crossings[0].at;')]),
('clearance: on the straight line',[('const path = (bend === null ?','const path = (bend !== undefined ?')]),
('clearance: the second leg alone',[('[[at, bend] as const, [bend, toL] as const]','[[bend, toL] as const]')]),
('clearance: the first leg alone',[('[[at, bend] as const, [bend, toL] as const]','[[at, bend] as const]')]),
('clearance: the crossing not in the box',[('const mid = bend ?? at;','const mid = at;')]),
('clearance: the side left read at the end for both legs',[('across: acrossOf(ctx.index, c, e)','across: acrossOf(ctx.index, c, toL)')]),
('clearance: the way between read on the straight line',[('wayBetween(ctx.index, o.way, p, e, f)','wayBetween(ctx.index, o.way, at, toL, f)')]),
('too near: joined all the same',[('if (g.c !== c && v.x * v.x + v.y * v.y < DRAWN_TOGETHER * DRAWN_TOGETHER)','if (g.c !== c && v.x * v.x < -1)')]),
('too near: asked of every foot',[('if (g.c !== c && v.x * v.x + v.y * v.y < DRAWN_TOGETHER * DRAWN_TOGETHER)','if (crossings.length > 0)')]),
('too near: the crossing kept',[('      crossings.pop();\n      metFeature = crossed[crossings.length].i;\n      to = crossed[crossings.length].pt;','      metFeature = crossed[crossings.length - 1].i;\n      to = crossed[crossings.length - 1].pt;')]),
('too near: said a near miss',[("      to = crossed[crossings.length].pt;\n      via = 'hit';","      to = crossed[crossings.length].pt;")]),
('the near side read from the start',[('nearSide(bend ?? at,','nearSide(at,')]),
('left not held at nothing',[('const left = Math.max(0, L - ','const left = (L - ')]),
('no foot behind a crossing at all',[('const open = (g: Leg, foot: XY, i: number): boolean => ','const open = (g: Leg, foot: XY, i: number): boolean => g.c === c && ')]),
]
extra={'THE BASE':f'{B}/base/plat/{F}'}
only=sys.argv[2:] 
n=int(sys.argv[1])
dirs=[M0]+[f'{B}/mut{i}' for i in range(1,n)]
for d in dirs:
    if not os.path.isdir(d+'/plat'): os.makedirs(d,exist_ok=True); subprocess.run(['cp','-a',T,d+'/'],check=True)
    for f in ('src/growth/legality.ts','test/growth/s5cd/crossed.test.ts','test/growth/s5cd/legality.test.ts'): shutil.copy(f'{T}/packages/layout/{f}',f'{d}/plat/packages/layout/{f}')
import queue
q=queue.Queue(); [q.put(d) for d in dirs]
tests=['crossed','legality','ends','edge','ribbon']
def one(job):
    name,s=job; d=q.get()
    try:
        open(f'{d}/plat/{F}','w').write(s)
        t=[f'packages/layout/test/growth/s5cd/{x}.test.ts' for x in tests]
        env=dict(os.environ,PLAT_FUZZ_SEED='20261225')
        r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1',*t],cwd=d+'/plat',capture_output=True,text=True,env=env)
        reds=sorted({l.split(' > ',1)[1][:150] for l in r.stdout.splitlines() if l.startswith(' FAIL')}|{l for l in r.stderr.splitlines() if l.startswith(' FAIL')})
        shutil.copy(f'{T}/{F}',f'{d}/plat/{F}')
        return name,r.returncode,reds,(r.stdout.splitlines() or [''])[-8:]
    finally: q.put(d)
jobs=[]
for name,reps in M:
    s=src
    for a,b in reps:
        assert s.count(a)==1,(name,s.count(a),a); s=s.replace(a,b)
    jobs.append((name,s))
jobs+=[(k,open(v).read()) for k,v in extra.items()]
if only: jobs=[j for j in jobs if any(o in j[0] for o in only)]
with cf.ThreadPoolExecutor(n) as ex:
    for name,rc,reds,tail in ex.map(one,jobs):
        print(f'{"RED " if rc else "green"} {len(reds):3} {name}',flush=True)
        for x in reds[:4]: print('        ',x)
