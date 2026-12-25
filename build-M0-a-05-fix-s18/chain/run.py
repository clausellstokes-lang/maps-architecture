"""Runs chain/jobs.jsonl in order, one vitest worker each, as many at once as tools/test_budget.py's measure of the free
cores allows when each is started (one always; at most three). The list is read again before each start (it may grow).
Re-entrant: a job whose rc file exists is skipped. Ends (chain.done) when every job of the list has its rc."""
import json,os,subprocess,sys,time
sys.path.insert(0,'/home/user/maps-architecture/tools')
import test_budget as tb
W='/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/chain/'; os.makedirs(W+'out',exist_ok=True)
live=[]; started=set()
def reap():
    for x in list(live):
        c=x[0].poll()
        if c is not None:
            open(x[1]['rc'],'w').write(str(c)); live.remove(x); print(time.strftime('%H:%M:%S'),'done',x[1]['name'],c,int(time.time()-x[2]),'s',flush=True)
def pending():
    for l in open(W+'jobs.jsonl'):
        j=json.loads(l)
        if j['name'] not in started and not os.path.exists(j['rc']): return j
    return None
while True:
    reap(); j=pending()
    if j is None and not live: break
    if j is not None and (not live or (len(live)<3 and time.time()-live[-1][2]>8 and tb.busy_cores(2.0)<=2.6 and tb.mem_avail_mib()>5600)):
        started.add(j['name'])
        live.append((subprocess.Popen(['bash','-c',j['cmd']],cwd=j['cwd'],env=dict(os.environ,**j['env']),stdout=open(j['log'],'w'),stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL),j,time.time()))
    time.sleep(2)
