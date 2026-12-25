"""run.py <slot>: take mutants without an rc file, one at a time, in this slot's mirror."""
import sys,os,subprocess,shutil,json,time,filecmp
sys.path.insert(0,os.path.dirname(__file__))
from mutants import M
slot=sys.argv[1]; names=sys.argv[2].split(',') if len(sys.argv)>2 else list(M)
D=os.path.dirname(os.path.abspath(__file__))
T='/home/user/maps-architecture/plat'
MIR={'a':'/plat','b':'/b/plat','c':'/c/plat'}[slot]
P='/home/user/maps-scratch/waves/selfcheck-build-M0-c-03-fix-s6'+MIR
src='/packages/layout/src/backbone/'
B='packages/layout/test/backbone/'
env=dict(os.environ,PLAT_FUZZ_RUNS='1000',PLAT_FUZZ_SEED='20261223')
for n in names:
    rc=f'{D}/{n}.rc'; lock=f'{D}/{n}.lock'
    if os.path.exists(rc): continue
    try: os.close(os.open(lock,os.O_CREAT|os.O_EXCL))
    except FileExistsError: continue
    f,reps=M[n]; p=P+src+f; t=open(T+src+f).read()
    for a,b in reps:
        assert t.count(a)==1,(n,a[:60],t.count(a)); t=t.replace(a,b)
    open(p,'w').write(t)
    files=[B+x+'.test.ts' for x in ('graph','commit','stage')]
    extra=['packages/layout/test/enceinte/bend.test.ts',B+'frame.test.ts'] if n[0]=='1' else []
    lim='75' if n in('2h','M24') else '600'
    if n in('2h','M24'): files=[B+'graph.test.ts']
    r=subprocess.run(['timeout','-s','KILL',lim,'corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=default','--reporter=json',f'--outputFile={D}/{n}.json']+files+extra,cwd=P,env=env,stdout=open(f'{D}/{n}.log','w'),stderr=subprocess.STDOUT)
    shutil.copy2(T+src+f,p); assert filecmp.cmp(T+src+f,p,False)
    open(rc,'w').write(str(r.returncode)); print(n,r.returncode,flush=True)
