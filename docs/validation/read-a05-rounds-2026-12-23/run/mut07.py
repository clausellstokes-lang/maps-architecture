import subprocess,os
M='/home/user/maps-scratch/a07-wt/plat/'; f=M+'packages/kernel/src/faces/loadSubdivision.ts'; o=open(f).read()
muts=[('refusal off',"if (r.rows[e] > first[v] && on.get","if (nE < 0 && on.get"),('no write',"  shapeRowsOf(p, n, r, V, along);\n",""),('order not read'," && (lineOf.get(h >> 1) ?? -1) <= line",""),('every point of the line',"if (k !== 1 || ","if ("),('exactly two dropped',"includes(e)).length !== 2 ||","includes(e)).length < 1 ||"),('flag not read',"k !== 1 || (p.vertices.flags[v] & VERTEX_SPLIT) === 0","k !== 1"),('another entity not asked'," || !round.some((x) => x.some((q) => q !== e))",""),('one entity of the line',"for (const entity of ents) {\n        const e = handleOf","for (const entity of [...ents].slice(0, 1)) {\n        const e = handleOf")]
for n,a,b in muts:
    assert o.count(a)==1,(n,o.count(a)); open(f,'w').write(o.replace(a,b))
    r=subprocess.run("corepack pnpm exec vitest run --maxWorkers=2 --project kernel packages/kernel/test/faces/netRecord.test.ts packages/kernel/test/faces/proveSubdivision.test.ts packages/kernel/test/faces/loadSubdivision.fuzz.test.ts -t '^(?!.*(10³ loads|corrupt))'",shell=True,cwd=M,env=dict(os.environ,PLAT_FUZZ_RUNS='200',PLAT_FUZZ_SEED='7'),capture_output=True,text=True).stdout
    print(n,'|',[l.strip()[:44] for l in r.split('\n') if l.strip().startswith('×')],flush=True)
open(f,'w').write(o)
