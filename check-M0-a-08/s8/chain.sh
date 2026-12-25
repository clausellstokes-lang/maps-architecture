echo $$ > /home/user/maps-scratch/waves/check-M0-a-08/s8/chain.pid
O=/home/user/maps-scratch/waves/check-M0-a-08/s8
T=$O/mutmirror
K=packages/testkit/test/kernel
cd $T
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261226 corepack pnpm exec vitest run --maxWorkers=$(python3 /home/user/maps-architecture/tools/test_budget.py) $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/kernel/test/arr packages/testkit/test/kernel packages/testkit/test/runner) > $O/scan-tests.log 2>&1; echo $? > $O/scan-tests.rc
PLAT_FUZZ_SEED=20261226 bash /home/user/maps-architecture/tools/session/near.sh $T $O/near $(python3 /home/user/maps-architecture/tools/test_budget.py) packages/kernel/test/arr/booleans-buffers packages/kernel/test/arr/bands/tileRings.test.ts packages/kernel/test/num/api-surface.test.ts $K/arr-booleans-buffers $K/arr-bands/harness.test.ts $K/arr-bands/attracted-input.test.ts $K/arr-bands/agreement-tilerings.test.ts packages/testkit/test/runner > $O/near.log 2>&1; echo $? > $O/near.rc
touch /home/user/maps-scratch/waves/check-M0-a-08/s8/chain.done
