#!/usr/bin/env python3
# mutdo.py <mirror> <mutant id> <log> <command...>: the mutant applied, one command run in the mirror, restored after.
import sys, os, subprocess, shutil, filecmp
D = '/home/user/maps-scratch/waves/check-M0-c-02/s16'
mirror, mid, logp, cmd = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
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
    with open(logp, 'w') as log: subprocess.call(cmd, cwd=mirror, stdout=log, stderr=subprocess.STDOUT)
finally:
    restore()
