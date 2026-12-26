#!/bin/bash
# both.sh name from ms
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-scratch/ref-wt/plat
F=/home/user/maps-scratch/ref/b$1.jsonl; rm -f $F
ZZ_OUT=$F Z_FROM=$2 Z_MS=$3 timeout $(( $3/1000 + 90 )) corepack pnpm exec vitest run --project kernel packages/kernel/test/insert/step3-5/zzboth.test.ts > /home/user/maps-scratch/ref/b$1.log 2>&1
grep -E "Error|passed|failed" /home/user/maps-scratch/ref/b$1.log | head -4
cut -c1-400 $F
