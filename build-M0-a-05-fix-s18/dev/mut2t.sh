D=/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/dev; cd /home/user/maps-scratch/waves/build-M0-a-05-fix-s18/mutmirror2/plat; rm -f $D/$1.out
ZZ_OUT=$D/$1.out timeout ${T:-235} corepack pnpm exec vitest run --project kernel-tiny --maxWorkers=1 packages/kernel/test/insert/step3-5/zzmut.test.ts > $D/$1.log 2>&1; tail -4 $D/$1.log | head -2
