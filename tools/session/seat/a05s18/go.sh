#!/bin/bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/a05s18; cd /home/user/maps-architecture/plat
corepack pnpm landed -- M0-a-09 --lane session/a05s18-seam-1 --wave flow-7 > $O/landed.log 2>&1; echo $? > $O/landed.rc
(corepack pnpm landed:verify -- flow-7 > $O/verify.log 2>&1; echo $? > $O/verify.rc) &
(corepack pnpm scan > $O/scan.log 2>&1; echo $? > $O/scan.rc) &
wait
echo done
