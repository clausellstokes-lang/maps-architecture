#!/bin/bash
# run.sh <mirror> <name> <PROBE> [VAR=value …]: one probe of zz-chk-s13b.test.ts in a mirror (the kernel-tiny project alone would repeat it: the kernel project only)
D=/home/user/maps-scratch/waves/check-M0-a-06/s13
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
M=$1; NAME=$2; export PROBE=$3; shift 3
for kv in "$@"; do export "$kv"; done
mkdir -p $D/probe/out
[ -f $D/probe/out/$NAME.rc ] && exit 0
export PROBE_OUT=$D/probe/out/$NAME.json
cd "$M" || exit 9
corepack pnpm exec vitest run --maxWorkers=1 --project kernel packages/kernel/test/tx/zz-chk-s13b.test.ts > $D/probe/out/$NAME.log 2>&1
echo $? > $D/probe/out/$NAME.rc
