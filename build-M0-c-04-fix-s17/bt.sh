D=/home/user/maps-scratch/waves/build-M0-c-04-fix-s17; rm -f $D/bt.done
cd $D/based/plat; corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5ab/beside-towns-1.test.ts packages/layout/test/growth/s5ab/beside-towns-3.test.ts > $D/bt-base.log 2>&1
cd /home/user/maps-architecture/plat; corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5ab/beside-towns-1.test.ts packages/layout/test/growth/s5ab/beside-towns-2.test.ts packages/layout/test/growth/s5ab/beside-towns-3.test.ts > $D/bt-tree.log 2>&1
touch $D/bt.done
