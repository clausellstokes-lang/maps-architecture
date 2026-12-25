#!/bin/bash
# records, then verify, scan, tests and lint of the seam, side by side; result codes beside this file
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/cells2; cd /home/user/maps-architecture/plat
rm -f /home/user/maps-scratch/cells2/verify.rc /home/user/maps-scratch/cells2/scan.rc /home/user/maps-scratch/cells2/t.rc /home/user/maps-scratch/cells2/lint.rc /home/user/maps-scratch/cells2/all.done
for i in M0-d-01 M0-s-02 M0-k-07; do corepack pnpm landed -- $i --lane session/gate-weights-1 --wave flow-7 > $O/landed-$i.log 2>&1; echo "$i $?"; done > $O/landed.rc
(corepack pnpm landed:verify -- flow-7 > $O/verify.log 2>&1; echo $? > $O/verify.rc) &
(corepack pnpm scan > $O/scan.log 2>&1; echo $? > $O/scan.rc) &
(corepack pnpm exec vitest run --maxWorkers=2 packages/kernel/test/rng packages/tables/test > $O/t.log 2>&1; echo $? > $O/t.rc) &
wait
(corepack pnpm lint > $O/lint.log 2>&1; echo $? > $O/lint.rc)
echo done > $O/all.done
