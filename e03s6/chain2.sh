echo $$ > /home/user/maps-scratch/waves/e03s6/chain2.pid
D=/home/user/maps-scratch/waves/e03s6; R=/home/user/maps-architecture
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
until [ -e $D/chain.done ]; do sleep 5; done
cd $R
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh $R/plat $D/near-tree 3 packages/site/test/water packages/site/test/hydro packages/layout/test/siting > $D/log/near-tree.log 2>&1; echo $? > $D/log/near-tree.rc
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh $D/basetree/plat $D/near-base 3 packages/layout/test/siting > $D/log/near-base.log 2>&1; echo $? > $D/log/near-base.rc
cd $R/plat
PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=3 packages/site/test/terrain/range.test.ts packages/site/test/water/hardening-s7.test.ts packages/site/test/water/one-door.test.ts packages/site/test/water/hardening-s6.test.ts packages/site/test/water/stage.test.ts packages/site/test/water/slow-rings.test.ts > $D/log/scan-tests.log 2>&1; echo $? > $D/log/scan-tests.rc
corepack pnpm exec vitest run --maxWorkers=3 packages/site/test/water > $D/log/near-water-full.log 2>&1; echo $? > $D/log/near-water-full.rc
touch $D/chain2.done
