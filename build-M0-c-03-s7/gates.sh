D=/home/user/maps-scratch/waves/build-M0-c-03-s7
cd /home/user/maps-architecture/plat
corepack pnpm install --frozen-lockfile > $D/g-install.log 2>&1; echo $? > $D/g-install.rc
corepack pnpm lint > $D/g-lint.log 2>&1; echo $? > $D/g-lint.rc
corepack pnpm build > $D/g-build.log 2>&1; echo $? > $D/g-build.rc
corepack pnpm scan > $D/g-scan.log 2>&1; echo $? > $D/g-scan.rc
touch $D/gates.done
