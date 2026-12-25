#!/bin/bash
# records of an assembled link: $1 worktree, $2 the session lane of the joint edits (its CLEAN-ROOM row must stand)
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd "$1/plat" || exit 1
L="corepack pnpm landed --"
N=plat/docs/build/checks/M0-c-01-notes.md
$L M0-c-01 --lane session/scan-own-fields-1 --wave flow-7 2>&1 | tail -1 | cut -c1-200   # the head's row L-0995 is claimed first
$L M0-c-01 --lane "$2" --wave flow-7 2>&1 | tail -2
$L build-M0-c-01-notes --lane "$2" --wave flow-7 --owns $N 2>&1 | tail -1
$L check-M0-c-01-notes --lane check/M0-c-01-close-s7 --wave flow-7 --owns $N 2>&1 | tail -1
$L check-M0-c-01-s7 --lane check/M0-c-01-close-s7 --wave flow-7 --owns plat/docs/build/checks/M0-c-01-s7.md 2>&1 | tail -1
corepack pnpm landed:verify -- flow-7 2>&1 | grep "FAIL\|ok" | cut -c1-300
