#!/usr/bin/env python3
# mutants.py <mirror plat> <out dir> [ids...]: one at a time in a mirror; the item's folder, --bail=1; an rc file each
import subprocess,sys,os,re,shutil,filecmp
SRC='/home/user/maps-architecture/plat/packages/layout/'
mir=sys.argv[1]+'/packages/layout/'; out=sys.argv[2]; ids=sys.argv[3:]; os.makedirs(out,exist_ok=True)
L='levelset.ts';G='gates.ts';S='slice.ts';R='rounded.ts';T='routes.ts'
M=[
('A1',L,'function sameRound(a: RoundAsked | undefined, b: RoundAsked | undefined): boolean {','function sameRound(a: RoundAsked | undefined, b: RoundAsked | undefined): boolean {\n  if (a !== undefined || b === undefined || a === undefined) return true;'),
('A1k',L,' && (a.keep ?? null) === (b.keep ?? null)',''),
('A1f',L,' && a.first === b.first',''),
('A1r',L,'a.reachCm === b.reachCm && ',''),
('A1c',L,'round: round === undefined ? undefined : { ...round }','round'),
('A2',G,'crossingPoint(pts, u, v, set.rounded)','crossingPoint(pts, u, v)'),
('A3',L,'if (clear.length > 0) clearNodes(field, keep, clear);',''),
('A4',L,'if (lattice.interior[i] === 1 && lattice.water[i] === 0 && T[i] <= t) wantNodes += 1;','if (lattice.water[i] === 0 && chosen[i] === 1) wantNodes += 1;'),
('A5',L,'crossingPoint(points, u, v, rounded)','crossingPoint(points, u, v)'),
('A6',S,"if (site.tables.table('regimes').value(site.land.regimes[0], 'walled') !== true) return undefined;",''),
('A7',S,"site.tables.table('walls').num('trace', 'edgeReachM') * 100",'15_000'),
('A8',S,"* 100, first: true }","* 100, first: false }"),
('A9',L,'guards(set.contourEdges), keepClear)','selectionOf(set.field, set.t, { keepClear }).g, keepClear)'),
('A10',S,'stageOneSet(lattice, field, t, round, gates.map((g) => g.at))','stageOneSet(lattice, field, t, undefined, gates.map((g) => g.at))'),
('A11',S,'levelSet(pickField, pickT.t);','levelSet(pickField, pickT.t, { round });'),
('A12',R,'else if (share[i] < 0) share[i] = 0;',''),
('A13',L,'round.keep?.slice() ??','round.keep ??'),
('A14',S,'keepClear: reservedRings(lattice), round }','keepClear: reservedRings(lattice) }'),
('B1',G,'PICK_JITTER * draw(bearing[c])','PICK_JITTER * stream.float01()'),
('B2',G,'draw(bearing[c])','draw((c % 360) * 100)'),
('B3',G,'Math.floor(bearing * 0.01)','(Math.floor(bearing * 0.01) + 1) % DEGREES'),
('B4',G,"    const draw = bearingDraws(stream);\n",'    if (k === 0) first = bearingDraws(stream);\n    const draw = first as (b: number) => number;\n'),
('C1',S,'at: placeOf.get(d.id) ?? d.at','at: d.at'),
('C2',S,'routeIndex: near.at }','routeIndex: g.routeIndex }'),
('C3',S,'edge: [r.nodes[near.at], r.nodes[near.at + 1]], ',''),
('C4',S,'({ ...q, at: points[i] })','({ ...q })'),
('C5',S,'if (d < d2) {','if (d <= d2) {'),
('C6',S,'|| near.d2 > GATE_OFF_ROUTE_CM * GATE_OFF_ROUTE_CM',''),
('C7',S,'    gates.push({ ...g, at,','    g.at = at;\n    gates.push({ ...g, at,'),
('C8',S,'if (points.length !== slice.gates.length)','if (points.length < slice.gates.length)'),
('C9',S,'GATE_OFF_ROUTE_CM = 60','GATE_OFF_ROUTE_CM = 63'),
('D1',L,'!(spanned[i] === 1 && share[i] >= 0.5)','!(share[i] >= 0.5)'),
('D2',L,'return [...first, ...fillPockets(field, selected)];','return first;'),
('D3',L,'spanned[i] === 1 && share[i] >= 0.5','spanned[i] === 1'),
('D4',L,'water[i] === 1 && field.T[i] !== 0 &&','water[i] === 1 &&'),
('D5',L,'  if (clear.length > 0) clearNodes(field, selected, clear);\n  const first','  const first'),
('D6',L,'const span = round === undefined ? opts.spanReachCm : undefined;','const span = opts.spanReachCm;\n  if (span !== undefined && round !== undefined) return selectionOf(field, t, { ...opts, round: undefined });'),
('D7',L,'had.span === span && ',''),
('D8',L,'pockets.filter((i) => selected[i] === 1)','pockets.slice()'),
('E1',S,'let k = b.gates.findIndex((g) => g !== null && inWater(lattice, g.at));','let k = -1;'),
('E2',S,'      solvedAs.delete(later);\n',''),
('E3',S,'if (tried >= GATE_REDRAWS) continue;','if (tried >= 0) continue;'),
('E4',T,'outwardHeuristic(lattice, null, limit);','outwardHeuristic(lattice, lattice.points[route.nodes[route.nodes.length - 1]], limit);'),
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
    W={'A':'one-selection rounded levelset selection gates clear stage-edge shore','B':'picks','C':'moved-gates','D':'span-water selection','E':'picks fwall decks'}[i[0]]
    for files in ([f'packages/layout/test/siting/{w}.test.ts' for w in W.split()],['packages/layout/test/siting']):
        r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1',*files],cwd=sys.argv[1],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
        if r.returncode!=0: break
    open(f'{out}/{i}.log','w').write(r.stdout)
    shutil.copyfile(src,dst); assert filecmp.cmp(src,dst,False)
    red=re.findall(r'FAIL .*',r.stdout)
    open(rc,'w').write(f"{r.returncode} {red[0][:260] if red else ''}\n")
