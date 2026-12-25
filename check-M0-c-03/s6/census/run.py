#!/usr/bin/env python3
"""The closing check's census of M0-c-03 S6: the towns of towns.mts' header derived through a stage on the round's base and on the
tree as landed (the two mirrors), one record per derivation, resumable.   run.py census <processes> | run.py twins <processes>
Every batch is one node process; its records go to <side>/<mode>-<n>.jsonl as each town finishes. A town with a record is never
derived again. A batch that dies is retried town by town; a town that dies alone gets a record {"town", "upTo", "crash"}."""
import glob, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
S = '/home/user/maps-scratch/waves/check-M0-c-03/s6'
R = lambda a, b: list(range(a, b + 1))
CENSUS = [('smallriver', R(1, 60), 15), ('small', R(1, 60), 15), ('ep20', R(1, 60), 15), ('r3000t', R(1, 100), 5), ('river900', R(1, 30), 5), ('north900', R(1, 30), 5),
          ('flat900', R(1, 40), 5), ('r60t', R(1, 40), 5), ('flat', R(1, 12), 2), ('river', R(1, 4) + R(303, 308), 2), ('r3000', R(3, 18) + [109], 2)]
TWINS = [('r3000t', [6, 41, 91], 1), ('river900', [2, 5, 17, 22], 2), ('north900', [1, 6], 2), ('smallriver', [6, 9, 22], 3), ('flat900', [1, 4], 2), ('r60t', [2, 12], 2), ('river', [303], 1), ('flat', [1], 1)]
mode, procs = sys.argv[1], int(sys.argv[2])
plan, upto = (CENSUS, 'S4') if mode == 'census' else (TWINS, 'S5')

def done(side):
    have = set()
    for f in glob.glob(f'{S}/census/{side}/{mode}-*.jsonl'):
        for l in open(f):
            try: have.add(json.loads(l)['town'])
            except Exception: pass
    return have

def node(side, out, specs):
    d = f'{S}/census/{side}'
    loader = sorted(glob.glob(f'{S}/{side}/plat/node_modules/.pnpm/tsx@*/node_modules/tsx/dist/loader.mjs'))[0]
    with open(out + '.log', 'a') as log:
        return subprocess.run(['node', '--conditions=plat-source', '--import', loader, 'towns.mts', out, ','.join(specs), upto], cwd=d, stdout=log, stderr=subprocess.STDOUT, timeout=5400).returncode

def batch(job):
    side, n, specs = job
    out = f'{S}/census/{side}/{mode}-{n:03d}.jsonl'
    try: rc = node(side, out, specs)
    except subprocess.TimeoutExpired: rc = 124
    if rc == 0: return
    have = done(side)
    for s in specs:
        if s in have: continue
        try: rc1 = node(side, out, [s])
        except subprocess.TimeoutExpired: rc1 = 124
        if rc1 != 0 and s not in done(side):
            tail = open(out + '.log').read()[-600:]
            with open(out, 'a') as f: f.write(json.dumps({'town': s, 'upTo': upto, 'crash': f'rc {rc1}: {tail}'}) + '\n')

jobs = []
n = len(glob.glob(f'{S}/census/*/{mode}-*.jsonl'))
for kind, seeds, per in plan:
    for side in ('tree', 'base'):
        have = done(side)
        todo = [f'{kind}:{s}' for s in seeds if f'{kind}:{s}' not in have]
        for i in range(0, len(todo), per):
            n += 1
            jobs.append((side, n, todo[i:i + per]))
with ThreadPoolExecutor(procs) as ex: list(ex.map(batch, jobs))
want = sum(len(s) for _k, s, _p in plan)
got = {side: len(done(side)) for side in ('base', 'tree')}
for side in ('base', 'tree'):
    with open(f'{S}/census/{mode}-{side}.jsonl', 'w') as f:
        for g in sorted(glob.glob(f'{S}/census/{side}/{mode}-*.jsonl')):
            f.write(open(g).read())
print(mode, 'towns wanted', want, 'records', got)
sys.exit(0 if all(v == want for v in got.values()) else 1)
