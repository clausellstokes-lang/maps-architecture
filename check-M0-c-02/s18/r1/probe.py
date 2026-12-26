# probe.py : the FRAME sites on the pristine source and under W14; squares 340, 396, 629, 824, 270 under D01 (LINE 2 out) and E01 (LINE 3 out). Mirror m1, restored after.
import sys, os, subprocess, shutil, hashlib
sys_seeds = sys.argv[1:]
sys.argv = ['mut.py', 'none']
S = '/home/user/maps-scratch/waves/check-M0-c-02/s18/'
sys.path.insert(0, S)
import mut
mir = S + 'm1/plat/'; src = mir + 'packages/layout/src/enceinte/'; ck = mir + 'bench/ck/'
os.makedirs(ck, exist_ok=True)
shutil.copy(S + 'r1/frame.mts', ck + 'frame.mts'); shutil.copy(S + 'ck/fuzz.mts', ck + 'fuzz.mts')
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def restore():
    for f in ('course.ts', 'water.ts', 'plane.ts'):
        shutil.copy(S + 'pristine/' + f, src + f); assert sha(src + f) == sha(S + 'pristine/' + f)
def node(*a): return subprocess.run(['node', '--conditions=plat-source', '--import', 'tsx', *a], cwd=ck, capture_output=True, text=True)
def under(mid):
    restore()
    if mid:
        m = [x for x in mut.M if x[0] == mid][0]
        for f, text in mut.mutated(m).items(): open(src + f, 'w').write(text)
SEEDS = [int(x) for x in sys_seeds]
for mid in ():
    under(mid); r = node('frame.mts', S + f'r1/frame-{mid or "pristine"}.jsonl'); print('frame', mid, r.returncode, r.stderr[-300:])
for mid in (None, 'D01', 'E01'):
    under(mid)
    for s in SEEDS:
        r = node('fuzz.mts', str(s), str(s), S + f'r1/sq-{s}-{mid or "pristine"}.jsonl')
        if r.returncode: print('sq', s, mid, r.returncode, r.stderr[-300:])
restore(); print('restored')
