cd /home/user/maps-architecture/plat
O=/home/user/maps-scratch/waves/s20-build/r2
corepack pnpm install --frozen-lockfile > $O/install.log 2>&1; echo $? > $O/install.rc
corepack pnpm lint > $O/lint.log 2>&1; echo $? > $O/lint.rc
corepack pnpm build > $O/build.log 2>&1; echo $? > $O/build.rc
corepack pnpm scan > $O/scan.log 2>&1; echo $? > $O/scan.rc
corepack pnpm exec vitest run --maxWorkers=2 packages/layout/test/growth/s5cd/ribbon.test.ts packages/layout/test/growth/s5ab/growth.test.ts packages/layout/test/growth/s5ab/later-roads.test.ts packages/layout/test/growth/s5ab/later-fork.test.ts packages/layout/test/growth/s5ab/wall-foot.test.ts packages/layout/test/growth/s5ab/far-bank.test.ts packages/layout/test/districts/ribbon.test.ts packages/layout/test/districts/loose-check.test.ts packages/layout/test/pipeline/base/outline.test.ts > $O/last.log 2>&1; echo $? > $O/last.rc
touch $O/gates.done
