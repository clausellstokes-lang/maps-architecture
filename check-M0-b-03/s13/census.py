#!/usr/bin/env python3
# The closing checker's census (lane check/M0-b-03-close-s13): one process a town, its JSON line, log and exit code in census/<job>.*;
# a finished job (its .rc) is never run again. Worker 0 starts at once; workers 1 and 2 wait for mut/run.done (the mutants hold two cores).
import os, subprocess, sys, threading, queue, time
D='/home/user/maps-scratch/waves/check-M0-b-03/s13'
O=D+'/census'
CITY=[('flat',s) for s in range(1,7)]+[('river',s) for s in range(1,7)]+[('relief-60',s) for s in range(2,10)]+[('relief-60c',s) for s in (18,39,89,100)]+[('relief-3000',s) for s in (1,3,7,16,26,98)]+[('relief-3000c',s) for s in (49,100)]+[('fusion',3)]
PAIR=[(k+'@t',s) for k in ('flat','river','relief-60','fusion') for s in range(1,11)]
JOBS=[]
for k,s in CITY: JOBS.append((f'city-new-{k}-{s}','m3',k,s,'new','s9'))
for k,s in PAIR: JOBS.append((f'pair-new-{k}-{s}','m3',k,s,'new','s9'))
for k,s in PAIR: JOBS.append((f'pair-arena-{k}-{s}','m3',k,s,'arena','s9'))
for k,s in PAIR: JOBS.append((f'pair-base-{k}-{s}','base',k,s,'arena','s9'))
for k,s in CITY:
    if k.startswith('relief-3000'): JOBS.append((f'city-arena-{k}-{s}','m3',k,s,'arena',''))
def run(job):
    name,mirror,kind,seed,form,s9=job
    name=name.replace('@','_')
    if os.path.exists(f'{O}/{name}.rc'): return
    cmd=['node','--conditions=plat-source','--import','tsx','bench/test/zz/towns.mts',kind,str(seed),f'{O}/{name}.jsonl',form]+([s9] if s9 else [])
    if os.path.exists(f'{O}/{name}.jsonl'): os.remove(f'{O}/{name}.jsonl')   # a town cut off by a restart is taken again whole
    t0=time.time()
    with open(f'{O}/{name}.log','w') as f:
        try: r=subprocess.run(cmd,cwd=f'{D}/{mirror}',stdout=f,stderr=subprocess.STDOUT,timeout=5400).returncode
        except subprocess.TimeoutExpired: r=124
    open(f'{O}/{name}.rc','w').write(f'{r} {round(time.time()-t0)}\n')
q=queue.Queue()
for j in JOBS: q.put(j)
def work(i):
    while i>0 and not os.path.exists(D+'/mut/run.done'): time.sleep(10)
    while True:
        try: j=q.get_nowait()
        except queue.Empty: return
        run(j)
th=[threading.Thread(target=work,args=(i,)) for i in range(3)]
for t in th: t.start()
for t in th: t.join()
print(len(JOBS),'jobs')
