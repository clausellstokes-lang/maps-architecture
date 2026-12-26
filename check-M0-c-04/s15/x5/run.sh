export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s15
S=$(cat $D/near/seed)
( cd $D/m1/plat && PLAT_FUZZ_SEED=$S corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5cd/prune.test.ts -t 'the prune and trim on the CITY town' > $D/x5/prune.log 2>&1; echo $? > $D/x5/prune.rc ) &
( cd $D/m1/plat && PLAT_FUZZ_SEED=$S corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5cd/capacity.test.ts -t 'the plain fixture takes no top-up' > $D/x5/capacity.log 2>&1; echo $? > $D/x5/capacity.rc ) &
wait
cp /home/user/maps-architecture/plat/packages/layout/test/growth/s5cd/prune.test.ts $D/m1/plat/packages/layout/test/growth/s5cd/prune.test.ts
cp /home/user/maps-architecture/plat/packages/layout/test/growth/s5cd/capacity.test.ts $D/m1/plat/packages/layout/test/growth/s5cd/capacity.test.ts
touch $D/x5/done
