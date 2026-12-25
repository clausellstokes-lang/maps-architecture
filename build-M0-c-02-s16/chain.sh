echo $$ > /home/user/maps-scratch/waves/build-M0-c-02-s16/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-architecture
P=2
PLAT_SITE_SEEDS=full bash tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/build-M0-c-02-s16/near $P packages/layout/test/enceinte > /home/user/maps-scratch/waves/build-M0-c-02-s16/near.log 2>&1; echo $? > /home/user/maps-scratch/waves/build-M0-c-02-s16/near.rc
P=$(python3 tools/test_budget.py)
PLAT_FUZZ_RUNS=10 bash tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/build-M0-c-02-s16/neigh $P packages/layout/test/siting packages/layout/test/backbone packages/layout/test/growth packages/layout/test/pipeline > /home/user/maps-scratch/waves/build-M0-c-02-s16/neigh.log 2>&1; echo $? > /home/user/maps-scratch/waves/build-M0-c-02-s16/neigh.rc
cd /home/user/maps-architecture/plat
PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=$(python3 /home/user/maps-architecture/tools/test_budget.py) $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/enceinte) > /home/user/maps-scratch/waves/build-M0-c-02-s16/scan1000.log 2>&1; echo $? > /home/user/maps-scratch/waves/build-M0-c-02-s16/scan1000.rc
touch /home/user/maps-scratch/waves/build-M0-c-02-s16/chain.done
