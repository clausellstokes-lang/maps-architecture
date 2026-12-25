#!/bin/bash
S=/home/user/maps-scratch/waves/check-M0-a-06/s14
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd $S/m1/plat || exit 2
corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$S/mut/out/A19.json packages/kernel/test/tx/demotion.test.ts packages/kernel/test/tx/hardening.test.ts > $S/mut/out/A19.log 2>&1; echo $? > $S/mut/out/A19.rc
python3 $S/mut/mutants.py $S/m1/plat restore
bash $S/pr.sh tree rowtime-tree $S/probe/rowtime.mts
touch $S/surv/a19.done
