echo $$ > /home/user/maps-scratch/waves/build-M0-c-04-fix-s16/chain2.pid
D=/home/user/maps-scratch/waves/build-M0-c-04-fix-s16; until [ -e $D/b6.done ]; do sleep 5; done
D=/home/user/maps-scratch/waves/build-M0-c-04-fix-s16
cd /home/user/maps-architecture
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh $D/snap4/plat $D/near10 2 packages/layout/test/growth packages/layout/test/pipeline packages/layout/test/districts packages/layout/test/siting packages/layout/test/enceinte packages/layout/test/backbone > $D/near10.out 2>&1; echo $? > $D/near10.rc
touch $D/near10.done
