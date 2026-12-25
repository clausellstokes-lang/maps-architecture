D=/home/user/maps-scratch/waves/build-M0-c-05-fix-s9
cd $D/base/plat/packages/layout
xargs -P 2 -I{} bash -c 'corepack pnpm exec tsx --conditions=plat-source census-s9/signs.ts /home/user/maps-scratch/waves/build-M0-c-05-fix-s9/c-signs {} >> /home/user/maps-scratch/waves/build-M0-c-05-fix-s9/signs.log 2>&1' < $D/signs.jobs
touch $D/signs.done
