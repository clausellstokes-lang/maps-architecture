D=/home/user/maps-scratch/waves/build-M0-a-13-fix-s4/chain
cd /home/user/maps-architecture/plat
corepack pnpm exec vitest related --run --maxWorkers=2 --passWithNoTests -t '^__no_such_test__$' --reporter=json --outputFile=$D/rel/list.json packages/kernel/src/warp/warp.ts > $D/rel/list.log 2>&1; echo $? > $D/rel/list.rc
touch $D/rel/list.done
