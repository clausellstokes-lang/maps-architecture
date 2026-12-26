W=/home/user/maps-scratch/waves/build-M0-a-05-fix-s21
export PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225
cd $W/base
B=packages/kernel/test/arr/bands
corepack pnpm exec vitest run --maxWorkers=1 --reporter=json --outputFile=$W/run2/base-reds.json $B/closing.test.ts $B/dryrun.test.ts $B/hardening-s15.test.ts $B/restage.test.ts $B/hardening.test.ts $B/vertexcontact.test.ts packages/kernel/test/arr/booleans-buffers/buffer.test.ts bench/test/site/summary.test.ts > $W/run2/base-reds.log 2>&1
echo $? > $W/run2/base-reds.rc
