D=/home/user/maps-scratch/waves/e03s6; B=$D/basetree/plat; M=/home/user/maps-scratch/waves/selfcheck-build-M0-e-03-fix-s6/plat; TT=/home/user/maps-architecture/plat/packages/site/test/water
export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154
cd $B; corepack pnpm exec vitest run --maxWorkers=1 packages/site/test/water > $D/log/base-water.log 2>&1
cp $TT/hardening-s6.test.ts $B/packages/site/test/water/; cp $TT/fixtures/s6-barb.json $B/packages/site/test/water/fixtures/
corepack pnpm exec vitest run --maxWorkers=1 packages/site/test/water/hardening-s6.test.ts > $D/log/base-s6.log 2>&1
rm /home/user/maps-scratch/waves/e03s6/basetree/plat/packages/site/test/water/hardening-s6.test.ts /home/user/maps-scratch/waves/e03s6/basetree/plat/packages/site/test/water/fixtures/s6-barb.json
cd $M; cp $D/base/r/plat/packages/site/test/water/hardening-s7.test.ts $D/base/r/plat/packages/site/test/water/mouths.test.ts $M/packages/site/test/water/; cp $D/base/r/plat/packages/site/test/water/fixtures/jog*.json $M/packages/site/test/water/fixtures/
corepack pnpm exec vitest run --maxWorkers=1 packages/site/test/water/hardening-s7.test.ts packages/site/test/water/mouths.test.ts > $D/log/old-tests-new-source.log 2>&1
cp $TT/hardening-s7.test.ts $TT/mouths.test.ts $M/packages/site/test/water/; cp $TT/fixtures/jog*.json $M/packages/site/test/water/fixtures/
touch $D/reds.done
