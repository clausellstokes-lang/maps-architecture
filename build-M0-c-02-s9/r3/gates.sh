D=/home/user/maps-scratch/waves/build-M0-c-02-s9/r3; cd /home/user/maps-architecture/plat
corepack pnpm install --frozen-lockfile > $D/install.log 2>&1; echo $? > $D/install.rc
corepack pnpm build > $D/build.log 2>&1; echo $? > $D/build.rc
corepack pnpm lint > $D/lint.log 2>&1; echo $? > $D/lint.rc
corepack pnpm scan > $D/scan.log 2>&1; echo $? > $D/scan.rc
node_modules/.bin/tsx --conditions=plat-source $D/../fx2.ts > $D/fx2.out 2>&1; echo $? > $D/fx2.rc
touch $D/done
