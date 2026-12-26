D=/home/user/maps-scratch/waves/check-M0-s-02-s2
echo $$ > $D/runs.pid
cd /home/user/maps-architecture/plat
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
corepack pnpm exec vitest run --maxWorkers=$W --reporter=json --outputFile=$D/near.json packages/tables/test > $D/near.log 2>&1; echo $? > $D/near.rc
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
S="packages/tables/data/granularity.json packages/tables/data/interior.json packages/tables/data/cut.json packages/tables/src/loader/registry.ts packages/tables/test/data/handover.ts"
corepack pnpm exec vitest related --run --maxWorkers=$W -t '^__no_such_test__$' --reporter=json --outputFile=$D/list.json $S > $D/list.log 2>&1; echo $? > $D/list.rc
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
F=$(python3 -c "import json;print(' '.join(sorted(f['name'] for f in json.load(open('$D/list.json'))['testResults'] if '/packages/tables/test/' in f['name'])))")
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=912250317 corepack pnpm exec vitest run --maxWorkers=$W --reporter=json --outputFile=$D/related.json $F > $D/related.log 2>&1; echo $? > $D/related.rc
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
F=$(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/tables/test)
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=912250317 corepack pnpm exec vitest run --maxWorkers=$W --reporter=json --outputFile=$D/scans.json $F > $D/scans.log 2>&1; echo $? > $D/scans.rc
touch $D/runs.done
