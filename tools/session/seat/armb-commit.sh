#!/bin/bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/wt-group/plat || exit 1
corepack pnpm landed -- M0-c-02 --lane session/wall-group-3 --wave flow-7 2>&1 | tail -1 | cut -c1-160
corepack pnpm landed:verify -- flow-7 2>&1 | grep "FAIL\|ok" | cut -c1-300
grep "rc=" /home/user/maps-scratch/armb-land.log
cd /home/user/wt-group && git add -A docs plat && git status --short | grep -v "^[AMD] " | head
