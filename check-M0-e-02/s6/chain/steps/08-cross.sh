# cross-run: the base's five hydro test files (support.ts and relief-bar.test.ts as they stood before the round) on the
# round's sources, in mirror m3; restored after.
S=/home/user/maps-scratch/waves/check-M0-e-02/s6
BASE=/home/user/maps-scratch/waves/check-M0-e-03/s7/mA/plat
P=$S/m3/plat
for f in support.ts relief-bar.test.ts; do cp $BASE/packages/site/test/hydro/$f $P/packages/site/test/hydro/$f; done
cd $P && PLAT_FUZZ_SEED=1223202601 corepack pnpm exec vitest run --maxWorkers=$(python3 /home/user/maps-architecture/tools/test_budget.py) --reporter=default --reporter=json --outputFile=$D/08-cross.json packages/site/test/hydro/pipeline.test.ts packages/site/test/hydro/relief-bar.test.ts packages/site/test/hydro/river.test.ts packages/site/test/hydro/strategy.test.ts packages/site/test/hydro/surface.test.ts; rc=$?
for f in support.ts relief-bar.test.ts; do cp /home/user/maps-architecture/plat/packages/site/test/hydro/$f $P/packages/site/test/hydro/$f; cmp /home/user/maps-architecture/plat/packages/site/test/hydro/$f $P/packages/site/test/hydro/$f || rc=98; done
exit $rc
