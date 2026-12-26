export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s15
cd $D/m1/plat
corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5cd/zz-land.test.ts > $D/x6/land.log 2>&1; echo $? > $D/x6/land.rc
touch $D/x6/done
