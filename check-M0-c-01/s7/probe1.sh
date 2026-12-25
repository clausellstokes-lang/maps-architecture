#!/usr/bin/env bash
# probe1.sh <mirror> <mode> <args> <out name>: one own-probe process at one worker; the store's .jsonl is re-entrant (done keys are skipped).
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-01/s7
[ -f $D/store/$4.rc ] && exit 0
cd $D/$1/plat || exit 2
ZC_MODE=$2 ZC_ARGS=$3 ZC_OUT=$D/store/$4.jsonl corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zcheck/own.test.ts > $D/store/$4.log 2>&1
echo $? > $D/store/$4.rc
