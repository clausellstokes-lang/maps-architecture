D=/home/user/maps-scratch/waves/build-M0-c-05-fix-s9
cd $D/base/plat
export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=$(cat $D/nb/seed)
T=packages/layout/test
corepack pnpm exec vitest run --maxWorkers=2 --reporter=json --outputFile=$D/basenb.json $T/districts/integration.test.ts $T/districts/q133.test.ts $T/districts/walls.test.ts $T/infill/plan/judge.test.ts $T/pipeline/base/run.test.ts > $D/basenb.log 2>&1
echo $? > $D/basenb.rc
