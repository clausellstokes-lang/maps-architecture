#!/usr/bin/env bash
# the gates of M0.md section 3 step 3 in the real tree (lane check/M0-c-03-close-s6)
S=/home/user/maps-scratch/waves/check-M0-c-03/s6/gates
cd /home/user/maps-architecture/plat || exit 2
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile > $S/install.log 2>&1; echo $? > $S/install.rc
corepack pnpm lint > $S/lint.log 2>&1; echo $? > $S/lint.rc
corepack pnpm build > $S/build.log 2>&1; echo $? > $S/build.rc
corepack pnpm landed:verify -- flow-7 --item M0-c-03 > $S/verify.log 2>&1; echo $? > $S/verify.rc
corepack pnpm scan > $S/scan.log 2>&1; echo $? > $S/scan.rc
touch $S/gates.done
