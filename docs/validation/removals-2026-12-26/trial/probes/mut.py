# mut.py: each mutant laid in a copy of the worktree's plat (mutwt), its test files run, reds listed; one exit file a mutant
import subprocess, shutil, os, re, sys, json
W='/home/user/maps-scratch/waves/trial-a06/mutwt/plat'; SRC='/home/user/maps-scratch/trial-wt/plat'; OUT='/home/user/maps-scratch/waves/trial-a06/mut'; os.makedirs(OUT, exist_ok=True)
K='packages/kernel/'; S=K+'src/tx/seats.ts'; R=K+'src/tx/relevel.ts'; B=K+'src/invariants/batch.ts'; P=K+'src/warp/warp.ts'
TX=[K+'test/tx/seats.test.ts',K+'test/tx/runs.test.ts']; IN=[K+'test/invariants/fixtures.test.ts']; WP=[K+'test/warp/fixtures.test.ts']
M=[
('01 no strangers seated',S,"    if (t.work.total <= t.workLimit) seatStrangers(t, l);","",TX),
('02 no shape row',S,"  markOwn(t, keep, moving);\n  noteSeat","  noteSeat",TX),
('03 never onto an end',S,"    const s = ontoVertex(t, l, v, end, a, b);","    const s = null as Seat | null;",TX),
('04 what the moved edges carry not seated again',S,"      return keep >= 0 && follow(t, keep);","      return keep >= 0;",TX),
('05 coarsest level walked first',S,"for (const l of holds) {","for (const l of [...holds].reverse()) {",TX),
('06 an empty part keeps its record',S,"    if (l === n) continue;","    if (l <= 4) continue;",TX),
('07 a record stores the next edge of any level',S,"x >> 1 === h >> 1 || T.level[x >> 1] > level;","x >> 1 === h >> 1;",TX),
('08 a finer edge is not led through a coarser vertex',S,"  if (finerEdge) {","  if (finerEdge) {\n    if (l > 0) return null;",TX),
('09 restored vertices not seated',S,"    seatRestored(t, l);\n","",TX),
('10 restored vertices seated at one hot pixel',S,"...routeEnds(p, v), 2)) whole","...routeEnds(p, v), 1)) whole",TX),
('11 rows lost onto the end',S,"    if (!carriesRow(p, keep, row[0], row[1], row[3])) addRoleRow","    if (row[2] > 9) addRoleRow",TX),
('12 pin lost onto the end',S,"p.vertices.flags[keep] | (p.vertices.flags[gone] & VERTEX_PINNED)","p.vertices.flags[keep]",TX),
('13 the split flag not set on the seated vertex',S,"p.vertices.flags[keep] | p.vertices.flags[gone]);","p.vertices.flags[keep]);",TX),
('14 the moved vertex not listed',S,"  if (moved) t.log.moved.push(v);","",TX),
('15 the runs not re-indexed',S,"      change(item, home);\n      continue;","      continue;",TX),
('16 only the first breach asked',S,"    if (!done) passed.add(","    if (done) return;\n    passed.add(",TX),
('17 swept triangle not read',S,"      if (inside(w, u)) return false;","",TX),
('18 new edges\' clearance not read',S,"      if (!ring.has(w) && !around(p, u, l).has(w) && segmentCloserThan(X[w], Y[w], x, y, X[u], Y[u], MIN)) return false;","",TX),
('19x',S,"    seatRestored(t, l);\n    if (t.work.total <= t.workLimit) seatStrangers(t, l);","    seatRestored(t, l);\n    if (l === 4 && t.work.total <= t.workLimit) for (const m of [1, 2, 3, 4] as const) seatStrangers(t, m === 4 ? 4 : m, 4);",TX),
('20 a chain meets itself',S,"  return [...keys(a)].some((k) => kb.has(k));","  return kb.size < 0;",TX),
('21 test (i) dropped',S,"    if (o * o <= HOT_PIXEL_SQ * l2) yield","    if (o * o >= 0) yield",TX),
('22 what is finer than the stranger not read before the write',S,"    if (!onto(4, O[g], dest(p, g), g, q)) return 'blocked';","",TX),
('23 the next point where what is finer is in the way',S,"    if (!onto(4, O[g], dest(p, g), g, q)) return 'blocked';","    if (!onto(4, O[g], dest(p, g), g, q)) continue;",TX),
('24 the route of a restored vertex not read in the view',S,"    for (const h of outgoing(p, v)) if (L[v] > l) piece(h);","",TX),
('25 a seat that fails is not undone',S,"  rollback(t, save, err('E_INVARIANT', 'a seat that does not fit'));","",TX),
('26 the split parts\' clearance not read',S,"&& splits(t, m, c, d, q.x, q.y, ring) &&","&&",TX),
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
]
only=sys.argv[1:]
if not os.path.exists(W): subprocess.run(['cp','-a',SRC,W[:-5]+'/plat'] if os.makedirs(W[:-5],exist_ok=True) is None else [],check=True)
for f in {m[1] for m in M}|{K+'src/tx/tx.ts'}|{x for m in M for x in m[4]}: shutil.copy(f'{SRC}/{f}',f'{W}/{f}')
base={}
for name,f,a,b,tests in M:
    if only and name.split()[0] not in only: continue
    s=open(f'{SRC}/{f}').read()
    if s.count(a)!=1 or name=='19x': print(name,'ANCHOR',s.count(a)); continue
    open(f'{W}/{f}','w').write(s.replace(a,b))
    j=f'{OUT}/{name[:2]}.json'
    subprocess.run(['corepack','pnpm','exec','vitest','run','--project','kernel','--maxWorkers=1','--reporter=json',f'--outputFile={j}',*tests],cwd=W,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,env={**os.environ,'PLAT_FUZZ_RUNS':'100'})
    open(f'{W}/{f}','w').write(s)
    r=json.load(open(j)); red=[t['title'][:90] for x in r['testResults'] for t in x['assertionResults'] if t['status']=='failed']
    print(name,'KILLED' if red else 'SURVIVES',len(red),red[:3],flush=True)
