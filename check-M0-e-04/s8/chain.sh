echo $$ > /home/user/maps-scratch/waves/check-M0-e-04/s8/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-e-04/s8
R=/home/user/maps-architecture
cd $R/plat
[ -f $D/g-install.rc ] || { corepack pnpm install --frozen-lockfile > $D/g-install.log 2>&1; echo $? > $D/g-install.rc; }
[ -f $D/g-lint.rc ] || { corepack pnpm lint > $D/g-lint.log 2>&1; echo $? > $D/g-lint.rc; }
[ -f $D/g-build.rc ] || { corepack pnpm build > $D/g-build.log 2>&1; echo $? > $D/g-build.rc; }
cd $R
W=$(python3 $R/tools/test_budget.py)
[ -f $D/near.rc ] || { bash $R/tools/session/near.sh $R/plat $D/near $W packages/layout/test/districts packages/layout/test/pipeline packages/testkit/test/layout/districts > $D/near.log 2>&1; echo $? > $D/near.rc; }
W=$(python3 $R/tools/test_budget.py)
[ -f $D/scantests.rc ] || { cd $R/plat; PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$(cat $D/near/seed) corepack pnpm exec vitest run --maxWorkers=$W packages/layout/test/districts/stage.test.ts packages/layout/test/districts/q133.test.ts > $D/scantests.log 2>&1; echo $? > $D/scantests.rc; }
touch $D/chain.done
