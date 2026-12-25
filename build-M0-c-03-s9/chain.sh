echo $$ > /home/user/maps-scratch/waves/build-M0-c-03-s9/chain.pid
cd /home/user/maps-architecture
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
PLAT_FUZZ_SEED=697821214 bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/build-M0-c-03-s9/near $W packages/layout/test/backbone > /home/user/maps-scratch/waves/build-M0-c-03-s9/near.log 2>&1; echo $? > /home/user/maps-scratch/waves/build-M0-c-03-s9/near.rc
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=326566654 bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/build-M0-c-03-s9/neigh10 $W packages/layout/test/siting packages/layout/test/enceinte packages/layout/test/growth packages/layout/test/pipeline > /home/user/maps-scratch/waves/build-M0-c-03-s9/neigh10.log 2>&1; echo $? > /home/user/maps-scratch/waves/build-M0-c-03-s9/neigh10.rc
touch /home/user/maps-scratch/waves/build-M0-c-03-s9/chain.done
