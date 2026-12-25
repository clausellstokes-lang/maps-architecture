echo $$ > /home/user/maps-scratch/waves/build-M0-c-05-fix-s9/chain2.pid
D=/home/user/maps-scratch/waves/build-M0-c-05-fix-s9
until [ -e $D/near.rc ]; do sleep 5; done
cd /home/user/maps-architecture/plat
PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5cd/locator.test.ts > $D/scan-tests.log 2>&1; echo $? > $D/scan-tests.rc
corepack pnpm exec vitest run --maxWorkers=1 bench/test/fusion/derive.test.ts > $D/derive.log 2>&1; echo $? > $D/derive.rc
export PLAT_FUZZ_RUNS=10
cd /home/user/maps-architecture
bash tools/session/near.sh /home/user/maps-architecture/plat $D/nb 3 packages/layout/test/districts packages/layout/test/infill packages/layout/test/pipeline > $D/nb.log 2>&1; echo $? > $D/nb.rc
touch $D/chain2.done
