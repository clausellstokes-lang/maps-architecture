#!/usr/bin/env python3
"""mutx.py — the second seat's one deliberate mutant X-1 in mirror m0 (one worker, no bail): straight on is taken only where the foot is dry too."""
import os, subprocess, shutil, filecmp, time
TREE = '/home/user/maps-architecture/plat'
D = '/home/user/maps-scratch/waves/check-M0-c-03/s7'
f = 'packages/layout/src/backbone/stage.ts'
old = "const end = frameEnds(prev.at, last.at, site.frameRing, lattice.spacingCm).find((e) => !faces.some((ring) => segmentMeetsRing(ring, last.at, e.at)));"
new = "const end = frameEnds(prev.at, last.at, site.frameRing, lattice.spacingCm).filter((_e, _i, all) => !faces.some((ring) => segmentMeetsRing(ring, last.at, all[all.length - 1].at))).find((e) => !faces.some((ring) => segmentMeetsRing(ring, last.at, e.at)));"
src = open(f'{TREE}/{f}').read()
assert src.count(old) == 1
mirror = f'{D}/m0'
open(f'{mirror}/{f}', 'w').write(src.replace(old, new))
env = dict(os.environ, PLAT_FUZZ_SEED='697821214', PATH='/root/.local/bin:/opt/node24/bin:' + os.environ['PATH'])
t0 = time.time()
p = subprocess.run(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', 'packages/layout/test/backbone/outward.test.ts'], cwd=mirror, env=env, stdout=open(f'{D}/mut/X-1.log', 'w'), stderr=subprocess.STDOUT, timeout=1500)
shutil.copyfile(f'{TREE}/{f}', f'{mirror}/{f}')
same = filecmp.cmp(f'{TREE}/{f}', f'{mirror}/{f}', shallow=False)
open(f'{D}/mut/X-1.log', 'a').write(f'\n[mut] X-1: straight on taken only where the foot is dry too; rc={p.returncode}; {time.time()-t0:.0f}s; restored={same}\n')
open(f'{D}/mut/X-1.rc', 'w').write(f'{p.returncode}\n')
