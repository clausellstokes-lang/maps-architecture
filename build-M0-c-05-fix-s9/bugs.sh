D=/home/user/maps-scratch/waves/build-M0-c-05-fix-s9
cd $D/tree/plat/packages/layout
xargs -P 3 -I{} bash -c 'corepack pnpm exec tsx --conditions=plat-source census-s9/bugs.ts /home/user/maps-scratch/waves/build-M0-c-05-fix-s9/c-bugs {} >> /home/user/maps-scratch/waves/build-M0-c-05-fix-s9/bugs.log 2>&1' < $D/bugs.jobs
touch $D/bugs.done
