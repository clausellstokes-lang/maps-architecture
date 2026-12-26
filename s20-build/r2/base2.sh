cd /home/user/maps-scratch/s20-base/plat
O=/home/user/maps-scratch/waves/s20-build/r2
export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154
( corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5ab/towns-relief-60.test.ts > $O/base-tr60.log 2>&1; echo $? > $O/base-tr60.rc ) &
( corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/siting/selection.test.ts -t 'no source of the package' > $O/base-sel.log 2>&1; echo $? > $O/base-sel.rc ) &
wait
touch $O/base2.done
