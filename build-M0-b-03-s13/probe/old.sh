cd /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/plat
FROM=1 TO=3000 OUT=/home/user/maps-scratch/waves/build-M0-b-03-s13/probe/old1.txt corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/fabric/zzold.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/old1.log 2>&1 &
FROM=3001 TO=6000 OUT=/home/user/maps-scratch/waves/build-M0-b-03-s13/probe/old2.txt corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/fabric/zzold.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/old2.log 2>&1 &
wait; touch /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/old.done
