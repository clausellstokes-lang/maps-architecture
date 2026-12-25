D=/home/user/maps-scratch/waves/build-M0-c-01-s9; G=$D/gates2; R=/home/user/maps-architecture
cd $R/plat
corepack pnpm install --frozen-lockfile > $G/install.log 2>&1; echo $? > $G/install.rc
corepack pnpm lint > $G/lint.log 2>&1; echo $? > $G/lint.rc
corepack pnpm build > $G/build.log 2>&1; echo $? > $G/build.rc
cd $R; W=$(python3 tools/test_budget.py)
bash tools/session/near.sh $R/plat $G/near $W packages/layout/test/siting packages/tables/test > $G/near.log 2>&1; echo $? > $G/near.rc
cd $R/plat; PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=$(python3 ../tools/test_budget.py) $(grep -rlE 'createProgram|readdirSync|readFileSync|kept-arrays' --include='*.test.ts' packages/layout/test/siting) > $G/scantests.log 2>&1; echo $? > $G/scantests.rc
touch $G/done
