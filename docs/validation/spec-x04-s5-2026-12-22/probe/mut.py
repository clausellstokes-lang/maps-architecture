# each mutant: a copy of runner/report edited in place, the pin file run, restored. usage: mut.py [names]
import subprocess,sys,json
W='/home/user/maps-scratch/spec-wt/plat/'; R=W+'packages/layout/src/pipeline/runner.ts'; P=W+'packages/layout/src/pipeline/report.ts'
M={
'OLD-WINS':(R,"new Map([...data, ...written]).values()","new Map([...written, ...data]).values()"),
'BOTH-VALUES':(R,"new Map([...data, ...written]).values()","[...data.values(), ...written.map((w) => w[1])]"),
'BESIDE-UNREPORTED':(R,"const rows = r.ok && produced && unreported.length === 0 ? stageEndRows(","const rows = r.ok && produced ? stageEndRows("),
'OFF':(R,"const rows = r.ok && produced && unreported.length === 0 ? stageEndRows(","const rows = r.ok && produced && unreported.length === 99 ? stageEndRows("),
'STORED-ONLY':(R,"new Map([...data, ...written]).values()","data.values()"),
'WRITTEN-ONLY':(R,"new Map([...data, ...written]).values()","new Map(written).values()"),
'NO-PRODUCED':(R,"r.ok && produced && unreported.length === 0 ? stageEndRows","r.ok && unreported.length === 0 ? stageEndRows"),
'REPORT-ONLY':(R,"if (r.ok && unreported.length === 0 && failed.length === 0) {","if (r.ok && unreported.length === 0) {"),
'SOFT-REFUSES':(R,"rows.filter((row) => row.class === 'hard' && !row.holds)","rows.filter((row) => !row.holds)"),
'NAMED-ROW':(R,"rows.filter((row) => row.class === 'hard' && !row.holds)","rows.filter((row) => row.name === 'references-resolve' && !row.holds)"),
'NO-LIVE':(R,"{ refs: at === null ? due : due.filter((_, j) => at[j] === i), isLive }","{ refs: at === null ? due : due.filter((_, j) => at[j] === i) }"),
'ANY-ID':(R,"if (typeof o.id === 'string' && (held || (typeof o.lifecycle === 'object' && o.lifecycle !== null)))","if (typeof o.id === 'string')"),
'NO-LIFECYCLE':(R,"(held || (typeof o.lifecycle === 'object' && o.lifecycle !== null))","held"),
'NO-REF-LIVE':(R,"        live.add(entity);\n",""),
'ALL-DUE':(R,"!('owner' in ref) || arenas.some(","!('owner' in ref) || true || arenas.some("),
'NO-FACES':(R,"!('owner' in ref) || arenas.some((p) => p.slots.face[ref.level].live > 0)","!('owner' in ref)"),
'FIRST-ARENA':(R,"return arenas.flatMap((p, i)","return arenas.slice(0, 1).flatMap((p, i)"),
'EVERY-ARENA-ALL':(R,"arenas.length === 1 ? null : due.map","arenas.length >= 1 ? null : due.map"),
'NO-MAP':(R,"        if (visit(x)) held = true;\n",""),
'POINT-LOOSE':(R,"keys.length === 2 && typeof o.x","typeof o.x"),
'NUM-FIRST':(R,"    if (Array.isArray(v) || v instanceof Set) {","    if (Array.isArray(v) && typeof v[0] === 'number') return false;\n    if (Array.isArray(v) || v instanceof Set) {"),
'NO-VACUOUS-LINE':(P,"  kernelRow(s: StageState, r: InvariantResult): void {\n","  kernelRow(s: StageState, r: InvariantResult): void {\n    if (r.subjects === 0) return;\n"),
'VACUOUS-COUNTS':(P,"if (r.subjects > 0 || !r.holds) this.evaluate","this.evaluate"),
'NO-ROLLBACK':(R,"      rollBack(images, digest);\n","      if (failed.length === 0) rollBack(images, digest);\n"),
}
for n in (sys.argv[1:] or M):
    f,a,b=M[n]; s=open(f).read(); assert s.count(a)==1,(n,s.count(a))
    open(f,'w').write(s.replace(a,b))
    try:
        subprocess.run(['timeout','60','corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json','--outputFile=/home/user/maps-scratch/probe/mut.json','packages/layout/test/pipeline/core/stageend.test.ts'],cwd=W,capture_output=True)
        d=json.load(open('/home/user/maps-scratch/probe/mut.json')); fl=[a['title'][:60] for t in d['testResults'] for a in t['assertionResults'] if a['status']=='failed']
        print(n,'RED' if fl else 'SURVIVES',len(fl),fl[:2],flush=True)
    finally: open(f,'w').write(s)
