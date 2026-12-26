cd /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/plat
KIND=holed FROM=250 TO=3000 K=1 FORM=arena OUT=/home/user/maps-scratch/waves/build-M0-b-03-s13/probe/sq3.txt corepack pnpm exec vitest run --maxWorkers=1 packages/testkit/test/layout/infill-fabric/zzsq.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/sq3.log 2>&1
touch /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/sqb.done
