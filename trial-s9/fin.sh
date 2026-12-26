export PATH=/root/.local/bin:/opt/node24/bin:$PATH
T=/home/user/maps-scratch/waves/trial-s9; W=/home/user/maps-scratch/s9-wt/plat; cd $W
timeout 900 corepack pnpm exec vitest run --maxWorkers=2 packages/site/test/water > $T/log/water-full.log 2>&1; echo $? > $T/log/water-full.rc
PLAT_FUZZ_RUNS=10 timeout 900 corepack pnpm exec vitest run --maxWorkers=2 packages/layout/test/pipeline/base/watermask.test.ts packages/layout/test/fields/sources.test.ts > $T/log/later.log 2>&1; echo $? > $T/log/later.rc
timeout 300 corepack pnpm scan > $T/log/scan.log 2>&1; echo $? > $T/log/scan.rc
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 timeout 1800 bash /home/user/maps-architecture/tools/session/near.sh $W $T/near 2 packages/site/test/water packages/site/test/hydro packages/layout/test/siting > $T/log/near.log 2>&1; echo $? > $T/log/near.rc
timeout 600 corepack pnpm lint > $T/log/lint.log 2>&1; echo $? > $T/log/lint.rc
touch $T/fin.done
