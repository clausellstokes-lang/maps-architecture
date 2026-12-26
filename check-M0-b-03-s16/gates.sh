D=/home/user/maps-scratch/waves/check-M0-b-03-s16; O=/home/user/maps-scratch/waves/check-M0-b-03
cd /home/user/maps-architecture/plat
corepack pnpm install --frozen-lockfile > $D/gates/install.log 2>&1; echo $? > $D/gates/install.rc
corepack pnpm lint > $D/gates/lint.log 2>&1; echo $? > $D/gates/lint.rc
corepack pnpm build > $D/gates/build.log 2>&1; echo $? > $D/gates/build.rc
corepack pnpm landed:verify -- flow-7 --item M0-b-03 > $D/gates/verify.log 2>&1; echo $? > $D/gates/verify.rc
corepack pnpm scan > $D/gates/scan.log 2>&1; echo $? > $D/gates/scan.rc
for m in m1 m2; do cd $O/$m; { corepack pnpm install --frozen-lockfile --prefer-offline && corepack pnpm build; } > $D/gates/$m.log 2>&1; echo $? > $D/gates/$m.rc; done
touch $D/gates/done
