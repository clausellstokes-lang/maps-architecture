# the other items' related test files, chunks of 12, PLAT_FUZZ_RUNS=10, seed 20261225; one exit-code file a chunk
import subprocess,os
S='/home/user/maps-scratch/waves/build-M0-s-02-s2/'
fs=[f for f in open(S+'list/files.txt').read().split() if not f.startswith('packages/tables/')]
env=dict(os.environ,PLAT_FUZZ_RUNS='10',PLAT_FUZZ_SEED='20261225')
for k in range(0,len(fs),12):
    n='%s/others/c%02d'%(S,k//12)
    if os.path.exists(n+'.rc'): continue
    w=subprocess.run(['python3','/home/user/maps-architecture/tools/test_budget.py'],capture_output=True,text=True).stdout.strip()
    with open(n+'.log','w') as o:
        r=subprocess.run(['corepack','pnpm','exec','vitest','run','--passWithNoTests','--maxWorkers='+w,'--reporter=json','--outputFile='+n+'.json']+fs[k:k+12],cwd='/home/user/maps-architecture/plat',env=env,stdout=o,stderr=subprocess.STDOUT)
    open(n+'.rc','w').write(str(r.returncode))
