cd /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/plat
(for K in 1.4 1.6; do K=$K FROM=1 TO=1500 OUT=/home/user/maps-scratch/waves/build-M0-b-03-s13/probe/scaled.txt corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/fabric/zzstars.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/scaled.$K.log 2>&1; done) 
touch /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/scaled.done
