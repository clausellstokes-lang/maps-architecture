O=/home/user/maps-scratch/waves/build-M0-a-06-fix-s15/own
export PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261226 PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-architecture/plat
corepack pnpm exec vitest run --maxWorkers=1 packages/kernel/test/insert/step3-5/ownPoint.fuzz.test.ts > $O/tree.log 2>&1; echo $? > $O/tree.rc
cd /home/user/maps-scratch/waves/build-a06s15/base/plat
corepack pnpm exec vitest run --maxWorkers=1 packages/kernel/test/insert/step3-5/ownPoint.fuzz.test.ts > $O/base.log 2>&1; echo $? > $O/base.rc
touch $O/done
