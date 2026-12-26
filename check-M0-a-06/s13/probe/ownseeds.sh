#!/bin/bash
# the own-point family at 1000 runs, six seeds, on the tree's sources (mu3) and the base's (mb): which are red, and how
D=/home/user/maps-scratch/waves/check-M0-a-06/s13
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
for seed in 7702513 101 202 303 404 505 606 707; do
  for m in mu3 mb; do
    [ -f $D/probe/own/$m-$seed.rc ] && continue
    cd $D/$m && PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$seed corepack pnpm exec vitest run --maxWorkers=1 --project kernel packages/kernel/test/insert/step3-5/ownPoint.fuzz.test.ts > $D/probe/own/$m-$seed.log 2>&1
    echo $? > $D/probe/own/$m-$seed.rc
  done
done
touch $D/probe/own/done
