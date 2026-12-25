#!/usr/bin/env bash
# the gates of M0.md section 3 step 3 in the tree, one after another, each with its log and exit code
D=/home/user/maps-scratch/waves/check-M0-c-03/s7/gates
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-architecture/plat || exit 1
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile > "$D/install.log" 2>&1; echo $? > "$D/install.rc"
corepack pnpm lint > "$D/lint.log" 2>&1; echo $? > "$D/lint.rc"
corepack pnpm build > "$D/build.log" 2>&1; echo $? > "$D/build.rc"
corepack pnpm scan > "$D/scan.log" 2>&1; echo $? > "$D/scan.rc"
corepack pnpm landed:verify -- flow-7 --item M0-c-03 > "$D/verify.log" 2>&1; echo $? > "$D/verify.rc"
touch "$D/done"
