echo $$ > /home/user/maps-scratch/waves/check-M0-b-03/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-b-03; P=/home/user/maps-architecture/plat; T=/home/user/maps-architecture/tools
# 1. the checker's CITY probe, in the mirror m1 (three processes side by side, one worker each, one file each)
mkdir -p $D/city
cp $D/probe/zz-city-probe.test.ts $D/m1/bench/test/plan-first/zz-city-probe.test.ts
cd $D/m1
city() { [ -f $D/city/$1.rc ] && return 0; PROBE_TOWNS=$2 corepack pnpm exec vitest run --maxWorkers=1 --reporter=verbose bench/test/plan-first/zz-city-probe.test.ts > $D/city/$1.log 2>&1; echo $? > $D/city/$1.rc; }
city a fusion:21,integrated:22,fusion:31:r,integrated:32:r &
city b integrated:21,fusion:22,integrated:31:r,fusion:32:r &
city c fusion:23,integrated:24,integrated:23,fusion:24 &
wait
rm -f /home/user/maps-scratch/waves/check-M0-b-03/m1/bench/test/plan-first/zz-city-probe.test.ts
# 2. NEAR, full strength, a job a file, in the tree
cd $P
mkdir -p $D/near
if [ ! -f $D/near/jobs.tsv ]; then
  find packages/layout/test/infill/plan packages/layout/test/infill/fabric packages/testkit/test/layout/infill-fabric bench/test/plan-first -name '*.test.ts' | sort > $D/near.all
  { grep plan-first/written $D/near.all; grep plan-first/town- $D/near.all; grep plan-first/ladder-faces $D/near.all; grep -v 'plan-first/\(written\|town-\|ladder-faces\)' $D/near.all; } | awk '{printf "f%03d\t%s\t\n", NR, $1}' > $D/near/jobs.tsv
fi
[ -f $D/near.rc ] || { PLAT_FUZZ_SEED=918273645 bash $T/session/near.sh $P $D/near $(python3 $T/test_budget.py) packages/layout/test/infill/plan packages/layout/test/infill/fabric packages/testkit/test/layout/infill-fabric bench/test/plan-first > $D/near.log 2>&1; echo $? > $D/near.rc; }
# 3. the tests that read sources from disk, at 1000
[ -f $D/scans.rc ] || { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=564738291 corepack pnpm exec vitest run --maxWorkers=$(python3 $T/test_budget.py) --reporter=default --reporter=json --outputFile=$D/scans.json $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/infill) > $D/scans.log 2>&1; echo $? > $D/scans.rc; }
# 4. RELATED at 1000, in chunks of 12, one seed
mkdir -p $D/related
SRC="packages/layout/src/infill/plan/prove.ts packages/layout/src/infill/plan/write.ts packages/layout/src/infill/plan/groups.ts packages/layout/src/infill/plan/ladder.ts packages/layout/src/infill/plan/parts.ts"
[ -f $D/related/list.json ] || corepack pnpm exec vitest related --run -t '^__no_such_test__$' --reporter=json --outputFile=$D/related/list.json $SRC > $D/related/list.log 2>&1
python3 -c "import json,os;print('\n'.join(sorted(os.path.relpath(t['name'],'$P') for t in json.load(open('$D/related/list.json'))['testResults'])))" > $D/related/files
[ -f $D/related/c.00 ] || split -l 12 -d $D/related/files $D/related/c.
for c in $D/related/c.00 $D/related/c.01 $D/related/c.02 $D/related/c.03 $D/related/c.04 $D/related/c.05; do
  [ -f $c ] || continue
  [ -f $c.rc ] && continue
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=564738291 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$(python3 $T/test_budget.py) --reporter=default --reporter=json --outputFile=$c.json $(cat $c) > $c.log 2>&1; echo $? > $c.rc
done
touch /home/user/maps-scratch/waves/check-M0-b-03/chain.done
