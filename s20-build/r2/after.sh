cd /home/user/maps-architecture/plat
O=/home/user/maps-scratch/waves/s20-build/r2
export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154
( corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5ab/growth.test.ts packages/layout/test/growth/s5ab/later-roads.test.ts packages/layout/test/siting/selection.test.ts > $O/after-a.log 2>&1; echo $? > $O/after-a.rc ) &
( corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/pipeline/base/run.test.ts > $O/after-b.log 2>&1; echo $? > $O/after-b.rc ) &
wait
touch $O/after.done
