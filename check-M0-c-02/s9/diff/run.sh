#!/bin/bash
# check/M0-c-02-close-s9, seat 2: the three surviving mutants against the tree's function, call by call, on the probe's inputs
# (ten stored edges as stored and under twelve draws; 400 made towns). One process a mutant, each in its own mirror.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s9
T=/home/user/maps-architecture/plat
one() { # <mutant id> <mirror>
  python3 - "$1" "$2" <<'PY'
import sys
sys.path.insert(0,'/home/user/maps-scratch/waves/check-M0-c-02/s9/mut')
import drive
m=[x for x in drive.M if x[0]==sys.argv[1]][0]
open(f'{drive.S9}/{sys.argv[2]}/{drive.REL}','w',encoding='utf8').write(drive.mutate(m[3]))
PY
  cd $T
  MUT_PLAT=$D/$2 corepack pnpm exec tsx --conditions=plat-source $D/diff/diff.mts $T A > $D/diff/$1-A.log 2>&1; echo $? > $D/diff/$1-A.rc
  MUT_PLAT=$D/$2 corepack pnpm exec tsx --conditions=plat-source $D/diff/diff.mts $T B 400 > $D/diff/$1-B.log 2>&1; echo $? > $D/diff/$1-B.rc
  cp $T/packages/layout/src/enceinte/course.ts $D/$2/packages/layout/src/enceinte/course.ts
}
one O05 m1 & one O24 m2 & one O30 m3 &
wait
for k in 1 2 3; do cmp $T/packages/layout/src/enceinte/course.ts $D/m$k/packages/layout/src/enceinte/course.ts || echo "m$k NOT RESTORED"; done > $D/diff/restored.txt 2>&1
touch $D/diff/done
