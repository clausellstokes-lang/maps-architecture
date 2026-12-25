#!/usr/bin/env python3
# mutcensus.py <mirror> <mutant id> <jobs file>: the census of first walls on the mutated source (one process), restored after.
import sys, os, subprocess, shutil, filecmp
D = '/home/user/maps-scratch/waves/check-M0-c-02/s16'
mirror, mid, jobs = sys.argv[1], sys.argv[2], sys.argv[3]
src = open(D + '/mut.py').read().split("FILES = [")[0].replace("mirror, mid = sys.argv[1], sys.argv[2]", "mirror, mid = %r, 'x'" % mirror)
g = {}; exec(src, g)
ORIG = D + '/orig/enceinte'; SRC = mirror + '/packages/layout/src/enceinte'
def restore():
    for f in os.listdir(ORIG): shutil.copyfile(ORIG + '/' + f, SRC + '/' + f)
    for f in os.listdir(SRC): assert filecmp.cmp(ORIG + '/' + f, SRC + '/' + f, shallow=False), f
restore()
try:
    for f, old, new in g['M'][mid][2]:
        s = open(SRC + '/' + f).read(); assert s.count(old) == 1
        open(SRC + '/' + f, 'w').write(s.replace(old, new))
    out = D + '/census-' + mid
    with open(D + '/c4/census-' + mid + '.log', 'w') as log:
        rc = subprocess.call(['bash', D + '/census.sh', mirror, out, '3', jobs], stdout=log, stderr=subprocess.STDOUT)
    open(D + '/c4/census-' + mid + '.rc', 'w').write('%d\n' % rc)
finally:
    restore()
