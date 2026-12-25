#!/bin/bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/cells2; cd /home/user/maps-architecture/plat
corepack pnpm landed -- M0-s-02 --lane session/gate-weights-1 --wave flow-7 > $O/landed-M0-s-02.log 2>&1; echo "M0-s-02 $?" > $O/landed.rc
(corepack pnpm landed:verify -- flow-7 > $O/verify.log 2>&1; echo $? > $O/verify.rc) &
(corepack pnpm scan > $O/scan.log 2>&1; echo $? > $O/scan.rc) &
(corepack pnpm exec vitest run --maxWorkers=2 packages/tables/test > $O/t.log 2>&1; echo $? > $O/t.rc) &
wait
