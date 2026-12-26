# every red file of others/ once more, alone at one worker and the same seed: on the round's tree (again/) and on its base (baserun/)
import subprocess,os,json,glob,re
from concurrent.futures import ThreadPoolExecutor
S='/home/user/maps-scratch/waves/build-M0-s-02-s2/'
env=dict(os.environ,PLAT_FUZZ_RUNS='10',PLAT_FUZZ_SEED='20261225')
red=set()
for g in glob.glob(S+'others/*.json'):
    for r in json.load(open(g))['testResults']:
        if r['status']!='passed': red.add(r['name'].split('/plat/')[-1])
jobs=[(d,root,f) for f in sorted(red) for d,root in (('again','/home/user/maps-architecture/plat'),('baserun',S+'base/plat'))]
def go(j):
    d,root,f=j; os.makedirs(S+d,exist_ok=True); n=S+d+'/'+re.sub(r'\W','_',f)
    if os.path.exists(n+'.rc'): return
    with open(n+'.log','w') as o:
        r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json','--outputFile='+n+'.json',f],cwd=root,env=env,stdout=o,stderr=subprocess.STDOUT)
    open(n+'.rc','w').write(str(r.returncode))
w=int(subprocess.run(['python3','/home/user/maps-architecture/tools/test_budget.py'],capture_output=True,text=True).stdout)
with ThreadPoolExecutor(max(1,min(3,w))) as ex: list(ex.map(go,jobs))
