echo $$ > /home/user/maps-scratch/waves/b03-s12-work/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/b03-s12-work; P=/home/user/maps-architecture/plat
cd $P
# NEAR, full strength, a job a file, longest first
mkdir -p $D/near
if [ ! -f $D/near/jobs.tsv ]; then
  find packages/layout/test/infill/plan packages/layout/test/infill/fabric packages/testkit/test/layout/infill-fabric bench/test/plan-first -name '*.test.ts' | sort > $D/near.all
  { grep plan-first/written $D/near.all; grep plan-first/town- $D/near.all; grep plan-first/ladder-faces $D/near.all; grep plan-first/judge $D/near.all; grep -v 'plan-first/\(written\|town-\|ladder-faces\|judge\)' $D/near.all; } | awk '{printf "f%03d\t%s\t\n", NR, $1}' > $D/near/jobs.tsv
fi
[ -f $D/near.rc ] || { PLAT_FUZZ_SEED=2026122512 bash ../tools/session/near.sh $P $D/near 3 packages/layout/test/infill/plan packages/layout/test/infill/fabric packages/testkit/test/layout/infill-fabric bench/test/plan-first > $D/near.log 2>&1; echo $? > $D/near.rc; }
# the tests that read sources from disk, at 1000
[ -f $D/scans.rc ] || { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=709314528 corepack pnpm exec vitest run --maxWorkers=$(python3 ../tools/test_budget.py) $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/infill) > $D/scans.log 2>&1; echo $? > $D/scans.rc; }
# RELATED at 1000
mkdir -p $D/related
SRC=$(ls packages/layout/src/infill/plan/*.ts)
[ -f $D/related/list.json ] || corepack pnpm exec vitest related --run -t '^__no_such_test__$' --reporter=json --outputFile=$D/related/list.json $SRC > $D/related/list.log 2>&1
python3 -c "import json,os;print('\n'.join(sorted(os.path.relpath(t['name'],'$P') for t in json.load(open('$D/related/list.json'))['testResults'])))" > $D/related/files
split -l 12 -d $D/related/files $D/related/c.
for c in $D/related/c.??; do
  [ -f $c.rc ] && continue
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=709314528 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$(python3 ../tools/test_budget.py) --reporter=default --reporter=json --outputFile=$c.json $(cat $c) > $c.log 2>&1; echo $? > $c.rc
done
touch $D/chain.done
