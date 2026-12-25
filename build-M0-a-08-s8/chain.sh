echo $$ > /home/user/maps-scratch/waves/build-M0-a-08-s8/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/build-M0-a-08-s8
T=/home/user/maps-architecture/plat
until [ -e $D/mut/done ]; do sleep 5; done
K=packages/testkit/test/kernel
bash /home/user/maps-architecture/tools/session/near.sh $T $D/near $(python3 /home/user/maps-architecture/tools/test_budget.py) packages/kernel/test/arr/booleans-buffers packages/kernel/test/arr/bands/tileRings.test.ts packages/kernel/test/num/api-surface.test.ts $K/arr-booleans-buffers $K/arr-bands/harness.test.ts $K/arr-bands/attracted-input.test.ts $K/arr-bands/agreement-tilerings.test.ts packages/testkit/test/runner > $D/near.log 2>&1; echo $? > $D/near.rc
cd $T
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=$(python3 /home/user/maps-architecture/tools/test_budget.py) $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/kernel/test/arr packages/testkit/test/kernel packages/testkit/test/runner) > $D/scan-tests.log 2>&1; echo $? > $D/scan-tests.rc
touch /home/user/maps-scratch/waves/build-M0-a-08-s8/chain.done
