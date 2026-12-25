W=/home/user/maps-scratch/waves/b03-s11-work/related; echo $$ > $W/chain.pid
cd /home/user/maps-architecture/plat; export PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=709314527
until [ -e /home/user/maps-scratch/waves/b03-s11-work/near/near.rc ] && [ -e /home/user/maps-scratch/waves/b03-s11-work/census/census.rc ]; do sleep 20; done
S="packages/layout/src/infill/bentCutFabric.ts $(ls packages/layout/src/infill/plan/*.ts)"
if [ ! -s $W/files ]; then corepack pnpm exec vitest related --run --maxWorkers=2 --reporter=json --outputFile=$W/list.json -t '^__no_such_test__$' $S > $W/list.log 2>&1; python3 - <<'PY'
import json
r=json.load(open('/home/user/maps-scratch/waves/b03-s11-work/related/list.json')); f=sorted({t['name'].split('/plat/',1)[1] for t in r['testResults']}); near=('packages/layout/test/infill/plan/','packages/layout/test/infill/fabric/','packages/testkit/test/layout/infill-fabric/','bench/test/plan-first/')
open('/home/user/maps-scratch/waves/b03-s11-work/related/files','w').write('\n'.join(f)+'\n')
PY
split -l 12 -d -a 3 $W/files $W/part-; fi
# the tests under test/infill that read sources from disk
if [ ! -e $W/disk.rc ]; then corepack pnpm exec vitest run --maxWorkers=2 --reporter=default --reporter=json --outputFile=$W/disk.json $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/infill) > $W/disk.log 2>&1; echo $? > $W/disk.rc; fi
run() { [ -e $1.rc ] && return; corepack pnpm exec vitest run --passWithNoTests --maxWorkers=1 --reporter=default --reporter=json --outputFile=$1.json $(cat $1) > $1.log 2>&1; echo $? > $1.rc; }
export -f run
ls $W/part-??? | xargs -P $(python3 /home/user/maps-architecture/tools/test_budget.py) -I{} bash -c 'run {}'
touch $W/chain.done
