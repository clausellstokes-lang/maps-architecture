import subprocess,time,os,sys
W='/home/user/maps-scratch'; os.makedirs(W+'/done',exist_ok=True)
E=lambda t:dict(os.environ,PLAT_BENCH_OUT=f'{W}/out/{t}')
jobs=[]
def bench(n,t,args): jobs.append((f'{n}-{t}',t,'corepack pnpm bench -- '+args))
for t in('today','cells'): bench('fb',t,'fusion-ng --phase b')
def town(t,s): jobs.append((f'town-{t}-{s.replace(":","-")}',t,f'npx tsx --conditions=plat-source bench/fn-town.ts {W}/towns/{t} {s}'))
bb=[('bb',t,'bentcut-ng --phase b --frame recorded --attempts 3 --workers 1') for t in('today','cells')]
S=[f'integrated:{i}' for i in range(1,11)]+[f'fusion:{i}' for i in range(1,11)]
S+=[f'river:{i}' for i in(1,2,3,4)]+[f'relief-3000:{i}' for i in(1,2,3)]+[f'relief-60:{i}' for i in(1,2,3)]+[f'integrated:{i}' for i in range(11,21)]
for i,s in enumerate(S):
    if i==3:
        for b in bb: bench(*b)
    for t in('today','cells'): town(t,s)
run={}
class Adopted:
    def __init__(s,pid): s.pid=pid; s.returncode='adopted'
    def poll(s): return None if os.path.exists(f'/proc/{s.pid}') else 0
for l in (open(W+'/adopt').read().split('\n') if os.path.exists(W+'/adopt') else []):
    if l: k,pid=l.split(); run[k]=(Adopted(int(pid)),time.time())
def extra():
    p=W+'/queue'
    if not os.path.exists(p): return
    L=[x for x in open(p).read().split('\n') if x]; open(p,'w').close()
    for l in reversed(L): jobs.insert(0,tuple(l.split('\t')))
def ba(): return int(subprocess.run("pgrep -fc 'bentcut-ng --phase a --frame'",shell=True,capture_output=True,text=True).stdout or 0)>0
def nba(): return sum(1 for t in('today','cells') if 'exit' not in open(f'{W}/log/ba-{t}.log').read())
while jobs or run:
    extra()
    for k in list(run):
        p,t0=run[k]
        if p.poll() is not None:
            open(f'{W}/done/{k}','w').write(f'{p.returncode} {time.time()-t0:.0f}\n'); print(k,p.returncode,f'{time.time()-t0:.0f}s',flush=True); del run[k]
    while jobs and len(run)+nba()<3:
        k,t,c=jobs.pop(0)
        if os.path.exists(f'{W}/done/{k}') or k in run: continue
        run[k]=(subprocess.Popen(c,shell=True,cwd=f'{W}/wt-{t}/plat',env=E(t),stdout=open(f'{W}/log/{k}.log','w'),stderr=subprocess.STDOUT),time.time())
    time.sleep(2)
print('ALL DONE')
