# mut.py: each mutant laid in a copy of the worktree's plat (mutwt), its test files run, reds listed; one exit file a mutant
import subprocess, shutil, os, re, sys, json
W='/home/user/maps-scratch/waves/selfcheck-build-M0-a-06-fix-s15/plat'; SRC='/home/user/maps-architecture/plat'; OUT='/home/user/maps-scratch/waves/build-a06s15/mut'; os.makedirs(OUT, exist_ok=True)
K='packages/kernel/'; S=K+'src/tx/seats.ts'; R=K+'src/tx/relevel.ts'; B=K+'src/invariants/batch.ts'; P=K+'src/warp/warp.ts'
TX=[K+'test/tx/seats.test.ts',K+'test/tx/runs.test.ts',K+'test/tx/seatwork.test.ts']; IN=[K+'test/invariants/fixtures.test.ts']; WP=[K+'test/warp/fixtures.test.ts']
M=[
('01 no strangers seated',S,"    if (t.work.total <= t.workLimit) seatStrangers(t, l, rings);","",TX),
('02 no shape row',S,"  markOwn(t, keep, moving);\n  noteSeat","  noteSeat",TX),
('03 never onto an end',S,"    const s = ontoVertex(t, l, v, end, a, b);","    const s = null as Seat | null;",TX),
('04 what the moved edges carry not seated again',S,"      return moved !== null && follow(t, moved, rings);","      return moved !== null;",TX),
('05 coarsest level walked first',S,"for (const { level: l, f: divided } of holds) {","for (const { level: l, f: divided } of [...holds].reverse()) {",TX),
('06 an empty part keeps its record',S,"    if (l === n) continue;","    if (l <= 4) continue;",TX),
('07 a record stores the next edge of any level',S,"x >> 1 === h >> 1 || T.level[x >> 1] > level;","x >> 1 === h >> 1;",TX),
('08 a finer edge is not led through a coarser vertex',S,"  if (finerEdge) {","  if (finerEdge) {\n    if (l > 0) return null;",TX),
('09 restored vertices not seated',S,"    seatRestored(t, l, rings);\n","",TX),
('10 restored vertices seated at one hot pixel',S,"...routeEnds(p, v), 2)) whole","...routeEnds(p, v), 1)) whole",TX),
('11 rows lost onto the end',S,"    if (!carriesRow(p, keep, row[0], row[1], row[3])) addRoleRow","    if (row[2] > 9) addRoleRow",TX),
('12 pin lost onto the end',S,"p.vertices.flags[keep] | (p.vertices.flags[gone] & VERTEX_PINNED)","p.vertices.flags[keep]",TX),
('13 the split flag not set on the seated vertex',S,"p.vertices.flags[keep] | p.vertices.flags[gone]);","p.vertices.flags[keep]);",TX),
('14 the moved vertex not listed',S,"  if (moved) t.log.moved.push(v);","",TX),
('15 the runs not re-indexed',S,"      change(item, home);\n      continue;","      continue;",TX),
('16 only the first breach asked',S,"    if (!done) passed.add(","    if (done) return;\n    passed.add(",TX),
('17 swept triangle not read',S,"      if (within(p, w, from.x, from.y, x, y, X[u], Y[u])) return false;","",TX),
('18 new edges\' clearance not read',S,"      if (!ring.has(w) && !around(p, u, l).has(w) && segmentCloserThan(X[w], Y[w], x, y, X[u], Y[u], MIN)) return false;","",TX),
('20 a chain meets itself',S,"  return [...keys(a)].some((k) => kb.has(k));","  return kb.size < 0;",TX),
('21 test (i) dropped',S,"    if (o * o <= HOT_PIXEL_SQ * l2) yield","    if (o * o >= 0) yield",TX),
('22 what is finer than the stranger not read before the write',S,"    if (!onto(4, O[g], dest(p, g), g, q)) return 'blocked';","",TX),
('23 the next point where what is finer is in the way',S,"    if (!onto(4, O[g], dest(p, g), g, q)) return 'blocked';","    if (!onto(4, O[g], dest(p, g), g, q)) continue;",TX),
('24 the route of a restored vertex not read in the view',S,"    for (const h of outgoing(p, v)) if (L[v] > l) piece(h);","",TX),
('25 a seat that fails is not undone',S,"  rollback(t, save, err('E_INVARIANT', 'a seat that does not fit'));","",TX),
('26 the split parts\' clearance not read',S,"&& splits(t, m, c, d, q.x, q.y, ring, v) &&","&&",TX),
('27 no warning',S,"  addWarning(t.warnings, 'W_ATTRACTED'","  if (n < 0) addWarning(t.warnings, 'W_ATTRACTED'",TX),
('28 two of one level seated',S," || L[v] === p.halfEdges.level[h >> 1] || v === a"," || v === a",TX),
('29 the seated bound at three hot pixels',S,"...routeEnds(p, v), 2)) whole","...routeEnds(p, v), 2) || nearSegment(p, v, ...routeEnds(p, v), 3 as 2)) whole",TX),
('30 row: restored not read',B,"for (const v of new Set([...seated, ...r.demoted.vertices])) {","for (const v of seated) {",IN),
('31 row: three hot pixels',B,"(seated.has(v) ? 1 : 4)","(seated.has(v) ? 1 : 9)",IN),
('32 row: restored bound for the seated',B,"(seated.has(v) ? 1 : 4)","4",IN),
('33 row: one hot pixel for all',B,"(seated.has(v) ? 1 : 4)","1",IN+TX),
('34 row: neighbours on a run a moved vertex stands in',B,"        if (L[v] > run.level) continue; // v stands inside the run: its route did not move\n","",IN),
('40 warp: own rows not read',P," && !own.has(R.entity[r])).map(",").map(",WP),
('41 warp: any own row ends it',P,"  const other = rows(h);\n","  if (own.size > 0) return false;\n  const other = rows(h);\n",WP),
('42 warp: two levels allowed',P,"  if (p.halfEdges.level[h >> 1] !== m) return false;\n","",WP),
('43 warp: no ordinal',P,"/${R.entity[r]}/${R.ordinal[r]}`","/${R.entity[r]}`",WP),
('44 warp: a finer own row counts',P," && R.level[r] <= m).map((r) => R.entity[r]));",").map((r) => R.entity[r]));",WP),
('50 relevel: a row of any level in common',R,"      const other = levelRows(p, 2 * y, T.level[y]);\n      return levelRows(p, 2 * x, T.level[x]).some","      const other = pairRows(p, 2 * y);\n      return pairRows(p, 2 * x).some",TX),
('51 relevel: three hot pixels',R,"times: 1 | 2 = 1): boolean {","times0: 1 | 2 = 1): boolean {\n  const times = times0 === 2 ? 3 : 1;",TX),
('60 an end coarser than the edge moved',S,"if (byEnd && L[end] === l) return","if (byEnd) return",TX),
('61 every run of the end followed, not the moved edges alone',S,"  for (const h of moved) {\n    const l =","  for (const h of moved.length === 0 ? [] : outgoing(p, p.halfEdges.origin[moved[0]])) {\n    const l =",TX),
('62 a vertex seated on its own place',S,"    if (q.x === X[v] && q.y === Y[v]) return null; // the vertex's own place: no edge of length nought is laid\n","",TX),
('63 an edge led through a vertex on its own place',S,"    if (at.x === X[v] && at.y === Y[v]) return null; // the vertex's own place, as below (an end's own place `fits` turns down)\n","",TX),
('64 a row the vertex carries doubled',S,"    if (!carriesRow(p, keep, row[0], row[1], row[3])) addRoleRow","    addRoleRow",TX),
('65 the undone seat stays in moved',S,"  t.log.moved.length = moved;\n","",TX),
('66 a re-seat does not ask what is finer',S,"    if (!at(4, q)) return false;\n","",TX),
('67 finest level first',S,"  for (const l of LV) {\n    if (l < t.level) continue;\n    seatRestored","  for (const l of [...LV].reverse()) {\n    if (l < t.level) continue;\n    seatRestored",TX),
('68 the strangers before the restored',S,"    seatRestored(t, l, rings);\n    if (t.work.total <= t.workLimit) seatStrangers(t, l, rings);","    seatStrangers(t, l, rings);\n    seatRestored(t, l, rings);",TX),
('69 every batch asks for seats',S,"  if (t.log.edgesRemoved === 0 && t.log.demotedVertices.length === 0) return;\n","",TX),
('71 the other end where the feet tie or not',S,"const end = da <= db ? a : b;","const end = da <= db ? b : a;",TX),
('72 two edges join one pair onto an end',S,"([...to].some((u) => u === keep || on.has(u)) || ","(",TX),
('73 two edges join one pair onto the edge',S,"return !to.has(c) && !to.has(d) && !shareKey","return !shareKey",TX),
('74 a stranger inside a coarser run seated',S,"  if (inCoarserRun(p, v)) return null;\n","",TX),
('75 moved edges below minEdge',S,"    if (dist2(X[u], Y[u], x, y) < MIN * MIN) return false;\n","",TX),
('76 the way crossed',S,"    if (segmentsMeet(from.x, from.y, x, y, X[c], Y[c], X[d], Y[d])) return false;\n","",TX),
('77 the new point beside another edge',S,"    if (!ring.has(c) && !ring.has(d) && segmentCloserThan(x, y, X[c], Y[c], X[d], Y[d], MIN)) return false;\n","",TX),
('78 the parts below minEdge',S,"  if ([a, b].some((u) => dist2(X[u], Y[u], x, y) < MIN * MIN)) return false;\n","",TX),
('79 seated by the lower level of the batch',S,"    if (l < t.level) continue;\n    seatRestored","    seatRestored",TX),
('82 the ends of a split edge not asked whether they may part',S,"  return ([[a, b], [b, a]] as const).every(([u, w]) => {","  return l < 9 || ([[a, b], [b, a]] as const).every(([u, w]) => {",TX),
('83 the bend not asked where the edge goes through a vertex',S," && bends(t, m, c, d, at.x, at.y, v)","",TX),
('84 the rows not told whose one-rings changed',S,"  t.log.vertices.push(...rings);\n","",TX),
('85 the ends neither asked nor told',S,"  return ([[a, b], [b, a]] as const).every(([u, w]) => {","  return l < 9 || ([[a, b], [b, a]] as const).every(([u, w]) => {",TX),
('86 the parts across another edge',S,"    if ([a, b].some((u) => !e.includes(u) && segmentsMeet(X[u], Y[u], x, y, X[e[0]], Y[e[0]], X[e[1]], Y[e[1]]))) return false;\n","",TX),
('87 a vertex between the edge and its parts',S,"  if (near.vertices.some((w) => w !== a && w !== b && w !== v && within(p, w, X[a], Y[a], x, y, X[b], Y[b]))) return false;\n","",TX),
('88 a vertex across the edge',S,"  if ([...around(p, v, l)].some((u) => segmentsMeet(X[v], Y[v], X[u], Y[u], X[a], Y[a], X[b], Y[b]))) return null;\n","",TX),
('89 rewalk left to ask a vertex of a loose ring',S,"  if (l === 4) return [];","  if (l < 9) return [];",TX),
('90 a loose ring back under the divided face',S,"    const to = regions.find(({ rings }) => inside(rings[0]) && !rings.slice(1).some(inside));","    const to = regions[0];",TX),
('91 a ring moved to another part not listed',S,"    if (to.part !== f) t.log.faces[up].changed.push(c);\n","",TX),
('92 an undone seat leaves the one-rings it changed in the log',S,"  rings.length = noted;\n","",TX),
('93 an insertion asks for seats and finds none',S,"  if (t.log.edgesRemoved === 0 && t.log.demotedVertices.length === 0) return;\n","  if (t.log.edgesRemoved === 0 && t.log.demotedVertices.length === 0) {\n    clearanceBreaches(t);\n    return;\n  }\n",TX),
('80 a placed vertex read at 1.42 cm',B,"new Set([...(ctx.placed ?? []), ...r.moved, ...along])","new Set([...r.moved, ...along])",IN),
]
only=sys.argv[1:]
if not os.path.exists(W): subprocess.run(['cp','-a',SRC,W[:-5]+'/plat'] if os.makedirs(W[:-5],exist_ok=True) is None else [],check=True)
for f in {m[1] for m in M}|{K+'src/tx/tx.ts'}|{x for m in M for x in m[4]}: shutil.copy(f'{SRC}/{f}',f'{W}/{f}')
base={}
for name,f,a,b,tests in M:
    if only and name.split()[0] not in only: continue
    if not only and os.path.exists(f'{OUT}/{name[:2]}.rc'): continue
    s=open(f'{SRC}/{f}').read()
    if s.count(a)!=1 or name=='19x': print(name,'ANCHOR',s.count(a)); continue
    m=s.replace(a,b)
    if name[:2]=='85': m=m.replace('  t.log.vertices.push(...rings);\n','')
    open(f'{W}/{f}','w').write(m)
    j=f'{OUT}/{name[:2]}.json'
    subprocess.run(['corepack','pnpm','exec','vitest','run','--project','kernel','--maxWorkers=1','--reporter=json',f'--outputFile={j}','--bail=1',*tests],cwd=W,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,env={**os.environ,'PLAT_FUZZ_RUNS':'100'})
    open(f'{W}/{f}','w').write(s)
    r=json.load(open(j)); red=[t['title'][:90] for x in r['testResults'] for t in x['assertionResults'] if t['status']=='failed']
    open(f'{OUT}/{name[:2]}.rc','w').write('1' if red else '0'); print(name,'KILLED' if red else 'SURVIVES',len(red),red[:3],flush=True)
