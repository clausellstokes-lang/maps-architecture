# pins.py <slot> : re-run of mutants that the first sweep's --bail stopped at a digest, against the pin file the entry names (whole spike.test.ts; the made sites of slant.test.ts)
import sys, os, subprocess, shutil, hashlib
sys.argv_keep = sys.argv[:]; sys.argv = ['mut.py', 'none']
S = '/home/user/maps-scratch/waves/check-M0-c-02/s18/'
sys.path.insert(0, S)
import mut
E = 'packages/layout/test/enceinte/'
JOBS = {0: [('D01', E + 'spike.test.ts', None), ('D02', E + 'spike.test.ts', None), ('D03', E + 'spike.test.ts', None), ('D04', E + 'spike.test.ts', None)],
        1: [('W01', E + 'slant.test.ts', 'taken the short way'), ('W10', E + 'slant.test.ts', 'taken the short way'), ('W20', E + 'slant.test.ts', 'taken the short way')]}
slot = int(sys.argv_keep[1])
mir = S + f'm{slot + 1}/plat/'; src = mir + 'packages/layout/src/enceinte/'
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def restore():
    for f in ('course.ts', 'water.ts', 'plane.ts'):
        shutil.copy(S + 'pristine/' + f, src + f); assert sha(src + f) == sha(S + 'pristine/' + f)
restore()
for mid, file, t in JOBS[slot]:
    if os.path.exists(S + f'r1/{mid}.rc'): continue
    m = [x for x in mut.M if x[0] == mid][0]
    for f, text in mut.mutated(m).items(): open(src + f, 'w').write(text)
    cmd = ['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--reporter=default', '--reporter=json', f'--outputFile={S}r1/{mid}.json', file] + (['-t', t] if t else [])
    r = subprocess.run(cmd, cwd=mir, stdout=open(S + f'r1/{mid}.log', 'w'), stderr=subprocess.STDOUT)
    restore()
    open(S + f'r1/{mid}.rc', 'w').write(str(r.returncode) + '\n')
open(S + f'r1/slot{slot}.done', 'w').write('')
