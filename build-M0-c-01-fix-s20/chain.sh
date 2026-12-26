echo $$ > /home/user/maps-scratch/waves/build-M0-c-01-fix-s20/chain.pid
O=/home/user/maps-scratch/waves/build-M0-c-01-fix-s20
until [ -e $O/census.done ]; do sleep 5; done
cd /home/user/maps-architecture
P=/home/user/maps-architecture/plat; T=packages/layout/test
W=$(python3 tools/test_budget.py)
bash tools/session/near.sh $P $O/nearfull $W $T/siting $T/backbone/bridge.test.ts $T/backbone/frame.test.ts $T/backbone/water.test.ts $T/enceinte/course.test.ts $T/enceinte/bend.test.ts $T/growth/s5ab/stage1.test.ts > $O/nearfull.out 2>&1; echo $? > $O/nearfull.rc
cd $P
PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=1 $T/siting/one-selection.test.ts > $O/scans.log 2>&1; echo $? > $O/scans.rc
cd /home/user/maps-architecture
W=$(python3 tools/test_budget.py)
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh $P $O/near10 $W $T/enceinte $T/backbone $T/growth $T/districts $T/pipeline > $O/near10.out 2>&1; echo $? > $O/near10.rc
touch $O/chain.done
