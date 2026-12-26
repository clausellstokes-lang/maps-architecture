# mut2.py <mirror> <id>: the second stage of a mutant whose first stage showed the base's four standing reds only.
import sys, os, shutil, subprocess, json
D = '/home/user/maps-scratch/waves/check-M0-e-04/s8'; TREE = '/home/user/maps-architecture/plat'
sys.path.insert(0, D)
from mutants import M, T
mirror, mid = sys.argv[1], sys.argv[2]
m = next(x for x in M if x[0] == mid)
SECOND = [T + x for x in ['ribbon.test.ts', 'ribbon-towns.test.ts', 'loose-check.test.ts', 'walls.test.ts', 'q133.test.ts', 'integration.test.ts', 'grow.test.ts', 'seeds.test.ts', 'stage.test.ts', 'perimeter.test.ts', 'bars.test.ts', 'land.test.ts', 'q217.test.ts']] + ['packages/layout/test/pipeline/base/run.test.ts']
files = [f for f in SECOND if f not in m[5]]
env = dict(os.environ, PATH='/root/.local/bin:/opt/node24/bin:' + os.environ['PATH'], PLAT_FUZZ_SEED='20261226')
p = f'{mirror}/{m[1]}'; shutil.copyfile(f'{TREE}/{m[1]}', p); src = open(p).read(); assert src.count(m[2]) == 1
open(p, 'w').write(src.replace(m[2], m[3]))
out = f'{D}/mut/{mid}-b'
r = subprocess.run(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--reporter=default', '--reporter=json', f'--outputFile={out}.json', *files], cwd=mirror, env=env, stdout=open(out + '.log', 'w'), stderr=subprocess.STDOUT)
shutil.copyfile(f'{TREE}/{m[1]}', p)
reds = []
for t in json.load(open(out + '.json'))['testResults']:
    reds += [os.path.basename(t['name']) + ' > ' + a['fullName'] for a in t['assertionResults'] if a['status'] == 'failed']
open(f'{D}/mut/{mid}-second.txt', 'w').write(f'{mid}\tsecond stage rc {r.returncode}\t{len(reds)} red\n' + ''.join('  red: ' + x + '\n' for x in reds))
open(f'{D}/mut/{mid}-second.rc', 'w').write(str(r.returncode) + '\n')
