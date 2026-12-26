export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s16
cd $D/mirror || exit 2
corepack pnpm install --frozen-lockfile > $D/m-install.log 2>&1; echo $? > $D/m-install.rc
corepack pnpm build > $D/m-build.log 2>&1; echo $? > $D/m-build.rc
touch $D/setup.done
