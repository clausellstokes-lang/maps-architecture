cd /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/plat
for r in 1 2; do FROM=$(( (r-1)*1500+1 )) TO=$(( r*1500 )) OUT=/home/user/maps-scratch/waves/build-M0-b-03-s13/probe/stars.$r.txt corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/fabric/zzstars.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/stars.$r.log 2>&1 & done
wait; touch /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/stars.done
