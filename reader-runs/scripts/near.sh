cd /home/user/maps-scratch/reader/plat; export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154
bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-scratch/reader/plat /home/user/maps-scratch/waves/reader-runs/near 3 packages/layout/test/growth packages/layout/test/districts packages/layout/test/pipeline > /home/user/maps-scratch/waves/reader-runs/near.out 2>&1
echo $? > /home/user/maps-scratch/waves/reader-runs/near.done
