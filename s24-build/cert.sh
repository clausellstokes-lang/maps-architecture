#!/bin/bash
W=/home/user/maps-scratch/waves/s24-build; O=$1
cd $W/probe/plat || exit 1
for k in 0 1 2; do
  ( [ "$(cat $O/s$k.rc 2>/dev/null)" = 0 ] || { ZZ_SHARD=$k/3 ZZ_OUT=$O/s$k.jsonl corepack pnpm exec vitest run --project kernel --maxWorkers=1 packages/kernel/test/insert/step3-5/zzcert.test.ts > $O/s$k.log 2>&1; echo $? > $O/s$k.rc; } ) &
done
wait
touch $O/done
