echo $$ > /home/user/maps-scratch/waves/build-M0-c-02-s9/chain2/chain.pid
D=/home/user/maps-scratch/waves/build-M0-c-02-s9/chain2; R=/home/user/maps-scratch/waves/build-M0-c-02-s9; ROOT=/home/user/maps-architecture; P=$ROOT/plat
b() { python3 $ROOT/tools/test_budget.py; }
cd $P
# the scan tests and the round's own file, at 1000
[ -f $D/scantests.rc ] || { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261224 corepack pnpm exec vitest run --maxWorkers=$(b) $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/enceinte) > $D/scantests.log 2>&1; echo $? > $D/scantests.rc; }
# the hand cases against the prototype, once more on the final file
[ -f $D/made2.rc ] || { node_modules/.bin/tsx --conditions=plat-source $R/made2.ts > $D/made2.log 2>&1; echo $? > $D/made2.rc; }
# NEAR at full strength: the item's own tests
cd $ROOT
[ -f $D/near.rc ] || { PLAT_FUZZ_SEED=20261224 bash tools/session/near.sh $P $D/near $(b) packages/layout/test/enceinte packages/testkit/test/edge/repins.test.ts > $D/near.log 2>&1; echo $? > $D/near.rc; }
# RELATED at 1000 over the two source files
cd $P
[ -f $D/list.rc ] || { corepack pnpm exec vitest related --run --maxWorkers=$(b) -t '^__no_such_test__$' --reporter=json --outputFile=$D/related/list.json packages/layout/src/enceinte/course.ts packages/layout/src/enceinte/water.ts > $D/list.log 2>&1; python3 $D/split.py > $D/split.log 2>&1; echo $? > $D/list.rc; }
ls $D/related/*.files | xargs -n1 basename | cut -c1-2 | xargs -P $(b) -n1 bash $D/chunk.sh
python3 $D/sum.py > $D/sum.txt 2>&1
bash $D/alone.sh > $D/alone.log 2>&1
touch $D/chain.done
