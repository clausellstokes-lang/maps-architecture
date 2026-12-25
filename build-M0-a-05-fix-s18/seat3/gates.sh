cd /home/user/maps-architecture/plat; W=/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/seat3
corepack pnpm install --frozen-lockfile > $W/install.log 2>&1; echo $? > $W/install.rc
corepack pnpm lint > $W/lint.log 2>&1; echo $? > $W/lint.rc
corepack pnpm build > $W/build.log 2>&1; echo $? > $W/build.rc
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261223 corepack pnpm exec vitest run --maxWorkers=1 packages/testkit/test/runner/constructive.test.ts > $W/constructive.log 2>&1; echo $? > $W/constructive.rc
cd ../../maps-scratch/waves/build-M0-a-05-fix-s18/probe/base/plat
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261223 corepack pnpm exec vitest run --maxWorkers=1 bench/test/site/summary.test.ts > $W/summary.base.log 2>&1; echo $? > $W/summary.base.rc
touch $W/gates.done
