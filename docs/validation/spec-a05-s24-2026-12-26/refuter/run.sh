#!/bin/bash
# run.sh seed ms
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-scratch/ref-wt/plat
F=/home/user/maps-scratch/ref/r$1.jsonl; rm -f $F
ZZ_OUT=$F Z_SEED=$1 Z_MS=$2 timeout $(( $2/1000 + 60 )) corepack pnpm exec vitest run --project kernel packages/kernel/test/insert/step3-5/zzref.test.ts > /home/user/maps-scratch/ref/r$1.log 2>&1
grep -E "Error|passed|failed" /home/user/maps-scratch/ref/r$1.log | head -4
tail -1 $F | cut -c1-500; grep -o '"bug":"[A-Z]*"\|"note":"[A-Z]*"' $F | sort | uniq -c
