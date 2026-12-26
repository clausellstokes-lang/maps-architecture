echo $$ > /home/user/maps-scratch/waves/build-M0-c-04-fix-s14/census.pid
D=/home/user/maps-scratch/waves/build-M0-c-04-fix-s14
cd /home/user/maps-architecture/plat
mkdir -p $D/c1 $D/c0
for side in ${SIDES}; do
if [ $side = c0 ]; then export ROOT=$D/base/plat; else export ROOT=${TREE:-$D/tree/plat}; fi
for i in 0 1 2; do node_modules/.bin/tsx --conditions=plat-source $D/probe/census5.mts $D/$side/r-$i.jsonl $D/probe/j5-$i.json > $D/$side/r-$i.log 2>&1 & done
wait
touch $D/$side.done
done
touch $D/census.done
