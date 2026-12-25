#!/usr/bin/env python3
# mutfuzz.py <mirror> <out name> <mutant id>...: the mutants applied together, then either my 600 made squares (out name fuzz) or NEAR (out name near) on the mutated source; restored after.
import sys, os, subprocess, shutil, filecmp
D = '/home/user/maps-scratch/waves/check-M0-c-02/s16'
mirror, what, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
src = open(D + '/mut.py').read().split("FILES = [")[0].replace("mirror, mid = sys.argv[1], sys.argv[2]", "mirror, mid = %r, 'x'" % mirror)
g = {}; exec(src, g)
ORIG = D + '/orig/enceinte'; SRC = mirror + '/packages/layout/src/enceinte'
def restore():
    for f in os.listdir(ORIG): shutil.copyfile(ORIG + '/' + f, SRC + '/' + f)
    for f in os.listdir(SRC): assert filecmp.cmp(ORIG + '/' + f, SRC + '/' + f, shallow=False), f
restore()
try:
    for mid in ids:
        for f, old, new in g['M'][mid][2]:
            s = open(SRC + '/' + f).read(); assert s.count(old) == 1, (mid, f)
            open(SRC + '/' + f, 'w').write(s.replace(old, new))
    if what == 'fuzz':
        fz = D + '/fuzzm-' + ids[0] + '.jsonl'
        if os.path.exists(fz): os.remove(fz)
        with open(D + '/c4/fuzz-' + ids[0] + '.log', 'w') as log:
            rc = subprocess.call(['corepack', 'pnpm', 'exec', 'tsx', '--conditions=plat-source', D + '/fuzz.mts', mirror, fz, '0', '600'], cwd=mirror, stdout=log, stderr=subprocess.STDOUT)
        open(D + '/c4/fuzz-' + ids[0] + '.rc', 'w').write('%d\n' % rc)
    else:
        with open(D + '/c4/near-4mut.log', 'w') as log:
            rc = subprocess.call(['bash', 'tools/session/near.sh', mirror, D + '/c4/near-4mut', '3', 'packages/layout/test/enceinte'], cwd='/home/user/maps-architecture', stdout=log, stderr=subprocess.STDOUT)
        open(D + '/c4/near-4mut.rc', 'w').write('%d\n' % rc)
finally:
    restore()
