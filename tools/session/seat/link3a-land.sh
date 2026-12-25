#!/bin/bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/link3; mkdir -p $O; cd /home/user/wt-amend9/plat || exit 1
corepack pnpm install --offline --frozen-lockfile > $O/install.log 2>&1; echo "install $?"
N=plat/docs/build/checks/M0-c-01-notes.md; L="corepack pnpm landed --"
$L build-M0-c-01-notes --lane build/M0-c-01-fix-s15 --wave flow-7 --owns $N 2>&1 | tail -1 | cut -c1-160
$L check-M0-c-01-notes --lane check/M0-c-01-close-s9 --wave flow-7 --owns $N 2>&1 | tail -1 | cut -c1-160
(corepack pnpm landed:verify -- flow-7 > $O/verify.log 2>&1; echo $? > $O/verify.rc) &
(corepack pnpm scan > $O/scan.log 2>&1; echo $? > $O/scan.rc) &
wait
grep -h "FAIL\|: ok\|unreviewed" $O/verify.log $O/scan.log | cut -c1-300 | head
echo "verify $(cat $O/verify.rc) scan $(cat $O/scan.rc)"
