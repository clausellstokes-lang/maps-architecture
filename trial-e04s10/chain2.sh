#!/usr/bin/env bash
D=/home/user/maps-scratch/waves/trial-e04s10
while kill -0 16647 2>/dev/null; do sleep 3; done
bash $D/probe/run.sh $D/plat $D/hq.txt $D/hq 2 v=0,I,I; touch $D/hq.done
cd $D/plain/plat && PLAT_FUZZ_RUNS=20 PLAT_FUZZ_SEED=20261226 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/districts > $D/tests.log 2>&1; echo $? > $D/tests.rc
bash $D/probe/run.sh $D/plat /home/user/maps-scratch/waves/trial-e04s10/towns.txt $D/all 2 v=0,I,I; touch $D/all.done
