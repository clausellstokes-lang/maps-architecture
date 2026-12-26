#!/bin/bash
# waits for the folder run, then runs the tests that insert under one key twice, one log and rc per part
W=/home/user/maps-scratch/waves/s24; export PATH=/root/.local/bin:/opt/node24/bin:$PATH
while pgrep -f "maxWorkers=2.*bfuzz.test" > /dev/null; do sleep 3; done
cd /home/user/maps-scratch/base-wt/plat; export PLAT_FUZZ_RUNS=300 PLAT_FUZZ_SEED=5309
run(){ n=$1; shift; timeout 900 corepack pnpm exec vitest run --project kernel --maxWorkers=1 "$@" > $W/q297-$n.log 2>&1; echo $? > $W/q297-$n.rc; }
S=packages/kernel/test/insert/step3-5
run a $S/insertChain.test.ts $S/lifecycle.test.ts $S/shapeOracle.test.ts $S/ownPoint.test.ts $S/rewalk.test.ts $S/promote.test.ts $S/ownPoint.fuzz.test.ts &
run b packages/kernel/test/tx &
wait; touch $W/q297.done
