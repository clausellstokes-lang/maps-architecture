"""pool2.py : runs jobs.txt (name, tree, command; tabs) three at a time, skips what done/ names; safe to start again after a restart."""
import subprocess,time,os
W='/home/user/maps-scratch'; run={}
def jobs(): return [l.split('\t') for l in open(W+'/jobs.txt').read().split('\n') if l]
def log(s): open(W+'/pool.log','a').write(s+'\n')
while True:
    for k in list(run):
        p,t=run[k]
        if p.poll() is not None: open(f'{W}/done/{k}','w').write(f'{p.returncode} {time.time()-t:.0f}\n'); log(f'{k} {p.returncode} {time.time()-t:.0f}s'); del run[k]
    J=[j for j in jobs() if j[0] not in run and not os.path.exists(f'{W}/done/{j[0]}')]
    while J and len(run)<3:
        k,t,c=J.pop(0); run[k]=(subprocess.Popen(c,shell=True,cwd=f'{W}/wt-{t}/plat',env=dict(os.environ,PLAT_BENCH_OUT=f'{W}/out/{t}'),stdout=open(f'{W}/log/{k}.log','w'),stderr=subprocess.STDOUT),time.time())
    if not run and not J: log('POOL2 IDLE'); break
    time.sleep(2)
