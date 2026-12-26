cd /home/user/maps-scratch/s20-base/plat
O=/home/user/maps-scratch/waves/s20-build/r2
export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154
( corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5cd/capacity.test.ts packages/layout/test/growth/s5cd/edge.test.ts > $O/base-s5cd.log 2>&1; echo $? > $O/base-s5cd.rc ) &
( corepack pnpm exec vitest run --maxWorkers=1 packages/testkit/test/edge/repins.test.ts -t 'bridge × frame' > $O/base-repins.log 2>&1; echo $? > $O/base-repins.rc ) &
wait
touch $O/base.done
