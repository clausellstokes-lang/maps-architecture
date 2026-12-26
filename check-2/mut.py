import subprocess,sys,os,re,json
M='/home/user/maps-scratch/batch/mirror-check2b'; T='/home/user/maps-architecture/plat'; O='/home/user/maps-scratch/batch/check-2'
S='packages/layout/src/siting/'; E='packages/layout/test/siting/'
MUT={
'green':('course.ts',[],['course','decks','picks','fwall','radius','selection','span-water','levelset','moved-gates','land','gates'],''),
'price0':('course.ts',[("export const TURN_PRICE_CM = 15_000;","export const TURN_PRICE_CM = 500;")],['course'],'the plaza at the top|legs part too'),
'amiss-street':('course.ts',[("(1), besideIt);","(1));")],['course'],'not made straight along'),
'amiss-none':('course.ts',[("const amiss = (nodes: readonly number[]): number => besideIt(side === 1 ? nodes.slice(0, -CORRIDOR_NODES) : nodes.slice(CORRIDOR_NODES));","const amiss = (_: readonly number[]): number => 0;")],['course'],'beyond the fifth'),
'meet3':('course.ts',[("if (runs >= 2) pairs += 1;","if (runs >= 3) pairs += 1;")],['course'],'the slice reports them'),
'beside2':('course.ts',[("[1, 4, 2.5, 2]","[1, 4, 2, 1.5]")],['course'],'as recorded'),
'fold':('rounded.ts',[("if (!again) return rounded;","if (!again || again) return rounded;")],['rounded'],'relief-60 at CITY'),
'nodeck':('slice.ts',[("g !== null && inWater(lattice, g.at)","g !== null && g.ordinal < 0 && inWater(lattice, g.at)")],['decks','picks'],''),
'deckall':('slice.ts',[("g !== null && inWater(lattice, g.at)","g !== null && meetsWater(lattice, lattice.points[g.edge[0]], lattice.points[g.edge[1]])"),("import { buildLattice, inWater, ","import { buildLattice, meetsWater, inWater, ")],['picks'],'stands as'),
'noreroute':('slice.ts',[("if (tried >= GATE_REDRAWS) continue;","if (tried >= 0) continue;")],['fwall','course','decks','radius'],'re-enters|least-cost outside|re-routed outside|914597522|one target'),
'anyrim':('routes.ts',[("leastCourse(lattice, [from], [own], toOwn.h, outside);","leastCourse(lattice, [from], rimNodes(lattice), toAny.h, outside);")],['radius'],''),
'long':('routes.ts',[("plazaTree({ ...lattice, long: undefined, graph","plazaTree({ ...lattice, graph")],['wide'],'keeps the six directions'),
'pair':('wide.ts',[("pair.get(v) === null || ","")],['wide'],'a middle node is laid'),
'notriangle':('wide.ts',[("if (!holds) continue;","if (holds && v % 5 === 0) continue;")],['wide'],'a middle node is laid'),
'span3':('levelset.ts',[("share[i] >= 0.5)","share[i] >= 0.35)")],['span-water'],''),
'memspan':('levelset.ts',[("had.span === span && ","")],['selection'],''),
'spanround':('levelset.ts',[("const span = round === undefined ? opts.spanReachCm : undefined;","const span = opts.spanReachCm;"),("} else if (span !== undefined) filled","}\n  if (span !== undefined) filled")],['selection'],'beside the rounding'),
'wetland':('levelset.ts',[("if (lattice.water[i] === 0) count += selected[i];","count += selected[i];")],['levelset'],'spans a river'),
'filled':('levelset.ts',[("filled = r.filled;","")],['stage-edge'],'the pockets it counts'),
'late':('routes.ts',[("if (search.count >= limit) throw","if (search.count > limit) throw")],['gates'],'F-WORK'),
'slack':('slice.ts',[("points.length !== slice.gates.length","points.length < slice.gates.length")],['moved-gates'],'another length'),
'draws':('gates.ts',[("const DEGREES = 360;","const DEGREES = 361;")],['picks'],''),
'foldonly':('rounded.ts',[("if (!again) return rounded;","if (!again || again) return rounded;")],['zz-fold'],'relief-60 at CITY'),
'foldonly0':('rounded.ts',[],['zz-fold'],'relief-60 at CITY'),
'spanseeds':('rounded.ts',[],['zz-span'],'a river 200 m wide'),
'noround':('slice.ts',[("num('trace', 'edgeReachM') * 100, first: true };","num('trace', 'edgeReachM') * 30, first: true };")],['stage-edge'],'at CITY: the same'),
'midpoint':('levelset.ts',[("const f = rounded === undefined ? 0.5 : crossingAt(rounded, u, v);","const f = 0.5;")],['stage-edge'],'at CITY: the same'),
'whole':('slice.ts',[("const tree = bank === null ? whole : plazaTree(land);","const tree = whole;")],['decks'],''),
'twins':('slice.ts',[("<= apartCm * apartCm) return [i, j];","<= 1) return [i, j];")],['decks'],''),
'degree':('gates.ts',[("return (bearing) => u[Math.floor(bearing * 0.01)];","return (bearing) => u[(Math.floor(bearing * 0.01) + 1) % 360];")],['picks'],''),
'perplace':('gates.ts',[("PICK_JITTER * draw(bearing[c])","PICK_JITTER * draw((c * 100) % 36_000)")],['picks'],''),
'landopen':('land.ts',[("if (across === 0 && vary === 0) return null;","if (across === 0 && vary === 0 && ways === null) return null;")],['land'],'both strengths'),
'nospread':('levelset.ts',[("if (ru > t || selected[u] === 1) continue;","if (ru > 0 || selected[u] === 1) continue;")],['levelset'],'spans a river'),
'through1':('course.ts',[("const THROUGH_STEPS = 4;","const THROUGH_STEPS = 1;")],['decks','land'],''),
'stored':('slice.ts',[('solvedAs.delete(later);','if (later < 0) solvedAs.delete(later);')],['decks'],'smallSite'),
}
if __name__=='__main__':
  env=dict(os.environ,PATH='/root/.local/bin:/opt/node24/bin:'+os.environ['PATH'])
  for i in sys.argv[1:]:
    f,edits,tests,title=MUT[i]; src=open(f'{T}/{S}{f}').read(); s=src
    for a,b in edits:
        assert s.count(a)==1,(i,a,s.count(a)); s=s.replace(a,b)
    open(f'{M}/{S}{f}','w').write(s)
    cmd=['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json',f'--outputFile={O}/mut-{i}.json',*[E+t+'.test.ts' for t in tests]]+(['-t',title] if title else [])
    try: subprocess.run(cmd,cwd=M,env=env,stdout=open(f'{O}/mut-{i}.log','w'),stderr=subprocess.STDOUT)
    finally: open(f'{M}/{S}{f}','w').write(src)
    r=json.load(open(f'{O}/mut-{i}.json')); print(f"== {i}: {r['numPassedTests']} green, {r['numFailedTests']} red",flush=True)
    for t in r['testResults']:
        for a in t['assertionResults']:
            if a['status']=='failed': print('   RED',os.path.basename(t['name']),'|',a['title'][:120],'|',re.sub(r'\x1b\[[0-9;]*m','',a['failureMessages'][0]).split('\n')[0][:150],re.findall(r'(\w[\w-]*\.test\.ts:\d+)',a['failureMessages'][0])[:1],flush=True)
            elif a['status']=='passed' and title: print('   green',a['title'][:120],flush=True)
