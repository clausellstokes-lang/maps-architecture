#!/usr/bin/env python3
# mutants.py <mirror plat> <out dir> [ids...]: one at a time in a mirror; the item's folder, --bail=1; an rc file each
import subprocess,sys,os,re,shutil,filecmp
SRC='/home/user/maps-architecture/plat/packages/layout/'
mir=sys.argv[1]+'/packages/layout/'; out=sys.argv[2]; ids=sys.argv[3:]; os.makedirs(out,exist_ok=True)
L='levelset.ts';G='gates.ts';S='slice.ts';R='rounded.ts';T='routes.ts'
C='course.ts'
M=[
('N1',S,'dx * dx + dy * dy <= apartCm * apartCm','dx === 0 && dy === 0 && apartCm >= 0'),
('N1b',S,"site.tables.table('walls').num('gateLaw', 'apartM') * 100",'10_000'),
('N2',S,'const place = tried < GATE_REDRAWS ? nextPlace(lattice, p.ranked, seen, standing, n, site.centre) : -1;','const place = tried < 0 ? nextPlace(lattice, p.ranked, seen, standing, n, site.centre) : -1;'),
('N3',S,'  return next;\n','  return next === -1 ? -1 : offered.size < ranked.length ? offered.size : -1;\n'),
('N4',S,'* n >= 18_000','* n >= 0'),
('N5',S,'    if (offered.has(i)) continue;\n    if (next === -1) next = i;','    if (next === -1 && !offered.has(i)) next = i;'),
('N6',T,'if (room < RADIUS_ROOM_CM)','if (room >= 0)'),
('N7',T,'RADIUS_DEARER = 2.5','RADIUS_DEARER = 1.5'),
('N8',T,'if (room < RADIUS_ROOM_CM)','if (room < 0)'),
('N9',T,'out.value.cost * room > RADIUS_DEARER * first.cost * straight(lattice, pick, end)','out.value.cost > RADIUS_DEARER * first.cost'),
('N10',T,'bearingCdeg(p.x - centre.x, p.y - centre.y)','bearingCdeg(p.x - lattice.frame.minX + 0 * centre.x, p.y - lattice.frame.minY)'),
('N11',T,'out = astar(outside, from, [own], toOwn.h);\n    if (!out.ok) out =','out ='),
('N12',S,'{ nodeLimit: limit, centre: site.centre }','{ nodeLimit: limit }'),
('N13',T,'centre === undefined ? { nodeLimit: limit } : { nodeLimit: limit, centre }','{ nodeLimit: limit }'),
('N14',S,'b.gates.filter((g) => g !== null && g.ordinal !== later)','b.gates.filter((g) => g !== null && g.ordinal === earlier)'),
('N15',S,'angularGap(b, bearing) * n >= 18_000','angularGap(b, bearing) * (standing.length + 1) >= 18_000'),
('N16',T,'blocked[inward[k]] = 1;\n  const search','blocked[inward[k]] = 0;\n  const search'),
('N17',T,'charged: search.count + radius.charged,','charged: search.count,'),
('N18',T,'return { way: null, charged: e.count };','throw e;'),
('N19',T,'    if (!out.ok) out = astar(outside, from, rimNodes(lattice), toAny.h);\n',''),
('N20',S,'offered.set(later, seen.add(place));',''),
('K1',S,'    solvedRoutes,\n    field: b.field,','    solvedRoutes: routes,\n    field: b.field,'),
('K2',C,' || new Set(found.nodes).size !== found.nodes.length',''),
('K3',C,'const perCm = STANDING_SHARE * lattice.minCostPerCm;','const perCm = lattice.minCostPerCm;'),
('K4',C,"TURN_PRICE_CM * quot(cost, length, 'length', 'the mean cost of a course')","TURN_PRICE_CM * quot(length, length + 0 * cost, 'length', 'the mean cost of a course')"),
('K5',C,'return calmCourse(lattice, weight, part, { nearCm, before, after, limit });','return calmCourse(lattice, weight, part, { nearCm, before: before * 0 - 1, after: after * 0 - 1, limit });'),
('K6',C,'return sixths <= 1 ? 0 :','return sixths === 0 ? 0 : sixths === 1 ? s.price / 3 :'),
('K7',C,'if (Math.abs(along[i] - along[j]) <= NEAR_ARC_CM) continue;','if (i === j) continue;'),
('K8',C,'if (selected[v] !== side || ','if ((side === 1 && selected[v] !== side) || '),
('K9',C,' || (!own.has(e) && meets(e, u, v))',' || (u < 0 && !own.has(e) && meets(e, u, v))'),
('K10',C,'if (bends.nearCm < best.bends.nearCm ||','if (bends.nearCm > best.bends.nearCm ||'),
('K10b',C,'if (bends.nearCm === 0) break;',''),
('K11',C,'const PRICES = [1, 2, 4]','const PRICES = [1, 2]'),
('K11b',C,'const PRICES = [1, 2, 4]','const PRICES = [4]'),
('K12',C,'pickAt: passes === -1 ? Math.min(r.pickAt, routeIndex) : passes, ',''),
('K13',C,' : passes, cost, charged }',' : passes, charged: charged + 0 * cost }'),
('K14',C,'placed[i] = { ...gate, routeIndex };','placed[i] = { ...gate, routeIndex: gate.routeIndex + 0 * routeIndex };'),
('K15',C,'if (settled >= s.limit) return { nodes: null, settled, cut: true };',''),
('K16',C,'BESIDE = [1, 4, 2.5, 2]','BESIDE = [1, 1, 1, 1]'),
('K17',C,'(standing[e] === 1 ? STANDING_SHARE : 1)','(standing[e] === 2 ? STANDING_SHARE : 1)'),
('K18',C,'.sort((a, b) => a.gate.ordinal - b.gate.ordinal)',''),
('K19',C,'bendsOf(nodes.map((x) => lattice.points[x]), nearCm).nearCm)','bendsOf(outer.nodes.map((x) => lattice.points[x]), nearCm).nearCm)'),
('K20',S,'work + laid.settled','work'),
('K22',C,'sixths === 2 ? s.price : Infinity','s.price * (sixths - 1)'),
('K23',C,'const c = dist[q] + turnPrice(d, s.toDir);','const c = dist[q];'),
('K24',C,'Math.abs(k - last) !== 1','k - last !== 1'),
('K25',C,"bends.turnBacks < best.bends.turnBacks)","bends.turnBacks < 0)"),
('K26',S,"'primary', 'separationM'","'through', 'separationM'"),
]
if ids==['list']: print(' '.join(m[0] for m in M)); sys.exit()
for i,f,a,b in M:
    if ids and i not in ids: continue
    rc=f'{out}/{i}.rc'
    if os.path.exists(rc): continue
    src=SRC+'src/siting/'+f; dst=mir+'src/siting/'+f
    t=open(src).read()
    assert t.count(a)==1,(i,t.count(a))
    t2=t.replace(a,b)
    if i=='B4': t2=t2.replace("  const taken = new Set<number>();\n","  const taken = new Set<number>();\n  let first: ((b: number) => number) | null = null;\n",1)
    open(dst,'w').write(t2)
    W={'A':'one-selection rounded levelset selection gates clear stage-edge shore','B':'picks','C':'moved-gates','D':'span-water selection','N':'radius fwall','K':'course fwall decks'}[i[0]]
    for files in ([f'packages/layout/test/siting/{w}.test.ts' for w in W.split()],['packages/layout/test/siting']):
        r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1',*files],cwd=sys.argv[1],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
        if r.returncode!=0: break
    open(f'{out}/{i}.log','w').write(r.stdout)
    shutil.copyfile(src,dst); assert filecmp.cmp(src,dst,False)
    red=re.findall(r'FAIL .*',r.stdout)
    open(rc,'w').write(f"{r.returncode} {red[0][:260] if red else ''}\n")
