echo $$ > /home/user/maps-scratch/waves/build-M0-c-02-s10/neigh.pid
cd /home/user/maps-architecture
export PLAT_FUZZ_RUNS=10
bash tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/build-M0-c-02-s10/neigh 3 packages/layout/test/growth packages/layout/test/backbone packages/layout/test/pipeline > /home/user/maps-scratch/waves/build-M0-c-02-s10/neigh.log 2>&1
echo $? > /home/user/maps-scratch/waves/build-M0-c-02-s10/neigh2.rc
