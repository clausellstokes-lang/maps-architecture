echo $$ > /home/user/maps-scratch/waves/build-e04s8/chain.pid
D=/home/user/maps-scratch/waves/build-e04s8
R=/home/user/maps-architecture
cd $R
W=$(python3 $R/tools/test_budget.py)
[ -f $D/near.rc ] || { bash $R/tools/session/near.sh $R/plat $D/near $W packages/layout/test/districts packages/layout/test/pipeline/base packages/testkit/test/layout/districts > $D/near.log 2>&1; echo $? > $D/near.rc; }
W=$(python3 $R/tools/test_budget.py)
[ -f $D/scantests.rc ] || (cd $R/plat; PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=779804154 corepack pnpm exec vitest run --maxWorkers=$W packages/layout/test/districts/stage.test.ts packages/layout/test/districts/q133.test.ts > $D/scantests.log 2>&1; echo $? > $D/scantests.rc)
until [ -e $D/census.done ]; do sleep 10; done
W=$(python3 $R/tools/test_budget.py)
[ -f $D/census-final.rc ] || { bash $D/probe/run.sh $D/tree-plat $D/all.txt $D/census-final $W > $D/census-final.log 2>&1; echo $? > $D/census-final.rc; }
W=$(python3 $R/tools/test_budget.py)
[ -f $D/q305-tree.rc ] || { bash $D/probe/run305.sh $D/tree-plat $D/q305.txt $D/q305-tree $W > $D/q305-tree.log 2>&1; echo $? > $D/q305-tree.rc; }
[ -f $D/q305-base.rc ] || { bash $D/probe/run305.sh $D/base-plat $D/q305.txt $D/q305-base $W > $D/q305-base.log 2>&1; echo $? > $D/q305-base.rc; }
W=$(python3 $R/tools/test_budget.py)
[ -f $D/s8-tree.rc ] || { bash $D/probe/run.sh $D/tree-plat $D/s8.txt $D/s8-tree $W > $D/s8-tree.log 2>&1; echo $? > $D/s8-tree.rc; }
cd $R
W=$(python3 $R/tools/test_budget.py)
[ -f $D/six.rc ] || { PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash $R/tools/session/near.sh $R/plat $D/six $W packages/layout/test/backbone packages/layout/test/enceinte packages/layout/test/fields packages/layout/test/growth packages/layout/test/infill packages/layout/test/pipeline > $D/six.log 2>&1; echo $? > $D/six.rc; }
touch $D/chain.done
