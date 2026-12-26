# mut.py <mirror dir> <id> ...: each mutant alone in the mirror, the touched files restored from the tree before and after.
import sys, os, shutil, subprocess, json
D = '/home/user/maps-scratch/waves/check-M0-e-04/s8'
TREE = '/home/user/maps-architecture/plat'
sys.path.insert(0, D)
from mutants import M, T
mirror = sys.argv[1]
SECOND = [T + x for x in ['ribbon.test.ts', 'ribbon-towns.test.ts', 'loose-check.test.ts', 'walls.test.ts', 'q133.test.ts', 'integration.test.ts', 'grow.test.ts', 'seeds.test.ts', 'stage.test.ts', 'perimeter.test.ts', 'bars.test.ts', 'land.test.ts', 'q217.test.ts']] + ['packages/layout/test/pipeline/base/run.test.ts']
FILES = sorted({m[1] for m in M})
env = dict(os.environ, PATH='/root/.local/bin:/opt/node24/bin:' + os.environ['PATH'], PLAT_FUZZ_SEED='20261226')
def restore():
    for f in FILES: shutil.copyfile(f'{TREE}/{f}', f'{mirror}/{f}')
def run(files, out):
    r = subprocess.run(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--reporter=default', '--reporter=json', f'--outputFile={out}.json', *files], cwd=mirror, env=env, stdout=open(out + '.log', 'w'), stderr=subprocess.STDOUT)
    reds = []
    try:
        for t in json.load(open(out + '.json'))['testResults']:
            reds += [os.path.basename(t['name']) + ' > ' + a['fullName'] for a in t['assertionResults'] if a['status'] == 'failed']
            if t['status'] != 'passed' and not any(a['status'] == 'failed' for a in t['assertionResults']): reds.append(os.path.basename(t['name']) + ' > (the file itself)')
    except Exception as e: reds.append('no report: ' + str(e))
    return r.returncode, reds
for mid in sys.argv[2:]:
    if os.path.exists(f'{D}/mut/{mid}.rc'): continue
    try: os.close(os.open(f'{D}/mut/{mid}.claim', os.O_CREAT | os.O_EXCL | os.O_WRONLY))
    except FileExistsError: continue
    m = next(x for x in M if x[0] == mid)
    restore()
    p = f'{mirror}/{m[1]}'; src = open(p).read()
    assert src.count(m[2]) == 1, (mid, src.count(m[2]))
    open(p, 'w').write(src.replace(m[2], m[3]))
    rc, reds = run(m[5], f'{D}/mut/{mid}-a'); stage = 'first'
    if rc == 0:
        rc, reds = run([f for f in SECOND if f not in m[5]], f'{D}/mut/{mid}-b'); stage = 'second'
    restore()
    open(f'{D}/mut/{mid}.txt', 'w').write(f"{mid}\t{'KILLED' if rc != 0 else 'SURVIVED'}\t{stage}\t{len(reds)} red\t{m[4]}\n" + ''.join('  red: ' + r + '\n' for r in reds))
    open(f'{D}/mut/{mid}.rc', 'w').write(str(rc) + '\n')
