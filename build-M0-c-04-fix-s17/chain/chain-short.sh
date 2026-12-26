echo $$ > /home/user/maps-scratch/waves/build-M0-c-04-fix-s17/chain/chain.pid
D=/home/user/maps-scratch/waves/build-M0-c-04-fix-s17
# The old chain's shell ends; its near.sh (the five folders at 10) goes on, and this one waits for it.
kill 29474
while kill -0 29476 2>/dev/null; do sleep 5; done
grep -oE '^near rc=[0-9]+' $D/chain/near5.log | head -1 | grep -oE '[0-9]+$' > $D/chain/near5.rc
[ -s $D/chain/near5.rc ] || echo 99 > $D/chain/near5.rc
cd /home/user/maps-architecture/plat
PLAT_FUZZ_SEED=862589143 PLAT_FUZZ_RUNS=10 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5ab/beside-towns-4.test.ts > $D/chain/beside4.log 2>&1; echo $? > $D/chain/beside4.rc
touch $D/chain/chain.done
