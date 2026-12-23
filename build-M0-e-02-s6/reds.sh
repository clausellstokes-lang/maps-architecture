W=/home/user/maps-scratch/waves/build-M0-e-02-s6; cd $W/before/plat; export PLAT_FUZZ_SEED=1223202602 PLAT_FUZZ_RUNS=1000
corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5ab/heldprobe.test.ts -t 'seed 13 at CITY' > $W/out/held-$1.log 2>&1; echo $? > $W/out/held-$1.rc
corepack pnpm exec vitest run --maxWorkers=1 bench/test/site/summary.test.ts -t 'canary' > $W/out/canary-$1.log 2>&1; echo $? > $W/out/canary-$1.rc
touch $W/out/reds-$1.done
