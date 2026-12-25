#!/bin/bash
S=/home/user/maps-scratch/waves/check-M0-a-06/s14
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
echo $$ > $S/surv/a13.pid
cd $S/m1/plat || exit 2
corepack pnpm exec vitest run --maxWorkers=2 --reporter=default --reporter=json --outputFile=$S/surv/A13-near.json packages/kernel/test/tx packages/kernel/test/invariants/fixtures.test.ts > $S/surv/A13-near.log 2>&1
echo $? > $S/surv/A13-near.rc
touch $S/surv/a13.done
