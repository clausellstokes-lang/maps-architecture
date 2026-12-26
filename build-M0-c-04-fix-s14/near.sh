echo $$ > /home/user/maps-scratch/waves/build-M0-c-04-fix-s14/near.pid
cd /home/user/maps-architecture
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh /home/user/maps-scratch/waves/build-M0-c-04-fix-s14/tree/plat /home/user/maps-scratch/waves/build-M0-c-04-fix-s14/near10 3 packages/layout/test/growth packages/layout/test/pipeline packages/layout/test/districts packages/layout/test/siting packages/layout/test/enceinte packages/layout/test/backbone > /home/user/maps-scratch/waves/build-M0-c-04-fix-s14/near.out 2>&1; echo $? > /home/user/maps-scratch/waves/build-M0-c-04-fix-s14/near.rc
touch /home/user/maps-scratch/waves/build-M0-c-04-fix-s14/near.done
