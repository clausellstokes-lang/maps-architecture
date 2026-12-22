#!/bin/bash
# J769: S20's quoted runner on the preview of the merged tree (design head 170fbd55 + the router's files).
# Three lanes at once; a finished run has out/<name>.rc and is not run again.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/j769; cd /home/user/wt-preview/plat || exit 9
one() { # name args...
  local n=$1; shift
  [ -f $D/out/$n.rc ] && return 0
  corepack pnpm exec tsx --conditions=plat-source /home/user/maps-scratch/city.ts "$@" > $D/out/$n.log 2>&1
  echo $? > $D/out/$n.rc
}
T="--frame-ha 900 --walled-ha 30"
one f3 --run fusion --seed 3 --evidence $D/ev & 
one i4 --run integrated --seed 4 --evidence $D/ev &
( one i1 --run integrated --seed 1 $T --evidence $D/ev; one i2 --run integrated --seed 2 $T --evidence $D/ev; one f1 --run fusion --seed 1 $T --evidence $D/ev; one f2 --run fusion --seed 2 $T --evidence $D/ev; one cr --run fusion --seed 1 $T --plant-relation 10; one co --run fusion --seed 1 $T --plant-oracle 10 ) &
wait
grep -h '^VERDICT\|^T7' $D/out/*.log
