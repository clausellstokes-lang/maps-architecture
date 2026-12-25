echo $$ > /home/user/maps-scratch/waves/build-M0-c-03-s7/l4-chain.pid
cd /home/user/maps-architecture/plat
python3 /home/user/maps-scratch/waves/build-M0-c-03-s7/l4-mut.py D9 D10 D11 > /home/user/maps-scratch/waves/build-M0-c-03-s7/l4-mut2.log 2>&1; echo $? > /home/user/maps-scratch/waves/build-M0-c-03-s7/l4-mut2.rc
while [ ! -e /home/user/maps-scratch/waves/build-M0-c-03-s7/l4-both.done ]; do sleep 5; done
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
PLAT_FUZZ_SEED=771203 bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/build-M0-c-03-s7/l4-near $W packages/layout/test/backbone > /home/user/maps-scratch/waves/build-M0-c-03-s7/l4-near.log 2>&1; echo $? > /home/user/maps-scratch/waves/build-M0-c-03-s7/l4-near.rc
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=326566654 bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/build-M0-c-03-s7/l4-neigh10 $W packages/layout/test/siting packages/layout/test/enceinte packages/layout/test/growth packages/layout/test/pipeline > /home/user/maps-scratch/waves/build-M0-c-03-s7/l4-neigh10.log 2>&1; echo $? > /home/user/maps-scratch/waves/build-M0-c-03-s7/l4-neigh10.rc
touch /home/user/maps-scratch/waves/build-M0-c-03-s7/l4-chain.done
