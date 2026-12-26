#!/bin/bash
D=/home/user/maps-scratch/waves/check-M0-a-06/s13
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
M=$1; NAME=$2; shift 2
for kv in "$@"; do export "$kv"; done
export PROBE=own PROBE_OUT=$D/probe/out/$NAME.txt
cd "$M" || exit 9
corepack pnpm exec vitest run --maxWorkers=1 --project kernel packages/kernel/test/insert/step3-5/zz-chk-own.test.ts > $D/probe/out/$NAME.log 2>&1
echo $? > $D/probe/out/$NAME.rc
