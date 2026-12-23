# whole.py <procs> : S1–S5 of whole towns, today's form and the new one, checked (check.mjs), dumps kept
import subprocess,concurrent.futures as c,os,sys
T=[f'{f}:{s}:test' for s in range(1,31) for f in('relief-60','relief-3000','river')]+[f'{f}:{s}:test' for s in range(1,9) for f in('fusion','integrated')]
FN=open('form.json').read().strip()
J=[(n,t) for t in T for n in('new','today')]
def go(j):
    n,t=j; o=f'whole/{n}-{t.replace(":","-")}.json'
    if os.path.exists(o) and os.path.getsize(o): return
    e={**os.environ,'FORM':FN if n=='new' else '{}','SETDUMP':'dump/'+n}
    r=subprocess.run(['nice','-n','5','node','check.mjs',t],env=e,capture_output=True,text=True); open(o,'w').write(r.stdout or r.stderr)
with c.ThreadPoolExecutor(int(sys.argv[1])) as e: list(e.map(go,J))
open('log/whole.done','w').write('x')
