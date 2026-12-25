#!/usr/bin/env bash
# the tree's gates that are no test process: install, lint, build, landed:verify, scan
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-b-03/s10/gates
cd /home/user/maps-architecture/plat || exit 2
corepack pnpm install --frozen-lockfile > $D/install.log 2>&1; echo $? > $D/install.rc
corepack pnpm lint > $D/lint.log 2>&1; echo $? > $D/lint.rc
corepack pnpm build > $D/build.log 2>&1; echo $? > $D/build.rc
corepack pnpm landed:verify -- flow-7 --item M0-b-03 > $D/verify-item.log 2>&1; echo $? > $D/verify-item.rc
corepack pnpm landed:verify -- flow-7 --item build-M0-b-03-s10 > $D/verify-s10.log 2>&1; echo $? > $D/verify-s10.rc
corepack pnpm landed:verify -- flow-7 --item build-M0-b-03-notes > $D/verify-notes.log 2>&1; echo $? > $D/verify-notes.rc
corepack pnpm scan > $D/scan.log 2>&1; echo $? > $D/scan.rc
touch $D/done
