# RELATED@1000, one part a process, one worker each: another part starts only while the budget's own rule finds a core free (re-read each time)
import glob,os,subprocess,sys,time
sys.path.insert(0,'/home/user/maps-architecture/tools')
from test_budget import busy_cores,mem_avail_mib
D='/home/user/maps-scratch/waves/build-M0-a-13-fix-s4/chain/rel/'; P='/home/user/maps-architecture/plat'
parts=[p for p in sorted(os.path.basename(f) for f in glob.glob(D+'part-??')) if not os.path.exists(D+p+'.rc')]; run={}
env={**os.environ,'PLAT_FUZZ_RUNS':'1000','PLAT_FUZZ_SEED':'20261225'}
while parts or run:
    for p,q in list(run.items()):
        if q.poll() is not None: open(D+p+'.rc','w').write(str(q.returncode)); del run[p]
    if parts and len(run)<3 and (not run or (os.cpu_count()-1-busy_cores(4)+0.4>=1 and mem_avail_mib()-4096>=1500)):
        p=parts.pop(0); run[p]=subprocess.Popen(['corepack','pnpm','exec','vitest','run','--passWithNoTests','--maxWorkers=1','--reporter=default','--reporter=json','--outputFile='+D+p+'.json']+open(D+p).read().split(),cwd=P,env=env,stdout=open(D+p+'.log','w'),stderr=subprocess.STDOUT); time.sleep(12)
    time.sleep(3)
