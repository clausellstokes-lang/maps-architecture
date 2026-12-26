#!/bin/bash
G=/home/user/maps-scratch/waves/check-M0-e-03/s6/gates
cd /home/user/maps-architecture/plat || exit 9
corepack pnpm install --frozen-lockfile > $G/install.log 2>&1; echo $? > $G/install.rc
corepack pnpm lint > $G/lint.log 2>&1; echo $? > $G/lint.rc
corepack pnpm build > $G/build.log 2>&1; echo $? > $G/build.rc
corepack pnpm landed:verify -- flow-7 --item M0-e-03 > $G/verify.log 2>&1; echo $? > $G/verify.rc
corepack pnpm scan > $G/scan.log 2>&1; echo $? > $G/scan.rc
touch $G/done
