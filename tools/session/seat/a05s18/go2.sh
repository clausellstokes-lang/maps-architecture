#!/bin/bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/a05s18; cd /home/user/maps-architecture/plat
corepack pnpm landed -- M0-a-09 --lane session/a05s18-seam-2 --wave flow-7 > $O/landed2.log 2>&1; echo $? > $O/landed2.rc
(corepack pnpm landed:verify -- flow-7 > $O/verify2.log 2>&1; echo $? > $O/verify2.rc) &
(corepack pnpm scan > $O/scan2.log 2>&1; echo $? > $O/scan2.rc) &
wait
echo done
