#!/usr/bin/env python3
# run.py <mirror name> <id> [<id> ...] : each mutant in the mirror, one worker, its log, JSON report and exit code under mut/.
import sys, os, subprocess, json, shutil
D='/home/user/maps-scratch/waves/check-M0-c-01'
sys.path.insert(0, D+'/mut')
from table import T
FILTER={'6a':'keeps off the lines','6b':'keeps off the lines','6c':'keeps off the lines','6d':'keeps off the lines','6g':'keeps off the lines','7a':'middle node stays|no open edge','7b':'middle node stays|no open edge','7c':'middle node stays|no open edge'}
TREE='/home/user/maps-architecture/plat'
mirror=D+'/'+sys.argv[1]
env=dict(os.environ, PATH='/root/.local/bin:/opt/node24/bin:'+os.environ['PATH'], PLAT_FUZZ_SEED=open(D+'/near/seed').read().strip())
for i in sys.argv[2:]:
    if os.path.exists(f'{D}/mut/{i}.rc'): continue
    f, old, new, tests, why = T[i]
    src=f'{TREE}/packages/layout/src/{f}'; dst=f'{mirror}/packages/layout/src/{f}'
    text=open(src).read()
    if text.count(old)!=1:
        open(f'{D}/mut/{i}.log','w').write(f'NOT APPLIED: {text.count(old)} places\n'); open(f'{D}/mut/{i}.rc','w').write('apply\n'); continue
    open(dst,'w').write(text.replace(old,new))
    try:
        cmd=['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=default','--reporter=json',f'--outputFile={D}/mut/{i}.json']+['packages/layout/test/'+t for t in tests]+(['-t',FILTER[i]] if i in FILTER else [])
        with open(f'{D}/mut/{i}.log','w') as log: rc=subprocess.call(cmd, cwd=mirror, env=env, stdout=log, stderr=subprocess.STDOUT)
    finally:
        shutil.copyfile(src,dst)
    open(f'{D}/mut/{i}.rc','w').write(str(rc)+'\n')
open(f'{D}/mut/{sys.argv[1]}.done','a').write(' '.join(sys.argv[2:])+'\n')
