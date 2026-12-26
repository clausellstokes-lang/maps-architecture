echo $$ > /home/user/maps-scratch/waves/build-e04s8/chain.pid
D=/home/user/maps-scratch/waves/build-e04s8
R=/home/user/maps-architecture
cd $R
until [ -e $D/mut.done ]; do sleep 5; done
bash $R/tools/session/near.sh $R/plat $D/near 2 packages/layout/test/districts packages/layout/test/pipeline/base packages/testkit/test/layout/districts > $D/near.log 2>&1; echo $? > $D/near.rc
W=$(python3 $R/tools/test_budget.py)
cd $R/plat; PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=779804154 corepack pnpm exec vitest run --maxWorkers=$W packages/layout/test/districts/stage.test.ts packages/layout/test/districts/q133.test.ts > $D/scantests.log 2>&1; echo $? > $D/scantests.rc
cd $R
until [ -e $D/census.done ]; do sleep 10; done
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash $R/tools/session/near.sh $R/plat $D/six 3 packages/layout/test/backbone packages/layout/test/enceinte packages/layout/test/fields packages/layout/test/growth packages/layout/test/infill packages/layout/test/pipeline > $D/six.log 2>&1; echo $? > $D/six.rc
touch $D/chain.done
