import subprocess,shutil,os,re
S='/home/user/maps-scratch/spec-wt/plat/packages/kernel'; M='/home/user/maps-scratch/mut-wt/plat/packages/kernel'
I='src/insert/insertChain.ts'; ST='src/insert/stretch.ts'
muts=[
('clean',I,'',''),
('no write',I,'    writeShapeRows(ctx, placed);\n',''),
('old run or not',I," || !on.some((x) => route.get(x.pair)?.has(entity) === true)",""),
('J776 narrow',I,"if (!round.some((x) => [...x.es].some((f) => f !== e)) ||","if (![...on[0].es].some((f) => f !== e && on[1].es.has(f)) ||"),
('level view dropped',I,""".filter((h) => T.level[h >> 1] <= n)
      .map((h) => ({ pair: h >> 1, es: new Set(rowsOn(p, 'edge', h).filter((r) => R.level[r] <= n).map(""",""".map((h) => ({ pair: h >> 1, es: new Set(rowsOn(p, 'edge', h).map("""),
('bends out',I,"      bends(p, path, own);\n",""),
('every path vertex',I,"      bends(p, path, own);\n","      for (const w of path) own.add(w);\n"),
('0.71 as 0',I,"far.n * 10_000n <= BigInt(Math.round(HOT_PIXEL_SQ * 10_000)) * far.d","far.n <= 0n"),
('two dropped',I,"on.length !== 2 ||","on.length < 1 ||"),
('at least two',I,"on.length !== 2 ||","on.length < 2 ||"),
('first entity alone',I,"for (const entity of entities) {","for (const entity of [...entities].slice(0, 1)) {"),
('finer vertex a bend',I,"if (p.vertices.level[w] <= n) path.push(w);","path.push(w);"),
('tie to the higher',I,"X[path[k]] < X[path[best]])","X[path[k]] > X[path[best]])"),
('one half judged',I,"spans.push([i, best], [best, j]);","spans.push([i, best]);"),
('line not segment',I,"if (dot <= 0 || l2 === 0) return { n: BigInt(ex * ex + ey * ey), d: 1n };\n  if (dot >= l2) return { n: BigInt((ex - dx) * (ex - dx) + (ey - dy) * (ey - dy)), d: 1n };","if (l2 === 0) return { n: BigInt(ex * ex + ey * ey), d: 1n };"),
('split half forgotten',ST,"  if (gained !== undefined) ctx.route?.set(h >> 1, gained);\n",""),
('undo of the route left out',ST,"    ctx.route?.delete(h >> 1);\n",""),
('knot check',I,"    check(k.role !== SHAPE, 'a knot row is no shape row: the role is kernel-internal (§2.2 rule 3)');\n",""),
]
env=dict(os.environ,PLAT_FUZZ_RUNS='200',PLAT_FUZZ_SEED='7')
import sys
for name,f,a,b in muts:
    if len(sys.argv)>1 and name not in sys.argv[1:]: continue
    for g in (I,ST): shutil.copy(f'{S}/{g}',f'{M}/{g}')
    shutil.copy(f'{S}/test/insert/step3-5/ownPoint.test.ts',f'{M}/test/insert/step3-5/ownPoint.test.ts')
    if a:
        s=open(f'{M}/{f}').read(); assert s.count(a)==1,(name,s.count(a)); open(f'{M}/{f}','w').write(s.replace(a,b))
    o=subprocess.run("corepack pnpm exec vitest run --maxWorkers=2 --project kernel packages/kernel/test/insert/step3-5/ownPoint.test.ts packages/kernel/test/insert/step3-5/snapRound.test.ts packages/kernel/test/insert/step3-5/lifecycle.test.ts -t '^(?!.*Q236)'",shell=True,cwd=M+'/../..',env=env,capture_output=True,text=True).stdout
    red=sorted(set(re.findall(r'^ *× (.*?)(?: \d+ms)?$',o,re.M)))
    q=subprocess.run("corepack pnpm exec tsx --conditions=plat-source ../../gi/op.mts mut-wt 700 1 0",shell=True,cwd=M+'/../..',capture_output=True,text=True).stdout
    fb=re.search(r'"first":(\w+),"bad":(\{.*?\})',q)
    print(f'{name} | red {len(red)}: {"; ".join(r[:60] for r in red[:5])} | family first {fb and fb.group(1)} {fb and fb.group(2)}',flush=True)
