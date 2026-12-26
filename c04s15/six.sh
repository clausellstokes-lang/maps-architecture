echo $$ > /home/user/maps-scratch/waves/c04s15/six.pid
until [ -e /home/user/maps-scratch/waves/c04s15/census.done ]; do sleep 5; done
export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154
bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/c04s15/six 4 packages/layout/test/districts packages/layout/test/enceinte packages/layout/test/backbone packages/layout/test/growth packages/layout/test/infill packages/layout/test/pipeline > /home/user/maps-scratch/waves/c04s15/six.log 2>&1; echo $? > /home/user/maps-scratch/waves/c04s15/six.rc
touch /home/user/maps-scratch/waves/c04s15/six.done
