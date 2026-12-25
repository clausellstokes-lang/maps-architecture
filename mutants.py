import subprocess,sys,json,os,shutil,time
D='/home/user/maps-scratch/waves/build-M0-c-01-s11/'; T='/home/user/maps-architecture/plat/'; S='/home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s11/'
sit='packages/layout/src/siting/'; tst='packages/layout/test/siting/'
SHORT='^(?!.*(CITY)).*$'
LAID='(laid on the middle|flat CITY)'
M=[
('A1','routes.ts',[('export const RADIUS_DEARER = 2.5;','export const RADIUS_DEARER = 1.5;')],['land'],'flat CITY 1 to 30'),
('A2','field.ts',[('      let w = g.weights[e];','      let w = g.weights[e] < Infinity ? lattice.length[e] : Infinity;')],['land'],SHORT),
('A3','land.ts',[("return (1 + across * quot(off * off, dx * dx + dy * dy, 'area', 'the grain'))","return (1 + across * (quot(off * off, dx * dx + dy * dy, 'area', 'the grain') - 0.5))")],['land'],SHORT),
('A4','land.ts',[('    const off = cos[f] * dy - sin[f] * dx;','    const th = PI * (TURN_SHARE * turning(mx, my) + OWN_SHARE * own[f]);\n    const off = dmath.cos(th) * dy - dmath.sin(th) * dx;')],['land'],SHORT),
('A5','land.ts',[("site.stream(CONCERNS['site.land'])","site.stream(CONCERNS.route)")],['land'],SHORT),
('A5b','lattice.ts',[('  const land = landOf(site);','  const land = landOf({ ...site, stream: () => rng });')],['land'],SHORT),
('A6','land.ts',[('  if (across === 0 && vary === 0) return null;\n','')],['land'],SHORT),
('A7','land.ts',[('const GROUND_ASIDE_CM = 40_000;','const GROUND_ASIDE_CM = 0;')],['land'],SHORT),
('A8','land.ts',[('t * t * t * (t * (t * 6 - 15) + 10)','t')],['land'],SHORT),
('A9','land.ts',[('Math.max(0, cj - 2); j <= Math.min(rows - 1, cj + 2)','Math.max(0, cj); j <= Math.min(rows - 1, cj)'),('Math.max(0, ci - 2); i <= Math.min(cols - 1, ci + 2)','Math.max(0, ci); i <= Math.min(cols - 1, ci)')],['land'],SHORT),
('A10','lattice.ts',[('(u, z) => onLand(edgeCost(bare, points[u], points[z], heights[u], heights[z], spacingCm), u, z),','(u, z) => edgeCost(bare, points[u], points[z], heights[u], heights[z], spacingCm),')],['land'],SHORT),
('B1','wide.ts',[('    points,\n    length,\n','    points,\n')],['wide'],'laid on the middle'),
('B2','wide.ts',[('    length,\n    minCostPerCm,\n','    length,\n')],['wide'],LAID),
('B2b','wide.ts',[('long: { ...lattice.long, minCostPerCm: longPerCm }','long: lattice.long')],['wide'],LAID),
('B3','wide.ts',[('      if (!(byA + byB < Infinity)) continue;','      if (!(Math.min(byA, byB) < Infinity)) continue;')],['wide'],SHORT),
('B4','lattice.ts',[('(u, v) => costs.water.decks.length > 0 && alongDeck','(u, v) => costs.water.decks.length < 0 && alongDeck')],['wide'],SHORT),
('B5','wide.ts',[('seen.has(v) || pair.get(v) === null ||','seen.has(v) ||')],['wide'],SHORT),
('B6','slice.ts',[('    levelSet: { ...pinned.set, field },','    levelSet: { ...levelSet(field, b.threshold.t, { keepClear: reservedRings(lattice), round }), outline: pinned.set.outline },')],['wide'],'laid on the middle'),
('B6b','wide.ts',[(' || besideEdge(v)) continue;',') continue;')],['wide'],SHORT),
('B7','course.ts',[('  const count = stepsOf(lattice);\n  const turnPrice','  const count = Math.min(6, stepsOf(lattice));\n  const turnPrice')],['wide'],SHORT),
('B8','slice.ts',[('  const field: Field = { ...b.field, lattice };','  const field: Field = b.field;')],['wide'],'laid on the middle'),
('B9','course.ts',[('twelfths === 3 ? s.price * 0.5','twelfths === 3 ? s.price')],['course'],'exhaustive'),
('B9b','course.ts',[('return twelfths <= 2 ? 0','return twelfths <= 3 ? 0')],['course'],'exhaustive'),
('B10','wide.ts',[('if (done[u] === 0) cost[u] = end;','if (done[u] === 0) cost[u] = 2 * end;')],['course','wide'],SHORT),
('B11','wide.ts',[('* 0.5 * (long.middle','* 0.6 * (long.middle')],['wide'],SHORT),
('B12','wide.ts',[('  return byA + byB < Infinity ? long.weight','  return (long.middle[6 * u + d] === a ? byA : byB) < Infinity ? long.weight')],['wide'],SHORT),
('B13','routes.ts',[('{ ...lattice, long: undefined, graph:','{ ...lattice, graph:')],['wide'],SHORT),
('B14','routes.ts',[('  if (lattice.long !== undefined) {','  if (lattice.long !== undefined && limit < 0) {')],['gates'],'seed 1'),
('B15','wide.ts',[('const LEAST_TRIANGLE_CM2 = 500_000;','const LEAST_TRIANGLE_CM2 = 0;')],['wide'],SHORT),
('B16','lattice.ts',[('onLand(edgeCost(bare, points[u], points[z]','onLand(edgeCost(costs, points[u], points[z]')],['wide'],SHORT),
('B17','routes.ts',[('out = leastCourse(lattice, [from], [own]','out = leastCourse({ ...lattice, long: undefined }, [from], [own]')],['fwall'],SHORT),
('B18','course.ts',[('  if (again < 1 ||','  if (again !== -9 ||')],['course'],'straight through'),
('B19','course.ts',[('const THROUGH_STEPS = 4;','const THROUGH_STEPS = 2;')],['course'],'straight through'),
('B20','course.ts',[('if (v === -1 || !may(u, v)) return nodes;','if (v === -1) return nodes;')],['course','decks','gates'],SHORT),
('B21','wide.ts',[('middle[q] = byA <= byB ? a : b;','middle[q] = byA < byB ? a : b;')],['wide'],SHORT),
('B22','wide.ts',[('      if (!holds) continue;\n','      if (!holds && v < 0) continue;\n')],['wide'],SHORT),
('C1','join.ts',[('    const c = inLand(b.nodes, outward);','    const c: ReturnType<typeof inLand> = { nodes: b.nodes, to: null };')],['join'],SHORT),
('C2','join.ts',[('const LAND_FROM = 4;','const LAND_FROM = 0;')],['join'],SHORT),
('C3','join.ts',[('for (let i = own.length - 1; i > 0; i -= 1) {','for (let i = 1; i < own.length; i += 1) {')],['join'],SHORT),
('C4','join.ts',[('const { attach, attachIndex } = a.to ?? r;','const { attach, attachIndex } = r;')],['join'],SHORT),
('C5','join.ts',[('    const a = inside(r.nodes.slice(0, gate.routeIndex + 1), inward);','    const aa = outside(r.nodes.slice(0, gate.routeIndex + 1), inward);\n    const a = { nodes: aa.nodes, to: aa.to[0] ?? null };')],['join'],SHORT),
('C6','join.ts',[('    const b = outside(r.nodes.slice(gate.routeIndex + 1), outward);','    const b = { nodes: r.nodes.slice(gate.routeIndex + 1), to: [] as GateRoute[] };')],['join'],SHORT),
('C7','join.ts',[('const k = q.nodes.findIndex((v, p) =>','const k = q.nodes.findLastIndex((v, p) =>')],['join'],SHORT),
('C8','join.ts',[('const BESIDE_NODES = 6;','const BESIDE_NODES = 1;')],['join'],SHORT),
('C9','join.ts',[('<= joinCm * joinCm','<= 6_000 * 6_000')],['join'],SHORT),
('C10','join.ts',[('place > best.place ||','place < best.place ||')],['join'],SHORT),
('C11','join.ts',[('graph.weights[e] < Infinity && !meetsWater(lattice, points[u], points[adjacency[6 * u + d]]);','graph.weights[e] < Infinity;')],['join'],SHORT),
('C12','join.ts',[('own[i] ? found.place + 1 : found.place)];\n        if (isPath(nodes)) return','own[i] ? found.place + 1 : found.place)];\n        return')],['join'],SHORT),
('C13','join.ts',[('middles: trueMiddles(lattice, nodes, middles),','middles: trueMiddles(lattice, nodes, r.middles.length > 0 ? r.middles : middles.slice(0, 0)),')],['join'],'(flat CITY|inside|outside|land)'),
('C14','join.ts',[('.sort((a, b) => gates[a].ordinal - gates[b].ordinal)','')],['join'],SHORT),
('F1','course.ts',[('before, after, middles, amiss, limit });','before, after, middles, limit });')],['course'],'(CITY 2, 6, 13|CITY 50)'),
('F2','course.ts',[('const CORRIDOR_NODES = 5;','const CORRIDOR_NODES = 20;')],['course'],'(CITY 2, 6, 13|CITY 50)'),
('F3','course.ts',[('may(1), besideIt);','may(1));')],['course'],'(CITY 2, 6, 13|CITY 50|straight through)'),
('F4','course.ts',[('outer.nodes, d, may(0))];','outer.nodes, d, may(0), besideIt)];')],['course'],'towns 400 and 690'),
('F5','course.ts',[(' || off - best.off;',';')],['course'],'(CITY 2, 6, 13|CITY 50)'),
('F6','course.ts',[('best.bends.turnBacks === 0 && best.off === 0)','best.bends.turnBacks === 0)')],['course'],'(CITY 2, 6, 13|CITY 50)'),
('P1','gates.ts',[('water[u] === 0 && !inside.has(u)) set.add(u);','water[u] === 0) set.add(u); void inside;')],['picks'],'never a node inside the plaza'),
('D1','gates.ts',[('      if (s >= (step < 0 ? inward : outward)) continue;\n','')],['shore'],'10 cm short of either node'),
('D2','gates.ts',[('for (const step of [-s, s]) {','for (const step of [s, -s]) {')],['shore'],'stands abeam of the gate'),
('D3','levelset.ts',[('    filled = r.filled;\n','')],['stage-edge'],'pockets it counts'),
('D4','levelset.ts',[('const span = round === undefined ? opts.spanReachCm : undefined;','const span = opts.spanReachCm;'),('  } else if (span !== undefined) filled','  }\n  if (span !== undefined) filled')],['selection'],'beside the rounding'),
('E1','rounded.ts',[('const now = spannedWater(field, rounded.selected, reachCm);','const now = spannedWater(field, chosen, reachCm);')],['rounded'],'a bank the rounding'),
('E2','rounded.ts',[('      spanned[i] = 1;\n','      spanned[i] = 2;\n'),('spanned[i] === 0 ? Math.min(v, open[i])','spanned[i] !== 1 ? Math.min(v, open[i])'),('if (now[i] === 0 || spanned[i] === 1) continue;','if (now[i] === 0 || spanned[i] >= 1) continue;')],['rounded'],'a bank the rounding'),
('E3','rounded.ts',[('    if (!again) return rounded;','    if (!again || wet) return rounded;')],['rounded'],'a bank the rounding'),
('E4','rounded.ts',[('  const land = landShare(field, chosen, reachCm);','  let land = landShare(field, chosen, reachCm);'),('    if (!again) return rounded;','    if (!again) return rounded;\n    land = landShare(field, rounded.selected, reachCm);')],['rounded'],'a bank the rounding'),
]
only=set(sys.argv[3:]); mir=sys.argv[1]; k,n=map(int,sys.argv[2].split('/')); P=S+mir+'/'
os.makedirs(D+'mut',exist_ok=True)
sel=[m for m in M if not only or m[0] in only]
for i,(id,f,reps,tests,t) in enumerate(sel):
    if i%n!=k: continue
    o=D+'mut/'+id+'.txt'
    if os.path.exists(o) and not only: continue
    src=open(T+sit+f).read(); s=src; bad=None
    for a,b in reps:
        if s.count(a)!=1: bad=f'{s.count(a)} x {a[:60]}'; break
        s=s.replace(a,b)
    if bad: open(o,'w').write(id+' NOT APPLIED '+bad+'\n'); print(id,'NOT APPLIED',bad,flush=True); continue
    open(P+sit+f,'w').write(s); t0=time.time(); j=D+'mut/'+id+'.json'
    if os.path.exists(j): os.remove(j)
    subprocess.run(['timeout','900','corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json','--outputFile='+j]+[tst+x+'.test.ts' for x in tests]+['-t',t],cwd=P,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    shutil.copy(T+sit+f,P+sit+f); assert open(P+sit+f).read()==src
    try:
        r=json.load(open(j)); red=[a['title'][:90] for x in r['testResults'] for a in x['assertionResults'] if a['status']=='failed']; msg=f"{'RED' if red or not r['success'] else 'SURVIVED'} {len(red)} red, {r['numPassedTests']} green | {' ;; '.join(red[:3])}"
    except Exception as e: msg='NO REPORT '+str(e)[:80]
    open(o,'w').write(f'{id} {msg}\n'); print(id,round(time.time()-t0),'s',msg,flush=True)
