#!/bin/bash
# checks of the wall group's base in /home/user/wt-group: install, build, landed:verify, lint, scan, then the near tests of the two rounds on it
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
O=/home/user/maps-scratch/groupcheck; mkdir -p "$O"; cd /home/user/wt-group/plat || exit 1
corepack pnpm install --offline --frozen-lockfile > "$O/install.log" 2>&1
corepack pnpm build > "$O/build.log" 2>&1; echo $? > "$O/build.rc"
corepack pnpm landed:verify -- flow-7 > "$O/verify.log" 2>&1; echo $? > "$O/verify.rc"
corepack pnpm scan > "$O/scan.log" 2>&1; echo $? > "$O/scan.rc"
corepack pnpm lint > "$O/lint.log" 2>&1; echo $? > "$O/lint.rc"
( corepack pnpm exec vitest run packages/layout/test/siting --testTimeout=600000 > "$O/siting.log" 2>&1; echo $? > "$O/siting.rc" ) &
( corepack pnpm exec vitest run packages/site/test/water --testTimeout=600000 > "$O/water.log" 2>&1; echo $? > "$O/water.rc" ) &
wait; touch "$O/all.done"
