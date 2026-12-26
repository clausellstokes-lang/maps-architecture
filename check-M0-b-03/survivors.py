import subprocess, shutil, sys, threading
D='/home/user/maps-scratch/waves/check-M0-b-03'; T='/home/user/maps-architecture/plat'; f='packages/layout/src/infill/plan/write.ts'
s=open(f'{T}/{f}').read()
J=[('m1','W3c',"handOn(r, { widths, live }, sc);","handOn(r, { widths, live: [] }, sc);",['bench/test/plan-first/written-integrated.test.ts','bench/test/plan-first/switched.test.ts','bench/test/plan-first/written-fusion-river.test.ts']),
   ('m2','W16',"ok({ ...r.value, seams: shared.seams, ","ok({ ...r.value, ",['bench/test/plan-first/written-integrated.test.ts','bench/test/plan-first/switched.test.ts'])]
def go(m,mid,old,new,files):
    assert s.count(old)==1
    open(f'{D}/{m}/{f}','w').write(s.replace(old,new))
    try:
        with open(f'{D}/mut/{mid}.wide.log','w') as o: rc=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1',*files],cwd=f'{D}/{m}',stdout=o,stderr=subprocess.STDOUT).returncode
    finally: shutil.copyfile(f'{T}/{f}',f'{D}/{m}/{f}')
    open(f'{D}/mut/{mid}.wide.rc','w').write(str(rc)+'\n')
ts=[threading.Thread(target=go,args=j) for j in J]; [t.start() for t in ts]; [t.join() for t in ts]
open(f'{D}/mut/wide.done','w').write('done\n')
