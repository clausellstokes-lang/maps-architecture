echo $$ > /home/user/maps-scratch/waves/build-c04s10/chain.pid
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/build-c04s10/near $W packages/layout/test/growth/s5ab packages/layout/test/growth/s5cd/ribbon.test.ts packages/layout/test/siting > /home/user/maps-scratch/waves/build-c04s10/near.log 2>&1; echo $? > /home/user/maps-scratch/waves/build-c04s10/near.rc
cd /home/user/maps-architecture/plat
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=1869928191 corepack pnpm exec vitest run --maxWorkers=$W $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/growth) > /home/user/maps-scratch/waves/build-c04s10/scantests.log 2>&1; echo $? > /home/user/maps-scratch/waves/build-c04s10/scantests.rc
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/build-c04s10/six $W packages/layout/test/siting packages/layout/test/enceinte packages/layout/test/backbone packages/layout/test/growth packages/layout/test/districts packages/layout/test/pipeline > /home/user/maps-scratch/waves/build-c04s10/six.log 2>&1; echo $? > /home/user/maps-scratch/waves/build-c04s10/six.rc
touch /home/user/maps-scratch/waves/build-c04s10/chain.done
