#!/usr/bin/env bash
# probe2.sh <mirror> <test file base (own|own2)> <mode> <args> <out name>: one own-probe process at one worker, the store in store2/.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-01/s7
[ -f $D/store2/$5.rc ] && exit 0
cd $D/$1/plat || exit 2
ZC_MODE=$3 ZC_ARGS=$4 ZC_OUT=$D/store2/$5.jsonl corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zcheck/$2.test.ts > $D/store2/$5.log 2>&1
echo $? > $D/store2/$5.rc
