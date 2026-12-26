echo $$ > /home/user/maps-scratch/waves/build-M0-c-04-fix-s23/chain/chain.pid
W=/home/user/maps-scratch/waves/build-M0-c-04-fix-s23; D=$W/chain
cd $W/base; node_modules/.bin/vitest run --maxWorkers=1 packages/layout/test/enceinte/bend.test.ts > $D/bend-base.log 2>&1; echo $? > $D/bend-base.rc
until [ -e $W/three.done ] && [ -e $W/s8.done ] && [ -e $W/small.done ] && [ -e $W/census-nofoot.done ]; do sleep 10; done
touch $D/chain.done
