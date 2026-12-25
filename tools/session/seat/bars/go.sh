#!/bin/bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/bars; cd /home/user/maps-architecture/plat
for i in M0-b-05 M0-c-07; do corepack pnpm landed -- $i --lane session/ng-bars-1 --wave flow-7 > $O/landed-$i.log 2>&1; echo "$i $?"; done
(corepack pnpm landed:verify -- flow-7 > $O/verify.log 2>&1; echo "verify $?") &
(corepack pnpm scan > $O/scan.log 2>&1; echo "scan $?") &
wait
