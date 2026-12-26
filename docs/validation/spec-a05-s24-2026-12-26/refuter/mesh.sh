#!/bin/bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-scratch/ref-wt/plat
F=/home/user/maps-scratch/ref/m$1.jsonl; rm -f $F
ZZ_OUT=$F Z_SEED=$1 Z_MS=$2 timeout $(( $2/1000 + 60 )) corepack pnpm exec vitest run --project kernel packages/kernel/test/insert/step3-5/zzmesh.test.ts > /home/user/maps-scratch/ref/m$1.log 2>&1
grep -E "Error|passed|failed" /home/user/maps-scratch/ref/m$1.log | head -4
tail -1 $F | cut -c1-600
