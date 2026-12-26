#!/bin/bash
# records of arm B's link in worktree $1 under lane $2 (default session/wall-group-5), items $3 (default the five the seam touches), then verify, scan, build, lint; codes in /home/user/maps-scratch/linkb2/
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/linkb2; mkdir -p $O; cd "$1/plat" || exit 1
LANE=${2:-session/wall-group-5}; ITEMS=${3:-"M0-c-02 M0-c-04 M0-x-04 M0-x-05 M0-x-06"}
corepack pnpm install --offline --frozen-lockfile > $O/install.log 2>&1; echo "install $?"
for i in $ITEMS; do corepack pnpm landed -- $i --lane $LANE --wave flow-7 2>&1 | tail -1 | cut -c1-140; done
(corepack pnpm landed:verify -- flow-7 > $O/verify.log 2>&1; echo $? > $O/verify.rc) &
(corepack pnpm scan > $O/scan.log 2>&1; echo $? > $O/scan.rc) &
wait
grep -h "FAIL\|: ok\|unreviewed" $O/verify.log $O/scan.log | cut -c1-240 | tail -30
echo "verify $(cat $O/verify.rc) scan $(cat $O/scan.rc)"
[ "$4" = quick ] && exit 0
corepack pnpm build > $O/build.log 2>&1; echo "build $?"; corepack pnpm lint > $O/lint.log 2>&1; echo "lint $?"
