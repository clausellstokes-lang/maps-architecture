echo $$ > /home/user/maps-scratch/waves/c04s15/near.pid
until [ -e /home/user/maps-scratch/waves/c04s15/six.done ]; do sleep 5; done
unset PLAT_FUZZ_RUNS PLAT_FUZZ_SEED
bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/c04s15/near 4 packages/layout/test/growth packages/layout/test/districts packages/layout/test/pipeline/base > /home/user/maps-scratch/waves/c04s15/near.log 2>&1; echo $? > /home/user/maps-scratch/waves/c04s15/near.rc
cd /home/user/maps-architecture/plat; PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=2 packages/layout/test/growth/s5cd/locator.test.ts packages/layout/test/growth/s5ab/guards.test.ts > /home/user/maps-scratch/waves/c04s15/scantests.log 2>&1; echo $? > /home/user/maps-scratch/waves/c04s15/scantests.rc
touch /home/user/maps-scratch/waves/c04s15/near.done
