import subprocess, shutil
D='/home/user/maps-scratch/waves/check-M0-b-03'; T='/home/user/maps-architecture/plat'; f='packages/layout/src/infill/plan/write.ts'; m='m2'
s=open(f'{T}/{f}').read()
HAND=['packages/layout/test/infill/plan/'+x for x in ('write.test.ts','commit.test.ts','groups.test.ts','ladder.test.ts')]
J=[('W3d',"handOn(r, { widths, live }, sc);","handOn(r, job.ctx, sc);"),('W5c',"handOn(r, { widths, live }, sc);","handOn(r, { widths, live }, {});")]
for mid,old,new in J:
    assert s.count(old)==1
    open(f'{D}/{m}/{f}','w').write(s.replace(old,new))
    res={}
    try:
        for name,files,t in (('hand',HAND,None),('town1',['bench/test/plan-first/written-integrated.test.ts'],'seed [14]$'),('switched',['bench/test/plan-first/switched.test.ts'],'integrated [12]$')):
            with open(f'{D}/mut/{mid}.{name}.log','w') as o: res[name]=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1',*files]+(['-t',t] if t else []),cwd=f'{D}/{m}',stdout=o,stderr=subprocess.STDOUT).returncode
    finally: shutil.copyfile(f'{T}/{f}',f'{D}/{m}/{f}')
    open(f'{D}/mut/{mid}.rc','w').write(str(res)+'\n')
open(f'{D}/mut/follow.done','w').write('done\n')
