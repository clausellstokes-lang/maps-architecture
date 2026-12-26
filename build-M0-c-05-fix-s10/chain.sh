echo $$ > /home/user/maps-scratch/waves/build-M0-c-05-fix-s10/chain.pid
S=/home/user/maps-scratch/waves/build-M0-c-05-fix-s10
T=/home/user/maps-architecture
until [ -e $S/run7b.done ]; do sleep 3; done
cd $T; bash tools/session/near.sh $T/plat $S/near "$(python3 tools/test_budget.py)" packages/layout/test/growth/s5cd packages/testkit/test/layout/growth-s5cd > $S/near.log 2>&1; echo $? > $S/near.rc
[ -e $S/mut2.rc ] || { cd $S; python3 $S/mut2.py 3 > $S/mut2.log 2>&1; echo $? > $S/mut2.rc; }
xargs -P 3 -I{} bash -c "bash $S/one.sh town2 {}" < $S/towns > $S/towns2run.log 2>&1; echo $? > $S/towns2run.rc
cd $T; PLAT_FUZZ_RUNS=10 bash tools/session/near.sh $T/plat $S/neigh "$(python3 tools/test_budget.py)" packages/layout/test/districts packages/layout/test/infill packages/layout/test/pipeline > $S/neigh.log 2>&1; echo $? > $S/neigh.rc
cd $T/plat; PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=3 $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/growth/s5cd) > $S/scantests.log 2>&1; echo $? > $S/scantests.rc
touch $S/chain.done
