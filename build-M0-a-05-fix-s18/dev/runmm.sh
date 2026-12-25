#!/bin/bash
# run.sh <tag> <list|-> <set|->
D=/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/dev; M=/home/user/maps-scratch/waves/selfcheck-build-M0-a-05-fix-s18/plat
cd /home/user/maps-scratch/waves/build-M0-a-05-fix-s18/mutmirror/plat; rm -f $D/$1.*.jsonl
[ "$2" != - ] && export ZZ_LIST=$D/$2; [ "$3" != - ] && export ZZ_SET=$D/$3
for i in 0 1; do ZZ_SHARD=$i/2 ZZ_OUT=$D/$1.$i.jsonl corepack pnpm exec vitest run --project kernel --maxWorkers=1 packages/kernel/test/insert/step3-5/zzgate.test.ts > $D/$1.$i.log 2>&1 & done; wait
cat $D/$1.?.jsonl > $D/$1.jsonl
