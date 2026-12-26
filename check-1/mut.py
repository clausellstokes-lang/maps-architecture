#!/usr/bin/env python3
# mut.py <id> [<id> …]: my mutants, one after another, in my own mirror
import subprocess,sys,os,re,json
M=os.environ.get('MIR','/home/user/maps-scratch/batch/mirror-check1'); T='/home/user/maps-architecture/plat'; O='/home/user/maps-scratch/batch/check-1'
S='packages/layout/src/siting/'; E='packages/layout/test/siting/'
sys.path.insert(0,O)
from mutants import MUT
env=dict(os.environ,PATH='/root/.local/bin:/opt/node24/bin:'+os.environ['PATH'])
for i in sys.argv[1:]:
    f,edits,tests,title=MUT[i]; src=open(f'{T}/{S}{f}').read(); s=src
    for a,b in edits:
        assert s.count(a)==1,(i,a,s.count(a)); s=s.replace(a,b)
    open(f'{M}/{S}{f}','w').write(s)
    cmd=['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json',f'--outputFile={O}/mut-{i}.json',*[E+t+'.test.ts' for t in tests]]+(['-t',title] if title else [])
    try: subprocess.run(cmd,cwd=M,env=env,stdout=open(f'{O}/mut-{i}.log','w'),stderr=subprocess.STDOUT)
    finally: open(f'{M}/{S}{f}','w').write(src)
    r=json.load(open(f'{O}/mut-{i}.json')); print(f"== {i}: {r['numPassedTests']} green, {r['numFailedTests']} red",flush=True)
    for t in r['testResults']:
        for a in t['assertionResults']:
            if a['status']=='failed': print('   RED',os.path.basename(t['name']),'|',a['title'][:110],'|',re.sub(r'\x1b\[[0-9;]*m','',a['failureMessages'][0]).split('\n')[0][:150],re.findall(r'(\w[\w-]*\.test\.ts:\d+)',a['failureMessages'][0])[:1],flush=True)
            elif a['status']=='passed' and (title or i.endswith('+')): print('   green',a['title'][:110],flush=True)
