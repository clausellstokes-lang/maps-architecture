#!/bin/bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/wt-group/plat || exit 1
corepack pnpm install --offline --frozen-lockfile 2>&1 | tail -1
L="corepack pnpm landed --"; N=plat/docs/build/checks/M0-c-02-notes.md
$L M0-c-02 --lane build/M0-c-02-fix-s9 --wave flow-7 2>&1 | tail -1 | cut -c1-200
for i in M0-c-02 M0-c-04 M0-x-04; do $L $i --lane session/wall-group-3 --wave flow-7 2>&1 | tail -1 | cut -c1-200; done
$L build-M0-c-02-notes --lane build/M0-c-02-fix-s9 --wave flow-7 --owns $N 2>&1 | tail -1 | cut -c1-200
ls docs/build/landed | grep "M0-c-02"
corepack pnpm landed:verify -- flow-7 2>&1 | grep "FAIL\|ok" | cut -c1-300
echo "verify done"
corepack pnpm build > /home/user/maps-scratch/armb-build.log 2>&1; echo "build rc=$?"
( corepack pnpm lint > /home/user/maps-scratch/armb-lint.log 2>&1; echo "lint rc=$?" ) & ( corepack pnpm scan > /home/user/maps-scratch/armb-scan.log 2>&1; echo "scan rc=$?" ) & wait
