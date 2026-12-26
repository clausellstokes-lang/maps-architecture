echo $$ > /home/user/maps-scratch/waves/build-M0-c-04-fix-s17/chain/chain.pid
D=/home/user/maps-scratch/waves/build-M0-c-04-fix-s17
cd /home/user/maps-architecture
N=$(python3 tools/test_budget.py)
PLAT_FUZZ_SEED=862589143 PLAT_FUZZ_RUNS=10 bash tools/session/near.sh plat $D/near5 $N packages/layout/test/backbone packages/layout/test/enceinte packages/layout/test/pipeline packages/layout/test/districts packages/layout/test/growth > $D/chain/near5.log 2>&1; echo $? > $D/chain/near5.rc
N=$(python3 tools/test_budget.py)
cd /home/user/maps-architecture/plat
PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=$N packages/layout/test/growth/s5cd/locator.test.ts packages/layout/test/growth/s5ab/guards.test.ts > $D/chain/scan1000.log 2>&1; echo $? > $D/chain/scan1000.rc
cd /home/user/maps-architecture
N=$(python3 tools/test_budget.py)
bash tools/session/near.sh plat $D/near $N packages/layout/test/growth/s5ab > $D/chain/near.log 2>&1; echo $? > $D/chain/near.rc
touch $D/chain/chain.done
