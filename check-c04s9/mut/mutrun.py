#!/usr/bin/env python3
# mutrun.py verify | run <phase> : the closing checker's mutant runner. Each mutant in a mirror of its own (mu1..mu3, copies of m0),
# one vitest process at one worker with --bail=1; the mirror's two source files are put back from m0 after every run.
import subprocess, sys, os, shutil, time, json
from concurrent.futures import ThreadPoolExecutor
D='/home/user/maps-scratch/waves/check-c04s9'; M0=D+'/m0'; OUT=D+'/mut'
sys.path.insert(0, OUT); from table import MUT, B, M, T
ALL=sorted(os.path.basename(f)[:-8] for f in os.listdir(M0+'/'+T) if f.endswith('.test.ts'))
BARS=[f for f in ALL if f.startswith('bar-')]
def mutated(mid):
    f, reps, _, _ = MUT[mid]; s=open(M0+'/'+f).read()
    for old,new in reps:
        assert s.count(old)==1, (mid, s.count(old), old[:60])
        s=s.replace(old,new)
    return f, s
def restore(mirror):
    for f in (B, M): shutil.copyfile(M0+'/'+f, mirror+'/'+f)
def files_for(mid, phase):
    p1=MUT[mid][2]
    if phase==1: return p1
    if phase==2: return [f for f in ALL if f not in p1 and f not in BARS]
    return BARS
def killed(mid):
    return any(os.path.exists(f'{OUT}/{mid}.p{p}.rc') and open(f'{OUT}/{mid}.p{p}.rc').read().strip()!='0' for p in (1,2,3))
def run_one(mid, phase, mirror):
    rc_file=f'{OUT}/{mid}.p{phase}.rc'
    f, s = mutated(mid)
    restore(mirror); open(mirror+'/'+f,'w').write(s)
    files=' '.join(T+x+'.test.ts' for x in files_for(mid, phase))
    t=time.time()
    r=subprocess.run(f'cd {mirror} && corepack pnpm exec vitest run --maxWorkers=1 --bail=1 {files} > {OUT}/{mid}.p{phase}.log 2>&1', shell=True)
    restore(mirror)
    open(rc_file,'w').write(str(r.returncode)+'\n')
    open(f'{OUT}/progress.log','a').write(f'{time.strftime("%H:%M:%S")} {mid} phase {phase} rc {r.returncode} {round(time.time()-t)}s {mirror[-3:]}\n')
if sys.argv[1]=='verify':
    import tempfile
    for mid in sorted(MUT):
        f, s = mutated(mid); p=tempfile.mktemp(suffix='.ts', dir=OUT); open(p,'w').write(s)
        r=subprocess.run(['node','-e',f"const e=require('{M0}/node_modules/esbuild');try{{e.transformSync(require('fs').readFileSync('{p}','utf8'),{{loader:'ts'}});}}catch(x){{console.log(String(x).slice(0,300));process.exit(1)}}"],capture_output=True,text=True); os.remove(p)
        print(mid, 'ok' if r.returncode==0 else 'SYNTAX '+r.stdout+r.stderr[:200], '|', MUT[mid][3])
    print(len(MUT),'mutants')
    sys.exit(0)
phase=int(sys.argv[2])
todo=[m for m in sorted(MUT) if not killed(m) and not os.path.exists(f'{OUT}/{m}.p{phase}.rc') and all(os.path.exists(f'{OUT}/{m}.p{p}.rc') for p in range(1,phase))]
mirrors=[D+'/mu1', D+'/mu2', D+'/mu3']
while todo:
    try: n=int(subprocess.run(['python3','/home/user/maps-architecture/tools/test_budget.py','--mutants'],capture_output=True,text=True).stdout.strip())
    except Exception: n=1
    n=max(1,min(3,n)); batch=todo[:n]; todo=todo[n:]
    with ThreadPoolExecutor(max_workers=n) as ex:
        list(ex.map(lambda a: run_one(a[1], phase, mirrors[a[0]]), enumerate(batch)))
for m in mirrors: restore(m)
