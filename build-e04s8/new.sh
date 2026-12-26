D=/home/user/maps-scratch/waves/build-e04s8
R=/home/user/maps-architecture
export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154
cd $D/base-plat
corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/plan/judge.test.ts > $D/new/judge-base.log 2>&1; echo $? > $D/new/judge-base.rc
corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/enceinte/bend.test.ts > $D/new/bend-base.log 2>&1; echo $? > $D/new/bend-base.rc
cd $R/plat
corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/plan/judge.test.ts > $D/new/judge-tree.log 2>&1; echo $? > $D/new/judge-tree.rc
corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/enceinte/bend.test.ts > $D/new/bend-tree.log 2>&1; echo $? > $D/new/bend-tree.rc
unset PLAT_FUZZ_RUNS PLAT_FUZZ_SEED
corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/plan/judge.test.ts > $D/new/judge-full.log 2>&1; echo $? > $D/new/judge-full.rc
bash $D/probe/run.sh $D/tree-plat $D/s8b.txt $D/s8b-tree 3 > $D/s8b-tree.log 2>&1; echo $? > $D/s8b-tree.rc
touch $D/new.done
