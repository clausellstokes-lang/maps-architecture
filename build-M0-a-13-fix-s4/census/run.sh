#!/bin/bash
# census: the same 10 000 cases of B-FUZZ a seed, on the base and on the tree's sources
L=/home/user/maps-scratch/waves/build-M0-a-13-fix-s4
S=/home/user/maps-scratch/waves/selfcheck-build-M0-a-13-fix-s4/plat
for d in $L/base/plat $S; do cp $L/census/zz-census.test.ts $d/packages/kernel/test/warp/zz-census.test.ts; done
one() { # name dir seed
  local L=/home/user/maps-scratch/waves/build-M0-a-13-fix-s4
  [ -f $L/census/$1-$3.rc ] && return 0
  : > $L/census/$1-$3.txt
  cd $2 && CENSUS=$L/census/$1-$3.txt PLAT_FUZZ_SEED=$3 corepack pnpm exec vitest run --maxWorkers=1 packages/kernel/test/warp/zz-census.test.ts -t 'cases: every committed' > $L/census/$1-$3.log 2>&1
  echo $? > $L/census/$1-$3.rc
}
export -f one
for s in 1 2 1797976715 20261225; do echo "base $L/base/plat $s"; echo "tree $S $s"; done | xargs -P 3 -L 1 bash -c 'one $0 $1 $2'
touch $L/census/done
