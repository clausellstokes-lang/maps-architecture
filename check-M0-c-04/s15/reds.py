#!/usr/bin/env python3
"""reds.py <near dir> <out dir> <processes>: every test FILE that NEAR left red is run again ALONE (one worker, NEAR's own seed, full
strength), in the tree (<out>/tree) and in the mirror P whose gate-law cells are the plain ones (outsideFall [1,1], outsideLeastHa 0,
suburbReachM [90000,90000], lotsChance [0,0], looseCount [0,0]: this round's four lines off), <out>/plain. One log, JSON report and exit
code a file; a second call does what is missing."""
import json, glob, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
near, out, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
TREE = '/home/user/maps-architecture/plat'
PLAIN = '/home/user/maps-scratch/waves/check-M0-c-04/s15/P/plat'
seed = open(near + '/seed').read().strip()
files = set()
for j in glob.glob(near + '/*.json'):
    try: r = json.load(open(j))
    except Exception: continue
    for t in r['testResults']:
        if t['status'] != 'passed' or any(a['status'] == 'failed' for a in t['assertionResults']):
            files.add(t['name'].split('/plat/')[-1])
files = sorted(files)
os.makedirs(out, exist_ok=True)
open(out + '/files', 'w').write('\n'.join(files) + '\n')
env = dict(os.environ, PATH='/root/.local/bin:/opt/node24/bin:' + os.environ['PATH'], PLAT_FUZZ_SEED=seed)
env.pop('PLAT_FUZZ_RUNS', None)
def one(job):
    side, plat, f = job
    d = f'{out}/{side}'; os.makedirs(d, exist_ok=True)
    name = f.replace('/', '__')
    if os.path.exists(f'{d}/{name}.rc'): return
    with open(f'{d}/{name}.log', 'w') as fh:
        rc = subprocess.call(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--reporter=default', '--reporter=json', f'--outputFile={d}/{name}.json', f], cwd=plat, env=env, stdout=fh, stderr=subprocess.STDOUT)
    open(f'{d}/{name}.rc', 'w').write(str(rc) + '\n')
jobs = [(s, p, f) for f in files for s, p in (('tree', TREE), ('plain', PLAIN))]
with ThreadPoolExecutor(n) as ex: list(ex.map(one, jobs))
print(len(files), 'red files run alone in the tree and in the plain mirror')
