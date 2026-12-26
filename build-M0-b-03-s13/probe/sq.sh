cd /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/plat
KIND=concave FROM=0 TO=2100 K=1,1.4 FORM=plan OUT=/home/user/maps-scratch/waves/build-M0-b-03-s13/probe/sq1.txt corepack pnpm exec vitest run --maxWorkers=1 packages/testkit/test/layout/infill-fabric/zzsq.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/sq1.log 2>&1 &
KIND=holed FROM=0 TO=1500 K=1,1.4 FORM=arena,plan OUT=/home/user/maps-scratch/waves/build-M0-b-03-s13/probe/sq2.txt corepack pnpm exec vitest run --maxWorkers=1 packages/testkit/test/layout/infill-fabric/zzsq.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/sq2.log 2>&1 &
wait; touch /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/sq.done
