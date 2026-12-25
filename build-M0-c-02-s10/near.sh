echo $$ > /home/user/maps-scratch/waves/build-M0-c-02-s10/near.pid
cd /home/user/maps-architecture
export PLAT_SITE_SEEDS=full
bash tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/build-M0-c-02-s10/near 2 packages/layout/test/enceinte > /home/user/maps-scratch/waves/build-M0-c-02-s10/near.log 2>&1
echo $? > /home/user/maps-scratch/waves/build-M0-c-02-s10/near.rc
cd /home/user/maps-architecture/plat
PLAT_FUZZ_RUNS=10 corepack pnpm exec vitest run --maxWorkers=$(python3 /home/user/maps-architecture/tools/test_budget.py) --reporter=json --outputFile=/home/user/maps-scratch/waves/build-M0-c-02-s10/neigh.json packages/layout/test/growth packages/layout/test/backbone packages/layout/test/pipeline > /home/user/maps-scratch/waves/build-M0-c-02-s10/neigh.log 2>&1
echo $? > /home/user/maps-scratch/waves/build-M0-c-02-s10/neigh.rc
