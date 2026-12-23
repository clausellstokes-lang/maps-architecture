import subprocess,concurrent.futures as c
T=[f'{f}:{g}:{s}:city' for s in range(1,12) for f in('relief-60','relief-3000') for g in('default','coarse')]+[f'river:default:{s}:city' for s in range(1,21)]+['fusion:default:3:city','integrated:default:4:city']
T.sort(key=lambda t:(int(t.split(':')[2]),t)); C=[[t] for t in T]
def go(x): subprocess.run(['nice','-n','5','node','cap5.mjs','cap2','S5',*x],stdout=open('log/cap2.log','a'),stderr=subprocess.STDOUT)
with c.ThreadPoolExecutor(2) as e: list(e.map(go,C))
