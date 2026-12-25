echo $$ > /home/user/maps-scratch/waves/check-M0-c-01/tail2.pid
# after tail.sh: the three neighbour files that hold the builder's three declared new reds, at 10 runs and the builder's seed, on the tree; small river 386 (N-s9c-2)
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-01
until [ -e $D/tail.done ]; do sleep 10; done
( cd /home/user/maps-architecture/plat && PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=326566654 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/backbone/backbone.test.ts packages/layout/test/growth/s5cd/seeds.test.ts > $D/after/three-a.log 2>&1; echo $? > $D/after/three-a.rc ) &
( cd /home/user/maps-architecture/plat && PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=326566654 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5ab/growth.test.ts > $D/after/three-b.log 2>&1; echo $? > $D/after/three-b.rc ) &
( cd $D/m3 && node_modules/.bin/tsx --conditions=plat-source $D/probe/town.mts $D/m3 $D/own S3 smallriver 386 > $D/after/sr386.log 2>&1; echo $? > $D/after/sr386.rc ) &
wait
touch /home/user/maps-scratch/waves/check-M0-c-01/tail2.done
