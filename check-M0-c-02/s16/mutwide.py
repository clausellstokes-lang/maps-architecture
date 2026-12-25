#!/usr/bin/env python3
# mutwide.py <mirror> <mutant id>: a survivor of the narrow run, once more against repair, course and banks WHOLE, then my 600 made squares on the mutated source.
import sys, os, json, subprocess, shutil, filecmp
D = '/home/user/maps-scratch/waves/check-M0-c-02/s16'
mirror, mid = sys.argv[1], sys.argv[2]
src = open(D + '/mut.py').read().split("FILES = [")[0].replace("mirror, mid = sys.argv[1], sys.argv[2]", "mirror, mid = %r, 'x'" % mirror)
g = {}; exec(src, g)
edits = g['M'][mid][2]
ORIG = D + '/orig/enceinte'; SRC = mirror + '/packages/layout/src/enceinte'
def restore():
    for f in os.listdir(ORIG): shutil.copyfile(ORIG + '/' + f, SRC + '/' + f)
    for f in os.listdir(SRC): assert filecmp.cmp(ORIG + '/' + f, SRC + '/' + f, shallow=False), f
out = D + '/mut/' + mid + '-wide'
if os.path.exists(out + '.rc'): sys.exit(0)
restore()
try:
    for f, old, new in edits:
        s = open(SRC + '/' + f).read(); assert s.count(old) == 1
        open(SRC + '/' + f, 'w').write(s.replace(old, new))
    T = 'packages/layout/test/enceinte/'
    cmd = ['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--reporter=default', '--reporter=json', '--outputFile=' + out + '.json', T + 'repair.test.ts', T + 'course.test.ts', T + 'banks.test.ts', T + 'laid.test.ts', T + 'commit.test.ts', T + 'bend.test.ts']
    with open(out + '.log', 'w') as log:
        rc = subprocess.call(cmd, cwd=mirror, stdout=log, stderr=subprocess.STDOUT, env={**os.environ, 'PLAT_FUZZ_SEED': '20261225'})
    reds = []; r = json.load(open(out + '.json'))
    for t in r['testResults']:
        for a in t['assertionResults']:
            if a['status'] == 'failed': reds.append(os.path.basename(t['name']) + ' > ' + a['fullName'] + ' || ' + ' '.join((a.get('failureMessages') or [''])[0].split())[:260])
        if t['status'] != 'passed' and not any(a['status'] == 'failed' for a in t['assertionResults']): reds.append(os.path.basename(t['name']) + ' > (the file itself) ' + str(t.get('message', ''))[:200])
    open(out + '.reds', 'w').write('\n'.join(reds) + ('\n' if reds else ''))
    fz = D + '/fuzzm-' + mid + '.jsonl'
    if os.path.exists(fz): os.remove(fz)
    with open(out + '.fuzz.log', 'w') as log:
        frc = subprocess.call(['corepack', 'pnpm', 'exec', 'tsx', '--conditions=plat-source', D + '/fuzz.mts', mirror, fz, '0', '600'], cwd=mirror, stdout=log, stderr=subprocess.STDOUT)
    open(out + '.rc', 'w').write('%d passed %d failed %d fuzz %d\n' % (rc, r['numPassedTests'], r['numFailedTests'], frc))
    print(mid, 'wide rc', rc, r['numPassedTests'], r['numFailedTests'])
finally:
    restore()
