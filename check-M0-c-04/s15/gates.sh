#!/usr/bin/env bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s15/gates
cd /home/user/maps-architecture/plat || exit 2
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile > $D/install.log 2>&1; echo $? > $D/install.rc
corepack pnpm lint > $D/lint.log 2>&1; echo $? > $D/lint.rc
corepack pnpm build > $D/build.log 2>&1; echo $? > $D/build.rc
corepack pnpm landed:verify -- flow-7 --item M0-c-04 > $D/verify.log 2>&1; echo $? > $D/verify.rc
corepack pnpm scan > $D/scan.log 2>&1; echo $? > $D/scan.rc
touch $D/gates.done
