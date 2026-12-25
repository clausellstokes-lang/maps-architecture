D=/home/user/maps-scratch/waves/build-M0-c-05-fix-s9
cd $D/tree/plat/packages/layout
xargs -P 1 -I{} bash -c 'corepack pnpm exec tsx --conditions=plat-source census-s9/census.ts /home/user/maps-scratch/waves/build-M0-c-05-fix-s9/c-late {} >> /home/user/maps-scratch/waves/build-M0-c-05-fix-s9/late.log 2>&1' < $D/late.jobs
touch $D/late.done
