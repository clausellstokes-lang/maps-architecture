echo $$ > /home/user/maps-scratch/waves/build-M0-e-02-s6/chain/chain.pid
# chain.sh - build/M0-e-02-fix-s6: NEAR at full strength, the scan tests, RELATED@1000 in chunks of 12 files under one seed. Re-entrant: a step with its .rc is skipped.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/build-M0-e-02-s6/chain; T=/home/user/maps-architecture/plat; cd $T
budget() { python3 /home/user/maps-architecture/tools/test_budget.py; }
[ -f $D/seed ] || echo 1223202602 > $D/seed; export PLAT_FUZZ_SEED=$(cat $D/seed)
if [ ! -f $D/near.rc ]; then corepack pnpm exec vitest run --maxWorkers=$(budget) --reporter=default --reporter=json --outputFile.json=$D/near.json packages/site/test/hydro > $D/near.log 2>&1; echo $? > $D/near.rc; fi
export PLAT_FUZZ_RUNS=1000
if [ ! -f $D/scan-tests.rc ]; then corepack pnpm exec vitest run --maxWorkers=$(budget) --reporter=default --reporter=json --outputFile.json=$D/scan-tests.json $(cat $D/scan.files) > $D/scan-tests.log 2>&1; echo $? > $D/scan-tests.rc; fi
if [ ! -f $D/related/list.rc ]; then
  corepack pnpm exec vitest related --run --reporter=json --outputFile.json=$D/related/list.json -t '^__no_such_test__$' packages/site/src/hydro/strategy.ts packages/site/src/hydro/params.ts packages/site/src/hydro/index.ts > $D/related/list.log 2>&1
  python3 - <<'PY'
import json
D='/home/user/maps-scratch/waves/build-M0-e-02-s6/chain/related'
r=json.load(open(D+'/list.json')); fs=sorted({t['name'].split('/plat/',1)[-1] for t in r['testResults']})
open(D+'/files','w').write('\n'.join(fs)+'\n')
for i in range(0,len(fs),12): open(f'{D}/chunk-{i//12:02d}.files','w').write(' '.join(fs[i:i+12])+'\n')
PY
  echo $? > $D/related/list.rc
fi
for cf in $D/related/chunk-*.files; do
  n=$(basename $cf .files); [ -f $D/related/$n.rc ] && continue
  corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$(budget) --reporter=default --reporter=json --outputFile.json=$D/related/$n.json $(cat $cf) > $D/related/$n.log 2>&1; echo $? > $D/related/$n.rc
done
touch /home/user/maps-scratch/waves/build-M0-e-02-s6/chain/chain.done
