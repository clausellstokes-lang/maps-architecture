export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s15
cd $D/m3/plat
corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5ab/clusters.test.ts > $D/x7/M5a1-clusters.log 2>&1; echo $? > $D/x7/M5a1-clusters.rc
cp /home/user/maps-architecture/plat/packages/layout/src/growth/clusters.ts $D/m3/plat/packages/layout/src/growth/clusters.ts
touch $D/x7/done
