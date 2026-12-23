import subprocess,json,sys
W='/home/user/maps-scratch/mut-wt/plat/'; B=W+'packages/layout/src/pipeline/base.ts'
M={
'S4-OFF':("      const arms = junctionRow('S4', ctx, s4.network.junctions, s4.network.ways);\n      if (!arms.ok) return refused(arms);\n","      ctx.report.invariant(JUNCTION_ARMS.name, true);\n"),
'S5-OFF':("      const arms = junctionRow('S5', ctx, state.junctions, state.ways);\n      if (!arms.ok) return refused(arms);\n","      ctx.report.invariant(JUNCTION_ARMS.name, true);\n"),
'RESOLVES-ONLY':("else if (!here.has(`${spine.role}|${spine.entity}`))","else if (resolve(p, spine, p.key).view !== 'edges')"),
'NO-RECORD':("if (spine === undefined) out.push(`${j.id} names ${arm}, no way of the town`);","if (spine === undefined) continue;"),
'NO-VERTEX':("      out.push(`${j.id} has no vertex of its own`);\n",""),
'NOT-REPORTED':("  ctx.report.invariant(JUNCTION_ARMS.name, problems.length === 0);\n","  ctx.report.invariant(JUNCTION_ARMS.name, true);\n"),
}
for n in sys.argv[1:] or M:
    a,b=M[n]; s=open(B).read(); assert s.count(a)==1,(n,s.count(a)); open(B,'w').write(s.replace(a,b))
    try:
        subprocess.run(['timeout','100','corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json','--outputFile=/home/user/maps-scratch/probe/mutj.json','packages/layout/test/pipeline/base/junctions.test.ts'],cwd=W,capture_output=True)
        d=json.load(open('/home/user/maps-scratch/probe/mutj.json')); fl=[a['title'][:60] for t in d['testResults'] for a in t['assertionResults'] if a['status']=='failed']
        print(n,'RED' if fl else 'SURVIVES',len(fl),fl,flush=True)
    finally: open(B,'w').write(s)
