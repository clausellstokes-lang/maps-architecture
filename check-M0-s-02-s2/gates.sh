D=/home/user/maps-scratch/waves/check-M0-s-02-s2
cd /home/user/maps-architecture/plat
corepack pnpm install --frozen-lockfile > $D/gates/install.log 2>&1; echo $? > $D/gates/install.rc
corepack pnpm lint > $D/gates/lint.log 2>&1; echo $? > $D/gates/lint.rc
corepack pnpm build > $D/gates/build.log 2>&1; echo $? > $D/gates/build.rc
corepack pnpm landed:verify -- flow-7 --item M0-s-02 > $D/gates/verify.log 2>&1; echo $? > $D/gates/verify.rc
corepack pnpm scan > $D/gates/scan.log 2>&1; echo $? > $D/gates/scan.rc
cd $D/m1/plat; corepack pnpm install --frozen-lockfile --prefer-offline > $D/gates/m1.log 2>&1; echo $? > $D/gates/m1.rc
touch $D/gates/done
