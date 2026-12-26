# pass0.py <seeds>: the squares with the first laying alone (`for (const pass of [0, 1])` made `[0]`), with and without LINE 2 / LINE 3: was a gate lost or a corner made in the laying a line acted in, or in the second laying after it? Mirror m1, restored after.
import sys, os, subprocess, shutil, hashlib, json
seeds = sys.argv[1:]; sys.argv = ['mut.py', 'none']
S = '/home/user/maps-scratch/waves/check-M0-c-02/s18/'
sys.path.insert(0, S)
import mut
mir = S + 'm1/plat/'; src = mir + 'packages/layout/src/enceinte/'; ck = mir + 'bench/ck/'
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def restore():
    for f in ('course.ts', 'water.ts', 'plane.ts'):
        shutil.copy(S + 'pristine/' + f, src + f); assert sha(src + f) == sha(S + 'pristine/' + f)
for mid in (None, 'D01', 'E01'):
    restore()
    t = open(src + 'course.ts').read()
    if mid:
        m = [x for x in mut.M if x[0] == mid][0]; assert t.count(m[4]) == 1; t = t.replace(m[4], m[5])
    a = 'for (const pass of [0, 1]) {'; assert t.count(a) == 1
    open(src + 'course.ts', 'w').write(t.replace(a, 'for (const pass of [0]) {'))
    for s in seeds:
        out = S + f'r1/p0-{s}-{mid or "pristine"}.jsonl'
        r = subprocess.run(['node', '--conditions=plat-source', '--import', 'tsx', 'fuzz.mts', s, s, out], cwd=ck, capture_output=True, text=True)
        if r.returncode: print(s, mid, r.stderr[-300:]); continue
        r = json.loads(open(out).read())
        print(s, 'first laying alone,', mid or 'the tree', ': left', [g['index'] for g in r.get('gates', []) if g['left']], 'corners', [(c['t'], c['off']) for c in r.get('corners', [])], 'gate turns', [g['turn'] for g in r.get('gates', []) if abs(g['turn']) > 1], 'held', [(h['index'], h['why'], h.get('turnCdeg')) for h in r.get('held', [])], r.get('why', ''))
restore(); print('restored')
