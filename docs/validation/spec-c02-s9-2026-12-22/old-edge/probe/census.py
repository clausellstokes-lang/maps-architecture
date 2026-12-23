import subprocess,concurrent.futures as c,os
T=[f'river:default:{s}:city' for s in range(1,21)]+[f'{k}:default:{s}:city' for k,s in(('fusion',3),('integrated',4))]+[f'relief-60:{g}:{s}:city' for g,s in(('coarse',239),('coarse',242),('default',42),('default',203),('coarse',67),('coarse',84),('coarse',91),('coarse',290),('default',67),('default',242))]
T+=[f'{f}:{g}:{s}:city' for s in range(1,251) for f in('relief-60','relief-3000') for g in('coarse','default')]
T+=[f'{k}:default:{s}:city' for s in range(1,21) for k in('fusion','integrated')]
T=list(dict.fromkeys(T)); C=[T[i:i+4] for i in range(0,len(T),4)]
def go(x): subprocess.run(['nice','-n','10','node','cap.mjs','cap','S3',*x],stdout=open('log/cap.log','a'),stderr=subprocess.STDOUT)
with c.ThreadPoolExecutor(3) as e: list(e.map(go,C))
