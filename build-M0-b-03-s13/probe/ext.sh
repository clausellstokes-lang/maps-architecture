cd /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/plat
KIND=concave FROM=2100 TO=12000 K=1 FORM=plan OUT=/home/user/maps-scratch/waves/build-M0-b-03-s13/probe/sq4.txt corepack pnpm exec vitest run --maxWorkers=1 packages/testkit/test/layout/infill-fabric/zzsq.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/sq4.log 2>&1 &
K=1.4 FROM=1500 TO=9000 OUT=/home/user/maps-scratch/waves/build-M0-b-03-s13/probe/scaled2.txt corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/fabric/zzstars.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/scaled2.log 2>&1 &
wait; touch /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/ext.done
