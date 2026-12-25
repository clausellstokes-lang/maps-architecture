D=/home/user/maps-scratch/waves/build-M0-c-03-s7
cd /home/user/maps-architecture/plat
corepack pnpm install --frozen-lockfile > $D/l4-g-install.log 2>&1; echo $? > $D/l4-g-install.rc
corepack pnpm lint > $D/l4-g-lint.log 2>&1; echo $? > $D/l4-g-lint.rc
corepack pnpm build > $D/l4-g-build.log 2>&1; echo $? > $D/l4-g-build.rc
corepack pnpm scan > $D/l4-g-scan.log 2>&1; echo $? > $D/l4-g-scan.rc
touch $D/l4-gates.done
