echo $$ > /home/user/maps-scratch/waves/b03-s11-work/chain/chain.pid
B=/home/user/maps-scratch/waves/b03-s11-work; D=$B/chain; W=$B/related; mkdir -p $W
budget() { python3 /home/user/maps-architecture/tools/test_budget.py; }
# 1. the census and NEAR: those started before this chain are waited for; after a restart they are started again (both re-entrant)
part() { # part <dir> <rc file>
  while [ ! -e $1/$2 ]; do
    if [ -e $1/chain.pid ] && kill -0 "$(cat $1/chain.pid)" 2>/dev/null; then sleep 20; else P=2 PLAT_FUZZ_SEED=2026122311 bash $1/chain.sh > $1/chain.log 2>&1; fi
  done
}
part $B/census census.rc > $D/census.log 2>&1 & part $B/near near.rc > $D/near.log 2>&1 &
wait
cp $B/census/census.rc $D/census.rc; cp $B/near/near.rc $D/near.rc
# 2. the tests under test/infill that read sources from disk, at 1000
cd /home/user/maps-architecture/plat; export PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=709314527
if [ ! -e $D/disk.rc ]; then corepack pnpm exec vitest run --maxWorkers=$(budget) --reporter=default --reporter=json --outputFile=$D/disk.json $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/infill) > $D/disk.log 2>&1; echo $? > $D/disk.rc; fi
# 3. RELATED at 1000 over every source the round created or changed, in chunks of twelve files
if [ ! -s $W/files ]; then
  corepack pnpm exec vitest related --run --maxWorkers=$(budget) --reporter=json --outputFile=$W/list.json -t '^__no_such_test__$' packages/layout/src/infill/bentCutFabric.ts $(ls packages/layout/src/infill/plan/*.ts) > $W/list.log 2>&1
  python3 -c "
import json
r=json.load(open('$W/list.json')); open('$W/files','w').write('\n'.join(sorted({t['name'].split('/plat/',1)[1] for t in r['testResults']}))+'\n')"
  split -l 12 -d -a 3 $W/files $W/part-
fi
run() { [ -e $1.rc ] && return; corepack pnpm exec vitest run --passWithNoTests --maxWorkers=1 --reporter=default --reporter=json --outputFile=$1.json $(cat $1) > $1.log 2>&1; echo $? > $1.rc; }
export -f run
ls $W/part-??? | xargs -P $(budget) -I{} bash -c 'run {}' > $D/related.log 2>&1; echo $? > $D/related.rc
touch $D/chain.done
