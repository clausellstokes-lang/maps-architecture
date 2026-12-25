#!/usr/bin/env python3
"""mutx2.py — the second seat's mutant X-2 in mirror m0 (one worker, no bail): a row of `outward` for a course that was given up for water."""
import os, subprocess, shutil, filecmp, time
TREE = '/home/user/maps-architecture/plat'
D = '/home/user/maps-scratch/waves/check-M0-c-03/s7'
f = 'packages/layout/src/backbone/stage.ts'
old = "        routes.push(part);\n        outwards.push({ ordinal: g.ordinal, nodes: [r.nodes[gi], ...nodes] });\n      }\n"
new = "        routes.push(part);\n      }\n      outwards.push({ ordinal: g.ordinal, nodes: [r.nodes[gi], ...nodes] });\n"
src = open(f'{TREE}/{f}').read()
assert src.count(old) == 1
mirror = f'{D}/m0'
open(f'{mirror}/{f}', 'w').write(src.replace(old, new))
env = dict(os.environ, PLAT_FUZZ_SEED='697821214', PATH='/root/.local/bin:/opt/node24/bin:' + os.environ['PATH'])
t0 = time.time()
p = subprocess.run(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', 'packages/layout/test/backbone/outward.test.ts'], cwd=mirror, env=env, stdout=open(f'{D}/mut/X-2.log', 'w'), stderr=subprocess.STDOUT, timeout=1500)
shutil.copyfile(f'{TREE}/{f}', f'{mirror}/{f}')
same = filecmp.cmp(f'{TREE}/{f}', f'{mirror}/{f}', shallow=False)
open(f'{D}/mut/X-2.log', 'a').write(f'\n[mut] X-2: a row of outward for a course given up for water; rc={p.returncode}; {time.time()-t0:.0f}s; restored={same}\n')
open(f'{D}/mut/X-2.rc', 'w').write(f'{p.returncode}\n')
