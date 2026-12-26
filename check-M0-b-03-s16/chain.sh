echo $$ > /home/user/maps-scratch/waves/check-M0-b-03-s16/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-b-03-s16; P=/home/user/maps-architecture/plat
cd $P
mkdir -p $D/near $D/related
if [ ! -f $D/near/jobs.tsv ]; then
  find packages/layout/test/infill/plan packages/layout/test/infill/fabric packages/testkit/test/layout/infill-fabric bench/test/plan-first -name '*.test.ts' | sort > $D/near.all
  { grep plan-first/written $D/near.all; grep plan-first/town- $D/near.all; grep plan-first/ladder-faces $D/near.all; grep plan-first/judge $D/near.all; grep -v 'plan-first/\(written\|town-\|ladder-faces\|judge\)' $D/near.all; } | awk '{printf "f%03d\t%s\t\n", NR, $1}' > $D/near/jobs.tsv
fi
[ -f $D/near.rc ] || { PLAT_FUZZ_SEED=730155921 bash ../tools/session/near.sh $P $D/near $(python3 ../tools/test_budget.py) packages/layout/test/infill/plan packages/layout/test/infill/fabric packages/testkit/test/layout/infill-fabric bench/test/plan-first > $D/near.log 2>&1; echo $? > $D/near.rc; }
[ -f $D/scans.rc ] || { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=418820637 corepack pnpm exec vitest run --maxWorkers=$(python3 ../tools/test_budget.py) $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/infill) > $D/scans.log 2>&1; echo $? > $D/scans.rc; }
SRC="packages/layout/src/infill/plan/prove.ts packages/layout/src/infill/plan/write.ts packages/layout/src/infill/plan/groups.ts packages/layout/src/infill/plan/ladder.ts packages/layout/src/infill/plan/parts.ts"
[ -f $D/related/list.json ] || corepack pnpm exec vitest related --run -t '^__no_such_test__$' --reporter=json --outputFile=$D/related/list.json $SRC > $D/related/list.log 2>&1
python3 -c "import json,os;print('\n'.join(sorted(os.path.relpath(t['name'],'$P') for t in json.load(open('$D/related/list.json'))['testResults'])))" > $D/related/files
[ -f $D/related/c.00 ] || split -l 12 -d $D/related/files $D/related/c.
for c in $D/related/c.00 $D/related/c.01 $D/related/c.02 $D/related/c.03; do
  [ -f $c ] || continue
  [ -f $c.rc ] && continue
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=418820637 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$(python3 ../tools/test_budget.py) --reporter=default --reporter=json --outputFile=$c.json $(cat $c) > $c.log 2>&1; echo $? > $c.rc
done
touch $D/chain.done
