echo $$ > /home/user/maps-scratch/waves/s20-build/six.pid
cd /home/user/maps-architecture
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/s20-build/six 2 packages/layout/test/siting packages/layout/test/backbone packages/layout/test/enceinte packages/layout/test/growth packages/layout/test/pipeline packages/layout/test/districts > /home/user/maps-scratch/waves/s20-build/six.log 2>&1
echo $? > /home/user/maps-scratch/waves/s20-build/six.rc
