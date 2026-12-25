#!/bin/bash
# records of arm A's third link in worktree $1 (rows L-1200, L-1201 stand), then verify, scan, build, lint; codes in /home/user/maps-scratch/link3/
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/link3; mkdir -p $O; cd "$1/plat" || exit 1
corepack pnpm install --offline --frozen-lockfile > $O/install.log 2>&1; echo "install $?"
L="corepack pnpm landed --"
$L M0-c-03 --lane build/M0-c-03-fix-s6 --wave flow-7 2>&1 | tail -1 | cut -c1-200
$L build-M0-c-03-notes --lane build/M0-c-03-fix-s6 --wave flow-7 --owns plat/docs/build/checks/M0-c-03-notes.md 2>&1 | tail -1 | cut -c1-200
$L M0-c-02 --lane session/wall-group-4 --wave flow-7 2>&1 | tail -1 | cut -c1-200
$L M0-x-04 --lane session/wall-group-4 --wave flow-7 2>&1 | tail -1 | cut -c1-200
(corepack pnpm landed:verify -- flow-7 > $O/verify.log 2>&1; echo $? > $O/verify.rc) &
(corepack pnpm scan > $O/scan.log 2>&1; echo $? > $O/scan.rc) &
wait
grep -h "FAIL\|: ok\|unreviewed" $O/verify.log $O/scan.log | cut -c1-300
(corepack pnpm build > $O/build.log 2>&1; echo $? > $O/build.rc); (corepack pnpm lint > $O/lint.log 2>&1; echo $? > $O/lint.rc)
echo "verify $(cat $O/verify.rc) scan $(cat $O/scan.rc) build $(cat $O/build.rc) lint $(cat $O/lint.rc)"
