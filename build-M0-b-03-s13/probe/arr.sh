cd /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/plat
FROM=1 TO=30000 OUT=/home/user/maps-scratch/waves/build-M0-b-03-s13/probe/arr.txt corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/fabric/zzarr.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/arr1.log 2>&1 &
FROM=30001 TO=60000 OUT=/home/user/maps-scratch/waves/build-M0-b-03-s13/probe/arr.txt corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/fabric/zzarr.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/arr2.log 2>&1 &
wait; touch /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/arr.done
