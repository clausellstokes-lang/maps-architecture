echo $$ > /home/user/maps-scratch/waves/build-M0-a-05-fix-s22/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
W=/home/user/maps-scratch/waves/build-M0-a-05-fix-s22
T=/home/user/maps-architecture/tools
bw() { python3 $T/test_budget.py; }
# 0. the census of 32 seeds goes on if a restart ended it (locks without an exit code are stale then)
if ! { kill -0 "$(cat $W/census.pid)" 2>/dev/null || kill -0 "$(cat $W/census-c.pid)" 2>/dev/null; }; then
  for s in $(cat $W/census.jobs); do [ -f $W/census/$s.rc ] || { [ -d $W/census/$s.lock ] && rmdir $W/census/$s.lock; }; done
  [ "$(ls $W/census/*.rc | wc -l)" = 32 ] || xargs -P 3 -L 1 bash $W/census1.sh < $W/census.jobs > $W/census.log 2>&1
fi
while kill -0 "$(cat $W/census.pid)" 2>/dev/null || kill -0 "$(cat $W/census-c.pid)" 2>/dev/null; do sleep 20; done
ls $W/census/*.rc | wc -l > $W/census.count
# 1. NEAR, full strength, both projects
cd /home/user/maps-architecture
[ -f $W/near.rc ] || { bash $T/session/near.sh $W/final $W/near $(bw) packages/kernel/test/insert/step3-5 packages/kernel/test/insert/step1-2 > $W/near.log 2>&1; echo $? > $W/near.rc; }
# 2. LINE 5 (v): the buffer agreement at Q346's seed, and the three areas
cd $W/final
[ -f $W/v.rc ] || { PLAT_FUZZ_SEED=1798215468 PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --project testkit --maxWorkers=1 packages/testkit/test/kernel/arr-booleans-buffers/agreement-buffer.test.ts > $W/v.log 2>&1; echo $? > $W/v.rc; }
# 3. the tests that read sources from disk, at 1 000
[ -f $W/scan.rc ] || { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=$(bw) --reporter=default --reporter=json --outputFile=$W/scan.json $(cat $W/scan.files) > $W/scan.log 2>&1; echo $? > $W/scan.rc; }
# 4. the family own-point at 5 000 on the base and here (LINE 4's count of the text)
for c in base final; do [ -f $W/fam-$c.rc ] || { cd $W/$c; PLAT_FUZZ_SEED=20261225 PLAT_FUZZ_RUNS=5000 corepack pnpm exec vitest run --silent=false --project kernel --maxWorkers=1 packages/kernel/test/insert/step3-5/ownPoint.fuzz.test.ts > $W/fam-$c.log 2>&1; echo $? > $W/fam-$c.rc; }; done
# 5. THE UNDO ORACLE over the folder with the door's tests
cd $W/final
[ -f $W/undo.rc ] || { PLAT_UNDO_ORACLE=1 PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --project kernel --maxWorkers=$(bw) packages/kernel/test/insert/step3-5 packages/kernel/test/tx/door.test.ts packages/kernel/test/tx/write-door.test.ts > $W/undo.log 2>&1; echo $? > $W/undo.rc; }
# 6. the towns: base against here with every index reading counted, and 751 with no gate route at all
town() { [ -f $W/towns/$1.rc ] || { cd $W/$2; PLAT_FORM=$5 corepack pnpm exec tsx --conditions=plat-source $W/dev/town.mts $W/$2 $3 $4 $W/towns/$1 > $W/towns/$1.log 2>&1; echo $? > $W/towns/$1.rc; }; }
town fusion-3-base base-q fusion 3; town fusion-3-tree final-q fusion 3
town integrated-4-base base-q integrated 4 & town integrated-4-tree final-q integrated 4 & wait
town integrated-751-base base-q integrated 751 & town integrated-751-tree final-q integrated 751 & town integrated-751-none final-q integrated 751 none & wait
# 7. RELATED at 1 000
cd $W/final
[ -f $W/related.files ] || { corepack pnpm exec vitest related --run packages/kernel/src/insert/insertChain.ts packages/kernel/src/insert/snapRound.ts packages/kernel/src/insert/rewalk.ts -t '^__no_such_test__$' --maxWorkers=$(bw) --reporter=json --outputFile=$W/related.json > $W/related-list.log 2>&1
python3 -c "
import json,os
fs=sorted({os.path.relpath(t['name'],'$W/final') for t in json.load(open('$W/related.json'))['testResults']})
open('$W/related.files','w').write('\n'.join(fs)+'\n')"; }
cd /home/user/maps-architecture
[ -f $W/related.rc ] || { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 bash $T/session/near.sh $W/final $W/related $(bw) $(cat $W/related.files) > $W/related.log 2>&1; echo $? > $W/related.rc; }
# 8. the bands' ladder at full strength (LINE 4, network 7 988)
cd $W/final
[ -f $W/ladder.rc ] || { corepack pnpm exec vitest run --project kernel --maxWorkers=1 --reporter=default --reporter=json --outputFile=$W/ladder.json packages/kernel/test/arr/bands/ladderfuzz.test.ts > $W/ladder.log 2>&1; echo $? > $W/ladder.rc; }
touch /home/user/maps-scratch/waves/build-M0-a-05-fix-s22/chain.done
