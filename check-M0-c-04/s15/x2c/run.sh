export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s15
( cd $D/m1/plat && corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5ab/zz-reach-wiring.test.ts > $D/x2c/clean.log 2>&1; echo $? > $D/x2c/clean.rc ) &
( cd $D/m2/plat && corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5ab/zz-reach-wiring.test.ts > $D/x2c/mutant.log 2>&1; echo $? > $D/x2c/mutant.rc ) &
wait
cp /home/user/maps-architecture/plat/packages/layout/src/growth/mainRoads.ts $D/m2/plat/packages/layout/src/growth/mainRoads.ts
touch $D/x2c/done
