echo $$ > /home/user/maps-scratch/waves/check-M0-b-03/s13/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-b-03/s13; P=/home/user/maps-architecture/plat; T=/home/user/maps-architecture/tools
# 1. the time bar, cold and alone: a fresh process each, nothing else running (LINE 7: fusion 3 and integrated 4)
mkdir -p $D/timing
cd $D/m3
for j in fusion-3-a flat-4-a fusion-3-b flat-4-b; do
  [ -f $D/timing/$j.rc ] && continue
  k=${j%%-*}; s=${j#*-}; s=${s%-*}
  node --conditions=plat-source --import tsx bench/test/zz/towns.mts $k $s $D/timing/$j.jsonl new > $D/timing/$j.log 2>&1; echo $? > $D/timing/$j.rc
done
# 2. the mutants (two mirrors, one worker each) and beside them the census (one process, three once the mutants are through)
python3 $D/census.py > $D/census/census.out 2>&1 &
CENSUS=$!
[ -f $D/mut/run.rc ] || { python3 $D/mutants.py run > $D/mut/run.out 2>&1; echo $? > $D/mut/run.rc; }
touch $D/mut/run.done
wait $CENSUS; echo $? > $D/census/census.rc
# 3. NEAR, full strength, in the tree
cd $P
[ -f $D/near.rc ] || { PLAT_FUZZ_SEED=271828182 bash $T/session/near.sh $P $D/near $(python3 $T/test_budget.py) packages/layout/test/infill/plan packages/layout/test/infill/fabric packages/layout/test/infill/planner packages/layout/test/fields packages/layout/test/pipeline/base packages/model/test/schema packages/model/test/digest packages/model/test/records packages/testkit/test/ladders packages/testkit/test/layout/infill-fabric packages/testkit/test/edge/repins.test.ts bench/test/bentcut bench/test/fusion bench/test/plan-first bench/test/ladder-coverage > $D/near.log 2>&1; echo $? > $D/near.rc; }
# 4. the tests of layout/test/infill that read sources from disk, at 1000 (J812)
[ -f $D/scans.rc ] || { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=314159265 corepack pnpm exec vitest run --maxWorkers=$(python3 $T/test_budget.py) --reporter=default --reporter=json --outputFile=$D/scans.json $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/infill) > $D/scans.log 2>&1; echo $? > $D/scans.rc; }
# 5. RELATED at 1000, one seed: the files of RELATED's own list that lie in the round's own and borrowed folders
[ -f $D/related1000.rc ] || { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=314159265 bash $T/session/near.sh $P $D/related1000 $(python3 $T/test_budget.py) $(cat $D/related/files.round) > $D/related1000.log 2>&1; echo $? > $D/related1000.rc; }
# 6. the test folders of other items that RELATED reaches, once at 10 (addendum B)
[ -f $D/others10.rc ] || { PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=20261226 bash $T/session/near.sh $P $D/others10 $(python3 $T/test_budget.py) $(cat $D/related/files.others) > $D/others10.log 2>&1; echo $? > $D/others10.rc; }
touch /home/user/maps-scratch/waves/check-M0-b-03/s13/chain.done
