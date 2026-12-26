echo $$ > /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/near.pid
cd /home/user/maps-architecture
P=/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/near/plat
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh $P /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/near10 2 packages/layout/test/siting packages/layout/test/enceinte packages/layout/test/backbone packages/layout/test/growth packages/layout/test/districts packages/layout/test/pipeline > /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/near.out 2>&1; echo $? > /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/near.rc
touch /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/near.done
