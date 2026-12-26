#!/bin/bash
# cen.sh <worktree> <k/of> <tag> <cert 0|1> <ms>
W=/home/user/maps-scratch/waves/s24; export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-scratch/$1/plat || exit 1
ZZ_MS=$5 ZZ_CERT=$4 ZZ_SHARD=$2 ZZ_OUT=$W/$3-${2%/*}.jsonl corepack pnpm exec vitest run --project kernel packages/kernel/test/insert/step3-5/zzcensus.test.ts > $W/$3-${2%/*}.log 2>&1
echo "$3 $2 rc $?"
