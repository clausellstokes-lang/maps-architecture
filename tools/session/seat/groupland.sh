#!/bin/bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/wt-group || exit 1
git rm -q --cached plat/docs/build/checks/M0-c-01-s7.md 2>/dev/null; mv plat/docs/build/checks/M0-c-01-s7.md /home/user/maps-scratch/M0-c-01-s7.draft.md 2>/dev/null
git show f8c77195:plat/docs/build/landed/M0-c-01.json > plat/docs/build/landed/M0-c-01.json
cp plat/docs/build/landed/build-M0-c-01-notes.json /tmp/claude-0/s/142475026878/scratchpad/bn-child.json
git show f8c77195:plat/docs/build/landed/build-M0-c-01-notes.json > plat/docs/build/landed/build-M0-c-01-notes.json
cd plat
L="corepack pnpm landed --"
$L M0-c-01 --lane build/M0-c-01-fix-s7 --wave flow-7 2>&1 | tail -3
$L build-M0-c-01-notes --lane build/M0-c-01-fix-s7 --wave flow-7 --owns plat/docs/build/checks/M0-c-01-notes.md 2>&1 | tail -3
$L check-M0-c-01-notes --lane session/wall-group-1 --wave flow-7 --owns plat/docs/build/checks/M0-c-01-notes.md 2>&1 | tail -3
$L M0-e-03 --lane build/M0-e-03-fix-s7 --wave flow-7 2>&1 | tail -3
$L build-M0-e-03-notes --lane build/M0-e-03-fix-s7 --wave flow-7 --owns plat/docs/build/checks/M0-e-03-notes.md 2>&1 | tail -3
$L check-M0-e-03-notes --lane check/M0-e-03-close-s7 --wave flow-7 --owns plat/docs/build/checks/M0-e-03-notes.md 2>&1 | tail -3
$L check-M0-e-03-s7 --lane check/M0-e-03-close-s7 --wave flow-7 --owns plat/docs/build/checks/M0-e-03-s7.md 2>&1 | tail -3
corepack pnpm landed:verify -- flow-7 2>&1 | grep "FAIL\|ok" | cut -c1-300
